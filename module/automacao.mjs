/** automacao.mjs — descritor normalizado dos catálogos. Id estável,
 * nunca nome; exceção só dado com fonte. Custo null = não consta.
 * Sem snapshot: lê catálogo central. Puro/testável. */
import {
  APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, APTIDOES_KUGUTSU, APTIDOES_SAMURAI,
  APTIDOES_SELOS_SAMURAI, GENIALIDADE_APTIDOES, PODERES_COMUNS, PODERES_BIJUU,
  JUTSUS_BASICOS, EFEITOS_HIJUTSU, EFEITOS_CLA, HIJUTSU_DETALHES, CLAS,
  MODOS, MODOS_MANOBRA_DETALHES, USOS_DIRETOS_APTIDAO, grupoDoModo,
  tiersEfeitoComum, escaparHtmlChat, aptidaoPorNome, efeitoRestritoPorNome, deslocamentoBolhaFlutuante
} from "./config.mjs";
import { ACOES_CANONICAS, validarRegistroAcoes, validarTiposHijutsu, EXCECOES_HIJUTSU as EXCECOES_HIJUTSU_REGISTRO } from "./registro.mjs";
import { APTIDOES_AUSENTES } from "./catalogo-aptidoes-completo.mjs";

const textoTrim = (v) => (typeof v === "string" ? v.trim() : "");
const listaOu = (v) => (Array.isArray(v) ? v : []);
const iteravelOu = (v) => (v && typeof v !== "string" && v[Symbol.iterator] ? v : []);
const custoValido = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
// Onda 149 (pend. 146): número finito/string decimal; flag só true.
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const dec = (v, padrao = 0) => {
  const n = typeof v === "number" ? v : typeof v === "string"
    && /^[+-]?\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.max(-1e9, Math.min(1e9, n)) : padrao;
};
const inteiro = (v, padrao = 0) => Math.floor(dec(v, padrao));
const nn = (v, teto = 1e9) => Math.min(teto, Math.max(0, inteiro(v)));
const sim = (v) => v === true, pos = (v) => Math.max(0, dec(v));
const txt = (v) => (typeof v === "string" ? v : null);
const tx = (v) => (/^(string|number|bigint|boolean)$/.test(typeof v) ? v : "");
// Onda 195: chave própria/sem protótipo.
const pp = (o, k) => (typeof k === "string" && Object.hasOwn(o, k) ? o[k] : undefined);
// Onda 225: profundo (raso deixava cunhar em aninhado/Map exportado).
const congelar = (v) => { if (v && typeof v === "object" && !Object.isFrozen(v)) {
  if (v instanceof Map) v.set = v.delete = v.clear = () => v;
  Object.freeze(v); for (const x of Object.values(v)) congelar(x); } return v; };
const np = (o = {}) => Object.assign(Object.create(null), o);
/** Escape reutilizável: reexporta o de config.mjs, sem duplicar. */
export const escaparHtml = escaparHtmlChat;

/** Onda 83: plano* de teste/macro em automacao-planos.mjs, fora do
 * grafo estático; macro usa game.shinobi.carregarPlanos(). */
export const carregarPlanos = () => import("./automacao-planos.mjs");

export const SUPERFICIES = congelar(
  ["modo", "acao", "passiva", "defesa", "reacao", "controle"]);
export const EXECUTORES = congelar(["fechado", "assistido"]);
export const CATEGORIAS_ACAO = congelar(
  ["padrao", "movimento", "parcial", "completa", "livre", "reacao", "concentracao"]);

/**
 * Superfície que o campo estruturado não declara, catalogada com
 * fonte (auditoria-50). Não é lógica por nome: é dado de exceção.
 */
export const SUPERFICIE_EXCECOES = congelar({
  // Aptidões de uso direto/reação (aptidoes.md §2)
  dePe: { superficie: "reacao", fonte: "auditoria-50/aptidoes.md §2 (LB p. 58–60)" },
  rolamento: { superficie: "reacao", fonte: "auditoria-50/aptidoes.md §2 (LB p. 58–60)" },
  diligente: { superficie: "reacao", fonte: "auditoria-50/aptidoes.md §2 (LB p. 58–60)" },
  periciaInata: { superficie: "reacao", fonte: "auditoria-50/aptidoes.md §2 (LB p. 76)" },
  esquivaDeRisco: { superficie: "defesa", fonte: "auditoria-50/aptidoes.md §2 (GAS p. 23–30)" },
  miraApurada: { superficie: "modo", fonte: "auditoria-50/aptidoes.md §2 (LB p. 58–60); postura de mira" },
  diligenteNv2: { superficie: "passiva", fonte: "auditoria-50/aptidoes.md §2 (GAS p. 23–30)" },
  // Efeitos comuns defensivos (poderes-hijutsus-clas.md §2)
  barreira: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (Ninpou Nv3)" },
  repelir: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (Ninpou Nv3)" },
  peleDePedra: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (Doton Nv6)" },
  prisaoDeAgua: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (Suiton Nv3)" },
  kekkaiNoIn: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (Fuuinjutsu Nv8)" },
  kawarimi: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (LB p. 123–125)" },
  // Onda 67 — 24 ações sem categoria: categoria/superfície do texto
  // do catálogo quando consta; quando não consta, nota explícita
  // (categoria não consta) em vez de chute — validador cobra um dos dois.
  trespassar: { superficie: "reacao", categoriaAcao: "reacao", fonte: "LB p. 58–60 (ataque extra ao abater, 1×/rodada)" },
  oportunistaNv2: { superficie: "reacao", categoriaAcao: "reacao", fonte: "GAS p. 23–30 (oportuno de disparo)" },
  tecnicaCuraArriscada: { superficie: "passiva", fonte: "GAS p. 39 (modifica o Shousen ao usar)" },
  seloArmazenamento: { nota: "categoria não consta: selar leva 1 rodada (LB p. 114–115)", fonte: "LB p. 114–115" },
  seloArmazenamentoMaior: { nota: "categoria não consta: como Selo de Armazenamento (LB p. 115)", fonte: "LB p. 115" },
  ninjutsuNoWana: { nota: "categoria não consta: criação leva 1 rodada (LB p. 117)", fonte: "LB p. 117" },
  shishouFuuin: { nota: "categoria não consta: ritual de 3 dias (LB p. 118–119)", fonte: "LB p. 118–119" },
  kamiNinpou: { superficie: "controle", fonte: "H1 p. 57–58 (poder/container Kami)" },
  anjoDePapel: { categoriaAcao: "parcial", fonte: "H1 p. 59 (Voar: ação parcial + 2 PK)" },
  emissarioDivino: { categoriaAcao: "completa", fonte: "H1 p. 59–60 (Primeiro Estágio: ação completa)" },
  nintaijutsuPoder: { superficie: "controle", fonte: "H1 p. 61–62 (poder/container)" },
  hellStab: { nota: "categoria não consta no texto (H1 p. 63–64; como Lâmina de Raios Nv 5)", fonte: "H1 p. 63–64" },
  tendoRepelir: { superficie: "reacao", categoriaAcao: "reacao", fonte: "H1 p. 72 (reação defensiva)" },
  tendoAtrair: { categoriaAcao: "parcial", fonte: "H1 p. 73 (atrair objetos: ação parcial)" },
  gedoReanimacao: { superficie: "controle", fonte: "H1 p. 73–74 (aptidão/container de cadáveres)" },
  senninkaNivel1: { superficie: "controle", fonte: "H1 p. 79–81 (poder restrito Senninka)" },
  efeitosPermitidosSenninka: { superficie: "controle", fonte: "H1 p. 81 (escolha de efeitos do poder)" },
  transferenciaCelular: { nota: "categoria não consta: leva 1 rodada (H1 p. 82)", fonte: "H1 p. 82" },
  kyodaigumo: { superficie: "controle", fonte: "H2 p. 36–37 (invocação pelas regras do Kuchiyose)" },
  costuraDeMembros: { categoriaAcao: "parcial", fonte: "H2 p. 59 (ação parcial + 3 chakra)" },
  minaExplosiva: { nota: "categoria não consta p/ plantar 1 mina (Nv 6 múltiplas: completa — H2 p. 78–79)", fonte: "H2 p. 78–79" },
  kuchiyoseTubarao: { superficie: "controle", fonte: "H1 p. 9–10 (invocação via Kuchiyose comum)" },
  hyouton: { superficie: "controle", fonte: "H1 p. 19–20 (poder elemental/container)" },
  uraShisoFuuinjutsu: { superficie: "reacao", categoriaAcao: "reacao", fonte: "H2 p. 10–11 (ativa instantes antes da morte)" },
  // Desarme samurai é remissão à aptidão comum (EXCECOES_COBERTURA):
  // passiva, o modo vive só na aptidão — sem botão duplicado.
  "samurai:desarmeAgressivo": { superficie: "passiva", fonte: "LB p. 70; H1 p. 75–78 (remissão)" },
  // Onda 75: modo fechado só no toggle/tamanho/dano; custo não
  // consta e água disponível é da mesa — nota honesta no descritor.
  // Onda 84: meta-aptidão sem botão próprio — uso junto da técnica
  // modificada; ação/custo de uso são os dela (mesa aplica o efeito).
  dominioNinpou: { nota: "Uso junto da técnica de Ninpou modificada (ação parcial da meta-aptidão); sem botão próprio — mesa aplica.", fonte: "LB p. 74" },
  potencializar: { nota: "Meta-aptidão: uso junto da técnica modificada (movimento); sem botão próprio — mesa aplica.", fonte: "LB p. 74" },
  tecnicaEficiente: { nota: "Meta-aptidão: uso junto da técnica modificada (movimento); sem botão próprio — mesa aplica.", fonte: "LB p. 74" },
  tecnicaElevada: { nota: "Meta-aptidão: uso junto da técnica modificada (movimento); sem botão próprio — mesa aplica.", fonte: "LB p. 75" },
  tecnicaPoderosa: { nota: "Meta-aptidão: uso junto da técnica modificada (movimento); sem botão próprio — mesa aplica.", fonte: "LB p. 75" },
  dominioMecanico: { nota: "Uso junto da técnica/dispositivo modificado (padrão); sem botão próprio — mesa aplica.", fonte: "GAS p. 35-36" },
  tecnicaControleChakra: { nota: "Meta-aptidão: desconto no custo da técnica modificada (movimento); sem botão próprio — mesa aplica.", fonte: "GAS p. 38-39" },
  tecnicaImpacto: { nota: "Meta-aptidão: uso junto da técnica modificada (movimento); sem botão próprio — mesa aplica.", fonte: "GAS p. 39" },
  kaiPerfeito: { nota: "Uso no fluxo do Kai (reação ao genjutsu); custo = o do genjutsu cancelado — sem botão próprio.", fonte: "LB p. 124" },
  ningendo: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo — consequência é da mesa.", fonte: "H1 p. 72" },
  kongouFuusa: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo — correntes/alvo são da mesa.", fonte: "LB p. 194" },
  olhoDeAranha: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo.", fonte: "H2 p. 33" },
  arsenalCompleto: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo.", fonte: "H2 p. 23" },
  cristalizacao: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo — estado no alvo é da mesa.", fonte: "H2 p. 124" },
  cristalGuiado: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo.", fonte: "H2 p. 124" },
  monstroDeAgua: { nota: "Fechado com mesa: tamanho Enorme e dano Espírito+3 são do sistema; custo não consta (não cobra) e fundir-se com água existente é da mesa (H1 p. 13).", fonte: "H1 p. 13" }
});

/** Exceção de superfície/categoria: chave qualificada por origem
 * ("samurai:desarmeAgressivo") vence a simples do efeito. */
const excecaoSuperficie = (id, origemId = null) => (origemId
  ? pp(SUPERFICIE_EXCECOES, `${origemId}:${id}`) : null) ?? pp(SUPERFICIE_EXCECOES, id) ?? null;

/** Fora do HUD por decisão vigente — classificado, sem botão. */
export const FORA_DO_HUD = congelar({
  ataqueEmMovimento: "movimento do jogador, sem automação (decisão vigente)",
  retiradaRapida: "movimento do jogador, sem automação (decisão vigente)",
  auxiliadorEspecialista: "Auxiliar Aliado fora do HUD (v2.94.3); cálculo Dif−5 já existe",
  avaliadorPerigo: "Avaliar fora do HUD (v2.94.3); +2/ação já calculados",
  kinobori: "fora do HUD por decisão vigente (LB p. 123–125)",
  shunshin: "fora do HUD por decisão vigente (LB p. 123–125)",
  tadayou: "fora do HUD por decisão vigente (LB p. 123–125)",
  iaigiri: "só como Ataque de Misericórdia, fora do HUD até segunda ordem (H1 p. 78)",
  agarrarAgressivo: "dano opcional + Vigor da vítima p/ não ficar agarrado: escolha na mesa (GAS p. 31)",
  imobilizacao: "melhorar agarre após 1 rodada + sufocamento: mesa (GAS p. 34)"
});

/** Remissões/duplicidades conhecidas: um descritor só, exceção nomeada. */
export const EXCECOES_COBERTURA = congelar([
  { id: "magen-container", fonte: "LB p. 233; auditoria-50/poderes-hijutsus-clas.md §3",
    nota: "Magen é poder comum; container de hijutsu não é duplicado." },
  { id: "desarmeAgressivo-samurai", fonte: "LB p. 70; H1 p. 75–78",
    nota: "Samurai concede a aptidão comum; efeito restrito é remissão passiva, modo vive na aptidão comum." },
  { id: "maximizar-duas-origens", fonte: "LB p. 175; auditoria-50/aptidoes.md §1",
    nota: "Maximizar existe em Tensai e Clã Senju: dois descritores, snsId qualificado pela origem." },
  { id: "nekozume-bijuu", fonte: "GAS p. 100",
    nota: "Nekozume está em PODERES_BIJUU e EFEITOS_HIJUTSU (aoiKaton): um descritor só." },
  { id: "remissoes-origem", fonte: "H1 p. 8; H2 p. 16, 43, 124",
    nota: "Chakra Expandido (Hoshigaki/Hoshigakure), Regeneração (Jashin) e Congelamento (Shouton) remetem ao item existente; gate precisa aceitar a segunda origem." },
  { id: "senjutsu-item-modo", fonte: "GAS p. 16–20; auditoria-50/aptidoes.md §5",
    nota: "Senjutsu Nível 1/2/3 entram como item de compra; o uso continua no Modo Eremita, sem duplicar modo." },
  { id: "sarutobi-vazio", fonte: "LB p. 173",
    nota: "Clã Sarutobi sem poder/aptidão própria no livro; container de controle assistido, a confirmar com Ricardo." }
]);

const MODOS_POR_ID = new Map(MODOS.map((m) => [m.id, m]));
const MANOBRA_POR_ID = new Map(MODOS_MANOBRA_DETALHES.map((m) => [m.id, m]));
const USO_DIRETO = new Set(USOS_DIRETOS_APTIDAO);
const FLUXO_FECHADO_APTIDAO = new Set(["clone", "cloneVerdadeiro",
  // Fluxo real já existe no motor (ondas 13–21/67): descritor fechado.
  "clonePerfeito", "kyoudoKyouka", "fascinar", "miragem", "encantar",
  "sensor", "tecnicaEficiente",
  "dePe", "rolamento", "periciaInata", "duroDeMatar",
  "replicaEnganadora", "envenenarArma", "oirokeNoJutsu", "trabalhoDuro",
  "impedirSelos", "seguirPasso", "yojinbo", "iaigiri", "potencializar",
  "tecnicaElevada", "tecnicaPoderosa", "tecnicaControleChakra",
  "tecnicaImpacto", "dominioSimples", "dominioMecanico",
  "espadachim", "sabreSamurai", "iaido", "issen",
  "kaiPerfeito", "ilusaoProfunda",
  "ambidestria", "guerreiro", "lutador", "lutarAsCegas",
  "mestreDosSelos", "pontoCego", "saqueRapido", "tiroLongo",
  "tiroPreciso", "corpoEsguio", "usarArmadurasPesadas",
  "armaduraSamurai", "diligenteNv2", "tecnicaAcelerada",
  "ninjaMedico", "rashoumon",
  "usarArma", "arremessadorUtilitarios", "arremessadorEficiente",
  "auxiliadorEspecialista", "avaliadorPerigo", "fuumaShurikenCriadas",
  "fuumaShurikenKousen", "tiroPrecisoNv2", "usarPolvora",
  "utilitaristaRapido", "resistenciaMaior", "disparosSujos",
  "recargaPrecisa", "gunFu", "miraVital", "armamentoPesado",
  "alcanceEstendido", "atiradorAgil", "burroDeCarga",
  "metabolismoRapido",
  "kugutsu", "kurohigi", "shirohigi", "akahigi", "capacidade",
  "quimico", "engenheiro",
  "senjutsuNivel1", "senjutsuNivel2", "senjutsuNivel3",
  "hengePerfeito", "kawarimiExplosivo", "furtividadeAgil",
  "dominioDoRaio", "shurikenKageBunshin",
  "dominioDaAgua", "dominioDoFogo", "dominioDaTerra",
  "dominioDoVento", "ilusaoMusical", "raigouSenjusatsu",
  "tecnicaCuraArriscada", "elementoNaturalFuuton",
  "dominioNinpou", "kawarimiPerfeito", "controlePerfeito",
  "regeneracaoDeVigor", "chakraExpandidoJiongu",
  "haremuNoJutsu", "raitonKageBunshin", "mestreDaCriacao",
  "instintoBatalha", "hitokugutsu",
  "trespassar", "oportunistaNv2"]);

const slugAcao = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** Categorias do campo `acao`, ordem do texto (1ª = categoriaAcao). */
export function categoriasAcaoDe(acaoTexto) {
  const t = (txt(acaoTexto) ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (!t || t.includes("ver texto") || ["aptidao", "poder", "item"].includes(t)) return [];
  return [...new Set([["reacao"], ["defensiva", "reacao"], ["completa"],
    ["concentracao"], ["parcial"], ["movimento"], ["livre"], ["padrao"]]
    .map(([trecho, cat = trecho]) => [t.indexOf(trecho), cat])
    .filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, cat]) => cat))];
}
export function categoriaAcaoDe(acaoTexto) {
  return categoriasAcaoDe(acaoTexto)[0] ?? null;
}

/** Onda 84: custo fórmula de nível, fonte única descritor/card.
 * Formato: "nivelUsado" | "N+nivel" | "Nxnivel". */
export const CUSTO_FORMULA_EFEITO = congelar({
  shintenshin: "nivelUsado", jiraiken: "nivelUsado", enmaku: "nivelUsado",
  jiraikenExplosaoAberta: "nivelUsado", selamentoDeTinta: "2xnivel",
  pergaminhoDaSuperBesta: "2xnivel", nendoBunshinVolatil: "3+nivel",
  kajousatsu: "nivelUsado", kageMane: "nivelUsado",
  kageManeShuriken: "nivelUsado", kageKubishibari: "nivelUsado",
  kageyose: "nivelUsado", kageNui: "nivelUsado", kagezukami: "nivelUsado",
  shindenshin: "nivelUsado", shinranshin: "nivelUsado",
  shintenKugutsuJuin: "nivelUsado", ebulicao: "nivelUsado",
  vulcao: "nivelUsado", bolhaTinta: "nivelUsado",
  soproAcido: "nivelUsado", bolhaSufocante: "nivelUsado"
});

function custoBase({ acao = null, chakra = null, vitalidade = null, pk = null, pp = null, formula = null, subCustos = null } = {}) {
  // Onda 109: pp é compra, não uso — não marca custo conhecido.
  const conhecido = [chakra, vitalidade, pk].some((v) => typeof v === "number") || !!formula;
  return congelar({ acao, chakra, vitalidade, pk, pp, formula,
    subCustos: subCustos ? subCustos.map((s) => ({ ...s })) : null,
    conhecido });
}

/** Grupo/subgrupo do HUD a partir da superfície (hud-arquitetura §8.1). */
function grupoHudDe({ superficie, categoriaAcao, subgrupoAcao, subgrupoModo, foraDoHud }) {
  if (foraDoHud) return { grupoHud: null, subgrupoHud: null };
  switch (superficie) {
    case "modo": return { grupoHud: "modos", subgrupoHud: subgrupoModo ?? "aptidao" };
    case "passiva": return { grupoHud: null, subgrupoHud: null }; // chip, nunca botão
    case "defesa": case "reacao": return { grupoHud: "defesa-chat", subgrupoHud: null };
    case "controle": return { grupoHud: "contexto", subgrupoHud: subgrupoAcao ?? null };
    default: // acao: aba pelo custo; sem categoria conhecida, não classifica
      return categoriaAcao
        ? { grupoHud: categoriaAcao, subgrupoHud: subgrupoAcao ?? "manobras" }
        : { grupoHud: null, subgrupoHud: subgrupoAcao ?? null };
  }
}

function descritor(d) {
  const foraDoHud = d.foraDoHud ?? null;
  const { grupoHud, subgrupoHud } = grupoHudDe({ ...d, foraDoHud });
  return congelar({
    snsId: d.snsId,
    actionId: d.actionId ?? `sns.acao.${slugAcao(d.snsId.replace(/^sns\./, "").replace(/\./g, "-"))}`,
    nome: d.nome,
    classe: d.classe, // aptidao|poder|efeito|efeito-restrito|hijutsu|cla|modo|basico
    origem: d.origem,
    tipoSuperficie: d.superficie,
    categoriaAcao: d.categoriaAcao ?? null,
    categoriasAcao: d.categoriasAcao ?? (d.categoriaAcao ? [d.categoriaAcao] : []),
    grupoHud, subgrupoHud,
    custo: d.custo ?? custoBase({ acao: d.categoriaAcao ?? null }),
    nivel: d.nivel ?? null,          // tier da aptidão ou nível mín. do efeito
    // Onda 84: `nivel` é homônimo — em efeito é o nível mínimo do
    // poder; em aptidão é tier e nivelMinPoder é null.
    nivelMinPoder: d.nivelMinPoder ?? null,
    nivelMax: d.nivelMax ?? null,
    tiers: d.tiers ?? [],
    predicados: d.predicados ?? [],
    modificadores: d.modificadores ?? [],
    executor: d.executor,
    executorDetalhe: d.executorDetalhe ?? d.superficie,
    contextoMesa: d.contextoMesa ?? (d.executor === "assistido"),
    limite: d.limite ?? null,
    foraDoHud,
    fonte: d.fonte ?? null,
    // Onda 75: fechado fora do HUD ou sem custo estruturado nunca
    // fica sem nota — o validador acusa quem vier sem ela.
    nota: d.nota || (d.executor === "fechado" && (foraDoHud
      || !(d.custo ?? custoBase({})).conhecido)
      ? (foraDoHud ? `Fechado fora do HUD: ${foraDoHud}.`
        : "Fechado sem custo estruturado (passiva/modo/gate): custo de uso não consta ou não há — conferir o texto.")
      : "")
  });
}

const predicadosPreRequisitos = (lista) =>
  (lista ?? []).map((p) => ({ tipo: "preRequisito", ...p }));

function tiersAptidao(a) {
  if (Array.isArray(a.niveis) && a.niveis.length)
    return a.niveis.map((n, i) => ({ tier: i, nivel: n.nivel ?? i + 1 }));
  const max = a.nivelMax ?? (a.nivel3 ? 3 : a.nivel2 ? 2 : 1);
  // Onda 127: item nível >1 (Senjutsu 2/3) não empresta tier.
  const min = Number.isInteger(a.nivel) && a.nivel > 1 ? a.nivel : 1;
  return Array.from({ length: Math.max(1, max - min + 1) },
    (_, i) => ({ tier: i, nivel: min + i }));
}

/** Aptidão de catálogo próprio (combate/saika/kugutsu/samurai/genialidade/ausentes). */
function descritorAptidao(a, origem, { classe = "aptidao" } = {}) {
  const modo = MODOS_POR_ID.get(a.id) ?? null;
  const manobra = MANOBRA_POR_ID.get(a.id) ?? null;
  // Onda 67: exceção catalogada vence superfície do catálogo
  // (tecnicaCuraArriscada vinha "acao" sem categoria).
  const superficie = SUPERFICIE_EXCECOES[a.id]?.superficie
    ?? a.superficie
    ?? (modo || manobra ? "modo"
      : categoriaAcaoDe(a.acao) === "reacao" ? "reacao"
      : USO_DIRETO.has(a.id) ? "acao"
      : a.acao && categoriaAcaoDe(a.acao) ? "acao" : "passiva");
  const categoriaAcao = a.categoriaAcao ?? SUPERFICIE_EXCECOES[a.id]?.categoriaAcao
    ?? categoriaAcaoDe(a.acao) ?? (superficie === "reacao" ? "reacao" : null);
  const modificadores = [
    ...(a.bonus ?? []).map((b) => ({
      seletor: b.tipo, valor: b.valor ?? null, predicado: null, fonte: a.fonte })),
    ...(a.modificadores ?? []).map((m) => ({ seletor: m.seletor ?? m.alvo ?? null, valor: m.valor ?? null, formula: m.formula ?? null, predicado: m.predicado ?? (m.condicao ? { texto: m.condicao } : null), fonte: m.fonte ?? a.fonte }))
  ];
  // v3.21.0 (Onda 12): fluxo fechado já implementado nas Ondas 10–11
  // (clones, Kyoudo, técnicas sociais, sensor, re-rolar grau) — o
  // descritor dizia assistido por defasagem, não por falta de fluxo.
  const fechado = (a.bonus?.length > 0) || superficie === "modo"
    || (superficie === "acao" && USO_DIRETO.has(a.id))
    || FLUXO_FECHADO_APTIDAO.has(a.id);
  return descritor({
    snsId: `sns.aptidao.${a.id}`, nome: a.nome, classe, origem,
    superficie, categoriaAcao,
    categoriasAcao: [...new Set([categoriaAcao,
      ...categoriasAcaoDe(a.acao)].filter(Boolean))],
    subgrupoAcao: "manobras",
    subgrupoModo: modo ? grupoDoModo(a.id) : manobra ? "manobra" : "aptidao",
    // Onda 127: fórmula só-numero duplica custo fixo; cai.
    custo: custoBase({ acao: categoriaAcao, chakra: typeof a.custoChakra === "number" ? a.custoChakra : null, pp: a.custoPP ?? null, formula: (a.custoChakraTexto && !/^\d+$/.test(a.custoChakraTexto.trim())) ? a.custoChakraTexto : null }),
    nivel: a.nivel ?? 1, nivelMax: a.nivelMax ?? tiersAptidao(a).length ?? 1,
    tiers: tiersAptidao(a),
    predicados: [
      ...predicadosPreRequisitos(a.preRequisitos),
      // Onda 127: pré-req texto visível, sem gate inventado.
      ...(textoTrim(a.preRequisitosTexto)
        ? [{ tipo: "preRequisitoTexto", texto: a.preRequisitosTexto }] : []),
      ...(a.restrita ? [{ tipo: "origem", origemTipo: origem.tipo, origemId: origem.id }] : []),
      ...(manobra ? [{ tipo: "coexistenciaManobra", classe: manobra.classe, coexisteCom: manobra.coexisteCom }] : []),
      ...(a.categoria ? [{ tipo: "categoriaAptidao", categoria: a.categoria }] : [])
    ],
    modificadores,
    executor: fechado ? "fechado" : "assistido",
    executorDetalhe: modificadores.length ? "modificador" : superficie,
    // Assistido sempre marca mesa; modo fecha o toggle, não o efeito fino.
    contextoMesa: !fechado || superficie === "modo" ? true : (a.contextoMesa ?? false),
    limite: a.limite ?? null,
    foraDoHud: FORA_DO_HUD[a.id] ?? null,
    fonte: a.fonte, nota: a.nota || SUPERFICIE_EXCECOES[a.id]?.nota || a.todo || ""
  });
}

function descritoresAptidoes() {
  const grupos = [[APTIDOES_COMBATE, { tipo: "aptidao-comum", id: "comum", nome: "Aptidões não restritas" }],
    [APTIDOES_SAIKA_IKKI, { tipo: "saika-ikki", id: "saikaIkki", nome: "Saika Ikki" }],
    [APTIDOES_KUGUTSU, { tipo: "hijutsu", id: "kugutsu", nome: "Kugutsu no Jutsu" }],
    [[...APTIDOES_SAMURAI, ...APTIDOES_SELOS_SAMURAI], { tipo: "hijutsu", id: "samurai", nome: "Samurai" }],
    [GENIALIDADE_APTIDOES, { tipo: "hijutsu", id: "tensai", nome: "Tensai" }]];
  return [...grupos.flatMap(([lista, origem]) => lista.map((a) => descritorAptidao(a, origem))),
    ...APTIDOES_AUSENTES.map((a) => descritorAptidao(a, a.origem))];
}

function descritorEfeitoComum(poder, e) {
  const superficie = SUPERFICIE_EXCECOES[e.id]?.superficie ?? "acao";
  const categoriaAcao = SUPERFICIE_EXCECOES[e.id]?.categoriaAcao ?? categoriaAcaoDe(e.acao);
  // custo null em poder comum = nível usado (config.mjs, campo custo)
  const custo = typeof e.custo === "number"
    ? custoBase({ acao: categoriaAcao, chakra: e.custo })
    : custoBase({ acao: categoriaAcao, formula: e.custo ?? "nivelUsado" });
  return descritor({
    snsId: `sns.efeito.${poder.id}.${e.id}`, nome: e.nome, classe: "efeito",
    origem: { tipo: "poder-comum", id: poder.id, nome: poder.nome },
    superficie, categoriaAcao, categoriasAcao: categoriasAcaoDe(e.acao),
    subgrupoAcao: "poder",
    custo, nivel: e.nivel ?? null, nivelMinPoder: e.nivel ?? null, nivelMax: 10,
    tiers: tiersEfeitoComum(e),
    predicados: [
      { tipo: "modeloPoder", modelo: poder.modelo },
      ...(e.disponivel?.length ? [{ tipo: "disponivelEm", poderes: e.disponivel }] : []),
      ...(e.exclusivo ? [{ tipo: "exclusivoElemento" }] : []),
      ...(e.habilidadeTeste ? [{ tipo: "habilidadeTeste", habilidade: e.habilidadeTeste }] : []),
      ...(e.selos != null ? [{ tipo: "selos", exige: !!e.selos }] : [])
    ],
    modificadores: [
      ...(e.dano && e.dano !== "nenhum"
        ? [{ seletor: "dano", valor: null, formula: e.dano, predicado: null, fonte: poder.fonte }] : []),
      ...(e.resistencia
        ? [{ seletor: "difResistencia", valor: null, formula: e.resistencia.dif ?? "padrao",
             predicado: { teste: e.resistencia.teste ?? null }, fonte: poder.fonte }] : [])
    ],
    executor: "fechado", executorDetalhe: superficie,
    contextoMesa: true, // custo/rolagem fechados; consequência de cena é da mesa
    fonte: e.fonte ?? poder.fonte, nota: SUPERFICIE_EXCECOES[e.id]?.nota ?? ""
  });
}

function descritoresPoderesComuns() {
  const out = [];
  for (const p of PODERES_COMUNS) {
    out.push(descritor({
      snsId: `sns.poder.${p.id}`, nome: p.nome, classe: "poder",
      origem: { tipo: "poder-comum", id: p.id, nome: p.nome },
      superficie: "controle", subgrupoAcao: "poder",
      custo: custoBase({ pp: 1, formula: "1 PP por nível; teto ⌊NC/2⌋ (LB p. 84–86)" }),
      nivel: 1, nivelMax: 10,
      predicados: [{ tipo: "modeloPoder", modelo: p.modelo }],
      modificadores: [
        ...(p.danoAdicional ? [{ seletor: "danoBase", valor: p.danoAdicional, predicado: null, fonte: p.fonte }] : []),
        ...(p.durezaAdicional ? [{ seletor: "dureza", valor: p.durezaAdicional, predicado: null, fonte: p.fonte }] : [])
      ],
      executor: "fechado", executorDetalhe: "controle-escolha",
      contextoMesa: false, fonte: p.fonte
    }));
    for (const e of p.efeitos ?? []) out.push(descritorEfeitoComum(p, e));
  }
  for (const b of JUTSUS_BASICOS) {
    const superficie = SUPERFICIE_EXCECOES[b.id]?.superficie ?? "acao";
    const categoriaAcao = categoriaAcaoDe(b.acao);
    out.push(descritor({
      snsId: `sns.basico.${b.id}`, nome: b.nome, classe: "basico",
      origem: { tipo: "jutsu-basico", id: "basicos", nome: "Jutsus básicos" },
      superficie, categoriaAcao, categoriasAcao: categoriasAcaoDe(b.acao),
      subgrupoAcao: "poder",
      custo: custoBase({ acao: categoriaAcao, chakra: b.custoChakra ?? null }),
      nivel: null, predicados: [{ tipo: "rank", rank: b.rank }],
      // Kai: custo = custo do genjutsu (vínculo guardado, rollKai).
      executor: typeof b.custoChakra === "number" || b.id === "kai" ? "fechado" : "assistido",
      contextoMesa: true, foraDoHud: FORA_DO_HUD[b.id] ?? null,
      fonte: "LB p. 123–125", nota: b.nota ?? ""
    }));
  }
  return out;
}


/** Modificadores restritos transcritos do texto catalogado; só
 * número fechado. Breakdown somente leitura, total não muda.
 * Chave: "origemId:efeitoId". */
// Onda 84: 15 chamadas trazem condição extra (5º arg = fonte real);
// fundir as condições em vez de descartar a fonte.
const _mod = (seletor, valor, condicao, fonte, fonteReal = null) =>
  ({ seletor, valor,
    predicado: condicao || fonteReal
      ? { texto: [condicao, fonteReal ? fonte : null].filter(Boolean).join("; ") } : null,
    fonte: fonteReal ?? fonte });
export const MODIFICADORES_RESTRITOS = congelar({
  "hachimon:kaimon": [_mod("forca", 1, "portão aberto", "LB p. 205")],
  "hachimon:kyuumon": [_mod("forca", 2, "portão aberto", "LB p. 206")],
  "hachimon:seimon": [_mod("forca", 3, "portão aberto", "LB p. 206"),
    _mod("difResistencia", -1, "Dif para Genjutsus, portão aberto", "LB p. 206")],
  "hachimon:shoumon": [_mod("forca", 4, "portão aberto", "LB p. 206"),
    _mod("agilidade", 1, "portão aberto", "LB p. 206"),
    _mod("difResistencia", -1, "Dif para Genjutsus, portão aberto", "LB p. 206")],
  "hachimon:tomon": [_mod("forca", 5, "portão aberto", "LB p. 206"),
    _mod("agilidade", 2, "portão aberto", "LB p. 206"),
    _mod("difResistencia", -2, "Dif para Genjutsus, portão aberto", "LB p. 206")],
  "hachimon:keimon": [_mod("forca", 6, "portão aberto", "LB p. 206"),
    _mod("agilidade", 3, "portão aberto", "LB p. 206"),
    _mod("difResistencia", -2, "Dif para Genjutsus, portão aberto", "LB p. 206")],
  "hachimon:kyoumon": [_mod("forca", "1 por nível do poder", "portão aberto", "LB p. 207"),
    _mod("agilidade", 3, "portão aberto", "LB p. 207"),
    _mod("difResistencia", -3, "Dif para Genjutsus, portão aberto", "LB p. 207")],
  "hachimon:shimon": [_mod("forca", "2 por nível do poder", "portão aberto", "LB p. 207"),
    _mod("agilidade", 6, "portão aberto", "LB p. 207"),
    _mod("difResistencia", -8, "Dif para Genjutsus, portão aberto", "LB p. 207")],
  "dokujutsu:dokujutsu": [_mod("veneficio", 2, "níveis gratuitos p/ testes/pré-requisitos de fabricação", "LB p. 201-202"),
    _mod("difResistencia", 1, "dificuldade de resistência dos venenos", "LB p. 201-202")],
  "daikiga:resistenciaInsaciavel": [_mod("durezaCorpo", "1 (Vigor 10: 2; Vigor 14: 3)", null, "H2 p. 30")],
  "jiton2:marcaDeFerro": [_mod("danoBase", 1, "efeitos de Satetsu", "H2 p. 64")],
  "jinton:elementoNaturalTerra": [_mod("danoBase", 1, "técnicas de Doton", "H2 p. 71")],
  "akimichi:corpulencia": [_mod("vitalidade", "3× Vigor", "Vitalidade adicional", "LB p. 150-151"),
    _mod("precisaoVigor", 2, "todos os testes de Vigor", "LB p. 150-151")],
  "akimichi:resiliencia": [_mod("durezaCorpo", "1 a cada 4 de Vigor", null, "LB p. 151"),
    _mod("deslocamento", -5, "metros", "LB p. 151"),
    _mod("esquiva", -3, "precisão em Esquiva/Agilidade/Acrobacia/Furtividade", "LB p. 151")],
  "hoshigaki:predadorAquatico": [_mod("durezaCorpo", "1 (Vigor 8: 2; Vigor 12: 3)", "contra armas/desarmado (ver texto)", "H1 p. 8")],
  "hoshigaki:elementoNaturalSuiton": [_mod("danoBase", 2, "efeitos Suiton", "H1 p. 8-9")],
  "hozuki:suika": [_mod("pontosSuika", "3× Vigor", "Pontos Suika (PS)", "H1 p. 10-12")],
  "kaguya:armaduraOssea": [_mod("durezaCorpo", "1 (Vigor 10: 2; Vigor 14: 3)", null, "H1 p. 15")],
  "hoshigakure:kujakuMyohoSacrificio": [_mod("danoBase", 1, "pagando 1 Ponto de Saúde, efeito Kujaku Myoho", "H2 p. 17"),
    _mod("difResistencia", 1, "dificuldade de teste, pagando 1 Ponto de Saúde", "H2 p. 17")],
  // v3.21.0 (Onda 12) lote 2.
  "senju:mokuton": [_mod("danoBase", 1, "todo efeito Mokuton", "LB p. 175-176"),
    _mod("difResistencia", 1, "dificuldade de resistência, todo efeito Mokuton", "LB p. 175-176")],
  "kamijutsu:kamiNinpou": [_mod("danoBase", 1, "todo efeito de Kami Ninpou", "H1 p. 57-58")],
  "jiton2:pesoDoOuro": [_mod("difResistencia", 1, "dificuldade de teste, efeitos de Sakin", "H2 p. 63-64")],
  "gorudogumo:ouroPegajoso": [_mod("danoBase", 1, "arma/técnica de teia dourada", "H2 p. 33-34"),
    _mod("dureza", 2, "arma/técnica de teia dourada", "H2 p. 33-34")],
  "bukiSenmon:arsenalCompleto": [_mod("danoBase", 1, "Dano de Arma das armas derivadas, com Destreza 12", "H2 p. 23")],
  "nanNoKaizou:manipulacaoFisica": [_mod("precisaoAtaque", 1, "Agarramento Contorcionista, agarrar desarmado", "H2 p. 115-116"),
    _mod("danoBase", 2, "Contorcionismo Violento (Nv 2), Agarrar Agressivo desarmado", "H2 p. 115-116")],
  "zetsu:anatomiaZetsu": [_mod("precisaoDefesa", 2, "precisão p/ sair de agarramento e algemas, com Disfarce 10", "H2 p. 133-134")],
  "souma:soumaNoKouNv2": [_mod("difResistencia", 2, "Dificuldade de Testes da técnica fundida, Combo de Elementos Gêmeos", "H2 p. 128-129"),
    _mod("danoBase", 3, "Bônus de Dano da técnica fundida, Combo de Elementos Gêmeos", "H2 p. 128-129")],
  // v3.22.0 (Onda 13) lote 3.
  "kamijutsu:shikigamiNoMaiNivel1": [_mod("danoBase", 1, "efeitos de Kami Ninpou, corpo de papel", "H1 p. 60-61"),
    _mod("difResistencia", 1, "dificuldade dos efeitos, corpo de papel", "H1 p. 60-61")],
  "jashin:avancoOfensivo": [_mod("danoBase", 1, "Investida com ambas as armas Jashin", "H2 p. 47-48"),
    _mod("grauDano", 0.5, "Investida com ambas as armas Jashin", "H2 p. 47-48")],
  "shouton:cristalGuiado": [_mod("precisaoDefesa", 1, "precisão de defesa do oponente a cada novo teste do Cristal Guiado", "H2 p. 124")],
  "souma:soumaNoKouNv1": [_mod("precisaoTeste", 2, "Atletismo (parasita)", "H2 p. 127-128"),
    _mod("precisaoTeste", -4, "Disfarce (parasita)", "H2 p. 127-128"),
    _mod("precisaoTeste", 1, "Procurar e Prontidão (parasita)", "H2 p. 127-128")],
  "kaguya:artesaoDeOssos": [_mod("dureza", 2, "armas de osso criadas", "H1 p. 14-15"),
    _mod("danoBase", 1, "dano de arma das armas de osso", "H1 p. 14-15")],
  "inuzuka:hakkenNoJutsu": [_mod("difResistencia", -1, "dificuldade de Prontidão/Rastrear/Procurar por olfato, Hakken ativo", "LB p. 164-165")],
  "inuzuka:shikakyuNoJutsu": [_mod("precisaoTeste", 1, "Intimidação, forma quadrúpede", "LB p. 165"),
    _mod("iniciativa", 2, "forma quadrúpede", "LB p. 165")],
  "kuroiKaminari:relampagoNegro": [_mod("critico", -2, "margem de crítico Raiton pagando +2 de chakra", "H2 p. 104")],
  // v3.23.0 (Onda 14) lote 4.
  "nintaijutsu:armaduraDeRaiosNivel2": [_mod("durezaCorpo", 2, "armadura ativa (6 chakra)", "H1 p. 65"),
    _mod("deslocamento", 10, "metros, armadura ativa", "H1 p. 65"),
    _mod("danoBase", 1, "efeitos com Nintaijutsu, armadura ativa", "H1 p. 65")],
  "nintaijutsu:armaduraDeRaiosNivel3": [_mod("durezaCorpo", 3, "armadura ativa (8 chakra)", "H1 p. 65"),
    _mod("deslocamento", 15, "metros, armadura ativa", "H1 p. 65"),
    _mod("danoBase", 2, "efeitos com Nintaijutsu, armadura ativa", "H1 p. 65")],
  "jingokuon:tubosDeAr": [_mod("danoBase", 2, "poder Ototon/Fuuton pelos tubos", "H2 p. 49")],
  "jiton2:armaduraDePoDeOuro": [_mod("durezaCorpo", 2, "armadura ativa (+1 a cada nível ímpar além do 3, máximo 4)", "H2 p. 66"),
    _mod("deslocamento", -10, "metros (mínimo 1m), armadura ativa", "H2 p. 66"),
    _mod("esquiva", -3, "precisão da Esquiva, armadura ativa", "H2 p. 66")],
  "jinton:adicaoDePeso": [_mod("danoBase", 5, "dano de arma dos Socos Pesados", "H2 p. 73-74"),
    _mod("durezaCorpo", 2, "total sustentado (Nv 9: 3)", "H2 p. 73-74")],
  "mei:petrificacao": [_mod("difResistencia", -2, "Vigor do alvo atingido (Dif padrão −2)", "H2 p. 111")],
  "shakuton:mumificar": [_mod("difResistencia", -2, "Vigor da vítima (Dif padrão −2) ou Sangramento", "H2 p. 120-121")],
  "hebinomichi:infligirMedo": [_mod("difResistencia", -2, "Inteligência dos alvos (Dif comum −2)", "H2 p. 39-40")],
  // v3.24.0 (Onda 15) lote 5.
  "hibon:hibonNinpou": [_mod("difResistencia", 1, "dificuldade de resistência, todo efeito de Hibon Ninpou", "LB p. 212")],
  "nintaijutsu:armaduraDeRaiosNivel1": [_mod("durezaCorpo", 1, "armadura ativa", "H1 p. 64-65"),
    _mod("deslocamento", 5, "metros, armadura ativa", "H1 p. 64-65")],
  "nintaijutsu:lariat": [_mod("danoBase", 1, "bônus de dano do Lariat", "H1 p. 63")],
  "nintaijutsu:elbow": [_mod("difResistencia", 2, "Vigor do alvo atingido (Dif padrão +2)", "H1 p. 63")],
  "yuki:congelamento": [_mod("difResistencia", -2, "Vigor da vítima (Dif padrão −2), dano de Hyouton à distância", "H1 p. 19")],
  "yuki:hyouton": [_mod("difResistencia", 1, "dificuldade de resistência, todo efeito Hyouton", "H1 p. 19-20")],
  "ranton:efeitoEstroboscopio": [_mod("difResistencia", -2, "Vigor da vítima (Dif padrão −2)", "H2 p. 118")],
  "mei:ondaQueimante": [_mod("difResistencia", -2, "Vigor do alvo (Dif padrão −2), por turno", "H2 p. 110-111")],
  "inuzuka:garouga": [_mod("danoBase", 6, "bônus de dano do Garouga (Tsuuga em Sotorou)", "LB p. 167")],
  "hyuuga:hakkeSanjuuniShou": [_mod("danoBase", 3, "bônus de dano somado antes da divisão dos golpes", "LB p. 161")],
  "hyuuga:hakkeRokujuuyonShou": [_mod("danoBase", 4, "bônus de dano somado antes da divisão dos golpes", "LB p. 161-162")],
  // v3.25.0 (Onda 16) lote 6.
  "jingokuon:sonsDeGuizo": [_mod("difResistencia", -2, "Vigor p/ remover condições (Dif padrão −2)", "H2 p. 51")],
  "jingokuon:explosaoSonora": [_mod("difResistencia", -2, "Vigor do alvo (Dif padrão −2)", "H2 p. 51-52")],
  "jingokuon:badalarDoSino": [_mod("difResistencia", -2, "Vigor do alvo (Dif padrão −2)", "H2 p. 52")],
  "mei:neblinaAcida": [_mod("difResistencia", -2, "Vigor do atingido (Dif comum −2)", "H2 p. 112-113")],
  "akimichi:bunbunBaika": [_mod("forca", 1, "parte expandida tamanho Grande", "LB p. 152-153"),
    _mod("precisaoTeste", 1, "atropelar/empurrar/agarrar/derrubar (não cumulativo c/ manobras)", "LB p. 152-153")],
  "hyuuga:hakkeHyakunijuuhachiShou": [_mod("danoBase", "1 por nível do poder", "bônus somado antes da divisão dos golpes", "LB p. 162")],
  "kaguya:karamatsuNoMai": [_mod("precisaoDefesa", 2, "teste contra agarrar desarmado", "H1 p. 15-16"),
    _mod("durezaCorpo", "nível de Vigor", "pontos extras até o fim do turno do atacante", "H1 p. 15-16")],
  "yuki:espelhosDemonicos": [_mod("dureza", 0, "espelhos (Nv 8: dureza 2)", "H1 p. 20-21"),
    _mod("absorcao", "8 por nível usado", "absorção dos espelhos", "H1 p. 20-21")],
  // v3.26.0 (Onda 17) lote 7.
  "juuinka:juuinkaIchi": [_mod("forca", 4, "bônus escolhido (2 da lista), selo ativo; não cumulativo c/ dano base", "H1 p. 56"),
    _mod("danoBase", 2, "bônus escolhido, um ataque (incl. Energizar), selo ativo", "H1 p. 56"),
    _mod("precisaoAtaque", 1, "bônus escolhido, selo ativo", "H1 p. 56"),
    _mod("precisaoDefesa", 1, "bônus escolhido, selo ativo", "H1 p. 56"),
    _mod("difResistencia", 1, "dificuldades de técnicas, bônus escolhido, selo ativo", "H1 p. 56"),
    _mod("durezaCorpo", 1, "bônus escolhido, selo ativo", "H1 p. 56")],
  "juuinka:juuinkaNi": [_mod("chakra", 20, "1 vez por cena, Segundo Estágio ativo (trocável na compra)", "H1 p. 56-57"),
    _mod("acelerado", true, "Segundo Estágio ativo (trocável na compra)", "H1 p. 56-57")],
  "rinnegan:rinneganAptidao": [_mod("chakraTotalPercentual", -10, "doujutsu permanente sempre ativo", "H1 p. 65-67")],
  "mateki:ilusoesAvancadas": [_mod("difResistencia", "9 + nível de Arte", "Flauta Demoníaca (já inclusa Ilusão Profunda); −1 −1/alvo extra", "H2 p. 105-106")],
  "mei:soproConcentrado": [_mod("ignoraDureza", "2 objetos/barreiras, 1 corpo (Nv 7: toda)", "jato de Futton", "H2 p. 112")],
  "tessenjutsu:brisaDeNavalha": [_mod("danoBase", 3, "cada lâmina de Lâmina de Vento 7 via aptidão", "H2 p. 131-132")],
  "akimichi:choudanBakugeki": [_mod("danoBase", 3, "soco no Modo Chou (+1/nível a partir do 8 com Baika)", "LB p. 153")],
  "inuzuka:ooigaGatenga": [_mod("danoBase", "nível do poder", "bônus de dano, forma Lobo de Três Cabeças", "LB p. 167")],
  "uchiha:elementoNaturalKaton": [_mod("danoBase", 2, "dano base = Espírito +2, Sopro Destrutivo 4 via aptidão", "LB p. 180")],
  "uzumaki:milClones": [_mod("danoBase", 3, "Ataque em Grupo (mín. 8 clones, dano de arma)", "LB p. 193-194")],
  "hoshigaki:prisaoDoTubarao": [_mod("dureza", 0, "redoma de água", "H1 p. 9"),
    _mod("absorcao", "6 por nível usado", "absorção da redoma", "H1 p. 9"),
    _mod("difResistencia", -2, "Vigor p/ prender a respiração (Dif padrão −2)", "H1 p. 9")],
  "ranton:nuvemTempestuosa": [_mod("dureza", 3, "nuvem no Nv 10 (dano fixo dobrado)", "H2 p. 117-118")],
  // v3.27.0 (Onda 18) lote 8.
  "bakuton:demolicao": [_mod("ignoraDureza", 2, "técnicas Bakuton, objeto/barreira (Bakuton 7: 3; Nv2/Bakuton 8: também dureza de corpo)", "H2 p. 19")],
  "bakuton:bakushou": [_mod("dureza", "nível do poder + 1/2 do Espírito", "barreira de chakra da Palma Explosiva", "H2 p. 20-21")],
  "daikiga:rakanken": [_mod("forca", 4, "gastando chakra = 1/2 da Força (ação livre), por 3 turnos", "H2 p. 31")],
  "hebinomichi:possessaoDaSerpenteBranca": [_mod("compartimentos", 1, "compartimento extra no estômago (item de até 1 compartimento)", "H2 p. 41"),
    _mod("compartimentosSemPenalidade", 4, "em vez de 3", "H2 p. 41")],
  "jashin:imortalidade": [_mod("imuneMorrendo", true, "combate com Vit 0..−20; −21 decapitado, indefeso, vivo", "H2 p. 44-45")],
  "jiton2:mantoDeAreiaDeFerro": [_mod("durezaCorpo", 1, "manto ativo (1 chakra/turno, não quebra)", "H2 p. 67-68"),
    _mod("compartimentos", 3, "areia utilizável nas técnicas, manto ativo", "H2 p. 67-68")],
  "jinton:golemDePedra": [_mod("dureza", "dobro da dureza comum do poder", "golem Grande (Nv 10: Enorme)", "H2 p. 74")],
  "nintaijutsu:straight": [_mod("deslocamentoAlvo", "10m + 2m por Força", "alvo atingido que falhar no Vigor, fica caído", "H1 p. 63"),
    _mod("precisaoTeste", 2, "Agilidade na finta acelerada do avanço (Nv 6)", "H1 p. 63")],
  "jiton2:ouroReluzente": [_mod("duracaoCondicao", "ofuscado por 3 turnos (Nv 10: cego no 1º turno)", "Agilidade/Prontidão Dif padrão na área do brilho", "H2 p. 66-67")],
  "kibakuNendo:minaExplosiva": [_mod("alcance", 2, "metros, ativação automática por aproximação", "H2 p. 78-79"),
    _mod("alcance", 15, "metros, múltiplas minas Nv 6 (máx. 1 ativação remota/rodada)", "H2 p. 78-79")],
  // v3.28.0 (Onda 19) lote 9.
  "mei:youtonCorrosivo": [_mod("danoFixo", 2, "por turno, efeito de Youton em contato com o inimigo", "H2 p. 109")],
  "mei:cargaDeLava": [_mod("compartimentos", 1, "compartimento preenchido por carga sobre o alvo (Nv 7: cargas = grau de dano +1)", "H2 p. 110"),
    _mod("deslocamento", -2, "metros por carga, Nv 7 (além da penalidade por excesso de compartimentos)", "H2 p. 110")],
  "tessenjutsu:capacidadeDosVentos": [_mod("danoBase", 5, "dano de arma do Leque Gigante afiado pelo Afiar (de +4 para +5)", "H2 p. 132-133")],
  "kaguya:tsubakiNoMai": [_mod("precisaoDefesa", -1, "defesa do alvo contra o 2º ataque do Ataque Múltiplo", "H1 p. 16"),
    _mod("precisaoDefesa", -2, "defesa do alvo contra o 3º ataque (também no Ataque Progressivo)", "H1 p. 16")],
  "kaguya:sawarabiNoMai": [_mod("dureza", "2 por nível de Vigor", "lanças de osso (1m de diâmetro, 3m de altura)", "H1 p. 17"),
    _mod("danoBase", "1 por nível de Vigor", "lanças de osso", "H1 p. 17"),
    _mod("difResistencia", "9 + Vigor", "dificuldade dos testes das lanças", "H1 p. 17")],
  "hoshigakure:kujakuMyohoCura": [_mod("vitalidadeAliado", "nível de Kujaku Myoho + 1/2 Medicina (arred. p/ cima), +1 Perito/+1 Inata", "por rodada completa de tratamento; 1 rodada cura todo sangramento", "H2 p. 16-17")],
  "hoshigakure:kujakuMyohoSaimin": [_mod("difResistencia", "8 + nível de Kujaku Myoho + 1/2 Inteligência", "hipnotismo (como Êxtase, sem contato visual)", "H2 p. 17")],
  "uzumaki:regeneracao": [_mod("precisaoTeste", 2, "testes de resistência contra doenças e venenos", "LB p. 193"),
    _mod("vitalidade", "+25% em técnica de cura recebida; cura 1 nível de sangramento/turno sem teste", "sucesso automático p/ estabilizar morrendo", "LB p. 193")],
  "uzumaki:chakraExpandido": [_mod("chakraTotalPercentual", 50, "chakra total aumentado", "LB p. 193")],
  "hatake:espadaDeChakraBranco": [_mod("danoBase", 2, "dano de arma (Des 10: +3; Des 12: +4; sem benefício com Ambidestria)", "LB p. 156"),
    _mod("critico", "15-16", "margem de crítico da espada", "LB p. 156")],
  "fuuma:demonioDoVento": [_mod("danoBase", "nível de Destreza", "ataque com qualquer fuuma shuriken (sem dano de arma nem cálculo padrão)", "H1 p. 7")],
  "hoshigaki:reservaDeAgua": [_mod("danoSuiton", "pontos de água do Domínio da Água em dobro", "demais regras do Domínio da Água mantidas", "H1 p. 9")],
  // v3.29.0 (Onda 20) lote 10.
  "akimichi:controleDeCaloria": [_mod("vitalidade", -3, "queima Verde (1x/cena, ação parcial)", "LB p. 153-154"),
    _mod("chakra", 6, "queima Verde, cumulativo, teto reserva máxima", "LB p. 153-154"),
    _mod("forca", 2, "queima Verde; fatigado por 1 turno", "LB p. 153-154"),
    _mod("vitalidade", -5, "queima Amarelo (1x/cena, ação parcial)", "LB p. 153-154"),
    _mod("chakra", 10, "queima Amarelo, cumulativo, teto reserva máxima", "LB p. 153-154"),
    _mod("forca", 4, "queima Amarelo; exausto por 2 turnos", "LB p. 153-154"),
    _mod("vitalidade", -7, "queima Vermelho (1x/cena, ação parcial, Modo Chou)", "LB p. 153-154"),
    _mod("chakra", 14, "queima Vermelho, cumulativo, teto reserva máxima", "LB p. 153-154"),
    _mod("forca", 6, "queima Vermelho; inconsciente 24h salvo Vigor Dif 23", "LB p. 153-154")],
  "nara:kageShibari": [_mod("alcance", "5m + 2m por nível do poder", "alcance curto", "LB p. 168-169"),
    _mod("difResistencia", "9 + nível usado + 1/2 Inteligência (arred. p/ cima)", "Força da vítima p/ escapar (ação padrão)", "LB p. 168-169"),
    _mod("duracaoCondicao", "paralisado até 1 + nível do poder turnos (máx. 6); 1 alvo/2 níveis, duração mínima 2", "concentração, usuário imóvel; vedado no escuro total", "LB p. 168-169")],
  "hyuuga:byakugan": [_mod("alcance", "10m + 2m por nível de Rastrear", "alcance padrão (Rastrear 5: dobro c/ concentração; Rastrear 9: 50m/nível, 2 min imóvel, custo 1/2 Rastrear)", "LB p. 157-158"),
    _mod("chakra", -1, "ativar (ação parcial, duração cena, pode na defesa)", "LB p. 157-158")],
  "bakuton:jiraiken": [_mod("danoBase", "nível do poder + 1/2 Espírito + 2", "ataque bem-sucedido (CC contra defesa); área metade do dano", "H2 p. 19-20"),
    _mod("areaEfeito", "esfera de 1m de raio por nível de Espírito", "todos na área testam defesa; usuário imune à própria explosão", "H2 p. 19-20"),
    _mod("chakra", "nível do poder (Jiraiken 2: sem custo, dano metade, sem área)", "custo de chakra", "H2 p. 19-20")],
  "uzumaki:kongouFuusa": [_mod("alcance", "10m + 2m por nível de Espírito", "alcance médio (ação padrão, sem selos)", "LB p. 195"),
    _mod("danoBase", "1 por nível de Espírito", "ataque instantâneo das correntes", "LB p. 195"),
    _mod("difResistencia", "9 + Espírito", "Espírito/Força da vítima capturada (máx. 5 turnos)", "LB p. 195"),
    _mod("absorcao", "4x Espírito", "barreira semiesférica, dureza zero, diâmetro 10m a 3m/Espírito", "LB p. 195")],
  "nanNoKaizou:extracaoEnergetica": [_mod("chakra", "1/4 do Espírito por turno (Espírito 12 Nv2: 1/3)", "absorção de vítima indefesa, concentração; extra até 1/2 do chakra total, perde em 24h", "H2 p. 114-115")],
  "hyuuga:hakkeshouKaiten": [_mod("chakra", -2, "uso ofensivo (todos até 2m; Nv poder 6: 5m)", "LB p. 160-161"),
    _mod("difResistencia", "7 + 2x nível do poder", "Acrobacia/Vigor p/ não ficar caído, uso ofensivo", "LB p. 160-161"),
    _mod("durezaCorpo", "3 + 2x nível usado (não ignorável)", "uso defensivo, custo 1 chakra/nível usado", "LB p. 160-161")],
  "kibakuNendo:montaria": [_mod("absorcao", "8 por nível de Arte", "montaria Grande (Nv 5: Enorme), dureza zero", "H2 p. 77-78"),
    _mod("deslocamento", "10 + metade do nível de Arte + Modificador de Tamanho", "metros, montaria de argila", "H2 p. 77-78")],
  "akimichi:baikaNoJutsu": [_mod("chakra", -1, "nível 1, roliço (contínua)", "LB p. 152"),
    _mod("chakra", -3, "nível 4, tamanho Grande", "LB p. 152"),
    _mod("chakra", -4, "nível 5, tamanho Enorme", "LB p. 152"),
    _mod("chakra", -5, "nível 6, tamanho Imenso", "LB p. 152")],
  "rinnegan:tendoAtrair": [_mod("alcance", "10m + 2m por nível de Espírito", "objetos (parcial) e criaturas (padrão)", "H1 p. 73"),
    _mod("chakra", "custo extra por tamanho: Pequeno +1, Médio +3, Grande +5, Enorme +7, Imenso +9", "varia pelo tamanho do alvo", "H1 p. 73"),
    _mod("difResistencia", "9 + CD (técnica) ou 5 + CD (Força)", "impedir atração de objeto", "H1 p. 73")],
  "kakuranTensai:espadasSuperVibrantes": [_mod("danoBase", "0 a +6 (arma leve, corte)", "+1 por arma adicional (2 c/ Ambidestria, mais c/ Akurobatto)", "H2 p. 70-71"),
    _mod("alcance", 10, "metros", "H2 p. 70-71"),
    _mod("critico", "15-16", "margem de crítico", "H2 p. 70-71"),
    _mod("ignoraDureza", 2, "lâminas energizadas por Raiton", "H2 p. 70-71")],
  "jingokuon:kyoumeiSupika": [_mod("danoBase", 2, "Alto-falante Ressonante de Eco (arma marcial leve, esmagamento)", "H2 p. 49-50"),
    _mod("critico", "15-16", "margem de crítico", "H2 p. 49-50"),
    _mod("dureza", 25, "alto-falante (1 item/1 compartimento, 500 Ryo)", "H2 p. 49-50")],
  // v3.30.0 (Onda 21) lote 11.
  "bakuton:enmaku": [_mod("areaEfeito", "círculo 30m + 3m/Espírito de diâmetro, altura 1m/Espírito", "Névoa Nv2 sem desvantagem elemental; duração = nível do poder", "H2 p. 20"),
    _mod("chakra", "nível do poder", "custo de chakra", "H2 p. 20")],
  "hebinomichi:bracosDeSerpente": [_mod("alcance", 6, "metros, arma longa simples", "H2 p. 40"),
    _mod("danoBase", 3, "dano de arma das serpentes", "H2 p. 40")],
  "jashin:conexaoCorpo": [_mod("alcance", "10m + 2m por nível de Ocultismo", "vítima com sangue obtido; depois pode se afastar", "H2 p. 45-46"),
    _mod("areaEfeito", "círculo de 1m de diâmetro", "símbolo de Jashin com o sangue da vítima", "H2 p. 45-46")],
  "jiongu:membrosEsticaveis": [_mod("alcance", "10m + 1m por nível de Ocultismo", "membro esticado; ataques oportunos só até 1m", "H2 p. 58")],
  "jiton2:membrosDeFerro": [_mod("compartimentos", 1, "compartimento de areia por membro (+1 chakra)", "tamanho Grande; Nv8 Enorme", "H2 p. 68-69"),
    _mod("danoBase", "3 (Nv8: 4; Nv10: 6)", "dano de arma do membro, energizado", "H2 p. 68-69")],
  "jiton2:areiaDeFerroVenenosa": [_mod("compartimentos", "2 doses por compartimento, 2 minutos por compartimento", "duração 1 mês; 3 compartimentos formam o Manto", "H2 p. 69")],
  "senninka:corrente": [_mod("alcance", 10, "metros, braço esticado (Agarrar à distância sem penalidades comuns)", "H1 p. 81")],
  "rinnegan:gedoMazo": [_mod("absorcao", 200, "estátua tamanho incrível, dureza zero", "ação completa, 10 chakra, concentração", "H1 p. 75"),
    _mod("alcance", 100, "metros, varredura de alma (sucesso automático)", "H1 p. 75")],
  "gorudogumo:olhoDeAranha": [_mod("chakra", -1, "ativar/manter (parcial) e 1 por teste de Percepção visual com Perito", "Mira Apurada: acerto com Grau de Dano mínimo 2", "H2 p. 34"),
    _mod("grauDano", 2, "grau mínimo ao acertar com Mira Apurada e olho ativo", "H2 p. 34")],
  "choujuGiga:desenhosRastreadores": [_mod("alcance", "20m por desenho (Nv7: 50m)", "1 desenho até o nível de Arte; duração 5 turnos", "H2 p. 25-26"),
    _mod("duracaoCondicao", "5 rodadas p/ varrer a área", "informação telepática; só visão, sem chakra", "H2 p. 25-26")],
  "daikiga:ingestaoDeChakra": [_mod("chakra", "1/4 do Espírito por turno (arred. p/ cima)", "vítima indefesa, concentração; teto 1/2 do chakra total por 24h; 2 chakra = 1 Vitalidade (parcial)", "H2 p. 30-31")],
  "jingokuon:reverberacao": [_mod("areaEfeito", "círculo de diâmetro máximo 6m", "efeito exclusivo de Ototon escolhido e evoluções", "H2 p. 50")],
  // v3.31.0 (Onda 22) lote 12.
  "choujuGiga:pergaminhoDaSuperBesta": [_mod("chakra", "2x nível do Poder usado", "1x/cena, 1 ou 2 Desenhos Vivos (Vit 1, sem chakra)", "H2 p. 27-28")],
  "gorudogumo:kumoSoukei": [_mod("areaEfeito", "círculo 30m + 3m/Espírito de diâmetro", "teias com dureza imaginária comum do poder; visão de chakra passa com metade do deslocamento", "H2 p. 37")],
  "jashin:conexaoBoneco": [_mod("alcance", "10m + 2m por nível de Ocultismo", "alvo e boneco no alcance e no círculo ritualístico", "H2 p. 46-47"),
    _mod("compartimentos", 1, "boneco especial de madeira", "H2 p. 46-47"),
    _mod("absorcao", "3x nível de Mecanismos", "absorção do boneco; dano ao boneco ignora Dureza de Corpo da vítima", "H2 p. 46-47")],
  "jiongu:hasukonsutoraku": [_mod("vitalidade", "1/5 da Vitalidade máxima do usuário", "chakra dividido igualmente (maior parte c/ usuário); mín. 1 coração", "H2 p. 61-62"),
    _mod("chakra", 1, "por Hasukonsutoraku, além de 1+ coração cada", "H2 p. 61-62")],
  "jinton:reducaoDePeso": [_mod("danoBase", -2, "golpes físicos de quem está sob o efeito (voo: Voo = Espírito)", "H2 p. 73"),
    _mod("deslocamento", 10, "metros em terra, concentração e contato mantidos", "H2 p. 73"),
    _mod("chakra", 5, "por alvo concedido por toque (máx. nível no poder; Nv8 objetos: 8)", "H2 p. 73")],
  "shouton:esferaDeCristal": [_mod("alcance", "50m por nível de Rastrear", "observa assinatura de chakra conhecida; desprevenido enquanto usa", "H2 p. 125")],
  "shouton:labirinto": [_mod("dureza", "dureza comum do poder + 3", "domo-labirinto; camuflagem total dentro (Byakugan: Percepção Dif comum)", "H2 p. 126")],
  "zetsu:chuvaDeEsporos": [_mod("chakra", "drena metade do nível do poder usado por turno", "1 turno: atacável (dureza comum); 3: Impedido; 8: Indefesa; 10: clone (Nv10: 1/5 turnos)", "H2 p. 135")],
  "aoiKaton:nekozume": [_mod("danoBase", "Dano de Arma + metade do Espírito (corte)", "Dano de Arma: Nv4=2, Nv5=3, Nv6=4; sem Ambidestria", "GAS p. 100-101")],
  "rinnegan:tendoRepelir": [_mod("danoBase", 4, "Repelir Ofensivo (Míssil/Onda Explosiva, sucesso automático, grau rolado)", "H1 p. 72"),
    _mod("areaEfeito", "campo de 1m de diâmetro", "Repelir Reativo (reação, LM, sem custo); Defensivo custa o mesmo da técnica defendida", "H1 p. 72")],
  "bakuton:jiraikenExplosaoAberta": [_mod("danoBase", "nível do Poder + 1/2 Espírito + 2", "área meia esfera/círculo 1m/Espírito de raio; só Demolição de aptidão de técnica", "H2 p. 21"),
    _mod("difResistencia", "nível do Poder + 1/2 Espírito + 9", "dificuldade da explosão aberta", "H2 p. 21"),
    _mod("chakra", "nível do Poder", "custo de chakra", "H2 p. 21")],
  "mateki:shukyokuDaikyusetsuMakyoNoRan": [_mod("alcance", 6, "metros, vermes dos Dokis (NC mín. 9)", "H2 p. 107-108"),
    _mod("danoBase", "nível de Kuchiyose: Doki + metade da Arte (+1 Perito/Inata Arte, 1x)", "não bloqueável; ignora dureza/absorção de armadura", "H2 p. 107-108")],
  // v3.32.0 (Onda 23) lote 13.
  "kamijutsu:julgamento": [_mod("danoFixo", "dano base comum do poder", "sufocamento, alvo indefeso (Nv 9: 1 alvo/2 níveis ou não-capanga)", "H1 p. 59"),
    _mod("grauDano", 2, "dano ao usuário se a vítima sofrer fogo/Katon ou Suiton; efeito cancelado", "H1 p. 59")],
  "kamijutsu:emissarioDivino": [_mod("danoBase", "2 por nível do Poder", "área círculo triplo do comum; indefesos, Golpe de Misericórdia", "H1 p. 59-60"),
    _mod("ignoraDureza", "toda", "explosões finais; usuário sofre dano Grau 3", "H1 p. 59-60")],
  "nintaijutsu:guillotineDrop": [_mod("duracaoCondicao", "atordoado e caído por 1 turno", "alvo atingido que falhar no Vigor", "H1 p. 64")],
  "rinnegan:shurado": [_mod("chakra", -6, "criar até 4 braços adicionais (movimento, cena); sem flanqueio no Bloqueio", "H1 p. 67"),
    _mod("danoBase", "metade", "ataque livre contra alvo já agarrado, sem manobras/aptidões", "H1 p. 67")],
  "rinnegan:gakido": [_mod("chakra", "absorve técnica de custo até metade do Espírito; de ser vivo indefeso, metade do Espírito/turno", "sem custo e sem receber o chakra absorvido", "H1 p. 68-69")],
  "senninka:efeitosPermitidosSenninka": [_mod("danoBase", "2x nível usado do poder", "dano comum dos efeitos (Canhão grátis no Nv 1, 1 efeito/nível)", "H1 p. 81")],
  "choujuGiga:selamentoDeTinta": [_mod("difResistencia", 21, "Arte p/ selar após 1 rodada (Nv 10: imediato, movimento)", "H2 p. 26-27"),
    _mod("chakra", "2x nível do Poder", "custo do selamento (retirar custa o mesmo)", "H2 p. 26-27"),
    _mod("alcance", 1, "metros", "H2 p. 26-27")],
  "daikiga:golemDeTerraInsaciavel": [_mod("chakra", "drena 1/4 do Espírito do usuário por ataque corporal do golem", "chakra disperso, não absorvido (Nv 10: Enorme, comandos livres)", "H2 p. 32")],
  "hebinomichi:yamataNoJutsu": [_mod("durezaCorpo", "1 (Nv 2: 2)", "forma Enorme (Nv 2: Imensa); Destreza = bônus de Força/Vigor", "H2 p. 41-42"),
    _mod("chakra", "5 (Nv 2: 7)", "ativar (movimento, contínua); só técnicas Hebi Ninpou, sem selos", "H2 p. 41-42")],
  "jashin:bastiaoInsano": [_mod("precisaoAtaque", -2, "inimigos acertando alvos que não sejam o usuário, até o fim do combate", "H2 p. 47")],
  "mateki:flautista": [_mod("dureza", 20, "Flauta Demoníaca (atacante especifica o alvo e aceita -3)", "H2 p. 105-106"),
    _mod("alcance", "10m + 2m por nível de Arte", "ilusões sonoras; surdos imunes", "H2 p. 105-106")],
  "ranton:feixeDeLuz": [_mod("ignoraDureza", 2, "barreiras ou objetos", "H2 p. 116-117"),
    _mod("grauDano", 1, "inimigos no trajeto após barreira que defendeu sem ser destruída", "H2 p. 116-117")],
  // v3.33.0 (Onda 24) lote 14.
  "dokujutsu:energizarVenenoso": [_mod("armasPorDoseVeneno", 1, "1 dose de veneno fixada em 1 arma", "LB p. 202")],
  "hachimon:hachimonTonkou": [_mod("chakra", 0, "usar não consome chakra (dano em Vitalidade/turno por portão)", "LB p. 202-205"),
    _mod("grauDano", "turnos futuros restantes (Ataque Pesado, mínimo)", "fecha os portões e recebe o dano dos turnos futuros", "LB p. 202-205")],
  "hachimon:estiloDaLotus": [_mod("aptidoesManobra", 2, "aptidões de manobra por compra, só com Hachimon ativo; até 3 compras", "LB p. 207")],
  "tensai:vontadeDoFogo": [_mod("vitalidadeClone", "1/5 da Vit do usuário (máx 2 Kage Bunshin)", "clones com Duro de Matar; nenhum outro clone na cena", "LB p. 174")],
  "versatilidade:versatilidade": [_mod("outrosPoderesElementais", 2, "poderes versáteis; máx 2 escolhas seguidas no mesmo", "LB p. 242")],
  "jiton2:areiaSelada": [_mod("tempoPreparacao", "1 hora (1ª vez); 1 rodada selar; liberar ação livre", "Selo de Armazenamento Maior (LB p. 114)", "H2 p. 65-66")],
  "nintaijutsu:hellStab": [_mod("danoBase", "Força no cálculo (como Lâmina de Raios Nv 5; Nv 7/9 evolui)", "pré-req Armadura de Raios; ação não consta", "H1 p. 63-64")],
  "nintaijutsu:lingerBomb": [_mod("danoBase", "Força integral, sem divisão", "após Agarrar; sem bônus de dano de qualquer tipo", "H1 p. 64")],
  "nintaijutsu:reverseChop": [_mod("grauDano", "mínimo 3", "regras do Guillotine Drop", "H1 p. 64")],
  "rinnegan:jigokudo": [_mod("chakra", 6, "invocar o Rei do Inferno (ação de movimento)", "H1 p. 67-68"),
    _mod("difResistencia", 9, "Vigor da vítima que mente/recusa no interrogatório", "H1 p. 67-68")],
  "rinnegan:ningendo": [_mod("difResistencia", "9 + Concentração", "Espírito do alvo, a cada turno (só indefeso)", "H1 p. 68"),
    _mod("danoFixo", "nível de Concentração por turno", "4º turno: Vigor Dif 9 ou morre", "H1 p. 68")],
  "senjutsu:gyakuKuchiyose": [_mod("chakra", "NC do alvo (clone: 1, ação parcial)", "1 pessoa por vez; Senjutsu Nv 3 pergaminho: até 5, custo maior NC", "GAS p. 19-20")],
  // v3.34.0 (Onda 25) lote 15.
  "jinchuuriki:nikudanHariSensha": [_mod("chakra", 1, "opcional: cabelos afiados, preparação vira ação livre (corrente de kunais: ação parcial, tipo corte)", "LB p. 152")],
  "juuinka:juuinJutsu": [_mod("alcance", "50m (Médio), 1 criatura, Permanente", "só alvo indefeso/fora de combate, sem teste de acerto", "H1 p. 55"),
    _mod("duracaoCondicao", "4 horas inconsciente; 1 dado/hora, soma 24+ adapta (senão morre; mestre pode alterar)", null, "H1 p. 55")],
  "kamijutsu:anjoDePapel": [_mod("chakra", "2 Pontos Kami (asas, ação parcial; Voo = Espírito ou Arte); 1 Ponto Kami Voo Rápido", "Flechas Nv 3 mesmo sem possuir, com asas", "H1 p. 59")],
  "rinnegan:gedoReanimacao": [_mod("precisaoTeste", -3, "todos os testes dos corpos reanimados (até 6; 1 Caminho copiado/corpo; controle máx 30 km)", "H1 p. 73-74")],
  "gorudogumo:seisBracos": [_mod("outrosPoderesElementais", "4 braços extras (3/lado; selos com 1 mão livre/lado; combate conta como 2 braços)", "Especialista em 2 opções à escolha; Kinobori sem chakra", "H2 p. 33")],
  "kakuranTensai:akurobatto": [_mod("danoBase", "sem bônus de dano (exceto Dano Extra) com 3+ espadas", "até 7 Espadas Super-Vibrantes; ataques = Ataque Giratório", "H2 p. 71")],
  "kibakuNendo:nendoBunshinVolatil": [_mod("chakra", "nível usado + 3 (argila = nível usado)", "Inflamável Nv 8 contínuo; dissipado por Raiton", "H2 p. 80")],
  "ranton:circoDeLaser": [_mod("danoBase", 2, "por laser (1 laser/nível usado; refazer = metade, Nv 9 integral)", "H2 p. 117-118")],
  "shakuton:kajousatsu": [_mod("chakra", "1 por nível usado", "esfera 0,5m (1 quadrado); concentração máx 4 turnos (Nv 6: 5, esferas = metade do nível; Nv 9: 6, Sustentada)", "H2 p. 122-123")],
  "shouton:cristalizacao": [_mod("chakra", 4, "ação livre: +1 grau de dano (máx Grau 4) em alvo congelado na rodada anterior", "H2 p. 123-124"),
    _mod("grauDano", "+1 (máx 4)", "só técnica Shouton com teste de Acerto vs Defesa", "H2 p. 123-124")],
  "shouton:prisma": [_mod("chakra", "7 + custo dos ataques", "Barreira Regenerativa até 2× no mesmo prisma; Canhão 1×/turno, ação livre", "H2 p. 125")],
  "mei:duplaLinhagem": [_mod("outrosPoderesElementais", "1º nível grátis no outro poder restrito e no elemental básico faltante", "efeitos compartilhados no nível mais alto; exclusivos não trocam", "H2 p. 109-110")],
  // v3.35.0 (Onda 26) lote 16.
  "senninka:transferenciaCelular": [_mod("vitalidade", 15, "máx. doar a alvo compatível com Juuinka (absorver: toda a Vit restante do alvo fora de combate, mesmo negativa)", "H1 p. 82")],
  "hebinomichi:sojasosaiNoJutsu": [_mod("duracaoCondicao", "2 rodadas de agarramento até ambos morrerem; clone/alvo errado: usuário Atordoado até o fim da cena", "CC vs Defesa adjacente; sem Clone Verdadeiro", "H2 p. 42")],
  "jinton:genkaiHakuriNoJutsu": [_mod("alcance", "5m + 1m/Espírito", "prepara padrão, expande padrão no turno seguinte", "H2 p. 75-76"),
    _mod("areaEfeito", "esfera de 0,5m de diâmetro por Espírito", null, "H2 p. 75-76"),
    _mod("danoBase", "nível do poder + Espírito", "chakra = nível usado", "H2 p. 75-76"),
    _mod("precisaoDefesa", -2, "criaturas na área (exceto Super Acelerados)", "H2 p. 75-76")],
  "rinbo:rinboHengoku": [_mod("alcance", "2m do usuário (Nv 2: até 4 sombras a 5m)", "1x/cena criar sombras; PdM Importante recomendado", "H2 p. 119-120"),
    _mod("duracaoCondicao", "sombra inerte 3 turnos após Fuga para o Limbo (defesa sucesso automático)", null, "H2 p. 119-120")],
  "shouton:prisaoCristalina": [_mod("outrosPoderesElementais", "Nv 9: alcance comum, 1 alvo/2 níveis no poder ou todos os capangas no alcance", "como Prisão de Água Nv 3, sem contato mantido", "H2 p. 125")],
  "shouton:suishouBunshin": [_mod("vitalidadeClone", "1/5 da Vit do usuário", "funde com cristais (Imergir Doton); só Rinnegan/Byakugan distinguem", "H2 p. 126-127")],
  "zetsu:cloneZetsu": [_mod("vitalidade", "Clone Reserva: 3 Vit + 5 Chakra permanentes (Vigor 12)", "recuperados se o Reserva assumir/retornar", "H2 p. 134")],
  "senjutsu:senpouRyouseiNoJutsu": [_mod("chakraSenjutsuMaximo", "metade do maior entre Vigor/Espírito; recarga total a cada 4 turnos (Nv 2/3: 3 turnos)", "até 2 criaturas NC 14+; ataque direto à criatura -3", "GAS p. 20-21")],
  "hyuuga:hakkeKuushou": [_mod("alcance", 20, "metros, dano de ataque juuken (CC)", "LB p. 161"),
    _mod("difResistencia", "9 + 2x nível de Juuken", "Acrobacia/Força p/ não ser jogado 3m e caído", "LB p. 161")],
  "inuzuka:tsuuga": [_mod("difResistencia", "2 + CC", "Vigor p/ não ser derrubado; mínimo 3m do alvo, Shikakyu ativo", "LB p. 166"),
    _mod("danoBase", "garras do Shikakyu (Gatsuga: dano do Inuzuka dobrado)", "ação completa, 1 chakra cada", "LB p. 166")],
  "nara:kageNui": [_mod("chakra", "1 por nível do poder", "agulhas = quantidade do Kageyose, alcance/regras do Kage Mane", "LB p. 172"),
    _mod("danoBase", 1, "por agulha; completa + grau 3+: impedido sustentada; repetir: paralisado c/ concentração", "LB p. 172")],
  "yamanaka:shintenshin": [_mod("alcance", "5m + 1m/Inteligência (corpo até 100x o alcance)", "duração 1 dia/nível; chakra = nível do poder", "LB p. 196-198")],
  // v3.36.0 (Onda 27) lote 17.
  "choujuGiga:sumiBushinNoJutsu": [_mod("chakra", "1 por clone; com 1 clone, sem penalidade de precisão em CC/Esquiva", "Henge como ação livre ao criar (Dif pela Arte)", "H2 p. 29")],
  "jashin:pontosVitais": [_mod("grauDano", "mínimo 2 no usuário e na vítima do ritual + 1 nível de sangramento em ambos", "Golpear em si mesmo em órgão vital, durante o Ritual de Conexão", "H2 p. 47")],
  "zetsu:efemeroptero": [_mod("deslocamento", "50m por Espírito a cada 6 segundos sob a terra", "5 de chakra + concentração de 1 minuto sob Imergir", "H2 p. 134-135")],
  "aburame:mushiBunshin": [_mod("chakra", "1 por clone; clone com até metade dos kikaichuus do usuário", "mínimo 1 kikaichuu por clone", "LB p. 148-149")],
  "aburame:senro": [_mod("alcance", 50, "metros de rastreio pelo odor (toque p/ aplicar, alvo tem ação defensiva)", "LB p. 150")],
  "hyuuga:juukenNv1": [_mod("danoBase", "(Destreza / 2) + 1 de dano de arma, dano letal", "postura contínua, custo 0; manobras só no Nv 1", "LB p. 159")],
  "hyuuga:jukenpoIchigekishin": [_mod("alcance", 3, "metros; afasta inimigos corpo-a-corpo, sem dano", "LB p. 160"),
    _mod("dificuldadeAcrobaciaNaoCair", 13, "atingidos p/ não ficarem caídos", "LB p. 160")],
  "inuzuka:sotorou": [_mod("chakra", "3 por turno; categoria de tamanho Enorme", "fusão com o Companheiro Animal (Disfarces 8)", "LB p. 166-167")],
  "inuzuka:santorou": [_mod("chakra", "4 por turno; fusão usuário + companheiro + clone", "Disfarces 12", "LB p. 167")],
  "senju:mokuBunshin": [_mod("vitalidadeClone", "1/5 da Vit do usuário; 1 de chakra por clone", "telepatia; funde com árvores/plantas (Imergir gratuito)", "LB p. 178")],
  "uchiha:hipnoseSharingan": [_mod("alcance", 9, "metros, 1 criatura, sem selos de mão", "LB p. 186"),
    _mod("difResistencia", "8 + Inteligência (Ilusão Profunda inclusa)", "teste de Inteligência do alvo", "LB p. 186")],
  "hoshigakure:voo": [_mod("deslocamento", "+10m; perícia Voo igual ao Espírito; condição Alado", "Nv 7: toque, +4 de chakra p/ 2º alvo", "H2 p. 16")],
  // v3.37.0 (Onda 28) lote 18.
  "rinnegan:tendoLevitarAcelerar": [_mod("chakra", "1 p/ levitar até 1m/Espírito (movimento; sem horizontal); 1 p/ Acelerar na corrida", "descanso: 1 turno a cada 5 chakra gastos no Caminho Deva", "H1 p. 71-72")],
  "rinnegan:gedoReceptor": [_mod("danoBase", "receptor: dano de arma 2, crítico 15-16, dureza 1/Espírito", "parcial + 1 chakra p/ criar", "H1 p. 73"),
    _mod("chakra", 8, "Obstruir Chakra: padrão, vítima perfurada paralisada sem testes", "H1 p. 73")],
  "choujuGiga:nevoaDeTinta": [_mod("chakra", 5, "Furtividade em combate sem cobertura, ação livre; sem ataque oportuno", "H2 p. 26")],
  "daikiga:cortinaDePoeira": [_mod("chakra", "metade do nível do Tremor usado (com CC em vez de CD)", "duração contínua: turnos = nível do Poder; Névoa Nv 2", "H2 p. 32")],
  "jingokuon:sensibilidadeAuditiva": [_mod("alcanceSensor", "Sensor Limitado (Audição) com Rastrear 8; Rastrear 12: contínua, sem custo", "imune a efeitos exclusivos de Ototon", "H2 p. 48")],
  "jinton:apagarPresenca": [_mod("difResistencia", "9 + Espírito (Rastrear do sensor p/ detectar suprimido)", "camuflagem total, concentração", "H2 p. 71-72"),
    _mod("alcanceSensor", "50m por Rastrear após 2 min concentrado e imóvel (Rastrear 14)", null, "H2 p. 71-72")],
  "jinton:fissao": [_mod("precisaoTeste", -2, "Vigor/Força/Atletismo de ambos enquanto a Duplicata existir", "máx. 1 duplicata/cena; Vit/Chakra divididos", "H2 p. 72-73")],
  "shouton:barreiraRegenerativa": [_mod("dureza", "renova a dureza da Barreira Shouton 1x, ação livre na rodada seguinte", "se resistir até o começo do turno", "H2 p. 123")],
  "shouton:aprimorarTecnica": [_mod("outrosPoderesElementais", "5 pilares (dureza comum cada): Técnica Poderosa + 1 melhoramento de Potencializar nas técnicas aliadas na área", "dura enquanto os pilares estiverem intactos", "H2 p. 125")],
  "tessenjutsu:mestreDosLeques": [_mod("chakra", 1, "Amortecer Queda com o leque: nega todo o dano de queda, ação livre", "Leque Refletor/Voador com Fuuton 4", "H2 p. 131-132")],
  "nara:kageManeShuriken": [_mod("alcance", "5m + 2m por nível do poder (curto); concentração máx. 2 turnos", "parcial + sacar a arma", "LB p. 170-171"),
    _mod("chakra", "1 por nível do poder", null, "LB p. 170-171"),
    _mod("precisaoDefesa", -2, "Esquiva/Antecipar se o alvo não conhecer a intenção", "LB p. 170-171")],
  "yamanaka:shindenshin": [_mod("alcance", "10m + 2m por Inteligência (médio); alvos simultâneos = nível do poder", "concentração", "LB p. 199"),
    _mod("chakra", "nível do poder", null, "LB p. 199"),
    _mod("alcanceSensor", "Sensor de Mentes: 10m + 2m por Rastrear, 2 chakra, sustentada", null, "LB p. 199")],
  // v3.38.0 (Onda 29) lote 19.
  "jingokuon:onseiSousa": [_mod("difResistencia", "9 + nível de Ototon (Inteligência p/ notar som falso)", "gravação em pergaminho: repetição contínua, máx. 18 segundos", "H2 p. 52-53")],
  "souma:regeneracaoGemea": [_mod("vitalidade", "10 + 2 por nível de Vigor em 2 horas de hibernação (= noite de descanso completo)", "parasita em hibernação; hospedeiro perde bônus de Souma no Kou", "H2 p. 130-131")],
  "aburame:interferencia": [_mod("areaEfeito", "círculo de 30m de diâmetro + 3m por nível de Lidar com Animais", "alcance 1m, sustentada; Sensor testa Rastrear na Dif comum do poder", "LB p. 148")],
  "akimichi:nikudanSensha": [_mod("difResistencia", "2 + CC (Vigor p/ não ser derrubado)", "atropelar com investida, completa, 1 chakra + custo do Baika", "LB p. 152")],
  "hyuuga:juuhoSoshiken": [_mod("chakra", "1/2 do nível do poder por turno, sustentada", "2 golpes ação padrão, 3 ação completa (Ataque Múltiplo)", "LB p. 162"),
    _mod("danoBase", "nível usado do poder, por golpe", "sem Selamento de Tenketsu nem aptidões de manobra", "LB p. 162")],
  "nara:kageKubishibari": [_mod("chakra", "1 por nível do poder; 1 alvo a cada 6 de Espírito", "alvo capturado pelo Kage Mane/Shibari, mesma duração", "LB p. 171"),
    _mod("danoFixo", "nível usado do poder, sufocamento no fim de cada turno do usuário", "ação padrão + Força p/ sair (segue preso no Kage Mane)", "LB p. 171")],
  "yamanaka:shinranshin": [_mod("alcance", "10m + 2m por Inteligência (médio); concentração", "controle total do corpo, sem penalidade de mente fora do corpo", "LB p. 200"),
    _mod("chakra", "nível do poder", null, "LB p. 200")],
  "choujuGiga:arteDeCombate": [_mod("precisaoTeste", "dobro de Ryos na ação Sustento da perícia Arte", "Perito: Arte e Perícia Inata: Arte gratuitas (Arte 2)", "H2 p. 24")],
  "hozuki:bracoDeAgua": [_mod("forca", "Espírito no lugar da Força (testes, Difs, dano corporal, pré-requisitos)", "parcial, 1 chakra, contínua; Acuidade p/ arma pesada/especial", "H1 p. 12")],
  "kakuranTensai:kakuranTaijutsu": [_mod("precisaoTeste", "Finta como ação livre com Acrobacia ao atacar", "anula Visão Acelerada do Sharingan (Nv 2/Acrobacia 14: Maior + Akurobatto)", "H2 p. 70")],
  "bukiSenmon:acuidadePerfeita": [_mod("danoBase", "Destreza no lugar da Força com arma acurada", "toda arma conta como Acurada; Destreza cumpre pré-requisito de atributo (Des 8)", "H2 p. 23")],
  "kaguya:yanagiNoMai": [_mod("danoBase", "Destreza no lugar da Força com arma de osso leve", "Ataque Giratório em todos os ataques do Ataque Múltiplo; sem outra dança/manobra", "H1 p. 16")],
  // v3.39.0 (Onda 30) lote 20.
  "nara:kageMane": [_mod("alcance", "5m + 2m por nível do poder (curto); concentração (Nv 9 Sombra Perfeita: sustentada)", "alvos imitam movimentos do usuário; Nv 7 Sombra Preparada, Nv 8 Sombra Guiada", "LB p. 169-170"),
    _mod("chakra", "1 por nível do poder", null, "LB p. 169-170")],
  "nara:kageyose": [_mod("alcance", "5m + 2m por nível do poder (curto); máx. 2 filamentos por nível usado", "sustentada ou concentração (Algemar: 1 alvo para cada 2 filamentos)", "LB p. 171-172"),
    _mod("chakra", "1 por nível do poder", null, "LB p. 171-172"),
    _mod("dureza", "nível usado do poder + 1/2 da Inteligência (filamentos)", "Dif p/ se libertar = a do Kage Mane", "LB p. 171-172")],
  "nara:kagezukami": [_mod("chakra", "1 por nível do poder; concentração", "usuário imóvel move o alvo dentro do alcance; vítima age, mas não se desloca", "LB p. 173")],
  "yamanaka:shintenBunshin": [_mod("alcance", 10, "metros; 2 corpos, duração 10 minutos por nível", "LB p. 199-200"),
    _mod("chakra", 4, "corpos inanimados/cadáveres/animais médios ou menores; corpo do usuário indefeso", "LB p. 199-200")],
  "yamanaka:shintenKugutsuJuin": [_mod("alcance", "10m + 2m por Inteligência (médio); concentração", "boneco: precisões do usuário −3, dano base For/Des 0, pequeno, dureza 0, absorção 35", "LB p. 200-201"),
    _mod("chakra", "nível do poder (pago na preparação, ação completa)", null, "LB p. 200-201")],
  "senju:selarChakra": [_mod("danoBase", "2 por nível do poder (efeito Raio do Mokuton)", "alvo perde chakra = metade do nível usado; Bijuu: Espírito Dif 7 + 2x Jinchuuriki do alvo", "LB p. 176-177")],
  "senju:shichuro": [_mod("alcance", "10m + 2m por Espírito (médio); contínua", "prisão pelos parâmetros da Barreira Nv 6 do Ninpou (largura/altura/comprimento/dureza)", "LB p. 180")],
  "aburame:kikaichuuNv1": [_mod("chakra", "drena chakra da vítima = nº de kikaichuu usados (ataque com até metade dos insetos, sem gastar chakra)", "1 grupo de 100 por Lidar com Animais; mover 15m/ação parcial; imunes a veneno/genjutsu", "LB p. 143")],
  "aburame:kidaichuu": [_mod("chakra", "cada kidaichuu drena 2 de chakra (toque) e 2 por mordida (dano de arma 0)", "1 para cada 3 Lidar com Animais completos; Vit = 2x Lidar com Animais; exclui Rinkaichuu", "LB p. 145-146")],
  "inuzuka:juujinBunshin": [_mod("chakra", 2, "toque, contínua; cancelar livre; inconsciente ou −1/2 Vit cancela e não repete na cena", "LB p. 165-166")],
  "uchiha:amaterasu": [_mod("danoFixo", "2x nível de Katon imediato + 4/turno em contato (cumulativo, ignora durezas)", "alcance 9m (máx. 10m no campo de visão), visão 2 + 1/turno concentrado, sem selos", "LB p. 187"),
    _mod("chakra", 10, null, "LB p. 187")],
  "uchiha:tsukuyomi": [_mod("difResistencia", "11 + Inteligência (Inteligência; Ilusão Profunda inclusa; Torturador, visão 2)", "falha exausto, sucesso fatigado; −4 Inteligência em qualquer resultado; alcance 9m", "LB p. 191"),
    _mod("chakra", 10, "Mensageiro: visão 1, sem penalidades ao alvo", "LB p. 191")],
  // v3.40.0 (Onda 31) lote 21.
  "kamijutsu:shikigamiNoMaiNivel2": [_mod("deslocamento", "Afastar Seguro: 4 Pontos Kami, ação livre, desloca com a ação de movimento sem ataque oportuno", "Imunidade do Anjo: ação padrão + concentração, imune a dano físico exceto fogo/Katon e Suiton (dano desses cancela e deixa lento até o fim do próximo turno)", "H1 p. 61")],
  "senninka:senninkaNivel5": [_mod("chakra", 2, "liberar o Segundo Estágio (ação parcial, após liberação completa do Primeiro)", "H1 p. 81"),
    _mod("chakra", "Chakra +3 por nível do Poder (1 vez por cena, bônus do Segundo Estágio)", "1 bônus contínuo ao liberar + até 4 outros por turno", "H1 p. 81")],
  "aburame:shokaichuu": [_mod("alcanceSensor", 20, "metros de raio por grupo; 1 grupo de 100 por Lidar com Animais; liberar livre, comandar padrão, sem chakra; retorno no início do 5º turno; não ataca", "LB p. 144-145")],
  "aburame:rinkaichuu": [_mod("danoFixo", "1 por rinkaichuu (grupo) que infectou, por turno", "1 grupo por Lidar com Animais; exclui Kidaichuu; transferência por contato (1 grupo/toque ou ataque)", "LB p. 146-147"),
    _mod("difResistencia", "7 + Lidar com Animais (Vigor)", "falha: atordoado 1 turno e fatigado até ser tratado", "LB p. 146-147")],
  "aburame:kikaiNinpou": [_mod("alcance", "10m + 2m por Lidar com Animais (médio)", "perícia-chave Lidar com Animais no lugar do Espírito", "LB p. 147-148"),
    _mod("chakra", "drena 1 por nível usado em contato; técnicas usam 1 kikaichuu por nível do poder", null, "LB p. 147-148")],
  "hyuuga:juuken": [_mod("danoBase", "(Destreza / 2) + dano de arma (1; Juuken 4: 2; 5: 3; 6: 4 máx.), letal", "postura com Byakugan ativo", "LB p. 159"),
    _mod("ignoraDureza", "metade da dureza de corpo passiva (máx. 2 ignorados)", null, "LB p. 159")],
  "uchiha:sharinganNv1": [_mod("chakra", 1, "ativar: ação parcial, contínua por cena, pode ativar na defesa", "LB p. 181"),
    _mod("precisaoDefesa", "Esquiva Perceptiva: Ler Movimento no lugar de Esquiva; Dif do atacante = 9 + precisão de LM (bônus de esquiva sim, de precisão em LM não)", null, "LB p. 181")],
  "senju:nittenSuishu": [_mod("alcance", "10m + 2m por Espírito (médio); concentração (Preparar)", "suprime o chakra bijuu no fim da rodada: Jinchuuriki desativado e inconsciente por 10 minutos", "LB p. 179")],
  "hozuki:afogar": [_mod("absorcao", 1, "bolha: dureza comum do poder; sufocamento com dano fixo = dano base comum do poder; qualquer dano à bolha liberta", "H1 p. 12-13")],
  "yuki:selosEspeciais": [_mod("precisaoTeste", "sem a penalidade de −3 de precisão em combate próximo (selos com 1 mão, sem teste de concentração)", "Golpear bloqueado/esquivado/antecipado: técnica padrão ofensiva à distância (CD, instantânea) como ação de movimento", "H1 p. 18")],
  "uchiha:nidanSharingan": [_mod("precisaoTeste", 2, "Prontidão contra Fintar (Visão Acelerada); +2 no teste de resistência contra genjutsu ocular", "LB p. 182"),
    _mod("alcance", 9, "metros, Olhar Hipnótico (genjutsu só com contato visual, sem selos)", "LB p. 182")],
  "uchiha:susanoo": [_mod("absorcao", "2x Espírito (incompleto) / 3x Espírito (completo), dureza zero; com absorção ≤10 restaura tudo com ação de movimento", "dano base das armas de chakra (completo) = nível de Espírito, 1 ataque/ação padrão", "LB p. 192"),
    _mod("chakra", 10, "custo de visão 2 + 1 por turno adicional; sustentada, sem selos", "LB p. 192")],
  // v3.41.0 (Onda 32) lote 22.
  "aburame:kikaichuuNv2": [_mod("precisaoTeste", "notar genjutsu com Lidar com Animais no lugar da perícia normal", "pré-requisito Lidar com Animais 10; maior controle dos insetos", "LB p. 144")],
  "akimichi:sanshokuNoGanyaku": [_mod("compartimentos", 1, "as três pílulas ocupam 1 compartimento; acesso gratuito ao Akimichi", "LB p. 155"),
    _mod("duracaoCondicao", "Controle de Caloria via pílula: contínua por 3 turnos (pegar/ingerir = parcial)", "vermelha: morte após 24h sem tratamento/teste de Vigor; Vigor 16 dispensa teste p/ consciente", "LB p. 155")],
  "hyuuga:tenketsuByakugan": [_mod("difResistencia", "7 + 2x nível de Juuken (Vigor)", "acerto de Juuken básico com Byakugan ativo; Bloqueio desarmado não evita (exceto outro Tenketsu)", "LB p. 158-159"),
    _mod("chakra", "falha: 1 tenketsu selado, alvo perde 2 de chakra (recupera após noite de descanso)", null, "LB p. 158-159")],
  "inuzuka:companheiroAnimal": [_mod("precisaoTeste", "companheiro: −2 níveis em atributos/habilidades/perícias (mín. 0), ficha igual à do personagem", "Pequeno; Médio com Lidar 10, Grande e fala com Lidar 14; +1 animal em Lidar 16 e 18 (capangas)", "LB p. 163-164")],
  "senju:golem": [_mod("vitalidade", "metade da Vitalidade do usuário; Força = nível de Espírito; dureza zero; tamanho imenso (Nv 10 colossal)", "concentração p/ controlar, 1 golem/cena; curar metade da Vit total: movimento + metade do custo", "LB p. 177")],
  "uchiha:sandanSharingan": [_mod("alcance", 9, "metros, Reverter Ilusão pelo Olhar Hipnótico (padrão, Percepção no lugar de Inteligência, mesmo chakra da ilusão)", "Visão Acelerada Maior; Superar Técnica sem penalidade de precisão", "LB p. 182")],
  "uchiha:mangekyouSharingan": [_mod("mangekyouSharingan", "10 Pontos de Visão (ambos os olhos); ofuscado 1 com 7, 2 com 4, 3 com 1 ponto", "técnicas nível de poder 10 p/ dificuldade; sem meta-aptidões/Técnica Acelerada", "LB p. 183")],
  "uchiha:kagutsuchi": [_mod("danoBase", "opcional: 2x nível de Katon usado (sem regras/bônus originais do efeito)", "Enton molda chamas do Amaterasu em efeito Katon; dano fixo contínuo do Amaterasu sem acumular", "LB p. 188"),
    _mod("chakra", "1 ponto de visão por uso do Enton (custo de visão 1)", null, "LB p. 188")],
  "uchiha:kamui": [_mod("chakra", 10, "ativação: ação livre, contínua, selos só p/ ativar", "LB p. 189"),
    _mod("alcance", 18, "metros, Expelir Objetos (padrão, 1 chakra/compartimento, 1 visão; máx. 10 compartimentos)", "Teletransporte: movimento, 1 chakra, 1 visão; Intangibilidade: padrão, 5 chakra, 2 visão", "LB p. 189")],
  "hoshigaki:ataqueDoCardume": [_mod("precisaoTeste", "1 teste de CC p/ os 8 tubarões, maior precisão dentre eles; sem dano", "completa de todas as criaturas; vítima sem Evadir/deslocamento na próxima defesa", "H1 p. 10")],
  "hozuki:cloneDeOleo": [_mod("danoBase", "explosão: dano comum do poder +2 (usuário imune via Suika); machado grande dano de arma +5", "cresce 1 categoria/rodada após se deslocar; explode no tamanho Imenso", "H1 p. 13-14"),
    _mod("vitalidadeClone", "3x nível de Espírito; acelerado; imune a dano armado/desarmado comum", "concentração; impede controlar outro clone", "H1 p. 13-14")],
  "kaguya:tessenkaNoMai": [_mod("danoBase", "Tsuru (chicote de coluna): dano de arma +4; Hana (lança): dano de arma +6", "duas armas pesadas simultâneas, nunca juntas no mesmo ataque; sem aptidões de manobra na Hana", "H1 p. 17"),
    _mod("alcance", 4, "metros, Tsuru (derrubar/desarmar/agarrar sem penalidade); Hana corpo a corpo 2m", "H1 p. 17")],
  // v3.42.0 (Onda 33) lote 23.
  "rinnegan:gedoNarakaMaior": [_mod("vitalidade", "3 por 1 de chakra (máx. igual ao Espírito), cura instantânea do corpo reanimado", "completa; concentração mantém o corpo e repete a cura por turno", "H1 p. 75")],
  "rinnegan:gedoCaminhoDaVida": [_mod("chakra", 1, "mínimo p/ devolver a vida (todos os mortos recentes pelo usuário ou 1 alvo), dando a própria vida; completa, sem testes", "H1 p. 75")],
  "bakuton:jiraikenExplosaoControlada": [_mod("danoBase", "nível do Poder + 1/2 Espírito + 2 (CC contra defesa de todos na área)", "cone ou linha de 1m por nível de Espírito; só Demolição de aptidão de técnica", "H2 p. 21"),
    _mod("difResistencia", "nível do Poder + 1/2 Espírito + 9", "custo de chakra = nível do Poder", "H2 p. 21")],
  "bukiSenmon:mestreDeManobras": [_mod("aptidoesManobra", 2, "aptidões de manobra à escolha por compra (só armado; Destreza preenche pré-requisito de atributo)", "pode comprar até 3 vezes, manobras diferentes", "H2 p. 23-24")],
  "daikiga:terraInsaciavel": [_mod("chakra", "drena 1/4 do Espírito de todos na Barreira Doton, no início do turno de cada alvo (pode ficar abaixo de zero)", "Barreira Nv 6 gratuita; CC no lugar de CD p/ prender, CC no lugar de LM+2 p/ defender; só Doton elemental", "H2 p. 31-32")],
  "jiongu:costuraDeMembros": [_mod("chakra", 3, "parcial: elimina toda condição de sangramento (si ou alvo), toque", "H2 p. 59"),
    _mod("chakra", 10, "restaurar membro amputado: cena (1 hora) + membro substituto compatível; em si, mesma cena/partes = padrão", "H2 p. 59")],
  "kibakuNendo:bocaDeMoldagem": [_mod("bombasArgila", "2x nível de Arte (+4 com Perito: Arte ou Perícia Inata: Arte, cumuláveis), ação completa", "1 compartimento de matéria-prima = 10 usos", "H2 p. 79-80")],
  "kibakuNendo:nendoBunshin": [_mod("chakra", 1, "por clone (+1 ou mais de argila); material/ponto de ativação Kibaku Nendo, exceto Algemar", "dissipado por qualquer poder Raiton sem explodir", "H2 p. 80")],
  "zetsu:elementosIrrestritos": [_mod("nivelPoder", 1, "gratuito nos cinco elementos básicos; Canhão de qualquer um com nível de Mokuton como efetivo", "sem limite de afinidade elemental (LB p. 89)", "H2 p. 134")],
  "hozuki:monstroDeAgua": [_mod("espiritoSubstituicao", 3, "bônus em Espírito na substituição dos testes de Força e no dano (Braço de Água)", "tamanho Enorme; pessoal, sustentada, água já existente", "H1 p. 13")],
  "shimura:uraShisoFuuinjutsu": [_mod("alcance", "esfera de 15m + 3m por nível de Espírito (implode após 1 rodada da ativação)", "sair: Agilidade/Prontidão Dif 8 + 2x nível do Poder; −2 sem saber a natureza do selo", "H2 p. 10-11"),
    _mod("chakra", 20, "criar o selo (ritual de 1 hora, permanente)", "H2 p. 10-11")],
  "hoshigakure:kujakuMyohoGenei": [_mod("chakra", -10, "por turno do espírito (chakra completo do usuário; some sem chakra ou no fim da cena)", "morrendo: volta como espírito após 2 turnos se morrer na cena; livre", "H2 p. 17-18")],
  // v3.43.0 (Onda 34) lote 24.
  "tensai:presaDePrata": [_mod("outrosPoderesElementais", "1 Domínio Elemental + Maestria p/ 1 dos cinco poderes elementais básicos, à escolha", "1 das 2 Aptidões Especiais do Tensai; Usar Arma: Espada de Chakra Branco; benefício só com pré-requisito atingido", "LB p. 155")],
  "rinnegan:chikushodo": [_mod("vitalidadeClone", "8 criaturas únicas (mín. Enorme), todas ao mesmo tempo como capangas; Kuchiyose grátis = nível do Rinne Ninpou", "Cachorro Quimera Vit 0 divide em 2 de tamanho −1 (mín. Médio), sem custo/ação", "H1 p. 69-71")],
  "rinnegan:gedoCaminhosMaiores": [_mod("chakra", 10, "Chibaku Tensei: completa, bola a 75m, atrai em 100m, concentração, tamanho +1/turno até Incrível", "Deva Maior Repelir: completa, custo e parâmetros dobrados", "H1 p. 74-75"),
    _mod("difResistencia", "11 + CD do usuário (sem Esquiva/Antecipar/Bloqueio); queda: Agilidade/Prontidão Dif 27 ou 40 dano fixo em 100m", "absorção esfera 5x Espírito / planetoide 10x Espírito, dureza zero", "H1 p. 74-75")],
  "gorudogumo:kyodaigumo": [_mod("vitalidadeClone", "Chuva de Aranhas: 4 grupos de 10, 1 Vit cada, dano NC −3, alvo flanqueado", "padrão da Kyodaigumo + movimento do invocador; até tamanho Imenso", "H2 p. 36-37")],
  "jashin:ritualDeConexao": [_mod("critico", "resultado 13 nos dados obtém sangue (dano grau 3, sem sangramento); margem 13 → sangue com 12", "Ritual Rápido com Técnica Acelerada: movimento logo após o golpe, sem ataque livre", "H2 p. 44-45")],
  "jingokuon:osekkai": [_mod("alcance", 10, "metros; concentração, sem selos; custo de chakra não consta no livro", "H2 p. 52")],
  "jiongu:tentaculoDeFios": [_mod("danoBase", "ataque corporal com dano de arma +3 (esmagamento); Acuidade aplica, manobra não", "fintar/agarrar/derrubar/empurrar sem penalidade; apertar 1x/turno: dano fixo = Força", "H2 p. 59-61"),
    _mod("dureza", "2 + Ocultismo", "alcance 10m + 1m/Ocultismo (terra: metade, 5m + 0,5m/Ocultismo); custo 1/2 Ocultismo p/ cima", "H2 p. 59-61")],
  "souma:soumaNoKouNv3": [_mod("difResistencia", "9 + Vigor do Parasita (Vigor, todo início de turno do Parasita); falha perde Vit = Vigor do Parasita", "custo 1/2 Vigor do Hospedeiro (do Parasita); 1 uso/cena, erro não gasta", "H2 p. 129-130")],
  "senju:mokujoheki": [_mod("absorcao", "barreira de metade do tamanho comum do poder (muro/semicírculo), regras da Barreira Ninpou", "movimento; defensiva exige Ler Movimento; destruída, excedente no usuário", "LB p. 179")],
  "uchiha:eienNoMangekyouSharingan": [_mod("difResistencia", "Medicina Dif 28 p/ transplantar (2 dados em hospital equipado); falha destrói e cega", "24h de repouso; sem Perdendo a Visão nem pontos de visão; só PdM", "LB p. 184")],
  "hoshigaki:kuchiyoseTubarao": [_mod("vitalidadeClone", "até 8 tubarões ao mesmo tempo no nível mais alto, capangas, tamanho máx. Grande", "Inteligência zero: falha automática; falham HC exceto Ataque do Cardume", "H1 p. 9-10")],
  "shimura:zekkaKonzetsuNoJutsu": [_mod("duracaoCondicao", "paralisado 1 minuto e sem falar ao tentar revelar a informação assegurada", "permanente até a morte do Shimura; remoção 1h, Fuuinjutsu 8+, Ocultismo Dif 30 (falha: morte)", "H2 p. 9")],
  // v3.44.0 (Onda 35) lote 25.
  "senninka:senninkaNivel1": [_mod("forca", 4, "bônus de 1 chakra (máx. 1 bônus/nível, até 4; não acumula com Dano Base +2)", "H1 p. 79-81"),
    _mod("chakra", "1 por nível liberado + 1 por bônus; cada nível = 25% (100% no Nv 4); até metade parcial, acima movimento", null, "H1 p. 79-81")],
  "jashin:usarArmasDeJashin": [_mod("danoBase", 1, "Lança Retrátil (crítico 14-15-16, dureza 20, 1 item/1 comp.; Sucção de Sangue: 1 nível de sangramento em grau 3)", "H2 p. 43-44")],
  "jashin:combatenteSadico": [_mod("aptidoesManobra", "1 de 2 técnicas ao comprar (Bastião Insano ou Avanço Ofensivo); 2ª compra com Ocultismo 16 pega a outra", null, "H2 p. 45")],
  "akimichi:baikaNinpou": [_mod("nivelPoder", "técnicas Nv 1-4 (Baika, Nikudan Sensha, Bunbun Baika, Choudan Bakugeki); do Nv 4 itens/armas crescem junto (dano inalterado)", null, "LB p. 151")],
  "inuzuka:shikakyu": [_mod("nivelPoder", "técnicas Nv 1, 2, 3, 5, 6, 7 e 8 (sem técnica de Nv 4 no livro)", null, "LB p. 165")],
  "senju:senpouShinSusenju": [_mod("chakra", 5, "Chakra Senjutsu p/ Golem Nv 10 virar incrível + Flechas Nv 9 com Maximizar; só PdM, Modo Eremita ativo", "LB p. 179")],
  "uchiha:mimicaSharingan": [_mod("chakra", 0, "copiar/anular/memorizar (Anular paga o custo da técnica copiada); completa p/ analisar", "LB p. 185"),
    _mod("duracaoCondicao", "técnica copiada reutilizável por 1 semana; máx. 1 por 4 de Inteligência (teto 5)", null, "LB p. 185")],
  "shimura:jigoJubakuNoIn": [_mod("difResistencia", "9 + 2x nível do Poder (Espírito, padrão p/ se libertar; −1 cumulativo/turno)", "ativar é livre; paralisado enquanto sustentado", "H2 p. 10")],
  "sanbiSuiton:sangoshou": [_mod("difResistencia", "9 + 2x nível do poder (Força, início do turno a partir do 2º); corais Absorção 1, dureza 2x nível", "Nv 6 impedido; Nv 10 indefeso se não se livrar até o fim do 2º turno", "GAS p. 101-102"),
    _mod("chakra", 4, "padrão, toque, sem dano; lento e debilitado pelo resto da cena", "GAS p. 101-102")],
  "sanbiSuiton:espelhoAgua": [_mod("chakra", "custo da técnica anulada, mín. 3 (Anular Técnica: CC/toque/projétil/linha, qualquer nível/dano)", null, "GAS p. 101-102")],
  "yonbiYouton:mantoLava": [_mod("chakra", 5, "ativação, movimento, sustentada; ataque com lava custa o nível usado; Nv 8 dano indireto grau 2", "GAS p. 102-103")],
  "rokubiSuiton:bolhaTinta": [_mod("duracaoCondicao", "cego por 1 turno; 2ª vez na cena o alvo tem sucesso automático p/ evitar", "Nv 5: máx. 1 alvo por 2 níveis, alvos a até 4m entre si", "GAS p. 106-107")],
  // v3.45.0 (Onda 36) lote 26.
  // restam 3 sem número (Desarme, Instinto, Jashinista).
  "tensai:maximizar": [_mod("nivelPoder", "Potencializar com todos os benefícios ao mesmo tempo no poder escolhido (Mokuton ou Suiton); pré-req. Espírito ou Inteligência 15 + Potencializar; 1 das 2 Aptidões Especiais do Tensai", null, "LB p. 175")],
  "senju:maximizar": [_mod("nivelPoder", "Potencializar com todos os benefícios ao mesmo tempo no poder escolhido (Mokuton ou Suiton); pré-req. Espírito ou Inteligência 15 + Potencializar", null, "LB p. 175")],
  "nintaijutsu:nintaijutsuPoder": [_mod("danoBase", "nível usado + 1/2 Força (cima); efeito com dano específico usa o dele", "só efeitos do poder; sem aptidão de técnica/combate (Força Bruta aceita manobra)", "H1 p. 61-62"),
    _mod("difResistencia", "7 + nível usado + 1/2 Força (cima)", "avanço rápido: mínimo 10m, ação completa, sem curva/desvio", "H1 p. 61-62")],
  "nintaijutsu:forcaBruta": [_mod("chakra", 0, "efeito Nv 1, padrão; benefícios de Punho de Ferro (sem dano comum); aceita bônus de dano e aptidão de manobra", "H1 p. 62")],
  "bukiSenmon:usarArmaArsenal": [_mod("aptidoesManobra", "proficiência com todas as armas marciais; pré-req. Destreza 8 (atributo da arma ainda exigido sem penalidade)", null, "H2 p. 22")],
  "gorudogumo:kumoSauseiTekunikku": [_mod("chakra", 0, "criar Kousen natural (parcial, permanente); usar exige Usar Arma e segue Kousen normal (LB p. 132); com flechas o alcance não reduz", "pré-req. Kumo Ninpou 1", "H2 p. 37-38")],
  "mei:futtonSufocante": [_mod("difResistencia", "regras do Domínio de Fogo (LB p. 73) só nos efeitos Futton; pré-req. Futton 5", null, "H2 p. 109")],
  "aburame:mushiKame": [_mod("absorcao", "regras do efeito Barreira (Ninpou); movimento, alcance comum; pré-req. Kikaichuu + Kikai Ninpou 3 (Barreira)", null, "LB p. 149")],
  "aburame:mushidama": [_mod("danoBase", "regras do Sopro Destrutivo (Ninpou) + drena chakra; padrão, alcance comum; pré-req. Kikaichuu + Kikai Ninpou 4", null, "LB p. 150")],
  "senju:transmissor": [_mod("sensorDeChakra", "efeito Nv 2: clone vira sementes rastreadoras; regras de Sensor só p/ quem carrega a semente; parcial, toque, contínua", "pré-req. Clone (Moku Bunshin)", "LB p. 176")],
  "senju:aikagi": [_mod("chakra", 1, "padrão, pessoal, instantânea; chave de madeira moldada na fechadura; pré-req. Mokuton 1 (Criação Livre)", "LB p. 178")],
  "senju:daijurin": [_mod("danoBase", "regras do efeito Raio; padrão, alcance comum, linha sem contornar cobertura; pré-req. Mokuton 2 (Raio)", null, "LB p. 178")],
  "senju:mokujin": [_mod("vitalidadeClone", "regras do efeito Golem; padrão, pessoal, contínua; pré-req. Mokuton 7 (Golem)", null, "LB p. 179")],
  "senju:soushinki": [_mod("chakra", 2, "parcial, toque, contínua; sementes rastreadoras, regras de Sensor; pré-req. Clone + Mokuton 2 (Transmissor)", "LB p. 180")],
  "uzumaki:kaguraShingan": [_mod("sensorDeChakra", "corresponde a Sensor (LB p. 273): localização exata, ignora erro de camuflagem", null, "LB p. 193; LB p. 273")],
  "yotsuki:laminaDaLua": [_mod("aptidoesManobra", "Acuidade + Domínio do Raio + Usar Arma (todas as espadas marciais); 1 das 2 Especiais do Tensai; benefícios só com pré-req. de compra atingidos", null, "H1 p. 18")],
  "yonbiYouton:vulcao": [_mod("areaEfeito", "até 6 círculos de 10m de diâmetro; completa, Nv 10, regras de Meteoros (Katon, LB p. 108); 1 teste de acerto", "com Tremor Nv 4 junto como livre (paga custo); alvo tem 2 defesas separadas", "GAS p. 102-103")],
  "gobiFutton:ebulicao": [_mod("difResistencia", "8 + 2x nível usado (Agilidade/Prontidão, sem acerto; impedido/sem deslocamento não testa); área 2m", "Ebulição 2 (Nv 4): Dif +1, dano base +2, nível mín. usado 4", "GAS p. 103-105"),
    _mod("danoBase", "2 por nível usado (2 dados p/ grau)", null, "GAS p. 103-105"),
    _mod("chakra", "nível usado (mín. 2, máx. nível do poder)", null, "GAS p. 103-105")],
  "gobiFutton:aceleracaoVapor": [_mod("acelerado", "considerado acelerado, sem penalidade de armadura pesada; parcial, 3 chakra, sustentada", "Aceleração-Vapor 2 (Nv 8): Agilidade +3 (testes e deslocamento)", "GAS p. 103-105")],
  "gobiFutton:forcaVapor": [_mod("forca", 4, "testes de atributo e dano desarmado; parcial, sustentada, custo 4 (Nv 5)", "Nv 7: +5/custo 5; Nv 9: +6/custo 6; Nv 10: +8/custo 7; com Aceleração-Vapor usa/sustenta junto como livre", "GAS p. 103-105")],
  "rokubiSuiton:soproAcido": [_mod("danoBase", "dano comum do poder, cone, alcance comum; regras/evoluções do Sopro Destrutivo (Ninpou); Nv 4", null, "GAS p. 106-107")],
  "rokubiSuiton:bolhaSufocante": [_mod("danoFixo", "dano comum do poder (sufocamento, contínua, toque); liberta causando qualquer dano à bolha (dureza comum do poder); Nv 5", null, "GAS p. 106-107")],
  "rokubiSuiton:bolhaFlutuante": [_mod("deslocamento", "10m + 1m por nível do poder; até 2 pessoas, Voo = Espírito, dobro da dureza padrão; completa, 3 chakra, concentração", "pré-req. Barreira Nv 6; atacar de dentro destrói a bolha", "GAS p. 106-107")]
});

/** Efeito restrito de EFEITOS_HIJUTSU/EFEITOS_CLA (catálogo central). */
function descritorEfeitoRestrito(origemTipo, origem, e) {
  const excecao = excecaoSuperficie(e.id, origem.id);
  const modo = excecao?.superficie ? null : (MODOS_POR_ID.get(e.id) ?? null);
  const superficie = excecao?.superficie ?? (modo ? "modo"
    : categoriaAcaoDe(e.acao) === "reacao" ? "reacao"
    : e.acao === "Aptidão" ? "passiva"
    : e.acao === "Poder" || e.acao === "Item" ? "controle"
    : "acao");
  const categoriaAcao = excecao?.categoriaAcao ?? categoriaAcaoDe(e.acao);
  // Onda 84: sub-efeitos PK têm custos próprios — o mínimo não é o
  // custo do efeito (Explosão Final 0, Voo Rápido 1). Um sub só:
  // pk direto; vários: pk null + fórmula/subCustos, proposta cobra
  // só com subId. Fórmula de nível vem da tabela fonte única.
  const subsPk = Array.isArray(e.custosPk) ? e.custosPk : [];
  const formula = CUSTO_FORMULA_EFEITO[e.id]
    ?? (subsPk.length > 1
      ? `sub-efeitos PK: ${subsPk.map((c) => `${c.nome} ${c.custoPk} PK`).join(", ")}`
      : null);
  const custo = custoBase({
    acao: categoriaAcao, chakra: e.custoChakra ?? null,
    vitalidade: e.custoVitalidade ?? null,
    pk: subsPk.length === 1 ? subsPk[0].custoPk : null,
    formula, subCustos: subsPk.length > 1 ? subsPk : null
  });
  const fechado = superficie === "modo"
    || (superficie === "acao" && custo.conhecido && !custo.subCustos);
  return descritor({
    snsId: `sns.efeito-restrito.${origemTipo}-${origem.id}.${e.id}`,
    nome: e.nome, classe: "efeito-restrito",
    origem: { tipo: origemTipo, id: origem.id, nome: origem.nome },
    superficie, categoriaAcao, categoriasAcao: categoriasAcaoDe(e.acao),
    subgrupoAcao: "poder",
    subgrupoModo: modo ? grupoDoModo(e.id) : "aptidao",
    custo, nivel: e.nivel ?? null,
    nivelMinPoder: e.acao === "Aptidão" ? null : (e.nivel ?? null),
    nivelMax: e.acao === "Aptidão" ? null : (e.nivel != null ? 10 : null),
    tiers: e.nivel != null ? [{ tier: 0, nivel: e.nivel }] : [],
    predicados: [
      { tipo: "origem", origemTipo, origemId: origem.id },
      ...(e.acao === "Aptidão" ? [{ tipo: "aptidaoRestritaCompraavel" }] : [])
    ],
    modificadores: MODIFICADORES_RESTRITOS[`${origem.id}:${e.id}`] ?? [],
    executor: fechado ? "fechado" : "assistido",
    executorDetalhe: superficie === "passiva" ? "passiva-texto" : superficie,
    contextoMesa: true,
    fonte: e.fonte ?? origem.fonte,
    // Onda 127: passiva c/ custo = ativação no texto, sem botão.
    nota: excecao?.nota || (superficie === "passiva"
      && typeof e.custoChakra === "number" && e.custoChakra > 0
      ? `Custo de uso ${e.custoChakra} de chakra é da ativação descrita no texto (${e.fonte ?? origem.fonte}); sem botão próprio — mesa aplica.`
      : "")
  });
}

function descritoresRestritos() {
  const out = [];
  const vistos = new Set(); // (origemId, efeitoId) p/ não duplicar Bijuu
  for (const h of HIJUTSU_DETALHES) {
    if (h.id !== "magen") out.push(descritor({
      snsId: `sns.hijutsu.${h.id}`, nome: h.nome, classe: "hijutsu",
      origem: { tipo: "hijutsu", id: h.id, nome: h.nome },
      superficie: "controle", subgrupoAcao: "hijutsu",
      predicados: [{ tipo: "umHijutsu" }, ...(h.tipo ? [{ tipo: "tipoHijutsu", valor: h.tipo }] : [])],
      executor: "assistido", executorDetalhe: "gate",
      contextoMesa: true, fonte: h.fonte, nota: h.todo ?? ""
    }));
    for (const e of EFEITOS_HIJUTSU[h.id] ?? []) {
      vistos.add(`${h.id}:${e.id}`);
      out.push(descritorEfeitoRestrito("hijutsu", h, e));
    }
  }
  for (const c of CLAS) {
    out.push(descritor({
      snsId: `sns.cla.${c.id}`, nome: `Clã ${c.nome}`, classe: "cla",
      origem: { tipo: "cla", id: c.id, nome: c.nome },
      superficie: "controle", subgrupoAcao: "cla",
      predicados: [{ tipo: "claOuHijutsu" }],
      executor: "assistido", executorDetalhe: "gate",
      contextoMesa: true, fonte: c.fonte
    }));
    for (const e of EFEITOS_CLA[c.id] ?? [])
      out.push(descritorEfeitoRestrito("cla", c, e));
  }
  // Poderes de Bijuu (GAS p. 99–108): container + efeitos ainda não
  // catalogados em EFEITOS_HIJUTSU (Nekozume já está lá).
  for (const p of PODERES_BIJUU) {
    out.push(descritor({
      snsId: `sns.poder.${p.id}`, nome: p.nome, classe: "poder",
      origem: { tipo: "bijuu", id: p.id, nome: p.nome },
      superficie: "controle", subgrupoAcao: "poder",
      predicados: [{ tipo: "bijuu", bijuu: p.bijuu ?? null }],
      executor: "assistido", executorDetalhe: "controle-escolha",
      contextoMesa: true, fonte: p.fonte, nota: p.todo ?? ""
    }));
    for (const e of p.efeitos ?? []) {
      if (vistos.has(`${p.id}:${e.id}`)) continue;
      const categoriaAcao = categoriaAcaoDe(e.acao);
      out.push(descritor({
        snsId: `sns.efeito-restrito.hijutsu-${p.id}.${e.id}`, nome: e.nome,
        classe: "efeito-restrito",
        origem: { tipo: "hijutsu", id: p.id, nome: p.nome },
        superficie: "acao", categoriaAcao,
        categoriasAcao: categoriasAcaoDe(e.acao), subgrupoAcao: "poder",
        custo: custoBase({ acao: categoriaAcao, chakra: e.custoChakra ?? null,
          formula: CUSTO_FORMULA_EFEITO[e.id] ?? null }),
        nivel: e.nivelMin ?? null, nivelMinPoder: e.nivelMin ?? null, nivelMax: 10,
        tiers: e.nivelMin != null ? [{ tier: 0, nivel: e.nivelMin }] : [],
        predicados: [{ tipo: "origem", origemTipo: "hijutsu", origemId: p.id }],
        // v3.44.0 (Onda 35): sem isto o breakdown nunca via os
        // modificadores dos efeitos Bijuu (lote 25).
        modificadores: MODIFICADORES_RESTRITOS[`${p.id}:${e.id}`] ?? [],
        executor: typeof e.custoChakra === "number" || CUSTO_FORMULA_EFEITO[e.id]
          ? "fechado" : "assistido",
        contextoMesa: true, fonte: p.fonte
      }));
    }
  }
  return out;
}

// Onda 75: modos fechados que só marcam parte do efeito — nota
// honesta do que é sistema × mesa (executor segue fechado com mesa).
const NOTAS_MODO_ONDA75 = congelar({
  modoChou: "Fechado com mesa: custo em Vitalidade do nível escolhido (Verde 3/Amarelo 5/Vermelho 7, 1×/cena cada) e penalidade da Resiliência são do sistema; bônus de Força/chakra de cada nível não constam em número no repo — mesa aplica (LB p. 154).",
  juuinka: "Fechado com mesa: custo em Vitalidade (Ichi 8/Ni 4) e fatigado ao desligar são do sistema; os 2 bônus escolhidos na criação não estão guardados — mesa aplica (H1 p. 54–56).",
  shikigamiNoMai: "Fechado com mesa: Pontos Kami (máx. 3× Espírito/Arte), Revitalização e perda dos PK ao desligar são do sistema; dano indo p/ PK em vez de Vitalidade (fogo dobra) é escolha da mesa no dano (H1 p. 57–61).",
  baika: "Fechado com mesa: custo por tamanho e tamanho efetivo são do sistema (dono único do débito; efeito Baika no Jutsu roteia p/ cá).",
  hachimon: "Fechado com mesa: dano em Vitalidade do portão e duração são do sistema (dono único; efeitos dos portões roteiam p/ cá)."
});

/** Modos sem aptidão/efeito próprio (toggle é a parte fechada). */
function descritoresModosSoltos(jaCobertos) {
  const out = [];
  for (const m of MODOS) {
    if (jaCobertos.has(m.id)) continue;
    // Onda 67: modo-referência (Jinchuuriki) não é toggle genérico
    // — ativarModo não implementa e os modos Bijuu vivem na seção
    // própria do HUD/ficha. Descritor de controle, sem botão morto.
    const referencia = !!m.referencia;
    out.push(descritor({
      snsId: `sns.modo.${m.id}`, nome: m.nome, classe: "modo",
      origem: { tipo: m.tipo === "poder" ? "poder" : "aptidao", id: m.id, nome: m.nome },
      superficie: referencia ? "controle" : "modo",
      subgrupoModo: grupoDoModo(m.id), subgrupoAcao: referencia ? "jinchuuriki" : null,
      custo: custoBase({ formula: m.custo ? `texto: ${m.custo}` : null }),
      predicados: [{ tipo: referencia ? "secaoPropria" : "modoToggle" }],
      executor: referencia ? "assistido" : "fechado",
      executorDetalhe: referencia ? "controle" : "modo",
      contextoMesa: true, fonte: m.fonte,
      nota: referencia ? "Modos Bijuu na seção Jinchuuriki do HUD/ficha (H1 p. 22–52)."
        : (NOTAS_MODO_ONDA75[m.id] ?? "")
    }));
  }
  return out;
}

function construirDescritores() {
  const base = [
    ...descritoresAptidoes(), ...descritoresPoderesComuns(), ...descritoresRestritos()
  ];
  // Container (hijutsu/clã/poder) não cobre o modo: Hachimon,
  // Juuinka e Jinchuuriki têm toggle próprio além do container.
  const cobertos = new Set(base
    .filter((d) => ["aptidao", "efeito", "efeito-restrito", "basico"].includes(d.classe))
    .map((d) => d.snsId.split(".").pop()));
  // Yamata/Sharingan/Byakugan vivem como efeito restrito; manobras e
  // Shunjutsu/Combate Defensivo como aptidão — modo não duplica ação.
  return congelar([...base, ...descritoresModosSoltos(cobertos)]);
}

export const DESCRITORES = construirDescritores();
export const INDICE_POR_SNS_ID = congelar(new Map(DESCRITORES.map((d) => [d.snsId, d])));
export const INDICE_POR_ACTION_ID = congelar(new Map(DESCRITORES.map((d) => [d.actionId, d])));
export const descritorPorSnsId = (id) => INDICE_POR_SNS_ID.get(id) ?? null;
export const descritorPorActionId = (id) => INDICE_POR_ACTION_ID.get(id) ?? null;
/** Apresentação de efeito (fonte única HUD/ficha): descritor manda;
 * botão só p/ ação executável; reação/defesa/modo/passiva/controle
 * são chip plano de informação com o rótulo real (reação nunca vira
 * "Controle", modo nunca vira "Passiva"). Sem descritor, o texto de
 * ação do catálogo/manual é o fallback (item manual). `modoDono`:
 * Baika/portões têm dono na aba Modos mesmo com superfície ação. */
const ROTULO_SUPERFICIE = { passiva: "Passiva", modo: "Modo",
  defesa: "Defesa", reacao: "Reação", controle: "Controle" };
export function apresentacaoEfeito(snsId, { acao = "", modoDono = false } = {}) {
  const d = typeof snsId === "string" && snsId.trim()
    ? descritorPorSnsId(snsId.trim()) : null;
  if (modoDono) return { tipoSuperficie: "modo", rolavel: false, rotuloChip: "Modo" };
  if (d) {
    const tipo = d.tipoSuperficie;
    return tipo === "acao" && !d.foraDoHud
      ? { tipoSuperficie: tipo, rolavel: true, rotuloChip: "" }
      : { tipoSuperficie: tipo, rolavel: false,
          rotuloChip: ROTULO_SUPERFICIE[tipo] ?? "Controle" };
  }
  const texto = typeof acao === "string" ? acao.trim() : "";
  if (texto === "Aptidão") return { tipoSuperficie: "passiva", rolavel: false, rotuloChip: "Passiva" };
  if (texto === "Reação") return { tipoSuperficie: "reacao", rolavel: false, rotuloChip: "Reação" };
  if (["Poder", "Ver Texto", "Item", ""].includes(texto))
    return { tipoSuperficie: "controle", rolavel: false, rotuloChip: "Controle" };
  return { tipoSuperficie: "acao", rolavel: true, rotuloChip: "" };
}
const _ORDEM_DESCRITOR = new Map(DESCRITORES.map((d, i) => [d.snsId, i]));
const _POR_CLASSE_E_EFEITO = new Map();
const _RESTRITOS_POR_ORIGEM = new Map();
for (const d of DESCRITORES) {
  if (d.classe !== "efeito" && d.classe !== "efeito-restrito") continue;
  const chave = `${d.classe}:${d.snsId.split(".").pop()}`;
  if (!_POR_CLASSE_E_EFEITO.has(chave)) _POR_CLASSE_E_EFEITO.set(chave, []);
  _POR_CLASSE_E_EFEITO.get(chave).push(d);
  if (d.classe === "efeito-restrito" && d.origem) {
    const origem = `${d.origem.tipo}:${d.origem.id}`;
    if (!_RESTRITOS_POR_ORIGEM.has(origem)) _RESTRITOS_POR_ORIGEM.set(origem, []);
    _RESTRITOS_POR_ORIGEM.get(origem).push(d);
  }
}
const _unicoPorClasseEEfeito = (classe, efeitoId) => {
  const achados = _POR_CLASSE_E_EFEITO.get(`${classe}:${tx(efeitoId)}`) ?? [];
  return achados.length === 1 ? achados[0] : null;
};

/** Valida descritores; retorna problemas (vazio = íntegro). */
export function validarDescritores(descritores = DESCRITORES) {
  const problemas = [], problema = (...m) => problemas.push(...m);
  if (!Array.isArray(descritores)) return ["descritores nao-array"];
  const sns = new Set(), acoes = new Set();
  for (const d of descritores) {
    if (!d || typeof d !== "object") { problema("descritor nao-objeto"); continue; }
    if (!txt(d.snsId) || !txt(d.actionId)) { problema("snsId/actionId invalido"); continue; }
    if (!d.snsId || sns.has(d.snsId)) problema(`snsId duplicado/ausente: ${d.snsId}`);
    sns.add(d.snsId);
    if (!d.actionId || acoes.has(d.actionId)) problema(`actionId duplicado/ausente: ${d.actionId}`);
    acoes.add(d.actionId);
    if (!SUPERFICIES.includes(d.tipoSuperficie)) problema(`${d.snsId}: superficie invalida ${tx(d.tipoSuperficie)}`);
    if (!EXECUTORES.includes(d.executor)) problema(`${d.snsId}: executor invalido ${tx(d.executor)}`);
    if (!d.fonte) problema(`${d.snsId}: sem fonte (livro+pagina)`);
    else if (!txt(d.fonte) || !/p\./.test(d.fonte)) problema(`${d.snsId}: fonte sem pagina (${tx(d.fonte)})`);
    if (d.tipoSuperficie === "passiva" && d.grupoHud) problema(`${d.snsId}: passiva com botao no HUD`);
    if (d.tipoSuperficie === "passiva" && custoValido(d.custo?.chakra) > 0 && !textoTrim(d.nota)) problema(`${d.snsId}: passiva com custo de uso sem nota`);
    if (d.tipoSuperficie === "modo" && d.grupoHud !== "modos" && !d.foraDoHud)
      problema(`${d.snsId}: modo fora da aba Modos`);
    if (Number.isInteger(d.nivel) && Number.isInteger(d.nivelMax) && d.nivel > d.nivelMax) problema(`${d.snsId}: nivel acima do maximo`);
    if (d.categoriaAcao && !CATEGORIAS_ACAO.includes(d.categoriaAcao))
      problema(`${d.snsId}: categoriaAcao invalida ${tx(d.categoriaAcao)}`);
    // Onda 84: alternativa guardada e coerente com a principal;
    // nível homônimo separado; aptidão com custo de uso fora de
    // ação/modo (reação consistente fora) exige nota de mesa.
    if (d.categoriasAcao != null && !Array.isArray(d.categoriasAcao))
      problema(`${d.snsId}: categoriasAcao nao-array`);
    if (listaOu(d.categoriasAcao).some((c) => !CATEGORIAS_ACAO.includes(c)))
      problema(`${d.snsId}: categoriasAcao invalida ${listaOu(d.categoriasAcao).map(tx)}`);
    if (d.categoriaAcao && listaOu(d.categoriasAcao).length
      && !d.categoriasAcao.includes(d.categoriaAcao))
      problema(`${d.snsId}: categoriaAcao fora de categoriasAcao`);
    if (d.classe === "aptidao" && d.nivelMinPoder != null)
      problema(`${d.snsId}: aptidao com nivelMinPoder (nivel e tier)`);
    if (d.classe === "aptidao" && d.categoriaAcao
      && !["acao", "modo"].includes(d.tipoSuperficie)
      && !(d.tipoSuperficie === "reacao" && d.categoriaAcao === "reacao")
      && !textoTrim(d.nota))
      problema(`${d.snsId}: aptidao custo-uso fora de acao/modo sem nota`);
    // Onda 67: ação sem categoria só com exceção catalogada
    // (nota "categoria não consta") ou fora do HUD por decisão.
    if (d.tipoSuperficie === "acao" && !d.categoriaAcao && !d.foraDoHud
      && !textoTrim(d.nota).includes("categoria não consta"))
      problema(`${d.snsId}: acao sem categoria e sem excecao catalogada`);
    if (d.tiers != null && !Array.isArray(d.tiers))
      problema(`${d.snsId}: tiers nao-array`);
    const niveis = listaOu(d.tiers).map((t) => (Number.isFinite(t?.nivel) ? t.nivel : NaN));
    if (niveis.some((n) => !Number.isFinite(n))) problema(`${d.snsId}: tier nivel invalido`);
    if (niveis.some((n, i) => i && n <= niveis[i - 1]))
      problema(`${d.snsId}: tiers nao crescentes`);
    if (Number.isInteger(d.nivelMax) && niveis.some((n) => n > d.nivelMax)) problema(`${d.snsId}: tier acima do nivelMax`);
    if (d.classe === "aptidao" && Number.isInteger(d.nivel) && niveis.some((n) => n < d.nivel)) problema(`${d.snsId}: tier abaixo do nivel do item`);
    if (d.executor === "assistido" && !d.contextoMesa)
      problema(`${d.snsId}: assistido sem contextoMesa`);
    // Onda 75: fechado fora do HUD / custo desconhecido sem nota
    // escondia o limite da automação atrás do rótulo "fechado".
    if (d.executor === "fechado" && d.foraDoHud && !textoTrim(d.nota))
      problema(`${d.snsId}: fechado fora do HUD sem nota`);
    if (d.executor === "fechado" && !d.custo?.conhecido && !textoTrim(d.nota))
      problema(`${d.snsId}: fechado com custo desconhecido sem nota`);
    // Onda 94: custo/nível inválido cunhava delta negativo/Infinity.
    for (const campo of ["nivel", "nivelMinPoder", "nivelMax"])
      if (d[campo] != null && (!Number.isInteger(d[campo]) || d[campo] < 1 || d[campo] > 10))
        problema(`${d.snsId}: ${campo} fora de inteiro 1-10 (${tx(d[campo])})`);
    for (const campo of ["chakra", "vitalidade", "pk", "pp"])
      if (d.custo?.[campo] != null && custoValido(d.custo[campo]) === null)
        problema(`${d.snsId}: custo ${campo} invalido (${tx(d.custo[campo])})`);
    if (d.custo?.subCustos != null && (!Array.isArray(d.custo.subCustos)
      || d.custo.subCustos.some((sc) => custoValido(sc?.custoPk) === null)))
      problema(`${d.snsId}: custo subCustos invalido`);
    if (!textoTrim(d.nome) || typeof d.contextoMesa !== "boolean" || !txt(d.origem?.tipo)
      || !txt(d.origem?.id) || [d.classe, d.grupoHud, d.subgrupoHud, d.foraDoHud,
        d.limite, d.custo?.formula].some((v) => v != null && !txt(v)))
      problema(`${d.snsId}: campo texto/contexto invalido`);
    problema(...validarModificadores([d]));
  }
  // Onda 67: dois modos com o mesmo nome = botão duplicado no HUD
  // (Desarme Agressivo aptidão × samurai era o caso).
  const modosPorNome = new Map();
  const nomeNorm = (n) => (txt(n) ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  for (const d of descritores) {
    if (d?.tipoSuperficie !== "modo") continue;
    const chave = nomeNorm(d.nome);
    if (modosPorNome.has(chave))
      problema(`${d.snsId}: modo duplicado por nome "${tx(d.nome)}" (também ${modosPorNome.get(chave)})`);
    else modosPorNome.set(chave, d.snsId);
  }
  return problemas;
}

/** Matriz de cobertura: contagens + exceções catalogadas. */
export function matrizCobertura(brutos = DESCRITORES) {
  const descritores = listaOu(brutos).filter((d) => d && typeof d === "object");
  const conta = (fn) => { const m = np();
    for (const d of descritores) { const k = txt(fn(d)) ?? "null"; m[k] = (m[k] ?? 0) + 1; } return m; };
  return { total: descritores.length, porClasse: conta((d) => d.classe),
    porOrigemTipo: conta((d) => d.origem?.tipo), porSuperficie: conta((d) => d.tipoSuperficie),
    porExecutor: conta((d) => d.executor),
    // Onda 75: 3 faixas honestas (porExecutor.fechado preservado).
    porFaixa: {
      fechadoSemMesa: descritores.filter((d) => d.executor === "fechado" && !d.contextoMesa).length,
      fechadoComMesa: descritores.filter((d) => d.executor === "fechado" && d.contextoMesa).length,
      assistido: descritores.filter((d) => d.executor === "assistido").length },
    rotulosFaixa: congelar({ fechadoSemMesa: "fechado sem mesa (sistema resolve sozinho)",
      fechadoComMesa: "fechado com mesa (conta fechada, cena/consequência da mesa)",
      assistido: "assistido (texto/card, mesa decide)" }),
    porGrupoHud: conta((d) => d.grupoHud),
    contextoMesa: descritores.filter((d) => d.contextoMesa).length,
    custoDesconhecido: descritores.filter((d) => !d.custo?.conhecido).length,
    foraDoHud: descritores.filter((d) => d.foraDoHud).map((d) => ({ snsId: txt(d.snsId), motivo: txt(d.foraDoHud) })),
    acaoSemCategoria: descritores.filter((d) => d.tipoSuperficie === "acao" && !d.categoriaAcao
      && !d.foraDoHud && !textoTrim(d.nota).includes("categoria não consta")).map((d) => txt(d.snsId)),
    problemas: validarDescritores(descritores), excecoes: EXCECOES_COBERTURA,
    problemasRegistro: validarRegistroAcoes(ACOES_CANONICAS) };
}

/** HUD: modo só em Modos, passiva sem botão, defesa no chat. */
export function classificarHud(brutos = DESCRITORES) {
  const descritores = listaOu(brutos).filter((d) => d && typeof d === "object");
  const vistas = { modos: np({ manobra: [], poder: [], aptidao: [] }), acoes: np(),
    defesas: [], passivas: [], controles: [], foraDoHud: [], semCategoria: [] };
  const item = (d, botaoHud, botaoChat = false) => ({ actionId: txt(d.actionId),
    snsId: txt(d.snsId), nome: txt(d.nome), botaoHud, botaoChat });
  for (const d of descritores) {
    if (d.foraDoHud) { vistas.foraDoHud.push(item(d, false)); continue; }
    switch (d.tipoSuperficie) {
      case "modo":
        (vistas.modos[txt(d.subgrupoHud) ?? "manobra"] ??= []).push(item(d, true)); break;
      case "passiva": vistas.passivas.push(item(d, false)); break;
      case "defesa": case "reacao": vistas.defesas.push(item(d, false, true)); break;
      case "controle": vistas.controles.push(item(d, false)); break;
      default:
        if (!txt(d.grupoHud)) vistas.semCategoria.push(item(d, false));
        else ((vistas.acoes[d.grupoHud] ??= np())[txt(d.subgrupoHud) ?? "manobras"] ??= [])
          .push(item(d, true));
    }
  }
  return vistas;
}

/**
 * Escolhas de poder restrito/clã sem snapshot e sem impor
 * 1 escolha/nível onde o livro não diz: aprendidos = escolhas
 * existentes válidas + técnicas ganhas por nível mínimo; o resto é
 * apenas disponibilidade informativa. Escolha órfã nunca é apagada.
 */
export function resolverEscolhasRestrito(origemTipo, origemId, entrada = {}) {
  const { nivel: nivelBruto = 1, escolhas = [] } = entrada ?? {};
  const nivel = Math.max(1, Math.min(10, inteiro(nivelBruto, 1)));
  const daOrigem = _RESTRITOS_POR_ORIGEM.get(`${txt(origemTipo)}:${txt(origemId)}`) ?? [];
  const porEfeitoId = new Map(daOrigem.map((d) => [d.snsId.split(".").pop(), d]));
  const avisos = [], orfas = [], aprendidos = new Map();
  for (const c of listaOu(escolhas)) {
    // Contrato {efeitoId,tier}: string é órfã, aviso nomeia o id.
    const efeitoId = c?.efeitoId ?? (typeof c === "string" ? c : undefined);
    const d = c && typeof c === "object" ? porEfeitoId.get(efeitoId) : null;
    if (!d) { orfas.push(c); avisos.push(`escolha orfa mantida: ${tx(efeitoId)}`); continue; }
    const tierMax = Math.max(0, (d.tiers?.length ?? 1) - 1);
    const tier = nn(c.tier);
    if (tier > tierMax) avisos.push(`${efeitoId}: tier ${tier} sem limiar no catalogo (max ${tierMax})`);
    if (d.nivel != null && d.nivel > nivel)
      avisos.push(`${efeitoId}: nivel minimo ${d.nivel} acima do comprado ${nivel}`);
    // Onda 109: duplicada avisa, nunca rebaixa tier.
    const anterior = aprendidos.get(efeitoId);
    if (anterior) avisos.push(`${efeitoId}: escolha duplicada mantida no maior tier`);
    aprendidos.set(efeitoId, { efeitoId,
      tier: Math.max(anterior?.tier ?? 0, Math.min(tier, tierMax)), via: "escolha" });
  }
  // Sem modelo fechado no catálogo, nível mínimo NÃO concede efeito:
  // aprendido só por escolha existente; o resto fica disponível/pendente.
  const ganhas = [];
  return {
    origem: { tipo: txt(origemTipo), id: txt(origemId) }, nivel,
    modelo: "sem-vaga-imposta", vagas: null,
    aprendidos: [...aprendidos.values()], ganhas,
    disponiveis: daOrigem
      .filter((d) => d.tipoSuperficie !== "passiva" && d.tipoSuperficie !== "controle"
        && (d.nivel == null || d.nivel <= nivel)
        && !aprendidos.has(d.snsId.split(".").pop()))
      .map((d) => d.snsId.split(".").pop()),
    aptidoesCompraveis: daOrigem.filter((d) => d.tipoSuperficie === "passiva")
      .map((d) => d.snsId.split(".").pop()),
    orfas, avisos
  };
}

/** Exceções de um hijutsu, catalogadas com fonte (LB p. 29). */
export const EXCECOES_HIJUTSU = congelar({
  acompanhantes: EXCECOES_HIJUTSU_REGISTRO.acompanhamUmOutro, // acompanham UM outro hijutsu; clã+hijutsu avisa
  pares: [["hibon", "tensai"]],
  fonte: "LB p. 29 (clã OU 1 hijutsu, salvo permissão do próprio hijutsu; regra opcional do mestre)"
});
const ALIAS_HIJUTSU = { hibonNinpou: "hibon", hachimonTonkou: "hachimon" };

/**
 * Validador puro de um hijutsu: avisa, nunca bloqueia nem apaga.
 * Exceptuado acompanha +1; terceiro tipo volta a avisar
 * (regras-qualidade.md §2). Legado >1 é reportado como está.
 */
export function validarUmHijutsu(entrada = {}) {
  const { claId: claBruto = null, hijutsus = [], regraOpcionalConfirmada = false } = obj(entrada);
  const claId = txt(claBruto);
  const tipos = [...new Set(listaOu(hijutsus)
    .map((h) => pp(ALIAS_HIJUTSU, h) ?? h).filter((h) => txt(h)))];
  const base = validarTiposHijutsu({
    tipos: tipos.map((id) => ({ id, nome: id })), cla: claId ?? "" });
  const avisos = [...base.avisos];
  const excecoesAplicadas = [];
  if (base.ok && tipos.length === 2) excecoesAplicadas.push("exceção LB p. 29 aplicada");
  const silenciados = sim(regraOpcionalConfirmada) ? avisos.splice(0) : [];
  return { ok: avisos.length === 0, avisos, silenciados, excecoesAplicadas, claId,
    tipos, legado: tipos.length > 1 || (!!claId && tipos.length > 0),
    apagar: false, fonte: EXCECOES_HIJUTSU.fonte };
}

// Onda 210: clone com fallback JSON (Symbol/função saneados).
const clonar = (v) => { try { return structuredClone(v); } catch {
  const vistos = new WeakSet();
  return JSON.parse(JSON.stringify(v ?? null, (k, x) =>
    typeof x === "bigint" ? Number(x)
    : x && typeof x === "object"
      ? (vistos.has(x) ? undefined : (vistos.add(x), x)) : x) ?? "null");
} };

const caminhoValido = (c) => typeof c === "string" && c !== ""
  && c.split(".").every((k) => k && !["__proto__", "constructor", "prototype", "_deltasAplicados", "_deltasEfeito"].includes(k));
const lerCaminho = (obj, caminho) => caminho.split(".").reduce((o, k) => o?.[k], obj);
function gravarCaminho(obj, caminho, valor) {
  const partes = caminho.split("."); let o = obj;
  for (const k of partes.slice(0, -1)) { if (!o[k] || typeof o[k] !== "object") o[k] = {}; o = o[k]; }
  o[partes.at(-1)] = valor;
}

/**
 * Delta puro e idempotente: aplicar o mesmo delta.id duas vezes não
 * reaplica; desfazer soma o inverso (cura/dano intermediário
 * sobrevive — nunca snapshot absoluto).
 * delta = { id, mudancas: [{caminho, delta|min|max} | {caminho, adicionar|remover}] }
 */
export function aplicarDelta(estado, delta) {
  const novo = clonar(estado && typeof estado === "object" ? estado : {});
  if (!Array.isArray(novo._deltasAplicados)) novo._deltasAplicados = [];
  if (!txt(delta?.id) || novo._deltasAplicados.includes(delta.id)) return novo;
  novo._deltasEfeito = np(obj(novo._deltasEfeito));
  const inverso = [];
  for (const m of listaOu(delta.mudancas)) {
    if (!m || typeof m !== "object" || !caminhoValido(m.caminho)) continue;
    const vezes = m.vezes == null ? null : Math.max(1, nn(m.vezes, 99));
    const item = m.adicionar ?? m.remover;
    if (item !== undefined && !txt(item)) continue;
    if (typeof m.delta === "number" && Number.isFinite(m.delta)) {
      const antes = dec(lerCaminho(novo, m.caminho));
      let v = antes + m.delta;
      if (Number.isFinite(m.min)) v = Math.max(m.min, v);
      if (Number.isFinite(m.max)) v = Math.min(m.max, v);
      if (Number.isFinite(v)) { gravarCaminho(novo, m.caminho, v);
        if (v !== antes) inverso.push({ caminho: m.caminho, delta: antes - v }); }
    } else if (m.adicionar !== undefined) {
      const atual = lerCaminho(novo, m.caminho);
      if (atual != null && !Array.isArray(atual)) continue;
      const lista = atual ?? [];
      if (vezes == null && lista.includes(m.adicionar)) continue;
      for (let i = 0; i < (vezes ?? 1); i++) lista.push(m.adicionar);
      gravarCaminho(novo, m.caminho, lista);
      inverso.push({ caminho: m.caminho, remover: m.adicionar, vezes: vezes ?? 1 });
    } else if (m.remover !== undefined) {
      const atual = lerCaminho(novo, m.caminho);
      if (!Array.isArray(atual)) continue;
      let restam = vezes ?? Infinity, removidos = 0;
      gravarCaminho(novo, m.caminho, atual.filter((x) =>
        x !== m.remover || !(restam-- > 0 && ++removidos)));
      if (removidos) inverso.push({ caminho: m.caminho,
        adicionar: m.remover, vezes: removidos });
    }
  }
  novo._deltasEfeito[delta.id] = inverso;
  novo._deltasAplicados.push(delta.id);
  return novo;
}

export function desfazerDelta(estado, delta) {
  if (!txt(delta?.id) || !listaOu(estado?._deltasAplicados).includes(delta.id))
    return clonar(estado && typeof estado === "object" ? estado : {});
  // Onda 210: desfaz efeito registrado; legado = inverso simples.
  const registrado = pp(obj(estado._deltasEfeito), delta.id);
  const inverso = { id: `desfazer:${delta.id}`,
    mudancas: Array.isArray(registrado) ? registrado
      : listaOu(delta.mudancas)
        .filter((m) => m && typeof m === "object" && caminhoValido(m.caminho))
        .map((m) => typeof m.delta === "number" && Number.isFinite(m.delta)
          ? { caminho: m.caminho, delta: -m.delta }
          : m.adicionar !== undefined ? { caminho: m.caminho, remover: m.adicionar }
          : { caminho: m.caminho, adicionar: m.remover }) };
  const novo = aplicarDelta(estado, inverso);
  novo._deltasAplicados = novo._deltasAplicados
    .filter((id) => id !== delta.id && id !== inverso.id);
  for (const id of [delta.id, inverso.id]) delete novo._deltasEfeito?.[id];
  return novo;
}

function resolverCustoChakra(custo, nivelUsado) {
  // Onda 119: fórmula resolvível vence número fixo junto (o fixo era
  // o placeholder do catálogo — kajousatsu 1 contra "1/nível usado");
  // fórmula texto não apaga custo fixo conhecido.
  const f = custo?.formula;
  if (f === "nivelUsado") return nivelUsado;
  const m = /^(\d{1,2})([+x])nivel$/.exec(txt(f) ?? "");
  if (m) return m[2] === "+" ? Number(m[1]) + nivelUsado : Number(m[1]) * nivelUsado;
  if (custo?.chakra != null) return custoValido(custo.chakra);
  return null; // não consta / texto: mesa decide, nunca chutar
}

/** Onda 109: nível usado na faixa do descritor (mín. do efeito/
 * tier máx.); sem faixa declarada, 1–10. Dono único proposta/card. */
function nivelNaFaixa(d, bruto) {
  // Onda 127: aptidão nível exato não usa abaixo dele.
  const min = Number.isInteger(d?.nivelMinPoder) ? d.nivelMinPoder
    : (d?.classe === "aptidao" && Number.isInteger(d?.nivel) && d.nivel === d.nivelMax && d.nivel > 1 ? d.nivel : 1);
  const max = Number.isInteger(d?.nivelMax) ? d.nivelMax : 10;
  return Math.max(min, Math.min(max, inteiro(bruto, min)));
}

/** Proposta de uso (fechada ou assistida) + payload de chat v1. */
export function propostaUso(descritorOuId, opcoes = {}) {
  // Onda 175: opções null/forjadas não lançam; ids só string.
  const { nivelUsado: nivelBruto = 1, alvoUuids = [] } = obj(opcoes),
    atorUuid = txt(opcoes?.atorUuid), nonce = txt(opcoes?.nonce),
    subId = txt(opcoes?.subId);
  const d = typeof descritorOuId === "string"
    ? descritorPorSnsId(descritorOuId) ?? descritorPorActionId(descritorOuId)
    : descritorOuId;
  if (!d || typeof d !== "object" || !txt(d.actionId)) return null;
  const nivelUsado = nivelNaFaixa(d, nivelBruto); // onda 109
  const custo = d.custo && typeof d.custo === "object" ? d.custo : {};
  const chakra = resolverCustoChakra(custo, nivelUsado);
  // Onda 84: PK de sub-efeito só com subId escolhido — nunca o mínimo.
  const pk = custoValido(custo.pk ?? (subId
    ? listaOu(custo.subCustos).find((s) => s?.id === subId)?.custoPk ?? null : null));
  const vitalidade = custoValido(custo.vitalidade);
  const mudancas = [];
  if (chakra) mudancas.push({ caminho: "recursos.chakra.atual", delta: -chakra, min: 0 });
  if (vitalidade) mudancas.push({ caminho: "recursos.vitalidade.atual", delta: -vitalidade, min: 0 });
  if (pk) mudancas.push({ caminho: "recursos.pk.atual", delta: -pk, min: 0 });
  const proposta = {
    nivelUsado, subId, custoResolvido: { chakra, vitalidade, pk },
    custoConhecido: custo.conhecido === true || chakra != null || mudancas.length > 0,
    modificadores: d.modificadores, limite: d.limite,
    contextoMesa: d.contextoMesa || chakra == null,
    delta: mudancas.length ? { id: `uso:${d.actionId}:${atorUuid ?? "ator"}:${nonce ?? novoNonce()}`, mudancas } : null
  };
  return { descritor: d, proposta, chat: payloadChatV1({ descritor: d, atorUuid, alvoUuids, proposta, nonce }) };
}

const hashCurto = (s) => { let h = 5381;
  for (const c of String(s)) h = ((h << 5) + h + c.codePointAt(0)) >>> 0;
  return h.toString(36); };

/** Payload de chat versionado (transação, não HTML). */
let contadorNonce = 0;
function novoNonce() { return `${Date.now().toString(36)}-${(++contadorNonce).toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }

export function payloadChatV1(entrada = {}) {
  const { descritor: d, proposta = {}, id = null, nonce = null } = entrada ?? {};
  const atorUuid = txt(entrada?.atorUuid);
  const alvoUuids = listaOu(entrada?.alvoUuids).filter((a) => txt(a));
  if (!txt(d?.actionId)) return null;
  return { v: 1, actionId: d.actionId, snsId: txt(d.snsId), nome: txt(d.nome), atorUuid,
    id: txt(id) ?? `chat:${d.actionId}:${hashCurto(`${atorUuid}|${alvoUuids.join(",")}`)}:${txt(nonce) ?? novoNonce()}`,
    alvoUuids: [...alvoUuids], estado: "proposto", proposta: clonar(proposta),
    historico: [{ evento: "proposto", estado: "proposto" }] };
}

const TRANSICOES_CHAT = congelar({
  proposto: { aplicar: "aplicado", recusar: "recusado", invalidar: "invalidado" },
  aplicado: { desfazer: "desfeito" },
  recusado: {}, invalidado: {}, desfeito: {}
});

/**
 * Máquina de estados do card, pura e idempotente: repetir o evento
 * que já levou ao estado atual não duplica histórico nem efeito.
 */
export function transicaoChat(payload, evento) {
  if (!payload || payload.v !== 1) return { payload, mudou: false, erro: "payload invalido" };
  const destino = pp(pp(TRANSICOES_CHAT, payload.estado) ?? {}, evento);
  if (!destino) {
    const jaFeito = listaOu(payload.historico).some((h) => h?.evento === evento);
    return { payload, mudou: false, erro: jaFeito ? "ja-aplicado" : `transicao invalida: ${tx(payload.estado)} + ${tx(evento)}` };
  }
  const novo = clonar(payload);
  novo.estado = destino;
  if (!Array.isArray(novo.historico)) novo.historico = [];
  novo.historico.push({ evento, estado: destino });
  return { payload: novo, mudou: true, erro: null };
}

/* ---
 * v3.12.0 (Onda 3) — modificador lite, ações disponíveis e breakdown.
 * Somente leitura: nada aqui muda número, gate, custo ou dado do
 * ator. Empilhamento é vocabulário validado, sem motor de meta-
 * empilhamento (fora do escopo): ausente = comportamento atual.
 * --- */

/** Seletores fechados: os que os descritores existentes já usam.
 * Seletor novo entra aqui com fonte, ou o validador acusa. */
export const SELETORES_MODIFICADOR = congelar([
  "aptidoesManobra", // v3.33.0: Estilo da Lótus (LB p. 207)
  "tempoPreparacao", // v3.33.0: Areia Selada (H2 p. 65-66)
  "absorcao", // v3.25.0: Espelhos Demoníacos (H1 p. 20-21)
  "danoFixo", // v3.28.0: Youton Corrosivo (H2 p. 109)
  "compartimentos", // v3.27.0: Possessão da Serpente Branca (H2 p. 41)
  "deslocamentoAlvo", // v3.27.0: Straight (H1 p. 63)
  "duracaoCondicao", // v3.27.0: Ouro Reluzente (H2 p. 66-67)
  "imuneMorrendo", // v3.27.0: Imortalidade Jashin (H2 p. 44-45)
  "acelerado",
  "agilidade",
  "alcance",
  "alcanceNinpou",
  "alcanceSensor",
  "alcanceTecnicaDistancia",
  "areaEfeito",
  "armasPorDoseVeneno",
  "ataquesOportunos",
  "bloqueio",
  "ccAcuidade",
  "chakra",
  "chakraAliado",
  "chakraClone",
  "chakraSenjutsuMaximo",
  "chakraTotalPercentual",
  "chakraUsuario",
  "compartimentosSemPenalidade",
  "compraAdicionalVersatilidade",
  "critico",
  "custoChakraPrimeiroUso",
  "custoChakraTecnica",
  "dano",
  "danoArco",
  "danoArmaDesarmado",
  "danoArremesso",
  "danoBase",
  "danoBaseTecnica",
  "danoBonusProjetil",
  "danoEletrocucaoClone",
  "danoExtra",
  "danoFixoUsuario",
  "danoKyoudoKyouka",
  "danoNinpou",
  "danoNinpouMecanico",
  "danoSuiton",
  "deslocamento",
  "deslocamentoVelocista",
  "difResistencia",
  "dificuldadeAcrobaciaNaoCair",
  "dificuldadeEvitarExplosao",
  "dificuldadeIlusaoMusical",
  "dificuldadeInteligenciaEncantar",
  "dificuldadeInteligenciaFascinar",
  "dificuldadeInteligenciaHaremu",
  "dificuldadeInteligenciaOiroke",
  "dificuldadeKaiContraIlusao",
  "dificuldadePerceberHenge",
  "dificuldadeResistenciaIlusao",
  "dificuldadeResistenciaJutsusClone",
  "dificuldadeResistenciaMecanica",
  "dificuldadeResistenciaNinpou",
  "dificuldadeResistenciaTecnica",
  "dificuldadeResistenciaTecnicas",
  "dificuldadeTecnicas",
  "dificuldadeTestePericiaResistencia",
  "dificuldadeVigor",
  "dificuldadeVigorImpacto",
  "dificuldadeVigorRaigou",
  "dureza",
  "durezaBarreiraDoton",
  "durezaCorpo",
  "durezaCriacaoMecanica",
  "durezaCriacaoNinpou",
  "durezaTecnica",
  "especialista",
  "esquiva",
  "esquivaDeRisco",
  "esquivaOportuno",
  "forca",
  "grauDano",
  "grauDanoTecnica",
  "ignoraDureza",
  "iniciativa",
  "lm",
  "maestria",
  "mangekyouSharingan",
  "margemCriticoRaiton",
  "ofuscado",
  "outrosPoderesElementais",
  "paralisado",
  "parametrosCriacaoLivre",
  "penalidadeFurtividadeCorridaInvestida",
  "penalidadeFurtividadeDeslocamentoNormal",
  "perito",
  "poderJiongu",
  "preRequisitoChakraExpandido",
  "pontosSuika",
  "precisaoAtaque",
  "precisaoVigor",
  "precisaoDefesa",
  "precisaoTeste",
  "raioEmancaoIlusao",
  "recuperacaoDescansoCompleto",
  "sensorDeChakra",
  "sensorSenjutsuMaximizado",
  "socosRaigou",
  "surtoDeChakraNatural",
  "tecnicaContinuada",
  "tecnicaMembrosEsticaveis",
  "tecnicasAvancadasJiongu",
  "tempoOcuparEspacoCoracao",
  "testeEspiritoKai",
  "testeInteligenciaAlvo",
  "testesClone",
  "usosIzanagiPorCena",
  "vitalidade",
  "vitalidadeAliado",
  "vitalidadeClone",
  "veneficio",
  "vitalidadeRestante",
  "bombasArgila",
  "nivelPoder",
  "espiritoSubstituicao",
]);
/** Chaves fechadas de predicado (as dos descritores existentes). */
export const PREDICADOS_MODIFICADOR = congelar([
  "texto", "escolha", "modo", "duracao", "excecao", "poder", "gatilho",
  "alvo", "cancelamento", "chakraNegativo", "nivelAptidao", "teste"
]);
/** Empilhamento declarado (opcional): vocabulário, sem motor novo. */
export const EMPILHAMENTOS_MODIFICADOR = congelar(
  ["soma", "maior", "menor", "substitui", "naoAcumula"]);

/**
 * Valida modificadores dos descritores — erro só estrutural
 * (seletor/predicado/empilhamento fora do vocabulário, valor não
 * numérico nem fórmula). Não quebra dado existente: descritor sem
 * modificador/empilhamento passa, texto livre continua texto.
 */
export function validarModificadores(descritores = DESCRITORES) {
  const problemas = [], problema = (...m) => problemas.push(...m);
  const seletores = new Set(SELETORES_MODIFICADOR);
  const predicados = new Set(PREDICADOS_MODIFICADOR);
  if (!Array.isArray(descritores)) return ["descritores nao-array"];
  for (const d of descritores) {
    if (d?.modificadores != null && !Array.isArray(d.modificadores))
      problema(`${d.snsId ?? "?"}: modificadores nao-array`);
    for (const m of listaOu(d?.modificadores)) {
      const onde = `${tx(d.snsId) || "?"}: modificador`;
      if (!seletores.has(m?.seletor))
        problema(`${onde} seletor fora do vocabulario: ${tx(m?.seletor)}`);
      // Onda 84: fonte fora do padrão de livro = _mod com arg a mais
      // descartando a fonte real (15 casos).
      if (!/^(LB|GAS|H1|H2)\b/.test(txt(m?.fonte) ?? ""))
        problema(`${onde} fonte fora do padrao de livro: ${tx(m?.fonte)}`);
      if (m?.predicado != null) {
        if (typeof m.predicado !== "object" || Array.isArray(m.predicado))
          problema(`${onde} predicado nao-objeto`);
        else for (const chave of Object.keys(m.predicado))
          if (!predicados.has(chave))
            problema(`${onde} predicado fora do vocabulario: ${chave}`);
      }
      if (m?.empilhamento != null && !EMPILHAMENTOS_MODIFICADOR.includes(m.empilhamento))
        problema(`${onde} empilhamento fora do vocabulario: ${tx(m.empilhamento)}`);
      // valor texto é fórmula descritiva do catálogo (não quebra);
      // booleano é flag (Acelerado); só objeto/array acusa.
      if (m?.valor != null && !["number", "string", "boolean"].includes(typeof m.valor))
        problema(`${onde} valor com tipo estrutural invalido`);
    }
  }
  return problemas;
}

/** Modo cuja posse vive noutro id (gate existente em ativarModo). */
const MODO_POR_TALENTO = congelar({
  sharinganNv1: "sharingan", byakugan: "byakugan",
  juuinkaIchi: "juuinka", juuinkaNi: "juuinka",
  shikigamiNoMaiNivel1: "shikigamiNoMai", shikigamiNoMaiNivel2: "shikigamiNoMai",
  senjutsuNivel1: "modoEremita", senjutsuNivel2: "modoEremita",
  senjutsuNivel3: "modoEremita"
});
const MODO_POR_CONTAINER = congelar({
  hachimon: "hachimon", senjutsu: "modoEremita", jinchuuriki: "jinchuuriki"
});

// v3.46.0 (Onda 37): aptidaoId presente manda — mesmo desconhecido,
// não cai p/ o nome (nome trocado não aplica talento errado); nome
// só legado/manual sem id.
const _idTalentoItem = (item) => {
  const id = textoTrim(item?.system?.aptidaoId);
  return id || aptidaoPorNome(item?.name)?.id
    || efeitoRestritoPorNome(item?.name)?.id || "";
};
const _descritorRestritoPorEfeito = (efeitoId) =>
  _unicoPorClasseEEfeito("efeito-restrito", efeitoId);

/** Ações disponíveis do ator (pura, leitura): descritores por
 * identidade, sem passiva/controle/fora-do-HUD; gate/custo/saldo
 * ficam no fluxo executor. Entrada: ator ou {items, system}. */
export function acoesDisponiveis(ator) {
  const itens = [...iteravelOu(ator?.items)];
  const porSns = new Map();
  const adicionar = (descritor, item) => {
    if (!descritor || descritor.foraDoHud) return;
    if (["passiva", "controle"].includes(descritor.tipoSuperficie)) return;
    if (!porSns.has(descritor.snsId)) porSns.set(descritor.snsId, {
      actionId: descritor.actionId, snsId: descritor.snsId,
      nome: descritor.nome, classe: descritor.classe,
      tipoSuperficie: descritor.tipoSuperficie,
      categoriaAcao: descritor.categoriaAcao, grupoHud: descritor.grupoHud,
      executor: descritor.executor, contextoMesa: descritor.contextoMesa,
      custo: descritor.custo, itemId: item?.id ?? null
    });
  };
  for (const item of itens) {
    const sys = item?.system ?? {};
    if (item?.type === "talento") {
      const id = _idTalentoItem(item);
      if (!id) continue;
      adicionar(descritorPorSnsId(`sns.aptidao.${id}`), item);
      adicionar(descritorPorSnsId(`sns.modo.${id}`), item);
      adicionar(_descritorRestritoPorEfeito(id), item);
      if (MODO_POR_TALENTO[id])
        adicionar(descritorPorSnsId(`sns.modo.${MODO_POR_TALENTO[id]}`), item);
    } else if (item?.type === "jutsu") {
      const poderId = textoTrim(sys.poderId);
      const efeitoId = textoTrim(sys.efeitoId);
      if (efeitoId && poderId)
        adicionar(descritorPorSnsId(`sns.efeito.${poderId}.${efeitoId}`), item);
      else if (efeitoId)
        adicionar(_unicoPorClasseEEfeito("efeito", efeitoId), item);
      if (textoTrim(sys.basicoId))
        adicionar(descritorPorSnsId(`sns.basico.${textoTrim(sys.basicoId)}`), item);
      const restritoId = textoTrim(sys.efeitoRestritoId);
      if (restritoId) {
        const origemTipo = textoTrim(sys.origemTipo);
        const origemId = textoTrim(sys.origemId);
        adicionar(origemTipo && origemId
          ? descritorPorSnsId(`sns.efeito-restrito.${origemTipo}-${origemId}.${restritoId}`)
          : _descritorRestritoPorEfeito(restritoId), item);
      }
      if (poderId && !efeitoId) {
        const escolhidos = [
          ...(Array.isArray(sys.efeitosEscolhidos) ? sys.efeitosEscolhidos : []),
          ...(Array.isArray(sys.escolhasPoder)
            ? sys.escolhasPoder.map((c) => c?.efeitoId) : [])
        ];
        for (const id of escolhidos)
          if (txt(id)) adicionar(descritorPorSnsId(`sns.efeito.${poderId}.${id}`), item);
      }
    } else if (item?.type === "hijutsu") {
      const origemTipo = textoTrim(sys.claId) ? "cla" : "hijutsu";
      const origemId = textoTrim(sys.claId) || textoTrim(sys.hijutsuId);
      if (origemId) for (const id of listaOu(sys.efeitosEscolhidos))
        if (txt(id)) adicionar(descritorPorSnsId(
          `sns.efeito-restrito.${origemTipo}-${origemId}.${id}`), item);
      if (MODO_POR_CONTAINER[origemId])
        adicionar(descritorPorSnsId(`sns.modo.${MODO_POR_CONTAINER[origemId]}`), item);
    }
  }
  return [...porSns.values()]
    .sort((a, b) => (_ORDEM_DESCRITOR.get(a.snsId) ?? 0)
      - (_ORDEM_DESCRITOR.get(b.snsId) ?? 0));
}

/** Passiva que já soma de verdade: seletor → chave de bonusAptidoes. */
const BREAKDOWN_PASSIVA = congelar({
  esquiva: { chave: "esquiva", rotulo: "Esquiva" },
  esquivaOportuno: { chave: "esquivaOportuno", rotulo: "Esquiva contra oportuno" },
  lm: { chave: "lm", rotulo: "LM" },
  bloqueio: { chave: "bloqueioAmbidestro", rotulo: "Bloqueio" }
});

/**
 * Breakdown somente leitura das passivas que JÁ somam: só anuncia
 * quando o bônus atual do ator (bonusAptidoes) é exatamente o valor
 * do modificador — banida/zerada não anuncia, número nenhum muda.
 * Retorna [{snsId, nome, seletor, valor, texto}] p/ tooltip/prévia.
 */
export function breakdownPassivas(ator, bonus = {}) {
  const linhas = [];
  for (const item of iteravelOu(ator?.items)) {
    if (item?.type !== "talento") continue;
    const id = _idTalentoItem(item);
    const d = id ? descritorPorSnsId(`sns.aptidao.${id}`) : null;
    if (!d || d.tipoSuperficie !== "passiva") continue;
    for (const m of d.modificadores) {
      const alvo = BREAKDOWN_PASSIVA[m.seletor];
      if (!alvo || typeof m.valor !== "number" || !m.valor) continue;
      if (bonus?.[alvo.chave] !== m.valor) continue;
      linhas.push({ snsId: d.snsId, nome: d.nome, seletor: m.seletor,
        valor: m.valor,
        texto: `Já soma: ${alvo.rotulo} ${m.valor > 0 ? "+" : ""}${m.valor} (${d.nome})` });
    }
  }
  return linhas;
}


const ROTULO_SELETOR_RESTRITO = congelar({
  forca: "Força", agilidade: "Agilidade", danoBase: "Dano base",
  durezaCorpo: "Dureza de corpo", vitalidade: "Vitalidade",
  precisaoVigor: "Precisão em testes de Vigor", deslocamento: "Deslocamento",
  esquiva: "Esquiva", difResistencia: "Dif. de resistência",
  veneficio: "Venefício", pontosSuika: "Pontos Suika"
});
/**
 * v3.19.0 — Breakdown somente leitura dos modificadores restritos
 * possuídos (item talento/hijutsu escolhido/jutsu restrito): anuncia
 * o número transcrito, NÃO soma de novo — onde já somava, o total
 * continua o do motor existente.
 */
export function breakdownRestritos(ator) {
  const sns = new Set();
  for (const item of iteravelOu(ator?.items)) {
    const sys = item?.system ?? {};
    if (item?.type === "talento") {
      const id = _idTalentoItem(item);
      const d = id ? _descritorRestritoPorEfeito(id) : null;
      if (d) sns.add(d.snsId);
    } else if (item?.type === "hijutsu") {
      const origemTipo = textoTrim(sys.claId) ? "cla" : "hijutsu";
      const origemId = textoTrim(sys.claId) || textoTrim(sys.hijutsuId);
      for (const id of listaOu(sys.efeitosEscolhidos))
        if (origemId && txt(id)) sns.add(`sns.efeito-restrito.${origemTipo}-${origemId}.${id}`);
    } else if (item?.type === "jutsu" && textoTrim(sys.efeitoRestritoId)) {
      const origemTipo = textoTrim(sys.origemTipo), origemId = textoTrim(sys.origemId);
      if (origemTipo && origemId)
        sns.add(`sns.efeito-restrito.${origemTipo}-${origemId}.${textoTrim(sys.efeitoRestritoId)}`);
    }
  }
  const linhas = [];
  for (const snsId of sns) {
    const d = descritorPorSnsId(snsId);
    if (!d) continue;
    for (const m of d.modificadores) {
      const rotulo = ROTULO_SELETOR_RESTRITO[m.seletor] ?? m.seletor;
      const valor = typeof m.valor === "number"
        ? `${m.valor > 0 ? "+" : ""}${m.valor}` : String(m.valor);
      linhas.push({ snsId: d.snsId, efeitoId: d.snsId.split(".").pop(),
        nome: d.nome, seletor: m.seletor, valor: m.valor,
        texto: `Transcrito: ${rotulo} ${valor}${m.predicado?.texto ? ` (${m.predicado.texto})` : ""} (${d.nome})` });
    }
  }
  return linhas;
}

/* ---
 * v3.15.0 (Onda 6) — meta-aptidões de controle, gates, gatilhos e
 * Canhão restrito. Puro/testável; documents.mjs guarda o estado na
 * flag do ator e aplica no motor comum. Só efeito estruturado do
 * catálogo (catalogo-aptidoes-completo) entra; empilhamento
 * meta×Domínio no mesmo parâmetro não consta nos livros: vale o
 * MAIOR (não soma) + nota TODO — nunca inventar soma.
 * --- */

/** Meta de controle com estado ativa→próxima técnica (LB p. 72) +
 * Domínios de escolha (GAS p. 35–36). Técnica Eficiente é pós-acerto:
 * o gatilho existente no card de dano é o dela — sem estado prévio,
 * sem duplicar. Opções = modificadores estruturados do catálogo. */
export const META_CONTROLE = congelar([
  { id: "potencializar", nome: "Potencializar", fonte: "LB p. 74; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: [
      { id: "dano", rotulo: "+1 dano base", danoBaseDelta: 1 },
      { id: "area", rotulo: "Área ×2", nota: "área dobrada (diâmetro/largura/comprimento ×2)" },
      { id: "alcance", rotulo: "Alcance ×2", nota: "alcance dobrado" } ] },
  { id: "tecnicaEficiente", nome: "Técnica Eficiente", fonte: "LB p. 74; meta LB p. 72",
    tipo: "pos-acerto", meta: true, opcoes: [],
    nota: "gatilho pós-acerto no card de dano (re-rolar grau, ação de movimento) — sem estado prévio" },
  { id: "tecnicaElevada", nome: "Técnica Elevada", fonte: "LB p. 75; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: [
      { id: "difPericia", rotulo: "+2 Dif perícia", difPericiaDelta: 2 } ] },
  { id: "tecnicaPoderosa", nome: "Técnica Poderosa", fonte: "LB p. 75; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: [
      { id: "grau", rotulo: "Grau +0,5", grauDelta: 0.5 } ] },
  { id: "tecnicaControleChakra", nome: "Técnica de Controle de Chakra",
    fonte: "GAS p. 38–39; meta LB p. 72", tipo: "proxima-tecnica", meta: true,
    opcoes: [{ id: "controle", rotulo: "Custo −3 (mín. 1), −1 dano/dureza/Dif",
      custoDelta: -3, danoBaseDelta: -1, durezaDelta: -1, difResistenciaDelta: -1 }] },
  { id: "tecnicaImpacto", nome: "Técnica de Impacto", fonte: "GAS p. 39; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: [
      { id: "impacto", rotulo: "Vigor ou Caído", impacto: true } ] },
  { id: "dominioSimples", nome: "Domínio Simples", fonte: "GAS p. 35",
    tipo: "cena", meta: false, opcoes: [
      { id: "dano", rotulo: "Dano +1", danoBaseDelta: 1 },
      { id: "dureza", rotulo: "Dureza +2", durezaDelta: 2 },
      { id: "dif", rotulo: "Dif resistência +1", difResistenciaDelta: 1 },
      { id: "alcance", rotulo: "Alcance 15m + 3m/Esp", nota: "alcance 15 m + 3 m por nível de Espírito" } ] },
  { id: "dominioMecanico", nome: "Domínio Mecânico", fonte: "GAS p. 35–36",
    tipo: "proxima-tecnica", meta: false, opcoes: [
      { id: "dano", rotulo: "Dano +2", danoBaseDelta: 2 },
      { id: "dureza", rotulo: "Dureza +2", durezaDelta: 2 },
      { id: "dif", rotulo: "Dif resistência +1", difResistenciaDelta: 1 },
      { id: "alcance", rotulo: "Alcance +5m + 1m/Mecanismo", nota: "alcance +5 m + 1 m por nível de Mecanismo" } ] }
]);
export const metaControlePorId = (id) => META_CONTROLE.find((m) => m.id === id) ?? null;

/**
 * Resolve as meta ativas contra o contexto da técnica seguinte.
 * contexto: {custo, poderId, efeitoId, dano, dureza, resistencia,
 * temArea, temAlcanceDistancia, duracao, modificaDanoCorporal,
 * mecanismo, difComum, semBeneficios}
 * Retorna deltas + consumir (expira ao usar) + manter (cena) + notas.
 * Não aplicável não consome: a meta continua armada p/ a próxima.
 */
export function resolverMetaTecnica(ativas = [], ctx = {}) {
  ctx = obj(ctx);
  const r = { danoBaseDelta: 0, grauDelta: 0, custoDelta: 0, durezaDelta: 0,
    difResistenciaDelta: 0, difPericiaDelta: 0, consumir: [], manter: [], notas: [] };
  // Mesmo parâmetro de fontes meta×Domínio: maior vence (TODO soma).
  const candidatos = {}; // campo -> [{valor, nome}]
  const propor = (campo, valor, nome) => {
    if (typeof valor !== "number" || !valor) return;
    (candidatos[campo] ??= []).push({ valor, nome });
  };
  const vistas = new Set();
  for (const ativa of listaOu(ativas)) {
    const meta = metaControlePorId(ativa?.id);
    if (!meta || meta.tipo === "pos-acerto") continue;
    // Onda 119: flag duplicada não desconta/aplica 2×; opção fora do
    // catálogo (forjada/corrompida) não vira a opção padrão de graça.
    if (vistas.has(meta.id)) continue;
    vistas.add(meta.id);
    const opcao = meta.opcoes.find((o) => o.id === ativa.opcao)
      ?? (meta.opcoes.length === 1 && ativa.opcao == null ? meta.opcoes[0] : null);
    if (!opcao) continue;
    const nome = `${meta.nome}${opcao && meta.opcoes.length > 1 ? ` (${opcao.rotulo})` : ""}`;
    const recusar = (motivo) => r.notas.push(`${nome}: não aplicada — ${motivo}; continua ativa.`);
    const temParam = (v) => sim(v) || dec(v) > 0;
    if (sim(ctx.semBeneficios)) { recusar("técnica sem acumular benefícios (LB p. 95)"); continue; }
    if (meta.meta) {
      // LB p. 72: técnica de ao menos 1 de chakra; não modifica dano corporal.
      if (!(dec(ctx.custo) >= 1)) { recusar("meta exige técnica de ao menos 1 de chakra (LB p. 72)"); continue; }
      if (sim(ctx.modificaDanoCorporal)) { recusar("não afeta técnica que modifica dano de ataque corporal (LB p. 72)"); continue; }
    }
    if (meta.id === "potencializar" && opcao.id === "area" && !sim(ctx.temArea)) {
      recusar("só melhoramento cujo parâmetro exista na técnica (sem área)"); continue;
    }
    if (meta.id === "potencializar" && opcao.id === "alcance" && !sim(ctx.temAlcanceDistancia)) {
      recusar("dobrar alcance só em técnica à distância com teste de CD"); continue;
    }
    // Onda 119: mesmo parâmetro-existe da área/alcance — bônus/grau
    // de dano em técnica sem dano não consome a meta armada.
    if (((meta.id === "potencializar" && opcao.id === "dano")
      || meta.id === "tecnicaPoderosa")
      && !temParam(ctx.dano)) {
      recusar("só melhoramento cujo parâmetro exista na técnica (sem dano)"); continue;
    }
    if (meta.id === "tecnicaControleChakra" && !temParam(ctx.dano)
      && !temParam(ctx.dureza) && !sim(ctx.resistencia)) {
      recusar("técnica sem dano, dureza nem teste de resistência (GAS p. 38–39)"); continue;
    }
    if (meta.id === "tecnicaImpacto"
      && !/instant/i.test(textoTrim(ctx.duracao))) {
      recusar("só técnicas de duração instantânea (GAS p. 39)"); continue;
    }
    if (meta.id === "dominioSimples" && ctx.poderId !== "ninpou") {
      recusar("só Ninpou simples, não elementos/Hibon/similares (GAS p. 35)"); continue;
    }
    if (meta.id === "dominioMecanico"
      && (ctx.poderId !== "ninpou" || !sim(ctx.mecanismo))) {
      recusar("só ao usar mecanismo no Ninpou — TODO assistido: confirme o mecanismo no uso (GAS p. 35–36)"); continue;
    }
    // Aplicável.
    if (meta.tipo === "cena") r.manter.push(meta.id); else r.consumir.push(meta.id);
    propor("danoBaseDelta", opcao.danoBaseDelta, nome);
    propor("grauDelta", opcao.grauDelta, nome);
    propor("durezaDelta", opcao.durezaDelta, nome);
    propor("difResistenciaDelta", opcao.difResistenciaDelta, nome);
    propor("difPericiaDelta", opcao.difPericiaDelta, nome);
    if (opcao.custoDelta) r.custoDelta += opcao.custoDelta;
    if (opcao.nota) r.notas.push(`${nome}: ${opcao.nota} (${meta.fonte}).`);
    if (opcao.impacto) {
      const dif = dec(ctx.difComum, NaN);
      r.notas.push(Number.isFinite(dif)
        ? `${nome}: alvos acertados testam Vigor Dif ${dif - 2} (Dif comum ${dif} −2) ou ficam Caídos (GAS p. 39).`
        : `${nome}: alvos acertados testam Vigor Dif comum do poder −2 ou ficam Caídos (GAS p. 39) — TODO: Dif comum não estruturada neste uso.`);
    }
    r.notas.push(`${nome} aplicada (${meta.fonte})${meta.meta ? "; ação de movimento da meta (manual)" : ""}.`);
  }
  for (const [campo, lista] of Object.entries(candidatos)) {
    // Negativo (Controle) soma com o maior positivo? Não consta:
    // maior em módulo por sinal — positivo maior + negativo maior
    // (mais negativo) coexistem porque são aptidões distintas com
    // contrapartida declarada; dois positivos não somam.
    const positivos = lista.filter((c) => c.valor > 0);
    const negativos = lista.filter((c) => c.valor < 0);
    if (positivos.length > 1)
      r.notas.push(`TODO empilhamento meta×Domínio não consta: ${positivos.map((c) => `${c.nome} ${c.valor > 0 ? "+" : ""}${c.valor}`).join(" × ")} no mesmo parâmetro — vale o maior, sem somar.`);
    r[campo] = (positivos.length ? Math.max(...positivos.map((c) => c.valor)) : 0)
      + (negativos.length ? Math.min(...negativos.map((c) => c.valor)) : 0);
  }
  return r;
}

/** Gate Ninja Médico (LB p. 75/120): sem a aptidão, sem técnicas de
 * cura — requisito fechado do Iryou, trava. Fora do Iryou, não gate. */
export function gateNinjaMedico(e = {}) {
  const { tem = false, poderId = "", efeitoId = "" } = obj(e);
  const cura = poderId === "iryou"
    || ["iryouCura", "shousen", "inyuShoumetsu", "chakraNoMesu"].includes(efeitoId);
  if (!cura || sim(tem)) return { ok: true, travar: false, aviso: "" };
  return { ok: false, travar: true,
    aviso: "Sem Ninja Médico não há técnicas de cura (LB p. 75); Iryou Ninjutsu exige a aptidão e Espírito 6 (LB p. 120) — uso travado, nada gasto." };
}

/** Gate/limite Envenenar Arma (GAS p. 40): ação padrão, 1 dose até
 * 3 armas ou 30 projéteis — limite fechado trava acima dele. A dose/
 * veneno específico é item da mesa: TODO assistido, sem inventário. */
export function validarEnvenenarArma(e = {}) {
  e = obj(e); const { tem = false } = e;
  // v3.77.297 — quantidade só inteiro >=0 (0/0, fracionário,
  // negativo e string passavam; card/flags guardavam o cru).
  const qtd = (v) => (Number.isInteger(v) && v >= 0 ? v : -1);
  const armas = qtd(e.armas ?? 0), projeteis = qtd(e.projeteis ?? 0);
  const nota = "TODO assistido: dose/veneno específico é item da mesa — o sistema não consome inventário de veneno (GAS p. 40).";
  if (!sim(tem)) return { ok: false, travar: true, nota,
    aviso: "Preparar com o benefício exige a aptidão Envenenar Arma (Venefício 9; Saque Rápido — GAS p. 40); sem ela, o preparo segue o tempo comum da mesa." };
  if (armas < 0 || projeteis < 0 || (armas === 0 && projeteis === 0))
    return { ok: false, travar: true, nota,
      aviso: "Informe quantas armas (1–3) ou projéteis (1–30) a dose envenena (GAS p. 40)." };
  if (armas > 3 || projeteis > 30 || (armas > 0 && projeteis > 0))
    return { ok: false, travar: true, nota,
      aviso: "1 dose envenena até 3 armas OU até 30 projéteis (GAS p. 40) — acima disso, outra dose/preparo." };
  return { ok: true, travar: false, nota, aviso: "", armas, projeteis };
}

/** Perícia Inata (LB p. 76): refazer 1× o teste da perícia escolhida,
 * aceitando a segunda rolagem; sem falha crítica no primeiro. */
export function podeRerolarPericiaInata(e = {}) {
  const { escolhaId = "", periciaId = "", erroCritico = false } = obj(e);
  return !!txt(escolhaId) && escolhaId === periciaId && !sim(erroCritico); }

/** Duro de Matar (LB p. 75): gatilho detectável na proposta de dano —
 * dano (após Absorção) levaria a Vitalidade a 0 ou menos; não contra
 * crítico; 1×/dia. Oferecer ≠ impor: o clique é do jogador. */
export function gatilhoDuroDeMatar(e = {}) {
  e = obj(e); const { tem = false, critico = false, usadoHoje = false } = e;
  const dano = dec(e.dano), vitalidade = dec(e.vitalidade), absorcao = pos(e.absorcao), vigor = dec(e.vigor);
  const restante = vitalidade <= vigor ? 1 : Math.max(1, vigor);
  const letal = (dano - absorcao) >= vitalidade && vitalidade > 0;
  return { oferecer: sim(tem) && !sim(critico) && !sim(usadoHoje) && letal,
    vitalidadeRestante: restante, fonte: "LB p. 75" };
}

/** Réplica Enganadora (LB p. 82): falhar na reação de defesa por até
 * 2 contra CC/projétil; 4 de chakra; 1×/cena (Nv 2: 2×); nunca após
 * falhar em técnica defensiva. Oferecer ≠ impor. */
export function gatilhoReplica(e = {}) {
  e = obj(e); const { tem = false, habilidadeId = "", poder = "", escolha = "" } = e;
  const diferenca = dec(e.diferenca, NaN), usosCena = nn(e.usosCena), limite = inteiro(e.nivel, 1) >= 2 ? 2 : 1;
  const projetilOuCc = habilidadeId === "cc" || (habilidadeId === "cd" && !poder);
  const defesaSimples = ["esquiva", "antecipar", "bloqueio"].includes(escolha);
  return { oferecer: sim(tem) && projetilOuCc && defesaSimples && diferenca >= 1 && diferenca <= 2 && usosCena < limite,
    custoChakra: 4, limite, fonte: "LB p. 82" };
}

/** Canhão restrito — parâmetros transcritos dos textos locais/
 * catálogo (efeitos-hijutsu/config), origem a origem. danoAdicional
 * só onde o texto declara número fechado; bonificação escolhida não
 * guardada = TODO assistido, sem somar. Motor comum: Canhão LB p. 95
 * (Padrão, CD, dano 2×nível usado, custo = nível; Nv 2+ sem custo =
 * metade, sem acumular benefícios). */
export const CANHAO_RESTRITO = congelar([
  { id: "dokujutsu", nome: "Dokujutsu", fonte: "LB p. 201-202", danoAdicional: 0,
    atributoChave: "int", alcance: "Médio (10m + 2m/Inteligência)",
    todo: "TODO assistido: veneno junto ao efeito (consumo/Dif 8+Venefício) é da mesa." },
  { id: "hibonNinpou", nome: "Hibon Ninpou", fonte: "LB p. 212", danoAdicional: 0,
    atributoChave: "esp", alcance: "como Ninpou",
    todo: "TODO assistido: as 2 bonificações escolhidas (dano/dureza/Dif) não são guardadas — não somadas." },
  { id: "kamiNinpou", nome: "Kami Ninpou", fonte: "H1 p. 57-58", danoAdicional: 1,
    atributoChave: "esp", alcance: "Médio (10m + 2m/Espírito ou Arte)",
    todo: "TODO assistido: perícia-chave Arte (opcional) e papéis disponíveis são da mesa." },
  { id: "senninka", nome: "Senninka", fonte: "H1 p. 81", danoAdicional: 0,
    atributoChave: "esp", alcance: "como Ninpou", concedidoNivel1: true,
    todo: "Sem selos (braços livres; Canhão também do tórax) — posição é da mesa." },
  { id: "kikaiNinpou", nome: "Kikai Ninpou", fonte: "LB p. 147-148", danoAdicional: 0,
    periciaChave: "lidarAnimais", alcance: "Médio (10m + 2m/Lidar com Animais)",
    todo: "TODO assistido: 1 kikaichuu/nível e dreno de 1 chakra/nível no contato são da mesa." },
  { id: "mokuton", nome: "Mokuton", fonte: "LB p. 175-176", danoAdicional: 1,
    atributoChave: "esp", alcance: "Médio (10m + 2m/Espírito)",
    todo: "Dif de resistência +1 do Mokuton não entra no Canhão (sem teste de resistência)." },
  { id: "hyouton", nome: "Hyouton", fonte: "H1 p. 19-20", danoAdicional: 0,
    atributoChave: "esp", alcance: "Médio (10m + 2m/Espírito)",
    todo: "Dureza +2/Dif +1 do Hyouton não entram no Canhão (sem criação/resistência)." },
  { id: "yonbiYouton", nome: "Yonbi Youton", fonte: "GAS p. 102–103", danoAdicional: 2,
    atributoChave: "esp", alcance: "Longo (15m + 3m/Espírito)", todo: "" },
  { id: "jiongu", nome: "Jiongu (coração)", fonte: "H2 p. 53–62", danoAdicional: 0,
    atributoChave: "esp", alcance: "como o elemento do coração", concedidoNivel1: true,
    todo: "TODO assistido: elemento do coração ativo é escolha da ficha/mesa." },
  { id: "kibakuNendo", nome: "Kibaku Nendo (Doton grátis)", fonte: "H2 p. 76–80",
    danoAdicional: 0, periciaChave: "arte", alcance: "como Doton",
    todo: "TODO assistido: Canhão de Doton usa o nível de Kibaku Nendo; o +2 de todo efeito Kibaku não é somado ao Canhão de Doton (não consta)." },
  { id: "tubosDeAr", nome: "Tubos de Ar (Fuuton)", fonte: "H2 p. 49", danoAdicional: 2,
    atributoChave: "esp", alcance: "Médio (10m + 2m/Espírito)",
    todo: "Canhão de Fuuton usa o nível de Ototon; sem selos p/ Fuuton (exceto exclusivos)." },
  { id: "elementosIrrestritos", nome: "Elementos Irrestritos (Zetsu)", fonte: "H2 p. 134",
    danoAdicional: 0, atributoChave: "esp", alcance: "como o elemento",
    todo: "Canhão de qualquer elemento básico usa o nível de Mokuton como efetivo." },
  { id: "suika", nome: "Suika — Pistola d'Água (Suiton)", fonte: "H1 p. 10-12",
    danoAdicional: 0, atributoChave: "esp", alcance: "como Suiton",
    todo: "Canhão de Suiton sem selos de mão (ponta do dedo)." }
]);
export const canhaoRestritoPorId = (id) =>
  CANHAO_RESTRITO.find((o) => o.id === id) ?? null;

/**
 * Roteia o Canhão restrito pelo motor comum SÓ se já escolhido/
 * conhecido (escolhas do container) ou concedido no Nv 1 pela origem.
 * Sem escolha conhecida: não inventa acesso — motivo claro.
 */
export function resolverCanhaoRestrito(origemId, e = {}) {
  const { nivelUsado = 1, comprado = 1, escolhido = false, semCusto = false } = obj(e);
  const origem = canhaoRestritoPorId(origemId);
  if (!origem) return { ok: false, motivo: `Origem de Canhão restrito não catalogada: ${tx(origemId)}.` };
  if (!sim(escolhido) && !origem.concedidoNivel1)
    return { ok: false, origem,
      motivo: `Canhão de ${origem.nome} não está entre os efeitos escolhidos/conhecidos — escolha na ficha do poder antes de rolar (${origem.fonte}).` };
  const nivel = Math.max(1, Math.min(10, inteiro(nivelUsado, 1), inteiro(comprado, 1))), gratis = sim(semCusto) && inteiro(comprado) >= 2;
  const danoCheio = 2 * nivel + (origem.danoAdicional ?? 0);
  return { ok: true, origem, nivelUsado: nivel, habilidadeTeste: "cd",
    acao: "Padrão", custo: gratis ? 0 : nivel, semCusto: gratis,
    danoBase: gratis ? Math.floor(danoCheio / 2) : danoCheio, // soma bônus, depois metade (LB p. 95)
    alcance: origem.alcance, fonte: origem.fonte, todo: origem.todo ?? "",
    nota: gratis
      ? "Canhão sem custo (poder Nv 2+, LB p. 95): soma os bônus e divide pela metade, sem acumular benefícios."
      : `Canhão (LB p. 95) via ${origem.nome} (${origem.fonte}): dano 2×nível${origem.danoAdicional ? ` +${origem.danoAdicional} da origem` : ""}.` };
}

/** v3.16.0 Onda 7 — Genjutsu/economia puros (livros via estudo
 * genjutsu/invocações/economia; sem inventar: silêncio = TODO). */

/** Vínculo "sob genjutsu" guardado na condição direcionada da vítima:
 * origem (conjurador), fonte/tipo, custo pago, Dif de resistência,
 * tentativas de Notar e já-notou (LB p. 124, 235; Fascinar p. 80). */
export function vinculoGenjutsu(e = {}) {
  const { origem = null, fonte = "magen", tipo = "", custo = 0, dif = null,
    tentativasNotar = 0, notou = false, ilusaoProfunda = false } = obj(e);
  const o = obj(origem), difNum = dec(dif, NaN);
  // Tetos/flags = documents.vinculosGenjutsu; Dif inválida = null.
  return { origem: origem && typeof origem === "object" ? {
      actorId: txt(o.actorId ?? o.id), uuid: txt(o.uuid),
      nome: tx(txt(o.nome ?? o.name)) } : null,
    fonte: txt(fonte) || "magen", tipo: tx(txt(tipo)), custo: nn(custo, 9999),
    dif: Number.isFinite(difNum) ? Math.min(999, Math.max(0, Math.floor(difNum))) : null,
    tentativasNotar: nn(tentativasNotar, 999),
    notou: sim(notou), ilusaoProfunda: sim(ilusaoProfunda) };
}

/** Notar Genjutsu (LB p. 235; Fascinar p. 80): Dif resistência −1,
 * −1 adicional acumulativo por tentativa já feita. */
export function difNotarGenjutsu(v) {
  v = vinculoGenjutsu(obj(v));
  return v.dif === null ? null : v.dif - 1 - v.tentativasNotar;
}

/** Kai (LB p. 124): em si sem teste/custo após Notar; em outro, teste
 * Espírito/Inteligência contra a Dif de resistência (sem reduções de
 * Notar) e custo = custo do genjutsu. Ilusão Profunda (LB p. 74): +2
 * no Kai contra +1 já embutido na Dif de resistência => Dif Kai +1. */
export function planoKaiGenjutsu(v, o = {}) {
  const { emSi = false } = obj(o);
  if (!v || typeof v !== "object" || Array.isArray(v)) return { ok: false, motivo: "Sem vínculo de genjutsu guardado." };
  v = vinculoGenjutsu(v);
  if (sim(emSi)) return v.notou
    ? { ok: true, emSi: true, teste: false, custo: 0, dif: null }
    : { ok: false, emSi: true, teste: false, custo: 0,
        motivo: "Kai em si exige ter passado antes no Notar Genjutsu (LB p. 124)." };
  return { ok: true, emSi: false, teste: true, custo: v.custo,
    dif: v.dif === null ? null : v.dif + (v.ilusaoProfunda ? 1 : 0) };
}

/** Quebra por dano — só INFORMA (nunca liberta sozinho): Magen
 * Compulsão dano ≥ 2× custo (LB p. 235, só Compulsão); Fascinar
 * qualquer dano quebra (LB p. 80). Demais fontes: não consta. */
export function quebraGenjutsuPorDano(v, dano) {
  const d = dec(dano);
  if (!v || typeof v !== "object" || d <= 0) return null;
  v = vinculoGenjutsu(v);
  if (v.fonte === "fascinar")
    return "Genjutsu: dano quebra o Fascinar (LB p. 80) — a mesa confirma e remove a condição; o sistema não libertou automaticamente.";
  if (v.fonte === "magen" && v.tipo === "compulsao" && v.custo > 0 && d >= 2 * v.custo)
    return `Genjutsu: dano ${d} ≥ dobro do custo (${2 * v.custo}) — cancela a Compulsão do Magen (LB p. 235); a mesa confirma e remove a condição, o sistema não libertou automaticamente.`;
  return null;
}

/** Ryos total derivado: em mãos + guardados (planilha/LB p. 126;
 * guardados é parcela do total, não dinheiro extra). */
export function ryosTotal(e = {}) {
  const { ryos = 0, ryosGuardados = 0 } = obj(e); return nn(ryos) + nn(ryosGuardados);
}

/** Compra assistida (LB p. 126): debita do total, primeiro em mãos,
 * depois guardados; sem saldo no total, não debita nada. */
export function planoCompra(saldos, preco) {
  if (typeof preco === "number" && !Number.isFinite(preco))
    return { ok: false, preco: 0, total: ryosTotal(saldos),
      motivo: "Preço inválido — compra não debitada (LB p. 126)." };
  const p = nn(preco), maos = nn(saldos?.ryos), guardados = nn(saldos?.ryosGuardados);
  if (maos + guardados < p)
    return { ok: false, preco: p, total: maos + guardados,
      motivo: `Ryos insuficientes: preço ${p}, total ${maos + guardados} (LB p. 126).` };
  const debitoRyos = Math.min(maos, p);
  return { ok: true, preco: p, total: maos + guardados,
    debitoRyos, debitoGuardados: p - debitoRyos };
}

/** Venda = metade do valor (LB p. 126); fração não consta — piso.
 * v3.24.0: delega p/ valorVendaTotal (conta única, sem duplicar). */
/** Descanso completo (LB p. 259–260): Vitalidade 10+2×Vigor,
 * Chakra 5+2×Espírito; Metabolismo Rápido dobra os dois (GAS p. 41). */
export function recuperacaoDescanso(vigor, espirito, metabolismo = false) {
  const mult = sim(metabolismo) ? 2 : 1;
  return { vit: (10 + 2 * dec(vigor)) * mult, chakra: (5 + 2 * dec(espirito)) * mult, metabolismo: sim(metabolismo) };
}

export function valorVenda(preco) {
  return valorVendaTotal(preco, 1);
}

/** v3.23.0 — Venda de quantidade: metade do TOTAL (LB p. 126),
 * não piso por unidade (2 itens de 1 Ryos valem 1, não 0). */
export function valorVendaTotal(preco, quantidade = 1) {
  return Math.floor(pos(preco) * nn(quantidade) / 2);
}

/** v3.24.0 — Comandar Parceiro (LB p. 269): invocação sem
 * iniciativa própria, age no turno do invocador; se invocador e
 * parceiro(s) usam ação padrão na mesma rodada, o dano de cada um
 * é dividido por 2 (1 parceiro) ou por 3 (2 parceiros). Assistido:
 * quem declara a ação padrão é a mesa — o motor não divide sozinho.
 * Acima de 2 parceiros o divisor não consta (null). */
/** v3.23.0 — Confuso (LB p. 275–278): 1d8 no turno, tabela do
 * livro. Assistido: o sistema rola e mostra; quem aplica a ação
 * (fugir/atacar/nada) é a mesa — sem mover token nem impor alvo. */
export function resultadoConfuso(rolagem) {
  const r = inteiro(rolagem);
  const fonte = "LB p. 275–278";
  if (r === 1 || r === 2) return { id: "foge", rolagem: r, fonte,
    texto: "Foge o mais rápido possível." };
  if (r === 3 || r === 4) return { id: "atacaProximo", rolagem: r, fonte,
    texto: "Ataca a criatura mais próxima." };
  if (r === 5 || r === 6) return { id: "nada", rolagem: r, fonte,
    texto: "Não faz nada." };
  if (r === 7 || r === 8) return { id: "normal", rolagem: r, fonte,
    texto: "Age normalmente." };
  return null;
}

/** Recompensa de missão por rank (LB p. 286–287): valor por shinobi +
 * bônus por membro a menos que o grupo suposto de 4. A divergência
 * com "≈20% do custo" (LB p. 286) fica registrada, não resolvida. */
export const RECOMPENSA_MISSAO = congelar({
  D: { valor: 100, bonus: 10 }, C: { valor: 300, bonus: 30 },
  B: { valor: 600, bonus: 60 }, A: { valor: 1000, bonus: 100 },
  S: { valor: 2000, bonus: 300 }
});
export function recompensaMissao(rank, participantes = 4) {
  const rankTxt = typeof rank === "string" ? rank.toUpperCase() : "";
  const r = pp(RECOMPENSA_MISSAO, rankTxt);
  if (!r) return null;
  const n = Math.max(1, inteiro(participantes, 1));
  const faltam = Math.max(0, 4 - n);
  return { rank: rankTxt, participantes: n,
    valor: r.valor, bonusPorMembro: r.bonus, membrosAMenos: faltam,
    porShinobi: r.valor + faltam * r.bonus, fonte: "LB p. 286–287" };
}

/** v3.22.0 (Onda 13) — Estabilizar Sangrando/Morrendo (LB p. 259,
 * 277–278): Vigor Dif 18 (reação) ou Medicina Dif 16 (padrão); cada
 * teste bem-sucedido anula UM nível de Sangrando. */
export function planoEstabilizar(via = "vigor") {
  return via === "medicina"
    ? { via, dif: 16, acao: "padrao", niveis: 1, fonte: "LB p. 259, 277–278" }
    : { via: "vigor", dif: 18, acao: "reacao", niveis: 1, fonte: "LB p. 259, 277–278" };
}

/** Morrendo/Estável derivados da faixa (LB p. 259, 277–278): Vit
 * −11..−20 morrendo perde 2 Vit/turno até estabilizar; estabilizado
 * (Estável) não perde. −21 ou menos = morto. Fora da faixa = null.
 * O 2/turno não soma com o tick de Sangrando (livro não separa). */
export function estadoMorrendo(vitalidade, o = {}) {
  const { estavel = false, imortal = false } = obj(o);
  const vit = dec(vitalidade);
  // v3.27.0 — Imortalidade (Jashin, H2 p. 44–45): imune a Morrendo e
  // em combate com Vit 0..−20; −21 = decapitado, indefeso, mas vivo
  // (sangramento ainda gera perda — tick de Sangrando é separado).
  if (sim(imortal)) return vit <= -21
    ? { id: "decapitado", perdaPorTurno: 0, fonte: "H2 p. 44-45" } : null;
  if (vit <= -21) return { id: "morto", perdaPorTurno: 0, fonte: "LB p. 259" };
  if (vit > -11) return null;
  return sim(estavel)
    ? { id: "estavel", perdaPorTurno: 0, fonte: "LB p. 277–278" }
    : { id: "morrendo", perdaPorTurno: 2, fonte: "LB p. 259, 277–278" };
}

/** v3.27.0 (Onda 18) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Henge Perfeito (GAS p. 36): Dif p/ perceber = 9 + Disfarce
 * (+1 com Perito/Perícia Inata: Disfarce, sem acumular). */
export function difHengePerfeito(disfarce, peritoOuInata = false) {
  return 9 + dec(disfarce) + (sim(peritoOuInata) ? 1 : 0);
}
/** Kawarimi Explosivo (GAS p. 37–38): Dif p/ evitar a explosão =
 * 9 + Prestidigitação (Agilidade/Prontidão como reação). */
export function difKawarimiExplosivo(prestidigitacao) {
  return 9 + dec(prestidigitacao);
}
/** Furtividade Ágil (GAS p. 40): deslocamento normal sem
 * penalidade; corrida/investida −1. Outro modo não consta (null). */
export function penalidadeFurtividadeAgil(modo) {
  if (modo === "normal") return 0;
  if (modo === "corrida" || modo === "investida") return -1;
  return null;
}
/** Domínio do Raio (LB p. 73): margem de crítico Raiton −1
 * (não cumulativo com bônus igual — quem soma é o chamador). */
export function margemCriticoDominioRaio(margemBase = 15) {
  const base = dec(margemBase, 15);
  return (base > 0 ? base : 15) - 1;
}
/** Shuriken Kage Bunshin (GAS p. 46): +1 de dano por 1 de chakra;
 * +2 por 3 de chakra com Destreza 8. Fora disso não consta (null). */
export function danoShurikenKageBunshin(chakra, destreza) {
  if (chakra === 1) return 1;
  if (chakra === 3 && dec(destreza) >= 8) return 2;
  return null;
}

/** v3.28.0 (Onda 19) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Domínio da Água (LB p. 72–73): efeito em área de Suiton acumula
 * pontos de água = nível usado; gastar pontos = nível do efeito
 * conjurado dá +1 de dano (único por ação, não cumulativo). */
export function pontosAguaDominio(nivelUsado) {
  return nn(nivelUsado);
}
export function bonusDanoDominioAgua(pontosGastos, nivelEfeito) {
  const nivel = nn(nivelEfeito);
  return nivel > 0 && dec(pontosGastos) >= nivel ? 1 : 0;
}
/** Domínio do Fogo (LB p. 73): Vigor Dif 7 + 2×nível do efeito em
 * área Katon (+2 em ambiente fechado), p/ não ficar debilitado. */
export function difDominioFogo(nivelUsado, ambienteFechado = false) {
  return 7 + 2 * nn(nivelUsado)
    + (sim(ambienteFechado) ? 2 : 0);
}
/** Domínio da Terra (LB p. 73): Barreira de Doton ganha +1 de
 * dureza por chakra extra, até o nível usado do poder. */
export function durezaExtraDominioTerra(chakraExtra, nivelUsado) {
  return Math.min(nn(chakraExtra), nn(nivelUsado));
}
/** Domínio do Vento (LB p. 73): ventos sustentados reduzem o
 * deslocamento na área pela metade — valor exato, sem arredondar
 * (o livro não manda arredondar). */
export function deslocamentoDominioVento(deslocamento) {
  return Math.max(0, dec(deslocamento)) / 2;
}
/** Ilusão Musical (GAS p. 36–37): emanação de raio 5m + 1m/Arte;
 * dificuldade da técnica calculada com Arte e −1. */
export function raioIlusaoMusical(arte) {
  return 5 + nn(arte);
}
export function difIlusaoMusical(difComArte) {
  return dec(difComArte) - 1;
}
/** Raigou Senjusatsu (GAS p. 44–45): socos = Concentração (+1 com
 * Perito/Perícia Inata: Concentração, sem acumular); Vigor Dif
 * 7 + Concentração (8 + com Perito/Inata); alcance Espírito +
 * 1/2 Concentração em metros (exato, sem arredondar). */
export function socosRaigou(concentracao, peritoOuInata = false) {
  return nn(concentracao)
    + (sim(peritoOuInata) ? 1 : 0);
}
export function difRaigou(concentracao, peritoOuInata = false) {
  return (sim(peritoOuInata) ? 8 : 7)
    + nn(concentracao);
}
export function alcanceRaigou(espirito, concentracao) {
  return pos(espirito)
    + pos(concentracao) / 2;
}
/** Técnica de Cura Arriscada (GAS p. 39): soma dos 2 dados →
 * multiplicador da taxa de cura do Iryou Ninjutsu (−1 = dano igual
 * à taxa). Fora de 2–16 não consta (null). */
export function multiplicadorCuraArriscada(somaDados) {
  const s = inteiro(somaDados);
  if (s === 2 || s === 3) return -1;
  if (s >= 4 && s <= 8) return 0.5;
  if (s >= 9 && s <= 11) return 2;
  if (s >= 12 && s <= 14) return 3;
  if (s === 15 || s === 16) return 4;
  return null;
}
/** Elemento Natural: Fuuton (H2 p. 8): efeitos de Fuuton ignoram
 * 2 níveis de dureza a mais (exceção Jinchuuriki é predicado da
 * mesa — a conta soma sobre o que o efeito já ignorava). */
export function ignoraDurezaElementoNaturalFuuton(ignoraBase = 0) {
  return nn(ignoraBase) + 2;
}

/** v3.29.0 (Onda 20) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Domínio Ninpou (LB p. 74): finta do Flechas de Ninpou/Hibon
 * anunciando ataque em seguida com Flechas custa ação parcial.
 * Sem anúncio ou versão modificada (ex.: Kikai) não consta (null). */
export function categoriaFintaFlechasDominioNinpou(e = {}) {
  const { poderId = null, anunciouAtaqueFlechas = false } = obj(e);
  return sim(anunciouAtaqueFlechas) && ["ninpou", "hibon"].includes(poderId)
    ? "parcial" : null;
}
/** Kawarimi (LB p. 124–125) + Perfeito (GAS p. 38): 1 chakra,
 * 1×/cena, evita sem teste; área vedada salvo Perfeito; condição
 * (desprevenido/fintado/agarrado/impedido) bloqueia sempre. */
export function planoKawarimi(o = {}) {
  const { area = false, perfeito = false, condicoes = [] } = obj(o);
  const bloqueios = ["desprevenido", "fintado", "agarrado", "impedido"];
  const condicao = listaOu(condicoes).find((c) => bloqueios.includes(c));
  const motivo = condicao ? `condicao:${condicao}`
    : sim(area) && !sim(perfeito) ? "area" : null;
  return { permitido: !motivo, custoChakra: 1, usosPorCena: 1, motivo };
}
/** Controle Perfeito (LB p. 244): Inteligência no lugar do Espírito
 * em todos os parâmetros (dano/tamanho/alcance/Dif/custo). */
export function parametroControlePerfeito(espirito, inteligencia, tem = false) {
  return sim(tem) ? dec(inteligencia) : dec(espirito);
}
/** Regeneração de Vigor (H2 p. 13–14): mordida causa 3 fixo no
 * Uzumaki, custo ½ Espírito, aliado cura Vit = Espírito e Chakra =
 * ½ Espírito; manutenção por concentração sem dano, custo ¼. */
export function planoRegeneracaoVigor(espirito, o = {}) {
  const { manutencao = false } = obj(o);
  const esp = pos(espirito);
  return { danoFixo: sim(manutencao) ? 0 : 3,
    custoChakra: sim(manutencao) ? esp / 4 : esp / 2,
    curaVitalidade: esp, curaChakra: esp / 2 };
}
/** Chakra Expandido Jiongu (H2 p. 58): +10% de chakra total por
 * coração com natureza além do primeiro, teto 40% (5 corações).
 * Entrada = corações COM natureza (animal/sem natureza não conta). */
export function percentualChakraExpandidoJiongu(coracoesComNatureza) {
  const n = nn(coracoesComNatureza);
  return Math.min(40, Math.max(0, (n - 1) * 10));
}

/** v3.30.0 (Onda 21) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Haremu no Jutsu (GAS p. 43–44): Dif 9 + 1/2 NC do alvo +
 * 1/2 Disfarce; mais alvos com mesmo custo/ação: Dif −(1 + alvos)
 * a partir de 2 (−3 p/ dois, −4 p/ três), NC de cada alvo à parte.
 * Exato, sem arredondar (o livro não manda). */
export function difHaremu(ncAlvo, disfarce, alvos = 1) {
  const n = Math.max(1, inteiro(alvos, 1));
  return 9 + dec(ncAlvo) / 2 + dec(disfarce) / 2
    - (n > 1 ? 1 + n : 0);
}
/** Haremu (GAS p. 43–44): exige ≥4 clones pagos além do custo
 * padrão e técnica ativa enquanto ≥2 executam (clones e/ou ninja). */
/** Raiton: Kage Bunshin (GAS p. 45–46): ao desfazer em raios, dano
 * = nível de Raiton usado, sem grau; ninguém eletrocutado 2× na
 * mesma ação (evitar é Agilidade Dif comum do Raiton — mesa). */
export function danoRaitonKageBunshin(nivelRaitonUsado, o = {}) {
  const { jaEletrocutadoNaAcao = false } = obj(o);
  return sim(jaEletrocutadoNaAcao) ? 0 : nn(nivelRaitonUsado);
}
/** Mestre da Criação (GAS p. 38): criação livre de Ninpou usa os
 * parâmetros comuns do elemento, sem dividir pela metade. */
export function parametroCriacaoLivre(parametroComum, temMestre) {
  const v = dec(parametroComum);
  return sim(temMestre) ? v : v / 2;
}
/** Instinto de Batalha (LB p. 244): Nv 2 reduz a penalidade máxima
 * de precisão por teste p/ −2 (geral −3, LB p. 252/276); +1 no
 * valor base escolhido só se nenhuma base for 5 (escolha da mesa). */
export function tetoPenalidadeInstinto(nivelInstinto) {
  return dec(nivelInstinto) >= 2 ? -2 : -3;
}
export function bonusBaseInstinto(basesCombate) {
  return listaOu(basesCombate).some((b) => dec(b) >= 5) ? 0 : 1;
}
/** Hitokugutsu (H2 p. 98–100): parcial ≤2 slots Padrão/Leve;
 * cirurgia Dif 26, falha ≥4 destrói o corpo/mata; Vitalidade do
 * Receptáculo = 2×Mecanismos; Corpo Leve +3m; ejetar 2×/cena,
 * 1×/rodada, até 10m, defensivo custa 1 chakra e evita o ataque.
 * v3.66.0 (Onda 57): plano completo parcial/completa/viva no
 * mesmo objeto (chaves antigas preservadas). */
/** v3.31.0 (Onda 22) — contas fechadas de assistidos PdM/gate:
 * leitura no motor; uso segue mesa/gate, sem fluxo inventado. */
/** Izanagi (H2 p. 12–13, só PdM): usos/cena = metade do maior entre
 * Espírito e Inteligência, piso (uso fracionário não existe; livro
 * não manda arredondamento — onda 75); custo 10 só no 1º uso. */
export function planoIzanagi(espirito, inteligencia) {
  return { usosPorCena: Math.floor(Math.max(0, dec(espirito),
      dec(inteligencia)) / 2),
    custoChakraPrimeiroUso: 10, custoChakraDemaisUsos: 0,
    difTransplanteOlhos: 30, somentePdM: true };
}
/** Izanami (H2 p. 13, só PdM): 10 chakra, ação padrão em 2 turnos
 * seguidos; Inteligência Dif 11 + Inteligência do usuário, novo
 * teste a cada 24h com −1 de Dif por vez. */
export function difIzanami(inteligenciaUsuario, testes24h = 0) {
  return 11 + dec(inteligenciaUsuario) - nn(testes24h);
}
export function planoIzanami(inteligenciaUsuario) {
  return { custoChakra: 10, acoesPadrao: 2,
    difInteligencia: difIzanami(inteligenciaUsuario),
    reducaoDifPor24h: 1, somentePdM: true };
}
/** Corpo de Fios (H2 p. 57–58): gate do Jiongu; Nv 2 (Ocultismo 10)
 * reduz ocupar o Espaço de Coração de cena+1h p/ rodada completa. */
/** v3.32.0 (Onda 23) — contas fechadas de assistidos escolha/mesa:
 * leitura no motor; uso segue mesa/escolha, sem fluxo inventado. */
/** Estrangular (H2 p. 96): sufocamento Dif 8 + Mecanismos, dano
 * fixo = Mecanismos; o Agarrar em si segue com a mesa. */
/** Talento Natural (LB p. 243): pré-req Inteligência ou Espírito 6;
 * 1 efeito não exclusivo de elemento + evoluções, gratuitos. */
/** Técnica Avançada (LB p. 243): duas aptidões de técnica (LB p. 72),
 * atendendo aos pré-requisitos de cada uma. */
/** Aprendizagem Rápida (LB p. 243): pré-req Versatilidade 5; cada
 * compra libera comprar Versatilidade de novo (2 novos poderes
 * versáteis); teto de compras não consta. */
/** v3.33.0 (Onda 24) — contas fechadas de assistidos grappling:
 * leitura no motor; o Agarrar em si segue mesa (2026-12-17). */
/** Agarrar Agressivo (GAS p. 31): dano igual ao ataque desarmado/
 * arma da manobra; vítima testa Vigor Dif 2 + CC p/ não ficar
 * agarrada (dano causado normalmente). */
/** Imobilização (GAS p. 34): pré-req Agarrar Agressivo + Força 13;
 * após 1 rodada de agarramento, ação padrão p/ manter + ação de
 * movimento p/ melhorar; sufocamento Dif 7 + Força a cada
 * manutenção, −1 na Precisão de Vigor a cada teste seguinte, dano
 * fixo = Precisão de Força, sem bônus de Força. */
/** v3.34.0 (Onda 25) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Circo de Laser (H2 p. 117–118): 1 laser por nível usado, 2 de
 * dano base cada; refazer o teste (alvo defendeu) causa metade do
 * dano base, integral a partir do Nv 9. */
/** Nendo Bunshin Volátil (H2 p. 80): chakra = nível usado + 3,
 * argila = nível usado; Inflamável Nv 8 no Modo Contínuo. */
/** v3.35.0 (Onda 26) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Genkai Hakuri (H2 p. 75–76): prepara (padrão) e expande no turno
 * seguinte (padrão); alcance 5+Esp, esfera 0,5×Esp de diâmetro,
 * dano nível do poder+Esp, chakra nível usado, defesa −2 na área. */
/** Shintenshin (LB p. 196–198): alcance 5+Int, duração 1 dia/nível,
 * chakra = nível do poder, corpo a no máximo 100× o alcance. */
export function planoShintenshin(nivelPoder, inteligencia) {
  const n = nn(nivelPoder);
  const alcance = 5 + Math.max(0, dec(inteligencia));
  return { alcance, duracaoDias: n, custoChakra: n,
    distanciaMaximaCorpo: 100 * alcance };
}

/** v3.36.0 (Onda 27) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Elbow (H1 p. 61–63): Dif padrão Nintaijutsu 7+nível usado+
 * ½Força (↑), Elbow +2; arremesso 5m+1m/Força, sem cair; Nv 5
 * afasta metade mesmo se o alvo passar no Vigor. */
export function planoElbow(forca, nivelUsado) {
  const f = Math.max(0, dec(forca));
  const n = nn(nivelUsado);
  const distancia = 5 + f;
  return { difVigor: 9 + n + Math.ceil(f / 2),
    distanciaArremesso: distancia,
    distanciaSePassarNv5: distancia / 2, alvoCai: false };
}
/** Straight (H1 p. 61–63): avanço rápido de no mínimo 10m;
 * arremesso 10m+2m/Força e caído (falhando no Vigor); Nv 6 +2 em
 * Agilidade no teste de finta acelerada do avanço. */
/** v3.37.0 (Onda 28) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Mane Shuriken (LB p. 170–171): alcance curto 5+2/nível,
 * chakra 1/nível, concentração máx. 2 turnos; −2 em Esquiva/
 * Antecipar se o alvo não conhecer a intenção do arremesso. */
export function planoKageManeShuriken(nivelPoder) {
  const n = nn(nivelPoder);
  return { alcance: 5 + 2 * n, custoChakra: n,
    duracaoMaxTurnos: 2, penalidadeEsquivaAntecipar: -2 };
}
/** Shindenshin (LB p. 199): alcance médio 10+2/Int, alvos
 * simultâneos = nível, chakra = nível; Sensor de Mentes
 * 10+2/Rastrear por 2 de chakra (sustentada). */
export function planoShindenshin(nivelPoder, inteligencia, rastrear) {
  const n = nn(nivelPoder);
  return { alcance: 10 + 2 * Math.max(0, dec(inteligencia)),
    alvosSimultaneos: n, custoChakra: n,
    alcanceSensorMentes: 10 + 2 * Math.max(0, dec(rastrear)),
    custoSensorMentes: 2 };
}

/** v3.38.0 (Onda 29) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Kubishibari (LB p. 171): 1 alvo a cada 6 de Espírito,
 * chakra 1/nível, dano fixo de sufocamento = nível usado por
 * turno (fim do turno do usuário). */
/** Shinranshin (LB p. 200): alcance médio 10+2/Int, chakra =
 * nível, duração concentração. */
/** v3.39.0 (Onda 30) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Mane (LB p. 169–170): alcance curto 5+2/nível, chakra
 * 1/nível, concentração; Nv 9 (Sombra Perfeita): sustentada. */
export function planoKageMane(nivelPoder) {
  const n = nn(nivelPoder);
  return { alcance: 5 + 2 * n, custoChakra: n,
    duracao: n >= 9 ? "sustentada" : "concentração" };
}
/** Kageyose (LB p. 171–172): alcance curto 5+2/nível, chakra
 * 1/nível, máx. 2 filamentos/nível usado; Algemar prende 1 alvo
 * para cada 2 filamentos; dureza = nível usado + 1/2 Inteligência
 * (livro não diz arredondamento — conta exata, sem inventar). */
export function planoKageyose(nivelPoder, inteligencia) {
  const n = nn(nivelPoder);
  return { alcance: 5 + 2 * n, custoChakra: n, filamentosMax: 2 * n,
    alvosAlgemar: n,
    durezaFilamento: n + Math.max(0, dec(inteligencia)) / 2 };
}

/** Onda 75 — mapa efeitoId -> plano* órfão: custo/Dif p/ linha
 * de card. Fora do mapa = sem linha, sem chute. */
export function linhasPlanoEfeito(efeitoId, o = {}) {
  const { nivelUsado = 1, inteligencia = 0, rastrear = 0,
    forca = 0, espirito = 0 } = o ?? {};
  const n = nivelNaFaixa(_descritorRestritoPorEfeito(efeitoId), nivelUsado);
  switch (efeitoId) {
    case "shintenshin": {
      const p = planoShintenshin(n, inteligencia);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; duração ${p.duracaoDias} dia(s); corpo a até ${p.distanciaMaximaCorpo} m (LB p. 196–198).`] };
    }
    case "shindenshin": {
      const p = planoShindenshin(n, inteligencia, rastrear);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; alvos simultâneos ${p.alvosSimultaneos} (LB p. 199). Sensor de Mentes é o sentido pago à parte (${p.custoSensorMentes} chakra, alcance ${p.alcanceSensorMentes} m).`] };
    }
    case "kageMane": {
      const p = planoKageMane(n);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; duração ${p.duracao} (LB p. 169–170).`] };
    }
    case "kageyose": {
      const p = planoKageyose(n, inteligencia);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; filamentos máx. ${p.filamentosMax}; dureza ${p.durezaFilamento} (LB p. 171–172).`] };
    }
    case "kageManeShuriken": {
      const p = planoKageManeShuriken(n);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; concentração máx. ${p.duracaoMaxTurnos} turnos (LB p. 170–171).`] };
    }
    case "elbow": {
      const p = planoElbow(forca, n);
      return { custoChakra: null,
        linhas: [`Alvo testa Vigor Dif ${p.difVigor}; arremesso ${p.distanciaArremesso} m (H1 p. 61–63).`] };
    }
    default: {
      // Onda 84: mesma tabela do descritor — custo do card = custo
      // prometido, sem segunda fonte.
      const formula = pp(CUSTO_FORMULA_EFEITO, efeitoId);
      return formula
        ? { custoChakra: resolverCustoChakra({ formula }, n),
            linhas: [`Custo de chakra: ${resolverCustoChakra({ formula }, n)} (fórmula ${formula}, nível usado ${n}).`] }
        : { custoChakra: null, linhas: [] };
    }
  }
}

/** v3.40.0 (Onda 31) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Shōkaichuu (LB p. 144–145): 1 grupo de 100 por Lidar com
 * Animais; liberar livre/comandar padrão sem chakra; cada grupo
 * cobre 20m de raio e retorna no início do 5º turno; não ataca. */
/** Rinkaichuu (LB p. 146–147): 1 grupo por Lidar com Animais;
 * dano fixo/turno = 1 por rinkaichuu (grupo) que infectou; Vigor
 * Dif 7+Lidar p/ não ficar atordoado 1 turno e fatigado. */
/** v3.41.0 (Onda 32) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Tenketsu Byakugan (LB p. 158–159): Vigor Dif 7+2x nível de
 * Juuken; falha sela 1 tenketsu e o alvo perde 2 de chakra. */
/** Mangekyou Sharingan (LB p. 183): 10 Pontos de Visão; ofuscado
 * 1 com 7 pontos restantes, 2 com 4, 3 com 1. */
/** Jiraiken Explosão Controlada (H2 p. 21): cone/linha de 1m por
 * nível de Espírito; dano nível + ½Espírito + 2; Dif nível +
 * ½Espírito + 9; custo = nível do Poder (sem arredondamento
 * inventado no ½). */
/** Gedō Naraka Maior (H1 p. 75): 1 chakra recupera 3 de
 * Vitalidade do corpo reanimado, máximo igual ao Espírito. */
/** Chibaku Tensei (H1 p. 74–75): completa, 10 chakra, bola a
 * 75m atraindo em 100m; resistir Dif 11+CD sem defesas básicas;
 * absorção 5x Espírito (esfera) / 10x (planetoide), dureza zero;
 * queda Dif 27 ou 40 de dano fixo. */
/** Tentáculo de Fios (H2 p. 59–61): alcance 10m+Ocultismo (terra:
 * metade); custo ½Ocultismo arredondado p/ cima, dobrado no
 * Aumento de Número (adicionais até ½Ocultismo, sem arredondamento
 * inventado); dureza 2+Ocultismo; dano de arma +3. */
/** Senninka Nv 1 (H1 p. 79–81): 1 chakra/nível liberado + 1 por
 * bônus; cada nível = 25% (100% no Nv 4); bônus máx. 1/nível até
 * 4; liberar até metade = parcial, acima = movimento. */
/** Nintaijutsu (H1 p. 61–62): dano/Dif = nível usado + 1/2 Força
 * (cima; Dif soma 7); avanço rápido mínimo 10m. */
/** Ebulição (GAS p. 103–105): custo = nível usado (mín. do efeito);
 * Dif/dano reusam as contas de config.mjs, sem duplicar fórmula. */
/** Tessenjutsu (H2 p. 130–132): aptidões restritas do Leque
 * Gigante — leitura; executor segue assistido. */
/** Zetsu Seitai (H2 p. 132–135): Anatomia/Clone/Elementos e
 * efeitos Mokuton exclusivos — leitura; executor assistido. */
/** Armas Especiais (H2 Cap. III p. 136–140): Bastão de Yagura e
 * Tesouros Sagrados dos Seis Caminhos — leitura; executor segue
 * como está (item/assistido, sem seletor novo). */
/** Kuchiyose: Rashoumon (H2 Cap. IV p. 140–142): aptidão comum,
 * não segue o poder Kuchiyose — leitura; executor segue como está. */
/** Poderes das Bijuus p/ não-Jinchuuriki (GAS p. 100–107): os 5
 * poderes em conta fechada de leitura; executor segue como está. */
/** v3.76.0 (Onda 67, lote 57) — Venefício (GAS p. 73–76, revisão
 * prevalece): contas fechadas de leitura; dose/veneno específico
 * segue item da mesa, executor não muda. Dif de testes da
 * categoria = base + ½ Venefício (Especial = Dif Dokujutsu). */
/** Espelho d'Água (GAS p. 101–102): custo = técnica anulada, mín. 3. */
/** Sufocamento (LB p. 278): Vigor por turno p/ prender a respiração;
 * cada falha causa o dano fixo do efeito (sem valor no efeito: = NC).
 * A Dif é do efeito que sufoca — sem Dif guardada, não rola (null).
 * Vit 0 = inconsciente e continua sofrendo até a morte. */
export function planoSufocamento(o = {}) {
  const { danoFixo = null, nc = 0, dif = null } = obj(o), danoNum = dec(danoFixo, NaN), difNum = dec(dif, NaN);
  return { teste: "vigor",
    dif: Number.isFinite(difNum) ? Math.floor(difNum) : null,
    danoFixo: Number.isFinite(danoNum)
      ? Math.max(0, Math.floor(danoNum)) : nn(nc),
    fonte: "LB p. 278" };
}

/** Catálogo comprável LB p. 140 (Tabela de Itens e Serviços):
 * preço/compartimentos transcritos; serviço não vira item na ficha
 * (só debita + card). Por km = quantidade é a distância. */
const _lb140 = (id, nome, preco, compartimentos, extra = {}) =>
  congelar({ id, nome, preco, compartimentos, fonte: "LB p. 140", ...extra });
export const CATALOGO_ITENS_SERVICOS_LB140 = congelar([
  _lb140("algemas", "Algemas", 15, "1 item/1 comp."),
  _lb140("coldreBolsaCinto", "Coldre/Bolsa com cinto", 1, "+1 comp."),
  _lb140("corda15m", "Corda (15m)", 1, "1 item/1 comp."),
  _lb140("kitArtesao", "Kit de artesão (5 usos)", 30, "1 item/1 comp."),
  _lb140("kitFerramentas", "Kit de ferramentas (5 usos)", 30, "1 item/1 comp."),
  _lb140("kitMedicamentos", "Kit de medicamentos (5 usos)", 50, "1 item/1 comp."),
  _lb140("kitLaboratorio", "Kit de Laboratório (5 usos)", 50, "1 item/1 comp."),
  _lb140("instrumentoMusical", "Instrumento Musical", 50, "1 item/1 comp."),
  _lb140("lanterna", "Lanterna", 7, "1 item/1 comp."),
  _lb140("mochila", "Mochila", 2, "+4 comp."),
  _lb140("caneta", "Caneta", 1, "—"),
  _lb140("pergaminhoJutsus", "Pergaminho (Jutsus)", 10, "1 item/1 comp."),
  _lb140("pergaminhoEscrita", "Pergaminho (escrita)", 1, "6 itens/1 comp."),
  _lb140("tarjaEspecialSelos", "Tarja especial (selos)", 10, "6 itens/1 comp."),
  _lb140("sacoDeDormir", "Saco de dormir", 1, "1 item/2 comp."),
  _lb140("racaoDeViagem", "Ração de viagem (por dia)", 1, "6 itens/1 comp."),
  _lb140("pilulasDoSoldado", "Pílulas do Soldado (frasco com 10)", 50, "1 item/1 comp."),
  _lb140("bebida", "Bebida", 1, "—", { servico: true }),
  _lb140("estadia", "Estadia (por noite)", 5, "—", { servico: true }),
  _lb140("refeicao", "Refeição", 3, "—", { servico: true }),
  _lb140("mensageiro", "Mensageiro (por km)", 1, "—", { servico: true }),
  _lb140("caoDeGuarda", "Cão de guarda", 50, "—"),
  _lb140("cavalo", "Cavalo", 75, "—"),
  _lb140("estabulo", "Estábulo (por dia)", 2, "—", { servico: true }),
  _lb140("sela", "Sela", 20, "—"),
  _lb140("carroca", "Carroça", 30, "—"),
  _lb140("carruagem", "Carruagem", 100, "—"),
  _lb140("canoa", "Canoa", 50, "—"),
  _lb140("conducaoTerrestre", "Condução Terrestre (por km)", 1, "—", { servico: true }),
  _lb140("conducaoMaritima", "Condução Marítima (por km)", 3, "—", { servico: true })
]);
/** Dados de compra do catálogo LB140 p/ comprarItem (sem id: cria).
 * Onda 88: ocupação declarada ("1 item/1 comp.", "6 itens/1 comp.")
 * vira system.compartimentos (ocupação, LB p. 127 — a ficha soma
 * contra o limite); "+N comp." é capacidade concedida e "—" é sem
 * ocupação, ambos 0 aqui. */
export function dadosCompraCatalogo(id) {
  const item = CATALOGO_ITENS_SERVICOS_LB140.find((i) => i.id === id);
  if (!item) return null;
  const ocupacao = Number(String(item.compartimentos).match(/\/(\d+) comp/)?.[1] ?? 0);
  return { name: item.nome, type: "equipamento", servico: !!item.servico,
    system: { descricao: `${item.nome} — ${item.preco} Ryos; compartimentos: ${item.compartimentos} (LB p. 140).`,
      tipo: item.servico ? "Serviço" : "Item geral", categoria: "Itens e Serviços",
      preco: item.preco, compartimentos: ocupacao, fonte: item.fonte,
      snsId: `sns.equipamento.${item.id}` } };
}

/** v3.17.0 Onda 8 — atores/criação/privacidade (puros, sem Foundry). */

/** PdM (LB p. 280–281): completo = ficha de PJ; simplificado = nível
 * limite/estilo, sem distribuir perícias (teste usa o atributo),
 * Vitalidade/Chakra ajustáveis livremente; capanga = não construir
 * ficha, precisão sugerida 3+NC, dano sugerido NC−3, 1 Vitalidade,
 * sem crítico/golpe de misericórdia contra não-capanga (grau máx. 3),
 * sem ataque oportuno contra não-capanga, falha automática em teste
 * de atributo/perícia (exceção: Parceiros), não-capanga pode simular
 * 1 dado contra ele. Só marca/exibe — o motor não impõe o capanga. */
export function apresentacaoPdM(e = {}) {
  e = obj(e); const { modo = "completo", nc = 4 } = e;
  const estilo = typeof e.estilo === "string" ? e.estilo : "";
  const m = ["completo", "simplificado", "capanga"].includes(modo) ? modo : "completo";
  const n = nn(nc);
  if (m === "simplificado") return { modo: m, nc: n, estilo,
    ajustes: ["PdM simplificado (LB p. 280–281): nível limite e estilo; máximo nos atributos do estilo.",
      "Sem distribuir perícias: teste de perícia usa o atributo.",
      "Vitalidade e Chakra ajustáveis livremente pelo mestre."] };
  if (m === "capanga") return { modo: m, nc: n, estilo,
    precisaoSugerida: 3 + n, danoSugerido: Math.max(0, n - 3), vitalidade: 1,
    ajustes: [`Capanga (LB p. 281): precisão de ataque/defesa sugerida ${3 + n} (3+NC), dano sugerido ${Math.max(0, n - 3)} (NC−3), 1 de Vitalidade.`,
      "Sem crítico nem golpe de misericórdia contra não-capanga (grau máximo 3); sem ataque oportuno contra não-capanga.",
      "Falha automática em teste de atributo/perícia (exceção: Parceiros); não-capanga pode simular 1 dado contra ele.",
      "Marca e exibição apenas: o sistema não impõe estas regras no motor — a mesa aplica."] };
  return { modo: m, nc: n, estilo,
    ajustes: ["PdM completo (LB p. 280): ficha completa, mesmos passos do PJ."] };
}

/** Invocação NC<4 (LB p. 225–226): sem pontos nem aptidões. */
export function invocacaoSemPontos(nc) {
  const n = dec(nc, NaN); return Number.isFinite(n) && n < 4;
}

/** Rolagem informativa respeita o seletor do núcleo (gm/blind/self);
 * valor desconhecido volta a público. Card transacional (proposta/
 * botão que outro clica) continua público por quem chama. */
export function modoMensagemInformativa(modoCore) {
  return ["public", "gm", "blind", "self", "ic"].includes(modoCore) ? modoCore : "public";
}

/** Picker: filtra o índice por livro/categoria/clã/NC/texto
 * (sem nível passa no NC). Onda 132 — filtros 1× e igualdade
 * direta p/ entrada pré-normalizada (picker, no render). */
export function filtrarIndiceCompendio(entradas, filtros) {
  const { livro = "", categoria = "", claId = "", ncMax = null, texto = "" } = obj(filtros);
  const norm = (v) => (typeof v === "string" ? v.trim().toLowerCase() : "");
  const igual = (v, n) => v === n || norm(v) === n; // picker pré-normalizado
  const [l, c, cl, t] = [livro, categoria, claId, texto].map(norm), nc = ncMax == null ? null : dec(ncMax, NaN);
  return listaOu(entradas).filter((e) => e && typeof e === "object"
    && (!l || igual(e.livro, l)) && (!c || igual(e.categoria, c)) && (!cl || igual(e.claId, cl))
    && (nc === null || dec(e.nivel) <= nc)
    && (!t || (typeof e.name === "string" && e.name.includes(t)) || norm(e.name).includes(t)));
}

/* ---
 * v3.19.0 (Onda 10) — clones, Kyoudo, técnicas de aptidão fechadas,
 * descritor de área e orçamento de DOM. Puro/testável; documents.mjs
 * guarda estado/cria ator-token-região. Só número do catálogo/livro;
 * arredondamento que o texto não declara não é inventado (fração
 * exata fica fração; divisão do Kage: maior fração com o usuário).
 * --- */

/** Plano de criação de clones (LB p. 76–80). tipo: generico|kage|mizu|iwa. */
export function planoClone(o = {}) {
  o = obj(o); const { verdadeiro = false, perfeito = false, baika = false } = o,
    tipo = txt(o.tipo) ?? "generico";
  const nivel = inteiro(o.nivel, 1), ativos = nn(o.ativos), q = nn(o.quantidade);
  const chakra = dec(o.chakra), vitalidade = dec(o.vitalidade);
  const perf = sim(perfeito), verd = sim(verdadeiro), maximo = perf ? 6 : verd ? 1 : (nivel >= 2 ? 6 : 2);
  const base = { maximo, quantidade: q, tipo, custoChakra: tipo === "kage" ? 0 : q, custoVitalidade: tipo === "kage" ? 3 * q : 0,
    clone: { vitalidade: tipo === "iwa" ? pos(o.vitalidadeMax) / 5 : 1,
      chakra: 0, penalidadeTestes: perf ? 0 : -3,
      falhaHabilidadeCombate: nivel >= 2 && !perf,
      verdadeiro: verd, perfeito: perf },
    chakraUsuarioDepois: null };
  if (!["generico", "kage", "mizu", "iwa"].includes(tipo))
    return { ...base, ok: false,
      motivo: `Tipo de clone não consta: ${typeof tipo === "string" ? tipo : "inválido"} (LB p. 76–80).` };
  if (sim(baika)) return { ...base, ok: false,
    motivo: "Não pode usar Clone enquanto estiver sob efeito do Baika no Jutsu (LB p. 151–152)." };
  if (q < 1) return { ...base, ok: false, motivo: "Quantidade de clones precisa ser ao menos 1." };
  if (ativos + q > maximo) return { ...base, ok: false,
    motivo: `Máximo de ${maximo} clone(s) simultâneo(s) (LB p. 76–78); ativos: ${ativos}.` };
  if (tipo === "kage" && ativos > 0) return { ...base, ok: false,
    motivo: "Kage Bunshin: desfaça os clones existentes para criar novos (LB p. 79–80)." };
  if (chakra < base.custoChakra) return { ...base, ok: false,
    motivo: `Chakra insuficiente (${base.custoChakra}, 1 por clone — LB p. 76).` };
  if (vitalidade < base.custoVitalidade) return { ...base, ok: false,
    motivo: `Vitalidade insuficiente (${base.custoVitalidade}, 3 por cópia Kage — LB p. 79–80).` };
  if (tipo === "kage") {
    // Divide o chakra igualmente; maior fração com o usuário.
    base.clone.chakra = Math.floor(chakra / (q + 1));
    base.chakraUsuarioDepois = chakra - base.clone.chakra * q;
  }
  return { ...base, ok: true, motivo: null };
}

/** Estado do Kyoudo Kyouka acumulado (LB p. 80–81). */
export function estadoKyoudo(e = {}) {
  e = obj(e); const nivel = inteiro(e.nivel, 1), esp = pos(e.espirito);
  return { nivel: nivel >= 2 ? 2 : 1, acaoAcumular: nivel >= 2 ? "movimento" : "parcial",
    danoBase: (nivel >= 2 ? esp : esp / 2) + pos(e.iryou), custoChakra: esp / 2,
    difAcrobacia: 9 + esp, fonte: "LB p. 80–81" };
}

/**
 * Técnicas de aptidão com conta fechada no catálogo (antes só card
 * genérico): Fascinar (LB p. 80), Oiroke (GAS p. 43), Encantar
 * (GAS p. 41–43), Miragem (LB p. 82), Trabalho Duro (LB p. 83–84).
 * Atitude/atração/conteúdo da ilusão continuam da mesa.
 */
export function planoTecnicaAptidao(id, o = {}) {
  o = obj(o); const { emCombate = false, opcao = "", categoriaTamanho, espirito, concentracao, nivelRaiton, quantidade } = o;
  const ncAlvo = dec(o.ncAlvo), disfarce = dec(o.disfarce), int = dec(o.inteligencia);
  switch (id) {
    case "fascinar":
      return { ok: true, id, custoChakra: 3, dif: 6 + int, teste: "Inteligência",
        alcanceMaximo: 5, fonte: "LB p. 80",
        nota: "Alvo fascinado pelo restante da cena; mesmo alvo no máximo 1×/cena por esta aptidão; dano quebra." };
    case "oirokeNoJutsu":
      return { ok: true, id, custoChakra: 3,
        dif: 7 + ncAlvo / 2 + disfarce / 2,
        teste: "Inteligência", fonte: "GAS p. 43",
        nota: "Só se o alvo sentir atração pelo gênero escolhido (mesa); sustentando, usuário desprevenido." };
    case "encantar":
      return { ok: true, id, custoChakra: 3,
        dif: 6 + int - (sim(emCombate) ? 6 : 0), teste: "Inteligência",
        fonte: "GAS p. 41–43",
        nota: "Atitude muda 1 estágio; em combate Dif −6. Com Magen/Encanto Profundo ver texto (custo/Dif próprios)." };
    case "miragem": {
      const cat = Math.max(1, inteiro(categoriaTamanho, 1));
      const maxCat = int >= 16 ? 4 : int >= 12 ? 3 : int >= 8 ? 2 : 1;
      return cat <= maxCat
        ? { ok: true, id, custoChakra: cat, categoriaTamanho: cat,
            categoriaMaxima: maxCat, alcanceMaximo: 5, fonte: "LB p. 82",
            nota: "1 de chakra por categoria de tamanho; tamanho máximo pela Inteligência." }
        : { ok: false, id, categoriaTamanho: cat, categoriaMaxima: maxCat,
            fonte: "LB p. 82",
            motivo: `Miragem: Inteligência ${int} permite até a categoria ${maxCat} (pequeno; médio Int 8; grande Int 12; enorme Int 16 — LB p. 82).` };
    }
    case "trabalhoDuro": {
      const o = { deslocamento: { seletor: "deslocamento", valor: 5 },
        precisaoAtaque: { seletor: "precisaoAtaque", valor: 1 },
        precisaoDefesa: { seletor: "precisaoDefesa", valor: 1 },
        danoBase: { seletor: "danoBase", valor: 1 },
        dificuldadeResistenciaTecnicas:
          { seletor: "dificuldadeResistenciaTecnicas", valor: 1 } };
      const m = pp(o, opcao);
      return m ? { ok: true, id, custoChakra: 0, modificador: { ...m, opcao },
          fonte: "LB p. 83–84",
          nota: "Uma bonificação por turno, até o início do próximo turno." }
        : { ok: false, id, fonte: "LB p. 83–84",
            motivo: `Trabalho Duro: opção "${tx(opcao)}" não consta (LB p. 83–84).` };
    }
    // Onda 75: aptidões fechadas de custo em fórmula debitavam 0
    // no card genérico — custo estruturado aqui, resto é mesa.
    case "haremuNoJutsu":
      return { ok: true, id, custoChakra: 3,
        dif: difHaremu(ncAlvo, disfarce), teste: "Inteligência",
        fonte: "GAS p. 43–44",
        nota: "3 de chakra da técnica; clones (mín. 4, ≥2 executando) pagos à parte/mesa confere — não recobrados aqui." };
    case "raigouSenjusatsu": {
      const esp = pos(espirito);
      return { ok: true, id, custoChakra: Math.ceil(esp / 2),
        dif: difRaigou(concentracao), teste: "Vigor", fonte: "GAS p. 44–45",
        nota: `Custo ½ Espírito (↑); socos = Concentração (${socosRaigou(concentracao)}), alcance ${alcanceRaigou(esp, concentracao)} m.` };
    }
    case "raitonKageBunshin": {
      const clones = Math.max(1, inteiro(quantidade, 1));
      return { ok: true, id,
        custoChakra: nn(nivelRaiton) + clones,
        fonte: "GAS p. 45–46",
        nota: `Nível de Raiton + 1 por clone (${clones}); ao desfazer, dano = nível de Raiton usado, sem grau (mesa).` };
    }
    case "shurikenKageBunshin":
      return { ok: true, id, custoChakra: opcao === "3" ? 3 : 1,
        fonte: "LB p. 76–80",
        nota: "1 ou 3 de chakra conforme o texto/quantidade — padrão 1; opção '3' p/ a versão de 3 (mesa confere)." };
    case "regeneracaoDeVigor": {
      const esp = pos(espirito);
      const manutencao = opcao === "manutencao";
      const p = planoRegeneracaoVigor(esp, { manutencao });
      return { ok: true, id, custoChakra: Math.ceil(p.custoChakra),
        fonte: "H2 p. 13–14",
        nota: `${manutencao ? "Manutenção ¼ Espírito (↑), sem dano" : "Mordida inicial ½ Espírito (↑), 3 de dano fixo no Uzumaki"}; aliado cura ${p.curaVitalidade} Vit e ${p.curaChakra} chakra (mesa aplica no aliado).` };
    }
    default:
      return { ok: false, id: txt(id), motivo: `Técnica de aptidão sem conta fechada catalogada: ${tx(id)}.` };
  }
}

/**
 * Descritor estruturado de área de efeito comum (LB p. 86–88, 94):
 * forma fechada + tamanho em metros a partir do texto catalogado.
 * Sem forma no livro/catálogo => null (nenhuma região, nunca chutar).
 * Tamanho padrão do Ninpou = 1 m/Espírito (LB p. 94); dobro/triplo e
 * fórmulas fixas vêm do alvo catalogado de cada efeito.
 */
const AREAS_EFEITO = congelar({
  restringente: { forma: "circulo", tamanho: "padrao" },
  coluna: { forma: "cilindro", tamanho: "padrao" },
  nuvem: { forma: "circulo", tamanho: "dobro" },
  soproDestrutivo: { forma: "cone", tamanho: "padrao" },
  correnteza: { forma: "onda", tamanho: "padrao" },
  missil: { forma: "linha", tamanho: "padrao" },
  ondaExplosiva: { forma: "circulo", tamanho: "dobro", escolhaForma: "meia-esfera ou círculo" },
  purificar: { forma: "circulo", tamanho: "padrao" },
  desastre: { forma: "circulo", tamanho: "triplo" },
  tremor: { forma: "circulo", tamanho: "fixo2", nivelDobroPadrao: 4 },
  venenoso: { forma: "cone", tamanho: "padrao" },
  inflamavel: { forma: "circulo", tamanho: "padrao" },
  meteoros: { forma: "circulo", tamanho: "fixo5", quantidade: 6 },
  descarga: { forma: "circulo", tamanho: "padrao", escolhaForma: "meia-esfera ou círculo" },
  nevoa: { forma: "circulo", tamanho: "30+3esp" },
  colisaoDeOndas: { forma: "onda", tamanho: "padrao" },
  ninjutsuNoWana: { forma: "circulo", tamanho: "0,5int" },
  chakraNoSouin: { forma: "circulo", tamanho: "1int" }
});
export function descritorAreaEfeito(efeitoId, o = {}) {
  o = obj(o); const { nivelUsado = null } = o;
  const a = pp(AREAS_EFEITO, efeitoId);
  if (!a) return null;
  const esp = pos(o.espirito), int = pos(o.inteligencia);
  let tamanho = null;
  switch (a.tamanho) {
    case "padrao": tamanho = esp; break;
    case "dobro": tamanho = 2 * esp; break;
    case "triplo": tamanho = 3 * esp; break;
    case "fixo2": tamanho = inteiro(nivelUsado) >= (a.nivelDobroPadrao ?? 99) ? esp : 2; break;
    case "fixo5": tamanho = 5; break;
    case "30+3esp": tamanho = 30 + 3 * esp; break;
    case "0,5int": tamanho = int / 2; break;
    case "1int": tamanho = int; break;
  }
  const circular = ["circulo", "cilindro"].includes(a.forma);
  return { efeitoId, forma: a.forma, tamanho, diametro: circular ? tamanho : null, comprimento: circular ? null : tamanho,
    largura: a.forma === "linha" ? 1 : a.forma === "onda" ? tamanho : null,
    altura: ["cilindro", "onda"].includes(a.forma) ? tamanho : null,
    quantidade: a.quantidade ?? 1, escolhaForma: a.escolhaForma ?? null,
    fonte: "LB p. 86–88, 94" };
}

/**
 * Shape de Scene Region v14 a partir do descritor (estudo canvas):
 * círculo/cilindro = circle com raio = diâmetro/2 (nunca o dobro);
 * cone sem ângulo no livro: largura final = comprimento vira ângulo
 * derivado registrado, não regra citada. Posição/direção são da cena.
 */
export function shapeRegiaoArea(descritor, o = {}) {
  if (!descritor || typeof descritor !== "object") return null;
  o = obj(o);
  const x = dec(o.x), y = dec(o.y), rot = dec(o.direcaoGraus);
  const ppm = Math.max(1, dec(o.pixelsPorMetro, 50));
  if (["circulo", "cilindro"].includes(descritor.forma))
    return { type: "circle", x, y, radius: (pos(descritor.diametro) / 2) * ppm };
  if (descritor.forma === "cone")
    return { type: "cone", x, y, radius: pos(descritor.comprimento) * ppm,
      angle: 2 * Math.atan(0.5) * 180 / Math.PI, rotation: rot,
      _notaAngulo: "derivado largura=comprimento (LB p. 87); ângulo não consta" };
  if (!["linha", "onda"].includes(descritor.forma)) return null;
  // linha (largura 1m, LB p. 88) e onda (largura = tamanho)
  return { type: "line", x, y, length: pos(descritor.comprimento) * ppm,
    width: Math.max(0, dec(descritor.largura, 1)) * ppm, rotation: rot };
}

/** Orçamento de DOM por aba/carta (referência mestra: aba ≤ ~600 nós). */
export function avaliarOrcamentoDom(contagens = {}, teto = 600) {
  teto = Math.max(0, dec(teto, 600));
  const partes = Object.entries(obj(contagens)).map(([nome, nos]) => ({ nome, nos: nn(nos), ok: nn(nos) <= teto }));
  return { teto, partes, ok: partes.every((p) => p.ok),
    total: partes.reduce((s, p) => s + p.nos, 0) };
}
