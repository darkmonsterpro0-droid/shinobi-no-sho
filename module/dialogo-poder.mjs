/**
 * dialogo-poder.mjs — Diálogo de editar o poder comum
 * ---------------------------------------------------------------------------
 * v2.41.0 (bloco 1) — extraído de ShinobiSheet.#onEditarPoder sem
 * mudança de comportamento: a ficha do ator (aba Poderes) e a ficha do
 * item de poder (botão "Escolher efeitos") abrem o MESMO diálogo, para
 * a lista de efeitos da ficha do poder nunca duplicar a escolha
 * (desenho-fichas-item-v2410.md, risco c).
 *
 * Dois modelos (LB p. 85): efeitos escolhidos — checkboxes (só até o
 * nível do poder; 1 por nível, LB p. 92); técnicas ganhas — só o
 * nível, com a lista de técnicas desbloqueadas/bloqueadas (sem
 * escolha). Ao salvar, actor.atualizarPoder() cria/remove/sincroniza
 * os itens jutsu dos efeitos do poder.
 * ---------------------------------------------------------------------------
 */

import { poderComumPorId } from "./config.mjs";

/**
 * Abre o diálogo de editar o poder `poderId` do ator e salva via
 * atualizarPoder(). Retorna o resultado de atualizarPoder() ou null
 * se o poder não está no catálogo / o diálogo foi cancelado.
 */
export async function abrirDialogoEditarPoder(actor, poderId) {
  const poder = poderComumPorId(poderId);
  if (!poder || !actor) return null;
  const nomePoder = poder.nome.replace(/\s*\(.*\)$/, "");
  const grupo = (typeof actor.gruposPoderes === "function" ? actor.gruposPoderes() : []).find((g) => g.poderId === poderId);
  const nivelAtual = grupo?.nivel ?? 1;
  const modelo = poder.modelo ?? "efeitos-escolhidos";
  let corpo = "";
  if (modelo === "tecnicas-ganhas") {
    const linhas = poder.efeitos.map((e) => {
      const desbloqueada = (e.nivel ?? 1) <= nivelAtual;
      return `<li>${desbloqueada ? "✓" : "·"} <strong>${e.nome}</strong> — Nv ${e.nivel}${desbloqueada ? "" : ` (${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")})`}</li>`;
    }).join("");
    corpo = `<p class="ajuda">${game.i18n.localize("SHINOBI.PoderTecnicasNota")}</p><ul>${linhas}</ul>`;
  } else {
    const escolhidos = new Set((grupo?.efeitos ?? []).map((e) => e.system?.efeitoId ?? ""));
    const linhas = poder.efeitos.map((e) => {
      const acima = (e.nivel ?? 1) > nivelAtual;
      return `
      <label class="poder-efeito-opcao">
        <input type="checkbox" name="efeito-${e.id}" ${escolhidos.has(e.id) ? "checked" : ""} ${acima ? "disabled" : ""} />
        <span><strong>${e.nome}</strong> — Nv ${e.nivel}${typeof e.custo === "number" ? ` · ${e.custo} Chakra` : ""}${acima ? ` (${game.i18n.localize("SHINOBI.PoderEfeitoAcima")})` : ""}</span>
      </label>`;
    }).join("");
    corpo = `<p class="ajuda">${game.i18n.localize("SHINOBI.PoderEditarNota")}</p>${linhas}`;
  }
  const resultado = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${nomePoder} — ${game.i18n.localize("SHINOBI.PoderEditar")}` },
    content: `<form>${corpo}
        <p><label>${game.i18n.localize("SHINOBI.Nivel")} <input type="number" name="nivel" min="1" max="10" step="1" value="${nivelAtual}" /></label></p></form>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Salvar") }
  }).catch(() => null);
  if (!resultado) return null;
  const nivel = Math.max(1, Math.min(10, Number(resultado?.nivel ?? nivelAtual) || nivelAtual));
  const efeitos = modelo === "tecnicas-ganhas" ? [] : poder.efeitos.map((e) => ({ efeitoId: e.id, escolhido: !!resultado?.[`efeito-${e.id}`] }));
  const res = await actor.atualizarPoder(poderId, { nivel, efeitos });
  if (res?.ok) ui.notifications.info(`${nomePoder} Nv ${res.nivel}: ${res.criados.length} efeito(s) adicionado(s), ${res.removidos.length} removido(s).`);
  else if (res?.motivo) ui.notifications.warn(res.motivo);
  return res;
}
