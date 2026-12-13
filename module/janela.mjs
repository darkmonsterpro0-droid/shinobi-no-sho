/**
 * janela.mjs — Posição das janelas do sistema (v2.43.2)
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

/**
 * Garante a janela (ApplicationV2) dentro da área útil. Na primeira
 * vez por instância, com `centralizarNaPrimeira`, nasce centralizada
 * se estiver sem posição/fora da área; nas demais, só clampa (posição
 * válida escolhida pelo usuário não é mexida). Retorna a posição
 * aplicada ou null se nada mudou/sem ambiente.
 */
export function garantirJanelaNaTela(app, { centralizarNaPrimeira = false, centralizarSeFora = false, ambiente = ambienteJanela() } = {}) {
  try {
    if (!app?.position || !ambiente) return null;
    const primeira = !app._snsJanelaPosicionada;
    app._snsJanelaPosicionada = true;
    const area = areaUtilJanela(ambiente);
    // v2.44.1 — Tamanho REAL do elemento conta: se o conteúdo/faixa
    // empurra a janela além do width declarado, clampar pelo
    // declarado deixava a borda direita cortada mesmo "dentro".
    const efetiva = {
      ...app.position,
      width: Math.max(Number(app.position.width) || 0, app.element?.offsetWidth || 0) || app.position.width,
      height: Math.max(Number(app.position.height) || 0, app.element?.offsetHeight || 0) || app.position.height
    };
    const nova = posicaoNaArea(efetiva, area, {
      centralizar: centralizarSeFora || (centralizarNaPrimeira && primeira)
    });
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
 * v2.44.1 — Render de ABERTURA com posição/frente garantidas DEPOIS
 * do núcleo. Reteste ao vivo: a ficha de ator ainda nascia cortada
 * à direita e a de item abria invisível/atrás, mesmo com o clamp no
 * _onRender e bringToFront logo após render(true). Causa: o
 * ApplicationV2 posiciona/atribui z-index no fim do primeiro render
 * (depois do _onRender) e render() é assíncrono — o clamp do
 * _onRender era sobrescrito pela posição de nascimento do núcleo e
 * o bringToFront imediato caía antes de o elemento existir/ter
 * z-index (no-op). Aqui esperamos o render do núcleo terminar e só
 * então clampamos (centralizando se fora da área útil) e trazemos
 * para a frente; um segundo passe no próximo frame cobre o layout
 * assentando (fontes/faixa). Re-render interno (partes) não rouba
 * foco: só abertura (não renderizada, render(true) ou focus).
 */
export async function renderizarJanelaNaTela(app, superRender, options) {
  const abertura = !app?.rendered || options === true || !!options?.focus;
  const resultado = await superRender.call(app, options);
  if (abertura) {
    garantirJanelaNaTela(app, { centralizarSeFora: true });
    app.bringToFront?.();
    globalThis.requestAnimationFrame?.(() => {
      if (!app.rendered) return;
      garantirJanelaNaTela(app, { centralizarSeFora: true });
      app.bringToFront?.();
    });
  }
  return resultado;
}

/**
 * setPosition com clamp, para as classes de janela usarem no lugar do
 * padrão: arrastar/redimensionar também respeita a área útil (não
 * cobre a barra lateral nem sai da tela). Posição parcial é fundida
 * com a atual antes do clamp.
 */
export function setPositionNaTela(app, posicao, superSetPosition) {
  const fundida = { ...(app?.position ?? {}), ...(posicao ?? {}) };
  const ambiente = ambienteJanela();
  const final = ambiente ? posicaoNaArea(fundida, areaUtilJanela(ambiente)) : fundida;
  return superSetPosition.call(app, final);
}
