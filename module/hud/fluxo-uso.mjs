/**
 * hud/fluxo-uso.mjs — fluxo único de uso (v2.68.0)
 * ---------------------------------------------------------------------------
 * Clique usa com o padrão sensato (nível comprado); diálogo só quando
 * há escolha real (nível usado entre mínimo e comprado). Shift+clique
 * abre as opções. `semDialogoUso` é compatibilidade (macro antiga
 * "rápida"): nunca abre diálogo.
 * Funções puras, testáveis fora do Foundry.
 */

export function decidirDialogoUso({ minimo = 1, comprado = 1, abrirOpcoes = false, semDialogoUso = false } = {}) {
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  if (abrirOpcoes) return { abrir: true, motivo: "opcoes" };
  const min = Number(minimo) || 1;
  const max = Math.max(min, Number(comprado) || min);
  return max > min
    ? { abrir: true, motivo: "escolha-nivel" }
    : { abrir: false, motivo: "sem-escolha" };
}

/** Uso sem escolha (jutsu básico/manual): direto; Shift abre opções. */
export function decidirDialogoSimples({ abrirOpcoes = false, semDialogoUso = false } = {}) {
  if (semDialogoUso) return { abrir: false, motivo: "sem-dialogo" };
  return abrirOpcoes
    ? { abrir: true, motivo: "opcoes" }
    : { abrir: false, motivo: "sem-escolha" };
}

/** Valor lembrado de um <select>: só restaura se a opção ainda existe. */
export function valorSelectLembrado(valores = [], lembrado = null) {
  if (lembrado === null || lembrado === undefined) return null;
  const valor = String(lembrado);
  return (valores ?? []).map(String).includes(valor) ? valor : null;
}

/** Sanitiza os padrões lembrados por ator ({selects:{chave:valor}}). */
export function sanitizarPadroesHud(bruto) {
  const selects = {};
  const fonte = bruto?.selects;
  if (fonte && typeof fonte === "object") {
    for (const [chave, valor] of Object.entries(fonte)) {
      if (typeof chave === "string" && chave && valor !== null && valor !== undefined) {
        selects[chave] = String(valor);
      }
    }
  }
  return { selects };
}
