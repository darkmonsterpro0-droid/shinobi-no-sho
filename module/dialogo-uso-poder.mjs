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

import { escaparHtml, ligarUmaVez } from "./registro.mjs";
import { nivelUsadoValido } from "./config.mjs";

// Onda 157 — duplo abrir (clique duplo) empilhava dois modais e
// confirmar os dois cobrava 2×; o 2º vira cancelamento (sem gasto).
// Modal já bloqueia a tela, então mesmo título aberto = duplicado.
const abertos = new Set();
async function umaVez(chave, duplicado, abrir) {
  if (abertos.has(chave)) {
    // v3.77.360 lote B: duplicado não cancela mudo — o jogador
    // sabe que já há um diálogo deste uso aberto.
    try { ui.notifications?.warn(game.i18n?.localize?.("SHINOBI.Loc.DialogoUsoJaAberto") ?? "SHINOBI.Loc.DialogoUsoJaAberto"); } catch { /* sem ui */ }
    return duplicado;
  }
  abertos.add(chave);
  try { return await abrir(); } finally { abertos.delete(chave); }
}
const tituloValido = (titulo) =>
  typeof titulo === "string" && titulo.trim() ? titulo
    : (game.i18n?.localize?.("SHINOBI.Loc.Uso") ?? "Uso");

// Onda 241 — idem dialogo-poder: DialogV2 lançando síncrono
// escapava do .catch como rejeição solta e rejeitando sumia em
// silêncio; falha ao abrir = cancelar com aviso, sem gasto.
async function dialogoSeguro(abrir, rotulo) {
  try { return await abrir(); }
  catch {
    ui.notifications.warn(game.i18n.format("SHINOBI.Loc.DialogoAbrirFalhaGasto",
      { nome: escaparHtml(rotulo) }));
    return null;
  }
}

/**
 * Abre o diálogo e retorna o nível usado escolhido (preso a
 * [minimo, comprado]) ou null se cancelado — cancelar não gasta nada.
 * `preview(nivel)` retorna linhas de texto do preview naquele nível.
 */
export function abrirDialogoUsoPoder(opcoes = {}) {
  return umaVez(`uso:${tituloValido(opcoes?.titulo)}`, null,
    () => abrirDialogoUsoPoderInterno(opcoes ?? {}));
}
async function abrirDialogoUsoPoderInterno({ titulo, minimo = 1, comprado = 10, padrao = null, preview = null, opcaoSemCusto = false, cenaOpcoes = [], escolha = null } = {}) {
  titulo = tituloValido(titulo);
  // Onda 157 — normaliza igual à raiz (config): mínimo fracionário/
  // forjado vazava p/ min=, teto passava de 10 e padrão NaN virava
  // nível NaN (custo NaN). Padrão inválido = máximo (vazio=máximo).
  minimo = nivelUsadoValido(minimo, { minimo: 1, comprado: 10 });
  const teto = nivelUsadoValido(comprado, { minimo, comprado: 10 });
  // Onda 211 — inválido de verdade = máximo: "1e1"/"0x5"/true/
  // " "/[]/0 passavam no Number() finito e caíam no mínimo via
  // nivelUsadoValido, contra o prometido acima. Só número ≥1
  // ou string decimal ≥1 (mesma leitura do finitoOu) é padrão.
  const padraoOk = (typeof padrao === "number"
      && Number.isFinite(padrao) && padrao >= 1)
    || (typeof padrao === "string"
      && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(padrao.trim())
      && Number(padrao) >= 1);
  const inicial = nivelUsadoValido(padraoOk ? padrao : teto,
    { minimo, comprado: teto });
  const cenaLista = (Array.isArray(cenaOpcoes) ? cenaOpcoes : [])
    .filter((o) => o && /^[a-zA-Z]+$/.test(o.id ?? ""));
  // Lote LB 2026-12-27: escolha única (ex.: sentido do Anular
  // Sentido) — select rotulado, valor whitelist do chamador.
  const escolhaLista = (Array.isArray(escolha?.opcoes) ? escolha.opcoes : [])
    .filter((o) => o && /^[a-zA-Z]+$/.test(o.valor ?? ""));
  const textos = (nivel, semCusto = false, cena = {}) => {
    // Prévia é só exibição: quebrada não derruba o uso.
    try {
      const t = typeof preview === "function"
        ? preview(nivel, semCusto, cena) : [];
      return (Array.isArray(t) ? t : []).filter(Boolean);
    } catch { return []; }
  };
  // Onda 82 — prévia vazia é explícita; aria-live só no resumo de
  // 1 linha (a lista inteira relida a cada tecla era ruído).
  // Onda 196 — lista e resumo saem do MESMO cálculo (antes
  // preview() rodava 2× por estado e o resumo sr-only podia
  // divergir da lista visível).
  const previa = (nivel, semCusto = false, cena = {}) => {
    const t = textos(nivel, semCusto, cena);
    return {
      lista: t.length ? t.map((l) => `<li>${escaparHtml(l)}</li>`).join("")
        : `<li>${escaparHtml(game.i18n.localize("SHINOBI.Loc.SemPreviaNivel"))}</li>`,
      resumo: t[0] ?? game.i18n.localize("SHINOBI.Loc.SemPreviaNivel")
    };
  };
  const previaInicial = previa(inicial);
  const resultado = await dialogoSeguro(() => foundry.applications.api.DialogV2.input({
    window: { title: `${titulo} — ${game.i18n.localize("SHINOBI.Usar")}` },
    content: `<div class="shinobi-no-sho shinobi-dialogo">
      <p><label>${escaparHtml(game.i18n.format("SHINOBI.Loc.NivelUsadoMaxComprado", { teto }))}
        <input type="number" inputmode="numeric" name="nivelUsado" min="${minimo}" max="${teto}" step="1" value="${inicial}" autofocus /></label></p>
      ${opcaoSemCusto ? `<p><label><input type="checkbox" name="canhaoSemCusto" /> ${escaparHtml(game.i18n.localize("SHINOBI.Loc.CanhaoSemCusto"))}</label></p>` : ""}
      ${cenaLista.map((o) => `<p><label><input type="checkbox" name="cena_${o.id}" /> ${escaparHtml(o.label)}</label></p>`).join("")}
      ${escolhaLista.length ? `<p><label>${escaparHtml(escolha.label ?? game.i18n.localize("SHINOBI.Loc.EscolhaUso"))} <select name="escolhaUso">${escolhaLista.map((o) => `<option value="${o.valor}">${escaparHtml(o.label)}</option>`).join("")}</select></label></p>` : ""}
      <p data-preview-resumo aria-live="polite" class="sr-only">${escaparHtml(previaInicial.resumo)}</p>
      <ul data-preview-uso>${previaInicial.lista}</ul>
    </div>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Usar") },
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target ?? null;
      if (!raiz?.querySelector) return;
      const campo = raiz.querySelector('input[name="nivelUsado"]');
      const caixaSemCusto = raiz.querySelector('input[name="canhaoSemCusto"]');
      const caixa = raiz.querySelector("[data-preview-uso]");
      const caixaResumo = raiz.querySelector("[data-preview-resumo]");
      const cenaAtual = () => Object.fromEntries(cenaLista
        .filter((o) => raiz.querySelector(
          `input[name="cena_${o.id}"]`)?.checked)
        .map((o) => [o.id, true]));
      const atualizar = (event) => {
        const nivel = campo?.value === "" || campo?.value == null ? inicial
          : nivelUsadoValido(campo.value, { minimo, comprado: teto });
        // Onda 90 — no change, campo normaliza p/ o nível que
        // será usado (digitado fora da faixa divergia do uso).
        if (event?.type === "change" && campo) campo.value = nivel;
        const p = previa(nivel, !!caixaSemCusto?.checked, cenaAtual());
        if (caixa) caixa.innerHTML = p.lista;
        if (caixaResumo) caixaResumo.textContent = p.resumo;
      };
      ligarUmaVez(campo, "nivelUso", "input", atualizar);
      ligarUmaVez(campo, "nivelUsoChange", "change", atualizar);
      ligarUmaVez(caixaSemCusto, "semCusto", "change", atualizar);
      for (const o of cenaLista)
        ligarUmaVez(raiz.querySelector(`input[name="cena_${o.id}"]`),
          `cena-${o.id}`, "change", atualizar);
      atualizar();
    }
  }), titulo);
  if (!resultado) return null;
  const nivelUsado = resultado.nivelUsado === "" || resultado.nivelUsado == null
    ? inicial : nivelUsadoValido(resultado.nivelUsado, { minimo, comprado: teto });
  // Com opção sem custo/cena, devolve objeto; sem, o número.
  if (opcaoSemCusto || cenaLista.length || escolhaLista.length) return { nivelUsado,
    semCusto: !!resultado.canhaoSemCusto,
    escolha: escolhaLista.some((o) => o.valor === resultado.escolhaUso)
      ? resultado.escolhaUso : null,
    cena: Object.fromEntries(cenaLista
      .filter((o) => resultado[`cena_${o.id}`])
      .map((o) => [o.id, true])) };
  return nivelUsado;
}

/** v2.63.2 — Diálogo de uso simples (jutsu básico/manual, ex.:
 * Bunshin): confirma custo/execução antes de gastar; cancelar não
 * gasta nada. Só abre com Shift+clique (opções, v2.68.0). */
export function abrirDialogoUsoSimples(opcoes = {}) {
  return umaVez(`simples:${tituloValido(opcoes?.titulo)}`, false,
    () => abrirDialogoUsoSimplesInterno(opcoes ?? {}));
}
async function abrirDialogoUsoSimplesInterno({ titulo, linhas = [] } = {}) {
  titulo = tituloValido(titulo);
  // Onda 90 — sem linhas, estado vazio explícito (diálogo só
  // com "Usar" parecia quebrado e não dizia o que confirma).
  const itens = (Array.isArray(linhas) ? linhas : []).filter(Boolean)
    .map((l) => `<li>${escaparHtml(l)}</li>`).join("")
    || `<li>${escaparHtml(game.i18n.localize("SHINOBI.Loc.SemDetalhesUso"))}</li>`;
  const resultado = await dialogoSeguro(() => foundry.applications.api.DialogV2.prompt({
    window: { title: `${titulo} — ${game.i18n.localize("SHINOBI.Usar")}` },
    content: `<div class="shinobi-no-sho shinobi-dialogo"><ul data-preview-uso>${itens}</ul></div>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Usar") }
  }), titulo);
  return resultado !== null && resultado !== undefined;
}

/** Decisão 34 (2026-12-28): seletor da arma do Criar Arma ao usar
 * (LB pp.95-96) — busca sem acento filtra a lista, bloqueada mostra
 * o motivo e não seleciona, cancelar devolve null sem gasto. Sem
 * página na UI. Retorna o armaId escolhido. */
export function abrirDialogoCriarArma(opcoes = {}) {
  return umaVez(`criar-arma:${tituloValido(opcoes?.titulo)}`, null,
    () => abrirDialogoCriarArmaInterno(opcoes ?? {}));
}
async function abrirDialogoCriarArmaInterno({ titulo, armas = [] } = {}) {
  titulo = tituloValido(titulo);
  const lista = (Array.isArray(armas) ? armas : [])
    .filter((a) => a && /^[a-zA-Z0-9]+$/.test(a.id ?? ""));
  if (!lista.some((a) => !a.bloqueada)) return null;
  const semAcento = (s) => String(s ?? "").normalize("NFD")
    .replace(/[̀-ͯ]/g, "").toLowerCase();
  const rotulo = (a) => `${a.nome} — ${a.categoria}`
    + (a.danoArma ? ` · +${a.danoArma}` : "")
    + (a.bloqueada && a.motivo ? ` (${a.motivo})` : "");
  const resultado = await dialogoSeguro(() => foundry.applications.api.DialogV2.input({
    window: { title: titulo },
    content: `<div class="shinobi-no-sho shinobi-dialogo">
      <p><label>${escaparHtml(game.i18n.localize("SHINOBI.Loc.CriarArmaBuscar"))}
        <input type="search" name="buscaArma" autocomplete="off" /></label></p>
      <p><label>${escaparHtml(game.i18n.localize("SHINOBI.Loc.CriarArmaEscolher"))}
        <select name="armaId" size="8" autofocus>${lista.map((a) =>
          `<option value="${a.id}" data-busca="${escaparHtml(semAcento(`${a.nome} ${a.categoria}`))}"${a.bloqueada ? " disabled" : ""}>${escaparHtml(rotulo(a))}</option>`).join("")}</select></label></p>
      <p>${escaparHtml(game.i18n.localize("SHINOBI.Loc.CriarArmaCusto"))}</p>
    </div>`,
    modal: true,
    rejectClose: false,
    ok: { label: game.i18n.localize("SHINOBI.Usar") },
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target ?? null;
      const busca = raiz?.querySelector?.('input[name="buscaArma"]');
      const seletor = raiz?.querySelector?.('select[name="armaId"]');
      if (!busca || !seletor) return;
      ligarUmaVez(busca, "buscaArma", "input", () => {
        const termo = semAcento(busca.value);
        for (const op of seletor.options)
          op.hidden = !!termo && !op.dataset.busca.includes(termo);
        const visivel = [...seletor.options]
          .find((op) => !op.hidden && !op.disabled);
        if (visivel && seletor.selectedOptions[0]?.hidden)
          seletor.value = visivel.value;
      });
    }
  }), titulo);
  const escolhida = lista.find((a) => a.id === resultado?.armaId
    && !a.bloqueada);
  return escolhida?.id ?? null;
}
