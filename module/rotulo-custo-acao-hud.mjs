// Frente 3 R13 — rótulo de custo de ação do HUD localizado.
// Causa: o selo .hud-custo e o contexto de usos de aptidão montavam
// "Padrão/Movimento/Parcial/Completa/Livre/Reação" em PT fixo (mapa
// no HUD + dataset cru nos templates), vazando em en no botão e no
// leitor de tela. Fonte única: id de custo → chave existente (só
// Reação é nova); texto cru do dataset/catálogo só localiza quando
// é exatamente um custo (ou custos separados por "/") — complemento
// de conteúdo ("Padrão (concentração)") passa intacto, sem inventar.
// `localizar(chave, reserva)` é o locHud do HUD (reserva = PT atual).
const CUSTO_ACAO_HUD = Object.freeze({
  padrao: ["SHINOBI.Hud.CustoAcaoPadrao", "Padrão"],
  movimento: ["SHINOBI.Hud.CustoAcaoMovimento", "Movimento"],
  parcial: ["SHINOBI.Loc.Parcial", "Parcial"],
  completa: ["SHINOBI.Loc.Completa", "Completa"],
  livre: ["SHINOBI.Loc.Livre", "Livre"],
  reacao: ["SHINOBI.Loc.Reacao", "Reação"]
});
const ID_POR_TEXTO = Object.freeze(Object.fromEntries(
  Object.entries(CUSTO_ACAO_HUD).map(([id, [, reserva]]) =>
    [reserva.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), id])));

/** Rótulo localizado de um id de custo (padrao/movimento/…). */
export function rotuloCustoAcaoHud(id, localizar) {
  const entrada = Object.hasOwn(CUSTO_ACAO_HUD, id ?? "")
    ? CUSTO_ACAO_HUD[id] : null;
  if (!entrada) return String(id ?? "");
  return typeof localizar === "function"
    ? localizar(entrada[0], entrada[1]) : entrada[1];
}

/** Localiza texto de custo cru ("Padrão", "Parcial / Movimento");
 * qualquer outra coisa volta como veio. */
export function localizarCustoAcaoHud(texto, localizar) {
  const bruto = String(texto ?? "").trim();
  if (!bruto) return "";
  const partes = bruto.split("/").map((p) => p.trim());
  const ids = partes.map((p) => ID_POR_TEXTO[
    p.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()]);
  if (ids.some((id) => !id)) return bruto;
  return ids.map((id) => rotuloCustoAcaoHud(id, localizar)).join(" / ");
}

// Frente 3 R15 — chip de alcance do sentido (HUD + ficha do ator):
// mostra atual → próximo e o custo DECLARADO do próximo modo antes
// do clique (Progressivo do Byakugan: metade do Rastrear p/ cima,
// LB p.159, via custoChakra de alcanceModos/sensores.mjs; Maximizado
// via custoSenjutsu). Sem custo declarado (Kagura/Apagar Presença:
// não consta) nenhum número é inventado; voltar ao padrão é grátis.
// Antes o chip exibia o id cru ("padrao") e escondia o custo.
const ROTULO_ALCANCE_SENTIDO = Object.freeze({
  padrao: ["SHINOBI.Loc.AlcancePadrao", "Padrão"],
  estendido: ["SHINOBI.Loc.AlcanceEstendido", "Estendido"],
  progressivo: ["SHINOBI.Loc.AlcanceProgressivo", "Progressivo"],
  maximizado: ["SHINOBI.Loc.AlcanceMaximizado", "Maximizado"]
});
export function textoChipAlcanceSentido(sentido, localizar) {
  const loc = typeof localizar === "function"
    ? localizar : (_chave, reserva) => reserva;
  const rotulo = (id) => {
    const entrada = Object.hasOwn(ROTULO_ALCANCE_SENTIDO, id ?? "")
      ? ROTULO_ALCANCE_SENTIDO[id] : null;
    return entrada ? loc(entrada[0], entrada[1]) : String(id ?? "");
  };
  const modos = Array.isArray(sentido?.alcanceModos)
    ? sentido.alcanceModos : [];
  const ordem = ["padrao", ...modos.map((m) => m?.id)];
  const atual = ordem.includes(sentido?.alcanceModo)
    ? sentido.alcanceModo : "padrao";
  const proximoId = ordem[(ordem.indexOf(atual) + 1) % ordem.length];
  const proximo = modos.find((m) => m?.id === proximoId);
  const custo = typeof proximo?.custoChakra === "number"
      && proximo.custoChakra > 0
    ? ` · ${proximo.custoChakra} ${loc("SHINOBI.Loc.ChakraMinusculo", "chakra")}`
    : typeof proximo?.custoSenjutsu === "number" && proximo.custoSenjutsu > 0
      ? ` · ${proximo.custoSenjutsu} ${loc("SHINOBI.ChakraSenjutsu", "Chakra Senjutsu")}`
      : "";
  return `${loc("SHINOBI.Hud.Alcance", "Alcance")}: ${rotulo(atual)} → ${rotulo(proximoId)}${custo}`;
}

const textoRotulo = (v) => typeof v === "string" ? v.trim()
  : typeof v === "number" && Number.isFinite(v) ? String(v) : "";
const locFmtRotulo = (localizar) => {
  const loc = typeof localizar === "function"
    ? localizar : (_chave, reserva) => reserva;
  return { loc, fmt: (chave, reserva, valores = {}) =>
    loc(chave, reserva).replace(/\{(\w+)\}/g,
      (_, nome) => String(valores[nome] ?? "")) };
};
// R15 — selos/subtítulo/slots de fichaAptidaoComum/fichaPoderComum/
// fichaPoderRestrito (config.mjs) chegam em PT fixo: localiza na
// superfície (ficha do item chama), sem tocar config/catálogo nem valor
// gravado. Texto de conteúdo (natureza, tipo Ninjutsu/Genjutsu,
// nome de efeito/clã, "Hijutsu") passa intacto; PT idêntico.
const CHAVE_SELO_FICHA = {
  "Geral": "SHINOBI.Loc.FichaCategoriaGeral",
  "Técnica": "SHINOBI.Loc.FichaCategoriaTecnica",
  "Manobra": "SHINOBI.Loc.FichaCategoriaManobra",
  "Combate": "SHINOBI.Loc.FichaCategoriaCombate",
  "Shinobi": "SHINOBI.Loc.FichaCategoriaShinobi",
  "Modo Shinobi": "SHINOBI.Loc.FichaSeloModoShinobi",
  "1 chakra/turno": "SHINOBI.Loc.FichaSeloChakraTurno",
  "Pergunta no início do turno": "SHINOBI.Loc.FichaSeloPerguntaInicioTurno",
  "Modo de defesa": "SHINOBI.Loc.FichaSeloModoDefesa",
  "Modo de ataque": "SHINOBI.Loc.FichaSeloModoAtaque",
  "1 de ataque + 1 de defesa": "SHINOBI.Loc.FichaSeloAtaqueDefesa",
  "Uso direto": "SHINOBI.Loc.FichaSeloUsoDireto",
  "Ação": "SHINOBI.Loc.FichaSeloAcao",
  "Defesa": "SHINOBI.Loc.FichaSeloDefesa",
  "Controle": "SHINOBI.Loc.FichaSeloControle",
  "Modo": "SHINOBI.Loc.FichaSeloModo",
  "Uso": "SHINOBI.Loc.FichaSeloUso",
  "Passiva": "SHINOBI.Loc.FichaSeloPassiva",
  "Genérica: pode repetir p/ outra escolha": "SHINOBI.Loc.FichaSeloGenerica",
  "Técnicas ganhas por nível": "SHINOBI.Loc.FichaModeloTecnicasGanhas",
  "Efeitos escolhidos (1 por nível)": "SHINOBI.Loc.FichaModeloEfeitosEscolhidos",
  "Efeitos escolhidos": "SHINOBI.Loc.FichaSeloEfeitosEscolhidos"
};
const localizarRotuloSeloFicha = (rotulo, loc, fmt) => {
  const bruto = textoRotulo(rotulo);
  if (CHAVE_SELO_FICHA[bruto]) return loc(CHAVE_SELO_FICHA[bruto], bruto);
  const nivelDe = bruto.match(/^Nível (\d+) de (\d+)$/);
  if (nivelDe) return fmt("SHINOBI.Loc.FichaSeloNivelDe", bruto,
    { n: nivelDe[1], max: nivelDe[2] });
  const nivel = bruto.match(/^Nível (\d+)$/);
  if (nivel) return fmt("SHINOBI.Loc.FichaSeloNivel", bruto,
    { n: nivel[1] });
  const cla = bruto.match(/^Clã (.+)$/);
  if (cla) return fmt("SHINOBI.Loc.FichaClaNome", bruto,
    { nome: cla[1] });
  return localizarCustoAcaoHud(bruto, loc);
};
// Frente 3 R16 — rotuloChip do Poder no HUD (apresentacaoEfeito,
// automacao.mjs) chegava em PT fixo ao chip/title em en: Passiva/
// Modo/Defesa/Reação/Controle + "Acima do nível / não escolhido"
// (montado no HUD). Localiza na superfície reusando as chaves de
// selo da R15; qualquer outro texto (conteúdo) passa intacto.
const CHAVE_CHIP_HUD = {
  "Reação": "SHINOBI.Loc.Reacao",
  "Acima do nível / não escolhido":
    "SHINOBI.Loc.ChipAcimaNivelNaoEscolhido"
};
export function localizarRotuloChipHud(texto, localizar) {
  const { loc } = locFmtRotulo(localizar);
  const bruto = textoRotulo(texto);
  const chave = CHAVE_CHIP_HUD[bruto] ?? CHAVE_SELO_FICHA[bruto];
  return chave ? loc(chave, bruto) : bruto;
}
export function localizarSeloFichaItem(selo, localizar) {
  const { loc, fmt } = locFmtRotulo(localizar);
  return { ...selo, rotulo: localizarRotuloSeloFicha(selo?.rotulo, loc, fmt) };
}
const CHAVE_SUBTITULO_FICHA = {
  "Aptidão": "SHINOBI.Loc.Aptidao",
  "Aptidão Shinobi · Modo Shinobi": "SHINOBI.Loc.FichaSubtituloAptidaoShinobiModo",
  "Aptidão de Técnica": "SHINOBI.Loc.FichaSubtituloAptidaoTecnica",
  "Aptidão de Manobra": "SHINOBI.Loc.FichaSubtituloAptidaoManobra",
  "Poder comum": "SHINOBI.Loc.FichaPoderComum"
};
export function localizarSubtituloFichaItem(subtitulo, localizar) {
  const { loc, fmt } = locFmtRotulo(localizar);
  const bruto = textoRotulo(subtitulo);
  if (CHAVE_SUBTITULO_FICHA[bruto])
    return loc(CHAVE_SUBTITULO_FICHA[bruto], bruto);
  const aptidaoCat = bruto.match(/^Aptidão (Geral|Combate|Shinobi)$/);
  if (aptidaoCat) return fmt(
    "SHINOBI.Loc.FichaSubtituloAptidaoCategoria", bruto,
    { categoria: localizarRotuloSeloFicha(aptidaoCat[1], loc, fmt) });
  const poderTipo = bruto.match(/^Poder comum · (.+)$/);
  if (poderTipo) return fmt(
    "SHINOBI.Loc.FichaSubtituloPoderComumTipo", bruto,
    { tipo: poderTipo[1] });
  const restritoCla = bruto.match(/^(.+) · Clã (.+)$/);
  if (restritoCla) return fmt(
    "SHINOBI.Loc.FichaSubtituloRestritoCla", bruto,
    { tipo: restritoCla[1] === "Poder restrito"
        ? loc("SHINOBI.Loc.PoderRestritoRotulo", restritoCla[1])
        : restritoCla[1],
      nome: restritoCla[2] });
  return bruto;
}
const CHAVE_SLOTS_ROTULO_FICHA = {
  "Técnicas ganhas": "SHINOBI.Loc.FichaSlotsTecnicasGanhas",
  "Escolha de cada nível": "SHINOBI.Loc.FichaSlotsEscolhaNivel",
  "Efeitos do poder": "SHINOBI.Loc.FichaSlotsEfeitosPoder"
};
export function localizarSlotsRotuloFichaItem(rotulo, localizar) {
  const { loc } = locFmtRotulo(localizar);
  const bruto = textoRotulo(rotulo);
  return CHAVE_SLOTS_ROTULO_FICHA[bruto]
    ? loc(CHAVE_SLOTS_ROTULO_FICHA[bruto], bruto) : bruto;
}
const CHAVE_SLOT_FICHA = {
  "escolha pendente": "SHINOBI.Loc.FichaSlotEscolhaPendente",
  "efeito desconhecido": "SHINOBI.Loc.FichaSlotEfeitoDesconhecido",
  "acima do nível": "SHINOBI.Loc.FichaEstadoAcimaNivel",
  "ganha por nível": "SHINOBI.Loc.FichaEstadoGanhaPorNivel",
  "substituída por nível maior": "SHINOBI.Loc.FichaEstadoSubstituida",
  "pendente": "SHINOBI.Loc.FichaSlotEstadoPendente",
  "aprendido": "SHINOBI.Loc.FichaSlotEstadoAprendido"
};
const localizarTextoSlotFicha = (valor, loc, fmt) => {
  const bruto = textoRotulo(valor);
  if (CHAVE_SLOT_FICHA[bruto]) return loc(CHAVE_SLOT_FICHA[bruto], bruto);
  const evolucao = bruto.match(/^evolução (\d+)$/);
  if (evolucao) return fmt("SHINOBI.Loc.FichaSlotEstadoEvolucao",
    bruto, { n: evolucao[1] });
  return bruto;
};
export function localizarSlotFichaItem(slot, localizar) {
  const { loc, fmt } = locFmtRotulo(localizar);
  return { ...slot,
    nome: localizarTextoSlotFicha(slot?.nome, loc, fmt),
    estado: localizarTextoSlotFicha(slot?.estado, loc, fmt) };
}
// Frente 3 R17 — fórmulas de custo (custoTextoDescritor,
// automacao.mjs) chegavam em PT fixo ao item-custo do Poder
// (HUD subações + ficha fallback): "chakra = nível usado",
// "5 de chakra", "8 de Vitalidade", "2 ponto(s) de visão",
// "subações: Nome 2 de chakra + 1 de visão". Localiza na
// superfície só os padrões exatos que o descritor gera; nome de
// subação e fórmula desconhecida passam intactos, PT idêntico.
const CHAVE_FORMULA_CUSTO = {
  "chakra = nível usado": "SHINOBI.Loc.CustoFormulaNivelUsado",
  "chakra = nível do poder": "SHINOBI.Loc.CustoFormulaNivelPoder",
  "chakra = 3× nível usado": "SHINOBI.Loc.CustoFormula3Nivel",
  "chakra = 2 + nível usado": "SHINOBI.Loc.CustoFormula2Nivel",
  "chakra = 3 + 1/combustão": "SHINOBI.Loc.CustoFormulaCombustoes",
  "chakra = 1/compartimento": "SHINOBI.Loc.CustoFormulaCompartimentos",
  "chakra = 1/tarja": "SHINOBI.Loc.CustoFormulaTarjas",
  "chakra = 4 + chakra do ninjutsu":
    "SHINOBI.Loc.CustoFormulaChakraNinjutsu",
  "chakra cai para 1 (mín. 15 antes)":
    "SHINOBI.Loc.CustoFormulaChakraCaiUm",
  "chakra = 1 por 2 de Vitalidade curada":
    "SHINOBI.Loc.CustoFormulaMetadeVitCurada",
  "chakra = metade do nível do poder":
    "SHINOBI.Loc.CustoFormulaMetadeNivelPoder",
  "chakra = metade do nível usado":
    "SHINOBI.Loc.CustoFormulaMetadeNivelUsado",
  "chakra = custo da técnica defendida":
    "SHINOBI.Loc.CustoFormulaTecnicaDefendida",
  "chakra pelo tamanho do alvo (1/3/5/7/9)":
    "SHINOBI.Loc.CustoFormulaTamanhoAlvo"
};
export function localizarCustoTextoHud(texto, localizar) {
  const { loc, fmt } = locFmtRotulo(localizar);
  const bruto = textoRotulo(texto);
  if (!bruto) return "";
  const formula = (parte) => CHAVE_FORMULA_CUSTO[parte]
    ? loc(CHAVE_FORMULA_CUSTO[parte], parte) : null;
  const subAcao = (segmento) => {
    const m = segmento.match(
      /^(.+?) (\d+|ver texto|chakra .+?) de chakra(?: \+ (\d+) de visão)?$/);
    if (!m) return segmento;
    const valor = /^\d+$/.test(m[2]) ? m[2]
      : m[2] === "ver texto"
        ? loc("SHINOBI.Loc.FichaVerTexto", "ver texto")
        : formula(m[2]) ?? m[2];
    return fmt("SHINOBI.Loc.CustoSubAcaoChakra", segmento,
      { nome: m[1], valor })
      + (m[3] ? fmt("SHINOBI.Loc.CustoSubAcaoVisao",
          ` + ${m[3]} de visão`, { n: m[3] }) : "");
  };
  return bruto.split(" · ").map((parte) => {
    if (parte.startsWith("subações: "))
      return fmt("SHINOBI.Loc.CustoSubacoesLista", parte,
        { lista: parte.slice("subações: ".length)
            .split("; ").map(subAcao).join("; ") });
    const f = formula(parte);
    if (f) return f;
    let m = parte.match(/^(\d+) de chakra$/);
    if (m) return fmt("SHINOBI.Loc.CustoDeChakra", parte, { n: m[1] });
    m = parte.match(/^(\d+) de Vitalidade$/);
    if (m) return fmt("SHINOBI.Loc.CustoDeVitalidade", parte,
      { n: m[1] });
    m = parte.match(/^(\d+) ponto\(s\) de visão$/);
    if (m) return fmt("SHINOBI.Loc.CustoPontosVisao", parte,
      { n: m[1] });
    return parte;
  }).join(" · ");
}
