/**
 * dialogo-pericia.mjs — Uso especial de perícia (LB p.37–53)
 * Clique direto na perícia continua rolando sem Dif (ficha/HUD);
 * Shift+clique abre este diálogo: escolha real do uso com Dif
 * fixa da tabela + penalidade sem kit (Arte −5 LB p.38,
 * Mecanismos −4 LB p.43). Rola pelo actor.rollPericia existente
 * (dif/bonus/label) — nenhum executor novo de rolagem.
 */
import { escaparHtml } from "./registro.mjs";
import { USOS_PERICIA_LB, KIT_PERICIA_LB, planoUsoPericia }
  from "./lb-onda2.mjs";

const abertos = new Set();
/** Tem o kit da perícia no inventário (quantidade > 0)? */
export function temKitPericia(actor, periciaId) {
  const kit = KIT_PERICIA_LB[periciaId];
  if (!kit) return true;
  return [...(actor?.items ?? [])].some((i) => {
    const id = i?.system?.equipamentoId
      ?? (i?.system?.snsId ?? "").replace("sns.equipamento.", "");
    const qtd = i?.system?.quantidade;
    // Frente 1 2026-12-28: "0"/true/[1] não é kit presente
    // (padrão onda 142); ausente legado conta, "2" de import conta.
    const n = qtd == null ? 1
      : typeof qtd === "number" && Number.isFinite(qtd) ? qtd
      : typeof qtd === "string"
        && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(qtd.trim())
        ? Number(qtd.trim()) : 0;
    return id === kit.kitId && n > 0;
  });
}
/** Abre o diálogo; retorna o plano rolado, false se cancelou/
 * falhou (não rola), ou null se a perícia não tem uso de Dif
 * fixa (aí o chamador rola direto). */
export async function abrirDialogoUsoPericia(actor, pericia) {
  const usos = USOS_PERICIA_LB.filter((u) => u.pericia === pericia?.id);
  if (!actor || !usos.length) return null;
  const chave = `pericia:${actor.id ?? ""}:${pericia.id}`;
  if (abertos.has(chave)) return false;
  abertos.add(chave);
  try {
    const temKit = temKitPericia(actor, pericia.id);
    const kit = KIT_PERICIA_LB[pericia.id] ?? null;
    const opcoes = usos.map((u) => {
      const p = planoUsoPericia(pericia.id, u.id, { temKit });
      return `<option value="${escaparHtml(u.id)}">${escaparHtml(u.nome)} — Dif ${u.dif}${p.bonus ? escaparHtml(game.i18n.format("SHINOBI.Loc.PericiaSemKitFragmento", { bonus: p.bonus })) : ""}</option>`;
    }).join("");
    // R6: nota do uso + situação do kit descrevem o select
    // (antes aria-live solto: navegar até o campo não lia o porquê).
    const idNota = `sns-pericia-nota-${escaparHtml(String(actor.id ?? ""))}-${escaparHtml(String(pericia.id))}`;
    const idKit = `sns-pericia-kit-${escaparHtml(String(actor.id ?? ""))}-${escaparHtml(String(pericia.id))}`;
    let resultado = null;
    try {
      resultado = await foundry.applications.api.DialogV2.input({
        window: { title: game.i18n.format("SHINOBI.Loc.PericiaUsoEspecialTitulo", { nome: pericia.nome }) },
        content: `<div class="shinobi-no-sho shinobi-dialogo">
          <p><label>${escaparHtml(game.i18n.localize("SHINOBI.Loc.PericiaUsoDifTabela"))}
            <select name="usoPericia" autofocus aria-describedby="${idNota}${kit ? ` ${idKit}` : ""}">${opcoes}</select></label></p>
          ${kit ? `<p id="${idKit}">${escaparHtml(temKit
            ? game.i18n.format("SHINOBI.Loc.PericiaKitPresente", { kit: kit.nome })
            : game.i18n.format("SHINOBI.Loc.PericiaKitAusente",
              { kit: kit.nome, penalidade: kit.penalidade, fonte: kit.fonte }))}</p>` : ""}
          <p data-uso-nota id="${idNota}" aria-live="polite">${escaparHtml(usos[0].nota ?? "")}</p>
        </div>`,
        modal: true, rejectClose: false,
        ok: { label: game.i18n.localize("SHINOBI.Rolar") },
        render: (event, dialog) => {
          const raiz = dialog?.element ?? event?.target ?? null;
          const sel = raiz?.querySelector?.('select[name="usoPericia"]');
          const nota = raiz?.querySelector?.("[data-uso-nota]");
          sel?.addEventListener?.("change", () => {
            const u = usos.find((x) => x.id === sel.value);
            if (nota) nota.textContent = u?.nota ?? "";
          });
        }
      });
    } catch {
      ui.notifications?.warn(game.i18n.format("SHINOBI.Loc.PericiaAbrirFalha", { nome: pericia.nome }));
      return false;
    }
    if (!resultado) return false;
    const plano = planoUsoPericia(pericia.id, resultado.usoPericia,
      { temKit });
    if (!plano.ok) { ui.notifications?.warn(plano.motivo); return false; }
    await actor.rollPericia(pericia.id, { dif: plano.dif,
      bonus: plano.bonus,
      label: `${pericia.nome} — ${plano.nome}${plano.nota ? ` (${plano.nota})` : ""}` });
    return plano;
  } finally { abertos.delete(chave); }
}
