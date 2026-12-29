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

import { escaparHtml, ligarUmaVez } from "./registro.mjs";
import { poderComumPorId, opcoesEscolhaNivelPoder, escolhasPoderItem, efeitosDoItemHijutsu, efeitosEscolhidosItem, estadoEscolhaHijutsu, efeitoClaHijutsuVisivel, posseClaHijutsu, nivelUsadoValido } from "./config.mjs";

// Onda 104 — plural de verdade, sem parêntese nem verbo no plural p/ 1.
const plural = (n, um, varios) => n === 1 ? um : varios;

// Onda 157 — duplo abrir empilhava dois modais do mesmo poder/item
// e salvar os dois sobrescrevia/notificava 2×; o 2º vira cancelamento.
const abertos = new Set();
async function umaVez(chave, abrir) {
  if (abertos.has(chave)) return null;
  abertos.add(chave);
  try { return await abrir(); } finally { abertos.delete(chave); }
}

// Onda 241 — DialogV2 lançando síncrono escapava do .catch como
// rejeição solta no clique e rejeitando sumia em silêncio: falha
// ao abrir = cancelar com aviso, nada salvo (padrão da onda 211).
async function dialogoSeguro(abrir, rotulo) {
  try { return await abrir(); }
  catch {
    ui.notifications.warn(game.i18n.format("SHINOBI.Loc.DialogoAbrirFalhaSalvo",
      { nome: escaparHtml(rotulo) }));
    return null;
  }
}

/**
 * Abre o diálogo de editar o poder `poderId` do ator e salva via
 * atualizarPoder(). Retorna o resultado de atualizarPoder() ou null
 * se o poder não está no catálogo / o diálogo foi cancelado.
 */
export function abrirDialogoEditarPoder(actor, poderId) {
  return umaVez(`poder:${actor?.uuid ?? actor?.id ?? ""}:${poderId}`,
    () => abrirDialogoEditarPoderInterno(actor, poderId));
}
async function abrirDialogoEditarPoderInterno(actor, poderId) {
  const poder = poderComumPorId(poderId);
  // Onda 82 — somente leitura (compêndio/sem dono) não abre diálogo
  // de escrita; isEditable ausente (testes/mocks) não bloqueia.
  if (!poder || !actor || actor.isEditable === false) return null;
  const nomePoder = poder.nome.replace(/\s*\(.*\)$/, "");
  const grupo = (typeof actor.gruposPoderes === "function" ? actor.gruposPoderes() : []).find((g) => g.poderId === poderId);
  const nivelAtual = nivelUsadoValido(grupo?.nivel ?? 1,
    { minimo: 1, comprado: 10 }); // onda 157: forjado não injeta/diverge
  // Onda 196 — uma leitura só p/ campo, Evoluir e salvar: antes
  // ".5" previa Nv 1 mas salvava o atual e "1e1" previa 10 mas
  // salvava o atual (fórmulas divergentes). Inválido/vazio/0
  // mantém o atual; fração arredonda p/ baixo na faixa 1–10.
  const nivelDoCampo = (bruto) => {
    const ok = typeof bruto === "number" ? Number.isFinite(bruto)
      : typeof bruto === "string"
        && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(bruto.trim());
    return ok
      ? Math.max(1, Math.min(10, Math.floor(Number(bruto) || nivelAtual)))
      : nivelAtual;
  };
  const itemPoder = actor?.items?.find?.((i) => i.type === "jutsu" && (i.system?.poderId ?? "") === poderId && !(i.system?.efeitoId ?? "")) ?? null;
  const modelo = poder.modelo ?? "efeitos-escolhidos";
  // Onda 181 — um contexto só: vagas exibidas e validação ao
  // salvar enxergam as mesmas opções (sem divergir).
  const contextoEscolha = () => {
    const base = typeof actor._contextoPreRequisitos === "function" ? actor._contextoPreRequisitos() : {};
    const poderes = {}; const pegosTodos = [];
    for (const g of (typeof actor.gruposPoderes === "function" ? actor.gruposPoderes() : [])) {
      poderes[g.poderId] = g.nivel ?? 1;
      for (const e of g.efeitos ?? []) if (e.system?.efeitoId) pegosTodos.push(e.system.efeitoId);
    }
    return { ...base, poderes, efeitosPegos: pegosTodos,
      brisaDeNavalha: actor._temBrisaDeNavalha?.() === true };
  };
  let corpo = "";
  // Onda 226 — opções válidas da última prévia por slot: opção
  // que some depois dela (pré-requisito perdido aberto) não é
  // descartada em silêncio ao salvar; fora-das-opções exibido
  // como atual continua na remoção que o contador avisou.
  let opcoesExibidas = [];
  if (modelo === "tecnicas-ganhas") {
    const linhas = poder.efeitos.map((e) => {
      const desbloqueada = (e.nivel ?? 1) <= nivelAtual;
      return `<li data-tecnica-nivel="${e.nivel ?? 1}"><span data-tecnica-marca aria-hidden="true">${desbloqueada ? "✓" : "·"}</span><span class="sr-only" data-tecnica-estado>${desbloqueada ? `${game.i18n.localize("SHINOBI.Loc.Desbloqueada")} `
          : `${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")}: `}</span> <strong>${escaparHtml(e.nome)}</strong> — ${game.i18n.localize("SHINOBI.Hud.NivelUsadoCurto")} ${e.nivel}<span data-tecnica-bloqueada aria-hidden="true">${desbloqueada ? "" : ` (${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")})`}</span></li>`;
    }).join("");
    // Onda 90 — sem técnicas, estado vazio explícito (lista muda
    // parecia diálogo quebrado).
    corpo = `<ul data-grupo-agora>${linhas
      || `<li>${escaparHtml(game.i18n.localize("SHINOBI.Loc.SemTecnicasPoder"))}</li>`}</ul>`; // Onda 82: li dentro de ul
  } else {
    // v2.94.0 — Uma vaga por nível do poder (slot): aprender efeito
    // novo ou evoluir aprendido (LB p. 92, 94). Valor "efeitoId@tier".
    const escolhasIniciais = itemPoder ? escolhasPoderItem(itemPoder) : [];
    corpo = `<p class="poder-escolha-contador" data-contador-escolha aria-live="polite"></p><div data-vagas></div>`;
    var montarVagas = (raiz, nivel, valores) => {
      const ctx = contextoEscolha();
      const vagas = raiz.querySelector("[data-vagas]");
      if (!vagas) return;
      const parse = (v) => { const [efeitoId, tier] = (v ?? "").split("@"); return efeitoId ? { efeitoId, tier: Number(tier) || 0 } : null; };
      let foraDasOpcoes = 0, validas = 0;
      opcoesExibidas = [];
      // Onda 241 — anteriores só as ACEITAS no slot delas, igual
      // ao salvar: fora-das-opções encadeava "Evoluir" válido na
      // prévia e o salvar abortava falso (onda 226) sem mudança.
      const aceitas = [];
      vagas.innerHTML = Array.from({ length: nivel }, (_, i) => {
        const slot = i + 1;
        const atual = valores[i] ?? "";
        const opcoes = opcoesEscolhaNivelPoder(poderId, { slot, escolhasAnteriores: aceitas, ctx });
        opcoesExibidas[i] = new Set(opcoes.map((o) => `${o.efeitoId}@${o.tier}`));
        const opts = [`<option value="">${escaparHtml(game.i18n.localize("SHINOBI.Loc.EscolherOpcao"))}</option>`,
          ...opcoes.map((o) => `<option value="${escaparHtml(o.efeitoId)}@${o.tier}" ${`${o.efeitoId}@${o.tier}` === atual ? "selected" : ""}>${escaparHtml(game.i18n.localize(o.tipo === "evoluir"
            ? "SHINOBI.Loc.Evoluir" : "SHINOBI.Loc.Aprender"))}: ${escaparHtml(o.nome)}${o.tier ? ` ${escaparHtml(game.i18n.format("SHINOBI.Loc.EvolucaoTier", { tier: o.tier }))}` : ""} — ${game.i18n.localize("SHINOBI.Hud.NivelUsadoCurto")} ${o.nivelMinimo}</option>`)].join("");
        const fora = atual && !opcoes.some((o) => `${o.efeitoId}@${o.tier}` === atual);
        if (fora) foraDasOpcoes++;
        else if (atual) { validas++; aceitas.push({ nivel: slot, ...parse(atual) }); }
        const atualFora = fora
          ? `<option value="${escaparHtml(atual)}" selected>${escaparHtml(atual.replace("@",
            game.i18n.localize("SHINOBI.Loc.EvolucaoTierFragmento")))} ${escaparHtml(game.i18n.localize("SHINOBI.Loc.AtualParenteses"))}</option>` : "";
        return `<label class="poder-efeito-vaga" data-slot-nivel="${slot}">${game.i18n.localize("SHINOBI.Nivel")} ${slot} <select name="escolha-${i}">${opts}${atualFora}</select></label>`;
      }).join("");
      // Onda 181 — fora das opções não é escolha marcada: contava
      // como preenchida e escondia a pendência do slot.
      const marcados = validas;
      // Onda 90 — baixar o nível não apaga em silêncio: escolhas
      // acima ficam guardadas (subir de volta restaura) e o
      // contador avisa que serão removidas ao salvar assim.
      const acima = valores.slice(nivel).filter(Boolean).length;
      const contador = raiz.querySelector("[data-contador-escolha]");
      // Onda 157 — fora das opções (duplicada/pré-requisito perdido)
      // não some em silêncio ao salvar: o contador avisa antes.
      if (contador) contador.textContent =
        game.i18n.format(plural(marcados, "SHINOBI.Loc.ContadorEscolhasUm",
          "SHINOBI.Loc.ContadorEscolhasVarias"), { n: marcados, total: nivel })
        + (marcados < nivel
          ? game.i18n.localize("SHINOBI.Loc.EscolhaPendenteSufixo") : "")
        + (acima ? game.i18n.format(plural(acima,
            "SHINOBI.Loc.ContadorAcimaUm", "SHINOBI.Loc.ContadorAcimaVarias"),
            { n: acima }) : "")
        + (foraDasOpcoes ? game.i18n.format(plural(foraDasOpcoes,
            "SHINOBI.Loc.ContadorForaUm", "SHINOBI.Loc.ContadorForaVarias"),
            { n: foraDasOpcoes }) : "");
    };
    var valoresIniciais = Array.from({ length: 10 }, (_, i) => {
      const c = escolhasIniciais.find((x) => x.nivel === i + 1);
      return c ? `${c.efeitoId}@${c.tier}` : "";
    });
  }
  // Onda 181 — foto do estado ao abrir: mudou com o diálogo
  // aberto (outro cliente), salvar não sobrescreve em silêncio.
  const fotoEscolhas = JSON.stringify(valoresIniciais ?? []);
  const resultado = await dialogoSeguro(() => foundry.applications.api.DialogV2.input({
    window: { title: `${nomePoder} — ${game.i18n.localize("SHINOBI.PoderEditar")}` },
    content: `<div class="shinobi-no-sho shinobi-dialogo shinobi-editar-poder">
        <header class="poder-editar-cabecalho"><strong>${escaparHtml(nomePoder)}</strong>
          <label>${game.i18n.localize("SHINOBI.NivelPoder")} <input type="number" inputmode="numeric" name="nivel" min="1" max="10" step="1" value="${nivelAtual}" autofocus /></label>
          <button type="button" data-evoluir aria-describedby="sns-evoluir-motivo-${escaparHtml(String(actor?.id ?? ""))}-${escaparHtml(String(poderId))}">${escaparHtml(game.i18n.localize("SHINOBI.Loc.EvoluirMaisUm"))}</button>
          <span class="sr-only" data-evoluir-motivo id="sns-evoluir-motivo-${escaparHtml(String(actor?.id ?? ""))}-${escaparHtml(String(poderId))}"></span>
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
      const valoresVagas = [...(valoresIniciais ?? [])];
      while (valoresVagas.length < 10) valoresVagas.push("");
      const atualizar = (event) => {
        const nivel = nivelDoCampo(campoNivel?.value);
        // Onda 82 — teto visível: Evoluir desabilita no 10 (sem clique mudo).
        const botaoEvoluir = raiz.querySelector("[data-evoluir]");
        if (botaoEvoluir) { botaoEvoluir.disabled = nivel >= 10;
          botaoEvoluir.title = nivel >= 10
            ? game.i18n.localize("SHINOBI.Loc.NivelMaximo10") : "";
          // R6: motivo do desabilitado alcançável sem hover
          // (title em botão disabled não é lido; describedby é).
          const motivoEvoluir = raiz.querySelector("[data-evoluir-motivo]");
          if (motivoEvoluir) motivoEvoluir.textContent = nivel >= 10
            ? game.i18n.localize("SHINOBI.Loc.NivelMaximo10") : "";
          // Onda 90 — desabilitar o botão focado (clique 9→10)
          // derrubava o foco p/ o body; vai p/ o campo de nível.
          if (nivel >= 10 && raiz.ownerDocument?.activeElement === botaoEvoluir)
            campoNivel?.focus?.(); }
        // Onda 90 — no change (saiu do campo), o valor exibido
        // normaliza p/ a faixa que será salva (11/vazio ≠ salvo).
        if (event?.type === "change" && event?.target === campoNivel && campoNivel)
          campoNivel.value = nivel;
        if (typeof montarVagas === "function") {
          const focoNome = event?.target?.matches?.('select[name^="escolha-"]') ? event.target.name : null;
          for (const [i, sel] of [...raiz.querySelectorAll('select[name^="escolha-"]')].entries())
            valoresVagas[i] = sel.value;
          montarVagas(raiz, nivel, valoresVagas);
          if (focoNome) raiz.querySelector(`select[name="${focoNome}"]`)?.focus();
        }
        for (const linha of raiz.querySelectorAll("[data-tecnica-nivel]")) {
          const desbloqueada = Number(linha.dataset.tecnicaNivel) <= nivel;
          const marca = linha.querySelector("[data-tecnica-marca]");
          if (marca) marca.textContent = desbloqueada ? "✓" : "·";
          const estado = linha.querySelector("[data-tecnica-estado]");
          if (estado) estado.textContent = desbloqueada
            ? `${game.i18n.localize("SHINOBI.Loc.Desbloqueada")} `
            : `${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")}: `;
          const bloqueada = linha.querySelector("[data-tecnica-bloqueada]");
          if (bloqueada) bloqueada.textContent = desbloqueada ? "" : ` (${game.i18n.localize("SHINOBI.PoderTecnicaBloqueada")})`;
        }
      };
      ligarUmaVez(raiz.querySelector("[data-evoluir]"), "evoluir", "click", () => {
        // Onda 196 — Evoluir parte do nível exibido ("2.9"→3, não "3.9").
        if (campoNivel) campoNivel.value = Math.min(10, nivelDoCampo(campoNivel.value) + 1);
        atualizar();
      });
      ligarUmaVez(campoNivel, "nivel", "input", atualizar);
      ligarUmaVez(raiz, "vagas", "change", atualizar);
      atualizar();
    }
  }), nomePoder);
  if (!resultado) return null;
  // Onda 157 — apagado/sem permissão com o diálogo aberto não
  // ressuscita o poder salvando por cima.
  if (actor.isEditable === false
    || (itemPoder && !(actor.items?.find?.((i) => i.id === itemPoder.id)))) {
    ui.notifications.warn(game.i18n.format("SHINOBI.Loc.PoderForaPersonagem",
      { nome: escaparHtml(nomePoder) }));
    return null;
  }
  const grupoAgora = (typeof actor.gruposPoderes === "function" ? actor.gruposPoderes() : []).find((g) => g.poderId === poderId);
  const itemAgora = actor?.items?.find?.((i) => i.type === "jutsu" && (i.system?.poderId ?? "") === poderId && !(i.system?.efeitoId ?? "")) ?? null;
  const escolhasAgora = Array.from({ length: 10 }, (_, i) => {
    const c = itemAgora
      ? escolhasPoderItem(itemAgora).find((x) => x.nivel === i + 1) : null;
    return c ? `${c.efeitoId}@${c.tier}` : "";
  });
  if (nivelUsadoValido(grupoAgora?.nivel ?? 1, { minimo: 1, comprado: 10 }) !== nivelAtual
    || (modelo !== "tecnicas-ganhas"
      && JSON.stringify(escolhasAgora) !== fotoEscolhas)) {
    ui.notifications.warn(game.i18n.format("SHINOBI.Loc.PoderMudouAberto",
      { nome: escaparHtml(nomePoder) }));
    return null;
  }
  // Onda 181/196 — nível forjado (array/hex/exp/texto) não cunha
  // nível; vazio/inválido mantém o atual (não derruba p/ 1), na
  // mesma leitura que a prévia do campo mostrou.
  const nivel = nivelDoCampo(resultado?.nivel);
  // Onda 181 — duplicada/fora das opções/forjada não entra ao
  // salvar (o contador já prometia): valida slot a slot contra
  // as mesmas opções exibidas, na ordem das escolhas anteriores.
  const escolhas = [];
  if (modelo !== "tecnicas-ganhas") {
    const ctx = contextoEscolha();
    for (let i = 0; i < nivel; i++) {
      const bruto = resultado?.[`escolha-${i}`];
      if (typeof bruto !== "string") continue;
      const [efeitoId, tierTxt] = bruto.split("@");
      const tier = /^\d+$/.test(tierTxt ?? "") ? Number(tierTxt) : Number.NaN;
      if (!efeitoId) continue;
      const opcoes = opcoesEscolhaNivelPoder(poderId,
        { slot: i + 1, escolhasAnteriores: escolhas, ctx });
      if (opcoes.some((o) => o.efeitoId === efeitoId && o.tier === tier))
        escolhas.push({ nivel: i + 1, efeitoId, tier });
      else if (opcoesExibidas[i]?.has(bruto)) {
        // Onda 226 — era opção válida na prévia e sumiu aberto.
        ui.notifications.warn(game.i18n.format("SHINOBI.Loc.OpcoesMudaramAberto",
          { nome: escaparHtml(nomePoder) }));
        return null;
      }
    }
  }
  // Onda 82 — falha de escrita vira aviso, nunca rejeição solta.
  // Onda 211 — try/catch no await: lançar síncrono (antes de
  // devolver promessa) escapava do .catch como rejeição solta.
  let res = null;
  try { res = await actor.atualizarPoder(poderId, { nivel, escolhas }); }
  catch { ui.notifications.warn(game.i18n.format("SHINOBI.Loc.SalvarPoderFalha",
      { nome: escaparHtml(nomePoder) })); return null; }
  if (res?.ok) { // onda 157: retorno sem arrays não lança pós-salvar
    if (!Array.isArray(res.criados)) res.criados = [];
    if (!Array.isArray(res.removidos)) res.removidos = [];
  }
  // Onda 196 — info usa o nível validado/salvo, não res.nivel cru
  // (ausente virava "Nv undefined"; texto entrava como HTML).
  if (res?.ok) ui.notifications.info(game.i18n.format(
    "SHINOBI.Loc.PoderSalvoInfo", { nome: escaparHtml(nomePoder),
      nv: game.i18n.localize("SHINOBI.Hud.NivelUsadoCurto"), nivel,
      criados: res.criados.length,
      adicionados: game.i18n.localize(plural(res.criados.length,
        "SHINOBI.Loc.EfeitoAdicionadoUm", "SHINOBI.Loc.EfeitosAdicionadosVarios")),
      removidos: res.removidos.length,
      removidosTexto: game.i18n.localize(plural(res.removidos.length,
        "SHINOBI.Loc.RemovidoUm", "SHINOBI.Loc.RemovidosVarios")) }));
  else if (res?.motivo) ui.notifications.warn(escaparHtml(res.motivo));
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
export function abrirDialogoEscolherEfeitosHijutsu(actor, itemId) {
  return umaVez(`hijutsu:${actor?.uuid ?? actor?.id ?? ""}:${itemId}`,
    () => abrirDialogoEscolherEfeitosHijutsuInterno(actor, itemId));
}
async function abrirDialogoEscolherEfeitosHijutsuInterno(actor, itemId) {
  const item = (actor?.items ?? []).find((i) => i.id === itemId && i.type === "hijutsu");
  if (!actor || !item || actor.isEditable === false) return null; // Onda 82
  const escolhidos = new Set(efeitosEscolhidosItem(item));
  // Onda 181 — elegível de um item só: abrir e salvar recalculam
  // do mesmo jeito (nível/clã mudados aberto não gravam fora).
  const elegiveisDe = (it) => {
    const estado = estadoEscolhaHijutsu(it);
    const posse = posseClaHijutsu(actor);
    return efeitosDoItemHijutsu(it)
      .filter((e) => !["Aptidão", "Item"].includes(e.acao ?? ""))
      // Onda 211 — Nv 0 (não comprado) nada desbloqueia, nem
      // efeito sem nível numérico (estadoEscolhaHijutsu, onda
      // 121): sem o gate, o diálogo oferecia/gravava conhecido
      // que o estado conta como acima do nível.
      // Posse real (sem legado forçado): técnica fora do par do
      // Mangekyou / sem a aptidão exigida não é oferecida p/ depois
      // sumir da ficha; já escolhido continua na lista p/ desmarcar.
      .filter((e) => estado.nivel >= 1
        && !(typeof e.nivel === "number" && e.nivel > estado.nivel)
        && (escolhidos.has(e.id) || efeitoClaHijutsuVisivel(e, posse)));
  };
  const elegiveis = elegiveisDe(item);
  if (!elegiveis.length) {
    ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.SemEfeitosRolaveis"));
    return null;
  }
  // Onda 157 — conhecido fora da lista atual (acima do nível/clã)
  // era removido em silêncio ao salvar; o contador avisa antes.
  const foraDaLista = [...escolhidos]
    .filter((id) => !elegiveis.some((e) => e.id === id)).length;
  const posseDialogo = posseClaHijutsu(actor);
  const notaPar = !posseDialogo.parMangekyou && !posseDialogo.legado
    && posseDialogo.talentos.some((t) => ["mangekyouSharingan",
      "eienNoMangekyouSharingan"].includes(t.system?.aptidaoId))
    ? `<p class="aviso">${escaparHtml(game.i18n.localize("SHINOBI.Loc.ParMangekyouPendente"))}</p>` : "";
  const linhas = notaPar + `<p data-contador-efeitos aria-live="polite"></p><fieldset class="poder-efeitos-conhecidos"><legend>${escaparHtml(game.i18n.localize("SHINOBI.Loc.EfeitosConhecidos"))}</legend>`
    + elegiveis.map((e, i) => `<label class="poder-efeito-vaga"><input type="checkbox" name="efeitos" value="${escaparHtml(e.id)}" ${escolhidos.has(e.id) ? "checked" : ""}${i === 0 ? " autofocus" : ""} /> ${escaparHtml(e.nome)}${typeof e.nivel === "number"
        ? ` — ${game.i18n.localize("SHINOBI.Hud.NivelUsadoCurto")} ${e.nivel}` : ""}</label>`).join("")
    + `</fieldset>`;
  const resultado = await dialogoSeguro(() => foundry.applications.api.DialogV2.input({
    window: { title: `${item.name} — ${game.i18n.localize("SHINOBI.Item.EscolherEfeitos")}` },
    content: `<div class="shinobi-no-sho shinobi-dialogo">${linhas}</div>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Salvar") },
    // Onda 90 — contador ao vivo: desmarcar tudo (limpar os
    // conhecidos ao salvar) nunca é silencioso.
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target ?? null;
      if (!raiz?.querySelector) return;
      const atualizarContador = () => {
        const marcados = [...raiz.querySelectorAll('input[name="efeitos"]:checked')].length;
        const contador = raiz.querySelector("[data-contador-efeitos]");
        if (contador) contador.textContent =
          game.i18n.format(plural(marcados,
            "SHINOBI.Loc.ContadorConhecidosUm",
            "SHINOBI.Loc.ContadorConhecidosVarios"),
            { n: marcados, total: elegiveis.length })
          + (marcados ? ""
            : game.i18n.localize("SHINOBI.Loc.SalvarLimpaConhecidos"))
          + (foraDaLista ? game.i18n.format(plural(foraDaLista,
              "SHINOBI.Loc.ContadorConhecidoForaUm",
              "SHINOBI.Loc.ContadorConhecidosForaVarios"),
              { n: foraDaLista }) : "");
      };
      ligarUmaVez(raiz, "contador-efeitos", "change", atualizarContador);
      atualizarContador();
    }
  }), item.name);
  if (!resultado) return null;
  // Onda 157 — item apagado/sem permissão aberto não grava órfão;
  // duplicado forjado não grava duas vezes.
  // Onda 181 — grava no item ATUAL (apagado e recriado com o
  // mesmo id não recebe no objeto velho) e só o que continua
  // elegível agora; escolhidos mudados aberto não são apagados.
  const itemAtual = (actor.items ?? []).find((i) => i.id === itemId && i.type === "hijutsu");
  if (actor.isEditable === false || !itemAtual) {
    ui.notifications.warn(game.i18n.format("SHINOBI.Loc.ItemForaPersonagem",
      { nome: escaparHtml(item.name) }));
    return null;
  }
  if (JSON.stringify([...efeitosEscolhidosItem(itemAtual)].sort())
    !== JSON.stringify([...escolhidos].sort())) {
    ui.notifications.warn(game.i18n.format(
      "SHINOBI.Loc.EfeitosConhecidosMudaram",
      { nome: escaparHtml(itemAtual.name) }));
    return null;
  }
  const elegiveisAgora = elegiveisDe(itemAtual);
  const bruto = resultado?.efeitos;
  // Onda 196 — checkbox único (sem RadioNodeList) pode voltar
  // booleano do FormDataExtended: true com 1 elegível é ele
  // marcado (antes limpava o conhecido); true com vários é
  // ambíguo e não apaga em silêncio.
  if (bruto === true && elegiveisAgora.length !== 1) {
    ui.notifications.warn(game.i18n.format("SHINOBI.Loc.LerEfeitosFalha",
      { nome: escaparHtml(itemAtual.name) }));
    return null;
  }
  const listaBruta = Array.isArray(bruto) ? bruto
    : bruto === true ? [elegiveisAgora[0].id]
    : bruto ? [bruto] : [];
  // Onda 226 — marcado elegível na abertura que deixa de ser
  // (nível/clã mudou aberto) não some em silêncio ao salvar;
  // fora da lista já na abertura segue na remoção avisada.
  if (listaBruta.some((id) => elegiveis.some((e) => e.id === id)
    && !elegiveisAgora.some((e) => e.id === id))) {
    ui.notifications.warn(game.i18n.format(
      "SHINOBI.Loc.EfeitosElegiveisMudaram",
      { nome: escaparHtml(itemAtual.name) }));
    return null;
  }
  const ids = [...new Set(listaBruta
    .filter((id) => elegiveisAgora.some((e) => e.id === id)))];
  // Onda 82/211 — idem: update que lança síncrono vira aviso.
  let salvo = false;
  try {
    await itemAtual.update({ "system.efeitosEscolhidos": ids, "system.escolhaDefinida": true });
    // R2: update que resolve sem aplicar afirmava salvo.
    salvo = JSON.stringify([...efeitosEscolhidosItem(itemAtual)].sort())
      === JSON.stringify([...ids].sort())
      && itemAtual.system?.escolhaDefinida === true;
  } catch { salvo = false; }
  if (!salvo) { ui.notifications.warn(game.i18n.format(
      "SHINOBI.Loc.SalvarEfeitosFalha",
      { nome: escaparHtml(itemAtual.name) })); return null; }
  ui.notifications.info(game.i18n.format(plural(ids.length,
    "SHINOBI.Loc.EfeitosEscolhidosInfoUm",
    "SHINOBI.Loc.EfeitosEscolhidosInfoVarios"),
    { nome: escaparHtml(itemAtual.name), n: ids.length }));
  return { ok: true, escolhidos: ids };
}
