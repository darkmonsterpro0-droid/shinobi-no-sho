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

import { escaparHtml } from "./registro.mjs";

/**
 * Abre o diálogo e retorna o nível usado escolhido (preso a
 * [minimo, comprado]) ou null se cancelado — cancelar não gasta nada.
 * `preview(nivel)` retorna linhas de texto do preview naquele nível.
 */
export async function abrirDialogoUsoPoder({ titulo, minimo = 1, comprado = 10, padrao = null, preview = null, opcaoSemCusto = false } = {}) {
  const teto = Math.max(minimo, Math.min(10, comprado || 10));
  const inicial = Math.max(minimo, Math.min(teto, padrao ?? teto));
  const linhas = (nivel, semCusto = false) => (typeof preview === "function" ? preview(nivel, semCusto) ?? [] : [])
    .map((l) => `<li>${escaparHtml(l)}</li>`).join("");
  const resultado = await foundry.applications.api.DialogV2.input({
    window: { title: `${titulo} — usar` },
    content: `<div>
      <p><label>Nível usado (máx. comprado ${teto})
        <input type="number" name="nivelUsado" min="${minimo}" max="${teto}" step="1" value="${inicial}" /></label></p>
      ${opcaoSemCusto ? `<p><label><input type="checkbox" name="canhaoSemCusto" /> Sem custo de chakra (Canhão, poder Nv 2+: dano pela metade, sem acumular benefícios — LB p. 95)</label></p>` : ""}
      <ul data-preview-uso aria-live="polite">${linhas(inicial)}</ul>
    </div>`,
    modal: true,
    rejectClose: false,
    ok: { label: "Usar" },
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target ?? null;
      if (!raiz?.querySelector) return;
      const campo = raiz.querySelector('input[name="nivelUsado"]');
      const caixaSemCusto = raiz.querySelector('input[name="canhaoSemCusto"]');
      const caixa = raiz.querySelector("[data-preview-uso]");
      const atualizar = () => {
        const nivel = Math.max(minimo, Math.min(teto, Number(campo?.value) || inicial));
        if (caixa) caixa.innerHTML = linhas(nivel, !!caixaSemCusto?.checked);
      };
      campo?.addEventListener("input", atualizar);
      caixaSemCusto?.addEventListener("change", atualizar);
      atualizar();
    }
  }).catch(() => null);
  if (!resultado) return null;
  const nivelUsado = Math.max(minimo, Math.min(teto, Number(resultado.nivelUsado) || inicial));
  // Com a opção sem custo, devolve objeto; sem ela, o número de sempre.
  return opcaoSemCusto ? { nivelUsado, semCusto: !!resultado.canhaoSemCusto } : nivelUsado;
}

/** v2.63.2 — Diálogo de uso simples (jutsu básico/manual, ex.:
 * Bunshin): confirma custo/execução antes de gastar; cancelar não
 * gasta nada. Só abre com Shift+clique (opções, v2.68.0). */
export async function abrirDialogoUsoSimples({ titulo, linhas = [] } = {}) {
  const itens = linhas.filter(Boolean)
    .map((l) => `<li>${escaparHtml(l)}</li>`).join("");
  const resultado = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${titulo} — usar` },
    content: `<div><ul data-preview-uso>${itens}</ul></div>`,
    modal: true,
    rejectClose: false,
    ok: { label: "Usar" }
  }).catch(() => null);
  return resultado !== null && resultado !== undefined;
}
