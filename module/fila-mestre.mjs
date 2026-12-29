/**
 * fila-mestre.mjs — Decisão 3 de Ricardo (2026-12-28):
 * "Serializa no mestre". Ação que gasta/aplica estado
 * compartilhado (dano, chakra/recurso, selo/armazenamento,
 * consequência, desfazer) só executa com a trava concedida
 * pela fila que vive no cliente do mestre: um de cada vez,
 * na ordem de chegada, por chave (ator+grupo, cartão+ação,
 * ator+recurso...). A execução continua no cliente de quem
 * clicou (a closure do executor não viaja por Query), mas
 * exclusiva: o segundo clique espera a vez ou recusa nomeando
 * o motivo — nunca debita/aplica 2×. Sem mestre conectado,
 * recusa visível e nada aplica local. Rolagem simples não
 * entra aqui (quem chama decide; ver GRUPOS_SEM_FILA_MESTRE
 * em documents.mjs).
 *
 * A trava não cunha consequência: ela só ordena. Os gates de
 * posse/permissão de cada executor continuam valendo no
 * cliente que executa; aqui o mestre valida requisitante
 * registrado/ativo, ator/mensagem reais, formato da chave e
 * dono do token (liberar alheio recusa). Lease com heartbeat:
 * dono que desconecta sem liberar perde a trava no prazo e a
 * fila anda; retry com o mesmo pedidoId é idempotente (mesma
 * trava, sem entrar 2× na fila).
 */
export const MOTIVO_SEM_MESTRE =
  "Sem mestre conectado — esta ação gasta/aplica e precisa da fila do mestre. Nada foi gasto nem aplicado.";
export const MOTIVO_ESPERA_FILA =
  "Aguardando a vez na fila do mestre — outra ação igual está sendo resolvida.";
export const MOTIVO_TIMEOUT_FILA =
  "A fila do mestre não liberou a vez a tempo — nada foi gasto nem aplicado. Tente de novo.";

const GRUPO_OK = /^[A-Za-z0-9:_-]{1,96}$/; // grupo dinâmico: arma-especial:<arma>:<técnica>
const ID_OK = /^[A-Za-z0-9_-]{1,64}$/;
const PEDIDO_OK = /^[A-Za-z0-9:_-]{3,96}$/;
const TIPOS_ATOR = ["ator", "recurso", "economia", "armazenamento"];

const comoFuncao = (fonte, porId) => {
  if (typeof fonte === "function") return fonte;
  if (fonte instanceof Map) return (id) => fonte.get(id) ?? null;
  return porId;
};

export class FilaMestre {
  constructor({ usuarios, atores, mensagens, leaseMs = 30000,
    agora = () => Date.now() } = {}) {
    this._usuario = comoFuncao(usuarios, () => null);
    this._ator = typeof atores === "function" ? atores
      : atores instanceof Map
        ? (uuid, id) => atores.get(id) ?? null : () => null;
    this._mensagem = comoFuncao(mensagens, () => null);
    this.leaseMs = leaseMs;
    this._agora = agora;
    this._filas = new Map(); // chave -> { dono, espera: [] }
  }

  /** Chave validada ou null. Ator/mensagem têm de existir de
   * verdade no mundo do mestre (uuid E id conferem). */
  _chave(dados, ehGM = false) {
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) return null;
    if (!GRUPO_OK.test(String(dados.grupo ?? ""))) return null;
    if (dados.tipo === "chat") {
      if (!ID_OK.test(String(dados.msgId ?? ""))) return null;
      if (!ehGM && !this._mensagem(dados.msgId)) return null;
      return `chat:${dados.msgId}:${dados.grupo}`;
    }
    if (!TIPOS_ATOR.includes(dados.tipo)) return null;
    if (!ID_OK.test(String(dados.atorId ?? ""))
      || typeof dados.atorUuid !== "string" || !dados.atorUuid
      || dados.atorUuid.length > 200) return null;
    // Mestre clicando já é confiável (executa direto na própria
    // fila); jogador forjado precisa de ator real do mundo.
    if (!ehGM) {
      const ator = this._ator(dados.atorUuid, dados.atorId);
      if (!ator || ator.id !== dados.atorId || ator.uuid !== dados.atorUuid)
        return null;
      if (!["shinobi", "npc", "invocacao", "marionete"].includes(ator.type))
        return null;
    }
    return `${dados.tipo}:${dados.atorUuid}:${dados.grupo}`;
  }

  _fila(chave) {
    if (!this._filas.has(chave))
      this._filas.set(chave, { dono: null, espera: [] });
    return this._filas.get(chave);
  }

  /** Lease vencida: dono some e o primeiro da espera é promovido
   * (ninguém fura a fila chegando depois). */
  _promover(fila) {
    const agora = this._agora();
    if (fila.dono && fila.dono.expira > agora) return;
    fila.dono = null;
    const proximo = fila.espera.shift();
    if (proximo) fila.dono = this._conceder(proximo);
  }

  _conceder(pedido) {
    return { ...pedido,
      token: pedido.token ?? `${pedido.userId}:${Math.random().toString(36).slice(2, 12)}`,
      expira: this._agora() + this.leaseMs };
  }

  executar(dados, { user } = {}) {
    const nao = { ok: false };
    if (!user || typeof user.id !== "string" || user.active === false) return nao;
    const registrado = this._usuario(user.id);
    if (!registrado || registrado.active === false) return nao;
    if (!["adquirir", "liberar", "cancelar"].includes(dados?.operacao)) return nao;
    if (!PEDIDO_OK.test(String(dados.pedidoId ?? ""))
      || !String(dados.pedidoId).startsWith(`${user.id}:`)) return nao;
    const chave = this._chave(dados, registrado.isGM === true);
    if (!chave) return nao;
    const fila = this._fila(chave);
    this._promover(fila);
    const meu = { userId: user.id, pedidoId: dados.pedidoId };

    if (dados.operacao === "liberar") {
      if (!fila.dono || fila.dono.userId !== user.id
        || fila.dono.pedidoId !== dados.pedidoId
        || fila.dono.token !== dados.token) return nao;
      fila.dono = null;
      this._promover(fila);
      return { ok: true };
    }
    if (dados.operacao === "cancelar") {
      fila.espera = fila.espera.filter(
        (p) => !(p.userId === user.id && p.pedidoId === dados.pedidoId));
      return { ok: true };
    }
    // adquirir — idempotente: mesmo pedido já dono renova a lease
    // (heartbeat) e devolve a mesma trava; já na espera, posição.
    if (fila.dono?.userId === user.id
      && fila.dono.pedidoId === dados.pedidoId) {
      fila.dono.expira = this._agora() + this.leaseMs;
      return { ok: true, estado: "concedida", token: fila.dono.token };
    }
    const posicao = fila.espera.findIndex(
      (p) => p.userId === user.id && p.pedidoId === dados.pedidoId);
    if (posicao >= 0)
      return { ok: true, estado: "esperando", posicao: posicao + 1 };
    if (!fila.dono && !fila.espera.length) {
      fila.dono = this._conceder(meu);
      return { ok: true, estado: "concedida", token: fila.dono.token };
    }
    // Teto anti-forja/DoS: espera curta por usuário e por chave.
    const minhas = [...this._filas.values()]
      .reduce((n, f) => n + f.espera.filter((p) => p.userId === user.id).length, 0);
    if (minhas >= 8 || fila.espera.length >= 50) return nao;
    fila.espera.push(meu);
    return { ok: true, estado: "esperando", posicao: fila.espera.length };
  }
}

/** Fila do cliente do mestre (singleton): o mestre clicando e as
 * Queries dos jogadores passam pela MESMA fila. Os registros são
 * resolvidos na hora, do mundo vigente. */
let _filaLocal = null;
export const filaMestreLocal = () => {
  if (!_filaLocal) {
    const jogo = () => globalThis.game;
    const colecao = (c) => c?.get ? (id) => c.get(id) ?? null
      : (id) => [...(c?.values?.() ?? c ?? [])].find((x) => x?.id === id) ?? null;
    _filaLocal = new FilaMestre({
      usuarios: (id) => colecao(jogo()?.users)(id),
      atores: (uuid, id) => {
        const ator = colecao(jogo()?.actors)(id);
        return ator?.uuid === uuid ? ator
          : [...(jogo()?.actors?.values?.() ?? [])]
            .find((a) => a?.uuid === uuid && a?.id === id) ?? null;
      },
      mensagens: (id) => colecao(jogo()?.messages)(id)
    });
  }
  return _filaLocal;
};

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Cliente: pede a trava ao mestre (enviar = Query) e espera a vez
 * com o mesmo pedidoId (idempotente). Sem transporte (sem mestre)
 * recusa; espera estourada cancela o pedido e recusa — em nenhum
 * caminho executa sem trava. Heartbeat renova a lease enquanto a
 * ação roda; liberar() solta e para o heartbeat.
 */
export async function adquirirTravaMestre(pedido,
  { user, enviar, esperaMaxMs = 20000, intervaloMs = 400, aoEsperar } = {}) {
  if (!user?.id || typeof enviar !== "function")
    return { ok: false, motivo: MOTIVO_SEM_MESTRE };
  const pedidoId = `${user.id}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const limite = Date.now() + esperaMaxMs;
  let avisou = false;
  for (;;) {
    let r;
    try { r = await enviar({ operacao: "adquirir", ...pedido, pedidoId }); }
    catch { return { ok: false, motivo: MOTIVO_SEM_MESTRE }; }
    if (r?.ok && r.estado === "concedida" && r.token) {
      const batida = setInterval(() => {
        Promise.resolve(enviar({ operacao: "adquirir", ...pedido, pedidoId }))
          .catch(() => {});
      }, 10000);
      batida.unref?.();
      let liberada = false;
      return { ok: true, liberar: async () => {
        if (liberada) return;
        liberada = true;
        clearInterval(batida);
        try {
          await enviar({ operacao: "liberar", ...pedido, pedidoId, token: r.token });
        } catch { /* lease expira sozinha no mestre */ }
      } };
    }
    if (!r?.ok) return { ok: false, motivo: MOTIVO_SEM_MESTRE };
    if (!avisou) { avisou = true; aoEsperar?.(); }
    if (Date.now() >= limite) {
      try { await enviar({ operacao: "cancelar", ...pedido, pedidoId }); }
      catch { /* pedido expira com a fila */ }
      return { ok: false, motivo: MOTIVO_TIMEOUT_FILA };
    }
    await dormir(intervaloMs);
  }
}

/** Superfície no Foundry: mestre clicando entra na própria fila
 * (sem Query pra si mesmo); jogador pede via Query ao mestre
 * ativo; sem mestre ativo, recusa. Fora do Foundry (teste puro,
 * sem game.user) não há outro cliente — executa local. */
export async function adquirirTravaMestreNoJogo(pedido) {
  const jogo = globalThis.game;
  const user = jogo?.user;
  if (!user) return { ok: true, local: true, liberar: async () => {} };
  // Registro de usuários ausente/incompleto (não é um mundo
  // Foundry carregado: nem o próprio usuário consta) — sem outro
  // cliente possível, executa local. Mundo real sem mestre ativo
  // tem o jogador registrado e recusa abaixo, como decidido.
  const registrados = [...(jogo.users?.values?.() ?? jogo.users ?? [])];
  if (!user.id || !registrados.some((u) => u?.id === user.id))
    return { ok: true, local: true, liberar: async () => {} };
  const avisar = (chave, padrao) => {
    const texto = jogo?.i18n?.localize?.(chave);
    globalThis.ui?.notifications?.warn(
      texto && texto !== chave ? texto : padrao);
  };
  let enviar = null;
  if (user.isGM) {
    const fila = filaMestreLocal();
    enviar = async (dados) => fila.executar(dados, { user });
  } else {
    const gm = [...(jogo.users?.values?.() ?? jogo.users ?? [])]
      .find((u) => u?.active && u.isGM && u.id !== user.id);
    if (gm?.query) enviar = (dados) => gm.query("shinobi-fila-mestre", dados);
  }
  const trava = await adquirirTravaMestre(pedido, { user, enviar,
    aoEsperar: () => avisar("SHINOBI.FilaMestreEsperando", MOTIVO_ESPERA_FILA) });
  if (!trava.ok)
    avisar(trava.motivo === MOTIVO_TIMEOUT_FILA
      ? "SHINOBI.FilaMestreTimeout" : "SHINOBI.FilaMestreSemMestre",
    trava.motivo);
  return trava;
}
