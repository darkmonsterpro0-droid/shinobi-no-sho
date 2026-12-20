/**
 * automacao.mjs — motor genérico de descritores (frente A, v3.3.0 lote).
 *
 * Um descritor normalizado por aptidão (restrita/não restrita), poder
 * comum/restrito, efeito, hijutsu e clã dos catálogos existentes
 * (config.mjs / efeitos-hijutsu.mjs / registro.mjs) + as 45+10
 * aptidões ausentes de catalogo-aptidoes-completo.mjs
 * (auditoria-50/aptidoes.md §3/§5, poderes-hijutsus-clas.md,
 * hud-arquitetura.md §8, regras-qualidade.md §2).
 *
 * Regras do motor:
 * - Identidade estável: snsId/actionId derivados de ids guardados,
 *   nunca do nome exibido. Sem `if` por nome: exceção só como dado
 *   catalogado com fonte (SUPERFICIE_EXCECOES, FORA_DO_HUD,
 *   EXCECOES_HIJUTSU, EXCECOES_COBERTURA).
 * - Modificador só nasce de campo estruturado (bonus[], dano,
 *   resistencia, danoAdicional...). Texto livre nunca vira número.
 * - Executor "fechado" quando há dado estruturado (custo, bônus,
 *   modo, modelo de escolha); "assistido" quando só há texto/mesa:
 *   gera proposta/card/delta somente de custo/nível/limite
 *   conhecidos e marca `contextoMesa: true`. Custo null em restrito
 *   = não consta (nunca chutar 0 nem nível).
 * - Sem snapshot: descritor lê o catálogo central; item do ator
 *   guarda só identidade + escolhas (resolverEscolhasRestrito).
 * - Módulo puro: sem Foundry, testável em Node.
 */
import {
  APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, APTIDOES_KUGUTSU, APTIDOES_SAMURAI,
  APTIDOES_SELOS_SAMURAI, GENIALIDADE_APTIDOES, PODERES_COMUNS, PODERES_BIJUU,
  JUTSUS_BASICOS, EFEITOS_HIJUTSU, EFEITOS_CLA, HIJUTSU_DETALHES, CLAS,
  MODOS, MODOS_MANOBRA_DETALHES, USOS_DIRETOS_APTIDAO, grupoDoModo,
  tiersEfeitoComum, escaparHtmlChat, aptidaoPorNome, efeitoRestritoPorNome,
  danoBaseEbulicao, difEbulicao, nivelMinimoEbulicao, espacosCoracaoJiongu,
  danoArmaNekozume, difEscapeSangoshou, durezaCorais, absorcaoCorais,
  custoEspelhoAgua, alcanceYouton, tamanhoYouton, bonusForcaVapor,
  custoForcaVapor, bonusAgiAceleracaoVapor, deslocamentoBolhaFlutuante
} from "./config.mjs";
import { ACOES_CANONICAS, validarRegistroAcoes, validarTiposHijutsu, EXCECOES_HIJUTSU as EXCECOES_HIJUTSU_REGISTRO } from "./registro.mjs";
import { APTIDOES_AUSENTES } from "./catalogo-aptidoes-completo.mjs";

/** Escape reutilizável: reexporta o de config.mjs, sem duplicar. */
export const escaparHtml = escaparHtmlChat;

export const SUPERFICIES = Object.freeze(
  ["modo", "acao", "passiva", "defesa", "reacao", "controle"]);
export const EXECUTORES = Object.freeze(["fechado", "assistido"]);
export const CATEGORIAS_ACAO = Object.freeze(
  ["padrao", "movimento", "parcial", "completa", "livre", "reacao", "concentracao"]);

/**
 * Superfície que o campo estruturado não declara, catalogada com
 * fonte (auditoria-50). Não é lógica por nome: é dado de exceção.
 */
export const SUPERFICIE_EXCECOES = Object.freeze({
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
  kawarimi: { superficie: "defesa", fonte: "auditoria-50/poderes-hijutsus-clas.md §2 (LB p. 123–125)" }
});

/** Fora do HUD por decisão vigente — classificado, sem botão. */
export const FORA_DO_HUD = Object.freeze({
  ataqueEmMovimento: "movimento do jogador, sem automação (decisão vigente)",
  retiradaRapida: "movimento do jogador, sem automação (decisão vigente)",
  auxiliadorEspecialista: "Auxiliar Aliado fora do HUD (v2.94.3); cálculo Dif−5 já existe",
  avaliadorPerigo: "Avaliar fora do HUD (v2.94.3); +2/ação já calculados",
  kinobori: "fora do HUD por decisão vigente (LB p. 123–125)",
  shunshin: "fora do HUD por decisão vigente (LB p. 123–125)",
  tadayou: "fora do HUD por decisão vigente (LB p. 123–125)",
  iaigiri: "só como Ataque de Misericórdia, fora do HUD até segunda ordem (H1 p. 78)",
  agarrarAgressivo: "Agarrar fora da automação por decisão de Ricardo (2026-12-17); aptidão continua no catálogo/compêndio",
  imobilizacao: "Imobilização depende de Agarrar, fora da automação por decisão de Ricardo (2026-12-17); aptidão continua no catálogo/compêndio"
});

/** Remissões/duplicidades conhecidas: um descritor só, exceção nomeada. */
export const EXCECOES_COBERTURA = Object.freeze([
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
  "clonePerfeito", "kyoudoKyouka", "fascinar", "miragem", "encantar",
  "sensor", "tecnicaEficiente",
  // v3.22.0 (Onda 13): fluxo já existia (usarAptidaoCombate, gatilhos
  // no card, meta de controle, rolls próprios, Envenenar/Oiroke/
  // Trabalho Duro) — descritor defasado, não falta de fluxo.
  "dePe", "rolamento", "periciaInata", "duroDeMatar",
  "replicaEnganadora", "envenenarArma", "oirokeNoJutsu", "trabalhoDuro",
  "impedirSelos", "seguirPasso", "yojinbo", "iaigiri", "potencializar",
  "tecnicaElevada", "tecnicaPoderosa", "tecnicaControleChakra",
  "tecnicaImpacto", "dominioSimples", "dominioMecanico",
  // v3.23.0 (Onda 14): samurai (lâmina/cortes/Hadan/Iaigiri +
  // penalidade Espadachim), Kai Perfeito (+2) e Ilusão Profunda
  // (Dif Kai) já tinham fluxo no motor — descritor defasado.
  "espadachim", "sabreSamurai", "iaido", "issen",
  "kaiPerfeito", "ilusaoProfunda",
  // v3.24.0 (Onda 15): passivas/gates com fluxo real no motor
  // (ambidestria/saque/tiro/caído, ajuste de manobra Guerreiro/
  // Lutador, selos, finta Ponto Cego, corpo esguio, penalidade de
  // armadura, Diligente Nv2, combo Técnica Acelerada, gate Iryou
  // Ninja Médico, rolagem Rashoumon) — descritor defasado.
  "ambidestria", "guerreiro", "lutador", "lutarAsCegas",
  "mestreDosSelos", "pontoCego", "saqueRapido", "tiroLongo",
  "tiroPreciso", "corpoEsguio", "usarArmadurasPesadas",
  "armaduraSamurai", "diligenteNv2", "tecnicaAcelerada",
  "ninjaMedico", "rashoumon",
  // v3.25.0 (Onda 16): proficiência/ferramenta/arma de fogo com
  // fluxo real (penalidade Usar Arma, alcance/ação/mínimo de
  // ferramenta, Avaliar/Auxiliar, Fuuma, camuflagem Tiro Preciso
  // Nv2, pólvora/recarga/disparo, Resistência Maior, compartimento
  // Burro de Carga, descanso Metabolismo) — descritor defasado.
  "usarArma", "arremessadorUtilitarios", "arremessadorEficiente",
  "auxiliadorEspecialista", "avaliadorPerigo", "fuumaShurikenCriadas",
  "fuumaShurikenKousen", "tiroPrecisoNv2", "usarPolvora",
  "utilitaristaRapido", "resistenciaMaior", "disparosSujos",
  "recargaPrecisa", "gunFu", "miraVital", "armamentoPesado",
  "alcanceEstendido", "atiradorAgil", "burroDeCarga",
  "metabolismoRapido",
  // v3.26.0 (Onda 17): marionetes (conectar/limites Kurohigi/
  // Shirohigi, conjunto Akahigi), Capacidade (+1 dano base Ninpou)
  // e gates Químico/Engenheiro já tinham fluxo — descritor defasado.
  "kugutsu", "kurohigi", "shirohigi", "akahigi", "capacidade",
  "quimico", "engenheiro",
  // v3.27.0 (Onda 18): Senjutsu 1–3 (Modo Eremita/recurso/bônus já
  // existiam) e contas fechadas novas no motor (Dif Henge/Kawarimi
  // Explosivo, penalidade Furtividade Ágil, margem Domínio do Raio,
  // dano Shuriken Kage Bunshin) — descritor defasado/sem conta.
  "senjutsuNivel1", "senjutsuNivel2", "senjutsuNivel3",
  "hengePerfeito", "kawarimiExplosivo", "furtividadeAgil",
  "dominioDoRaio", "shurikenKageBunshin",
  // v3.28.0 (Onda 19): contas fechadas novas no motor (Domínios
  // Água/Fogo/Terra/Vento, Ilusão Musical, Raigou, Cura Arriscada,
  // Elemento Natural: Fuuton) — descritor sem conta.
  "dominioDaAgua", "dominioDoFogo", "dominioDaTerra",
  "dominioDoVento", "ilusaoMusical", "raigouSenjusatsu",
  "tecnicaCuraArriscada", "elementoNaturalFuuton",
  // v3.29.0 (Onda 20): contas fechadas novas no motor (Domínio
  // Ninpou, Kawarimi Perfeito, Controle Perfeito, Regeneração de
  // Vigor, Chakra Expandido Jiongu) — descritor sem conta.
  "dominioNinpou", "kawarimiPerfeito", "controlePerfeito",
  "regeneracaoDeVigor", "chakraExpandidoJiongu",
  // v3.30.0 (Onda 21): contas fechadas novas no motor (Haremu,
  // Raiton Kage Bunshin, Mestre da Criação, Instinto de Batalha,
  // Hitokugutsu) — descritor sem conta.
  "haremuNoJutsu", "raitonKageBunshin", "mestreDaCriacao",
  "instintoBatalha", "hitokugutsu"]);

const slugAcao = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** Categoria de ação a partir do campo estruturado `acao` (genérico). */
export function categoriaAcaoDe(acaoTexto) {
  const t = String(acaoTexto ?? "").toLowerCase();
  if (!t || t.includes("ver texto") || t === "aptidão" || t === "poder" || t === "item") return null;
  if (t.includes("reação") || t.includes("reacao") || t.includes("defensiva")) return "reacao";
  if (t.includes("completa")) return "completa";
  if (t.includes("concentração") || t.includes("concentracao")) return "concentracao";
  if (t.includes("parcial")) return "parcial";
  if (t.includes("movimento")) return "movimento";
  if (t.includes("livre")) return "livre";
  if (t.includes("padrão") || t.includes("padrao")) return "padrao";
  return null; // ex.: "1 rodada", "3 dias": duração, não categoria — não chutar
}

function custoBase({ acao = null, chakra = null, vitalidade = null, pk = null, pp = null, formula = null } = {}) {
  const conhecido = [chakra, vitalidade, pk, pp].some((v) => typeof v === "number") || !!formula;
  return Object.freeze({ acao, chakra, vitalidade, pk, pp, formula, conhecido });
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
  return Object.freeze({
    snsId: d.snsId,
    actionId: d.actionId ?? `sns.acao.${slugAcao(d.snsId.replace(/^sns\./, "").replace(/\./g, "-"))}`,
    nome: d.nome,
    classe: d.classe, // aptidao|poder|efeito|efeito-restrito|hijutsu|cla|modo|basico
    origem: Object.freeze(d.origem),
    tipoSuperficie: d.superficie,
    categoriaAcao: d.categoriaAcao ?? null,
    grupoHud, subgrupoHud,
    custo: d.custo ?? custoBase({ acao: d.categoriaAcao ?? null }),
    nivel: d.nivel ?? null,          // nível mínimo / do item, quando consta
    nivelMax: d.nivelMax ?? null,
    tiers: Object.freeze(d.tiers ?? []),
    predicados: Object.freeze(d.predicados ?? []),
    modificadores: Object.freeze(d.modificadores ?? []),
    executor: d.executor,
    executorDetalhe: d.executorDetalhe ?? d.superficie,
    contextoMesa: d.contextoMesa ?? (d.executor === "assistido"),
    limite: d.limite ?? null,
    foraDoHud,
    fonte: d.fonte ?? null,
    nota: d.nota ?? ""
  });
}

const predicadosPreRequisitos = (lista) =>
  (lista ?? []).map((p) => ({ tipo: "preRequisito", ...p }));

function tiersAptidao(a) {
  if (Array.isArray(a.niveis) && a.niveis.length)
    return a.niveis.map((n, i) => ({ tier: i, nivel: n.nivel ?? i + 1 }));
  const max = a.nivelMax ?? (a.nivel3 ? 3 : a.nivel2 ? 2 : 1);
  return Array.from({ length: max }, (_, i) => ({ tier: i, nivel: i + 1 }));
}

/** Aptidão de catálogo próprio (combate/saika/kugutsu/samurai/genialidade/ausentes). */
function descritorAptidao(a, origem, { classe = "aptidao" } = {}) {
  const modo = MODOS_POR_ID.get(a.id) ?? null;
  const manobra = MANOBRA_POR_ID.get(a.id) ?? null;
  const superficie = a.superficie
    ?? SUPERFICIE_EXCECOES[a.id]?.superficie
    ?? (modo || manobra ? "modo"
      : categoriaAcaoDe(a.acao) === "reacao" ? "reacao"
      : USO_DIRETO.has(a.id) ? "acao"
      : a.acao && categoriaAcaoDe(a.acao) ? "acao" : "passiva");
  const categoriaAcao = a.categoriaAcao ?? categoriaAcaoDe(a.acao) ?? (superficie === "reacao" ? "reacao" : null);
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
    subgrupoAcao: "manobras",
    subgrupoModo: modo ? grupoDoModo(a.id) : manobra ? "manobra" : "aptidao",
    custo: custoBase({ acao: categoriaAcao, chakra: typeof a.custoChakra === "number" ? a.custoChakra : null, pp: a.custoPP ?? null, formula: a.custoChakraTexto || null }),
    nivel: a.nivel ?? 1, nivelMax: a.nivelMax ?? tiersAptidao(a).length ?? 1,
    tiers: tiersAptidao(a),
    predicados: [
      ...predicadosPreRequisitos(a.preRequisitos),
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
    fonte: a.fonte, nota: a.nota ?? a.todo ?? ""
  });
}

function descritoresAptidoes() {
  const out = [];
  const comum = { tipo: "aptidao-comum", id: "comum", nome: "Aptidões não restritas" };
  for (const a of APTIDOES_COMBATE) out.push(descritorAptidao(a, comum));
  for (const a of APTIDOES_SAIKA_IKKI)
    out.push(descritorAptidao(a, { tipo: "saika-ikki", id: "saikaIkki", nome: "Saika Ikki" }));
  for (const a of APTIDOES_KUGUTSU)
    out.push(descritorAptidao(a, { tipo: "hijutsu", id: "kugutsu", nome: "Kugutsu no Jutsu" }));
  for (const a of [...APTIDOES_SAMURAI, ...APTIDOES_SELOS_SAMURAI])
    out.push(descritorAptidao(a, { tipo: "hijutsu", id: "samurai", nome: "Samurai" }));
  for (const a of GENIALIDADE_APTIDOES)
    out.push(descritorAptidao(a, { tipo: "hijutsu", id: "tensai", nome: "Tensai" }));
  for (const a of APTIDOES_AUSENTES) out.push(descritorAptidao(a, a.origem));
  return out;
}

function descritorEfeitoComum(poder, e) {
  const superficie = SUPERFICIE_EXCECOES[e.id]?.superficie ?? "acao";
  const categoriaAcao = categoriaAcaoDe(e.acao);
  // custo null em poder comum = nível usado (config.mjs, campo custo)
  const custo = typeof e.custo === "number"
    ? custoBase({ acao: categoriaAcao, chakra: e.custo })
    : custoBase({ acao: categoriaAcao, formula: e.custo ?? "nivelUsado" });
  return descritor({
    snsId: `sns.efeito.${poder.id}.${e.id}`, nome: e.nome, classe: "efeito",
    origem: { tipo: "poder-comum", id: poder.id, nome: poder.nome },
    superficie, categoriaAcao, subgrupoAcao: "poder",
    custo, nivel: e.nivel ?? null, nivelMax: 10,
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
    fonte: e.fonte ?? poder.fonte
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
      superficie, categoriaAcao, subgrupoAcao: "poder",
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


/**
 * v3.19.0 (Onda 10) — Lote de modificadores restritos TRANSCRITOS do
 * texto já catalogado (efeitos-hijutsu.mjs): só número fechado que o
 * texto traz; fórmula fica fórmula. Consumidor é breakdown somente
 * leitura (breakdownRestritos) — onde o número já somava (Hachimon,
 * dureza derivada, Vitalidade Corpulência...), nada muda de total.
 * Chave: "origemId:efeitoId" do catálogo central.
 */
const _mod = (seletor, valor, condicao, fonte) =>
  ({ seletor, valor, predicado: condicao ? { texto: condicao } : null, fonte });
export const MODIFICADORES_RESTRITOS = Object.freeze({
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
  // v3.21.0 (Onda 12) lote 2 — mesmo critério: número fechado no texto
  // catalogado, breakdown somente leitura, nenhum total muda.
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
  // v3.22.0 (Onda 13) lote 3 — mesmo critério dos lotes 1–2.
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
  // v3.23.0 (Onda 14) lote 4 — mesmo critério dos lotes 1–3.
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
  // v3.24.0 (Onda 15) lote 5 — mesmo critério dos lotes 1–4.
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
  // v3.25.0 (Onda 16) lote 6 — mesmo critério dos lotes 1–5.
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
  // v3.26.0 (Onda 17) lote 7 — mesmo critério dos lotes 1–6.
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
  // v3.27.0 (Onda 18) lote 8 — mesmo critério dos lotes 1–7.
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
  // v3.28.0 (Onda 19) lote 9 — mesmo critério dos lotes 1–8.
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
  // v3.29.0 (Onda 20) lote 10 — mesmo critério dos lotes 1–9.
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
  // v3.30.0 (Onda 21) lote 11 — mesmo critério, sem seletor novo.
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
  // v3.31.0 (Onda 22) lote 12 — mesmo critério, sem seletor novo.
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
  // v3.32.0 (Onda 23) lote 13 — mesmo critério, sem seletor novo.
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
  // v3.33.0 (Onda 24) lote 14 — mesmo critério, breakdown leitura.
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
  // v3.34.0 (Onda 25) lote 15 — mesmo critério, breakdown leitura.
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
  // v3.35.0 (Onda 26) lote 16 — mesmo critério, sem seletor novo.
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
  // v3.36.0 (Onda 27) lote 17 — mesmo critério, sem seletor novo.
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
  // v3.37.0 (Onda 28) lote 18 — mesmo critério, sem seletor novo.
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
  // v3.38.0 (Onda 29) lote 19 — mesmo critério, sem seletor novo.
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
  // v3.39.0 (Onda 30) lote 20 — mesmo critério, sem seletor novo.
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
  // v3.40.0 (Onda 31) lote 21: idem, só número fechado do texto.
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
  // v3.41.0 (Onda 32) lote 22: idem, só número fechado do texto.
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
  // v3.42.0 (Onda 33) lote 23: idem, só número fechado do texto.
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
  // v3.43.0 (Onda 34) lote 24: idem, só número fechado do texto.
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
  // v3.44.0 (Onda 35) lote 25: idem, só número fechado do texto.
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
  // v3.45.0 (Onda 36) lote 26: idem — fecha os restritos com
  // número no texto; restam 3 sem número (remissão Desarme
  // Agressivo, Instinto não consta, Jashinista sem mecânica).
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
  const modo = MODOS_POR_ID.get(e.id) ?? null;
  const superficie = modo ? "modo"
    : categoriaAcaoDe(e.acao) === "reacao" ? "reacao"
    : e.acao === "Aptidão" ? "passiva"
    : e.acao === "Poder" || e.acao === "Item" ? "controle"
    : "acao";
  const categoriaAcao = categoriaAcaoDe(e.acao);
  const pk = Array.isArray(e.custosPk) && e.custosPk.length
    ? Math.min(...e.custosPk.map((c) => c.custoPk).filter((v) => typeof v === "number")) : null;
  const custo = custoBase({
    acao: categoriaAcao, chakra: e.custoChakra ?? null,
    vitalidade: e.custoVitalidade ?? null, pk: Number.isFinite(pk) ? pk : null
  });
  const fechado = superficie === "modo" || (superficie === "acao" && custo.conhecido);
  return descritor({
    snsId: `sns.efeito-restrito.${origemTipo}-${origem.id}.${e.id}`,
    nome: e.nome, classe: "efeito-restrito",
    origem: { tipo: origemTipo, id: origem.id, nome: origem.nome },
    superficie, categoriaAcao, subgrupoAcao: "poder",
    subgrupoModo: modo ? grupoDoModo(e.id) : "aptidao",
    custo, nivel: e.nivel ?? null, nivelMax: e.nivel != null ? 10 : null,
    tiers: e.nivel != null ? [{ tier: 0, nivel: e.nivel }] : [],
    predicados: [
      { tipo: "origem", origemTipo, origemId: origem.id },
      ...(e.acao === "Aptidão" ? [{ tipo: "aptidaoRestritaCompraavel" }] : [])
    ],
    modificadores: MODIFICADORES_RESTRITOS[`${origem.id}:${e.id}`] ?? [],
    executor: fechado ? "fechado" : "assistido",
    executorDetalhe: superficie === "passiva" ? "passiva-texto" : superficie,
    contextoMesa: true,
    fonte: e.fonte ?? origem.fonte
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
        superficie: "acao", categoriaAcao, subgrupoAcao: "poder",
        custo: custoBase({ acao: categoriaAcao, chakra: e.custoChakra ?? null }),
        nivel: e.nivelMin ?? null, nivelMax: 10,
        tiers: e.nivelMin != null ? [{ tier: 0, nivel: e.nivelMin }] : [],
        predicados: [{ tipo: "origem", origemTipo: "hijutsu", origemId: p.id }],
        // v3.44.0 (Onda 35): sem isto o breakdown nunca via os
        // modificadores dos efeitos Bijuu (lote 25).
        modificadores: MODIFICADORES_RESTRITOS[`${p.id}:${e.id}`] ?? [],
        executor: typeof e.custoChakra === "number" ? "fechado" : "assistido",
        contextoMesa: true, fonte: p.fonte
      }));
    }
  }
  return out;
}

/** Modos sem aptidão/efeito próprio (toggle é a parte fechada). */
function descritoresModosSoltos(jaCobertos) {
  const out = [];
  for (const m of MODOS) {
    if (jaCobertos.has(m.id)) continue;
    out.push(descritor({
      snsId: `sns.modo.${m.id}`, nome: m.nome, classe: "modo",
      origem: { tipo: m.tipo === "poder" ? "poder" : "aptidao", id: m.id, nome: m.nome },
      superficie: "modo", subgrupoModo: grupoDoModo(m.id),
      custo: custoBase({ formula: m.custo ? `texto: ${m.custo}` : null }),
      predicados: [{ tipo: "modoToggle" }],
      executor: "fechado", executorDetalhe: "modo",
      contextoMesa: true, fonte: m.fonte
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
  return Object.freeze([...base, ...descritoresModosSoltos(cobertos)]);
}

export const DESCRITORES = construirDescritores();
export const INDICE_POR_SNS_ID = new Map(DESCRITORES.map((d) => [d.snsId, d]));
export const INDICE_POR_ACTION_ID = new Map(DESCRITORES.map((d) => [d.actionId, d]));
export const descritorPorSnsId = (snsId) => INDICE_POR_SNS_ID.get(snsId) ?? null;
export const descritorPorActionId = (actionId) => INDICE_POR_ACTION_ID.get(actionId) ?? null;

/** Valida descritores; retorna problemas (vazio = íntegro). */
export function validarDescritores(descritores = DESCRITORES) {
  const problemas = [];
  const sns = new Set(), acoes = new Set();
  for (const d of descritores) {
    if (!d.snsId || sns.has(d.snsId)) problemas.push(`snsId duplicado/ausente: ${d.snsId}`);
    sns.add(d.snsId);
    if (!d.actionId || acoes.has(d.actionId)) problemas.push(`actionId duplicado/ausente: ${d.actionId}`);
    acoes.add(d.actionId);
    if (!SUPERFICIES.includes(d.tipoSuperficie)) problemas.push(`${d.snsId}: superficie invalida ${d.tipoSuperficie}`);
    if (!EXECUTORES.includes(d.executor)) problemas.push(`${d.snsId}: executor invalido ${d.executor}`);
    if (!d.fonte) problemas.push(`${d.snsId}: sem fonte (livro+pagina)`);
    if (d.tipoSuperficie === "passiva" && d.grupoHud) problemas.push(`${d.snsId}: passiva com botao no HUD`);
    if (d.tipoSuperficie === "modo" && d.grupoHud !== "modos" && !d.foraDoHud)
      problemas.push(`${d.snsId}: modo fora da aba Modos`);
    if (d.nivel != null && d.nivelMax != null && d.nivel > d.nivelMax) problemas.push(`${d.snsId}: nivel acima do maximo`);
    if (d.categoriaAcao && !CATEGORIAS_ACAO.includes(d.categoriaAcao))
      problemas.push(`${d.snsId}: categoriaAcao invalida ${d.categoriaAcao}`);
    const niveis = (d.tiers ?? []).map((t) => t.nivel);
    if (niveis.some((n, i) => i && n <= niveis[i - 1]))
      problemas.push(`${d.snsId}: tiers nao crescentes`);
    if (d.executor === "assistido" && !d.contextoMesa)
      problemas.push(`${d.snsId}: assistido sem contextoMesa`);
    problemas.push(...validarModificadores([d]));
  }
  return problemas;
}

/** Matriz de cobertura: contagens + exceções catalogadas. */
export function matrizCobertura(descritores = DESCRITORES) {
  const conta = (fn) => {
    const m = {};
    for (const d of descritores) { const k = fn(d) ?? "null"; m[k] = (m[k] ?? 0) + 1; }
    return m;
  };
  return {
    total: descritores.length,
    porClasse: conta((d) => d.classe),
    porOrigemTipo: conta((d) => d.origem.tipo),
    porSuperficie: conta((d) => d.tipoSuperficie),
    porExecutor: conta((d) => d.executor),
    porGrupoHud: conta((d) => d.grupoHud),
    contextoMesa: descritores.filter((d) => d.contextoMesa).length,
    custoDesconhecido: descritores.filter((d) => !d.custo.conhecido).length,
    foraDoHud: descritores.filter((d) => d.foraDoHud)
      .map((d) => ({ snsId: d.snsId, motivo: d.foraDoHud })),
    acaoSemCategoria: descritores
      .filter((d) => d.tipoSuperficie === "acao" && !d.categoriaAcao && !d.foraDoHud)
      .map((d) => d.snsId),
    problemas: validarDescritores(descritores),
    problemasRegistro: validarRegistroAcoes(ACOES_CANONICAS),
    excecoes: EXCECOES_COBERTURA
  };
}

/**
 * Classificação do HUD a partir dos descritores (hud-arquitetura §8):
 * modo só em Modos (nunca duplicado como ação), passiva sem botão,
 * defesa/reação no card de chat, controle na linha de contexto.
 */
export function classificarHud(descritores = DESCRITORES) {
  const vistas = {
    modos: { manobra: [], poder: [], aptidao: [] },
    acoes: {}, defesas: [], passivas: [], controles: [],
    foraDoHud: [], semCategoria: []
  };
  const item = (d, botaoHud, botaoChat = false) => ({
    actionId: d.actionId, snsId: d.snsId, nome: d.nome, botaoHud, botaoChat });
  for (const d of descritores) {
    if (d.foraDoHud) { vistas.foraDoHud.push(item(d, false)); continue; }
    switch (d.tipoSuperficie) {
      case "modo":
        (vistas.modos[d.subgrupoHud] ??= []).push(item(d, true)); break;
      case "passiva": vistas.passivas.push(item(d, false)); break;
      case "defesa": case "reacao": vistas.defesas.push(item(d, false, true)); break;
      case "controle": vistas.controles.push(item(d, false)); break;
      default:
        if (!d.grupoHud) vistas.semCategoria.push(item(d, false));
        else ((vistas.acoes[d.grupoHud] ??= {})[d.subgrupoHud ?? "manobras"] ??= [])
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
export function resolverEscolhasRestrito(origemTipo, origemId, { nivel = 1, escolhas = [] } = {}) {
  const daOrigem = DESCRITORES.filter(
    (d) => d.classe === "efeito-restrito" && d.origem.tipo === origemTipo && d.origem.id === origemId);
  const porEfeitoId = new Map(daOrigem.map((d) => [d.snsId.split(".").pop(), d]));
  const avisos = [], orfas = [], aprendidos = new Map();
  for (const c of escolhas ?? []) {
    const d = porEfeitoId.get(c?.efeitoId);
    if (!d) { orfas.push(c); avisos.push(`escolha orfa mantida: ${c?.efeitoId}`); continue; }
    const tierMax = Math.max(0, (d.tiers?.length ?? 1) - 1);
    const tier = Math.max(0, Number(c.tier) || 0);
    if (tier > tierMax) avisos.push(`${c.efeitoId}: tier ${tier} sem limiar no catalogo (max ${tierMax})`);
    if (d.nivel != null && d.nivel > nivel)
      avisos.push(`${c.efeitoId}: nivel minimo ${d.nivel} acima do comprado ${nivel}`);
    aprendidos.set(c.efeitoId, { efeitoId: c.efeitoId, tier: Math.min(tier, tierMax), via: "escolha" });
  }
  // Sem modelo fechado no catálogo, nível mínimo NÃO concede efeito:
  // aprendido só por escolha existente; o resto fica disponível/pendente.
  const ganhas = [];
  return {
    origem: { tipo: origemTipo, id: origemId }, nivel,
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
export const EXCECOES_HIJUTSU = Object.freeze({
  acompanhantes: EXCECOES_HIJUTSU_REGISTRO.acompanhamUmOutro, // acompanham UM outro hijutsu; clã+hijutsu avisa
  pares: Object.freeze([Object.freeze(["hibon", "tensai"])]),
  fonte: "LB p. 29 (clã OU 1 hijutsu, salvo permissão do próprio hijutsu; regra opcional do mestre)"
});
const ALIAS_HIJUTSU = { hibonNinpou: "hibon", hachimonTonkou: "hachimon" };

/**
 * Validador puro de um hijutsu: avisa, nunca bloqueia nem apaga.
 * Exceptuado acompanha +1; terceiro tipo volta a avisar
 * (regras-qualidade.md §2). Legado >1 é reportado como está.
 */
export function validarUmHijutsu({ claId = null, hijutsus = [], regraOpcionalConfirmada = false } = {}) {
  const tipos = [...new Set((hijutsus ?? [])
    .map((h) => ALIAS_HIJUTSU[h] ?? h).filter(Boolean))];
  const base = validarTiposHijutsu({
    tipos: tipos.map((id) => ({ id, nome: id })), cla: claId ?? "" });
  const avisos = [...base.avisos];
  const excecoesAplicadas = [];
  if (base.ok && tipos.length === 2) excecoesAplicadas.push("exceção LB p. 29 aplicada");
  const silenciados = regraOpcionalConfirmada ? avisos.splice(0) : [];
  return {
    ok: avisos.length === 0, avisos, silenciados, excecoesAplicadas,
    claId: claId ?? null, tipos, legado: tipos.length > 1 || (!!claId && tipos.length > 0),
    apagar: false, fonte: EXCECOES_HIJUTSU.fonte
  };
}

const clonar = (v) => (typeof structuredClone === "function"
  ? structuredClone(v) : JSON.parse(JSON.stringify(v ?? null)));

function lerCaminho(obj, caminho) {
  return caminho.split(".").reduce((o, k) => o?.[k], obj);
}
function gravarCaminho(obj, caminho, valor) {
  const partes = caminho.split(".");
  let o = obj;
  for (const k of partes.slice(0, -1)) o = (o[k] ??= {});
  o[partes.at(-1)] = valor;
}

/**
 * Delta puro e idempotente: aplicar o mesmo delta.id duas vezes não
 * reaplica; desfazer soma o inverso (cura/dano intermediário
 * sobrevive — nunca snapshot absoluto).
 * delta = { id, mudancas: [{caminho, delta|min|max} | {caminho, adicionar|remover}] }
 */
export function aplicarDelta(estado, delta) {
  const novo = clonar(estado ?? {});
  novo._deltasAplicados ??= [];
  if (!delta?.id || novo._deltasAplicados.includes(delta.id)) return novo;
  for (const m of delta.mudancas ?? []) {
    if (typeof m.delta === "number") {
      let v = (Number(lerCaminho(novo, m.caminho)) || 0) + m.delta;
      if (typeof m.min === "number") v = Math.max(m.min, v);
      if (typeof m.max === "number") v = Math.min(m.max, v);
      gravarCaminho(novo, m.caminho, v);
    } else if (m.adicionar !== undefined) {
      const lista = lerCaminho(novo, m.caminho) ?? [];
      if (!lista.includes(m.adicionar)) lista.push(m.adicionar);
      gravarCaminho(novo, m.caminho, lista);
    } else if (m.remover !== undefined) {
      gravarCaminho(novo, m.caminho,
        (lerCaminho(novo, m.caminho) ?? []).filter((x) => x !== m.remover));
    }
  }
  novo._deltasAplicados.push(delta.id);
  return novo;
}

export function desfazerDelta(estado, delta) {
  if (!delta?.id || !(estado?._deltasAplicados ?? []).includes(delta.id))
    return clonar(estado ?? {});
  const inverso = {
    id: `desfazer:${delta.id}`,
    mudancas: (delta.mudancas ?? []).map((m) =>
      typeof m.delta === "number" ? { caminho: m.caminho, delta: -m.delta }
        : m.adicionar !== undefined ? { caminho: m.caminho, remover: m.adicionar }
        : { caminho: m.caminho, adicionar: m.remover })
  };
  const novo = aplicarDelta(estado, inverso);
  novo._deltasAplicados = novo._deltasAplicados
    .filter((id) => id !== delta.id && id !== inverso.id);
  return novo;
}

function resolverCustoChakra(custo, nivelUsado) {
  if (typeof custo?.chakra === "number") return custo.chakra;
  const f = custo?.formula;
  if (f === "nivelUsado") return nivelUsado;
  const m = /^(\d+)([+x])nivel$/.exec(f ?? "");
  if (m) return m[2] === "+" ? Number(m[1]) + nivelUsado : Number(m[1]) * nivelUsado;
  return null; // não consta / texto: mesa decide, nunca chutar
}

/** Proposta de uso (fechada ou assistida) + payload de chat v1. */
export function propostaUso(descritorOuId, { nivelUsado = 1, atorUuid = null, alvoUuids = [], nonce = null } = {}) {
  const d = typeof descritorOuId === "string"
    ? descritorPorSnsId(descritorOuId) ?? descritorPorActionId(descritorOuId)
    : descritorOuId;
  if (!d) return null;
  const chakra = resolverCustoChakra(d.custo, nivelUsado);
  const mudancas = [];
  if (chakra) mudancas.push({ caminho: "recursos.chakra.atual", delta: -chakra, min: 0 });
  if (d.custo.vitalidade) mudancas.push({ caminho: "recursos.vitalidade.atual", delta: -d.custo.vitalidade, min: 0 });
  if (d.custo.pk) mudancas.push({ caminho: "recursos.pk.atual", delta: -d.custo.pk, min: 0 });
  const proposta = {
    nivelUsado, custoResolvido: { chakra, vitalidade: d.custo.vitalidade, pk: d.custo.pk },
    custoConhecido: chakra != null || mudancas.length > 0,
    modificadores: d.modificadores, limite: d.limite,
    contextoMesa: d.contextoMesa || chakra == null,
    delta: mudancas.length ? { id: `uso:${d.actionId}:${atorUuid ?? "ator"}:${nonce ?? novoNonce()}`, mudancas } : null
  };
  return { descritor: d, proposta, chat: payloadChatV1({ descritor: d, atorUuid, alvoUuids, proposta, nonce }) };
}

const hashCurto = (s) => {
  let h = 5381;
  for (const c of String(s)) h = ((h << 5) + h + c.codePointAt(0)) >>> 0;
  return h.toString(36);
};

/** Payload de chat versionado (transação, não HTML). */
let contadorNonce = 0;
function novoNonce() { return `${Date.now().toString(36)}-${(++contadorNonce).toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }

export function payloadChatV1({ descritor: d, atorUuid = null, alvoUuids = [], proposta = {}, id = null, nonce = null } = {}) {
  if (!d?.actionId) return null;
  return {
    v: 1,
    id: id ?? `chat:${d.actionId}:${hashCurto(`${atorUuid}|${alvoUuids.join(",")}|${JSON.stringify(proposta)}`)}:${nonce ?? novoNonce()}`,
    actionId: d.actionId, snsId: d.snsId, nome: d.nome,
    atorUuid, alvoUuids: [...alvoUuids],
    estado: "proposto", proposta: clonar(proposta),
    historico: [{ evento: "proposto", estado: "proposto" }]
  };
}

const TRANSICOES_CHAT = Object.freeze({
  proposto: Object.freeze({ aplicar: "aplicado", recusar: "recusado", invalidar: "invalidado" }),
  aplicado: Object.freeze({ desfazer: "desfeito" }),
  recusado: Object.freeze({}), invalidado: Object.freeze({}), desfeito: Object.freeze({})
});

/**
 * Máquina de estados do card, pura e idempotente: repetir o evento
 * que já levou ao estado atual não duplica histórico nem efeito.
 */
export function transicaoChat(payload, evento) {
  if (!payload || payload.v !== 1) return { payload, mudou: false, erro: "payload invalido" };
  const destino = TRANSICOES_CHAT[payload.estado]?.[evento];
  if (!destino) {
    const jaFeito = payload.historico?.some((h) => h.evento === evento);
    return { payload, mudou: false, erro: jaFeito ? "ja-aplicado" : `transicao invalida: ${payload.estado} + ${evento}` };
  }
  const novo = clonar(payload);
  novo.estado = destino;
  novo.historico.push({ evento, estado: destino });
  return { payload: novo, mudou: true, erro: null };
}

/* ------------------------------------------------------------------
 * v3.12.0 (Onda 3) — modificador lite, ações disponíveis e breakdown.
 * Somente leitura: nada aqui muda número, gate, custo ou dado do
 * ator. Empilhamento é vocabulário validado, sem motor de meta-
 * empilhamento (fora do escopo): ausente = comportamento atual.
 * ------------------------------------------------------------------ */

/** Seletores fechados: os que os descritores existentes já usam.
 * Seletor novo entra aqui com fonte, ou o validador acusa. */
export const SELETORES_MODIFICADOR = Object.freeze([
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
export const PREDICADOS_MODIFICADOR = Object.freeze([
  "texto", "escolha", "modo", "duracao", "excecao", "poder", "gatilho",
  "alvo", "cancelamento", "chakraNegativo", "nivelAptidao", "teste"
]);
/** Empilhamento declarado (opcional): vocabulário, sem motor novo. */
export const EMPILHAMENTOS_MODIFICADOR = Object.freeze(
  ["soma", "maior", "menor", "substitui", "naoAcumula"]);

/**
 * Valida modificadores dos descritores — erro só estrutural
 * (seletor/predicado/empilhamento fora do vocabulário, valor não
 * numérico nem fórmula). Não quebra dado existente: descritor sem
 * modificador/empilhamento passa, texto livre continua texto.
 */
export function validarModificadores(descritores = DESCRITORES) {
  const problemas = [];
  const seletores = new Set(SELETORES_MODIFICADOR);
  const predicados = new Set(PREDICADOS_MODIFICADOR);
  for (const d of descritores ?? []) {
    for (const m of d?.modificadores ?? []) {
      const onde = `${d.snsId ?? "?"}: modificador`;
      if (!seletores.has(m?.seletor))
        problemas.push(`${onde} seletor fora do vocabulario: ${m?.seletor}`);
      if (m?.predicado != null) {
        if (typeof m.predicado !== "object" || Array.isArray(m.predicado))
          problemas.push(`${onde} predicado nao-objeto`);
        else for (const chave of Object.keys(m.predicado))
          if (!predicados.has(chave))
            problemas.push(`${onde} predicado fora do vocabulario: ${chave}`);
      }
      if (m?.empilhamento != null && !EMPILHAMENTOS_MODIFICADOR.includes(m.empilhamento))
        problemas.push(`${onde} empilhamento fora do vocabulario: ${m.empilhamento}`);
      // valor texto é fórmula descritiva do catálogo (não quebra);
      // booleano é flag (Acelerado); só objeto/array acusa.
      if (m?.valor != null && !["number", "string", "boolean"].includes(typeof m.valor))
        problemas.push(`${onde} valor com tipo estrutural invalido`);
    }
  }
  return problemas;
}

/** Modo cuja posse vive noutro id (gate existente em ativarModo). */
const MODO_POR_TALENTO = Object.freeze({
  sharinganNv1: "sharingan", byakugan: "byakugan",
  juuinkaIchi: "juuinka", juuinkaNi: "juuinka",
  shikigamiNoMaiNivel1: "shikigamiNoMai", shikigamiNoMaiNivel2: "shikigamiNoMai",
  senjutsuNivel1: "modoEremita", senjutsuNivel2: "modoEremita",
  senjutsuNivel3: "modoEremita"
});
const MODO_POR_CONTAINER = Object.freeze({
  hachimon: "hachimon", senjutsu: "modoEremita", jinchuuriki: "jinchuuriki"
});

// v3.46.0 (Onda 37): aptidaoId presente manda — mesmo desconhecido,
// não cai p/ o nome (nome trocado não aplica talento errado); nome
// só legado/manual sem id.
const _idTalentoItem = (item) => {
  const id = (item?.system?.aptidaoId ?? "").toString().trim();
  return id || aptidaoPorNome(item?.name)?.id
    || efeitoRestritoPorNome(item?.name)?.id || "";
};
const _descritorRestritoPorEfeito = (efeitoId) => {
  const achados = DESCRITORES.filter((d) => d.classe === "efeito-restrito"
    && d.snsId.split(".").pop() === efeitoId);
  return achados.length === 1 ? achados[0] : null;
};

/**
 * Ações disponíveis do ator (pura, somente leitura): descritores
 * possuídos por identidade do item/escolha do container, sem
 * passiva (chip), sem controle (ficha) e sem fora-do-HUD. Não
 * avalia gate/custo/saldo — quem executa é o fluxo existente
 * (executarAcao → usarDescritor/ativarModo/item.usar), com o gate
 * dele intacto. Entrada: ator ou objeto simples {items, system}.
 */
export function acoesDisponiveis(ator) {
  const itens = [...(ator?.items ?? [])];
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
      const poderId = (sys.poderId ?? "").trim();
      const efeitoId = (sys.efeitoId ?? "").trim();
      if (efeitoId && poderId)
        adicionar(descritorPorSnsId(`sns.efeito.${poderId}.${efeitoId}`), item);
      else if (efeitoId) {
        const achados = DESCRITORES.filter((d) => d.classe === "efeito"
          && d.snsId.split(".").pop() === efeitoId);
        if (achados.length === 1) adicionar(achados[0], item);
      }
      if ((sys.basicoId ?? "").trim())
        adicionar(descritorPorSnsId(`sns.basico.${sys.basicoId.trim()}`), item);
      const restritoId = (sys.efeitoRestritoId ?? "").trim();
      if (restritoId) {
        const origemTipo = (sys.origemTipo ?? "").trim();
        const origemId = (sys.origemId ?? "").trim();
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
          if (id) adicionar(descritorPorSnsId(`sns.efeito.${poderId}.${id}`), item);
      }
    } else if (item?.type === "hijutsu") {
      const origemTipo = (sys.claId ?? "").trim() ? "cla" : "hijutsu";
      const origemId = (sys.claId ?? "").trim() || (sys.hijutsuId ?? "").trim();
      if (origemId) for (const id of sys.efeitosEscolhidos ?? [])
        adicionar(descritorPorSnsId(
          `sns.efeito-restrito.${origemTipo}-${origemId}.${id}`), item);
      if (MODO_POR_CONTAINER[origemId])
        adicionar(descritorPorSnsId(`sns.modo.${MODO_POR_CONTAINER[origemId]}`), item);
    }
  }
  const ordem = new Map(DESCRITORES.map((d, i) => [d.snsId, i]));
  return [...porSns.values()]
    .sort((a, b) => (ordem.get(a.snsId) ?? 0) - (ordem.get(b.snsId) ?? 0));
}

/** Passiva que já soma de verdade: seletor → chave de bonusAptidoes. */
const BREAKDOWN_PASSIVA = Object.freeze({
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
  for (const item of ator?.items ?? []) {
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


const ROTULO_SELETOR_RESTRITO = Object.freeze({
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
  for (const item of ator?.items ?? []) {
    const sys = item?.system ?? {};
    if (item?.type === "talento") {
      const id = _idTalentoItem(item);
      const d = id ? _descritorRestritoPorEfeito(id) : null;
      if (d) sns.add(d.snsId);
    } else if (item?.type === "hijutsu") {
      const origemTipo = (sys.claId ?? "").trim() ? "cla" : "hijutsu";
      const origemId = (sys.claId ?? "").trim() || (sys.hijutsuId ?? "").trim();
      for (const id of sys.efeitosEscolhidos ?? [])
        if (origemId) sns.add(`sns.efeito-restrito.${origemTipo}-${origemId}.${id}`);
    } else if (item?.type === "jutsu" && (sys.efeitoRestritoId ?? "").trim()) {
      const origemTipo = (sys.origemTipo ?? "").trim(), origemId = (sys.origemId ?? "").trim();
      if (origemTipo && origemId)
        sns.add(`sns.efeito-restrito.${origemTipo}-${origemId}.${sys.efeitoRestritoId.trim()}`);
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

/* ------------------------------------------------------------------
 * v3.15.0 (Onda 6) — meta-aptidões de controle, gates, gatilhos e
 * Canhão restrito. Puro/testável; documents.mjs guarda o estado na
 * flag do ator e aplica no motor comum. Só efeito estruturado do
 * catálogo (catalogo-aptidoes-completo) entra; empilhamento
 * meta×Domínio no mesmo parâmetro não consta nos livros: vale o
 * MAIOR (não soma) + nota TODO — nunca inventar soma.
 * ------------------------------------------------------------------ */

/** Meta de controle com estado ativa→próxima técnica (LB p. 72) +
 * Domínios de escolha (GAS p. 35–36). Técnica Eficiente é pós-acerto:
 * o gatilho existente no card de dano é o dela — sem estado prévio,
 * sem duplicar. Opções = modificadores estruturados do catálogo. */
export const META_CONTROLE = Object.freeze([
  { id: "potencializar", nome: "Potencializar", fonte: "LB p. 74; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: Object.freeze([
      { id: "dano", rotulo: "+1 dano base", danoBaseDelta: 1 },
      { id: "area", rotulo: "Área ×2", nota: "área dobrada (diâmetro/largura/comprimento ×2)" },
      { id: "alcance", rotulo: "Alcance ×2", nota: "alcance dobrado" } ]) },
  { id: "tecnicaEficiente", nome: "Técnica Eficiente", fonte: "LB p. 74; meta LB p. 72",
    tipo: "pos-acerto", meta: true, opcoes: Object.freeze([]),
    nota: "gatilho pós-acerto no card de dano (re-rolar grau, ação de movimento) — sem estado prévio" },
  { id: "tecnicaElevada", nome: "Técnica Elevada", fonte: "LB p. 75; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: Object.freeze([
      { id: "difPericia", rotulo: "+2 Dif perícia", difPericiaDelta: 2 } ]) },
  { id: "tecnicaPoderosa", nome: "Técnica Poderosa", fonte: "LB p. 75; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: Object.freeze([
      { id: "grau", rotulo: "Grau +0,5", grauDelta: 0.5 } ]) },
  { id: "tecnicaControleChakra", nome: "Técnica de Controle de Chakra",
    fonte: "GAS p. 38–39; meta LB p. 72", tipo: "proxima-tecnica", meta: true,
    opcoes: Object.freeze([{ id: "controle", rotulo: "Custo −3 (mín. 1), −1 dano/dureza/Dif",
      custoDelta: -3, danoBaseDelta: -1, durezaDelta: -1, difResistenciaDelta: -1 }]) },
  { id: "tecnicaImpacto", nome: "Técnica de Impacto", fonte: "GAS p. 39; meta LB p. 72",
    tipo: "proxima-tecnica", meta: true, opcoes: Object.freeze([
      { id: "impacto", rotulo: "Vigor ou Caído", impacto: true } ]) },
  { id: "dominioSimples", nome: "Domínio Simples", fonte: "GAS p. 35",
    tipo: "cena", meta: false, opcoes: Object.freeze([
      { id: "dano", rotulo: "Dano +1", danoBaseDelta: 1 },
      { id: "dureza", rotulo: "Dureza +2", durezaDelta: 2 },
      { id: "dif", rotulo: "Dif resistência +1", difResistenciaDelta: 1 },
      { id: "alcance", rotulo: "Alcance 15m + 3m/Esp", nota: "alcance 15 m + 3 m por nível de Espírito" } ]) },
  { id: "dominioMecanico", nome: "Domínio Mecânico", fonte: "GAS p. 35–36",
    tipo: "proxima-tecnica", meta: false, opcoes: Object.freeze([
      { id: "dano", rotulo: "Dano +2", danoBaseDelta: 2 },
      { id: "dureza", rotulo: "Dureza +2", durezaDelta: 2 },
      { id: "dif", rotulo: "Dif resistência +1", difResistenciaDelta: 1 },
      { id: "alcance", rotulo: "Alcance +5m + 1m/Mecanismo", nota: "alcance +5 m + 1 m por nível de Mecanismo" } ]) }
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
export function resolverMetaTecnica(ativas = [], contexto = {}) {
  const r = { danoBaseDelta: 0, grauDelta: 0, custoDelta: 0, durezaDelta: 0,
    difResistenciaDelta: 0, difPericiaDelta: 0, consumir: [], manter: [], notas: [] };
  // Mesmo parâmetro de fontes meta×Domínio: maior vence (TODO soma).
  const candidatos = {}; // campo -> [{valor, nome}]
  const propor = (campo, valor, nome) => {
    if (typeof valor !== "number" || !valor) return;
    (candidatos[campo] ??= []).push({ valor, nome });
  };
  for (const ativa of ativas ?? []) {
    const meta = metaControlePorId(ativa?.id);
    if (!meta || meta.tipo === "pos-acerto") continue;
    const opcao = meta.opcoes.find((o) => o.id === ativa.opcao) ?? meta.opcoes[0];
    const nome = `${meta.nome}${opcao && meta.opcoes.length > 1 ? ` (${opcao.rotulo})` : ""}`;
    const recusar = (motivo) => r.notas.push(`${nome}: não aplicada — ${motivo}; continua ativa.`);
    if (contexto.semBeneficios) { recusar("técnica sem acumular benefícios (LB p. 95)"); continue; }
    if (meta.meta) {
      // LB p. 72: técnica de ao menos 1 de chakra; não modifica dano corporal.
      if (!(Number(contexto.custo) >= 1)) { recusar("meta exige técnica de ao menos 1 de chakra (LB p. 72)"); continue; }
      if (contexto.modificaDanoCorporal) { recusar("não afeta técnica que modifica dano de ataque corporal (LB p. 72)"); continue; }
    }
    if (meta.id === "potencializar" && opcao.id === "area" && !contexto.temArea) {
      recusar("só melhoramento cujo parâmetro exista na técnica (sem área)"); continue;
    }
    if (meta.id === "potencializar" && opcao.id === "alcance" && !contexto.temAlcanceDistancia) {
      recusar("dobrar alcance só em técnica à distância com teste de CD"); continue;
    }
    if (meta.id === "tecnicaControleChakra"
      && !contexto.dano && !contexto.dureza && !contexto.resistencia) {
      recusar("técnica sem dano, dureza nem teste de resistência (GAS p. 38–39)"); continue;
    }
    if (meta.id === "tecnicaImpacto"
      && !/instant/i.test(contexto.duracao ?? "")) {
      recusar("só técnicas de duração instantânea (GAS p. 39)"); continue;
    }
    if (meta.id === "dominioSimples" && contexto.poderId !== "ninpou") {
      recusar("só Ninpou simples, não elementos/Hibon/similares (GAS p. 35)"); continue;
    }
    if (meta.id === "dominioMecanico"
      && (contexto.poderId !== "ninpou" || !contexto.mecanismo)) {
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
      const dif = Number(contexto.difComum);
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
export function gateNinjaMedico({ tem = false, poderId = "", efeitoId = "" } = {}) {
  const cura = poderId === "iryou"
    || ["iryouCura", "shousen", "inyuShoumetsu", "chakraNoMesu"].includes(efeitoId);
  if (!cura || tem) return { ok: true, travar: false, aviso: "" };
  return { ok: false, travar: true,
    aviso: "Sem Ninja Médico não há técnicas de cura (LB p. 75); Iryou Ninjutsu exige a aptidão e Espírito 6 (LB p. 120) — uso travado, nada gasto." };
}

/** Gate/limite Envenenar Arma (GAS p. 40): ação padrão, 1 dose até
 * 3 armas ou 30 projéteis — limite fechado trava acima dele. A dose/
 * veneno específico é item da mesa: TODO assistido, sem inventário. */
export function validarEnvenenarArma({ tem = false, armas = 0, projeteis = 0 } = {}) {
  const nota = "TODO assistido: dose/veneno específico é item da mesa — o sistema não consome inventário de veneno (GAS p. 40).";
  if (!tem) return { ok: false, travar: true, nota,
    aviso: "Preparar com o benefício exige a aptidão Envenenar Arma (Venefício 9; Saque Rápido — GAS p. 40); sem ela, o preparo segue o tempo comum da mesa." };
  if (armas > 3 || projeteis > 30 || (armas > 0 && projeteis > 0))
    return { ok: false, travar: true, nota,
      aviso: "1 dose envenena até 3 armas OU até 30 projéteis (GAS p. 40) — acima disso, outra dose/preparo." };
  return { ok: true, travar: false, nota, aviso: "" };
}

/** Perícia Inata (LB p. 76): refazer 1× o teste da perícia escolhida,
 * aceitando a segunda rolagem; sem falha crítica no primeiro. */
export function podeRerolarPericiaInata({ escolhaId = "", periciaId = "", erroCritico = false } = {}) {
  return !!escolhaId && escolhaId === periciaId && !erroCritico;
}

/** Duro de Matar (LB p. 75): gatilho detectável na proposta de dano —
 * dano (após Absorção) levaria a Vitalidade a 0 ou menos; não contra
 * crítico; 1×/dia. Oferecer ≠ impor: o clique é do jogador. */
export function gatilhoDuroDeMatar({ tem = false, critico = false, dano = 0,
  absorcao = 0, vitalidade = 0, vigor = 0, usadoHoje = false } = {}) {
  const restante = vitalidade <= vigor ? 1 : Math.max(1, vigor);
  const letal = (Number(dano) - Math.max(0, Number(absorcao) || 0)) >= vitalidade && vitalidade > 0;
  return { oferecer: !!tem && !critico && !usadoHoje && letal,
    vitalidadeRestante: restante, fonte: "LB p. 75" };
}

/** Réplica Enganadora (LB p. 82): falhar na reação de defesa por até
 * 2 contra CC/projétil; 4 de chakra; 1×/cena (Nv 2: 2×); nunca após
 * falhar em técnica defensiva. Oferecer ≠ impor. */
export function gatilhoReplica({ tem = false, diferenca = 0, habilidadeId = "",
  poder = "", escolha = "", usosCena = 0, nivel = 1 } = {}) {
  const limite = nivel >= 2 ? 2 : 1;
  const projetilOuCc = habilidadeId === "cc" || (habilidadeId === "cd" && !poder);
  const defesaSimples = ["esquiva", "antecipar", "bloqueio"].includes(escolha);
  return { oferecer: !!tem && projetilOuCc && defesaSimples
      && diferenca >= 1 && diferenca <= 2 && usosCena < limite,
    custoChakra: 4, limite, fonte: "LB p. 82" };
}

/** Canhão restrito — parâmetros transcritos dos textos locais/
 * catálogo (efeitos-hijutsu/config), origem a origem. danoAdicional
 * só onde o texto declara número fechado; bonificação escolhida não
 * guardada = TODO assistido, sem somar. Motor comum: Canhão LB p. 95
 * (Padrão, CD, dano 2×nível usado, custo = nível; Nv 2+ sem custo =
 * metade, sem acumular benefícios). */
export const CANHAO_RESTRITO = Object.freeze([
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
export function resolverCanhaoRestrito(origemId, { nivelUsado = 1, comprado = 1,
  escolhido = false, semCusto = false } = {}) {
  const origem = canhaoRestritoPorId(origemId);
  if (!origem) return { ok: false, motivo: `Origem de Canhão restrito não catalogada: ${origemId}.` };
  if (!escolhido && !origem.concedidoNivel1)
    return { ok: false, origem,
      motivo: `Canhão de ${origem.nome} não está entre os efeitos escolhidos/conhecidos — escolha na ficha do poder antes de rolar (${origem.fonte}).` };
  const nivel = Math.max(1, Math.min(Number(nivelUsado) || 1, Number(comprado) || 1));
  const gratis = !!semCusto && (Number(comprado) || 0) >= 2;
  const danoCheio = 2 * nivel + (origem.danoAdicional ?? 0);
  return { ok: true, origem, nivelUsado: nivel, habilidadeTeste: "cd",
    acao: "Padrão", custo: gratis ? 0 : nivel, semCusto: gratis,
    danoBase: gratis ? Math.floor((2 * nivel) / 2) : danoCheio,
    alcance: origem.alcance, fonte: origem.fonte, todo: origem.todo ?? "",
    nota: gratis
      ? "Canhão sem custo (poder Nv 2+, LB p. 95): dano pela metade, sem acumular benefícios."
      : `Canhão (LB p. 95) via ${origem.nome} (${origem.fonte}): dano 2×nível${origem.danoAdicional ? ` +${origem.danoAdicional} da origem` : ""}.` };
}

/** v3.16.0 Onda 7 — Genjutsu/economia puros (livros via estudo
 * genjutsu/invocações/economia; sem inventar: silêncio = TODO). */

/** Vínculo "sob genjutsu" guardado na condição direcionada da vítima:
 * origem (conjurador), fonte/tipo, custo pago, Dif de resistência,
 * tentativas de Notar e já-notou (LB p. 124, 235; Fascinar p. 80). */
export function vinculoGenjutsu({ origem = null, fonte = "magen", tipo = "",
  custo = 0, dif = null, tentativasNotar = 0, notou = false,
  ilusaoProfunda = false } = {}) {
  return { origem: origem ? { actorId: origem.actorId ?? origem.id ?? null,
      uuid: origem.uuid ?? null, nome: origem.nome ?? origem.name ?? "" } : null,
    fonte, tipo, custo: Math.max(0, Math.floor(Number(custo) || 0)),
    dif: dif === null || dif === undefined ? null : Math.floor(Number(dif) || 0),
    tentativasNotar: Math.max(0, Math.floor(Number(tentativasNotar) || 0)),
    notou: !!notou, ilusaoProfunda: !!ilusaoProfunda };
}

/** Notar Genjutsu (LB p. 235; Fascinar p. 80): Dif resistência −1,
 * −1 adicional acumulativo por tentativa já feita. */
export function difNotarGenjutsu(v) {
  if (!v || v.dif === null || v.dif === undefined) return null;
  return v.dif - 1 - Math.max(0, Math.floor(Number(v.tentativasNotar) || 0));
}

/** Kai (LB p. 124): em si sem teste/custo após Notar; em outro, teste
 * Espírito/Inteligência contra a Dif de resistência (sem reduções de
 * Notar) e custo = custo do genjutsu. Ilusão Profunda (LB p. 74): +2
 * no Kai contra +1 já embutido na Dif de resistência => Dif Kai +1. */
export function planoKaiGenjutsu(v, { emSi = false } = {}) {
  if (!v) return { ok: false, motivo: "Sem vínculo de genjutsu guardado." };
  if (emSi) return v.notou
    ? { ok: true, emSi: true, teste: false, custo: 0, dif: null }
    : { ok: false, emSi: true, teste: false, custo: 0,
        motivo: "Kai em si exige ter passado antes no Notar Genjutsu (LB p. 124)." };
  return { ok: true, emSi: false, teste: true, custo: v.custo ?? 0,
    dif: v.dif === null || v.dif === undefined ? null
      : v.dif + (v.ilusaoProfunda ? 1 : 0) };
}

/** Quebra por dano — só INFORMA (nunca liberta sozinho): Magen
 * Compulsão dano ≥ 2× custo (LB p. 235, só Compulsão); Fascinar
 * qualquer dano quebra (LB p. 80). Demais fontes: não consta. */
export function quebraGenjutsuPorDano(v, dano) {
  const d = Number(dano) || 0;
  if (!v || d <= 0) return null;
  if (v.fonte === "fascinar")
    return "Genjutsu: dano quebra o Fascinar (LB p. 80) — a mesa confirma e remove a condição; o sistema não libertou automaticamente.";
  if (v.fonte === "magen" && v.tipo === "compulsao" && d >= 2 * (v.custo ?? 0) && (v.custo ?? 0) > 0)
    return `Genjutsu: dano ${d} ≥ dobro do custo (${2 * v.custo}) — cancela a Compulsão do Magen (LB p. 235); a mesa confirma e remove a condição, o sistema não libertou automaticamente.`;
  return null;
}

/** Ryos total derivado: em mãos + guardados (planilha/LB p. 126;
 * guardados é parcela do total, não dinheiro extra). */
export function ryosTotal({ ryos = 0, ryosGuardados = 0 } = {}) {
  return Math.max(0, Math.floor(Number(ryos) || 0))
    + Math.max(0, Math.floor(Number(ryosGuardados) || 0));
}

/** Compra assistida (LB p. 126): debita do total, primeiro em mãos,
 * depois guardados; sem saldo no total, não debita nada. */
export function planoCompra(saldos, preco) {
  const p = Math.max(0, Math.floor(Number(preco) || 0));
  const maos = Math.max(0, Math.floor(Number(saldos?.ryos) || 0));
  const guardados = Math.max(0, Math.floor(Number(saldos?.ryosGuardados) || 0));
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
  const mult = metabolismo ? 2 : 1;
  return { vit: (10 + 2 * (Number(vigor) || 0)) * mult,
    chakra: (5 + 2 * (Number(espirito) || 0)) * mult,
    metabolismo: !!metabolismo };
}

export function valorVenda(preco) {
  return valorVendaTotal(preco, 1);
}

/** v3.23.0 — Venda de quantidade: metade do TOTAL (LB p. 126),
 * não piso por unidade (2 itens de 1 Ryos valem 1, não 0). */
export function valorVendaTotal(preco, quantidade = 1) {
  const qtd = Math.max(0, Math.floor(Number(quantidade) || 0));
  return Math.floor(Math.max(0, Number(preco) || 0) * qtd / 2);
}

/** v3.24.0 — Comandar Parceiro (LB p. 269): invocação sem
 * iniciativa própria, age no turno do invocador; se invocador e
 * parceiro(s) usam ação padrão na mesma rodada, o dano de cada um
 * é dividido por 2 (1 parceiro) ou por 3 (2 parceiros). Assistido:
 * quem declara a ação padrão é a mesa — o motor não divide sozinho.
 * Acima de 2 parceiros o divisor não consta (null). */
export function planoComandarParceiro(parceiros = 0) {
  const n = Math.floor(Number(parceiros) || 0);
  if (n < 0 || n > 2) return null;
  return { parceiros: n, divisorDano: n + 1, iniciativaPropria: false,
    fonte: "LB p. 269" };
}

/** v3.23.0 — Confuso (LB p. 275–278): 1d8 no turno, tabela do
 * livro. Assistido: o sistema rola e mostra; quem aplica a ação
 * (fugir/atacar/nada) é a mesa — sem mover token nem impor alvo. */
export function resultadoConfuso(rolagem) {
  const r = Math.floor(Number(rolagem) || 0);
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
export const RECOMPENSA_MISSAO = Object.freeze({
  D: { valor: 100, bonus: 10 }, C: { valor: 300, bonus: 30 },
  B: { valor: 600, bonus: 60 }, A: { valor: 1000, bonus: 100 },
  S: { valor: 2000, bonus: 300 }
});
export function recompensaMissao(rank, participantes = 4) {
  const r = RECOMPENSA_MISSAO[String(rank ?? "").toUpperCase()];
  if (!r) return null;
  const n = Math.max(1, Math.floor(Number(participantes) || 1));
  const faltam = Math.max(0, 4 - n);
  return { rank: String(rank).toUpperCase(), participantes: n,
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
export function estadoMorrendo(vitalidade, { estavel = false, imortal = false } = {}) {
  const vit = Number(vitalidade) || 0;
  // v3.27.0 — Imortalidade (Jashin, H2 p. 44–45): imune a Morrendo e
  // em combate com Vit 0..−20; −21 = decapitado, indefeso, mas vivo
  // (sangramento ainda gera perda — tick de Sangrando é separado).
  if (imortal) return vit <= -21
    ? { id: "decapitado", perdaPorTurno: 0, fonte: "H2 p. 44-45" } : null;
  if (vit <= -21) return { id: "morto", perdaPorTurno: 0, fonte: "LB p. 259" };
  if (vit > -11) return null;
  return estavel
    ? { id: "estavel", perdaPorTurno: 0, fonte: "LB p. 277–278" }
    : { id: "morrendo", perdaPorTurno: 2, fonte: "LB p. 259, 277–278" };
}

/** v3.27.0 (Onda 18) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Henge Perfeito (GAS p. 36): Dif p/ perceber = 9 + Disfarce
 * (+1 com Perito/Perícia Inata: Disfarce, sem acumular). */
export function difHengePerfeito(disfarce, peritoOuInata = false) {
  return 9 + (Number(disfarce) || 0) + (peritoOuInata ? 1 : 0);
}
/** Kawarimi Explosivo (GAS p. 37–38): Dif p/ evitar a explosão =
 * 9 + Prestidigitação (Agilidade/Prontidão como reação). */
export function difKawarimiExplosivo(prestidigitacao) {
  return 9 + (Number(prestidigitacao) || 0);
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
  return (Number(margemBase) || 15) - 1;
}
/** Shuriken Kage Bunshin (GAS p. 46): +1 de dano por 1 de chakra;
 * +2 por 3 de chakra com Destreza 8. Fora disso não consta (null). */
export function danoShurikenKageBunshin(chakra, destreza) {
  if (chakra === 1) return 1;
  if (chakra === 3 && (Number(destreza) || 0) >= 8) return 2;
  return null;
}

/** v3.28.0 (Onda 19) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Domínio da Água (LB p. 72–73): efeito em área de Suiton acumula
 * pontos de água = nível usado; gastar pontos = nível do efeito
 * conjurado dá +1 de dano (único por ação, não cumulativo). */
export function pontosAguaDominio(nivelUsado) {
  return Math.max(0, Math.floor(Number(nivelUsado) || 0));
}
export function bonusDanoDominioAgua(pontosGastos, nivelEfeito) {
  const nivel = Math.max(0, Math.floor(Number(nivelEfeito) || 0));
  return nivel > 0 && (Number(pontosGastos) || 0) >= nivel ? 1 : 0;
}
/** Domínio do Fogo (LB p. 73): Vigor Dif 7 + 2×nível do efeito em
 * área Katon (+2 em ambiente fechado), p/ não ficar debilitado. */
export function difDominioFogo(nivelUsado, ambienteFechado = false) {
  return 7 + 2 * Math.max(0, Math.floor(Number(nivelUsado) || 0))
    + (ambienteFechado ? 2 : 0);
}
/** Domínio da Terra (LB p. 73): Barreira de Doton ganha +1 de
 * dureza por chakra extra, até o nível usado do poder. */
export function durezaExtraDominioTerra(chakraExtra, nivelUsado) {
  return Math.min(Math.max(0, Math.floor(Number(chakraExtra) || 0)),
    Math.max(0, Math.floor(Number(nivelUsado) || 0)));
}
/** Domínio do Vento (LB p. 73): ventos sustentados reduzem o
 * deslocamento na área pela metade — valor exato, sem arredondar
 * (o livro não manda arredondar). */
export function deslocamentoDominioVento(deslocamento) {
  return Math.max(0, Number(deslocamento) || 0) / 2;
}
/** Ilusão Musical (GAS p. 36–37): emanação de raio 5m + 1m/Arte;
 * dificuldade da técnica calculada com Arte e −1. */
export function raioIlusaoMusical(arte) {
  return 5 + Math.max(0, Math.floor(Number(arte) || 0));
}
export function difIlusaoMusical(difComArte) {
  return (Number(difComArte) || 0) - 1;
}
/** Raigou Senjusatsu (GAS p. 44–45): socos = Concentração (+1 com
 * Perito/Perícia Inata: Concentração, sem acumular); Vigor Dif
 * 7 + Concentração (8 + com Perito/Inata); alcance Espírito +
 * 1/2 Concentração em metros (exato, sem arredondar). */
export function socosRaigou(concentracao, peritoOuInata = false) {
  return Math.max(0, Math.floor(Number(concentracao) || 0))
    + (peritoOuInata ? 1 : 0);
}
export function difRaigou(concentracao, peritoOuInata = false) {
  return (peritoOuInata ? 8 : 7)
    + Math.max(0, Math.floor(Number(concentracao) || 0));
}
export function alcanceRaigou(espirito, concentracao) {
  return Math.max(0, Number(espirito) || 0)
    + Math.max(0, Number(concentracao) || 0) / 2;
}
/** Técnica de Cura Arriscada (GAS p. 39): soma dos 2 dados →
 * multiplicador da taxa de cura do Iryou Ninjutsu (−1 = dano igual
 * à taxa). Fora de 2–16 não consta (null). */
export function multiplicadorCuraArriscada(somaDados) {
  const s = Math.floor(Number(somaDados) || 0);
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
  return Math.max(0, Math.floor(Number(ignoraBase) || 0)) + 2;
}

/** v3.29.0 (Onda 20) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Domínio Ninpou (LB p. 74): finta do Flechas de Ninpou/Hibon
 * anunciando ataque em seguida com Flechas custa ação parcial.
 * Sem anúncio ou versão modificada (ex.: Kikai) não consta (null). */
export function categoriaFintaFlechasDominioNinpou(
  { poderId = null, anunciouAtaqueFlechas = false } = {}) {
  return anunciouAtaqueFlechas && ["ninpou", "hibon"].includes(poderId)
    ? "parcial" : null;
}
/** Kawarimi (LB p. 124–125) + Perfeito (GAS p. 38): 1 chakra,
 * 1×/cena, evita sem teste; área vedada salvo Perfeito; condição
 * (desprevenido/fintado/agarrado/impedido) bloqueia sempre. */
export function planoKawarimi({ area = false, perfeito = false, condicoes = [] } = {}) {
  const bloqueios = ["desprevenido", "fintado", "agarrado", "impedido"];
  const condicao = (condicoes ?? []).find((c) => bloqueios.includes(c));
  const motivo = condicao ? `condicao:${condicao}`
    : area && !perfeito ? "area" : null;
  return { permitido: !motivo, custoChakra: 1, usosPorCena: 1, motivo };
}
/** Controle Perfeito (LB p. 244): Inteligência no lugar do Espírito
 * em todos os parâmetros (dano/tamanho/alcance/Dif/custo). */
export function parametroControlePerfeito(espirito, inteligencia, tem = false) {
  return tem ? (Number(inteligencia) || 0) : (Number(espirito) || 0);
}
/** Regeneração de Vigor (H2 p. 13–14): mordida causa 3 fixo no
 * Uzumaki, custo ½ Espírito, aliado cura Vit = Espírito e Chakra =
 * ½ Espírito; manutenção por concentração sem dano, custo ¼. */
export function planoRegeneracaoVigor(espirito, { manutencao = false } = {}) {
  const esp = Math.max(0, Number(espirito) || 0);
  return { danoFixo: manutencao ? 0 : 3,
    custoChakra: manutencao ? esp / 4 : esp / 2,
    curaVitalidade: esp, curaChakra: esp / 2 };
}
/** Chakra Expandido Jiongu (H2 p. 58): +10% de chakra total por
 * coração com natureza além do primeiro, teto 40% (5 corações).
 * Entrada = corações COM natureza (animal/sem natureza não conta). */
export function percentualChakraExpandidoJiongu(coracoesComNatureza) {
  const n = Math.max(0, Math.floor(Number(coracoesComNatureza) || 0));
  return Math.min(40, Math.max(0, (n - 1) * 10));
}

/** v3.30.0 (Onda 21) — contas fechadas de aptidões assistidas:
 * número do livro, sem inventar arredondamento nem cena. */
/** Haremu no Jutsu (GAS p. 43–44): Dif 9 + 1/2 NC do alvo +
 * 1/2 Disfarce; mais alvos com mesmo custo/ação: Dif −(1 + alvos)
 * a partir de 2 (−3 p/ dois, −4 p/ três), NC de cada alvo à parte.
 * Exato, sem arredondar (o livro não manda). */
export function difHaremu(ncAlvo, disfarce, alvos = 1) {
  const n = Math.max(1, Math.floor(Number(alvos) || 1));
  return 9 + (Number(ncAlvo) || 0) / 2 + (Number(disfarce) || 0) / 2
    - (n > 1 ? 1 + n : 0);
}
/** Haremu (GAS p. 43–44): exige ≥4 clones pagos além do custo
 * padrão e técnica ativa enquanto ≥2 executam (clones e/ou ninja). */
export function planoHaremu({ clones = 0, executando = 0 } = {}) {
  const permitido = clones >= 4 && executando >= 2;
  return { permitido, clonesMinimos: 4, executandoMinimos: 2,
    motivo: permitido ? null
      : "Haremu exige pelo menos 4 clones e 2 executando (GAS p. 43–44)." };
}
/** Raiton: Kage Bunshin (GAS p. 45–46): ao desfazer em raios, dano
 * = nível de Raiton usado, sem grau; ninguém eletrocutado 2× na
 * mesma ação (evitar é Agilidade Dif comum do Raiton — mesa). */
export function danoRaitonKageBunshin(nivelRaitonUsado,
  { jaEletrocutadoNaAcao = false } = {}) {
  return jaEletrocutadoNaAcao ? 0
    : Math.max(0, Math.floor(Number(nivelRaitonUsado) || 0));
}
/** Mestre da Criação (GAS p. 38): criação livre de Ninpou usa os
 * parâmetros comuns do elemento, sem dividir pela metade. */
export function parametroCriacaoLivre(parametroComum, temMestre) {
  const v = Number(parametroComum) || 0;
  return temMestre ? v : v / 2;
}
/** Instinto de Batalha (LB p. 244): Nv 2 reduz a penalidade máxima
 * de precisão por teste p/ −2 (geral −3, LB p. 252/276); +1 no
 * valor base escolhido só se nenhuma base for 5 (escolha da mesa). */
export function tetoPenalidadeInstinto(nivelInstinto) {
  return (Number(nivelInstinto) || 0) >= 2 ? -2 : -3;
}
export function bonusBaseInstinto(basesCombate) {
  return (basesCombate ?? []).some((b) => (Number(b) || 0) >= 5) ? 0 : 1;
}
/** Hitokugutsu (H2 p. 98–100): parcial ≤2 slots Padrão/Leve;
 * cirurgia Dif 26, falha ≥4 destrói o corpo/mata; Vitalidade do
 * Receptáculo = 2×Mecanismos; Corpo Leve +3m; ejetar 2×/cena,
 * 1×/rodada, até 10m, defensivo custa 1 chakra e evita o ataque.
 * v3.66.0 (Onda 57): plano completo parcial/completa/viva no
 * mesmo objeto (chaves antigas preservadas). */
export function planoHitokugutsu(mecanismos = 0,
  prestidigitacao = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  return { slotsParcial: 2, difCirurgia: 26,
      falhaDestroi: 4, vitalidadeReceptaculo: 2 * mec,
      bonusDeslocamentoCorpoLeve: 3,
      ejetar: { usosPorCena: 2, usosPorRodada: 1, alcance: 10,
        custoChakraDefensivo: 1 }, parcial: { preRequisitos: { kugutsu: true,
        ninjaMedico: true, mecanismos: 16, medicina: 16,
        ocultismo: 16 },
      dispositivosNoCorpo: { maximoSlots: 2, slots: ["padrao", "leve"],
        usoConsomeAcaoDoPersonagem: true, regras: "kugutsu" } },
    completa: { preRequisitos: { kugutsu: true, ninjaMedico: true,
        fuuinjutsu: 9, mecanismos: 18, medicina: 18, ocultismo: 18 },
      evoluiAutomaticaSemCusto: true,
      transformaCorpoInteiro: ["cadaver", "siProprio"],
      criar: { cirurgia: "medicina", cirurgiaDif: 26,
        selamento: "umaSemana", falhaPor4OuMais: "destroiCorpoOuMorte",
        segueRegrasKugutsuComExcecoes: true } },
    viva: { receptaculo: { somenteMarioneteComum: true,
        emMarioneteHumana: false, controlaComoPj: true,
        deixaDeSerHumano: true, eterno: true },
      atributosSubstituidos: {
        agilidade: "prestidigitacaoTestesEDeslocamento",
        forca: "mecanismosSomenteTestes",
        vigor: "mecanismosSomenteTestes", demaisMantidos: true,
        evolucaoContinua: true },
      vitalidade: { total: 2 * mec,
        atacavelDiretoSomenteSe: ["absorcaoZero", "indefeso"] },
      imunidades: ["envenenamento", "fadiga", "cansaco", "velhice",
        "fome", "sede", "sono", "dor", "sangramento",
        "condicoesFisicasHumanas"],
      corpoLeve: { caboDeAcoComoApoio: true, voo: mec,
        bonusDeslocamentoMetros: 3, bonusSaltosMetros: 3,
        consideradoAlado: false },
      ejetar: { usosPorCena: 2, maximoPorRodada: 1,
        distanciaMaximaMetros: 10, acao: "livre", usoDefensivo: true,
        custoChakraDefensivo: 1, evitaAtaqueSemTeste: true,
        marioneteAbandonadaDestruida: true,
        entreAkahigiMantemAbsorcaoUnica: true,
        somenteOndeCenaPermite: true } } };
}

/** v3.31.0 (Onda 22) — contas fechadas de assistidos PdM/gate:
 * leitura no motor; uso segue mesa/gate, sem fluxo inventado. */
/** Izanagi (H2 p. 12–13, só PdM): usos/cena = metade do maior entre
 * Espírito e Inteligência (sem arredondar — livro não manda); custo
 * 10 pago só no 1º uso; olhos transplantados: Medicina Dif 30. */
export function planoIzanagi(espirito, inteligencia) {
  return { usosPorCena: Math.max(Number(espirito) || 0,
      Number(inteligencia) || 0) / 2,
    custoChakraPrimeiroUso: 10, custoChakraDemaisUsos: 0,
    difTransplanteOlhos: 30, somentePdM: true };
}
/** Izanami (H2 p. 13, só PdM): 10 chakra, ação padrão em 2 turnos
 * seguidos; Inteligência Dif 11 + Inteligência do usuário, novo
 * teste a cada 24h com −1 de Dif por vez. */
export function difIzanami(inteligenciaUsuario, testes24h = 0) {
  return 11 + (Number(inteligenciaUsuario) || 0)
    - Math.max(0, Math.floor(Number(testes24h) || 0));
}
export function planoIzanami(inteligenciaUsuario) {
  return { custoChakra: 10, acoesPadrao: 2,
    difInteligencia: difIzanami(inteligenciaUsuario),
    reducaoDifPor24h: 1, somentePdM: true };
}
/** Corpo de Fios (H2 p. 57–58): gate do Jiongu; Nv 2 (Ocultismo 10)
 * reduz ocupar o Espaço de Coração de cena+1h p/ rodada completa. */
export function planoCorpoDeFios(nivel) {
  const nivel2 = (Number(nivel) || 0) >= 2;
  return { tempoEspacoCoracao: nivel2 ? "1 rodada completa"
      : "1 cena + 1 hora", nivel2 };
}

/** v3.32.0 (Onda 23) — contas fechadas de assistidos escolha/mesa:
 * leitura no motor; uso segue mesa/escolha, sem fluxo inventado. */
/** Estrangular (H2 p. 96): sufocamento Dif 8 + Mecanismos, dano
 * fixo = Mecanismos; o Agarrar em si segue com a mesa. */
export function planoEstrangular(mecanismos) {
  const m = Math.max(0, Math.floor(Number(mecanismos) || 0));
  return { difSufocamento: 8 + m, danoFixoSufocamento: m,
    grapplingMesa: true };
}
/** Talento Natural (LB p. 243): pré-req Inteligência ou Espírito 6;
 * 1 efeito não exclusivo de elemento + evoluções, gratuitos. */
export function planoTalentoNatural(inteligencia, espirito) {
  return { preRequisitoAtendido: Math.max(Number(inteligencia) || 0,
      Number(espirito) || 0) >= 6,
    efeitosGratuitos: 1, incluiEvolucoes: true,
    exclusivoElemento: false };
}
/** Técnica Avançada (LB p. 243): duas aptidões de técnica (LB p. 72),
 * atendendo aos pré-requisitos de cada uma. */
export function planoTecnicaAvancada() {
  return { aptidoesTecnica: 2, exigePreRequisitos: true };
}
/** Aprendizagem Rápida (LB p. 243): pré-req Versatilidade 5; cada
 * compra libera comprar Versatilidade de novo (2 novos poderes
 * versáteis); teto de compras não consta. */
export function planoAprendizagemRapida(nivelVersatilidade, compras = 1) {
  const c = Math.max(0, Math.floor(Number(compras) || 0));
  return { preRequisitoAtendido: (Number(nivelVersatilidade) || 0) >= 5,
    versatilidadesExtras: c, poderesVersateisNovos: 2 * c,
    tetoCompras: null };
}

/** v3.33.0 (Onda 24) — contas fechadas de assistidos grappling:
 * leitura no motor; o Agarrar em si segue mesa (2026-12-17). */
/** Agarrar Agressivo (GAS p. 31): dano igual ao ataque desarmado/
 * arma da manobra; vítima testa Vigor Dif 2 + CC p/ não ficar
 * agarrada (dano causado normalmente). */
export function planoAgarrarAgressivo(ccAtacante) {
  return { difVigorNaoAgarrada: 2 + (Number(ccAtacante) || 0),
    danoIgualAtaque: true, grapplingMesa: true };
}
/** Imobilização (GAS p. 34): pré-req Agarrar Agressivo + Força 13;
 * após 1 rodada de agarramento, ação padrão p/ manter + ação de
 * movimento p/ melhorar; sufocamento Dif 7 + Força a cada
 * manutenção, −1 na Precisão de Vigor a cada teste seguinte, dano
 * fixo = Precisão de Força, sem bônus de Força. */
export function planoImobilizacao(forca, manutencoes = 1) {
  const m = Math.max(1, Math.floor(Number(manutencoes) || 1));
  return { preRequisitoForca: 13, rodadasAgarramento: 1,
    acaoManter: "padrão", acaoMelhorar: "movimento",
    difSufocamento: 7 + (Number(forca) || 0),
    penalidadePrecisaoVigor: 1 - m,
    danoFixo: "precisão de Força, sem bônus de Força",
    grapplingMesa: true };
}

/** v3.34.0 (Onda 25) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Circo de Laser (H2 p. 117–118): 1 laser por nível usado, 2 de
 * dano base cada; refazer o teste (alvo defendeu) causa metade do
 * dano base, integral a partir do Nv 9. */
export function planoCircoDeLaser(nivelUsado) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  return { lasers: n, danoBasePorLaser: 2,
    danoBaseRefazer: n >= 9 ? 2 : 1, refazerIntegralNv9: true };
}
/** Nendo Bunshin Volátil (H2 p. 80): chakra = nível usado + 3,
 * argila = nível usado; Inflamável Nv 8 no Modo Contínuo. */
export function planoNendoBunshinVolatil(nivelUsado) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  // v3.62.0 (Onda 53): completa a conta — Clone/Kibaku 5/Inflamável
  // 8, completa/pessoal/contínua, detona c/ Katon/Kibaku instantâneo
  // alcance comum, faísca CD do criador, técnica metade, Raiton dissipa.
  return { preRequisitoClone: true, preRequisitoKibakuNendo: 5,
    preRequisitoInflamavel: 8, acao: "completa", alcance: "pessoal",
    duracao: "continua", custoChakra: n + 3, custoArgila: n,
    inflamavelNivel: 8, inflamavelModo: "continuo",
    detonaCom: ["katon", "kibakuNendo"], detonaDuracao: "instantanea",
    detonaAlcance: "comumPoder", danoExplosao: "padraoKibakuNendo",
    faiscaTeste: "cdCriador", alvosDefesa: true,
    tecnicaAcertaExplosaoAutomatica: true, danoBaseTecnicaFracao: 0.5,
    dissipadoPorRaitonSemExplodir: true };
}

/** v3.35.0 (Onda 26) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Genkai Hakuri (H2 p. 75–76): prepara (padrão) e expande no turno
 * seguinte (padrão); alcance 5+Esp, esfera 0,5×Esp de diâmetro,
 * dano nível do poder+Esp, chakra nível usado, defesa −2 na área. */
export function planoGenkaiHakuri(nivelUsado, espirito, nivelJinton = 0) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const esp = Math.max(0, Number(espirito) || 0);
  // v3.61.0 (Onda 52): completa a conta — sustentada 1 ataque,
  // preparar sem Técnica Acelerada, Super Acelerado isento do −2,
  // Destruição Avançada Nv 10 (meta na preparação/misericórdia).
  const avancada = (Number(nivelJinton) || 0) >= 10;
  return { alcance: 5 + esp, diametroEsfera: 0.5 * esp,
    danoBase: n + esp, custoChakra: n, penalidadeDefesa: -2,
    acoesPadrao: 2, duracao: "sustentada1Ataque",
    tecnicaAceleradaPrepara: false, superAceleradoIsento: true,
    metaAptidoes: avancada, metaNaPreparacao: avancada,
    misericordiaImpedido: avancada,
    morteInstantaneaIndefeso: avancada };
}
/** Shintenshin (LB p. 196–198): alcance 5+Int, duração 1 dia/nível,
 * chakra = nível do poder, corpo a no máximo 100× o alcance. */
export function planoShintenshin(nivelPoder, inteligencia) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const alcance = 5 + Math.max(0, Number(inteligencia) || 0);
  return { alcance, duracaoDias: n, custoChakra: n,
    distanciaMaximaCorpo: 100 * alcance };
}

/** v3.36.0 (Onda 27) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Elbow (H1 p. 61–63): Dif padrão Nintaijutsu 7+nível usado+
 * ½Força (↑), Elbow +2; arremesso 5m+1m/Força, sem cair; Nv 5
 * afasta metade mesmo se o alvo passar no Vigor. */
export function planoElbow(forca, nivelUsado) {
  const f = Math.max(0, Number(forca) || 0);
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const distancia = 5 + f;
  return { difVigor: 9 + n + Math.ceil(f / 2),
    distanciaArremesso: distancia,
    distanciaSePassarNv5: distancia / 2, alvoCai: false };
}
/** Straight (H1 p. 61–63): avanço rápido de no mínimo 10m;
 * arremesso 10m+2m/Força e caído (falhando no Vigor); Nv 6 +2 em
 * Agilidade no teste de finta acelerada do avanço. */
export function planoStraight(forca) {
  const f = Math.max(0, Number(forca) || 0);
  return { avancoMinimo: 10, distanciaArremesso: 10 + 2 * f,
    alvoCai: true, bonusAgilidadeFintaNv6: 2 };
}

/** v3.37.0 (Onda 28) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Mane Shuriken (LB p. 170–171): alcance curto 5+2/nível,
 * chakra 1/nível, concentração máx. 2 turnos; −2 em Esquiva/
 * Antecipar se o alvo não conhecer a intenção do arremesso. */
export function planoKageManeShuriken(nivelPoder) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  return { alcance: 5 + 2 * n, custoChakra: n,
    duracaoMaxTurnos: 2, penalidadeEsquivaAntecipar: -2 };
}
/** Shindenshin (LB p. 199): alcance médio 10+2/Int, alvos
 * simultâneos = nível, chakra = nível; Sensor de Mentes
 * 10+2/Rastrear por 2 de chakra (sustentada). */
export function planoShindenshin(nivelPoder, inteligencia, rastrear) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  return { alcance: 10 + 2 * Math.max(0, Number(inteligencia) || 0),
    alvosSimultaneos: n, custoChakra: n,
    alcanceSensorMentes: 10 + 2 * Math.max(0, Number(rastrear) || 0),
    custoSensorMentes: 2 };
}

/** v3.38.0 (Onda 29) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Kubishibari (LB p. 171): 1 alvo a cada 6 de Espírito,
 * chakra 1/nível, dano fixo de sufocamento = nível usado por
 * turno (fim do turno do usuário). */
export function planoKageKubishibari(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  return { alvosSimultaneos: Math.floor(Math.max(0, Number(espirito) || 0) / 6),
    custoChakra: n, danoFixoSufocamento: n };
}
/** Shinranshin (LB p. 200): alcance médio 10+2/Int, chakra =
 * nível, duração concentração. */
export function planoShinranshin(nivelPoder, inteligencia) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  return { alcance: 10 + 2 * Math.max(0, Number(inteligencia) || 0),
    custoChakra: n, duracao: "concentração" };
}

/** v3.39.0 (Onda 30) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Mane (LB p. 169–170): alcance curto 5+2/nível, chakra
 * 1/nível, concentração; Nv 9 (Sombra Perfeita): sustentada. */
export function planoKageMane(nivelPoder) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  return { alcance: 5 + 2 * n, custoChakra: n,
    duracao: n >= 9 ? "sustentada" : "concentração" };
}
/** Kageyose (LB p. 171–172): alcance curto 5+2/nível, chakra
 * 1/nível, máx. 2 filamentos/nível usado; Algemar prende 1 alvo
 * para cada 2 filamentos; dureza = nível usado + 1/2 Inteligência
 * (livro não diz arredondamento — conta exata, sem inventar). */
export function planoKageyose(nivelPoder, inteligencia) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  return { alcance: 5 + 2 * n, custoChakra: n, filamentosMax: 2 * n,
    alvosAlgemar: n,
    durezaFilamento: n + Math.max(0, Number(inteligencia) || 0) / 2 };
}

/** v3.40.0 (Onda 31) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Shōkaichuu (LB p. 144–145): 1 grupo de 100 por Lidar com
 * Animais; liberar livre/comandar padrão sem chakra; cada grupo
 * cobre 20m de raio e retorna no início do 5º turno; não ataca. */
export function planoShokaichuu(lidarComAnimais) {
  const l = Math.max(0, Math.floor(Number(lidarComAnimais) || 0));
  return { grupos: l, insetosPorGrupo: 100, raioMetros: 20,
    retornoTurno: 5, custoChakra: 0 };
}
/** Rinkaichuu (LB p. 146–147): 1 grupo por Lidar com Animais;
 * dano fixo/turno = 1 por rinkaichuu (grupo) que infectou; Vigor
 * Dif 7+Lidar p/ não ficar atordoado 1 turno e fatigado. */
export function planoRinkaichuu(lidarComAnimais, gruposTransferidos) {
  const l = Math.max(0, Math.floor(Number(lidarComAnimais) || 0));
  return { gruposMax: l,
    danoFixoTurno: Math.max(0, Math.floor(Number(gruposTransferidos) || 0)),
    difVigor: 7 + l };
}

/** v3.41.0 (Onda 32) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Tenketsu Byakugan (LB p. 158–159): Vigor Dif 7+2x nível de
 * Juuken; falha sela 1 tenketsu e o alvo perde 2 de chakra. */
export function planoTenketsuByakugan(nivelJuuken) {
  const n = Math.max(0, Math.floor(Number(nivelJuuken) || 0));
  return { difVigor: 7 + 2 * n, chakraSelado: 2 };
}
/** Mangekyou Sharingan (LB p. 183): 10 Pontos de Visão; ofuscado
 * 1 com 7 pontos restantes, 2 com 4, 3 com 1. */
export function planoMangekyouVisao(pontosVisao) {
  const p = Math.max(0, Math.floor(Number(pontosVisao) || 0));
  return { pontosVisaoMax: 10,
    ofuscado: p <= 1 ? 3 : p <= 4 ? 2 : p <= 7 ? 1 : 0 };
}

/** Jiraiken Explosão Controlada (H2 p. 21): cone/linha de 1m por
 * nível de Espírito; dano nível + ½Espírito + 2; Dif nível +
 * ½Espírito + 9; custo = nível do Poder (sem arredondamento
 * inventado no ½). */
export function planoJiraikenExplosao(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  return { areaMetros: e, dano: n + e / 2 + 2, dif: n + e / 2 + 9, custoChakra: n };
}
/** Gedō Naraka Maior (H1 p. 75): 1 chakra recupera 3 de
 * Vitalidade do corpo reanimado, máximo igual ao Espírito. */
export function planoGedoNarakaMaior(chakraGasto, espirito) {
  const c = Math.max(0, Math.floor(Number(chakraGasto) || 0));
  const maximo = Math.max(0, Math.floor(Number(espirito) || 0));
  return { vitalidade: Math.min(3 * c, maximo), maximo };
}

/** Chibaku Tensei (H1 p. 74–75): completa, 10 chakra, bola a
 * 75m atraindo em 100m; resistir Dif 11+CD sem defesas básicas;
 * absorção 5x Espírito (esfera) / 10x (planetoide), dureza zero;
 * queda Dif 27 ou 40 de dano fixo. */
export function planoChibakuTensei(espirito, cd) {
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  const c = Math.max(0, Math.floor(Number(cd) || 0));
  return { custoChakra: 10, alturaMetros: 75, alcanceMetros: 100,
    difResistencia: 11 + c, absorcaoEsfera: 5 * e,
    absorcaoPlanetoide: 10 * e, difEscapar: 27, danoFixoQueda: 40 };
}
/** Tentáculo de Fios (H2 p. 59–61): alcance 10m+Ocultismo (terra:
 * metade); custo ½Ocultismo arredondado p/ cima, dobrado no
 * Aumento de Número (adicionais até ½Ocultismo, sem arredondamento
 * inventado); dureza 2+Ocultismo; dano de arma +3. */
export function planoTentaculoFios(ocultismo) {
  const o = Math.max(0, Math.floor(Number(ocultismo) || 0));
  const custo = Math.ceil(o / 2);
  return { alcanceMetros: 10 + o, alcanceTerraMetros: 5 + o / 2,
    custoChakra: custo, custoAumento: 2 * custo,
    tentaculosAdicionais: o / 2, dureza: 2 + o, danoArmaBonus: 3 };
}

/** Senninka Nv 1 (H1 p. 79–81): 1 chakra/nível liberado + 1 por
 * bônus; cada nível = 25% (100% no Nv 4); bônus máx. 1/nível até
 * 4; liberar até metade = parcial, acima = movimento. */
export function planoSenninkaNivel1(nivelPoder, nivelLiberado, bonus) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const l = Math.min(n, Math.max(0, Math.floor(Number(nivelLiberado) || 0)));
  const b = Math.max(0, Math.floor(Number(bonus) || 0));
  return { custoChakra: l + b, porcentagem: 25 * l,
    bonusMax: Math.min(n, 4), acao: l * 2 <= n ? "parcial" : "movimento" };
}
/** Nintaijutsu (H1 p. 61–62): dano/Dif = nível usado + 1/2 Força
 * (cima; Dif soma 7); avanço rápido mínimo 10m. */
export function planoNintaijutsu(nivelUsado, forca) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const metade = Math.ceil(Math.max(0, Number(forca) || 0) / 2);
  return { danoBase: n + metade, difResistencia: 7 + n + metade,
    avancoMinimo: 10 };
}
/** Ebulição (GAS p. 103–105): custo = nível usado (mín. do efeito);
 * Dif/dano reusam as contas de config.mjs, sem duplicar fórmula. */
export function planoEbulicao(nivelUsado, ebulicao2 = false) {
  const nivelMinimo = nivelMinimoEbulicao(ebulicao2);
  const n = Math.max(nivelMinimo, Math.floor(Number(nivelUsado) || 0));
  return { custoChakra: n, difResistencia: difEbulicao(n, ebulicao2),
    danoBase: danoBaseEbulicao(n, ebulicao2), nivelMinimo };
}
// v3.46.0 (Onda 37) lote 27 — contas fechadas (leitura; executor
// segue assistido). Armadura de Raios (H1 p. 64–65): dureza = nível,
// desloc. +5m/nível, dano +1 (Nv2)/+2 (Nv3), custo Nv2 6/Nv3 8;
// custo do Nv1 não consta no catalogado — null, sem inventar.
export function planoArmaduraRaios(nivel) {
  const n = Math.min(3, Math.max(1, Math.floor(Number(nivel) || 1)));
  return { durezaCorpo: n, deslocamento: 5 * n,
    bonusDano: Math.max(0, n - 1), custoChakra: n === 1 ? null : 2 * n + 2 };
}
// Bakushou (H2 p. 20–21): dureza da barreira = nível + 1/2 Espírito.
export function planoBakushou(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  return { dureza: n + e / 2 };
}
// Enmaku (H2 p. 20): círculo 30+3m/Espírito de diâmetro, altura
// 1m/Espírito, duração e custo = nível do poder.
export function planoEnmaku(nivelPoder, espirito) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  return { diametro: 30 + 3 * e, altura: e, duracaoTurnos: n, custoChakra: n };
}
// Sawarabi no Mai (H1 p. 17): lanças dureza 2/Vigor, dano 1/Vigor,
// Dif dos testes 9+Vigor.
export function planoSawarabi(vigor) {
  const v = Math.max(0, Math.floor(Number(vigor) || 0));
  return { dureza: 2 * v, danoBase: v, difResistencia: 9 + v };
}
// Armadura Óssea (H1 p. 15): dureza de corpo 1 (Vigor 10: 2; 14: 3).
export function planoArmaduraOssea(vigor) {
  const v = Math.max(0, Math.floor(Number(vigor) || 0));
  return { durezaCorpo: v >= 14 ? 3 : v >= 10 ? 2 : 1 };
}
// v3.47.0 (Onda 38) lote 28 — contas fechadas (leitura; executor
// segue assistido). Lariat (H1 p. 63): dano comum +1, continuar
// correndo ≥5m; evolução Nv 8 +1/5m antes do ataque, máx. +3
// (separado: o livro não diz se soma ao +1 — não somar inventado).
export function planoLariat(nivelUsado, forca, metrosAntes = 0) {
  const m = Math.max(0, Math.floor(Number(metrosAntes) || 0));
  return { danoBase: planoNintaijutsu(nivelUsado, forca).danoBase + 1,
    bonusDano: 1, continuarCorrendoMinimo: 5,
    bonusEvolucaoNv8: Math.min(3, Math.floor(m / 5)) };
}
// Linger Bomb (H1 p. 64): dano comum com Força integral (sem
// divisão) e sem bônus de dano de qualquer tipo.
export function planoLingerBomb(nivelUsado, forca) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const f = Math.max(0, Math.floor(Number(forca) || 0));
  return { danoBase: n + f, bonusDano: 0 };
}
// Guillotine Drop (H1 p. 64): dano comum; falhar no Vigor =
// atordoado e caído por 1 turno. Reverse Chop (H1 p. 64): mesmas
// regras, nunca menos que Grau 3 de dano.
export function planoGuillotineDrop(nivelUsado, forca) {
  return { danoBase: planoNintaijutsu(nivelUsado, forca).danoBase,
    atordoadoECaidoTurnos: 1 };
}
export function planoReverseChop(nivelUsado, forca) {
  return { ...planoGuillotineDrop(nivelUsado, forca), grauDanoMinimo: 3 };
}
// Karamatsu no Mai (H1 p. 15–16): custo 1/4 do Vigor, dureza
// extra = Vigor, dano fixo contra desarmado = Vigor (+metade se
// já agarrando o usuário), +2 de precisão contra agarrar desarmado.
export function planoKaramatsu(vigor) {
  const v = Math.max(0, Math.floor(Number(vigor) || 0));
  return { custoChakra: v / 4, durezaExtra: v, danoFixoDesarmado: v,
    danoFixoAgarrando: v * 1.5, precisaoContraAgarrar: 2 };
}
// Tsubaki no Mai (H1 p. 16): 3 ataques no mesmo alvo, defesa do
// alvo −1 no 2º e −2 no 3º, desloc. extra até 5m ao abater,
// distância mínima de 3m do alvo.
export function planoTsubaki() {
  return { ataques: 3, penalidadeDefesaAlvo: [0, -1, -2],
    deslocamentoExtraAoAbater: 5, distanciaMinimaAlvo: 3 };
}
// Tessenka no Mai (H1 p. 17): Tsuru dano de arma +4, alcance 4m;
// Hana dano de arma +6, alcance corpo a corpo 2m (bônus do
// Artesão de Ossos já incluso nos dois).
export function planoTessenka() {
  return { tsuru: { bonusDanoArma: 4, alcance: 4 },
    hana: { bonusDanoArma: 6, alcance: 2 } };
}
// v3.48.0 (Onda 39) lote 29 — contas fechadas (leitura; executor
// segue assistido). Hell Stab (H1 p. 63–64) = Lâmina de Raios
// Nv 5/7/9 (LB p. 109) com Força no dano comum do Nintaijutsu;
// Nv 7 ignora qualquer dureza exceto Fuuton (metade da Raiton —
// sem número fechado, null); Nv 9 Crítico Aprimorado + Domínio do
// Raio grátis p/ este efeito.
export function planoHellStab(nivelUsado, forca) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  return { danoBase: planoNintaijutsu(n, forca).danoBase,
    ignoraDurezaPontos: n >= 7 ? null : 1,
    ignoraQualquerDurezaExcetoFuuton: n >= 7,
    criticoAprimorado: n >= 9, dominioDoRaioGratis: n >= 9 };
}
// Yanagi no Mai (H1 p. 16): pré-req. Acrobacia 6; Ataque Giratório
// (com Múltiplo, todos giratórios); arma de osso leve usa Destreza
// no lugar da Força no cálculo de dano.
export function planoYanagi() {
  return { preRequisitoAcrobacia: 6, ataqueGiratorio: true,
    multiploTodosGiratorios: true, destrezaArmaOssoLeve: true };
}
// Artesão de Ossos (H1 p. 14–15): criação leve/mediana ação parcial
// e 1/2 de Vitalidade, longa/pesada ação de movimento e 4; arma de
// osso dureza +2, dano de arma +1, dura 1 cena; Teshi Sendan 1 de
// Vitalidade, alcance 20m, dano base = Destreza.
export function planoArtesaoOssos(categoria, destreza) {
  const c = String(categoria ?? "").trim().toLowerCase();
  const pesada = ["longa", "pesada"].includes(c);
  return { custoVitalidade: pesada ? 4 : c === "mediana" ? 2 : 1,
    acao: pesada ? "movimento" : "parcial", bonusDureza: 2,
    bonusDanoArma: 1, duracaoCenas: 1,
    teshiSendan: { custoVitalidade: 1, alcance: 20,
      danoBase: Math.max(0, Math.floor(Number(destreza) || 0)) } };
}
// v3.49.0 (Onda 40) lote 30 — contas fechadas (leitura; executor
// segue assistido). Predador Aquático (H1 p. 8): dureza de corpo 1
// (Vigor 8: 2; Vigor 12: 3), deslocamento na água dobrado.
export function planoPredadorAquatico(vigor, deslocamento = 0) {
  const v = Math.max(0, Math.floor(Number(vigor) || 0));
  return { durezaCorpo: v >= 12 ? 3 : v >= 8 ? 2 : 1,
    deslocamentoAgua: 2 * Math.max(0, Number(deslocamento) || 0),
    respiraDebaixoAgua: true };
}
// Prisão do Tubarão (H1 p. 9): esfera 2× tamanho comum, redoma
// dureza 0 e absorção 6/nível usado; sair nadando Atletismo Dif
// Padrão, prender a respiração Vigor Dif Padrão −2.
export function planoPrisaoDoTubarao(nivelUsado, difPadrao) {
  const dif = Math.floor(Number(difPadrao) || 0);
  return { dureza: 0,
    absorcao: 6 * Math.max(0, Math.floor(Number(nivelUsado) || 0)),
    multiplicadorArea: 2, difAtletismo: dif, difVigorRespiracao: dif - 2 };
}
// Kuchiyose: Tubarão + Ataque do Cardume (H1 p. 9–10): até 8 ao
// mesmo tempo, tamanho máx. Grande; cardume = 1 teste de CC com a
// maior precisão dentre eles, sem dano.
export function planoCardumeTubaroes(precisoes = []) {
  const lista = (precisoes ?? []).map((p) => Number(p) || 0);
  return { maximoTubaroes: 8, tamanhoMaximo: "Grande", testesCC: 1,
    precisao: lista.length ? Math.max(...lista) : null, dano: 0 };
}
// Suika (H1 p. 10–12): PS = 3× Vigor; Hidratar recupera
// 5+2× Vigor/noite; metade do dano base Katon/fogo, dobro
// Raiton/elétrico; 1 PS substitui 1 chakra de Suiton e, pago só
// com PS, +2 de dano (incompatível Domínio da Água/Energizar).
export function planoSuika(vigor) {
  const v = Math.max(0, Math.floor(Number(vigor) || 0));
  return { pontosSuika: 3 * v, recuperacaoHidratar: 5 + 2 * v,
    multiplicadorDanoKaton: 0.5, multiplicadorDanoRaiton: 2,
    psPorChakraSuiton: 1, bonusDanoPagoSoComPs: 2 };
}
// Braço de Água (H1 p. 12): Espírito no lugar da Força (testes,
// Dif e dano corporal); Monstro de Água (H1 p. 13): +3 nesse
// Espírito e tamanho Enorme.
export function planoBracoMonstroAgua(espirito, monstro = false) {
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  return { forcaEfetiva: e + (monstro ? 3 : 0),
    tamanho: monstro ? "Enorme" : null };
}
// Afogar (H1 p. 12–13): bolha absorção 1 (dureza comum do poder),
// sufocamento com dano fixo = dano base comum do poder.
export function planoAfogar(danoBaseComum) {
  return { absorcaoBolha: 1,
    danoFixoSufocamento: Math.max(0, Math.floor(Number(danoBaseComum) || 0)) };
}
// Clone de Óleo (H1 p. 13–14): Vitalidade 3× Espírito, explosão
// dano comum +2 (usuário imune via Suika), machado dano de arma
// +5, cresce 1 categoria/rodada após se deslocar.
export function planoCloneDeOleo(espirito, danoComum, danoArma) {
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  return { vitalidade: 3 * n(espirito), danoExplosao: n(danoComum) + 2,
    danoMachado: n(danoArma) + 5, cresceCategoriasPorRodada: 1 };
}
// v3.50.0 (Onda 41) lote 31 — contas fechadas (leitura; executor
// segue assistido/mesa). Selos Especiais (H1 p. 18): 1 mão livre
// basta, sem −3 em combate próximo, Golpear defendido libera
// técnica padrão como movimento.
export function planoSelosEspeciais() {
  return { maosLivresMinimas: 1, penalidadePrecisaoCombateProximo: 0,
    tecnicaPadraoComoMovimentoAposGolpearDefendido: true };
}
// Congelamento (H1 p. 19): Vigor Dif Padrão −2 ou impedido até o
// final do próximo turno (só distância com acerto; sem Energizar/
// Criar Arma — contexto da mesa).
export function planoCongelamento(difPadrao) {
  return { difVigor: Math.floor(Number(difPadrao) || 0) - 2,
    condicao: "impedido", duracao: "até o final do próximo turno" };
}
// Hyouton (H1 p. 19–20): alcance 10+2/Espírito, tamanho
// 1m/Espírito, dureza +2, Dif resistência +1, permanente derrete
// 1h/nível usado, Fuuton/Suiton grátis Nv 1.
export function planoHyouton(espirito, nivelUsado) {
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  return { alcanceMetros: 10 + 2 * n(espirito),
    tamanhoMaximoMetros: n(espirito), durezaExtra: 2,
    bonusDifResistencia: 1, derreteHoras: n(nivelUsado),
    nivelGratuitoFuutonSuiton: 1 };
}
// Espelhos Demoníacos (H1 p. 20–21): 21 espelhos, cúpula diâmetro
// 1m/nível do poder, absorção 8/nível usado, dureza 0 (Nv 8: 2),
// custo 3/turno (Nv 8: 4), reflexo em 4 ou menos.
export function planoEspelhosDemonicos(nivelPoder, nivelUsado, evolucao8 = false) {
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  return { espelhos: 21, diametroMetros: n(nivelPoder),
    absorcao: 8 * n(nivelUsado), dureza: evolucao8 ? 2 : 0,
    custoChakraTurno: evolucao8 ? 4 : 3, reflexoAte: 4 };
}
// Zekka Konzetsu (H2 p. 9): paralisado 1 min ao falar do segredo;
// remoção 1h, Fuuinjutsu 8+, Ocultismo Dif 30.
export function planoZekkaKonzetsu() {
  return { paralisiaMinutos: 1, remocaoHoras: 1,
    fuuinjutsuMinimoRemocao: 8, difOcultismoRemocao: 30 };
}
// Jigō Jubaku (H2 p. 10): libertar Espírito Dif 9+2×nível do
// poder, −1/turno subsequente; procurar Dif 9+Prestidigitação.
export function planoJigoJubaku(nivelPoder, turnosSubsequentes = 0, prestidigitacao = 0) {
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  return { difLibertar: 9 + 2 * n(nivelPoder) - n(turnosSubsequentes),
    difProcurar: 9 + n(prestidigitacao) };
}
// Ura Shisō (H2 p. 10–11): esfera 15+3/Espírito, sair Dif
// 8+2×nível (−2 sem saber; Ocultismo Dif 25), custo 20, ritual 1h.
export function planoUraShiso(espirito, nivelPoder) {
  const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
  return { esferaMetros: 15 + 3 * n(espirito),
    difSair: 8 + 2 * n(nivelPoder), penalidadeSemSaber: -2,
    difOcultismo: 25, custoChakra: 20, ritualHoras: 1 };
}
// v3.51.0 (Onda 42) lote 32 — contas fechadas (leitura; executor
// segue assistido/mesa). Kujaku Myoho (H2 p. 15–16): alcance
// 10+2/Espírito, tamanho 2m/Espírito, +1 dano, 10 Pontos de Saúde,
// 1 PS por efeito; zerar perde 1 Vigor (e 3 Vitalidade) e reinicia.
export function planoKujakuMyoho(espirito) {
  const n = Math.max(0, Math.floor(Number(espirito) || 0));
  return { alcanceMetros: 10 + 2 * n, tamanhoMaximoMetros: 2 * n,
    danoAdicional: 1, pontosSaude: 10, custoSaudeEfeito: 1,
    vigorPerdidoAoZerar: 1, vitalidadePerdidaAoZerar: 3 };
}
// Voo (H2 p. 16): +10m, perícia Voo = Espírito, custo 4; Nv 7
// toque e +4 de chakra para um 2º alvo.
export function planoKujakuVoo(espirito) {
  return { deslocamentoExtraMetros: 10,
    periciaVoo: Math.max(0, Math.floor(Number(espirito) || 0)),
    custoChakra: 4, custoChakraSegundoAlvoNv7: 4 };
}
// Cura (H2 p. 16–17): Vitalidade/rodada = nível + 1/2 Medicina
// (cima), +1 Perito: Medicina, +1 Perícia Inata: Medicina;
// 1 rodada cura sangramento; custo 2 PS + chakra = nível usado;
// não pode usar em si mesmo.
export function planoKujakuCura(nivel, medicina, { perito = false, inata = false } = {}) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  return { vitalidadePorRodada: n
      + Math.ceil(Math.max(0, Number(medicina) || 0) / 2)
      + (perito ? 1 : 0) + (inata ? 1 : 0),
    curaSangramentoRodadas: 1, custoSaude: 2, custoChakra: n,
    emSiMesmo: false };
}
// Saimin (H2 p. 17): Dif 8+nível+1/2 Inteligência, 1 alvo por vez,
// custo 1 PS + 3 chakra, sem contato visual.
export function planoKujakuSaimin(nivel, inteligencia) {
  return { difResistencia: 8 + Math.max(0, Math.floor(Number(nivel) || 0))
      + Math.max(0, Number(inteligencia) || 0) / 2,
    alvosMaximos: 1, custoSaude: 1, custoChakra: 3,
    contatoVisual: false };
}
// Sacrifício (H2 p. 17): pagando 1 PS, +1 dano base (+2 no Nv 8)
// e +1 na dificuldade do efeito Kujaku Myoho.
export function planoKujakuSacrificio(nivel) {
  return { custoSaude: 1,
    danoBaseExtra: (Number(nivel) || 0) >= 8 ? 2 : 1, bonusDif: 1 };
}
// Gen'ei (H2 p. 17–18): custo 0; morrendo na cena, volta como
// espírito após 2 turnos, perdendo 10 de chakra por turno.
export function planoKujakuGenei() {
  return { custoChakra: 0, voltaAposTurnos: 2,
    chakraPerdidoPorTurno: 10 };
}
// v3.52.0 (Onda 43) lote 33 — contas fechadas (leitura; executor
// segue assistido/mesa). Demolição (H2 p. 19): ignora 2 de dureza
// de objeto/barreira (Bakuton 7: 3); Nv 2 (Bakuton 8) também corpo.
export function planoDemolicao(nivelBakuton, nivelAptidao = 1) {
  const n = Math.max(0, Math.floor(Number(nivelBakuton) || 0));
  return { ignoraDureza: n >= 7 ? 3 : 2,
    ignoraDurezaCorpo: n >= 8 && (Number(nivelAptidao) || 0) >= 2,
    preRequisitoBakuton: 5 };
}
// Jiraiken (H2 p. 19–20): esfera raio = Espírito, dano nível +
// 1/2 Espírito + 2, custo = nível, área metade (integral opcional
// a partir do Bakuton 4); sem custo (Bakuton 2): dano metade, sem
// área e sem acumulação.
export function planoJiraiken(nivel, espirito,
  { semCusto = false, danoIntegralArea = false } = {}) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  const dano = n + e / 2 + 2;
  if (semCusto && n >= 2)
    return { raioMetros: 0, dano: dano / 2, danoArea: 0, custoChakra: 0 };
  return { raioMetros: e, dano,
    danoArea: danoIntegralArea && n >= 4 ? dano : dano / 2,
    custoChakra: n };
}
// Bakushou uso (H2 p. 20–21): custo = nível; parcial contra
// corpo-a-corpo/distância; movimento p/ redirecionar projétil com
// dano <= dureza (nível + 1/2 Espírito, planoBakushou).
export function planoBakushouUso(nivel, espirito, danoRecebido = null) {
  const { dureza } = planoBakushou(nivel, espirito);
  return { dureza,
    custoChakra: Math.max(0, Math.floor(Number(nivel) || 0)),
    acaoDefesa: "parcial",
    podeRedirecionar: danoRecebido !== null
      && (Number(danoRecebido) || 0) <= dureza,
    acaoRedirecionar: "movimento" };
}
// Arsenal Completo (H2 p. 22–23): arsenal de 1 ou 2 compartimentos
// gera infinitas armas desse tamanho, 1 chakra/arma, ação parcial;
// Destreza 12: +1 Dano de Arma e só ele empunha sem penalidade.
export function planoArsenalCompleto(compartimentos, destreza) {
  const forte = (Number(destreza) || 0) >= 12;
  return { compartimentos: Math.min(2,
      Math.max(1, Math.floor(Number(compartimentos) || 1))),
    custoChakraArma: 1, acao: "parcial",
    danoArmaBonus: forte ? 1 : 0, soEleSemPenalidade: forte };
}
// Mestre de Manobras (H2 p. 22–23): 2 aptidões de manobra por
// compra, até 3 compras, só utilizáveis armado.
export function planoMestreDeManobras(compras) {
  return { aptidoesManobra: 2 * Math.min(3,
      Math.max(0, Math.floor(Number(compras) || 0))),
    comprasMaximas: 3, soArmado: true };
}
// Acuidade Perfeita (H2 p. 22): toda arma conta acurada; Destreza
// no lugar da Força no cálculo de dano com arma acurada.
export function planoAcuidadePerfeita(forca, destreza) {
  return { atributoDano: "destreza",
    valorDano: Math.max(0, Math.floor(Number(destreza) || 0)),
    todaArmaAcurada: true };
}
// v3.53.0 (Onda 44) lote 34 — contas fechadas (leitura; executor
// segue assistido/mesa). Arte de Combate (H2 p. 24): pré-req Arte 2,
// Perito/Inata: Arte gratuitas, dobro de Ryos no Sustento (Arte).
export function planoArteDeCombate(ryosSustento = 0) {
  return { preRequisitoArte: 2,
    aptidoesGratuitas: ["peritoArte", "periciaInataArte"],
    ryosSustento: 2 * Math.max(0, Math.floor(Number(ryosSustento) || 0)) };
}
// Desenhos Rastreadores (H2 p. 25–26): 1 desenho até o nível de
// Arte, 20m/desenho, 5 turnos, varredura 5 rodadas, custo 2;
// evolução Nv 7: 50m, varredura 2 turnos, custo 7, alvo sem testes.
export function planoDesenhosRastreadores(nivelPoder, arte) {
  const evol = (Number(nivelPoder) || 0) >= 7;
  return { desenhos: Math.max(0, Math.floor(Number(arte) || 0)),
    alcanceMetros: evol ? 50 : 20, duracaoTurnos: 5,
    varreduraRodadas: evol ? 2 : 5, custoChakra: evol ? 7 : 2,
    alvoTesta: !evol };
}
// Névoa de Tinta (H2 p. 26): completa, custo 5; Furtividade livre
// sem cobertura e sem ataque oportuno (acaba sem cobertura no
// próximo turno ou ao agir ofensivamente — mesa).
export function planoNevoaDeTinta() {
  return { acao: "completa", custoChakra: 5, furtividadeAcao: "livre",
    semCobertura: true, ataqueOportuno: false };
}
// Selamento de Tinta (H2 p. 26–27): completa, 1 rodada, Arte Dif 21,
// custo 2× nível do Poder, alcance 1m; Nv 10: movimento imediato.
// Retirar: Fuuinjutsu = nível de quem selou, completa, mesmo custo.
export function planoSelamentoDeTinta(nivelPoder) {
  const n = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const evol = n >= 10;
  return { acao: evol ? "movimento" : "completa",
    rodadas: evol ? 0 : 1, difArte: 21, custoChakra: 2 * n,
    alcanceMetros: 1, retirarFuuinjutsu: n, retirarAcao: "completa" };
}
// Pergaminho da Super Besta (H2 p. 27–28): pré-req Sumi Ninpou 4,
// 1×/cena, 1 ou 2 Desenhos Vivos (Vit 1, sem chakra), custo 2× nível.
export function planoPergaminhoSuperBesta(nivelUsado, desenhos = 1) {
  const n = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  return { usosPorCena: 1,
    desenhos: Math.min(2, Math.max(1, Math.floor(Number(desenhos) || 1))),
    vitalidade: 1, chakra: 0, custoChakra: 2 * n,
    preRequisitoSumiNinpou: 4 };
}
// Sumi Bushin (H2 p. 29): 1 chakra/clone; só 1 clone = sem
// penalidade de precisão em CC/Esquiva; Henge livre ao criar.
export function planoSumiBushin(clones = 1) {
  const c = Math.max(0, Math.floor(Number(clones) || 0));
  return { custoChakra: c, penalidadePrecisao: c !== 1,
    hengeAcao: "livre" };
}
// v3.54.0 (Onda 45) lote 35 — contas fechadas (leitura; executor
// segue assistido/mesa). Resistência Insaciável (H2 p. 30): dureza
// de corpo 1 (Vigor 10: 2; Vigor 14: 3), todos os tipos de dano.
export function planoResistenciaInsaciavel(vigor) {
  const v = Number(vigor) || 0;
  return { durezaCorpo: v >= 14 ? 3 : v >= 10 ? 2 : 1,
    todosTiposDano: true };
}
// Ingestão de Chakra (H2 p. 30–31): pré-req Espírito 1, vítima
// Indefeso, padrão/concentração, drena 1/4 Espírito (cima)/turno;
// teto 1/2 do chakra total por 24h; parcial: 2 chakra = 1 Vit.
export function planoIngestaoChakra(espirito, chakraTotal) {
  return { preRequisitoEspirito: 1, exigeIndefeso: true,
    acao: "padrao", duracao: "concentracao",
    drenaPorTurno: Math.ceil(Math.max(0, Number(espirito) || 0) / 4),
    tetoArmazenado: Math.max(0, Number(chakraTotal) || 0) / 2,
    horasArmazenado: 24, custoChakraPorVitalidade: 2,
    acaoCurar: "parcial" };
}
// Rakanken (H2 p. 31): pré-req Força 4/Ingestão/Lutador, Punho de
// Ferro grátis; livre chakra = 1/2 Força → +4 Força/3 turnos;
// Ingestão de Força: mesmo custo, Grande 250kg–2t por cena;
// Supressão exige Força 6.
export function planoRakanken(forca) {
  const custo = Math.max(0, Number(forca) || 0) / 2;
  return { preRequisitoForca: 4, aptidaoGratuita: "punhoDeFerro",
    acao: "livre", custoChakra: custo, bonusForca: 4,
    duracaoTurnos: 3, ingestaoForcaCustoChakra: custo,
    ingestaoForcaTamanho: "grande", levantaKgMin: 250,
    levantaKgMax: 2000, ingestaoForcaDuracao: "cena",
    supressaoForcaMinima: 6 };
}
// Terra Insaciável (H2 p. 31–32): pré-req Ingestão/Doton 6/
// Barreira 3, Barreira Nv 6 grátis; drena 1/4 Espírito (livro sem
// arredondamento) no início do turno do preso, abaixo de zero ok;
// Prisão Indestrutível 1×/turno parcial, 1×/barreira; só Doton.
export function planoTerraInsaciavel(espirito) {
  return { preRequisitoDoton: 6, preRequisitoBarreira: 3,
    barreiraGratuitaNivel: 6,
    drenaPorTurno: Math.max(0, Number(espirito) || 0) / 4,
    momentoDreno: "inicioTurnoAlvo", podeAbaixoDeZero: true,
    prisaoVezesPorTurno: 1, prisaoAcao: "parcial",
    prisaoUsosPorBarreira: 1, soDotonElemental: true };
}
// Cortina de Poeira (H2 p. 32): Nv 4, parcial com Tremor (CC),
// custo 1/2 nível do Tremor, turnos = nível do Poder, Névoa Nv 2.
export function planoCortinaPoeira(nivelTremor, nivelPoder) {
  return { nivelEfeito: 4, acao: "parcial", teste: "CC",
    custoChakra: Math.max(0, Number(nivelTremor) || 0) / 2,
    duracaoTurnos: Math.max(0, Math.floor(Number(nivelPoder) || 0)),
    segueNevoaNivel: 2 };
}
// Golem de Terra Insaciável (H2 p. 32): Nv 7, movimento, sem
// selos; ataque corporal drena 1/4 Espírito disperso; Nv 10
// Enorme, comandos livres.
export function planoGolemTerraInsaciavel(espirito, nivel) {
  const evol = (Number(nivel) || 0) >= 10;
  return { nivelEfeito: 7, acao: "movimento", selos: false,
    drenaPorAtaqueCorporal: Math.max(0, Number(espirito) || 0) / 4,
    chakraDisperso: true, evolucaoNv10: evol,
    tamanhoEnorme: evol, comandoLivre: evol };
}
// v3.55.0 (Onda 46) lote 36 — contas fechadas (leitura; executor
// segue assistido/mesa). Seis Braços (H2 p. 33): pré-req Destreza 4,
// 4 braços extras (3/lado), selos com 1 mão livre/lado, combate
// conta 2 braços, Especialista em 2 opções, Kinobori sem chakra.
export function planoSeisBracos() {
  return { preRequisitoDestreza: 4, bracosExtras: 4, bracosPorLado: 3,
    maosLivresPorLadoSelos: 1, bracosCombate: 2,
    especialistaOpcoes: 2, kinoboriCustoChakra: 0 };
}
// Ouro Pegajoso (H2 p. 33–34): pré-req Espírito 8/Kumo Ninpou 4,
// Criar Arma Nv 2 grátis c/ evoluções, arcos longo/composto,
// +1 dano e +2 Dureza; fundir no suor não consome chakra.
export function planoOuroPegajoso() {
  return { preRequisitoEspirito: 8, preRequisitoKumoNinpou: 4,
    criarArmaGratuitoNivel: 2, arcos: ["longo", "composto"],
    bonusDano: 1, bonusDureza: 2, custoFundirChakra: 0 };
}
// Olho de Aranha (H2 p. 34): pré-req Percepção 12/Espírito 8,
// ativar/manter parcial 1 chakra, Perito visual 1 chakra/teste,
// Mira Apurada com Grau de Dano mínimo 2.
export function planoOlhoDeAranha() {
  return { preRequisitoPercepcao: 12, preRequisitoEspirito: 8,
    acaoAtivarManter: "parcial", custoChakra: 1,
    custoChakraPorTesteVisual: 1, grauDanoMinimoMiraApurada: 2 };
}
// Kumo Soukei (H2 p. 37): pré-req Kumo Ninpou 1, padrão, custo 1,
// círculo 30m + 3m/Espírito de diâmetro; visão de chakra passa com
// metade do deslocamento; duração contínua.
export function planoKumoSoukei(espirito) {
  return { preRequisitoKumoNinpou: 1, acao: "padrao", custoChakra: 1,
    diametroMetros: 30 + 3 * Math.max(0, Number(espirito) || 0),
    fracaoDeslocamentoVisaoChakra: 0.5, duracao: "continua" };
}
// Kumo Sausei Tekunikku (H2 p. 37–38): pré-req Kumo Ninpou 1,
// parcial, custo 0, permanente, exige Usar Arma; com flechas o
// alcance não é reduzido.
export function planoKumoSausei() {
  return { preRequisitoKumoNinpou: 1, acao: "parcial", custoChakra: 0,
    duracao: "permanente", exigeUsarArma: true,
    flechaSemReducaoAlcance: true };
}
// Kyodaigumo (H2 p. 36–37): pré-req Kuchiyose 6 (Aranhas), até
// Imenso; Chuva de Aranhas: padrão dela + movimento do invocador,
// 4 grupos de 10, 1 Vit, dano NC −3, alvo flanqueado.
export function planoKyodaigumo(nc) {
  return { preRequisitoKuchiyose: 6, tamanhoMaximo: "imenso",
    chuvaAcaoKyodaigumo: "padrao", chuvaAcaoInvocador: "movimento",
    grupos: 4, aranhasPorGrupo: 10, vitalidadeGrupo: 1,
    danoGrupo: Math.max(0, Math.floor(Number(nc) || 0)) - 3,
    alvoFlanqueado: true };
}
// v3.56.0 (Onda 47) lote 37 — contas fechadas (leitura; executor
// segue como está). Infligir Medo (H2 p. 39–40): Nv 2, padrão,
// custo = nível usado, Dif comum −2 (1 alvo; −1 −1/alvo extra),
// Assustado 2 rodadas (Nv 5 Amedrontado, Nv 7 Aterrorizado);
// quem falha fica imune até o fim da cena.
export function planoInfligirMedo(nivelUsado, alvos = 1) {
  const nivel = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const n = Math.max(1, Math.floor(Number(alvos) || 1));
  return { nivelEfeito: 2, acao: "padrao", custoChakra: nivel,
    ajusteDif: -(n + 1),
    condicao: nivel >= 7 ? "aterrorizado"
      : nivel >= 5 ? "amedrontado" : "assustado",
    duracaoRodadas: 2, imuneAposFalhaCena: true };
}
// Braços de Serpente (H2 p. 40): Nv 4, parcial, custo 4, arma longa
// simples alcance 6m/dano 3, sem selos, contínua, Acuidade aplica.
export function planoBracosDeSerpente() {
  return { nivelEfeito: 4, acao: "parcial", custoChakra: 4,
    alcanceMetros: 6, danoArma: 3, selos: false,
    duracao: "continua", acuidade: true };
}
// Possessão da Serpente Branca (H2 p. 41): pré-req Ocultismo 2/
// Espírito 2, +1 compartimento no estômago (item até 1), sem
// penalidade 4 em vez de 3, Kawarimi parcial sem deslocar; Nv 2
// (Ocultismo/Medicina 10): Corpo Esguio e +1 uso de Kawarimi.
export function planoPossessaoSerpenteBranca() {
  return { preRequisitoOcultismo: 2, preRequisitoEspirito: 2,
    compartimentoExtra: 1, compartimentoItemMaximo: 1,
    compartimentosSemPenalidade: 4, kawarimiAcao: "parcial",
    kawarimiDesloca: false, nivel2PreRequisitoOcultismo: 10,
    nivel2PreRequisitoMedicina: 10, nivel2CorpoEsguio: true,
    nivel2UsosKawarimiExtras: 1 };
}
// Yamata no Jutsu (H2 p. 41–42): pré-req Ocultismo 11/Possessão/
// Hebi Ninpou 5, movimento, contínua, Enorme/Dureza 1/custo 5
// (Nv 2: Ocultismo 15/Hebi 7/Possessão 2, Imenso/Dureza 2/custo 7);
// só Hebi Ninpou, sem selos.
export function planoYamataNoJutsu(nivel = 1) {
  const nv2 = (Number(nivel) || 1) >= 2;
  return { preRequisitoOcultismo: 11, preRequisitoHebiNinpou: 5,
    acao: "movimento", duracao: "continua",
    tamanho: nv2 ? "imenso" : "enorme",
    durezaCorpo: nv2 ? 2 : 1, custoChakra: nv2 ? 7 : 5,
    soHebiNinpou: true, selos: false };
}
// Sōjasōsai no Jutsu (H2 p. 42): pré-req Hebi Ninpou 5, padrão,
// custo 10, toque/adjacente, CC vs Defesa, 2 rodadas agarrado;
// clone/alvo errado = Atordoado até o fim da cena, sem Clone
// Verdadeiro.
export function planoSojasosai() {
  return { preRequisitoHebiNinpou: 5, acao: "padrao", custoChakra: 10,
    alcance: "toque", teste: "CC vs Defesa", duracaoRodadas: 2,
    cloneOuAlvoErrado: "atordoadoFimCena", cloneVerdadeiro: false };
}
// v3.57.0 (Onda 48) lote 38 — contas fechadas (leitura; executor
// segue como está). Usar Armas de Jashin (H2 p. 43–44): Ocultismo
// 4/Força 4, preço 50–100 Ryos (mestre); lança +1/crít 14/dureza
// 20, Sucção (Força 8) 1 sangramento em grau 3; foice +2/6m/crít
// 14/2 comp./dureza 30/Força 10, Derrubar/Agarrar sem penalidade,
// Puxar movimento.
export function planoUsarArmasJashin() {
  return { preRequisitoOcultismo: 4, preRequisitoForca: 4,
    precoRyosMinimo: 50, precoRyosMaximo: 100,
    lanca: { danoArma: 1, criticoMinimo: 14, compartimentos: 1,
      dureza: 20, preRequisitoForca: 4, succaoPreRequisitoForca: 8,
      succaoGrauDano: 3, succaoSangramento: 1 },
    foice: { danoArma: 2, alcanceMetros: 6, criticoMinimo: 14,
      compartimentos: 2, dureza: 30, preRequisitoForca: 10,
      manobrasSemPenalidade: ["derrubar", "agarrar"],
      puxarAcao: "movimento" } };
}
// Ritual de Conexão (H2 p. 44–45): Ocultismo 8, variações corpo/
// boneco; sangue com 13 nos dados (12 com margem de crítico 13),
// grau 3 sem sangramento; Ritual Rápido movimento, sem ataque livre.
export function planoRitualConexaoJashin() {
  return { preRequisitoOcultismo: 8, variacoes: ["corpo", "boneco"],
    sangueResultadoDados: 13, sangueComMargemCritico13: 12,
    grauDanoSangue: 3, sangramentoSangue: false,
    ritualRapidoAcao: "movimento",
    ataqueLivreAposRitualRapido: false };
}
// Imortalidade (H2 p. 44–45): Vigor 10, imune Morrendo, combate
// Vit 0..−20, −21 decapitado vivo, Duro de Matar em críticos, cura
// de membros 1 dia/Iryou 8 (ou Costura de Membros Jiongu).
export function planoImortalidadeJashin() {
  return { preRequisitoVigor: 10, imuneMorrendo: true,
    vitalidadeMinimaCombate: -20, vitalidadeDecapitado: -21,
    duroDeMatarContraCriticos: true, curaMembrosDias: 1,
    curaMembrosIryouNinpou: 8 };
}
// Combatente Sádico (H2 p. 45): Ocultismo 12, 1 de 2 técnicas
// (Bastião Insano/Avanço Ofensivo); 2ª compra Ocultismo 16 pega a outra.
export function planoCombatenteSadico(compras = 1) {
  return { preRequisitoOcultismo: 12, opcoes: 2,
    tecnicas: Math.min(2, Math.max(1, Math.floor(Number(compras) || 1))),
    segundaCompraPreRequisitoOcultismo: 16 };
}
// Conexão-Corpo/Boneco (H2 p. 45–47): completa, custo 4, alcance
// 10m + 2m/Ocultismo, círculo 1m, sem selos, 1º turno livre e
// seguintes padrão, ignora Dureza de Corpo; boneco 1 comp.,
// absorção Mecanismos×3.
export function planoConexaoJashin(ocultismo, variacao = "corpo", mecanismos = 0) {
  const boneco = variacao === "boneco";
  return { acao: "completa", custoChakra: 4,
    alcanceMetros: 10 + 2 * Math.max(0, Math.floor(Number(ocultismo) || 0)),
    circuloDiametroMetros: 1, selos: false,
    primeiroTurnoAcao: "livre", turnosSeguintesAcao: "padrao",
    ignoraDurezaCorpo: true,
    bonecoCompartimentos: boneco ? 1 : null,
    bonecoAbsorcao: boneco
      ? 3 * Math.max(0, Math.floor(Number(mecanismos) || 0)) : null };
}
// Pontos Vitais (H2 p. 47): Medicina 6, padrão, custo 0, grau mín.
// 2 + 1 sangramento em ambos, 1×/ritual, só em si mesmo.
export function planoPontosVitaisJashin() {
  return { preRequisitoMedicina: 6, acao: "padrao", custoChakra: 0,
    grauDanoMinimo: 2, sangramento: 1, usosPorRitual: 1 };
}
// Bastião Insano (H2 p. 47): Vigor 8/Ocultismo 12, parcial, custo
// 0, inimigos −2 p/ acertar outro alvo até fim do combate, só 1
// aliado ativo (2º uso cancela o 1º).
export function planoBastiaoInsano() {
  return { preRequisitoVigor: 8, preRequisitoOcultismo: 12,
    acao: "parcial", custoChakra: 0,
    penalidadeAcertarOutroAlvo: -2, maximoAliadosAtivos: 1 };
}
// Avanço Ofensivo (H2 p. 47–48): CC 16, parcial, custo 0, Investida
// com ambas as armas Jashin +1 dano/+0,5 grau; defesa bem-sucedida
// = Defesa Debilitada −2 até o fim do próximo turno do usuário.
export function planoAvancoOfensivo() {
  return { preRequisitoCombateCorporal: 16, acao: "parcial",
    custoChakra: 0, bonusDano: 1, bonusGrauDano: 0.5,
    defesaDebilitada: -2 };
}
// v3.58.0 (Onda 49) lote 39 — contas fechadas (leitura; executor
// segue como está). Sensibilidade Auditiva (H2 p. 48–49): Percepção
// 4, imune a exclusivo de Ototon, acesso a Osekkai; Rastrear 8
// Sensor Limitado (Audição), Rastrear 12 contínua sem custo.
export function planoSensibilidadeAuditiva() {
  return { preRequisitoPercepcao: 4, imuneExclusivoOtoton: true,
    acessoOsekkai: true, sensorRastrearMinimo: 8,
    sensorContinuoRastrearMinimo: 12, sensorContinuoCustoChakra: 0 };
}
// Tubos de Ar (H2 p. 49): Destreza 6, alcance Médio 10m + 2m por
// Espírito, dano base +2, sem selos exceto exclusivos; Fuuton 1
// grátis, Canhão pelo nível de Ototon; Ataque Duplo metade do dano
// p/ cima; entupido grau 4, retirar padrão. Não combina com
// Kyoumei Supika (H2 p. 48).
export function planoTubosDeAr(espirito, danoComum = 0) {
  return { preRequisitoDestreza: 6,
    alcanceMetros: 10 + 2 * Math.max(0, Math.floor(Number(espirito) || 0)),
    bonusDanoBase: 2, selos: false, selosExclusivos: true,
    fuutonGratis: 1, canhaoFuutonNivel: "ototon",
    ataqueDuploDano: Math.ceil(Math.max(0, Number(danoComum) || 0) / 2),
    entupidoGrauDano: 4, retirarEntupimentoAcao: "padrao",
    combinaKyoumeiSupika: false };
}
// Kyoumei Supika (H2 p. 49–50): Acuidade e Destreza 6 ou Força 6;
// arma marcial leve +2/crít 15-16/1 comp./500 Ryo/dureza 25; com
// custo (= efeito, pago antes) defesa básica por ≤2 ainda aplica o
// efeito sem o dano de Golpear.
export function planoKyoumeiSupika(custoEfeito = 0) {
  return { preRequisitoDestreza: 6, preRequisitoForca: 6,
    danoArma: 2, criticoMinimo: 15, compartimentos: 1,
    precoRyos: 500, dureza: 25, margemDefesaAplicaEfeito: 2,
    custoChakra: Math.max(0, Math.floor(Number(custoEfeito) || 0)) };
}
// Reverberação (H2 p. 50): Ototon 5, exclusivo escolhido ganha
// Área circular de diâmetro máximo 6m; combina com o alto-falante.
export function planoReverberacao() {
  return { preRequisitoOtoton: 5, areaDiametroMaximoMetros: 6,
    combinaAltoFalante: true };
}
// Ototon (H2 p. 50–51): Curto 5m + 1m/Espírito, tamanho 1m/Esp.,
// Dif de resistência +1; exclusivo não se defende com Bloqueio/
// tampar ouvidos, surdo é imune, Tom Dominante não acumula.
export function planoOtoton(espirito) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  return { alcanceMetros: 5 + esp, tamanhoMetros: esp,
    bonusDifResistencia: 1,
    efeitosPermitidos: ["canhao", "orbe", "raio", "barreira",
      "ricochete", "coluna", "flechas", "soproDestrutivo",
      "correnteza", "missil", "ondaExplosiva"],
    efeitosExclusivos: ["sonsDeGuizo", "explosaoSonora", "badalarDoSino"],
    surdoImuneExclusivo: true, bloqueioContraExclusivo: false,
    acumulaExclusivos: false };
}
// Sons de Guizo (H2 p. 51): Nv 3 padrão custo = nível usado (0 por
// guizos/projéteis), 1 turno, camuflagem parcial 25% + defesa
// debilitada; Nv 6 total 50% + fintado; Nv 9 desprevenido; Vigor
// Dif padrão −2 livre no início do turno; 6 projéteis Dif 13.
export function planoSonsDeGuizo(nivelUsado) {
  const nivel = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  return { nivelEfeito: 3, acao: "padrao", custoChakra: nivel,
    duracaoTurnos: 1, chanceFalhaAtaque: nivel >= 6 ? 50 : 25,
    condicao: nivel >= 9 ? "desprevenido"
      : nivel >= 6 ? "fintado" : "defesaDebilitada",
    ajusteDifVigor: -2, removerAcao: "livre", projeteis: 6,
    projeteisDifVigor: 13, projeteisCustoChakra: 0, projeteisDano: 0 };
}
// Explosão Sonora (H2 p. 51–52): Nv 4 padrão custo 4, dano 2 grau
// 2d8 ignorando dureza de corpo/absorção + tonto, Vigor Dif −2;
// Nv 7 custo/dano = nível + surdo até fim do próximo turno do
// usuário; Nv 10 grau mín. 2, 3 acertos/cena surdo permanente.
export function planoExplosaoSonora(nivelUsado) {
  const nivel = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const evoluido = nivel >= 7;
  return { nivelEfeito: 4, acao: "padrao",
    custoChakra: evoluido ? nivel : 4, dano: evoluido ? nivel : 2,
    dadosGrau: "2d8", grauMinimo: nivel >= 10 ? 2 : null,
    ignoraDurezaCorpo: true, ignoraAbsorcaoArmadura: true,
    ajusteDifVigor: -2, condicao: "tonto",
    surdoAteFimProximoTurnoUsuario: evoluido,
    acertosSurdezPermanente: nivel >= 10 ? 3 : null };
}
// Badalar do Sino (H2 p. 52): Nv 6 padrão, custo não consta no
// livro (null), Vigor Dif −2, impedido 1 turno; Nv 8 +atordoado;
// Nv 10 paralisado 2 turnos.
export function planoBadalarDoSino(nivelUsado) {
  const nivel = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  return { nivelEfeito: 6, acao: "padrao", custoChakra: null,
    ajusteDifVigor: -2,
    condicoes: nivel >= 10 ? ["paralisado"]
      : nivel >= 8 ? ["impedido", "atordoado"] : ["impedido"],
    duracaoTurnos: nivel >= 10 ? 2 : 1 };
}
// Osekkai (H2 p. 52): completa, alcance 10m, concentração, sem
// selos; custo não consta no livro (null).
export function planoOsekkai() {
  return { acao: "completa", custoChakra: null, alcanceMetros: 10,
    duracao: "concentracao", selos: false };
}
// Onsei Sousa (H2 p. 52–53): Ototon 1, padrão, custo 1, Dif
// 9 + Nv Ototon + ½ Arte; em pergaminho contínuo, máx. 18s.
export function planoOnseiSousa(nivelOtoton, arte = 0) {
  return { preRequisitoOtoton: 1, acao: "padrao", custoChakra: 1,
    dificuldade: 9 + Math.max(0, Math.floor(Number(nivelOtoton) || 0))
      + Math.max(0, Number(arte) || 0) / 2,
    duracao: "concentracao", pergaminhoDuracao: "continua",
    pergaminhoSegundosMaximo: 18 };
}
// v3.59.0 (Onda 50) lote 40 — contas fechadas (leitura; executor
// segue como está). Jiongu (H2 p. 53–57): Corpo de Fios +
// Ocultismo/Medicina 10 (alternativo Ocultismo 3 só com permissão
// do mestre), compra única, Canhão Nv 1, espaços nos Nv 1/2/4/6/8
// até 5, nível elemental = Jiongu, exige coração do elemento, sem
// benefícios p/ Jiongu (só p/ o elemental, com coração).
export function planoJiongu(nivel) {
  return { preRequisitoOcultismo: 10, preRequisitoMedicina: 10,
    preRequisitoAlternativoOcultismo: 3,
    alternativoExigePermissaoMestre: true, comprasMaximas: 1,
    espacosCoracao: espacosCoracaoJiongu(
      Math.max(0, Math.floor(Number(nivel) || 0))),
    coracoesMaximos: 5, efeitoNivel1: "canhao",
    nivelPoderElemental: "jiongu", exigeCoracaoDoElemento: true,
    beneficiosParaJiongu: false };
}
// Extração/alojamento (H2 p. 55–56): janela 10 rodadas, Dif
// 9 + rodadas + falhas, crítico 15–16, falha crítica mata o
// coração, Medicina 10+ fora de combate/pressão = automático;
// alojar cena+1h (Corpo de Fios Nv 2: rodada completa), analisar
// natureza 1 rodada, pergaminho 1 compartimento.
export function planoExtracaoCoracao({ rodadasAposMorte = 0,
    falhas = 0, medicina = 0, emCombate = false,
    sobPressao = false } = {}) {
  const n = (v) => Math.max(0, Math.floor(Number(v) || 0));
  return { janelaRodadas: 10,
    dificuldade: 9 + n(rodadasAposMorte) + n(falhas),
    criticoMinimo: 15, falhaCriticaMataCoracao: true,
    sucessoAutomatico: n(medicina) >= 10 && !emCombate && !sobPressao,
    alojarTempo: "cenaE1Hora",
    alojarTempoCorpoDeFiosNv2: "rodadaCompleta",
    pergaminhoCompartimentos: 1, analisarNaturezaRodadas: 1 };
}
// Perda/sobrevida (H2 p. 56): crítico mata 1 coração; Vit 0 perde
// corações = grau de dano (2 se dano fixo), volta a 1 Vit sem
// sangramento, até restar 1 (o último morre com a personagem).
export function planoPerdaCoracoes({ grauDano = 0, danoFixo = false } = {}) {
  return { criticoCoracoesPerdidos: 1,
    vitZeroCoracoesPerdidos: danoFixo ? 2
      : Math.max(0, Math.floor(Number(grauDano) || 0)),
    retornaVitalidade: 1, sangramento: false,
    coracoesMinimosRestantes: 1 };
}
// Corpo de Fios (H2 p. 57–58): planoCorpoDeFios já existia no
// motor (tempo de alojamento) — reusado, sem duplicar.
// Chakra Expandido Jiongu (H2 p. 58): +10% de chakra total por
// coração com natureza além do 1º, teto 40% (5 corações); coração
// sem natureza não conta; cumpre "Chakra Expandido".
export function planoChakraExpandidoJiongu(coracoesComNatureza) {
  const c = Math.min(5, Math.max(0,
    Math.floor(Number(coracoesComNatureza) || 0)));
  return { preRequisitoJiongu: 1, preRequisitoOcultismo: 2,
    bonusPercentual: 10 * Math.max(0, c - 1),
    bonusPercentualMaximo: 40, cumpreChakraExpandido: true };
}
// Membros Esticáveis (H2 p. 58–59): parcial, custo 2, alcance
// 10m + 1m/Ocultismo; impedido/terra metade (não cumulativo);
// puxar movimento; ataque oportuno só até 1m.
export function planoMembrosEsticaveis(ocultismo) {
  const o = Math.max(0, Math.floor(Number(ocultismo) || 0));
  return { preRequisitoOcultismo: 3, acao: "parcial", custoChakra: 2,
    alcanceMetros: 10 + o, alcanceReduzidoMetros: 5 + o / 2,
    reducaoCumulativa: false, puxarAcao: "movimento",
    ataqueOportunoMaximoMetros: 1 };
}
// Costura de Membros (H2 p. 59): parcial+3 remove sangramento;
// cena (1h)+10 restaura membro; em si na mesma cena = padrão.
export function planoCosturaDeMembros() {
  return { preRequisitoMedicina: 10, sangramentoAcao: "parcial",
    sangramentoCustoChakra: 3, restaurarTempo: "cena1Hora",
    restaurarCustoChakra: 10, emSiMesmaCenaAcao: "padrao" };
}
// Tentáculo de Fios (H2 p. 60–61): parcial, custo ½ Ocultismo p/
// cima, alcance 10m + 1m/Ocultismo (metade impedido/terra), dano
// arma +3 esmagamento, dureza 2 + Ocultismo, perseguir a 5m+,
// apertar livre 1×/turno dano fixo = Força, aumento completa +
// custo dobrado c/ adicionais até ½ Ocultismo, recolher livre.
export function planoTentaculoDeFios(ocultismo, { forca = 0 } = {}) {
  const o = Math.max(0, Math.floor(Number(ocultismo) || 0));
  return { acao: "parcial", custoChakra: Math.ceil(o / 2),
    alcanceMetros: 10 + o, alcanceReduzidoMetros: 5 + o / 2,
    bonusDanoArma: 3, tipoDano: "esmagamento", dureza: 2 + o,
    perseguirMinimoMetros: 5, apertarAcao: "livre",
    apertarVezesPorTurno: 1,
    apertarDanoFixo: Math.max(0, Math.floor(Number(forca) || 0)),
    aumentoAcao: "completa", aumentoCustoMultiplicador: 2,
    tentaculosAdicionaisMaximos: Math.floor(o / 2),
    recolherAcao: "livre" };
}
// Hasukonsutoraku (H2 p. 61–62): padrão, 1 chakra e ≥1 coração
// por criatura (Jiongu 2, 2+ corações ativos); Vit = ⅕ da máxima,
// chakra dividido por criaturas+1; desfazer livre corpo a corpo,
// sacrifício padrão volta a 1 Vit sem sangramento.
export function planoHasukonsutoraku({ quantidade = 1,
    vitalidadeMaxima = 0 } = {}) {
  const q = Math.max(0, Math.floor(Number(quantidade) || 0));
  return { preRequisitoJiongu: 2, preRequisitoCoracoesAtivos: 2,
    acao: "padrao", custoChakraPorCriatura: 1,
    coracoesMinimosPorCriatura: 1,
    vitalidadePorCriatura: Math.max(0, Number(vitalidadeMaxima) || 0) / 5,
    divisorChakra: q + 1, desfazerAcao: "livre",
    sacrificioAcao: "padrao", sacrificioRetornaVitalidade: 1 };
}
// v3.60.0 (Onda 51) lote 41 — contas fechadas (leitura; executor
// segue como está). Jiton II (H2 p. 63): substitui o Jiton do H1,
// escolha Sakin/Satetsu, Genialidade com 5 aptidões e 1 Especial,
// hijutsu Peso do Ouro (Sakin) ou Marca de Ferro (Satetsu).
export function planoJitonII() {
  return { substituiJitonH1: true, vertentes: ["sakin", "satetsu"],
    genialidadeAptidoes: ["talentoNaturalNinpou", "tecnicaAvancada",
      "capacidade", "controlePerfeito", "instintoDeBatalha"],
    aptidoesEspeciaisMaximas: 1,
    hijutsuPorVertente: { sakin: "pesoDoOuro", satetsu: "marcaDeFerro" } };
}
// Peso do Ouro (H2 p. 63–64): Sakin 5, +1 Dif; 3/6/9 pontos =
// lento/fatigado/exausto (não deixa inconsciente); identificar
// Ocultismo Dif 18 ou Percepção Dif 20, ação livre (aliado padrão,
// visão de chakra automático); livrar padrão ou movimento + Escapar
// Dif 18; Defesa Energizada Espírito 14, Armada Espírito 16.
export function planoPesoDoOuro(pontos = 0) {
  const n = Math.max(0, Math.floor(Number(pontos) || 0));
  return { preRequisitoSakin: 5, bonusDificuldade: 1,
    condicao: n >= 9 ? "exausto" : n >= 6 ? "fatigado"
      : n >= 3 ? "lento" : null,
    limiares: { lento: 3, fatigado: 6, exausto: 9 },
    deixaInconsciente: false, identificarOcultismoDif: 18,
    identificarPercepcaoDif: 20, identificarAcao: "livre",
    identificarAliadoAcao: "padrao", visaoChakraAutomatico: true,
    livrarAcao: "padrao", livrarAlternativaAcao: "movimento",
    livrarEscaparDif: 18, defesaEnergizadaEspirito: 14,
    defesaArmadaEspirito: 16 };
}
// Aplicar pó de ouro (H2 p. 63–64): 1 ponto/grau de dano (efeito sem
// chakra: 1/2 graus), Prisão de Areia 4 ao acertar; ataque dedicado
// 3 compartimentos/custo 3/padrão aplica 3 (Técnica Acelerada vale);
// barreira tocada 1 (2 se quebrada); armadura ativa grau<4 aplica
// 4−grau.
export function planoAplicarPoDeOuro({ grauDano = 0,
    gastaChakra = true } = {}) {
  const g = Math.max(0, Math.floor(Number(grauDano) || 0));
  return { pontosPorDano: gastaChakra ? g : Math.floor(g / 2),
    pontosPrisaoDeAreia: 4,
    ataqueDedicado: { compartimentos: 3, custoChakra: 3,
      acao: "padrao", pontos: 3, tecnicaAcelerada: true },
    pontosBarreira: 1, pontosBarreiraQuebrada: 2,
    pontosArmadura: Math.max(0, 4 - g) };
}
// Marca de Ferro (H2 p. 64): Satetsu 5, +1 dano; grau 3+ marca
// (Magnetismo Avançado Espírito 16: grau 2+ e acelerado não imune;
// super-acelerado segue imune); finta livre com Prestidigitação;
// desmarca após o ataque atraído.
export function planoMarcaDeFerro(espirito = 0) {
  const avancado = (Number(espirito) || 0) >= 16;
  return { preRequisitoSatetsu: 5, bonusDano: 1,
    grauMinimoMarca: avancado ? 2 : 3, fintaAcao: "livre",
    fintaPericia: "prestidigitacao", aceleradoImune: !avancado,
    superAceleradoImune: true, desmarcaAposAtaque: true,
    magnetismoAvancadoEspirito: 16 };
}
// Sakin (H2 p. 65): alcance médio 10m + 2m/Espírito, tamanho até
// 1m/Espírito, dureza +2, vantagem Katon/Sabaku e desvantagem
// Suiton, Fuuton/Doton 1 grátis com Canhão pelo nível de Sakin,
// só Jiton/Fuuton/Doton, Areia Especial obrigatória, Sabaku sem
// Armadura de Areia/Pirâmide.
export function planoSakin(espirito = 0) {
  const e = Math.max(0, Math.ceil(Number(espirito) || 0));
  return { alcanceMetros: 10 + 2 * e, tamanhoMaximoMetros: e,
    durezaAdicional: 2, vantagemContra: ["katon", "sabaku"],
    desvantagemContra: ["suiton"], fuutonDotonGratis: 1,
    canhaoNivel: "sakin",
    elementosPermitidos: ["jiton2", "fuuton", "doton"],
    areiaEspecialObrigatoria: true,
    sabakuExcluidos: ["armaduraDeAreia", "piramide"] };
}
// Areia Selada (H2 p. 65–66): Inteligência 6 + Areia Especial,
// selar 1 rodada (criar o selo 1 hora), liberar ação livre, toque,
// permanente, selo na pele sem compartimentos, sela toda a areia
// disponível pelo nível; custo "ver texto" (Selo de Armazenamento
// Maior, LB p. 114) — não consta aqui, null sem inventar.
export function planoAreiaSelada() {
  return { preRequisitoInteligencia: 6, preRequisitoAreiaEspecial: true,
    acaoSelar: "1 rodada", primeiraVez: "1 hora", liberarAcao: "livre",
    alcance: "toque", duracao: "permanente", custoChakra: null,
    compartimentos: 0, selaTodaAreiaDisponivel: true };
}
// Armadura de Pó de Ouro (H2 p. 66): padrão, custo 3, sem selos,
// contínua; dureza 2 (+1 a cada nível ímpar além do 3, máx. 4), só
// quebra se ignorar metade+ da dureza, regenerar movimento + 1
// compartimento; deslocamento −10m (mín. 1m), Esquiva −3, falha
// automática Agilidade/Acrobacia/Furtividade; Nv 6 dispensar livre
// e revestir parcial.
export function planoArmaduraPoDeOuro(nivel = 3) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  return { acao: "padrao", custoChakra: 3, selos: false,
    dureza: Math.min(4, 2 + Math.max(0, Math.floor((n - 3) / 2))),
    durezaMaxima: 4, quebraSeIgnorarMetadeDureza: true,
    regenerarAcao: "movimento", regenerarCompartimentos: 1,
    reducaoDeslocamentoMetros: 10, deslocamentoMinimoMetros: 1,
    esquivaPrecisao: -3,
    falhaAutomatica: ["agilidade", "acrobacia", "furtividade"],
    dispensarAcao: n >= 6 ? "livre" : "movimento",
    revestirAcao: n >= 6 ? "parcial" : "padrao" };
}
// Ouro Reluzente (H2 p. 66–67): completa (padrão montar a esfera +
// movimento lançar), exige 1 Bomba Luminosa, Agilidade/Prontidão
// Dif padrão ou ofuscado 3 turnos; Nv 7 esfera com diâmetro comum
// do poder, Nv 10 cego no 1º turno; custo não consta no bloco —
// null sem inventar.
export function planoOuroReluzente(nivel = 4) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  return { acao: "completa", custoChakra: null, bombasLuminosas: 1,
    teste: "agilidadeOuProntidao", dificuldade: "padrao",
    ofuscadoTurnos: 3, esferaDiametroComumNv7: n >= 7,
    cegoPrimeiroTurno: n >= 10 };
}
// Satetsu (H2 p. 67): alcance/tamanho como Sakin, dano +1, vantagem
// Katon e desvantagem Suiton, Fuuton/Doton 1 grátis com Canhão pelo
// Satetsu, Areia Especial obrigatória, Sabaku sem Armadura de
// Areia/Terceiro Olho/Pirâmide (Areia Selada permitida).
export function planoSatetsu(espirito = 0) {
  const e = Math.max(0, Math.ceil(Number(espirito) || 0));
  return { alcanceMetros: 10 + 2 * e, tamanhoMaximoMetros: e,
    danoAdicional: 1, vantagemContra: ["katon"],
    desvantagemContra: ["suiton"], fuutonDotonGratis: 1,
    canhaoNivel: "satetsu",
    elementosPermitidos: ["jiton2", "fuuton", "doton"],
    areiaEspecialObrigatoria: true,
    sabakuExcluidos: ["armaduraDeAreia", "terceiroOlho", "piramide"] };
}
// Manto de Areia de Ferro (H2 p. 67–68): padrão, contínua, 1 chakra
// por turno, dureza 1 e não quebra (ignorar dureza passa sem
// desfazer), 3 compartimentos utilizáveis, desfaz sem ≥1 no fim do
// turno, sem impeditivo de movimentação.
export function planoMantoAreiaDeFerro() {
  return { acao: "padrao", duracao: "continua", custoChakraPorTurno: 1,
    dureza: 1, quebra: false, compartimentos: 3,
    compartimentosMinimosFimTurno: 1, impeditivoMovimento: false };
}
// Membros de Ferro (H2 p. 68–69): exige Manto, padrão/sustentada, 1
// chakra + 1 compartimento por membro, Grande dano de arma 3
// energizado sem manobras especiais, moldar livre; Nv 6 asas (Voo =
// Espírito, asa dano −1), Nv 8 Enorme dano 4, Nv 10 dano 6.
export function planoMembrosDeFerro(nivel = 4) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  const danoArma = n >= 10 ? 6 : n >= 8 ? 4 : 3;
  return { preRequisitoManto: true, acao: "padrao",
    duracao: "sustentada", custoChakraPorMembro: 1,
    compartimentosPorMembro: 1,
    tamanho: n >= 8 ? "enorme" : "grande", danoArma,
    energizado: true, manobrasEspeciais: false, moldarAcao: "livre",
    asas: n >= 6, vooPericia: "espirito", asaDanoArma: danoArma - 1 };
}
// Areia de Ferro Venenosa (H2 p. 69): Venefício 12, duração 1 mês,
// 2 doses e 2 minutos por compartimento, só toque/corrente
// sanguínea (Guia Avançado p. 51), 1 tipo de veneno por vez (dois
// se anulam), 3 compartimentos formam o Manto envenenado.
export function planoAreiaFerroVenenosa() {
  return { preRequisitoVeneficio: 12, duracao: "1 mes",
    dosesPorCompartimento: 2, minutosPorCompartimento: 2,
    metodosContagio: ["toque", "correnteSanguinea"],
    tiposSimultaneos: 1, compartimentosParaManto: 3 };
}
// v3.61.0 (Onda 52) lote 42 — contas fechadas (leitura; executor
// segue como está). Kakuran Taijutsu (H2 p. 70): For/Des 12,
// Acrobacia 12, Ponto Cego, 1 das 2 Especiais do Tensai, finta
// livre com Acrobacia, anula Visão Acelerada (Intuição fica), Usar
// Arma p/ Espadas; Nv 2 (Acrobacia 14) anula a Maior + Akurobatto.
export function planoKakuranTaijutsu(nivel = 1) {
  const n2 = (Number(nivel) || 0) >= 2;
  return { preRequisitoForcaOuDestreza: 12, preRequisitoAcrobacia: 12,
    preRequisitoPontoCego: true, aptidoesEspeciaisTensai: 2,
    fintaAcao: "livre", fintaPericia: "acrobacia",
    anulaVisaoAcelerada: true, anulaIntuicao: false,
    usarArmaEspadasSuperVibrantes: true, nivel2Acrobacia: 14,
    anulaVisaoAceleradaMaior: n2, permiteAkurobatto: n2 };
}
// Espadas Super-Vibrantes (H2 p. 70–71): leve corte +0 a +6, 10m,
// crítico 15–16, 7 itens/2 compartimentos, 20 Ryos cada (7 juntas
// 100); +1 dano/arma adicional; Raiton ignora 2 de dureza;
// Energizar em todas pagando uma vez; Acuidade se aplica.
export function planoEspadasSuperVibrantes(quantidade = 1,
    energizadaRaiton = false) {
  const q = Math.min(7, Math.max(1, Math.floor(Number(quantidade) || 1)));
  return { categoria: "leve", tipo: "corte", danoArma: q - 1,
    alcanceMetros: 10, criticoMinimo: 15, itens: 7, compartimentos: 2,
    precoCadaRyos: 20, precoSeteRyos: 100,
    ignoraDureza: energizadaRaiton ? 2 : 0,
    energizarCustoUnico: true, acuidade: true };
}
// Akurobatto (H2 p. 71): Rank A, Kakuran Taijutsu 2 + Saque Rápido,
// padrão/pessoal/instantânea/custo 0, até 7 espadas; 3+ sem bônus
// de dano exceto Dano Extra; Ataque Giratório; sem outras armas.
export function planoAkurobatto(quantidade = 3) {
  const q = Math.max(0, Math.floor(Number(quantidade) || 0));
  return { preRequisitoKakuranTaijutsu: 2, preRequisitoSaqueRapido: true,
    rank: "A", acao: "padrao", alcance: "pessoal",
    duracao: "instantanea", custoChakra: 0, espadasMaximas: 7,
    semBonusDano: q >= 3, excecaoDanoExtra: true,
    ataqueGiratorio: true, incompativelOutrasArmas: true };
}
// Jinton (H2 p. 71, 75): Espírito 12 + Doton/Fuuton/Katon 5; opção
// 1 Maximizar (Senju, só Jinton/Doton) + Elemento Natural: Terra,
// opção 2 Fissão + Apagar Presença; grátis 1 nível nos três com
// Canhão pelo Jinton; só esses elementos; não segue Ninpou.
export function planoJinton() {
  return { preRequisitoEspirito: 12,
    preRequisitoElemento: ["doton", "fuuton", "katon"],
    preRequisitoElementoNivel: 5,
    opcao1: ["jinton", "maximizar", "elementoNaturalTerra"],
    maximizarSoJintonDoton: true,
    opcao2: ["jinton", "fissao", "apagarPresenca"],
    niveisGratis: { doton: 1, fuuton: 1, katon: 1 },
    canhaoNivel: "jinton",
    elementosPermitidos: ["jinton", "doton", "fuuton", "katon"],
    segueNinpou: false, tecnicaUnica: "genkaiHakuriNoJutsu" };
}
// Elemento Natural: Terra (H2 p. 71): Doton 1, novos efeitos de
// Doton e +1 de dano base em todas as técnicas de Doton.
export function planoElementoNaturalTerra() {
  return { preRequisitoDoton: 1, bonusDanoBaseDoton: 1,
    novosEfeitosDoton: true };
}
// Apagar Presença (H2 p. 71–72): Sensor + Rastrear 10 diferencia
// assinaturas e mede chakra; Supressão (Suiton/Jinton 5) camuflagem
// total, detectar Rastrear Dif 9 + Espírito, exceções Detecção pelo
// Solo/Visão de Chakra, concentração única com Sensor/Redução de
// Peso; Alcance Progressivo (Rastrear 14): 2 min/20 rodadas imóvel
// e concentrado, 50m por nível de Rastrear.
export function planoApagarPresenca(espirito = 0, rastrear = 0) {
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  const r = Math.max(0, Math.floor(Number(rastrear) || 0));
  return { preRequisitoSensor: true, preRequisitoRastrear: 10,
    diferenciaAssinaturas: true, medeQuantidadeChakra: true,
    supressaoRequer: ["suiton5", "jinton5"], camuflagemTotal: true,
    detectarRastrearDif: 9 + e,
    excecoes: ["deteccaoPeloSolo", "visaoDeChakra"],
    concentracaoUnicaCom: ["sensor", "reducaoDePeso"],
    alcanceProgressivoRastrear: 14, alcanceProgressivoMinutos: 2,
    alcanceProgressivoRodadas: 20, alcanceProgressivoMetros: 50 * r };
}
// Fissão (H2 p. 72–73): Espírito 16/Vigor 8, movimento, 12 de
// Vitalidade, sem selos, alternativa ao Kawarimi (um só), 1×/cena,
// máx. 1 duplicata, metade de Vitalidade/Chakra p/ cada, −2 Vigor/
// Força/Atletismo nos dois, comunicação mental sem compartilhar
// técnica mental, morte não afeta a outra, contínua até o fim da
// cena, descanso longo restaura máximos, Comandar Parceiro.
export function planoFissao() {
  return { preRequisitoEspirito: 16, preRequisitoVigor: 8,
    acao: "movimento", custoVitalidade: 12, selos: false,
    alternativaKawarimi: true, kawarimiMaximo: 1, usosPorCena: 1,
    duplicatasMaximas: 1, fracaoVitalidadeChakra: 0.5,
    penalidadeTestes: { vigor: -2, forca: -2, atletismo: -2 },
    comunicacaoMental: true, tecnicaMentalCompartilhada: false,
    morteAfetaOutra: false, duracao: "continuaAteFimDaCena",
    descansoLongoRestauraMaximos: true, comandarParceiro: true,
    divisaoDanoParceiro: true };
}
// Redução de Peso (H2 p. 73): parcial, pessoal/toque, sustentada, 5
// chakra/alvo, Voo = Espírito, criatura alada, máx. pessoas = nível
// do poder, só o usuário sustenta, golpes físicos −2 dano base;
// Aumentar Velocidade +10m com concentração e contato mantido;
// opção 2 não evolui nem usa velocidade; Nv 8 objetos (toque, área
// diâmetro comum, custo 8) e Defender com Técnica parcial, metade
// do Espírito, LM +2, reduz o dano comum de Doton.
export function planoReducaoDePeso(nivel = 5, espirito = 0) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  const e = Math.max(0, Math.floor(Number(espirito) || 0));
  return { acao: "parcial", alcance: "pessoalOuToque",
    duracao: "sustentada", custoChakraPorAlvo: 5,
    vooPericia: "espirito", criaturaAlada: true, pessoasMaximas: n,
    somenteUsuarioSustenta: true, danoBaseGolpesFisicos: -2,
    velocidadeDeslocamentoMetros: 10,
    velocidadeConcentracaoContato: true, opcao2Evolui: false,
    opcao2Velocidade: false, objetosNv8: n >= 8,
    objetosCustoChakra: 8, defenderAcao: "parcial",
    defenderCustoChakra: Math.ceil(e / 2), defenderTeste: "lm+2",
    defenderReduzDanoComumDoton: true };
}
// Adição de Peso (H2 p. 73–74): Elemento Natural: Terra, movimento,
// pessoal/toque, sustentada, custo "ver texto" — null; Socos
// Pesados custo do Pele de Pedra não consta aqui — null, dureza de
// corpo extra 1 (total 2; Nv 9 total 3 sem Bloqueio contra), Socos
// de Pedra dano de arma +5; Aumentar Peso custo 4, padrão/toque,
// teste CC, sem dano, Sobrepeso na cena enquanto sustentado;
// Sobrepeso −3m e −1 precisão mobilidade/Força/Agilidade, 1×/cena
// por alvo, cumulativo com excesso de compartimentos.
export function planoAdicaoDePeso(nivel = 6) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  return { preRequisitoElementoNaturalTerra: true, acao: "movimento",
    alcance: "pessoalOuToque", duracao: "sustentada", custoChakra: null,
    socosPesadosCustoChakra: null, durezaCorpoExtra: 1,
    durezaCorpoTotal: n >= 9 ? 3 : 2, socosPedraDanoArma: 5,
    aumentarPesoCustoChakra: 4, aumentarPesoAcao: "padrao",
    aumentarPesoTeste: "cc", aumentarPesoDano: 0,
    sobrepesoDeslocamentoMetros: -3, sobrepesoPrecisao: -1,
    sobrepesoTestes: ["mobilidade", "forca", "agilidade"],
    sobrepesoUmaVezPorCenaAlvo: true,
    sobrepesoCumulativoCompartimentos: true,
    bloqueioContraSocosPesados: n < 9 };
}
// Golem de Pedra (H2 p. 74): movimento, pessoal, contínua, sem
// selos, custo não consta no bloco — null; Grande (Nv 10 Enorme,
// comando livre/contínua), dobro da dureza comum, precisão −3 com
// tamanho, ataque corporal dano comum −2, Comandar Parceiro direto
// sem instruções, sem mente (imune Genjutsu/mental), controle
// sustentado (sem controle imóvel/objeto), 1 por vez, ações
// próprias, só técnicas de Doton pelo golem, Restaurar livre 1×.
export function planoGolemDePedra(nivel = 7) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  return { acao: "movimento", alcance: "pessoal", duracao: "continua",
    selos: false, custoChakra: null,
    tamanho: n >= 10 ? "enorme" : "grande",
    multiplicadorDurezaComum: 2, penalidadePrecisao: -3,
    danoAtaqueCorporal: "danoComum-2", comandarParceiro: true,
    instrucoesNecessarias: false, semMente: true,
    imuneGenjutsuMental: true, controleDuracao: "sustentada",
    semControle: "imovelObjeto", golemsControladosMaximos: 1,
    acoesProprias: ["padrao", "movimento", "ataqueOportuno"],
    tecnicasPeloGolem: ["doton"], restaurarAcao: "livre",
    restaurarUsosPorGolem: 1, comandoAcao: n >= 10 ? "livre" : "parceiro" };
}
// v3.62.0 (Onda 53) lote 43 — contas fechadas (leitura; executor
// segue como está). Kibaku Nendo (H2 p. 76–77): Arte 4, perícia-
// chave Arte p/ alcance/dano/Dif, longo 15+3/Arte, tamanho 2m/Arte,
// +2 dano em todo efeito, fraqueza Raiton, Bombas de Argila = nível
// usado (30/compartimento, preparo diário custo nulo; repor no dia
// ≈ cena, tempo a cargo do mestre), efeitos permitidos, Doton grátis
// 1 c/ Canhão pelo nível de Kibaku, 2º elemento no Espírito 10.
export function planoKibakuNendo(arte = 0) {
  const a = Math.max(0, Math.floor(Number(arte) || 0));
  return { preRequisitoArte: 4, periciaChave: "arte",
    parametrosPorArte: ["alcance", "dano", "difResistencia"],
    alcanceMetros: 15 + 3 * a, tamanhoMetros: 2 * a,
    danoAdicional: 2, fraquezaElemental: "raiton",
    bombasPorEfeito: "nivelUsado", bombasPorCompartimento: 30,
    preparoDiarioCustoMaterial: 0, reporNoDiaCenas: 1,
    reporTempoMestre: true,
    efeitosPermitidos: { canhao: 1, orbe: 2, imergir: 2, flechas: 3,
      coluna: 4, nuvem: 4, missil: 5, ondaExplosiva: 5,
      inflamavel: 5, algemar: 6, meteoros: 9 },
    imergirMeios: ["terra", "argila"],
    inflamavelDetonaCom: ["katon", "kibakuNendo"],
    inflamavelNegadoPor: "raiton", dotonGratis: 1,
    canhaoDotonNivel: "kibakuNendo", segundoElementoEspirito: 10 };
}
// Montaria (H2 p. 77–78): Lidar com Animais 4 ou Ciências Naturais
// 6 ou Mecanismo 6, padrão/toque/contínua, custo 5 e argila 1+,
// dureza 0, absorção 8/Arte, Grande 2 pessoas, deslocamento
// 10+½Arte+mod. de tamanho, precisões do dono c/ tamanho, sem
// ataque/mente; material de explosão de efeito de nível ≤ o dela
// c/ bombas bastantes (explode e some). Viagem: metade do custo
// (livro não arredonda — metade exata) e permanente, restante ao
// entrar em combate. Nv 5 Enorme 5 pessoas e Voo = Arte (Perito/
// Inata: Arte valem).
export function planoMontariaKibaku(nivel = 2, arte = 0,
    modificadorTamanho = 0, viagem = false) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  const a = Math.max(0, Math.floor(Number(arte) || 0));
  const m = Math.floor(Number(modificadorTamanho) || 0);
  const enorme = n >= 5;
  return { preRequisito: { lidarAnimais: 4, cienciasNaturais: 6,
      mecanismo: 6 },
    acao: "padrao", alcance: "toque",
    duracao: viagem ? "permanente" : "continua",
    custoChakra: viagem ? 2.5 : 5,
    custoRestanteCombate: viagem ? 2.5 : 0, custoArgilaMinimo: 1,
    dureza: 0, absorcao: 8 * a,
    tamanho: enorme ? "enorme" : "grande",
    pessoasMaximas: enorme ? 5 : 2,
    deslocamentoMetros: 10 + a / 2 + m, precisoesDoDono: true,
    ataca: false, semMente: true,
    materialExplosaoNivelMaximo: "nivelMontaria",
    materialExplosaoDestroi: true,
    vooPericia: enorme ? a : null,
    vooBeneficiaPeritoInataArte: enorme };
}
// Mina Explosiva (H2 p. 78–79): texto/toque/círculo/contínua, dano
// e Dif de ativação remota padrões do poder, argila = nível usado,
// tarja explosiva (LB p. 134) sem adição por quantidade, meta-
// aptidões (Potencializar gasta movimento na explosão), lançar exige
// kunai, ativação automática a 2m como remota até a distância comum
// do poder. Nv 6 múltiplas: completa, locais até o nível, 15m, sem
// kunai, 1 ativação remota/rodada, sem local ocupado, sem encadear.
export function planoMinaExplosiva(nivel = 3) {
  const n = Math.max(0, Math.floor(Number(nivel) || 0));
  const multiplas = n >= 6;
  return { acao: "texto", alcance: "toque", area: "circulo",
    duracao: "continua", dano: "padraoPoder",
    difAtivacaoRemota: "padraoPoder", custoArgila: n,
    segueTarjaExplosiva: true, adicaoPorQuantidade: false,
    metaAptidoes: true, potencializarAcao: "movimento",
    lancarExigeKunai: !multiplas, ativacaoAutomaticaMetros: 2,
    ativacaoRemotaAte: "distanciaComumPoder",
    multiplasAcao: multiplas ? "completa" : null,
    multiplasLocaisMaximos: multiplas ? n : null,
    multiplasAlcanceMetros: multiplas ? 15 : null,
    ativacoesRemotasPorRodada: multiplas ? 1 : null,
    localOcupadoProibido: multiplas, detonacaoEncadeia: false };
}
// Boca de Moldagem (H2 p. 79–80): Arte 12 + Kibaku Nendo 6, ação
// completa c/ matéria-prima (qualquer argila/barro), Bombas =
// 2×Arte (+4 Perito: Arte, +4 Perícia Inata: Arte, cumuláveis);
// 1 compartimento de matéria-prima basta p/ 10 usos.
export function planoBocaDeMoldagem(arte = 0, peritoArte = false,
    inataArte = false) {
  const a = Math.max(0, Math.floor(Number(arte) || 0));
  return { preRequisitoArte: 12, preRequisitoKibakuNendo: 6,
    acao: "completa",
    bombasCriadas: 2 * a + (peritoArte ? 4 : 0) + (inataArte ? 4 : 0),
    materiaPrima: "qualquerArgilaOuBarro",
    compartimentoMateriaPrimaUsos: 10 };
}
// Nendo Bunshin (H2 p. 80): Clone + Kibaku Nendo 1, padrão/pessoal/
// contínua, 1 chakra por clone e argila 1+, material e ponto de
// ativação de qualquer efeito Kibaku c/ bombas mínimas dentro
// (destrói o clone, exceto Algemar); Raiton dissipa sem explodir.
export function planoNendoBunshin(quantidade = 1) {
  const q = Math.max(0, Math.floor(Number(quantidade) || 0));
  return { preRequisitoClone: true, preRequisitoKibakuNendo: 1,
    acao: "padrao", alcance: "pessoal", duracao: "continua",
    custoChakra: q, custoArgilaMinimoPorClone: 1,
    materialPontoAtivacao: true, destruidoAoAtivar: true,
    excecaoAlgemar: true, dissipadoPorRaitonSemExplodir: true };
}
// v3.63.0 (Onda 54) lote 44 — contas fechadas (leitura; executor
// segue como está). Kuchiyose: Doninha (H2 p. 80–81): até Médio,
// Agi/Esp/Des, Fuuton, foices (corte), Usar Arma só Foice.
export function planoKuchiyoseDoninha() {
  return { tamanhoMaximo: "medio",
    atributosPrincipais: ["agi", "esp", "des"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    poderes: ["fuuton"], tecnicas: ["kirikiriMai"],
    tiposAtaque: [{ nome: "foices", tipoDano: "corte" }],
    usarArmaSomente: "foice" };
}
// Kirikiri Mai (H2 p. 80–82): Kuchiyose 6 (Doninhas)+Fuuton 6+
// Potencializar, completa/instantânea, alcance da técnica; custo
// invocação (invocador) + efeito (criatura); doninha NC 12+ Médio;
// técnica à distância, instantânea, ação máx. padrão, mesmo limite
// (Nv 6 ↔ NC 12); 3 bônus Potencializar + 0,5 grau (LB p. 74);
// para no ponto final, entra em combate depois; 1×/cena mesmo c/ 2.
export function planoKirikiriMai() {
  return { preRequisitoKuchiyoseDoninhas: 6, preRequisitoFuuton: 6,
    preRequisitoPotencializar: true, acao: "completa",
    alcance: "tecnicaUsada", duracao: "instantanea",
    custoInvocacaoQuemPaga: "invocador",
    custoEfeitoQuemPaga: "criatura", ncMinimoDoninha: 12,
    tamanhoDoninha: "medio", tecnicaAlcance: "distancia",
    tecnicaDuracao: "instantanea", tecnicaAcaoMaxima: "padrao",
    mesmoLimitePoder: true, exemploLimite: { nivelEfeito: 6, nc: 12 },
    bonusPotencializar: 3, grauDanoAdicional: 0.5,
    paraNoPontoFinal: true, entraEmCombateDepois: true,
    usosPorCena: 1 };
}
// Kuchiyose: Marisco (H2 p. 82): unitário 1/cena, Int/Esp/Vig, sem
// poder, batida de corpo (esmagamento); Hozuki só comum, restrito
// só sem outro clã/hijutsu.
export function planoKuchiyoseMarisco() {
  return { invocacaoUnitaria: true, maximoPorCena: 1,
    atributosPrincipais: ["int", "esp", "vig"],
    pericias: ["furtividade", "prontidao", "procurar"],
    poderes: [], tecnicas: ["magenKijouNoRoukaku"],
    tiposAtaque: [{ nome: "batidaDeCorpo", tipoDano: "esmagamento" }],
    hozukiSomenteComum: true,
    restritoSomenteSemOutroClaOuHijutsu: true };
}
// Magen: Kijou no Roukaku (H2 p. 82–83): Kuchiyose 5 (Marisco)+
// Miragem da criatura, padrão/1m/sustentada/5, só NC 10+; Névoa
// Nv 5 c/ chakra do marisco, Miragem livre após em qualquer área
// dentro da névoa, Kai não desfaz c/ névoa ativa, marisco e
// invocador imunes à própria Névoa.
export function planoMagenKijouNoRoukaku(nc = 0) {
  const n = Math.max(0, Math.floor(Number(nc) || 0));
  return { preRequisitoKuchiyoseMarisco: 5,
    preRequisitoMiragemCriatura: true, acao: "padrao",
    alcanceMetros: 1, duracao: "sustentada", custoChakra: 5,
    ncMinimoMarisco: 10, podeUsar: n >= 10, nevoaNivel: 5,
    nevoaChakraDe: "marisco", miragemAcaoAposNevoa: "livre",
    miragemArea: "dentroDaNevoa", kaiDesfazComNevoaAtiva: false,
    imunesNevoaPropria: ["marisco", "invocador"] };
}
// Kuchiyose: Salamandra (H2 p. 82–84): unitária 1/cena, até
// Enorme, For/Agi/Int/Vig, cauda (esmagamento). Veneno: 1 comp.
// por categoria acima de Médio, só NC 12+, parâmetros Venefício
// do invocador, define ao invocar; expelir = Venenoso Fuuton
// (LB p. 106) sem limite de nível de categoria, gasta 1, espera
// 2 rodadas; engolido exposto a 1 comp., Vigor fracasso automático
// dentro, comp. não gasta. Kuchiyose 10 hijutsu: Cat. VII (GAS
// p. 62) só NC 20.
export function planoKuchiyoseSalamandra(nc = 0, tamanho = "medio") {
  const n = Math.max(0, Math.floor(Number(nc) || 0));
  const acima = { grande: 1, enorme: 2 }[String(tamanho).toLowerCase()] ?? 0;
  return { invocacaoUnitaria: true, maximoPorCena: 1,
    tamanhoMaximo: "enorme",
    atributosPrincipais: ["for", "agi", "int", "vig"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    poderes: [], tecnicas: ["dokugiri", "imergirNv2", "engolimento"],
    tiposAtaque: [{ nome: "batidaComCauda", tipoDano: "esmagamento" }],
    compartimentosVeneno: n >= 12 ? acima : 0, ncMinimoVeneno: 12,
    venenoParametrosDe: "veneficioInvocador",
    defineVenenoAoInvocar: true, expelirSegue: "venenosoFuuton",
    expelirLimiteNivelCategoria: false, expelirGastaCompartimentos: 1,
    expelirEsperaRodadas: 2, engolidoExpostoCompartimentos: 1,
    engolidoResistenciaVigor: "fracassoAutomatico",
    engolidoGastaCompartimento: false,
    venenoCategoriaVII: { kuchiyoseHijutsu: 10, ncMinimo: 20 } };
}
// Dokugiri (H2 p. 83): Kuchiyose 6 (Salamandra)+Venefício 10,
// padrão/cone 1m por Inteligência/instantânea/5.
export function planoDokugiri(inteligencia = 0) {
  const i = Math.max(0, Math.floor(Number(inteligencia) || 0));
  return { preRequisitoKuchiyoseSalamandra: 6,
    preRequisitoVeneficio: 10, acao: "padrao", area: "cone",
    coneMetros: i, duracao: "instantanea", custoChakra: 5 };
}
// Engolimento (H2 p. 83–85): Imergir (NC 12+), completa/pessoal,
// imersa + Furtividade bem-sucedida em alvo acima, substitui Falsa
// Decapitação; vítima 1 categoria menor, Atordoada só p/ soltar,
// inalvejável dentro; início do turno padrão Força×Força ou
// Escapar Dif 9+Força; falha = dano fixo Venefício do invocador;
// sucesso Força c/ corte/perfuração = dano da arma, grau pelos
// dados do teste de Força.
export function planoEngolimento(forcaSalamandra = 0, veneficio = 0) {
  const f = Math.max(0, Math.floor(Number(forcaSalamandra) || 0));
  const v = Math.max(0, Math.floor(Number(veneficio) || 0));
  return { preRequisitoImergir: true, ncMinimo: 12, acao: "completa",
    alcance: "pessoal", exigeImergida: true,
    exigeFurtividadeBemSucedida: true,
    alvoPosicao: "imediatamenteAcima",
    substitui: "falsaDecapitacaoImergir", vitimaCategoriasMenor: 1,
    vitimaCondicao: "atordoada", vitimaSoAgeParaSoltar: true,
    vitimaAlvejavelDentro: false, soltarQuando: "inicioTurnoVitima",
    soltarAcao: "padrao", soltarOpcoes: ["forcaContraForca", "escapar"],
    difEscapar: 9 + f, danoFixoAoFalhar: v,
    sucessoForcaComCorteOuPerfuracao: "danoArmaVitima",
    grauDanoDe: "dadosTesteForca" };
}
// Kuchiyose: Tartaruga (H2 p. 85): For/Per/Int/Vig, Atletismo só
// nadar, sem poder, Pele de Pedra (Doton máx. NC, dureza comum =
// Espírito)/Tadayou/Kinobori; casco dureza 1 (NC 12+ 2, NC 16+ 3)
// não acumulável c/ Pele de Pedra; casco esmagamento, mordida
// perfuração.
export function planoKuchiyoseTartaruga(nc = 0) {
  const n = Math.max(0, Math.floor(Number(nc) || 0));
  return { atributosPrincipais: ["for", "per", "int", "vig"],
    pericias: ["atletismoSomenteNadar", "cienciaNatural", "cultura",
      "ocultismo", "procurar"],
    poderes: [], tecnicas: ["peleDePedra", "tadayou", "kinobori"],
    peleDePedraNivel: "maximoPermitidoNc",
    peleDePedraDurezaComum: "espirito",
    cascoDurezaCorpo: n >= 16 ? 3 : n >= 12 ? 2 : 1,
    cascoAcumulaPeleDePedra: false,
    tiposAtaque: [{ nome: "batidaDeCasco", tipoDano: "esmagamento" },
      { nome: "mordida", tipoDano: "perfuracao" }] };
}
// v3.64.0 (Onda 55) lote 45 — contas fechadas (leitura; executor
// segue como está). Kugutsu controle (H2 p. 85–86): pré-req
// Mecanismos 4+Engenheiro; sacar/invocar livre qualquer quantidade,
// selar Média Fuuinjutsu 3/Grande 5, liberar 1 chakra cada,
// desinvocar/guardar livre; conectar parcial 1 cada sustentada, sem
// outra técnica/poder exceto Henge/Kawarimi/Imergir; sem controle =
// indefeso; Pequena/Média sob controle não toca o chão; controle
// Médio 10+2/Esp, deslocamento 10+½ Prestidigitação p/ cima,
// ataques à distância Curto 5+1/Esp.
export function planoKugutsuControle(espirito = 0, prestidigitacao = 0,
  quantidade = 1) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const prest = Math.max(0, Math.floor(Number(prestidigitacao) || 0));
  const q = Math.max(0, Math.floor(Number(quantidade) || 0));
  return { preRequisitoMecanismos: 4, preRequisitoEngenheiro: true,
    sacarOuInvocarAcao: "livre", sacarQuantidade: "qualquer",
    selarMediaFuuinjutsu: 3, selarGrandeFuuinjutsu: 5,
    liberarChakraPorMarionete: 1, liberarChakraTotal: q,
    desinvocarOuGuardarAcao: "livre", conectarAcao: "parcial",
    conectarChakraPorMarionete: 1, conectarChakraTotal: q,
    conectarDuracao: "sustentada", outraTecnicaOuPoder: false,
    excecoesTecnica: ["henge", "kawarimi", "imergir"],
    semControle: "objetoIndefeso",
    pequenaEMediaSobControleTocamChao: false,
    alcanceControleMetros: 10 + 2 * esp,
    deslocamentoMetros: 10 + Math.ceil(prest / 2),
    alcanceAtaqueDistanciaMetros: 5 + esp };
}
// Kugutsu combate (H2 p. 86–88): transfere ações; perícias só
// Agi/Des via Prestidigitação c/ visão plena; base 1, mais só
// Kurohigi; ataque CD; defesa dispositivo/Antecipar/Evadir/Ajudar
// Aliado; reage c/ cada uma em área, decide antes; oportuno
// 1/rodada p/ todas; projétil a 1m −3; alado metade sem flanquear;
// manobras exceto as 5; condições humanas não, movimento sim;
// levantar caída livre; compartilha reduções; mãos impedidas quebra.
export function planoKugutsuCombate() {
  return { moverAcao: "movimentoDoMarionetista",
    atacarAcao: "padraoDoMarionetista", trocarAcoesParaMoverASi: true,
    pericias: ["acrobacia", "escapar", "furtividade", "prestidigitacao"],
    testePericiaDe: "prestidigitacaoUsuario", exigeVisaoPlena: true,
    marionetesBase: 1, maisSomenteCom: "kurohigi", ataqueTeste: "cd",
    ataqueIncluiManobrasCorpoACorpo: true,
    defesa: ["dispositivo", "antecipar", "evadir", "ajudarAliado"],
    defesaHabilidadesDe: "marionetista",
    reageComCadaUmaESiEmArea: true, decideAntesDaRolagem: true,
    ataquesOportunosPorRodadaTodas: 1,
    projetilA1mPenalidadePrecisao: -3, aladoAlcancesMetade: true,
    aladoFlanqueia: false, marionetistaAladoSemLimitacao: true,
    manobrasExceto: ["investida", "atrasarIniciativa",
      "lutarNaDefensiva", "passoSeguro", "sacarArma"],
    condicoesHumanas: false, condicoesMovimento: true,
    levantarCaidaAcao: "livre", compartilhaReducoes: true,
    maosImpedidasQuebraFios: true };
}
// Jutsus aplicáveis + Possessão (H2 p. 88–89): Henge/Kawarimi/
// Imergir conta uso do marionetista; possuir 1 chakra, exige
// capacidade p/ mais uma além das conectadas, um por vez; objeto
// médio ou menor; corpo Espírito no lugar da Força, só Punho de
// Ferro; aliado ações/precisão do marionetista, dano da ficha dele,
// perde movimento, padrão antes +1, Dif. Inteligência ≤ 4; inimigo
// Derrubar/Desarmar/Empurrar só puxar CD −2 inalterável, Agarrar só
// capangas.
export function planoKugutsuPossessao(conectadas = 0, capacidade = 0,
  diferencaInteligencia = 0) {
  const con = Math.max(0, Math.floor(Number(conectadas) || 0));
  const cap = Math.max(0, Math.floor(Number(capacidade) || 0));
  const dif = Math.abs(Math.floor(Number(diferencaInteligencia) || 0));
  return { jutsusAplicaveis: ["henge", "kawarimi", "imergir"],
    usoContaNaCenaDoMarionetista: true, conectarChakra: 1,
    exigeCapacidadeAdicional: true, podePossuir: cap >= con + 1,
    maximoPossuidosPorVez: 1, objetoTamanhoMaximo: "medio",
    objetoMesmoCustoAcao: true,
    objetoAtaque: "cdArmaImprovisadaAteAlcanceControle",
    corpoDano: "corporalPadraoEspiritoNoLugarDaForca",
    corpoAptidoesEPoderes: false, corpoExcecao: "punhoDeFerro",
    aliadoAcoesEPrecisaoDe: "marionetista", aliadoDanoDe: "fichaAliado",
    aliadoTecnicasDeDanoCustoAcao: false,
    aliadoPerdeAcaoMovimento: true, aliadoPadraoAntesBonusPrecisao: 1,
    aliadoConsideradoMarionete: true, aliadoSofreOportuno: true,
    aliadoDiferencaInteligenciaMaxima: 4, aliadoSincroniaOk: dif <= 4,
    inimigoManobras: ["derrubar", "desarmar", "empurrarSomentePuxar"],
    inimigoTeste: "cd-2", inimigoPrecisaoAlteravel: false,
    inimigoAgarrarSomenteCapangas: true };
}
// Linhas de chakra (H2 p. 89): cc vê perto, não prolongamento;
// Visão de Chakra vê toda; não atravessa estrutura; energizado/
// drena corta; corte cc × defensiva do marionetista, outra
// distância × defensiva da marionete.
export function planoLinhasChakraKugutsu() {
  return { oponenteCorpoACorpoVePertoDaMarionete: true,
    oponenteVeProlongamento: false, visaoDeChakraVeToda: true,
    atravessaEstruturas: false, quebraAoTentarAtravessar: true,
    cortadaPor: ["energizado", "drenaChakra"],
    corteCorpoACorpoContra: "defensivaMarionetista",
    corteOutraDistanciaContra: "defensivaMarionete" };
}
// Construção (H2 p. 89–92): peso 1/3 comp., Grande só pergaminho;
// dureza 1, absorção 5×Mec (−5/+5), reparo Kit 4h restaura tudo;
// dano ceil(Mec/2)+arma; aptidões PP próprios requisito=Mecanismos
// CC→CD só aquela, recupera PP; dispositivo padrão instantânea,
// chakra antes; slots/trocas/custos/venda/recarga Vila/Genin.
export function planoConstrucaoMarionete(mecanismos = 0,
  tamanho = "media", danoArma = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const t = String(tamanho).toLowerCase();
  const grande = t === "grande", pequena = t === "pequena";
  return { tamanhos: ["pequena", "media", "grande"],
    compartimentosCarregada: grande ? null : pequena ? 1 : 3,
    grandeSomentePergaminho: true, durezaCorpo: 1,
    absorcao: Math.max(0, 5 * mec + (grande ? 5 : pequena ? -5 : 0)),
    inutilizavelAbsorcao: 0, reparoKit: "kitFerramentas",
    reparoHorasCada: 4, reparoRestauraAbsorcao: "toda",
    reparoCustoAdicional: 0, reparoTambemTrocaDispositivos: true,
    danoBase: Math.ceil(mec / 2) + Math.max(0, Math.floor(Number(danoArma) || 0)),
    acoesGastamChakra: "somenteSeTextoDisser",
    aptidoesPontosDePoderDe: "marionetista",
    aptidaoRequisitoAtributoOuPericia: "mecanismos",
    aptidaoRequisitoCcVira: "cd", aptidaoSomenteAquelaMarionete: true,
    recuperaPpSeDestruidaPerdidaAposentada: true,
    dispositivoAcaoPadrao: "padraoInstantaneaSalvoDescricao",
    dispositivoChakraAntesDosTestes: true,
    slots: { leve: 1, padrao: grande ? 3 : pequena ? 1 : 2, pesado: 1 },
    tresPadraoValemUmPesado: true, slotMaiorValeMenor: true,
    doisPesadosIguais: false, slotExtraCompartimentos: 1,
    custoEsqueletoRyos: grande ? 900 : pequena ? 300 : 600,
    custoSlotsRyos: { leve: 10, padrao: 20, pesado: 30 },
    aumentarTamanhoRyosPorTamanho: 300, diminuirTamanhoRyos: 0,
    venderPor: "metadeDoPreco",
    recargaLimitadoDe: "vilaSemCustoMaterial",
    geninPrimeiraMarionete: "normalmenteConcedida" };
}
// v3.65.0 (Onda 56) lote 46 — contas fechadas (leitura; executor
// segue como está). Dispositivos defesa/armazenamento (H2 p. 92–95):
// Armadura dureza/controle Curto, Armazém 3/6/9, Baú Mec 10/Dif
// 9+Mec/capacidade/alojar Mec 16, Dama dano fixo Mec, Divisão livre,
// Escudo dureza Mec sem área, Parede só Grande dureza 2+Mec chakra
// Mec/2 LM+2 até 3 médias.
export function planoDispositivosDefesaKugutsu(mecanismos = 0,
  espirito = 0, tamanho = "media") {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const t = String(tamanho).toLowerCase();
  const porTamanho = { pequena: 3, media: 6, grande: 9 };
  return { armadura: { slot: "pesado",
      durezaExtra: mec >= 14 ? 2 : 1, durezaTotal: mec >= 14 ? 3 : 2,
      alcanceControleMetros: 5 + esp },
    armazem: { slot: "pesado",
      compartimentos: porTamanho[t] ?? 6, porTamanho,
      porOuRetirarAcao: "movimento", alojaCriaturas: false,
      alojaPergaminhos: false, alojaMarionetes: false },
    bau: { slot: "pesado", requerMecanismos: 10, abrirAcao: "padrao",
      fecharAcao: "livre", manterPresosAcao: "padraoInicioTurnoMarionete",
      orificiosIndefeso: true, golpeMisericordia: "facasOcultasUmAlvo",
      escaparForcaDif: 9 + mec, escaparZerandoAbsorcao: true,
      capacidadeMesmoTamanho: 1, capacidadePorTamanhoSuperior: 3,
      alojarUsuarioMecanismos: 16, podeAlojarUsuario: mec >= 16,
      alojarUsuarioAcao: "livre", alojarDuracao: "permanente",
      deslocamentoAlojadoMetros: 10, maximoMarionetesComBau: 1 },
    damaFerro: { slot: "pesado", durezaInterna: 2,
      golpeMisericordia: false, danoFixo: mec,
      danoMomentos: ["aprisionada", "inicioTurnoVitima"],
      regrasDeBau: true, veneno: true },
    divisaoCorpo: { slot: "pesado", separarAcao: "livre",
      fogePrisaoEAgarramentoSemTeste: true, atacaOuDefende: false,
      excecaoAtaque: "facasOcultas", voltaAoNormal: "fimDoTurno" },
    escudoChakra: { slot: "padrao", diametroMetros: 2, dureza: mec,
      manobra: "defenderComTecnica", uso: "reacao",
      defende: ["si", "marionete", "aliado"], defendeArea: false,
      excedenteNaAbsorcao: true, durezaNaoReduz: true,
      moverEDefenderAcao: "movimento", moverEDefenderChakra: 2,
      exigeAdjacenteAoProtegido: true },
    parede: { slot: "pesado", somenteGrande: true, diametroMetros: 3,
      dureza: 2 + mec, manobra: "defenderComTecnica", defendeArea: true,
      chakra: mec / 2, acao: "movimento", teste: "lm+2",
      maximoCriaturasMediasAtras: 3, incluiMarionetista: true,
      excedenteNaAbsorcao: true } };
}
// Dispositivos de ataque (H2 p. 93–95): Bombas/Cabo/Cápsula/Chakra
// Cortante/Facas/Jato/Kousen/Lança-chamas/Membro Elástico/Projéteis
// — dano/usos/áreas por Mec, Dif 9+Mec das Facas, penalidade do
// Membro −2 (Mec 12: −1).
export function planoDispositivosAtaqueKugutsu(mecanismos = 0,
  espirito = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  return { bombas: { slot: "leveOuPadrao", usosPorSlot: 5,
      padraoEsferaDiametroMetros: 5 + mec, fumacaVenenosa: true },
    caboAco: { slot: "padrao", danoArma: 2, alcanceMetros: 5 + esp,
      doisSlotsAlcanceExtraMetros: mec, veneno: true },
    capsulaPergaminho: { slot: "leveOuPadrao", compartimentosLeve: 1,
      compartimentosPadrao: 3, acao: "mesmaDoSelado",
      chakraDe: "marionetista", parametrosDe: "conjurador" },
    chakraCortante: { slot: "padrao", energizado: true,
      danoArma: mec >= 8 ? 3 : 2, ignoraDureza: mec >= 8 ? 1 : 0 },
    facasOcultas: { slot: "padrao", danoArma: 2,
      primeiraVezProntidaoDif: 9 + mec, falhaFicaFintado: true,
      doisSlotsAlcanceMetros: 5, doisSlotsDanoArma: 3,
      doisSlotsComDivisaoCorpo: false,
      alcanceNaoAfetaOportunoNemPenalidadeProximo: true, veneno: true },
    jatoAgua: { slot: "leveOuPadrao", danoArma: 3, usosPorSlot: 5,
      padraoIgnoraDureza: mec >= 8 ? 2 : 0,
      linhaComprimentoMetros: mec >= 10 ? mec : 0 },
    kousenDupla: { slot: "padrao", marionetes: 2,
      distanciaMaximaEntreMetros: 3, semRestricaoMovimento: true,
      acao: "completaDeAmbas",
      linhaAlcanceMetros: Math.min(5 + esp, 10 + 2 * esp), danoArma: 3,
      bonusPrecisao: 1, paramNoFimDoAlcance: true,
      penalidadesInvestidaEmAmbas: true, veneno: true },
    lancaChamas: { slot: "leveOuPadrao", danoArma: 3, usosPorSlot: 5,
      padraoConeMetros: mec >= 8 ? mec : 0 },
    membroElastico: { slot: "padrao", danoArma: 2,
      bloquearProjetil: "reacaoCd",
      doisSlotsManobrasDistanciaPenalidadePrecisao: mec >= 12 ? -1 : -2,
      lutadorAlteraPenalidade: false },
    projeteis: { slot: "leveOuPadrao", danoArma: 1, usosPorSlot: 10,
      padraoAreaDiametroMetros: mec >= 8 ? mec : 0,
      padraoDanoArma: 2, veneno: true } };
}
// Dispositivos especiais (H2 p. 93–95): Robusto +3 até teto Mec+3
// recarga 2; Maquinário 2 chakra/bônus até fim da rodada; Armada
// dispensa slots, For/Des→Mecanismos, exceto arcos/Leque Gigante.
export function planoDispositivosEspeciaisKugutsu(mecanismos = 0,
  danoBaseAtual = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const base = Math.max(0, Math.floor(Number(danoBaseAtual) || 0));
  return { dispositivoRobusto: { requerMecanismos: 10,
      slotPadraoAdicional: 1, bonusDano: 3, tetoDanoBase: mec + 3,
      danoBaseResultante: Math.min(base + 3, mec + 3),
      recargaRodadas: 2, controlaOutrasNaRodadaDoUso: false },
    maquinarioAvancado: { slot: "pesado", acao: "movimento",
      chakraPorBonus: 2, bonusDanoBase: 1,
      bonusAlcanceDistanciaMetros: 15, ambosBonusChakra: 4,
      duracao: "fimDaRodada" },
    marioneteArmada: { dispensaTodosSlots: true,
      empunhaArmasEDesarmado: true,
      preRequisitoForcaOuDestrezaVira: "mecanismos",
      sacarERecuperarArmaAcao: "livre", veneno: true,
      armas: "simplesEMarciais", excetoArmas: ["arcos", "lequeGigante"],
      aptidoesManobraExceto: ["apanharObjetos", "bloquearArma",
        "contragolpe", "estiloZuiQuan"] } };
}
// v3.66.0 (Onda 57) lote 47 — contas fechadas (leitura; executor
// segue como está). Estrangular/Kurohigi (H2 p. 96–97): Dif 8+Mec,
// dano fixo Mec; Kurohigi compra única cumulativa Nv1–4 (controla
// 1/2/3/4, age 1/1/2/3, dispositivos +0/+1/+2/+3, Média→Grande).
export function planoEstrangularKurohigi(mecanismos = 0,
  nivelKurohigi = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const nivel = Math.max(0, Math.min(4,
    Math.floor(Number(nivelKurohigi) || 0)));
  const niveis = [
    { nivel: 1, preRequisitos: { kugutsu: true, prestidigitacao: 6,
        mecanismos: 6 }, controla: 1, agePorRodada: 1,
      bonusDanoDispositivosTotal: 0, tamanhoMaximo: "media" },
    { nivel: 2, preRequisitos: { kugutsu: true, prestidigitacao: 10 },
      controla: 2, agePorRodada: 1, bonusDanoDispositivosTotal: 1,
      tamanhoMaximo: "media",
      danoDivididoPor: "acoesPadraoQueCausamOuTentamDano" },
    { nivel: 3, preRequisitos: { kugutsu: true, prestidigitacao: 12,
        mecanismos: 12 }, controla: 3, agePorRodada: 2,
      bonusDanoDispositivosTotal: 2, tamanhoMaximo: "grande",
      escolheQuaisAgemPorRodada: true,
      alemDeAgir: ["deslocar", "antecipar", "evadir"],
      maximoGrandesControladas: 1, demaisMenoresQueGrande: true },
    { nivel: 4, preRequisitos: { kugutsu: true, prestidigitacao: 14 },
      controla: 4, agePorRodada: 3, bonusDanoDispositivosTotal: 3,
      tamanhoMaximo: "grande",
      alemDeAgir: ["deslocar", "antecipar", "evadir"] }];
  const atual = nivel ? niveis[nivel - 1] : null;
  return { estrangular: { exclusivoMarionete: true,
      requerMecanismos: 12, gatilho: "agarrarComSucesso",
      comeca: "imediatamenteMantendoAgarrar", condicao: "agarrado",
      sufocamentoDif: 8 + mec, sufocamentoDanoFixo: mec,
      mantemRegrasAgarrarESufocamento: true },
    kurohigi: { compraUnica: true, cumulativo: true,
      tamanhoSemKurohigi: "pequena", niveis,
      atual: atual ? { nivel, controla: atual.controla,
        agePorRodada: atual.agePorRodada,
        bonusDanoDispositivosTotal: atual.bonusDanoDispositivosTotal,
        tamanhoMaximo: atual.tamanhoMaximo }
        : { nivel: 0, controla: 1, agePorRodada: 1,
            bonusDanoDispositivosTotal: 0, tamanhoMaximo: "pequena" } } };
}
// Shirohigi/Akahigi (H2 p. 97–98): 10 médias 3 aptidões grátis,
// 2 grupos completa dano base Mec/+1 defesa; 100 conjunto único
// 40 chakra raio 10+2×Esp absorção 10×Mec Prontidão 9+Prest.
export function planoShirohigiAkahigi(mecanismos = 0,
  prestidigitacao = 0, espirito = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const prest = Math.max(0, Math.floor(Number(prestidigitacao) || 0));
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const raio = 10 + 2 * esp;
  return { shirohigi: { preRequisitos: { kurohigi: true,
        mecanismos: 16, prestidigitacao: 16, ocultismo: 16 },
      maximoMedias: 10, pergaminhos: 1,
      custoInvocacao: "deCadaMarionete", aptidoesGratisCada: 3,
      beneficiosAcoesKurohigi: true,
      grupos: { quantidade: 2, iguais: true,
        papeis: ["ofensivo", "defensivo"], ambosNaMesmaRodada: true,
        acao: "completa", exigeSemRestricaoMovimento: true },
      acaoOfensiva: { moveEAtaca: true, alvos: 1, danoBase: mec,
        alvoFlanqueado: true },
      acaoDefensiva: { moveParaPertoDe: ["si", "aliado"],
        bonusPrecisaoDefesa: 1,
        reacoes: ["esquivar", "antecipar", "bloquear"],
        duracao: "fimDaRodada",
        perdeSeAliadoSairDoDeslocamentoDasMarionetes: true } },
    akahigi: { preRequisitos: { shirohigi: true, mecanismos: 18,
        prestidigitacao: 18, ocultismo: 18 },
      usosPorCena: 1, marionetes: 100,
      comDispositivosOuAptidoes: false, pergaminhos: 1,
      raioMetros: raio, custoChakra: 40,
      conjunto: { unico: true, tamanho: "media", durezaCorpo: 1,
        absorcao: 10 * mec, controlaOutrasAoMesmoTempo: false },
      atacar: { acao: "completa", area: "circuloRaioControle",
        raioMetros: raio, danoBase: mec, veneno: true,
        escolheAlvosNaArea: true, prontidaoDif: 9 + prest,
        falhaFicaDesprevenido: true },
      defender: { teste: "antecipar",
        danoNaAbsorcaoTotalDoConjunto: true } } };
}
// v3.67.0 (Onda 58) lote 48 — contas fechadas (leitura; executor
// segue como está). Marionete Morta (H2 p. 100): mantém poderes/
// aptidões do corpo, sem sentidos/alterar corpo, 1/cena.
export function planoMarioneteMorta() {
  return { criacao: { origem: "cadaver", selaChakraDoCorpo: true,
      tambemComumComCadaver: true },
    mantem: { poderesInclRestritos: true, niveisInalteraveis: true,
      chakraEPrecisoesDe: "marionetista", aptidoesDeTecnicas: true,
      aptidoesRestritas: true,
      outrasAptidoesSomente: "compativeisListaKugutsu" },
    restricoes: { sentidosFisicos: false, sentidosMentais: false,
      alterarCorpo: false, exemploVedado: "baikaNinpou",
      maximoPorCena: 1, mesmaRodadaComOutras: false,
      excecaoBau: { marionetistaDentroDoBau: true,
        somenteMoveComBau: true, usaDispositivosDoBau: false } } };
}
// Guia rápido/exemplos (H2 p. 101–102): sacar livre, conectar
// parcial 1 chakra, controle 10+2Esp, distância 5+1Esp, dureza 1,
// absorção 5×Mec, dano Mec/2+arma; exemplos médias.
export function planoGuiaRapidoKugutsu(mecanismos = 0, espirito = 0) {
  const mec = Math.max(0, Math.floor(Number(mecanismos) || 0));
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  return { guia: { ncDe: 4, ncAteAproximado: 10,
      emDuvidaPrevalece: "textoDeRegras" },
    acoes: { sacar: "livre",
      conectar: { acao: "parcialSustentada", chakraPorMarionete: 1 },
      alcanceControleMetros: 10 + 2 * esp,
      alcanceDistanciaMetros: 5 + esp,
      movimentacao: "transfereAcaoMovimento",
      ataque: "transfereAcaoPadraoPrecisoesCdDoPj",
      defesa: ["antecipar", "evadir",
        "defenderComTecnicaSeDispositivo"] },
    valores: { durezaCorpo: 1, absorcao: 5 * mec,
      danoBase: Math.floor(mec / 2),
      danoMais: "danoDeArmaDoDispositivo",
      manobrasExceto: ["investida", "atrasarIniciativa",
        "lutarNaDefensiva", "passoSeguro", "sacarArma"],
      aptidoesPagamCom: "pontosDePoderDoPj" },
    exemplos: [
      { id: "ofensiva", tamanho: "media",
        aptidoes: ["especialistaDispositivos", "pontoCego"] },
      { id: "equilibrada", tamanho: "media",
        aptidoes: ["especialistaDispositivos", "lutador"] },
      { id: "suporte", tamanho: "media",
        aptidoes: ["lutador", "pontoCego", "duroDeMatar"] }],
    exemplosUsosRestauramEmVila: true };
}
// Lista de dispositivos (H2 p. 103) + Kuroi Kaminari/Mateki início
// (H2 p. 104–105): crítico Raiton −2 por +2 chakra; flauta dureza
// 20, ilusão 10+2Arte.
export function planoListaKuroiMateki(arte = 0) {
  const a = Math.max(0, Math.floor(Number(arte) || 0));
  const d = (id, tipo, usos = null, danoArma = null, veneno = false) =>
    ({ id, tipo, usos, danoArma, veneno });
  return { dispositivos: [
      d("armadura", "pesado"), d("armazem", "pesado"),
      d("bau", "pesado"), d("bombas", "leveOuPadrao", 5, null, true),
      d("caboAco", "padrao", null, "+2", true),
      d("capsulaPergaminho", "leveOuPadrao", "1/3"),
      d("chakraCortante", "padrao", null, "+2"),
      d("damaFerro", "padrao", null, null, true),
      d("dispositivoRobusto", "semSlot"),
      d("divisaoCorpo", "pesado"), d("escudoChakra", "padrao"),
      d("facasOcultas", "padrao", null, "+2(+3)", true),
      d("jatoAgua", "leveOuPadrao", 5, "+3"),
      d("kousenDupla", "padrao", null, "+3", true),
      d("lancaChamas", "leveOuPadrao", 5, "+3"),
      d("maquinarioAvancado", "pesado"),
      d("marioneteArmada", "semSlots", null, null, "dependeDaArma"),
      d("membroElastico", "padrao", null, "+2", true),
      d("parede", "pesado"),
      d("projeteis", "leveOuPadrao", 10, "+1/+2", true)],
    kuroiKaminari: { tipo: "aptidaoEspecialTensai",
      preRequisitos: { raiton: 5, dominioDoRaio: true },
      maximoEspeciais: 2, nivel2NaoContaNoLimite: true,
      custoChakraAdicional: 2, margemCriticoRaiton: -2,
      exemplo: "15-16Para13-16",
      cumulativoComLaminaDeRaiosNv9: false, afetaEnergizar: false },
    mateki: { aptidoesRestritas: ["flautista", "ilusoesAvancadas"],
      invocacaoExclusiva: "dokiKuchiyoseComum",
      flautista: { preRequisitos: { inteligencia: 4, fascinar: true },
        flauta: { dureza: 20, quebraSomenteDurezaZero: true,
          atacarExigeEspecificarAlvo: true, penalidadeAtaque: -3,
          tratadaComoArmaEmpunhada: true, precoVilaGrandeRyos: 10,
          recriarComCriarArmaMaterialSolido: true },
        ilusoes: { periciaChave: "arteEmVezDeInteligencia",
          selosDeMao: false, duasMaosOcupadas: true,
          alvoImpedirSelos: false, alcanceMetros: 10 + 2 * a,
          surdoImune: true,
          fascinarSonoroRepeteMesmoAlvoPorCena: true } } } };
}
// v3.68.0 (Onda 59) lote 49 — contas fechadas (leitura; executor
// segue como está). Ilusões Avançadas (H2 p. 105–106): Dif 9+Arte,
// Fascinar multi-alvo −(1+alvos), cancelar dano mínimo Arte, novos
// usos 5 chakra alcance 10+2Arte.
export function planoMatekiAvancado(arte = 0) {
  const a = Math.max(0, Math.floor(Number(arte) || 0));
  const uso = (id, acao, duracao, somenteCapanga, extra = {}) =>
    ({ id, acao, duracao, somenteCapanga, ...extra });
  return { preRequisitos: { arte: 9, flautista: true,
      ilusaoProfunda: true },
    dificuldade: 9 + a, dificuldadeIncluiIlusaoProfunda: true,
    fascinarMultiAlvo: (alvos) => {
      const n = Math.max(1, Math.floor(Number(alvos) || 1));
      return n <= 1 ? 0 : -(1 + n); },
    cancelar: { regras: "genjutsuNormalLB235", danoMinimo: a },
    novosUsos: { custoChakra: 5, alcanceMetros: 10 + 2 * a,
      teste: "inteligencia", efeitos: [
        uso("conseguirInformacao", "umaRodada", "continua", false),
        uso("alterarAtitude", "umaRodada", "continua", true),
        uso("nocautear", "padrao", "instantanea", true),
        uso("paralisar", "padrao", "continua", false,
          { nivelEfeito: "maiorPermitidoCampanha",
            custo: "nivelDoEfeitoRestringirMagen" }),
        uso("controlarMente", "padrao", "continua", true)] } };
}
// Doki (H2 p. 106–107): Int 0 imune mental, controle por melodia,
// combate −1, tripla máx 2×nível (3 criaturas −1), até Enorme.
export function planoDoki(kuchiyose = 0) {
  const k = Math.max(0, Math.floor(Number(kuchiyose) || 0));
  return { mente: { inteligencia: 0,
      falhaAutomaticaInteligencia: true, fala: false,
      imuneGenjutsuEMental: true, minimoInteligenciaNC: false,
      pontosSobrandoRedistribuem: true },
    controle: { comandarExigeFlauta: true,
      semFlauta: "imovelSomenteDefende",
      concentracaoCombateProximo: false,
      furtividadeEFintaCom: "arteDoInvocador",
      penalidadeDanoParceiroNessasAcoes: false,
      penalidadeCombate: -1, penalidadeUsualParceiro: -3 },
    invocacao: { tipo: "kuchiyoseComum", nivelMaximoUma: 2 * k,
      nivelMaximoTres: 2 * k - 1, tamanhoMaximo: "enorme",
      senjutsuPreRequisito: false },
    ficha: { atributosPrincipais: ["forca", "destreza", "agilidade",
        "percepcao"],
      pericias: ["acrobacia", "atletismo", "escapar", "prontidao",
        "procurar"], poderes: [],
      aptidoes: ["ataqueAtordoante", "ataqueEmMovimento",
        "ataqueGiratorio", "ataquePoderoso", "contragolpe",
        "derrubarAgressivo", "desarmeAgressivo", "especialista",
        "furtividadeAgil", "guerreiro", "lutador", "periciaInata",
        "perito", "pontoCego", "reflexos", "resistenciaMaior",
        "usarArma", "velocista"],
      tecnicas: ["tadayou", "kinobori"] } };
}
// Makyo no Ran (H2 p. 107–108) + Mei início (H2 p. 108–109):
// verme 6m dano Kuchiyose+Arte/2 (+1 Perito/Inata); escolha
// Futton/Youton, corrosivo 2 fixo, sufocante = Domínio de Fogo,
// Dupla Linhagem ganha Nv1 do outro + básico faltante.
export function planoMakyoMei(kuchiyose = 0, arte = 0,
  peritoOuInataArte = false) {
  const k = Math.max(0, Math.floor(Number(kuchiyose) || 0));
  const a = Math.max(0, Math.floor(Number(arte) || 0));
  const bonus = peritoOuInataArte ? 1 : 0;
  return { makyo: { rank: "B", preRequisito: { kuchiyoseDoki: 5 },
      acao: "parcial", duracao: "continua", custoChakra: 5,
      executor: "usuarioMateki", alvo: "umOuMaisDokiNaCena",
      ncMinimoDoki: 9, alcanceVermeMetros: 6,
      dano: k + a / 2 + bonus, bonusPeritoOuInataArte: bonus,
      bloqueavel: false, atravessaSuperficiesFisicas: true,
      ignoraDurezaEAbsorcao: true,
      reduzDurezaAbsorcaoObjeto: false },
    mei: { escolha: { poderesRestritos: ["futton", "youton"],
        compraSomenteEscolhidoEBasicosQueOFormam: true,
        outroSomenteComDuplaLinhagem: true,
        aptidoesRestritas: ["futtonSufocante", "youtonCorrosivo",
          "duplaLinhagem"] },
      youtonCorrosivo: { preRequisito: { youton: 5 },
        danoFixoPorTurnoEmContato: 2,
        efeitos: ["danoContinuo", "restringente", "cargaDeLava",
          "ondaQueimante"] },
      futtonSufocante: { preRequisito: { futton: 5 },
        regras: "dominioDeFogoLB73", somenteEfeitosFutton: true },
      duplaLinhagem: { preRequisitos: { espirito: 10,
          futtonOuYouton: 5 },
        ganhaNivel1OutroRestrito: true, ganhaBasicoFaltante: true,
        evoluiOutroNormalmente: true,
        trocaEfeitosDisponiveisParaAmbos: true,
        parametroNivelMaior: true, trocaExclusivos: false,
        beneficiosAptidaoCompartilhados: true } } };
}
// v3.69.0 (Onda 60) lote 50 — contas fechadas (leitura; executor
// segue como está). Youton (H2 p. 109–111): alcance 15+3Esp,
// tamanho 2m/Esp, +1 dano, desvantagem contra Suiton, Doton/Katon
// grátis 1 (Canhão com nível Youton); exclusivos Carga de Lava
// Nv2/7, Onda Queimante Nv3/6, Petrificação Nv6/9.
export function planoYouton(espirito = 0) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 15 + 3 * esp,
      tamanhoMetros: 2 * esp, danoAdicional: 1,
      desvantagemContra: "suiton",
      basicosGratis: { doton: 1, katon: 1 },
      canhaoBasicosComNivel: "youton",
      elementosPermitidos: ["youton", "doton", "katon"],
      outroElementoSomenteComDuplaLinhagem: true },
    efeitosPermitidos: [ef("canhao", 1), ef("danoContinuo", 2),
      ef("orbe", 2), ef("restringente", 2), ef("raio", 2),
      ef("flechas", 3), ef("barreira", 3), ef("lanca", 3),
      ef("ricochete", 3), ef("coluna", 4), ef("energizar", 4),
      ef("soproDestrutivo", 4), ef("correnteza", 5),
      ef("ondaExplosiva", 5), ef("missil", 5), ef("tremor", 2),
      ef("desastre", 9)],
    cargaDeLava: { nivel: 2, acao: "padrao", alvo: "unico",
      duracao: "continua", compartimentosPreenchidosPorCarga: 1,
      quebrarTodas: { acao: "parcial", teste: "forcaOuEscapar",
        dif: "comumDoPoder" },
      quebrarUma: { acao: "padrao", cargasPorAcao: 1 },
      evolucaoNv7: { penalidadeDeslocamentoMetros: -2,
        cargas: "grauDeDanoDoAtaque+1" } },
    ondaQueimante: { nivel: 3, acao: "padrao", alvo: "unico",
      dano: "nivelUsadoDoPoder", duracaoTurnos: 3,
      danoFixoPorTurno: "igualAoDanoBase",
      evitarFixo: { teste: "vigor", dif: "padrao-2",
        acao: "reacao" },
      aposSolidificar: { viraCargaDeLavaNivel: 2,
        seEvoluidaNivel: 7 },
      evolucaoNv6: { danoBase: "comumDoPoder",
        danoFixoAlterado: false } },
    petrificacao: { nivel: 6, acao: "padrao", alvo: "unico",
      dano: "comumDoPoder", duracao: "continua",
      resistir: { teste: "vigor", dif: "padrao-2",
        seFalhar: "impedido" },
      libertar: { acao: "padrao",
        opcoes: ["destruirRegiaoDurezaComum",
          "forcaOuEscaparDifComum", "efeitoSemMobilidadeDosPes"] },
      areaReduzDurezaSemProtegerAlvo: true,
      evolucaoNv9: { area: "cone", tamanho: "comumDoPoder" } } };
}
// Futton (H2 p. 111–113): alcance 10+2Esp, tamanho 2m/Esp (cima),
// +2 dano, +1 Dif resistência, Katon/Suiton grátis 1 (Canhão com
// nível Futton); exclusivos Sopro Concentrado Nv2/7 e Neblina
// Ácida Nv6/8/10 (concentração máx. nível/2, fração exata fica).
export function planoFutton(espirito = 0, nivelPoder = 0) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const nv = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 10 + 2 * esp,
      tamanhoMetros: 2 * esp, tamanhoArredondaParaCima: true,
      danoAdicional: 2, bonusDificuldadeResistencia: 1,
      basicosGratis: { katon: 1, suiton: 1 },
      canhaoBasicosComNivel: "futton",
      elementosPermitidos: ["katon", "suiton", "futton"],
      outroElementoSomenteComDuplaLinhagem: true },
    efeitosPermitidos: [ef("canhao", 1), ef("orbe", 2),
      ef("nevoa", 2), ef("raio", 2), ef("danoContinuo", 2),
      ef("projetar", 2), ef("flechas", 3), ef("ricochete", 3),
      ef("coluna", 4), ef("nuvem", 4), ef("soproDestrutivo", 4),
      ef("missil", 5), ef("correnteza", 5), ef("inflamavel", 5),
      ef("ondaExplosiva", 5), ef("cegante", 5)],
    soproConcentrado: { nivel: 2, acao: "padrao", alvo: "unico",
      dano: "comumDoPoder", duracao: "instantanea",
      selosDeMao: false, penalidadeCombateProximo: false,
      bloqueavel: false,
      excecaoBloqueio: "armaEspecialQueBloqueiaTecnicas",
      ignoraDurezaObjetoBarreira: 2, ignoraDurezaCorpo: 1,
      evolucaoNv7: { ignoraTodaDureza: true,
        destroiAbsorcaoAntesDoDano: "metade",
        opcaoMetadeCusto: { perdeBeneficios: true,
          bonusDanoPermitido: "somenteElementalFutton" } } },
    neblinaAcida: { nivel: 6, acao: "padrao", alcance: "pessoal",
      area: "esferaRaioComumDoPoder", dano: "comumDoPoder",
      duracao: "instantaneaOuConcentracao",
      ignoraCoberturaComFresta: true,
      defendidaPorBarreiraNv3: false,
      defesa: "jogadaDefensivaContraCD",
      intoxicacao: { teste: "vigor", dif: "comumDoPoder-2",
        refazNoFimDoTurnoAteSucessos: 3,
        danoVitalidadePorFalha: 2, reduzidoPorDurezaCorpo: false,
        maximoSimultaneas: 1 },
      concentracao: { raioExtraMetrosPorTurno: 5,
        reataque: { momento: "inicioDoTurno", acao: "padrao",
          alvos: "todosNaArea" },
        danoAPartirDoSegundoAtaque: "metade",
        metadeAcumulavel: false, turnosMaximos: nv / 2 },
      evolucaoNv8: { turnosMaximos: nv,
        danoIntoxicacaoVitalidade: 3,
        penalidadeDefensivaSemVedarOuSair: -1,
        vedarCom: "barreiraNv6" },
      evolucaoNv10: { danoDiminuiAPartirDoSegundoAtaque: false,
        danoIntoxicacaoVitalidade: "nivelUsadoDoPoder/2" } } };
}
// v3.70.0 (Onda 61) lote 51 — contas fechadas (leitura; executor
// segue como está). Nan no Kaizou (H2 p. 113–115): até 2 aptidões
// especiais diferentes (Nv2 não conta), só Tensai sem clã, ambas
// juntas não; Extração Esp/4 turno (evoluída Esp12: Esp/3), extra
// até metade do chakra total por 24h; Manipulação contorcionista
// +1/−1, Vigor Dif 4+CC com Agarrar Agressivo, chaves For 12.
// Fração exata fica fração (livro não declara arredondamento).
export function planoNanNoKaizou({ espirito = 0, chakraTotal = 0,
  cc = 0 } = {}) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const total = Math.max(0, Math.floor(Number(chakraTotal) || 0));
  const c = Math.max(0, Math.floor(Number(cc) || 0));
  const chave = (condicao) => ({ preRequisito: { forca: 12 },
    via: "imobilizacaoAlvoFalhaVigor", condicao,
    ate: "iryouNinjutsuOuHospital1Semana" });
  return { compra: { maxAptidoesEspeciaisDiferentes: 2,
      nivel2ContaNoLimite: false, requerTensaiSemCla: true,
      ambasJuntasPermitidas: false },
    extracaoEnergetica: { preRequisito: { espirito: 6 },
      alvo: "indefesoOuFonte", acao: "padrao", duracao: "concentracao",
      chakraPorTurno: esp / 4, chakraExtraMaximo: total / 2,
      expiraHoras: 24,
      abaixoDeZero: { morteSeDrenadoMaiorOuIgualA:
        "metadeDaReservaNatural" },
      juinjutsu: { ativaImediatamente: true, chakraConcedido: 20,
        mesmoSemAptidoesDoSelo: true,
        semControleDoSeloFicaSensitivaAoControleDeQuemAplicou: true },
      nivel2AgarrarESugar: { preRequisitos: { aptidao: "lutador",
          cc: 15 },
        via: ["agarrar", "contatoFisicoUmTurnoImobilizado"] },
      drenagemEvoluida: { preRequisito: { espirito: 12 },
        chakraPorTurno: esp / 3 } },
    manipulacaoFisica: { preRequisitos: { aptidao: "lutador",
        vigor: 4 },
      corpoEsguioGratis: "GAS p. 8",
      agarramentoContorcionista: { agarrarDesarmado: true,
        bonusPrecisao: 1, penalidadeDefesaAteProximoTurno: -1,
        impossivel: ["combateDefensivo", "lutaNaDefensiva"],
        comAgarrarAgressivo: { testeVigorParaImpedirAgarradoDif:
          4 + c } },
      nivel2: { preRequisito: { cc: 15 },
        imobilizacaoGratisSemPreRequisitos: "GAS p. 15",
        contorcionismoViolento: { agarrarAgressivoDesarmado: true,
          bonusDano: 2 } },
      chaveDePerna: chave("lento"),
      chaveDeBraco: chave("ataqueDebilitado-1AoDependerDoBraco"),
      quebraDePescoco: { preRequisito: { forca: 12 },
        alvo: "capangaAgarrado", efeito: "morteImediata" } } };
}
// Ranton (H2 p. 115–118): alcance 15+3Esp, tamanho 1m/Esp (cima),
// +1 dano, Raiton/Suiton grátis 1 (Canhão com nível Ranton), gesto
// obrigatório das duas mãos; exclusivos Feixe de Luz Nv5, Nuvem
// Tempestuosa Nv6/8/10, Circo de Laser Nv7/9 e Estroboscópico.
export function planoRanton(espirito = 0, nivelPoder = 0) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const nv = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 15 + 3 * esp,
      tamanhoMetros: esp, tamanhoArredondaParaCima: true,
      danoAdicional: 1, basicosGratis: { raiton: 1, suiton: 1 },
      canhaoBasicosComNivel: "ranton",
      elementosPermitidos: ["ranton", "raiton", "suiton"],
      kuroiKaminariSomenteBeneficia: "raiton",
      gestoObrigatorio: { ambasAsMaos: true,
        umaMaoSoMesmoComMestreDosSelos: false } },
    efeitosPermitidos: [ef("canhao", 1), ef("orbe", 2),
      ef("raio", 2), ef("flechas", 3), ef("ricochete", 3),
      ef("coluna", 4), ef("nuvem", 4), ef("soproDestrutivo", 4),
      ef("energizar", 4), ef("missil", 5), ef("ondaExplosiva", 5),
      ef("descarga", 6), ef("meteoros", 9)],
    feixeDeLuz: { nivel: 5, acao: "padrao", alcance: "comumDoPoder",
      area: "linha", dano: "comumDoPoder", duracao: "instantanea",
      ignoraDurezaBarreiraObjeto: 2,
      barreiraDefendeSemSerDestruida: { grauDeDanoAtrasDaBarreira: 1 } },
    nuvemTempestuosa: { nivel: 6, preRequisitos: ["raio", "nuvem"],
      acao: "padrao", alcance: "comumDoPoder", alvo: "ambiente",
      area: "circuloDiametroDobroDoPadrao", duracao: "concentracao",
      propriedades: "nuvemLB100",
      descarga: { vezesPorTurno: 1, momento: "manterConcentracao",
        efeito: "raioRantonMesmoNivelUsado", alvo: "dentroDaArea",
        danoBase: "metade" },
      evolucaoNv8: { alvosAdicionais: Math.floor(nv / 3) },
      evolucaoNv10: { durezaAdicional: 3, danoFixo: "dobrado" } },
    circoDeLaser: { nivel: 7, acao: "completa",
      alcance: "comumDoPoder", alvo: "umaOuMaisCriaturas",
      danoBasePorLaser: 2, lasers: nv, duracao: "instantanea",
      refazerAposEsquivaOuAntecipar: { danoBase: "metade",
        alvoRefazDefesa: false },
      todosOsLasersNumAlvo: { teste: "prontidao",
        dif: "comumDoPoder", seFalhar: "fintado",
        ignoraCoberturasPreExistentes: true },
      evolucaoNv9: { refazerDano: "integral" } },
    efeitoEstroboscopio: { preRequisito: { ranton: 6 },
      gatilho: "causarDanoEfeitoRantonADistanciaComTesteDeAcerto",
      naoAplica: ["energizar"],
      resistir: { teste: "vigor", dif: "padrao-2",
        seFalhar: "camuflagemParcialContraInimigos",
        duracao: "ateFimDoProximoTurnoDaVitima" },
      nivel2: { preRequisito: { ranton: 10 },
        seFalhar: "camuflagemTotal" } } };
}
// v3.71.0 (Onda 62) lote 52 — contas fechadas (leitura; executor
// segue como está). Rinbo: Hengoku (H2 p. 119–120): sombra padrão
// máx 2m (Nv2 até 4 a 5m), fuga reação auto/inerte 3 turnos, criar
// 1×/cena; custo de chakra não consta. Shakuton (H2 p. 120–123):
// alcance 10+2Esp, +2 dano, fraqueza Suiton; Mumificar Vigor
// Dif padrão−2/Sangramento; Kajousatsu Nv3/6/9 esferas/concentração.
export function planoRinboHengoku(nivel = 1) {
  const nv2 = Math.floor(Number(nivel) || 0) >= 2;
  return { preRequisitos: { hijutsu: "rinnegan", caminho: "gedou",
      aptidao: "cloneVerdadeiro", espirito: 20, ocultismo: 20 },
    limitacao: { perdeReanimacaoCaminhoExterno: "paraSempre",
      corposReanimadosSaemDoControleImediatamente: true },
    sombra: { acaoCriar: "padrao", base: "kageBunshin",
      redutorPrecisao: false,
      usaTodosPoderesEAptidoesDoUsuario: true,
      divisaoDanoParceiro: false,
      distanciaMaximaMetros: nv2 ? 5 : 2, maxSombras: nv2 ? 4 : 1,
      maisDeUmaSemTecnicasOfensivas: true,
      maisDeUmaSegueRegrasParceiro: true,
      usuarioMove: "sombraGastaAcoesNecessariasParaVoltar",
      custoChakra: "naoConsta" },
    presenca: { intangivelEInvisivelExceto:
        ["sensorSenjutsu", "rinnegan"],
      alvosConsideradosDesprevenidos: true,
      mesmoContraLutarAsCegas: true,
      aoAtacar: { tangivelMomentaneamente: true,
        sentidaPorSensoresNormais: true,
        atacavelCom: ["acaoPreparada", "reacoes"] },
      sensorIndicaPosicao: { acao: "movimento",
        momento: "imediatamente",
        aliadosAtacamCom: "camuflagemTotal",
        chanceFalhaPorcento: 50 } },
    fugaParaLimbo: { acao: "reacao",
      efeito: "puxaUsuarioParaLimbo", defesa: "sucessoAutomatico",
      rolaTestes: false, sombraInerteTurnos: 3,
      proibidoComQualquerSombraInerte: true },
    limiteUso: { criarSombrasVezesPorCena: 1,
      criarMaximoNaMesmaAcao: true },
    avisoLivro: "desaconselhadoJogadorRecomendadoPdMImportante" };
}
export function planoShakuton(espirito = 0, nivelPoder = 0) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const nv = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const ef = (id, nivel) => ({ id, nivel });
  return { base: { alcanceMetros: 10 + 2 * esp, tamanhoMetros: esp,
      danoBaseAdicional: 2, fraquezaElemental: "suiton",
      basicosGratis: { katon: 1, fuuton: 1 },
      canhaoBasicosComNivel: "shakuton",
      elementosPermitidos: ["shakuton", "katon", "fuuton"] },
    efeitosPermitidos: [ef("canhao", 1), ef("orbe", 2),
      ef("raio", 2), ef("flechas", 3), ef("coluna", 4),
      ef("energizar", 4), ef("nuvem", 4), ef("soproDestrutivo", 4),
      ef("missil", 5), ef("ondaExplosiva", 5),
      ef("meteorosKaton", 9)],
    mumificar: { preRequisito: { shakuton: 5 },
      gatilho: "causarDanoEfeitoShakuton",
      resistir: { teste: "vigor", dif: "padrao-2",
        seFalhar: "sangramento1Nivel",
        danoImediatoInicioTurnoVitima: 2 },
      somenteEfeitosComTesteDeAcerto: true, incluiEnergizar: true,
      danoDivididoOuCumulativo: "sangramentoUmaVezNoMesmoAlvo" },
    kajousatsu: { nivel: 3, acao: "completa",
      alcance: "comumDoPoder", area: "verTexto",
      dano: "comumDoPoder", duracao: "concentracao",
      concentracaoMaxTurnos: 4, custoChakraPorNivelUsado: 1,
      esferas: 1,
      esfera: { diametroMetros: 0.5, quadradosGrid: 1,
        durezaImaginaria: "comumDoPoder" },
      aptidoesDeTecnica: "nenhumaExcetoMumificar",
      ataque: { teste: "cdContraDefesaDoAlvo",
        seSucesso: "alvoPodeDarPassoLivreSemAtaquesOportunos",
        seNaoSair: "danoComumDoPoder",
        bloqueioSomente: ["armaEspecialAntiTecnica",
          "armaEnergizadaSuiton"] },
      mover: { aPartirDoTurno: 2,
        momento: "gastarPadraoManterConcentracao",
        destino: "dentroDoAlcanceDoPoder" },
      ocupanteDoLocal: { inicioTurnoUsuario: "danoImediatoSemDefesa",
        entraNoLocal: "danoSemDefesa", grauDeDano: "2d8" },
      defensiva: { acao: "movimento", manobra: "defenderComTecnica",
        precisao: "cdNoLugarDeLM", alvo: "usuarioOuAliadoNoAlcance",
        sucesso: "esferaInterceptaEReduzDanoPelaDurezaImaginaria",
        durezaZero: "esferaDesaparece",
        movimentoInterceptacaoCausaDano: false,
        nuncaTerminaNaPosicaoDeOutraPessoa: true },
      evolucaoNv6: { esferas: nv / 2, concentracaoMaxTurnos: 5,
        nuncaMesmoEspaco: true,
        criaturaGrandeOuMaior: { danosNaoSomam: true,
          aumentoDanoBasePorEsfera: 1 } },
      evolucaoNv9: { concentracaoMaxTurnos: 6, duracao: "sustentada",
        outroDanoDoUsuario: "reduzidoAZero",
        mover: { escolheMomentoDoTurno: true, vezesPorTurno: 1,
          somenteNoProprioTurno: true } } } };
}
// v3.72.0 (Onda 63) lote 53 — contas fechadas (leitura; executor
// segue como está). Shouton (H2 p. 123–127): alcance 10+2Esp,
// +2 dureza/+1 Dif, exclusivos Nv4/6/7/8/10 e clone Vit 1/5;
// custos de Prisão/Aprimorar/Labirinto não constam. Souma no
// Jutsu (H2 p. 127–130): parasita −2, Combate Conjunto ½For+½For,
// Vida Partilhada grau+1 divide, Destruição Dif 9+VigorParasita.
export function planoShouton(espirito = 0, nivelPoder = 0,
  rastrear = 0, vitalidade = 0) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const nv = Math.max(0, Math.floor(Number(nivelPoder) || 0));
  const ras = Math.max(0, Math.floor(Number(rastrear) || 0));
  const vit = Math.max(0, Math.floor(Number(vitalidade) || 0));
  return { base: { alcanceMetros: 10 + 2 * esp, tamanhoMetros: esp,
      durezaAdicional: 2, difResistenciaAdicional: 1,
      efeitosPermitidos: ["todosNinpou", "imergirDoton",
        "peleDePedraDoton"],
      basicosGratis: { doton: 1 }, canhaoBasicosComNivel: "shouton",
      elementosPermitidos: ["shouton", "doton"],
      vantagemElementalSobre: ["doton", "fuuton", "suiton"],
      desvantagemElementalContra: ["kikaiNinpou", "raiton"],
      materiaEfetivaContra: "plasma" },
    aptidoesRestritas: {
      barreiraRegenerativa: { preRequisito: { shouton: 5 },
        momento: "rodadaSeguinteSeResistirAteComecoDoTurno",
        acao: "livre", efeito: "renovaDurezaDaBarreira",
        vezesPorBarreira: 1 },
      cristalizacao: { preRequisitos: { shouton: 7,
          aptidao: "congelamento" },
        gatilho: "atingirAlvoCongeladoNaRodadaAnterior",
        acao: "livre", custoChakra: 4, grauDanoAdicional: 1,
        grauDanoMaximo: 4,
        somente: "tecnicaShoutonComAcertoContraDefesa" },
      cristalGuiado: { preRequisito: { shouton: 5 },
        gatilho: "inimigoEvitarAtaqueADistanciaShouton",
        refazer: "ataqueEDefesaACadaRodada",
        exigeConcentracao: true, custoChakraPorRodada: 2,
        precisaoDefesaOponentePorNovoTeste: 1 },
      congelamento: { preRequisito: { shouton: 6 },
        remissao: "H1 Cla Yuki p. 18" } },
    esferaDeCristal: { nivel: 4, acao: "padrao",
      alcanceMetros: 50 * ras,
      alvo: "umaCriaturaComAssinaturaConhecida",
      duracao: "concentracao", custoChakra: 2,
      usuarioDesprevenidoEnquantoUsa: true },
    prisaoCristalina: { nivel: 6, acao: "padrao", alcanceMetros: 1,
      alvo: "unico", duracao: "concentracao",
      base: "prisaoDeAguaNv3", contatoMantido: false,
      custoChakra: "naoConsta",
      evolucaoNv9: { alcance: "comumDoPoder",
        alvos: Math.floor(nv / 2),
        alternativa: "todosCapangasNoAlcance" } },
    prisma: { nivel: 7,
      preRequisitos: { barreira: 6, aptidao: "barreiraRegenerativa" },
      acao: "completa", alcance: "pessoal", duracao: "concentracao",
      custoChakra: "7+ataques", barreiraRegenerativaVezes: 2,
      ataque: { acao: "livre", vezesPorTurno: 1, efeito: "canhao" } },
    aprimorarTecnica: { nivel: 8, acao: "padrao",
      area: "circuloTamanhoComumDoPoder", duracao: "sustentada",
      pilares: 5, durezaPilar: "comumDoPoder",
      beneficio: { aptidao: "tecnicaPoderosa",
        melhoramentosPotencializar: 1, escolha: "jogador" },
      alcanca: ["usuario", "amistosas", "prestativas"],
      duraEnquantoPilaresIntactos: true, custoChakra: "naoConsta" },
    labirinto: { nivel: 10, preRequisito: { barreira: 9 },
      acao: "completa", area: "meiaEsferaDiametroComumDoPoder",
      duracao: "sustentada", dureza: "comumDoPoder+3",
      camuflagemTotal: ["usuario", "clonesDeCristal"],
      byakugan: { teste: "percepcao", dif: "comumDoPoder",
        sucesso: "negaCamuflagemAteFimDoTurno" },
      navegar: { acao: "completaPorTurno", teste: "rastrear",
        dif: "comumDoPoder", sucessosParaSair: 2,
        sucessoCriticoParaSair: 1 },
      destruir: "quebrarTodaADureza", custoChakra: "naoConsta" },
    suishouBunshin: { preRequisitos: { shouton: 1, aptidao: "clone" },
      acao: "padrao", duracao: "continua", alcance: "pessoal",
      custoChakraPorClone: 1, vitalidadeClone: vit / 5,
      fundeComCristais: "imergirDoton",
      diferenciamDoUsuario: ["rinnegan", "byakugan"] } };
}
export function planoSoumaNoJutsu({ vigorHospedeiro = 0,
  vigorParasita = 0, forcaHospedeiro = 0, forcaParasita = 0,
  nc = 0 } = {}) {
  const vigH = Math.max(0, Math.floor(Number(vigorHospedeiro) || 0));
  const vigP = Math.max(0, Math.floor(Number(vigorParasita) || 0));
  const forH = Math.max(0, Math.floor(Number(forcaHospedeiro) || 0));
  const forP = Math.max(0, Math.floor(Number(forcaParasita) || 0));
  const nivel = Math.max(0, Math.floor(Number(nc) || 0));
  return { nivel1: { preRequisito: { vigor: 2 },
      compra: "somenteCriacao",
      parasita: { reducaoAtributosHabilidadesPericias: 2, minimo: 0,
        contaNoLimitePenalidadePrecisao: false,
        vitalidadeEChakraComVigorEEspiritoReduzidos: 2 },
      fusao: { fundir: "movimento", separar: "livre" },
      separados: "regraParceiroLB269",
      juntos: { parasitaAcoesFisicas: "somenteAuxiliarHospedeiro",
        parasitaAcoesMentaisEPerceptivas: true,
        danoSomenteNoHospedeiro: true,
        condicaoFisicaDoParasitaEspelhadaNoHospedeiro: true },
      combateConjunto: { manobra: "golpearDeAmbos",
        danoLetal: forH / 2 + forP / 2, danoDeArma: false,
        contaComoPunhoDeFerroParaPreRequisitos: true,
        aptidoesDesarmadoBeneficiamExceto: ["danoExtra"],
        penalidadeDanoParceiro: false },
      anatomiaGemea: { atletismo: 2, disfarce: -4, procurar: 1,
        prontidao: 1 } },
    nivel2: { preRequisito: { vigor: 8 },
      duasVisoes: { podeSerFlanqueado: false },
      vidaPartilhada: { grauDanoAdicional: 1, divideIgualmente: true,
        sangramentoAoAumentarGrau: false,
        exemploBase10Grau3: { hospedeiro: 20, parasita: 20 } },
      membrosEscondidos: { requer: "pontoCego", finta: 1,
        fintaComPrestidigitacaoNoLugarDeAgilidade: true },
      poderPartilhado: "mesmosPoderesNiveisETecnicasDoHospedeiro",
      comboElementosGemeos: { requer: "espiritoOuInteligencia12",
        difAdicional: 2, danoAdicional: 3, divisaoParceiro: false,
        fundidosOuSeparados: true } },
    nivel3: { preRequisito: { vigor: 12 },
      ataqueOculto: { acao: "padraoDoParasita",
        gatilho: "inimigoSucessoDefesasBasicas",
        defesas: ["bloqueio", "esquiva", "antecipar"],
        danoAfetadoRegraParceiros: true, comManobras: false,
        incompativelComCombateConjunto: true },
      destruicaoParasita: { teste: "ataqueCCDoParasita",
        exigeSeparados: true,
        inicioTurnoParasita: { teste: "vigor", dif: 9 + vigP,
          seFalharPerdeVitalidade: vigP },
        controlaAcoesDoNovoHospedeiro: false,
        custoChakra: vigH / 2, chakraDoParasita: true,
        somenteSeAtaqueSucesso: true,
        vidaPartilhadaValeParaInimigoExcetoDestruicao: true,
        remocao: { danoGrau: [3, 4], autoDanoFixo: 2 * nivel,
          ignoraDurezaDeCorpo: true, semVidaPartilhada: true },
        usosPorCena: 1, erroNaoGastaUso: true } },
    regeneracaoGemea: { preRequisitos: { vigor: 4, soumaNoKou: 1 },
      beneficio: "regeneracaoLB193SomenteFundidos",
      hibernacao: { horas: 2,
        vitalidadeRecuperada: 10 + 2 * vigP,
        parasitaSemAcoes: true,
        hospedeiroPerdeBonusSoumaNoKou: true,
        fichasInalteradasParasitaMantemReducao2: true } } };
}
/** Tessenjutsu (H2 p. 130–132): aptidões restritas do Leque
 * Gigante — leitura; executor segue assistido. */
export function planoTessenjutsu(espirito = 0) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  return { base: { poderRecomendado: "fuuton",
      invocacaoRecomendada: "doninhaKuchiyoseComum",
      aptidoesRestritas: ["mestreDosLeques", "brisaDeNavalha",
        "capacidadeDosVentos"] },
    mestreDosLeques: { preRequisitos: { destreza: 6, fuuton: 3 },
      recebeSemPreRequisitos: ["usarArmaMarcialLequeGigante",
        "especialistaArmasLongas", "maestriaFuuton"],
      amortecerQueda: { requer: "portandoLequeGigante",
        acao: "livre", custoChakra: 1, negaTodoDanoDeQueda: true },
      lequeRefletor: { requer: { fuuton: 4 },
        apanharObjetosAoBloquearComLequeGigante: true,
        bloquearProjeteisComPrecisaoCD: true },
      lequeVoador: { requer: { fuuton: 4 }, efeito: "flutuarGAS54",
        semPrecisarFuuton5: true } },
    brisaDeNavalha: { preRequisitos: { espirito: 10, fuuton: 5 },
      efeito: "laminaDeVento7SemNivelNecessario",
      danoBasePorLamina: 3, laminas: Math.floor(esp / 2),
      custoChakra: Math.ceil(esp / 2), alcanceETamanho: "fuuton",
      fuuton7: "recebeLaminaDeVento7AlemDoEfeitoEscolhido",
      fuuton10: "evoluiAutomaticamenteSemEscolhaRegrasComuns" },
    capacidadeDosVentos: {
      preRequisito: "espiritoOuInteligencia12",
      comLequeGigante: { metaAptidoesComoAcaoParcialParaFuuton:
        ["potencializar", "tecnicaPoderosa"] },
      lequeAfiado: { requer: "afiarNoLequeGigante",
        danoDeArmaDe: 4, danoDeArmaPara: 5 },
      maximizar: { requer: "espiritoOuInteligencia15",
        recebe: "maximizarLB175SomenteFuuton",
        potencializarComoParcial: false } } };
}

/** Zetsu Seitai (H2 p. 132–135): Anatomia/Clone/Elementos e
 * efeitos Mokuton exclusivos — leitura; executor assistido. */
export function planoZetsuSeitai({ espirito = 0, chakraTotal = 0,
  nivelMokuton = 0 } = {}) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const chakra = Math.max(0, Math.floor(Number(chakraTotal) || 0));
  const mokuton = Math.max(0, Math.floor(Number(nivelMokuton) || 0));
  return { base: { usoAconselhado: "somentePdMReskinJogavel",
      exigencia: "anatomiaZetsuNaCriacao", senjutsu: false,
      poderRestrito: "mokutonEfeitosExtrasParaZetsu" },
    anatomiaZetsu: {
      nivel1: { imuneASangramento: true,
        precisaComerOuDormir: false,
        moldarCorpo: { requer: { disfarce: 10 }, limite: "narrador",
          precisaoSairAgarramentoEAlgemas: 2,
          incluiEfeitoAlgemar: true },
        armasNaturais: { requer: "usarArma",
          iguaisA: "armaCorpoACorpoNaoEspecialQueSabeUsar",
          custoVitalidade: 1, custoChakra: 0 } },
      nivel2: { preRequisito: { vigor: 8 },
        devorarCorpo: { minutosConcentracao: 10,
          ganha: "chakraRestanteDoCorpo", chakraIndefinido: 10,
          tetoChakra: chakra * 1.5, excessoPerdidoAposHoras: 8 },
        recuperarFerimentos: { acao: "parcial",
          vitalidadePorChakra: "1Por2" } },
      nivel3: { preRequisito: { vigor: 12 },
        transmitirChakra: { toque: true, alvos: "naoHostis",
          taxaPorRodada: esp / 2, exigeConcentracao: true },
        transplante: { somentePdM: true,
          requer: { aptidao: "cloneZetsu", medicina: 12 },
          duracao: "umaCena", curaDoenca: true,
          substituiMembrosEOrgaos: true,
          alvoRecebe: "anatomiaZetsuNivel1" } } },
    cloneZetsu: { preRequisito: { aptidao: "clone" },
      funcionaComo: "mokuBunshin",
      evoluiCom: ["cloneNivel2", "cloneVerdadeiro"],
      clonePerfeitoSubstituiOriginal: true,
      morteDoPrincipal: "cloneAssumeSemAumentoInstantaneoVitChakra",
      cloneReserva: { requer: { vigor: 12 },
        custoVitalidadePermanente: 3, custoChakraPermanente: 5,
        recuperaSeAssumirOuVoltarAosAtivos: true } },
    elementosIrrestritos: {
      preRequisitos: { espirito: 10, mokuton: 5 },
      nivelGratisNosCincoBasicos: 1,
      canhaoBasicosComNivel: "mokuton",
      podeComprarNiveisNosBasicos: true,
      limiteAfinidadeElementalLB89: false },
    efemeroptero: { nivel: 5,
      preRequisito: "imergirDotonOuMokuton",
      acao: "1MinutoEConcentracaoOuPadrao", alcanceMetros: 50 * esp,
      duracao: "concentracaoOuInstantanea", custoChakra: [5, 1],
      deslocamentoSubterraneoPorRodadaMetros: 50 * esp,
      custoAdicionalDeslocamento: 0,
      imergirPerfeito: { acao: "padrao", custoChakra: 1,
        atravessaMeioSolido: true,
        suscetivelAtaquesOportunos: false } },
    chuvaDeEsporo: { nivel: 7,
      preRequisitos: ["transmissor", "nuvem", "selarChakraMokuton",
        "cloneZetsu"],
      acao: "completa", alcance: "pessoal",
      area: "diametroComumDoPoder", duracao: "continua",
      custoChakra: mokuton,
      teste: "cdContraTodosNaAreaDefesasNormais",
      drenaChakraPorTurno: mokuton / 2,
      progressao: { turnos1: "esporosAtacaveisDurezaComumDoPoder",
        turnos3: "impedido", turnos8: "indefeso",
        turnos10: "clonesZetsuComChakraAbsorvido" },
      recolherChakra: { toque: "normalmenteCC", acao: "padrao" },
      deixaChakraNegativo: false,
      drenarModoEremitaKuchiyose: "transformadoEmPedraMorre",
      evolucaoNv10: { impedidoAposTurnos: 1, indefesoAposTurnos: 5,
        drenaAteMatarPorChakraNegativo: true } } };
}

/** Armas Especiais (H2 Cap. III p. 136–140): Bastão de Yagura e
 * Tesouros Sagrados dos Seis Caminhos — leitura; executor segue
 * como está (item/assistido, sem seletor novo). */
export function planoArmasEspeciaisH2({ espirito = 0, nivelCC = 0,
  vigorVitima = 0, chakraTotal = 0 } = {}) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const cc = Math.max(0, Math.floor(Number(nivelCC) || 0));
  const vig = Math.max(0, Math.floor(Number(vigorVitima) || 0));
  const chakra = Math.max(0, Math.floor(Number(chakraTotal) || 0));
  const absorcao = 5 + 2 * vig;
  return { bastaoDeYagura: {
      base: { danoArma: 3, alcanceMetros: 2, critico: "15-16",
        itensPorComp: 1, compartimentos: 2,
        tipoDano: "esmagamento", tipo: "longa",
        preRequisito: "forcaOuDestreza10", acuidadeAplica: true },
      espelhoDAgua: { requer: "suitonOuSanbiSuiton5",
        usaSemPossuirEfeito: true,
        seJaPossuiAcao: "movimentoEmVezDePadrao" },
      reposicionar: { aoAcertarMoveMetros: 1, direcao: "qualquer",
        testeEvitar: { atributo: "vigor", dif: 2 + cc } },
      bastaoDeSuiton: {
        efeitosSemSelosDeMao: ["suiton", "sanbiSuiton"],
        bonusDanoBase: 1, bonusDureza: 1, bonusDifTestes: 1 } },
    tesouros: {
      base: { quantidade: 5,
        proficiencia: "umaCompraUsarArmaTesourosSeisCaminhos",
        preRequisitoComum:
          "forOuDes10EEsp10ChakraExpandidoOuEsp16ResistenciaMaiorEspirito",
        consumoChakraTemporario: chakra * 0.1,
        consumoAcumulaEntreTesouros: false,
        semPreRequisitos: "chakraZeradoEDesmaia" },
      bashousen: { danoArma: 0, alcanceMetros: null, critico: null,
        itensPorComp: 1, compartimentos: 1, tipo: "medianaUmaMao",
        cincoElementos: { efeitosNinpouComQualquerBasico: true,
          elementoPrecisaTerEfeitoDisponivel: true,
          consomeAcaoDoEfeito: true },
        semSelosDeMao: true, semConcentracaoCombateProximo: true,
        potencializarSemComprar: true,
        bloquearChakra: "qualquerTecnicaInclAreaIndestrutivel",
        energizavel: true, acuidadeAplica: true },
      koukinjou: { danoArma: 3, alcanceMetros: 6, critico: "15-16",
        itensPorComp: 2, compartimentos: 1,
        tipoDano: "esmagamento", tipo: "medianaUmaMao",
        punhoDeFerro: "enrolarNosPunhosUsaDanoDeArmaPunhoDeFerro",
        manobrasDeBraco: true,
        kotodamaExposto: {
          gatilho: "acertarGolpearOuBloquearAtaqueDesarmado",
          duraAte: "fimProximoTurnoUsuarioOuSerAtacado",
          defesaFixa: 9, dureza: 0, absorcao,
          destruidoDanoFixo: absorcao,
          exposicoesPorCenaPorPessoa: 1 },
        maosLivresQuandoNaoAtaca: true,
        energizavel: true, acuidadeAplica: true },
      shichiseiken: { danoArma: 3, alcanceMetros: null,
        critico: "15-16", itensPorComp: 2, compartimentos: 1,
        tipoDano: "corte", tipo: "medianaUmaMao",
        amaldicoarKotodama: {
          gatilho: "kotodamaAcertadoPelaShichiseiken",
          palavraMaisUsadaOuHomofona:
            "indefesaUmaRodadaParaSelamento",
          aoFalar: { dado: "1d8", ativaEm: [1, 2], chance: 0.25 },
          rodadaInteiraQuietaAtiva: true,
          saberCondicoes: { pericia: "ocultismo", dif: 23 } },
        dobraDePrata: { bonusPrestidigitacaoEsconder: 2,
          dobrarOuDesdobrarAcao: "parcial",
          comSaqueRapidoAcao: "livre",
          penalidadeDefesaPrimeiroAtaqueAposDesdobrar: -2,
          somentePrimeiraVezNaCena: true },
        energizavel: true, acuidadeAplica: true },
      benihisago: { danoArma: 0, alcanceMetros: 5 + esp,
        critico: null, itensPorComp: 2, compartimentos: 1,
        tipo: "medianaUmaMao",
        selarAlvo: { alvo: "indefesoNoAlcance", acao: "completa",
          mantemIndefesoAteProximoTurno: true,
          testeNoFimProximoTurno: { atributo: "forcaOuEscapar",
            dif: 9 + esp },
          falhaAutomaticaSeIndefesoDaShichiseiken: true,
          alvosPorVez: 1, limiteTotalSelados: null,
          exigeConcentracao: true,
          perderConcentracao: "cancelaEFalhaSelamento" },
        interiorDoPote: "definidoPeloMestre",
        reverterSelamento: { acao: "completa",
          retira: "quantosEQuaisAlvosSeladosQuiser" } },
      kohakuNoJouhei: { arma: false, usarArma: false,
        uso: "ferramentaDePlotDoNarrador",
        sela: "mesmoAmbienteENomeDoAlvoDitoPeloPortador" } } };
}

/** Kuchiyose: Rashoumon (H2 Cap. IV p. 140–142): aptidão comum,
 * não segue o poder Kuchiyose — leitura; executor segue como está. */
export function planoRashoumon({ atributo = 0, nivel = 1,
  portoes = 1 } = {}) {
  const atr = Math.max(0, Math.floor(Number(atributo) || 0));
  const nv = Math.min(3, Math.max(1, Math.floor(Number(nivel) || 1)));
  const maxPortoes = nv === 3 ? 5 : nv === 2 ? 3 : 1;
  const qtd = Math.min(maxPortoes,
    Math.max(1, Math.floor(Number(portoes) || 1)));
  const durezaTotal = atr + (nv === 3 ? 3 : nv === 2 ? 2 : 0);
  return { base: { preRequisito: "espiritoOuInteligencia8",
      aptidaoComum: true, segueRegrasKuchiyose: false,
      acao: "movimento", alcanceMetros: 5 + atr,
      paredeLarguraEAlturaMetros: atr / 2, duracao: "continua",
      custoChakra: atr / 2,
      precisaEspacoEntreUsuarioEInimigo: true,
      defesa: { teste: "lm", bonusPrecisao: 2,
        custoPagoAntesDoTeste: true },
      destruida: "protegidosSofremDiferencaAposDureza",
      permaneceAte: "fimDaCena",
      abrirFecharFace: { acao: "livre", vezesPorRodada: 1 } },
    durezaTotal, maxPortoes,
    nivel2: { preRequisito: "espiritoOuInteligencia12",
      bonusDureza: 2, maxPortoes: 3,
      invocarTodosAcao: "movimento",
      formacaoTrianguloEscapaSoPorCima: true,
      durezaPorPortao: durezaTotal / qtd,
      defesaContraCDParaAprisionaveis: true,
      umPortaoAcao: "parcial" },
    nivel3: { preRequisito: "espiritoOuInteligencia18",
      bonusDureza: 3, acumulaComNivel2: false, maxPortoes: 5,
      portoesRecebemDanoNaDureza: false,
      naoDestruiu: "danoIgnoradoDurezaSeMantem",
      invocarTodosAcao: "movimento",
      disposicao: "qualquerQueUsuarioDesejar",
      durezaPorPortao: durezaTotal / qtd,
      defesaContraCDParaAprisionaveis: true,
      umPortaoAcao: "parcial" } };
}

/** Poderes das Bijuus p/ não-Jinchuuriki (GAS p. 100–107): os 5
 * poderes em conta fechada de leitura; executor segue como está. */
export function planoPoderesBijuuGas({ espirito = 0, nivel = 1,
  custoTecnicaAnulada = 0, difPadrao = 0 } = {}) {
  const esp = Math.max(0, Math.floor(Number(espirito) || 0));
  const nv = Math.max(1, Math.floor(Number(nivel) || 1));
  return { base: { paraNaoJinchuuriki: true, preRequisitoEspirito: 4,
      genialidadeAptidoes: ["talentoNaturalSoNinpou", "tecnicaAvancada",
        "capacidade", "controlePerfeito", "instintoDeBatalha"],
      limiteEspeciais: { aoiKaton: 2, sanbiSuiton: 1, yonbiYouton: 1,
        gobiFutton: 1, rokubiSuiton: 1 } },
    aoiKaton: { funcionaComo: "katon", desvantagemContraSuiton: false,
      dominioDoFogoGratisUsandoNivel: 5,
      tecnicasDependentesDeJinchuuriki: false,
      nekozume: { nivelMin: 4, acao: "parcial", duracao: "sustentada",
        custoChakra: 4, selosDeMao: false,
        danoArma: danoArmaNekozume(nv), bonusDanoMeioEspirito: esp / 2,
        tipoDano: "corte",
        criticoAprimoradoGratisComPreRequisitos: true,
        armaEspecialManobrasExcetoLongasOuPesadas: true,
        contaComoParaPreRequisitos: ["guerreiro", "lutador", "especialista"],
        ambidestria: false } },
    sanbiSuiton: { funcionaComo: "suiton", aptidoesTecnicaSuiton: true,
      sangosho: { nivelMin: 4, acao: "padrao", alcance: "toque",
        dano: null, condicoes: ["lento", "debilitado"],
        duracaoCondicoes: "restoDaCena",
        testeLibertar: { atributo: "forca", dif: difEscapeSangoshou(nv),
          aPartirDoTurno: 2, momento: "inicioDoTurno" },
        corais: { absorcao: absorcaoCorais(), dureza: durezaCorais(nv) },
        evolucaoNv6: "impedido", evolucaoNv10:
          "indefesoSeNaoLivrarAteFimDoSegundoTurno" },
      espelhoDAgua: { nivelMin: 5, acao: "padrao",
        duracao: "instantanea", manobra: "anularTecnica",
        anula: ["corpoACorpo", "toque", "projetil", "areaEmLinha"],
        qualquerNivelOuDano: true,
        custoChakra: custoEspelhoAgua(custoTecnicaAnulada) } },
    yonbiYouton: { base: { trataComo: "ninpou",
        alcanceMetros: alcanceYouton(esp),
        tamanhoMaximoMetros: tamanhoYouton(esp), danoAdicional: 2,
        desvantagemContra: "suiton", nivelGratis: { doton: 1, katon: 1 },
        canhaoDotonKatonUsaNivelYouton: true,
        elementosPermitidos: ["youton", "doton", "katon"],
        efeitosPermitidos: ["canhao", "orbe", "flechas", "coluna",
          "soproDestrutivo", "raio", "energizarSoPunho", "missil",
          "ondaExplosiva", "ricochete", "tremorDoton"] },
      mantoDeLava: { nivelMin: 5, preRequisito: "energizar",
        acao: "movimento", duracao: "sustentada",
        queimadura: { dano: "comumDoPoder", grau: 1,
          naoAplicaSeJaSofreuDanoNaAcao: true },
        ataqueCorporal: { opcoes: ["energizarYouton", "danoComumDoPoder"],
          custoChakra: nv },
        bloquearComArmaComum: "falhaAutomaticaEDestroiArma",
        bloquearComMaosNuas: "falhaAutomatica",
        danoIndireto: { gatilho: "defendeuEsquivaOuAnteciparComSucesso",
          teste: { atributo: "vigor",
            dif: Math.floor(Number(difPadrao) || 0) - 2 },
          ataqueMultiplo: "umaVezSoSeErrarTodos", grau: 1,
          evolucaoNv8Grau: 2 },
        areaSuitonCancela: true },
      vulcao: { nivelMin: 10, acao: "completa", focos: 6,
        diametroFocoMetros: 10, segue: "meteorosKatonLB108",
        tremorNv4Junto: { acao: "livre", pagaCustoChakra: true },
        testesAcerto: 1, defesasDoAlvo: 2 } },
    gobiFutton: { segueNinpou: false,
      elementosPermitidos: ["futton", "suiton", "katon"],
      vaporRequer: "armaduraAVapor",
      ebulicao: { nivelMin: 2, acao: "padrao",
        area: "meiaEsferaOuCirculo2m", duracao: "instantanea",
        custoChakra: nv, nivelUsadoMin: nivelMinimoEbulicao(false),
        nivelUsadoMax: nv, testeAcerto: false,
        evitar: { atributos: ["agilidade", "prontidao"],
          dif: difEbulicao(nv, false),
          impedidoOuSemDeslocamentoNaoTesta: true },
        danoBase: danoBaseEbulicao(nv, false), dadosGrau: 2,
        ebulicao2: { requerNivel: 4, bonusDif: 1, bonusDanoBase: 2,
          nivelUsadoMin: nivelMinimoEbulicao(true) } },
      aceleracaoVapor: { nivelMin: 5, acao: "parcial",
        duracao: "sustentada", custoChakra: 3,
        penalidadeArmaduraPesada: false, acelerado: true,
        evolucaoNv8BonusAgilidade: bonusAgiAceleracaoVapor(nv) },
      forcaVapor: { nivelMin: 5, acao: "parcial", duracao: "sustentada",
        custoChakra: custoForcaVapor(5), bonusForca: bonusForcaVapor(5),
        aplicaEm: ["testesAtributo", "danoDesarmado"],
        juntoComAceleracaoAcao: "livrePagandoCustos",
        evolucoes: { nv7: { bonusForca: bonusForcaVapor(7),
            custoChakra: custoForcaVapor(7) },
          nv9: { bonusForca: bonusForcaVapor(9),
            custoChakra: custoForcaVapor(9) },
          nv10: { bonusForca: bonusForcaVapor(10),
            custoChakra: custoForcaVapor(10) } } } },
    rokubiSuiton: { funcionaComo: "suiton",
      tecnicasDeBolhas: { requer: "sopradorDeBolhas", selosDeMao: false,
        alvoDeImpedirSelos: false, podeSerDesarmado: true,
        bonusDano: 1, bonusDifResistencia: 1, dominioDaAgua: false,
        criacaoLivreEComunsComoBolhas: true },
      bolhaDeTinta: { nivelMin: 2, acao: "padrao", alvos: 1,
        dano: "comumDoPoder", cegoTurnos: 1,
        segundaVezNaCenaSucessoAutomaticoDoAlvo: true,
        evolucaoNv5: { maxAlvos: Math.floor(nv / 2),
          distanciaMaximaEntreAlvosMetros: 4 } },
      soproAcido: { nivelMin: 4, acao: "padrao", area: "cone",
        dano: "comumDoPoder", segue: "soproDestrutivoComEvolucoes" },
      bolhaSufocante: { nivelMin: 5, acao: "padrao", alcance: "toque",
        area: "circulo", duracao: "continua",
        sufocamentoDanoFixo: "danoComumDoPoder",
        libertar: "causarQualquerDanoABolhaDurezaComum" },
      bolhaFlutuante: { nivelMin: 7, preRequisito: "barreira6",
        acao: "completa", duracao: "concentracao", custoChakra: 3,
        maxPessoas: 2, periciaVooTemporaria: esp,
        deslocamentoMetros: deslocamentoBolhaFlutuante(nv),
        dureza: "dobroDoPadrao", atacarDeDentroDestroi: true,
        impedidoNaoCai: true, destruidaCai: true } } };
}

/** v3.76.0 (Onda 67, lote 57) — Venefício (GAS p. 73–76, revisão
 * prevalece): contas fechadas de leitura; dose/veneno específico
 * segue item da mesa, executor não muda. Dif de testes da
 * categoria = base + ½ Venefício (Especial = Dif Dokujutsu). */
export function planoVeneficioGas({ veneficio = 0, categoria = 0 } = {}) {
  const ven = Math.max(0, Math.floor(Number(veneficio) || 0));
  const categorias = [
    { categoria: 0, preRequisitoVeneficio: 4, difFabricacao: 12, difTestesBase: 9 },
    { categoria: 1, preRequisitoVeneficio: 6, difFabricacao: 14, difTestesBase: 10 },
    { categoria: 2, preRequisitoVeneficio: 8, difFabricacao: 16, difTestesBase: 11 },
    { categoria: 3, preRequisitoVeneficio: 10, difFabricacao: 18, difTestesBase: 12 },
    { categoria: 4, preRequisitoVeneficio: 12, difFabricacao: 20, difTestesBase: 13 },
    { categoria: 5, preRequisitoVeneficio: 14, difFabricacao: 22, difTestesBase: 14 },
    { categoria: 6, preRequisitoVeneficio: 16, difFabricacao: 24, difTestesBase: 15 },
    { categoria: "especial", preRequisitoVeneficio: 20, difFabricacao: 30, difTestesBase: "difDokujutsu" }];
  const cat = categorias.find((c) => c.categoria === categoria)
    ?? categorias[0];
  return { base: { preRequisito: "quimico",
      reconhecer: { acao: "padrao", dif: "doVeneno",
        parcial: { acao: "parcial", precisao: -3 },
        falhaMargemMenorQue2: "sabeQueEVenenoSemEfeitos",
        laboratorioSimulaDados: 2, repetirNaCena: false } },
    fabricar: { idealSimulaDados: 2, idealTeste: false, minutos: 10,
      maxCompartimentos: 1, dosesPorCompartimento: 15,
      difFabricacao: cat.difFabricacao, adversoBonusDif: 4,
      bombasFumacaPorCompartimento: 6 },
    antidoto: { acao: "parcial", efeitoAposRodadas: 1,
      momento: "inicioProximoTurnoDeQuemAdministrou",
      soVenenoEspecifico: true, removePenalidades: true,
      fatigadoDaProximaCenaAte: "dormirOuTratamentoMedico" },
    contagio: { ingestao: { inicio: "10minutos" },
      inalacao: { inicioTurnos: 4,
        prenderRespiracao: { pericia: "cienciaNatural", acao: "livre",
          veneficioTreinadoSucessoAutomatico: true,
          depoisTesteSufocamentoInicioTurnos: true } },
      toque: { inicioTurnos: 3, exigeAtaqueComSucessoEDano: true,
        identificar: { pericia: "cienciaNatural", acao: "livre",
          veneficioTreinadoSucessoAutomatico: true } },
      correnteSanguinea: { inicio: "imediato", grauMinimoGolpe: 3 } },
    resistencia: { atributo: "vigor",
      momento: "inicioDeCadaTurnoDaVitima",
      difTestes: typeof cat.difTestesBase === "number"
        ? cat.difTestesBase + ven / 2 : cat.difTestesBase,
      efeitosComecamNaPrimeiraFalha: true, sucessosParaEncerrar: 3,
      regraTresSucessosCategoria7: false,
      retornoAposEncerrar: "aposFimDaCena",
      reexposicao: { acao: "livre", falhaPerdeUmSucesso: true,
        sucessoNaoContaParaTres: true },
      penalidadesAfetamResistencia: false },
    bombaFumacaVenenosa: { soInalacao: true,
      identificar: { pericia: "cienciasNaturais", acao: "reacao",
        dif: "igualResistencia", veneficioTreinadoSemTeste: true },
      prenderRespiracaoAcao: "livre", depoisVigorSufocamento: "LB278" },
    armaVenenosa: { correnteSanguineaTipos: ["corte", "perfuracao"],
      toqueTiposExtra: ["contusao", "manoplas"],
      dosesPorArmaOuCompartimentoProjeteis: 1, prepararMinutos: 1,
      concentracaoTotal: true, duracaoMeses: 1,
      energizarDestroiExcetoDokujutsu: true },
    categorias,
    mistura: { misturarDiferentes: false, duasBombasDiferentes: false,
      misturaSemEfeito: true, umVenenoPorPessoa: true,
      maiorCategoriaVence: true, mesmaCategoria: "umDadoDecide" } };
}

/** Espelho d'Água (GAS p. 101–102): custo = técnica anulada, mín. 3. */
export function planoEspelhoAgua(custoTecnicaAnulada) {
  return { custoChakra: Math.max(3,
    Math.floor(Number(custoTecnicaAnulada) || 0)) };
}

/** Sufocamento (LB p. 278): Vigor por turno p/ prender a respiração;
 * cada falha causa o dano fixo do efeito (sem valor no efeito: = NC).
 * A Dif é do efeito que sufoca — sem Dif guardada, não rola (null).
 * Vit 0 = inconsciente e continua sofrendo até a morte. */
export function planoSufocamento({ danoFixo = null, nc = 0, dif = null } = {}) {
  const dano = Number.isFinite(Number(danoFixo)) && danoFixo !== null
    ? Math.max(0, Math.floor(Number(danoFixo)))
    : Math.max(0, Math.floor(Number(nc) || 0));
  return { teste: "vigor", dif: Number.isFinite(Number(dif)) && dif !== null
      ? Math.floor(Number(dif)) : null,
    danoFixo: dano, fonte: "LB p. 278" };
}

/** Catálogo comprável LB p. 140 (Tabela de Itens e Serviços):
 * preço/compartimentos transcritos; serviço não vira item na ficha
 * (só debita + card). Por km = quantidade é a distância. */
const _lb140 = (id, nome, preco, compartimentos, extra = {}) =>
  Object.freeze({ id, nome, preco, compartimentos, fonte: "LB p. 140", ...extra });
export const CATALOGO_ITENS_SERVICOS_LB140 = Object.freeze([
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
/** Dados de compra do catálogo LB140 p/ comprarItem (sem id: cria). */
export function dadosCompraCatalogo(id) {
  const item = CATALOGO_ITENS_SERVICOS_LB140.find((i) => i.id === id);
  if (!item) return null;
  return { name: item.nome, type: "equipamento", servico: !!item.servico,
    system: { descricao: `${item.nome} — ${item.preco} Ryos; compartimentos: ${item.compartimentos} (LB p. 140).`,
      tipo: item.servico ? "Serviço" : "Item geral", categoria: "Itens e Serviços",
      preco: item.preco, compartimentos: 0, fonte: item.fonte,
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
export function apresentacaoPdM({ modo = "completo", nc = 4, estilo = "" } = {}) {
  const m = ["completo", "simplificado", "capanga"].includes(modo) ? modo : "completo";
  const n = Math.max(0, Math.floor(Number(nc) || 0));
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
export function invocacaoSemPontos(nc) { return (Number(nc) || 0) < 4; }

/** Rolagem informativa respeita o seletor do núcleo (gm/blind/self);
 * valor desconhecido volta a público. Card transacional (proposta/
 * botão que outro clica) continua público por quem chama. */
export function modoMensagemInformativa(modoCore) {
  return ["public", "gm", "blind", "self", "ic"].includes(modoCore) ? modoCore : "public";
}

/** Picker de compêndio: filtra entradas do índice (sem carregar
 * documento) por livro/categoria/clã/NC máximo/texto. Entrada sem
 * nível (equipamento) passa no filtro de NC. */
export function filtrarIndiceCompendio(entradas = [], { livro = "", categoria = "",
  claId = "", ncMax = null, texto = "" } = {}) {
  const norm = (v) => String(v ?? "").trim().toLowerCase();
  return (entradas ?? []).filter((e) =>
    (!livro || norm(e.livro) === norm(livro))
    && (!categoria || norm(e.categoria) === norm(categoria))
    && (!claId || norm(e.claId) === norm(claId))
    && (ncMax === null || ncMax === undefined || !(Number(e.nivel) > 0) || Number(e.nivel) <= ncMax)
    && (!texto || norm(e.name).includes(norm(texto))));
}

/* ------------------------------------------------------------------
 * v3.19.0 (Onda 10) — clones, Kyoudo, técnicas de aptidão fechadas,
 * descritor de área e orçamento de DOM. Puro/testável; documents.mjs
 * guarda estado/cria ator-token-região. Só número do catálogo/livro;
 * arredondamento que o texto não declara não é inventado (fração
 * exata fica fração; divisão do Kage: maior fração com o usuário).
 * ------------------------------------------------------------------ */

/** Plano de criação de clones (LB p. 76–80). tipo: generico|kage|mizu|iwa. */
export function planoClone({ nivel = 1, tipo = "generico", quantidade = 1,
  ativos = 0, chakra = 0, vitalidade = 0, vitalidadeMax = 0,
  verdadeiro = false, perfeito = false, baika = false } = {}) {
  const q = Math.max(0, Math.floor(Number(quantidade) || 0));
  const maximo = perfeito ? 6 : verdadeiro ? 1 : (nivel >= 2 ? 6 : 2);
  const base = { maximo, quantidade: q, tipo,
    custoChakra: tipo === "kage" ? 0 : q,
    custoVitalidade: tipo === "kage" ? 3 * q : 0,
    clone: { vitalidade: tipo === "iwa" ? (Number(vitalidadeMax) || 0) / 5 : 1,
      chakra: 0, penalidadeTestes: perfeito ? 0 : -3,
      falhaHabilidadeCombate: nivel >= 2 && !perfeito,
      verdadeiro: !!verdadeiro, perfeito: !!perfeito },
    chakraUsuarioDepois: null };
  if (baika) return { ...base, ok: false,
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
export function estadoKyoudo({ nivel = 1, espirito = 0, iryou = 0 } = {}) {
  const esp = Number(espirito) || 0;
  return { nivel: nivel >= 2 ? 2 : 1,
    acaoAcumular: nivel >= 2 ? "movimento" : "parcial",
    danoBase: (nivel >= 2 ? esp : esp / 2) + (Number(iryou) || 0),
    custoChakra: esp / 2, difAcrobacia: 9 + esp,
    fonte: "LB p. 80–81" };
}

/**
 * Técnicas de aptidão com conta fechada no catálogo (antes só card
 * genérico): Fascinar (LB p. 80), Oiroke (GAS p. 43), Encantar
 * (GAS p. 41–43), Miragem (LB p. 82), Trabalho Duro (LB p. 83–84).
 * Atitude/atração/conteúdo da ilusão continuam da mesa.
 */
export function planoTecnicaAptidao(id, { inteligencia = 0, ncAlvo = 0,
  disfarce = 0, emCombate = false, categoriaTamanho = 1, opcao = "" } = {}) {
  const int = Number(inteligencia) || 0;
  switch (id) {
    case "fascinar":
      return { ok: true, id, custoChakra: 3, dif: 6 + int, teste: "Inteligência",
        alcanceMaximo: 5, fonte: "LB p. 80",
        nota: "Alvo fascinado pelo restante da cena; mesmo alvo no máximo 1×/cena por esta aptidão; dano quebra." };
    case "oirokeNoJutsu":
      return { ok: true, id, custoChakra: 3,
        dif: 7 + (Number(ncAlvo) || 0) / 2 + (Number(disfarce) || 0) / 2,
        teste: "Inteligência", fonte: "GAS p. 43",
        nota: "Só se o alvo sentir atração pelo gênero escolhido (mesa); sustentando, usuário desprevenido." };
    case "encantar":
      return { ok: true, id, custoChakra: 3,
        dif: 6 + int - (emCombate ? 6 : 0), teste: "Inteligência",
        fonte: "GAS p. 41–43",
        nota: "Atitude muda 1 estágio; em combate Dif −6. Com Magen/Encanto Profundo ver texto (custo/Dif próprios)." };
    case "miragem": {
      const cat = Math.max(1, Math.floor(Number(categoriaTamanho) || 1));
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
      const opcoes = { deslocamento: { seletor: "deslocamento", valor: 5 },
        precisaoAtaque: { seletor: "precisaoAtaque", valor: 1 },
        precisaoDefesa: { seletor: "precisaoDefesa", valor: 1 },
        danoBase: { seletor: "danoBase", valor: 1 },
        dificuldadeResistenciaTecnicas:
          { seletor: "dificuldadeResistenciaTecnicas", valor: 1 } };
      const m = opcoes[opcao];
      return m ? { ok: true, id, custoChakra: 0, modificador: { ...m, opcao },
          fonte: "LB p. 83–84",
          nota: "Uma bonificação por turno, até o início do próximo turno." }
        : { ok: false, id, fonte: "LB p. 83–84",
            motivo: `Trabalho Duro: opção "${opcao}" não consta (LB p. 83–84).` };
    }
    default:
      return { ok: false, id, motivo: `Técnica de aptidão sem conta fechada catalogada: ${id}.` };
  }
}

/**
 * Descritor estruturado de área de efeito comum (LB p. 86–88, 94):
 * forma fechada + tamanho em metros a partir do texto catalogado.
 * Sem forma no livro/catálogo => null (nenhuma região, nunca chutar).
 * Tamanho padrão do Ninpou = 1 m/Espírito (LB p. 94); dobro/triplo e
 * fórmulas fixas vêm do alvo catalogado de cada efeito.
 */
const AREAS_EFEITO = Object.freeze({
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
export function descritorAreaEfeito(efeitoId, { espirito = 0,
  inteligencia = 0, nivelUsado = null } = {}) {
  const a = AREAS_EFEITO[efeitoId];
  if (!a) return null;
  const esp = Math.max(0, Number(espirito) || 0);
  const int = Math.max(0, Number(inteligencia) || 0);
  let tamanho = null;
  switch (a.tamanho) {
    case "padrao": tamanho = esp; break;
    case "dobro": tamanho = 2 * esp; break;
    case "triplo": tamanho = 3 * esp; break;
    case "fixo2": tamanho = (nivelUsado ?? 0) >= (a.nivelDobroPadrao ?? 99) ? esp : 2; break;
    case "fixo5": tamanho = 5; break;
    case "30+3esp": tamanho = 30 + 3 * esp; break;
    case "0,5int": tamanho = int / 2; break;
    case "1int": tamanho = int; break;
  }
  const circular = ["circulo", "cilindro"].includes(a.forma);
  return { efeitoId, forma: a.forma, tamanho,
    diametro: circular ? tamanho : null,
    comprimento: circular ? null : tamanho,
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
export function shapeRegiaoArea(descritor, { x = 0, y = 0,
  pixelsPorMetro = 50, direcaoGraus = 0 } = {}) {
  if (!descritor) return null;
  const ppm = Math.max(1, Number(pixelsPorMetro) || 50);
  if (["circulo", "cilindro"].includes(descritor.forma))
    return { type: "circle", x, y, radius: (descritor.diametro / 2) * ppm };
  if (descritor.forma === "cone")
    return { type: "cone", x, y, radius: descritor.comprimento * ppm,
      angle: 2 * Math.atan(0.5) * 180 / Math.PI, rotation: direcaoGraus,
      _notaAngulo: "derivado largura=comprimento (LB p. 87); ângulo não consta" };
  // linha (largura 1m, LB p. 88) e onda (largura = tamanho)
  return { type: "line", x, y, length: descritor.comprimento * ppm,
    width: (descritor.largura ?? 1) * ppm, rotation: direcaoGraus };
}

/** Orçamento de DOM por aba/carta (referência mestra: aba ≤ ~600 nós). */
export function avaliarOrcamentoDom(contagens = {}, teto = 600) {
  const partes = Object.entries(contagens ?? {}).map(([nome, nos]) =>
    ({ nome, nos: Math.max(0, Math.floor(Number(nos) || 0)),
       ok: (Number(nos) || 0) <= teto }));
  return { teto, partes, ok: partes.every((p) => p.ok),
    total: partes.reduce((s, p) => s + p.nos, 0) };
}
