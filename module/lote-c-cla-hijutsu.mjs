/** lote-c-cla-hijutsu.mjs — Lote C consumo (v3.77.358, sem
 * publicar): planos puros Kugutsu consumidos pelo prompt de
 * defesa e pelo executor de Possessão. Puro/testável; documents
 * fia pagamento (dono paga), estado e card. Livro fecha número/
 * custo/consequência; cena/mesa decide posição/alvo — sem
 * inventar. Passiva não vira botão. */
import { planoAtaqueDispositivoKugutsu } from "./lote-b-consumo.mjs";

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const inteiro = (v, max = 99) => Math.max(0, Math.min(max,
  Math.floor(typeof v === "number" && Number.isFinite(v) ? v : 0)));
const texto = (v) => (typeof v === "string" ? v.trim() : "");

/**
 * Escudo de Chakra/Parede como Defender com Técnica no prompt
 * (H2 p. 94-95): marionete conectada do dono, dispositivo
 * instalado; Parede só Grande. Escudo reação sem área, dureza
 * Mecanismos; Parede área, Movimento, LM+2, custo Mecanismos/2
 * (p/ cima), dureza 2+Mecanismos, defende marionete ou até 3
 * médias atrás (incl. marionetista). Quem paga é o dono
 * (marionete não tem chakra próprio, H2 p. 89).
 * marionetes: atores/objetos {id,name,system.marionete{...}}.
 */
export function tecnicasDefensivasKugutsu(marionetes, { donoId = "" } = {}) {
  const lista = Array.isArray(marionetes) ? marionetes : [];
  const out = [];
  for (const marionete of lista) {
    const m = obj(marionete?.system?.marionete);
    if (m.conectada !== true) continue;
    if (texto(donoId) && texto(m.marionetistaId) !== texto(donoId)) continue;
    const mec = inteiro(m.mecanismos);
    for (const disp of Array.isArray(m.dispositivos) ? m.dispositivos : []) {
      const dispositivoId = texto(disp?.id);
      if (!["escudoChakra", "parede"].includes(dispositivoId)) continue;
      if (dispositivoId === "parede" && texto(m.tamanho) !== "Grande")
        continue;
      const plano = planoAtaqueDispositivoKugutsu(dispositivoId,
        { mecanismos: mec, slot: disp?.slot });
      if (!plano?.defenderTecnica) continue;
      out.push({
        chave: `kugutsu:${texto(marionete.id)}:${dispositivoId}`,
        kugutsu: true,
        marioneteId: texto(marionete.id),
        dispositivoId,
        nome: dispositivoId === "escudoChakra"
          ? `Escudo de Chakra (${texto(marionete.name) || "marionete"})`
          : `Parede (${texto(marionete.name) || "marionete"})`,
        efeitoId: dispositivoId,
        nivelMin: 1, nivelMax: 1,
        bonusPrecisao: plano.defenderTecnica.bonusLM ?? 0,
        acao: plano.defenderTecnica.acao ?? "",
        fonte: dispositivoId === "escudoChakra" ? "H2 p. 94" : "H2 p. 95",
        defenderTecnica: plano.defenderTecnica,
        pagadorId: texto(m.marionetistaId) || texto(donoId),
        notas: plano.notas
      });
    }
  }
  return out;
}

/**
 * Possessão Kugutsu (H2 p. 88-89): conectar custa 1 de chakra,
 * exige capacidade p/ mais uma além das conectadas, um por vez.
 * Objeto médio ou menor; corpo inanimado Espírito no lugar da
 * Força, só Punho de Ferro; aliado ações/precisão do
 * marionetista, dano da ficha dele, perde movimento, padrão
 * antes +1, Dif. Inteligência ≤ 4; inimigo Derrubar/Desarmar/
 * Empurrar (só puxar) CD −2 inalterável, Agarrar só capangas.
 */
export function planoPossessaoKugutsuUso(ctx = {}) {
  const c = obj(ctx);
  const tipo = texto(c.tipo);
  const conectadas = inteiro(c.conectadas);
  const capacidade = inteiro(c.capacidade);
  const difInt = Math.abs(Math.floor(
    typeof c.diferencaInteligencia === "number"
      && Number.isFinite(c.diferencaInteligencia)
      ? c.diferencaInteligencia : 0));
  const base = { tipo, custoChakra: 1, fonte: "H2 p. 88-89", linhas: [] };
  if (!["objeto", "corpo", "aliado", "inimigo"].includes(tipo))
    return { ...base, ok: false,
      motivo: "Possessão: escolha objeto, corpo inanimado, aliado ou inimigo (H2 p. 88-89)." };
  if (capacidade < conectadas + 1)
    return { ...base, ok: false,
      motivo: `Possessão exige capacidade para mais uma além das conectadas (${conectadas}/${capacidade}) (H2 p. 88-89).` };
  if (tipo === "aliado" && difInt > 4)
    return { ...base, ok: false,
      motivo: `Possessão de aliado: diferença de Inteligência ${difInt} acima de 4 (H2 p. 88-89).` };
  if (tipo === "objeto")
    base.linhas.push("Possessão de objeto (médio ou menor): mesmo custo de ação de uma marionete; ataques CD de arma improvisada até o alcance de controle (H2 p. 88-89).");
  else if (tipo === "corpo")
    base.linhas.push("Possessão de corpo inanimado: dano corporal padrão com Espírito no lugar da Força; aptidões/poderes do corpo não valem, exceto Punho de Ferro (H2 p. 88-89).");
  else if (tipo === "aliado")
    base.linhas.push("Possessão de aliado: ações e precisão do marionetista, dano da ficha do aliado; aliado perde a ação de movimento, padrão antes dele +1 de precisão, considerado marionete (H2 p. 88-89).");
  else
    base.linhas.push("Possessão de inimigo: Derrubar/Desarmar/Empurrar (só puxar) com CD −2 de precisão inalterável; Agarrar só capangas (H2 p. 88-89).");
  base.linhas.push("Um possuído por vez; conectar custa 1 de chakra (H2 p. 88-89).");
  return { ...base, ok: true };
}

/** Linhas de chakra (H2 p. 89): informação do resumo, sem botão —
 * corte é ação do oponente contra a defensiva indicada. */
export function linhasChakraKugutsu() {
  return {
    fonte: "H2 p. 89",
    linhas: [
      "Linhas de chakra: oponente corpo-a-corpo vê perto da marionete, não o prolongamento; Visão de Chakra vê toda a linha (H2 p. 89).",
      "Linha não atravessa estrutura (quebra ao tentar); energizado/drena chakra corta; corte corpo-a-corpo contra a defensiva do marionetista, outra distância contra a da marionete (H2 p. 89)."
    ]
  };
}

/**
 * Controle Kugutsu em uso (H2 p. 85-89): enquanto controla
 * marionete(s) conectada(s), nao usa outra tecnica/poder,
 * exceto Henge, Kawarimi e Imergir; dispositivos/possessao/
 * conectar sao do proprio Kugutsu. Capacidade/agir sao do
 * resumo (Kurohigi/Shirohigi/Akahigi, H2 p. 96-98).
 */
export function planoControleKugutsuUso(ctx = {}) {
  const c = obj(ctx);
  const conectadas = inteiro(c.conectadas);
  const capacidade = inteiro(c.capacidade);
  const maxAgir = inteiro(c.maxAgir);
  const efeitoId = texto(c.efeitoId);
  const excecoes = ["henge", "kawarimi", "imergir", "imergirNv2"];
  const controlando = conectadas > 0;
  const bloqueado = controlando && efeitoId
    && !excecoes.includes(efeitoId)
    && c.doKugutsu !== true;
  return { ok: !bloqueado, controlando, conectadas, capacidade,
    maxAgir, efeitoId, fonte: "H2 p. 85-89",
    motivo: bloqueado
      ? "Controlando marionete conectada, nao pode usar outra tecnica ou poder, exceto Henge, Kawarimi e Imergir (H2 p. 85). Desconecte os fios antes."
      : "",
    linhas: [
      `Controle: ${conectadas}/${capacidade} marionete(s) conectada(s), agir com ate ${maxAgir}/rodada (H2 p. 85-86, 96-98).`,
      "Enquanto controla, so Henge/Kawarimi/Imergir alem do Kugutsu; marionete sem controle e objeto indefensavel (H2 p. 85)."
    ] };
}
