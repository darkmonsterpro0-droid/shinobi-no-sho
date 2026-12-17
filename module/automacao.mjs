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
  tiersEfeitoComum, escaparHtmlChat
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
  const fechado = (a.bonus?.length > 0) || superficie === "modo"
    || (superficie === "acao" && USO_DIRETO.has(a.id));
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
      executor: typeof b.custoChakra === "number" ? "fechado" : "assistido",
      contextoMesa: true, foraDoHud: FORA_DO_HUD[b.id] ?? null,
      fonte: "LB p. 123–125", nota: b.nota ?? ""
    }));
  }
  return out;
}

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
    modificadores: [],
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
