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

/** Clampa uma posição (parcial ou completa) à área útil atual. */
export function clampPosicaoJanela(posicao = {}, ambiente = ambienteJanela()) {
  if (!ambiente) return posicao;
  return posicaoNaArea(posicao, areaUtilJanela(ambiente));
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
