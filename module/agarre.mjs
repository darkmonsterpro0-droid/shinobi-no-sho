/**
 * Agarre (LB p. 267–268) — vínculo Agarrador↔Agarrado.
 * Cada agarre da manobra é um par com id próprio gravado na flag
 * da condição dos dois lados: vários agarres/restrições coexistem
 * e soltar remove só aquele par, nunca os demais.
 */
const ref = (r) => {
  try {
    return r && typeof r === "object" ? {
      actorId: typeof (r.actorId ?? r.id) === "string" ? (r.actorId ?? r.id) : null,
      uuid: typeof r.uuid === "string" ? r.uuid : null,
      nome: typeof (r.nome ?? r.name) === "string" ? (r.nome ?? r.name) : ""
    } : null;
  } catch { return null; } // getter forjado não derruba o par
};
// Lote 4: mesmo saneamento dos módulos vizinhos — só number ou
// string decimal (true/"0x10"/[5] não coagem, Symbol não lança),
// com teto de faixa sã p/ Dif/dado.
const inteiro = (v) => {
  const n = typeof v === "number" ? v
    : typeof v === "string" && /^[+-]?\d+(\.\d+)?$/.test(v.trim())
      ? Number(v.trim()) : NaN;
  return Number.isFinite(n) ? Math.min(99, Math.max(-99, Math.trunc(n))) : 0;
};
const objeto = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
// R5: rodada só number|string decimal sã — Symbol lançava no
// Number(), true/"0x10" cunhavam rodada e negativa gravada fazia
// Imobilizar (GAS p. 34, 1 rodada) valer na hora.
const rodadaValida = (v) => {
  const n = typeof v === "number" ? v
    : typeof v === "string" && /^[+-]?\d+(\.\d+)?$/.test(v.trim())
      ? Number(v.trim()) : NaN;
  return Number.isFinite(n) && n >= 0
    ? Math.min(9999, Math.trunc(n)) : null;
};

/** Par novo: opts p/ aplicarCondicao dos dois lados. */
export function criarParAgarre(opts = {}) {
  const { agarrador, agarrado, id = null, rodada = null } = objeto(opts);
  const rod = rodadaValida(rodada);
  const parId = typeof id === "string" && id ? id
    : `agarre-${globalThis.foundry?.utils?.randomID?.() ?? Math.random().toString(36).slice(2, 12)}`;
  const a = ref(agarrador), b = ref(agarrado);
  return {
    id: parId,
    agarrador: { origem: b, agarre: { id: parId, papel: "agarrador", parceiro: b, origemManobra: "agarrar", rodada: rod } },
    agarrado: { origem: a, agarre: { id: parId, papel: "agarrado", parceiro: a, origemManobra: "agarrar", rodada: rod } }
  };
}

/** Flag de condição pertence a este par? (só ele é removido) */
export function ehParAgarre(flagCondicao, parId) {
  try {
    return typeof parId === "string" && !!parId
      && flagCondicao?.agarre?.id === parId;
  } catch { return false; }
}

/** Vínculos de agarre vigentes a partir das flags das condições. */
export function vinculosAgarreDeFlags(flags = []) {
  const lista = [], vistos = new Set();
  for (const flag of Array.isArray(flags) ? flags : []) {
    let ag;
    try { ag = flag?.agarre; } catch { continue; }
    try {
    // Lote 4: id só string (objeto virava vínculo preso, botão
    // "[object Object]" que o soltar nunca casa) e par duplicado
    // (AE repetido) lista uma vez só.
    if (!ag || typeof ag.id !== "string" || !ag.id
      || ag.origemManobra !== "agarrar") continue;
    if (!["agarrador", "agarrado"].includes(ag.papel)) continue;
    const chave = `${ag.papel}:${ag.id}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    lista.push({ id: ag.id, papel: ag.papel, parceiro: ref(ag.parceiro),
      rodada: rodadaValida(ag.rodada) });
    } catch { continue; } // getter forjado pula só este vínculo
  }
  return lista;
}

/**
 * Dif da perícia Escapar (LB p. 268): 4 + CC ou 7 + Força do
 * agarrador, à escolha dele (o atacante da manobra).
 */
export function difEscapar(opts = {}) {
  const { cc = 0, forca = 0, escolha = "cc" } = objeto(opts);
  return escolha === "forca" ? 7 + inteiro(forca) : 4 + inteiro(cc);
}

/** Modos de se soltar (LB p. 268), ação padrão. */
export const MODOS_SE_SOLTAR = [
  { id: "cc", nome: "Teste de CC resistido" },
  { id: "forca", nome: "Teste de Força resistido" },
  { id: "escapar", nome: "Perícia Escapar" }
];

/**
 * Ataque de alvo único que falha contra o agarrado: 50% de
 * atingir o agarrador — role 1 dado, 4 ou menos atinge (LB p. 268).
 */
export function acertaAgarradorPorEngano(dado) {
  const d = inteiro(dado);
  return d >= 1 && d <= 4;
}

/** Imobilizar (GAS p. 34): após 1 rodada agarrado, padrão +
 * movimento melhora p/ imobilização e a vítima testa
 * sufocamento Dif 7+Força (−1 Precisão de Vigor por uso
 * seguinte) ou sofre dano fixo = Precisão de Força, sem bônus
 * de Força. Sem ação Manter: soltar/escapar/aliado já cobrem
 * o agarre e o sistema não contabiliza ações (Ricardo). */
export function planoManterImobilizar(opts = {}) {
  const { forca = 0, precisaoForca = 0, manutencoes = 1, rodadasAgarrado = 0 } = objeto(opts);
  const m = Math.max(1, inteiro(manutencoes) || 1);
  return { podeImobilizar: inteiro(rodadasAgarrado) >= 1,
    difSufocamento: 7 + inteiro(forca),
    penalidadePrecisaoVigor: 1 - m,
    danoFixo: Math.max(0, inteiro(precisaoForca)), acaoMelhorar: "movimento" };
}
