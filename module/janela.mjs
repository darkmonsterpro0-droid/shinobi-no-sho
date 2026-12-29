/**
 * janela.mjs — Posição das janelas do sistema (v2.44.2)
 * ---------------------------------------------------------------------------
 * Teste ao vivo 2026-12-13: a ficha do ator nascia cortada à direita
 * (fora da tela, cobrindo a barra lateral) e a ficha de item abria
 * fora da tela/invisível. Causa: as fichas só declaravam largura/
 * altura em DEFAULT_OPTIONS — left/top ficavam por conta do núcleo,
 * e o único clamp existente limitava o TAMANHO ao viewport, nunca a
 * POSIÇÃO. Este helper é a fonte única:
 *  - área útil = viewport menos a barra lateral direita do Foundry
 *    (#sidebar) e uma margem;
 *  - posição/tamanho sempre limitados à área útil (abertura,
 *    redimensionamento e posição salva fora da tela);
 *  - na primeira abertura, janela sem posição ou fora da área útil
 *    nasce centralizada no espaço útil.
 * As funções puras (areaUtilJanela/posicaoNaArea) não tocam no DOM —
 * são testáveis fora do Foundry; o ambiente (viewport/sidebar) entra
 * por parâmetro ou é lido de globalThis nas funções de aplicação.
 */

export const MARGEM_JANELA = 8;

/** Área útil para janelas: viewport sem a barra lateral direita. */
export function areaUtilJanela({ larguraViewport = 0, alturaViewport = 0, larguraBarraLateral = 0 } = {}) {
  const vw = Math.max(0, Number(larguraViewport) || 0);
  const vh = Math.max(0, Number(alturaViewport) || 0);
  const sidebar = Math.max(0, Math.min(Number(larguraBarraLateral) || 0, vw));
  const left = MARGEM_JANELA;
  const top = MARGEM_JANELA;
  const right = Math.max(left, vw - sidebar - MARGEM_JANELA);
  const bottom = Math.max(top, vh - MARGEM_JANELA);
  return { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

/**
 * Limita {left, top, width, height} à área útil. Com `centralizar`
 * (ou left/top ausentes/inválidos), centraliza na área útil em vez
 * de só encostar na borda — é o nascimento da janela e o resgate de
 * posição salva fora da tela.
 */
export function posicaoNaArea(posicao = {}, area, { centralizar = false } = {}) {
  const width = Math.max(1, Math.min(Number(posicao.width) || area.width, Math.max(1, area.width)));
  const height = Math.max(1, Math.min(Number(posicao.height) || area.height, Math.max(1, area.height)));
  const leftValido = Number.isFinite(posicao.left);
  const topValido = Number.isFinite(posicao.top);
  const foraDaArea = !leftValido || !topValido
    || posicao.left < area.left || posicao.top < area.top
    || posicao.left + width > area.right || posicao.top + height > area.bottom;
  let left;
  let top;
  if (centralizar && foraDaArea) {
    left = area.left + Math.max(0, Math.round((area.width - width) / 2));
    top = area.top + Math.max(0, Math.round((area.height - height) / 2));
  } else {
    left = leftValido ? posicao.left : area.left;
    top = topValido ? posicao.top : area.top;
    left = Math.max(area.left, Math.min(left, Math.max(area.left, area.right - width)));
    top = Math.max(area.top, Math.min(top, Math.max(area.top, area.bottom - height)));
  }
  return { left, top, width, height };
}

/** Largura visível da barra lateral direita do Foundry (0 se ausente/recolhida). */
export function larguraBarraLateral(doc = globalThis.document) {
  try {
    const sidebar = doc?.querySelector?.("#sidebar");
    if (!sidebar) return 0;
    const rect = typeof sidebar.getBoundingClientRect === "function" ? sidebar.getBoundingClientRect() : null;
    const largura = rect?.width ?? sidebar.offsetWidth ?? 0;
    // Só conta se encosta na borda direita do viewport (é a barra do
    // Foundry, não um elemento qualquer com esse id).
    const vw = globalThis.innerWidth || globalThis.window?.innerWidth || 0;
    if (rect && vw && rect.right < vw - 4) return 0;
    return Math.max(0, largura || 0);
  } catch {
    return 0;
  }
}

/** Ambiente atual (viewport + sidebar) ou null fora do navegador. */
export function ambienteJanela() {
  const vw = globalThis.innerWidth || globalThis.window?.innerWidth || 0;
  const vh = globalThis.innerHeight || globalThis.window?.innerHeight || 0;
  if (!vw || !vh) return null;
  return { larguraViewport: vw, alturaViewport: vh, larguraBarraLateral: larguraBarraLateral() };
}

/** Janela minimizada/destacada não é clampada (vive em outra
 * janela do navegador ou só como barra; innerWidth não vale). */
function janelaForaDoClamp(app) {
  if (!app || app.minimized || app.maximized) return true;
  if (app.window?.detached || app.options?.window?.detached) return true;
  const doc = app.element?.ownerDocument;
  if (doc && globalThis.document && doc !== globalThis.document) return true;
  return false;
}

/**
 * v2.44.2 — Clamp no ponto de extensão oficial do ApplicationV2
 * (pesquisa-janela-v14.md): TODA posição pedida (nascimento
 * cascade, arrastar, redimensionar, setPosition parcial do núcleo,
 * render com position, posição salva restaurada) passa por
 * _updatePosition e o núcleo aplica o retorno — impossível de
 * sobrescrever depois, ao contrário do clamp em _onRender e do
 * override de setPosition (que lutava com parciais do núcleo:
 * width:"auto", refit, minimizar/maximizar). width/height "auto"
 * são preservados; left/top indefinidos (cascade não resolvido)
 * centralizam na área útil com o tamanho declarado; posição
 * válida do usuário não é mexida.
 */
export function updatePositionNaTela(app, posicao, superUpdatePosition, ambiente = ambienteJanela()) {
  let resolvida;
  try { resolvida = superUpdatePosition?.call(app, posicao); } catch { resolvida = null; }
  if (!resolvida || typeof resolvida !== "object") {
    resolvida = { ...(app?.position ?? {}), ...(posicao ?? {}) };
  }
  if (!ambiente || janelaForaDoClamp(app)) return resolvida;
  const area = areaUtilJanela(ambiente);
  const padrao = app?.constructor?.DEFAULT_OPTIONS?.position ?? {};
  const numero = (v) => (Number.isFinite(v) ? v : null);
  let width = numero(resolvida.width);
  if (width !== null) width = Math.max(1, Math.min(width, Math.max(1, area.width)));
  let height = numero(resolvida.height);
  if (height !== null) height = Math.max(1, Math.min(height, Math.max(1, area.height)));
  const larguraRef = width ?? numero(padrao.width) ?? area.width;
  const alturaRef = height ?? numero(padrao.height) ?? area.height;
  let left = numero(resolvida.left);
  left = left === null
    ? area.left + Math.max(0, Math.round((area.width - larguraRef) / 2))
    : Math.max(area.left, Math.min(left, Math.max(area.left, area.right - larguraRef)));
  let top = numero(resolvida.top);
  top = top === null
    ? area.top + Math.max(0, Math.round((area.height - alturaRef) / 2))
    : Math.max(area.top, Math.min(top, Math.max(area.top, area.bottom - alturaRef)));
  return {
    ...resolvida, left, top,
    ...(width !== null ? { width } : {}),
    ...(height !== null ? { height } : {})
  };
}

/**
 * Resgate pós-render (posição salva inválida / tamanho real do
 * elemento maior que o declarado): só corrige o que está fora da
 * área útil, centralizando se fora. Sem rAF — com o clamp em
 * _updatePosition, o setPosition daqui já nasce clampado pelo
 * núcleo. Posição válida não é mexida.
 */
export function garantirJanelaNaTela(app, { centralizarSeFora = false, ambiente = ambienteJanela() } = {}) {
  try {
    if (!app?.position || !ambiente || janelaForaDoClamp(app)) return null;
    const area = areaUtilJanela(ambiente);
    const efetiva = {
      ...app.position,
      width: Math.max(Number(app.position.width) || 0, app.element?.offsetWidth || 0) || app.position.width,
      height: Math.max(Number(app.position.height) || 0, app.element?.offsetHeight || 0) || app.position.height
    };
    const nova = posicaoNaArea(efetiva, area, { centralizar: centralizarSeFora });
    const atual = app.position;
    if (nova.left === atual.left && nova.top === atual.top
      && nova.width === atual.width && nova.height === atual.height) return null;
    app.setPosition(nova);
    return nova;
  } catch {
    return null; // posição é cosmética; nunca quebra a abertura
  }
}

/**
 * v2.44.2 — Abertura oficial v14 (pesquisa-janela-v14.md): o
 * caminho de abertura é render({force:true}) — objeto, sem focus.
 * A detecção antiga (!rendered || true || focus) furava a
 * instância existente atrás/minimizada (ficha de item reaberta):
 * nem clamp nem bringToFront rodavam. Agora abertura cobre
 * force/focus/true/não-renderizada; depois do await, desminimiza
 * (bringToFront sozinho não desminimiza nem move para a tela),
 * resgata posição e traz para a frente. Assinatura completa
 * render(options, _options) repassada ao núcleo. Re-render
 * interno (partes) não rouba foco.
 */
export async function renderizarJanelaNaTela(app, superRender, options, _options) {
  const abertura = !app?.rendered || options === true || !!options?.force || !!options?.focus;
  const resultado = await superRender.call(app, options, _options);
  if (abertura) {
    if (app.minimized) { try { await app.maximize?.(); } catch { /* já restaurada */ } }
    garantirJanelaNaTela(app, { centralizarSeFora: true });
    app.bringToFront?.();
  }
  return resultado;
}

/** Frente 3 R32 — Retorno de foco pós-diálogo, helper único
 * (HUD R29/R30 + fichas): fechado o DialogV2 — inclusive os
 * diálogos internos de item.usar —, se o foco caiu p/ o body
 * ou p/ nó desconectado, refoca o botão gatilho equivalente
 * na raiz; foco já num controle conectado (o núcleo devolveu
 * ou o jogador clicou noutro lugar) nunca é roubado, e botão
 * oculto/dentro de details fechado não é focado. */
export function devolverFocoDialogo(raiz, acao) {
  if (!raiz?.querySelectorAll || !acao) return;
  const ativo = globalThis.document?.activeElement;
  if (ativo && ativo !== globalThis.document?.body
    && ativo.isConnected) return;
  const alvo = [...raiz.querySelectorAll(
    `button[data-action="${acao}"]`)]
    .find((b) => !b.hidden && !b.closest?.("[hidden]")
      && !b.closest?.("details:not([open])"));
  alvo?.focus?.();
}

/**
 * Onda 66 — Foco restaurado após render nas fichas de ator/item,
 * mesmo padrão do HUD: captura a identidade do controle focado
 * antes do render e refoca o equivalente se o foco caiu p/ o body
 * (render parcial troca o nó e o teclado perdia o lugar). Só
 * restaura se ninguém mais pegou o foco; controle sumido/
 * desabilitado/oculto não é focado. Seleção de texto acompanha.
 */
const SELETOR_FOCO_JANELA = "button, input, select, textarea, a[href], summary, [tabindex]";
function assinaturaFocoJanela(el) {
  const dados = Object.entries(el.dataset ?? {})
    .filter(([k]) => !k.startsWith("sns") && k !== "motivo")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`).join("&");
  // Onda 87 — identidade estável: dataset/name mandam. Texto e
  // aria-label mudam com o estado (Equipar→Desequipar, valor no
  // rótulo) e faziam o foco pular p/ o próximo controle; só
  // entram quando não há dataset nem name (summary, busca).
  const rotulo = dados || el.name ? ""
    : `${el.getAttribute?.("aria-label") ?? ""}|${(el.textContent ?? "")
      .trim().replace(/\s+/g, " ").slice(0, 80)}`;
  return [el.tagName, el.type ?? "", el.name ?? "", dados, rotulo].join("|");
}
const assinaturaDetalhe = (el) => `${el.className ?? ""}|${(el.querySelector?.("summary")?.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 80)}`;
export function capturarFocoJanela(app) {
  // Onda 93 — details aberto (Editar da arma, descrição completa,
  // conferência) fechava a cada submitOnChange/re-render e o foco
  // caía fora dele; o estado aberto acompanha o render.
  if (app?.element?.querySelectorAll)
    app._detalhesAbertos = [...app.element.querySelectorAll("details[open]")]
      .map(assinaturaDetalhe);
  const ativo = globalThis.document?.activeElement;
  if (!app?.element || !ativo || ativo === globalThis.document?.body
    || !app.element.contains?.(ativo) || !ativo.matches?.(SELETOR_FOCO_JANELA)) {
    if (app) app._focoAntesRender = null;
    return;
  }
  const assinatura = assinaturaFocoJanela(ativo);
  const todos = [...app.element.querySelectorAll(SELETOR_FOCO_JANELA)];
  const iguais = todos.filter((el) => assinaturaFocoJanela(el) === assinatura);
  app._focoAntesRender = {
    assinatura, indice: Math.max(0, iguais.indexOf(ativo)),
    // Onda 85 — ordem dos controles p/ fallback ao remover: se o
    // focado sumiu (Remover item), o foco cai p/ o próximo da
    // lista (aria-label com nome preservado na assinatura), não
    // p/ o body.
    ordem: todos.map((el) => assinaturaFocoJanela(el)),
    posicao: todos.indexOf(ativo),
    inicio: ativo.selectionStart ?? null, fim: ativo.selectionEnd ?? null
  };
}
export function restaurarFocoJanela(app) {
  const foco = app?._focoAntesRender;
  if (app) app._focoAntesRender = null;
  const detalhesAbertos = app?._detalhesAbertos;
  if (app) app._detalhesAbertos = null;
  if (detalhesAbertos?.length && app?.element?.querySelectorAll) {
    const restantes = new Map();
    for (const el of app.element.querySelectorAll("details")) {
      const a = assinaturaDetalhe(el);
      if (!restantes.has(a)) restantes.set(a, []);
      restantes.get(a).push(el);
    }
    for (const a of detalhesAbertos) {
      const el = restantes.get(a)?.shift();
      if (el) el.open = true;
    }
  }
  if (!foco || !app?.element) return;
  const ativo = globalThis.document?.activeElement;
  // Onda 69 — foco stale: se o jogador já focou outra janela/campo
  // durante o render assíncrono, restaurar roubaria o foco dele.
  // Só restaura quando o foco caiu p/ o body (nó trocado).
  if (ativo && ativo !== globalThis.document?.body) return;
  // Onda 87 — dentro de details fechado não é visível (o summary
  // dele é): focar lá dentro deixava o foco invisível.
  const visivel = (el) => !el.hidden && !el.disabled && !el.closest?.("[hidden]")
    && (el.tagName === "SUMMARY" || !el.closest?.("details:not([open])"));
  const controles = [...app.element.querySelectorAll(SELETOR_FOCO_JANELA)].filter(visivel);
  let alvo = controles
    .filter((el) => assinaturaFocoJanela(el) === foco.assinatura)[foco.indice];
  const exato = !!alvo;
  if (!alvo && Array.isArray(foco.ordem)) {
    // Onda 85 — controle removido: próximo controle que restou na
    // ordem capturada; sem próximo, o anterior; sem nenhum, o
    // título da janela/seção (tabindex=-1, só programático).
    // Onda 87 — duplicata resolve pela ocorrência na ordem, não
    // pela 1ª igual do documento (foco não salta p/ o topo).
    const restantes = new Map();
    for (const el of controles) {
      const a = assinaturaFocoJanela(el);
      if (!restantes.has(a)) restantes.set(a, []);
      restantes.get(a).push(el);
    }
    const ocorrencia = (i) => {
      const a = foco.ordem[i];
      const n = foco.ordem.slice(0, i + 1).filter((x) => x === a).length - 1;
      const lista = restantes.get(a) ?? [];
      return lista[Math.min(n, lista.length - 1)] ?? null;
    };
    for (let i = (foco.posicao ?? -1) + 1; i < foco.ordem.length && !alvo; i++)
      alvo = ocorrencia(i);
    for (let i = (foco.posicao ?? 0) - 1; i >= 0 && !alvo; i--)
      alvo = ocorrencia(i);
    // Onda 87 — ordem sem correspondência (controle sumiu p/
    // dentro de details fechado): primeiro visível, não o body.
    if (!alvo) alvo = controles[0] ?? null;
    if (!alvo) {
      alvo = [...(app.element.querySelectorAll?.("h1, h2, h3") ?? [])]
        .find((el) => !el.hidden && !el.closest?.("[hidden]")) ?? null;
      alvo?.setAttribute?.("tabindex", "-1");
    }
  }
  if (!alvo) return;
  try { alvo.focus({ preventScroll: true }); } catch { alvo.focus?.(); }
  if (exato && foco.inicio !== null && typeof alvo.setSelectionRange === "function") {
    try { alvo.setSelectionRange(foco.inicio, foco.fim ?? foco.inicio); } catch { /* tipo sem seleção */ }
  }
}

/**
 * Onda 66 — Botão desabilitado COM motivo vira focável:
 * `disabled` sai do Tab e o motivo nunca é anunciado; com
 * aria-disabled o teclado alcança, lê nome+motivo e a guarda de
 * clique de cada janela barra a ação avisando o motivo.
 * Onda 76 — motivo só explícito (data-motivo): title costuma ser
 * o NOME do item (equipamentos sem quantidade anunciava o nome
 * como motivo). Sem data-motivo, disabled continua disabled.
 */
export function tornarMotivoFocavel(raiz) {
  let total = 0;
  for (const botao of raiz?.querySelectorAll?.("button:disabled[data-motivo]") ?? []) {
    const motivo = botao.dataset?.motivo?.trim();
    if (!motivo) continue;
    botao.dataset.snsMotivo = motivo;
    botao.disabled = false;
    botao.setAttribute("aria-disabled", "true");
    // Onda 90 — motivo no nome acessível (não só no clique):
    // quem navega por teclado ouve o porquê ao focar, sem
    // precisar tentar executar. Sem duplicar se já consta.
    const rotulo = botao.getAttribute?.("aria-label")?.trim();
    if (rotulo && !rotulo.includes(motivo))
      botao.setAttribute("aria-label", `${rotulo} — ${motivo}`);
    total++;
  }
  // Onda 87 — input/textarea disabled+motivo (Patente, NC): vira
  // readonly focável, sem name (readonly submeteria o valor como
  // se fosse edição; disabled não submetia) e com o motivo no
  // nome acessível. Select não tem readonly: segue disabled.
  for (const campo of raiz?.querySelectorAll?.(
    "input:disabled[data-motivo], textarea:disabled[data-motivo]") ?? []) {
    // Onda 93 — checkbox/radio não tem readonly: converter
    // destravaria o toggle. Segue disabled.
    if (campo.tagName === "BUTTON" || campo.dataset?.snsMotivo
      || campo.type === "checkbox" || campo.type === "radio") continue;
    const motivo = campo.dataset?.motivo?.trim();
    if (!motivo) continue;
    campo.dataset.snsMotivo = motivo;
    campo.disabled = false;
    campo.readOnly = true;
    campo.removeAttribute?.("name");
    campo.setAttribute("aria-disabled", "true");
    const rotulo = campo.getAttribute?.("aria-label")
      ?? campo.closest?.("label")?.textContent?.trim().replace(/\s+/g, " ");
    campo.setAttribute("aria-label",
      rotulo ? `${rotulo} — ${motivo}` : motivo);
    total++;
  }
  return total;
}

/** Guarda (captura, antes da delegação de ações): aria-disabled
 * com motivo não executa; avisa o motivo uma vez por clique. */
export function ligarGuardaMotivo(app, avisar) {
  if (!app?.element || typeof app._ligar !== "function") return;
  app._ligar(app.element, "click", (event) => {
    const botao = event.target?.closest?.('button[aria-disabled="true"][data-sns-motivo]');
    if (!botao) return;
    event.preventDefault();
    event.stopPropagation();
    avisar?.(botao.dataset.snsMotivo);
  }, { capture: true, chave: "guarda-motivo" });
}

/**
 * Onda 69 — Trava EM EXECUÇÃO (não janela de tempo): a mesma ação
 * (chave) não reentra enquanto a anterior não conclui — diálogo
 * aberto, update lento ou macro repetida não executam 2×. Release
 * velho não libera execução nova (token por tentativa).
 */
export function criarTravaExecucao() {
  const emExecucao = new Map();
  return {
    tentar(chave) {
      if (!chave || emExecucao.has(chave)) return chave ? null : () => {};
      const token = {};
      emExecucao.set(chave, token);
      return () => { if (emExecucao.get(chave) === token) emExecucao.delete(chave); };
    },
    executando(chave) { return emExecucao.has(chave); }
  };
}

/**
 * Onda 69 — Envolve os handlers de `actions` (ApplicationV2) com a
 * trava em execução, no próprio DEFAULT_OPTIONS.actions: clique na
 * janela e macro (que chama o mesmo handler) passam pela mesma
 * trava. Navegação/repetível entra em `semTrava`. Segunda chamada
 * em execução é no-op (retorna undefined, sem aviso — o primeiro
 * clique já está visível em andamento). Erro propaga e libera.
 */
export function envolverAcoesComTrava(acoes, { semTrava = new Set(), chaveDe = null, trava = criarTravaExecucao() } = {}) {
  for (const [nome, handler] of Object.entries(acoes ?? {})) {
    if (typeof handler !== "function" || semTrava.has(nome) || handler._snsComTrava) continue;
    const envolvido = async function (event, target) {
      const chave = chaveDe ? chaveDe.call(this, nome, target?.dataset ?? {})
        : `${nome}|${Object.entries(target?.dataset ?? {}).sort().map(([k, v]) => `${k}=${v}`).join("&")}`;
      const liberar = trava.tentar(chave);
      if (!liberar) return undefined;
      try { return await handler.call(this, event, target); }
      finally { liberar(); }
    };
    envolvido._snsComTrava = true;
    acoes[nome] = envolvido;
  }
  return acoes;
}

/**
 * Onda 85 — Numérico vazio no submit da ficha: apagar o campo
 * fazia o FormData mandar null/"" e a validação do DataModel
 * rejeitava o patch INTEIRO (a edição dos outros campos sumia
 * junto). Campo numérico vazio é descartado (vale o valor
 * gravado; re-render mostra de volta); texto vazio continua
 * valendo (limpar patente/clã é edição real). null não é valor
 * válido em nenhum campo destas fichas: sai sempre.
 */
export function descartarNumericosVazios(dados, form) {
  const numericos = new Set(
    [...(form?.querySelectorAll?.('input[type="number"][name]') ?? [])]
      .map((el) => el.name).filter(Boolean));
  let descartados = 0;
  for (const chave of Object.keys(dados ?? {})) {
    if (dados[chave] === null
      || (dados[chave] === "" && numericos.has(chave))) {
      delete dados[chave];
      descartados++;
    }
  }
  return descartados;
}
