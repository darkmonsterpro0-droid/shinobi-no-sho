/**
 * sheets/item-sheet.mjs — Fichas próprias por tipo de item (Foundry v14)
 * ---------------------------------------------------------------------------
 * v2.41.0 (bloco 1) — desenho em desenho-fichas-item-v2410.md. Os 4
 * tipos de documento Item continuam os mesmos (sem migração de mundo,
 * sem regenerar packs): uma única ShinobiItemSheet registrada para os
 * 4 tipos, com PARTS por subtipo resolvido dos campos existentes
 * (module/item-subtipo.mjs). Moldura comum na identidade da ficha do
 * ator: cabeçalho (ícone clicável + nome largo + subtítulo
 * tipo/fonte/custo), Campos do tipo, Descrição e Referência.
 *
 * Campo de catálogo (crítico da arma, pré-requisito estruturado, custo
 * de PP derivado…) aparece somente leitura com a fonte no tooltip;
 * campo do item é editável. IDs de catálogo saem da vista principal e
 * viram linha pequena somente leitura na Referência. Item de
 * compêndio aberto direto é somente leitura pelo núcleo (isEditable).
 *
 * Aptidão/poder de clã/hijutsu não é item: é efeito escolhido do
 * catálogo em código (efeitos-hijutsu.mjs). A ficha dele é a
 * ShinobiEfeitoSheet (somente leitura + estado), aberta da lista do
 * container hijutsu ou das listas da ficha do ator — mesma moldura,
 * mesmas parts de cabeçalho/descrição/referência.
 * ---------------------------------------------------------------------------
 */

import {
  armaTabelaDoItem, armaduraLbDoItem, equipamentoEspecialDoItem, categoriaEfetivaArma,
  armaFogoPorId, ferramentaPorId, dispositivoKugutsuPorId, custoSlotDispositivo,
  detalheAptidaoItem, aptidaoIdConhecido, textoPreRequisitos,
  checarPreRequisito, textoPreRequisito, preRequisitoGuerreiro,
  escolhaAptidaoGenerica, resolverEscolhaAptidao, PERITO_BONUS,
  poderComumPorId, efeitoComumPorId, custoChakraEfeito,
  resumoPoderComum, resumoEfeitoComum,
  basicoPorId, idBasicoItem, naturezaItemPoder, nomeElemento,
  nivelCompradoValido, nivelUsadoValido, hijutsuPorId, idHijutsuItem, origemRestritaDoItem,
  claIdDoAtor, claNomeDoAtor, estadoEscolhaPoderComum, efeitosEscolhiveisPoderComum, efeitosEscolhidosItem,
  estadoEscolhaHijutsu, custoPPHijutsu,
  ESPECIES_KUCHIYOSE,
  RECURSOS_ESPECIAIS, efeitosDoItemHijutsu, efeitosDeCla,
  chaveCla, EMBLEMA_CLA, PARES_MANGEKYOU, parMangekyouPorId,
  aptidaoPorId, temAptidaoRestritaId, TECNICAS_MANGEKYOU, tecnicasDoParMangekyou,
  efeitoRestritoPorOrigem, claPorId, tipoContainerCla,
  fichaAptidaoComum, fichaPoderComum, fichaPoderRestrito, escolhasPoderItem, lerModos,
  classificarTodo
} from "../config.mjs";
import { resolverSubtipoItem, iconeReservaSubtipo, CATEGORIAS_ARMA } from "../item-subtipo.mjs";
import { abrirDialogoEditarPoder, abrirDialogoEscolherEfeitosHijutsu } from "../dialogo-poder.mjs";
import { updatePositionNaTela, renderizarJanelaNaTela, capturarFocoJanela, restaurarFocoJanela, tornarMotivoFocavel, ligarGuardaMotivo, envolverAcoesComTrava, descartarNumericosVazios, devolverFocoDialogo } from "../janela.mjs";
import { descritorPorSnsId } from "../automacao.mjs";
import { criarEscopoListeners } from "../registro.mjs";
import { localizarMotivoExecutor, estadoGateH1, gateH1Bloqueia, estadoGateAptidaoRequerida, motivoVertenteJitonTexto } from "../localizar-motivo.mjs";
import { localizarCustoAcaoHud, localizarSeloFichaItem,
  localizarSubtituloFichaItem, localizarSlotsRotuloFichaItem,
  localizarSlotFichaItem } from "../rotulo-custo-acao-hud.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const TPL = "systems/shinobi-no-sho/templates/item";
// Onda 130 — localize com fallback PT (mock/sem i18n devolve a chave).
const locOu = (chave, padrao) => {
  const v = globalThis.game?.i18n?.localize?.(chave);
  return v && v !== chave ? v : padrao;
};
// R14 — locOu com {placeholders} (mesmo formato das chaves Loc.*);
// reserva PT idêntica ao texto anterior quando sem i18n.
const locFmt = (chave, padrao, valores = {}) =>
  locOu(chave, padrao).replace(/\{(\w+)\}/g,
    (_, nome) => String(valores[nome] ?? ""));
// R14 — opções de enum: valor gravado intacto (PT do schema/catálogo),
// só o rótulo exibido localiza pela chave do mapa.
const opcoesLoc = (valores, atual, chaves) => opcoes(
  valores.map((v) => typeof v === "string"
    ? { valor: v, rotulo: chaves[v] ? locOu(chaves[v], v) : v } : v), atual);
const CHAVE_ENUM_FICHA = {
  "Simples": "SHINOBI.Loc.FichaEnumSimples", "Marcial": "SHINOBI.Loc.FichaEnumMarcial",
  "Leve": "SHINOBI.Loc.FichaEnumLeve", "Mediana": "SHINOBI.Loc.FichaEnumMediana",
  "Longa": "SHINOBI.Loc.FichaEnumLonga", "Pesada": "SHINOBI.Loc.FichaEnumPesada",
  "Arremesso": "SHINOBI.Loc.FichaEnumArremesso", "Disparo": "SHINOBI.Loc.FichaEnumDisparo",
  "Explosivo": "SHINOBI.Loc.FichaEnumExplosivo",
  "Minúsculo": "SHINOBI.Loc.FichaEnumMinusculo", "Diminuto": "SHINOBI.Loc.FichaEnumDiminuto",
  "Miúdo": "SHINOBI.Loc.FichaEnumMiudo", "Pequeno": "SHINOBI.Loc.FichaEnumPequeno",
  "Médio": "SHINOBI.Loc.FichaEnumMedio", "Grande": "SHINOBI.Loc.FichaEnumGrande",
  "Enorme": "SHINOBI.Loc.FichaEnumEnorme", "Imenso": "SHINOBI.Loc.FichaEnumImenso",
  "Colossal": "SHINOBI.Loc.FichaEnumColossal", "Incrível": "SHINOBI.Loc.FichaEnumIncrivel",
  "Corte": "SHINOBI.Loc.FichaEnumCorte", "Perfuração": "SHINOBI.Loc.FichaEnumPerfuracao",
  "Esmagamento": "SHINOBI.Loc.FichaEnumEsmagamento", "Fogo": "SHINOBI.Loc.FichaEnumFogo",
  "Corte/Perfuração": "SHINOBI.Loc.FichaEnumCortePerfuracao",
  "Armadura Leve": "SHINOBI.Loc.FichaEnumArmaduraLeve",
  "Armadura Pesada": "SHINOBI.Loc.FichaEnumArmaduraPesada"
};

// R15 — selos/subtítulo/slots do config localizados pelo helper
// de apresentação (rotulo-custo-acao-hud.mjs), PT idêntico.
const localizarSeloFicha = (selo) => localizarSeloFichaItem(selo, locOu);
const localizarSubtituloFicha = (s) => localizarSubtituloFichaItem(s, locOu);
const localizarSlotsRotuloFicha = (r) => localizarSlotsRotuloFichaItem(r, locOu);
const localizarSlotFicha = (slot) => localizarSlotFichaItem(slot, locOu);
const PARTES_CORPO = [
  "arma", "arma-fogo", "armadura", "ferramenta", "municao", "dispositivo",
  "generico", "aptidao", "aptidao-restrita", "poder", "efeito",
  "efeito-restrito", "jutsu-basico", "hijutsu"
];

// Onda 162 — texto forjado não-string (objeto/array/bool) não vira
// "[object Object]"/"true" na ficha; número finito segue legível.
const texto = (v) => typeof v === "string" ? v.trim()
  : typeof v === "number" && Number.isFinite(v) ? String(v) : "";
const opcoes = (valores, atual) => {
  const lista = [...valores];
  if (atual && !lista.some((v) => (typeof v === "string" ? v : v.valor) === atual)) lista.push(atual);
  return lista.map((v) => {
    const valor = typeof v === "string" ? v : v.valor;
    const rotulo = typeof v === "string" ? v : v.rotulo;
    return { valor, rotulo, selecionado: valor === atual };
  });
};
const juntar = (partes) => partes.filter((p) => texto(p)).join(" · ");
/** Onda 222 — enum digitado à mão sem caixa/acento ("marcial",
 * "perfuracao") canoniza p/ a forma do livro, como a categoria da
 * arma (onda 144) e o subtipo (onda 93); sem isso o select caía no
 * vazio e o submit do form inteiro apagava o valor legado. */
const canonicoEnum = (valores, v) => {
  const norm = (t) => texto(t).toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return valores.find((valor) => norm(valor) === norm(v)) ?? "";
};
/** Onda 105 — preço do subtítulo: só número finito positivo (string
 * numérica converte); negativo/lixo/0 não vira "X Ryos" (preço null
 * do livro segue pergunta aberta — não afirmar grátis). */
const precoTexto = (v) => {
  const n = typeof v === "number" ? v
    : (typeof v === "string" && v.trim() ? Number(v) : NaN);
  return Number.isFinite(n) && n > 0 ? `${Math.floor(n)} Ryos` : "";
};
/** Onda 105 — ícone exibível: caminho/URL/data:image; esquema
 * executável ou não-string cai no reserva do subtipo. */
/** Onda 123 — nível cru (string/NaN/99) preso à faixa na ficha. */
/** Onda 207 — "1 por compartimento" é o padrão, não informação
 * (o selo da arma já só mostra >1): contexto só traz >1. */
const itensPorCompExibir = (v) =>
  typeof v === "number" && v > 1 ? v : null;
const nivelInteiro = (v, min, max, padrao) => {
  const n = typeof v === "number" ? v
    : (typeof v === "string" && v.trim() ? Number(v) : NaN);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : padrao;
};
/** Onda 144 — crítico válido é margem de 2d8 (2–16, LB p. 129). */
const criticoValido = (v) => {
  const t = texto(v);
  if (!t || t === "—") return false;
  // Onda 207 — margem é faixa crescente de 1–2 números (2d8):
  // "16-15"/"2-10-16" não é margem, não exibe nem grava.
  const partes = t.split(/[-\u2013]/).map((n) => n.trim());
  return partes.length <= 2 && partes.every((n) =>
    /^\d{1,2}$/.test(n) && Number(n) >= 2 && Number(n) <= 16)
    && (partes.length === 1 || Number(partes[0]) <= Number(partes[1]));
};
const imgSegura = (v) => {
  const img = typeof v === "string" ? v.trim() : "";
  if (!img || img === "icons/svg/item-bag.svg") return "";
  if (/^(javascript|vbscript|data:(?!image\/))/i.test(img)) return "";
  return img;
};

/** v2.45.3 — Resumo do que a aptidão faz (pedido do Ricardo): 1–3
 * frases derivadas do efeito/descrição catalogados (texto do livro
 * já resumido no catálogo — nada inventado). Ex.: Diligente "+3 nos
 * testes de Iniciativa. 1×/cena: rola de novo…" inteiro, por ser
 * curto. Texto longo: primeiras frases até ~300 caracteres; o
 * completo fica recolhível na ficha. */
export function resumoAptidao(textoCompleto) {
  const t = texto(textoCompleto).replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
  if (!t) return "";
  if (t.length <= 320) return t;
  const frases = t.match(/[^.!?]+[.!?]+/g) ?? [t];
  let resumo = "";
  for (const f of frases.slice(0, 3)) {
    if (resumo && (resumo + f).length > 320) break;
    resumo += f;
  }
  return resumo.trim() || t.slice(0, 320).trim();
}


/** v2.63.3 — Descrição completa só se acrescentar informação ao
 * resumo (print Diligente: resumo e completa iguais). Normaliza
 * (sem acento/pontuação/HTML) e esconde quando a completa é igual,
 * subconjunto ou quase o mesmo conteúdo do resumo; completa bem
 * mais longa sempre aparece. Vale aptidão/poder/item. */
export function descricaoAcrescenta(resumo, completa) {
  const norm = (t) => texto(t).replace(/<[^>]*>/g, " ").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9+]+/g, " ").trim();
  const r = norm(resumo), c = norm(completa);
  if (!c) return false;
  if (!r) return true;
  if (c === r || r.includes(c)) return false;
  // Resumo curado é paráfrase: completa de tamanho parecido com o
  // resumo é o mesmo conteúdo reescrito, não informação nova.
  if (c.length <= r.length * 1.3) return false;
  if (c.length > r.length * 1.6) return true;
  const tokensR = new Set(r.split(" ").filter((w) => w.length > 2));
  const tokensC = [...new Set(c.split(" ").filter((w) => w.length > 2))];
  if (!tokensC.length) return false;
  const contidos = tokensC.filter((w) => tokensR.has(w)).length;
  return contidos / tokensC.length < 0.6;
}

/** v2.54.0 — Ficha refinada de poderes (mesma linguagem da aptidão
 * v2.48.0): resumo em destaque, chips, linha de execução, gate
 * ✓/✗/? sem bloquear, efeitos agrupados por estado. PP e página
 * fora da ficha (conta interna preservada, só não exibe). */
const SUBTIPOS_PODER = ["poder", "efeito", "efeito-restrito", "hijutsu", "jutsu-basico"];

/** Onda 237 — natureza da ficha: catálogo manda (poder), digitada
 * sem caixa canoniza (técnica livre "Katon"); forjada fica vazia,
 * sem virar opção do select. */
const NATUREZAS_FICHA = ["doton", "fuuton", "katon", "raiton", "suiton", "ninpou"];
function naturezaFicha(item, sys) {
  const atual = canonicoEnum(NATUREZAS_FICHA, naturezaItemPoder(item))
    || canonicoEnum(NATUREZAS_FICHA, sys.naturezaId);
  return {
    nome: nomeElemento(atual),
    opcoes: opcoes([{ valor: "", rotulo: "—" },
      { valor: "doton", rotulo: "Doton" }, { valor: "fuuton", rotulo: "Fuuton" },
      { valor: "katon", rotulo: "Katon" }, { valor: "raiton", rotulo: "Raiton" },
      { valor: "suiton", rotulo: "Suiton" }, { valor: "ninpou", rotulo: "Ninpou" }],
      atual)
  };
}

/** Linha de pré-requisito: ok true/false, null = manual (?), sem
 * ator = só texto (padrão da aptidão). Nunca bloqueia. */
const linhaGate = (textoGate, ok, temActor) => ({
  texto: textoGate,
  estado: !temActor ? "" : ok === null ? "manual" : ok ? "ok" : "falta",
  marca: !temActor ? "" : ok === null ? "?" : ok ? "✓" : "✗"
});

function atributoAtor(actor, id) {
  if (!actor) return null;
  if (typeof actor._contextoPreRequisitos === "function") {
    const v = actor._contextoPreRequisitos()?.atributos?.[id];
    if (typeof v === "number") return v;
  }
  if (typeof actor.atributo === "function") {
    const v = actor.atributo(id);
    if (typeof v === "number") return v;
  }
  const bruto = actor.system?.atributos?.[id];
  const v = typeof bruto === "number" ? bruto : bruto?.valor;
  return typeof v === "number" ? v : null;
}

const normNomeGate = (s) => texto(s).normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** v3.12.0 (CON-20) — posse por id (legado sem id pelo nome). */
function temAptidaoNome(actor, nome, id = null) {
  if (!actor) return null;
  if (id && typeof actor.temTalentoId === "function")
    return !!actor.temTalentoId(id, nome);
  if (typeof actor.temTalento === "function") return !!actor.temTalento(nome);
  const alvo = normNomeGate(nome);
  return [...(actor.items ?? [])].some((i) => i.type === "talento"
    && normNomeGate(i.name) === alvo);
}

/** Gate do poder comum (só os 4 com pré-requisito no catálogo). */
function gatesPoderComum(poderId, actor) {
  const temActor = !!actor;
  const atributo = (id, nome, valor) => {
    const atual = atributoAtor(actor, id);
    return linhaGate(`${nome} ${valor}`, atual === null ? null : atual >= valor, temActor);
  };
  const aptidao = (nome, id) => linhaGate(locFmt("SHINOBI.Loc.FichaAptidaoNome", "Aptidão {nome}", { nome }), temAptidaoNome(actor, nome, id), temActor);
  switch (poderId) {
    case "fuuinjutsu": return [atributo("int", locOu("SHINOBI.Loc.FichaAtributoInteligencia", "Inteligência"), 6)];
    case "iryou": return [aptidao("Ninja Médico", "ninjaMedico"), atributo("esp", locOu("SHINOBI.Loc.FichaAtributoEspirito", "Espírito"), 6)];
    case "rasengan": return [atributo("esp", locOu("SHINOBI.Loc.FichaAtributoEspirito", "Espírito"), 8)];
    case "magen": return [atributo("int", locOu("SHINOBI.Loc.FichaAtributoInteligencia", "Inteligência"), 6),
      aptidao("Fascinar", "fascinar"), aptidao("Miragem", "miragem"), aptidao("Ilusão Profunda", "ilusaoProfunda")];
    default: return [];
  }
}

/** Linha de execução: ação · selos · alcance/alvo · duração · chakra. */
function execucaoTexto({ acao = "", selos = null, alcance = "", alvo = "", duracao = "", chakra = "" } = {}) {
  return juntar([
    // R14 — acao do catálogo localizada na fonte única da linha.
    localizarCustoAcaoHud(texto(acao), locOu),
    selos === true ? locOu("SHINOBI.Loc.FichaSelosMao", "selos de mão")
      : selos === false ? locOu("SHINOBI.Loc.FichaSemSelos", "sem selos") : "",
    texto(alcance) ? locFmt("SHINOBI.Loc.FichaExecucaoAlcance", "alcance {valor}", { valor: texto(alcance) }) : "",
    texto(alvo) && texto(alvo) !== "—" ? locFmt("SHINOBI.Loc.FichaExecucaoAlvo", "alvo {valor}", { valor: texto(alvo) }) : "",
    texto(duracao) ? locFmt("SHINOBI.Loc.FichaExecucaoDuracao", "duração {valor}", { valor: texto(duracao) }) : "",
    texto(chakra)
  ]);
}

/** Agrupa linhas de efeito por estado: disponíveis/escolhidos,
 * pendente, próximo desbloqueio (menor nível acima, esmaecido) e
 * níveis seguintes. `grupo` de cada linha: "dentro" | "pendente" |
 * "acima". Grupos vazios somem. */
function agruparEfeitos(linhas, { tituloDentro, tituloPendente = locOu("SHINOBI.Loc.FichaEscolhaPendenteTitulo", "Escolha pendente") } = {}) {
  const grupos = [];
  const dentro = linhas.filter((l) => l.grupo === "dentro");
  const pendente = linhas.filter((l) => l.grupo === "pendente");
  const acima = linhas.filter((l) => l.grupo === "acima")
    .sort((a, b) => (a.nivel ?? 99) - (b.nivel ?? 99));
  if (dentro.length) grupos.push({ titulo: tituloDentro, efeitos: dentro, esmaecido: false });
  if (pendente.length) grupos.push({ titulo: tituloPendente, efeitos: pendente, esmaecido: false });
  if (acima.length) {
    const proximoNivel = acima[0].nivel;
    const proximo = acima.filter((l) => l.nivel === proximoNivel);
    const seguintes = acima.filter((l) => l.nivel !== proximoNivel);
    grupos.push({ titulo: locFmt("SHINOBI.Loc.FichaProximoDesbloqueio", "Próximo desbloqueio — Nv {n}", { n: proximoNivel }), efeitos: proximo, esmaecido: true });
    if (seguintes.length) grupos.push({ titulo: locOu("SHINOBI.Loc.FichaNiveisSeguintes", "Níveis seguintes"), efeitos: seguintes, esmaecido: true });
  }
  return grupos;
}

/** v2.45.0 — Configuração do Mangekyou na ficha da aptidão: par de
 * técnicas escolhido (LB p. 183), gravado no ator
 * (system.claHijutsu.parMangekyou). Sem ator, só leitura da regra. */
function configMangekyou(actor) {
  // Onda 237 — par forjado não vira opção selecionada do select
  // (opcoes() adiciona o atual desconhecido); sem par, pendente.
  const bruto = actor?.system?.claHijutsu?.parMangekyou ?? "";
  const atual = PARES_MANGEKYOU.some((p) => p.id === bruto) ? bruto : "";
  return {
    parAtual: atual,
    parNome: parMangekyouPorId(atual)?.nome ?? "",
    temActor: !!actor,
    opcoes: opcoes([{ valor: "", rotulo: locOu("SHINOBI.Loc.FichaEscolherPar", "— escolher o par —") },
      ...PARES_MANGEKYOU.map((p) => ({ valor: p.id, rotulo: p.nome }))], atual)
  };
}
// v2.46.0 — identidade manda; nome só legado sem id (efeito restrito
// aberto pelo catálogo traz o id do efeito, sem item).
const ehMangekyou = (id, nome) => id === "mangekyouSharingan"
  || id === "eienNoMangekyouSharingan" || (!id && /mangekyou/i.test(nome ?? ""));
/** Escopo por render: aborta handlers de nós substituídos e limpa
 * marcas dos sobreviventes para religar uma vez (idem ficha do ator). */
function reiniciarEscopoListeners(sheet) {
  sheet._fecharEscopoListeners();
  // Onda 96 — só os elementos ligados (antes: varredura "*" do
  // DOM inteiro a cada render; idem ficha do ator).
  for (const el of [sheet.element, ...(sheet._elementosMarcados ?? [])]) {
    if (!el?.dataset) continue;
    for (const chave of Object.keys(el.dataset))
      if (/^sns.*Ligad[ao]$/.test(chave)) delete el.dataset[chave];
  }
  sheet._elementosMarcados = null;
}

/** Onda 162 — campo disabled sem motivo (construção no Jogar,
 * estado sem permissão) não era focável nem explicava o porquê:
 * ganha data-motivo/title e o tornarMotivoFocavel o torna readonly
 * focável sem name (padrão da ficha do ator, onda 93). Select e
 * checkbox seguem disabled, com o motivo no title. */
function aplicarMotivoDesabilitados(sheet) {
  const motivo = (sheet.isEditable ?? true)
    ? locOu("SHINOBI.Loc.FichaModoJogarMotivo", "Modo Jogar: troque para Editar para alterar.")
    : locOu("SHINOBI.Loc.FichaSemPermissaoEdicao", "Sem permissão de edição.");
  for (const el of sheet.element?.querySelectorAll?.(
    "input:disabled, select:disabled, textarea:disabled") ?? []) {
    if (el.dataset && !el.dataset.motivo) el.dataset.motivo = motivo;
    if (!el.title) el.title = motivo;
  }
}

/** Listener do seletor do par (ficha de item e de efeito). */
function ligarSeletorParMangekyou(sheet, actor, podeEditar = false) {
  // Onda 123 — select só existe no Editar; dispatch/forjado no
  // Jogar ou sem permissão não grava o par no ator.
  if (!podeEditar) return;
  for (const seletor of sheet.element?.querySelectorAll("[data-par-mangekyou]") ?? []) {
    if (seletor.dataset.snsParLigado) continue;
    seletor.dataset.snsParLigado = "1";
    sheet._ligar(seletor, "change", async (event) => {
      event.stopPropagation();
      if (actor) await actor.update({ "system.claHijutsu.parMangekyou": seletor.value });
      sheet.render();
    });
  }
}

/** Cadeia do Sharingan (LB p. 180–184): aptidões em cadeia, não poder. */
const CADEIA_SHARINGAN = ["sharinganNv1", "nidanSharingan", "sandanSharingan", "mangekyouSharingan", "eienNoMangekyouSharingan"];

/**
 * Contexto da ficha de um item (documento ou objeto {type,name,img,system}).
 * Exportado para o teste montar o contexto de cada subtipo sem Foundry.
 * `actor` é o ator dono quando o item está embutido (estado: efeitos
 * escolhidos do poder, invocações vinculadas, PP); sem ator, a ficha
 * mostra só o catálogo/item (compêndio ou item solto no mundo).
 */
export function contextoFichaItem(item, { actor = null, editavel = true, modo = null } = {}) {
  // Onda 222 — system não-objeto (string forjada) quebrava no
  // operador `in` das faixas abaixo; cai em genérico vazio.
  const sys = item?.system && typeof item.system === "object"
    ? item.system : {};
  // Onda 105 — descrição não-string não vira "[object Object]".
  const descricaoItem = typeof sys.descricao === "string" ? sys.descricao : "";
  const subtipo = resolverSubtipoItem(item);
  // v2.55.0 — técnica restrita arrastável: mesma ficha somente
  // leitura do efeito do container (resumo/gate/Usar), identidade
  // por (origemTipo, origemId, efeitoRestritoId).
  if (subtipo === "efeito-restrito") {
    const origemTipo = texto(sys.origemTipo) || "hijutsu";
    const origemId = texto(sys.origemId);
    const efeito = efeitoRestritoPorOrigem(origemTipo, origemId, texto(sys.efeitoRestritoId));
    const origemNome = origemTipo === "cla"
      ? (claPorId(origemId)?.nome ?? origemId)
      : (hijutsuPorId(origemId)?.nome ?? origemId);
    if (efeito) {
      const ctx = contextoEfeitoRestrito(efeito, { actor, origemTipo, origemNome });
      ctx.item = item;
      ctx.nomeItem = texto(item?.name) || efeito.nome;
      // Onda 123 — mesmo imgSegura do resto (javascript: não entra).
      ctx.imgItem = imgSegura(item?.img) || ctx.imgItem;
      ctx.system = sys;
      ctx.editavel = editavel;
      ctx.modoEditar = false;
      ctx.modoJogar = true;
      return ctx;
    }
  }
  // Onda 144 — template lê system.* direto: número/estado cru
  // (objeto, "abc", equipada "false") não vai p/ a tela nem p/ o
  // input; exibição saneada na faixa do schema, item intacto.
  const sysExibicao = { ...sys };
  if (item?.type === "equipamento") {
    const faixasExibicao = { quantidade: [0, 9999, 1], preco: [0, 999999999, 0],
      compartimentos: [0, 99, 0], danoArma: [0, 999, 0],
      absorcao: [0, 999, 0], penalidade: [-9, 0, 0] };
    for (const [campo, [min, max, padrao]] of Object.entries(faixasExibicao))
      sysExibicao[campo] = nivelInteiro(sys[campo], min, max, padrao);
    for (const campo of ["equipada", "vestida", "carregada", "danificada", "modificada"])
      sysExibicao[campo] = sys[campo] === true;
  }
  // Onda 162 — idem fora do equipamento: template lê system.* direto
  // (nível da aptidão/container, custo/ação/selos da técnica, clã do
  // hijutsu, tipo/categoria/bônus do genérico); forjado não-string/
  // não-número não vai p/ a tela nem p/ o input. Só campo presente.
  {
    const faixas = { nivelComprado: [0, 10, 0], custoChakra: [0, 999, 0],
      custoVitalidade: [0, 999, 0], danoFixo: [0, 999, 0],
      danoArma: [0, 999, 0],
      ...(item?.type === "talento" ? { nivel: [1, 3, 1] } : {}),
      ...(item?.type === "hijutsu" ? { nivel: [0, 10, 1] } : {}) };
    for (const [campo, [min, max, padrao]] of Object.entries(faixas))
      if (campo in sys) sysExibicao[campo] = nivelInteiro(sys[campo], min, max, padrao);
    if ("selos" in sys) sysExibicao.selos = sys.selos === true;
    for (const campo of ["tipo", "categoria", "classe", "tipoDano",
      "critico", "alcance", "bonus", "categoriaLegada", "preRequisitos",
      "acao", "duracao", "rank", "habilidadeTeste", "danoBaseTipo",
      "naturezaId", "bijuu", "claAssociado"])
      if (campo in sys)
        sysExibicao[campo] = typeof sys[campo] === "string" ? sys[campo] : "";
  }
  const ficha = {};
  const referencia = [];
  let subtitulo = "";
  const ref = (rotulo, valor, tooltip = "") => {
    if (texto(valor)) referencia.push({ rotulo, valor: texto(valor), tooltip });
  };
  // v3.21.0 (Onda 12): lacuna do livro × nota de automação/mesa.
  const refTodo = (valor) => ref(
    classificarTodo(valor) === "lacuna"
      ? locOu("SHINOBI.Loc.FichaNaoConstaLivro", "Não consta no livro")
      : locOu("SHINOBI.Loc.FichaNotaAutomacao", "Nota de automação"),
    valor);
  // Onda 105 — vínculo forjado/desconhecido avisa na Referência
  // (antes a ficha fingia catálogo com fonte genérica).
  const refCatalogoDesconhecido = (id, conhecido) => {
    if (texto(id) && !conhecido) referencia.push({
      rotulo: locOu("SHINOBI.Loc.FichaCatalogoDesconhecido", "Catálogo desconhecido"), valor: texto(id),
      tooltip: locOu("SHINOBI.Loc.FichaCatalogoDesconhecidoDica", "Id sem entrada no catálogo em código — confira o vínculo (arrastar do compêndio) ou trate como item manual.")
    });
  };
  // Onda 207 — id desconhecido só ganha o aviso, sem a linha
  // "Catálogo" duplicada ao lado dele.
  const refCatalogo = (id, fonte, conhecido = true) => {
    if (texto(id) && conhecido) referencia.push({
      rotulo: locOu("SHINOBI.Loc.Catalogo", "Catálogo"), valor: texto(id),
      tooltip: fonte ? locFmt("SHINOBI.Loc.FichaCatalogoVinculoFonte", "Vínculo com o catálogo em código ({fonte}). Trocar o vínculo é pelo diálogo de escolha/arrastar do compêndio, não digitando o id.", { fonte }) : locOu("SHINOBI.Loc.FichaCatalogoVinculo", "Vínculo com o catálogo em código.")
    });
  };

  if (subtipo === "arma") {
    const tabela = armaTabelaDoItem(item);
    const especial = equipamentoEspecialDoItem(item); // v3.46.0: id manda, nome só legado sem id
    const classe = canonicoEnum(["Simples", "Marcial"], sys.classe)
      || tabela?.classe || "";
    // Onda 105 — classe é enum fechado do schema: forjada fora das
    // opções (preservá-la travava todo submit na validação).
    // Onda 207 — classe do catálogo selecionada no select (como
    // categoria/tipo de dano); antes o subtítulo dizia Marcial e
    // o select, "não consta".
    ficha.classeOpcoes = opcoesLoc([{ valor: "", rotulo: locOu("SHINOBI.Loc.FichaNaoConstaOpcao", "— não consta —") }, "Simples", "Marcial"],
      canonicoEnum(["Simples", "Marcial"], sys.classe)
        || (["Simples", "Marcial"].includes(tabela?.classe) ? tabela.classe : ""), CHAVE_ENUM_FICHA);
    // Onda 144 — categoria efetiva (id manda, LB p. 137–139):
    // texto digitado divergente não muda fórmula/selo da ficha
    // contra a automação; manual sem id segue o digitado
    // (canonizado p/ a forma do livro).
    const categoriaBruta = categoriaEfetivaArma(item);
    // Onda 192 — categoria/tipoDano são enum fechado (padrão da
    // classe, onda 105): forjado fora das opções não vira opção
    // selecionada nem selo; "Arma Especial" do catálogo especial
    // segue; vazio tem opção própria (select sem ela fingia Leve).
    const categoria = CATEGORIAS_ARMA.find((c) =>
      c.toLowerCase() === categoriaBruta.toLowerCase())
      ?? (categoriaBruta === "Arma Especial" ? categoriaBruta : "");
    ficha.categoriaOpcoes = opcoesLoc(
      [{ valor: "", rotulo: "—" }, ...CATEGORIAS_ARMA], categoria, CHAVE_ENUM_FICHA);
    // Lote LB: categoria de tamanho da arma (LB p. 129; "" = Média).
    ficha.tamanhoArmaOpcoes = opcoesLoc(
      ["Minúsculo", "Diminuto", "Miúdo", "Pequeno", "Médio", "Grande",
        "Enorme", "Imenso", "Colossal", "Incrível"],
      canonicoEnum(["Minúsculo", "Diminuto", "Miúdo", "Pequeno", "Médio",
        "Grande", "Enorme", "Imenso", "Colossal", "Incrível"], sys.tamanhoArma),
      CHAVE_ENUM_FICHA);
    const TIPOS_DANO = ["Corte", "Perfuração", "Esmagamento", "Fogo",
      "Corte/Perfuração"];
    const tipoDanoItem = canonicoEnum(TIPOS_DANO, sys.tipoDano);
    ficha.tipoDanoOpcoes = opcoesLoc(
      [{ valor: "", rotulo: "—" }, ...TIPOS_DANO],
      tipoDanoItem || (tabela?.tipo !== "—" ? tabela?.tipo ?? "" : ""),
      CHAVE_ENUM_FICHA);
    ficha.criticoCatalogo = tabela?.critico && tabela.critico !== "—" ? tabela.critico
      : especial?.critico && especial.critico !== "—" ? especial.critico : "";
    ficha.criticoSomenteLeitura = !!ficha.criticoCatalogo && !criticoValido(sys.critico);
    ficha.criticoValor = criticoValido(sys.critico) ? texto(sys.critico) : ficha.criticoCatalogo;
    ficha.danoTexto = tabela?.danoTexto ?? "";
    ficha.itensPorComp = itensPorCompExibir(tabela?.itensPorComp);
    ficha.precoTexto = precoTexto(sys.preco);
    ficha.notasCatalogo = tabela?.notas ?? "";
    // v2.96.0 — Ficha de arma da previa aprovada (inspiracao D&D,
    // regras do livro): dano em destaque, formula so do dano base
    // (sem dano total, pedido Ricardo), propriedades como selos.
    // Onda 105 — dano editado no item manda no destaque (a rolagem
    // lê system.danoArma); catálogo intacto mantém o texto duplo
    // ("+1/+1"); danoTexto "—" = arma sem dano (bomba/kousen).
    // Onda 207 — dano negativo forjado não vira +0; especial sem
    // tabela usa o dano do catálogo especial (Soprador +0); sem
    // dano conhecido não há fórmula (antes "Força ÷ 2 —").
    const danoItem = (typeof sys.danoArma === "number" && Number.isFinite(sys.danoArma)
        && sys.danoArma >= 0)
      || (typeof sys.danoArma === "string" && /^\d+(\.\d+)?$/.test(sys.danoArma.trim()))
      ? Math.floor(Number(sys.danoArma)) : null;
    const danoCatalogo = typeof tabela?.danoArma === "number" ? tabela.danoArma
      : typeof especial?.danoArma === "number" ? especial.danoArma : null;
    const semDano = danoCatalogo === null
      && ((danoItem === null && !(ficha.danoTexto && ficha.danoTexto !== "—"))
        || (danoItem === 0 && ficha.danoTexto === "—"));
    ficha.danoDestaque = semDano ? "—"
      : danoItem !== null && danoItem !== danoCatalogo ? `+${danoItem}`
      : ficha.danoTexto && ficha.danoTexto !== "—" ? ficha.danoTexto
      : danoItem !== null ? `+${danoItem}`
      : danoCatalogo !== null ? `+${danoCatalogo}` : "—";
    ficha.tipoDanoValor = tipoDanoItem
      || (tabela?.tipo && tabela.tipo !== "—" ? tabela.tipo : "");
    const notas = tabela?.notas ?? "";
    const ccOuCd = /CC ou CD/.test(notas);
    const soCd = categoria === "Arremesso" && !ccOuCd;
    const soCc = !ccOuCd && !soCd && categoria !== "Disparo";
    // Onda 105 — sem dano não há fórmula; explosivo é dano fixo do
    // catálogo, sem atributo nem CC (tarja, LB p. 134–135).
    ficha.formulaDanoBase = semDano ? []
      : categoria === "Explosivo" ? [locFmt("SHINOBI.Loc.FichaDanoBase", "Dano base: {dano}", { dano: ficha.danoDestaque })]
      : ccOuCd
      ? [locFmt("SHINOBI.Loc.FichaDanoBaseCc", "Dano base CC: Força ÷ 2 {dano}", { dano: ficha.danoDestaque }),
         locFmt("SHINOBI.Loc.FichaDanoBaseCd", "Dano base CD: Destreza ÷ 2 {dano}", { dano: ficha.danoDestaque })]
      : soCd || categoria === "Disparo"
        ? [locFmt("SHINOBI.Loc.FichaDanoBaseDes", "Dano base: Destreza ÷ 2 {dano}", { dano: ficha.danoDestaque })]
        : [locFmt("SHINOBI.Loc.FichaDanoBaseFor", "Dano base: Força ÷ 2 {dano}", { dano: ficha.danoDestaque })];
    // Onda 222 — alcance do catálogo especial (Bastão de Yagura
    // 2 m) era ignorado; só tabela/digitado entravam.
    ficha.alcanceValor = texto(sys.alcance) || tabela?.alcanceTexto
      || texto(especial?.alcance) || "—";
    ficha.selos = [
      categoria ? locOu(CHAVE_ENUM_FICHA[categoria] ?? "", categoria) : "",
      semDano || categoria === "Explosivo" ? ""
        : ccOuCd ? locOu("SHINOBI.Loc.FichaCcOuCd", "CC ou CD")
        : soCd || categoria === "Disparo" ? locOu("SHINOBI.Loc.FichaADistanciaCd", "À distância (CD)")
        : soCc ? locOu("SHINOBI.Loc.FichaCorpoACorpoCc", "Corpo a corpo (CC)") : "",
      ficha.alcanceValor !== "—" ? locFmt("SHINOBI.Loc.FichaAlcanceValor", "Alcance {valor}", { valor: ficha.alcanceValor }) : "",
      ficha.itensPorComp && ficha.itensPorComp > 1 ? locFmt("SHINOBI.Loc.FichaPorCompartimento", "{n} por compartimento", { n: ficha.itensPorComp }) : ""
    ].filter(Boolean).map((rotulo) => ({ rotulo, manobra: false }));
    // v2.68.0 — manobras sem penalidade guardadas (item ou catalogo);
    // sem dado = nao consta, nao exibe nada.
    const nomesManobra = { agarrar: locOu("SHINOBI.Loc.Agarrar", "Agarrar"), derrubar: locOu("SHINOBI.Manobras.Derrubar", "Derrubar"), desarmar: locOu("SHINOBI.Manobras.Desarmar", "Desarmar"), empurrar: locOu("SHINOBI.Manobras.Empurrar", "Empurrar"), atropelar: locOu("SHINOBI.Manobras.Atropelar", "Atropelar") };
    // v3.10.0 — sem override manual: selo só da tabela/catálogo.
    const semPen = tabela?.manobrasSemPenalidade ?? [];
    ficha.manobrasSemPenalidade = semPen.map((id) => nomesManobra[id] ?? id).join(", ");
    // Manobra sem penalidade vira selo proprio (vermelho na ficha).
    ficha.selos.push(...semPen.map((id) => ({
      rotulo: locFmt("SHINOBI.Loc.FichaSemPenalidade", "{nome} sem penalidade", { nome: nomesManobra[id] ?? id }), manobra: true
    })));
    const fonte = especial?.fonte ?? tabela?.fonte ?? "LB p. 137–139";
    subtitulo = juntar([
      // Onda 207 — manual sem classe é só "Arma" (especial é do
      // catálogo especial/categoria, não ausência de classe).
      classe ? locFmt("SHINOBI.Loc.FichaArmaClasse", "Arma {classe}", { classe: locOu(CHAVE_ENUM_FICHA[classe] ?? "", classe) })
        : especial || categoria === "Arma Especial" ? locOu("SHINOBI.Loc.FichaArmaEspecial", "Arma Especial") : locOu("SHINOBI.Loc.FichaArma", "Arma"),
      categoria && categoria !== "Arma Especial" ? locOu(CHAVE_ENUM_FICHA[categoria] ?? "", categoria) : "",
      precoTexto(sys.preco)
    ]);
    ref(locOu("SHINOBI.Loc.FichaFonte", "Fonte"), fonte);
    // Onda 222 — notas do catálogo eram calculadas (notasCatalogo)
    // e nunca exibidas; id de catálogo vira linha, como nos demais
    // subtipos, e equipamentoId desconhecido também avisa.
    ref(locOu("SHINOBI.Loc.FichaNota", "Nota"), ficha.notasCatalogo);
    refCatalogo(sys.armaId, fonte, !!tabela);
    refCatalogo(sys.equipamentoId, fonte, !!especial);
    refCatalogoDesconhecido(sys.armaId, tabela);
    refCatalogoDesconhecido(sys.equipamentoId, especial);
    refTodo(sys.todo);
  }

  if (subtipo === "arma-fogo") {
    // Onda 192 — id de munição não herda catálogo (simétrico ao
    // filtro da munição, onda 105); catalogada: crítico/tipo são
    // do catálogo (somente leitura, forjado não vence); manual:
    // campos do item editáveis, como na arma.
    const brutoFogo = armaFogoPorId(texto(sys.armaFogoId));
    const det = brutoFogo?.tipo === "arma" ? brutoFogo : null;
    ficha.catalogo = det;
    ficha.itensPorComp = itensPorCompExibir(det?.itensPorComp);
    const TIPOS_DANO_FOGO = ["Corte", "Perfuração", "Esmagamento", "Fogo",
      "Corte/Perfuração"];
    const tipoDanoFogo = canonicoEnum(TIPOS_DANO_FOGO, sys.tipoDano);
    ficha.tipoDanoOpcoes = opcoesLoc(
      [{ valor: "", rotulo: "—" }, ...TIPOS_DANO_FOGO], tipoDanoFogo, CHAVE_ENUM_FICHA);
    ficha.criticoValor = det
      ? (det.critico && det.critico !== "—" ? det.critico : "")
      : criticoValido(sys.critico) ? texto(sys.critico) : "";
    ficha.tipoDanoValor = det
      ? (det.tipoDano && det.tipoDano !== "—" ? det.tipoDano : "")
      : tipoDanoFogo;
    subtitulo = juntar([locOu("SHINOBI.Loc.FichaArmaFogo", "Arma de Fogo"), precoTexto(sys.preco)]);
    ref(locOu("SHINOBI.Loc.FichaFonte", "Fonte"), det?.fonte ?? "GAS p. 56–58");
    ref(locOu("SHINOBI.Item.Classe", "Classe"), locOu("SHINOBI.Loc.FichaClasseNaoConstaGuia", "não consta no Guia Avançado (GAS p. 56–58)"));
    // Onda 222 — alcance/curta distância/ambidestria do catálogo
    // nunca apareciam na ficha (só dano/crítico/manuseio).
    if (det?.alcanceBase > 0) ref(locOu("SHINOBI.Alcance", "Alcance"),
      locFmt("SHINOBI.Loc.FichaAlcanceFogo", "{base} m", { base: det.alcanceBase })
      + (det.alcancePorDes ? locFmt("SHINOBI.Loc.FichaAlcanceFogoDes", " + {porDes}×Destreza", { porDes: det.alcancePorDes }) : ""));
    if (det?.danoCurto > 0) ref(locOu("SHINOBI.Loc.FichaCurtaDistancia", "Curta distância"),
      locFmt("SHINOBI.Loc.FichaCurtaDistanciaTexto", "alvo a até {alcance} m: +{dano} de dano de arma", { alcance: det.alcanceBonus, dano: det.danoCurto })
      + (det.danoCurtoDes12 ? locFmt("SHINOBI.Loc.FichaCurtaDistanciaDes", " (+{dano} com Destreza 12)", { dano: det.danoCurtoDes12 }) : ""));
    if (det?.ambidestria) ref(locOu("SHINOBI.Loc.FichaAmbidestria", "Ambidestria"), locOu("SHINOBI.Loc.FichaAmbidestriaTexto", "pode ser usada com Ambidestria"));
    refCatalogo(sys.armaFogoId, det?.fonte, !!det);
    refCatalogoDesconhecido(sys.armaFogoId, det && det.tipo === "arma" ? det : null);
    refTodo(sys.todo || det?.todo);
  }

  if (subtipo === "armadura") {
    const lb = armaduraLbDoItem(item); // v3.43.0: id manda, nome só legado sem id
    const especial = equipamentoEspecialDoItem(item); // v3.46.0: id manda, nome só legado sem id
    // Onda 192 — idem arma: forjada fora, vazio com opção própria.
    // Onda 207 — categoria do catálogo (LB tipo/especial) quando
    // o item não traz a sua (select/subtítulo diziam só "Armadura").
    const categoriaArmadura = canonicoEnum(
        ["Armadura Leve", "Armadura Pesada"], sys.categoria)
      || (canonicoEnum(["Leve", "Pesada"], sys.categoria)
        ? `Armadura ${canonicoEnum(["Leve", "Pesada"], sys.categoria)}` : "")
      || (["Leve", "Pesada"].includes(lb?.tipo) ? `Armadura ${lb.tipo}` : "")
      || (["Armadura Leve", "Armadura Pesada"].includes(especial?.categoria)
        ? especial.categoria : "");
    ficha.categoriaOpcoes = opcoesLoc(
      [{ valor: "", rotulo: "—" }, "Armadura Leve", "Armadura Pesada"],
      categoriaArmadura, CHAVE_ENUM_FICHA);
    ficha.catalogo = lb;
    ficha.requisitos = lb?.requisitos ?? "";
    ficha.vestir = lb?.vestir ?? "";
    ficha.penalidadeSemAptidao = lb?.penalidadeSemAptidao ?? null;
    const fonte = lb?.fonte ?? especial?.fonte ?? "LB p. 135–136, tabela p. 139";
    const levePesada = categoriaArmadura.replace(/^Armadura\s+/i, "");
    subtitulo = juntar([levePesada ? locFmt("SHINOBI.Loc.FichaArmadura", "Armadura {tipo}", { tipo: locOu(CHAVE_ENUM_FICHA[levePesada] ?? "", levePesada) }) : locOu("SHINOBI.Loc.FichaArmaduraNome", "Armadura"), precoTexto(sys.preco)]);
    ref(locOu("SHINOBI.Loc.FichaFonte", "Fonte"), fonte);
    // Onda 207 — requisitos/vestir do catálogo eram calculados e
    // nunca exibidos.
    ref(locOu("SHINOBI.Loc.FichaRequisitos", "Requisitos"), ficha.requisitos);
    ref(locOu("SHINOBI.Loc.FichaVestir", "Vestir"), ficha.vestir);
    refCatalogo(sys.equipamentoId, fonte, !!(lb ?? especial));
    refCatalogoDesconhecido(sys.equipamentoId, lb ?? especial);
    refTodo(sys.todo);
  }

  if (subtipo === "ferramenta") {
    const det = ferramentaPorId(texto(sys.ferramentaId));
    ficha.catalogo = det;
    // R14 — acao exibida localizada; catálogo intacto.
    ficha.catalogoAcao = localizarCustoAcaoHud(det?.acao ?? "", locOu);
    ficha.itensPorComp = itensPorCompExibir(det?.itensPorComp);
    subtitulo = juntar([locOu("SHINOBI.Loc.FichaFerramentaUtilitaria", "Ferramenta Shinobi Utilitária"), precoTexto(sys.preco)]);
    // Onda 222 — manual tinha fonte no subtítulo e Referência
    // vazia; Des mínimo/tipo de dano do catálogo nunca apareciam.
    ref(locOu("SHINOBI.Loc.FichaFonte", "Fonte"), det?.fonte ?? "GAS p. 59–60, 70; LB p. 130, 134–135");
    if (det?.desMinimo > 0) ref(locOu("SHINOBI.Loc.FichaDestrezaMinima", "Destreza mínima"), `${det.desMinimo}+`);
    if (det?.tipoDano && det.tipoDano !== "—") ref(locOu("SHINOBI.Item.TipoDano", "Tipo de dano"), locOu(CHAVE_ENUM_FICHA[det.tipoDano] ?? "", det.tipoDano));
    refCatalogo(sys.ferramentaId, det?.fonte, !!det);
    refCatalogoDesconhecido(sys.ferramentaId, det);
    refTodo(sys.todo || det?.todo);
  }

  if (subtipo === "municao") {
    const tabela = armaTabelaDoItem(item);
    // Onda 105 — id de arma de fogo na munição não herda
    // itens/compartimento nem "serve para" da arma.
    const fogoBruto = armaFogoPorId(texto(sys.armaFogoId));
    const fogo = fogoBruto?.tipo === "municao" ? fogoBruto : null;
    ficha.itensPorComp = itensPorCompExibir(tabela?.itensPorComp ?? fogo?.itensPorComp);
    ficha.servePara = fogo ? locOu("SHINOBI.Loc.FichaArmasFogoServe", "Armas de fogo (GAS p. 56–58)")
      : tabela?.notas ?? "";
    subtitulo = juntar([locOu("SHINOBI.Municao", "Munição"), precoTexto(sys.preco)]);
    ref(locOu("SHINOBI.Loc.FichaFonte", "Fonte"), fogo?.fonte ?? "LB p. 137–139");
    refCatalogo(sys.armaId, "LB p. 137–139", !!tabela);
    refCatalogo(sys.armaFogoId, fogo?.fonte, !!fogo);
    // Onda 222 — id desconhecido avisa por vínculo: a tabela não
    // mascara armaFogoId forjado, e armaId desconhecido avisa.
    refCatalogoDesconhecido(sys.armaId, tabela);
    refCatalogoDesconhecido(sys.armaFogoId, fogo);
    refTodo(sys.todo);
  }

  if (subtipo === "dispositivo") {
    const det = dispositivoKugutsuPorId(texto(sys.dispositivoId));
    ficha.catalogo = det;
    ficha.slot = det?.slot ?? "";
    ficha.custoSlot = det ? custoSlotDispositivo(det.slot) : null;
    // Onda 105 — slot mínimo/Especial não tem preço único.
    ficha.custoSlotTexto = ficha.custoSlot ? `${ficha.custoSlot} Ryos`
      : det?.slot === "Leve/Padrão" ? locOu("SHINOBI.Loc.FichaCustoSlotConforme", "conforme o slot (Leve 10 / Padrão 20 Ryos)")
      : det?.slot === "Especial" ? locOu("SHINOBI.Loc.FichaSemSlotEspecial", "sem slot (Especial)") : "";
    ficha.requerMecanismos = det?.requerMecanismos ?? null;
    ficha.usos = det?.usos ?? null;
    subtitulo = juntar([locOu("SHINOBI.Loc.FichaDispositivoKugutsu", "Dispositivo de Kugutsu"), det?.slot ? locFmt("SHINOBI.Loc.FichaSlot", "slot {slot}", { slot: det.slot }) : ""]);
    ref(locOu("SHINOBI.Loc.FichaFonte", "Fonte"), det?.fonte ?? "H2 p. 92–96, tabela p. 103");
    refCatalogo(sys.dispositivoId, det?.fonte, !!det);
    refCatalogoDesconhecido(sys.dispositivoId, det);
    refTodo(sys.todo || det?.todo);
  }

  if (subtipo === "generico") {
    subtitulo = juntar([texto(sys.tipo) || locOu("SHINOBI.Loc.FichaItemGenerico", "Item genérico"), texto(sys.categoria),
      precoTexto(sys.preco)]);
    // Onda 207 — vínculo de catálogo do genérico também avisa/
    // aparece na Referência, como nos demais subtipos.
    const especialGenerico = equipamentoEspecialDoItem(item);
    refCatalogo(sys.equipamentoId, especialGenerico?.fonte, !!especialGenerico);
    refCatalogoDesconhecido(sys.equipamentoId, especialGenerico);
    refTodo(sys.todo);
  }

  if (subtipo === "aptidao" || subtipo === "aptidao-restrita") {
    const det = detalheAptidaoItem(item);
    // v2.46.0 — id desconhecido avisa na ficha (sem página/custo).
    ficha.identidadeDesconhecida = texto(sys.aptidaoId) && !aptidaoIdConhecido(texto(sys.aptidaoId))
      ? texto(sys.aptidaoId) : "";
    ficha.catalogo = det;
    ficha.categoriaLivro = det?.categoria ?? (subtipo === "aptidao-restrita" ? locOu("SHINOBI.Loc.FichaRestrita", "Restrita") : "");
    // v2.63.1 — "Categoria escolhida" só p/ aptidão livre: na
    // catalogada sem escolha, categoriaLegada é a categoria do
    // livro vazada do pack (ex.: Diligente "Combate") — campo morto.
    ficha.categoriaLegadaExibir = !det ? texto(sys.categoriaLegada) : "";
    // A categoria do livro vem do catálogo (somente leitura);
    // comum × restrita é o booleano `restrita` (subtipo da ficha).
    // v2.48.0 — pré-requisitos com estado ✓/✗ por item (contexto do
    // ator dono; sem ator, só texto), sem bloquear. Sem pré-requisito
    // a linha some (não cai no campo editável com texto velho do pack
    // — ex.: o "Espírito 6" que a Resistência Maior carregava).
    ficha.preRequisitosCatalogo = det ? (textoPreRequisitos(det.preRequisitos) || det.preRequisitosTexto || "") : "";
    ficha.preRequisitos = [];
    if (det) {
      const ctxPre = actor && typeof actor._contextoPreRequisitos === "function"
        ? actor._contextoPreRequisitos() : null;
      const linhaPre = (req, prefixo = "") => {
        const res = ctxPre ? checarPreRequisito(req, ctxPre) : null;
        return {
          texto: `${prefixo}${textoPreRequisito(req)}`,
          estado: !res ? "" : res.manual ? "manual" : res.ok ? "ok" : "falta",
          marca: !res ? "" : res.manual ? "?" : res.ok ? "✓" : "✗"
        };
      };
      if (det.id === "guerreiro") {
        // Pré-requisito depende da categoria escolhida (GAS p. 27).
        const escG = resolverEscolhaAptidao(item);
        const exigido = preRequisitoGuerreiro(escG?.valor ?? "");
        ficha.preRequisitos.push(exigido === null
          ? { texto: locOu("SHINOBI.Loc.FichaGuerreiroDepende", "For ou Des 8 (Leves) ou 10 (demais) — depende da categoria"), estado: "manual", marca: ctxPre ? "?" : "" }
          : {
              texto: locFmt("SHINOBI.Loc.FichaGuerreiroExigido", "For ou Des {n} ({nome})", { n: exigido, nome: escG.nome }),
              estado: !ctxPre ? "" : Math.max(ctxPre.atributos?.for ?? 0, ctxPre.atributos?.des ?? 0) >= exigido ? "ok" : "falta",
              marca: !ctxPre ? "" : Math.max(ctxPre.atributos?.for ?? 0, ctxPre.atributos?.des ?? 0) >= exigido ? "✓" : "✗"
            });
      } else {
        for (const req of det.preRequisitos ?? []) ficha.preRequisitos.push(linhaPre(req));
      }
      if (!ficha.preRequisitos.length && det.preRequisitosTexto)
        ficha.preRequisitos.push({ texto: det.preRequisitosTexto, estado: "manual", marca: ctxPre ? "?" : "" });
      if (det.nivel2) for (const req of det.nivel2.preRequisitos ?? []) ficha.preRequisitos.push(linhaPre(req, locFmt("SHINOBI.Loc.FichaNivelPrefixo", "Nível {n}: ", { n: 2 })));
      if (det.nivel3) for (const req of det.nivel3.preRequisitos ?? []) ficha.preRequisitos.push(linhaPre(req, locFmt("SHINOBI.Loc.FichaNivelPrefixo", "Nível {n}: ", { n: 3 })));
    }
    // v2.47.0 — escolha estruturada (todas que escolhem): seletor com
    // opções do catálogo gravando system.escolha {tipo, valor=id};
    // pendente avisa sem bloquear; texto legado preservado à vista.
    const escolha = resolverEscolhaAptidao(item,
      { parMangekyou: actor?.system?.claHijutsu?.parMangekyou ?? "" });
    if (escolha && escolha.tipo !== "parMangekyou") {
      const generica = escolhaAptidaoGenerica(item);
      ficha.escolha = {
        aptidaoId: escolha.aptidaoId, tipo: escolha.tipo, rotulo: escolha.rotulo,
        valor: escolha.valor, valor2: escolha.valor2 ?? "", quantidade: escolha.quantidade ?? 1,
        nome: escolha.nome, pendente: escolha.pendente,
        textoLegado: escolha.textoLegado,
        opcoes: opcoes([{ valor: "", rotulo: locOu("SHINOBI.Loc.EscolherOpcao", "— escolher —") },
          ...escolha.opcoes.map((o) => ({ valor: o.valor, rotulo: o.nome }))], escolha.valor),
        opcoes2: opcoes([{ valor: "", rotulo: locOu("SHINOBI.Loc.EscolherOpcao", "— escolher —") },
          ...escolha.opcoes.map((o) => ({ valor: o.valor, rotulo: o.nome }))], escolha.valor2 ?? ""),
        estado: escolha.aptidaoId === "sensor"
          ? (escolha.pendente
            ? locOu("SHINOBI.Loc.FichaSensorSemVariante", "Sem variante escolhida vale o Sensor normal (legado); Sensor Limitado (solo/olfato) é opção na compra (LB p. 83).")
            : locFmt("SHINOBI.Loc.FichaVarianteEmUso", "Variante em uso: {nome} — ligar/usar na ficha ou no HUD (sentidos).", { nome: escolha.nome }))
          : escolha.pendente
          ? locOu("SHINOBI.Loc.FichaEscolhaPendenteSemBonus", "Escolha pendente — sem bônus até escolher.") + (escolha.textoLegado ? locFmt("SHINOBI.Loc.FichaTextoAntigoPreservado", " Texto antigo preservado: \"{texto}\".", { texto: escolha.textoLegado }) : "")
          : generica?.aptidaoId === "perito"
            ? locFmt("SHINOBI.Loc.FichaPeritoEstado", "+{bonus} de precisão nos testes de {nome} — já somado no total da Principal e nas rolagens.", { bonus: PERITO_BONUS, nome: escolha.nome })
            : generica?.aptidaoId === "resistenciaMaior"
              ? locFmt("SHINOBI.Loc.FichaResistenciaMaiorEstado", "Refazer um teste de resistência de {nome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — botão no chat após rolar {nome}.", { nome: escolha.nome })
              : generica?.aptidaoId === "periciaInata"
                ? locFmt("SHINOBI.Loc.FichaPericiaInataEstado", "Refazer um teste de {nome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — re-rolagem ainda manual.", { nome: escolha.nome })
                : ""
      };
      // Compat: testes/templates antigos liam escolhaGenerica.
      if (generica) ficha.escolhaGenerica = ficha.escolha;
    }
    ficha.nivel2Texto = det?.nivel2 ? textoPreRequisitos(det.nivel2.preRequisitos) : "";
    ficha.evolutiva = !!(det?.nivel2 || det?.nivel3);
    // v2.48.0 — evolução como ação no Editar (não número livre):
    // nível atual/máximo do catálogo; evoluir cobra +2 na conta
    // interna (custo não aparece na ficha).
    const nivelMaximo = det?.nivel3 ? 3 : det?.nivel2 ? 2 : 1;
    const nivelAtual = nivelInteiro(sys.nivel, 1, nivelMaximo, 1);
    ficha.evolucao = ficha.evolutiva
      ? { nivelAtual, nivelMaximo, podeEvoluir: nivelAtual < nivelMaximo, proximoNivel: nivelAtual + 1 }
      : null;
    // v2.48.0 — botão Usar + estado na ficha, mesmo fluxo do HUD
    // (documents.usarAptidaoCombate / refazerIniciativaDiligente).
    // Só com ator dono; sem ator (compêndio/mundo) não há uso.
    if (actor && det) {
      const USOS_FICHA = {
        ataqueEmMovimento: {}, dePe: { flagCena: "dePeUsado" }, rolamento: {},
        retiradaRapida: { flagCena: "retiradaRapidaUsado" },
        trespassar: { flagRodada: "trespassarRodada" },
        oportunistaNv2: {},
        diligente: { flagCena: "diligenteUsado", rotulo: locOu("SHINOBI.Loc.FichaRefazerIniciativa", "Refazer Iniciativa") }
      };
      const uso = USOS_FICHA[det.id];
      if (uso) {
        const flag = (nome) => actor.flags?.["shinobi-no-sho"]?.[nome] ?? null;
        let estadoTexto = "";
        let disponivel = true;
        if (uso.flagCena) {
          disponivel = !flag(uso.flagCena);
          estadoTexto = disponivel ? locOu("SHINOBI.Loc.FichaUsoCenaDisponivel", "1×/cena — disponível") : locOu("SHINOBI.Loc.FichaUsoCenaUsada", "1×/cena — já usada nesta cena");
        } else if (uso.flagRodada) {
          const rodada = globalThis.game?.combat?.round ?? null;
          disponivel = rodada === null || flag(uso.flagRodada) !== rodada;
          estadoTexto = disponivel ? locOu("SHINOBI.Loc.FichaUsoRodadaDisponivel", "1×/rodada — disponível") : locOu("SHINOBI.Loc.FichaUsoRodadaUsada", "1×/rodada — já usada nesta rodada");
        }
        ficha.uso = { id: det.id, rotulo: uso.rotulo ?? locOu("SHINOBI.Usar", "Usar"), estadoTexto, disponivel };
      } else {
        const desc = descritorPorSnsId(`sns.aptidao.${det.id}`);
        if (desc && (desc.tipoSuperficie === "acao" || desc.tipoSuperficie === "reacao") && !desc.foraDoHud) {
          ficha.uso = { id: det.id, snsId: desc.snsId, rotulo: locOu("SHINOBI.Usar", "Usar"),
            estadoTexto: ROTULO_ACAO_FICHA()[desc.categoriaAcao] ?? desc.categoriaAcao ?? "", disponivel: true };
        }
      }
    }
    if (ehMangekyou(texto(sys.aptidaoId), item.name)) ficha.mangekyou = configMangekyou(actor);
    // v2.45.3 — custo fora da ficha da aptidão (Ricardo: custo é
    // sempre 2, evolução +2; conta interna de PP preservada, só não
    // exibe). v2.45.2 — sem citação de página na UI.
    // v2.48.0 — categoria só no chip (subtítulo não duplica).
    subtitulo = subtipo === "aptidao-restrita" ? locOu("SHINOBI.Loc.FichaAptidaoRestrita", "Aptidão restrita") : locOu("SHINOBI.Loc.Aptidao", "Aptidão");
    ficha.descricaoCatalogo = texto(det?.efeito);
    // v2.48.0 — resumo curado do catálogo quando existe (Combate);
    // sem ele, truncamento do efeito/descrição como antes.
    ficha.resumo = texto(det?.resumo) || resumoAptidao(ficha.descricaoCatalogo || sys.descricao);
    // v2.98.0 — previa aprovada: selos por categoria + botao de modo
    // na ficha (mesmo ativar/desativar do HUD). Restrita fica como esta.
    if (subtipo === "aptidao" && det) {
      const comum = fichaAptidaoComum(det, nivelAtual);
      ficha.selos = comum.selos.map(localizarSeloFicha);
      subtitulo = localizarSubtituloFicha(comum.subtitulo);
      if (actor && comum.modoId) {
        const ativo = !!lerModos(actor)[comum.modoId];
        ficha.modo = { id: comum.modoId, ativo,
          rotulo: ativo ? locOu("SHINOBI.Loc.FichaDesativarModo", "Desativar modo") : locOu("SHINOBI.Loc.FichaAtivarModo", "Ativar modo"),
          estadoTexto: ativo ? locOu("SHINOBI.Loc.FichaLigado", "ligado") : locOu("SHINOBI.Loc.FichaDesligado", "desligado") };
      }
    }
  }

  if (subtipo === "poder") {
    const poder = poderComumPorId(texto(sys.poderId));
    ficha.catalogo = poder;
    ficha.modelo = poder?.modelo ?? "";
    ficha.modeloRotulo = ficha.modelo === "tecnicas-ganhas"
      ? locOu("SHINOBI.Loc.FichaModeloTecnicasGanhas", "Técnicas ganhas por nível")
      : locOu("SHINOBI.Loc.FichaModeloEfeitosEscolhidos", "Efeitos escolhidos (1 por nível)");
    // PP é conta interna (nível comprado) — fora da ficha, como o
    // custo da aptidão; o campo fica p/ compatibilidade de testes.
    ficha.custoPP = nivelCompradoValido(item);
    ficha.nivelComprado = ficha.custoPP;
    ficha.identidadeDesconhecida = texto(sys.poderId) && !poder ? texto(sys.poderId) : "";
    const natureza = naturezaFicha(item, sys);
    ficha.naturezaNome = natureza.nome;
    ficha.naturezaOpcoes = natureza.opcoes;
    ficha.resumo = resumoPoderComum(texto(sys.poderId))
      || resumoAptidao(poder?.descricao || sys.descricao);
    ficha.descricaoCatalogo = texto(poder?.descricao);
    ficha.chips = [ficha.naturezaNome, poder?.tipo ?? "", `${locOu("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${ficha.nivelComprado}`,
      poder ? ficha.modeloRotulo : ""].filter(Boolean);
    ficha.execucaoTexto = execucaoTexto({
      alcance: poder?.alcance || sys.alcance,
      alvo: poder?.tamanho && poder.tamanho !== "—" ? locFmt("SHINOBI.Loc.FichaTamanhoValor", "tamanho {tamanho}", { tamanho: poder.tamanho }) : ""
    });
    ficha.preRequisitos = gatesPoderComum(texto(sys.poderId), actor);
    ficha.evolucaoPoder = actor && poder
      ? { podeEvoluir: ficha.nivelComprado < 10, proximoNivel: ficha.nivelComprado + 1 } : null;
    const grupo = actor && typeof actor.gruposPoderes === "function"
      ? actor.gruposPoderes().find((g) => g.poderId === texto(sys.poderId)) : null;
    ficha.escolha = estadoEscolhaPoderComum(texto(sys.poderId), {
      nivel: ficha.nivelComprado, escolhidos: efeitosEscolhidosItem(item),
      efeitosItems: grupo?.efeitos ?? [], escolhas: escolhasPoderItem(item),
      temBrisaDeNavalha: actor?._temBrisaDeNavalha?.() === true });
    ficha.escolhaTexto = ficha.modelo === "tecnicas-ganhas"
      ? locFmt(ficha.escolha.porNivel.length === 1
          ? "SHINOBI.Loc.FichaEscolhaTecnicasGanhasUm" : "SHINOBI.Loc.FichaEscolhaTecnicasGanhas",
          ficha.escolha.porNivel.length === 1 ? "{n} técnica ganha por nível" : "{n} técnicas ganhas por nível",
          { n: ficha.escolha.porNivel.length })
      : locFmt("SHINOBI.Loc.FichaEscolhaResumo", "{escolhidos} de {nivel} {rotulo}",
          { escolhidos: ficha.escolha.preenchidos ?? ficha.escolha.escolhidos.length, nivel: ficha.nivelComprado,
            rotulo: (ficha.escolha.preenchidos ?? ficha.escolha.escolhidos.length) === 1
              ? locOu("SHINOBI.Loc.FichaEscolhaUm", "escolha") : locOu("SHINOBI.Loc.FichaEscolhas", "escolhas") })
        + (ficha.escolha.faltam ? locFmt("SHINOBI.Loc.FichaPendenteFaltam", " — pendente: faltam {n}", { n: ficha.escolha.faltam }) : "")
        + (ficha.escolha.excedentes ? locFmt("SHINOBI.Loc.FichaExcedente", " — excedente de {n}", { n: ficha.escolha.excedentes }) : "");
    const escolhidosIds = new Set(ficha.escolha.escolhidos);
    const porNivelIds = new Set(ficha.escolha.porNivel);
    ficha.efeitos = efeitosEscolhiveisPoderComum(texto(sys.poderId), item).map((e) => {
      const concedidaBrisa = (ficha.escolha.gratuitos ?? []).includes(e.id);
      const acima = !concedidaBrisa && (e.nivel ?? 1) > ficha.nivelComprado;
      const chakra = custoChakraEfeito(e, e.nivel ?? 1, {
        brisaDeNavalha: actor?._temBrisaDeNavalha?.() === true,
        comprado: ficha.nivelComprado,
        espirito: actor?.atributo?.("esp") ?? 0 });
      const estado = ficha.modelo === "tecnicas-ganhas"
        ? (acima ? locOu("SHINOBI.Loc.FichaEstadoAcimaNivel", "acima do nível")
          : porNivelIds.has(e.id) ? locOu("SHINOBI.Loc.FichaEstadoGanhaPorNivel", "ganha por nível")
          : locOu("SHINOBI.Loc.FichaEstadoSubstituida", "substituída por nível maior"))
        : concedidaBrisa ? locOu("SHINOBI.Loc.BrisaNavalhaAptidao", "Brisa de Navalha")
        : escolhidosIds.has(e.id) ? locOu("SHINOBI.Loc.FichaEstadoEscolhido", "escolhido")
        : acima ? locOu("SHINOBI.Loc.FichaEstadoAcimaNivel", "acima do nível")
        : locOu("SHINOBI.Loc.FichaEstadoDisponivel", "disponível");
      return { id: e.id, nome: e.nome, nivel: e.nivel, estado, acima,
        grupo: acima ? "acima"
          : ficha.modelo === "tecnicas-ganhas" && !porNivelIds.has(e.id) ? "pendente"
          : "dentro",
        detalhe: juntar([localizarCustoAcaoHud(texto(e.acao), locOu),
          chakra === null ? locOu("SHINOBI.Loc.FichaChakraVariavelVerTexto", "chakra variável (ver texto)")
            : locFmt("SHINOBI.Loc.FichaChakraValor", "{n} chakra", { n: chakra }),
          e.selos ? locOu("SHINOBI.Loc.FichaSelosMao", "selos de mão")
            : locOu("SHINOBI.Loc.FichaSemSelos", "sem selos")]) };
    });
    ficha.gruposEfeitos = agruparEfeitos(ficha.efeitos, {
      tituloDentro: ficha.modelo === "tecnicas-ganhas"
        ? (texto(sys.poderId) === "rasengan" ? locOu("SHINOBI.Loc.FichaTecnicaAtual", "Técnica atual")
          : locOu("SHINOBI.Loc.FichaTecnicasGanhas", "Técnicas ganhas"))
        : ficha.escolha.faltam ? locFmt("SHINOBI.Loc.FichaDisponiveisEscolhaPendente", "Disponíveis — escolha pendente (faltam {n})", { n: ficha.escolha.faltam })
        : locOu("SHINOBI.Loc.FichaEscolhidosEDisponiveis", "Escolhidos e disponíveis"),
      tituloPendente: locOu("SHINOBI.Loc.FichaSubstituidaTitulo", "Substituída por nível maior")
    });
    ficha.temActor = !!actor;
    // v2.99.0 — prévia aprovada: selos/modelo, vagas por nível.
    const comumPoder = fichaPoderComum(poder, { nivel: ficha.nivelComprado,
      escolhas: escolhasPoderItem(item), naturezaNome: ficha.naturezaNome });
    ficha.selos = comumPoder.selos.map(localizarSeloFicha);
    ficha.slots = comumPoder.slots.map(localizarSlotFicha);
    ficha.slotsRotulo = localizarSlotsRotuloFicha(comumPoder.slotsRotulo);
    ficha.podeEscolher = comumPoder.podeEscolher;
    subtitulo = localizarSubtituloFicha(comumPoder.subtitulo);
  }

  if (subtipo === "efeito" || subtipo === "jutsu-basico") {
    const efeito = subtipo === "efeito" ? efeitoComumPorId(texto(sys.efeitoId)) : null;
    const poder = efeito ? poderComumPorId(efeito.poderId) : null;
    const basico = subtipo === "jutsu-basico" ? basicoPorId(idBasicoItem(item)) : null;
    ficha.catalogo = efeito ?? basico;
    ficha.identidadeDesconhecida = subtipo === "efeito" && texto(sys.efeitoId) && !efeito
      ? texto(sys.efeitoId)
      : texto(sys.basicoId) && !basico ? texto(sys.basicoId) : "";
    const natureza = naturezaFicha(item, sys);
    ficha.naturezaNome = natureza.nome;
    ficha.naturezaOpcoes = natureza.opcoes;
    ficha.poderNome = poder ? poder.nome.replace(/\s*\(.*\)$/, "") : "";
    // Onda 237 — enum fechado restante (ondas 192/222): caixa
    // canoniza, forjado cai no padrão do schema (rank E, teste
    // nenhum, danoBase ninpou) em vez de virar opção selecionada.
    const rankAtual = canonicoEnum(["E", "D", "C", "B", "A", "S"], sys.rank) || "E";
    ficha.rankOpcoes = opcoes(["E", "D", "C", "B", "A", "S"], rankAtual);
    ficha.testeOpcoes = opcoes([
      { valor: "cc", rotulo: locOu("SHINOBI.Loc.FichaTesteCc", "CC — corpo-a-corpo / toque") },
      { valor: "cd", rotulo: locOu("SHINOBI.Loc.FichaTesteCd", "CD — à distância") },
      { valor: "nenhum", rotulo: locOu("SHINOBI.Loc.FichaTesteNenhum", "nenhum — pessoal / suporte") }
    ], canonicoEnum(["cc", "cd", "nenhum"], sys.habilidadeTeste) || "nenhum");
    ficha.danoBaseOpcoes = opcoes([
      { valor: "corporal", rotulo: locOu("SHINOBI.Loc.FichaDanoCorporal", "corporal — (For÷2) + arma") },
      { valor: "distancia", rotulo: locOu("SHINOBI.Loc.FichaDanoDistancia", "distância — (Des÷2) + arma") },
      { valor: "ninpou", rotulo: locOu("SHINOBI.Loc.FichaDanoNinpou", "ninpou — (Esp÷2) + nível") },
      { valor: "fixo", rotulo: locOu("SHINOBI.Loc.FichaDanoFixo", "fixo") }
    ], canonicoEnum(["corporal", "distancia", "ninpou", "fixo"],
      sys.danoBaseTipo) || "ninpou");
    const nivelUsado = nivelInteiro(sys.nivelComprado, 1, 10, 0)
      || efeito?.nivel || 1;
    ficha.nivelUsado = nivelUsado;
    // Onda 237 — custo do item já saneado p/ exibição (onda 162):
    // cru, true/[5] virava "true chakra" e 2.7 fracionário.
    const custoChakraItem = sysExibicao.custoChakra ?? 0;
    ficha.custoChakraEfetivo = efeito ? custoChakraEfeito(efeito, nivelUsado)
      : basico ? basico.custoChakra
      : (custoChakraItem > 0 ? custoChakraItem : nivelUsado);
    ficha.chakraTexto = ficha.custoChakraEfetivo === null
      ? locOu("SHINOBI.Loc.FichaChakraVariavelVerTexto", "chakra variável (ver texto)")
      : locFmt("SHINOBI.Loc.FichaChakraValor", "{n} chakra", { n: ficha.custoChakraEfetivo });
    ficha.custoChakraTooltip = efeito
      ? (efeito.custo == null
        ? locFmt("SHINOBI.Loc.FichaCustoRegraGeral", "Regra geral: custo = nível usado ({n}).", { n: nivelUsado })
        : locOu("SHINOBI.Loc.FichaCustoProprioCatalogo", "Custo próprio do efeito no catálogo; o campo Custo de Chakra do item só vale fora do catálogo."))
      : (custoChakraItem > 0
        ? locOu("SHINOBI.Loc.FichaCustoExplicitoItem", "Custo explícito do item (técnica com custo próprio).")
        : locFmt("SHINOBI.Loc.FichaCustoRegraGeralPreencha", "Regra geral: custo = nível usado ({n}). Preencha o custo explícito só se a técnica tiver custo próprio.", { n: nivelUsado }));
    ficha.alvo = efeito?.alvo ?? "";
    ficha.evolucao = efeito?.evolucao ?? "";
    ficha.temActor = !!actor;
    if (subtipo === "efeito") {
      ficha.resumo = resumoEfeitoComum(texto(sys.efeitoId))
        || resumoAptidao(efeito?.descricao || sys.descricao);
      ficha.descricaoCatalogo = efeito
        ? [efeito.descricao ?? "", efeito.evolucao ? locFmt("SHINOBI.Loc.FichaEvolucao", "Evolução: {texto}", { texto: efeito.evolucao }) : ""]
            .filter(Boolean).join("\n\n")
        : "";
      ficha.chips = [ficha.poderNome,
        efeito ? `${locOu("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${efeito.nivel}` : "", ficha.naturezaNome].filter(Boolean);
      ficha.execucaoTexto = execucaoTexto({
        acao: efeito?.acao || sys.acao,
        selos: efeito ? efeito.selos !== false : !!sys.selos,
        alcance: efeito?.alcance || sys.alcance,
        alvo: efeito?.alvo ?? "",
        duracao: efeito?.duracao || sys.duracao,
        chakra: ficha.chakraTexto
      });
      ficha.preRequisitos = [
        ...gatesPoderComum(efeito?.poderId ?? "", actor),
        ...(texto(efeito?.prerequisito)
          ? [linhaGate(texto(efeito.prerequisito), null, !!actor)] : [])
      ];
      subtitulo = locOu("SHINOBI.Loc.FichaEfeitoPoderComum", "Efeito de poder comum");
    } else if (basico) {
      ficha.resumo = resumoAptidao(basico.nota);
      ficha.descricaoCatalogo = texto(basico.nota);
      ficha.chips = [locOu("SHINOBI.Loc.JutsuBasicoRotulo", "Jutsu básico"), basico.rank ? `${locOu("SHINOBI.Rank", "Rank")} ${basico.rank}` : ""].filter(Boolean);
      ficha.execucaoTexto = execucaoTexto({
        acao: basico.acao, selos: null,
        alcance: basico.alcance, duracao: basico.duracao, chakra: ficha.chakraTexto
      });
      if (texto(basico.selos) && texto(basico.selos) !== "—") {
        ficha.execucaoTexto = juntar([ficha.execucaoTexto, locFmt("SHINOBI.Loc.FichaSelosValor", "selos: {valor}", { valor: texto(basico.selos) })]);
      }
      ficha.preRequisitos = [];
      subtitulo = locOu("SHINOBI.Loc.JutsuBasicoRotulo", "Jutsu básico");
    } else {
      // Técnica manual fora do catálogo: campos livres no Editar.
      ficha.resumo = resumoAptidao(sys.descricao);
      ficha.descricaoCatalogo = "";
      ficha.chips = [locOu("SHINOBI.Loc.FichaTecnica", "Técnica"), ficha.naturezaNome,
        `${locOu("SHINOBI.Rank", "Rank")} ${rankAtual}`].filter(Boolean);
      ficha.execucaoTexto = execucaoTexto({
        acao: sys.acao, selos: !!sys.selos, alcance: sys.alcance,
        duracao: sys.duracao, chakra: ficha.chakraTexto
      });
      ficha.preRequisitos = texto(sys.preRequisitos)
        ? [linhaGate(texto(sys.preRequisitos), null, !!actor)] : [];
      subtitulo = locOu("SHINOBI.Loc.FichaTecnica", "Técnica");
    }
  }

  if (subtipo === "hijutsu") {
    const claContainer = claPorId(texto(sys.claId));
    const detalhe = hijutsuPorId(idHijutsuItem(item));
    ficha.catalogo = detalhe ?? claContainer;
    ficha.identidadeDesconhecida = texto(sys.claId) && !claContainer
      ? texto(sys.claId)
      : texto(sys.hijutsuId) && !detalhe
        && !["baikaNinpou", "yamataNoJutsu"].includes(texto(sys.hijutsuId))
        ? texto(sys.hijutsuId) : "";
    // Onda 237 — idem enum fechado: caixa canoniza, forjado cai
    // em naoConsta sem afirmar o texto cru em chip/subtítulo.
    const tipoAtual = canonicoEnum(["poderRestrito", "aptidoesRestritas",
      "poderEAptidoes", "naoConsta"], sys.tipo) || "naoConsta";
    ficha.tipoOpcoes = opcoes([
      { valor: "poderRestrito", rotulo: locOu("SHINOBI.Loc.FichaTipoPoderRestritoOpcao", "Poder Restrito") },
      { valor: "aptidoesRestritas", rotulo: locOu("SHINOBI.Loc.FichaTipoAptidoesRestritasOpcao", "Aptidões Restritas") },
      { valor: "poderEAptidoes", rotulo: locOu("SHINOBI.Loc.FichaTipoPoderEAptidoesOpcao", "Poder + Aptidões") },
      { valor: "naoConsta", rotulo: locOu("SHINOBI.NaoConsta", "Não consta") }
    ], tipoAtual);
    const tipoContainer = detalhe?.tipo
      ?? (claContainer ? tipoContainerCla(claContainer.id) : tipoAtual);
    const tipoRotulo = { poderRestrito: locOu("SHINOBI.Loc.PoderRestritoRotulo", "Poder restrito"), aptidoesRestritas: locOu("SHINOBI.Kugutsu.AptidoesRestritas", "Aptidões restritas"), poderEAptidoes: locOu("SHINOBI.Loc.FichaTipoPoderEAptidoes", "Poder + aptidões"), naoConsta: locOu("SHINOBI.Loc.FichaTipoNaoConsta", "tipo não consta") }[tipoContainer] ?? locOu("SHINOBI.Loc.FichaTipoNaoConsta", "tipo não consta");
    // PP é conta interna — fora da ficha; campo fica p/ compatibilidade.
    ficha.custoPP = custoPPHijutsu(item);
    ficha.custoPPTooltip = "";
    // Resumo restrito: truncamento fiel da mecânica/descrição do
    // container, sem inventar; completa recolhível na descrição.
    ficha.resumo = resumoAptidao(detalhe?.mecanica || sys.descricao);
    // v3.21.0 (Onda 12): container/clã sem descrição catalogada mostra
    // "não consta" visível em vez de branco (efeitos seguem na lista).
    ficha.descricaoNaoConsta = !ficha.resumo && !descricaoItem;
    ficha.descricaoCatalogo = texto(detalhe?.mecanica) || descricaoItem;
    ficha.chips = [tipoRotulo, `${locOu("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${nivelInteiro(sys.nivel, 0, 10, 1)}`,
      texto(sys.claAssociado) ? locFmt("SHINOBI.Loc.FichaClaNome", "Clã {nome}", { nome: texto(sys.claAssociado) }) : ""].filter(Boolean);
    ficha.execucaoTexto = "";
    const preTexto = texto(detalhe?.preRequisitos) || texto(sys.preRequisitos);
    ficha.preRequisitos = preTexto
      ? preTexto.split(";").map((t) => t.trim()).filter(Boolean)
          .map((t) => linhaGate(t, null, !!actor))
      : [];
    ficha.escolha = estadoEscolhaHijutsu(item);
    ficha.escolhaTexto = ficha.escolha.pendente
      ? locOu("SHINOBI.Loc.FichaEscolhaPendenteEfeito", "Escolha pendente — nenhum efeito rola até escolher.")
      : ficha.escolha.definida
        ? locFmt(ficha.escolha.escolhidos.length === 1 ? "SHINOBI.Loc.FichaEscolhaEfeitosUm"
            : ficha.escolha.porNivel.length === 1 ? "SHINOBI.Loc.FichaEscolhaEfeitosTotalUm"
            : "SHINOBI.Loc.FichaEscolhaEfeitos",
            ficha.escolha.escolhidos.length === 1
              ? "{n} efeito escolhido de {total} desbloqueado por nível."
              : ficha.escolha.porNivel.length === 1
                ? "{n} efeitos escolhidos de {total} desbloqueado por nível."
                : "{n} efeitos escolhidos de {total} desbloqueados por nível.",
            { n: ficha.escolha.escolhidos.length, total: ficha.escolha.porNivel.length })
        : "";
    const recurso = RECURSOS_ESPECIAIS.find((r) => r.id === texto(sys.recursoEspecial));
    ficha.recursoEspecialNome = recurso ? `${recurso.nome} — ${recurso.formula}` : "";
    const efeitos = efeitosDoItemHijutsu(item);
    const nivelItem = nivelInteiro(sys.nivel, 0, 10, 1);
    const linha = (e) => {
      const acima = typeof e.nivel === "number" && e.nivel > nivelItem;
      // R15 — grupo por id estável: comparar o estado já
      // localizado com PT ("escolha pendente") quebrava em en.
      const estadoId = (e.acao ?? "") === "Aptidão" ? "posse-separada"
        : acima ? "acima"
        : ficha.escolha.pendente ? "escolha-pendente"
        : ficha.escolha.escolhidos.includes(e.id) ? "escolhido"
        : ficha.escolha.definida ? "nao-escolhido" : "por-nivel";
      // R33/R37 — gates na lista do container: estado nomeia
      // a falta em vez de so "escolhido/posse separada".
      const gateAptidao = actor ? estadoGateAptidaoRequerida(actor, e,
        efeitos.find((x) => x.id === (e.requerAptidaoId ?? ""))?.nome ?? "")
        : { bloqueia: false, texto: "" };
      const gateH1 = actor ? estadoGateH1(actor, e.id) : "";
      const estado = gateAptidao.texto || gateH1 || (estadoId === "posse-separada" ? locOu("SHINOBI.Loc.FichaEstadoPosseSeparada", "posse separada (talento)")
        : estadoId === "acima" ? locOu("SHINOBI.Loc.FichaEstadoAcimaNivel", "acima do nível")
        : estadoId === "escolha-pendente" ? locOu("SHINOBI.Loc.FichaEstadoEscolhaPendente", "escolha pendente")
        : estadoId === "escolhido" ? locOu("SHINOBI.Loc.FichaEstadoEscolhido", "escolhido")
        : estadoId === "nao-escolhido" ? locOu("SHINOBI.Loc.FichaEstadoNaoEscolhido", "não escolhido")
        : locOu("SHINOBI.Loc.FichaEstadoPorNivel", "por nível"));
      return {
        id: e.id, nome: e.nome, nivel: e.nivel ?? null,
        acao: e.acao ? localizarCustoAcaoHud(e.acao, locOu) : locOu("SHINOBI.Loc.FichaVerTexto", "ver texto"),
        custoChakra: e.custoChakra ?? null, acima, estado,
        grupo: acima ? "acima"
          : estadoId === "escolha-pendente" || estadoId === "nao-escolhido" ? "pendente"
          : "dentro",
        detalhe: juntar([texto(e.acao) !== "Aptidão" ? localizarCustoAcaoHud(texto(e.acao), locOu) : "",
          typeof e.custoChakra === "number" ? locFmt("SHINOBI.Loc.FichaChakraValor", "{n} chakra", { n: e.custoChakra }) : "",
          typeof e.custoVitalidade === "number" ? locFmt("SHINOBI.Loc.FichaVitalidadeValor", "{n} Vitalidade", { n: e.custoVitalidade }) : "",
          estado])
      };
    };
    ficha.aptidoes = efeitos.filter((e) => e.acao === "Aptidão").map(linha);
    ficha.poderes = efeitos.filter((e) => e.acao !== "Aptidão" && e.acao !== "Item").map(linha);
    ficha.itens = efeitos.filter((e) => e.acao === "Item").map(linha);
    ficha.gruposEfeitos = [
      ...agruparEfeitos(ficha.poderes, { tituloDentro: locOu("SHINOBI.Loc.FichaPoderesEscolhidosDisponiveis", "Poderes — escolhidos e disponíveis") })
        .filter((g) => !g.esmaecido),
      ...agruparEfeitos(ficha.aptidoes, { tituloDentro: locOu("SHINOBI.Kugutsu.AptidoesRestritas", "Aptidões restritas") })
        .filter((g) => !g.esmaecido),
      ...agruparEfeitos(ficha.itens, { tituloDentro: locOu("SHINOBI.Equipamentos", "Equipamentos") })
        .filter((g) => !g.esmaecido),
      ...agruparEfeitos([...ficha.poderes, ...ficha.aptidoes, ...ficha.itens]
        .filter((l) => l.grupo === "acima"), { tituloDentro: "" })
    ];
    const especies = ESPECIES_KUCHIYOSE.filter((e) =>
      e.exclusiva && (e.exclusiva === item.name || e.exclusiva === texto(sys.claAssociado)));
    ficha.invocacoes = especies.map((e) => ({ id: e.id, nome: e.nome }));
    ficha.invocacoesVinculadas = [];
    if (actor && especies.length && typeof game !== "undefined" && game.actors) {
      const ids = new Set(especies.map((e) => e.id));
      for (const a of game.actors) {
        if (a.type === "invocacao"
          && a.system?.kuchiyose?.invocadorId === actor.id
          && ids.has(a.system?.kuchiyose?.especie)) {
          ficha.invocacoesVinculadas.push({ id: a.id, nome: a.name });
        }
      }
    }
    // v2.99.0 — restrito no mesmo desenho da prévia aprovada.
    const restrito = fichaPoderRestrito({ tipoRotulo,
      claNome: texto(sys.claAssociado), nivel: nivelItem,
      poderRestrito: ficha.escolha.poderRestrito });
    ficha.selos = restrito.selos.map(localizarSeloFicha);
    ficha.slotsRotulo = localizarSlotsRotuloFicha(restrito.slotsRotulo);
    ficha.podeEscolher = restrito.podeEscolher; ficha.nivelItem = nivelItem;
    ficha.slots = [...ficha.poderes, ...ficha.aptidoes, ...ficha.itens]
      .sort((a,b)=>(a.nivel??99)-(b.nivel??99))
      .map((l) => ({ ...l, pendente: l.grupo === "pendente" }));
    ficha.ehJinchuuriki = idHijutsuItem(item) === "jinchuuriki";
    // R36/R37 — Jiton II: vertente guardada no container
    // (schema/executor F1); estado em texto no item, seletor
    // na aba Poderes da ficha. Fixa/só mestre corrige é
    // proposta — decisão pendente de Ricardo.
    ficha.jitonVertenteNota = idHijutsuItem(item) !== "jiton2" ? ""
      : ["sakin", "satetsu"].includes(texto(sys.vertenteJiton))
        ? locFmt("SHINOBI.Loc.JitonVertenteAtualEstado",
            "Vertente atual: {nome} — Terceiro Olho só na vertente Sakin. Proposta: escolha fixa e só o mestre corrige — decisão pendente de Ricardo (fixa ou trocável).",
            { nome: texto(sys.vertenteJiton) === "sakin"
              ? locOu("SHINOBI.Loc.JitonVertenteSakin", "Sakin (Poeira de Ouro)")
              : locOu("SHINOBI.Loc.JitonVertenteSatetsu", "Satetsu (Areia de Ferro)") })
        : locOu("SHINOBI.Loc.JitonVertenteNaoGuardada",
            "Vertente (Sakin/Satetsu) ainda não escolhida — escolha na aba Poderes da ficha do personagem; confira com a mesa e Terceiro Olho só na vertente Sakin. Proposta: escolha fixa e só o mestre corrige — decisão pendente de Ricardo (fixa ou trocável).");
    ficha.bijuuOpcoes = opcoes([
      { valor: "", rotulo: locOu("SHINOBI.Loc.EscolherOpcao", "— escolher —") },
      { valor: "ichibi", rotulo: "Ichibi — Shukaku" },
      { valor: "nibi", rotulo: "Nibi — Matatabi" },
      { valor: "sanbi", rotulo: "Sanbi — Isobu" },
      { valor: "yonbi", rotulo: "Yonbi — Son Goku" },
      { valor: "gobi", rotulo: "Gobi — Kokuō" },
      { valor: "rokubi", rotulo: "Rokubi — Saiken" },
      { valor: "nanabi", rotulo: "Nanabi — Chōmei" },
      { valor: "hachibi", rotulo: "Hachibi — Gyūki" },
      { valor: "kyuubi", rotulo: "Kyuubi — Kurama" }
    ], canonicoEnum(["ichibi", "nibi", "sanbi", "yonbi", "gobi", "rokubi",
      "nanabi", "hachibi", "kyuubi"], sys.bijuu));
    ficha.bijuuNome = ficha.bijuuOpcoes.find((o) => o.selecionado && o.valor)?.rotulo ?? "";
    const MODOS_BIJUU = { "": locOu("SHINOBI.Loc.FichaNenhumModoAtivo", "— nenhum modo ativo —"), presenca: locOu("SHINOBI.Loc.FichaPresencaBijuu", "Presença Bijuu"), manto: locOu("SHINOBI.Loc.FichaMantoBijuu", "Manto Bijuu"), modo: locOu("SHINOBI.Loc.FichaModoBijuu", "Modo Bijuu"), forma: locOu("SHINOBI.Loc.FichaFormaBijuu", "Forma Bijuu"), kurama: locOu("SHINOBI.Loc.FichaModoKurama", "Modo Kurama") };
    ficha.modoAtualRotulo = MODOS_BIJUU[canonicoEnum(
      Object.keys(MODOS_BIJUU).filter(Boolean), sys.modoJinchuuriki)];
    ficha.temActor = !!actor;
    subtitulo = claContainer ? locOu("SHINOBI.Loc.FichaClaContainer", "Clã (container)")
      : localizarSubtituloFicha(restrito.subtitulo);
  }

  // R18 — Maximizar (LB p.175): a escolha Mokuton/Suiton da compra
  // grava em system.escolha.valor no item que carrega o Maximizar
  // (talento ou container com o efeito escolhido) — é o campo que
  // o executor lê; sem gravar, Mokuton+Suiton juntos = sem
  // Maximizar. Seletor só no portador, sem regra nova.
  if (texto(sys.aptidaoId) === "maximizar"
    || texto(sys.efeitoRestritoId) === "maximizar"
    || efeitosEscolhidosItem(item).includes("maximizar")) {
    const valorMax = ["mokuton", "suiton"].includes(sys.escolha?.valor)
      ? sys.escolha.valor : "";
    ficha.maximizarEscolha = {
      rotulo: locOu("SHINOBI.Loc.MaximizarPoderRotulo",
        "Maximizar — poder escolhido na compra"),
      valor: valorMax,
      nome: valorMax === "mokuton" ? "Mokuton"
        : valorMax === "suiton" ? "Suiton" : "",
      pendente: !valorMax,
      opcoes: opcoes([
        { valor: "", rotulo: locOu("SHINOBI.Loc.EscolherOpcao", "— escolher —") },
        { valor: "mokuton", rotulo: "Mokuton" },
        { valor: "suiton", rotulo: "Suiton" }], valorMax),
      estado: valorMax
        ? locOu("SHINOBI.Loc.MaximizarPoderEstado",
          "Potencializar no poder escolhido aplica todos os benefícios ao mesmo tempo. Sem escolha gravada, com Mokuton e Suiton na ficha o Maximizar não se aplica.")
        : locOu("SHINOBI.Loc.MaximizarPoderPendente",
          "Escolha pendente — escolha Mokuton ou Suiton no Editar; sem gravar, o Maximizar não se aplica quando os dois poderes estão na ficha.")
    };
  }

  const img = imgSegura(item?.img);
  // v2.54.0 — poder catalogado: descrição do catálogo manda (a do
  // item do pack carrega fonte/página e campos mortos). Livre e
  // demais itens: a do item; sem ela, a do catálogo.
  const descricaoExibicao = (SUBTIPOS_PODER.includes(subtipo) && ficha.catalogo
    ? ficha.descricaoCatalogo || descricaoItem
    : descricaoItem || ficha.descricaoCatalogo) || "";
  // Descrição completa recolhível só quando passa do resumo.
  const descricaoCompleta = descricaoAcrescenta(ficha.resumo, descricaoExibicao)
    ? descricaoExibicao : "";
  const ehResumoFicha = subtipo.startsWith("aptidao")
    || SUBTIPOS_PODER.includes(subtipo);
  // Jogar = leitura limpa; Editar = campos. Sem ator (compêndio/
  // mundo) vale a permissão do documento.
  const modoEditar = editavel && (modo ? modo === "editar" : !actor);
  return {
    item,
    nomeItem: texto(item?.name),
    // Ícone quebrado/vazio da ficha antiga: sem img (ou com o genérico
    // de item do núcleo), mostra o ícone de reserva do subtipo. Não
    // grava nada; clicar no ícone troca a imagem de verdade.
    imgItem: img || iconeReservaSubtipo(subtipo),
    subtipo,
    ehAptidaoFicha: subtipo.startsWith("aptidao"),
    ehPoderFicha: SUBTIPOS_PODER.includes(subtipo),
    ehResumoFicha,
    subtitulo,
    system: sysExibicao,
    ficha,
    referencia,
    descricao: descricaoItem,
    descricaoExibicao,
    descricaoCompleta,
    // Onda 237 — ficha de resumo sem descrição completa nem
    // textarea (Jogar/catalogado) não renderiza seção vazia.
    mostrarDescricao: !ehResumoFicha || !!descricaoCompleta
      || (modoEditar && !ficha.catalogo),
    editavel,
    modoEditar,
    modoJogar: !modoEditar
  };
}

/**
 * Contexto da ficha de um efeito escolhido de clã/hijutsu (aptidão ou
 * poder restrito — somente leitura + estado). `origemTipo` é "hijutsu"
 * ou "cla"; `actor` dá o estado (nível do hijutsu, poder usar).
 */
export function contextoEfeitoRestrito(efeito, { actor = null, origemTipo = "hijutsu", origemNome = "" } = {}) {
  const ehAptidao = (efeito?.acao ?? "") === "Aptidão";
  const subtipo = ehAptidao ? "aptidao-restrita" : "efeito-restrito";
  const itemHijutsu = origemRestritaDoItem(
    [...(actor?.items ?? [])].filter((i) => i.type === "hijutsu"),
    origemNome);
  const nivelOrigem = itemHijutsu?.system?.nivel ?? null;
  const acima = typeof efeito?.nivel === "number" && nivelOrigem !== null && efeito.nivel > nivelOrigem;
  // R33/R37 — gates: estado nomeia a falta em vez de
  // "Disponivel" prometendo o que o executor recusa.
  const listaOrigemGate = origemTipo === "cla"
    ? efeitosDeCla(origemNome) : efeitosDoItemHijutsu(itemHijutsu ?? origemNome);
  const gateAptidao = actor && efeito ? estadoGateAptidaoRequerida(actor,
    efeito, listaOrigemGate.find((x) => x.id === (efeito.requerAptidaoId ?? ""))?.nome ?? "")
    : { bloqueia: false, texto: "" };
  const motivoVertente = actor && itemHijutsu
    ? motivoVertenteJitonTexto(actor, itemHijutsu, efeito?.id ?? "") : "";
  const preReqH1Texto = [gateAptidao.texto, motivoVertente,
    actor ? estadoGateH1(actor, efeito?.id ?? "") : ""]
    .filter(Boolean).join("; ");
  const preReqH1Bloqueia = gateAptidao.bloqueia || !!motivoVertente
    || (actor ? gateH1Bloqueia(actor, efeito?.id ?? "") : false);
  const ficha = {
    origemNome,
    origemTipo,
    origemRotulo: origemTipo === "cla" ? locFmt("SHINOBI.Loc.FichaClaNome", "Clã {nome}", { nome: origemNome }) : origemNome,
    nivel: efeito?.nivel ?? null,
    acao: efeito?.acao ? localizarCustoAcaoHud(efeito.acao, locOu) : locOu("SHINOBI.Loc.FichaVerTexto", "ver texto"),
    // v2.48.0 — chip de chakra só com custo numérico (aptidão
    // passiva não mostra "não consta / varia" — ruído).
    custoChakraTexto: typeof efeito?.custoChakra === "number" ? locFmt("SHINOBI.Loc.FichaChakraValor", "{n} chakra", { n: efeito.custoChakra }) : "",
    custoVitalidadeTexto: typeof efeito?.custoVitalidade === "number" ? locFmt("SHINOBI.Loc.FichaVitalidadeValor", "{n} Vitalidade", { n: efeito.custoVitalidade }) : "",
    custosPk: efeito?.custosPk ?? null,
    // v2.48.0 — estado em linguagem do jogador, sem "derivado".
    estado: acima ? locFmt("SHINOBI.Loc.FichaAcimaNivelHijutsu", "Acima do nível do hijutsu (Nv {n}) — ainda não disponível", { n: nivelOrigem })
      : preReqH1Texto || (actor ? locOu("SHINOBI.Loc.FichaDisponivel", "Disponível") : ""),
    preReqH1Texto, preReqH1Bloqueia,
    acima,
    podeUsar: !!actor && !ehAptidao && (efeito?.acao ?? "") !== "Item",
    efeitoId: efeito?.id ?? "",
    // v2.54.0 — resumo restrito: truncamento fiel da descrição,
    // aptidão e poder (sem inventar); completa recolhível.
    resumo: resumoAptidao(efeito?.descricao),
    chips: [],
    execucaoTexto: "",
    preRequisitos: []
  };
  ficha.chips = [typeof ficha.nivel === "number" ? `${locOu("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${ficha.nivel}` : ""].filter(Boolean);
  // v2.99.0 — restrito no mesmo desenho: selos de Propriedades.
  ficha.selos = [ficha.origemRotulo,
    typeof ficha.nivel === "number" ? `${locOu("SHINOBI.Hud.NivelUsadoCurto", "Nv")} ${ficha.nivel}` : ""].filter(Boolean)
    .map((rotulo) => ({ rotulo }));
  ficha.execucaoTexto = execucaoTexto({
    acao: ehAptidao ? "" : ficha.acao,
    chakra: juntar([ficha.custoChakraTexto, ficha.custoVitalidadeTexto])
  });
  // Gate restrito sem bloquear: aptidão requerida e par do Mangekyou.
  const talentos = [...(actor?.items ?? [])].filter((i) => i.type === "talento");
  const legado = actor?.system?.claHijutsu?.legado === true;
  const requeridaId = texto(efeito?.requerAptidaoId);
  if (requeridaId) {
    const daOrigem = [...efeitosDeCla(origemNome),
      ...efeitosDoItemHijutsu(itemHijutsu ?? origemNome)];
    const nomeRequerida = daOrigem.find((e) => e.id === requeridaId)?.nome
      ?? aptidaoPorId(requeridaId)?.nome ?? requeridaId;
    ficha.preRequisitos.push(linhaGate(locFmt("SHINOBI.Loc.FichaAptidaoNome", "Aptidão {nome}", { nome: nomeRequerida }),
      actor ? temAptidaoRestritaId(requeridaId, { talentos, legado, nome: nomeRequerida }) : null,
      !!actor));
  }
  if (TECNICAS_MANGEKYOU.includes(efeito?.id ?? "")) {
    const parAtual = actor?.system?.claHijutsu?.parMangekyou ?? "";
    const parNome = parMangekyouPorId(parAtual)?.nome ?? "";
    ficha.preRequisitos.push(linhaGate(
      parNome ? locFmt("SHINOBI.Loc.FichaParMangekyou", "Par do Mangekyou: {nome}", { nome: parNome }) : locOu("SHINOBI.Loc.FichaParMangekyouEscolhido", "Par do Mangekyou escolhido"),
      actor ? tecnicasDoParMangekyou(parAtual).includes(efeito.id) : null,
      !!actor));
  }
  if (ehMangekyou(efeito?.id ?? "", efeito?.nome)) ficha.mangekyou = configMangekyou(actor);
  // Sharingan em cadeia (LB p. 180–184): estágio atual e próximo.
  const idx = CADEIA_SHARINGAN.indexOf(efeito?.id ?? "");
  if (idx >= 0) {
    const uchiha = efeitosDeCla("Uchiha");
    const porId = (id) => uchiha.find((e) => e.id === id) ?? null;
    const anterior = idx > 0 ? porId(CADEIA_SHARINGAN[idx - 1]) : null;
    const proximo = idx < CADEIA_SHARINGAN.length - 1 ? porId(CADEIA_SHARINGAN[idx + 1]) : null;
    ficha.cadeia = {
      anterior: anterior ? { id: anterior.id, nome: anterior.nome } : null,
      proximo: proximo ? { id: proximo.id, nome: proximo.nome, nivel: proximo.nivel ?? null } : null
    };
  }
  const recurso = RECURSOS_ESPECIAIS.find((r) => r.id === texto(itemHijutsu?.system?.recursoEspecial));
  ficha.recursoEspecialNome = recurso ? `${recurso.nome} — ${recurso.formula}`
    : efeito?.custosPk ? locOu("SHINOBI.Loc.FichaPontosKami", "Pontos Kami (PK) — 3 × Espírito") : "";
  // v2.54.0 — sem referência/página na ficha de poder (como aptidão).
  const referencia = [];
  const descricaoEfeito = [efeito?.descricao ?? "",
    efeito?.evolucao ? locFmt("SHINOBI.Loc.FichaEvolucao", "Evolução: {texto}", { texto: efeito.evolucao }) : ""]
    .filter(Boolean).join("\n\n");
  const descricaoCompleta = descricaoAcrescenta(ficha.resumo, descricaoEfeito)
    ? descricaoEfeito : "";
  return {
    item: { name: efeito?.nome ?? "", type: ehAptidao ? "talento" : "jutsu" },
    nomeItem: efeito?.nome ?? "",
    imgItem: texto(efeito?.img) || EMBLEMA_CLA[chaveCla(origemNome)] || iconeReservaSubtipo(subtipo),
    subtipo,
    ehAptidaoFicha: subtipo.startsWith("aptidao"),
    ehPoderFicha: !ehAptidao,
    ehResumoFicha: true,
    // Origem só no chip (subtítulo não duplica, sem página).
    subtitulo: ehAptidao ? locOu("SHINOBI.Loc.FichaAptidaoRestrita", "Aptidão restrita") : locFmt("SHINOBI.Loc.FichaTecnicaRestrita", "{origem} · Técnica restrita", { origem: ficha.origemRotulo }),
    system: {},
    ficha,
    referencia,
    descricao: descricaoEfeito,
    descricaoExibicao: descricaoEfeito,
    descricaoCompleta,
    // Onda 237 — idem: sem completa, sem seção vazia.
    mostrarDescricao: !!descricaoCompleta,
    editavel: false,
    modoEditar: false,
    modoJogar: true
  };
}

/** Resolve um efeito de clã/hijutsu pelo id + origem (catálogo em código). */
export function resolverEfeitoRestrito(efeitoId, { actor = null, origemTipo = "", origemNome = "" } = {}) {
  const procurar = (lista) => (lista ?? []).find((e) => e.id === efeitoId) ?? null;
  if (origemTipo === "cla" && origemNome) {
    const e = procurar(efeitosDeCla(origemNome));
    if (e) return { efeito: e, origemTipo: "cla", origemNome };
  }
  if (origemNome) {
    const e = procurar(efeitosDoItemHijutsu(origemNome))
      ?? procurar(efeitosDoItemHijutsu({ name: "", system: { hijutsuId: origemNome } }));
    if (e) return { efeito: e, origemTipo: "hijutsu", origemNome };
  }
  // Sem origem conhecida: procura nos hijutsus/clã do ator.
  for (const h of actor?.items?.filter?.((i) => i.type === "hijutsu") ?? []) {
    const e = procurar(efeitosDoItemHijutsu(h));
    if (e) return { efeito: e, origemTipo: "hijutsu", origemNome: h.name };
  }
  const claId = claIdDoAtor(actor);
  if (claId) {
    const e = procurar(efeitosDeCla(claId));
    if (e) return { efeito: e, origemTipo: "cla", origemNome: claNomeDoAtor(actor) };
  }
  return null;
}

const PARTS_ITEM = {
  cabecalho: { template: `${TPL}/cabecalho.hbs` },
  ...Object.fromEntries(PARTES_CORPO.map((p) => [p, { template: `${TPL}/${p}.hbs` }])),
  descricao: { template: `${TPL}/descricao.hbs` }
};

/**
 * Só cabecalho + corpo do subtipo + descricao + referencia renderizam
 * (mesmo padrão da ficha do ator, v2.39.0). Render parcial explícito é
 * respeitado; pedido com todas as parts é render completo.
 */
function configurarPartes(sheet, options, subtipo) {
  const explicitas = options.parts;
  const todas = Object.keys(PARTS_ITEM);
  const completo = !explicitas
    || (explicitas.length === todas.length && todas.every((p) => explicitas.includes(p)));
  if (completo) {
    // v3.77.327 — Ricardo: sem seção Referência na ficha de item.
    options.parts = ["cabecalho", subtipo, "descricao"];
    return;
  }
  options.parts = explicitas.filter((p) => todas.includes(p));
}

/** Remove part de corpo de subtipo antigo que tenha ficado no DOM. */
function limparCorpoAntigo(sheet, subtipo) {
  for (const el of sheet.element?.querySelectorAll(".item-corpo[data-subtipo]") ?? []) {
    if (el.dataset.subtipo !== subtipo) el.remove();
  }
  const titulo = sheet.element?.querySelector(".window-title");
  const nome = sheet._nomeJanela?.() ?? "";
  if (titulo && nome) titulo.textContent = nome;
  if (sheet.options?.window && nome) sheet.options.window.title = nome;
}

const ROTULO_ACAO_FICHA = () => ({ padrao: locOu("SHINOBI.AcaoPadrao", "Ação Padrão"),
  movimento: locOu("SHINOBI.Loc.FichaAcaoMovimento", "Ação de Movimento"),
  parcial: locOu("SHINOBI.AcaoParcial", "Ação Parcial"),
  completa: locOu("SHINOBI.Loc.FichaAcaoCompleta", "Ação Completa"),
  livre: locOu("SHINOBI.Loc.FichaAcaoLivre", "Ação Livre"),
  reacao: locOu("SHINOBI.Loc.Reacao", "Reação"),
  concentracao: locOu("SHINOBI.Loc.FichaConcentracao", "Concentração") });
export class ShinobiItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  /** v3.19.0 — Listener no escopo AbortController da janela:
   * idempotente por elemento+evento+chave; _onClose aborta tudo. */
  _ligar(elemento, evento, handler, opcoes) {
    this._escopoListeners ??= criarEscopoListeners();
    if (elemento?.dataset) (this._elementosMarcados ??= new Set()).add(elemento); // onda 96
    // Onda 87 — rejeição async avisa (padrão do HUD); antes o erro
    // de listener da ficha sumia no console sem feedback.
    return this._escopoListeners.ligar(elemento, evento, (ev) => {
      try {
        const r = handler(ev);
        if (r?.catch) r.catch((erro) => {
          console.error("Shinobi no Sho:", erro);
          globalThis.ui?.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifAcaoFalhouConferir"));
        });
      } catch (erro) {
        console.error("Shinobi no Sho:", erro);
        globalThis.ui?.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifAcaoFalhouConferir"));
      }
    }, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }
  _reiniciarEscopoListeners() { reiniciarEscopoListeners(this); }
  _onClose(options) {
    // Onda 168 — reiniciar limpa marcas e solta _elementosMarcados
    // (instância retida não guarda DOM destacado até reabrir).
    this._reiniciarEscopoListeners();
    super._onClose?.(options);
  }

  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item"],
    // Desenho §2.1: janela menor que a do ator, altura estável.
    position: { width: 460, height: "auto", left: 200, top: 80 },
    window: { resizable: true },
    actions: {
      editarIcone: ShinobiItemSheet.#onEditarIcone,
      escolherEfeitos: ShinobiItemSheet.#onEscolherEfeitos,
      escolherEfeitosHijutsu: ShinobiItemSheet.#onEscolherEfeitosHijutsu,
      abrirEfeito: ShinobiItemSheet.#onAbrirEfeito,
      abrirInvocacao: ShinobiItemSheet.#onAbrirInvocacao,
      usarItem: ShinobiItemSheet.#onUsarItem,
      usarEfeito: ShinobiItemSheet.#onUsarEfeitoRestrito,
      usarAptidao: ShinobiItemSheet.#onUsarAptidao,
      evoluirAptidao: ShinobiItemSheet.#onEvoluirAptidao,
      diminuirNivelPoder: ShinobiItemSheet.#onNivelPoder,
      aumentarNivelPoder: ShinobiItemSheet.#onNivelPoder,
      diminuirNivelHijutsu: ShinobiItemSheet.#onNivelHijutsu,
      aumentarNivelHijutsu: ShinobiItemSheet.#onNivelHijutsu,
      alternarEquipada: ShinobiItemSheet.#onAlternarEquipada,
      alternarModoAptidao: ShinobiItemSheet.#onAlternarModoAptidao
    },
    form: { handler: ShinobiItemSheet.#onSubmit, submitOnChange: true }
  };

  static PARTS = PARTS_ITEM;

  /** v2.44.2 — Clamp no _updatePosition oficial + abertura
   * force/focus com frente depois do await (ver janela.mjs). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  async render(options, _options) {
    capturarFocoJanela(this);
    return renderizarJanelaNaTela(this, super.render, options, _options);
  }

  _nomeJanela() { return texto(this.item?.name) || "Item sem nome"; }
  _subtipo() { return resolverSubtipoItem(this.item); }

  /** v3.23.0 — Render parcial da ficha de item: handler que só muda
   * estado/nível/equipada re-renderiza cabeçalho+corpo+descrição
   * (referência só quando existe), sem reconstruir a janela. O
   * submit segue completo (subtipo pode ter mudado no Editar). */
  _renderParcialItem() {
    const subtipo = this._subtipo();
    const partes = ["cabecalho", subtipo, "descricao"];
    return this.render({ parts: partes });
  }
  _ator() { return this.item?.actor ?? this.item?.parent ?? null; }
  /** Onda 123 — construção (nível/evoluir/escolhas/par) só no
   * Editar editável, mesmo critério do modoEditar do contexto;
   * botão escondido no Jogar não basta (dispatch/macro). */
  _podeConstruir() {
    const modo = this._ator()?.sheet?._modo?.() ?? null;
    return (this.isEditable ?? true) && (modo ? modo === "editar" : !this._ator());
  }
  _exigeConstruir() {
    if (this._podeConstruir()) return true;
    ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifModoJogarEditarItem"));
    return false;
  }

  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    configurarPartes(this, options, this._subtipo());
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    // O DocumentSheetV2 fornece `document`; o nome/ícone/subtítulo vão
    // explícitos (o nome vazio da ficha antiga era contexto faltando,
    // mesmo defeito corrigido na ficha do ator na v2.40.1).
    Object.assign(context, contextoFichaItem(this.item, {
      actor: this._ator(),
      editavel: this.isEditable ?? true,
      modo: this._ator()?.sheet?._modo?.() ?? null
    }));
    context.isGM = game.user?.isGM ?? false;
    return context;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    this._reiniciarEscopoListeners();
    limparCorpoAntigo(this, this._subtipo());
    ligarSeletorParMangekyou(this, this._ator(), this._podeConstruir());
    aplicarMotivoDesabilitados(this);
    tornarMotivoFocavel(this.element);
    ligarGuardaMotivo(this, (motivo) => ui.notifications?.warn(localizarMotivoExecutor(motivo)));
    // Onda 162 — Enter em campo de texto/número submetia o form
    // INTEIRO (implícito), sobrescrevendo edição nova de outro
    // cliente com campo velho (onda 123 só filtrava campo-alvo do
    // submitOnChange). Enter confirma o campo (blur → change →
    // submit só dele); summary/textarea/select seguem nativos.
    if (this.element) this._ligar(this.element, "keydown", (event) => {
      const alvo = event.target;
      if (event.key !== "Enter" || alvo?.tagName !== "INPUT") return;
      if (["checkbox", "radio", "button", "submit", "file", "hidden"]
        .includes(alvo.type)) return;
      event.preventDefault();
      alvo.blur?.();
    }, { chave: "enter-confirma-campo" });
    restaurarFocoJanela(this);
    // Nome com salvamento próprio no change (defesa em profundidade,
    // padrão da ficha do ator): nome vazio nunca vai no patch.
    const inputNome = this.element?.querySelector('.item-nome input[name="name"]');
    if (inputNome && !inputNome.dataset.snsNomeLigado) {
      inputNome.dataset.snsNomeLigado = "1";
      this._ligar(inputNome, "change", async (event) => {
        event.stopPropagation();
        // Onda 162 — nome é construção: listener velho (modo trocou
        // sem re-render do item) não renomeia no Jogar.
        if (!this._podeConstruir()) { inputNome.value = this.item.name; return; }
        const valor = inputNome.value?.trim() ?? "";
        if (!valor) {
          inputNome.value = this.item.name;
          ui.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifNomeVazio"));
        } else if (valor !== this.item.name) await this.item.update({ name: valor });
      });
    }
  }

  /** Ícone clicável: troca a imagem do item (FilePicker, padrão do retrato). */
  static #onEditarIcone(event, target) {
    // Onda 162 — ícone é construção (só aparece no Editar):
    // dispatch no Jogar não abre picker nem grava imagem.
    if (!this._exigeConstruir()) return;
    // Onda 162 — duplo clique abria dois FilePickers (a trava de
    // ação libera no retorno síncrono); o segundo só traz o
    // aberto p/ frente. Fecha/escolhe libera p/ abrir de novo.
    if (this._pickerIcone) { this._pickerIcone.bringToFront?.(); return; }
    const picker = new foundry.applications.apps.FilePicker({
      type: "image",
      current: this.item.img,
      // Onda 123/162 — permissão/modo pode cair com o picker aberto.
      callback: (path) => {
        if (this._pickerIcone === picker) this._pickerIcone = null;
        if (this._podeConstruir() && typeof path === "string" && path.trim())
          this.item.update({ img: path });
      }
    });
    this._pickerIcone = picker;
    picker.addEventListener?.("close", () => {
      if (this._pickerIcone === picker) this._pickerIcone = null;
    });
    picker.browse()?.catch?.(() => {
      if (this._pickerIcone === picker) this._pickerIcone = null;
    });
  }

  /** Poder comum: abre o diálogo de escolher efeitos (o mesmo da aba Poderes). */
  static async #onEscolherEfeitos(event, target) {
    if (!this._exigeConstruir()) return;
    const actor = this._ator();
    if (!actor) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifEscolherEfeitosPoder"));
      return;
    }
    await abrirDialogoEditarPoder(actor, texto(this.item.system?.poderId));
    this._renderParcialItem();
  }

  /** Container restrito: diálogo de escolha guardada dos efeitos. */
  static async #onEscolherEfeitosHijutsu(event, target) {
    if (!this._exigeConstruir()) return;
    const actor = this._ator();
    if (!actor) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifEscolherEfeitosContainer"));
      return;
    }
    await abrirDialogoEscolherEfeitosHijutsu(actor, this.item.id);
    this._renderParcialItem();
  }

  /** Container/poder: abre a ficha do efeito escolhido (somente leitura). */
  static #onAbrirEfeito(event, target) {
    abrirFichaEfeitoClaHijutsu({
      actor: this._ator(),
      origemTipo: target.dataset.origemTipo ?? "hijutsu",
      origemNome: target.dataset.origem ?? this.item.name,
      efeitoId: target.dataset.efeitoId ?? ""
    });
  }

  /** Container: abre a ficha do ator invocação vinculado. */
  static #onAbrirInvocacao(event, target) {
    // Onda 237 — dataset forjado abria qualquer ator; só a
    // invocação vinculada ao dono (mesmo critério da lista).
    const invocacao = game.actors?.get(target.dataset.invocacaoId);
    if (invocacao?.type === "invocacao"
      && invocacao.system?.kuchiyose?.invocadorId === this._ator()?.id)
      invocacao.sheet?.render({ force: true });
  }

  /** Efeito/jutsu básico embutido: usa pelo fluxo de sempre (usar()). */
  static async #onUsarItem(event, target) {
    if (typeof this.item.usar === "function") await this.item.usar({ abrirOpcoesUso: !!event?.shiftKey });
    // R32 — diálogos internos de item.usar: foco volta ao botão.
    devolverFocoDialogo(this.element,
      target?.dataset?.action ?? "usarItem");
  }

  /** v2.55.0 — Técnica restrita arrastável: uso pelo container/clã. */
  static async #onUsarEfeitoRestrito(event, target) {
    const actor = this._ator();
    if (!actor || typeof actor.usarEfeitoClaHijutsu !== "function") return;
    const res = await actor.usarEfeitoClaHijutsu(texto(this.item.system?.efeitoRestritoId), { abrirOpcoesUso: !!event?.shiftKey });
    if (res && !res.ok && res.motivo) ui.notifications.warn(localizarMotivoExecutor(res.motivo));
  }

  /** v2.48.0 — Usar da ficha da aptidão: mesmo fluxo do HUD. */
  static async #onUsarAptidao(event, target) {
    const actor = this._ator();
    const id = target.dataset.aptidao ?? "";
    if (!actor || !id) return;
    if (id === "diligente") await actor.refazerIniciativaDiligente?.();
    else if (target.dataset.snsId) await actor.usarDescritor?.(target.dataset.snsId);
    else await actor.usarAptidaoCombate?.(id);
    this._renderParcialItem();
  }

  /** v2.48.0 — Evoluir no Editar: sobe o nível (conta interna +2). */
  static async #onEvoluirAptidao(event, target) {
    if (!this._exigeConstruir()) return;
    const det = detalheAptidaoItem(this.item);
    const maximo = det?.nivel3 ? 3 : det?.nivel2 ? 2 : 1;
    // Onda 237 — mesmo saneamento do contexto (nível 1.5 gravava 2.5).
    const atual = nivelInteiro(this.item.system?.nivel, 1, maximo, 1);
    if (atual < maximo) {
      // Onda 71: evoluir avisa custo PP (delta unidades) sem bloquear.
      const actor = this._ator();
      const antes = actor?.custoAptidoesPP?.().custo ?? 0;
      const restantes = actor?.pontosPoderes?.().restantes ?? null;
      await this.item.update({ "system.nivel": atual + 1 });
      const delta = (actor?.custoAptidoesPP?.().custo ?? antes) - antes;
      if (delta > 0) ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifNivelPpConfirmar", { nome: this.item.name, nivel: atual + 1, delta, fragmento: restantes !== null ? game.i18n.format("SHINOBI.Loc.NotifPpRestamFragmentoVirgula", { n: restantes - delta }) : "" }));
    }
    this._renderParcialItem();
  }

  /** v2.98.0 — Botao de modo da ficha de aptidao: mesmo
   * ativar/desativar do HUD (documents.ativarModo/desativarModo). */
  static async #onAlternarModoAptidao(event, target) {
    const actor = this._ator();
    const id = target.dataset.modo ?? "";
    if (!actor || !id) return;
    const res = lerModos(actor)[id]
      ? await actor.desativarModo(id)
      : await actor.ativarModo(id, { golpes: 2 });
    if (res && !res.ok && res.motivo) ui.notifications.warn(localizarMotivoExecutor(res.motivo));
    this._renderParcialItem();
  }

  /** v2.99.0 — Nível −/+ da ficha de poder (prévia): passa pelo
   * atualizarPoder do ator (escolhas/técnicas sincronizam; avisos
   * de PP/limite sem bloquear, como evoluir). */
  static async #onNivelPoder(event, target) {
    if (!this._exigeConstruir()) return;
    const actor = this._ator();
    if (!actor || typeof actor.atualizarPoder !== "function") return;
    const poderId = texto(this.item.system?.poderId);
    const atual = nivelCompradoValido(this.item);
    const delta = target.dataset.action === "aumentarNivelPoder" ? 1 : -1;
    const novo = Math.max(1, Math.min(10, atual + delta));
    if (novo === atual) return;
    const grupo = typeof actor.gruposPoderes === "function"
      ? actor.gruposPoderes().find((g) => g.poderId === poderId) : null;
    const res = await actor.atualizarPoder(poderId,
      { nivel: novo, escolhas: grupo?.escolhasPoder ?? escolhasPoderItem(this.item) });
    if (res && !res.ok && res.motivo) ui.notifications.warn(localizarMotivoExecutor(res.motivo));
    this._renderParcialItem();
  }

  /** v2.99.0 — Nível −/+ do container restrito: mesmo campo do
   * Editar (system.nivel 0–10), sem automação nova. */
  static async #onNivelHijutsu(event, target) {
    if (!this._exigeConstruir()) return;
    // Onda 237 — idem: nível "abc" gravava NaN, 2.7 gravava 3.7.
    const atual = nivelInteiro(this.item.system?.nivel, 0, 10, 1);
    const delta = target.dataset.action === "aumentarNivelHijutsu" ? 1 : -1;
    const novo = Math.max(0, Math.min(10, atual + delta));
    if (novo !== atual) {
      // Onda 71: subir container avisa limite NC/2 e PP sem bloquear.
      const actor = this._ator();
      const ppAntes = custoPPHijutsu(this.item);
      const restantes = actor?.pontosPoderes?.().restantes ?? null;
      const limite = actor?.pontosPoderes?.().limite ?? null;
      await this.item.update({ "system.nivel": novo });
      const deltaPP = custoPPHijutsu(this.item) - ppAntes;
      if (deltaPP > 0) ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifNivelPpConfirmar", { nome: this.item.name, nivel: novo, delta: deltaPP, fragmento: restantes !== null ? game.i18n.format("SHINOBI.Loc.NotifPpRestamFragmentoVirgula", { n: restantes - deltaPP }) : "" }));
      if (limite !== null && novo > limite) ui.notifications.warn(game.i18n.format("SHINOBI.Loc.NotifNivelAcimaLimiteItem", { nome: this.item.name, nivel: novo, limite }));
    }
    this._renderParcialItem();
  }

  /** v2.96.0 — Botao Equipada/Equipar da ficha de arma (previa):
   * passa pela automacao do ator (uma arma por grupo). */
  static async #onAlternarEquipada(event, target) {
    // Onda 144 — dispatch fora da arma não grava estado morto.
    if (!(this.isEditable ?? true) || resolverSubtipoItem(this.item) !== "arma") return;
    const actor = this._ator();
    // Onda 192 — display usa ===true (onda 144): "false" forjada
    // exibia desligada mas o clique desligava de novo.
    // R8: desequipar pela fonte única do ator (encerra Energizar
    // ao guardar); sem ator, desmarca direto como antes.
    if (this.item.system?.equipada === true) {
      if (actor && typeof actor.desequiparArma === "function")
        await actor.desequiparArma(this.item);
      else await this.item.update({ "system.equipada": false });
    }
    else if (actor && typeof actor.equiparArma === "function") await actor.equiparArma(this.item);
    else await this.item.update({ "system.equipada": true });
    this._renderParcialItem();
  }

  static async #onSubmit(event, form, formData) {
    // Onda 105 — compêndio/sem permissão não grava (estoque/estado
    // vivos no Jogar do item próprio não vazam p/ o compêndio).
    if (!(this.isEditable ?? true)) return;
    let dados = { ...formData.object };
    // Onda 123 — submitOnChange mandava o form INTEIRO (a ficha do
    // ator já filtrava na onda 108): campo habilitado velho
    // sobrescrevia edição nova de outro cliente. Com campo alvo,
    // só ele vai (escolha.valor leva o par tipo junto); sem alvo
    // (programático/fechar), o form inteiro saneado abaixo.
    const alvoNome = event?.target?.name;
    if (alvoNome && event.target !== form) {
      const chaves = alvoNome === "system.escolha.valor"
        ? [alvoNome, "system.escolha.tipo"] : [alvoNome];
      dados = Object.fromEntries(chaves.filter((c) => c in dados)
        .map((c) => [c, dados[c]]));
    }
    // Onda 123/144/162 — só campo que o template DESTE subtipo
    // edita entra no patch (template × handler): identidade/vínculo
    // de catálogo, escolhas de poder, restrita, traits, flags/
    // effects e campo de outro subtipo/tipo têm fluxo próprio
    // (arrastar/diálogo/botão) ou nem existem no schema — form
    // forjado não grava nem derruba o patch na validação.
    // Catalogado edita menos que livre (nível da aptidão é botão
    // Evoluir, custo/ação do efeito vêm do catálogo, clã/tipo do
    // container idem, crítico somente leitura idem); bijuu só
    // jinchuuriki; efeito-restrito é somente leitura (nada grava).
    const subtipo = resolverSubtipoItem(this.item);
    const ctxSubmit = contextoFichaItem(this.item, { actor: this._ator() });
    const catalogo = !!ctxSubmit.ficha?.catalogo;
    const tecnicaLivre = ["nivelComprado", "custoChakra", "acao",
      "alcance", "duracao", "rank", "naturezaId", "habilidadeTeste",
      "danoBaseTipo", "danoArma", "danoFixo", "selos"];
    const CAMPOS_SUBTIPO = {
      arma: ["classe", "categoria", "danoArma", "tipoDano", "critico",
        "alcance", "preco", "compartimentos", "quantidade", "bonus",
        "equipada", "pesoKg", "tamanhoArma", "improvisada"],
      "arma-fogo": ["danoArma", "critico", "tipoDano", "alcance", "preco",
        "compartimentos", "quantidade", "bonus", "carregada",
        "danificada", "modificada"],
      armadura: ["categoria", "absorcao", "penalidade", "preco",
        "compartimentos", "quantidade", "bonus", "vestida"],
      ferramenta: ["quantidade", "preco", "compartimentos", "alcance",
        "danoArma", "bonus"],
      municao: ["quantidade", "preco", "compartimentos", "bonus"],
      dispositivo: ["danoArma", "quantidade", "preco", "bonus"],
      generico: ["tipo", "categoria", "quantidade", "preco",
        "compartimentos", "bonus", "pesoKg", "improvisada"],
      aptidao: catalogo ? ["escolha.tipo", "escolha.valor", "escolha.valor2"]
        : ["categoriaLegada", "preRequisitos", "nivel",
           "escolha.tipo", "escolha.valor", "escolha.valor2"],
      "aptidao-restrita": catalogo ? ["escolha.tipo", "escolha.valor", "escolha.valor2"]
        : ["categoriaLegada", "preRequisitos", "nivel",
           "escolha.tipo", "escolha.valor", "escolha.valor2"],
      poder: catalogo ? [] : ["alcance", "naturezaId"],
      efeito: catalogo ? ["nivelComprado", "naturezaId"] : tecnicaLivre,
      "jutsu-basico": catalogo ? [] : tecnicaLivre,
      hijutsu: catalogo ? ["nivel"]
        : ["nivel", "tipo", "claAssociado", "acao", "custoChakra",
           "custoVitalidade", "preRequisitos"],
      "efeito-restrito": []
    };
    const campos = new Set((CAMPOS_SUBTIPO[subtipo] ?? [])
      .map((c) => `system.${c}`));
    if (subtipo === "hijutsu" && ctxSubmit.ficha?.ehJinchuuriki)
      campos.add("system.bijuu");
    if (subtipo === "arma" && ctxSubmit.ficha?.criticoSomenteLeitura)
      campos.delete("system.critico");
    // Onda 192 — arma de fogo catalogada: crítico/tipo somente
    // leitura do catálogo; manual edita os do item.
    if (subtipo === "arma-fogo" && catalogo) {
      campos.delete("system.critico");
      campos.delete("system.tipoDano");
    }
    if (subtipo !== "efeito-restrito") {
      campos.add("name");
      // Descrição: equipamento sempre; resumo (aptidão/poder/
      // técnica/container) só livre — catalogado vem do catálogo.
      if (this.item.type === "equipamento" || !catalogo)
        campos.add("system.descricao");
    }
    // Onda 162 — construção só no Editar também no submit (disabled
    // é só DOM; dispatch/macro gravava nome/preço/nível/escolha no
    // Jogar, como na ficha do ator ondas 129/151). Estado vivo da
    // mesa segue no Jogar: quantidade e equipada/vestida/estado.
    const podeConstruir = typeof this._podeConstruir === "function"
      ? this._podeConstruir()
      : (this.isEditable ?? true) && !this._ator?.();
    if (!podeConstruir)
      for (const chave of [...campos])
        if (!["system.quantidade", "system.equipada", "system.vestida",
          "system.carregada", "system.danificada",
          "system.modificada"].includes(chave))
          campos.delete(chave);
    for (const chave of Object.keys(dados))
      if (!campos.has(chave)) delete dados[chave];
    // Onda 162 — texto livre sem espaços nas pontas (tipo digitado
    // " Ferramenta " trocava o subtipo mas ficava sujo no dado e na
    // tela); descrição preserva o texto como escrito.
    for (const chave of ["system.tipo", "system.categoria",
      "system.alcance", "system.bonus", "system.acao", "system.duracao",
      "system.claAssociado", "system.categoriaLegada",
      "system.preRequisitos", "system.critico"])
      if (typeof dados[chave] === "string")
        dados[chave] = dados[chave].trim();
    if ("system.critico" in dados && dados["system.critico"] !== ""
      && !criticoValido(dados["system.critico"]))
      delete dados["system.critico"];
    // Hidden/readonly submetem o valor da tela (stale): fora, como
    // na ficha do ator — o tipo da escolha é reposto do catálogo.
    for (const el of form?.querySelectorAll?.(
      '[readonly][name], input[type="hidden"][name]') ?? [])
      delete dados[el.name];
    // Onda 123 — enum fechado fora das opções não grava (schema
    // choices rejeitava o patch inteiro; valor atual preservado).
    const ENUMS = {
      "system.classe": ["", "Simples", "Marcial"],
      "system.tamanhoArma": ["", "Minúsculo", "Diminuto", "Miúdo",
        "Pequeno", "Médio", "Grande", "Enorme", "Imenso", "Colossal",
        "Incrível"],
      "system.tipoDano": ["", "Corte", "Perfuração", "Esmagamento",
        "Fogo", "Corte/Perfuração"],
      "system.rank": ["E", "D", "C", "B", "A", "S"],
      "system.habilidadeTeste": ["cc", "cd", "nenhum"],
      "system.danoBaseTipo": ["corporal", "distancia", "ninpou", "fixo"],
      "system.naturezaId": ["", "doton", "fuuton", "katon", "raiton",
        "suiton", "ninpou"],
      "system.bijuu": ["", "ichibi", "nibi", "sanbi", "yonbi", "gobi",
        "rokubi", "nanabi", "hachibi", "kyuubi"],
      ...(subtipo === "arma"
        ? { "system.categoria": ["", ...CATEGORIAS_ARMA] } : {}),
      ...(subtipo === "armadura"
        ? { "system.categoria": ["", "Armadura Leve", "Armadura Pesada"] } : {}),
      ...(this.item.type === "hijutsu"
        ? { "system.tipo": ["poderRestrito", "aptidoesRestritas",
            "poderEAptidoes", "naoConsta"] } : {})
    };
    for (const [chave, opcoesEnum] of Object.entries(ENUMS))
      if (chave in dados && !opcoesEnum.includes(dados[chave]))
        delete dados[chave];
    // Texto não-string e booleano "false" string não viram dado.
    for (const chave of ["system.descricao", "system.categoriaLegada",
      "system.preRequisitos", "system.categoria", "system.critico",
      "system.alcance", "system.bonus", "system.tipo", "system.acao",
      "system.duracao", "system.claAssociado"])
      if (chave in dados && typeof dados[chave] !== "string")
        delete dados[chave];
    for (const chave of ["system.carregada", "system.danificada",
      "system.modificada", "system.selos", "system.improvisada"])
      if (chave in dados)
        dados[chave] = dados[chave] === true || dados[chave] === "true";
    // Nível só onde o template edita: aptidão/hijutsu (poder é
    // botão −/+ com sincronização de escolhas; efeito, abaixo).
    if ("system.nivel" in dados && !["talento", "hijutsu"].includes(this.item.type))
      delete dados["system.nivel"];
    if ("system.nivelComprado" in dados
      && (this.item.type !== "jutsu" || subtipo === "poder"))
      delete dados["system.nivelComprado"];
    // Escolha estruturada: valor tem de ser opção da aptidão e o
    // tipo vem do catálogo (hidden stale/forjado não manda).
    if ("system.escolha.valor" in dados || "system.escolha.valor2" in dados
      || "system.escolha.tipo" in dados) {
      const escolha = resolverEscolhaAptidao(this.item);
      const valida = (v) => v === "" || escolha?.opcoes.some((o) => o.valor === v);
      const valor = dados["system.escolha.valor"];
      const valor2 = dados["system.escolha.valor2"];
      if (!escolha || !valida(valor ?? "") || !valida(valor2 ?? "")
        || (valor && valor === valor2)
        || ((escolha.quantidade ?? 1) === 1 && valor2)) {
        delete dados["system.escolha.valor"];
        delete dados["system.escolha.valor2"];
        delete dados["system.escolha.tipo"];
      } else {
        dados["system.escolha.tipo"] = escolha.tipo;
        if (!("system.escolha.valor" in dados) && !("system.escolha.valor2" in dados))
          delete dados["system.escolha.tipo"];
      }
    }
    // Onda 105/123 — número cru do form preso à faixa do schema
    // (antes um -1/fracionário derrubava o patch na validação).
    const faixas = { "system.quantidade": [0, 9999], "system.preco": [0, 999999999],
      "system.compartimentos": [0, 99],
      "system.compartimentosConcedidos": [0, 99], "system.danoArma": [0, 999],
      "system.danoFixo": [0, 999], "system.custoChakra": [0, 999],
      "system.custoVitalidade": [0, 999],
      "system.absorcao": [0, 999], "system.penalidade": [-9, 0],
      // Onda 237 — nivelComprado fora das faixas gravava
      // bool/array/objeto/fracionário (único numérico sem guarda).
      "system.nivelComprado": [0, 10],
      "system.nivel": this.item.type === "talento" ? [1, 3] : [0, 10] };
    for (const [chave, [min, max]] of Object.entries(faixas)) {
      if (dados[chave] === undefined || dados[chave] === null || dados[chave] === "") continue;
      // Onda 144 — boolean/array/objeto/hex/científico não coage
      // p/ quantidade/preço: fora do patch, valor atual fica.
      const bruto = dados[chave];
      if (typeof bruto !== "number"
        && !(typeof bruto === "string" && /^-?\d+(\.\d+)?$/.test(bruto.trim()))) {
        delete dados[chave];
        continue;
      }
      const n = Number(bruto);
      if (!Number.isFinite(n)) { delete dados[chave]; continue; }
      dados[chave] = Math.min(max, Math.max(min, Math.floor(n)));
    }
    // Lote LB: pesoKg é decimal (kg) — faixa sem floor.
    if ("system.pesoKg" in dados) {
      const bruto = dados["system.pesoKg"];
      const n = typeof bruto === "number" ? bruto
        : typeof bruto === "string" && /^\d+([.,]\d+)?$/.test(bruto.trim())
          ? Number(bruto.trim().replace(",", ".")) : NaN;
      if (!Number.isFinite(n)) delete dados["system.pesoKg"];
      else dados["system.pesoKg"] = Math.min(99999, Math.max(0, n));
    }
    // Onda 85 — numérico apagado (null/"") fora do patch, igual
    // à ficha do ator.
    descartarNumericosVazios(dados, form);
    if (typeof dados.name === "string") {
      dados.name = dados.name.trim();
      if (!dados.name) delete dados.name;
    } else if ("name" in dados) {
      delete dados.name;
    }
    // Equipada/Vestida embutidas passam pela automação do ator (uma
    // arma por grupo; absorção/penalidade da armadura vestida) — o
    // checkbox da ficha não grava o boolean cru por cima dela.
    const actor = this._ator();
    // v2.56.0 — nível conhecido do efeito preso a [mínimo do
    // efeito, comprado do poder]; nível usado é transitório do
    // diálogo de uso, não campo do item.
    if (dados["system.nivelComprado"] !== undefined && this.item.type === "jutsu") {
      const efeito = efeitoComumPorId(texto(this.item.system?.efeitoId));
      if (efeito) {
        const comprado = actor && typeof actor.nivelPoderComum === "function"
          ? actor.nivelPoderComum(efeito.poderId) : 0;
        dados["system.nivelComprado"] = nivelUsadoValido(Number(dados["system.nivelComprado"]) || efeito.nivel,
          { minimo: efeito.nivel ?? 1, comprado: comprado || 10 });
      } else {
        dados["system.nivelComprado"] = Math.max(0, Math.min(10, Number(dados["system.nivelComprado"]) || 0));
      }
    }
    // Onda 123 — "false" string não equipa/veste.
    const equipada = "system.equipada" in dados
      ? dados["system.equipada"] === true || dados["system.equipada"] === "true"
      : undefined;
    const vestida = "system.vestida" in dados
      ? dados["system.vestida"] === true || dados["system.vestida"] === "true"
      : undefined;
    delete dados["system.equipada"];
    delete dados["system.vestida"];
    try {
    if (Object.keys(dados).length) await this.item.update(dados);
    if (actor && equipada !== undefined && !!equipada !== (this.item.system?.equipada === true)) {
      if (equipada && typeof actor.equiparArma === "function") await actor.equiparArma(this.item);
      // R8: desequipar no submit também encerra Energizar ao guardar.
      else if (!equipada && typeof actor.desequiparArma === "function")
        await actor.desequiparArma(this.item);
      else await this.item.update({ "system.equipada": !!equipada });
    } else if (!actor && equipada !== undefined
      && !!equipada !== (this.item.system?.equipada === true)) {
      await this.item.update({ "system.equipada": !!equipada });
    }
    if (actor && vestida !== undefined && !!vestida !== (this.item.system?.vestida === true)) {
      if (vestida && typeof actor.vestirArmadura === "function") await actor.vestirArmadura(this.item);
      else if (!vestida && typeof actor.removerArmadura === "function") await actor.removerArmadura(this.item);
      else await this.item.update({ "system.vestida": !!vestida });
    } else if (!actor && vestida !== undefined
      && !!vestida !== (this.item.system?.vestida === true)) {
      await this.item.update({ "system.vestida": !!vestida });
    }
    } catch (erro) {
      // Onda 85 — falha de validação avisa nomeando o item.
      ui.notifications?.warn(
        game.i18n.format("SHINOBI.Loc.NotifSalvarItemFalha", { nome: this.item.name, erro: erro?.message ?? erro }));
    }
    // Subtipo pode ter mudado (tipo/categoria editados): re-renderiza
    // para trocar a part do corpo.
    this.render();
  }
}

/**
 * Ficha do efeito escolhido de clã/hijutsu (aptidão/poder restrito).
 * Não é documento: aplicação somente leitura com a mesma moldura da
 * ficha de item. Usar passa pelo fluxo de sempre
 * (actor.usarEfeitoClaHijutsu).
 */
export class ShinobiEfeitoSheet extends HandlebarsApplicationMixin(ApplicationV2) {
  /** v3.19.0 — Listener no escopo AbortController da janela:
   * idempotente por elemento+evento+chave; _onClose aborta tudo. */
  _ligar(elemento, evento, handler, opcoes) {
    this._escopoListeners ??= criarEscopoListeners();
    if (elemento?.dataset) (this._elementosMarcados ??= new Set()).add(elemento); // onda 96
    // Onda 87 — rejeição async avisa (padrão do HUD); antes o erro
    // de listener da ficha sumia no console sem feedback.
    return this._escopoListeners.ligar(elemento, evento, (ev) => {
      try {
        const r = handler(ev);
        if (r?.catch) r.catch((erro) => {
          console.error("Shinobi no Sho:", erro);
          globalThis.ui?.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifAcaoFalhouConferir"));
        });
      } catch (erro) {
        console.error("Shinobi no Sho:", erro);
        globalThis.ui?.notifications?.warn(game.i18n.localize("SHINOBI.Loc.NotifAcaoFalhouConferir"));
      }
    }, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }
  _reiniciarEscopoListeners() { reiniciarEscopoListeners(this); }
  _onClose(options) {
    this._reiniciarEscopoListeners(); // onda 168: idem ficha de item
    if (this._chaveFichaEfeito && fichasEfeitoAbertas.get(this._chaveFichaEfeito) === this)
      fichasEfeitoAbertas.delete(this._chaveFichaEfeito);
    super._onClose?.(options);
  }

  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item", "efeito-restrito"],
    position: { width: 460, height: "auto", left: 200, top: 80 },
    window: { resizable: true },
    actions: {
      usarEfeito: ShinobiEfeitoSheet.#onUsarEfeito,
      abrirEfeito: ShinobiEfeitoSheet.#onAbrirEfeito
    }
  };

  static PARTS = PARTS_ITEM;

  constructor({ actor = null, origemTipo = "hijutsu", origemNome = "", efeito, chaveFichaEfeito = "" } = {}) {
    const parteId = (v) => String(v ?? "").replace(/[^a-zA-Z0-9_-]/g, "-") || "sem";
    super({ id: `sns-efeito-${parteId(actor?.id ?? "sem-ator")}-${parteId(origemTipo)}-${parteId(origemNome)}-${parteId(efeito?.id ?? "sem-id")}` });
    this._chaveFichaEfeito = chaveFichaEfeito;
    this._actor = actor;
    this._origemTipo = origemTipo;
    this._origemNome = origemNome;
    this._efeito = efeito;
  }

  /** v2.44.2 — Clamp no _updatePosition oficial + abertura
   * force/focus com frente depois do await (ver janela.mjs). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  async render(options, _options) {
    capturarFocoJanela(this);
    return renderizarJanelaNaTela(this, super.render, options, _options);
  }

  _nomeJanela() { return this._efeito?.nome ?? ""; }
  _subtipo() { return (this._efeito?.acao ?? "") === "Aptidão" ? "aptidao-restrita" : "efeito-restrito"; }

  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    configurarPartes(this, options, this._subtipo());
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    Object.assign(context, contextoEfeitoRestrito(this._efeito, {
      actor: this._actor, origemTipo: this._origemTipo, origemNome: this._origemNome
    }));
    return context;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    this._reiniciarEscopoListeners();
    limparCorpoAntigo(this, this._subtipo());
    ligarSeletorParMangekyou(this, this._actor);
    aplicarMotivoDesabilitados(this);
    tornarMotivoFocavel(this.element);
    ligarGuardaMotivo(this, (motivo) => ui.notifications?.warn(localizarMotivoExecutor(motivo)));
    restaurarFocoJanela(this);
  }

  static async #onUsarEfeito(event, target) {
    if (!this._actor || typeof this._actor.usarEfeitoClaHijutsu !== "function") return;
    const res = await this._actor.usarEfeitoClaHijutsu(this._efeito?.id ?? "", { abrirOpcoesUso: !!event?.shiftKey });
    if (res && !res.ok && res.motivo) ui.notifications.warn(localizarMotivoExecutor(res.motivo));
  }

  /** Cadeia do Sharingan: abre o estágio anterior/próximo. */
  static #onAbrirEfeito(event, target) {
    abrirFichaEfeitoClaHijutsu({
      actor: this._actor,
      origemTipo: target.dataset.origemTipo ?? this._origemTipo,
      origemNome: target.dataset.origem ?? this._origemNome,
      efeitoId: target.dataset.efeitoId ?? ""
    });
  }
}

const fichasEfeitoAbertas = new Map();

/**
 * Abre (ou traz para frente) a ficha do efeito escolhido de
 * clã/hijutsu. Retorna a ficha, ou null se o efeito não está no
 * catálogo (avisa, nunca inventa).
 */
export function abrirFichaEfeitoClaHijutsu({ actor = null, origemTipo = "", origemNome = "", efeitoId = "" } = {}) {
  const resolvido = resolverEfeitoRestrito(efeitoId, { actor, origemTipo, origemNome });
  if (!resolvido) {
    ui.notifications.warn(game.i18n.localize("SHINOBI.Loc.NotifEfeitoClaHijutsuNaoEncontrado"));
    return null;
  }
  const chave = `${actor?.uuid ?? actor?.id ?? "sem-ator"}:${resolvido.origemTipo}:${resolvido.origemNome}:${resolvido.efeito.id}`;
  let ficha = fichasEfeitoAbertas.get(chave);
  if (!ficha) {
    ficha = new ShinobiEfeitoSheet({ actor, ...resolvido, chaveFichaEfeito: chave });
    fichasEfeitoAbertas.set(chave, ficha);
  } else {
    ficha._actor = actor ?? null;
  }
  ficha.render({ force: true });
  return ficha;
}

// Onda 69 — trava em execução nas fichas de item/efeito (uso,
// evolução, escolha de efeitos): 2º clique não reentra.
const _chaveTravaItem = function (nome, dataset) {
  const dados = Object.entries(dataset ?? {}).filter(([k]) => !k.startsWith("sns"))
    .sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("&");
  return `${this.item?.uuid ?? this._actor?.uuid ?? "?"}|${nome}|${dados}`;
};
envolverAcoesComTrava(ShinobiItemSheet.DEFAULT_OPTIONS.actions, {
  semTrava: new Set(["abrirEfeito", "abrirInvocacao"]),
  chaveDe: _chaveTravaItem
});
envolverAcoesComTrava(ShinobiEfeitoSheet.DEFAULT_OPTIONS.actions, {
  semTrava: new Set(["abrirEfeito"]),
  chaveDe: _chaveTravaItem
});
