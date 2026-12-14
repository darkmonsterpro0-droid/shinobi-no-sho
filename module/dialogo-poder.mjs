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

import { poderComumPorId, efeitosEscolhiveisPoderComum, efeitosDoItemHijutsu, efeitosEscolhidosItem, estadoEscolhaHijutsu, efeitoClaHijutsuVisivel, posseClaHijutsu } from "./config.mjs";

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
      return `<li data-tecnica-nivel="${e.nivel ?? 1}"><span data-tecnica-marca>${desbloqueada ? "✓" : "·"}</span> <strong>${e.nome}</strong> — Nv ${e.nivel}<span data-tecnica-bloqueada>${desbloqueada ? "" : ` (${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")})`}</span></li>`;
    }).join("");
    corpo = `<p class="ajuda">${game.i18n.localize("SHINOBI.PoderTecnicasNota")}</p><div data-grupo-agora>${linhas}</div>`;
  } else {
    const escolhidos = new Set((grupo?.efeitos ?? []).map((e) => e.system?.efeitoId ?? ""));
    const opcoes = efeitosEscolhiveisPoderComum(poderId).map((e) => {
      const acima = (e.nivel ?? 1) > nivelAtual;
      return { acima, html: `
      <label class="poder-efeito-opcao${acima ? " acima" : ""}" data-efeito-nivel="${e.nivel ?? 1}">
        <input type="checkbox" name="efeito-${e.id}" ${escolhidos.has(e.id) ? "checked" : ""} ${acima ? "disabled" : ""} />
        <span class="poder-efeito-nome"><strong>${e.nome}</strong></span>
        <span class="poder-efeito-meta">Nv ${e.nivel}${typeof e.custo === "number" ? ` · ${e.custo} Chakra` : ""}</span>
      </label>` };
    });
    const linhas = `<div data-grupo-agora>${opcoes.filter((o) => !o.acima).map((o) => o.html).join("")}</div>`
      + `<details class="poder-acima"><summary data-resumo-acima>Acima do nível (${opcoes.filter((o) => o.acima).length})</summary><div data-grupo-acima>${opcoes.filter((o) => o.acima).map((o) => o.html).join("")}</div></details>`;
    const marcadosIniciais = efeitosEscolhiveisPoderComum(poderId).filter((e) => escolhidos.has(e.id) && (e.nivel ?? 1) <= nivelAtual).length;
    corpo = `<p class="ajuda">${game.i18n.localize("SHINOBI.PoderEditarNota")}</p>`
      + `<p class="poder-escolha-contador" data-contador-escolha aria-live="polite">${marcadosIniciais} de ${nivelAtual} escolha(s)</p>${linhas}`;
  }
  const resultado = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${nomePoder} — ${game.i18n.localize("SHINOBI.PoderEditar")}` },
    content: `<form class="shinobi-editar-poder">
        <header class="poder-editar-cabecalho"><strong>${nomePoder}</strong>
          <label>${game.i18n.localize("SHINOBI.NivelPoder")} <input type="number" name="nivel" min="1" max="10" step="1" value="${nivelAtual}" /></label>
          <button type="button" data-evoluir>Evoluir +1</button>
        </header>${corpo}</form>`,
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
        let marcados = 0;
        const grupoAgora = raiz.querySelector("[data-grupo-agora]");
        const grupoAcima = raiz.querySelector("[data-grupo-acima]");
        let totalAcima = 0;
        for (const opcao of raiz.querySelectorAll("[data-efeito-nivel]")) {
          const caixa = opcao.querySelector('input[type="checkbox"]');
          const acima = Number(opcao.dataset.efeitoNivel) > nivel;
          opcao.classList?.toggle("acima", acima);
          if (acima) totalAcima++;
          (acima ? grupoAcima : grupoAgora)?.appendChild(opcao);
          if (caixa) { caixa.disabled = acima; if (acima) caixa.checked = false; if (caixa.checked) marcados++; }
        }
        const resumoAcima = raiz.querySelector("[data-resumo-acima]");
        if (resumoAcima) resumoAcima.textContent = `Acima do nível (${totalAcima})`;
        const contador = raiz.querySelector("[data-contador-escolha]");
        if (contador) contador.textContent = `${marcados} de ${nivel} escolha(s)${marcados < nivel ? " — escolha pendente" : marcados > nivel ? " — excedente, confirme com o mestre" : ""}`;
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
  const efeitos = modelo === "tecnicas-ganhas" ? [] : efeitosEscolhiveisPoderComum(poderId).map((e) => ({ efeitoId: e.id, escolhido: !!resultado?.[`efeito-${e.id}`] }));
  const res = await actor.atualizarPoder(poderId, { nivel, efeitos });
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
  const linhas = rolaveis.map((e) => {
    const acima = typeof e.nivel === "number" && e.nivel > estado.nivel;
    const gate = efeitoClaHijutsuVisivel(e, { ...posse, legado: true });
    return `
      <label class="poder-efeito-opcao">
        <input type="checkbox" name="efeito-${e.id}" ${escolhidos.has(e.id) ? "checked" : ""} ${acima ? "disabled" : ""} />
        <span><strong>${e.nome}</strong>${typeof e.nivel === "number" ? ` — Nv ${e.nivel}` : ""}${acima ? " (acima do nível do container)" : ""}${gate ? "" : " (exige aptidão/par — não rola sem a posse)"}</span>
      </label>`;
  }).join("");
  const resultado = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${item.name} — escolher efeitos` },
    content: `<form><p class="ajuda">Marque os efeitos que o personagem conhece. Efeito por nível desbloqueia pelo nível do container; só o escolhido rola no HUD. Aptidões restritas são posse separada (item talento).</p>${linhas || "<p>Sem efeitos roláveis no catálogo deste container.</p>"}</form>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Salvar") }
  }).catch(() => null);
  if (!resultado) return null;
  const ids = rolaveis.filter((e) => resultado?.[`efeito-${e.id}`]
    && !(typeof e.nivel === "number" && e.nivel > estado.nivel)).map((e) => e.id);
  await item.update({ "system.efeitosEscolhidos": ids, "system.escolhaDefinida": true });
  ui.notifications.info(`${item.name}: ${ids.length} efeito(s) escolhido(s).`);
  return { ok: true, escolhidos: ids };
}
