// Livro Básico — segunda onda (2026-12-26): buffs com estado,
// concentração/sustentada (LB p.88–89), aptidões parciais e regras
// gerais. Puro/testável: quem aplica/consome é documents.mjs.
// Só o que a descrição fecha; escolha de cena fica na nota.
const nv = (n) => Math.min(10, Math.max(1, Math.trunc(Number(n)) || 1));
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/**
 * Estado do buff ao aplicar o AE do efeito (botão Aplicar efeito).
 * durezaComum = nível usado + Esp/2 (cima), LB p.92; Doton +2.
 */
export function planoBuffLB(efeitoId, { nivelUsado = 1, espirito = 0,
  poderId = "" } = {}) {
  const n = nv(nivelUsado);
  const esp = Math.max(0, Math.trunc(num(espirito) ?? 0));
  const durezaComum = n + Math.ceil(esp / 2)
    + (poderId === "doton" ? 2 : 0);
  const base = { efeitoId, nivelUsado: n, ativa: true,
    duracaoTipo: "ver-texto", acaoManter: null, difQuebra: null,
    expiraFimTurno: false, danoEsp: false, ignoraDureza: 0,
    margemCriticoDelta: 0, durezaCorpo: 0, bloqueioProjetil: false,
    criaArma: false, combustaoDanoDelta: 0, peritoFurtividade: false,
    visaoMaxM: null, camuflagemAte1m: null, camuflagemAlem1m: null,
    durezaImaginaria: null };
  const P = (extra, nota, fonte) => ({ ...base, ...extra, nota, fonte,
    ...(extra.duracaoTipo === "concentracao"
      ? { acaoManter: "padrao", difQuebra: 9 + 2 * n }
      : extra.duracaoTipo === "sustentada" ? { acaoManter: "parcial" }
      : {}) });
  switch (efeitoId) {
    case "criarArma": return P({ criaArma: true, bloqueioProjetil: true },
      "Criar Arma: arma criada vira item equipável (1 compartimento); sólida permanente, não-sólida sustentada e desfaz ao deixar a mão — material é da cena (LB p.95).",
      "LB p. 95");
    case "energizar": return P({ duracaoTipo: "sustentada", danoEsp: true,
      bloqueioProjetil: true },
      "Energizar sustentada (parcial/turno): Espírito substitui Força/Destreza no dano (opcional — vale o maior); bloqueia projéteis; não acumula com outro suporte corporal (LB p.97).",
      "LB p. 97");
    case "peleDePedra": return P({ duracaoTipo: "instantanea",
      expiraFimTurno: true, durezaCorpo: durezaComum },
      `Pele de Pedra: dureza de corpo ${durezaComum} até o fim do turno; variante sustentada = 1 (Nv 9: 2) sem bônus do elemento — escolha sustentada fica p/ mesa trocar o AE (LB p.104).`,
      "LB p. 104");
    case "afiar": return P({ duracaoTipo: "sustentada", danoEsp: true,
      ignoraDureza: 1, margemCriticoDelta: -1, bloqueioProjetil: true },
      "Afiar sustentada: benefícios do Energizar + ignora 1 de dureza + crítico melhorado (+1 margem); arma comum bloqueada/bloqueando destruída salvo Energizar (exceto Raiton) — destruição é da cena (LB p.105–106).",
      "LB p. 105–106");
    case "inflamavel": return P({ duracaoTipo: "ver-texto",
      combustaoDanoDelta: 2 },
      "Inflamável: área de gás ativa; Canhão Katon/Raiton nela = combustão +2 de dano; modo contínuo (Concentração Dif do poder ou técnica falha) é da cena (LB p.107).",
      "LB p. 107");
    case "armaEletrica": return P({ duracaoTipo: "sustentada",
      danoEsp: true, ignoraDureza: 1, bloqueioProjetil: true },
      "Arma Elétrica sustentada: Energizar/Lâmina com dano de Espírito e ignora 1 de dureza; projéteis duram até o início do próximo turno (LB p.109–110).",
      "LB p. 109–110");
    case "nevoa": return P({ duracaoTipo: "sustentada",
      camuflagemAte1m: n >= 5 ? "parcial" : null,
      camuflagemAlem1m: n >= 5 ? "total" : "parcial",
      durezaImaginaria: durezaComum },
      `Névoa sustentada: camuflagem ${n >= 5 ? "parcial até 1 m, total além" : "parcial além de 1 m"}; dureza imaginária ${durezaComum} (área/vento reduz; zero dissipa — cena) (LB p.111).`,
      "LB p. 111");
    case "imergir": return P({ duracaoTipo: "continua",
      peritoFurtividade: true, visaoMaxM: 10 },
      "Imergir contínua: Perito em Furtividade, visão até 10 m; sair = movimento; Nv 4 move metade do deslocamento (LB p.103).",
      "LB p. 103");
    default: return null;
  }
}

/** Resumo consumível dos buffs LB ativos (AE vigente com flag). */
export function resumoBuffsLB(efeitos = []) {
  const r = { buffs: [], danoEsp: false, ignoraDureza: 0,
    margemCriticoDelta: 0, durezaCorpo: 0, bloqueioProjetil: false,
    combustaoDanoDelta: 0, peritoFurtividade: false, visaoMaxM: null,
    camuflagemAte1m: null, camuflagemAlem1m: null };
  for (const e of efeitos ?? []) {
    const b = e?.flags?.["shinobi-no-sho"]?.buffLB;
    if (!b || b.ativa !== true || e.disabled === true) continue;
    r.buffs.push(b);
    r.danoEsp ||= b.danoEsp === true;
    r.ignoraDureza = Math.max(r.ignoraDureza, b.ignoraDureza ?? 0);
    r.margemCriticoDelta = Math.min(r.margemCriticoDelta,
      b.margemCriticoDelta ?? 0);
    r.durezaCorpo = Math.max(r.durezaCorpo, b.durezaCorpo ?? 0);
    r.bloqueioProjetil ||= b.bloqueioProjetil === true;
    r.combustaoDanoDelta = Math.max(r.combustaoDanoDelta,
      b.combustaoDanoDelta ?? 0);
    r.peritoFurtividade ||= b.peritoFurtividade === true;
    if (b.visaoMaxM != null)
      r.visaoMaxM = r.visaoMaxM == null ? b.visaoMaxM
        : Math.min(r.visaoMaxM, b.visaoMaxM);
    if (b.camuflagemAte1m) r.camuflagemAte1m = b.camuflagemAte1m;
    if (b.camuflagemAlem1m === "total"
      || (b.camuflagemAlem1m && !r.camuflagemAlem1m))
      r.camuflagemAlem1m = b.camuflagemAlem1m;
  }
  return r;
}

/** Concentração/sustentada/contínua (LB p.88): quebra e incapaz. */
export function transicaoBuffLB(estado = {}, evento = {}) {
  const e = { ativa: true, ...estado };
  if (e.duracaoTipo === "concentracao")
    e.difQuebra = 9 + 2 * nv(e.nivelUsado);
  if (evento.tipo === "encerrar") e.ativa = false;
  else if (evento.tipo === "incapaz"
    && ["concentracao", "sustentada"].includes(e.duracaoTipo))
    e.ativa = false;
  else if (evento.tipo === "inconsciente"
    && ["concentracao", "sustentada", "continua"].includes(e.duracaoTipo))
    e.ativa = false;
  else if ((evento.tipo === "dano" || evento.tipo === "distracao")
    && e.duracaoTipo === "concentracao" && evento.sucesso !== true)
    e.ativa = false;
  else if (evento.tipo === "manter")
    e.turnosMantidos = (Math.trunc(num(e.turnosMantidos) ?? 0)) + 1;
  return e;
}

/** Cadeia de cansaço (LB p.276): fatigado²→exausto; exausto+→inconsciente. */
export function cadeiaCansaco(id, ativas = [], { naoAcumula = false,
  renovar = false } = {}) {
  if (naoAcumula || renovar) return null;
  const tem = (c) => (ativas ?? []).includes(c);
  if (id === "fatigado" && tem("exausto")) return "inconsciente";
  if (id === "exausto" && tem("exausto")) return "inconsciente";
  if (id === "fatigado" && tem("fatigado")) return "exausto";
  return null;
}

/** Kit (5 usos) LB p.140: 1 uso por utilização; quantidade = kits. */
export function planoKitUsos({ usosRestantes = null, quantidade = 0 } = {}) {
  const qtd = Math.max(0, Math.trunc(num(quantidade) ?? 0));
  const antes = usosRestantes == null ? qtd * 5
    : Math.max(0, Math.trunc(num(usosRestantes) ?? 0));
  if (antes <= 0) return { ok: false, usosRestantes: 0, quantidade: 0,
    fonte: "LB p. 140" };
  const usos = antes - 1;
  return { ok: true, usosRestantes: usos,
    quantidade: Math.ceil(usos / 5), fonte: "LB p. 140" };
}

/** Pílulas (LB p.260): efeito colateral após 1 h de worldTime. */
export function planoPilulaPendente({ efeito = "", agora = null } = {}) {
  const t = num(agora);
  if (!efeito || t === null) return null;
  return { efeito, venceEm: t + 3600, fonte: "LB p. 260" };
}
export function pilulaDevida(pendente, agora) {
  const t = num(agora);
  return !!pendente && t !== null && t >= (num(pendente.venceEm) ?? Infinity);
}

/** Sensor (LB p.83): até início do próximo turno; manter = concentração. */
export function planoSensorLB() {
  return { expiraInicioProximoTurno: true, manter: "concentracao",
    acaoManter: "padrao", fonte: "LB p. 83" };
}

/** Técnica Acelerada (LB p.74): padrão→movimento com vetos do texto. */
export function validarTecnicaAceleradaLB(o = {}) {
  const avisos = [];
  if (o.acao !== "padrao")
    avisos.push("Técnica Acelerada só transforma técnica de ação padrão (LB p.74).");
  if (o.causaDano === true && o.danoZero !== true)
    avisos.push("Técnica que causa dano não acelera, salvo reduzir o dano a zero e aplicar só os outros efeitos (LB p.74).");
  if (o.perdaChakra === true)
    avisos.push("Técnica que causa perda de chakra não acelera (LB p.74).");
  if (o.defensiva === true)
    avisos.push("Técnica Acelerada não afeta técnicas defensivas (LB p.74).");
  if (o.foraDoTurno === true)
    avisos.push("Técnica Acelerada só no próprio turno (LB p.74).");
  return { ok: avisos.length === 0, avisos,
    acaoResultante: avisos.length ? null : "movimento",
    nota: o.toque === true
      ? "Toque: só a preparação acelera; concentração segue padrão nos turnos seguintes (LB p.74)."
      : "Concentração segue padrão nos turnos seguintes (LB p.74).",
    fonte: "LB p. 74" };
}

/** Golpe Caratê (LB p.71): ignora 2 corpo / 10 objeto. */
export function planoGolpeCarate({ alvoObjeto = false } = {}) {
  return { ignoraDureza: alvoObjeto ? 10 : 2, fonte: "LB p. 71" };
}

/** Prestar Ajuda (LB p.37): bônus pendente só no mesmo teste do líder. */
export function consumoPrestarAjuda(pendente, teste = {}) {
  if (!pendente || pendente.tipo !== teste.tipo
    || pendente.id !== teste.id)
    return { bonus: 0, consome: false };
  return { bonus: Math.max(0, Math.trunc(num(pendente.bonus) ?? 0)),
    consome: true };
}
