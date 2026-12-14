/**
 * dialogo-uso-poder.mjs — Diálogo de uso de poder (incremento 3)
 * ---------------------------------------------------------------------------
 * Nível usado é escolha TRANSITÓRIA do uso (≤ nível comprado, teto
 * conhecido — LB p. 84–86): nasce aqui, vai para o cartão de chat /
 * efeito aplicado e NÃO grava no item. HUD, aba Poderes e ficha do
 * efeito chamam o mesmo fluxo (ShinobiItem.usar /
 * actor.usarEfeitoClaHijutsu), que abre este diálogo.
 * Preview ao vivo: chakra, dano base, execução e selos conforme o
 * nível digitado (helpers puros em config.mjs).
 * ---------------------------------------------------------------------------
 */

function escaparHtml(texto) {
  return String(texto ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Abre o diálogo e retorna o nível usado escolhido (preso a
 * [minimo, comprado]) ou null se cancelado — cancelar não gasta nada.
 * `preview(nivel)` retorna linhas de texto do preview naquele nível.
 */
export async function abrirDialogoUsoPoder({ titulo, minimo = 1, comprado = 10, padrao = null, preview = null } = {}) {
  const teto = Math.max(minimo, Math.min(10, comprado || 10));
  const inicial = Math.max(minimo, Math.min(teto, padrao ?? teto));
  const linhas = (nivel) => (typeof preview === "function" ? preview(nivel) ?? [] : [])
    .map((l) => `<li>${escaparHtml(l)}</li>`).join("");
  const resultado = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${titulo} — usar` },
    content: `<form>
      <p><label>Nível usado (máx. comprado ${teto})
        <input type="number" name="nivelUsado" min="${minimo}" max="${teto}" step="1" value="${inicial}" /></label></p>
      <ul data-preview-uso aria-live="polite">${linhas(inicial)}</ul>
      <p class="ajuda">O nível usado vale só para este uso (custo/dano) — não grava no item.</p>
    </form>`,
    modal: true,
    rejectClose: false,
    ok: { label: "Usar" },
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target ?? null;
      if (!raiz?.querySelector) return;
      const campo = raiz.querySelector('input[name="nivelUsado"]');
      const caixa = raiz.querySelector("[data-preview-uso]");
      const atualizar = () => {
        const nivel = Math.max(minimo, Math.min(teto, Number(campo?.value) || inicial));
        if (caixa) caixa.innerHTML = linhas(nivel);
      };
      campo?.addEventListener("input", atualizar);
      atualizar();
    }
  }).catch(() => null);
  if (!resultado) return null;
  return Math.max(minimo, Math.min(teto, Number(resultado.nivelUsado) || inicial));
}

/** v2.63.2 — Diálogo de uso simples (jutsu básico/manual, ex.:
 * Bunshin): confirma custo/execução antes de gastar; cancelar não
 * gasta nada. Shift+clique (semDialogoUso) continua direto. */
export async function abrirDialogoUsoSimples({ titulo, linhas = [] } = {}) {
  const itens = linhas.filter(Boolean)
    .map((l) => `<li>${escaparHtml(l)}</li>`).join("");
  const resultado = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${titulo} — usar` },
    content: `<form><ul data-preview-uso>${itens}</ul></form>`,
    modal: true,
    rejectClose: false,
    ok: { label: "Usar" }
  }).catch(() => null);
  return resultado !== null && resultado !== undefined;
}
