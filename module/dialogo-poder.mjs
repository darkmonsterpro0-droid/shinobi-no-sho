/**
 * dialogo-poder.mjs — Diálogo de editar o poder comum
 * ---------------------------------------------------------------------------
 * v2.41.0 (bloco 1) — extraído de ShinobiSheet.#onEditarPoder sem
 * mudança de comportamento: a ficha do ator (aba Poderes) e a ficha do
 * item de poder (botão "Escolher efeitos") abrem o MESMO diálogo, para
 * a lista de efeitos da ficha do poder nunca duplicar a escolha
 * (desenho-fichas-item-v2410.md, risco c).
 *
 * Dois modelos (LB p. 85): efeitos escolhidos — dropdowns (select) (só até o
 * nível do poder; 1 por nível, LB p. 92); técnicas ganhas — só o
 * nível, com a lista de técnicas desbloqueadas/bloqueadas (sem
 * escolha). Ao salvar, actor.atualizarPoder() cria/remove/sincroniza
 * os itens jutsu dos efeitos do poder.
 * ---------------------------------------------------------------------------
 */

import { escaparHtml } from "./registro.mjs";
import { poderComumPorId, efeitosEscolhiveisPoderComum, opcoesEscolhaNivelPoder, escolhasPoderItem, efeitosDoItemHijutsu, efeitosEscolhidosItem, estadoEscolhaHijutsu, efeitoClaHijutsuVisivel, posseClaHijutsu } from "./config.mjs";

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
  const itemPoder = actor?.items?.find?.((i) => i.type === "jutsu" && (i.system?.poderId ?? "") === poderId && !(i.system?.efeitoId ?? "")) ?? null;
  const modelo = poder.modelo ?? "efeitos-escolhidos";
  let corpo = "";
  if (modelo === "tecnicas-ganhas") {
    const linhas = poder.efeitos.map((e) => {
      const desbloqueada = (e.nivel ?? 1) <= nivelAtual;
      return `<li data-tecnica-nivel="${e.nivel ?? 1}"><span data-tecnica-marca>${desbloqueada ? "✓" : "·"}</span> <strong>${escaparHtml(e.nome)}</strong> — Nv ${e.nivel}<span data-tecnica-bloqueada>${desbloqueada ? "" : ` (${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")})`}</span></li>`;
    }).join("");
    corpo = `<div data-grupo-agora>${linhas}</div>`;
  } else {
    // v2.94.0 — Uma vaga por nível do poder (slot): aprender efeito
    // novo ou evoluir aprendido (LB p. 92, 94). Valor "efeitoId@tier".
    const escolhasIniciais = itemPoder ? escolhasPoderItem(itemPoder) : [];
    corpo = `<p class="poder-escolha-contador" data-contador-escolha aria-live="polite"></p><div data-vagas></div>`;
    var montarVagas = (raiz, nivel, valores) => {
      const base = typeof actor._contextoPreRequisitos === "function" ? actor._contextoPreRequisitos() : {};
      const poderes = {}; const pegosTodos = [];
      for (const g of (typeof actor.gruposPoderes === "function" ? actor.gruposPoderes() : [])) {
        poderes[g.poderId] = g.nivel ?? 1;
        for (const e of g.efeitos ?? []) if (e.system?.efeitoId) pegosTodos.push(e.system.efeitoId);
      }
      const ctx = { ...base, poderes, efeitosPegos: pegosTodos };
      const vagas = raiz.querySelector("[data-vagas]");
      if (!vagas) return;
      const parse = (v) => { const [efeitoId, tier] = (v ?? "").split("@"); return efeitoId ? { efeitoId, tier: Number(tier) || 0 } : null; };
      vagas.innerHTML = Array.from({ length: nivel }, (_, i) => {
        const slot = i + 1;
        const atual = valores[i] ?? "";
        const anteriores = valores.slice(0, i).map((v, j) => { const c = parse(v); return c ? { nivel: j + 1, ...c } : null; }).filter(Boolean);
        const opcoes = opcoesEscolhaNivelPoder(poderId, { slot, escolhasAnteriores: anteriores, ctx });
        const opts = [`<option value="">— escolher —</option>`,
          ...opcoes.map((o) => `<option value="${escaparHtml(o.efeitoId)}@${o.tier}" ${`${o.efeitoId}@${o.tier}` === atual ? "selected" : ""}>${o.tipo === "evoluir" ? "Evoluir" : "Aprender"}: ${escaparHtml(o.nome)}${o.tier ? ` (evolução ${o.tier})` : ""} — Nv ${o.nivelMinimo}</option>`)].join("");
        const atualFora = atual && !opcoes.some((o) => `${o.efeitoId}@${o.tier}` === atual)
          ? `<option value="${escaparHtml(atual)}" selected>${escaparHtml(atual.replace("@", " · evolução "))} (atual)</option>` : "";
        return `<label class="poder-efeito-vaga" data-slot-nivel="${slot}">Nível ${slot} <select name="escolha-${i}">${opts}${atualFora}</select></label>`;
      }).join("");
      const marcados = valores.slice(0, nivel).filter(Boolean).length;
      const contador = raiz.querySelector("[data-contador-escolha]");
      if (contador) contador.textContent = `${marcados} de ${nivel} escolha(s)${marcados < nivel ? " — escolha pendente" : ""}`;
    };
    var valoresIniciais = Array.from({ length: 10 }, (_, i) => {
      const c = escolhasIniciais.find((x) => x.nivel === i + 1);
      return c ? `${c.efeitoId}@${c.tier}` : "";
    });
  }
  const resultado = await foundry.applications.api.DialogV2.input({
    window: { title: `${nomePoder} — ${game.i18n.localize("SHINOBI.PoderEditar")}` },
    content: `<div class="shinobi-editar-poder">
        <header class="poder-editar-cabecalho"><strong>${escaparHtml(nomePoder)}</strong>
          <label>${game.i18n.localize("SHINOBI.NivelPoder")} <input type="number" name="nivel" min="1" max="10" step="1" value="${nivelAtual}" /></label>
          <button type="button" data-evoluir>Evoluir +1</button>
        </header>${corpo}</div>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Salvar") },
    // v2.52.0 — contador e opções reagem ao nível DIGITADO (não só
    // ao atual): acima do nível desabilita, contador X de N ao vivo.
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target ?? null;
      if (!raiz?.querySelector) return;
      const campoNivel = raiz.querySelector('input[name="nivel"]');
      const atualizar = () => {
        const nivel = Math.max(1, Math.min(10, Number(campoNivel?.value) || nivelAtual));
        if (typeof montarVagas === "function") {
          const atuais = [...raiz.querySelectorAll('select[name^="escolha-"]')].map((sel) => sel.value);
          montarVagas(raiz, nivel, atuais.length ? atuais : (valoresIniciais ?? []));
        }
        for (const linha of raiz.querySelectorAll("[data-tecnica-nivel]")) {
          const desbloqueada = Number(linha.dataset.tecnicaNivel) <= nivel;
          const marca = linha.querySelector("[data-tecnica-marca]");
          if (marca) marca.textContent = desbloqueada ? "✓" : "·";
          const bloqueada = linha.querySelector("[data-tecnica-bloqueada]");
          if (bloqueada) bloqueada.textContent = desbloqueada ? "" : ` (${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")})`;
        }
      };
      raiz.querySelector("[data-evoluir]")?.addEventListener("click", () => {
        if (campoNivel) campoNivel.value = Math.min(10, (Number(campoNivel.value) || nivelAtual) + 1);
        atualizar();
      });
      campoNivel?.addEventListener("input", atualizar);
      raiz.addEventListener("change", atualizar);
      atualizar();
    }
  }).catch(() => null);
  if (!resultado) return null;
  const nivel = Math.max(1, Math.min(10, Number(resultado?.nivel ?? nivelAtual) || nivelAtual));
  const escolhas = modelo === "tecnicas-ganhas" ? [] : Array.from({ length: nivel }, (_, i) => {
    const [efeitoId, tier] = (resultado?.[`escolha-${i}`] ?? "").split("@");
    return efeitoId ? { nivel: i + 1, efeitoId, tier: Number(tier) || 0 } : null;
  }).filter(Boolean);
  const res = await actor.atualizarPoder(poderId, { nivel, escolhas });
  if (res?.ok) ui.notifications.info(`${nomePoder} Nv ${res.nivel}: ${res.criados.length} efeito(s) adicionado(s), ${res.removidos.length} removido(s).`);
  else if (res?.motivo) ui.notifications.warn(res.motivo);
  return res;
}

/**
 * v2.52.0 — Diálogo de escolha do container restrito: marca os
 * efeitos roláveis conhecidos (desbloqueados pelo nível do
 * container; acima desabilitado). Salva efeitosEscolhidos +
 * escolhaDefinida no item. Sem cota inventada: o livro não dá
 * "1 por nível" p/ restrito — a escolha é o registro do que o
 * personagem conhece; gate de aptidão/par continua valendo.
 */
export async function abrirDialogoEscolherEfeitosHijutsu(actor, itemId) {
  const item = (actor?.items ?? []).find((i) => i.id === itemId && i.type === "hijutsu");
  if (!actor || !item) return null;
  const estado = estadoEscolhaHijutsu(item);
  const posse = posseClaHijutsu(actor);
  const escolhidos = new Set(efeitosEscolhidosItem(item));
  const rolaveis = efeitosDoItemHijutsu(item)
    .filter((e) => !["Aptidão", "Item"].includes(e.acao ?? ""));
  const elegiveis = rolaveis.filter((e) => !(typeof e.nivel === "number" && e.nivel > estado.nivel)
    && efeitoClaHijutsuVisivel(e, { ...posse, legado: true }));
  const linhas = `<label class="poder-efeito-vaga">Efeitos conhecidos <select name="efeitos" multiple size="${Math.min(8, Math.max(2, elegiveis.length))}">`
    + elegiveis.map((e) => `<option value="${escaparHtml(e.id)}" ${escolhidos.has(e.id) ? "selected" : ""}>${escaparHtml(e.nome)}${typeof e.nivel === "number" ? ` — Nv ${e.nivel}` : ""}</option>`).join("")
    + `</select></label>`;
  const resultado = await foundry.applications.api.DialogV2.input({
    window: { title: `${item.name} — escolher efeitos` },
    content: `<div>${linhas || "<p>Sem efeitos roláveis no catálogo deste container.</p>"}</div>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Salvar") }
  }).catch(() => null);
  if (!resultado) return null;
  const bruto = resultado?.efeitos;
  const ids = (Array.isArray(bruto) ? bruto : bruto ? [bruto] : []).filter((id) => elegiveis.some((e) => e.id === id));
  await item.update({ "system.efeitosEscolhidos": ids, "system.escolhaDefinida": true });
  ui.notifications.info(`${item.name}: ${ids.length} efeito(s) escolhido(s).`);
  return { ok: true, escolhidos: ids };
}
