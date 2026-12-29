/** automacao.mjs — descritor normalizado dos catálogos. Id estável,
 * nunca nome; exceção só dado com fonte. Custo null = não consta.
 * Sem snapshot: lê catálogo central. Puro/testável. */
import {
  APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, APTIDOES_KUGUTSU, APTIDOES_SAMURAI,
  APTIDOES_SELOS_SAMURAI, GENIALIDADE_APTIDOES, PODERES_COMUNS, PODERES_BIJUU,
  JUTSUS_BASICOS, EFEITOS_HIJUTSU, EFEITOS_CLA, HIJUTSU_DETALHES, CLAS,
  MODOS, MODOS_MANOBRA_DETALHES, USOS_DIRETOS_APTIDAO, grupoDoModo,
  tiersEfeitoComum, escaparHtmlChat, aptidaoPorNome, efeitoRestritoPorNome, ESPECIES_KUCHIYOSE, DISPOSITIVOS_KUGUTSU, VENENOS_GAS, NINPOU_NOVOS_POR_ORIGEM,
  CUSTO_FORMULA_EFEITO_RESTRITO, formulaCustoEfeitoRestrito, resolverCustoFormulaRestrito, armaTabelaPorId,
  custoVisaoEfeitoRestrito,
  CUSTO_ATRAIR_BANSHO, limitarPenalidade,
  // R27: fonte única dos números das manobras (LB pp.261–268).
  limiteAtrasarIniciativa, difFintar, acaoFintar, bonusPosturaEsquiva,
  penalidadePosturaDefensiva, bonusPosturaAntecipar, validarAnularTecnica,
  danoBaseLancarProjetil, penalidadeAlcance, ajusteManobraEspecial,
  distanciaDesarme, distanciaEmpurrar,
  // R28: fonte única da tabela de tamanhos (LB pp.271-272).
  tamanhoPorId, indiceTamanho, ajustesTamanho, ajusteAtaquePorTamanho,
  bonusDefesaManobraEspecialTamanho,
  podeBloquear, deslocamentoComTamanho, podeAtacarTodosImenso,
  // R29: fonte única camuflagem/dureza/condições (LB pp.273-278).
  CAMUFLAGEM_LB, danoComDureza, condicaoPorId, CONDICAO_MAIS_GRAVE_LB,
  // R30: estilos do PdM simplificado + Limite de Poder (LB p.281).
  ESTILOS_PDM_LB, limitePoderPericia,
  // R33: fonte única das exclusivas Bijuu H1 pp.30-41.
  durezaArmaduraAreia, difEscapeSangoshou, durezaCorais,
  alcanceYouton, tamanhoYouton, difTsunoori,
  // R34: fonte única Gobi→Kyuubi H1 pp.42-52.
  difEbulicao, danoBaseEbulicao, bonusForcaVapor, custoForcaVapor,
  bonusAgiAceleracaoVapor, danoCorrosaoLesma, deslocamentoBolhaFlutuante,
  // R35: Jiton H1 pp.53-54 (Sabaku derivado + Areia Selada).
  efeitosDeHijutsu, planoAreiaSelada,
  // R39: fonte unica das contas Samurai (H1 pp.75-79).
  alcanceCorteChakra, custoCorteChakra, danoBaseCorteRapido,
  danoBaseCorteChakra, danoFinalMeioGrau, ARMADURA_BATALHA_SAMURAI,
  // Decisão 6: custo da invocação do Ryousei pela fonte única
  // do Kuchiyose (LB p.224-225), sem fórmula nova.
  custoChakraKuchiyose, ncMaximoKuchiyose
} from "./config.mjs";
import { ACOES_CANONICAS, validarRegistroAcoes, validarTiposHijutsu, EXCECOES_HIJUTSU as EXCECOES_HIJUTSU_REGISTRO } from "./registro.mjs";
import { APTIDOES_AUSENTES } from "./catalogo-aptidoes-completo.mjs";
// Restritos consequência 2026-12-26: régua do descritor (lote 0).
import { CONSEQUENCIA_RESTRITA_COMPLETA, PASSIVA_APLICADA_IDS, PASSIVA_CONSUMIDA_IDS, PASSIVA_EXECUTAVEL_IDS,
  RESTRITO_JA_COMPLETO } from "./restritos-consequencia.mjs";
export { planoConsequenciaRestrito, planoBuffRestrito,
  ajustarConsequenciaPorImunidades,
  CONSEQUENCIA_RESTRITA_COMPLETA, CONSEQUENCIA_RESTRITA_PARCIAL }
  from "./restritos-consequencia.mjs";
// v3.77.334 — Armas Especiais H1 + Jinchuuriki (módulo puro próprio).
export { planoArmaEspecialH1, transicaoArmaEspecialH1, planoJinchuurikiH1, contadorJinchuurikiNaAtivacao, custoPontosSaudeKujaku, planoDescansoTendo, planoBijuuSolta } from "./arma-especial-h1.mjs";
// GAS onda 2 (2026-12-26): Senjutsu recargas/Desastre/venenos/Acelerada.
export { planoAtaqueKongounyoi, criticoAprimoradoVale, danoParMedianoIgual, ARMAS_ACUIDADE_GAS, especieManobraSemLutador, planoDesastreTick, bonusDominioMecanico } from "./gas-faltantes.mjs";
export { planoRecargaSenjutsu, transicaoRecargaSenjutsu, chakraSenjutsuMaximo, planoTravaDesastre, planoTecnicaAceleradaUso, penalidadesVeneno, penalidadeVenenoContexto, PENALIDADES_VENENO_GAS, condicaoVenenoGas, planoDeslocamentoVacuo, consequenciaProjetar, compararPurificar, planoFlutuar, planoEnergizarGas, planoInflamavelGas, planoOndaExplosivaGas } from "./gas-onda2.mjs";
// R7: tamanho comum por poder (LB pp.94-111) é fonte única em
// lb-onda2; descritor de área multiplica ESTA base, não o Esp cru.
import { tamanhoComumPoderLB, transicaoDurezaImaginaria } from "./lb-onda2.mjs";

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
  // Dúvida 14 (Ricardo, 2026-12-26): Hell Stab = Parcial
  // (preparar), como Lâmina de Raios Nv 5 (LB p. 109), pela
  // remissão do texto H1 p. 63–64 ("mesmo funcionamento").
  hellStab: { categoriaAcao: "parcial", nota: "Parcial (preparar), como Lâmina de Raios Nv 5 (LB p. 109; remissão H1 p. 63–64; dúvida 14, Ricardo 2026-12-26); Nv 7/9 evolui igual.", fonte: "H1 p. 63–64; LB p. 109" },
  tendoRepelir: { superficie: "reacao", categoriaAcao: "reacao", fonte: "H1 p. 72 (reação defensiva)" },
  tendoAtrair: { categoriaAcao: "parcial", fonte: "H1 p. 73 (atrair objetos: ação parcial)" },
  gedoReanimacao: { superficie: "controle", nota: "Sem custo de ativação (dúvida 13, Ricardo 2026-12-26): controle contínuo, os corpos pagam os próprios custos; cadáveres/concentração são da cena/mesa (H1 p. 73–74).", fonte: "H1 p. 73–74 (aptidão/container de cadáveres)" },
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
  "samurai:desarmeAgressivo": { superficie: "passiva", fonte: "LB p. 70; H1 p. 76 (remissão do Espadachim)" },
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
  ilusaoMusical: { superficie: "controle", nota: "Modificador armado (META_CONTROLE): emanação 5+Arte, Dif com Arte −1, sem Técnica Acelerada/meta junto (GAS p. 36-37).", fonte: "GAS p. 36-37" },
  hengePerfeito: { superficie: "acao", categoriaAcao: "parcial", nota: "Uso ativo: parcial, 1 chakra, Dif 9+Disfarce p/ perceber (GAS p. 36).", fonte: "GAS p. 36" },
  kaiPerfeito: { nota: "Uso no fluxo do Kai (reação ao genjutsu); custo = o do genjutsu cancelado — sem botão próprio.", fonte: "LB p. 124" },
  ningendo: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo — consequência é da mesa.", fonte: "H1 p. 72" },
  kongouFuusa: { superficie: "acao", categoriaAcao: "padrao", nota: "Padrão, 7 chakra, sem selos (LB p.195); subação Ataque/Capturar/Barreira e alvo são da mesa.", fonte: "LB p. 195-196" },
  olhoDeAranha: { superficie: "acao", categoriaAcao: "parcial", nota: "Ativar/manter parcial, 1 chakra (H2 p. 34).", fonte: "H2 p. 34" },
  arsenalCompleto: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo.", fonte: "H2 p. 23" },
  cristalizacao: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo — estado no alvo é da mesa.", fonte: "H2 p. 124" },
  // v3.77.341: ativação de custo fechado, categoria não consta.
  kujakuMyohoSaimin: { superficie: "acao", nota: "Ativação 3 chakra + 1 Ponto de Saúde debitados; categoria não consta (como Êxtase, LB p. 235) — alvo da mesa.", fonte: "H2 p. 17" },
  ilusoesAvancadas: { superficie: "acao", nota: "Uso de hipnose 5 chakra debitado; categoria não consta única: varia por uso (padrão/1 rodada) — mesa confere.", fonte: "H2 p. 105-106" },
  fissao: { superficie: "acao", nota: "Ativação 12 de Vitalidade debitada; categoria não consta — duplicata/cena da mesa.", fonte: "H2 p. 72-73" },
  cristalGuiado: { superficie: "acao", nota: "Uso ativo com custo fechado; categoria não consta no catálogo.", fonte: "H2 p. 124" },
  monstroDeAgua: { nota: "Fechado com mesa: tamanho Enorme e dano Espírito+3 são do sistema; custo não consta (não cobra) e fundir-se com água existente é da mesa (H1 p. 13).", fonte: "H1 p. 13" },
  // v3.77.323 — lote 4 parte 1: assistido honesto (planoLote4H1H2
  // calcula dano/Dif/alcance e sub-acoes; custo/alvo da mesa).
  julgamento: { nota: "Custo = nível usado (LB p. 86); dano fixo/Dif calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H1 p. 59).", fonte: "H1 p. 59" },
  cargaDeLava: { nota: "Custo = nível usado (LB p. 86); cargas/Dif calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 110).", fonte: "H2 p. 110" },
  ondaQueimante: { nota: "Custo = nível usado (LB p. 86); dano/Dif calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 110–111).", fonte: "H2 p. 110–111" },
  petrificacao: { nota: "Custo = nível usado (LB p. 86); Dif/dureza calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 111).", fonte: "H2 p. 111" },
  soproConcentrado: { nota: "Fechado c/ mesa: custo nível usado (LB p. 86), metade é variante Nv 7 (H2 p. 112); alvo da mesa.", fonte: "H2 p. 112" },
  neblinaAcida: { nota: "Custo = nível usado (LB p. 86); área/Dif calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 112–113).", fonte: "H2 p. 112–113" },
  feixeDeLuz: { nota: "Custo = nível usado (LB p. 86); dano/Dif calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 116–117).", fonte: "H2 p. 116–117" },
  nuvemTempestuosa: { nota: "Custo = nível usado (LB p. 86); área/Raios calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 117–118).", fonte: "H2 p. 117–118" },
  circoDeLaser: { nota: "Custo = nível usado (LB p. 86); lasers/Dif calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 117–118).", fonte: "H2 p. 117–118" },
  prisaoCristalina: { nota: "Custo = nível usado (LB p. 86); Dif/alvos calculados no card, consequência no botão Aplicar efeito (marcados T), acerto/defesa da mesa (H2 p. 125).", fonte: "H2 p. 125" },
  aprimorarTecnica: { nota: "Assistido: custo não consta no bloco (H2 p. 125); dureza dos pilares calculada no card, aliados da mesa.", fonte: "H2 p. 125" },
  labirinto: { nota: "Assistido: custo não consta no bloco (H2 p. 126); dureza/Dif calculados no card, arquitetura da mesa.", fonte: "H2 p. 126" },
  ouroReluzente: { nota: "Custo = nível usado (LB p. 86, dúvida 13 Ricardo 2026-12-26); resistência→ofuscado no botão Aplicar efeito (marcados T, Dif cheia — R1: redução só se o texto mandar), bomba/área da cena (H2 p. 66–67).", fonte: "H2 p. 66–67" },
  areiaDeFerroVenenosa: { nota: "Assistido: custo não consta no bloco (H2 p. 69); doses/tempos no card, veneno da mesa.", fonte: "H2 p. 69" }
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
});

/** Remissões/duplicidades conhecidas: um descritor só, exceção nomeada. */
export const EXCECOES_COBERTURA = congelar([
  { id: "magen-container", fonte: "LB p. 233; auditoria-50/poderes-hijutsus-clas.md §3",
    nota: "Magen é poder comum; container de hijutsu não é duplicado." },
  { id: "desarmeAgressivo-samurai", fonte: "LB p. 70; H1 p. 76",
    nota: "Samurai concede a aptidão comum; efeito restrito é remissão passiva, modo vive na aptidão comum." },
  { id: "maximizar-duas-origens", fonte: "LB p. 175; auditoria-50/aptidoes.md §1",
    nota: "Maximizar existe em Tensai e Clã Senju: dois descritores, snsId qualificado pela origem." },
  { id: "nekozume-bijuu", fonte: "GAS p. 100",
    nota: "Nekozume está em PODERES_BIJUU e EFEITOS_HIJUTSU (aoiKaton): um descritor só." },
  { id: "remissoes-origem", fonte: "H1 p. 8; H2 p. 16, 43, 124",
    nota: "Chakra Expandido (Hoshigaki/Hoshigakure), Regeneração (Jashin), Congelamento (Shouton) e Maximizar (Jinton) remetem ao item existente; gate aceita a segunda origem desde v3.77.334." },
  { id: "senjutsu-item-modo", fonte: "GAS p. 16–20; auditoria-50/aptidoes.md §5",
    nota: "Senjutsu Nível 1/2/3 entram como item de compra; o uso continua no Modo Eremita, sem duplicar modo." },
  { id: "sarutobi-vazio", fonte: "LB p. 173",
    nota: "Clã Sarutobi sem poder/aptidão própria no livro; container de controle assistido, a confirmar com Ricardo." }
]);

const MODOS_POR_ID = new Map(MODOS.map((m) => [m.id, m]));
const MANOBRA_POR_ID = new Map(MODOS_MANOBRA_DETALHES.map((m) => [m.id, m]));
const USO_DIRETO = new Set(USOS_DIRETOS_APTIDAO);
const CONSEQUENCIA_GAS_NOMINAL = new Set([
  "ilusaoMusical", "kawarimiPerfeito", "mestreDaCriacao",
  "dominioMecanico", "raitonKageBunshin", "agarrarAgressivo",
  "imobilizacao"]);

/** Lote LB 2026-12-27 — reclassificação nominal do registro manual
 * (REGISTRO-AUTOMACOES-COMPLETAS-LB): executor+consequência já em
 * produção, descritor defasado não rebaixa p/ débito/assistido.
 * Só núcleo completo do registro; parcial segue débito. */
const CONSEQUENCIA_LB_NOMINAL = new Set([
  // aptidões (ondas 1-2 do registro)
  "duroDeMatar","periciaInata","perito","tecnicaEficiente","tecnicaPoderosa",
  "ataqueGiratorio","ataqueMultiplo","ataquePoderoso","bloquearArma",
  "chuteGiratorio","contragolpe","derrubarAgressivo","desarmeAgressivo",
  "rasteira","socoGancho","bloqueioAmbidestro","combateDefensivo","intuicao",
  "mobilidade","reflexos","dePe","chuteInverso","socoAgarrado","voadora",
  "ataqueProgressivo","ataqueAtordoante","potencializar","tecnicaElevada",
  "tecnicaAcelerada","engenheiro","ninjaMedico","lutarAsCegas","rolamento",
  "ilusaoFluida","capacidade","controlePerfeito",
  // efeitos comuns completos (registro 43+Adormecer)
  "canhao","orbe","raio","flechas","lanca","ricochete","missil",
  "laminaDeVento","meteoros","laminaDeRaios","chakraNoMesu","rasenganBasico",
  "rasenganCompleto","oodamaRasengan","iryouCura","shousen","inyuShoumetsu",
  "extase","amedrontar","confundir","fadigar","segurar","desequilibrar",
  "aliviamento","petrificar","paralisar","adoecer","atordoar","adormecer",
  "descarga","restringente","nuvem","tremor","algemar","prisaoDeAgua",
  "criarArma","energizar","peleDePedra","afiar","inflamavel","armaEletrica",
  "nevoa","imergir","anularSentido"]);
const FLUXO_FECHADO_APTIDAO = new Set(["desarmeAgressivo","ilusaoFluida","agarrarAgressivo",
  "imobilizacao","clone", "cloneVerdadeiro",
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
  "estrangular", // H2 p.96: estrangularAgarre aplica sufocamento Dif/dano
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
  // Lote A restantes: gates de compra consumidos em validarAptidoes.
  "talentoNatural", "tecnicaAvancada", "aprendizagemRapida", "corpoDeFios",
  "trespassar", "oportunistaNv2",
  // Auditoria Hijutsus: Izanagi/Izanami cobram 10 e guardam estado
  // em produção (H2 p. 11-13) — fechado-débito, consequência da mesa.
  "izanagi", "izanami"]);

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

/** v3.77.341: tabela mora no config (fonte única preview/
 * descritor/executor); reexport p/ compatibilidade. */
export const CUSTO_FORMULA_EFEITO = CUSTO_FORMULA_EFEITO_RESTRITO;

function custoBase({ acao = null, chakra = null, vitalidade = null, pk = null, pp = null, formula = null, subCustos = null, argilaFormula = null, visao = null } = {}) {
  // Onda 109: pp é compra, não uso — não marca custo conhecido.
  const conhecido = [chakra, vitalidade, pk, visao].some((v) => typeof v === "number") || !!formula
    || (Array.isArray(subCustos) && subCustos.length > 0);
  return congelar({ acao, chakra, vitalidade, pk, pp, formula, argilaFormula, visao,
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
    // Lote C consumo — fechamento honesto: "consequencia" = sistema
    // resolve sem mesa; "debito" = custo/rolagem/card fechados,
    // consequência de cena da mesa (180 restritos); "assistido".
    fechamento: d.executor !== "fechado" ? "assistido"
      : (d.contextoMesa ?? false) ? "debito" : "consequencia",
    limite: d.limite ?? null,
    duracao: d.duracao ?? null,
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
    custo: custoBase({ acao: categoriaAcao, chakra: typeof a.custoChakra === "number" ? a.custoChakra : null, pp: a.custoPP ?? null, formula: a.id === "rashoumon" ? "metadeEspOuIntEscolhido" // ½ Esp ou Int usado, escolha no diálogo (decisão 9, H2 p. 141); executor debita p/ cima (LB p. 27)
      : (a.custoChakraTexto && !/^\d+$/.test(a.custoChakraTexto.trim())) ? a.custoChakraTexto : null }),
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
    // Reclassificação nominal GAS 2026-12-27 (registro manual):
    // consequência aplicada sem a mesa decidir — contextoMesa
    // defasado do catálogo não rebaixa p/ débito.
    contextoMesa: CONSEQUENCIA_GAS_NOMINAL.has(a.id) || CONSEQUENCIA_LB_NOMINAL.has(a.id) ? false
      : !fechado || superficie === "modo" ? true : (a.contextoMesa ?? false),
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

/** v3.77.357 lote C — subações com custo próprio da descrição:
 * o botão principal não cobra (nem duplica) — a proposta cobra
 * chakra/Pontos de Visão da subação escolhida (subId). Kamui/
 * Kagutsuchi LB p. 188–190 (= planoKamui/planoKagutsuchi, teste
 * confere), Tendō H1 p. 71–73 (= planoLote4H1H2), Arma Elétrica
 * LB p. 109–110, Bakudan LB p. 116. */
const SUBCUSTOS_POR_EFEITO = congelar({
  kamui: [
    { id: "ativacao", nome: "Ativação", acao: "Livre", custoChakra: 10, custoVisao: 0 },
    { id: "teletransporte", nome: "Teletransporte", acao: "Movimento", custoChakra: 1, formula: "kamuiTeletransporte", custoVisao: 1 },
    { id: "abducaoObjetos", nome: "Abdução de Objetos", acao: "Movimento", custoChakra: 1, formula: "1xcompartimentos", custoVisao: 1 },
    { id: "expelirObjetos", nome: "Expelir Objetos", acao: "Padrão", custoChakra: 1, formula: "1xcompartimentos", custoVisao: 1 },
    { id: "intangibilidade", nome: "Intangibilidade", acao: "Padrão", custoChakra: 5, custoVisao: 2 },
    { id: "abducaoOfensiva", nome: "Abdução Ofensiva", acao: "Padrão", custoChakra: 10, custoVisao: 2 },
    { id: "abducaoDefensiva", nome: "Abdução Defensiva", acao: "Movimento", custoChakra: 5, custoVisao: 2 }
  ],
  kagutsuchi: [
    { id: "enton", nome: "Enton", acao: "Padrão", custoChakra: null, formula: "nivelUsado", custoVisao: 1 },
    { id: "extinguir", nome: "Extinguir Amaterasu", acao: "Padrão", custoChakra: 0, custoVisao: 0 }
  ],
  tendoLevitarAcelerar: [
    { id: "levitar", nome: "Levitar", acao: "Movimento", custoChakra: 1 },
    { id: "acelerar", nome: "Acelerar (na Corrida)", acao: "Livre", custoChakra: 1 }
  ],
  tendoRepelir: [
    { id: "repelirReativo", nome: "Repelir Reativo", acao: "Reação", custoChakra: 0 },
    { id: "repelirDefensivo", nome: "Repelir Defensivo", acao: "Movimento", custoChakra: null, formula: "custoTecnicaDefendida" },
    { id: "repelirOfensivo", nome: "Repelir Ofensivo", acao: "Padrão", custoChakra: null, formula: "nivelUsado" }
  ],
  tendoAtrair: [
    { id: "atrairObjetos", nome: "Atrair Objetos", acao: "Parcial", custoChakra: null, formula: "custoTamanhoAlvo" },
    { id: "atrairCriaturas", nome: "Atrair Criaturas", acao: "Padrão", custoChakra: null, formula: "custoTamanhoAlvo" }
  ],
  armaEletrica: [
    { id: "energizar", nome: "Energizar", acao: "Parcial", custoChakra: 3 },
    { id: "criarProjeteis", nome: "Criar Projéteis", acao: "Parcial", custoChakra: 1 },
    { id: "criarLamina", nome: "Criar Lâmina", acao: "Parcial", custoChakra: 4 }
  ],
  bakudan: [
    { id: "criacao", nome: "Criação (por tarja)", acao: "Padrão", custoChakra: 1, formula: "1xtarjas" },
    { id: "ativacao", nome: "Ativação (½ nível do poder)", acao: "Padrão", custoChakra: null, formula: "metadeNivelPoder" }
  ],
  // R20 Hipnose Sharingan (LB pp.186-187): base 5 de chakra,
  // 9m, 1 criatura, sem selos, Dif 8+Inteligência. Ação/duração
  // de cada subefeito são do livro; Paralisar soma o nível do
  // efeito e Roubar soma o chakra do jutsu roubado.
  hipnoseSharingan: [
    { id: "conseguirInformacao", nome: "Conseguir Informação", acao: "1 rodada", duracao: "Contínua", custoChakra: 5 },
    { id: "alterarAtitude", nome: "Alterar Atitude (só capanga)", acao: "1 rodada", duracao: "Contínua", custoChakra: 5 },
    { id: "nocautear", nome: "Nocautear (só capanga)", acao: "Padrão", duracao: "Instantânea", custoChakra: 5 },
    { id: "paralisar", nome: "Paralisar (requer Int 10; +nível do efeito)", acao: "Padrão", duracao: "Contínua", custoChakra: null, formula: "5+nivelEfeitoParalisar" },
    { id: "controlarMente", nome: "Controlar Mente (só capanga)", acao: "Padrão", duracao: "Contínua", custoChakra: 5 },
    { id: "controlarBijuu", nome: "Controlar Bijuu (só PdM)", acao: "Padrão", duracao: "Permanente", custoChakra: 5 },
    { id: "roubarTecnica", nome: "Roubar Técnica (+chakra do jutsu roubado)", acao: "Completa", duracao: "Instantânea", custoChakra: null, formula: "5+chakraJutsuRoubado" },
    { id: "falsaMorte", nome: "Falsa Morte (1x/cena, sem resistência)", acao: "Movimento", duracao: "Instantânea", custoChakra: 5 },
    { id: "sobreporGenjutsu", nome: "Sobrepor Genjutsu (como Kai à distância)", acao: "Padrão", duracao: "Instantânea", custoChakra: 5 }
  ]
});
/** R20 — subações com custo próprio (fonte única descritor/
 * proposta/executor; cópia congelada, nunca a tabela crua). */
export const subCustosEfeito = (efeitoId) =>
  pp(SUBCUSTOS_POR_EFEITO, efeitoId) ?? null;
/** R20 — plano puro da Hipnose Sharingan (LB pp.186-187):
 * valida subefeito/gates do livro e fecha o custo; dado da
 * cena (nível do Paralisar, chakra do jutsu roubado) declarado
 * ou recusa nomeando — nunca cunha. */
export function planoHipnoseSharingan(subId, ctx = {}) {
  const c = obj(ctx);
  const subs = SUBCUSTOS_POR_EFEITO.hipnoseSharingan;
  const lista = subs.map((s) => s.id === "paralisar"
    ? "Paralisar (5 + nível do efeito)"
    : s.id === "roubarTecnica"
      ? "Roubar Técnica (5 + chakra do jutsu roubado)"
      : `${s.nome} (5)`).join("; ");
  const sub = subs.find((s) => s.id === subId) ?? null;
  if (!sub) return { ok: false, exigeSubAcao: true,
    motivo: `Hipnose Sharingan exige escolher o subefeito (LB pp.186-187): ${lista} de chakra — nada foi gasto.` };
  if (sub.id === "paralisar") {
    if (nn(c.inteligencia) < 10) return { ok: false,
      motivo: "Paralisar da Hipnose requer Inteligência 10 (LB p.186) — nada foi gasto." };
    const n = Number.isInteger(c.nivelEfeitoParalisar)
      ? c.nivelEfeitoParalisar : null;
    if (n === null || n < 1 || n > 10) return { ok: false,
      motivo: "Paralisar: declare o nível do efeito (maior permitido pela campanha, 1-10; custo = 5 + nível, LB p.186) — nada foi gasto." };
  }
  if (sub.id === "roubarTecnica"
    && !(Number.isInteger(c.custoChakraJutsuRoubado)
      && c.custoChakraJutsuRoubado >= 0))
    return { ok: false,
      motivo: "Roubar Técnica: declare o chakra do jutsu roubado (além dos 5 da hipnose, LB p.187) — nada foi gasto." };
  if (sub.id === "controlarBijuu" && c.ehPdM !== true)
    return { ok: false,
      motivo: "Controlar Bijuu é somente para PdM (LB p.186) — nada foi gasto." };
  if (sub.id === "falsaMorte" && c.falsaMorteUsadaCena === true)
    return { ok: false,
      motivo: "Falsa Morte já foi usada nesta cena (1x/cena, LB p.187) — nada foi gasto." };
  const custo = sub.custoChakra
    ?? resolverCustoFormulaRestrito(sub.formula, c);
  if (custo === null) return { ok: false,
    motivo: `Hipnose Sharingan (${sub.nome}): custo não fechado — nada foi gasto.` };
  return { ok: true, subId: sub.id, nome: sub.nome,
    acao: sub.acao, duracao: sub.duracao, custo };
}
/** R20 — plano puro do Golem Mokuton (LB p.177): ação padrão,
 * pessoal, contínua; custo = nível usado (7 ao possuído, teto
 * comum 10); atributos do usuário com Força = Espírito,
 * tamanho imenso (Nv10 colossal), dureza zero, metade da
 * Vitalidade total, perícias 0, ataque corporal = dano comum
 * do poder (+1 Mokuton), concentração, 1 controlado/cena. */
export function planoGolemMokuton(ctx = {}) {
  const c = obj(ctx);
  const nivelMokuton = nn(c.nivelMokuton, 13);
  if (nivelMokuton < 7) return { ok: false,
    motivo: "Golem exige Mokuton Nv 7 (LB p.177) — nada foi gasto." };
  const teto = Math.min(10, nivelMokuton);
  const nivelUsado = Math.min(teto, Math.max(7,
    Number.isInteger(c.nivelUsado) ? c.nivelUsado : teto));
  const espirito = nn(c.espirito, 99);
  return { ok: true, nivelUsado, custo: nivelUsado,
    tamanhoId: nivelUsado >= 10 ? "colossal" : "imenso",
    forca: espirito, dureza: 0,
    vitalidadeMax: Math.floor(nn(c.vitalidadeMax) / 2),
    danoComum: nivelUsado + Math.ceil(espirito / 2) + 1,
    acao: "Padrão", duracao: "Contínua" };
}
/** Fórmula dos 8 comuns "variavel" (descrição primeiro). */
const FORMULA_VARIAVEL_COMUM = congelar({
  inflamavel: "3+combustoes",
  seloArmazenamento: "1xcompartimentos",
  seloArmazenamentoMaior: "1xcompartimentos",
  ninjutsuNoWana: "4+chakraNinjutsu",
  chakraNoSouin: "chakraAtualMenos1",
  inyuShoumetsu: "metadeVitalidadeCurada"
});
function descritorEfeitoComum(poder, e) {
  const superficie = SUPERFICIE_EXCECOES[e.id]?.superficie ?? "acao";
  const categoriaAcao = SUPERFICIE_EXCECOES[e.id]?.categoriaAcao ?? categoriaAcaoDe(e.acao);
  // custo null em poder comum = nível usado (config.mjs, campo custo)
  const subCustos = pp(SUBCUSTOS_POR_EFEITO, e.id) ?? null;
  const custo = typeof e.custo === "number"
    ? custoBase({ acao: categoriaAcao, chakra: e.custo })
    : custoBase({ acao: categoriaAcao, subCustos,
        formula: subCustos ? null
          : e.custo === "variavel" ? pp(FORMULA_VARIAVEL_COMUM, e.id) ?? null
          : e.custo ?? "nivelUsado" });
  return descritor({
    snsId: `sns.efeito.${poder.id}.${e.id}`, nome: e.nome, classe: "efeito",
    origem: { tipo: "poder-comum", id: poder.id, nome: poder.nome },
    superficie, categoriaAcao, categoriasAcao: categoriasAcaoDe(e.acao),
    subgrupoAcao: "poder",
    custo, duracao: e.duracao ?? null,
    nivel: e.nivel ?? null, nivelMinPoder: e.nivel ?? null, nivelMax: 10,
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
             predicado: { teste: e.resistencia.teste ?? null }, fonte: poder.fonte }] : []),
      // Magen: Dif = 9 + nível + Int/2 (↑), Ilusão Profunda já
      // inclusa no 9 (LB p. 234; exemplo p. 238 = 21)
      ...(poder.id === "magen"
        ? [{ seletor: "difResistencia", valor: null,
             formula: "9+nivelUsado+ceil(inteligencia/2)",
             predicado: { teste: "inteligencia" }, fonte: "LB p. 233" }] : [])
    ],
    executor: "fechado", executorDetalhe: superficie,
    // Lote LB 2026-12-27: completo do registro não é débito.
    contextoMesa: !CONSEQUENCIA_LB_NOMINAL.has(e.id),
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
  // GAS p. 8-9: Dif do veneno ja e 8+Veneficio (inclui o +1 do LB)
  // — sem modificador +1 separado, senao dobrava.
  "dokujutsu:dokujutsu": [_mod("veneficio", 2, "níveis gratuitos p/ testes/pré-requisitos de fabricação", "GAS p. 8-9")],
  "daikiga:resistenciaInsaciavel": [_mod("durezaCorpo", "1 (Vigor 10: 2; Vigor 14: 3)", null, "H2 p. 30")],
  "jiton2:marcaDeFerro": [_mod("danoBase", 1, "efeitos de Satetsu", "H2 p. 64")],
  "jinton:elementoNaturalTerra": [_mod("danoBase", 1, "técnicas de Doton", "H2 p. 71")],
  "akimichi:corpulencia": [_mod("vitalidade", "3× Vigor", "Vitalidade adicional", "LB p. 150-151"),
    _mod("precisaoVigor", 2, "todos os testes de Vigor", "LB p. 150-151"),
    _mod("chakra", "2 Vitalidade por 1 chakra queimando calorias durante uma técnica", "contrapartida: não recebe os benefícios da condição Acelerado", "LB p. 151")],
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
  "gorudogumo:ouroPegajoso": [_mod("danoBase", 1, "arma/técnica de teia dourada", "H2 p. 34"),
    _mod("dureza", 2, "arma/técnica de teia dourada", "H2 p. 34")],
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
  // R14: -1 é na dificuldade dos testes DO usuário (Prontidão/
  // Rastrear/Procurar por olfato, LB pp.164-165), não Dif imposta
  // ao alvo — valor texto p/ nunca somar em difResistencia.
  "inuzuka:hakkenNoJutsu": [_mod("difResistencia", "-1 nível nos testes de Prontidão/Rastrear/Procurar por olfato, Hakken ativo", "ação livre, 2 chakra, contínua; alcance 10m+2m/Rastrear", "LB p. 164-165")],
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
  // R21: bonificações 2-de-3 — cada uma só vale se escolhida
  // (hibonBonus guardado); Dano pode repetir (+2).
  "hibon:hibonNinpou": [
    _mod("danoBase", 1, "todo efeito de Hibon Ninpou, só se Dano foi bonificação escolhida (pode repetir: +2)", "LB p. 212"),
    _mod("dureza", 2, "toda criação de Hibon Ninpou, só se Dureza foi bonificação escolhida", "LB p. 212"),
    _mod("difResistencia", 1, "dificuldade de resistência, todo efeito de Hibon Ninpou, só se Dif foi bonificação escolhida", "LB p. 212")],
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
  "uchiha:elementoNaturalKaton": [_mod("danoBase", "sem poder: Sopro 4 dano Espírito +2, custo ½Espírito p/ cima; com Katon regras comuns (o +2 é o bônus do elemento, não soma de novo)", "evolui sozinho Nv7/10; Clone Verdadeiro usa; fora do limite de afinidade", "LB pp. 180-181")],
  "uzumaki:milClones": [_mod("danoBase", 3, "Ataque em Grupo (mín. 8 clones, dano de arma)", "LB p. 194-195")],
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
  // Delta sobre a base montada: leque +2 na tabela, afiado +4
  // (sem consumidor proprio) e Capacidade +5 (H2 p.132) = +3.
  "tessenjutsu:capacidadeDosVentos": [_mod("danoBase", 3, "Leque Gigante afiado: dano de arma +5 (base +2, afiado +4)", "H2 p. 132-133")],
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
    _mod("duracaoCondicao", "paralisado até 1 + nível do poder turnos (máx. 6); 1 alvo/2 níveis, duração mínima 2; reutilizar na cena -1 turno (mín. 2), capangas duração dobrada", "concentração, usuário imóvel; vedado no escuro total", "LB p. 168-169"),
    _mod("precisaoDefesa", "silenciosa: -3 Esquiva/Antecipar do alvo sob camuflagem/cobertura/furtivo (sem outras defesas); lenta: -3 precisão CD do usuário às vistas do alvo", "alcance +1m/nível sol nascente/poente ou bomba luminosa, -1m/nível meio-dia, +1m por sombra de objeto usada", "LB p. 169")],
  "hyuuga:byakugan": [_mod("alcance", "10m + 2m por nível de Rastrear", "alcance padrão (Rastrear 5: dobro c/ concentração; Rastrear 9: 50m/nível, 2 min imóvel, custo 1/2 Rastrear)", "LB p. 157-158"),
    _mod("chakra", -1, "ativar (ação parcial, duração cena, pode na defesa)", "LB p. 157-158")],
  "bakuton:jiraiken": [_mod("danoBase", "nível do poder + 1/2 Espírito + 2", "ataque bem-sucedido (CC contra defesa); área metade do dano", "H2 p. 19-20"),
    _mod("areaEfeito", "esfera de 1m de raio por nível de Espírito", "todos na área testam defesa; usuário imune à própria explosão", "H2 p. 19-20"),
    _mod("chakra", "nível do poder (Jiraiken 2: sem custo, dano metade, sem área)", "custo de chakra", "H2 p. 19-20")],
  "uzumaki:kongouFuusa": [_mod("alcance", "10m + 2m por nível de Espírito", "alcance médio (ação padrão, sem selos)", "LB p. 195"),
    _mod("danoBase", "1 por nível de Espírito", "ataque instantâneo das correntes", "LB p. 195"),
    _mod("difResistencia", "9 + Espírito", "Espírito/Força da vítima capturada (máx. 5 turnos)", "LB p. 195"),
    _mod("absorcao", "4x Espírito", "barreira semiesférica, dureza zero, diâmetro 10m a 3m/Espírito", "LB p. 195-196")],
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
  "bakuton:enmaku": [_mod("areaEfeito", "círculo 30m + 3m/Espírito de diâmetro, altura 1m/Espírito", "Névoa Nv2 (Nv5 com nível utilizado >= 5) sem desvantagem elemental; duração = nível do poder; pré Lutar às Cegas/sensor", "H2 p. 20"),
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
  "gorudogumo:kumoSoukei": [_mod("areaEfeito", "círculo 30m + 3m/Espírito de diâmetro", "teias com dureza imaginária comum do poder; visão de chakra passa com metade do deslocamento", "H2 p. 37-38")],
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
  "daikiga:golemDeTerraInsaciavel": [_mod("chakra", "drena 1/4 do Espírito do usuário (arred. p/ cima) por ataque corporal do golem", "chakra disperso, não absorvido (Nv 10: Enorme, comandos livres)", "H2 p. 32")],
  "hebinomichi:yamataNoJutsu": [_mod("durezaCorpo", "1 (Nv 2: 2)", "forma Enorme (Nv 2: Imensa); Destreza = bônus de Força/Vigor", "H2 p. 41-42"),
    _mod("chakra", "5 (Nv 2: 7)", "ativar (movimento, contínua); só técnicas Hebi Ninpou, sem selos", "H2 p. 41-42")],
  "jashin:bastiaoInsano": [_mod("precisaoAtaque", -2, "inimigos acertando alvos que não sejam o usuário, até o fim do combate", "H2 p. 47")],
  "mateki:flautista": [_mod("dureza", 20, "Flauta Demoníaca (atacante especifica o alvo e aceita -3)", "H2 p. 105-106"),
    _mod("alcance", "10m + 2m por nível de Arte", "ilusões sonoras; surdos imunes", "H2 p. 105-106")],
  "ranton:feixeDeLuz": [_mod("ignoraDureza", 2, "barreiras ou objetos", "H2 p. 116-117"),
    _mod("grauDano", 1, "inimigos no trajeto após barreira que defendeu sem ser destruída", "H2 p. 116-117")],
  // v3.33.0 (Onda 24) lote 14.
  "dokujutsu:energizarVenenoso": [_mod("armasPorDoseVeneno", 1, "1 dose de veneno fixada em 1 arma", "GAS p. 10")],
  "hachimon:hachimonTonkou": [_mod("chakra", 0, "usar não consome chakra (dano em Vitalidade/turno por portão)", "LB p. 202-205"),
    _mod("grauDano", "turnos futuros restantes (Ataque Pesado, mínimo)", "fecha os portões e recebe o dano dos turnos futuros", "LB p. 202-205")],
  "hachimon:estiloDaLotus": [_mod("aptidoesManobra", 2, "aptidões de manobra por compra, só com Hachimon ativo; até 3 compras", "LB p. 207")],
  "tensai:vontadeDoFogo": [_mod("vitalidadeClone", "1/5 da Vit do usuário (máx 2 Kage Bunshin)", "clones com Duro de Matar; nenhum outro clone na cena", "LB p. 174")],
  "versatilidade:versatilidade": [_mod("outrosPoderesElementais", 2, "poderes versáteis; máx 2 escolhas seguidas no mesmo", "LB p. 242")],
  "jiton2:areiaSelada": [_mod("tempoPreparacao", "1 hora (1ª vez); 1 rodada selar; liberar ação livre", "Selo de Armazenamento Maior (LB p. 114)", "H2 p. 65-66")],
  "nintaijutsu:hellStab": [_mod("danoBase", "Força no cálculo (como Lâmina de Raios Nv 5; Nv 7/9 evolui)", "pré-req Armadura de Raios; parcial (preparar)", "H1 p. 63-64; LB p. 109")],
  "nintaijutsu:lingerBomb": [_mod("danoBase", "Força integral, sem divisão", "após Agarrar; sem bônus de dano de qualquer tipo", "H1 p. 64")],
  "nintaijutsu:reverseChop": [_mod("grauDano", "mínimo 3", "regras do Guillotine Drop", "H1 p. 64")],
  "rinnegan:jigokudo": [_mod("chakra", 6, "invocar o Rei do Inferno (ação de movimento)", "H1 p. 67-68"),
    _mod("difResistencia", 9, "Vigor da vítima que mente/recusa no interrogatório", "H1 p. 67-68")],
  "rinnegan:ningendo": [_mod("difResistencia", "9 + Concentração", "Espírito do alvo, a cada turno (só indefeso)", "H1 p. 68"),
    _mod("danoFixo", "nível de Concentração por turno", "4º turno: Vigor Dif 9 ou morre", "H1 p. 68")],
  "senjutsu:gyakuKuchiyose": [_mod("chakra", "NC do alvo (clone: 1 por clone, ação parcial)", "1 pessoa por vez tocando o usuário; Senjutsu Nv 3 pergaminho: até 5 pessoas adjacentes desejando ir, custo maior NC, completa + parcial p/ abrir", "GAS p. 19-20")],
  // v3.34.0 (Onda 25) lote 15.
  "juuinka:juuinJutsu": [_mod("alcance", "50m (Médio), 1 criatura, Permanente", "só alvo indefeso/fora de combate, sem teste de acerto", "H1 p. 55"),
    _mod("duracaoCondicao", "4 horas inconsciente; 1 dado/hora, soma 24+ adapta (senão morre; mestre pode alterar)", null, "H1 p. 55")],
  "kamijutsu:anjoDePapel": [_mod("chakra", "2 Pontos Kami (asas, ação parcial; Voo = Espírito ou Arte); 1 Ponto Kami Voo Rápido", "Flechas Nv 3 mesmo sem possuir, com asas", "H1 p. 59")],
  "rinnegan:gedoReanimacao": [_mod("precisaoTeste", -3, "todos os testes dos corpos reanimados (até 6; 1 Caminho copiado/corpo; controle máx 30 km)", "H1 p. 73-74")],
  "gorudogumo:seisBracos": [_mod("outrosPoderesElementais", "4 braços extras (3/lado; selos com 1 mão livre/lado; combate conta como 2 braços)", "Especialista em 2 opções à escolha; Kinobori sem chakra", "H2 p. 33-34")],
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
  "senjutsu:senpouRyouseiNoJutsu": [_mod("chakraSenjutsuMaximo", "metade do maior entre Vigor/Espírito; recarga total a cada 4 turnos (Nv 2/3: 3 turnos)", "1 criatura NC 14+ (Nv 2: até 2); ataque direto à criatura -3", "GAS p. 20-21")],
  "hyuuga:hakkeKuushou": [_mod("alcance", 20, "metros, dano de ataque juuken (CC)", "LB p. 161"),
    _mod("difResistencia", "9 + 2x nível de Juuken", "Acrobacia/Força p/ não ser jogado 3m e caído", "LB p. 161")],
  "inuzuka:tsuuga": [_mod("difResistencia", "2 + CC", "Vigor p/ não ser derrubado; mínimo 3m do alvo, Shikakyu ativo", "LB p. 166"),
    _mod("danoBase", "garras do Shikakyu (Gatsuga: dano do Inuzuka dobrado)", "ação completa, 1 chakra cada", "LB p. 166")],
  "nara:kageNui": [_mod("chakra", "1 por nível do poder", "agulhas = quantidade do Kageyose, alcance/regras do Kage Mane", "LB p. 172"),
    _mod("danoBase", 1, "por agulha; completa + grau 3+: impedido sustentada; repetir: paralisado c/ concentração", "LB p. 172")],
  "yamanaka:shintenshin": [_mod("alcance", "5m + 1m/Inteligência (corpo até 100x o alcance)", "duração 1 dia/nível; chakra = nível do poder", "LB p. 196-198"),
    _mod("difResistencia", "9 + nível do poder + 1/2 Inteligência (p/ cima); reação do alvo livre -3, cancelamento -2", "capanga falha sempre nos testes de Int", "LB p. 196-197")],
  // v3.36.0 (Onda 27) lote 17.
  "choujuGiga:sumiBushinNoJutsu": [_mod("chakra", "1 por clone; com 1 clone, sem penalidade de precisão em CC/Esquiva", "Henge como ação livre ao criar (Dif pela Arte)", "H2 p. 29")],
  "jashin:pontosVitais": [_mod("grauDano", "mínimo 2 no usuário e na vítima do ritual + 1 nível de sangramento em ambos", "Golpear em si mesmo em órgão vital, durante o Ritual de Conexão", "H2 p. 47")],
  "zetsu:efemeroptero": [_mod("deslocamento", "50m por Espírito a cada 6 segundos sob a terra", "5 de chakra + concentração de 1 minuto sob Imergir", "H2 p. 134-135")],
  "aburame:mushiBunshin": [_mod("chakra", "1 por clone; clone com até metade dos kikaichuus do usuário", "mínimo 1 kikaichuu por clone", "LB p. 148-149")],
  "aburame:senro": [_mod("alcance", 50, "metros de rastreio pelo odor (toque p/ aplicar, alvo tem ação defensiva)", "LB p. 150")],
  "hyuuga:juukenNv1": [_mod("danoBase", "(Destreza / 2) + dano de arma (1; Juuken 4: 2; 5: 3; 6: 4 máx.), dano letal", "postura contínua, custo 0; manobras só no Nv 1", "LB p. 159")],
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
  "yamanaka:shindenshin": [_mod("alcance", "10m + 2m por Inteligência (médio); alvos simultâneos = nível do poder", "concentração, máx. 1 cena; Nv10 amplificador 100x alvos/alcance", "LB p. 199"),
    _mod("difResistencia", "9 + nível do poder + 1/2 Inteligência (p/ cima)", "Int p/ bloquear; capanga falha sempre", "LB p. 196, 199"),
    _mod("chakra", "nível do poder", null, "LB p. 199"),
    _mod("alcanceSensor", "Sensor de Mentes: 10m + 2m por Rastrear, 2 chakra, sustentada", null, "LB p. 199")],
  // v3.38.0 (Onda 29) lote 19.
  "jingokuon:onseiSousa": [_mod("difResistencia", "9 + nível de Ototon (Inteligência p/ notar som falso)", "gravação em pergaminho: repetição contínua, máx. 18 segundos", "H2 p. 52-53")],
  "souma:regeneracaoGemea": [_mod("vitalidade", "10 + 2 por nível de Vigor em 2 horas de hibernação (= noite de descanso completo)", "parasita em hibernação; hospedeiro perde bônus de Souma no Kou", "H2 p. 130-131")],
  "aburame:interferencia": [_mod("areaEfeito", "círculo de 30m de diâmetro + 3m por nível de Lidar com Animais", "alcance 1m, sustentada; Sensor testa Rastrear na Dif comum do poder", "LB p. 148")],
  "akimichi:nikudanSensha": [_mod("difResistencia", "2 + CC (Vigor p/ não ser derrubado)", "atropelar com investida, completa, 1 chakra + custo do Baika; imune a efeitos sonoros, queima a palma de quem tocar", "LB p. 152")],
  "akimichi:nikudanHariSensha": [_mod("difResistencia", "2 + CC (Vigor p/ não ser derrubado)", "variação do Nikudan Sensha c/ tipo corte: corrente de kunais ação parcial, ou cabelos afiados ação livre por 1 chakra", "LB p. 152-153")],
  "hyuuga:juuhoSoshiken": [_mod("chakra", "1/2 do nível do poder por turno, sustentada", "2 golpes ação padrão, 3 ação completa (Ataque Múltiplo)", "LB p. 162"),
    _mod("danoBase", "nível usado do poder, por golpe", "sem Selamento de Tenketsu nem aptidões de manobra", "LB p. 162")],
  "nara:kageKubishibari": [_mod("chakra", "1 por nível do poder; 1 alvo a cada 6 de Espírito", "alvo capturado pelo Kage Mane/Shibari, mesma duração", "LB p. 171"),
    _mod("danoFixo", "nível usado do poder + 1/2 da Inteligência (p/ cima), sufocamento no fim de cada turno do usuário, mesmo prendendo a respiração", "ação padrão + Força p/ sair (segue preso no Kage Mane; livre = fatigada até o fim do próximo turno)", "LB p. 171")],
  "yamanaka:shinranshin": [_mod("alcance", "10m + 2m por Inteligência (médio); concentração", "controle total do corpo, sem penalidade de mente fora do corpo; Nv8 até 3 alvos, dano metade com 2+", "LB p. 200"),
    _mod("difResistencia", "9 + nível do poder + 1/2 Inteligência (p/ cima)", "Int imediato; capanga falha sempre", "LB p. 196, 200"),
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
  "daikiga:terraInsaciavel": [_mod("chakra", "drena 1/4 do Espírito (arred. p/ cima) de todos na Barreira Doton, no início do turno de cada alvo (pode ficar abaixo de zero)", "Barreira Nv 6 gratuita; CC no lugar de CD p/ prender, CC no lugar de LM+2 p/ defender; só Doton elemental", "H2 p. 31-32")],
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
  "jashin:jashinistaExperiente": [_mod("critico", "Ritual melhorado: resultado 13 nos dados obtém sangue (dano grau 3, sem sangramento); margem 13 → sangue com 12", "Ritual Rápido com Técnica Acelerada: movimento logo após o golpe que obtém sangue, sem ataque livre", "H2 p. 45")],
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
  "jashin:usarArmasDeJashin": [_mod("danoBase", 1, "Lança Retrátil (crítico 14-15-16, dureza 20, 1 item/1 comp.; Sucção de Sangue: +1 nível de sangramento ao critar — decisão Ricardo)", "H2 p. 43-44")],
  "jashin:combatenteSadico": [_mod("aptidoesManobra", "1 de 2 técnicas ao comprar (Bastião Insano ou Avanço Ofensivo); 2ª compra com Ocultismo 16 pega a outra", null, "H2 p. 45")],
  "akimichi:baikaNinpou": [_mod("nivelPoder", "técnicas Nv 1-4 (Baika, Nikudan Sensha, Bunbun Baika, Choudan Bakugeki); do Nv 4 itens/armas crescem junto (dano inalterado)", null, "LB p. 151")],
  "inuzuka:shikakyu": [_mod("nivelPoder", "técnicas Nv 1, 2, 3, 5, 6, 7 e 8 (sem técnica de Nv 4 no livro)", null, "LB p. 165")],
  "senju:senpouShinSusenju": [_mod("chakra", 5, "Chakra Senjutsu p/ Golem Nv 10 virar incrível + Flechas Nv 9 com Maximizar; só PdM, Modo Eremita ativo", "LB p. 179")],
  "uchiha:mimicaSharingan": [_mod("chakra", 0, "copiar/anular/memorizar (Anular paga o custo da técnica copiada); completa p/ analisar", "LB p. 185"),
    _mod("duracaoCondicao", "técnica copiada reutilizável por 1 semana; máx. 1 por 4 de Inteligência (teto 5)", null, "LB p. 185")],
  "shimura:jigoJubakuNoIn": [_mod("difResistencia", "9 + 2x nível do Poder (Espírito, padrão p/ se libertar; −1 cumulativo/turno)", "ativar é livre; paralisado enquanto sustentado", "H2 p. 10")],
  "sanbiSuiton:sangoshou": [_mod("difResistencia", "9 + 2x nível do poder (Força, início do turno a partir do 2º); corais Absorção 1, dureza 2x nível", "Nv 6 impedido; Nv 10 indefeso se não se livrar até o fim do 2º turno", "GAS p. 101-102"),
    _mod("chakra", "nível usado", "padrão, toque, sem dano; lento e debilitado pelo resto da cena; custo = nível usado (LB p.86, R5 Ricardo 2026-12-26)", "GAS p. 101-102")],
  "sanbiSuiton:espelhoAgua": [_mod("chakra", "custo da técnica anulada, mín. 3 (Anular Técnica: CC/toque/projétil/linha, qualquer nível/dano)", null, "GAS p. 101-102")],
  "yonbiYouton:mantoLava": [_mod("chakra", "nível usado", "ativação = nível usado (LB p.86, R5 Ricardo 2026-12-26), movimento, sustentada; ataque com lava custa o nível usado; Nv 8 dano indireto grau 2", "GAS p. 102-103")],
  "rokubiSuiton:bolhaTinta": [_mod("duracaoCondicao", "cego por 1 turno; 2ª vez na cena o alvo tem sucesso automático p/ evitar", "Nv 5: máx. 1 alvo por 2 níveis, alvos a até 4m entre si", "GAS p. 106-107")],
  // v3.45.0 (Onda 36) lote 26.
  // restam 2 sem número (Desarme, Instinto); Jashinista tem número (p. 45).
  "tensai:maximizar": [_mod("nivelPoder", "Potencializar com todos os benefícios ao mesmo tempo no poder escolhido (Mokuton ou Suiton); pré-req. Espírito ou Inteligência 15 + Potencializar; 1 das 2 Aptidões Especiais do Tensai", null, "LB p. 175")],
  "senju:maximizar": [_mod("nivelPoder", "Potencializar com todos os benefícios ao mesmo tempo no poder escolhido (Mokuton ou Suiton); pré-req. Espírito ou Inteligência 15 + Potencializar", null, "LB p. 175")],
  "nintaijutsu:nintaijutsuPoder": [_mod("danoBase", "nível usado + 1/2 Força (cima); efeito com dano específico usa o dele", "só efeitos do poder; sem aptidão de técnica/combate (Força Bruta aceita manobra)", "H1 p. 61-62"),
    _mod("difResistencia", "7 + nível usado + 1/2 Força (cima)", "avanço rápido: mínimo 10m, ação completa, sem curva/desvio", "H1 p. 61-62")],
  "nintaijutsu:forcaBruta": [_mod("chakra", 0, "efeito Nv 1, padrão; benefícios de Punho de Ferro (sem dano comum); aceita bônus de dano e aptidão de manobra", "H1 p. 62")],
  "bukiSenmon:usarArmaArsenal": [_mod("aptidoesManobra", "proficiência com todas as armas marciais; pré-req. Destreza 8 (atributo da arma ainda exigido sem penalidade); Especialista/Dano Extra/Crítico Aprimorado valem p/ todas as armas", null, "H2 p. 22")],
  "gorudogumo:kumoSauseiTekunikku": [_mod("chakra", 0, "criar Kousen natural (parcial, permanente); usar exige Usar Arma e segue Kousen normal (LB p. 132); com flechas o alcance não reduz", "pré-req. Kumo Ninpou 1", "H2 p. 38")],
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
// v3.77.341 — aptidão restrita com ativação de custo fechado no
// texto e botão no HUD que já debita (Saimin 3+1 PS H2 p. 17;
// Ilusões Avançadas 5/uso de hipnose H2 p. 105–106; Fissão 12 de
// Vitalidade H2 p. 72–73): superfície ação, categoria não consta.
// Relâmpago Negro fica fora: +2 junto do efeito Raiton, não isolado.
const ATIVACAO_RESTRITA_FECHADA = new Set(
  ["kujakuMyohoSaimin", "ilusoesAvancadas", "fissao"]);
// Auditoria Hijutsus 2026-12-26 — ação cuja subação já debita em
// produção (usarEfeitoPk: Anjo/Emissário PK H1 p. 59-60;
// usarSubAcaoLote4: Gedō H1 p. 73-75) é fechado-débito, não
// assistido: card/custo da subação fechados, consequência da mesa.
const SUBACAO_RESTRITA_FECHADA = new Set(["anjoDePapel",
  "emissarioDivino", "gedoReceptor", "gedoCaminhosMaiores",
  "gedoNarakaMaior",
  // Varredura final: executor debita custo fechado (técnica
  // anulada mín.3, GAS p.101-102); anulação declarada = débito.
  "espelhoAgua"]);
// Varredura final: executor+estado+consumidor em produção
// (Força/Aceleração-Vapor GAS p.104-105) = consequência.
const CONSEQUENCIA_RESTRITA_NOMINAL = new Set([
  "forcaVapor", "aceleracaoVapor",
  // Caminho da Vida (H1 p.75): executor revive marcados T com
  // Vitalidade cheia e mata o usuário (decisão Ricardo 2026-12-27).
  "gedoCaminhoDaVida"]);
function descritorEfeitoRestrito(origemTipo, origem, e) {
  const excecao = excecaoSuperficie(e.id, origem.id);
  const modo = excecao?.superficie ? null : (MODOS_POR_ID.get(e.id) ?? null);
  const superficie = excecao?.superficie
    ?? (ATIVACAO_RESTRITA_FECHADA.has(e.id) ? "acao" : modo ? "modo"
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
  const formula = formulaCustoEfeitoRestrito(e)
    ?? (subsPk.length > 1
      ? `sub-efeitos PK: ${subsPk.map((c) => `${c.nome} ${c.custoPk} PK`).join(", ")}`
      : null);
  const subCustos = pp(SUBCUSTOS_POR_EFEITO, e.id)
    ?? (subsPk.length > 1 ? subsPk : null);
  const custo = custoBase({
    acao: categoriaAcao,
    chakra: typeof e.custoChakra === "number" ? e.custoChakra : null,
    vitalidade: e.custoVitalidade ?? null,
    pk: subsPk.length === 1 ? subsPk[0].custoPk : null,
    formula: e.id === "areiaSelada" ? "areiaSeladaCompartimentos"
      : subCustos ? null : formula,
    subCustos,
    // R17: Pontos de Visão do uso principal (LB pp.187-192).
    visao: custoVisaoEfeitoRestrito(e.id),
    // Kibaku (H2 p. 77): argila alem do chakra, todo efeito.
    argilaFormula: origem.id === "kibakuNendo"
      && !["Aptidão", "Poder", "Item"].includes(e.acao)
      ? (["montaria", "nendoBunshin"].includes(e.id) ? "fixo:1" : "nivelUsado") : null
  });
  const chaveRestrito = `${origem.id}:${e.id}`;
  // Lote 0 restritos: consequência real manda no contextoMesa —
  // completa nova (motor Aplicar efeito), já completa manual
  // (registro: modos/fluxos LB) e passiva aplicada no motor não
  // são débito/assistido; parcial segue contextoMesa true.
  const consequenciaRestrito = CONSEQUENCIA_RESTRITA_NOMINAL.has(e.id)
    || CONSEQUENCIA_RESTRITA_COMPLETA.has(chaveRestrito)
    || RESTRITO_JA_COMPLETO.has(chaveRestrito)
    || (superficie === "passiva" && PASSIVA_APLICADA_IDS.has(e.id));
  const fechado = superficie === "modo"
    || PASSIVA_CONSUMIDA_IDS.has(e.id) || PASSIVA_EXECUTAVEL_IDS.has(e.id)
    || SUBACAO_RESTRITA_FECHADA.has(e.id)
    || consequenciaRestrito
    || ((superficie === "acao" || superficie === "reacao")
      && custo.conhecido
      && !(custo.subCustos?.some((sc) => typeof sc.custoPk === "number")));
  return descritor({
    snsId: `sns.efeito-restrito.${origemTipo}-${origem.id}.${e.id}`,
    nome: e.nome, classe: "efeito-restrito",
    origem: { tipo: origemTipo, id: origem.id, nome: origem.nome },
    superficie, categoriaAcao,
    // Categoria da exceção (acao null no catálogo) também lista:
    // Hell Stab parcial, Anjo parcial etc. não ficam sem lista.
    categoriasAcao: categoriasAcaoDe(e.acao).length
      ? categoriasAcaoDe(e.acao) : categoriaAcao ? [categoriaAcao] : [],
    subgrupoAcao: "poder",
    subgrupoModo: modo ? grupoDoModo(e.id) : "aptidao",
    custo, nivel: e.nivel ?? null,
    nivelMinPoder: e.acao === "Aptidão" ? null : (e.nivel ?? null),
    nivelMax: e.acao === "Aptidão" ? null : (e.nivel != null ? 10 : null),
    tiers: e.nivel != null ? [{ tier: 0, nivel: e.nivel }] : [],
    predicados: [
      { tipo: "origem", origemTipo, origemId: origem.id },
      // v3.77.357 lote C: pré-requisito só no texto era invisível
      // (105+ restritas) — extrai o trecho declarado, sem gate novo.
      ...((/pré-requisitos?:\s*([^).]+)/i.exec(e.descricao ?? "")?.[1]?.trim())
        ? [{ tipo: "preRequisitoTexto",
             texto: /pré-requisitos?:\s*([^).]+)/i.exec(e.descricao)[1].trim() }]
        : []),
      ...(e.acao === "Aptidão" ? [{ tipo: "aptidaoRestritaCompraavel" }] : [])
    ],
    duracao: (/duração\s+(sustentada|contínua|concentração|instantânea|permanente)/i
      .exec(e.descricao ?? "")?.[1] ?? null),
    modificadores: MODIFICADORES_RESTRITOS[`${origem.id}:${e.id}`] ?? [],
    executor: fechado ? "fechado" : "assistido",
    executorDetalhe: superficie === "passiva" ? "passiva-texto" : superficie,
    contextoMesa: !consequenciaRestrito,
    fonte: e.fonte ?? origem.fonte,
    // Onda 127: passiva c/ custo = ativação no texto, sem botão.
    nota: excecao?.nota || (e.id === "areiaSelada"
      ? "Auxiliar da Areia Especial do Sabaku: sela/libera toda a Areia Especial pelo nivel do poder, sem ocupar compartimentos; 1 chakra/compartimento (H2 p. 65-66; LB p. 114-115)."
      : ATIVACAO_RESTRITA_FECHADA.has(e.id)
      ? `Ativação com custo fechado debitado no botão (${e.fonte ?? origem.fonte}); categoria de ação não consta no bloco — alvo/consequência da mesa.`
      : e.id === "gedoCaminhoDaVida"
      ? "Executor revive marcados T com Vitalidade cheia e o usuário dá a própria vida; exige ao menos 1 de chakra (H1 p. 75)."
      : SUBACAO_RESTRITA_FECHADA.has(e.id)
      ? `Subação com custo fechado debitado no executor (${e.fonte ?? origem.fonte}); alvo/consequência da mesa.`
      : superficie === "passiva"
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
          formula: formulaCustoEfeitoRestrito(e) }),
        nivel: e.nivelMin ?? null, nivelMinPoder: e.nivelMin ?? null, nivelMax: 10,
        tiers: e.nivelMin != null ? [{ tier: 0, nivel: e.nivelMin }] : [],
        predicados: [{ tipo: "origem", origemTipo: "hijutsu", origemId: p.id }],
        // v3.44.0 (Onda 35): sem isto o breakdown nunca via os
        // modificadores dos efeitos Bijuu (lote 25).
        modificadores: MODIFICADORES_RESTRITOS[`${p.id}:${e.id}`] ?? [],
        executor: typeof e.custoChakra === "number" || formulaCustoEfeitoRestrito(e)
          || CONSEQUENCIA_RESTRITA_COMPLETA.has(`${p.id}:${e.id}`)
          || CONSEQUENCIA_RESTRITA_NOMINAL.has(e.id)
          || SUBACAO_RESTRITA_FECHADA.has(e.id)
          ? "fechado" : "assistido",
        contextoMesa: !(CONSEQUENCIA_RESTRITA_COMPLETA.has(`${p.id}:${e.id}`)
          || CONSEQUENCIA_RESTRITA_NOMINAL.has(e.id)),
        fonte: p.fonte
      }));
    }
  }
  return out;
}

// Onda 75: modos fechados que só marcam parte do efeito — nota
// honesta do que é sistema × mesa (executor segue fechado com mesa).
const NOTAS_MODO_ONDA75 = congelar({
  modoChou: "Fechado: custo em Vitalidade, bônus de chakra (teto da reserva) e de Força por nível, ordem maior→menor, 1×/cena cada, Modo Chou só no Vermelho e penalidade ao fim só via pílula (3 turnos; Vermelho Vigor Dif 23/Vigor 16; sem pílula sem penalidade, decisão 16) são do sistema; duração contada e risco de morte da pílula vermelha são da mesa (LB p. 154–155).",
  juuinka: "Fechado com mesa: custo em Vitalidade (Ichi 8/Ni 4) e fatigado ao desligar são do sistema; os 2 bônus escolhidos ficam guardados (flag juuinkaBonus) e somam com o selo ativo (H1 p. 54–56).",
  shikigamiNoMai: "Fechado com mesa: Pontos Kami (máx. 3× Espírito/Arte), Revitalização e perda dos PK ao desligar são do sistema; dano indo p/ PK em vez de Vitalidade (fogo dobra Nv1) é escolha no cartão de dano (H1 p. 57–61).",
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
const CUSTO_TEXTO_FORMULA = congelar({
  nivelUsado: "chakra = nível usado", nivelPoder: "chakra = nível do poder",
  "3xnivel": "chakra = 3× nível usado", "2+nivel": "chakra = 2 + nível usado",
  "3+combustoes": "chakra = 3 + 1/combustão",
  "1xcompartimentos": "chakra = 1/compartimento",
  "1xtarjas": "chakra = 1/tarja",
  "4+chakraNinjutsu": "chakra = 4 + chakra do ninjutsu",
  chakraAtualMenos1: "chakra cai para 1 (mín. 15 antes)",
  metadeVitalidadeCurada: "chakra = 1 por 2 de Vitalidade curada",
  metadeNivelPoder: "chakra = metade do nível do poder",
  metadeNivelUsado: "chakra = metade do nível usado",
  custoTecnicaDefendida: "chakra = custo da técnica defendida",
  custoTamanhoAlvo: "chakra pelo tamanho do alvo (1/3/5/7/9)"
});
export function custoTextoDescritor(d) {
  const c = d?.custo ?? {};
  const partes = [];
  if (typeof c.chakra === "number") partes.push(`${c.chakra} de chakra`);
  else if (c.formula) partes.push(CUSTO_TEXTO_FORMULA[c.formula] ?? c.formula);
  if (typeof c.vitalidade === "number" && c.vitalidade > 0)
    partes.push(`${c.vitalidade} de Vitalidade`);
  if (typeof c.pk === "number") partes.push(`${c.pk} PK`);
  if (typeof c.visao === "number" && c.visao > 0)
    partes.push(`${c.visao} ponto(s) de visão`);
  if (c.subCustos?.length)
    partes.push(`subações: ${c.subCustos.map((sc) =>
      `${sc.nome} ${typeof sc.custoChakra === "number" ? sc.custoChakra
        : CUSTO_TEXTO_FORMULA[sc.formula] ?? "ver texto"} de chakra${
        sc.custoVisao ? ` + ${sc.custoVisao} de visão` : ""}`).join("; ")}`);
  return partes.join(" · ");
}
export function apresentacaoEfeito(snsId, { acao = "", modoDono = false } = {}) {
  const d = typeof snsId === "string" && snsId.trim()
    ? descritorPorSnsId(snsId.trim()) : null;
  if (modoDono) return { tipoSuperficie: "modo", rolavel: false, rotuloChip: "Modo" };
  if (d) {
    const tipo = d.tipoSuperficie;
    // v3.77.357 lote C: tile não omite custo que o descritor decide
    // e efeito de subações exige subação (principal não é uso grátis).
    const extra = { custoTexto: custoTextoDescritor(d),
      exigeSubAcao: (d.custo?.subCustos?.length ?? 0) > 0,
      subCustos: d.custo?.subCustos ?? null, duracao: d.duracao ?? null };
    return tipo === "acao" && !d.foraDoHud
      ? { tipoSuperficie: tipo, rolavel: true, rotuloChip: "", ...extra }
      : { tipoSuperficie: tipo, rolavel: false,
          rotuloChip: ROTULO_SUPERFICIE[tipo] ?? "Controle", ...extra };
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
    // Lote C consumo: fechamento coerente com executor/contextoMesa.
    const fechamentoEsperado = d.executor !== "fechado" ? "assistido"
      : d.contextoMesa ? "debito" : "consequencia";
    if (d.fechamento !== fechamentoEsperado)
      problema(`${d.snsId}: fechamento ${tx(d.fechamento)} != ${fechamentoEsperado}`);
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
      || d.custo.subCustos.some((sc) => !txt(sc?.id)
        || (custoValido(sc?.custoPk) === null
          && custoValido(sc?.custoChakra) === null && !txt(sc?.formula)))))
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
    // Lote C consumo: mesma partição com o nome do que fecha.
    porFechamento: {
      consequencia: descritores.filter((d) => d.fechamento === "consequencia").length,
      debito: descritores.filter((d) => d.fechamento === "debito").length,
      assistido: descritores.filter((d) => d.fechamento === "assistido").length },
    rotulosFechamento: congelar({
      consequencia: "fechado-consequência (sistema resolve sem mesa)",
      debito: "fechado-débito (custo/rolagem/card fechados; consequência da mesa)",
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

function resolverCustoChakra(custo, nivelUsado, ctx = {}) {
  // Onda 119: fórmula resolvível vence número fixo junto (o fixo era
  // o placeholder do catálogo — kajousatsu 1 contra "1/nível usado");
  // fórmula texto não apaga custo fixo conhecido. v3.77.341: nível
  // do Poder/Ocultismo vêm do contexto de quem usa.
  const resolvido = resolverCustoFormulaRestrito(custo?.formula,
    { ...ctx, nivelUsado, comprado: ctx.comprado ?? ctx.nivelPoder ?? null,
      ocultismo: ctx.ocultismo ?? null });
  if (resolvido !== null) return resolvido;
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
  // v3.77.357 lote C: subação escolhida cobra o custo dela
  // (chakra fórmula/fixo + Pontos de Visão); sem subId, efeito de
  // subações não cobra o principal grátis — chakra null/exige.
  const sub = subId
    ? listaOu(custo.subCustos).find((sc) => sc?.id === subId) ?? null
    : null;
  const chakra = sub
    ? resolverCustoChakra(
        { chakra: sub.custoChakra ?? null, formula: sub.formula ?? null },
        // nível da subação é o do efeito usado nela (Enton = Katon),
        // não o nível mínimo do container (Kagutsuchi Nv 10)
        Math.max(1, Math.min(10, inteiro(nivelBruto, nivelUsado))),
        obj(opcoes))
    : custo.subCustos?.length ? null
    : resolverCustoChakra(custo, nivelUsado, obj(opcoes));
  const visao = custoValido(sub?.custoVisao ?? custo.visao);
  // Onda 84: PK de sub-efeito só com subId escolhido — nunca o mínimo.
  const pk = custoValido(custo.pk ?? (subId
    ? listaOu(custo.subCustos).find((s) => s?.id === subId)?.custoPk ?? null : null));
  const vitalidade = custoValido(custo.vitalidade);
  const argila = custo.argilaFormula === "fixo:1" ? 1
    : custo.argilaFormula === "nivelUsado" ? nivelUsado : null;
  const mudancas = [];
  if (chakra) mudancas.push({ caminho: "recursos.chakra.atual", delta: -chakra, min: 0 });
  if (vitalidade) mudancas.push({ caminho: "recursos.vitalidade.atual", delta: -vitalidade, min: 0 });
  if (pk) mudancas.push({ caminho: "recursos.pk.atual", delta: -pk, min: 0 });
  if (argila) mudancas.push({ caminho: "recursosEspeciais.argila.atual", delta: -argila, min: 0 });
  if (visao) mudancas.push({ caminho: "recursosEspeciais.visao.atual", delta: -visao, min: 0 });
  const proposta = {
    nivelUsado, subId, exigeSubAcao: (custo.subCustos?.length ?? 0) > 0 && !sub,
    custoResolvido: { chakra, vitalidade, pk, argila, visao },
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
  veneficio: "Venefício", pontosSuika: "Pontos Suika",
  pontosAgua: "Pontos de água (extra do dobro)",
  areaDiametroMax: "Área circular, diâmetro máximo (m)",
  precisaoAtaque: "Precisão de ataque", precisaoDefesa: "Precisão de defesa",
  precisaoTeste: "Precisão de teste", danoFixo: "Dano fixo",
  ignoraDureza: "Ignora dureza", critico: "Margem de crítico",
  dureza: "Dureza", bombasArgila: "Bombas de argila",
  vitalidadeAliado: "Vitalidade do aliado", chakra: "Chakra",
  chakraDreno: "Chakra drenado do alvo",
  chakraAlvoFalha: "Chakra que o alvo perde se falhar",
  alcanceSensorRaio: "Raio de busca (m)",
  vitalidadeClone: "Vitalidade do clone",
  sangueRitual: "Resultado nos dados que obtém sangue p/ o ritual (grau 3, sem sangramento)",
  fintaLivreAcrobacia: "Finta como ação livre, parâmetro Acrobacia",
  aptidoesManobra: "Aptidões de manobra concedidas (só armado)",
  tecnicasSadico: "Técnicas do Combatente Sádico",
  nivelCompartilhadoMei: "Nível compartilhado Futton/Youton",
  sombrasRinbo: "Sombras do Rinbo (1x/cena; sem custo)",
  vitalidadeReservaZetsu: "Vitalidade no Clone Reserva",
  chakraReservaZetsu: "Chakra no Clone Reserva"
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
  // R21 Hibon: bonificação só anuncia se foi a escolhida
  // (flag hibonBonus do ator; Dano repetido anuncia +2).
  const hibonEscolhas = listaOu(
    ator?.flags?.["shinobi-no-sho"]?.hibonBonus)
    .filter((x) => typeof x === "string");
  const hibonVale = (seletor) => ({
    danoBase: hibonEscolhas.filter((x) => x === "dano").length,
    dureza: hibonEscolhas.includes("dureza") ? 1 : 0,
    difResistencia: hibonEscolhas.includes("dif") ? 1 : 0
  })[seletor] ?? 0;
  for (const snsId of sns) {
    const d = descritorPorSnsId(snsId);
    if (!d) continue;
    for (const m of d.modificadores) {
      const ehHibon = d.snsId.endsWith("-hibon.hibonNinpou");
      if (ehHibon && !hibonVale(m.seletor)) continue;
      const mEfetivo = ehHibon && m.seletor === "danoBase"
        ? { ...m, valor: hibonVale(m.seletor) } : m;
      const rotulo = ROTULO_SELETOR_RESTRITO[m.seletor] ?? m.seletor;
      const valor = typeof mEfetivo.valor === "number"
        ? `${mEfetivo.valor > 0 ? "+" : ""}${mEfetivo.valor}` : String(mEfetivo.valor);
      linhas.push({ snsId: d.snsId, efeitoId: d.snsId.split(".").pop(),
        nome: d.nome, seletor: m.seletor, valor: mEfetivo.valor,
        texto: `${_estadoPassivaH1H2(d) === "assistido" ? "Assistido (mesa/cena)" : "Aplica"}: ${rotulo} ${valor}${m.predicado?.texto ? ` (${m.predicado.texto})` : ""} (${d.nome})` });
    }
  }
  return linhas;
}

/* ---
 * v3.77.324 — Lote 4 parte 2: 81 passivas H1/H2 (efeito restrito,
 * superficie passiva). Classificacao honesta por efeito:
 * aplicado = motor ja soma (derivado/modo/plano lote 4), nao dobra;
 * executavel = numero fechado somado por planoPassivasH1H2 quando
 * o contexto fecha o predicado do livro; assistido = cena/mesa,
 * sem numero inventado. GAS nao revisa estas passivas.
 * --- */
const _PASSIVA_APLICADA = congelar({
  armaduraDeRaiosNivel1: "modo Armadura de Raios: dureza/deslocamento derivados (H1 p. 64-65)",
  armaduraDeRaiosNivel2: "modo Armadura de Raios + nota de dano no executor (H1 p. 65)",
  armaduraDeRaiosNivel3: "modo Armadura de Raios + nota de dano no executor (H1 p. 65)",
  rinneganAptidao: "chakra maximo -10% derivado (H1 p. 65-67)",
  shurado: "sub-acoes do plano lote 4 (H1 p. 67)",
  jigokudo: "sub-acoes do plano lote 4 (H1 p. 67-68)",
  gakido: "sub-acoes do plano lote 4 (H1 p. 68-69)",
  chikushodo: "sub-acoes do plano lote 4 (H1 p. 69-71)",
  marcaDeFerro: "Satetsu +1 dano ja no plano lote 4 (H2 p. 64)",
  shikigamiNoMaiNivel1: "Kami +1 dano/+1 Dif ja no plano lote 4; dano p/ PK em planoDanoKami (H1 p. 60-61)",
  acuidadePerfeita: "Acuidade em bonusAptidoes/_acuidadeVale (H2 p. 23)",
  instintoDeBatalha: "teto de penalidade no motor (H2 p. 22; LB p. 244)",
  resistenciaInsaciavel: "dureza de corpo derivada, maior vence (H2 p. 30)",
  possessaoDaSerpenteBranca: "compartimentos sem penalidade no resumo (H2 p. 41)",
  imortalidade: "imune a Morrendo no motor de dano/estabilizar (H2 p. 44-45)",
  usarArmaArsenal: "proficiencia em penalidadeUsarArma (H2 p. 22)",
  tubosDeAr: "dano Fuuton em bonusElementoNatural (H2 p. 49)",
  elementoNaturalTerra: "dano Doton em bonusElementoNatural (H2 p. 71)",
  barreiraRegenerativa: "sub-acao renovar do plano lote 4 (H2 p. 123)",
  elementosIrrestritos: "afinidade elemental liberada no motor (H2 p. 134)",
  predadorAquatico: "dureza de corpo derivada, maior vence (H1 p. 8)",
  elementoNaturalSuiton: "dano Suiton em bonusElementoNatural (H1 p. 8-9)",
  suika: "Pontos Suika maximos derivados 3x Vigor (H1 p. 10-12)",
  armaduraOssea: "dureza de corpo derivada, maior vence (H1 p. 15)",
  laminaDaLua: "Acuidade em bonusAptidoes (H1 p. 18)",
  sensibilidadeAuditiva: "Sensor Limitado audição Rastrear 8/12 em sensores.mjs; imune a exclusivo Ototon é da mesa no dano (H2 p. 48)",
  selosEspeciais: "selos com 1 mão no gate de selos e sem −3/concentração em combate próximo no executor (H1 p. 18); Golpear defendido é da mesa",
  seisBracos: "selos segurando objeto no gate de selos, 1 mão livre/lado (H2 p. 33-34); combate conta como 2 braços",
  arteDeCombate: "Perito: Arte soma em peritoBonusPorPericia e Pericia Inata: Arte oferta reroll (H2 p.24); Sustento dobro Ryos e economia, fora",
  jashinistaExperiente: "sangue com 13 (margem 13: 12) no gate do Ritual de Conexão (H2 p. 45); Ritual Rápido é da mesa",
  artesaoDeOssos: "dano de arma +1/dureza +2 já no item criado (planoArmaOsso, H1 p. 14-15); não soma de novo no ataque",
  // Lote C consumo — passivas Livro Básico já aplicadas em outro
  // lugar (derivado/modo/sensor/fluxo): lista sem dobrar.
  corpulencia: "Vitalidade +3×Vigor e Vigor derivado (LB p. 150-151)",
  resiliencia: "dureza/deslocamento/penalidade derivados (LB p. 151)",
  chakraExpandido: "chakra total +50% derivado (LB p. 193)",
  elementoNaturalKaton: "Sopro 4 sem poder (Esp+2, ½Esp↑) em planoUchiha; com Katon o +2 é o bônus do elemento, sem dobrar (LB pp.180-181, R17)",
  hakkenNoJutsu: "sensor olfato + custo de ativação em sensores.mjs (LB p. 164-165)",
  kaguraShingan: "sensor de chakra em sensores.mjs (LB p. 193, 222-224)",
  ryoushitsuKaguraShingan: "dobra alcance do Kagura em sensores.mjs (LB p. 223-224)",
  sharinganNv1: "modo Sharingan (ativação/Esquiva Perceptiva) (LB p. 181)",
  mangekyouSharingan: "Pontos de Visão/ofuscado no plano de gasto (LB p. 183)",
  desarmeAgressivo: "dano do Desarme no fluxo de manobra (LB p. 70)",
  eienNoMangekyouSharingan: "visaoEterno em recursosEspeciaisAutomaticos: sem gasto de visão/ofuscado (LB p. 184)"
});
/** Gate fechado por efeito: contexto -> seletores numericos que somam. */
const _PASSIVA_GATE = congelar({
  pesoDoOuro: (c) => c.origemId === "jiton2" ? ["difResistencia"] : [],
  // Corpo so com Demolicao Nivel 2 comprado; Bakuton 8 apenas
  // permite comprar de novo (H2 p.19).
  demolicao: (c) => c.origemId === "bakuton"
    && (c.alvoObjetoBarreira === true
      || (c.alvoCorpo === true && c.demolicaoNv2 === true))
    ? ["ignoraDureza"] : [],
  ouroPegajoso: (c) => c.teiaDourada === true ? ["danoBase", "dureza"] : [],
  // Lanca Retratil e item com danoArma +1 ja na base (H2 p.43-44):
  // somar de novo dobrava o dano de arma.
  usarArmasDeJashin: () => [],
  // dureza 25 é do item (H2 p.49-50), não soma no efeito.
  kyoumeiSupika: (c) => c.armaKyoumei === true ? ["danoBase"] : [],
  // dureza 20 é da flauta (H2 p.105-106), não soma no efeito.
  flautista: () => [],
  relampagoNegro: (c) => c.elemento === "raiton"
    && c.pagouChakraExtra === true ? ["critico"] : [],
  youtonCorrosivo: () => [], // tick de contato: _PASSIVA_GATILHO
  // Teste NOVO de Vigor Dif padrão-2 (não é delta na Dif alheia):
  // _PASSIVA_GATILHO abaixo.
  efeitoEstroboscopio: () => [], mumificar: () => [], congelamento: () => [],
  manipulacaoFisica: (c) => [...(c.agarrarDesarmado === true ? ["precisaoAtaque"] : []),
    ...(c.agarrarAgressivoDesarmado === true ? ["danoBase"] : [])],
  fissao: (c) => c.duplicataAtiva === true ? ["precisaoTeste"] : [],
  soumaNoKouNv2: (c) => c.tecnicaFundida === true
    ? ["difResistencia", "danoBase"] : [],
  // Decisao 5: versao da aptidao so antes de Fuuton 7, pelo
  // nivel relido da ficha; 7+ padrao, sem declaracao de cena.
  brisaDeNavalha: (c) => c.brisaVersaoAptidao === true
    ? ["danoBase"] : [],
  capacidadeDosVentos: (c) => c.lequeGiganteAfiado === true ? ["danoBase"] : [],
  artesaoDeOssos: (c) => c.armaOsso === true ? ["dureza", "danoBase"] : [],
  karamatsuNoMai: (c) => c.defesaAgarrarDesarmado === true ? ["precisaoDefesa"] : [],
  tsubakiNoMai: (c) => [2, 3].includes(nn(c.golpeMultiplo)) ? ["precisaoDefesa"] : [],
  // +2 só com Disfarce 10 (H2 p.132), provado da ficha/contexto.
  anatomiaZetsu: (c) => c.sairAgarramento === true
    && nn(c.disfarces) >= 10 ? ["precisaoDefesa"] : [],
  rakanken: (c) => c.rakankenAtivo === true ? ["forca"] : [],
  mestreDosLeques: (c) => c.amortecerQuedaLeque === true ? ["chakra"] : [],
  kujakuMyohoSacrificio: (c) => c.pagouPontoSaude === true
    ? ["danoBase", "difResistencia"] : [],
  // Lote C consumo — LB: número do descritor, predicado provado.
  milClones: (c) => c.ataqueEmGrupo === true
    && nn(c.clonesQuantidade) >= 8 ? ["danoBase"] : [],
  nidanSharingan: (c) => c.sharinganAtivo === true
    && ((c.periciaId === "prontidao" && c.contraFintar === true)
      || c.resistenciaGenjutsuOcular === true) ? ["precisaoTeste"] : [],
  regeneracao: (c) => c.resistenciaDoenca === true
    ? ["precisaoTeste"] : [] // veneno já soma no fluxo de veneno
});
/** Gatilho passivo com consequência própria (teste novo/tick):
 * planoPassivas devolve em `gatilhos`; quem rola/aplica é o motor
 * de consequência no clique Aplicar efeito (mesa declara acerto/
 * contato — parcial honesto, sem provar acerto). */
const _PASSIVA_GATILHO = congelar({
  mumificar: (c) => c.origemId === "shakuton"
    && c.efeitoId !== "mumificar" ? { tipo: "resistencia",
      atributo: "vig", difDelta: -2, sangrando: 1,
      nota: "Mumificar: dano Shakuton -> Vigor Dif padrão-2 ou Sangramento (H2 p.120-121).",
      fonte: "H2 p. 120-121" } : null,
  congelamento: (c) => c.danoHyoutonDistancia === true
    ? { id: "congelamento", tipo: "resistencia", atributo: "vig", difDelta: -2,
      condicoes: [{ id: "impedido", turnos: 1 }],
      nota: "Congelamento: dano Hyouton à distância -> Vigor Dif padrão-2 ou impedido até o fim do próximo turno (H1 p.19).",
      fonte: "H1 p. 19" } : null,
  efeitoEstroboscopio: (c) => c.origemId === "ranton"
    && c.danoDistancia === true
    && c.efeitoId !== "efeitoEstroboscopio" ? { tipo: "resistencia",
      atributo: "vig", difDelta: -2, condicoes: [],
      nota: `Efeito Estroboscópio: dano Ranton à distância -> Vigor Dif padrão-2 ou camuflagem ${nn(c.nivelPoder) >= 10 ? "total" : "parcial"} contra inimigos até o fim do próximo turno (mesa aplica a camuflagem) (H2 p.118).`,
      fonte: "H2 p. 118" } : null,
  youtonCorrosivo: (c) => c.efeitoYoutonContato === true
    ? { tipo: "tick", danoFixo: 2, turnos: null,
      nota: "Youton Corrosivo: 2 de dano fixo por turno enquanto em contato (H2 p.109).",
      fonte: "H2 p. 109" } : null,
  futtonSufocante: (c) => c.origemId === "mei"
    && c.efeitoId === "neblinaAcida" && nn(c.nivelPoder) > 0
    ? { tipo: "resistencia", atributo: "vig",
      difAbsoluta: 7 + 2 * nn(c.nivelPoder),
      condicoes: [{ id: "debilitado", turnos: 1 }],
      nota: "Futton Sufocante: Domínio do Fogo no efeito Futton em área -> Vigor Dif 7+2xnível usado ou debilitado 1 turno (H2 p.109; LB p.73).",
      fonte: "H2 p. 109" } : null
});
/** Formula fechada (valor texto) calculada com o contexto do livro. */
const _PASSIVA_FORMULA = congelar({
  // Dano base = Destreza, substituindo Des/2 + dano de arma
  // (H1 p.7): delta fechado, nao soma a Destreza inteira.
  demonioDoVento: (c) => c.armaFuumaShuriken === true
    && typeof c.danoArmaFuuma === "number"
    ? { danoBase: nn(c.destreza)
        - Math.ceil(nn(c.destreza) / 2) - c.danoArmaFuuma } : {},
  // Absoluto (Dif 9+Vigor, dano/dureza da técnica) NÃO é bônus
  // somável: vai p/ absolutos, fora de totais (v3.77.357 lote C;
  // Sawarabi dano=Vigor/dureza=2xVigor já no plano/buff, H1 p.17).
  sawarabiNoMai: (c) => c.efeitoId === "sawarabiNoMai" && nn(c.vigor) > 0
    ? { durezaAbsoluta: 2 * nn(c.vigor), danoBaseAbsoluta: nn(c.vigor),
        difResistenciaAbsoluta: 9 + nn(c.vigor) } : {},
  apagarPresenca: (c) => c.suprimido === true
    ? { difResistenciaAbsoluta: 9 + nn(c.espirito) } : {},
  ilusoesAvancadas: (c) => c.origemId === "mateki"
    ? { difResistenciaAbsoluta: 9 + nn(c.arte) } : {},
  kujakuMyohoSaimin: (c) => c.origemId === "hoshigakure"
    ? { difResistenciaAbsoluta: 8 + nn(c.nivelPoder) + Math.ceil(nn(c.inteligencia) / 2) } : {},
  ingestaoDeChakra: (c) => c.vitimaIndefesa === true
    ? { chakra: Math.ceil(nn(c.espirito) / 4) } : {},
  extracaoEnergetica: (c) => c.vitimaIndefesa === true
    ? { chakra: Math.ceil(nn(c.espirito) / (nn(c.espirito) >= 12 && nn(c.nivelPoder) >= 2 ? 3 : 4)) } : {},
  bocaDeMoldagem: (c) => c.moldarArgila === true
    ? { bombasArgila: 2 * nn(c.arte)
        + (c.peritoArte === true ? 4 : 0) + (c.inataArte === true ? 4 : 0) } : {},
  // Quem recupera é o Parasita (H2 p.130): 10+2xVigor dele
  // (ficha do hospedeiro -2, H2 p.127), não o do hospedeiro.
  regeneracaoGemea: (c) => c.hibernacao === true
    && c.soumaFundido === true
    ? { vitalidade: 10 + 2 * Math.max(0, nn(c.vigorParasita ?? (nn(c.vigor) - 2))) } : {},
  // Anatomia Gemea so fundidos (H2 pp.127-128, decisao 14).
  soumaNoKouNv1: (c) => c.soumaFundido !== true ? {}
    : c.periciaId === "atletismo" ? { precisaoTeste: 2 }
    : c.periciaId === "disfarce" ? { precisaoTeste: -4 }
    : ["procurar", "prontidao"].includes(c.periciaId) ? { precisaoTeste: 1 } : {},
  // Lote C H2 — número fechado da descrição (contexto confirma):
  terraInsaciavel: (c) => c.barreiraDoton === true
    ? { chakra: Math.ceil(nn(c.espirito) / 4) } : {}, // dreno/alvo (H2 p. 31-32)
  // Dif 9+Vigor do Parasita é absoluta do teste novo (H2
  // p.129-130), não delta somável na Dif de outro plano.
  soumaNoKouNv3: (c) => c.destruicaoParasita === true
    && c.soumaSeparado === true
    ? { difResistenciaAbsoluta: 9 + nn(c.vigorParasita ?? c.vigor),
        vitalidade: nn(c.vigorParasita ?? c.vigor),
        chakra: Math.ceil(nn(c.vigor) / 2) } : {}, // H2 p. 129-130
  kujakuMyohoCura: (c) => c.tratamentoKujaku === true
    ? { vitalidadeAliado: nn(c.nivelPoder)
        + Math.ceil(nn(c.medicina) / 2)
        + (c.peritoMedicina === true ? 1 : 0)
        + (c.inataMedicina === true ? 1 : 0) } : {}, // H2 p. 16-17
  // Lote C2 — assistidas que fecham com fato provado/cena:
  yanagiNoMai: (c) => c.armaOssoLeve === true
    ? { danoBase: Math.ceil(nn(c.destreza) / 2)
        - Math.ceil(nn(c.forca) / 2) } : {}, // Des no lugar da For (H1 p. 16)
  tessenkaNoMai: (c) => c.tsuru === true && c.hana !== true
    ? { danoBase: 4 } : c.hana === true && c.tsuru !== true
    ? { danoBase: 6 } : {}, // nunca juntas (H1 p. 17)
  reservaDeAgua: (c) => c.dominioAguaArea === true
    ? { pontosAgua: nn(c.nivelPoder) } : {}, // dobro = +nível (H1 p. 9)
  reverberacao: (c) => c.origemId === "ototon"
    && c.efeitoOtotonEscolhido === true
    ? { areaDiametroMax: 6 } : {}, // círculo máx. 6m (H2 p. 50)
  // Auditoria Hijutsus 2026-12-26 — número fechado do livro:
  // Jashinista Experiente (H2 p. 45): 13 nos dados obtém sangue
  // (grau 3, sem sangramento); margem de crítico 13 -> sangue com 12.
  // Onda 2 Hijutsus — compra com numero fechado do livro:
  mestreDeManobras: (c) => nn(c.comprasMestreManobras) > 0
    ? { aptidoesManobra: 2 * Math.min(3, nn(c.comprasMestreManobras)) } : {}, // H2 p.23-24
  combatenteSadico: (c) => nn(c.comprasCombatenteSadico) > 0
    ? { tecnicasSadico: Math.min(2, nn(c.comprasCombatenteSadico)) } : {}, // H2 p.45
  duplaLinhagem: (c) => Math.max(nn(c.nivelFutton), nn(c.nivelYouton)) > 0
    ? { nivelCompartilhadoMei: Math.max(nn(c.nivelFutton), nn(c.nivelYouton)) } : {}, // H2 p.109-110
  rinboHengoku: (c) => ({ sombrasRinbo: nn(c.nivelRinbo) >= 2 ? 4 : 1 }), // H2 p.119-120
  cloneZetsu: (c) => nn(c.vigor) >= 12
    ? { vitalidadeReservaZetsu: 3, chakraReservaZetsu: 5 } : {}, // H2 p.134
  ritualDeConexao: (c) => c.golpeJashin === true
    && c.jashinistaExperiente === true
    && nn(c.resultadoDados) === (nn(c.margemCritico) === 13 ? 12 : 13)
    ? { sangueRitual: nn(c.resultadoDados) } : {},
  // Kakuran Taijutsu (H2 p. 70): finta como ação livre ao atacar,
  // Acrobacia como parâmetro; anula Visão Acelerada (mesa/defesa).
  kakuranTaijutsu: (c) => c.fintaKakuran === true && nn(c.acrobacia) > 0
    ? { fintaLivreAcrobacia: nn(c.acrobacia) } : {},
  // Lote C consumo — LB Aburame/Hyuuga/Sarutobi (cena informa a
  // quantidade; teto do livro capa, string forjada não entra):
  kikaichuuNv1: (c) => nn(c.insetosKikaichuu) > 0
    ? { chakraDreno: Math.min(nn(c.insetosKikaichuu),
        Math.floor(nn(c.lidarComAnimais) / 2)) } : {}, // LB p. 143-144
  shokaichuu: (c) => nn(c.gruposShokaichuu) > 0
    ? { alcanceSensorRaio: 20 * Math.min(nn(c.gruposShokaichuu),
        nn(c.lidarComAnimais)) } : {}, // 20m raio/grupo (LB p. 144-145)
  kidaichuu: (c) => nn(c.kidaichuuQuantidade) > 0
    ? { chakraDreno: 2 * Math.min(nn(c.kidaichuuQuantidade),
        Math.floor(nn(c.lidarComAnimais) / 3)) } : {}, // LB p. 145-146
  // 1 grupo por nível de Lidar com Animais (LB p.146-147):
  // cena informada não cunha grupo além do teto.
  rinkaichuu: (c) => nn(c.gruposRinkaichuu) > 0
    ? { danoFixo: Math.min(nn(c.gruposRinkaichuu),
        nn(c.lidarComAnimais)),
        difResistenciaAbsoluta: 7 + nn(c.lidarComAnimais) } : {}, // LB p. 146-147
  // Só ataque básico Juuken (LB p.158); Hakke sela sem teste
  // de Vigor (p.159) — fórmula nas técnicas duplicava o selo.
  tenketsuByakugan: (c) => c.byakuganAtivo === true
    && c.efeitoId === "juukenNv1"
    && nn(c.nivelPoder) > 0
    ? { difResistenciaAbsoluta: 7 + 2 * nn(c.nivelPoder),
        chakraAlvoFalha: 2 } : {}, // LB p. 158-159
  vontadeDoFogo: (c) => c.cloneKageBunshin === true
    && nn(c.vitalidadeMax) > 0
    ? { vitalidadeClone: Math.ceil(nn(c.vitalidadeMax) / 5) } : {}, // LB p.174; 1/5 p/ cima (p.27)
  // Lote LB 2026-12-27 — assistidas com número/gate fechado:
  kikaichuuNv2: (c) => c.notarGenjutsu === true && nn(c.lidarComAnimais) > 0
    ? { notarGenjutsuLidar: nn(c.lidarComAnimais) } : {}, // LB p. 144
  sandanSharingan: (c) => c.sharinganAtivo === true
    ? { imuneFintaAcelerada: 1 } : {}, // LB p. 182
  companheiroAnimal: (c) => ["inuzuka"].includes(c.origemId)
    || c.efeitoId === "companheiroAnimal" ? ({ tamanhoCompanheiro:
    nn(c.lidarComAnimais) >= 14 ? 3 : nn(c.lidarComAnimais) >= 10 ? 2 : 1,
    companheirosExtras: (nn(c.lidarComAnimais) >= 16 ? 1 : 0)
      + (nn(c.lidarComAnimais) >= 18 ? 1 : 0) }) : {}, // LB p. 163-164
  estiloDaLotus: (c) => c.hachimonAtivo === true
    ? { aptidoesManobraLotus: 2 * Math.max(1, nn(c.comprasEstiloLotus) || 1) }
    : {}, // LB p. 207: manobras só com Hachimon ativo
  presaDePrata: (c) => ["hatake"].includes(c.origemId)
    || c.efeitoId === "espadaDeChakraBranco"
    ? { usarArmaEspadaBranca: 1 } : {}, // LB p. 155
  maximizar: (c) => ["senju", "suiton", "mokuton"].includes(c.origemId)
    ? { potencializarTodos: 1 } : {} // LB p. 175
});
const _efeitoIdDe = (d) => d.snsId.split(".").pop();
function _estadoPassivaH1H2(d) {
  const id = _efeitoIdDe(d);
  // Lote C consumo: LB entra no mesmo gate (27 passivas-texto);
  // GAS segue assistido (sem revisão destas passivas).
  if (!/H1|H2|LB/.test(d.fonte || "")
    || !d.snsId.startsWith("sns.efeito-restrito.")) return "assistido";
  if (Object.hasOwn(_PASSIVA_APLICADA, id)) return "aplicado";
  if (Object.hasOwn(_PASSIVA_GATE, id) || Object.hasOwn(_PASSIVA_FORMULA, id)
    || Object.hasOwn(_PASSIVA_GATILHO, id)
    || ["juuinkaIchi", "juuinkaNi", "shikigamiNoMaiNivel2"].includes(id))
    return "executavel";
  return "assistido";
}
export const PASSIVAS_H1H2 = congelar(DESCRITORES
  .filter((d) => d.tipoSuperficie === "passiva" && /H1|H2/.test(d.fonte || "")
    && d.snsId.startsWith("sns.efeito-restrito."))
  .map((d) => ({ snsId: d.snsId, efeitoId: _efeitoIdDe(d), nome: d.nome,
    fonte: d.fonte, estado: _estadoPassivaH1H2(d),
    nota: _PASSIVA_APLICADA[_efeitoIdDe(d)]
      ?? (_estadoPassivaH1H2(d) === "executavel"
        ? `numero fechado soma em planoPassivasH1H2 com o contexto do livro (${d.fonte})`
        : `cena/mesa decide; sem numero inventado (${d.fonte})`) })));
/** Lote C consumo — as 27 passivas-texto do Livro Básico no mesmo
 * gate/classificação (aplicado outro lugar × executável × assistido). */
export const PASSIVAS_LB = congelar(DESCRITORES
  .filter((d) => d.tipoSuperficie === "passiva" && /LB/.test(d.fonte || "")
    && d.snsId.startsWith("sns.efeito-restrito."))
  .map((d) => ({ snsId: d.snsId, efeitoId: _efeitoIdDe(d), nome: d.nome,
    fonte: d.fonte, estado: _estadoPassivaH1H2(d),
    nota: _PASSIVA_APLICADA[_efeitoIdDe(d)]
      ?? (_estadoPassivaH1H2(d) === "executavel"
        ? `numero fechado soma em planoPassivasH1H2 com o contexto do livro (${d.fonte})`
        : `cena/mesa decide; sem numero inventado (${d.fonte})`) })));
/**
 * Breakdown executavel das passivas H1/H2 possuidas: soma so o
 * numero fechado cujo predicado o contexto confirma; aplicado
 * lista sem dobrar; assistido lista sem inventar. Contexto:
 * {origemId, nivelPoder, espirito, vigor, destreza, arte,
 * inteligencia, elemento, periciaId, ...flags do predicado}.
 */
export function planoPassivasH1H2(ator, contexto = {}) {
  const c = obj(contexto);
  const totais = {}, absolutos = {}, linhas = [], aplicadas = [], assistidas = [], gatilhos = [];
  const soma = (seletor, valor, d) => {
    if (typeof valor !== "number" || !Number.isFinite(valor) || !valor) return;
    if (seletor.endsWith("Absoluta")) {
      const chave = seletor.slice(0, -"Absoluta".length);
      absolutos[chave] = valor;
      linhas.push(`${d.nome}: ${ROTULO_SELETOR_RESTRITO[chave] ?? chave} ${valor} (${chave === "difResistencia" ? "Dif absoluta" : "valor absoluto"}, não soma) (${d.fonte}).`);
      return;
    }
    // Decisão Ricardo (lote A): ignora dureza de fontes
    // diferentes vale o maior, não soma.
    totais[seletor] = seletor === "ignoraDureza"
      ? Math.max(totais[seletor] ?? 0, valor)
      : (totais[seletor] ?? 0) + valor;
    linhas.push(`${d.nome}: ${ROTULO_SELETOR_RESTRITO[seletor] ?? seletor} ${valor > 0 ? "+" : ""}${valor} (${d.fonte}).`);
  };
  const somados = new Set();
  for (const l of breakdownRestritos(ator)) {
    const d = descritorPorSnsId(l.snsId);
    if (!d || d.tipoSuperficie !== "passiva") continue;
    const id = _efeitoIdDe(d), estado = _estadoPassivaH1H2(d);
    if (estado === "aplicado") {
      if (!aplicadas.some((x) => x.efeitoId === id))
        aplicadas.push({ efeitoId: id, nome: d.nome, nota: _PASSIVA_APLICADA[id] });
      continue;
    }
    if (estado === "assistido") {
      if (!assistidas.some((x) => x.efeitoId === id))
        assistidas.push({ efeitoId: id, nome: d.nome, fonte: d.fonte });
      continue;
    }
    // executavel: uma vez por efeito (breakdown tem 1 linha/modificador)
    if (linhas.some((x) => x.startsWith(`${d.nome}:`))
      && !Object.hasOwn(_PASSIVA_FORMULA, id)) { /* segue p/ outros seletores */ }
    const gate = _PASSIVA_GATE[id]?.(c) ?? [];
    const chaveSoma = `${id}:${l.seletor}`;
    if (gate.includes(l.seletor) && typeof l.valor === "number"
      && !somados.has(chaveSoma)) {
      somados.add(chaveSoma);
      let valor = l.valor;
      if (id === "demolicao" && nn(c.nivelPoder) >= 7) valor = 3;
      // Brisa (H2 p.131): laminas = Esp/2 (p/ baixo), dano base
      // 3/lamina; base comum montada = Fuuton usado + 2.
      if (id === "brisaDeNavalha")
        valor = 3 * Math.floor(nn(c.espirito) / 2)
          - (nn(c.nivelFuuton) + 2);
      if (id === "tsubakiNoMai") valor = nn(c.golpeMultiplo) >= 3 ? -2 : -1;
      soma(l.seletor, valor, d);
    }
  }
  // formulas: 1x por efeito possuido
  const vistos = new Set();
  for (const l of breakdownRestritos(ator)) {
    const d = descritorPorSnsId(l.snsId);
    if (!d) continue;
    const id = _efeitoIdDe(d);
    if (vistos.has(id) || !Object.hasOwn(_PASSIVA_FORMULA, id)) continue;
    vistos.add(id);
    for (const [seletor, valor] of Object.entries(_PASSIVA_FORMULA[id](c)))
      soma(seletor, valor, d);
  }
  // Lote C consumo — Bastão de Suiton (item, sem descritor de
  // passiva): +1 dano base/dureza/Dif, sem selos (H2 p. 136).
  if (c.bastaoSuitonAtivo === true) {
    const bastao = { nome: "Bastão de Yagura (Bastão de Suiton)",
      fonte: "H2 p. 136" };
    soma("danoBase", 1, bastao);
    soma("dureza", 1, bastao);
    soma("difResistencia", 1, bastao);
    linhas.push("Bastão de Suiton: efeito Suiton sem selos de mão (H2 p. 136).");
  }
  const vistosGatilho = new Set();
  for (const l of breakdownRestritos(ator)) {
    const d = descritorPorSnsId(l.snsId);
    if (!d) continue;
    const id = _efeitoIdDe(d);
    if (vistosGatilho.has(id) || !Object.hasOwn(_PASSIVA_GATILHO, id)) continue;
    vistosGatilho.add(id);
    const g = _PASSIVA_GATILHO[id](c);
    if (g) { gatilhos.push({ efeitoId: id, ...g }); linhas.push(g.nota); }
  }
  return { totais, absolutos, linhas, aplicadas, assistidas, gatilhos };
}

/** Cena que só a mesa conhece: jogador informa, whitelist estrita
 * (só true; chave fora não entra — anti-forja). */
const _CENA_PASSIVAS = congelar(["tecnicaFundida", "duplicataAtiva",
  "hibernacao", "destruicaoParasita", "amortecerQuedaLeque",
  "lequeAfiado", "sairAgarramento", "defesaAgarrarDesarmado",
  "rakankenAtivo", "armaOsso", "contato", "alvoObjetoBarreira",
  "alvoCorpo", "armaOssoLeve", "tsuru", "hana", "dominioAguaArea",
  "efeitoOtotonEscolhido",
  // Lote C consumo — LB: cena que só a mesa conhece.
  "ataqueEmGrupo", "contraFintar", "resistenciaGenjutsuOcular", "notarGenjutsu",
  "resistenciaDoenca", "cloneKageBunshin",
  // Auditoria Hijutsus: golpe Jashin / finta Kakuran são da cena.
  "golpeJashin", "fintaKakuran"]);
/** Quantidades de cena (Aburame): inteiro 1-99, string não cunha. */
const _CENA_PASSIVAS_QTD = congelar(["insetosKikaichuu",
  "gruposShokaichuu", "kidaichuuQuantidade", "gruposRinkaichuu"]);
/**
 * v3.77.358 lote C — contexto REAL dos gates de planoPassivasH1H2.
 * Antes os chamadores só passavam origem/nível/atributos e 29
 * executáveis nunca disparavam. Aqui cada flag vem de fato
 * provado: efeito/origem usados, elemento, alvo mirado, modos
 * ativos, arma equipada (id estável), custo já pago, supressão
 * gravada, manobra/perícia da rolagem — ou cena informada pelo
 * jogador (whitelist). Nada derivado de nome exibido.
 * uso: {origemId, efeitoId, nivelUsado, elemento, habilidadeId,
 * danoDistancia, custoKujaku, alvo:{tipo,indefeso}, modos:{},
 * suprimido, manobraId, desarmado, periciaId, golpeMultiplo,
 * cena:{...}, espirito, vigor, destreza, arte, inteligencia,
 * medicina, peritoArte, inataArte, peritoMedicina, inataMedicina,
 * vigorParasita}
 */
export function contextoPassivasH1H2(ator, uso = {}) {
  const u = obj(uso), cena = obj(u.cena), alvo = obj(u.alvo);
  const origemId = textoTrim(u.origemId), efeitoId = textoTrim(u.efeitoId);
  const nivel = nn(u.nivelUsado ?? u.nivelPoder);
  const elemento = textoTrim(u.elemento).toLowerCase()
    || (["raiton", "katon", "suiton", "doton", "fuuton", "hyouton"]
      .includes(origemId) ? origemId : "");
  const equipados = new Set();
  for (const item of iteravelOu(ator?.items)) {
    if (item?.type !== "equipamento"
      || item.system?.equipada !== true) continue;
    for (const id of [item.system?.armaId, item.system?.equipamentoId,
      item.system?.snsId])
      if (textoTrim(id)) equipados.add(textoTrim(id));
  }
  const modos = obj(u.modos);
  const modoLigado = (id) => modos[id]?.ativo === true
    || modos[id] === true;
  const c = { origemId, efeitoId, nivelPoder: nivel, elemento,
    espirito: nn(u.espirito), vigor: nn(u.vigor),
    forca: nn(u.forca),
    destreza: nn(u.destreza), arte: nn(u.arte),
    inteligencia: nn(u.inteligencia), medicina: nn(u.medicina),
    // Disfarces provado da ficha (Anatomia Zetsu, H2 p.132);
    // chamador pode informar o valor efetivo.
    disfarces: nn(u.disfarces ?? u.disfarce
      ?? ator?.system?.pericias?.disfarces?.valor),
    vigorParasita: u.vigorParasita == null ? undefined
      : nn(u.vigorParasita),
    peritoArte: u.peritoArte === true, inataArte: u.inataArte === true,
    peritoMedicina: u.peritoMedicina === true,
    inataMedicina: u.inataMedicina === true,
    // Lote C consumo — LB: Lidar/clones/Vit provados pelo chamador.
    lidarComAnimais: nn(u.lidarComAnimais),
    clonesQuantidade: nn(u.clonesQuantidade),
    vitalidadeMax: nn(u.vitalidadeMax),
    // Auditoria Hijutsus: dados/margem/Acrobacia da rolagem provada.
    nivelFutton: nn(u.nivelFutton), nivelYouton: nn(u.nivelYouton),
    nivelRinbo: nn(u.nivelRinbo),
    resultadoDados: nn(u.resultadoDados),
    margemCritico: nn(u.margemCritico),
    acrobacia: nn(u.acrobacia),
    golpeMultiplo: nn(u.golpeMultiplo),
    periciaId: /^[a-zA-Z]+$/.test(textoTrim(u.periciaId))
      ? textoTrim(u.periciaId) : "" };
  for (const chave of _CENA_PASSIVAS)
    if (cena[chave] === true) c[chave] = true;
  // Decisao 14: Souma fundido/separado relido da ficha
  // (flag soumaEstado; sem flag = fundido, padrao H2 p.127).
  // Cena/opts nao cunham estado.
  const soumaEstado = ator?.flags?.["shinobi-no-sho"]?.soumaEstado;
  c.soumaFundido = soumaEstado !== "separado";
  c.soumaSeparado = soumaEstado === "separado";
  for (const chave of _CENA_PASSIVAS_QTD)
    if (Number.isInteger(cena[chave]) && cena[chave] > 0)
      c[chave] = Math.min(99, cena[chave]);
  // modos doujutsu provados (Tenketsu/Nidan, LB p. 158-159, 182)
  if (modoLigado("byakugan")) c.byakuganAtivo = true;
  if (modoLigado("sharingan")) c.sharinganAtivo = true;
  if (modoLigado("hachimon")) c.hachimonAtivo = true;
  // alvo mirado prova corpo/objeto e vítima indefesa (condição)
  if (["objeto", "barreira"].includes(textoTrim(alvo.tipo)))
    c.alvoObjetoBarreira = true;
  if (textoTrim(alvo.tipo) === "corpo") c.alvoCorpo = true;
  if (alvo.indefeso === true) c.vitimaIndefesa = true;
  // efeito usado prova o predicado do livro
  if (origemId === "gorudogumo"
    && !["seisBracos", "ouroPegajoso", "olhoDeAranha"].includes(efeitoId)
    && efeitoId) c.teiaDourada = true; // técnica de teia (H2 p. 34)
  if (origemId === "mateki" && efeitoId
    && efeitoId !== "flautista") c.flautaAlvo = true; // H2 p. 105-108
  if (origemId === "mei" && c.contato === true)
    c.efeitoYoutonContato = true; // contato é da cena (H2 p. 108-113)
  if (efeitoId === "laminaDeVento") {
    // Decisao 5: Fuuton comprado relido dos itens (poder dono);
    // opts/cena nao cunham a versao da aptidao.
    let nivelFuuton = 0;
    for (const item of iteravelOu(ator?.items)) {
      const sys = obj(item?.system);
      if (item?.type === "jutsu" && textoTrim(sys.poderId) === "fuuton"
        && !textoTrim(sys.efeitoId))
        nivelFuuton = Math.max(nivelFuuton,
          nn(sys.nivelComprado ?? sys.nivel));
    }
    c.nivelFuuton = nivelFuuton;
    if (nivelFuuton >= 5 && nivelFuuton < 7)
      c.brisaVersaoAptidao = true;
  }
  if (efeitoId === "bocaDeMoldagem") c.moldarArgila = true;
  if (efeitoId === "barreira" && elemento === "doton")
    c.barreiraDoton = true; // Terra Insaciável (H2 p. 31-32)
  if (efeitoId === "kujakuMyohoCura") c.tratamentoKujaku = true;
  // distância: habilidade CD ou informado; Ranton/Hyouton somam Dif-2
  const distancia = u.danoDistancia === true
    || textoTrim(u.habilidadeId) === "cd";
  if (distancia) c.danoDistancia = true;
  if (distancia && elemento === "hyouton")
    c.danoHyoutonDistancia = true;
  if (origemId === "ranton" && efeitoId
    && efeitoId !== "efeitoEstroboscopio") c.danoDistancia = true;
  // arma equipada (id estável) prova o gate da arma
  if (equipados.has("lancaRetratil")) c.armaJashin = true;
  // Bastão de Yagura empunhado + efeito Suiton/Sanbi Suiton (H2 p. 136)
  if ((equipados.has("bastaoDeYagura")
      || equipados.has("sns.equipamento.bastaoDeYagura"))
    && ["suiton", "sanbiSuiton"].includes(origemId))
    c.bastaoSuitonAtivo = true;
  if (equipados.has("altoFalanteRessonante")
    || equipados.has("kyoumeiSupika")) c.armaKyoumei = true;
  const fuumaEquipada = [...equipados]
    .find((id) => id.startsWith("fuuma"));
  if (fuumaEquipada) {
    c.armaFuumaShuriken = true;
    const danoFuuma = armaTabelaPorId(fuumaEquipada)?.danoArma;
    if (typeof danoFuuma === "number") c.danoArmaFuuma = danoFuuma;
  }
  if (equipados.has("lequeGigante") && c.lequeAfiado === true)
    c.lequeGiganteAfiado = true;
  if (!equipados.has("lequeGigante")) delete c.amortecerQuedaLeque;
  for (const item of iteravelOu(ator?.items)) {
    if (item?.type !== "equipamento"
      || item.system?.equipada !== true) continue;
    if (textoTrim(item.system?.snsId).startsWith("sns.arma-osso.")
      && textoTrim(item.system?.categoria).toLowerCase() === "leve")
      c.armaOssoLeve = true; // Yanagi (H1 p. 16)
  }
  // custo/modo/estado já pagos ou gravados
  if (nn(u.custoKujaku) > 0) c.pagouPontoSaude = true;
  if (modoLigado("relampagoNegro") && elemento === "raiton")
    c.pagouChakraExtra = true; // só Raiton (H2 p. 104)
  const flags = obj(ator?.flags?.["shinobi-no-sho"]);
  if (u.suprimido === true || flags.supressaoChakra === true)
    c.suprimido = true;
  // manobra da rolagem (agarrar desarmado etc.)
  if (u.desarmado === true && textoTrim(u.manobraId) === "agarrar")
    c.agarrarDesarmado = true;
  if (u.desarmado === true
    && textoTrim(u.manobraId) === "agarrarAgressivo")
    c.agarrarAgressivoDesarmado = true;
  if (textoTrim(u.manobraId) === "sairAgarramento")
    c.sairAgarramento = true;
  // Auditoria Hijutsus: posse provada por item (talento ou efeito
  // escolhido do container), nunca por nome exibido.
  // Onda 2: compras repetidas contam dos itens (talento ou
  // efeito escolhido do container), nunca de nome exibido.
  const contarCompra = (id) => [...iteravelOu(ator?.items)]
    .reduce((soma, item) => soma
      + (obj(item?.system).aptidaoId === id ? 1 : 0)
      + listaOu(obj(item?.system).efeitosEscolhidos)
        .filter((x) => x === id).length, 0);
  c.comprasMestreManobras = contarCompra("mestreDeManobras");
  c.comprasCombatenteSadico = contarCompra("combatenteSadico");
  c.comprasEstiloLotus = contarCompra("estiloDaLotus");
  // Demolicao Nivel 2: talento nivel 2 ou compra repetida (H2 p.19).
  c.demolicaoNv2 = contarCompra("demolicao") >= 2
    || [...iteravelOu(ator?.items)].some((item) =>
      obj(item?.system).aptidaoId === "demolicao"
      && nn(obj(item?.system).nivel
        ?? obj(item?.system).nivelComprado) >= 2);
  for (const item of iteravelOu(ator?.items)) {
    const sys = obj(item?.system);
    if (sys.aptidaoId === "jashinistaExperiente"
      || listaOu(sys.efeitosEscolhidos).includes("jashinistaExperiente"))
      c.jashinistaExperiente = true;
  }
  return c;
}

/** Juuinka (H1 p. 54-57): 2 bonus da lista no Ichi, escolha na
 * criacao sem alterar; Ni soma Acelerado + Chakra 20 (1x/cena),
 * cada um trocavel por 1 bonus da lista na compra. Bonus nao
 * repetem (nao acumula consigo). */
export const JUUINKA_BONUS = congelar([
  { id: "forca", nome: "Forca +4", seletor: "forca", valor: 4 },
  { id: "danoBase", nome: "Dano Base +2", seletor: "danoBase", valor: 2 },
  { id: "precisaoAtaque", nome: "Precisao de Ataque +1", seletor: "precisaoAtaque", valor: 1 },
  { id: "precisaoDefesa", nome: "Precisao de Defesa +1", seletor: "precisaoDefesa", valor: 1 },
  { id: "difResistencia", nome: "Dificuldades de Tecnicas +1", seletor: "difResistencia", valor: 1 },
  { id: "durezaCorpo", nome: "Dureza de Corpo +1", seletor: "durezaCorpo", valor: 1 }
]);
export function planoJuuinka(o = {}) {
  const { estagio, escolhidos, trocasNi } = obj(o);
  const est = nn(estagio);
  const esc = listaOu(escolhidos).filter((x) => typeof x === "string");
  const ids = new Set(JUUINKA_BONUS.map((b) => b.id));
  const erro = (motivo) => ({ ok: false, motivo, totais: {},
    acelerado: false, chakraCena: 0, linhas: [] });
  if (![1, 2].includes(est)) return erro("Estagio do Juuinka invalido (Ichi ou Ni, H1 p. 54-56).");
  if (esc.length !== 2 || new Set(esc).size !== 2
    || esc.some((x) => !ids.has(x)))
    return erro("Juuinka Ichi: escolha 2 bonus diferentes da lista (H1 p. 56).");
  const totais = {}, linhas = [];
  const somar = (id) => { const b = JUUINKA_BONUS.find((x) => x.id === id);
    totais[b.seletor] = (totais[b.seletor] ?? 0) + b.valor;
    linhas.push(b.nome); };
  esc.forEach(somar);
  let acelerado = false, chakraCena = 0;
  if (est === 2) {
    const trocas = trocasNi === undefined ? ["acelerado", "chakra"]
      : listaOu(trocasNi).filter((x) => typeof x === "string");
    if (trocas.length !== 2 || new Set(trocas).size !== 2
      || trocas.some((x) => !["acelerado", "chakra"].includes(x) && !ids.has(x)))
      return erro("Juuinka Ni: Acelerado e Chakra +20, cada um trocavel por 1 bonus da lista (H1 p. 56-57).");
    if (trocas.some((x) => esc.includes(x)))
      return erro("Juuinka Ni: troca nao repete bonus do Ichi (nao acumula, H1 p. 56).");
    for (const t of trocas) {
      if (t === "acelerado") { acelerado = true; linhas.push("Acelerado"); }
      else if (t === "chakra") { chakraCena = 20; linhas.push("Chakra +20 (1x/cena)"); }
      else somar(t);
    }
  }
  return { ok: true, estagio: est, escolhidos: esc, totais,
    acelerado, chakraCena, linhas,
    nota: "Forca +4 nao acumula com Dano Base +2 no dano corporal (H1 p. 56)." };
}

/** Kamijutsu (H1 p. 60-61): com Shikigami no Mai, dano pode ir
 * p/ Pontos Kami em vez da Vitalidade; fogo/Katon dobra o custo
 * em PK no Nv 1 (Nv 2 sem desvantagem). PK curto: resto na Vit. */
export function planoDanoKami(o = {}) {
  const { dano, pkAtual, nivelShikigami, tipoDano } = obj(o);
  const d = nn(dano), pk = nn(pkAtual), nivel = nn(nivelShikigami);
  const fogo = /fogo|katon/i.test(typeof tipoDano === "string" ? tipoDano : "");
  if (!nivel || !d || !pk)
    return { pkGasto: 0, danoVitalidade: d, pkRestante: pk, fogo,
      nota: nivel ? "" : "Sem Shikigami no Mai ativo: dano na Vitalidade (H1 p. 60-61)." };
  const custoPorDano = fogo && nivel < 2 ? 2 : 1;
  const coberto = Math.min(d, Math.floor(pk / custoPorDano));
  const pkGasto = coberto * custoPorDano;
  return { pkGasto, danoVitalidade: d - coberto, pkRestante: pk - pkGasto,
    fogo, custoPorDano,
    nota: `${coberto} de dano nos Pontos Kami (${pkGasto} PK${custoPorDano === 2 ? ", fogo/Katon dobra no Nv 1" : ""}, H1 p. 60-61).` };
}

/* ---
 * v3.15.0 (Onda 6) — meta-aptidões de controle, gates, gatilhos e
 * Canhão restrito. Puro/testável; documents.mjs guarda o estado na
 * flag do ator e aplica no motor comum. Só efeito estruturado do
 * catálogo (catalogo-aptidoes-completo) entra; empilhamento
 * meta×Domínio no mesmo parâmetro EMPILHA (soma) — decisão de
 * Ricardo 2026-12-27 (livro não fechava; antes maior vence).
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
      { id: "alcance", rotulo: "Alcance +5m + 1m/Mecanismo", nota: "alcance +5 m + 1 m por nível de Mecanismo" } ] },
  // Lote A restantes — Controle Perfeito (LB p. 244): opt-in por
  // técnica ("pode usar"); padrão desligado = Espírito. Armado,
  // TODOS os parâmetros trocam Esp→Int (não é meta: sem ação extra).
  // GAS p. 36-37: modificador armado da técnica de ilusão propagada
  // (não é meta-aptidão; nunca junto de Técnica Acelerada/meta).
  { id: "ilusaoMusical", nome: "Ilusão Musical", fonte: "GAS p. 36-37",
    tipo: "proxima-tecnica", meta: false, opcoes: [
      { id: "musical", rotulo: "Emanação 5+Arte, Dif com Arte −1",
        nota: "emanação esférica 5 m + Arte; todos na área exceto o usuário testam (surdos imunes), 2 mãos no instrumento, sem selos" } ] },
  { id: "controlePerfeito", nome: "Controle Perfeito", fonte: "LB p. 244",
    tipo: "proxima-tecnica", meta: false, opcoes: [
      { id: "inteligencia", rotulo: "Inteligência no lugar do Espírito",
        parametroEspInt: true } ] }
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
    difResistenciaDelta: 0, difPericiaDelta: 0, impactoDifComum: null,
    areaMultiplicador: 1,
    alcanceMultiplicador: 1, alcanceMetaTipo: null, alcanceMetaTipos: [],
    parametroEspInt: false,
    ilusaoMusical: null,
    consumir: [], manter: [], notas: [] };
  // Mesmo parâmetro de fontes meta×Domínio: empilha/soma
  // (decisão Ricardo 2026-12-27).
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
    // GAS p.53–55: Inflamável não usa meta-aptidões; Onda
    // Explosiva nunca Potencializar e, gastando o movimento
    // p/ evitar o −3, nenhum benefício de Aptidão de Técnica.
    if (meta.meta && textoTrim(ctx.efeitoId) === "inflamavel") {
      recusar("não é possível usar meta-aptidões com Inflamável (GAS p. 53–54)"); continue;
    }
    if (meta.id === "potencializar" && textoTrim(ctx.efeitoId) === "ondaExplosiva") {
      recusar("não é possível utilizar Potencializar com Onda Explosiva (GAS p. 55)"); continue;
    }
    if (meta.meta && sim(ctx.semBeneficioTecnica)) {
      recusar("Onda Explosiva com ação de movimento gasta não recebe benefício de Aptidões de Técnica (GAS p. 55)"); continue;
    }
    // GAS p. 37: Ilusão Musical nunca com meta-aptidão (nem Acelerada).
    if (meta.meta && listaOu(ativas).some((a) => a?.id === "ilusaoMusical")) {
      recusar("Ilusão Musical armada proíbe meta-aptidão junto (GAS p. 37)"); continue;
    }
    if (meta.id === "ilusaoMusical") {
      const aplicavel = ["encantar", "fascinar", "miragem", "magen",
        "flautaDemoniaca", "ilusoesAvancadas"].includes(textoTrim(ctx.efeitoId))
        || ["encantar", "fascinar", "miragem", "magen", "mateki"].includes(textoTrim(ctx.poderId))
        || sim(ctx.ilusaoMusicalAplicavel);
      if (!aplicavel) {
        recusar("só Encantar/Fascinar/Miragem/Magen/Flauta Demoníaca ou técnica que declare aplicar (GAS p. 37)"); continue;
      }
    }
    if (meta.meta) {
      // LB p. 72: técnica de ao menos 1 de chakra; não modifica dano corporal.
      if (!(dec(ctx.custo) >= 1)) { recusar("meta exige técnica de ao menos 1 de chakra (LB p. 72)"); continue; }
      if (sim(ctx.modificaDanoCorporal)) { recusar("não afeta técnica que modifica dano de ataque corporal (LB p. 72)"); continue; }
    }
    // Maximizar (LB p.175): no poder escolhido na compra (Mokuton
    // ou Suiton), Potencializar aplica TODOS os benefícios ao
    // mesmo tempo — cada um só se o parâmetro existir na técnica.
    // ctx.maximizarPoder = escolha gravada; sem ela, nada muda.
    const maximizar = meta.id === "potencializar"
      && textoTrim(ctx.maximizarPoder) !== ""
      && textoTrim(ctx.maximizarPoder) === textoTrim(ctx.poderId);
    if (!maximizar && meta.id === "potencializar" && opcao.id === "area" && !sim(ctx.temArea)) {
      recusar("só melhoramento cujo parâmetro exista na técnica (sem área)"); continue;
    }
    if (!maximizar && meta.id === "potencializar" && opcao.id === "alcance" && !sim(ctx.temAlcanceDistancia)) {
      recusar("dobrar alcance só em técnica à distância com teste de CD"); continue;
    }
    // Onda 119: mesmo parâmetro-existe da área/alcance — bônus/grau
    // de dano em técnica sem dano não consome a meta armada.
    if (!maximizar && ((meta.id === "potencializar" && opcao.id === "dano")
      || meta.id === "tecnicaPoderosa")
      && !temParam(ctx.dano)) {
      recusar("só melhoramento cujo parâmetro exista na técnica (sem dano)"); continue;
    }
    if (maximizar && !temParam(ctx.dano) && !sim(ctx.temArea)
      && !sim(ctx.temAlcanceDistancia)) {
      recusar("Maximizar sem parâmetro aplicável na técnica (LB p. 175)"); continue;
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
    if (maximizar) {
      if (temParam(ctx.dano)) propor("danoBaseDelta", 1, `${nome} (Maximizar)`);
      if (sim(ctx.temArea)) r.areaMultiplicador = 2;
      if (sim(ctx.temAlcanceDistancia)) {
        r.alcanceMultiplicador = 2;
        r.alcanceMetaTipos.push(meta.id);
        r.alcanceMetaTipo ??= meta.id;
      }
      r.notas.push(`Maximizar: todos os benefícios de Potencializar ao mesmo tempo em ${textoTrim(ctx.poderId)} (LB p. 175).`);
    } else propor("danoBaseDelta", opcao.danoBaseDelta, nome);
    propor("grauDelta", opcao.grauDelta, nome);
    propor("durezaDelta", opcao.durezaDelta, nome);
    propor("difResistenciaDelta", opcao.difResistenciaDelta, nome);
    propor("difPericiaDelta", opcao.difPericiaDelta, nome);
    // Leque Gigante (GAS p. 64–65): Potencializar/Técnica
    // Poderosa grátis p/ Fuuton (pré-requisitos já no armar).
    const lequeGratis = sim(ctx.lequeFuuton) && ctx.poderId === "fuuton"
      && ["potencializar", "tecnicaPoderosa"].includes(meta.id);
    if (opcao.custoDelta && !lequeGratis) r.custoDelta += opcao.custoDelta;
    if (lequeGratis) r.notas.push(`${nome}: grátis pelo Leque Gigante em Fuuton (GAS p. 64–65).`);
    if (!maximizar && meta.id === "potencializar" && opcao.id === "area")
      r.areaMultiplicador = 2; // LB p. 74: área dobrada, estruturado
    if (!maximizar && meta.id === "potencializar" && opcao.id === "alcance")
      r.alcanceMultiplicador = 2; // LB p. 74: alcance dobrado
    // Lote A2: tipos de alcance p/ consumidor calcular metros
    // reais; empilha (decisão Ricardo 2026-12-27): acumula os
    // tipos em vez de o último sobrescrever os anteriores.
    if (!maximizar && opcao.id === "alcance"
      && ["potencializar", "dominioSimples", "dominioMecanico"].includes(meta.id)) {
      r.alcanceMetaTipos.push(meta.id);
      r.alcanceMetaTipo ??= meta.id;
    }
    if (opcao.parametroEspInt) r.parametroEspInt = true;
    if (meta.id === "ilusaoMusical") {
      // GAS p. 37 (decisão Ricardo 2026-12-26): Arte no lugar
      // do parâmetro e −1 — delta estruturado leva a Dif base
      // do executor à Dif musical (Magen 8+nível+½Arte etc.).
      const musical = difIlusaoMusical({ tecnicaId: ctx.efeitoId,
        efeitoId: ctx.efeitoId, poderId: ctx.poderId, arte: ctx.arte,
        inteligencia: ctx.inteligencia, nivelUsado: ctx.nivelUsado,
        ilusaoProfunda: ctx.ilusaoProfunda, emCombate: ctx.emCombate,
        difBase: ctx.difBase ?? ctx.difComum });
      r.ilusaoMusical = musical;
      if (musical.difDelta) propor("difResistenciaDelta", musical.difDelta, nome);
      r.notas.push(musical.dif === null
        ? `${nome}: emanação ${musical.raio} m, sem Dif de resistência nesta técnica (GAS p. 36–37).`
        : `${nome}: Dif ${musical.dif} (${musical.formula}; emanação ${musical.raio} m, sem redução por múltiplos alvos, GAS p. 36–37).`);
    }
    if (opcao.nota) r.notas.push(`${nome}: ${opcao.nota} (${meta.fonte}).`);
    if (opcao.impacto) {
      const dif = dec(ctx.difComum, NaN);
      // Auditoria v358 lote B: Dif comum estruturada p/ o executor
      // rolar Vigor→Caído no acerto (antes só nota).
      if (Number.isFinite(dif)) r.impactoDifComum = Math.trunc(dif);
      r.notas.push(Number.isFinite(dif)
        ? `${nome}: alvos acertados testam Vigor Dif ${dif - 2} (Dif comum ${dif} −2) ou ficam Caídos (GAS p. 39).`
        : `${nome}: alvos acertados testam Vigor Dif comum do poder −2 ou ficam Caídos (GAS p. 39) — TODO: Dif comum não estruturada neste uso.`);
    }
    r.notas.push(`${nome} aplicada (${meta.fonte})${meta.meta ? "; ação de movimento da meta (manual)" : ""}.`);
  }
  for (const [campo, lista] of Object.entries(candidatos)) {
    // Empilha (decisão Ricardo 2026-12-27): todas as fontes no
    // mesmo parâmetro somam, contrapartida negativa (Controle)
    // inclusive — sem maior-vence.
    r[campo] = lista.reduce((soma, c) => soma + c.valor, 0);
    if (lista.filter((c) => c.valor > 0).length > 1)
      r.notas.push(`Empilhamento meta×Domínio: ${lista.map((c) => `${c.nome} ${c.valor > 0 ? "+" : ""}${c.valor}`).join(" × ")} no mesmo parâmetro — empilha, total ${r[campo] > 0 ? "+" : ""}${r[campo]}.`);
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

/** v3.77.320 — Dokujutsu, revisão do Guia Avançado p. 8–10
 * (prevalece sobre LB p. 201–202): pré-requisito Venefício 4 +
 * Químico; atributo-chave Venefício (alcance 10m+2m/Venefício,
 * tamanho 1m/Venefício, dano/Dif/dureza do poder com Venefício no
 * lugar do Espírito: 9+nível+Venefício÷2); Veneno Melhorado +2
 * Venefício p/ testes/pré-requisitos de fabricação e Dif de
 * resistência do veneno 8+Venefício (já incluso o +1 do LB — não
 * somar de novo); métodos de contágio melhorados e Venenos
 * Especiais. Pré-requisito é aviso, nunca bloqueio (filosofia do
 * sistema p/ pré-requisitos). */
export function planoDokujutsu(o = {}) {
  const { veneficio, temQuimico = false, nivelUsado } = obj(o);
  const num = (v) => (typeof v === "number" && Number.isFinite(v)
    ? Math.trunc(v) : null);
  const ven = Math.min(99, Math.max(0, num(veneficio) ?? 0));
  const nivel = Math.min(10, Math.max(1, num(nivelUsado) ?? 1));
  const faltas = [
    ...(ven < 4 ? [`Venefício 4 (atual ${ven})`] : []),
    ...(sim(temQuimico) ? [] : ["aptidão Químico"])
  ];
  const metade = Math.ceil(ven / 2);
  return { atributoChave: "veneficio", veneficio: ven, nivelUsado: nivel,
    preRequisitoOk: faltas.length === 0,
    avisoPreRequisito: faltas.length
      ? `Dokujutsu: pré-requisito não cumprido — falta ${faltas.join(" e ")} (GAS p. 8). Confirme com o mestre.`
      : "",
    alcanceMetros: 10 + 2 * ven, tamanhoMetros: ven,
    difVeneno: 8 + ven, difPoder: 9 + nivel + metade,
    danoBase: nivel + metade, dureza: nivel + metade,
    veneficioFabricacao: ven + 2,
    efeitosPermitidos: ["canhao", "orbe", "raio", "danoContinuo",
      "purificar", "flechas", "lanca", "ricochete", "coluna",
      "energizar", "nuvem", "soproDestrutivo", "missil", "correnteza",
      "ondaExplosiva", "cegante"],
    contagio: "Inalação basta chegar ao alvo (teste de Ciência Natural p/ segurar a respiração); Toque basta acertar; Corrente Sanguínea exige grau 2+; veneno consumido (GAS p. 9)",
    fonte: "GAS p. 8-10" };
}

/** v3.77.323 — Lote 4 blocos grandes parte 1: H1/H2 acoes/reacoes
 * assistidas (Rinnegan H1 p. 65-75, Nintaijutsu p. 61-65,
 * Kamijutsu p. 57-61, Mei H2 p. 108-113, Ranton p. 115-118,
 * Shouton p. 123-127, Jiton II p. 63-69). GAS nao revisa estes
 * hijutsus (so lista poderes disponiveis p/ efeitos comuns) —
 * Guia prevalece onde revisa; aqui nao ha revisao. Executor
 * fechado onde o livro fecha custo/efeito (sub-acao com custo
 * numerico, debitado); assistido honesto onde cena/mesa decide
 * (alvo, tamanho, quantidade, consequencia) ou custo nao consta
 * no bloco do efeito — nunca inventar valor. Parametros comuns:
 * dano/Dif/dureza = nivel + 1/2 Espirito (Dif soma 9), com o
 * dano/dureza adicional e alcance/tamanho de cada poder. */
export function planoLote4H1H2(origemId, efeitoId, o = {}) {
  const origem = txt(origemId) ?? "", id = txt(efeitoId) ?? "";
  // R35/R36: Jiton II (Sabaku) e Kamijutsu (extras do Shikigami)
  // incluem derivados de efeitosDeHijutsu (config) — catalogo
  // cru nao os tem.
  const lista = ["jiton2", "kamijutsu"].includes(origem)
    ? efeitosDeHijutsu(origem)
    : Object.hasOwn(EFEITOS_HIJUTSU, origem)
    ? EFEITOS_HIJUTSU[origem]
    : Object.hasOwn(EFEITOS_CLA, origem) ? EFEITOS_CLA[origem] : [];
  const efeito = lista.find((e) => e.id === id) ?? null;
  if (!efeito || !["rinnegan", "nintaijutsu", "kamijutsu", "mei",
    "ranton", "shouton", "jiton2", "kaguya", "fuuma", "hoshigaki",
    "hozuki", "yotsuki", "yuki", "jashin"].includes(origem)) return null;
  const ctx = obj(o);
  const num = (v, padrao = 0) => Math.max(0, Math.min(99,
    Math.floor(dec(v, padrao))));
  const n = Math.max(1, Math.min(10, num(ctx.nivelUsado,
    typeof efeito.nivel === "number" ? efeito.nivel : 1) || 1));
  const esp = num(ctx.espirito), forca = num(ctx.forca);
  const cd = num(ctx.cd), conc = num(ctx.concentracao);
  const metade = Math.ceil(esp / 2), metadeForca = Math.ceil(forca / 2);
  const danoComum = n + metade, difComum = 9 + n + metade;
  const fonte = efeito.fonte ?? "";
  const S = (sid, nome, acao, custoChakra, nota = "", custoPk = null,
    ganhoPk = null, custoVitalidade = null) =>
    ({ id: sid, nome, acao, custoChakra, custoPk, ganhoPk, custoVitalidade,
      executor: typeof custoChakra === "number"
        || typeof custoPk === "number"
        || typeof custoVitalidade === "number" ? "fechado" : "assistido",
      nota });
  const A = (sid, nome, acao, nota) => S(sid, nome, acao, null, nota);
  const linhas = [], subAcoes = [];
  const custoCatalogo = typeof efeito.custoChakra === "number"
    ? efeito.custoChakra : null;
  // Lote C: mesma fórmula do descritor/preview (tabela + regra
  // geral LB p. 86), não só a tabela — Mei/Ranton fecham aqui.
  const custoFormula = resolverCustoChakra(
    { formula: formulaCustoEfeitoRestrito(efeito) }, n,
    { comprado: ctx.comprado ?? null, ocultismo: ctx.ocultismo ?? null });
  let custoChakra = custoCatalogo ?? custoFormula;
  const notaCustoNaoConsta = () => linhas.push(
    `Custo de chakra não consta no bloco do efeito (${fonte}) — o sistema não debita valor inventado; mesa confere no texto.`);
  const comum = (extraDano = 0, extraDif = 0, extraDureza = 0) =>
    linhas.push(
    `Nível usado ${n}: dano comum ${danoComum + extraDano} · Dif comum ${difComum + extraDif} · dureza comum ${danoComum + extraDureza} (${fonte}).`);
  const usoPadrao = (notaMesa, acaoTexto) => subAcoes.push(custoChakra !== null
    ? S("uso", efeito.nome, acaoTexto ?? efeito.acao ?? "ver texto", custoChakra)
    : A("uso", efeito.nome, acaoTexto ?? efeito.acao ?? "ver texto", notaMesa));

  if (origem === "rinnegan") {
    linhas.push(`Rinnegan (${fonte}): chakra total −10% (doujutsu permanente, já na ficha).`);
    switch (id) {
      case "rinneganAptidao":
        // Aptidão sem custo declarado na descrição: fechado 0, sem inventar.
        subAcoes.push(S("alterarNatureza", "Alterar natureza (Rinne Ninpou)",
          "Parcial", 0, "sem custo declarado na descrição da aptidão; elemento/efeito permitido é escolha da cena"));
        linhas.push("Trocar o elemento do Rinne Ninpou é ação parcial antes de usar o poder no turno; só efeitos permitidos no elemento novo (H1 p. 65–67).");
        break;
      case "shurado":
        subAcoes.push(S("membrosAdicionais", "Membros Adicionais (até 4 braços)",
          "Movimento", 6), S("ataqueAgarrado", "Atacar alvo agarrado (braços livres)",
          "Livre", 0, "benefício dos Membros Adicionais, sem custo próprio; dano base pela metade, sem manobras/aptidões"),
          S("arsenalHumano", "Arsenal Humano (Rinne Ninpou c/ Mecanismos)",
          "ver texto", n, "usa o Rinne Ninpou (custo = nível usado, LB p. 86) trocando Espírito por Mecanismos; sem selos/Impedir Selos"));
        linhas.push("Braços até o fim da cena; com eles: não pode ser flanqueado defendendo por Bloqueio; Ataque Múltiplo pode Agarrar em todos os ataques divididos; ataque livre no agarrado com dano base pela metade (p/ cima, LB p. 27), sem manobras/aptidões. Arsenal Humano requer Rinne Ninpou 6: Mecanismos no lugar do Espírito, sem selos/Impedir Selos, sem drenagem salvo o canhão (Sopro/Míssil) (H1 p. 67).");
        break;
      case "jigokudo":
        subAcoes.push(S("invocarReiInferno", "Invocar Rei do Inferno",
          "Movimento", 6), S("interrogar", "Interrogar (Rei do Inferno)",
          "Padrão", 0, "sem custo declarado na descrição da aptidão; vítima indefesa e respostas são da cena"));
        linhas.push("Mentiu/recusou: Vigor Dif 9 ou morre (língua consumida); verdade/sucesso = exausto; capanga falha automático (H1 p. 67–68).");
        break;
      case "ningendo":
        subAcoes.push(S("uso", "Ler mente / extrair alma", "Completa", 7));
        linhas.push(`Só alvo indefeso; concentração: Espírito Dif ${9 + conc} (9+Concentração ${conc}) por turno, dano fixo ${conc}/turno; 4º turno Vigor Dif 9 ou morre; capanga falha automático (H1 p. 68).`);
        break;
      case "gakido":
        subAcoes.push(S("absorverTecnica", "Absorver Técnica (Fūjutsu Kyūin)",
          "Reação", 0), S("absorverChakra", "Absorver Chakra (vítima indefesa)",
          "Padrão", 0), S("curaFerimentos", "Curar ferimento permanente ao absorver",
          "ver texto", 0, "benefício ao absorver; usar a aptidão não custa chakra (texto); não cura membro perdido"));
        // Metade p/ cima (LB p. 27, qualquer parâmetro).
        linhas.push(`Absorver Técnica: reação, LM contra o ataque; absorve técnica de custo até ${Math.ceil(esp / 2)} (metade do Espírito ${esp}, p/ cima); Absorver Chakra: ${Math.ceil(esp / 2)}/turno por concentração; não recebe o chakra absorvido; absorver Senjutsu sem o poder vira pedra (H1 p. 68–69).`);
        break;
      case "chikushodo":
        // Kuchiyose comum (LB p. 224): custo 2x nível usado; nível do
        // Kuchiyose = nível do Rinne Ninpou (descrição do Caminho).
        subAcoes.push(S("invocar", "Invocar criatura do Caminho Animal",
          "Padrão", 2 * n, "Kuchiyose comum: 2x nível usado; 8 criaturas únicas, tamanho mín. Enorme; todas = capangas"),
          S("divisaoAnimal", "Divisão Animal (Cachorro Quimera)", "Livre", 0),
          S("camuflagemCamaleao", "Camuflagem do Camaleão Quimera",
          "ver texto", 0, "técnica da criatura, sem custo declarado; Camuflagem Total imóvel, rastreável por ocular/chakra"));
        linhas.push("8 criaturas únicas, tamanho mínimo Enorme; invocar todas = capangas; Cachorro divide ao zerar Vitalidade até Médio, sem custo/ação (H1 p. 69–71).");
        break;
      case "tendoLevitarAcelerar":
        custoChakra = 1;
        subAcoes.push(S("levitar", "Levitar", "Movimento", 1),
          S("acelerar", "Acelerar (na Corrida)", "Livre", 1));
        linhas.push(`Levitar até ${esp} m (1 m/Espírito ${esp}), só vertical; desfazer é livre. Descanso Tendō: 1 turno por cada 5 de chakra gasto em técnica Deva, divisão p/ cima (LB p. 27: 1 de chakra já gera 1 turno de descanso; H1 p. 71–72) — mesa acompanha o descanso.`);
        break;
      case "tendoRepelir": {
        const custoDefendida = typeof ctx.custoTecnicaDefendida === "number"
          && Number.isFinite(ctx.custoTecnicaDefendida)
          ? Math.max(0, Math.floor(ctx.custoTecnicaDefendida)) : null;
        subAcoes.push(S("repelirReativo", "Repelir Reativo (ataques básicos)",
          "Reação", 0), custoDefendida !== null
          ? S("repelirDefensivo", "Repelir Defensivo (anula jutsu)",
            "Movimento", custoDefendida, "custo obrigatoriamente igual ao da técnica defendida (descrição)")
          : A("repelirDefensivo", "Repelir Defensivo (anula jutsu)",
            "Movimento", "informe o custo da técnica defendida — o débito é igual a ele"),
          S("repelirOfensivo", "Repelir Ofensivo (Míssil/Onda Explosiva)",
            "ver texto", n, "efeito do Rinne Ninpou: custo = nível usado (LB p. 86), +4 dano, Sucesso Automático")); }
        linhas.push("Reativo: LM, campo de 1 m. Ofensivo: +4 de dano, Sucesso Automático (grau ainda rola); defesas especiais no texto (H1 p. 72). Descanso Tendō: 1 turno/5 de chakra — mesa acompanha.");
        break;
      case "tendoAtrair": {
        const tam = typeof ctx.tamanhoAlvo === "string" ? ctx.tamanhoAlvo : "";
        const custoTam = Object.hasOwn(CUSTO_ATRAIR_BANSHO, tam)
          ? CUSTO_ATRAIR_BANSHO[tam] : null;
        const atrair = (sid, nome, acao) => custoTam !== null
          ? S(sid, nome, acao, custoTam, `custo pelo tamanho ${tam} (tabela da descrição)`)
          : A(sid, nome, acao, "informe o tamanho do alvo — custo Pequeno 1, Médio 3, Grande 5, Enorme 7, Imenso 9");
        subAcoes.push(atrair("atrairObjetos", "Atrair Objetos", "Parcial"),
          atrair("atrairCriaturas", "Atrair Criaturas", "Padrão")); }
        linhas.push(`Alcance ${10 + 2 * esp} m (10+2×Espírito ${esp}); custo por tamanho: Pequeno +1, Médio +3, Grande +5, Enorme +7, Imenso +9; impedir: LM Dif ${9 + cd} (técnica) ou Força Dif ${5 + cd}; criatura atraída indefesa até o fim do turno do usuário; a base do "+" da tabela não consta no texto — cobrado o valor da tabela (H1 p. 73).`);
        break;
      case "gedoReceptor":
        subAcoes.push(S("criarReceptor", "Criar Receptor de Chakra",
          "Parcial", 1), S("obstruirChakra", "Obstruir Chakra (paralisar)",
          "Padrão", 8));
        linhas.push(`Receptor: arma leve de perfuração, dano de arma 2, crítico 15–16, dureza ${esp} (1/Espírito). Obstruir: paralisado sem testes; sair: completa + Vigor Dif ${9 + esp}; aliado retira com padrão (H1 p. 73).`);
        break;
      case "gedoReanimacao":
        // Dúvida 13 (Ricardo, 2026-12-26): sem custo de ativação;
        // subação fechada 0 (card "sem custo"), cena segue da mesa.
        subAcoes.push(S("reanimar", "Reanimar/controlar corpos (até 6)",
          "ver texto", 0, "sem custo de ativação; cadáveres, caminhos copiados e concentração são da cena/mesa"),
          S("transmissaoVisual", "Transmissão Visual (visão compartilhada)",
          "ver texto", 0, "sem custo de ativação; passiva de cena/mesa: sem surpresa/flanco/finta se um corpo vê a origem"));
        linhas.push("Sem custo de ativação: ações e custos de chakra são consumidos pelo próprio corpo reanimado (H1 p. 73–74). Corpos: ficha em vida, −3 de precisão, sem poderes/aptidões próprios, 1 Caminho copiado cada; usuário concentrado e imóvel (indefeso), alcance de controle 30 km (H1 p. 73–74).");
        break;
      case "gedoCaminhosMaiores":
        subAcoes.push(A("animalMaior", "Caminho Animal Maior (invocar corpos)",
          "ver texto", "custo não consta; corpos invocados são da cena/mesa"),
          S("devaRepelirMaior", "Deva Maior — Repelir ampliado", "Completa",
          2 * n, "dobro do custo do Repelir Ofensivo (nível usado) e dos parâmetros"),
          S("chibakuTensei", "Deva Maior — Chibaku Tensei", "Completa", 10));
        linhas.push(`Chibaku Tensei: bola a 75 m, atrai em 100 m por concentração; resistir Dif ${11 + cd} (11+CD ${cd}) sem defesas básicas; absorção ${5 * esp} (esfera) / ${10 * esp} (planetoide), dureza zero; queda: Agilidade/Prontidão Dif 27 ou 40 de dano fixo (H1 p. 74–75).`);
        break;
      case "gedoNarakaMaior": {
        const qtd = Math.min(esp, num(ctx.quantidadeChakra));
        subAcoes.push(qtd > 0
          ? S("curarCorpo", "Curar corpo reanimado (Rei do Inferno)", "Completa", qtd)
          : A("curarCorpo", "Curar corpo reanimado (Rei do Inferno)",
            "Completa", "quantidade é escolha da mesa — informe o chakra (1 = 3 Vitalidade, máx. Espírito)"));
        linhas.push(`1 de chakra recupera 3 de Vitalidade, máximo ${esp} (Espírito) por uso${qtd > 0 ? `; ${qtd} de chakra = ${3 * qtd} de Vitalidade` : ""}; manter na boca por concentração repete a cura por turno (H1 p. 75).`);
        break; }
        break;
      case "gedoCaminhoDaVida":
        // Decisão Ricardo 2026-12-27: revivido volta com
        // Vitalidade cheia (livro não fecha a quantidade).
        subAcoes.push(S("uso", "Caminho da Vida (reviver)", "Completa", 0,
          "exige ao menos 1 de chakra (não cobra); marque com T quem revive — volta com Vitalidade cheia e o usuário dá a própria vida"));
        linhas.push("Revive os mortos recentemente pelo usuário ou um único alvo (marcados com T), dando a própria vida em troca; revivido volta com Vitalidade cheia; sem testes (H1 p. 75).");
        break;
      case "gedoMazo":
        subAcoes.push(S("uso", "Invocar Gedō Mazō", "Completa", 10));
        linhas.push("Tamanho incrível, dureza zero, absorção 200, concentração; varre almas a 100 m (sucesso automático, morte instantânea); usuário indefeso permanente até tratamento médico (H1 p. 75).");
        break;
      default: usoPadrao("cena/mesa decide");
    }
  } else if (origem === "nintaijutsu") {
    const dano = n + metadeForca, dif = 7 + n + metadeForca;
    if (id === "nintaijutsuPoder") {
      subAcoes.push(S("avancoRapido", "Avanço Rápido (mín. 10 m)", "Completa", 0,
        "parte do efeito usado (custo já no efeito); sem curva/desvio; finta acelerada se acelerado"));
      linhas.push(`Dano comum nível usado + ½ Força (cima): Nv ${n} = ${dano}; Dif de resistência 7+nível+½ Força = ${dif}; alcance Toque, teste de CC; custo segue o Ninpou = nível usado, salvo Força Bruta zero (H1 p. 61–62). Restrições: sem aptidão de técnica; sem aptidão de manobra (exceto Força Bruta); dano sem aptidão de combate (H1 p. 61).`);
    } else if (id.startsWith("armaduraDeRaios")) {
      const nivelArmadura = Number(id.slice(-1)) || 1;
      subAcoes.push(S("ativar", `Ativar Armadura de Raios Nv ${nivelArmadura}`,
        "Parcial", custoCatalogo),
        S("defesaAtiva", "Defesa Ativa (Defender com Técnica)",
          nivelArmadura >= 3 ? "Livre" : "Movimento", 2));
      linhas.push(`Armadura Nv ${nivelArmadura}: dureza de corpo ${nivelArmadura} do elemento Raiton (vantagem/desvantagem elemental), +${5 * nivelArmadura} m de deslocamento cumulativo com outros bônus, acelerado${nivelArmadura > 1 ? `, +${nivelArmadura - 1} de dano nos efeitos Nintaijutsu, duração contínua` : ", duração sustentada"}; ataques corporais sob Energizar Raiton; Defesa Ativa: CC no lugar do LM (inclui Especialista Shikotsumyaku, se houver), +${esp} de dureza de corpo (Espírito) até o fim do turno do atacante (H1 p. 64–65). Modo no HUD é o dono do estado; esta sub-ação só debita/posto o card.`);
    } else {
      // Dúvida 14: Hell Stab parcial (preparar), Lâmina Nv 5.
      usoPadrao("cena/mesa decide",
        id === "hellStab" ? "Parcial (preparar)" : undefined);
      // R37: dano específico vence o comum (H1 p. 62): Força
      // Bruta/Elbow sem dano comum, Linger Força integral.
      if (id === "forcaBruta") linhas.push(`Custo zero; Dif de resistência ${dif} (H1 p. 61–62).`);
      else if (["elbow", "lingerBomb"].includes(id))
        linhas.push(`Custo = nível usado ${n} (segue o Ninpou, H1 p. 61); Dif de resistência ${dif} (H1 p. 61–62).`);
      else linhas.push(`Custo = nível usado ${n} (segue o Ninpou, H1 p. 61); dano comum ${dano} · Dif de resistência ${dif} (H1 p. 61–62).`);
      if (id === "forcaBruta") linhas.push("Força Bruta: custo zero, benefícios do Punho de Ferro (sem dano comum), aceita bônus de dano e aptidão de manobra (H1 p. 62).");
      if (id === "elbow") linhas.push(`Ataque desarmado com Força Bruta, sem qualquer aptidão de manobra; Vigor Dif ${dif + 2} (padrão+2) ou arremessado ${5 + forca} m sem cair${n >= 5 ? `; Nv 5+: mesmo passando, afasta ${Math.ceil((5 + forca) / 2)} m` : ""} (H1 p. 63).`);
      if (id === "straight") linhas.push(`Avanço rápido; Vigor Dif ${dif} ou arremessado ${10 + 2 * forca} m e caído${n >= 6 ? "; Nv 6: +2 Agilidade na finta acelerada" : ""} (H1 p. 63).`);
      if (id === "lariat") {
        const dist = typeof ctx.distanciaAntesMetros === "number"
          && Number.isFinite(ctx.distanciaAntesMetros)
          ? Math.max(0, Math.floor(ctx.distanciaAntesMetros)) : null;
        linhas.push(`Dano comum +1 = ${dano + 1}; após o ataque corre +5 m ou não pode usar${n >= 8 ? `; Nv 8: +1 de dano por 5 m antes do ataque, máx. +3${dist !== null ? ` — ${dist} m informados = +${Math.min(3, Math.floor(dist / 5))} de bônus da evolução (soma com o +1 base é da mesa, texto não fecha)` : " (distância da cena)"}` : ""} (H1 p. 63).`);
      }
      if (id === "hellStab") linhas.push(`Como Lâmina de Raios Nv ${n >= 9 ? 9 : n >= 7 ? 7 : 5}, dano com Força no lugar de Espírito; ignora ${n >= 7 ? "qualquer dureza (salvo Fuuton; metade da de Raiton)" : "1 de dureza"} e destrói arma comum em Bloqueio (salvo Energizar Fuuton/Raiton); sustentada p/ 1 ataque (+1 por capanga abatido); surpresa mínimo Grau 2, alvo testa Prontidão p/ notar; Investida +2 e +1/nível seguinte, guarda aberta salvo acelerado/Nidan${n >= 9 ? "; Crítico Aprimorado e Domínio do Raio grátis neste efeito" : ""}; pré-requisito Armadura de Raios; parcial (preparar), como a Lâmina Nv 5 (H1 p. 63–64; LB p. 109).`);
      if (id === "guillotineDrop") linhas.push(`Vigor Dif ${dif} ou atordoado e caído por 1 turno (H1 p. 64).`);
      if (id === "lingerBomb") linhas.push(`Agarrar primeiro; dano com Força integral: ${n + forca} (nível+Força), sem bônus de dano de qualquer tipo (H1 p. 64).`);
      if (id === "reverseChop") linhas.push(`Como Guillotine Drop: Vigor Dif ${dif} ou atordoado e caído por 1 turno, nunca menos que Grau 3 de dano (H1 p. 64).`);
    }
  } else if (origem === "kamijutsu") {
    // Perícia-chave Arte opcional (H1 p. 58): escolha informada
    // troca Espírito por Arte nos parâmetros; padrão Espírito.
    // Shikigami (H1 p. 60) soma +1 dano/+1 Dif CUMULATIVO ao +1
    // do Kami; Nv 2 retira a desvantagem contra Katon (p. 61).
    const chave = sim(ctx.usarArte) ? num(ctx.arte) : esp;
    const nivelShikigami = num(ctx.nivelShikigami);
    if (id === "kamiNinpou") {
      subAcoes.push(S("uso", "Usar efeito Kami Ninpou", "ver texto", n,
        "versão do Ninpou: custo = nível usado (LB p. 86); efeito permitido/papéis são da cena"));
      linhas.push(`Versão do Ninpou (${sim(ctx.usarArte) ? "Arte" : "Espírito"} ${chave}): alcance ${10 + 2 * chave} m, tamanho até ${chave} m, ${nivelShikigami >= 1 ? "+2 de dano base e +1 de Dif (Kami +1 e Shikigami +1/+1 cumulativos)" : "+1 de dano base"} em todo efeito; ${nivelShikigami >= 2 ? "sem desvantagem contra Katon (Shikigami Nv 2)" : "desvantagem contra Katon"}; papéis disponíveis são da cena (H1 p. 57–58).`);
    } else if (id === "shikigamiNoMaiNivel1") {
      subAcoes.push(num(ctx.quantidadeChakra) > 0
        ? S("revitalizacao", "Revitalização dos Papéis", "Padrão",
          num(ctx.quantidadeChakra), "", null, 3 * num(ctx.quantidadeChakra))
        : A("revitalizacao", "Revitalização dos Papéis", "Padrão",
          "quantidade é escolha da mesa — informe o chakra (1 chakra = 3 PK)"),
        S("intocavel", "Intocável (escapar de prisão física)", "Padrão", 0,
        "benefício da aptidão, sem custo declarado; escapa sem testes"),
        S("desativar", "Desativar Shikigami (perde os PK)", "Livre", 0));
      linhas.push(`PK máximo ${3 * chave} (3×${sim(ctx.usarArte) ? "Arte" : "Espírito"} ${chave}); dano pode ir p/ PK (fogo/Katon dobra) — escolha no dano, mesa aplica; Kami Ninpou +1 dano/+1 Dif cumulativo com o corpo de papel (H1 p. 60–61).`);
    } else if (id === "shikigamiNoMaiNivel2") {
      subAcoes.push(S("afastarSeguro", "Afastar Seguro", "Livre", null, "", 4),
        S("imunidadeAnjo", "Imunidade do Anjo (concentração)", "Padrão", 0,
        "benefício da aptidão, sem custo declarado; fogo/Katon e Suiton cancelam e deixam lento"),
        S("papeisSensores", "Papéis Sensores (Sensor Limitado)", "ver texto", 0,
        "benefício da aptidão, sem custo declarado; Sensor Limitado pelos papéis"));
      linhas.push("Sem desvantagem contra Katon nem dano de fogo dobrado; Imunidade: imune a dano físico salvo fogo/Katon e Suiton (que cancela a concentração e deixa lento) (H1 p. 61).");
    } else if (id === "anjoDePapel") {
      subAcoes.push(S("voar", "Voar (criar as asas)", "Parcial", null, "", 2),
        // Livro nao declara a acao do Voo Rapido (so 1 PK): nao
        // inventar "livre" — manobra Corrida e da cena/mesa.
        S("vooRapido", "Voo Rápido (Corrida c/ Espírito ou Arte)",
          "ver texto", null,
          "ação não consta no livro (H1 p. 59) — manobra Corrida substituindo Atletismo por Espírito ou Arte", 1),
        S("flechas", "Flechas Nv 3 com as asas", "Padrão", 3,
        "efeito Flechas Nv 3: custo = nível usado 3 (LB p. 86), mesmo sem possuí-lo"));
      linhas.push(`Voo nível ${chave} (${sim(ctx.usarArte) ? "Arte" : "Espírito"}); Flechas Nv 3 mesmo sem possuir, com as asas ativas, +2 de dano/+1 de Dif (Kami +1 e Shikigami +1/+1 cumulativos) (H1 p. 59).`);
    } else if (id === "julgamento") {
      // Efeito Kami sem custo detalhado na descrição: nível usado (LB p. 86).
      // Pre-requisito Shikigami Nv 2 garante o +1/+1 cumulativo.
      custoChakra = n;
      subAcoes.push(S("uso", efeito.nome, efeito.acao ?? "Completa", n));
      const metadeChave = Math.ceil(chave / 2);
      linhas.push(`Nível usado ${n}: dano comum ${n + metadeChave + 2} · Dif comum ${9 + n + metadeChave + 1} (${fonte}).`);
      linhas.push(`Sufocamento: dano fixo = dano base comum ${n + metadeChave + 2} (Kami +1 e Shikigami +1/+1 cumulativos); só alvo Médio ou menor capanga/indefeso/impedido${n >= 9 ? `; Nv 9: até ${Math.floor(n / 2)} alvos ou 1 não-capanga livre` : ""}; escapar: padrão + Força Dif comum ${9 + n + metadeChave + 1}; fogo/Suiton no alvo cancela e causa Grau 2 no usuário (H1 p. 59).`);
    } else if (id === "emissarioDivino") {
      subAcoes.push(S("primeiroEstagio", "Primeiro Estágio", "Completa", null, "", 10),
        S("segundoEstagio", "Segundo Estágio", "Completa", null, "", 12),
        S("explosaoFinal", "Explosão Final", "Padrão", null,
          "sem custo em PK — só os estágios pagam (10 + 12 PK)", 0));
      linhas.push(`Área: círculo de diâmetro ${3 * chave} m (triplo do tamanho comum ${chave} m); dano ${2 * n} (2×nível usado); todos indefesos, Golpe de Misericórdia, usuário sofre Grau 3, ignora dureza (H1 p. 59–60).`);
    } else {
      // Permitidos base (H1 p. 58) / GAS e extras do Shikigami
      // derivados em efeitosDeHijutsu: custo = nível usado.
      custoChakra = n;
      usoPadrao("efeito permitido do Kami Ninpou; alvo/área são da cena/mesa");
      const extraShikigami = efeito.requerAptidaoId === "shikigamiNoMaiNivel1";
      linhas.push(`Efeito permitido do Kami Ninpou: alcance ${10 + 2 * chave} m, tamanho até ${chave} m, ${extraShikigami || nivelShikigami >= 1 ? "+2 de dano/+1 de Dif (Kami +1 e Shikigami +1/+1 cumulativos)" : "+1 de dano base"}${extraShikigami ? "; só com Shikigami no Mai" : ""} (H1 pp. 58/60).`);
    }
  } else if (origem === "mei") {
    const futton = ["futtonSufocante", "soproConcentrado", "neblinaAcida"].includes(id);
    if (["youtonCorrosivo", "futtonSufocante", "duplaLinhagem"].includes(id)) {
      subAcoes.push(A("uso", efeito.nome, "ver texto",
        "passiva/benefício de cena/mesa, sem botão de custo"));
      linhas.push(id === "youtonCorrosivo"
        ? "Efeito Youton em contato: 2 de dano fixo/turno enquanto em contato (H2 p. 109) — contato é da cena."
        : id === "futtonSufocante"
          ? "Regras do Domínio de Fogo (LB p. 73) só nos efeitos Futton (H2 p. 109) — área/vapor da cena."
          : "Usa efeito de um poder como o outro (se disponível p/ ambos) com o nível mais alto; exclusivos não trocam (H2 p. 109–110) — escolha da cena/mesa.");
    } else {
      usoPadrao("custo não consta; alvo/área são da cena/mesa");
      comum(futton ? 2 : 1, futton ? 1 : 0);
      linhas.push(futton
        ? `Futton: alcance ${10 + 2 * esp} m, tamanho até ${esp} m, +2 de dano e +1 Dif (H2 p. 111–112).`
        : `Youton: alcance ${15 + 3 * esp} m, tamanho até ${2 * esp} m, +1 de dano (H2 p. 109–110).`);
      if (id === "cargaDeLava") linhas.push(`Cada carga = 1 compartimento cheio; quebrar: parcial + Força/Escapar Dif comum ${difComum}${n >= 7 ? "; Nv 7: −2 m/carga e cargas = grau do ataque+1" : ""} (H2 p. 110).`);
      if (id === "ondaQueimante") linhas.push(`Dano base ${n} (nível usado) e o mesmo como fixo/turno por 3 turnos; Vigor Dif ${difComum - 2} (padrão−2) como reação p/ evitar o fixo; depois vira Carga de Lava${n >= 6 ? `; Nv 6: dano base comum ${danoComum + 1}` : ""} (H2 p. 110–111).`);
      if (id === "petrificacao") linhas.push(`Vigor Dif ${difComum - 2} (padrão−2) ou impedido; libertar: padrão + Força/Escapar Dif comum ${difComum} ou destruir a região (dureza comum ${danoComum})${n >= 9 ? "; Nv 9: cone de tamanho comum" : ""} (H2 p. 111).`);
      if (id === "soproConcentrado") linhas.push(`Sem penalidade de combate próximo, sem Bloqueio (salvo arma especial); ignora 2 de dureza de objetos/barreiras e 1 de corpo${n >= 7 ? "; Nv 7: ignora toda a dureza e destrói metade da absorção; metade do custo perde os benefícios (custo-base não consta)" : ""} (H2 p. 112).`);
      if (id === "neblinaAcida") linhas.push(`Esfera de raio comum ${esp} m, ignora cobertura, sem defesa por Barreira Nv 3; Vigor Dif ${difComum - 1} (comum−2, com +1 Futton) ou intoxicado: ${n >= 10 ? Math.floor(n / 2) : n >= 8 ? 3 : 2} de dano na Vitalidade/falha, até 3 sucessos; concentração expande 5 m/turno (H2 p. 112–113).`);
      if (custoChakra === null) notaCustoNaoConsta();
    }
  } else if (origem === "ranton") {
    if (id === "efeitoEstroboscopio") {
      subAcoes.push(A("uso", efeito.nome, "ver texto",
        "gatilho ao causar dano é da cena/mesa"));
      linhas.push(`Ao causar dano à distância: Vigor Dif ${difComum - 2} (padrão−2) ou Camuflagem Parcial contra inimigos até o fim do próximo turno${n >= 10 ? "; Nv 2 (Ranton 10): Camuflagem Total" : ""} (H2 p. 118).`);
    } else {
      usoPadrao("custo não consta; alvo/área são da cena/mesa");
      comum(1);
      linhas.push(`Ranton: alcance ${15 + 3 * esp} m, tamanho até ${esp} m, +1 de dano; gesto obrigatório com os dois braços (H2 p. 115–116).`);
      if (id === "feixeDeLuz") linhas.push("Linha: ignora 2 de dureza de barreiras/objetos; barreira que defender sem ser destruída ainda deixa Grau 1 passar (H2 p. 116–117).");
      if (id === "nuvemTempestuosa") linhas.push(`Círculo de diâmetro ${2 * esp} m (dobro do tamanho); 1 Raio/turno ao concentrar, mesmo nível${n >= 8 ? `; Nv 8: +1 alvo a cada 3 níveis (${Math.floor(n / 3)} adicionais)` : ""}${n >= 10 ? "; Nv 10: +3 dureza e dano fixo dobrado" : ""} (H2 p. 117–118).`);
      if (id === "circoDeLaser") linhas.push(`${n} lasers de 2 de dano base (1/nível usado); Esquiva/Antecipar bem-sucedida refaz o teste com ${n >= 9 ? "dano integral (Nv 9)" : "metade do dano base"} sem nova defesa; todos num alvo: Prontidão Dif comum ${difComum} ou fintado, ignora cobertura (H2 p. 117–118).`);
      if (custoChakra === null) notaCustoNaoConsta();
    }
  } else if (origem === "jashin" && id === "conexaoBoneco") {
    subAcoes.push(S("uso", "Conexão-Boneco (ritual)", "Completa", 4,
      "marque a vítima com T e clique Aplicar efeito no card: vínculo fica no usuário"),
      S("danoBoneco", "Dano ao boneco (espelha à vítima)", "ver texto", 0,
        "informe o dano causado ao boneco; vai integral à vítima ignorando Dureza de Corpo"));
    linhas.push(`Completa, sustentada, sem selos: alcance ${10 + 2 * num(ctx.ocultismo)} m; dano no boneco = dano integral na vítima ignorando Dureza de Corpo; boneco 1 compartimento, absorção 3×Mecanismos; quebrado encerra e não reusa na cena/alvo (H2 p. 46–47).`);
  } else if (origem === "shouton") {
    if (id === "barreiraRegenerativa") {
      subAcoes.push(S("renovar", "Renovar dureza da Barreira Shouton",
        "Livre", 0));
      linhas.push("Na rodada seguinte, se a Barreira resistir até o começo do turno: renova a dureza, 1× por barreira (H2 p. 123); qual barreira é da cena.");
    } else if (id === "cristalizacao") {
      subAcoes.push(S("uso", "Cristalização: armar +1 grau", "Livre", 4,
        "arma o próximo ataque Shouton; clicar de novo desarma e devolve os 4 se ainda não consumiu"));
      linhas.push("Armar (4 chakra, ação livre): o próximo ataque Shouton com teste de acerto que atingir quem sofreu Congelamento na rodada anterior ganha +1 grau de dano (máx. Grau 4) e consome; desarmar antes devolve os 4 (H2 p. 123–124).");
    } else if (id === "cristalGuiado") {
      subAcoes.push(S("uso", "Cristal Guiado (refazer ataque/rodada)",
        "Concentração", 2));
      linhas.push("Refaz ataque e defesa a cada rodada por concentração; oponente +1 de precisão de defesa a cada novo teste (H2 p. 124).");
    } else {
      usoPadrao("custo não consta; alvo/área são da cena/mesa");
      // Shouton (H2 p.124): +1 Dif de resistência em todo
      // efeito e +2 de dureza em toda criação.
      comum(0, 1, 2);
      if (id === "esferaDeCristal") linhas.push(`Alcance ${50 * num(ctx.rastrear)} m (50×Rastrear); desprevenido enquanto usa (H2 p. 125).`);
      if (id === "prisaoCristalina") linhas.push(`Como Prisão de Água Nv 3 (LB p. 112) sem manter contato; alcance 1 m${n >= 9 ? `; Nv 9: alcance comum, até ${Math.floor((Number.isInteger(ctx.comprado) && ctx.comprado > 0 ? ctx.comprado : n) / 2)} alvos (1 p/ cada 2 níveis no poder) ou todos os capangas no alcance` : ""}; dureza da prisão ${Math.ceil((danoComum + 2) / 2)} (metade do comum Shouton); libertação ação padrão Força Dif ${difComum + 1} ou Vigor Dif ${difComum - 1} p/ mobilidade (H2 pp. 124–125).`);
      if (id === "prisma") linhas.push(`Propriedades da Barreira, dureza ${danoComum + 2} (comum Shouton); Barreira Regenerativa até 2× no prisma; 1×/turno livre ataca como Canhão (custo do ataque à parte, da cena) (H2 pp. 124–125).`);
      if (id === "aprimorarTecnica") linhas.push(`5 pilares de dureza comum ${danoComum + 2} (comum Shouton); aliados amistosos/prestativos na área ganham Técnica Poderosa + 1 melhoramento de Potencializar à escolha (H2 pp. 124–125).`);
      if (id === "labirinto") linhas.push(`Dureza do labirinto ${danoComum + 2 + 3} (comum Shouton+3); camuflagem total dentro (Byakugan: Percepção Dif ${difComum + 1}); sair: completa + Rastrear Dif ${difComum + 1}, 2 sucessos ou 1 crítico (H2 pp. 124, 126).`);
      if (id === "suishouBunshin") linhas.push(`Clone de cristal: ${typeof ctx.vitalidade === "number" && Number.isFinite(ctx.vitalidade) ? `Vitalidade do clone ${Math.ceil(Math.max(0, ctx.vitalidade) / 5)} (1/5 da do usuário, p/ cima)` : "Vitalidade 1/5 da do usuário"}; funde com cristais como Imergir (Doton); só Rinnegan/Byakugan diferenciam (H2 p. 126–127).`);
      if (custoChakra === null) notaCustoNaoConsta();
    }
  } else if (origem === "jiton2") {
    const satetsu = ["marcaDeFerro", "mantoDeAreiaDeFerro",
      "membrosDeFerro", "areiaDeFerroVenenosa"].includes(id);
    if (id === "pesoDoOuro" || id === "marcaDeFerro") {
      subAcoes.push(A("uso", efeito.nome, "ver texto",
        "pontos/marca no alvo são da cena/mesa"));
      linhas.push(id === "pesoDoOuro"
        ? "Sakin +1 Dif; 1 ponto de pó/grau de dano: 3 lento, 6 fatigado, 9 exausto; livrar: padrão ou movimento + Escapar Dif 18 (H2 p. 63–64)."
        : "Satetsu +1 de dano; grau 3+ marca: finta livre com Prestidigitação no próximo ataque Satetsu (Espírito 16: grau 2 marca, acelerado não é imune) (H2 p. 64).");
    } else {
      usoPadrao("custo não consta; alvo/compartimentos são da cena/mesa");
      comum(satetsu ? 1 : 0);
      linhas.push(["areiaEspecial", "terceiroOlho", "prisaoAreia",
        "areiaSuspensa"].includes(id)
        ? `Jiton: alcance ${10 + 2 * esp} m, tamanho até ${esp} m; Sakin criações +2 de dureza, Satetsu +1 de dano (vertente da ficha; H2 pp. 65/67).`
        : satetsu
        ? `Satetsu: +1 de dano; areia por compartimentos é da cena (H2 p. 67–69).`
        : `Sakin: alcance ${10 + 2 * esp} m, tamanho até ${esp} m, criações +2 de dureza (H2 p. 65).`);
      if (id === "areiaSelada") linhas.push(`Auxiliar da Areia Especial (Sabaku H1 p. 31-32): sela toda a Areia Especial disponivel (${n} compartimento(s) pelo nivel do poder) no selo da pele, sem ocupar compartimentos e mantendo propriedades; 1 chakra/compartimento selado ou liberado (Selo Maior LB p. 114-115), criar selo 1 hora, selar 1 rodada, liberar livre antes da defesa (H2 p. 65-66).`);
      if (id === "armaduraDePoDeOuro") linhas.push(`Dureza de corpo ${Math.min(4, 2 + Math.floor(Math.max(0, n - 3) / 2))} no Nv usado ${n} (2, +1 a cada nível ímpar além do 3, máx. 4); deslocamento −10 m (mín. 1 m), falha automática em Agilidade/Acrobacia/Furtividade, −3 Esquiva; regenerar/dispensar: movimento (H2 p. 66).`);
      if (id === "ouroReluzente") linhas.push(`Custo ${n} de chakra (nível usado, LB p. 86); exige Bomba Luminosa (item da cena); Agilidade/Prontidão Dif comum ${difComum} ou ofuscado 3 turnos${n >= 7 ? "; Nv 7: diâmetro comum" : ""}${n >= 10 ? "; Nv 10: 1º turno cego" : ""} (H2 p. 66–67).`);
      if (id === "mantoDeAreiaDeFerro") linhas.push("1 de dureza de corpo inquebrável, 1 de chakra/turno mantido, 3 compartimentos de areia; abaixo de 1 compartimento no fim do turno desfaz (H2 p. 67–68).");
      if (id === "membrosDeFerro") linhas.push(`Cada membro: 1 compartimento + 1 de chakra, tamanho ${n >= 8 ? "Enorme" : "Grande"}, dureza padrão, dano de arma ${n >= 10 ? 6 : n >= 8 ? 4 : 3}${n >= 6 ? `; Nv 6: asas, Voo = Espírito ${esp}` : ""} (H2 p. 68–69).`);
      if (id === "areiaDeFerroVenenosa") linhas.push("2 doses/compartimento, 2 min/compartimento, duração 1 mês; 1 tipo de veneno por vez; 3 compartimentos formam o Manto envenenado (H2 p. 69) — veneno/dose são da cena/mesa.");
      // R35 Sabaku permitido ao Jiton (H1 p.53; H2 pp.65/67):
      // numeros do Sabaku H1 pp.32-34, vertente e da ficha/mesa.
      if (id === "areiaEspecial") linhas.push(`Compra obrigatória no Jiton; ${n} compartimento(s) (1/nível do poder, >3 penalidade de mobilidade), 1 compartimento/nível usado por técnica, reutilizável; Defesa Rápida reação com 1 compartimento + LM sem custo, Barreira Rápida reação (custo da Barreira); fintado bloqueia (Nv 8 libera, exceto finta super acelerada; vale contra Amaterasu) (H1 p. 32).`);
      if (id === "terceiroOlho") linhas.push(`Só Sakin (Satetsu exclui); olho flutuante no alcance comum ${10 + 2 * esp} m, concentração, esconder é movimento sem teste, notar é Prontidão/Procurar Dif comum ${difComum} (H1 p. 33).`);
      if (id === "prisaoAreia") linhas.push(`Como Prisão de Água à distância, sem contato p/ manter, 1 alvo, concentração; do turno seguinte pagar de novo torna sustentada só p/ o Funeral de Areia (golpe de misericórdia à distância, metade do dano comum, sem custo, ignora a dureza da prisão)${n >= 9 ? "; Nv 9: sufocante Dif padrão −2 e Funeral com dano comum integral" : ""} (H1 p. 33). Peso do Ouro: acertar a Prisão aplica 4 pontos de pó (H2 p. 63).`);
      if (id === "areiaSuspensa") linhas.push(`Nuvem sob os pés/aliado no alcance comum: Voo = Espírito ${esp}, deslocamento ${10 + n} m (10+nível), custo 2; Atacar de Cima é finta com Destreza; Barreira Suspensa sem custo extra; nuvem com dureza padrão, impedido não cai (H1 p. 34).`);
      if (custoChakra === null) notaCustoNaoConsta();
    }
  } else if (origem === "kaguya") {
    // Danças com custo fechado no texto (H1 p. 14–17): catálogo
    // registra null, o débito vive aqui. Fração p/ cima (LB p. 26);
    // alvo/consequência da cena. Benefício sem custo declarado = 0.
    const vig = num(ctx.vigor), des = num(ctx.destreza);
    if (id === "karamatsuNoMai") {
      custoChakra = Math.ceil(vig / 4);
      subAcoes.push(S("defender", "Karamatsu — Defender com Técnica (CC)", "Parcial", custoChakra),
        S("contraAgarrado", "Karamatsu contra quem já agarra", "Padrão", custoChakra,
          "mesmo custo de uso da dança (1/4 do Vigor); dano fixo aumenta em metade"));
      linhas.push(`Custo ${custoChakra} (1/4 do Vigor ${vig}, p/ cima); sucesso: +${vig} de dureza de corpo até o fim do turno do atacante; desarmado sofre ${vig} fixo (contra quem já agarra: ${vig + Math.ceil(vig / 2)}); contra agarrar desarmado +2 e reação p/ escapar (H1 p. 15–16).`);
    } else if (id === "sawarabiNoMai") {
      custoChakra = Math.ceil(vig / 2);
      subAcoes.push(S("uso", "Sawarabi no Mai (lanças de osso)", "Padrão", custoChakra));
      linhas.push(`Custo ${custoChakra} (metade do Vigor ${vig}, p/ cima); área de diâmetro ${vig} m, dureza ${2 * vig} (2×Vigor), dano base ${vig}, Dif ${9 + vig} (9+Vigor); Lança Nv ${vig >= 18 ? 9 : 6}; Imergir nas lanças; sem outras danças/manobras (H1 p. 17).`);
    } else if (id === "artesaoDeOssos") {
      subAcoes.push(S("teshiSendan", "Teshi Sendan (projéteis dos dedos)", "Padrão",
        0, "20 m, dano base = Destreza; regenera instantaneamente", null, null, 1),
        S("criarArmaOsso", "Criar arma de osso (item na ficha)", "Parcial", 0,
          "leve 1 / mediana 2 / longa-pesada 4 de Vitalidade pelo executor de item; dura 1 cena"));
      linhas.push(`Teshi Sendan: 1 de Vitalidade, dano base ${des} (Destreza), 20 m; arma de osso: dano de arma +1, dureza +2, proficiência exclusiva, membro inutilizado até o próximo turno, 1 cena (H1 p. 14–15).`);
    } else if (id === "tessenkaNoMai") {
      // Armas especiais do Shikotsumyaku: mesmo custo do Artesão (pesada 4 Vit).
      subAcoes.push(S("criarTsuru", "Criar Tsuru (chicote de coluna)", "Movimento",
        0, "arma pesada +4, 4 m, derrubar/desarmar/agarrar sem penalidade, Acuidade", null, null, 4),
        S("criarHana", "Criar Hana (lança do braço)", "Movimento",
          0, "arma-presa pesada +6, alcance 2 m", null, null, 4),
        S("ataqueExtraHana", "Ataque extra com a Hana (alvo agarrado pela Tsuru)",
          "Livre", 0, "só contra o alvo agarrado pela Tsuru; sem aptidões de manobra"));
      linhas.push("Tsuru +4 (4 m) e Hana +6 (2 m), nunca juntas no mesmo ataque; agarrando com a Tsuru, ataque extra com a Hana (H1 p. 17).");
    } else if (id === "yanagiNoMai") {
      subAcoes.push(S("uso", "Yanagi no Mai (Ataque Giratório)", "Padrão", 0,
        "benefício da dança, sem custo declarado; mãos livres ou só armas-presas"));
      linhas.push("Ataque Giratório em todos os ataques do Ataque Múltiplo; arma de osso leve usa Destreza no dano; sem outras danças/manobras (H1 p. 16).");
    } else if (id === "tsubakiNoMai") {
      subAcoes.push(S("uso", "Tsubaki no Mai (3 golpes)", "Padrão", 0,
        "benefício da dança, sem custo declarado; só armas leves, alvo a 3 m+"));
      linhas.push("2º golpe −1 e 3º −2 na defesa do alvo (já no card); Retirada Rápida e Trespassar Nv 2 concedidos; abater dá deslocamento extra de até 5 m; sem outras danças (H1 p. 16).");
    } else if (id === "armaduraOssea") {
      const dureza = vig >= 14 ? 3 : vig >= 10 ? 2 : 1;
      subAcoes.push(S("uso", "Armadura Óssea (passiva)", "Passiva", 0,
        "passiva, sem custo de uso"));
      linhas.push(`Dureza de corpo ${dureza} (Vigor ${vig}) contra todos os danos, já derivada; benefícios de Duro de Matar e imunidade a fraturas (H1 p. 15).`);
    } else {
      usoPadrao("custo não consta; cena/mesa decide");
      linhas.push("Dança/aptidão Kaguya: consequência é da cena/mesa (H1 p. 14–17).");
    }
  } else if (["fuuma", "hoshigaki", "hozuki", "yotsuki", "yuki"].includes(origem)) {
    // Clãs H1 p. 7–21: descrição primeiro; benefício de aptidão sem
    // custo declarado = fechado 0; efeito de poder sem custo
    // detalhado = nível usado (LB p. 86); fração p/ cima (LB p. 26).
    const vig = num(ctx.vigor), des = num(ctx.destreza);
    const uso0 = (nota) => subAcoes.push(S("uso", efeito.nome,
      efeito.acao ?? "Passiva", 0, nota));
    if (id === "demonioDoVento") {
      uso0("passiva; concedidos valem ao atingir os pré-requisitos de compra");
      linhas.push(`Dano base com fuuma shuriken = ${des} (Destreza, sem dano de arma); Usar Arma (Fuuma Shuriken) e Especialista (Armas de Arremesso) concedidos (H1 p. 7).`);
    } else if (id === "predadorAquatico") {
      const dureza = vig >= 12 ? 3 : vig >= 8 ? 2 : 1;
      uso0("passiva; respirar debaixo d'água");
      linhas.push(`Deslocamento na água dobrado${num(ctx.deslocamento) ? `: ${2 * num(ctx.deslocamento)} m` : ""}; dureza de corpo ${dureza} (Vigor ${vig}) contra armado/desarmado, já derivada (H1 p. 8).`);
    } else if (id === "elementoNaturalSuiton") {
      uso0("passiva; +2 já somado no dano Suiton");
      linhas.push("Todo efeito Suiton +2 de dano base como bônus de elemento (H1 p. 8–9).");
    } else if (id === "reservaDeAgua") {
      uso0("passiva; dobra os pontos do Domínio da Água");
      linhas.push(`Domínio da Água: acumula ${2 * n} pontos de água (dobro do nível usado ${n}); gastar pontos = nível do efeito dá +1 de dano (H1 p. 9; LB p. 72–73).`);
    } else if (id === "kuchiyoseTubarao") {
      custoChakra = 2 * n;
      subAcoes.push(S("uso", "Invocar tubarões (Kuchiyose comum)", "Padrão", 2 * n,
        "2x nível usado (LB p. 224); até 8 ao mesmo tempo, capangas, Inteligência 0, tamanho máx. Grande"));
      linhas.push("Tubarões: Inteligência zero (falha automática), ordens simples, capangas salvo Ataque do Cardume, tamanho até Grande (H1 p. 9–10).");
    } else if (id === "prisaoDoTubarao") {
      custoChakra = n;
      subAcoes.push(S("uso", efeito.nome, "Completa", n,
        "efeito Suiton sem custo detalhado: nível usado (LB p. 86)"),
        S("perseguirVitima", "Perseguir vítima com a redoma", "Movimento", 0,
          "mesma direção da vítima; uma direção por vez"));
      linhas.push(`Redoma: absorção ${6 * n} (6/nível usado ${n}), dureza zero, sustentada; sair: Atletismo Dif padrão ${difComum} ou Vigor Dif ${difComum - 2} p/ prender a respiração, senão sufocamento (H1 p. 9).`);
    } else if (id === "ataqueDoCardume") {
      // R31 H1 p.10: técnica das criaturas, sem custo do usuário.
      custoChakra = 0;
      subAcoes.push(S("uso", efeito.nome, "Completa", 0,
        "completa de todas as criaturas, sem custo de chakra do usuário; 1 teste de CC com a maior precisão"));
      linhas.push("Sem dano; próxima defesa da vítima sem Evadir/deslocamento, desprevenida em Esquiva/Antecipar; técnica submersa pode defender (H1 p. 10).");
    } else if (id === "suika") {
      subAcoes.push(S("escapeFluido", "Escape Fluido (escapar de prisão)", "Padrão", 0,
        "benefício da aptidão, sem custo declarado; sem testes"),
        S("hidratar", "Hidratar (noite de descanso)", "Descanso", 0,
          "recupera PS; mestre pode reduzir sem água potável"));
      linhas.push(`PS ${3 * vig} (3x Vigor ${vig}); Hidratar recupera ${5 + 2 * vig} PS/noite; Imunidade Fluida (Suiton/afogamento imune, Katon/fogo metade, Raiton/elétrico dobro); Imergir Nv 2 grátis; Poder Fluido 1 PS = 1 chakra Suiton, total em PS +2 dano; restrição: só Suiton (H1 p. 10–12).`);
    } else if (id === "bracoDeAgua") {
      custoChakra = 1;
      subAcoes.push(S("uso", efeito.nome, "Parcial", 1,
        "Espírito no lugar da Força (testes, Dif, dano, pré-requisitos); Acuidade com arma pesada/especial; aceita manobra"));
      linhas.push(`Espírito ${esp} substitui Força enquanto ativo; duração contínua (H1 p. 12).`);
    } else if (id === "afogar") {
      custoChakra = n;
      subAcoes.push(S("uso", efeito.nome, "Movimento", n,
        "efeito Suiton sem custo detalhado: nível usado (LB p. 86); alvo agarrado ou preparada após bloqueio desarmado"));
      linhas.push(`Bolha: absorção 1, dureza comum ${danoComum}; sufocamento com dano fixo ${danoComum} (dano base comum); libertar causando qualquer dano à bolha (H1 p. 12–13).`);
    } else if (id === "monstroDeAgua") {
      custoChakra = n;
      subAcoes.push(S("uso", efeito.nome, "Padrão", n,
        "efeito Suiton sem custo detalhado: nível usado (LB p. 86); exige água existente p/ fundir (cena)"));
      linhas.push(`Tamanho Enorme; Braço de Água com Espírito+3 = ${esp + 3} na substituição/dano; sustentada (H1 p. 13).`);
    } else if (id === "cloneDeOleo") {
      custoChakra = n;
      subAcoes.push(S("uso", efeito.nome, "Padrão", n,
        "efeito Suiton sem custo detalhado: nível usado (LB p. 86); concentração"));
      linhas.push(`Clone: Vitalidade ${3 * esp} (3x Espírito ${esp}), acelerado, machado +5, imune a armado/desarmado comum; cresce 1 tamanho/rodada se deslocou, explode no Imenso (dano comum+2 = ${danoComum + 2}), resfria e reinicia (H1 p. 13–14).`);
    } else if (id === "laminaDaLua") {
      uso0("passiva; concedidos valem ao atingir os pré-requisitos de compra");
      linhas.push("Acuidade, Domínio do Raio e Usar Arma (espadas marciais) concedidos; requisitos de Força/Destreza de medianas/pesadas seguem (H1 p. 18).");
    } else if (id === "selosEspeciais") {
      uso0("passiva; selos com 1 mão já no gate de selos");
      linhas.push("Selos com 1 mão, sem −3 em combate próximo nem concentração; Golpear defendido libera técnica padrão ofensiva à distância (CD, instantânea) como movimento (H1 p. 18).");
    } else if (id === "congelamento") {
      uso0("gatilho ao causar dano Hyouton à distância; condição pelo Token HUD");
      linhas.push(`Vítima testa Vigor Dif ${difComum - 2} (padrão−2) ou impedido até o fim do próximo turno dela; não vale Energizar/Criar Arma (H1 p. 19).`);
    } else if (id === "hyouton") {
      custoChakra = n;
      subAcoes.push(S("uso", "Usar efeito Hyouton", "ver texto", n,
        "versão do Ninpou: custo = nível usado (LB p. 86); todos os efeitos Ninpou + Imergir"));
      linhas.push(`Alcance ${10 + 2 * esp} m, tamanho até ${esp} m; criações +2 dureza, +1 Dif; permanente derrete em ${n} h (1 h/nível usado); Fuuton e Suiton grátis Nv 1, Canhão deles pelo nível de Hyouton; restrição: só Hyouton/Suiton/Fuuton (H1 p. 19–20).`);
    } else if (id === "espelhosDemonicos") {
      custoChakra = n >= 8 ? 4 : 3;
      subAcoes.push(S("uso", efeito.nome, "Padrão", custoChakra,
        "custo por turno da descrição; cúpula de 21 espelhos"),
        S("reconstruir", "Reconstruir espelhos", "Movimento", 0,
          "renova absorção/recria espelho destruído; sem custo declarado"),
        S("espelhoUnico", "Espelho Único", "Livre", 0,
          "1 espelho dentro do alcance comum, com a técnica ativa"));
      linhas.push(`Absorção ${8 * n} (8/nível usado ${n}), dureza ${n >= 8 ? 2 : 0}; reflexo em 4 ou menos no dado; mover entre espelhos ${n >= 8 ? "parcial" : "movimento"}, acelerado c/ finta à distância/Canhão${n >= 8 ? "/Flechas" : ""} (H1 p. 20–21).`);
    } else {
      usoPadrao("custo não consta; cena/mesa decide");
    }
  }
  return { origemId: origem, efeitoId: id, nome: efeito.nome,
    // v3.77.357 lote C: com subações, o principal não é uso grátis
    // duplicado — quem chama exige a subação escolhida.
    exigeSubAcao: subAcoes.length > 1
      || (subAcoes.length === 1 && subAcoes[0].id !== "uso"),
    nivelUsado: n, custoChakra, linhas, subAcoes, fonte };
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
  { id: "dokujutsu", nome: "Dokujutsu", fonte: "GAS p. 8-10", danoAdicional: 0,
    periciaChave: "veneficio", alcance: "Médio (10m + 2m/Venefício)",
    todo: "TODO assistido: dose/veneno junto ao efeito é consumida (item da mesa); Dif do veneno 8+Venefício no card." },
  { id: "hibonNinpou", nome: "Hibon Ninpou", fonte: "LB p. 212", danoAdicional: 0,
    atributoChave: "esp", alcance: "como Ninpou",
    todo: "" },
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
  const { nivelUsado = 1, comprado = 1, escolhido = false, semCusto = false,
    danoAdicional = 0 } = obj(e);
  const origem = canhaoRestritoPorId(origemId);
  if (!origem) return { ok: false, motivo: `Origem de Canhão restrito não catalogada: ${tx(origemId)}.` };
  if (inteiro(comprado, 1) < 1)
    return { ok: false, origem,
      motivo: `Canhão de ${origem.nome}: poder no Nv 0 (não comprado) não rola.` };
  if (!sim(escolhido) && !origem.concedidoNivel1)
    return { ok: false, origem,
      motivo: `Canhão de ${origem.nome} não está entre os efeitos escolhidos/conhecidos — escolha na ficha do poder antes de rolar (${origem.fonte}).` };
  const nivel = Math.max(1, Math.min(10, inteiro(nivelUsado, 1), inteiro(comprado, 1))), gratis = sim(semCusto) && inteiro(comprado) >= 2;
  // R21: danoAdicional da escolha guardada (Hibon Dano +1/+2,
  // LB p.212) soma antes da metade do sem-custo (LB p.95).
  const danoExtra = Math.min(2, Math.max(0, inteiro(danoAdicional)));
  const danoCheio = 2 * nivel + (origem.danoAdicional ?? 0)
    + danoExtra;
  return { ok: true, origem, nivelUsado: nivel, habilidadeTeste: "cd",
    acao: "Padrão", custo: gratis ? 0 : nivel, semCusto: gratis,
    danoBase: gratis ? Math.ceil(danoCheio / 2) : danoCheio, // soma bônus, depois metade (LB p. 95)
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
    tentativasNotar = 0, notou = false, ilusaoProfunda = false,
    sentidoAnulado = null } = obj(e);
  const o = obj(origem), difNum = dec(dif, NaN);
  // Tetos/flags = documents.vinculosGenjutsu; Dif inválida = null.
  return { origem: origem && typeof origem === "object" ? {
      actorId: txt(o.actorId ?? o.id), uuid: txt(o.uuid),
      nome: tx(txt(o.nome ?? o.name)) } : null,
    fonte: txt(fonte) || "magen", tipo: tx(txt(tipo)), custo: nn(custo, 9999),
    dif: Number.isFinite(difNum) ? Math.min(999, Math.max(0, Math.floor(difNum))) : null,
    tentativasNotar: nn(tentativasNotar, 999),
    notou: sim(notou), ilusaoProfunda: sim(ilusaoProfunda),
    // Lote LB 2026-12-27: Anular Sentido grava o sentido no vínculo.
    sentidoAnulado: ["visao", "audicao", "olfato", "especial"]
      .includes(sentidoAnulado) ? sentidoAnulado : null };
}


/** v3.77.325 — lote 4 parte 3 (final). Planos puros, fonte unica
 * executor/preview/HUD/card. Guia prevalece; custo que nao consta
 * fica null (nao debita inventado); fabricacao fora do sistema. */

/** Gyaku/Ryousei do Livro Básico (pp.240-241). Custo do Gyaku
 * p/ pessoa não consta (só clone: padrão, 1/clone) — null,
 * nunca pegar o NC do alvo do Guia em silêncio. */
function planoSenjutsuRestritoLB(id, ctx, kuch) {
  const sen = nn(ctx.nivelSenjutsu, 10), avisos = [];
  if (id === "gyakuKuchiyose") {
    if (sen < 1)
      avisos.push("Exige o poder Senjutsu via Sapos ou Cobras (LB p. 240).");
    const modo = ["pessoa", "clone", "pergaminho"].includes(ctx.modo)
      ? ctx.modo : "pessoa";
    const clones = Math.max(1, nn(ctx.clones, 99) || 1);
    const custoChakra = modo === "clone" ? clones : null;
    return { ok: avisos.length === 0, avisos, efeitoId: id, modo,
      acao: modo === "clone" ? "Padrão" : "Não consta",
      custoChakra, pessoas: modo === "clone" ? clones : 1,
      fonte: "LB p. 240",
      linhas: [modo === "clone"
        ? `Gyaku Kuchiyose (clone em local seguro): ação padrão, 1 de chakra por clone (${clones} clone(s) = ${clones}) (LB p. 240).`
        : "Gyaku Kuchiyose: visita aos lugares sagrados de Sapos/Cobras, nunca dentro de combate; pergaminho pode ser criado por sapo/cobra anciã mesmo sem Fuuinjutsu. Ação e custo p/ pessoa não constam no Livro Básico — mesa (LB p. 240)."] };
  }
  if (id === "senpouRyouseiNoJutsu") {
    if (sen < 6) avisos.push("Exige Senjutsu 6 (LB p. 241).");
    if (kuch < 8)
      avisos.push("Exige Kuchiyose 8 (Sapos ou Cobras) (LB p. 241).");
    const criaturas = listaOu(ctx.criaturas).map((c) => obj(c));
    if (!criaturas.length || criaturas.length > 2)
      avisos.push("Ryousei invoca até duas criaturas miúdas (LB p. 241).");
    if (criaturas.some((c) => nn(c.nc, 99) < 14))
      avisos.push("Criatura miúda exige NC 14 ou mais (LB p. 241).");
    const ncMaior = criaturas.length
      ? Math.max(...criaturas.map((c) => nn(c.nc, 99))) : 0;
    let nivelUsadoInvocacao = null;
    if (ncMaior >= 14) {
      nivelUsadoInvocacao = 1;
      while (nivelUsadoInvocacao < 10
        && ncMaximoKuchiyose(nivelUsadoInvocacao, criaturas.length) < ncMaior)
        nivelUsadoInvocacao++;
      if (ncMaximoKuchiyose(nivelUsadoInvocacao, criaturas.length) < ncMaior
        || nivelUsadoInvocacao > kuch)
        avisos.push(`Ryousei: invocar criatura NC ${ncMaior}${criaturas.length > 1 ? " (2 criaturas)" : ""} exige Kuchiyose ${nivelUsadoInvocacao} (custo da invocação, LB p. 241; NC máximo do Kuchiyose, LB p. 225) — nada foi gasto.`);
    }
    const custoChakra = nivelUsadoInvocacao !== null
      && nivelUsadoInvocacao <= kuch
      ? custoChakraKuchiyose(nivelUsadoInvocacao) : null;
    return { ok: avisos.length === 0, avisos, efeitoId: id,
      acao: "Padrão", custoChakra, nivelUsadoInvocacao,
      ncCriatura: ncMaior || null, criaturas: criaturas.length,
      chakraSenjutsuMax: sen, recargaTurnos: 3,
      recargaAcao: "Não consta", fonte: "LB p. 241",
      linhas: [`Senpou Ryousei: padrão; 3 turnos iniciais só mantendo a concentração, podendo se mover livremente; depois as criaturas fornecem Chakra Senjutsu imediatamente (${sen} = nível do poder) e entra no Modo Eremita (LB p. 241).`,
        `Recarga total a cada 3 turnos pelas criaturas; custo da invocação: ${custoChakra ?? "?"} de chakra (Kuchiyose usado ${nivelUsadoInvocacao ?? "?"}, 2 x nível usado — LB pp. 224, 241). Enquanto mantiver, não pode usar Chakra Senjutsu p/ bônus de Vitalidade nem invocar outras criaturas.`,
        "Simbiose: um único ser, consciências e ações próprias; condições/bônus compartilhados; dano na criatura só com ataque direto a -3; Vit de qualquer uma a zero desfaz a técnica e cancela o Modo Eremita (LB p. 241)."] };
  }
  return { ok: false, avisos: ["Tecnica de Senjutsu restrito desconhecida."],
    efeitoId: id, custoChakra: null, linhas: [] };
}

/** Senjutsu restrito por fonte (decisão 20): GAS pp.19-21
 * (Kuchiyose 7 + Senjutsu Nv1) × LB pp.240-241 (Ryousei pré
 * Senjutsu 6/Kuchiyose 8, até 2 criaturas, teto = nível). */
export function planoSenjutsuRestrito(efeitoId, o = {}) {
  const id = txt(efeitoId) ?? "", ctx = obj(o);
  const kuch = nn(ctx.nivelKuchiyose, 10);
  if (ctx.fonte === "lb") return planoSenjutsuRestritoLB(id, ctx, kuch);
  const sen = nn(ctx.nivelSenjutsu, 3);
  const avisos = [];
  if (kuch < 7) avisos.push("Exige Kuchiyose 7 (GAS p. 19-21).");
  if (sen < 1) avisos.push("Exige Senjutsu Nivel 1 (GAS p. 19-21).");
  if (id === "gyakuKuchiyose") {
    const modo = ["pessoa", "clone", "pergaminho"].includes(ctx.modo)
      ? ctx.modo : "pessoa";
    const ncs = listaOu(ctx.ncs).map((v) => nn(v, 99)).filter((v) => v > 0);
    if (modo === "pergaminho") {
      if (sen < 3) avisos.push("Pergaminho de invocacao reversa exige Senjutsu Nivel 3 (GAS p. 19-20).");
      if (!ncs.length || ncs.length > 5)
        avisos.push("Pergaminho leva de 1 a 5 pessoas adjacentes que desejem ir (GAS p. 19-20).");
    }
    if (modo === "pessoa" && nn(ctx.ncAlvo, 99) < 1)
      avisos.push("Informe o NC do alvo: o custo e o NC dele (GAS p. 19-20).");
    const clones = Math.max(1, nn(ctx.clones, 99) || 1);
    const custoChakra = modo === "clone" ? clones
      : modo === "pergaminho" ? (ncs.length ? Math.max(...ncs) : null)
      : nn(ctx.ncAlvo, 99) || null;
    return { ok: avisos.length === 0, avisos, efeitoId: id, modo,
      acao: modo === "clone" ? "Parcial" : "Completa",
      custoChakra, pessoas: modo === "pergaminho" ? ncs.length
        : modo === "clone" ? clones : 1,
      fonte: "GAS p. 19-20",
      linhas: [modo === "clone"
        ? `Gyaku Kuchiyose (clone em local seguro): acao Parcial, 1 de chakra por clone (${clones} clone(s) = ${clones}) (GAS p. 19-20).`
        : modo === "pergaminho"
        ? `Gyaku Kuchiyose (pergaminho): acao Completa + Parcial p/ puxar/abrir, ate 5 adjacentes desejando ir, custo = maior NC (${custoChakra ?? "?"}) (GAS p. 19-20).`
        : `Gyaku Kuchiyose: acao Completa, 1 pessoa por vez tocando o usuario, custo = NC do alvo (${custoChakra ?? "?"}) ao local sagrado da Kuchiyose (GAS p. 19-20).`,
        "Os sabios podem revogar o uso se incomodados — cena/mesa (GAS p. 19-20)."] };
  }
  if (id === "senpouRyouseiNoJutsu") {
    const criaturas = listaOu(ctx.criaturas).map((c) => obj(c));
    const maxCriaturas = sen >= 2 ? 2 : 1;
    if (!criaturas.length || criaturas.length > maxCriaturas)
      avisos.push(`Ryousei: ${maxCriaturas} criatura(s) miuda(s) neste nivel de Senjutsu (Nv 2+ permite 2) (GAS p. 20-21).`);
    if (criaturas.some((c) => nn(c.nc, 99) < 14))
      avisos.push("Criatura sabia exige NC 14 ou mais (GAS p. 20-21).");
    // Decisão 6 (Ricardo, print GAS p.20): Custo de Chakra =
    // Custo da Invocação. Conta do Kuchiyose (LB p.224-225):
    // custo = 2 x nível usado; NC máx. = 2 x nível usado
    // (-2 com 2 criaturas). Nível usado = menor que comporta
    // o NC da(s) criatura(s) escolhida(s); acima do comprado
    // recusa nomeando — opts não cunham custo menor.
    const ncMaior = criaturas.length
      ? Math.max(...criaturas.map((c) => nn(c.nc, 99))) : 0;
    let nivelUsadoInvocacao = null;
    if (ncMaior >= 14) {
      nivelUsadoInvocacao = 1;
      while (nivelUsadoInvocacao < 10
        && ncMaximoKuchiyose(nivelUsadoInvocacao, criaturas.length) < ncMaior)
        nivelUsadoInvocacao++;
      if (ncMaximoKuchiyose(nivelUsadoInvocacao, criaturas.length) < ncMaior
        || nivelUsadoInvocacao > kuch)
        avisos.push(`Ryousei: invocar criatura NC ${ncMaior}${criaturas.length > 1 ? " (2 criaturas)" : ""} exige Kuchiyose ${nivelUsadoInvocacao} (custo da invocacao, GAS p. 20; NC maximo do Kuchiyose, LB p. 225) — nada foi gasto.`);
    }
    const custoChakra = nivelUsadoInvocacao !== null
      && nivelUsadoInvocacao <= kuch
      ? custoChakraKuchiyose(nivelUsadoInvocacao) : null;
    const maior = Math.max(nn(ctx.vigor, 99), nn(ctx.espirito, 99));
    return { ok: avisos.length === 0, avisos, efeitoId: id,
      acao: "Padrão", custoChakra, nivelUsadoInvocacao,
      ncCriatura: ncMaior || null, criaturas: criaturas.length,
      chakraSenjutsuMax: Math.ceil(maior / 2),
      recargaTurnos: sen >= 2 ? 3 : 4,
      recargaAcao: sen >= 3 ? "Livre" : sen >= 2 ? "Movimento" : "Padrão",
      fonte: "GAS p. 20-21",
      linhas: [`Senpou Ryousei: acao padrao inicia a concentracao (pericia Concentracao, LB p. 40) ate o inicio do proximo turno, podendo deslocar e defender normalmente; Modo Eremita com Chakra Senjutsu = metade do maior entre Vigor/Espirito (${Math.ceil(maior / 2)}; metade p/ cima, LB p. 26) (GAS p. 20-21).`,
        `Recarga total do Chakra Senjutsu a cada ${sen >= 2 ? 3 : 4} turnos como acao ${sen >= 3 ? "Livre" : sen >= 2 ? "de Movimento" : "Padrao"} da criatura; custo da invocacao: ${custoChakra ?? "?"} de chakra (Kuchiyose usado ${nivelUsadoInvocacao ?? "?"}, 2 x nivel usado — GAS p. 20; LB p. 224).`,
        "Simbiose: condicoes/bonus/penalidades compartilhados; criatura mantem acoes, sem defensivas nem tecnicas de toque, nao e acertada por dano em area; dano nela so com ataque direto a -3; Vit dela a zero desfaz (Nv 3 com 2: so se ambas zerarem, a zerada e desinvocada); sem invocar outras criaturas (GAS p. 20-21)."] };
  }
  return { ok: false, avisos: ["Tecnica de Senjutsu restrito desconhecida."],
    efeitoId: id, custoChakra: null, linhas: [] };
}

/** Efeitos Ninpou novos do Guia (GAS p. 48-55). Como secundario
 * no Combo de Elementos (LB p. 90-91) so adiciona beneficios:
 * parametros (precisao/dano/alcance/area/Dif) sao do principal. */
export function planoEfeitoNinpouNovo(efeitoId, o = {}) {
  const id = txt(efeitoId) ?? "", ctx = obj(o);
  const n = Math.max(1, Math.min(10, nn(ctx.nivelUsado, 10) || 1));
  const esp = nn(ctx.espirito, 99), metade = Math.ceil(esp / 2);
  const dif = 9 + n + metade, danoComum = n + metade;
  const secundario = sim(ctx.secundario);
  const base = { efeitoId: id, nivelUsado: n, secundario,
    custoChakra: n, danoBase: danoComum, danoFixo: 0, difResistencia: dif,
    linhas: [] };
  switch (id) {
    case "danoContinuo":
      base.danoBase = 0; base.danoFixo = n;
      base.linhas.push(`Dano Continuo Nv ${n}: dano fixo ${n} imediato e a partir do 2o turno, ${n >= 7 ? 5 : 3} turnos; retirar: completa + Vigor Dif ${n >= 7 ? dif : dif - 3} (GAS p. 48-49). So Katon/Raiton.`);
      break;
    case "deslocamentoVacuo":
      base.custoChakra = n >= 7 ? 3 : 2; base.danoBase = 0;
      base.bonusDeslocamento = Math.ceil(esp / 2); base.maxAlvos = n >= 7 ? 5 : 1;
      base.linhas.push(`Deslocamento a Vacuo Nv ${n}: +${Math.ceil(esp / 2)} de deslocamento (metade do Espirito ${esp}, p/ cima) ate o inicio do proximo turno; ${n >= 7 ? "ate 5 alvos, custo 3 unico" : "1 alvo, custo 2"} (GAS p. 49). Doton/Fuuton/Suiton.`);
      break;
    case "projetar":
      base.linhas.push(`Projetar Nv ${n}: dano comum ${danoComum}, Vigor Dif ${dif - 2}; desloca em linha reta ate o grau de dano${n >= 7 ? `, sem Bloqueio, deslocamento = metade do tamanho comum; falha critica no Vigor = Caido` : ""}; alvo nao derrubado pelo deslocamento (GAS p. 49-50).`);
      break;
    case "purificar":
      base.danoBase = 0;
      base.linhas.push(`Purificar Nv ${n}: nivel usado maior que o do efeito no ambiente; veneno: ${2 * n} (nivel x2) maior que o Veneficio do produtor; empate: Espirito contra a Dif da substancia (GAS p. 50). Fuuton/Suiton.`);
      break;
    case "repelir":
      base.danoBase = 0;
      base.linhas.push(`Repelir Nv ${n}: reacao LM +1, custo ${n} pago antes do teste, dureza comum ${danoComum}; absorveu tudo = adjacentes repelidos 1 m${n >= 7 ? "; usos seguintes livres e metade do custo, sem Concentracao por adjacente" : ""} (GAS p. 50-51).`);
      break;
    case "cegante":
      base.linhas.push(`Cegante Nv ${n}: dano comum ${danoComum} + camuflagem ${n >= 8 ? "total por 5 turnos" : "parcial por 3 turnos"}; limpar o rosto: padrao sem teste ou movimento + Forca/Destreza Dif ${dif} (GAS p. 52-53).`);
      break;
    case "flutuar":
      base.custoChakra = 5; base.danoBase = 0;
      base.linhas.push(`Flutuar: custo 5 (Kinobori incluso), Voo com precisao = Espirito ${esp}, condicao Alado, sustentada; exige Leque Gigante empunhado (inutilizavel enquanto sustenta), Maestria e Usar Arma: Leque Gigante; reacao a queda desce suave (GAS p. 54-55).`);
      break;
    case "desastre":
      base.custoChakra = 3 * n; base.danoBase = 3 * n;
      base.linhas.push(`Desastre Nv ${n}: custo ${3 * n} (3xnivel), dano ${3 * n}, area 3x o comum, epicentro ate 2x o alcance; todos exceto o usuario Lentos + ataque CD no inicio dos turnos; 1x/cena, sem aptidoes de tecnica; proteger: livre + Concentracao Dif ${2 * n + 9} (GAS p. 55-56).`);
      break;
    default: return null;
  }
  if (secundario) base.linhas.push(
    "Como secundário do Combo de Elementos: só adiciona os benefícios acima ao principal — precisão/dano/alcance/área/Dif são do principal; paga-se também este custo; compatibilidade é do mestre (LB p. 90–91).");
  return base;
}

/** Mestre da Criacao (GAS p. 38): criacao livre de Ninpou sem
 * dividir os parametros comuns pela metade. */
export function planoCriacaoLivre(parametros = {}, o = {}) {
  const temMestre = sim(obj(o).temMestre);
  const saida = {};
  for (const [k, v] of Object.entries(obj(parametros)))
    if (typeof v === "number" && Number.isFinite(v))
      saida[k] = parametroCriacaoLivre(v, temMestre);
  return { temMestre, parametros: saida, fonte: "GAS p. 38",
    linhas: [temMestre
      ? "Mestre da Criacao: parametros comuns do elemento sem dividir pela metade (GAS p. 38). Forma criada e da mesa."
      : "Criacao livre sem Mestre da Criacao: parametros comuns divididos pela metade (GAS p. 38)."] };
}

/** Tecnica de Cura Arriscada (GAS p. 39): so Shousen, nunca com
 * Tecnica Acelerada; soma dos 2 dados multiplica a taxa.
 * Decisao 11 (Ricardo 2026-12-28): soma acima de 16 continua 4x
 * (teto da tabela, sem extrapolar); metade da taxa impar
 * arredonda pra cima (LB p. 27). */
export function planoCuraArriscada(o = {}) {
  const ctx = obj(o), taxa = pos(ctx.taxa);
  const avisos = [];
  if (!sim(ctx.temAptidao)) avisos.push("Exige a aptidao Tecnica de Cura Arriscada (GAS p. 39).");
  if (ctx.efeitoId !== "shousen") avisos.push("So com Shousen no Jutsu — nenhuma outra tecnica (GAS p. 39).");
  if (sim(ctx.tecnicaAcelerada)) avisos.push("Nunca com Tecnica Acelerada (GAS p. 39).");
  const mult = multiplicadorCuraArriscada(ctx.somaDados);
  if (mult === null) avisos.push("Soma dos 2 dados invalida: minimo 2 (GAS p. 39).");
  const cura = mult !== null && mult > 0 ? Math.ceil(taxa * mult) : 0;
  return { ok: avisos.length === 0, avisos, taxa, multiplicador: mult,
    cura, dano: mult === -1 ? taxa : 0, fonte: "GAS p. 39",
    linhas: [mult === null ? "Soma invalida."
      : mult === -1 ? `Soma ${nn(ctx.somaDados)}: alvo recebe dano igual a taxa (${taxa}) (GAS p. 39).`
      : `Soma ${nn(ctx.somaDados)}: cura ${mult}x a taxa = ${cura} (GAS p. 39${mult === 0.5 ? "; metade pra cima, LB p. 27" : ""}).`] };
}

/** Kugutsu: execucao de cada dispositivo (H2 p. 92-96). Ataque
 * segue rollAtaqueMarionete; o resto executa aqui (custo/cargas/
 * dureza/dano fixo fechados; cena/mesa anotado, sem inventar). */
export function planoDispositivoKugutsu(dispositivoId, o = {}) {
  const det = DISPOSITIVOS_KUGUTSU.find((d) => d.id === dispositivoId);
  if (!det) return null;
  const ctx = obj(o), mec = nn(ctx.mecanismos, 99), esp = nn(ctx.espirito, 99);
  const slotPadrao = txt(ctx.slot) === "Padrão";
  const p = { dispositivoId: det.id, nome: det.nome, fonte: det.fonte,
    tipo: det.danoArma > 0 ? "ataque" : "execucao",
    custoChakra: null, consomeCarga: (det.usos ?? 0) > 0,
    danoArma: det.danoArma, linhas: [] };
  switch (det.id) {
    case "armadura": p.tipo = "passivo";
      p.durezaCorpo = mec >= 14 ? 3 : 2;
      p.linhas.push(`Armadura: dureza de corpo total ${p.durezaCorpo}${mec >= 14 ? " (Mecanismos 14+)" : ""}; alcance de controle Curto ${5 + esp} m (5+Espirito) (H2 p. 92).`); break;
    case "armazem": p.tipo = "passivo";
      p.compartimentos = { "Pequena": 3, "Média": 6, "Grande": 9 }[txt(ctx.tamanho)] ?? 6;
      p.linhas.push(`Armazem: ${p.compartimentos} compartimentos; por/tirar itens = acao de Movimento; sem criaturas/pergaminhos/marionetes (H2 p. 92).`); break;
    case "bau": p.difEscapar = 9 + mec; p.condicaoAlvo = "indefeso";
      p.linhas.push(`Bau: abrir Padrao, fechar Livre; manter preso = Padrao no inicio do turno; sair forcando: Forca Dif ${9 + mec} (9+Mecanismos); preso Indefeso p/ fora, misericordia com Facas Ocultas (H2 p. 92-93).`); break;
    case "bombas":
      p.linhas.push(`Bombas: 5 usos/slot${slotPadrao ? `; fumaca em esfera de ${5 + mec} m de diametro (5+Mecanismos)` : ""}; tipo (fumaca/luminosa/tarja) e efeito das Ferramentas — escolha da cena (H2 p. 93).`); break;
    case "caboAco":
      p.linhas.push(`Cabo de Aco: ataque a distancia dano de arma 2, alcance Curto ${5 + esp} m; 2 slots Padrao: +${mec} m (1/Mecanismos); pode embebir veneno (H2 p. 93).`); break;
    case "capsulaPergaminho":
      p.linhas.push(`Capsula de Pergaminho: ${slotPadrao ? 3 : 1} compartimento(s) de Fuuinjutsu; usar = acao do selado, chakra do marionetista, parametros de quem conjurou (H2 p. 93).`); break;
    case "chakraCortante":
      p.danoArma = mec >= 8 ? 3 : 2; p.ignoraDureza = mec >= 8 ? 1 : 0;
      p.linhas.push(`Chakra Cortante: energizado, dano de arma ${p.danoArma}${mec >= 8 ? ", ignora 1 de Dureza (Mecanismos 8+)" : ""} (H2 p. 93).`); break;
    case "damaFerro": p.danoFixo = mec;
      p.linhas.push(`Dama de Ferro: aprisionado sofre dano fixo ${mec} (Mecanismos) ao prender e no inicio de cada turno dele; dureza interna 2, sem misericordia; 5 usos/slot (H2 p. 93).`); break;
    case "dispositivoRobusto": p.tipo = "passivo";
      p.linhas.push("Dispositivo Robusto: +3 de dano no dispositivo de ataque escolhido (teto Mecanismos+3 de dano base), recarga de 2 rodadas, sem controlar outras na rodada (H2 p. 93)."); break;
    case "divisaoCorpo":
      p.linhas.push("Divisao do Corpo: livre, membros/cabeca separados; foge de prisao/agarramento sem teste; sem atacar/defender (exceto Facas Ocultas); volta no fim do turno (H2 p. 93-94)."); break;
    case "escudoChakra": p.dureza = mec;
      p.linhas.push(`Escudo de Chakra: Defender com Tecnica (reacao), escudo de 2 m, dureza ${mec} (1/Mecanismos); excedente vai a absorcao; sem defender area; mover p/ aliado: Movimento da marionete + 2 de chakra, adjacente (H2 p. 94).`); break;
    case "facasOcultas":
      p.linhas.push(`Facas Ocultas: dano de arma 2 corporal/distancia; 1a vez: Prontidao Dif ${9 + mec} ou fintado${mec >= 12 ? "; Mecanismos 12+ com 2 slots: 5 m, dano 3, sem Divisao do Corpo" : ""} (H2 p. 94).`); break;
    case "jatoAgua":
      p.linhas.push(`Jato D'Agua: dano de arma 3, 5 usos${mec >= 8 && slotPadrao ? ", ignora 2 de dureza (Padrao, Mec 8+)" : ""}${mec >= 10 ? `; linha de ${mec} m (1/Mecanismos, Mec 10+)` : ""} (H2 p. 94).`); break;
    case "kousenDupla":
      p.linhas.push(`Kousen Dupla: 2 marionetes a ate 3 m, Completa de ambas, linha Curto ${5 + esp} m, dano de arma 3, +1 precisao, Investida nas duas (H2 p. 94).`); break;
    case "lancaChamas":
      p.linhas.push(`Lanca-Chamas: dano de arma 3, 5 usos${mec >= 8 && slotPadrao ? `; cone de ${mec} m (1/Mecanismos, Padrao Mec 8+)` : ""} (H2 p. 94).`); break;
    case "maquinarioAvancado": p.custoChakra = 2;
      p.linhas.push("Maquinario Avancado: Movimento + 2 de chakra por bonus (+1 dano base ou +15 m de alcance; ambos = 4), ate o fim da rodada (H2 p. 94)."); break;
    case "marioneteArmada": p.tipo = "passivo";
      p.linhas.push("Marionete Armada: sem slots; empunha armas/desarmado com Mecanismos no lugar de Forca/Destreza; sacar/recuperar livre; aptidoes da lista do livro (H2 p. 94-95). Arma empunhada e da cena."); break;
    case "membroElastico":
      p.linhas.push(`Membro Elastico: dano de arma 2 corporal a distancia; reacao CD bloqueia projeteis; 2 slots: manobras a distancia a ${mec >= 12 ? -1 : -2} de precisao (H2 p. 95).`); break;
    case "parede": p.dureza = 2 + mec; p.custoChakra = Math.ceil(mec / 2);
      p.linhas.push(`Parede (so Grande): Defender com Tecnica contra area, Movimento + LM+2, custo ${Math.ceil(mec / 2)} de chakra (Mecanismos/2 p/ cima, LB p. 26), escudo 3 m dureza ${2 + mec}; defende marionete ou ate 3 medias atras (H2 p. 95).`); break;
    case "projeteis":
      p.linhas.push(`Projeteis: dano de arma 1, 10 usos${mec >= 8 && slotPadrao ? `; chuva em area circular de ${mec} m de diametro, dano de arma 2 (Padrao, Mec 8+)` : ""} (H2 p. 95).`); break;
  }
  return p;
}

/** Kuchiyose: tecnicas da especie com botao (LB p. 227-232;
 * GAS p. 46-47; H1/H2 das especies). Custo fechado no texto
 * debita; sem custo no catalogo = assistido honesto (mesa). */
export function planoTecnicasEspecie(especieId, o = {}) {
  const esp = ESPECIES_KUCHIYOSE.find((e) => e.id === especieId);
  if (!esp) return null;
  const ctx = obj(o), nc = nn(ctx.nc, 99), atributo = nn(ctx.espirito, 99);
  const inteligencia = nn(ctx.inteligencia, 99), forca = nn(ctx.forca, 99);
  const veneficio = nn(ctx.veneficio, 99);
  const tamanho = textoTrim(ctx.tamanho).toLowerCase();
  const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ").trim().split(" ")
    .map((w, i) => i ? w[0].toUpperCase() + w.slice(1) : w.toLowerCase()).join("");
  const tecnicas = (esp.tecnicas ?? []).map((texto) => {
    const nome = texto.split("(")[0].trim();
    const id = slug(nome) || "tecnica";
    const fechado = /Sopro Destrutivo Nv (\d+)/.exec(texto);
    const custo = /(\d+) de chakra|(\d+) chakra/.exec(texto);
    // Akumu no Kyuin (H2 p. 9): 1/2 Espirito + 4 por turno;
    // p/ cima (LB p. 26).
    const akumu = id === "akumuNoKyuin";
    const custoAkumu = akumu ? Math.ceil(atributo / 2) + 4 : null;
    // Lote C H2 — custo fechado fora do texto da especie:
    // Kinobori/Tadayou 1 (catalogo basico LB p. 125; aranha sem
    // consumo, H2 p. 35-36); Amedrontar Nv 2 Magen = nivel usado
    // (decisao Magen); Imergir/Pele de Pedra no maior nivel do NC
    // (limite NC/2 p/ baixo, LB p. 27) = nivel usado (LB p. 86).
    // Lote C consumo — Henge/Kawarimi basicos 1 (LB p. 123-125);
    // Tsuiga 10 (LB p. 230-231); Katsuyu Daibunretsu 6 (LB p. 231);
    // Oleo do Sapo Inflamavel Nv 5 gratuito (LB p. 229-230).
    // Byakugou: reserva permanente -15, NAO e debito de uso.
    const limiteNc = Math.max(1, Math.min(10, Math.floor(nc / 2) || 1));
    const custoFechado = custoAkumu
      ?? (id === "kinobori" ? (/sem consumo/.test(texto) ? 0 : 1)
        : ["tadayou", "henge", "kawarimi"].includes(id) ? 1
        : id === "amedrontarNv2" ? 2
        : id === "kuchiyoseDotonTsuigaNoJutsu" ? 10
        : id === "katsuyuDaibunretsu" ? 6
        : id === "oleoDoSapo" ? 0
        : ["imergirNv2", "peleDePedra"].includes(id) ? limiteNc
        : custo ? Number(custo[1] ?? custo[2]) : null);
    // Consequencia estruturada onde o livro fecha numero/Dif/
    // condicao/duracao; custo segue honesto quando nao consta.
    const consequenciaEstruturada = {
      kuchiyoseDotonTsuigaNoJutsu: { acao: "Padrao", duracao: "Instantanea",
        preRequisitos: { kuchiyoseCaes: 6, imergirDoton: 4 },
        teste: "Prontidao ou Agilidade, Dif padrao do poder Doton",
        condicoes: ["agarrado", "desprevenido"], duracaoTurnos: 2,
        semTesteAtaque: true, caesInvocados: 8,
        exigeMarcaSangue: true, exigeAlvoSobreSolo: true,
        fonte: "LB pp. 230-231" },
      katsuyuDaibunretsu: { acao: "Movimento", duracao: "Instantanea",
        preRequisitos: { kuchiyoseLesmas: 6 },
        tamanhoMinimo: "grande",
        miniLesmasMax: nc + (tamanho === "imenso" ? 20
          : tamanho === "enorme" ? 10 : 0),
        tamanhoMini: "miudo", vitalidadeRepartida: true,
        vitalidadeMinimaPorMini: 1, chakraCompartilhado: true,
        miniSemAcaoPadrao: true, reunirCustoChakra: 0,
        reunirAcao: "parcial+movimento de cada mini-lesma",
        fonte: "LB p. 231" },
      byakugouNoIn: { reservaPermanente: 15, liberaDobraChakraTotal: true,
        preRequisitos: { kuchiyoseRestritoLesmas: 6,
          iryouNinjutsu: 8, fuuinjutsu: 5 },
        acaoLiberacao: "Padrao",
        sozouSaiseiVitPorChakraReserva: 3,
        byakugouJutsuVitPorChakraReserva: 2,
        curaReserva: "1 chakra da reserva por 3 de Vit (Sozou Saisei) ou 2 Vit por 1 chakra (Byakugou no Jutsu)",
        fonte: "LB pp. 231-232" },
      acido: { efeito: "soproDestrutivo", nivelEfeito: 4,
        danoBase: atributo, tamanhoMinimo: "medio",
        fonte: "LB p. 229" },
      oleoDoSapo: { efeito: "inflamavel", nivelEfeito: 5, gratuito: true,
        tamanhoMinimo: "medio", fonte: "LB p. 229" },
      amedrontarNv2: { difResistencia: 6 + inteligencia,
        teste: "Inteligencia", soVsMenores: true, fonte: esp.fonte },
      akumuNoKyuin: { acao: "Padrao", duracao: "Concentracao",
        preRequisitoKuchiyoseBaku: 6, ncMinimo: 12,
        coneMetros: 10 + Math.max(atributo, inteligencia),
        difResistencia: 8 + atributo, teste: "Forca ou Escapar",
        condicaoFalha: "caido", duracaoTurnos: 1,
        invocadorExcecao: true, semTesteDaInvocacao: true,
        refazTesteFimTurnoBaku: true,
        grauMinimoFuutonKatonMesmoSentido: 2,
        danoDurezaImaginariaNevoaFimTurno: atributo,
        fonte: "H2 p. 9" },
      baterDeAsas: { acao: "Padrao", areaMetros: 2 * forca,
        dano: 0, dissipaGases: true, dissipaGasesDanoBase: forca,
        kinoboriComoReacao: true,
        testeAlternativo: "Acrobacia ou Forca resistida contra a Forca da aguia; falha = caido",
        fonte: "LB p. 227" },
      peleDePedra: { nivelUsado: limiteNc, dureza: atributo,
        fonte: "H2 p. 85" },
      imergirNv2: { nivelUsado: limiteNc, fonte: "H2 p. 83-85" },
      engolimento: { acao: "Completa", condicao: "atordoado",
        difEscapar: 9 + forca, danoFixoFalha: veneficio,
        fonte: "H2 p. 84-85" },
      ataqueDoCardume: { acao: "Completa (todas)", dano: 0,
        semEvadir: true, semDefesaDeslocamento: true,
        desprevenidoSeEsquivaOuAntecipar: true, fonte: "H1 p. 9-10" },
      magenKijouNoRoukaku: { acao: "Padrao", duracao: "Sustentada",
        alcanceMetros: 1, nevoaNivel: 5, kaiNaoDesfazMiragem: true,
        fonte: "H2 p. 82-83" },
      dokugiri: { acao: "Padrao", coneMetros: inteligencia,
        compartimentoVenenoPorUso: 1, esperaRodadas: 2,
        fonte: "H2 p. 83-84" },
      kirikiriMai: { acao: "Completa", bonusPotencializar: 3,
        grauDelta: 0.5, usosCena: 1, fonte: "H2 p. 81-82" },
      chuvaDeAranhas: { grupos: 4, porGrupo: 10, vitalidade: 1,
        flanqueado: true, fonte: "H2 p. 36-37" },
      camuflagem: { camuflagemTotal: true, exigeParado: true,
        fonte: "H1 p. 69-71" },
      divisaoAnimal: { divideEm: 2, tamanhoMenor: 1,
        minimoDivisao: "medio", custoChakra: 0, fonte: "H1 p. 69-70" },
      // Onda 2: assistida com consequencia fechada na descricao;
      // custo segue nao consta onde o catalogo nao fecha.
      imergir: { efeito: "imergir", elemento: "doton",
        fonte: "LB p. 229; GAS p. 47" },
      hengeKongounyoi: { efeito: "henge", forma: "kongounyoi",
        fonte: "LB p. 230; GAS p. 10-12" },
      kyodaigumo: { kuchiyoseMinimo: 6, fala: true,
        tamanhoMaximo: "imenso", fonte: "H2 p. 36-37" },
      leitoDeMorte: { gatilho: "ultimoAtaqueCena",
        condicao: "algemar", nivel: "maiorPossivel",
        duracao: "continua", retornaSemMorrer: true,
        fonte: "H2 p. 36-37" }
    }[id] ?? null;
    const consequencia = {
      engolimento: "Completa, imersa: Agarrar de surpresa (Furtividade), alvo menor fica Atordoado; inicio do turno dele, Padrao: Forca vs Forca ou Escapar Dif 9 + Forca da salamandra; falha = presa + dano fixo = Veneficio do invocador (H2 p. 84-85). Custo nao consta — nada debitado.",
      kirikiriMai: "Completa: invoca + tecnica Fuuton ao mesmo tempo, 3 bonus de Potencializar e +0,5 grau de dano, 1x/cena, NC 12+ medio (H2 p. 81-82). Custo = invocacao + efeito (variavel da cena) — nada debitado aqui.",
      chuvaDeAranhas: "Kyodaigumo Padrao + invocador Movimento cortando a bolsa: 4 grupos de 10, 1 de Vitalidade, dano Kuchiyose comum NC -3, alvo flanqueado, sem poderes/aptidoes (H2 p. 36-37). Custo nao consta — nada debitado.",
      leitoDeMorte: "Ultimo ataque na cena: explode em teias, Algemar no maior nivel possivel no inimigo mais proximo, duracao continua; nao morre, retorna (H2 p. 36-37). Gatilho da cena — sem custo.",
      kyodaigumo: "Invocar pelas regras normais do Kuchiyose (custo/nivel da invocacao, nao desta tecnica); fala, ate Imenso (H2 p. 36-37).",
      byakugouNoIn: "Reserva permanente -15 de chakra; liberar dobra o total (extra so p/ Iryou/efeitos do selo) (LB p. 231-232). Nao e debito de uso — nada debitado aqui."
    }[id];
    return { id, nome, texto,
      executor: fechado || custoFechado !== null ? "fechado" : "assistido",
      custoChakra: custoFechado,
      consequencia: consequenciaEstruturada,
      linhas: [texto,
        fechado ? `Dano base do Sopro Nv ${fechado[1]} calculado no uso do poder da criatura (NC ${nc}, Espirito ${atributo}); custo segue o efeito comum (nivel usado).`
          : akumu ? `Custo por turno: ${custoAkumu} de chakra (1/2 Espirito ${atributo} p/ cima (LB p. 26) + 4 — H2 p. 9). Dif Forca/Escapar ${8 + atributo}, cone ${10 + Math.max(atributo, inteligencia)} m, falha = caido 1 turno; invocador excecao, refaz no fim de cada turno do Baku; Fuuton/Katon no sentido da succao grau min. 2; nevoa na area perde ${atributo} de dureza imaginaria no fim do turno do Baku (H2 p. 9).`
          : consequencia ?? (custoFechado !== null
            ? `Custo fechado: ${custoFechado} de chakra${["imergirNv2", "peleDePedra"].includes(id) ? ` (maior nivel do NC ${nc} = ${limiteNc}, nivel usado)` : ""}.`
            : "Custo/acao nao constam no catalogo da especie — card assistido, mesa confere no livro; nao debita inventado.")] };
  });
  return { especieId: esp.id, nome: esp.nome, fonte: esp.fonte, tecnicas };
}

/** Notar Genjutsu (LB p. 235; Fascinar p. 80): Dif resistência −1,
 * −1 adicional acumulativo por tentativa já feita. */
export function difNotarGenjutsu(v) {
  v = vinculoGenjutsu(obj(v));
  // LB p. 235: Notar só contra Fantasma/Compulsão (Aflição dura
  // 2 turnos e não tem Notar); Fascinar tem regra própria p. 80.
  if (v.fonte === "magen" && v.tipo === "aflicao") return null;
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

/** Descanso fracionado opcional (LB p. 259; decisão Ricardo
 * 2026-12-26, opção do mestre desligada por padrão): cada hora
 * completa = 1/8 do descanso completo, arredondando p/ cima
 * (LB p. 26), sem passar do completo. `horasAntes` = horas já
 * creditadas na mesma janela de 8 h — credita só a diferença,
 * então 8×1 h soma exatamente o completo, nunca mais. */
export function recuperacaoDescansoFracionado(vigor, espirito, metabolismo = false, horasAntes = 0, horasNovas = 0) {
  const antes = Math.min(8, nn(horasAntes));
  const total = Math.min(8, antes + nn(horasNovas));
  const completo = recuperacaoDescanso(vigor, espirito, metabolismo);
  const fracao = (valor, horas) => Math.ceil(valor * horas / 8);
  return { vit: fracao(completo.vit, total) - fracao(completo.vit, antes),
    chakra: fracao(completo.chakra, total) - fracao(completo.chakra, antes),
    horasTotais: total, completo: total >= 8, metabolismo: completo.metabolismo };
}

export function valorVenda(preco) {
  return valorVendaTotal(preco, 1);
}

/** v3.23.0 — Venda de quantidade: metade do TOTAL (LB p. 126),
 * não piso por unidade (2 itens de 1 Ryos valem 1, não 0). */
export function valorVendaTotal(preco, quantidade = 1) {
  return Math.floor(pos(preco) * nn(quantidade) / 2);
}

/** v3.77.330 — Ricardo: configurações do jogo mudam o preço das
 * armas por operação pré-estabelecida + valor. Pura: preço base
 * do livro/item nunca é reescrito (mudar a operação não compõe);
 * valor inválido/zero nas operações de escala mantém o base. */
export function precoArmaAjustado(preco, operacao, valor) {
  const base = pos(preco);
  const v = typeof valor === "number" || typeof valor === "string"
    ? Number(valor) : NaN;
  if (!Number.isFinite(v)) return Math.round(base);
  let r;
  switch (operacao) {
    case "multiplicar": if (!(v > 0)) return Math.round(base); r = base * v; break;
    case "dividir": if (!(v > 0)) return Math.round(base); r = base / v; break;
    case "aumentarPorcentagem": if (!(v > 0)) return Math.round(base); r = base * (1 + v / 100); break;
    case "diminuirPorcentagem": if (!(v > 0)) return Math.round(base); r = base * (1 - v / 100); break;
    case "somar": r = base + Math.max(0, v); break;
    case "subtrair": r = base - Math.max(0, v); break;
    default: return Math.round(base);
  }
  return Math.max(0, Math.round(r));
}

/** v3.24.0 — Comandar Parceiro (LB p. 269): invocação sem
 * iniciativa própria, age no turno do invocador; se invocador e
 * parceiro(s) usam ação padrão na mesma rodada, o dano de cada um
 * é dividido pelo nº de ações padrões (1 parceiro /2, 2 /3 — R28,
 * planoComandarParceiroLB). Assistido: quem declara a ação padrão
 * é a mesa — o motor não divide sozinho. */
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

/** R30 — Missões sem economia (LB pp.286-287), plano puro parcial:
 * custo da missão é economia (fora por decisão) e não entra aqui;
 * recompensa reusa recompensaMissao (consumidor existente). Encontro
 * com shinobis inimigos só tem % em A (80%) e S (100%) — D/C/B o
 * livro descreve sem número (null, não cunha). D em cidade distante
 * ou fora do país vira C. B só Chuunin/Jounin; S só elite. Tabela de
 * recompensa de Nukenin: o texto p.287 remete a uma tabela que não
 * consta nas pp.279-287; Bingo Book segue fora por decisão. */
const MISSAO_LB = congelar({
  D: { encontroShinobiPercentual: null, quemPode: null },
  C: { encontroShinobiPercentual: null, quemPode: null },
  B: { encontroShinobiPercentual: null, quemPode: "chuuninOuJounin" },
  A: { encontroShinobiPercentual: 80, quemPode: null },
  S: { encontroShinobiPercentual: 100, quemPode: "elite" }
});
export function planoMissaoLB(rank, o = {}) {
  const rankTxt = typeof rank === "string" ? rank.toUpperCase() : "";
  const base = pp(MISSAO_LB, rankTxt);
  if (!base) return { ok: false, fonte: "LB p. 286–287",
    motivo: `Rank de missão desconhecido: ${tx(rank)}.` };
  const ctx = obj(o);
  const rankEfetivo = rankTxt === "D" && sim(ctx.foraDoPais) ? "C" : rankTxt;
  const efetiva = pp(MISSAO_LB, rankEfetivo);
  return { ok: true, rank: rankTxt, rankEfetivo,
    encontroShinobiPercentual: efetiva.encontroShinobiPercentual,
    quemPode: efetiva.quemPode,
    recompensa: recompensaMissao(rankEfetivo, ctx.participantes ?? 4),
    fonte: "LB p. 286–287" };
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

/** v3.77.318 — Dano de queda (LB p. 275): 1 de dano FIXO por metro
 * de altura, teto de 2x o Vigor da vítima. Amortecer (ação livre):
 * teste de Acrobacia — ou Atletismo, se a queda veio de um salto —
 * reduz 1 m de altura por 2 pontos do resultado acima de 9;
 * Rolamento (LB p. 58–60) dobra essa redução. Queda mortal
 * (precipício) pode pôr a vítima em Morrendo na hora, a critério
 * do mestre — aqui só sinaliza (`mortal`), nunca impõe. Entrada
 * não-numérica não cunha dano (string/bool = 0). */
export function danoDeQueda(o = {}) {
  const { alturaM, vigor, resultadoTeste = null, rolamento = false,
    amortecer = true, mortal = false } = obj(o);
  const num = (v) => (typeof v === "number" && Number.isFinite(v)
    ? Math.trunc(v) : null);
  const altura = Math.min(9999, Math.max(0, num(alturaM) ?? 0));
  const teto = 2 * Math.min(99, Math.max(0, num(vigor) ?? 0));
  const resultado = num(resultadoTeste);
  let reducaoM = 0;
  if (amortecer !== false && resultado !== null && resultado > 9)
    reducaoM = Math.floor((resultado - 9) / 2) * (sim(rolamento) ? 2 : 1);
  reducaoM = Math.min(altura, reducaoM);
  const alturaEfetivaM = altura - reducaoM;
  return { alturaM: altura, reducaoM, alturaEfetivaM, teto,
    danoFixo: Math.min(teto, alturaEfetivaM), mortal: sim(mortal),
    fonte: "LB p. 275" };
}

/** v3.77.319 — Pílulas do Soldado (LB p. 260): pegar e ingerir
 * uma ou mais é ação parcial; cada uma recupera metade do Espírito
 * em chakra (arredonda p/ cima, LB pp. 26–27). Após 1 hora: fatigado
 * (1), exausto (2) ou inconsciente (3). Mais de 3 não dá chakra
 * extra e intoxica: inconsciente na hora por 1 hora, depois exausto
 * por 20 dias (tratamento com Medicina 10 reduz à metade). Não faz
 * efeito em clones nem criaturas não humanas — quem chama barra. */
export function planoPilulasSoldado(o = {}) {
  const { quantidade, espirito } = obj(o);
  const num = (v) => (typeof v === "number" && Number.isFinite(v)
    ? Math.trunc(v) : null);
  const q = Math.min(99, Math.max(0, num(quantidade) ?? 0));
  const porPilula = Math.ceil(Math.min(99, Math.max(0, num(espirito) ?? 0)) / 2);
  const intoxicacao = q > 3;
  return { quantidade: q, acao: "parcial", chakraPorPilula: porPilula,
    chakraTotal: Math.min(q, 3) * porPilula,
    efeitoApos1h: intoxicacao ? null
      : ["fatigado", "exausto", "inconsciente"][q - 1] ?? null,
    intoxicacao,
    inconscienteImediatoHoras: intoxicacao ? 1 : 0,
    exaustoDias: intoxicacao ? 20 : 0,
    fonte: "LB p. 260" };
}

/** v3.77.319 — Medicina (LB p. 44): primeiros socorros Dif 16
 * (padrão, −1 nível de sangramento por sucesso); cuidados
 * prolongados Dif 12 (1 hora, dobro da cura natural do dia, máx.
 * metade do nível em pessoas/dia); tratar doença (Dif da doença,
 * 1 hora) e veneno (Dif do veneno, padrão) dão +4 no próximo Vigor
 * do paciente; cirurgia Dif do mestre, falha por 4 ou mais mata.
 * Além de primeiros socorros exige Ninja Médico. Sem kit de
 * medicamentos (ou sala cirúrgica) −4; em si mesmo −4 (acumula).
 * Em combate deixa desprevenido, salvo Ninja Médico. */
export function planoMedicina(o = {}) {
  const { uso, temKit = false, emSi = false, temNinjaMedico = false,
    emCombate = false, dif = null, nivelMedicina = 0 } = obj(o);
  const USOS = {
    primeirosSocorros: { nome: "Primeiros socorros", dif: 16, acao: "padrao",
      efeito: "estabiliza: cada sucesso retira 1 nível de sangramento" },
    cuidadosProlongados: { nome: "Cuidados prolongados", dif: 12, tempoHoras: 1,
      efeito: "paciente recupera o dobro dos pontos de Vit por cura natural neste dia" },
    tratarDoenca: { nome: "Tratar doença", tempoHoras: 1,
      efeito: "sucesso: paciente recebe +4 no próximo teste de Vigor contra a doença" },
    tratarVeneno: { nome: "Tratar veneno", acao: "padrao",
      efeito: "sucesso: paciente recebe +4 no próximo teste de Vigor contra o veneno" },
    cirurgia: { nome: "Cirurgia",
      efeito: "Dif do mestre pelo risco; falha por 4 ou mais: o paciente morre" }
  };
  const base = Object.hasOwn(USOS, uso) ? USOS[uso] : null;
  if (!base) return { permitido: false, motivo: "Uso de Medicina desconhecido.",
    fonte: "LB p. 44" };
  const exigeNinjaMedico = uso !== "primeirosSocorros";
  const difNum = typeof dif === "number" && Number.isFinite(dif)
    ? Math.trunc(dif) : null;
  return { uso, nome: base.nome, exigeNinjaMedico,
    permitido: !exigeNinjaMedico || sim(temNinjaMedico),
    motivo: exigeNinjaMedico && !sim(temNinjaMedico)
      ? "Além de primeiros socorros, Medicina exige a aptidão Ninja Médico (LB p. 44)."
      : "",
    dif: base.dif ?? difNum, acao: base.acao ?? null,
    tempoHoras: base.tempoHoras ?? null, efeito: base.efeito,
    maxPessoasDia: uso === "cuidadosProlongados"
      ? Math.ceil(Math.max(0, Math.trunc(
          typeof nivelMedicina === "number" && Number.isFinite(nivelMedicina)
            ? nivelMedicina : 0)) / 2) : null,
    penalidade: (sim(temKit) ? 0 : -4) + (sim(emSi) ? -4 : 0),
    desprevenido: sim(emCombate) && !sim(temNinjaMedico),
    fonte: "LB p. 44" };
}

/** v3.77.319 — Simular dados / teste sem dados (LB p. 250–251):
 * meio-dado = 4 quando precisão >= Dif − 4 (vale sob pressão, nível
 * mínimo de sucesso); simular 1 dado = 8 sem pressão; simular
 * 2 dados = 16 com tempo à vontade e sem penalidade por falhar,
 * levando 16× o tempo. Em combate não simula, salvo regra
 * específica que permita (ex.: Recarga Precisa, GAS p. 13–15). */
export function simularDados(o = {}) {
  const { modo, precisao, dif = null, emCombate = false,
    sobPressao = false, penalidadeFalha = false,
    regraPermiteCombate = false, contraCapanga = false,
    tempoAVontade = null } = obj(o);
  const num = (v) => (typeof v === "number" && Number.isFinite(v)
    ? Math.trunc(v) : null);
  const prec = num(precisao), dificuldade = num(dif);
  const dados = modo === "meio" ? 4 : modo === "um" ? 8 : modo === "dois" ? 16 : null;
  // R25 (LB p. 251): simular 1 dado ao atacar capangas é a exceção
  // expressa à vedação em combate (p. 250) — acerto = 8 + precisão,
  // capanga se defende contra esse valor e o grau de dano ainda rola.
  const capanga = modo === "um" && sim(contraCapanga);
  let motivo = "";
  if (dados === null || prec === null) motivo = "Modo ou precisão inválidos.";
  else if (sim(emCombate) && !sim(regraPermiteCombate) && !capanga)
    motivo = "Não é possível simular dados em combate, salvo regra específica (LB p. 250).";
  else if (modo === "meio" && (dificuldade === null || prec < dificuldade - 4))
    motivo = "Simular meio-dado exige precisão igual ou maior que a Dif − 4 (LB p. 250).";
  else if (modo === "um" && sim(sobPressao) && !capanga)
    motivo = "Simular 1 dado exige não estar sob pressão (LB p. 251).";
  else if (modo === "dois" && sim(penalidadeFalha))
    motivo = "Simular 2 dados exige tarefa sem penalidade/consequência por falhar (LB p. 251).";
  // R25 (LB p. 251): 2 dados exige tempo à vontade; só recusa com
  // false explícito (null = não informado, chamador antigo intacto).
  else if (modo === "dois" && tempoAVontade === false)
    motivo = "Simular 2 dados exige tempo à vontade (LB p. 251).";
  const total = dados !== null && prec !== null ? prec + dados : null;
  return { modo, permitido: !motivo, motivo, dados, precisao: prec,
    dif: dificuldade, total,
    sucesso: total !== null && dificuldade !== null ? total >= dificuldade : null,
    multiplicadorTempo: modo === "dois" ? 16 : 1,
    nivelSucesso: modo === "meio" ? "minimo" : null,
    capangaDefendeContra: capanga && !motivo ? total : null,
    exigeRolagemGrauDano: capanga && !motivo,
    fonte: "LB p. 250–251" };
}

/** R25 — Sistema de Testes (LB pp. 248–252), planos puros.
 * Guia Avançado não revisa o bloco (só remete: Simular 1 Dado,
 * GAS p. 13–15). Graus de sucesso/falha gerais, ajuda fora da
 * manobra (LB p. 37) e repetir teste fora do empate/simular 2
 * dados: não consta neste bloco — nada cunhado. */
export const DIFICULDADES_TESTE_LB = congelar([
  { id: "rotineira", nome: "Rotineira", dif: 4, referencia: "Civis", fonte: "LB p. 249" },
  { id: "muitoFacil", nome: "Muito Fácil", dif: 8, referencia: "Genins", fonte: "LB p. 249" },
  { id: "facil", nome: "Fácil", dif: 12, referencia: "Chuunins", fonte: "LB p. 249" },
  { id: "media", nome: "Média", dif: 16, referencia: "Jounins Especiais", fonte: "LB p. 249" },
  { id: "dificil", nome: "Difícil", dif: 20, referencia: "Jounins", fonte: "LB p. 249" },
  { id: "muitoDificil", nome: "Muito Difícil", dif: 24, referencia: "Kages", fonte: "LB p. 249" },
  { id: "absurda", nome: "Absurda", dif: 28, referencia: "Madara", fonte: "LB p. 249" }
]);

const _intTeste = (v) => (typeof v === "number" && Number.isFinite(v)
  ? Math.trunc(v) : null);

/** Dif do teste (LB p. 249): contra alvo = 9 + precisão do alvo;
 * contra coisa = mestre (parâmetro NC+6 a NC+10; +3 p/ habilidades
 * CC/CD/ESQ/LM) — dif null, faixa só parâmetro, sem cunhar escolha. */
export function planoDificuldadeTesteLB(o = {}) {
  const { tipo, precisaoAlvo, nivelCampanha, habilidadeCombate = false } = obj(o);
  if (tipo === "alvo") {
    const p = _intTeste(precisaoAlvo);
    return p === null ? { ok: false, dif: null, fonte: "LB p. 249" }
      : { ok: true, dif: 9 + p, faixaParametro: null, fonte: "LB p. 249" };
  }
  if (tipo === "coisa") {
    const nc = _intTeste(nivelCampanha);
    if (nc === null || nc < 0) return { ok: false, dif: null, fonte: "LB p. 249" };
    const ajuste = sim(habilidadeCombate) ? 3 : 0;
    return { ok: true, dif: null, mestreDetermina: true,
      faixaParametro: [nc + 6 + ajuste, nc + 10 + ajuste], fonte: "LB p. 249" };
  }
  return { ok: false, dif: null, fonte: "LB p. 249" };
}

/** Teste contra dificuldade (LB pp. 249–250): 2d8 + precisão >= Dif;
 * 15–16 (ou margemCritico de arma/aptidão) sempre sucesso; 2–3
 * sempre fracasso. Dados fora de 2–16 recusam, sem cunhar. */
export function planoTesteContraDificuldadeLB(o = {}) {
  const { dados, precisao, dif, margemCritico = 15 } = obj(o);
  const d = _intTeste(dados), p = _intTeste(precisao), df = _intTeste(dif);
  const margem = _intTeste(margemCritico);
  if (d === null || d < 2 || d > 16 || p === null || df === null
    || margem === null || margem < 2 || margem > 16)
    return { ok: false, sucesso: null, fonte: "LB pp. 249–250" };
  const critico = d >= margem, erroCritico = d <= 3;
  return { ok: true, dados: d, precisao: p, dif: df, total: d + p,
    critico, erroCritico,
    sucesso: critico ? true : erroCritico ? false : d + p >= df,
    automatico: critico || erroCritico, fonte: "LB pp. 249–250" };
}

/** Ataque × defesa, automático (LB p. 250): atacante rola antes;
 * crítico tira a defesa, erro crítico dá a defesa sem teste, defesa
 * inválida dá sucesso ao atacante, defensor crítico vence se o
 * ataque não foi crítico; defesa sem teste (Esquiva) não é
 * beneficiada nem prejudicada pelo automático do defensor. */
export function planoAtaqueDefesaAutomaticoLB(o = {}) {
  const { dadosAtaque, dadosDefesa = null, defesaExigeTeste = true,
    defesaInvalida = false, margemCritico = 15 } = obj(o);
  const da = _intTeste(dadosAtaque), dd = _intTeste(dadosDefesa);
  const margem = _intTeste(margemCritico) ?? 15;
  const base = { defensorTemDefesa: true, ataqueSucessoAutomatico: false,
    defesaSucessoAutomatico: false,
    defesaAutomaticoAplica: sim(defesaExigeTeste), fonte: "LB p. 250" };
  if (da === null || da < 2 || da > 16) return { ok: false, ...base };
  if (da >= margem) return { ok: true, ...base, defensorTemDefesa: false,
    ataqueSucessoAutomatico: true };
  if (da <= 3) return { ok: true, ...base, defesaSucessoAutomatico: true };
  if (sim(defesaInvalida)) return { ok: true, ...base,
    ataqueSucessoAutomatico: true };
  if (sim(defesaExigeTeste) && dd !== null && dd >= margem && dd <= 16)
    return { ok: true, ...base, defesaSucessoAutomatico: true };
  return { ok: true, ...base };
}

/** Teste de comparação (LB p. 251): maior valor vence automático;
 * empate não consta no bloco (vencedor null, mesa decide). */
export function planoTesteComparacaoLB(o = {}) {
  const { valorA, valorB } = obj(o);
  const a = _intTeste(valorA), b = _intTeste(valorB);
  if (a === null || b === null) return { ok: false, vencedor: null, fonte: "LB p. 251" };
  return { ok: true, vencedor: a > b ? "a" : b > a ? "b" : null,
    automatico: a !== b, fonte: "LB p. 251" };
}

/** Bônus/penalidade de precisão (LB pp. 251–252): bônus só no
 * escopo destinado (ataque = CC/CD; defesa = ESQ/LM/CC-bloqueio),
 * fontes diferentes cumulam (quem chama deduplica mesma fonte),
 * penalidades até o teto (−3; −2 Instinto Nv2, p. 244) reusando
 * limitarPenalidade, precisão final pode ficar negativa, bônus de
 * Esquiva some desprevenido/sem mover, bônus não conta pré-req/
 * limite NC/Dif — exceto For/Vig de tamanho permanente, que conta
 * pré-req e Vitalidade (temporário não). */
export function planoBonusPrecisaoLB(o = {}) {
  const { precisao, teste, modificadores = [], desprevenido = false,
    naoPodeMover = false, tetoPenalidade = -3, bonusTamanho = null } = obj(o);
  const prec = _intTeste(precisao);
  if (prec === null || typeof teste !== "string" || !teste)
    return { ok: false, fonte: "LB pp. 251–252" };
  const escopoVale = (escopo) => escopo === teste
    || (escopo === "ataque" && (teste === "cc" || teste === "cd"))
    || (escopo === "defesa" && (teste === "esq" || teste === "lm" || teste === "bloqueio"));
  let bonusTotal = 0, bonusEsquivaPerdido = 0;
  const penalidades = [];
  for (const m of listaOu(modificadores)) {
    const valor = _intTeste(m?.valor);
    if (valor === null || valor === 0 || !escopoVale(m?.escopo)) continue;
    if (valor < 0) { penalidades.push(valor); continue; }
    if (teste === "esq" && (sim(desprevenido) || sim(naoPodeMover))) {
      bonusEsquivaPerdido += valor; continue;
    }
    bonusTotal += valor;
  }
  const penalidadeTotal = limitarPenalidade(penalidades, tetoPenalidade);
  const tam = bonusTamanho && typeof bonusTamanho === "object" ? bonusTamanho : null;
  const tamPermanente = tam !== null && sim(tam.permanente);
  return { ok: true, precisaoBase: prec, teste, bonusTotal,
    penalidadeTotal, bonusEsquivaPerdido,
    precisaoFinal: prec + bonusTotal + penalidadeTotal,
    contaPreRequisito: false, contaLimiteNC: false, contaDificuldade: false,
    tamanhoContaPreRequisito: tamPermanente,
    tamanhoContaVitalidade: tamPermanente, fonte: "LB pp. 251–252" };
}

/** R26 — Combate (LB pp. 252–256), planos puros/descritores.
 * Guia Avançado não revisa o bloco (exceção pontual: Diligente
 * Nv2, GAS p. 25, já no config/documents). Não duplica fonte
 * única: fórmula da iniciativa é config/actor (1d8 + Agi +
 * Prontidão + bônus), validade viva da defesa é
 * documents.validarDefesa, Dif da Esquiva é
 * planoDificuldadeTesteLB e defesa inválida é
 * planoAtaqueDefesaAutomaticoLB. Decisão de Ricardo intacta:
 * nada aqui conta ações nem põe iniciativa/alvo no HUD — plano
 * sem consumidor é parcial, não completo. */
export const SEGUNDOS_POR_RODADA_LB = 6; // aproximadamente (LB p. 252)

/** Duração em turnos/rodadas (LB p. 253): conta pelos turnos de
 * quem sofre o efeito. Benefício: 1º turno é o em que se inicia;
 * penalidade: 1º é o 1º turno em que a vítima agiu sob o efeito;
 * nos dois, dura até o fim do turno nº `turnos` do afetado. */
export function planoDuracaoTurnosLB(o = {}) {
  const { turnos, tipo } = obj(o);
  const n = _intTeste(turnos);
  if (n === null || n < 1 || !["beneficio", "penalidade"].includes(tipo))
    return { ok: false, fonte: "LB p. 253" };
  return { ok: true, turnos: n, tipo, contaPor: "afetado",
    primeiroTurno: tipo === "beneficio"
      ? "inicioDoEfeito" : "primeiroTurnoSobEfeito",
    terminaNoFimDoTurno: n, fonte: "LB p. 253" };
}

/** Ordem da iniciativa (LB pp. 253–254): maior total primeiro;
 * empate, maior precisão; ainda empatado, ambos rolam 1 dado e
 * o maior age primeiro (sem dado informado, exige rolagem e não
 * cunha ordem; empate no dado de desempate não consta). Mesmo
 * teste vale p/ todas as rodadas; alteração de valor (ex.:
 * acelerado +2) não rerola, só reordena. Entrar depois do início:
 * rola e age quando o turno surgir na rodada seguinte. Um teste
 * único p/ oponentes (ou por grupo) é escolha do mestre. */
export function planoOrdemIniciativaLB(o = {}) {
  const { combatentes = [], alteracao = null,
    entrandoDepois = false } = obj(o);
  const lista = listaOu(combatentes).map((c) => ({
    id: typeof c?.id === "string" ? c.id : null,
    total: _intTeste(c?.total), precisao: _intTeste(c?.precisao),
    dadoDesempate: _intTeste(c?.dadoDesempate) }));
  const base = { rerola: false, valeTodasRodadas: true,
    ageNaRodadaSeguinte: sim(entrandoDepois), fonte: "LB pp. 253–254" };
  if (!lista.length || lista.some((c) => !c.id || c.total === null
    || c.precisao === null
    || (c.dadoDesempate !== null && (c.dadoDesempate < 1 || c.dadoDesempate > 8))))
    return { ok: false, ordem: null, ...base };
  if (alteracao && typeof alteracao === "object") {
    const alvo = lista.find((c) => c.id === alteracao.id);
    const delta = _intTeste(alteracao.delta);
    if (!alvo || delta === null) return { ok: false, ordem: null, ...base };
    alvo.total += delta;
  }
  const ordenada = [...lista].sort((a, b) => b.total - a.total
    || b.precisao - a.precisao
    || (b.dadoDesempate ?? -1) - (a.dadoDesempate ?? -1));
  const empatados = ordenada.some((c, i) => i > 0
    && c.total === ordenada[i - 1].total
    && c.precisao === ordenada[i - 1].precisao
    && (c.dadoDesempate === null
      || c.dadoDesempate === ordenada[i - 1].dadoDesempate));
  return { ok: true, exigeDadoDesempate: empatados,
    ordem: empatados ? null : ordenada.map((c) => c.id), ...base };
}

/** Rodada surpresa (LB pp. 252/254): só se alguns, mas não todos,
 * estão cientes. Ciente rola iniciativa e faz ação padrão OU de
 * movimento (não ambas), na ordem da iniciativa; não-ciente não
 * age e está desprevenido. Exceção Diligente Nv2 (GAS p. 25):
 * todas as ações — quem chama marca `todasAcoesSurpresa`. Quem
 * está ciente é determinação do mestre (testes de Prontidão). */
export function planoRodadaSurpresaLB(o = {}) {
  const lista = listaOu(obj(o).combatentes).filter(
    (c) => typeof c?.id === "string" && c.id);
  const cientes = lista.filter((c) => sim(c.ciente));
  const naoCientes = lista.filter((c) => !sim(c.ciente));
  const ocorre = cientes.length > 0 && naoCientes.length > 0;
  return { ok: lista.length > 0, ocorre,
    agem: ocorre ? cientes.map((c) => c.id) : [],
    naoAgem: ocorre ? naoCientes.map((c) => c.id) : [],
    desprevenidos: ocorre ? naoCientes.map((c) => c.id) : [],
    acaoPorCiente: ocorre ? "padraoOuMovimento" : null,
    todasAcoes: ocorre ? cientes.filter((c) => sim(c.todasAcoesSurpresa))
      .map((c) => c.id) : [],
    fonte: "LB pp. 252/254; GAS p. 25 (Diligente Nv2)" };
}

/** Ações por rodada, descritivo (LB pp. 254–255): 1 padrão +
 * 1 movimento + 1 parcial, ou 1 completa (consome padrão +
 * movimento) + 1 parcial; livres e reações infinitas. Recebe no
 * início da rodada e só usa no próprio turno, salvo defesa/
 * técnica que permita fora dele; ação usada não é recuperada,
 * mesmo com teste mal-sucedido. */
export const ACOES_RODADA_LB = congelar({
  padrao: 1, movimento: 1, parcial: 1,
  completaConsome: ["padrao", "movimento"],
  livres: "infinitas", reacoes: "infinitas", fonte: "LB p. 255" });

/** Troca de ações (LB p. 255): hierarquia padrão > movimento >
 * parcial; maior por menor é livre, menor por maior nunca; só
 * no próprio turno ou no momento de uma defesa. */
export function planoTrocaAcaoLB(o = {}) {
  const { de, para, momento } = obj(o);
  const nivel = { padrao: 3, movimento: 2, parcial: 1 };
  if (!(de in nivel) || !(para in nivel))
    return { ok: false, permitida: false, fonte: "LB p. 255" };
  const permitida = nivel[de] > nivel[para]
    && ["proprioTurno", "defesa"].includes(momento);
  return { ok: true, de, para, permitida, fonte: "LB p. 255" };
}

/** Guardar ação (LB p. 255): p/ mais tarde na mesma rodada;
 * nunca de uma rodada p/ outra. Guardada e não usada, o mestre
 * PODE permitir usar no fim da rodada — null, mesa decide. */
export function planoGuardarAcaoLB(o = {}) {
  const { rodadaGuardada, rodadaUso, naoUsada = false } = obj(o);
  const g = _intTeste(rodadaGuardada), u = _intTeste(rodadaUso);
  if (g === null || u === null || g < 1 || u < 1)
    return { ok: false, permitida: false, fonte: "LB p. 255" };
  return { ok: true, permitida: u === g,
    usoFimRodada: u === g && sim(naoUsada) ? null : false,
    fonte: "LB p. 255" };
}

/** Repetição (LB pp. 254–255): livres infinitas diferentes, mas
 * livre igual não repete no turno; reações idem — defesa igual
 * contra o mesmo ataque não repete, contra ataques diferentes
 * pode (quem chama chaveia reação+ataque no id). */
export function planoRepeticaoAcaoLB(o = {}) {
  const { tipo, jaUsadas = [], id } = obj(o);
  if (!["livre", "reacao"].includes(tipo) || typeof id !== "string" || !id)
    return { ok: false, permitida: false, fonte: "LB pp. 254–255" };
  return { ok: true, tipo, id,
    permitida: !listaOu(jaUsadas).includes(id),
    fonte: "LB pp. 254–255" };
}

/** As 4 defesas básicas (LB pp. 255–256), descritor: Esquiva é
 * reação sem teste, Dif do atacante = 9 + ESQ (perde bônus de
 * Esquiva desprevenido/sem mover); Bloqueio reação, CC resistido;
 * Antecipar reação, LM resistido; Defender com Técnica consome
 * chakra e LM resistido, ação parcial/movimento/padrão conforme
 * a técnica (salvo regra própria na descrição). Validade viva
 * segue em documents.validarDefesa — não duplicar aqui. */
export const DEFESAS_COMBATE_LB = congelar([
  { id: "esquiva", acao: "reacao", teste: null, habilidade: "esq",
    dif: "9+esq", fonte: "LB pp. 255–256" },
  { id: "bloqueio", acao: "reacao", teste: "resistido",
    habilidade: "cc", fonte: "LB p. 256" },
  { id: "antecipar", acao: "reacao", teste: "resistido",
    habilidade: "lm", fonte: "LB p. 256" },
  { id: "tecnica", acao: "conformeTecnica", teste: "resistido",
    habilidade: "lm", consomeChakra: true, fonte: "LB p. 256" }]);

/** Bloqueio, números fechados (LB p. 256): contra corporais e
 * projéteis; técnica do tipo projétil (Canhão/Flechas) só com
 * arma capaz, especial (Bastão Adamantino) ou sob Energizar;
 * impossível contra inimigo 2+ categorias de tamanho maior e
 * desarmado (mesmo com manopla); arma pesada contra leve/
 * mediana impõe −1 de precisão. Defesa inválida garante sucesso
 * automático ao adversário (planoAtaqueDefesaAutomaticoLB). */
export function planoBloqueioLB(o = {}) {
  const { categoriaAtacante, categoriaDefensor, diferencaTamanho,
    temArmaCapaz = false, ataque, armaEspecialOuEnergizar = false } = obj(o);
  const difTam = _intTeste(diferencaTamanho);
  if (difTam === null
    || !["corporal", "projetil", "tecnicaProjetil"].includes(ataque))
    return { ok: false, valido: false, fonte: "LB p. 256" };
  const valido = sim(temArmaCapaz) && difTam < 2
    && (ataque !== "tecnicaProjetil" || sim(armaEspecialOuEnergizar));
  const penalidade = categoriaAtacante === "pesada"
    && ["leve", "mediana"].includes(categoriaDefensor) ? -1 : 0;
  return { ok: true, valido, penalidade: valido ? penalidade : 0,
    sucessoAutomaticoAtacanteSeInvalida: true, fonte: "LB p. 256" };
}

/** Ordem dos testes (LB p. 256): atacante anuncia o ataque e o
 * alvo anuncia a defesa antes de rolar; atacantes rolam
 * primeiro, defensores depois. Ataque em vários alvos: todos
 * dizem a defesa antes dos dados; defesa que altera todo o
 * cenário (barreira p/ todos os aliados) rola antes das demais. */
export function planoOrdemTestesCombateLB(o = {}) {
  const lista = listaOu(obj(o).alvos).filter(
    (a) => typeof a?.id === "string" && a.id);
  if (!lista.length) return { ok: false, fonte: "LB p. 256" };
  const ordemDefesas = [...lista.filter((a) => sim(a.alteraCenario)),
    ...lista.filter((a) => !sim(a.alteraCenario))].map((a) => a.id);
  return { ok: true, anunciarAntesDosDados: true,
    atacanteRolaPrimeiro: true, ordemDefesas, fonte: "LB p. 256" };
}

/** R27 — Manobras de Combate (LB pp. 261–265) + Previsão/
 * Especiais (pp. 266–268), planos puros. Guia Avançado revisa
 * pontual e prevalece: Disparar revisado (GAS p. 86, alcance estendido
 * −2/+50%) e Evadir/Ajudar Aliado revisados (GAS p. 87, opção Esquiva
 * 2d8); Avaliar (GAS p. 86) já vive no config. Números fechados
 * reusam a fonte única do config (difFintar, postura, Anular,
 * ajusteManobraEspecial…) — aqui só a estrutura que faltava.
 * Decisões de Ricardo intactas: oportuno/atrasar sem botão no
 * HUD, agarrar CC −2 par ligado sem Manter Agarre, sistema não
 * conta ações nem põe alvo/iniciativa no HUD. Plano sem
 * consumidor = parcial honesto, não completo. */

/** Ataque Furtivo (LB p. 261): Furtividade bem-sucedida contra o
 * inimigo; alvo desprevenido; corporal ou à distância. Com
 * camuflagem/cobertura suficientes, repete escondendo-se em
 * posições diferentes. No fim do turno do atacante, se ele não
 * estiver totalmente às vistas, o inimigo testa Prontidão contra
 * a Furtividade dele, como reação, p/ achar a posição aproximada.
 * Ação do ataque: não consta no bloco (ataque comum) — null. */
export function planoAtaqueFurtivoLB(o = {}) {
  const { furtividadeSucesso = false, camuflagemOuCobertura = false,
    totalmenteAsVistas = false } = obj(o);
  if (!sim(furtividadeSucesso))
    return { ok: false, fonte: "LB p. 261" };
  return { ok: true, alvoDesprevenido: true, alcances: ["corporal", "distancia"],
    acao: null, podeRepetir: sim(camuflagemOuCobertura),
    testeLocalizarFimTurno: sim(totalmenteAsVistas)
      ? null : "prontidaoContraFurtividade",
    fonte: "LB p. 261" };
}

/** Ataque Oportuno (LB pp. 261–262): corporal, ação livre, 1 por
 * rodada (opcional), interrompe a fuga do corpo a corpo antes de
 * ela sair; sem manobras especiais nem aptidões de manobra.
 * Não provoca: teletransporte, ser movido contra a vontade,
 * inimigo caído/paralisado/incapaz de atacar. Evita-se (só contra
 * o oportuno da fuga) com Passo Seguro, Recuar (completa,
 * deslocamento normal) ou Acrobacia (p. 37). Defesa: só reações
 * básicas (Esquiva, Antecipar, Bloqueio); aliado não intervém.
 * Oportuno de poder/aptidão segue a fonte dele — gatilho outro
 * não consta aqui (provoca null, mesa/fonte decide). */
export function planoAtaqueOportunoLB(o = {}) {
  const { gatilho } = obj(o);
  const base = { acao: "livre", limitePorRodada: 1, opcional: true,
    tipoAtaque: "corporal", manobrasEspeciais: false,
    aptidoesManobra: false, defesas: ["esquiva", "antecipar", "bloqueio"],
    aliadoIntervem: false,
    recuar: { acao: "completa", deslocamento: "normal" },
    fonte: "LB pp. 261–262" };
  if (gatilho === "fugirCorpoACorpo")
    return { ok: true, provoca: true, ...base };
  if (["teletransporte", "movidoContraVontade", "inimigoCaido",
    "inimigoParalisado", "inimigoIncapaz", "passoSeguro", "recuar",
    "acrobacia"].includes(gatilho))
    return { ok: true, provoca: false, ...base };
  return { ok: false, provoca: null, ...base };
}

/** Atrasar Iniciativa (LB p. 262): ação livre, reduz a iniciativa
 * pelo resto da RODADA (não do combate), especificando o valor
 * ou esperando até um momento e fixando aí. Limite −10 − nível
 * da iniciativa (ex.: +3 → −13; fonte única config); ao chegar
 * nele, age ou abre mão do turno. Vários atrasando: maior
 * iniciativa (empate: maior Agilidade) tem o direito de agir
 * depois. Sem botão no HUD (decisão Ricardo). */
export function planoAtrasarIniciativaLB(o = {}) {
  const { nivelIniciativa, novaIniciativa = null, atrasando = [] } = obj(o);
  const nivel = _intTeste(nivelIniciativa);
  if (nivel === null) return { ok: false, fonte: "LB p. 262" };
  const limite = limiteAtrasarIniciativa(nivel);
  const nova = _intTeste(novaIniciativa);
  const lista = listaOu(atrasando).filter((a) => typeof a?.id === "string"
    && _intTeste(a.iniciativa) !== null && _intTeste(a.agilidade) !== null);
  const ageDepois = lista.length
    ? [...lista].sort((a, b) => b.iniciativa - a.iniciativa
      || b.agilidade - a.agilidade)[0].id : null;
  return { ok: true, acao: "livre", limite, valeAte: "fimDaRodada",
    permitido: nova === null ? true : nova >= limite,
    noLimite: "agirOuAbrirMao", ageDepois, fonte: "LB p. 262" };
}

/** Deslocamento (LB p. 262): por ação de movimento, 10 + ½ da
 * Agilidade (p/ cima); nadando/escalando ¼, rastejando ½
 * (divisão p/ cima, LB pp. 26–27). Máx. 1 deslocamento por
 * rodada em qualquer forma voluntária, incl. Passo Seguro e
 * teletransporte; quem se deslocou não faz Passo Seguro no
 * turno. Dividir só com Ataque em Movimento; Corrida (Atletismo,
 * p. 38) aumenta — quanto, é da perícia, não consta aqui.
 * Interrompido pelo inimigo (ex.: oportuno), não conta no limite. */
export function planoDeslocamentoLB(o = {}) {
  const agi = _intTeste(obj(o).agilidade);
  if (agi === null || agi < 0) return { ok: false, fonte: "LB p. 262" };
  const metros = 10 + Math.ceil(agi / 2);
  return { ok: true, acao: "movimento", metros,
    nadarEscalar: Math.ceil(metros / 4), rastejar: Math.ceil(metros / 2),
    maximoPorRodada: 1, incluiPassoSeguroETeletransporte: true,
    dividir: "ataqueEmMovimento", aumentar: "corridaAtletismo",
    interrompidoPorOportunoConta: false, fonte: "LB p. 262" };
}

/** Passo Seguro (LB pp. 261/265): ação de movimento, exatamente
 * 1 m em qualquer direção, nunca provoca oportuno, máx. 1 por
 * rodada (limite de deslocamento); antes, durante ou depois de
 * outras ações. Afastando-se, some a penalidade de técnica/
 * ataque à distância, salvo alcance corpo a corpo do inimigo
 * maior que 1 m. Deslocamento ≤ 1 m: incapaz. */
export function planoPassoSeguroLB(o = {}) {
  const { deslocamento, jaDeslocouNaRodada = false } = obj(o);
  const desl = _intTeste(deslocamento);
  if (desl === null) return { ok: false, fonte: "LB p. 265" };
  return { ok: true, permitido: desl > 1 && !sim(jaDeslocouNaRodada),
    acao: "movimento", metros: 1, provocaOportuno: false,
    maximoPorRodada: 1, momento: "antesDuranteOuDepois",
    fonte: "LB pp. 261/265" };
}

/** Disparar (LB p. 262; GAS p. 86 revisão *): padrão, CD mesmo
 * em corpo a corpo com o alvo; −3 contra qualquer alvo tendo
 * inimigo no alcance corpo a corpo do atacante. Recarregar:
 * parcial (detalhe por arma/decisão no config). GAS: além do
 * alcance padrão, −2 por incremento de 50% (fonte única config
 * penalidadeAlcance dispararGas). Sem proficiência em arma
 * marcial: −3 (p. 263); simples, qualquer um maneja. */
export function planoDispararLB(o = {}) {
  const { inimigoCorpoACorpoDoAtacante = false, distancia = null,
    alcance = null } = obj(o);
  const dist = _intTeste(distancia), alc = _intTeste(alcance);
  return { ok: true, acao: "padrao", habilidade: "cd",
    penalidadeCombateProximo: sim(inimigoCorpoACorpoDoAtacante) ? -3 : 0,
    recarga: "parcial", penalidadeSemProficiencia: -3,
    armaSimplesExigeAptidao: false,
    penalidadeAlcanceEstendido: dist !== null && alc !== null && alc > 0
      ? penalidadeAlcance(dist, alc, { dispararGas: true }).penalidade : null,
    fonte: "LB p. 262; GAS p. 86" };
}

/** Lançar Projétil (LB p. 264): padrão, CD mesmo em corpo a
 * corpo; −3 contra qualquer alvo tendo inimigo no alcance corpo
 * a corpo do atacante. Arma simples de arremesso só causa dano
 * na quantidade da tabela (dano é do total, não por unidade);
 * mesma quantidade na outra mão dobra o dano de arma, um único
 * teste (fonte única config); dividir entre alvos só com Ataque
 * Múltiplo. Sem proficiência marcial/especial: −3. */
export function planoLancarProjetilLB(o = {}) {
  const { inimigoCorpoACorpoDoAtacante = false, destreza,
    danoArma, duasMaosMesmaQuantidade = false } = obj(o);
  const des = _intTeste(destreza), dano = _intTeste(danoArma);
  if (des === null || dano === null)
    return { ok: false, fonte: "LB p. 264" };
  return { ok: true, acao: "padrao", habilidade: "cd",
    penalidadeCombateProximo: sim(inimigoCorpoACorpoDoAtacante) ? -3 : 0,
    danoBase: danoBaseLancarProjetil(des, dano, sim(duasMaosMesmaQuantidade)),
    testes: 1, minimoQuantidadeTabela: true,
    dividirAlvos: "ataqueMultiplo", penalidadeSemProficiencia: -3,
    fonte: "LB p. 264" };
}

/** Rebater Projétil (LB p. 264): na defesa (própria ou de
 * aliado), parcial, mesma quantidade de projéteis do atacante,
 * exige Saque Rápido e oponente sem mais Destreza que você;
 * CD contra o teste de ataque dele; sucesso, ninguém sofre
 * dano. Tarja explosiva não se usa p/ rebater, mas pode rebater
 * kunai com tarja — explode no meio do caminho, ferindo a área. */
export function planoRebaterProjetilLB(o = {}) {
  const { temSaqueRapido = false, destrezaPropria, destrezaOponente,
    mesmaQuantidade = false } = obj(o);
  const propria = _intTeste(destrezaPropria), dele = _intTeste(destrezaOponente);
  if (propria === null || dele === null)
    return { ok: false, fonte: "LB p. 264" };
  return { ok: true,
    permitido: sim(temSaqueRapido) && sim(mesmaQuantidade) && dele <= propria,
    acao: "parcial", teste: "cdContraAtaque", tarjaExplosivaPropria: false,
    rebaterTarjaExplodeNaArea: true, fonte: "LB p. 264" };
}

/** Fintar (LB p. 263): padrão (Movimento c/ Ponto Cego, config),
 * Agilidade contra Prontidão do alvo (Dif 9 + Prontidão, config);
 * sucesso, alvo fintado: −2 na defesa contra o próximo ataque
 * corporal ou técnica de toque de quem fintou, até o fim do
 * próximo turno dele. P/ aliado, o benefício vale corporal e à
 * distância; à distância p/ si, só poder/aptidão que permita.
 * 1 vez por rodada por jogador, 1 inimigo, mesmo finta especial;
 * com Parceiros, só um dos dois finta. */
export function planoFintarLB(o = {}) {
  const { prontidaoAlvo, beneficiario = "proprio",
    temPontoCego = false } = obj(o);
  const pront = _intTeste(prontidaoAlvo);
  if (pront === null) return { ok: false, fonte: "LB p. 263" };
  return { ok: true, acao: acaoFintar(sim(temPontoCego)) === "Movimento"
      ? "movimento" : "padrao",
    teste: "agilidadeContraProntidao", dif: difFintar(pront),
    penalidadeDefesa: -2, limitePorRodada: 1, alvos: 1,
    parceirosApenasUm: true,
    alcancesBeneficio: beneficiario === "aliado"
      ? ["corporal", "distancia"] : ["corporal", "toque"],
    duracao: "ateFimProximoTurnoQuemFintou", fonte: "LB p. 263" };
}

/** Flanquear (LB p. 263): dois atacantes em lados opostos, alvo
 * exatamente entre eles, posicionados antes do ataque: −1 na
 * defesa (defesa debilitada). Só ataque com teste de CC
 * (Golpear, aptidão de manobra, técnica de toque); nunca à
 * distância. Terceiro atacante não ganha sem um quarto p/
 * flanquear com ele — parFlanqueando é fato declarado da cena. */
export function planoFlanquearLB(o = {}) {
  const { posicaoOpostaAntesDoAtaque = false, tipoAtaque,
    parFlanqueando = false } = obj(o);
  const aplica = sim(posicaoOpostaAntesDoAtaque) && sim(parFlanqueando)
    && tipoAtaque === "corporal";
  return { ok: true, aplica, penalidadeDefesa: aplica ? -1 : 0,
    fonte: "LB p. 263" };
}

/** Golpe de Misericórdia (LB p. 263): completa, um único ataque
 * corporal ou à distância em oponente indefeso (ou paralisado),
 * crítico automático; ataque que já é completa não serve. Além
 * do dano, Vigor Dif 10: falhar, morre ou é nocauteado, escolha
 * do atacante; capanga não testa. Após o golpe, o efeito que
 * deixava a vítima indefesa acaba imediatamente. Grau do dano:
 * não consta no bloco — null, nada cunhado. */
export function planoGolpeMisericordiaLB(o = {}) {
  const { alvo, ataqueJaCompleta = false } = obj(o);
  const permitido = ["indefeso", "paralisado"].includes(alvo)
    && !sim(ataqueJaCompleta);
  return { ok: true, permitido, acao: "completa", alvos: 1,
    criticoAutomatico: true, grauDano: null, difVigor: 10,
    capangaTesta: false, efeitoIndefesoAcabaApos: true,
    fonte: "LB p. 263" };
}

/** Golpear (LB pp. 263–264): ataque corpo a corpo, CC, só alvo
 * adjacente — 1 m p/ médio, arma longa dobra (2 m), criatura
 * maior alcança mais (p. 271, fora do bloco). Sem proficiência
 * na arma marcial −3; simples qualquer um maneja. Mão inábil
 * −3 e duas armas exigem Ambidestria: só o número do livro —
 * Mão Inábil segue fora por decisão de Ricardo, sem executor. */
export function planoGolpearLB(o = {}) {
  const { armaLonga = false, semProficiencia = false } = obj(o);
  return { ok: true, habilidade: "cc", alcance: sim(armaLonga) ? 2 : 1,
    penalidadeSemProficiencia: sim(semProficiencia) ? -3 : 0,
    armaSimplesExigeAptidao: false, penalidadeMaoInabil: -3,
    duasArmasExige: "ambidestria", fonte: "LB pp. 263–264" };
}

/** Investida (LB pp. 263–264): completa; Corrida (Atletismo,
 * mín. 3 m) em linha reta e, no fim, um único ataque corpo a
 * corpo ou manobra especial (atropelar, derrubar, empurrar).
 * +1 no ataque, −1 na defesa até o início do próximo turno.
 * Técnica de toque não, salvo a técnica dizer o contrário. */
export function planoInvestidaLB(o = {}) {
  const { distanciaCorrida, linhaReta = false, tipo, manobra = null,
    tecnicaPermite = false } = obj(o);
  const dist = _intTeste(distanciaCorrida);
  if (dist === null) return { ok: false, fonte: "LB pp. 263–264" };
  const tipoOk = tipo === "corporal"
    || (tipo === "manobraEspecial"
      && ["atropelar", "derrubar", "empurrar"].includes(manobra))
    || (tipo === "toque" && sim(tecnicaPermite));
  return { ok: true, permitido: dist >= 3 && sim(linhaReta) && tipoOk,
    acao: "completa", bonusAtaque: 1, penalidadeDefesa: -1,
    penalidadeDefesaAte: "inicioProximoTurno", fonte: "LB pp. 263–264" };
}

/** Lutar na Defensiva / Defesa Total (LB p. 265): defensiva
 * declara antes do ataque corpo a corpo, −3 ataque/+2 Esquiva
 * até o próximo turno (Combate Defensivo: −2/+3; fonte única
 * config). Defesa Total: padrão, abdica de atacar, +3 Esquiva
 * e +3 Antecipar até o início do próximo turno; sem ação
 * ofensiva mesmo movimento/parcial, só técnica pessoal, mover
 * só Passo Seguro; sustentada permanece, concentração cancela. */
export function planoPosturaDefensivaLB(o = {}) {
  const { postura, temCombateDefensivo = false } = obj(o);
  if (postura === "defensiva")
    return { ok: true, postura, declaraAntesDoAtaqueCorporal: true,
      penalidadeAtaque: penalidadePosturaDefensiva(sim(temCombateDefensivo)),
      bonusEsquiva: sim(temCombateDefensivo) ? 3
        : bonusPosturaEsquiva("defensiva"),
      duracao: "ateProximoTurno", fonte: "LB p. 265" };
  if (postura === "defesaTotal")
    return { ok: true, postura, acao: "padrao",
      bonusEsquiva: bonusPosturaEsquiva("defesaTotal"),
      bonusAntecipar: bonusPosturaAntecipar("defesaTotal"),
      duracao: "ateInicioProximoTurno", acoesOfensivas: false,
      tecnicas: "pessoal", deslocamento: "passoSeguro",
      sustentadasPermanecem: true, concentracaoCancela: true,
      fonte: "LB p. 265" };
  return { ok: false, fonte: "LB p. 265" };
}

/** Preparar (LB pp. 265–266): padrão; declara ação padrão e
 * circunstâncias; antes do próximo turno, executa como reação
 * imediatamente após o gatilho, rolando os testes necessários.
 * Não realizou até o próximo turno, perde (pode preparar de
 * novo). Sem outras ações junto; pode converter a padrão em
 * movimento ou parcial dentro do preparo. Ataques que se anulam
 * ou ambos feridos: mestre resolve — não consta fechado. */
export function planoPrepararLB(o = {}) {
  const { convertePara = null } = obj(o);
  return { ok: true, acao: "padrao", executaComo: "reacaoAposGatilho",
    prazo: "antesDoProximoTurno", testesRolam: true, seNaoUsar: "perde",
    outrasAcoesJunto: false,
    conversaoPermitida: ["movimento", "parcial"].includes(convertePara),
    resolucaoSimultanea: null, fonte: "LB pp. 265–266" };
}

/** Sacar Arma ou Objeto (LB p. 266): desembainhar/preparar ou
 * embainhar, parcial (idem objeto fácil que funciona como arma,
 * ex.: explosivo). Arremesso: várias numa ação, normalmente 3
 * por mão; duas armas c/ Ambidestria, uma ação. Munição:
 * parcial, ou livre sacando a arma de disparo no mesmo turno.
 * Outro objeto: movimento. Entregar: movimento + sacar. */
export function planoSacarArmaLB(o = {}) {
  const { tipo, sacouArmaDisparoNoTurno = false } = obj(o);
  const acoes = { arma: "parcial", arremesso: "parcial",
    municao: sim(sacouArmaDisparoNoTurno) ? "livre" : "parcial",
    outroObjeto: "movimento", entregar: "movimentoMaisSacar" };
  if (!(tipo in acoes)) return { ok: false, fonte: "LB p. 266" };
  return { ok: true, tipo, acao: acoes[tipo], arremessoPorMao: 3,
    duasArmasAmbidestriaAcoes: 1, fonte: "LB p. 266" };
}

/** Manobras de Previsão (LB pp. 266–267; GAS p. 87 revisão *):
 * LM resistido contra ataque à distância ou corpo a corpo,
 * físico ou de poder. Exceto Antecipar (reação livre), nenhuma
 * contra ataque oportuno ou desprevenido; Anular, Superar e
 * Defender com Técnica defendem aliado. Ação (e chakra) da
 * defesa gastos antes do teste de LM; falhar não recupera.
 * Evadir: movimento, desloca na defesa, oportuno dos outros em
 * alcance CC (não do defendido), já deslocou na rodada não pode,
 * falha interrompe sem contar no limite; GAS: opção 2d8 +
 * Esquiva. Anular: padrão, revide idêntico/apropriado, só
 * técnica que causa dano e usa Ninpou, diferença de nível ≤ 1
 * (config), sem meta-aptidão nem contra meta; toque bloqueia
 * inclusive área. Superar: movimento logo após Anular bem-
 * sucedido, mesmo alcance, dano base maior (vantagem elemental)
 * teste −3, dano = diferença. Defender: técnica defensiva
 * conforme poder/efeito. Ajudar Aliado: padrão + ações que a
 * intenção pedir; GAS: LM ou Esquiva (2d8 + Esquiva). */
export function planoPrevisaoLB(o = {}) {
  const { manobra, desprevenido = false, contraOportuno = false,
    jaDeslocouNaRodada = false, nivelProprio = null, nivelInimigo = null,
    metaAptidao = false, aposAnularSucesso = false,
    mesmoAlcance = false } = obj(o);
  const acoes = { antecipar: "reacao", evadir: "movimento",
    anularTecnica: "padrao", superarTecnica: "movimento",
    defenderComTecnica: "conformeTecnica", ajudarAliado: "padrao" };
  if (!(manobra in acoes)) return { ok: false, fonte: "LB pp. 266–267" };
  let permitido = manobra === "antecipar"
    || (!sim(desprevenido) && !sim(contraOportuno));
  if (manobra === "evadir" && sim(jaDeslocouNaRodada)) permitido = false;
  if (manobra === "anularTecnica") {
    const np_ = _intTeste(nivelProprio), ni = _intTeste(nivelInimigo);
    if (sim(metaAptidao)) permitido = false;
    if (np_ !== null && ni !== null
      && !validarAnularTecnica(np_, ni).ok) permitido = false;
  }
  if (manobra === "superarTecnica"
    && !(sim(aposAnularSucesso) && sim(mesmoAlcance))) permitido = false;
  return { ok: true, manobra, permitido, acao: acoes[manobra],
    teste: manobra === "ajudarAliado" ? "lmOuEsquiva2d8" : "lmResistido",
    gastaAntesDoTeste: true, recuperaNaFalha: false,
    defendeAliado: ["anularTecnica", "superarTecnica",
      "defenderComTecnica"].includes(manobra),
    opcaoEsquiva2d8: ["evadir", "ajudarAliado"].includes(manobra),
    falhaInterrompeDeslocamento: manobra === "evadir",
    penalidadeTeste: manobra === "superarTecnica" ? -3 : 0,
    fonte: "LB pp. 266–267; GAS p. 87" };
}

/** Manobras Especiais (LB pp. 267–268): padrão, CC −2 (fonte
 * única config ajusteManobraEspecial: Lutador/arma que permite/
 * Guerreiro/Espadachim), alvo com defesa; alvo maior: +1 na
 * defesa: +1 e +1 adicional por categoria acima (1 cat. = +2). Desarmado: empunhando arma,
 * usa precisão desarmado, salvo arma/aptidão que permita a
 * armada. Atropelar só com Investida (Esquiva/Antecipar sai da
 * frente; Bloqueio detém o avanço). Derrubar: caído, sem dano
 * normalmente. Desarmar: item a 3 m + 1 m/4 de diferença
 * (config), apanhar parcial. Empurrar: 1 m + 1 m/4 (config),
 * avança junto até o limite do deslocamento. Agarrar: só remete
 * à decisão vigente (CC −2, par Agarrador↔Agarrado, risco do
 * agarrador 4 ou menos, sem Manter Agarre — sistema não conta
 * ações; executor em agarre/documents, não duplicar). */
export function planoManobraEspecialLB(o = {}) {
  const { manobra, categoriasTamanhoAcima = 0, investida = false,
    diferenca = null, armado = false, armaPermite = false,
    temLutador = false } = obj(o);
  if (!["agarrar", "atropelar", "derrubar", "desarmar", "empurrar"]
    .includes(manobra)) return { ok: false, fonte: "LB pp. 267–268" };
  const acima = _intTeste(categoriasTamanhoAcima) ?? 0;
  const dif = _intTeste(diferenca);
  return { ok: true, manobra, acao: "padrao",
    permitido: manobra !== "atropelar" || sim(investida),
    ajusteCC: ajusteManobraEspecial({ manobraId: manobra,
      armado: sim(armado), armaPermite: sim(armaPermite),
      temLutador: sim(temLutador) }).ajuste,
    bonusDefesaTamanho: bonusDefesaManobraEspecialTamanho(acima), // literal p.267, fonte única config
    distancia: dif === null ? null
      : manobra === "desarmar" ? distanciaDesarme(dif)
      : manobra === "empurrar" ? distanciaEmpurrar(dif) : null,
    ...(manobra === "agarrar" ? { riscoAgarrador: "4OuMenos",
      manterAgarrarBotao: false } : {}),
    fonte: "LB pp. 267–268" };
}

/** R28 — LB pp. 269–272: Comandar Parceiro, Montarias, Combate
 * Aéreo, Tamanho das Criaturas. Guia Avançado não revisa o bloco
 * (só remete a Parceiro/Voo). Footprint do token e tamanho
 * temporário seguem decisão de Ricardo — plano não mexe. Plano
 * sem consumidor = parcial honesto; nada conta ações nem põe
 * alvo/iniciativa no HUD. */

/** Comandar Parceiro (LB p. 269): parceiro (clone, invocação,
 * companheiro) não tem iniciativa, age no turno do personagem,
 * inclusive ao ser invocado, com todas as ações; passar
 * instruções é livre e ele obedece salvo regra própria. Limites
 * de manobras/técnicas compartilhados (oportuno, Kawarimi);
 * aptidões/poderes, não. Dano de cada um dividido pelo nº de
 * ações padrões usadas na rodada (personagem + parceiros; 1
 * parceiro = /2, 2 = /3, fórmula geral) — vale base e fixo, não
 * drenagem/perda de chakra. Deixar de usar a padrão anuncia-se
 * antes de agir. Arredondamento da divisão do dano: o bloco não
 * fecha — plano entrega o divisor, não cunha dano. */
export function planoComandarParceiroLB(o = {}) {
  const { personagemUsouPadrao, parceirosUsaramPadrao } = obj(o);
  const parceiros = _intTeste(parceirosUsaramPadrao);
  if (typeof personagemUsouPadrao !== "boolean"
    || parceiros === null || parceiros < 0)
    return { ok: false, fonte: "LB p. 269" };
  return { ok: true, iniciativaPropria: false,
    ageNoTurnoDoPersonagem: true, ageAoInvocar: true,
    acoes: ["padrao", "movimento", "parcial", "livre"],
    passarInstrucoes: "livre", limitesCompartilhados: true,
    aptidoesEPoderesCompartilhados: false,
    divisorDano: (personagemUsouPadrao ? 1 : 0) + parceiros,
    divideDanoBase: true, divideDanoFixo: true,
    divideDrenagemChakra: false,
    anunciarAntesDeNaoUsarPadrao: true, fonte: "LB p. 269" };
}

/** Montarias (LB pp. 269–270): subir é movimento; deslocar-se é
 * movimento do personagem e da montaria (sem ações nela, só
 * ele). Comum: Lidar com Animais 2, sem teste; não tem ações nem
 * serve em combate; assustada, Lidar/Acrobacia Dif 12 ou cai sem
 * dano. Especial: só Grande ou superior; defesas pela montaria
 * (Esquiva/Bloqueio/Antecipar), técnica defensiva própria pode,
 * mas uma só defesa por ataque; modificadores de tamanho
 * normais. Grau de Dano 3 sofrido: Acrobacia Dif 4 + precisão do
 * ataque, falha cai (sem dano, salvo alada = perturbação do
 * voo); atingiu os dois, ambos testam e qualquer falha derruba;
 * crítico é falha automática. */
export function planoMontariaLB(o = {}) {
  const { tipo, lidarComAnimais = null, tamanhoMontariaId = null,
    montariaTemAcoes = false, grauDanoSofrido = null,
    precisaoAtaqueInimigo = null, atingiuAmbos = false } = obj(o);
  const grau = _intTeste(grauDanoSofrido);
  const precisao = _intTeste(precisaoAtaqueInimigo);
  if (grau !== null && grau >= 3 && precisao === null)
    return { ok: false, fonte: "LB pp. 269–270" };
  const sofrendoDano = grau !== null && grau >= 3
    ? { teste: "acrobacia", difAcrobacia: 4 + precisao,
        ambosTestam: sim(atingiuAmbos),
        criticoFalhaAutomatica: true,
        queda: "semDanoSalvoAlada" } : null;
  if (tipo === "comum") {
    const lidar = _intTeste(lidarComAnimais);
    if (lidar === null) return { ok: false, fonte: "LB pp. 269–270" };
    return { ok: true, tipo, permitido: lidar >= 2,
      subir: "movimento", deslocar: "movimentoPersonagem",
      testeParaUsar: null, montariaTemAcoes: false,
      usavelEmCombate: false,
      assustada: { testes: ["lidarComAnimais", "acrobacia"], dif: 12,
        falha: "caidoSemDano" },
      sofrendoDano, fonte: "LB pp. 269–270" };
  }
  if (tipo === "especial") {
    if (!tamanhoPorId(tamanhoMontariaId))
      return { ok: false, fonte: "LB pp. 269–270" };
    return { ok: true, tipo,
      permitido: indiceTamanho(tamanhoMontariaId)
        >= indiceTamanho("grande"),
      subir: "movimento",
      deslocar: sim(montariaTemAcoes)
        ? "movimentoAmbos" : "movimentoPersonagem",
      defesasPelaMontaria: ["esquiva", "bloqueio", "antecipar"],
      tecnicaDefensivaPropria: true, defesasPorAtaque: 1,
      modificadoresTamanhoNormais: true,
      sofrendoDano, fonte: "LB pp. 269–270" };
  }
  return { ok: false, fonte: "LB pp. 269–270" };
}

/** Combate Aéreo (LB pp. 270–271): iniciar voo é movimento além
 * da preparação, só sobe na vertical; levantar/mover no ar é
 * deslocamento e gera oportuno. Em combate a altura é
 * desprezada (condição alada, move na horizontal); espaço
 * fechado exige 10 m chão–teto, senão regras aéreas não
 * aplicam. Chão→alado: alcance metade (divisão p/ cima);
 * alado→chão ignora cobertura vertical já existente (cobertura
 * segue fora por decisão — só o fato do livro) e anula bônus de
 * defesa de caído. CC contra alado só alado ou com forma de
 * alcançar; salto de Investida: deslocamento metade (cima), sem
 * bônus, com penalidade, pousa 1 m depois do alvo, falha
 * crítica de Atletismo = dano de queda e caído. Sem voo parado,
 * CC alado exige Ataque em Movimento (montaria: os dois).
 * Perturbação: Grau 3, Acrobacia Dif 4 + precisão, crítico falha
 * automática, ambos atingidos ambos testam. Impedido/
 * paralisado/inconsciente/derrubar cai na hora; queda aérea:
 * dano fixo = Vigor, caído, sem amortecer por perícia. */
export function planoCombateAereoLB(o = {}) {
  const { vigor, espacoFechado = false, alturaTetoM = null,
    alcanceAtaque = null, direcaoDistancia = null,
    ataqueCorporalContraAlado = false, atacanteAlado = false,
    formaDeAlcancar = false, investidaSalto = false,
    deslocamento = null, vooParado = true,
    temAtaqueEmMovimento = false, viaMontaria = false,
    montariaTemAtaqueEmMovimento = false,
    grauDanoSofrido = null, precisaoAtaqueInimigo = null,
    atingiuAmbos = false, condicao = null } = obj(o);
  const vig = _intTeste(vigor);
  const grau = _intTeste(grauDanoSofrido);
  const precisao = _intTeste(precisaoAtaqueInimigo);
  const teto = _intTeste(alturaTetoM);
  const alcance = _intTeste(alcanceAtaque);
  const desl = _intTeste(deslocamento);
  if (vig === null || (grau !== null && grau >= 3 && precisao === null)
    || (sim(espacoFechado) && teto === null)
    || (sim(investidaSalto) && desl === null))
    return { ok: false, fonte: "LB pp. 270–271" };
  return { ok: true, iniciarVoo: "movimentoAlemPreparacao",
    inicioSomenteVertical: true, deslocamentoGeraOportuno: true,
    alturaEmCombate: "desprezadaCondicaoAlada",
    regrasAereasAplicam: !sim(espacoFechado) || teto >= 10,
    alcanceEfetivo: direcaoDistancia === "chaoParaAlado"
      && alcance !== null ? Math.ceil(alcance / 2) : alcance,
    ignoraCoberturaVerticalPrevia: direcaoDistancia === "aladoParaChao",
    anulaBonusDefesaCaido: direcaoDistancia === "aladoParaChao",
    corporalPermitido: !sim(ataqueCorporalContraAlado)
      || sim(atacanteAlado) || sim(formaDeAlcancar),
    salto: sim(investidaSalto)
      ? { deslocamentoEfetivo: Math.ceil(desl / 2),
          bonusPrecisao: 0, penalidadeDefesa: -1,
          pousaAposAlvoM: 1,
          falhaCriticaAtletismo: "danoQuedaECaido" } : null,
    ataqueCorporalAladoPermitido: sim(vooParado)
      || (sim(temAtaqueEmMovimento)
        && (!sim(viaMontaria) || sim(montariaTemAtaqueEmMovimento))),
    perturbacao: grau !== null && grau >= 3
      ? { teste: "acrobacia", difAcrobacia: 4 + precisao,
          criticoFalhaAutomatica: true,
          ambosTestam: sim(atingiuAmbos) } : null,
    caiImediatamente: ["impedido", "paralisado", "inconsciente",
      "derrubar"].includes(condicao),
    queda: { danoFixo: vig, caido: true,
      amortecivelPorPericia: false },
    fonte: "LB pp. 270–271" };
}

/** Tamanho das Criaturas (LB pp. 271–272): números da tabela são
 * fonte única do config (TAMANHOS/ajustes) — aqui só o plano.
 * Força/Vigor após a ficha, pode passar do limite, bônus de
 * Força não afeta CC; pré-requisito/Vitalidade só tamanho
 * permanente (temporário não vale — e segue decisão de Ricardo,
 * sem mexer). Ataque +1 CC/CD por 2 categorias contra maior, só
 * se o alvo defende com Esquiva/Bloqueio/Antecipar; bloquear
 * inimigo 2+ maior não pode. Intimidar anula mesmo tamanho;
 * deslocamento não cai abaixo de 1 m. Imenso+: todos à frente
 * dentro do alcance CC e 3+ categorias menores, um teste de CC
 * contra todos, sem aptidões de manobra. Id forjado não cunha. */
export function planoTamanhoCriaturaLB(o = {}) {
  const { tamanhoId, defensorId = "medio", baseDeslocamento = null,
    temporario = false, defesaTipo = null,
    todosAFrenteDentroAlcance = false,
    menorDiferencaCategorias = null } = obj(o);
  const tam = tamanhoPorId(tamanhoId);
  if (!tam || !tamanhoPorId(defensorId))
    return { ok: false, fonte: "LB pp. 271–272" };
  const ajustes = ajustesTamanho(tamanhoId, defensorId);
  const base = _intTeste(baseDeslocamento);
  const menorDif = _intTeste(menorDiferencaCategorias);
  return { ok: true, tamanhoId, defensorId,
    forcaVigor: tam.forcaVigor, alcanceCC: tam.alcanceCC,
    furtividade: tam.furtividade, intimidar: ajustes.intimidar,
    deslocamentoModificador: tam.deslocamento,
    deslocamentoEfetivo: base === null ? null
      : deslocamentoComTamanho(base, tamanhoId),
    altura: tam.altura, peso: tam.peso,
    bonusForcaAfetaCC: false, ultrapassaLimiteAtributo: true,
    valePreRequisitoEVitalidade: !sim(temporario),
    bonusAtaque: ["esquiva", "bloqueio", "antecipar"]
      .includes(defesaTipo)
      ? ajusteAtaquePorTamanho(tamanhoId, defensorId) : 0,
    podeBloquear: podeBloquear(defensorId, tamanhoId),
    ataqueTodos: { permitido: podeAtacarTodosImenso(tamanhoId)
        && sim(todosAFrenteDentroAlcance)
        && menorDif !== null && menorDif >= 3,
      testesCC: 1, aptidoesManobra: false },
    fonte: "LB pp. 271–272" };
}

/** R29 — LB p.273 Camuflagem, pp.274-275 Dureza e Quebra de
 * Objetos, pp.275-278 Condições Prejudiciais (regras gerais).
 * Guia Avançado não revisa o bloco. Cobertura do ambiente segue
 * fora por decisão de Ricardo — nenhum plano dela. Números da
 * camuflagem/dureza/condições são fonte única do config
 * (CAMUFLAGEM_LB/danoComDureza/CONDICAO_MAIS_GRAVE_LB) e da
 * transição imaginária existente — nada copiado. Plano sem
 * consumidor = parcial honesto. */

/** Camuflagem (LB p.273): parcial 25% (1 dado, 2 ou menos falha),
 * total 50% (4 ou menos); erro depois do acerto, crítico dispensa.
 * Total: sem localizar por outro meio (Furtividade contra
 * Prontidão/Procurar, ou aviso de aliado Sensor) não pode atacar
 * (falha automática) nem usar técnica sem acerto que precise da
 * posição; avisado por Sensor ataca, mas sofre o erro; Sensor tem
 * localização exata e ignora o erro. Área: se a área do ataque
 * corresponde a 25% (parcial) / 50% (total) da área da
 * camuflagem, dispensa o erro — localização aproximada continua
 * exigida. Acumulação: ambiente com ambiente não acumula (1
 * dado; tipo divergente entre ambientes o bloco não fecha —
 * mesaConfere), escuridão acumula com qualquer outra e
 * penalidade individual acumula com ambiente (dados separados).
 * Quem não enxerga o inimigo e é atacado fica desprevenido. */
export function planoCamuflagemLB(o = {}) {
  const { tipo, origem = "ambiente", critico = false, sensor = false,
    avisadoPorSensor = false, localizouAproximado = false,
    ataqueEmArea = false, percentualAreaCamuflagem = null,
    fontesAdicionais = [], defensorNaoVeAtacante = false } = obj(o);
  const ORIGENS = ["ambiente", "escuridao", "individual"];
  const pct = _intTeste(percentualAreaCamuflagem);
  if (!["nenhuma", "parcial", "total"].includes(tipo)
    || !ORIGENS.includes(origem)
    || (percentualAreaCamuflagem !== null && pct === null)
    || !Array.isArray(fontesAdicionais)
    || fontesAdicionais.some((f) => !f || typeof f !== "object"
      || !["parcial", "total"].includes(f.tipo)
      || !ORIGENS.includes(f.origem)))
    return { ok: false, fonte: "LB p. 273" };
  const dadosErro = [];
  let mesaConfereTipoAmbiente = false;
  if (tipo !== "nenhuma") {
    dadosErro.push({ tipo, origem, falhaMax: CAMUFLAGEM_LB[tipo].falhaMax });
    for (const f of fontesAdicionais) {
      const acumula = f.origem === "escuridao" || origem === "escuridao"
        || f.origem === "individual" || origem === "individual";
      if (acumula) dadosErro.push({ tipo: f.tipo, origem: f.origem,
        falhaMax: CAMUFLAGEM_LB[f.tipo].falhaMax });
      else if (f.tipo !== tipo) mesaConfereTipoAmbiente = true;
    }
  }
  const localizado = sim(localizouAproximado) || sim(avisadoPorSensor)
    || sim(sensor);
  const precisaLocalizar = tipo === "total" && !localizado;
  const areaDispensa = sim(ataqueEmArea) && tipo !== "nenhuma"
    && pct !== null && pct >= CAMUFLAGEM_LB[tipo].percentualFalha;
  return { ok: true, tipo, origem,
    percentualFalha: tipo === "nenhuma" ? 0
      : CAMUFLAGEM_LB[tipo].percentualFalha,
    falhaMax: tipo === "nenhuma" ? null : CAMUFLAGEM_LB[tipo].falhaMax,
    momento: "depoisDoAcerto", dadosErro, mesaConfereTipoAmbiente,
    ignoraErro: sim(sensor),
    dispensaErro: tipo === "nenhuma" || sim(sensor) || sim(critico)
      || (areaDispensa && !precisaLocalizar),
    precisaLocalizar, podeAtacar: !precisaLocalizar,
    falhaAutomaticaSemLocalizar: precisaLocalizar,
    tecnicaSemAcertoPrecisaPosicaoPermitida: !precisaLocalizar,
    localizarPor: ["furtividadeContraProntidaoOuProcurar", "avisoSensor"],
    defensorDesprevenido: sim(defensorNaoVeAtacante),
    fonte: "LB p. 273" };
}

/** Dureza e Quebra de Objetos (LB pp.274-275): acertar objeto
 * imóvel Dif 5, em movimento Dif 9, carregado usa Desarmar;
 * modificadores de tamanho CC/CD da tabela valem (plano de
 * tamanho). Dureza verificada antes do grau: dano base que
 * alcança a dureza quebra (dureza 5, dano 5 quebra; 4 não);
 * danificado sem quebrar, dureza −2. Arma: dureza 10 + 5× dano.
 * Contra dano fixo a dureza vale o dobro na comparação, e base/
 * fixo comparam separados. Barreira/cobertura: o dano que
 * passaria é subtraído pela dureza antes do grau; o resto é
 * sofrido com o grau do teste (dureza 7 contra dano 9: quebra,
 * 2 passam). Imaginária (gás/névoa): padrão 1 se não informada,
 * só critério de dissipação — não protege dano; área de
 * explosão/vento reduz pelas regras comuns e zero dissipa
 * (transição existente). Corpo: maior fonte vence, não diminui
 * nem acumula, −1 de dano base por ponto. Ignorar dureza: só o
 * maior efeito. Multi-ataque/divisão: reduz antes de dividir;
 * quebra compara o dano base total. Absorção (armadura/
 * construção/mecanismo): grau aplicado e total subtraído; zero
 * destrói/inutiliza. */
export function planoDurezaObjetoLB(o = {}) {
  const { alvo, estadoObjeto = "imovel", dureza = null, danoArma = null,
    fontesDureza = null, danoBase = 0, danoFixo = 0,
    ignorarDurezas = [], absorcao = null, grauDano = null,
    multiAtaque = false, ataqueAreaExplosaoOuVento = false } = obj(o);
  const listaInts = (v) => Array.isArray(v)
    && v.every((n) => _intTeste(n) !== null && n >= 0) ? v : null;
  const base = _intTeste(danoBase), fixo = _intTeste(danoFixo);
  const ignorar = listaInts(ignorarDurezas);
  let dur = _intTeste(dureza);
  if (alvo === "corpo") {
    const fontes = listaInts(fontesDureza);
    if (!fontes) return { ok: false, fonte: "LB pp. 274-275" };
    dur = Math.max(0, ...fontes);
  } else if (dur === null && _intTeste(danoArma) !== null)
    dur = 10 + 5 * danoArma;
  else if (dur === null && alvo === "imaginaria") dur = 1;
  if (!["objeto", "barreira", "corpo", "imaginaria", "absorcao"]
      .includes(alvo)
    || !["imovel", "movimento", "carregado"].includes(estadoObjeto)
    || base === null || base < 0 || fixo === null || fixo < 0
    || ignorar === null
    || (alvo !== "absorcao" && (dur === null || dur < 0)))
    return { ok: false, fonte: "LB pp. 274-275" };
  const ignorarMaior = Math.max(0, ...ignorar);
  if (alvo === "absorcao") {
    const abs = _intTeste(absorcao), grau = _intTeste(grauDano);
    if (abs === null || abs < 0 || grau === null || grau < 0)
      return { ok: false, fonte: "LB p. 275" };
    const total = base * grau + fixo;
    return { ok: true, alvo, absorcao: abs, danoTotal: total,
      absorcaoApos: Math.max(0, abs - total),
      destruido: abs - total <= 0, fonte: "LB p. 275" };
  }
  const r = danoComDureza(base, dur,
    { danoFixo: fixo, ignorarDureza: ignorarMaior });
  const quebraBase = base > 0 && base >= r.durezaEfetiva;
  const quebraFixo = fixo > 0 && fixo >= r.durezaEfetiva * 2;
  const imaginaria = alvo === "imaginaria"
    && sim(ataqueAreaExplosaoOuVento)
    ? transicaoDurezaImaginaria(r.durezaEfetiva, base) : null;
  return { ok: true, alvo,
    difAcertar: alvo !== "objeto" ? null
      : estadoObjeto === "imovel" ? 5
      : estadoObjeto === "movimento" ? 9 : null,
    viaDesarmar: alvo === "objeto" && estadoObjeto === "carregado",
    dureza: dur, durezaEfetiva: r.durezaEfetiva,
    quebra: alvo === "corpo" || alvo === "imaginaria" ? false
      : quebraBase || quebraFixo,
    comparacaoBase: { danoBase: base, quebra: quebraBase },
    comparacaoFixo: { danoFixo: fixo, durezaComparada: r.durezaEfetiva * 2,
      quebra: quebraFixo },
    danoRestanteBase: alvo === "imaginaria" ? base : r.base,
    danoRestanteFixo: alvo === "imaginaria" ? fixo : r.fixo,
    protegeDano: alvo !== "imaginaria",
    dissipa: imaginaria ? imaginaria.dissipa : false,
    durezaApos: alvo === "corpo" ? dur
      : imaginaria ? imaginaria.nova
      : alvo === "imaginaria" ? r.durezaEfetiva
      : quebraBase || quebraFixo ? 0
      : base > 0 || fixo > 0 ? Math.max(0, r.durezaEfetiva - 2)
      : r.durezaEfetiva,
    reduzAntesDivisao: sim(multiAtaque),
    fonte: "LB pp. 274-275" };
}

/** Condições Prejudiciais, regras gerais (LB p.276): várias
 * condições aplicam todas; havendo mais grave, só ela;
 * penalidades de precisão de condições diferentes somam até −3
 * no mesmo teste (limitarPenalidade, fonte única). A penalidade
 * de uma condição nunca entra no teste p/ se livrar dela (outras
 * condições podem). Livrar-se: um teste por condição, mesmo
 * repetidas; evoluída (fatigado→exausto) primeiro volta à menos
 * grave, só depois fica livre — a ordem é da mesa/executor, o
 * plano só conta e pareia. */
export function planoCondicoesGeraisLB(o = {}) {
  const { condicoes = [], penalidadesPrecisao = [] } = obj(o);
  if (!Array.isArray(condicoes)
    || condicoes.some((id) => !condicaoPorId(id))
    || !Array.isArray(penalidadesPrecisao)
    || penalidadesPrecisao.some((n) => _intTeste(n) === null))
    return { ok: false, fonte: "LB p. 276" };
  const presentes = new Set(condicoes.map((id) => condicaoPorId(id).id));
  const paresMaisGrave = [...presentes]
    .filter((id) => CONDICAO_MAIS_GRAVE_LB[id]
      && presentes.has(CONDICAO_MAIS_GRAVE_LB[id]))
    .map((id) => ({ menosGrave: id,
      maisGrave: CONDICAO_MAIS_GRAVE_LB[id] }));
  return { ok: true, condicoes: [...presentes],
    penalidadePrecisaoTotal: limitarPenalidade(penalidadesPrecisao),
    tetoPenalidadePrecisao: -3, paresMaisGrave,
    aplicaSomenteMaisGrave: paresMaisGrave.length > 0,
    penalidadeDaPropriaNoTesteLivrar: false,
    outrasCondicoesPenalizamTesteLivrar: true,
    testesParaLivrar: condicoes.length,
    evoluidaVoltaMenosGraveAntes: paresMaisGrave.length > 0,
    fonte: "LB p. 276" };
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
export function pontosAguaDominio(nivelUsado, reservaDeAgua = false) {
  // Reserva de Água (Hoshigaki, H1 p. 9): dobro de pontos possíveis.
  return nn(nivelUsado) * (sim(reservaDeAgua) ? 2 : 1);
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
/** Decisão 24 (Ricardo 2026-12-28) — fonte única da condição
 * do Domínio do Fogo (benefício único, LB p.73: área Katon,
 * Vigor Dif 7+2×nível usado ou debilitado 1 turno).
 * Aptidão comprada: aplica em área, qualquer nível usado.
 * Aoi Katon grátis (GAS p.100): só se aplicável ao efeito
 * (área) E usando nível 5+ do Aoi Katon — possuir 5 usando
 * abaixo não recebe. Dif sempre pelo nível usado real. */
export function beneficioDominioFogo(o = {}) {
  o = obj(o);
  const nivel = Number.isInteger(o.nivelUsado) ? o.nivelUsado : 0;
  const aplicavel = sim(o.emArea) && !sim(o.bloqueado)
    && !sim(o.contraAtaqueSuiton) && nivel >= 1;
  const gratisAoi = !sim(o.temAptidao) && sim(o.temAoiKaton)
    && nivel >= 5;
  const aplica = aplicavel && (sim(o.temAptidao) || gratisAoi);
  return { aplica, gratisAoi: aplica && gratisAoi,
    nivelUsado: nivel,
    difVigor: aplica ? difDominioFogo(nivel, o.ambienteFechado) : null,
    condicao: "debilitado", turnos: 1 };
}
/** Domínio da Terra (LB p. 73): Barreira de Doton ganha +1 de
 * dureza por chakra extra, até o nível usado do poder. */
export function durezaExtraDominioTerra(chakraExtra, nivelUsado) {
  return Math.min(nn(chakraExtra), nn(nivelUsado));
}
/** Domínio do Vento (LB p. 73): ventos sustentados reduzem o
 * deslocamento na área pela metade (p/ cima, LB p.27). */
export function deslocamentoDominioVento(deslocamento) {
  return Math.ceil(Math.max(0, dec(deslocamento)) / 2);
}
/** Ilusão Musical (GAS p. 36–37): emanação de raio 5m + 1m/Arte;
 * dificuldade da técnica calculada com Arte e −1. */
export function raioIlusaoMusical(arte) {
  return 5 + nn(arte);
}
/** Dif da Ilusão Musical (GAS p. 36–37, decisão Ricardo
 * 2026-12-26): parâmetro da técnica passa a ser Arte e −1;
 * sem redução por múltiplos alvos. Estruturado por técnica:
 * Encantar/Fascinar 6+Arte−1 (+Ilusão Profunda; Encantar em
 * combate −6 mantido), Magen 8+nível+½Arte↑ (exemplo do
 * livro; Ilusão Profunda já inclusa no 9 base, LB p. 234),
 * Flauta 8+Arte (base 9+Arte, H2 p. 105-106), Miragem sem
 * Dif de resistência (LB p. 82 — nada inventado). Número
 * solto mantém a conta antiga (difComArte −1). */
export function difIlusaoMusical(arg) {
  if (typeof arg === "number" || typeof arg === "string")
    return dec(arg) - 1;
  const o = obj(arg);
  const arte = nn(o.arte, 99), int = nn(o.inteligencia, 99);
  const nivel = Math.min(10, nn(o.nivelUsado ?? o.nivelPoder, 10));
  const profunda = sim(o.ilusaoProfunda) ? 1 : 0;
  const id = textoTrim(o.tecnicaId) || textoTrim(o.efeitoId)
    || textoTrim(o.poderId);
  const poder = textoTrim(o.poderId);
  const base = { raio: raioIlusaoMusical(arte),
    semReducaoMultiAlvo: true, fonte: "GAS p. 36–37" };
  if (id === "miragem")
    return { ...base, dif: null, difBase: null, difDelta: 0,
      formula: "sem Dif de resistência (LB p. 82)" };
  if (poder === "magen" || id === "magen") {
    const difBase = 9 + nivel + Math.ceil(int / 2); // profunda já inclusa (LB p. 234)
    const dif = 8 + nivel + Math.ceil(arte / 2);
    return { ...base, dif, difBase, difDelta: dif - difBase,
      formula: `8 + nível ${nivel} + ½ Arte ${arte} (↑)` };
  }
  if (["flautaDemoniaca", "ilusoesAvancadas"].includes(id)
    || poder === "mateki") {
    const difBase = 9 + arte, dif = 8 + arte;
    return { ...base, dif, difBase, difDelta: dif - difBase,
      formula: `8 + Arte ${arte}` };
  }
  if (["encantar", "fascinar"].includes(id)) {
    const combate = id === "encantar" && sim(o.emCombate) ? 6 : 0;
    const difBase = 6 + int + profunda - combate;
    const dif = 6 + arte - 1 + profunda - combate;
    return { ...base, dif, difBase, difDelta: dif - difBase,
      formula: `6 + Arte ${arte} −1${profunda ? " + Ilusão Profunda" : ""}${combate ? " −6 em combate" : ""}` };
  }
  // Técnica declarada aplicável sem fórmula conhecida: só o
  // −1 fechado sobre a Dif informada; parâmetro é da mesa.
  const difBase = o.difBase == null && o.difComum == null ? null
    : dec(o.difBase ?? o.difComum);
  return { ...base, dif: difBase === null ? null : difBase - 1,
    difBase, difDelta: -1,
    formula: "Dif da técnica com Arte como parâmetro −1 (mesa confere o parâmetro)" };
}
/** Lote A v3.77.358 — Domínios (LB p. 72–74): plano único consumido
 * no uso de poder comum/preparo; cena (água natural, ambiente
 * fechado, bloqueio, parcial gasta) entra como fato declarado. */
export function planoDominioAptidao(id, o = {}) {
  o = obj(o); const nivel = nn(o.nivelUsado, 10), poder = txt(o.poderId) ?? "";
  const efeito = txt(o.efeitoId) ?? "", area = sim(o.emArea);
  switch (id) {
    case "dominioDaAgua": {
      if (poder !== "suiton") return { aplica: false, bonusDano: 0, pontosGerados: 0, pontosGastos: 0 };
      const pontos = nn(o.pontosAgua, 999), natural = sim(o.aguaNatural);
      const bonusDano = natural ? 1 : bonusDanoDominioAgua(pontos, nivel);
      // LB p.72-73: efeito melhorado pela aptidão não gera pontos.
      const pontosGerados = area && !bonusDano
        ? pontosAguaDominio(nivel, o.reservaDeAgua) : 0;
      return { aplica: true, bonusDano, pontosGerados,
        pontosGastos: bonusDano && !natural ? nivel : 0,
        fonte: "LB p. 72–73",
        nota: `Domínio da Água (LB p. 72–73): ${natural ? "água natural no ambiente: +1 de dano" : bonusDano ? `gasta ${nivel} pontos de água: +1 de dano (único por ação)` : `sem +1 (pontos de água ${pontos}, custo ${nivel})`}${pontosGerados ? `; efeito em área acumula ${pontosGerados} pontos de água` : ""}.` };
    }
    case "dominioDoFogo": {
      const aplica = poder === "katon" && area && !sim(o.bloqueado) && !sim(o.contraAtaqueSuiton);
      return { aplica, difVigor: aplica ? difDominioFogo(nivel, o.ambienteFechado) : null,
        condicao: "debilitado", turnos: 1, fonte: "LB p. 73",
        nota: aplica ? `Domínio do Fogo (LB p. 73): criaturas na área testam Vigor Dif ${difDominioFogo(nivel, o.ambienteFechado)}${sim(o.ambienteFechado) ? " (ambiente fechado +2)" : ""} ou ficam debilitadas por 1 turno (acertando ou não; não vale se bloqueado/contra-atacado com Suiton — mesa confirma).` : "" };
    }
    case "dominioDoRaio": {
      const aplica = poder === "raiton" || efeito === "energizar";
      return { aplica, margemDelta: aplica && !sim(o.jaTemCriticoAprimorado) ? -1 : 0,
        fonte: "LB p. 73",
        nota: aplica ? "Domínio do Raio (LB p. 73): Crítico Aprimorado nos efeitos Raiton (inclusive Energizar), não cumulativo com bônus igual." : "" };
    }
    case "dominioDaTerra": {
      const aplica = poder === "doton" && efeito === "barreira";
      const durezaDelta = aplica ? durezaExtraDominioTerra(o.chakraExtra, nivel) : 0;
      return { aplica, durezaDelta, chakraExtra: durezaDelta, teto: nivel,
        fonte: "LB p. 73",
        nota: aplica ? `Domínio da Terra (LB p. 73): Barreira de Doton pode gastar até ${nivel} de chakra extra, +1 de dureza por chakra (teto = nível usado).` : "" };
    }
    case "dominioDoVento": {
      const aplica = poder === "fuuton" && area && sim(o.gastarParcial);
      return { aplica, deslocamentoFator: aplica ? 0.5 : 1,
        duracao: aplica ? "sustentada" : null, fonte: "LB p. 73",
        nota: aplica ? "Domínio do Vento (LB p. 73): ação parcial gasta — ventos sustentados na área, deslocamento de todas as criaturas na área pela metade (mesa aplica a quem está na área)." : poder === "fuuton" && area ? "Domínio do Vento (LB p. 73): pode gastar ação parcial p/ ventos sustentados (deslocamento na área pela metade)." : "" };
    }
    case "dominioNinpou": {
      const aplica = ["ninpou", "hibon"].includes(poder) && efeito === "flechas"
        && sim(o.anunciaFlechas);
      return { aplica, acaoFinta: aplica ? "parcial" : null, fonte: "LB p. 74",
        nota: aplica ? "Domínio Ninpou (LB p. 74): finta do Flechas custa ação parcial anunciando ataque em seguida com Flechas (não vale p/ Ninpou modificado)." : "" };
    }
    default: return { aplica: false };
  }
}
/** Trabalho Duro (LB p. 83–84): leitor da flag; valor preso ao livro
 * (+5 deslocamento, +1 nos demais) — flag forjada não cunha bônus. */
export function bonusTrabalhoDuro(flag, seletor) {
  const f = obj(flag);
  if (f.seletor !== seletor) return 0;
  return seletor === "deslocamento" ? 5
    : ["precisaoAtaque", "precisaoDefesa", "danoBase",
      "dificuldadeResistenciaTecnicas"].includes(seletor) ? 1 : 0;
}
/** Chakra Expandido Jiongu (H2 p. 58): +10% por coração com natureza
 * além do primeiro (teto +40% com 5). Base/arredondamento entre
 * percentuais não consta: aplica sobre a base recebida, p/ baixo
 * como era o +50% Uzumaki antes da R18 (floor; Uzumaki agora ceil, LB p.27). */
export function planoChakraExpandidoJiongu(o = {}) {
  o = obj(o); const base = nn(o.base, 999999);
  const extras = Math.min(4, Math.max(0, nn(o.coracoesComNatureza, 5) - 1));
  return { base, extras, percentual: extras * 10,
    max: Math.floor(base * (1 + extras / 10)), fonte: "H2 p. 58" };
}
/** Raigou Senjusatsu (GAS p. 44–45): socos = Concentração (+1 com
 * Perito/Perícia Inata: Concentração, sem acumular); Vigor Dif
 * 7 + Concentração (8 + com Perito/Inata); alcance Espírito +
 * 1/2 Concentração em metros (p/ cima, LB p.27). */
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
    + Math.ceil(pos(concentracao) / 2);
}
/** Técnica de Cura Arriscada (GAS p. 39): soma dos 2 dados →
 * multiplicador da taxa de cura do Iryou Ninjutsu (−1 = dano igual
 * à taxa). Decisão 11 (Ricardo 2026-12-28): 15+ = 4×, teto da
 * tabela mesmo com dados maiores — soma forjada não cunha além. */
export function multiplicadorCuraArriscada(somaDados) {
  const s = inteiro(somaDados);
  if (s === 2 || s === 3) return -1;
  if (s >= 4 && s <= 8) return 0.5;
  if (s >= 9 && s <= 11) return 2;
  if (s >= 12 && s <= 14) return 3;
  if (s >= 15) return 4;
  return null;
}
/** Elemento Natural: Fuuton (H2 p. 8): efeitos de Fuuton ignoram
 * 2 de dureza ADICIONAIS sobre o que ja ignoram (exemplo do livro:
 * Afiar ignora 1 -> passa a ignorar 3). Excecao: dureza proveniente
 * do poder Jinchuuriki nao recebe o +2 (predicado da cena). */
export function ignoraDurezaElementoNaturalFuuton(ignoraBase = 0, o = {}) {
  const base = nn(ignoraBase);
  return obj(o).jinchuuriki === true ? base : base + 2;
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
  return { preRequisitos: { vigor: 1, espirito: 3 },
    adjacentMetros: 1, acaoAliado: "padrao",
    manutencaoConcentracao: true, forcadoViaAgarrar: true,
    chakraNegativoPermitido: true, marcasPermanentes: true,
    danoFixo: sim(manutencao) ? 0 : 3,
    custoChakra: Math.ceil(esp / (sim(manutencao) ? 4 : 2)),
    curaVitalidade: esp, curaChakra: Math.ceil(esp / 2) }; // LB p.27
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
 * Metades p/ cima: regra geral LB p.27. */
export function difHaremu(ncAlvo, disfarce, alvos = 1) {
  const n = Math.max(1, inteiro(alvos, 1));
  return 9 + Math.ceil(dec(ncAlvo) / 2) + Math.ceil(dec(disfarce) / 2)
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
  return { preRequisitos: { sandanSharingan: true, inteligencia: 14 },
    comoEfeito: "falsaMorte", misturaUsosFalsaMorte: false,
    usosPorCena: Math.floor(Math.max(0, dec(espirito),
      dec(inteligencia)) / 2),
    custoChakraPrimeiroUso: 10, custoChakraDemaisUsos: 0,
    difTransplanteOlhos: 30, somentePdM: true,
    olhosTransplantadosCorpoSemCondicao: true,
    selamento: { gatilho: "fim-dos-usos-ou-da-cena",
      ofuscadoPermanente: -1, perdeHabilidadeExclusivaDoOlho: true,
      perdeSusanoo: true, semVisaoDeUmOlhoFicaCego: true,
      cegoPerdeTecnicasSharingan: true },
    cura: ["transplante-ocular", "celulas-de-hashirama-com-aprovacao"] };
}
/** Izanami (H2 p. 13, só PdM): 10 chakra, ação padrão em 2 turnos
 * seguidos; Inteligência Dif 11 + Inteligência do usuário, novo
 * teste a cada 24h com −1 de Dif por vez. */
export function difIzanami(inteligenciaUsuario, testes24h = 0) {
  return 11 + dec(inteligenciaUsuario) - nn(testes24h);
}
export function planoIzanami(inteligenciaUsuario) {
  return { preRequisitos: { sandanSharingan: true, inteligencia: 14 },
    custoChakra: 10, acoesPadrao: 2, turnosSeguidos: true,
    difInteligencia: difIzanami(inteligenciaUsuario),
    ilusaoProfundaJaInclusa: true, vitimaParalisada: true,
    ataqueContraVidaCancela: true, mudancaTendenciaNiveis: 1,
    reducaoDifPor24h: 1, somentePdM: true,
    selamento: { gatilho: "apos-segunda-acao-padrao",
      ofuscadoPermanente: -1, perdeHabilidadeExclusivaDoOlho: true,
      perdeSusanoo: true, semVisaoDeUmOlhoFicaCego: true,
      cegoPerdeTecnicasSharingan: true },
    cura: ["transplante-ocular", "celulas-de-hashirama-com-aprovacao"] };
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
  // Dif padrão Yamanaka (LB p.196): 9+nível+½Int (↑).
  const difPadrao = 9 + n
    + Math.ceil(Math.max(0, dec(inteligencia)) / 2);
  return { alcance, duracaoDias: n, custoChakra: n,
    distanciaMaximaCorpo: 100 * alcance, difPadrao,
    difReacaoAlvoLivre: difPadrao - 3, // p.197
    difCancelamento: difPadrao - 2 }; // p.197, não cumulativo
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
    distanciaSePassarNv5: Math.ceil(distancia / 2), alvoCai: false }; // LB p.27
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
  const alcance = 10 + 2 * Math.max(0, dec(inteligencia));
  return { alcance, alvosSimultaneos: n, custoChakra: n,
    difResistencia: 9 + n
      + Math.ceil(Math.max(0, dec(inteligencia)) / 2),
    duracaoMaxCenas: 1,
    // Nv10 + mecanismo amplificador: 100x alvos e alcance (p.199);
    // dano mental/hemorragia além dos limites não tem número.
    amplificadorNv10: n >= 10
      ? { alvos: 100 * n, alcance: 100 * alcance } : null,
    alcanceSensorMentes: 10 + 2 * Math.max(0, dec(rastrear)),
    custoSensorMentes: 2 };
}

/** Kongou Fuusa (LB pp.195-196): padrão, 7 chakra, sem selos,
 * pré-req. Espírito 14; Ataque dano = Espírito; Capturar CD →
 * paralisado máx. 5 turnos, Espírito/Força Dif 9+Espírito;
 * Barreira dureza 0, absorção 4xEspírito, diâmetro 10m a
 * 3m/Espírito, renovar absorção = livre pagando 7 de novo. */
export function planoKongouFuusa(espirito) {
  const esp = Math.max(0, dec(espirito));
  return { alcance: 10 + 2 * esp, custoChakra: 7,
    danoAtaque: esp, difCapturar: 9 + esp, capturarMaxTurnos: 5,
    absorcaoBarreira: 4 * esp, durezaBarreira: 0,
    diametroMin: 10, diametroMax: 3 * esp,
    renovarAbsorcao: { acao: "livre", custoChakra: 7 } };
}

/** Mil Clones (LB pp.194-195): padrão + 6 Vitalidade; 1 clone
 * por ponto de chakra dividindo tudo (usuário fica com 1);
 * clones fracasso automático em teste de combate; 20+ permite
 * Furtividade; Ataque em Grupo mín. 8, +3 dano (só dano de
 * arma); Treinamento reduz requisito de compra -2/-1 nível
 * (restrito fora). Pré-reqs. são gate da ficha, não da conta. */
export function planoMilClones(chakraAtual) {
  const chakra = Math.max(0, dec(chakraAtual));
  return { clonesMax: Math.max(0, chakra - 1), custoVitalidade: 6,
    ataqueGrupoMinClones: 8, ataqueGrupoBonusDano: 3,
    furtividadeMinClones: 20, treinamentoReducaoRequisito: 2,
    treinamentoReducaoNivelPoder: 1 };
}

/** Shinten Bunshin (LB p.199): padrão, 10m, 2 corpos
 * inanimados/cadáveres/animais médios ou menores, 10min/nível,
 * 4 chakra fixo; usuário indefeso, dano nos corpos reflete. */
export function planoShintenBunshin(nivelPoder) {
  const n = nn(nivelPoder);
  return { alcance: 10, corpos: 2, duracaoMinutos: 10 * n,
    custoChakra: 4 };
}

/** Shinten Kugutsu Juin (LB pp.200-201): completa (preparação,
 * custo = nível pago nela), médio 10+2/Int, concentração;
 * boneco precisões do usuário -3, For/Des 0, pequeno, dureza
 * 0, absorção 35; dano no boneco não reflete. */
export function planoShintenKugutsuJuin(nivelPoder, inteligencia) {
  const n = nn(nivelPoder);
  return { alcance: 10 + 2 * Math.max(0, dec(inteligencia)),
    custoChakra: n, bonecoPenalidadePrecisao: -3,
    bonecoDureza: 0, bonecoAbsorcao: 35 };
}

/** v3.38.0 (Onda 29) — contas fechadas de assistidos restritos:
 * leitura no motor; uso segue assistido/mesa, sem fluxo inventado. */
/** Kage Kubishibari (LB p. 171): 1 alvo a cada 6 de Espírito,
 * chakra 1/nível, dano fixo de sufocamento = nível usado +
 * 1/2 Inteligência por turno (fim do turno do usuário). */
/** Shinranshin (LB p. 200): alcance médio 10+2/Int, chakra =
 * nível, duração concentração; Dif 9+nível+½Int (p.196), Nv8
 * até 3 alvos com dano metade (espelho de automacao-planos). */
export function planoShinranshin(nivelPoder, inteligencia) {
  const n = nn(nivelPoder);
  return { alcance: 10 + 2 * Math.max(0, dec(inteligencia)),
    custoChakra: n, duracao: "concentração",
    difResistencia: 9 + n
      + Math.ceil(Math.max(0, dec(inteligencia)) / 2),
    alvosMax: n >= 8 ? 3 : 1,
    danoMetadeComDoisOuMais: n >= 8 };
}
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
 * (metade p/ cima, LB p.27). */
export function planoKageyose(nivelPoder, inteligencia) {
  const n = nn(nivelPoder);
  return { alcance: 5 + 2 * n, custoChakra: n, filamentosMax: 2 * n,
    alvosAlgemar: n,
    durezaFilamento: n + Math.ceil(Math.max(0, dec(inteligencia)) / 2) };
}

/** Onda 75 — mapa efeitoId -> plano* órfão: custo/Dif p/ linha
 * de card. Fora do mapa = sem linha, sem chute. */
export function linhasPlanoEfeito(efeitoId, o = {}) {
  const { nivelUsado = 1, inteligencia = 0, rastrear = 0,
    forca = 0, espirito = 0, comprado = null, ocultismo = null,
    arte = 0 } = o ?? {};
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
    case "shinranshin": {
      const p = planoShinranshin(n, inteligencia);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; alvo testa Int Dif ${p.difResistencia} ou corpo controlado sob concentração (Nv8 até 3 alvos, dano deles metade com 2+) (LB p. 196, 200).`] };
    }
    case "shintenBunshin": {
      const p = planoShintenBunshin(n);
      return { custoChakra: p.custoChakra,
        linhas: [`${p.corpos} corpos a ${p.alcance} m por ${p.duracaoMinutos} min; usuário indefeso, dano nos corpos reflete (LB p. 199).`] };
    }
    case "shintenKugutsuJuin": {
      const p = planoShintenKugutsuJuin(n, inteligencia);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; boneco precisões -3, dureza 0, absorção 35; troca sem teste de resistência ao causar/sofrer dano (LB p. 200-201).`] };
    }
    case "kongouFuusa": {
      const p = planoKongouFuusa(espirito);
      return { custoChakra: p.custoChakra,
        linhas: [`Alcance ${p.alcance} m; Ataque dano ${p.danoAtaque}; Capturar Dif ${p.difCapturar} máx. ${p.capturarMaxTurnos} turnos; Barreira absorção ${p.absorcaoBarreira}, diâmetro ${p.diametroMin}-${p.diametroMax} m (LB p. 195-196).`] };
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
      // v3.77.323 — custo segue o Ninpou = nivel usado (H1 p. 61).
      return { custoChakra: n,
        linhas: [`Alvo testa Vigor Dif ${p.difVigor}; arremesso ${p.distanciaArremesso} m (H1 p. 61–63).`] };
    }
    // Lote C H2 — consequência fechada no card; alvo/cena da mesa.
    case "cortinaDePoeira":
      return { custoChakra: Math.ceil(n / 2), linhas: [
        `Junto do Tremor (CC no lugar de CD): cortina como Névoa Nv 2, área comum do poder, duração contínua por ${n} turno(s) (nível usado); custo metade do nível, p/ cima (H2 p. 32; LB p. 26).`] };
    case "golemDeTerraInsaciavel":
      return { custoChakra: n, linhas: [
        `Segue o Golem de Pedra (H2 p. 74), sem selos; ataque corporal drena ${Math.ceil(nn(espirito) / 4)} de chakra (1/4 do Espírito ${nn(espirito)}, p/ cima), totalmente disperso — não absorvido${n >= 10 ? "; Nv 10: Enorme, comando por ações livres, contínua" : ""} (H2 p. 32).`] };
    case "soproConcentrado":
      return { custoChakra: n, linhas: [
        `Sem penalidade de combate próximo, sem Bloqueio (salvo arma especial); ignora 2 de dureza de objetos/barreiras e 1 de corpo${n >= 7 ? `; Nv 7: ignora toda a dureza, destrói metade da absorção; variante pela metade do custo = ${Math.ceil(n / 2)} de chakra perde os benefícios (mesa aplica a variante)` : ""} (H2 p. 112).`] };
    case "chuvaDeEsporos":
      // Custo = nível do poder (comprado); dreno = metade do
      // usado (H2 p.135). Sem comprado, cai no usado (compat).
      return { custoChakra: Number.isInteger(comprado)
          && comprado > 0 ? comprado : n, linhas: [
        `Infectado drena ${Math.ceil(n / 2)} de chakra/turno (metade do nível usado ${n}, p/ cima); após 1 turno atacável (dureza comum), após 3 turnos Impedido, após 8 Indefeso, após 10 vira Clone Zetsu com o chakra absorvido; recolher por toque = padrão; sem chakra negativo${n >= 10 ? "; Nv 10: Impedido em 1, Indefeso em 5, drena até matar por chakra negativo" : ""} (H2 p. 135).`] };

    // Onda 2 Hijutsus — consequencia fechada na descricao do
    // efeito (descricao primeiro); custo da descricao, silêncio
    // do livro = null (nao debita inventado). Alvo/cena da mesa.
    case "juuinJutsu":
      return { custoChakra: 10, linhas: [
        "Alcance Medio 50 m, permanente, so indefeso/fora de combate, sem teste de acerto; inconsciente 4 h, 1 dado/hora, soma 24+ adapta, senao morre (mestre pode alterar) (H1 p. 55)."] };
    case "senninkaNivel5":
      return { custoChakra: 2, linhas: [
        `Segundo Estagio parcial apos Primeiro completo: 1 bonus continuo incluso + ate 4/turno; Acelerado e Chakra +${3 * n} (3xnivel ${n}, 1x/cena) na lista (H1 p. 81).`] };
    case "corrente":
      return { custoChakra: null, linhas: [
        "Pessoal, continua: braco estica ate 10 m, Agarrar a distancia sem penalidades de precisao (teste CC inalterado) (H1 p. 81). Custo nao consta — nada debitado."] };
    case "transferenciaCelular":
      return { custoChakra: null, linhas: [
        "Toque, 1 rodada, so fora de combate, sem teste: absorve toda a Vitalidade restante do alvo (mata) ou doa ate 15 a compativel com Juuinka e reduz de tamanho ate sugar de novo (H1 p. 82). Custo nao consta — nada debitado."] };
    case "arsenalCompleto":
      return { custoChakra: 1, linhas: [
        "Gerar arma nao especial do arsenal: 1 chakra, Sacar Arma parcial (Saque Rapido afeta); compartimentos nao gastam; arma unica guardada ocupa 0; Destreza 12 = +1 dano de arma derivada (H2 p. 23)."] };
    case "desenhosRastreadores":
      return { custoChakra: n >= 7 ? 7 : 2, linhas: [
        `Ate ${Math.max(0, nn(arte))} desenho(s) (Arte), alcance ${n >= 7 ? 50 : 20} m cada, 5 turnos, varredura ${n >= 7 ? 2 : 5} rodadas; visao conectada = desprevenido; ataque contra desenho = sucesso automatico (H2 p. 25-26).`] };
    case "nevoaDeTinta":
      return { custoChakra: 5, linhas: [
        "Completa, pessoal, instantanea: Furtividade em combate sem cobertura (teste livre incluso), desloca sem ataque oportuno; ofensiva ou sem cobertura ate o fim do proximo turno encerra (H2 p. 26)."] };
    case "sumiBushinNoJutsu":
      return { custoChakra: 1, linhas: [
        "1 chakra/clone, continua: 1 clone sem penalidade CC/Esquiva; Henge livre ao criar (Dif pela Arte); ponto de partida Sumi como Mizu Bunshin; visao compartilhada = desprevenido; destruido mancha adjacentes (H2 p. 29)."] };
    case "olhoDeAranha":
      return { custoChakra: 1, linhas: [
        "Parcial, 1 chakra p/ ativar/manter: Perito em testes de Percepcao visual pagando 1/teste; Mira Apurada se cumprir pre-requisitos, acerto com grau minimo 2 (H2 p. 34)."] };
    case "kumoSoukei":
      return { custoChakra: 1, linhas: [
        `Circulo ${30 + 3 * nn(espirito)} m de diametro (30+3xEspirito ${nn(espirito)}), continua: detecta quem toca a teia, mesmo dormindo; visao de chakra passa a metade do deslocamento; dureza imaginaria comum (H2 p. 37-38).`] };
    case "kumoSauseiTekunikku":
      return { custoChakra: 0, linhas: [
        "Pessoal, permanente, sem custo: Kousen natural dos dedos (exige Usar Arma), aceita flechas sem reduzir alcance (H2 p. 38)."] };
    case "yamataNoJutsu":
      return { custoChakra: 5, linhas: [
        "Movimento, continua: Enorme, Destreza = bonus de Forca/Vigor, dureza de corpo +1; so Hebi Ninpou, sem selos nem penalidade de combate proximo; Nv2 Imenso, dureza +2, custo 7 (H2 p. 41-42)."] };
    case "bracosDeSerpente":
      return { custoChakra: 4, linhas: [
        "Pessoal, continua, sem selos: arma longa 6 m, dano de arma 3, bloqueia armado/energizado, Des no dano, extensao dos bracos (sem empunhar/tecnicas), dureza comum (H2 p. 40)."] };
    case "sojasosaiNoJutsu":
      return { custoChakra: 10, linhas: [
        "Toque, 2 rodadas: CC contra defesa p/ segurar a mao; alvo agarrado, completado mata ambos; interromper cancela; clone/alvo errado = atordoado ate o fim da cena; sem Clone Verdadeiro (H2 p. 42)."] };
    case "conexaoCorpo":
      return { custoChakra: 4, linhas: [
        `Completa, sustentada, sem selos: alcance ${10 + 2 * nn(ocultismo)} m (10+2xOcultismo), circulo 1 m; dano no usuario = dano na vitima ignorando dureza de corpo (decepamento nao decepa a vitima); sair do circulo pausa (H2 p. 45-46).`] };
    case "conexaoBoneco":
      return { custoChakra: 4, linhas: [
        `Completa, sustentada, sem selos: alcance ${10 + 2 * nn(ocultismo)} m; dano no boneco = dano na vitima ignorando dureza; boneco 1 compartimento, absorcao 3xMecanismos; quebrado nao reusa na cena/alvo (H2 p. 46-47).`] };
    case "pontosVitais":
      return { custoChakra: 0, linhas: [
        "Padrao, pessoal, 1x/ritual: Golpear em si em orgao vital, grau minimo 2 e sangramento 1 nos dois (H2 p. 47)."] };
    case "bastiaoInsano":
      return { custoChakra: 0, linhas: [
        "Parcial, continua: inimigos -2 p/ acertar quem nao seja o usuario ate o fim do combate; sem bonus de defesa (exceto Reflexos/Intuicao); 1 aliado ativo por vez (H2 p. 47)."] };
    case "avancoOfensivo":
      return { custoChakra: 0, linhas: [
        "Parcial: Investida com ambas as armas Jashin, +1 dano e +0,5 grau; defesa do alvo = Defesa Debilitada -2 ate o fim do proximo turno do usuario (H2 p. 47-48)."] };
    case "explosaoSonora":
      return { custoChakra: n >= 7 ? n : 4, linhas: [
        `Alvo unico, 1 turno: Vigor Dif padrao-2 no inicio do turno ou ${n >= 7 ? n : 2} de dano ignorando dureza/absorcao e tonto${n >= 7 ? "; surdo ate o fim do proximo turno do usuario" : ""}${n >= 10 ? "; grau minimo 2, 3 acertos/cena = surdez permanente" : ""} (H2 p. 51-52).`] };
    case "badalarDoSino":
      return { custoChakra: null, linhas: [
        `Alvo unico, ${n >= 10 ? 2 : 1} turno(s): Vigor Dif padrao-2 ou ${n >= 10 ? "paralisado" : n >= 8 ? "impedido + atordoado" : "impedido"} (H2 p. 52). Custo nao consta — nada debitado.`] };
    case "osekkai":
      return { custoChakra: null, linhas: [
        "Alcance 10 m, concentracao, sem selos: escuta e interpreta ruidos minimos (H2 p. 52). Custo nao consta — nada debitado."] };
    case "onseiSousa":
      return { custoChakra: 1, linhas: [
        `Concentracao: cria/reproduz sons e vozes; Inteligencia Dif ${9 + n + Math.ceil(nn(arte) / 2)} (9+nivel+1/2 Arte p/ cima) p/ notar o falso; gravado em pergaminho repete ate 18 s (H2 p. 52-53).`] };
    case "membrosEsticaveis":
      return { custoChakra: 2, linhas: [
        `Sustentada: alcance ${10 + nn(ocultismo)} m (10+Ocultismo; terra metade), CC nos ataques, dano no membro = dano no usuario, critico cortante amputa; so Jiongu/elemental basico enquanto ativo (H2 p. 58).`] };
    case "hasukonsutoraku":
      return { custoChakra: 1, linhas: [
        "1 chakra + 1 coracao por clone, continua: Vit 1/5 da maxima, chakra dividido, Canhao do elemento do coracao sem penalidade de clone ate o nivel de Jiongu; critico perde coracao, sem coracao destroi (H2 p. 61-62)."] };
    case "akurobatto":
      return { custoChakra: 0, linhas: [
        "Padrao: ate 7 Espadas Super-Vibrantes; 3+ sem bonus de dano exceto Dano Extra; ataques = Ataque Giratorio; incompativel com outras armas (H2 p. 71)."] };
    case "fissao":
      return { custoChakra: null, linhas: [
        "Duplicata perfeita 1x/cena, continua ate o fim da cena: Vit/Chakra divididos, -2 Vigor/Forca/Atletismo nos dois, Comandar Parceiro e divisao de dano; alternativa ao Kawarimi (H2 p. 72-73). Custo nao consta — nada debitado."] };
    case "reducaoDePeso":
      return { custoChakra: 5, linhas: [
        `Voo = Espirito ${nn(espirito)}, golpes fisicos -2 dano base; toque concede a ate ${n} alvo(s) a 5/alvo; ou +10 m em terra com concentracao${n >= 8 ? "; Nv8 objetos e Defender com Tecnica parcial LM+2" : ""} (H2 p. 73).`] };
    case "golemDePedra":
      return { custoChakra: n, linhas: [
        `${n >= 10 ? "Enorme, comando por acoes livres, continua" : "Grande, Comandar Parceiro"}, dobro da dureza comum, imune a genjutsu/mental, usa Doton; restaurar dureza 1x/golem com acao livre (H2 p. 74). Custo nivel usado (efeito Doton).`] };
    case "montaria":
      return { custoChakra: 5, linhas: [
        `Montaria ${n >= 5 ? "Enorme, ate 5 pessoas, Voo = Arte" : "Grande, ate 2 pessoas"}, absorcao ${8 * nn(arte)} (8xArte), deslocamento ${10 + Math.floor(nn(arte) / 2)} m + tamanho; material de explosao de nivel igual/menor; viagem metade do custo, permanente (H2 p. 77-78).`] };
    case "minaExplosiva":
      return { custoChakra: null, linhas: [
        `Argila = nivel usado ${n}; tarja explosiva com dano/Dif do poder, ativa a 2 m ou remoto no alcance comum${n >= 6 ? "; Nv6 multiplas a distancia, completa, ate o nivel em locais a 15 m, 1 ativacao remota/rodada" : ""} (H2 p. 78-79). Chakra nao consta — argila debita no recurso.`] };
    case "nendoBunshin":
      return { custoChakra: 1, linhas: [
        "1 chakra/clone + 1 ou mais de argila: material/ponto de ativacao Kibaku (destroi, exceto Algemar); Raiton dissipa sem explodir (H2 p. 80)."] };
    case "relampagoNegro":
      return { custoChakra: 2, linhas: [
        "Modo: +2 chakra por efeito Raiton (nao Energizar), critico com 2 a menos nos dados, nao acumula com Lamina de Raios Nv9 (H2 p. 104)."] };
    case "ilusoesAvancadas":
      return { custoChakra: 5, linhas: [
        `Flauta: Dif ${9 + nn(arte)} (9+Arte), multiplos alvos -1-1/alvo; novos usos 5 chakra (Informacao/Atitude/Nocautear/Paralisar); cancelamento Magen com dano minimo = Arte ${nn(arte)} (H2 p. 105-106).`] };
    case "shukyokuDaikyusetsuMakyoNoRan":
      return { custoChakra: 5, linhas: [
        `Parcial: vermes dos Dokis (NC 9+) alcance 6 m, dano = Kuchiyose Doki + 1/2 Arte (${Math.floor(nn(arte) / 2)}), sem bloqueio, ignora barreiras/dureza/absorcao (H2 p. 107-108).`] };
    case "efemeroptero":
      return { custoChakra: 5, linhas: [
        `Sob Imergir: 5 chakra + 1 min concentracao, depois ${50 * nn(espirito)} m por 6 s (50xEspirito) sem custo; Imergir Perfeito padrao 1 chakra atravessa solido sem oportuno (H2 p. 134-135).`] };
    case "zekkaKonzetsuNoJutsu":
      return { custoChakra: 5, linhas: [
        "Completa, permanente, voluntario e fora de combate: falar da informacao assegurada = paralisado 1 min sem falar; remocao 1 h, Fuuinjutsu 8+, Ocultismo Dif 30, falha mata (H2 p. 9)."] };
    case "jigoJubakuNoIn":
      return { custoChakra: 7, linhas: [
        `Padrao, sustentada: Prestidigitacao x Prontidao + CC p/ tocar; ativar livre = paralisado; libertar padrao Espirito Dif ${9 + 2 * n} (9+2xnivel), -1/turno; notar/remover Procurar Dif 9+Prestidigitacao (H2 p. 10).`] };
    case "uraShisoFuuinjutsu":
      return { custoChakra: 20, linhas: [
        `Implantar ritual 1 h, 20 chakra, permanente: na morte, apos 1 rodada esfera ${15 + 3 * nn(espirito)} m (15+3xEspirito) sela/mata; sair Agilidade/Prontidao Dif ${8 + 2 * n}, sem saber -2, sem deslocar falha (H2 p. 10-11).`] };
    case "voo":
      return { custoChakra: 4, linhas: [
        `Pessoal, sustentada: +10 m deslocamento, Voo = Espirito ${nn(espirito)}, Alado${n >= 7 ? "; Nv7 toque +4 chakra concede a segundo alvo" : ""} (H2 p. 16).`] };
    case "kujakuMyohoSaimin":
      return { custoChakra: 3, linhas: [
        `1 alvo por vez (livre p/ libertar): Dif ${8 + n + Math.ceil(nn(inteligencia) / 2)} (8+nivel+1/2 Inteligencia p/ cima), sem contato visual; Int 10 em capanga = Controlar Mente; 1 Ponto de Saude + 3 chakra (H2 p. 17).`] };
    case "kujakuMyohoGenei":
      return { custoChakra: 0, linhas: [
        "Livre, so morrendo: se morrer na cena volta espirito apos 2 turnos, intocavel/genjutsu imune, chakra completo -10/turno ate acabar chakra/cena (H2 p. 17-18)."] };
    default: {
      // Onda 84: mesma tabela do descritor — custo do card = custo
      // prometido, sem segunda fonte.
      const formula = pp(CUSTO_FORMULA_EFEITO, efeitoId);
      const custoFormula = formula
        ? resolverCustoChakra({ formula }, n, { comprado, ocultismo }) : null;
      return formula
        ? { custoChakra: custoFormula,
            linhas: [custoFormula === null
              ? `Custo de chakra pela fórmula ${formula} — contexto não informado, mesa confere.`
              : `Custo de chakra: ${custoFormula} (fórmula ${formula}, nível usado ${n}${comprado ? `, nível do poder ${comprado}` : ""}).`] }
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
 * Tesouros Sagrados — técnicas como dado puro (v3.77.334); o
 * executor (documents.rollTecnicaTesouro) exige item equipado e
 * posta o card com as contas; alvo/cena seguem da mesa. Kohaku
 * no Jouhei fora: ferramenta de plot, sem Usar Arma (H2 p. 140).
 * Custo de chakra das técnicas não consta — nada debitado; o
 * consumo de 10% enquanto empunha é temporário, só exibido. */
const _tecTesouro = (id, itemId, nome, acao, fonte) =>
  congelar({ id, itemId, nome, acao, fonte });
export const TECNICAS_TESOURO_H2 = congelar([
  _tecTesouro("bastaoEspelho", "bastaoDeYagura", "Espelho D'água", "Padrão (Movimento se já possui o efeito)", "H2 p. 136"),
  _tecTesouro("bastaoReposicionar", "bastaoDeYagura", "Reposicionar", "Livre", "H2 p. 136"),
  _tecTesouro("bastaoSuiton", "bastaoDeYagura", "Bastão de Suiton", "Livre", "H2 p. 136"),
  _tecTesouro("bashousenCincoElementos", "bashousen", "Cinco Elementos", "A do efeito", "H2 p. 137"),
  _tecTesouro("bashousenBloquearChakra", "bashousen", "Bloquear Chakra", "Reação", "H2 p. 137"),
  _tecTesouro("koukinjouKotodama", "koukinjou", "Kotodama Exposto", "Livre", "H2 p. 137-138"),
  _tecTesouro("koukinjouMaosLivres", "koukinjou", "Mãos Livres", "Livre", "H2 p. 137-138"),
  _tecTesouro("shichiseikenAmaldicoar", "shichiseiken", "Amaldiçoar Kotodama", "Livre", "H2 p. 138-139"),
  _tecTesouro("shichiseikenDobra", "shichiseiken", "Dobra de Prata", "Parcial", "H2 p. 138-139"),
  _tecTesouro("benihisagoSelar", "benihisago", "Selar Alvo", "Completa", "H2 p. 139-140"),
  _tecTesouro("benihisagoReverter", "benihisago", "Reverter Selamento", "Completa", "H2 p. 139-140")
]);
export function tecnicasTesouroH2(itemId = null) {
  return TECNICAS_TESOURO_H2.filter((t) => !itemId || t.itemId === itemId);
}
export function planoTecnicaTesouroH2(id, opcoes = {}) {
  const t = TECNICAS_TESOURO_H2.find((x) => x.id === id) ?? null;
  if (!t) return null;
  const o = obj(opcoes), esp = nn(o.espirito), cc = nn(o.cc);
  const linhas = [];
  if (t.itemId !== "bastaoDeYagura") {
    const max = nn(o.chakraMax);
    linhas.push(`Consumo enquanto empunha: −10% do chakra temporário${max ? ` (${Math.ceil(max / 10)} de ${max})` : ""}, não acumulável entre Tesouros; sem pré-requisitos, chakra zerado e desmaia (${t.fonte}).`);
  }
  switch (t.id) {
    case "bastaoEspelho":
      linhas.push("Requer Suiton ou Sanbi Suiton 5; pode usar o Espelho D'água mesmo sem possuir o efeito; se já possui, ação de movimento em vez de padrão (H2 p. 136). Custo é o do efeito — não consta custo próprio."); break;
    case "bastaoReposicionar":
      linhas.push(`Ao acertar, move o inimigo 1 m em qualquer direção; Vigor Dif ${2 + cc} evita (2 + CC ${cc}) (H2 p. 136).`); break;
    case "bastaoSuiton":
      linhas.push("Efeitos Suiton/Sanbi Suiton sem selos de mão, +1 Dano Base, +1 Dureza e +1 Dif dos testes (H2 p. 136). Bônus aplicado pela mesa no efeito usado."); break;
    case "bashousenCincoElementos":
      linhas.push("Usa efeitos Ninpou dos seus poderes com qualquer um dos 5 elementos básicos que possua o efeito, consumindo a ação do efeito; sem selos de mão e sem teste de Concentração por combate próximo; Potencializar mesmo sem comprar a aptidão (H2 p. 137). Custo é o do efeito."); break;
    case "bashousenBloquearChakra":
      linhas.push("Bloqueia qualquer técnica, inclusive em área, por ser indestrutível (H2 p. 137). Rolagem de Bloqueio é a defesa normal da mesa."); break;
    case "koukinjouKotodama": {
      const vig = o.vigorVitima == null ? null : nn(o.vigorVitima);
      linhas.push(`Acertar Golpear ou bloquear ataque desarmado expõe o Kotodama até o fim do próximo turno do usuário ou até ser atacado; Defesa fixa 9, Dureza 0, Absorção ${vig == null ? "5 + 2×Vigor da vítima" : 5 + 2 * vig}; destruído, dano fixo igual à Absorção; 1×/cena por pessoa (H2 p. 137-138).`); break; }
    case "koukinjouMaosLivres":
      linhas.push("Enrolada no braço/corpo, mãos livres para selos quando não ataca com ela; com Punho de Ferro, enrolada nos punhos usa o dano de arma da aptidão e manobras de braço (H2 p. 137-138)."); break;
    case "shichiseikenAmaldicoar":
      linhas.push("Kotodama acertado grava o nome na espada: dizer a palavra mais usada na vida (ou homófona) deixa indefeso por 1 rodada p/ selamento no Benihisago; ao falar, 1d8 — 1 ou 2 ativa; rodada inteira quieto também ativa; saber as condições: Ocultismo Dif 23 (H2 p. 138-139)."); break;
    case "shichiseikenDobra":
      linhas.push(`Dobrar/desdobrar: ação parcial${o.saqueRapido ? " (livre com Saque Rápido)" : ", livre com Saque Rápido"}; +2 Prestidigitação p/ esconder; quem não sabe da espada sofre −2 Defesa no 1º ataque após desdobrar, só na 1ª vez da cena (H2 p. 138-139).`); break;
    case "benihisagoSelar":
      linhas.push(`Alvo indefeso a até ${5 + esp} m (5 m + Espírito ${esp}): ação completa, mantém indefeso até o próximo turno do usuário; no fim dele, Força ou Escapar Dif ${9 + esp} (9 + Espírito) — fracasso automático se indefeso pela Shichiseiken; 1 alvo por vez, sem limite de selados; perder concentração cancela (H2 p. 139-140).`); break;
    case "benihisagoReverter":
      linhas.push("Tirar a tampa: ação completa, retira quantos e quais alvos selados quiser; interior do pote é definido pelo Mestre (H2 p. 139-140)."); break;
  }
  // Lote C consumo — consequencia estruturada (H2 p. 136-140):
  // numero fechado fora da linha de texto p/ HUD/fluxo consumirem.
  const vigVitima = o.vigorVitima == null ? null : nn(o.vigorVitima);
  const estruturado = {
    consumoChakraPercentual: t.itemId === "bastaoDeYagura" ? 0 : 10,
    ...(t.id === "bastaoSuiton" ? { bonusSuiton: { danoBase: 1,
      dureza: 1, difResistencia: 1, semSelos: true } } : {}),
    ...(t.id === "bastaoReposicionar" ? { reposicionar:
      { deslocamentoMetros: 1, difVigor: 2 + cc } } : {}),
    ...(t.id === "bashousenBloquearChakra" ? { bloquearChakra:
      { bloqueiaArea: true, indestrutivel: true } } : {}),
    ...(t.id === "bashousenCincoElementos" ? { cincoElementos:
      { semSelos: true, semConcentracaoCombateProximo: true,
        potencializarSemComprar: true } } : {}),
    ...(t.id === "koukinjouKotodama" ? { kotodama: { defesaFixa: 9,
      dureza: 0,
      absorcao: vigVitima === null ? null : 5 + 2 * vigVitima,
      danoFixoDestruido: vigVitima === null ? null : 5 + 2 * vigVitima,
      duracao: "ate o fim do proximo turno do usuario ou ser atacado",
      usosCenaPorPessoa: 1 } } : {}),
    ...(t.id === "shichiseikenAmaldicoar" ? { maldicao:
      { indefesoRodadas: 1, dadoFala: "1d8", ativaEm: [1, 2],
        difOcultismoSaber: 23 } } : {}),
    ...(t.id === "shichiseikenDobra" ? { dobra:
      { bonusPrestidigitacaoEsconder: 2,
        penalidadeDefesaPrimeiroAtaque: -2, primeiraVezCena: true } } : {}),
    ...(t.id === "benihisagoSelar" ? { benihisago:
      { alcanceMetros: 5 + esp, difEscapar: 9 + esp,
        exigeIndefeso: true, fracassoAutomaticoShichiseiken: true,
        umAlvoPorVez: true, concentracao: true } } : {})
  };
  return congelar({ ...t, ...estruturado, linhas });
}
/** v3.77.341 — Estado dos Tesouros no item: Kotodama 1x/cena por
 * pessoa (H2 p. 137–138) trava repeticao na mesma cena; Benihisago
 * registra selados e Reverter limpa (quantos/quais = escolha no
 * card; limpar tudo e o padrao, mesa re-sela quem ficar). Puro. */
export function transicaoTecnicaTesouroH2(id, estado = {}, ctx = {}) {
  const e = obj(estado), c = obj(ctx);
  const kotodama = Array.isArray(e.kotodama) ? e.kotodama.filter((x) => x && typeof x === "object") : [];
  const selados = Array.isArray(e.selados) ? e.selados.filter((x) => x && typeof x === "object") : [];
  // Lote C: nome gravado na Shichiseiken + Dobra 1ª vez/cena.
  const amaldicoados = Array.isArray(e.amaldicoados)
    ? e.amaldicoados.filter((x) => x && typeof x === "object") : [];
  const dobraCenaId = txt(e.dobraCenaId) ?? "";
  const base = { kotodama, selados, amaldicoados, dobraCenaId };
  const alvoId = txt(c.alvoId) ?? "", cenaId = txt(c.cenaId) ?? "";
  if (id === "koukinjouKotodama") {
    if (alvoId && kotodama.some((k) => k.alvoId === alvoId && k.cenaId === cenaId))
      return { ok: false, estado: base,
        motivo: "Kotodama desta pessoa já foi exposto nesta cena (1×/cena por pessoa — H2 p. 137–138)." };
    return { ok: true, estado: { ...base,
      kotodama: alvoId ? [...kotodama, { alvoId, cenaId }] : kotodama } };
  }
  if (id === "benihisagoSelar") {
    if (alvoId && selados.some((s) => s.id === alvoId))
      return { ok: false, estado: base,
        motivo: "Alvo já está selado neste Benihisago (H2 p. 139–140)." };
    return { ok: true, estado: { ...base,
      selados: alvoId ? [...selados, { id: alvoId, nome: txt(c.alvoNome) ?? "" }] : selados } };
  }
  if (id === "benihisagoReverter")
    return { ok: true, estado: { ...base, selados: [] }, liberados: selados };
  if (id === "shichiseikenAmaldicoar")
    return { ok: true, estado: { ...base, amaldicoados:
      alvoId && !amaldicoados.some((a) => a.id === alvoId)
        ? [...amaldicoados, { id: alvoId, nome: txt(c.alvoNome) ?? "" }]
        : amaldicoados } };
  if (id === "shichiseikenDobra") {
    const primeiraVezCena = !cenaId || dobraCenaId !== cenaId;
    return { ok: true, primeiraVezCena,
      estado: { ...base, dobraCenaId: cenaId || dobraCenaId } };
  }
  return { ok: true, estado: base };
}
/** Lote C — Armas Especiais H2 (p. 43–44, 70–71): mesmo formato
 * do plano H1 p/ reusar HUD/documents; custo null = não consta
 * no bloco (card assistido, alvo/cena da mesa). */
export function planoArmaEspecialH2(armaId, ctx = {}) {
  const c = obj(ctx), forca = nn(c.forca, 99);
  const T = (id, nome, acao, nota, linhas = []) => ({ id, nome, acao,
    custoChakra: null, executor: "assistido", nota, linhas });
  if (armaId === "lancaRetratil") return { armaId, nome: "Lança Retrátil",
    fonte: "H2 p. 43–44",
    regrasGerais: "Proficiência por Usar Armas de Jashin; requer Força 4; preço 50–100 Ryos a critério do Mestre (H2 p. 43–44).",
    tecnicas: [
      T("sucaoDeSangue", "Sucção de Sangue", "Passiva",
        `acerto crítico causa +1 nível de sangramento, só sem Ambidestria (decisão Ricardo)${forca >= 8 ? "" : ` — requer Força 8 (atual ${forca})`}`),
      T("conjuntoFoice", "Conjunto com a Foice", "Passiva",
        "pode ser usada em conjunto com a Foice de Jashin com Ambidestria")] };
  if (armaId === "foiceDeJashin") return { armaId, nome: "Foice de Jashin",
    fonte: "H2 p. 44",
    regrasGerais: "Proficiência por Usar Armas de Jashin; requer Força 10; alcance 6 m por corrente com CC, sem penalidade de combate próximo (H2 p. 44).",
    tecnicas: [
      T("armaManobravel", "Arma Manobrável", "Passiva",
        "Derrubar e Agarrar sem as penalidades comuns"),
      T("puxar", "Puxar", "Movimento",
        "puxa para perto alvo agarrado pela foice (teste resistido de Força contra Força) ou puxa o usuário até objeto fixo agarrado"),
      T("conjuntoLanca", "Conjunto com a Lança", "Passiva",
        "com Ambidestria, uma mão só em conjunto com a Lança Retrátil")] };
  if (armaId === "espadasSuperVibrantes") {
    const qtd = Math.max(1, Math.min(7, nn(c.quantidadeEspadas) || 1));
    const dano = Math.min(6, qtd - 1);
    return { armaId, nome: "Espadas Super-Vibrantes", fonte: "H2 p. 70–71",
      regrasGerais: "Usar Arma por Kakuran Taijutsu; Acuidade se aplica; 7 itens/2 comp., alcance 10 m (H2 p. 70–71).",
      tecnicas: [
        T("danoPorEspada", "Dano por Espada Adicional", "Passiva",
          "2 com Ambidestria ou mais com Akurobatto: +1 de dano de arma por arma adicional",
          [`${qtd} espada(s) em uso: dano de arma +${dano} (máx. +6 com as 7).`]),
        T("vibracaoRaiton", "Vibração Raiton", "Passiva",
          "energizadas por Raiton, as lâminas ignoram 2 de dureza; Energizar aplica-se a todas de uma só vez pagando o custo uma vez",
          c.energizadaRaiton === true ? ["Energizada: ignora 2 de dureza neste ataque."] : [])] };
  }
  return null;
}
/** Estrangular (H2 p. 96): consequência fechada; o Agarrar em si
 * e a condição agarrado seguem cena/token (decisão vigente). */
export function planoEstrangularKugutsu(mecanismos = 0) {
  const mec = nn(mecanismos, 99);
  return { dif: 8 + mec, danoFixo: mec, fonte: "H2 p. 96",
    linhas: [`Estrangular: sufocamento Dif ${8 + mec} (8 + Mecanismos ${mec}), dano fixo ${mec} enquanto mantém o Agarrar da marionete (H2 p. 96).`] };
}
/** Lote 4 resíduos — planos puros fechados nos livros. */
/** Kagutsuchi (LB p. 188): Enton molda Amaterasu em efeito Katon
 * (exceto exclusivos), custo/ação/alcance do efeito = nível usado,
 * +1 de visão por uso; extinguir é ação padrão sem custo de chakra
 * declarado (0, não inventado); Criar Arma/Barreira Nv3/costelas
 * seguem o efeito — mesa, sem botão próprio. */
export function planoKagutsuchi(acaoId, o = {}) {
  const n = Math.max(1, Math.min(10, nn(obj(o).nivelUsado) || 1));
  if (acaoId === "enton") return { ok: true, acao: "enton", custoChakra: n,
    custoVisao: 1, linhas: [`Enton: efeito Katon no nível usado ${n} (custo do efeito — nível usado salvo custo próprio do efeito, ex. Energizar/Criar Arma), +1 ponto de visão; exige chamas do Amaterasu no ambiente; dano do Katon + dano fixo contínuo do Amaterasu (sem acumular em ataques divididos), ou opcional 2× nível usado sem bônus; contínuo vira sustentado e sem manter as chamas voltam a consumir (LB p. 188).`] };
  if (acaoId === "extinguir") return { ok: true, acao: "extinguir",
    custoChakra: 0, custoVisao: 0,
    linhas: ["Extinguir as chamas do Amaterasu num alvo ou área de 2 m de diâmetro: ação padrão, sem custo de chakra/visão declarado (LB p. 188)."] };
  return { ok: false, motivo: "Kagutsuchi: ação desconhecida (enton/extinguir)." };
}
/** Kamui (LB p. 189–190): sub-ações com custo fechado; visão é
 * registrada no card (sem recurso próprio — mesa desconta dos 10). */
const KAMUI_ACOES = {
  ativacao: { nome: "Ativação", acao: "Livre", chakra: 10, visao: 0,
    linha: "Ativar o Kamui: ação livre, contínua, 10 de chakra, selos só p/ ativar (LB p. 189)." },
  teletransporte: { nome: "Teletransporte", acao: "Movimento", chakra: 1, visao: 1,
    linha: "Entrar/sair da dimensão: movimento, 1 de chakra, 1 de visão, só lugares conhecidos; arrastar alvo indefeso/voluntário é completa e dobra o chakra (LB p. 189)." },
  abducaoObjetos: { nome: "Abdução de Objetos", acao: "Movimento", porComp: 1, visao: 1,
    linha: "Curto alcance: 1 de chakra por compartimento, 1 de visão, sem teste como defesa; máx. 10 compartimentos (LB p. 189)." },
  expelirObjetos: { nome: "Expelir Objetos", acao: "Padrão", porComp: 1, visao: 1,
    linha: "Padrão, 1 de chakra por compartimento, 1 de visão, 18 m, 1 alvo/compartimento; arma = dano base Espírito, senão metade p/ cima (LB p. 190; divisão p/ cima LB p. 27)." },
  intangibilidade: { nome: "Intangibilidade", acao: "Padrão", chakra: 5, visao: 2,
    linha: "Padrão, contínua, 5 de chakra, 2 de visão; defesa = sucesso automático (exceto crítico); desativar parcial sem visão; máx. 5 min (LB p. 190)." },
  abducaoOfensiva: { nome: "Abdução Ofensiva", acao: "Padrão", chakra: 10, visao: 2,
    linha: "Longo alcance: padrão + concentração, 10 de chakra, 2 de visão, 18 m; LM no fim de cada turno, 3 acertos ou crítico; dano fixo Espírito + amputa braço + sangrando x5 (LB p. 190)." },
  abducaoDefensiva: { nome: "Abdução Defensiva", acao: "Movimento", chakra: 5, visao: 2,
    linha: "Movimento, instantânea, 5 de chakra, 2 de visão: transfere ataque à distância contra você/aliado, sem teste (LB p. 190)." }
};
export function planoKamui(acaoId, o = {}) {
  const a = pp(KAMUI_ACOES, acaoId);
  if (!a) return { ok: false, motivo: "Kamui: sub-ação desconhecida." };
  const c = obj(o);
  const comp = Math.max(1, Math.min(10, nn(c.compartimentos) || 1));
  let chakra = a.porComp ? a.porComp * comp : a.chakra;
  if (acaoId === "teletransporte" && c.arrastarAlvo === true) chakra *= 2;
  const esp = nn(c.espirito);
  return { ok: true, acao: acaoId, nome: a.nome, categoriaAcao: a.acao,
    custoChakra: chakra, custoVisao: a.visao, linhas: [a.linha],
    ...(acaoId === "expelirObjetos" ? { alcanceMetros: 18,
      alvos: comp, danoBaseArma: esp,
      danoBaseNaoArma: Math.ceil(esp / 2) } : {}) };
}
/** Hibon (LB p. 212): 2 bonificações de 3, só Dano repete.
 * Escolha fixa (Ricardo 2026-12-24): escolheu, não troca — só o
 * mestre edita, como correção de mesa. */
export function planoHibonBonus(escolhas, atual = [], opts = {}) {
  const esc = listaOu(escolhas).filter((x) => typeof x === "string");
  const validas = ["dano", "dureza", "dif"];
  const valida = (l) => l.length === 2
    && l.every((x) => validas.includes(x))
    && (l[0] !== l[1] || l[0] === "dano");
  const totaisDe = (l) => ({
    danoBase: l.filter((x) => x === "dano").length,
    dureza: l.includes("dureza") ? 2 : 0,
    difResistencia: l.includes("dif") ? 1 : 0 });
  if (!valida(esc))
    return { ok: false, motivo: "Hibon Ninpou: escolha duas bonificações entre Dano +1, Dureza +2 e Dif +1 — só Dano pode repetir (LB p. 212).",
      totais: { danoBase: 0, dureza: 0, difResistencia: 0 } };
  const guardada = listaOu(atual).filter((x) => typeof x === "string");
  const mesma = [...esc].sort().join() === [...guardada].sort().join();
  if (valida(guardada) && !mesma && obj(opts).mestre !== true)
    return { ok: false, escolhas: guardada, totais: totaisDe(guardada),
      motivo: "Hibon Ninpou: a escolha das bonificações é fixa — escolheu, não troca (LB p. 212). Só o mestre edita." };
  return { ok: true, escolhas: esc, totais: totaisDe(esc) };
}
/** Shunjutsu (LB p. 83): Nv3 acelerado ao mover; na defesa anula a
 * finta acelerada — finta em si é da mesa (sem executor próprio). */
export function planoShunjutsu(nivel) {
  const n = Math.max(0, Math.min(3, nn(nivel)));
  return { nivel: n, custoChakra: 1,
    fintarDesInt: n >= 2, aceleradoAoMover: n >= 3,
    anulaFintaAceleradaDefesa: n >= 3,
    linhas: [n >= 3
      ? "Shunjutsu Nv3: considerado acelerado enquanto se move com shunjutsu; usando na defesa, anula a finta acelerada do oponente (LB p. 83) — a finta é resolvida pela mesa."
      : "Shunjutsu: ação livre no deslocamento/defesa, 1 de chakra; Espírito no cálculo de distância (LB p. 83)."] };
}
/** Suika Poder Fluido (H1 p. 11): PS substitui o custo de chakra
 * de Suiton 1:1 por ponto — parcial permitido (revisão do livro
 * 2026-12-24); +2 de dano só se o custo TOTAL for pago em PS,
 * incompatível com Domínio da Água e Energizar. */
export function planoPoderFluidoSuika(o = {}) {
  const c = obj(o), custo = nn(c.custo), ps = nn(c.ps);
  if (c.temSuika !== true || c.poderId !== "suiton" || custo < 1)
    return { ok: false, motivo: "Poder Fluido exige Suika e técnica Suiton com custo (H1 p. 11)." };
  if (ps < 1)
    return { ok: false, motivo: "Sem Pontos Suika para substituir o custo (1 PS por chakra, H1 p. 11)." };
  const psGasto = Math.min(ps, custo);
  const incompativel = c.energizar === true || c.dominioAgua === true;
  return { ok: true, psGasto, chakraGasto: custo - psGasto,
    bonusDano: psGasto === custo && !incompativel ? 2 : 0 };
}
/** Artesão de Ossos (H1 p. 14–15): só leve/mediana/longa/pesada de
 * corte ou perfuração; Vit 1/2/4, dano da comum +1, dureza +2,
 * dura 1 cena, membro inutilizado até o próximo turno. */
export function planoArmaOsso(armaId) {
  const a = armaTabelaPorId(typeof armaId === "string" ? armaId.trim() : "");
  if (!a) return { ok: false, motivo: "Arma de osso: escolha uma arma da Tabela (LB p. 137)." };
  const custoVit = { Leve: 1, Mediana: 2, Longa: 4, Pesada: 4 }[a.categoria];
  if (!custoVit || !["Corte", "Perfuração"].includes(a.tipo))
    return { ok: false, motivo: `${a.nome}: Artesão de Ossos só cria leve/mediana/longa/pesada de corte ou perfuração (H1 p. 14–15).` };
  return { ok: true, armaId: a.id, nome: a.nome, categoria: a.categoria,
    tipo: a.tipo, custoVitalidade: custoVit, duracaoCena: true,
    acao: a.categoria === "Longa" || a.categoria === "Pesada" ? "Movimento" : "Parcial",
    danoArma: (a.danoArma ?? 0) + 1, durezaBonus: 2,
    linhas: [`Arma de osso ${a.nome}: dano de arma ${(a.danoArma ?? 0) + 1} (comum +1), dureza +2, dura 1 cena, membro inutilizado até o início do próximo turno; proficiente só com Artesão de Ossos; Bloqueio contra projéteis (H1 p. 14–15).`] };
}
/** Senninka bônus (H1 p. 80–81): 1 chakra/bônus, máx. 1 por nível
 * do poder (teto 4), sem repetir; 2º estágio soma Acelerado e
 * Chakra +3/nível (1×/cena) à lista. */
export const BONUS_SENNINKA = congelar([
  { id: "forca", nome: "Força +4", escopo: "Força +4 (não cumulativo com o bônus de Dano Base do Senninka)" },
  { id: "danoBase", nome: "Dano Base +2", escopo: "Dano Base +2 para um ataque do poder Senninka (incluindo Energizar)" },
  { id: "precisaoAtaque", nome: "Precisão de Ataque +1", escopo: "Precisão de Ataque +1 para CC ou técnica do poder Senninka" },
  { id: "precisaoDefesa", nome: "Precisão de Defesa +1", escopo: "Precisão de Defesa +1" },
  { id: "dificuldadeTecnica", nome: "Dificuldades de Técnicas +1", escopo: "Dificuldades de Técnicas +1 para o poder Senninka" },
  { id: "durezaCorpo", nome: "Dureza de Corpo +1", escopo: "Dureza de Corpo +1" },
  { id: "acelerado", nome: "Acelerado", estagio2: true, escopo: "condição Acelerado (2º estágio)" },
  { id: "chakraCena", nome: "Chakra +3/nível (1×/cena)", estagio2: true, escopo: "Chakra +3 por nível do Poder, 1 vez por cena (dura 1 cena)" }
]);
export function planoBonusSenninka(o = {}) {
  const c = obj(o), nivel = Math.max(0, Math.min(10, nn(c.nivelPoder)));
  const bonus = BONUS_SENNINKA.find((b) => b.id === c.bonusId) ?? null;
  const ativos = listaOu(c.ativos).filter((x) => typeof x === "string");
  if (!bonus) return { ok: false, motivo: "Senninka: bônus desconhecido." };
  // R39: nivel manda — estagio2 forjado sem Nv5 nao libera (H1 p.81).
  if (bonus.estagio2 && (c.estagio2 !== true || nivel < 5))
    return { ok: false, motivo: `${bonus.nome} é do Segundo Estágio (Nv5+, H1 p. 81).` };
  // R39: bonus continuo incluso do 2o estagio (H1 p.81: 1 incluso +
  // outros quatro/turno) fica fora do limite, mas nao se repete.
  const continuoId = typeof c.continuoId === "string" ? c.continuoId : null;
  if (continuoId && bonus.id === continuoId)
    return { ok: false, motivo: "Senninka: bônus contínuo do Segundo Estágio já ativo — não se gasta 2× no mesmo bônus (H1 pp. 80–81)." };
  if (ativos.includes(bonus.id))
    return { ok: false, motivo: "Senninka: não se gasta 2× no mesmo bônus (H1 p. 80)." };
  const limite = Math.min(4, nivel);
  if (ativos.length >= limite)
    return { ok: false, motivo: `Senninka: limite de ${limite} bônus (1/nível do poder, máx. 4 — H1 p. 80).` };
  return { ok: true, bonusId: bonus.id, nome: bonus.nome, custoChakra: 1,
    escopo: bonus.escopo, limite, ativos: [...ativos, bonus.id] };
}

/** Samurai (H1 pp.75-79) — plano puro delegando APTIDOES_SAMURAI/
 * APTIDOES_SELOS_SAMURAI e os helpers de config; nenhum numero
 * copiado. Parcial honesto: sem consumidor novo (executor atual
 * segue em documents.mjs; ganchos no relatorio R39). */
export function planoSamuraiH1(o = {}) {
  const c = obj(o), esp = nn(c.espirito), forca = nn(c.forca),
    des = nn(c.destreza), danoArma = nn(c.danoArma);
  const apt = (id) => [...APTIDOES_SAMURAI, ...APTIDOES_SELOS_SAMURAI]
    .find((a) => a.id === id) ?? null;
  return { fonte: "H1 p. 75–79",
    restricoes: {
      manobra: { fonte: "H1 p. 75",
        semAptidoesDeManobra: ["corteChakra", "yojinbo", "issen",
          "seguirPasso", "iaigiri"] },
      ninjutsu: { fonte: "H1 p. 75", poderComum: false,
        aptidaoShinobi: false,
        basicosProibidos: ["bunshin", "henge", "shunshin"],
        mestrePodeRetirar: true, avisaNuncaBloqueia: true } },
    // 8 aptidoes do livro; Seguir Passo e sub-efeito do Impedir.
    aptidoes: [...APTIDOES_SAMURAI, apt("impedirSelos")],
    subEfeitos: [{ ...apt("seguirPasso"), de: "impedirSelos",
      compraPropria: false }],
    espadachim: { manobrasEspeciaisSemMenos2: true,
      excecaoAgarrarMaosLivres: true, desarmeAgressivo: true,
      apararLamina: { requerDestreza: 10, reacao: "bloqueio",
        contraArmaCortante: true, protegePropriaEspada: true } },
    sabre: { usarArmaMarcialEspadasNaoPesadas: true,
      especialistaEmEspadas: true,
      lamina: { acao: "parcial", duracao: "sustentada",
        custoChakra: 3, comoEnergizar: true },
      corte: { acao: "padrao", teste: "cc",
        alcance: alcanceCorteChakra(esp),
        custoChakra: custoCorteChakra(esp),
        danoBase: danoBaseCorteChakra(forca, danoArma, false),
        exigeLaminaAtiva: true, semAptidoesDeManobra: true } },
    iaido: { acuidadeEspadaLeveMediana: true, katanaBonusDano: 1,
      corteRapido: { acao: null, // nao consta H1 p.77
        destrezaNoDano: true, fintaAcaoLivre: true,
        unicaEspada: true, armasDuplas: false,
        danoBase: danoBaseCorteRapido(des, danoArma,
          { katana: c.katana === true,
            ambidestria: c.ambidestria === true }) } },
    yojinbo: { acao: "completa", manobra: "investida",
      espadaNaBainhaAntes: true, unicaEspada: true,
      armasDuplas: false, outrasManobras: false,
      penalidadesDefesaInvestida: false, ajusteGrau: 0.5,
      danoFinal: (danoBase, grau) => danoFinalMeioGrau(danoBase, grau),
      semAptidoesDeManobra: true },
    issen: { duasEspadasDobraDanoArma: true,
      danoBaseDuasEspadas: danoBaseCorteChakra(forca, danoArma, true),
      hadan: { acao: "completa", distanciaMinima: 10,
        anunciarAposAcaoInimigo: true, ataque: "corteChakra",
        custoChakra: custoCorteChakra(esp), // remissao; proprio nao consta
        sucessoInterrompeMovimento: true, mantemAcaoPadrao: true },
      semAptidoesDeManobra: true },
    impedirSelos: { acao: "parcial", unicaEspadaNaBainha: true,
      armasDuplas: false, dano: 0, esquivaAutomatica: true,
      testes: false, interrompeSelosDoTurno: true,
      inimigoNaoPerdeAcao: true,
      naoRespondeDefensivaDoProprioAtaque: true,
      seguirPasso: { acao: "parcial", aposPassoSeguro: true,
        penalidadePrecisaoCD: -3, ouTesteCombateProximo: true,
        escolhaDoInimigo: true, semAptidoesDeManobra: true } },
    iaigiri: { soGolpeDeMisericordia: true, ataque: "corteRapido",
      ajusteGrau: 1, grauTotal: 5, semAptidoesDeManobra: true },
    armadura: ARMADURA_BATALHA_SAMURAI };
}
/** Senninka (H1 pp.79-82) — plano puro; bonus delegam
 * BONUS_SENNINKA/planoBonusSenninka. Parcial honesto: liberacao
 * por porcentagem e bonus continuo sem consumidor novo. */
export function planoSenninkaH1(o = {}) {
  const c = obj(o), nivel = Math.min(10, nn(c.nivelPoder)),
    liberado = Math.min(nivel, nn(c.nivelLiberado, nivel)),
    usado = Math.min(10, nn(c.nivelUsado, nivel));
  return { fonte: "H1 p. 79–82", tipo: "ninjutsu-kekkei-genkai",
    alcance: "pessoal", duracao: "continua",
    naoUsarComSenjutsu: true, preRequisitoCompra: null, // nao consta
    surtoHomicida: { mesa: true, emCombateNaoParaNemFoge: true },
    primeiroEstagio: { percentualPorNivel: 25,
      percentual: Math.min(100, liberado * 25),
      cemPorCentoNoNivel: 4,
      acao: liberado * 2 <= nivel ? "parcial" : "movimento",
      custoChakra: liberado, custoPorBonus: 1,
      limiteBonus: Math.min(4, nivel), bonusAcao: "livre",
      bonusDuracao: "inicio-proximo-turno", bonusChakraDuracao: "cena",
      bonus: BONUS_SENNINKA.filter((b) => !b.estagio2) },
    segundoEstagio: { nivelMinimo: 5, acao: "parcial",
      exigePrimeiroCompleto: true, custoChakra: 2,
      bonusContinuoIncluso: true, bonusPagosPorTurno: 4,
      bonusExtras: BONUS_SENNINKA.filter((b) => b.estagio2),
      chakraCenaGanho: 3 * nivel },
    efeitos: { canhaoNoNivel1: true, escolhaPorNivel: 1,
      danoComum: 2 * usado, selosDeMao: false, bracosLivres: true,
      canhaoTambemDoTorax: true,
      primeiroEstagioSoComNivel5: true,
      permitidos: ["canhao", "criarArma", "orbe", "raio", "flechas",
        "energizar", "soproDestrutivo", "missil"] },
    exclusivos: {
      corrente: { nivel: 3, acao: "parcial", duracao: "continua",
        alcance: 10, agarrarDistanciaSemPenalidadesComuns: true },
      transferenciaCelular: { nivel: 6, acao: "1 rodada",
        alcance: "toque", teste: false, alvoForaDeCombate: true,
        absorveTodaVitalidadeRestante: true, maxDoar: 15,
        doarSoCompativelJuuinka: true, rejuvenesceAoDoar: true } } };
}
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
/** Sufocamento (LB p.278): Vigor/turno (livre) p/ prender a
 * respiração; a Dif aumenta +1 a cada turno — quem chama passa
 * turnosSufocando (inteiro de verdade; forjado não sobe a Dif).
 * Falha = dano fixo do efeito, ou NC se não declarado. */
export function planoSufocamento(o = {}) {
  const { danoFixo = null, nc = 0, dif = null, turnosSufocando = 0 } = obj(o), danoNum = dec(danoFixo, NaN), difNum = dec(dif, NaN);
  const turnos = typeof turnosSufocando === "number"
    && Number.isFinite(turnosSufocando) ? Math.max(0, Math.trunc(turnosSufocando)) : 0;
  return { teste: "vigor", acao: "livre", difAumentoPorTurno: 1,
    dif: Number.isFinite(difNum) ? Math.floor(difNum) + turnos : null,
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
  if (m === "simplificado") {
    // R30 (LB p.281): atributos do estilo vêm do catálogo; estilo
    // fora dele não cunha atributo nenhum.
    const def = pp(ESTILOS_PDM_LB, estilo);
    return { modo: m, nc: n, estilo,
      atributosEstilo: def ? [...def.atributos] : null,
      alternativaEstilo: def ? def.alternativa : null,
      ajustes: ["PdM simplificado (LB p. 280–281): nível limite e estilo; máximo nos atributos do estilo.",
        "Sem distribuir perícias: teste de perícia usa o atributo.",
        "Vitalidade e Chakra ajustáveis livremente pelo mestre.",
        "Foco em Agilidade: comprar Reflexos; foco em Percepção: efeito Barreira (LB p. 281)."] };
  }
  if (m === "capanga") { const c = planoCapanga({ nc: n });
    return { modo: m, nc: n, estilo, precisaoSugerida: c.precisao,
      danoSugerido: c.danoBase, vitalidade: c.vitalidade, ajustes: c.linhas }; }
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
  const perf = sim(perfeito), verd = sim(verdadeiro);
  // Vontade do Fogo (LB p.174): até 2 Kage Bunshin verdadeiros e
  // nenhum outro clone na cena além destes dois.
  const vontade = sim(o.vontadeDoFogo);
  const maximo = vontade && tipo === "kage" ? 2
    : perf ? 6 : verd ? 1 : (nivel >= 2 ? 6 : 2);
  const base = { maximo, quantidade: q, tipo, custoChakra: tipo === "kage" ? 0 : q, custoVitalidade: tipo === "kage" ? 3 * q : 0,
    clone: { vitalidade: tipo === "iwa" ? Math.ceil(pos(o.vitalidadeMax) / 5) : 1, // 1/5 p/ cima (LB p.27/79)
      chakra: 0, penalidadeTestes: perf ? 0 : -3,
      falhaHabilidadeCombate: nivel >= 2 && !perf,
      verdadeiro: verd, perfeito: perf },
    chakraUsuarioDepois: null };
  if (!["generico", "kage", "mizu", "iwa"].includes(tipo))
    return { ...base, ok: false,
      motivo: `Tipo de clone não consta: ${typeof tipo === "string" ? tipo : "inválido"} (LB p. 76–80).` };
  if (vontade && tipo !== "kage") return { ...base, ok: false,
    motivo: "Vontade do Fogo: nenhum outro clone na cena além dos até 2 Kage Bunshin (LB p. 174)." };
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

/**
 * Oukashou / Tsuutenkyaku (LB p. 81): Taijutsu Rank C, pré-requisitos
 * Kyoudo Kyouka 2 e Espírito 10; ação padrão + concentração, toque,
 * custo ½ Espírito. No chão: cratera de 1,5 m de diâmetro por
 * Espírito; quem falhar na defesa recebe metade do dano do Kyoudo e
 * cai salvo Acrobacia Dif 9 + Espírito; sob a terra, dano total com
 * grau 4. Tsuutenkyaku idem, chute vertical (normalmente após salto).
 */
export function planoOukashou(e = {}) {
  e = obj(e); const esp = pos(e.espirito), nivel = inteiro(e.nivelKyoudo, 0);
  const base = { tecnica: e.tecnica === "tsuutenkyaku" ? "tsuutenkyaku" : "oukashou",
    acao: "Padrão + concentração", alcance: "Toque",
    custoChakra: Math.ceil(esp / 2), diametroCrateraM: 1.5 * esp,
    difAcrobacia: 9 + esp, fonte: "LB p. 81" };
  if (nivel < 2 || esp < 10)
    return { ...base, ok: false,
      motivo: "Oukashou/Tsuutenkyaku exigem Kyoudo Kyouka 2 e Espírito 10 (LB p. 81)." };
  const dano = estadoKyoudo({ nivel, espirito: esp, iryou: e.iryou }).danoBase;
  return { ...base, ok: true, danoBase: dano, danoArea: Math.ceil(dano / 2),
    grauSobTerra: 4 };
}

/** Estado do Kyoudo Kyouka acumulado (LB p. 80–81). */
export function estadoKyoudo(e = {}) {
  e = obj(e); const nivel = inteiro(e.nivel, 1), esp = pos(e.espirito);
  return { nivel: nivel >= 2 ? 2 : 1, acaoAcumular: nivel >= 2 ? "movimento" : "parcial",
    danoBase: (nivel >= 2 ? esp : Math.ceil(esp / 2)) + pos(e.iryou),
    custoChakra: Math.ceil(esp / 2), // metades p/ cima (LB p.27)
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
      return { ok: true, id, custoChakra: 3,
        dif: 6 + int + (sim(o.ilusaoProfunda) ? 1 : 0), teste: "Inteligência",
        alcanceMaximo: 5, fonte: "LB p. 80",
        nota: "Alvo fascinado pelo restante da cena; mesmo alvo no máximo 1×/cena por esta aptidão; dano quebra." };
    case "oirokeNoJutsu":
      // Decisão Ricardo 2026-12-27: cabeçalho GAS p.43 traz
      // contínua E sustentada; prevalece sustentada (LB p.88).
      return { ok: true, id, custoChakra: 3,
        dif: 7 + Math.ceil(ncAlvo / 2) + Math.ceil(disfarce / 2), // metades p/ cima (LB p.27)
        teste: "Inteligência", fonte: "GAS p. 43",
        duracaoTipo: "sustentada", acaoManter: "parcial",
        desativaSeIncapaz: true,
        condicoesAlvo: ["fascinado", "fintado"],
        condicoesUsuario: ["desprevenido"],
        nota: "Duração sustentada (decisão Ricardo 2026-12-27; manter = ação parcial/turno, desativa livre ou incapaz — LB p.88). Só se o alvo sentir atração pelo gênero escolhido (mesa); enquanto sustenta, usuário desprevenido; novos testes com dificuldade acumulativa a partir do 2º turno (mesa pede o novo teste)." };
    case "encantar": {
      const profundo = opcao === "profundo", nivel2 = opcao === "nivel2";
      return { ok: true, id, custoChakra: profundo ? 15 : 3,
        dif: 6 + int - (sim(emCombate) ? 6 : 0)
          + (sim(o.ilusaoProfunda) ? 1 : 0), teste: "Inteligência",
        fonte: "GAS p. 41–43",
        nota: profundo
          ? "Encanto Profundo: custo 15, Kai especial, multidão/teste pós-cena e estágios conforme GAS p. 41–43 (mesa aplica estágios)."
          : nivel2 ? "Encantar Nível 2: atitude muda conforme GAS p. 41–43; em combate Dif −6."
          : "Atitude muda 1 estágio; em combate Dif −6. Magen/Encanto Profundo: opção próprio (custo 15)." }; }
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
        duracaoTipo: "sustentada", acaoManter: "parcial",
        desativaSeIncapaz: true,
        condicoesAlvo: ["fascinado", "desprevenido"],
        condicoesUsuario: [],
        nota: "Duração sustentada (decisão Ricardo 2026-12-27; manter = ação parcial/turno, desativa livre ou incapaz — LB p.88); quem sustenta é sempre o usuário que iniciou. 3 de chakra da técnica; clones (mín. 4, ≥2 executando) pagos à parte/mesa confere — não recobrados aqui; múltiplos alvos e Dif reduzida são da mesa neste clique (alvo mirado)." };
    case "raigouSenjusatsu": {
      const esp = pos(espirito);
      return { ok: true, id, custoChakra: Math.ceil(esp / 2),
        dif: difRaigou(concentracao), teste: "Vigor", fonte: "GAS p. 44–45",
        nota: `Custo ½ Espírito (↑); socos = Concentração (${socosRaigou(concentracao)}), alcance ${alcanceRaigou(esp, concentracao)} m; distribuição dos socos por alvo soma o dano base num único ataque/alvo, empurrão 1 m/soco (Vigor Dif ${difRaigou(concentracao)}), queda/postura da mesa (GAS p. 44–45).` };
    }
    case "raitonKageBunshin": {
      const clones = Math.max(1, inteiro(quantidade, 1));
      return { ok: true, id,
        custoChakra: nn(nivelRaiton) + clones,
        fonte: "GAS p. 45–46",
        nota: `Nível de Raiton + 1 por clone (${clones}); ao desfazer, eletrocussão: dano = nível de Raiton usado, sem grau, teste p/ evitar da mesa; Clone Verdadeiro só jutsus básicos/Raiton (GAS p. 45–46).` };
    }
    case "shurikenKageBunshin": {
      const custo = opcao === "3" ? 3 : 1;
      const bonus = danoShurikenKageBunshin(custo, o.destreza);
      return { ok: true, id, custoChakra: custo, bonusDano: bonus,
        fonte: "GAS p. 46",
        nota: `Bônus de dano ${bonus === null ? "não consta p/ este custo/Destreza" : `+${bonus}`}; incompatível com Puxar Projétil da Kousen (GAS p. 46).` };
    }
    // v3.77.334: helpers órfãos ganham executor via técnica de aptidão.
    case "ilusaoMusical": {
      const arte = nn(o.arte, 99);
      const musical = difIlusaoMusical({ tecnicaId: o.tecnicaId,
        efeitoId: o.efeitoId, poderId: o.poderId, arte,
        inteligencia: o.inteligencia, nivelUsado: o.nivelUsado,
        ilusaoProfunda: o.ilusaoProfunda, emCombate: o.emCombate,
        difBase: o.difBase });
      const dif = musical.dif;
      return { ok: true, id, custoChakra: 0, dif, raio: raioIlusaoMusical(arte),
        teste: "Inteligência", fonte: "GAS p. 36–37",
        nota: `Emanação esférica de raio ${raioIlusaoMusical(arte)} m (5+Arte); Dif com Arte como parâmetro −1${dif === null ? "" : `: ${dif} (${musical.formula})`}, sem redução por múltiplos alvos; todos na área exceto o usuário testam, sem poupar ninguém; surdos imunes; duas mãos no instrumento, sem selos; nunca com Técnica Acelerada/meta. Custo é o da técnica propagada (não recobrado aqui).` };
    }
    case "hengePerfeito": {
      const disf = nn(disfarce, 99);
      return { ok: true, id, custoChakra: 1,
        dif: difHengePerfeito(disf, o.peritoOuInata), teste: "Percepção",
        danoCancelaAcimaDe: 2 * disf, fonte: "GAS p. 36",
        nota: "Ação parcial, duração contínua; voz melhorada e cheiro mascarado; só cancela com dano maior que 2× Disfarce." };
    }
    case "kawarimiExplosivo": {
      if (!sim(o.temTarja) && !sim(o.bakudan) && !sim(o.mina))
        return { ok: false, id, fonte: "GAS p. 37–38",
          motivo: "Kawarimi Explosivo exige fornecer a Tarja Explosiva (GAS p. 37–38)." };
      const variante = sim(o.bakudan) || sim(o.mina);
      return { ok: true, id, custoChakra: 0, consomeTarja: !variante,
        dif: variante ? 9 + 2 * nn(o.nivelPoder, 10)
          : difKawarimiExplosivo(o.prestidigitacao),
        teste: "Agilidade/Prontidão", fonte: "GAS p. 37–38",
        nota: `Parcial após Kawarimi/Réplica defensivo: uma tarja no substituto, detona após a movimentação; área testa Agilidade/Prontidão (reação)${variante ? "; Bakudan/Mina: Dif 9+2×nível, área e dano pela metade" : ""}.` };
    }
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
 * Base = tamanho comum DO PODER (o.poderId): Ninpou/Doton/Fuuton/
 * Suiton 1 m/Esp, Katon 2 m/Esp, Raiton 0,5 m/Esp p/ cima
 * (LB pp. 94, 103, 105, 107, 109, 111); sem poderId = padrão
 * Ninpou (compat). Dobro/triplo multiplicam a base; fórmulas
 * fixas (Meteoros 5 m, Névoa 30+3Esp, Fuuinjutsu por Int) não.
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
  const comum = tamanhoComumPoderLB(esp,
    typeof o.poderId === "string" ? o.poderId : "");
  let tamanho = null;
  switch (a.tamanho) {
    case "padrao": tamanho = comum; break;
    case "dobro": tamanho = 2 * comum; break;
    case "triplo": tamanho = 3 * comum; break;
    case "fixo2": tamanho = inteiro(nivelUsado) >= (a.nivelDobroPadrao ?? 99) ? comum : 2; break;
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

/**
 * Dano em área lendo Scene Region (Ricardo 2026-12-27): sem
 * marcados T, alvos = tokens dentro da região. Seleção sem
 * adivinhar: efêmera própria do efeito > efêmera própria do
 * ator > região desenhada sem flag do sistema. Região com
 * flag do sistema que não é área (névoa, Kumo Soukei) e
 * efêmera de outro ator nunca entram — ler a cena errada
 * atingiria quem a mesa não pôs na área.
 */
export function regioesAreaSelecionadas(regioes, o = {}) {
  o = obj(o);
  const lista = Array.isArray(regioes) ? regioes : [];
  const flag = (r) => r?.flags?.["shinobi-no-sho"] ?? null;
  const efemeras = lista.filter((r) =>
    flag(r)?.areaEfemera?.atorId === o.atorId);
  const doEfeito = o.efeitoId
    ? efemeras.filter((r) => flag(r).areaEfemera.efeitoId === o.efeitoId)
    : [];
  if (doEfeito.length) return doEfeito;
  if (efemeras.length) return efemeras;
  return lista.filter((r) => !flag(r)
    || !Object.keys(flag(r)).length);
}

/**
 * Tokens dentro das regiões pelo CENTRO (mesmo testPoint do
 * Kumo Soukei/névoa): sem o atacante, oculto só p/ o mestre
 * (não vaza token escondido), dedupe por ator, teto 20 como
 * os marcados T. Borda/elevação/parede seguem da mesa —
 * centro fora = fora, mesmo com o token encostando.
 */
export function tokensNaRegiaoArea(regioes, tokens, o = {}) {
  o = obj(o);
  const grid = Math.max(1, dec(o.gridSize, 50));
  const vistos = new Set(); const dentro = [];
  for (const t of (Array.isArray(tokens) ? tokens : [])) {
    if (!t || typeof t !== "object") continue;
    if (o.atorId && t.actorId === o.atorId) continue;
    if (t.hidden === true && o.ehGM !== true) continue;
    const chave = t.actorId ?? t.id;
    if (!chave || vistos.has(chave)) continue;
    const centro = (typeof t.center?.x === "number"
      && typeof t.center?.y === "number") ? t.center
      : { x: dec(t.x) + (dec(t.width, 1) * grid) / 2,
          y: dec(t.y) + (dec(t.height, 1) * grid) / 2 };
    const naArea = (Array.isArray(regioes) ? regioes : []).some((r) => {
      try { return r?.testPoint?.(centro) === true; }
      catch { return false; }
    });
    if (!naArea) continue;
    vistos.add(chave); dentro.push(t);
    if (dentro.length >= 20) break;
  }
  return dentro;
}

/** Orçamento de DOM por aba/carta (referência mestra: aba ≤ ~600 nós). */
export function avaliarOrcamentoDom(contagens = {}, teto = 600) {
  teto = Math.max(0, dec(teto, 600));
  const partes = Object.entries(obj(contagens)).map(([nome, nos]) => ({ nome, nos: nn(nos), ok: nn(nos) <= teto }));
  return { teto, partes, ok: partes.every((p) => p.ok),
    total: partes.reduce((s, p) => s + p.nos, 0) };
}

/* ===== v3.77.334 — lote Guia Avançado restante (auditoria 2026-12-23) =====
 * Venenos executor (sem fabricação), Ninpou novos p/ hijutsus,
 * Kongounyoi, Senjutsu Nv2/3, Apanhar Objeto e parciais viáveis.
 * Custo que não consta = null/0 com nota, nunca inventado. */

const MEIOS_VENENO = congelar({
  ingestao: { nome: "Ingestão", inicio: "10 minutos", inicioTurnos: null },
  inalacao: { nome: "Inalação", inicio: "4 turnos", inicioTurnos: 4 },
  toque: { nome: "Toque", inicio: "3 turnos", inicioTurnos: 3 },
  correnteSanguinea: { nome: "Corrente Sanguínea", inicio: "imediato", inicioTurnos: 0 }
});
/** Meios do veneno a partir do texto catalogado ("Meio: ..."). */
export function meiosVenenoGas(veneno) {
  const m = /Meio:\s*([^.]+)\./.exec(veneno?.descricao ?? "");
  if (!m) return [];
  const t = m[1].toLowerCase();
  return Object.keys(MEIOS_VENENO).filter((id) =>
    t.includes(MEIOS_VENENO[id].nome.toLowerCase()));
}
export function venenoGasPorId(id) {
  const bruto = txt(id) ?? "";
  const camel = bruto.replace(/^sns\.veneno\./, "")
    .replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  return VENENOS_GAS.find((v) => v.id === bruto || v.id === camel) ?? null;
}
/** Categoria numérica: Especial = 7 (GAS p.74-76: categorias
 * 0-7, Especial por último, Dif Dokujutsu, sem regra dos 3
 * sucessos). Antes "Especial" virava 0: Dif errada e perdia
 * mistura p/ categoria 0. */
const categoriaVenenoGas = (v) => v?.categoria === "Especial"
  ? 7 : nn(v?.categoria, 9);
/** Contágio provado pelo acerto (GAS p.75, 76; Dokujutsu p.9):
 * corrente grau 3+ (Dokujutsu 2+) com corte/perfuração; toque
 * acertando+superando defesa+causando dano (Dokujutsu: basta
 * acertar); inalação Dokujutsu basta chegar; ingestão ingeriu.
 * Sem prova, uso manual da mesa segue (contagioProvado false);
 * prova insuficiente recusa — não inventa contágio. */
function provaContagioVeneno(meio, prova) {
  if (!prova || typeof prova !== "object" || Array.isArray(prova))
    return { provado: false };
  const doku = sim(prova.dokujutsu);
  const tipo = String(prova.tipoArma ?? "").toLowerCase();
  const cortePerf = !tipo || /corte|perfura/.test(tipo);
  if (meio === "correnteSanguinea") {
    const grauMin = doku ? 2 : 3;
    if (!sim(prova.acertou) || nn(prova.grau, 9) < grauMin || !cortePerf)
      return { provado: false, recusa: `Corrente Sanguínea não provada: exige golpe de Grau ${grauMin}+${doku ? " (Dokujutsu, GAS p. 9)" : " (GAS p. 75)"} com arma de corte/perfuração — veneno não contagiou.` };
    return { provado: true };
  }
  if (meio === "toque") {
    if (!sim(prova.acertou) || (!doku && !sim(prova.causouDano)))
      return { provado: false, recusa: doku
        ? "Toque (Dokujutsu) exige acertar (GAS p. 9) — veneno não contagiou."
        : "Toque em ataque só contagia acertando, superando a defesa e causando dano (GAS p. 75) — veneno não contagiou." };
    return { provado: true };
  }
  if (meio === "inalacao" && doku && !sim(prova.chegouAoAlvo)
    && !sim(prova.acertou))
    return { provado: false, recusa: "Inalação (Dokujutsu) exige chegar ao alvo (GAS p. 9) — veneno não contagiou." };
  if (meio === "ingestao" && prova.ingeriu === false)
    return { provado: false, recusa: "Ingestão não provada: a vítima não ingeriu (GAS p. 74) — veneno não contagiou." };
  return { provado: sim(prova.acertou) || sim(prova.chegouAoAlvo)
    || sim(prova.ingeriu) || sim(prova.inalou) };
}
/** Uso de veneno (GAS p. 73–86): meio, início, Dif de resistência
 * (9+categoria + ½ Venefício; Especial: Dif Dokujutsu 8+Venefício,
 * p.76/84), bomba só inalação, contágio quando a prova vem. */
export function planoUsoVeneno(venenoId, o = {}) {
  const ctx = obj(o), veneno = venenoGasPorId(txt(venenoId) ?? "");
  if (!veneno) return { ok: false, motivo: `Veneno desconhecido: ${tx(venenoId)}.` };
  const categoria = categoriaVenenoGas(veneno);
  const meios = meiosVenenoGas(veneno);
  const meio = txt(ctx.meio) ?? meios[0];
  if (sim(ctx.bombaFumaca) && !meios.includes("inalacao"))
    return { ok: false, venenoId: veneno.id,
      motivo: "Bomba de fumaça venenosa só para veneno de Inalação (GAS p. 74)." };
  if (!meios.includes(meio))
    return { ok: false, venenoId: veneno.id, meios,
      motivo: `${veneno.nome}: meio ${tx(meio)} não consta — meios do livro: ${meios.map((x) => MEIOS_VENENO[x].nome).join(", ")} (${veneno.fonte}).` };
  const dokujutsu = sim(ctx.dokujutsu) || sim(ctx.prova?.dokujutsu);
  const contagio = provaContagioVeneno(meio, ctx.prova ? { ...ctx.prova, dokujutsu } : null);
  if (contagio.recusa)
    return { ok: false, venenoId: veneno.id, meio, meios,
      contagioProvado: false, motivo: contagio.recusa };
  const info = MEIOS_VENENO[meio];
  const difResistencia = categoria >= 7 || dokujutsu
    ? 8 + nn(ctx.veneficio, 99)
    : 9 + categoria + Math.ceil(nn(ctx.veneficio, 99) / 2); // ½Venefício p/ cima (LB p.27)
  return { ok: true, venenoId: veneno.id, nome: veneno.nome, categoria,
    meio, meios, inicio: info.inicio, inicioTurnos: info.inicioTurnos,
    difResistencia, contagioProvado: contagio.provado,
    testeResistencia: "Vigor", bombaFumaca: sim(ctx.bombaFumaca),
    fonte: veneno.fonte,
    linhas: [`${veneno.nome} (categoria ${categoria >= 7 ? "Especial" : categoria}, ${info.nome}): início ${info.inicio}; Vigor Dif ${difResistencia}${categoria >= 7 || dokujutsu ? " (Dif Dokujutsu)" : ""} no início de cada turno da vítima; efeitos começam na 1ª falha; ${categoria >= 7 ? "sem regra dos 3 sucessos (categoria 7/Especial)" : "3 sucessos encerram"} (GAS p. 73–86).${contagio.provado ? " Contágio provado pelo acerto/meio." : ""}`,
      meio === "correnteSanguinea" ? "Corrente Sanguínea: imediato, exige golpe de Grau 3+ (Dokujutsu: Grau 2+, GAS p. 9) com arma de corte/perfuração embebida." :
      meio === "toque" ? "Toque: em ataque só contagia acertando, superando a defesa e causando dano (Dokujutsu: basta acertar); também contusão/Manoplas." :
      meio === "inalacao" ? "Inalação: prender a respiração (Ciência Natural, livre; Venefício treinado = sucesso automático), depois sufocamento." :
      "Ingestão: começa após 10 minutos.",
      "Um veneno por pessoa: maior categoria vence; mesma categoria, um dado decide (mistura sem efeito)."] };
}
export function estadoVenenoInicial(plano) {
  return { venenoId: plano?.venenoId ?? null, categoria: plano?.categoria ?? 0,
    difResistencia: plano?.difResistencia ?? null, sucessos: 0, falhas: 0,
    efeitoAtivo: false, encerrado: false, antidotoPendente: false,
    // v3.77.358 lote C — início por meio (GAS p. 73-74: toque 3
    // turnos, inalação 4, corrente imediato; ingestão 10 min =
    // cena, sem contagem de turnos): antes a resistência rolava
    // já no turno seguinte mesmo sem o veneno ter começado.
    turnosParaInicio: Number.isFinite(plano?.inicioTurnos)
      ? Math.max(0, Math.floor(plano.inicioTurnos)) : 0 };
}
/** Transição do veneno na vítima: resistência/antídoto/reexposição. */
export function transicaoVeneno(estado, evento = {}) {
  const e = { ...obj(estado) }, ev = obj(evento);
  if (e.encerrado) return e;
  if (ev.tipo === "antidoto") { e.antidotoPendente = true;
    if (Number.isFinite(ev.rodada)) e.antidotoRodada = ev.rodada;
    // Decisão Ricardo (lote A) + GAS p. 74: efeito no início do
    // próximo turno de quem administrou — guarda quem e em que
    // posição do combate administrou (null = fora de combate).
    if (typeof ev.administradorId === "string" && ev.administradorId)
      e.antidotoAdministradorId = ev.administradorId;
    if (typeof ev.administradorUuid === "string" && ev.administradorUuid)
      e.antidotoAdministradorUuid = ev.administradorUuid;
    e.antidotoChaveAdministracao = typeof ev.chaveAdministracao === "string"
      && ev.chaveAdministracao ? ev.chaveAdministracao : null;
    return e; }
  if (ev.tipo === "turno") {
    // Com administrador gravado, só o início do próximo turno
    // DELE aplica (chave diferente da administração); o turno da
    // vítima só conta o início por meio. Legado sem administrador
    // mantém a regra por rodada do lote C.
    const devido = e.antidotoPendente && (e.antidotoAdministradorId
      ? ev.administradorTurno === true
        && ev.chaveTurno !== e.antidotoChaveAdministracao
      : !(Number.isFinite(e.antidotoRodada)
        && Number.isFinite(ev.rodada) && ev.rodada <= e.antidotoRodada));
    if (devido) return transicaoVeneno(e, { tipo: "antidotoEfeito" });
    e.turnosParaInicio = Math.max(0, nn(e.turnosParaInicio) - 1);
    return e;
  }
  if (ev.tipo === "antidotoEfeito" && e.antidotoPendente)
    return { ...e, encerrado: true, efeitoAtivo: false, antidotoPendente: false,
      nota: "Antídoto remove as penalidades; fatigado da próxima cena até dormir/tratamento (GAS p. 74)." };
  if (ev.tipo === "reexposicao") {
    if (!sim(ev.sucesso)) e.sucessos = Math.max(0, nn(e.sucessos) - 1);
    return e;
  }
  if (ev.tipo === "resistencia") {
    // Antes do início por meio não há teste nem efeito.
    if (nn(e.turnosParaInicio) > 0) return e;
    if (sim(ev.sucesso)) {
      e.sucessos = nn(e.sucessos) + 1;
      // Categoria especial/7: regra dos 3 sucessos não vale (plano órfão).
      if (e.sucessos >= 3 && nn(e.categoria) < 7)
        return { ...e, encerrado: true, efeitoAtivo: false,
          nota: "3 sucessos: veneno encerrado; retorno só após o fim da cena (GAS p. 73–86)." };
    } else { e.falhas = nn(e.falhas) + 1; e.efeitoAtivo = true; }
  }
  return e;
}
export function planoReconhecerVeneno(venenoId, o = {}) {
  const ctx = obj(o), plano = planoUsoVeneno(venenoId, ctx);
  if (!plano.ok) return plano;
  const parcial = sim(ctx.parcial);
  return { ok: true, venenoId: plano.venenoId, acao: parcial ? "parcial" : "padrao",
    dif: plano.difResistencia, precisaoDelta: parcial ? -3 : 0,
    fonte: "GAS p. 73–74",
    linhas: [`Reconhecer ${plano.nome}: ação ${parcial ? "parcial com −3 de precisão" : "padrão"}, Dif ${plano.difResistencia}; falhar por menos de 2 = sabe que é veneno, sem os efeitos; não repete na cena; laboratório simula 2 dados.`] };
}
export function planoAntidotoVeneno(venenoId, o = {}) {
  const alvo = txt(obj(o).venenoAlvoId) ?? venenoId;
  if (alvo !== venenoId)
    return { ok: false, motivo: "Antídoto só funciona no veneno específico dele (GAS p. 74)." };
  return { ok: true, venenoId, acao: "parcial", efeitoAposRodadas: 1,
    fonte: "GAS p. 74",
    linhas: ["Antídoto específico: ação parcial, efeito no início do próximo turno de quem administrou; remove as penalidades; fatigado da próxima cena até dormir/tratamento médico."] };
}
/** Mistura: um veneno por pessoa, maior categoria vence. */
export function resolverMisturaVenenos(ids = []) {
  const lista = (Array.isArray(ids) ? ids : []).map(venenoGasPorId).filter(Boolean);
  if (!lista.length) return { ok: false, motivo: "Sem veneno válido na mistura." };
  const max = Math.max(...lista.map(categoriaVenenoGas));
  const topo = lista.filter((v) => categoriaVenenoGas(v) === max);
  if (topo.length > 1)
    return { ok: true, empate: true, venenoId: null, categoria: max,
      motivo: "Mesma categoria: um dado decide qual veneno vale (GAS p. 73–86)." };
  return { ok: true, empate: false, venenoId: topo[0].id, categoria: max,
    motivo: "Um veneno por pessoa: a maior categoria vence; mistura de diferentes não tem efeito extra." };
}

/** Efeitos Ninpou novos disponíveis aos hijutsus citados (GAS p. 48–55).
 * Mapa conservador: só onde o Guia/auditoria cita o hijutsu; resto
 * continua nos elementos básicos do catálogo. */
// Fonte única em config.mjs (GAS p. 48-55, origem real do sistema).
export const NINPOU_NOVOS_POR_HIJUTSU = NINPOU_NOVOS_POR_ORIGEM;
export function efeitosNinpouNovosParaHijutsu(hijutsuId) {
  // Nome do livro -> origem real do sistema (GAS p. 48-55).
  const alias = { kikai: "aburame", mokuton: "senju", hyouton: "yuki",
    hebi: "hebinomichi", ototon: "jingokuon", futton: "mei",
    youton: "mei", jiton: "jiton2", kumo: "gorudogumo", sumi: "choujuGiga" };
  const id = alias[txt(hijutsuId)] ?? txt(hijutsuId);
  return [...(pp(NINPOU_NOVOS_POR_HIJUTSU, id ?? "") ?? [])];
}
/** Estado/contador no alvo dos efeitos novos (Dano Contínuo/Cegante/Desastre). */
export function estadoEfeitoNinpouNovo(efeitoId, o = {}) {
  const ctx = obj(o), n = Math.max(1, Math.min(10, nn(ctx.nivelUsado, 10) || 1));
  const plano = planoEfeitoNinpouNovo(efeitoId, ctx);
  if (!plano) return null;
  const base = { efeitoId, nivelUsado: n, difResistencia: plano.difResistencia,
    linhas: plano.linhas };
  if (efeitoId === "danoContinuo")
    return { ...base, danoFixoPorTurno: n, turnosRestantes: n >= 7 ? 5 : 3,
      retirar: `ação completa + Vigor Dif ${n >= 7 ? plano.difResistencia : plano.difResistencia - 3}` };
  if (efeitoId === "cegante")
    return { ...base, camuflagem: n >= 8 ? "total" : "parcial",
      turnosRestantes: n >= 8 ? 5 : 3,
      limpar: `padrão sem teste ou movimento + Força/Destreza Dif ${plano.difResistencia}` };
  if (efeitoId === "desastre")
    return { ...base, turnosRestantes: null, duracao: "concentração",
      usosPorCena: 1, lentos: true,
      proteger: `livre + Concentração Dif ${2 * n + 9}` };
  return { ...base, turnosRestantes: efeitoId === "deslocamentoVacuo" ? 1 : null };
}

/** Kongounyoi sub-ações (GAS p. 10–13): números do catálogo; detalhe
 * de cena (prisão/passe) é da mesa, sem inventar Dif/custo. */
export function planoKongounyoi(acaoId, o = {}) {
  const ctx = obj(o), nc = nn(ctx.ncMacaco, 99);
  const hijutsu = ctx.versaoHijutsu === true;
  const acoes = { transformar: "Henge: Kongounyoi", alongar: "Alongar Bastão",
    afinar: "Afinar Bastão", enjaular: "Enjaular",
    ataqueOculto: "Ataque Oculto", arremessar: "Arremessar o bastão",
    passar: "Passar o bastão", impedirPasse: "Impedir o passe",
    versaoHijutsu: "Versão Hijutsu" };
  const nome = pp(acoes, txt(acaoId) ?? "");
  if (!nome) return { ok: false, motivo: `Sub-ação do Kongounyoi desconhecida: ${tx(acaoId)}.` };
  const danoArma = nc >= 16 ? 6 : 5;
  const base = { ok: true, acaoId, nome, danoArma, dureza: 35,
    alcanceMetros: 6, fonte: "GAS p. 10–13" };
  const cabeca = `${nome}: Bastão Adamantino dano de arma +${danoArma}${nc >= 16 ? " (macaco NC 16+)" : ""}, alcance 6 m, dureza de corpo 35, sem Energizar (GAS p. 11).`;
  switch (acaoId) {
    case "transformar":
      return { ...base, custoChakra: 10, quemPaga: "invocação",
        linhas: [cabeca, "Transformação: 10 de chakra pagos pela invocação (NC mín. 12, tamanho mín. Médio); ação padrão, ou livre junto à invocação; duração sustentada pela invocação (GAS p. 11)."] };
    case "alongar": {
      const alcanceCCMetros = hijutsu ? 10 + nn(ctx.vigorMacaco, 99) : 10;
      return { ...base, custoChakra: 1, quemPaga: "invocação", alcanceCCMetros,
        linhas: [cabeca, `Alongar: ação de movimento da invocação + 1 chakra; atacar corporalmente (CC) até ${alcanceCCMetros} m${hijutsu ? " (10 + Vigor da invocação, Versão Hijutsu)" : ""}; voltar ao tamanho normal é ação livre (GAS p. 11${hijutsu ? "–12" : ""}). Clicar de novo volta sem custo.`] };
    }
    case "afinar": {
      const danoArmaAfinado = hijutsu ? (nc >= 16 ? 4 : 3) : 2;
      return { ...base, custoChakra: 2, quemPaga: "invocação", danoArmaAfinado,
        linhas: [cabeca, `Afinar: ação de movimento da invocação + 2 chakra; dano de arma reduzido para +${danoArmaAfinado}, Acuidade aplicável e Destreza pode substituir Força no dano; voltar à espessura normal é ação livre (GAS p. 12). Clicar de novo volta sem custo.`] };
    }
    case "enjaular":
      return { ...base, custoChakra: 6, quemPaga: "invocação",
        durezaBarreira: nc + 4,
        linhas: [cabeca, `Enjaular: 6 chakra da invocação; regras do Barreira Nv 6 com dureza NC da invocação + 4 = ${nc + 4}; testes com a precisão do invocador e ações pagas por ele${hijutsu ? " (Versão Hijutsu: custos/precisão podem ser da invocação)" : ""} (GAS p. 12).` ] };
    case "ataqueOculto":
      return { ...base, custoChakra: 0, quemPaga: "invocação",
        linhas: [cabeca, hijutsu
          ? "Ataque Oculto (Hijutsu): só ação padrão da invocação, sem regra de Parceiros, dano teto Força da invocação − 3 sem bônus de Força; gatilho: inimigo bem-sucedido em Bloqueio/Esquiva/Antecipar contra o usuário (GAS p. 12)."
          : "Ataque Oculto: ação de movimento + padrão da invocação quando o inimigo é bem-sucedido em Bloqueio/Esquiva/Antecipar contra o usuário; dano afetado pela regra de Parceiros (GAS p. 12)."] };
    case "passar": case "arremessar":
      return { ...base, custoChakra: 0,
        linhas: [cabeca, "Passar o bastão: com Saque Rápido de ambos, arremessar um para o outro é ação livre (nunca fora dos turnos), até 10 m com caminho livre (GAS p. 13)."] };
    case "impedirPasse":
      return { ...base, custoChakra: 0,
        linhas: [cabeca, "Impedir o passe: exige forma de bloquear (Barreira, Apanhar Objeto entre os dois etc.) e superar o CC/CD de quem passa (contra LM +2 se Barreira, Bloqueio se Apanhar Objeto, CD se técnica); ações gastas independente do resultado (GAS p. 13). Teste da cena: mesa."] };
    default:
      return { ...base, custoChakra: null,
        linhas: [cabeca, "Versão Hijutsu: sem Usar Arma; Alongar livre p/ 1 ataque imediato (teto 10+Vigor); Afinar dano +3 (NC 16+: +4); Enjaular pode custar da invocação com precisão dela; Ataque Oculto só padrão, teto Força−3 (GAS p. 12)."] };
  }
}

/** Senjutsu Nv2 (GAS p.18–19; decisão Ricardo 2026-12-26):
 * bônus temporário de cena pode passar do máximo normal;
 * no fim da cena o excedente some (volta ao teto, sem tirar
 * abaixo dele — bônus já gasto não é subtraído de novo). */
export function bonusSenjutsuNv2Cena(o = {}) {
  const ctx = obj(o);
  const atual = Math.max(-99, Math.min(9999, inteiro(ctx.atual)));
  const max = nn(ctx.max, 9999);
  const valor = nn(ctx.valor, 30);
  const novo = Math.min(9999, atual + valor);
  return { novo, excedente: Math.max(0, novo - max) };
}
export function expirarBonusSenjutsuNv2Cena(o = {}) {
  const ctx = obj(o);
  const atual = Math.max(-99, Math.min(9999, inteiro(ctx.atual)));
  const max = nn(ctx.max, 9999);
  return atual > max ? max : atual;
}

/** Senjutsu por fonte (decisão 20): GAS Nv2/Nv3 (pp.16–21) ×
 * LB poder (pp.239–241). Energia LB é da lista base, sem faixa
 * Nv2; Surto/Sensor Aprimorado/Maximizado não constam no LB. */
export function planoSenjutsuNivel(o = {}) {
  const ctx = obj(o), opcao = txt(ctx.opcao) ?? "";
  if (ctx.fonte === "lb") {
    const nivel = nn(ctx.nivel, 10);
    const recusaLB = (motivo) => ({ ok: false, nivel, opcao,
      fonte: "LB pp. 239–241", motivo });
    if (opcao === "chakra" || opcao === "vitalidade") {
      if (nivel < 1)
        return recusaLB("Bônus de energia exige o poder Senjutsu (LB p. 240).");
      return { ok: true, nivel, opcao,
        valor: opcao === "chakra" ? 20 : 30,
        usosPorCena: 1, excedeMaximo: true, duracao: "cena",
        custoSenjutsu: 1, acao: "livre", fonte: "LB p. 240",
        linhas: [`Senjutsu (Livro Básico): ${opcao === "chakra" ? "Chakra +20" : "Vitalidade +30"}, 1×/cena, ação livre gastando 1 ponto de Chakra Senjutsu — bônus de energia da lista base, dura 1 cena (LB p. 240); pode ficar acima do máximo durante a cena e o excedente some no fim dela.`] };
    }
    if (["surto", "sensor"].includes(opcao))
      return recusaLB("Surto de Chakra Natural e Sensor Aprimorado/Maximizado são do Guia Avançado — não constam no Senjutsu do Livro Básico (LB pp. 239–241).");
    if (["recargaMokuton", "cloneAbsorve", "transplanteSenninka"]
      .includes(opcao)) {
      if (nivel < 1)
        return recusaLB("Recarga Rápida exige o poder Senjutsu (LB p. 240).");
      return { ok: true, nivel, opcao, fonte: "LB p. 240",
        linhas: [{ recargaMokuton: "Senjutsu 8 + Mokuton 8: recarga total a cada 3 turnos (padrão; ambos 10: livre).",
          cloneAbsorve: "Kage Bunshin absorvendo energia natural p/ entrar/recarregar todos os pontos.",
          transplanteSenninka: "Células Senninka: recarga total a cada 3 turnos como ação livre." }[opcao]] };
    }
    return recusaLB(`Opção de Senjutsu desconhecida: ${tx(opcao)}.`);
  }
  const nivel = nn(ctx.nivel, 3);
  const recusa = (motivo) => ({ ok: false, nivel, opcao, motivo });
  switch (opcao) {
    case "chakra": case "vitalidade":
      if (nivel < 2) return recusa("Bônus Chakra +20/Vitalidade +30 é do Senjutsu Nível 2 (GAS p. 16–21).");
      return { ok: true, nivel, opcao, valor: opcao === "chakra" ? 20 : 30,
        usosPorCena: 1, excedeMaximo: true, duracao: "cena",
        custoSenjutsu: 1, acao: "livre",
        fonte: "GAS p. 18–19",
        linhas: [`Senjutsu Nv2: ${opcao === "chakra" ? "Chakra +20" : "Vitalidade +30"}, 1×/cena, ação livre gastando 1 ponto de Chakra Senjutsu (bônus da lista, GAS p. 18–19); pode ficar acima do máximo durante a cena e o excedente some no fim dela.`] };
    case "surto":
      if (nivel < 3) return recusa("Surto de Chakra Natural é do Senjutsu Nível 3 (GAS p. 16–21).");
      // Decisão Ricardo 2026-12-26: Surto só serve para entrar;
      // já no Modo Eremita recusa sem consumir o 1×/dia.
      if (ctx.modoEremitaAtivo === true)
        return recusa("Surto de Chakra Natural só serve para entrar no Modo Eremita — já está no modo, então não consome o 1×/dia (fica guardado).");
      const pontosSurto = Math.ceil(Math.max(nn(ctx.vigor, 99),
        nn(ctx.espirito, 99)) / 2);
      return { ok: true, nivel, opcao, acao: "padrao", usosPorDia: 1,
        naoAceleravel: true, pontos: pontosSurto || null,
        somenteEntrar: true, fonte: "GAS p. 19",
        linhas: [`Surto de Chakra Natural: ação padrão que não pode ser acelerada, 1×/dia (outro só após descanso completo), entra no Modo Eremita imediatamente recebendo Chakra Senjutsu = ½ do maior entre Vigor/Espírito${pontosSurto ? ` (${pontosSurto}, p/ cima — LB p. 26)` : ""} (GAS p. 19; só para entrar — já no modo, recusa sem consumir).`] };
    case "sensor":
      if (nivel < 2) return recusa("Sensor Senjutsu Aprimorado é do Nível 2; Maximizado, do Nível 3 (GAS p. 16–21).");
      const maximizado = nivel >= 3;
      return { ok: true, nivel, opcao,
        sensor: maximizado ? "maximizado" : "aprimorado",
        acao: maximizado ? "completa" : null,
        custoSenjutsu: maximizado ? 2 : 0,
        alcanceMetros: maximizado ? 50 * nn(ctx.espirito, 99) : null,
        fonte: "GAS p. 18–19",
        linhas: [maximizado
          ? `Sensor Senjutsu Maximizado (Nv3): ação completa (6 s fora de combate) + 2 de Chakra Senjutsu, alcance 50 m × Espírito${nn(ctx.espirito, 99) ? ` = ${50 * nn(ctx.espirito, 99)} m` : ""} até o fim do próximo turno, mantível por concentração (GAS p. 19); leitura da cena é da mesa (sensores sem identidade/quantidade).`
          : "Sensor Senjutsu Aprimorado (Nv2): alcance 10 m + 2 m/Espírito no Modo Eremita (GAS p. 18–19); leitura da cena é da mesa (sensores sem identidade/quantidade)."] };
    case "recargaMokuton": case "cloneAbsorve": case "transplanteSenninka":
    case "concentracaoFurtiva":
      if (nivel < 1) return recusa("Forma alternativa de Senjutsu exige Senjutsu (GAS p. 16–21).");
      return { ok: true, nivel, opcao, fonte: "GAS p. 16–21",
        linhas: [{ recargaMokuton: "Recarga Mokuton a cada 3 turnos (evoluções por nível no texto).",
          cloneAbsorve: "Kage Bunshin absorvendo energia natural p/ entrar/recarregar.",
          transplanteSenninka: "Transplante Senninka como forma alternativa de entrada/recarga.",
          concentracaoFurtiva: "Concentração Furtiva p/ reunir energia natural." }[opcao],
          "Concentração do Eremita continua só aviso no HUD (decisão vigente)."] };
    default: return recusa(`Opção de Senjutsu desconhecida: ${tx(opcao)}.`);
  }
}

/** Apanhar Objeto* (GAS p. 31) + Rebater variante do Guia. */
export function planoApanharObjeto(o = {}) {
  const ctx = obj(o);
  const desMaior = nn(ctx.destrezaAtacante, 99) > nn(ctx.destrezaDefensor, 99);
  return { ok: true, precisaoDevolucao: dec(ctx.precisaoBloqueio),
    danoBase: dec(ctx.danoOriginal), acaoDevolucao: "livre",
    fonte: "GAS p. 31",
    rebater: { reacaoEMovimento: desMaior, exigeSaqueRapido: !desMaior,
      nota: desMaior
        ? "Contra Destreza maior: Rebater Projétil como reação + ação de movimento usando Apanhar Objeto (variante do Guia)."
        : "Rebater Projétil segue o gate do Livro Básico (Saque Rápido)." },
    linhas: [`Ao bloquear o projétil, apanha e devolve como ação livre com a precisão do Bloqueio (${dec(ctx.precisaoBloqueio)}) e o dano base original (${dec(ctx.danoOriginal)}); não responde a outro Apanhar Objeto (GAS p. 31).`] };
}

/* Parciais viáveis do Guia */
export function planoGunFu(o = {}) {
  const ctx = obj(o);
  return { ok: true, fonte: "GAS p. 13–15",
    golpear: { habilidade: "cd", danoArma: Math.max(0, nn(ctx.danoArma, 99) - 2) },
    prestidigitacaoDif: nn(ctx.ccInimigo, 99) + 3,
    linhas: ["Gun Fu: Golpear corpo a corpo com CD e dano de arma −2; bloquear disparo adjacente desviando a mira; disparar com inimigo adjacente sem penalidade de combate próximo exige Prestidigitação Dif CC+3 do inimigo."] };
}
export function validarTecnicaAcelerada(o = {}) {
  const ctx = obj(o), avisos = [];
  if (ctx.acao !== "padrao") avisos.push("Técnica Acelerada* só transforma técnica de ação padrão (GAS p. 38).");
  if (sim(ctx.causaDano)) avisos.push("Sem dano (GAS p. 38).");
  if (sim(ctx.perdaChakra)) avisos.push("Sem perda de chakra do alvo (GAS p. 38).");
  if (sim(ctx.defensiva)) avisos.push("Não defensiva (GAS p. 38).");
  if (sim(ctx.completaOuMais)) avisos.push("Não completa ou maior (GAS p. 38).");
  if (sim(ctx.foraDoTurno)) avisos.push("Só no próprio turno (GAS p. 38).");
  return { ok: avisos.length === 0, avisos,
    acaoResultante: avisos.length === 0 ? "movimento" : null, fonte: "GAS p. 38",
    nota: "Toque só preparação; concentração continua padrão nos turnos seguintes." };
}
export function planoAcalmarMedo(o = {}) {
  const ctx = obj(o);
  return { ok: true, dif: ctx.difEfeito == null ? nn(ctx.nc, 99) + 9 : dec(ctx.difEfeito),
    fonte: "GAS p. 92",
    linhas: ["Acalmar Medo (Yin/Yang opcional): sucesso reduz em 1 turno a duração de Assustado/Amedrontado/Aterrorizado."] };
}
export function planoRoubarCompartimento(o = {}) {
  if (sim(obj(o).armaduraVestida))
    return { ok: false, motivo: "Roubar compartimento não vale p/ armadura vestida (GAS p. 35)." };
  return { ok: true, fonte: "GAS p. 35",
    linhas: ["Roubar um compartimento de item do oponente (exceto armadura vestida); item/posição da cena são da mesa."] };
}
export function planoColisaoArremessar(o = {}) {
  const dano = Math.min(10, pos(obj(o).dano));
  const cada = Math.ceil(dano / 2);
  return { ok: true, danoCada: cada, danoSegundoAlvo: cada, fonte: "GAS p. 31–32",
    linhas: [`Colisão com outro alvo: esse alvo defende contra o total do ataque original e, se falhar, AMBOS sofrem metade da colisão (${cada} cada; ${dano} ÷ 2 p/ cima, LB p. 27).`] };
}
export function criticoEspecialManobra(id, o = {}) {
  const ctx = obj(o);
  if (id === "desarmeDistancia")
    return { ok: true, distanciaArma: Math.ceil(nn(ctx.destreza, 99) / 2), fonte: "GAS p. 31–35",
      linhas: ["Crítico do Desarme à Distância: arma arremessada a ½ Destreza."] };
  if (id === "flechadaJoelho")
    return { ok: true, condicao: "lento", duracao: "fim do próximo turno",
      fonte: "GAS p. 31–35",
      linhas: ["Crítico da Flechada no Joelho: alvo lento até o fim do próximo turno (condição pelo token)."] };
  return { ok: false, motivo: `Crítico especial desconhecido: ${tx(id)}.` };
}
export function validarSubstituicaoUsarArma(o = {}) {
  const ctx = obj(o), para = txt(ctx.para) ?? "";
  const ok = para === "pesada" ? nn(ctx.forca, 99) >= 12
    : ["mediana", "longa"].includes(para)
      ? Math.max(nn(ctx.forca, 99), nn(ctx.destreza, 99)) >= 10 : false;
  return { ok, fonte: "GAS p. 29–30",
    motivo: ok ? "" : "Troca gratuita de Usar Arma leve: mediana/longa exige For/Des 10; pesada, For 12 (GAS p. 29–30)." };
}

/* Lote A LB+GAS: motor/estado dos itens só-texto/órfãos da auditoria.
 * Descrição primeiro; custo sem custo próprio = nível usado (LB p.86);
 * divisões p/ cima (LB p.26). Cena/alvo continuam da mesa. */

/** Capanga imposto (LB p.281), não só sugerido. R30: precisão de
 * ataque e de defesa/Esquiva são definidas separadas (parâmetro
 * 3+NC); dano é escolhido entre o Limite de Poder e o NC (parâmetro
 * NC−3 — em NC baixo o parâmetro cai abaixo da faixa, o livro diz
 * os dois e o plano só sinaliza); restrições valem contra
 * não-capanga; Parceiro só tem Vitalidade maior se determinada
 * explicitamente e só falha automático se dito explicitamente.
 * Gerador externo tem 3 modelos (Nin/Tai/Gen) e a dica é usar NC
 * menor que o dos jogadores. */
export function planoCapanga(o = {}) {
  const ctx = obj(o), nc = nn(ctx.nc, 99);
  const parceiro = sim(ctx.parceiro);
  const vitDeclarada = Number.isInteger(ctx.vitalidadeDeclarada)
    && ctx.vitalidadeDeclarada > 1 ? ctx.vitalidadeDeclarada : null;
  const danoBase = Math.max(0, nc - 3);
  const danoFaixa = { min: limitePoderPericia(nc), max: nc };
  return { ok: true, nc, precisao: 3 + nc,
    precisaoAtaqueSugerida: 3 + nc, precisaoDefesaSugerida: 3 + nc,
    danoBase, danoFaixa,
    danoSugeridoForaDaFaixa: danoBase < danoFaixa.min || danoBase > danoFaixa.max,
    vitalidade: parceiro && vitDeclarada !== null ? vitDeclarada : 1,
    grauMaximo: 3, grauMaximoContraNaoCapanga: 3,
    critico: false, criticoContraNaoCapanga: false,
    oportunoContraNaoCapanga: false, misericordiaContraNaoCapanga: false,
    falhaAutomaticaAtributoPericia: parceiro ? sim(ctx.falhaExplicita) : true,
    simularUmDadoContraEle: true,
    modelosGerador: ["ninjutsu", "taijutsu", "genjutsu"],
    geradorNcMenorQueJogadores: true,
    fonte: "LB p. 281",
    linhas: [`Capanga NC ${nc}: precisão ${3 + nc} (3+NC), dano base ${danoBase} (NC−3; faixa Limite de Poder ${danoFaixa.min}–NC ${nc}), Vitalidade ${parceiro && vitDeclarada !== null ? vitDeclarada : 1}, grau máximo 3, sem crítico/oportuno/misericórdia contra não-capanga; falha automática em atributo/perícia (exceção Parceiros); não-capanga pode simular 1 dado contra ele (LB p. 281).`] };
}

/** R30 — Planejamento de combates (LB p.282), plano puro parcial
 * (sugestão de mestre, sem consumidor): abertura com 1 capanga por
 * PJ (1 de Vitalidade), até o dobro se o grupo tem área; Boss com
 * NC = NC dos PJs + quantidade de jogadores, no máximo 4 NC acima
 * dos PJs (exemplo do livro: 3 PJs NC7 → Boss NC10). NCs diferentes
 * entre PJs: o livro não diz média/maior — entrada é um NC só, a
 * mesa declara. Entrada forjada não cunha. */
export function planoPlanejamentoCombateLB(o = {}) {
  const ctx = obj(o);
  const inteiroPositivo = (v) => Number.isInteger(v) && v >= 1 ? v : null;
  const nc = inteiroPositivo(ctx.ncJogadores);
  const qtd = inteiroPositivo(ctx.quantidadeJogadores);
  if (nc === null || qtd === null) return { ok: false, fonte: "LB p. 282",
    motivo: "Planejamento exige NC e quantidade de jogadores inteiros positivos (LB p. 282)." };
  const bossNcSugerido = nc + qtd, bossNcTeto = nc + 4;
  return { ok: true, ncJogadores: nc, quantidadeJogadores: qtd,
    capangasSugeridos: qtd, capangasComAreaAte: 2 * qtd,
    capangaVitalidade: 1, bossNcSugerido, bossNcTeto,
    bossAcimaDoTeto: bossNcSugerido > bossNcTeto,
    fonte: "LB p. 282",
    linhas: [`Abertura: ${qtd} capanga(s) de 1 de Vitalidade (até ${2 * qtd} se o grupo tem área); Boss NC ${bossNcSugerido} (NC ${nc} + ${qtd} jogadores), teto NC ${bossNcTeto} (LB p. 282).`] };
}

/** Concentração/sustentada (LB p.88–89): manter, quebra, incompatível. */
const SUPORTES_INCOMPATIVEIS = ["energizar", "juuken", "bisturi"];
export function planoConcentracaoPoder(o = {}) {
  const ctx = obj(o), duracao = txt(ctx.duracao) ?? "";
  const nivel = Math.max(1, Math.min(10, nn(ctx.nivelUsado, 10) || 1));
  if (!["concentracao", "sustentada", "continua"].includes(duracao))
    return { ok: false, duracao, fonte: "LB p. 88–89",
      motivo: `Duração "${tx(duracao)}" sem motor de concentração/sustentada (LB p. 88–89).` };
  const ativo = txt(ctx.suporteAtivo) ?? "", novo = txt(ctx.novoSuporte) ?? "";
  if (ativo && novo && ativo !== novo
    && SUPORTES_INCOMPATIVEIS.includes(ativo) && SUPORTES_INCOMPATIVEIS.includes(novo))
    return { ok: false, duracao, nivelUsado: nivel, fonte: "LB p. 86, 88–89",
      motivo: `Suporte incompatível simultâneo: ${ativo} × ${novo} (Energizar/Juuken/Bisturi — LB p. 86).` };
  return { ok: true, duracao, nivelUsado: nivel,
    acaoManter: duracao === "concentracao" ? "padrao"
      : duracao === "sustentada" ? "parcial" : "livre",
    difQuebra: duracao === "concentracao" ? 9 + 2 * nivel : null,
    desativaSeIncapaz: duracao !== "continua", fonte: "LB p. 88–89",
    linhas: [duracao === "concentracao"
      ? `Concentração Nv ${nivel}: manter = ação padrão/turno; distração/dano exige Concentração Dif ${9 + 2 * nivel} (9+2×nível); não ataca/conjura/sustenta outra concentrado (LB p. 88).`
      : duracao === "sustentada"
      ? "Sustentada: manter = ação parcial/turno; desativa se ficar incapaz de agir (LB p. 88)."
      : "Contínua: dura a cena/turnos fixos sem esforço; desativa voluntário/inconsciente (LB p. 88)."] };
}
export function estadoConcentracaoInicial(plano) {
  const p = obj(plano);
  return { ativa: p.ok === true, duracao: txt(p.duracao) ?? "",
    nivelUsado: nn(p.nivelUsado, 10), difQuebra: p.difQuebra ?? null,
    acaoManter: txt(p.acaoManter) ?? "", turnosMantidos: 0 };
}
export function transicaoConcentracao(estado, evento = {}) {
  const e = { ...obj(estado) }, ev = obj(evento);
  if (!e.ativa) return e;
  if (ev.tipo === "manter") e.turnosMantidos = nn(e.turnosMantidos, 999) + 1;
  else if (ev.tipo === "encerrar" || ev.tipo === "incapaz") e.ativa = false;
  else if (e.duracao === "concentracao"
    && (ev.tipo === "dano" || ev.tipo === "distracao") && ev.sucesso !== true)
    e.ativa = false;
  return e;
}

/** Lutar às Cegas Nv2 (GAS p.27): Prontidão × Furtividade do furtivo. */
export function planoLutarAsCegasNv2(o = {}) {
  const ctx = obj(o);
  if (nn(ctx.nivel, 9) < 2 || nn(ctx.prontidao, 99) < 11)
    return { ok: false, fonte: "GAS p. 27",
      motivo: "Lutar às Cegas Nível 2 exige comprar de novo com Prontidão 11 (GAS p. 27)." };
  const venceu = ctx.totalProntidao != null && ctx.totalFurtividade != null
    ? dec(ctx.totalProntidao) >= dec(ctx.totalFurtividade) : null;
  return { ok: true, acao: "livre", teste: "Prontidão × Furtividade",
    furtivoAnulado: venceu === true, desprevenido: venceu === true ? false : null,
    defesasRecuperadas: venceu === true, localizaAtacante: venceu === true,
    fonte: "GAS p. 27",
    linhas: ["Ao ser alvo de Ataque Furtivo: ação livre, Prontidão contra a Furtividade do atacante; vencendo, vira ataque normal, sem desprevenido, com defesas e posição exata do atacante (GAS p. 27). Furtivo em si continua da mesa."] };
}

/** Estado no alvo dos efeitos Ninpou novos: turno/limpar/retirar. */
export function transicaoEfeitoNinpouNovo(estado, evento = {}) {
  const e = { ...obj(estado) }, ev = obj(evento);
  e.danoNesteTurno = 0;
  if (e.encerrado) return e;
  if (ev.tipo === "limpar" || ev.tipo === "retirar") {
    e.encerrado = true; e.turnosRestantes = 0; return e;
  }
  if (ev.tipo === "turno") {
    if (e.efeitoId === "danoContinuo") e.danoNesteTurno = nn(e.danoFixoPorTurno, 99);
    if (typeof e.turnosRestantes === "number") {
      e.turnosRestantes = Math.max(0, e.turnosRestantes - 1);
      if (e.turnosRestantes === 0) e.encerrado = true;
    }
  }
  return e;
}

/** Armadilha do Domínio Mecânico (GAS p.35–36); Ninjutsu no Wana padrão. */
export function planoArmadilhaMecanico(o = {}) {
  const ctx = obj(o), mec = nn(ctx.mecanismo, 99), dist = pos(ctx.distanciaM);
  if (mec < 10) return { ok: false, fonte: "GAS p. 35–36",
    motivo: "Domínio Mecânico exige Mecanismo 10 + Engenheiro (GAS p. 35–36)." };
  if (dist > 5) return { ok: false, fonte: "GAS p. 35–36",
    motivo: "Armadilha em combate posiciona até 5 m de si (GAS p. 35–36)." };
  return { ok: true, acao: "padrao", projeteisOuTarjas: mec,
    distanciaM: dist, raioAtivacaoM: 5, ativaEmQuemJaDentro: false,
    ninjutsuNoWanaAcao: "padrao", fonte: "GAS p. 35–36",
    linhas: [`Armadilha shinobi: ação padrão (em vez de 10 min), ${mec} projéteis/tarjas (= Mecanismo), posicionada a ${dist} m (máx. 5), ativa por alvo em raio de 5 m — não ativa em quem já estava dentro; Ninjutsu no Wana também vira ação padrão (GAS p. 35–36). Efeito/detalhe da armadilha: mesa.`] };
}

/** Ryousei: estado de recarga/simbiose por fonte (decisão 20):
 * GAS pp.20–21 × LB p.241 (até 2, teto nível, recarga 3). */
export function estadoRyouseiInicial(o = {}) {
  const ctx = obj(o);
  if (ctx.fonte === "lb") {
    const sen = nn(ctx.nivelSenjutsu, 10);
    return { ativa: true, nivelSenjutsu: sen, fonteSenjutsu: "lb",
      criaturas: Math.max(1, Math.min(2, nn(ctx.criaturas, 9) || 1)),
      chakraSenjutsuMax: sen, recargaTurnos: 3,
      recargaAcao: "nao-consta",
      turnosDesdeRecarga: 0, recargaDevida: false,
      fonte: "LB p. 241" };
  }
  const sen = nn(ctx.nivelSenjutsu, 3);
  const maior = Math.max(nn(ctx.vigor, 99), nn(ctx.espirito, 99));
  return { ativa: true, nivelSenjutsu: sen,
    criaturas: Math.max(1, Math.min(sen >= 2 ? 2 : 1, nn(ctx.criaturas, 9) || 1)),
    chakraSenjutsuMax: Math.ceil(maior / 2),
    recargaTurnos: sen >= 2 ? 3 : 4,
    recargaAcao: sen >= 3 ? "livre" : sen >= 2 ? "movimento" : "padrao",
    turnosDesdeRecarga: 0, recargaDevida: false, fonte: "GAS p. 20–21" };
}
export function transicaoRyousei(estado, evento = {}) {
  const e = { ...obj(estado) }, ev = obj(evento);
  if (!e.ativa) return e;
  if (ev.tipo === "turno") {
    e.turnosDesdeRecarga = nn(e.turnosDesdeRecarga, 999) + 1;
    e.recargaDevida = e.turnosDesdeRecarga >= nn(e.recargaTurnos, 99);
  } else if (ev.tipo === "recarregar") {
    e.turnosDesdeRecarga = 0; e.recargaDevida = false;
  } else if (ev.tipo === "vitCriaturaZero") {
    const vivas = nn(ev.criaturasVivas, 9);
    // GAS Nv3 com 2: só desfaz se ambas zerarem. LB: qualquer
    // uma a zero desfaz e cancela o Modo Eremita (p.241).
    if (e.fonteSenjutsu === "lb"
      || !(e.nivelSenjutsu >= 3 && e.criaturas >= 2 && vivas >= 1)) e.ativa = false;
    else e.criaturas = vivas;
  } else if (ev.tipo === "encerrar") e.ativa = false;
  return e;
}

/** Controles restritos LB: escolha estruturada, sem inventar custo. */
const CONTROLES_RESTRITOS = {
  hachimonTonkou: { nome: "Hachimon Tonkou", fonte: "LB p. 202–205",
    escolha: "portão aberto (1–9)", maxEscolhas: 1,
    nota: "Portões custam pelo efeito de cada portão; controle só guarda o portão escolhido." },
  hibonNinpou: { nome: "Hibon Ninpou", fonte: "LB p. 212",
    escolha: "2 de Dano/Dureza/Dif (fixa, decisão Ricardo)", maxEscolhas: 2,
    opcoes: ["dano", "dureza", "dif"] },
  versatilidade: { nome: "Versatilidade", fonte: "LB p. 242",
    escolha: "poderes versáteis", maxEscolhas: 2,
    nota: "Escolhe os poderes versáteis do container; efeitos/custos são dos poderes escolhidos." },
  kikaiNinpou: { nome: "Kikai Ninpou", fonte: "LB p. 147–148",
    escolha: "efeitos Kikai do container", maxEscolhas: null },
  baikaNinpou: { nome: "Baika Ninpou", fonte: "LB p. 151",
    escolha: "tamanho Baika", maxEscolhas: 1 },
  sanshokuNoGanyaku: { nome: "Sanshoku no Gan'yaku", fonte: "LB p. 155",
    escolha: "cor da pílula (Verde/Amarelo/Vermelho)", maxEscolhas: 1,
    opcoes: ["verde", "amarelo", "vermelho"] },
  espadaChakraBranco: { nome: "Espada de Chakra Branco", fonte: "LB p. 156",
    escolha: "item equipado", maxEscolhas: 1 },
  juuken: { nome: "Juuken", fonte: "LB p. 159",
    escolha: "efeitos Juuken do container", maxEscolhas: null },
  shikakyu: { nome: "Shikakyu", fonte: "LB p. 165",
    escolha: "efeitos Shikakyu do container", maxEscolhas: null },
  mokuton: { nome: "Mokuton", fonte: "LB p. 175–176",
    escolha: "efeitos Mokuton do container", maxEscolhas: null }
};
export function planoControleRestrito(id, o = {}) {
  const ctx = obj(o), c = pp(CONTROLES_RESTRITOS, txt(id) ?? "");
  if (!c) return { ok: false, id: txt(id),
    motivo: `Controle restrito sem escolha catalogada: ${tx(id)}.` };
  const escolhas = listaOu(ctx.escolhas).map((e) => txt(e) ?? "").filter(Boolean);
  if (c.maxEscolhas != null && escolhas.length > c.maxEscolhas)
    return { ok: false, id, fonte: c.fonte,
      motivo: `${c.nome}: no máximo ${c.maxEscolhas} escolha(s) — ${c.escolha} (${c.fonte}).` };
  if (c.opcoes && escolhas.some((e) => !c.opcoes.includes(e)))
    return { ok: false, id, fonte: c.fonte,
      motivo: `${c.nome}: escolha fora de ${c.opcoes.join("/")} (${c.fonte}).` };
  return { ok: true, id, nome: c.nome, escolha: c.escolha,
    maxEscolhas: c.maxEscolhas, escolhas, custoChakra: null, fonte: c.fonte,
    linhas: [`${c.nome}: escolher ${c.escolha}${escolhas.length ? ` — escolhido: ${escolhas.join(", ")}` : ""} (${c.fonte}).${c.nota ? " " + c.nota : " Custo/efeito são do efeito escolhido, não do controle."}`] };
}

/** v3.77.357 lote C — planos puros dos descritores sem leitor no
 * executor (documents/HUD são de outros lotes; aqui a conta
 * fechada testável, sem inventar número). */
/** Trabalho Duro (LB p. 83–84): leitor da flag guardada — só a
 * opção/valor do livro vale; flag forjada não soma. */
export function planoTrabalhoDuroAtivo(flag) {
  const f = obj(flag);
  const plano = planoTecnicaAptidao("trabalhoDuro", { opcao: txt(f.opcao) ?? "" });
  if (!plano.ok || plano.modificador.seletor !== f.seletor
    || plano.modificador.valor !== f.valor)
    return { ok: false, modificador: null,
      motivo: "Trabalho Duro: bonificação guardada fora do livro (LB p. 83–84)." };
  return { ok: true, modificador: plano.modificador, fonte: plano.fonte,
    linhas: [`Trabalho Duro: ${plano.modificador.seletor} +${plano.modificador.valor} até o início do próximo turno (LB p. 83–84).`] };
}
/** Seguir Sombra (LB p. 71): após Arremessar e acelerado, parcial
 * p/ alcançar + padrão extra (sem manobras, exceto Múltiplo/
 * Progressivo). Posição no mapa continua do jogador. */
export function planoSeguirSombra(o = {}) {
  const c = obj(o);
  if (c.acelerado !== true || c.arremessou !== true)
    return { ok: false, fonte: "LB p. 71",
      motivo: "Seguir Sombra exige estar acelerado e ter Arremessado (LB p. 71)." };
  return { ok: true, alcancar: "parcial", acaoExtra: "padrao",
    manobrasNoExtra: ["ataqueMultiplo", "ataqueProgressivo"],
    fonte: "LB p. 71",
    linhas: ["Seguir Sombra: ação parcial para alcançar o alvo do Arremessar + ação padrão extra; no extra, sem manobras exceto Ataque Múltiplo/Progressivo (LB p. 71)."] };
}
/** Senninka (H1 p. 80–81): totais dos bônus ativos; Força +4 não
 * acumula com Dano Base +2 (vale a Força, dano cai). */
export function totaisBonusSenninka(ativos = []) {
  const lista = listaOu(ativos).filter((x) => typeof x === "string");
  const tem = (id) => lista.includes(id);
  return { forca: tem("forca") ? 4 : 0,
    danoBase: tem("danoBase") && !tem("forca") ? 2 : 0,
    precisaoAtaque: tem("precisaoAtaque") ? 1 : 0,
    precisaoDefesa: tem("precisaoDefesa") ? 1 : 0,
    difResistencia: tem("dificuldadeTecnica") ? 1 : 0,
    durezaCorpo: tem("durezaCorpo") ? 1 : 0,
    acelerado: tem("acelerado"), fonte: "H1 p. 80–81" };
}
/** Izanagi/Izanami (H2 p. 12–13, só PdM): selamento do olho —
 * Izanagi ao esgotar os usos da cena, Izanami ao concluir a
 * gravação; ofuscado permanente continua da mesa. */
export function planoSelamentoOlho(tecnicaId, o = {}) {
  const c = obj(o);
  if (tecnicaId === "izanagi")
    return { selado: nn(c.usosRestantes, 99) <= 0 && c.usosRestantes != null,
      fonte: "H2 p. 12–13",
      linhas: ["Izanagi: ao esgotar os usos da cena, o olho é selado (H2 p. 12–13)."] };
  if (tecnicaId === "izanami")
    return { selado: c.gravacaoConcluida === true, fonte: "H2 p. 13",
      linhas: ["Izanami: concluída a gravação, o olho é selado (H2 p. 13)."] };
  return { selado: false, fonte: "H2 p. 12–13", linhas: [] };
}
/** Especialista × Maestria (LB p. 58–60): +1 de precisão, não
 * acumulam entre si. */
export function bonusPrecisaoEspecialistaMaestria(o = {}) {
  const c = obj(o);
  return c.especialista === true || c.maestria === true ? 1 : 0;
}
/** Corpo Esguio (GAS p. 23–30): sair de agarrado/algemas/cordas
 * com ação parcial e +2 no teste. */
export function planoCorpoEsguioEscape(o = {}) {
  const c = obj(o);
  const contextos = ["agarrado", "algemas", "cordas", "algemar"];
  if (c.tem !== true || !contextos.includes(txt(c.contexto) ?? ""))
    return { ok: false, bonus: 0, fonte: "GAS p. 23–30",
      motivo: "Corpo Esguio: +2 só p/ sair de agarrado, algemas ou cordas (GAS p. 23–30)." };
  return { ok: true, bonus: 2, acao: "parcial", fonte: "GAS p. 23–30",
    linhas: ["Corpo Esguio: ação parcial no próprio turno, +2 no teste p/ sair (GAS p. 23–30)."] };
}
/** Furtividade (LB p. 41–42) + Furtividade Ágil (GAS p. 40):
 * parado/lento (metade) 0; normal −4 (Ágil 0); corrida/investida
 * −16 (Ágil −1). Modo fora disso não consta (penalidade null). */
export function planoFurtividadeAgil(o = {}) {
  const c = obj(o);
  const modo = txt(c.modo) ?? "";
  const tem = c.tem === true;
  const penalidade = ["parado", "lento"].includes(modo) ? 0
    : modo === "normal" ? (tem ? 0 : -4)
    : ["corrida", "investida"].includes(modo) ? (tem ? -1 : -16)
    : null;
  return { ok: penalidade !== null, penalidade, modo, tem,
    fonte: tem ? "GAS p. 40" : "LB p. 41–42",
    linhas: [penalidade === null
      ? "Furtividade: modo de deslocamento não consta (LB p. 41–42; GAS p. 40)."
      : `Furtividade${tem ? " Ágil" : ""}: deslocamento ${modo} com penalidade ${penalidade} (${tem ? "GAS p. 40" : "LB p. 41–42"}).`] };
}

/** Ataque em Movimento (LB p. 61–62): divide o deslocamento antes/
 * depois do ataque sem passar do máximo; sem oportuno do atacado;
 * não com Investida; CC exige alvo a mais de 1 m; com Ataque
 * Múltiplo move-se entre ataques, máx. 2 movimentos na rodada.
 * Deslocamento é do jogador — plano só valida a consequência. */
export function planoAtaqueEmMovimento(o = {}) {
  const c = obj(o);
  const max = pos(c.deslocamentoMax);
  const antes = pos(c.antes), depois = pos(c.depois);
  const total = antes + depois;
  const invalido = [c.deslocamentoMax, c.antes, c.depois]
    .some((v) => typeof v !== "number" || !Number.isFinite(v) || v < 0);
  const motivo = c.tem !== true ? "sem a aptidão Ataque em Movimento (LB p. 61–62)"
    : invalido ? "distâncias inválidas (número finito ≥ 0)"
    : sim(c.investida) ? "não vale com a manobra Investida (LB p. 62)"
    : !(max > 0) || total > max ? `total ${total} m passa do deslocamento máximo ${max} m (LB p. 61)`
    : txt(c.tipoAtaque) === "cc" && !(dec(c.distanciaAlvo, NaN) > 1)
      ? "corpo-a-corpo exige alvo a mais de 1 m (LB p. 62)"
    : sim(c.ataqueMultiplo) && nn(c.movimentosRodada) >= 2
      ? "com Ataque Múltiplo, no máximo 2 movimentos na rodada (LB p. 62)"
    : null;
  return { ok: !motivo, motivo, antes, depois, total,
    deslocamentoMax: max, oportunoDoAtacado: false, fonte: "LB p. 61–62",
    linhas: [motivo ? `Ataque em Movimento: ${motivo}.`
      : `Ataque em Movimento: ${antes} m antes + ${depois} m depois = ${total} m (máx. ${max} m), sem ataque oportuno do inimigo atacado ao passar por ele (LB p. 61–62).`] };
}

/** Retirada Rápida (GAS p. 28–29, revisão que prevalece; LB
 * p. 61–62): parcial+movimento foge sem oportuno; +10 m só 1×/cena
 * (o uso repete). Atirador Ágil (GAS p. 15): empunhando arma de
 * fogo, só ação de movimento — parcial mantida. */
export function planoRetiradaRapida(o = {}) {
  const c = obj(o);
  const base = pos(c.deslocamentoBase);
  const bonus = c.bonusUsadoCena === true ? 0 : 10;
  const parcialMantida = c.atiradorAgil === true
    && c.armaFogoEmpunhada === true;
  const motivo = c.tem !== true ? "sem a aptidão Retirada Rápida (GAS p. 28–29)" : null;
  return { ok: !motivo, motivo, bonusDeslocamento: motivo ? 0 : bonus,
    deslocamentoBase: base,
    deslocamentoTotal: base + (motivo ? 0 : bonus),
    acaoParcialMantida: !motivo && parcialMantida,
    oportuno: false, fonte: "GAS p. 28–29",
    linhas: [motivo ? `Retirada Rápida: ${motivo}.`
      : `Retirada Rápida: foge do corpo-a-corpo sem provocar ataques oportunos${parcialMantida ? " usando só a ação de movimento (Atirador Ágil, GAS p. 15) — ação parcial mantida" : " usando a ação parcial junto com a de movimento"}; deslocamento ${base} m${bonus ? ` + 10 m (1×/cena) = ${base + bonus} m` : " (bônus de +10 m já usado nesta cena)"} (GAS p. 28–29).`] };
}

/** Controle Perfeito Nv 2 (LB p. 244): Int 12, comprar de novo →
 * +Int no total de chakra. Nv 1/sem Int 12: 0. */
export function bonusChakraControlePerfeito(o = {}) {
  const c = obj(o);
  return nn(c.nivel) >= 2 && nn(c.inteligencia) >= 12
    ? nn(c.inteligencia) : 0;
}

/** Gates de compra lote A — só aviso honesto (mestre administra;
 * nunca bloqueio inventado). Fabricação/tempo/economia fora. */
export function gateTalentoNatural(o = {}) {
  const c = obj(o);
  const ok = Math.max(nn(c.inteligencia), nn(c.espirito)) >= 6
    && c.efeitoExclusivoElemento !== true;
  return { ok, efeitosGratuitos: ok ? 1 : 0, incluiEvolucoes: ok,
    fonte: "LB p. 243",
    aviso: ok ? "" : "Talento Natural exige Inteligência ou Espírito 6 e efeito não exclusivo de elemento, de poder versátil ou Hibon Ninpou (LB p. 243)." };
}
export function gateTecnicaAvancada(o = {}) {
  const compras = nn(obj(o).compras);
  return { ok: compras >= 1, aptidoesTecnicaGratis: 2 * compras,
    exigePreRequisitosDasRecebidas: true, fonte: "LB p. 243",
    aviso: compras ? "" : "Técnica Avançada concede 2 aptidões de técnica, atendendo aos requisitos delas (LB p. 243, p. 72)." };
}
export function gateAprendizagemRapida(o = {}) {
  const c = obj(o);
  const compras = nn(c.compras), versatilidades = nn(c.versatilidades);
  const vagas = 1 + compras;
  const ok = versatilidades <= vagas
    && (compras === 0 || nn(c.nivelVersatilidade) >= 5);
  return { ok, vagasVersatilidade: vagas, fonte: "LB p. 243",
    aviso: ok ? "" : `Aprendizagem Rápida exige Versatilidade 5 e libera 1 compra extra de Versatilidade por compra (LB p. 243): ${versatilidades} Versatilidade(s) p/ ${vagas} vaga(s).` };
}
export function gateCorpoDeFios(o = {}) {
  const c = obj(o);
  const nivel = nn(c.nivel), ocultismo = nn(c.ocultismo);
  const pode = nivel >= 1 && ocultismo >= 2;
  const nivel2 = nivel >= 2 && ocultismo >= 10;
  return { ok: pode && (nivel < 2 || nivel2), podeComprarJiongu: pode,
    podeMembrosEsticaveis: pode, nivel2,
    tempoEspacoCoracao: nivel2 ? "1 rodada completa" : "1 cena + 1 hora",
    fonte: "H2 p. 57–58",
    aviso: pode && (nivel < 2 || nivel2) ? ""
      : "Corpo de Fios exige Ocultismo 2 (Nv 2: Ocultismo 10) e libera comprar/evoluir Jiongu e Membros Esticáveis (H2 p. 57–58)." };
}
export function gateQuimico(o = {}) {
  const c = obj(o);
  const ok = c.temQuimico === true
    ? nn(c.inteligencia) >= 6
    : nn(c.veneficioPontos) === 0;
  return { ok, fonte: "GAS p. 41; LB p. 76",
    aviso: ok ? "" : c.temQuimico === true
      ? "Químico exige Inteligência 6 (revisão GAS p. 41; LB p. 76 pedia 8)."
      : "Venefício é [x][x]: comprar/evoluir exige a aptidão Químico (GAS p. 41; LB p. 76). Fabricação de veneno é da mesa." };
}
export function gateEngenheiro(o = {}) {
  const c = obj(o);
  const uso = txt(c.uso) ?? "";
  const tem = c.temEngenheiro === true;
  const ok = uso === "desarmar" || tem;
  return { ok, fonte: "LB p. 75",
    parametro: uso === "mecanismoNinpou" && tem ? nn(c.mecanismos) : null,
    aviso: ok ? "" : "Engenheiro libera criar armadilhas/dispositivos com Mecanismos e usar mecanismos no Ninpou (Mecanismo substitui o Espírito); sem ele, só desarmar (LB p. 75). Fabricação é da mesa." };
}
/** Sustentada/concentração/contínua do descritor (LB p. 88–89):
 * estado puro inicial; quem guarda/transiciona é o executor. */
export function estadoSustentadoDescritor(descritorOuId, nivelUsado = 1) {
  const d = typeof descritorOuId === "string"
    ? descritorPorSnsId(descritorOuId) : descritorOuId;
  const texto = (txt(d?.duracao) ?? "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const duracao = texto.includes("concentracao") ? "concentracao"
    : texto.includes("sustentada") ? "sustentada"
    : texto.includes("continua") ? "continua" : null;
  if (!duracao) return null;
  const plano = planoConcentracaoPoder({ duracao, nivelUsado });
  return plano.ok ? { ...estadoConcentracaoInicial(plano),
    snsId: txt(d?.snsId), linhas: plano.linhas } : null;
}

/** Ritual de Conexão (H2 p. 44-45): dados 13 obtém sangue com
 * dano grau 3 e sem sangramento; margem de crítico 13 obtém
 * sangue com 12. Sangue por sangramento normal é da mesa. */
export function planoSangueRitualConexao(o = {}) {
  const c = obj(o), dados = nn(c.dados), margem = nn(c.criticoMin, 15);
  const sangue = dados === 13 || (margem <= 13 && dados === 12);
  return { sangue, grau: sangue ? 3 : null,
    sangramento: sangue ? false : null, fonte: "H2 p. 44-45",
    linhas: sangue
      ? ["Ritual de Conexão: sangue obtido na ponta da arma, dano grau 3, sem sangramento (H2 p. 44-45)."]
      : ["Ritual de Conexão: sem sangue por esta regra (dados 13; margem 13 com 12 — H2 p. 44-45)."] };
}
/** Clone Zetsu — Clone Reserva (H2 p. 134): Vigor 12, mantém
 * clone permanente pagando 3 de Vitalidade e 5 de chakra, que
 * ficam no Reserva até ele assumir/retornar. */
export function planoCloneReservaZetsu(o = {}) {
  const c = obj(o);
  if (nn(c.vigor) < 12)
    return { ok: false, fonte: "H2 p. 134",
      motivo: "Clone Reserva exige Vigor 12 (H2 p. 134)." };
  const acao = ["manter", "assumir", "retornar"].includes(c.acao)
    ? c.acao : "manter";
  const devolve = acao !== "manter";
  return { ok: true, acao, custoVitalidade: devolve ? 0 : 3,
    custoChakra: devolve ? 0 : 5,
    reembolsoVitalidade: devolve ? 3 : 0,
    reembolsoChakra: devolve ? 5 : 0,
    fonte: "H2 p. 134",
    linhas: [devolve
      ? `Clone Reserva ${acao === "assumir" ? "assume o posto de principal" : "retorna aos ativos"}: 3 de Vitalidade e 5 de chakra permanentes são recuperados (H2 p. 134).`
      : "Clone Reserva: 3 de Vitalidade e 5 de chakra ficam no clone reserva até ele assumir o posto de principal ou retornar (H2 p. 134)."] };
}

/** Gates de compra H2 (onda 2): numero/limite fechados do
 * livro; compra em si e da ficha/mestre (so aviso, sem bloquear
 * arrastar item) — mesmo padrao dos gates do lote A. */
export function gateMestreDeManobras(o = {}) {
  const compras = nn(obj(o).compras);
  const ok = compras >= 1 && compras <= 3;
  return { ok, compras, aptidoesManobra: 2 * Math.min(3, compras),
    fonte: "H2 p. 23-24",
    aviso: ok
      ? `Mestre de Manobras: ${2 * compras} aptidoes de manobra a escolha, so armado; Destreza preenche pre-requisito de atributo das manobras (H2 p. 23-24).`
      : "Mestre de Manobras pode ser comprada ate 3 vezes, manobras diferentes (H2 p. 23-24)." };
}
export function gateArteDeCombate(o = {}) {
  const c = obj(o), ok = nn(c.arte) >= 2;
  return { ok, fonte: "H2 p. 24",
    gratis: ok ? ["peritoArte", "periciaInataArte"] : [],
    aviso: ok
      ? "Arte de Combate: Perito: Arte e Pericia Inata: Arte gratuitas (somam/ofertam no motor); dobro de Ryos no Sustento e economia, fora (H2 p. 24)."
      : "Arte de Combate exige Arte 2 (H2 p. 24)." };
}
export function gateCombatenteSadico(o = {}) {
  const c = obj(o), compras = nn(c.compras), ocultismo = nn(c.ocultismo);
  const ok = compras >= 1 && compras <= 2
    && (compras === 1 ? ocultismo >= 12 : ocultismo >= 16);
  return { ok, compras, tecnicas: Math.min(2, compras),
    fonte: "H2 p. 45",
    aviso: ok
      ? `Combatente Sadico: ${compras === 2 ? "Bastiao Insano e Avanco Ofensivo" : "uma tecnica entre Bastiao Insano e Avanco Ofensivo"} (H2 p. 45).`
      : "Combatente Sadico: 1a compra Ocultismo 12; 2a compra (outra tecnica) Ocultismo 16 (H2 p. 45)." };
}
export function gateDuplaLinhagem(o = {}) {
  const c = obj(o);
  const maior = Math.max(nn(c.futton), nn(c.youton));
  const ok = nn(c.espirito) >= 10 && maior >= 5;
  return { ok, nivelCompartilhado: maior, fonte: "H2 p. 109-110",
    gratis: ok ? { outroRestrito: 1, elementalBasico: 1 }
      : { outroRestrito: 0, elementalBasico: 0 },
    aviso: ok
      ? `Dupla Linhagem: 1o nivel gratis no outro poder restrito e no elemental basico faltante; efeitos compartilhados no nivel maior (${maior}), exclusivos nao trocam (H2 p. 109-110).`
      : "Dupla Linhagem exige Espirito 10 e Futton ou Youton 5 (H2 p. 109-110)." };
}
export function gateRinbo(o = {}) {
  const c = obj(o), nivel = nn(c.nivel) >= 2 ? 2 : 1;
  return { ok: true, nivel, perdeReanimacao: true,
    custoChakra: 0, // sombra sem custo, so 1x/cena (decisao Ricardo 2026-12-26; H2 p.119-120)
    sombrasMax: nivel >= 2 ? 4 : 1,
    alcanceMetros: nivel >= 2 ? 5 : 2,
    fonte: "H2 p. 119-120",
    aviso: c.temReanimacao === true
      ? "Rinbo: ao comprar, perde a Reanimacao do Caminho Externo para sempre e corpos reanimados saem do controle; sombra sem custo, criar 1x/cena (H2 p. 119-120)."
      : "Rinbo: sombra sem custo, criar 1x/cena; PdM Importante recomendado (H2 p. 119-120)." };
}

/** R24 — Tensai/Versatilidade (LB pp.241–247): planos puros.
 * GAS não revisa o Tensai; só dá acesso via Genialidade
 * (GAS pp.99–108). Executor/cena seguem mesa onde o livro
 * não fecha fluxo. */
const PODERES_VERSATEIS = ["ninpou", "suiton", "katon", "doton",
  "fuuton", "raiton", "fuuinjutsu"];
export function planoVersatilidade(o = {}) {
  const c = obj(o), nivel = nn(c.nivel, 10);
  const poderes = listaOu(c.poderes).map((p) => txt(p)).filter(Boolean);
  const escolhas = listaOu(c.escolhas).map((p) => txt(p)).filter(Boolean);
  const listaOk = poderes.length === 2
    && new Set(poderes).size === 2
    && poderes.every((p) => PODERES_VERSATEIS.includes(p));
  // Nv1: efeitos de ambos; do Nv2 em diante, 1 escolha/nível,
  // máx. 2 seguidas no mesmo poder (LB p.242).
  let seguidasOk = escolhas.length <= Math.max(0, nivel - 1)
    && escolhas.every((p) => poderes.includes(p));
  for (let i = 2; seguidasOk && i < escolhas.length; i++)
    if (escolhas[i] === escolhas[i - 1] && escolhas[i] === escolhas[i - 2])
      seguidasOk = false;
  const usado = Math.min(nivel, nn(c.nivelUsado) || nivel);
  const ok = nivel >= 1 && listaOk && seguidasOk;
  return { ok, fonte: "LB pp.242–243", poderes, nivel,
    efeitosNivel1: "ambos", maxEscolhasSeguidas: 2,
    // Parâmetro/custo usam o nível da Versatilidade (p.242–243;
    // custo geral = nível usado, LB p.86).
    nivelParametro: nivel, nivelUsado: usado, custoChakra: usado,
    beneficiosValemParaAmbos: true, // ex.: Maestria (p.243)
    preRequisitoCompra: nivel, // nível serve p/ os versáteis (p.243)
    contaAfinidadeElemental: false, // p.243 (3º elemento; 4º Esp 10)
    cloneVerdadeiroUsa: true, cloneRecebeEspeciais: false, // p.243
    fuuinjutsuVersatil: poderes.includes("fuuinjutsu")
      ? "tecnicas-nos-niveis-escolhidos" : null, // p.243
    aviso: ok ? "" : "Versatilidade: 2 poderes diferentes da lista Ninpou/Suiton/Katon/Doton/Fuuton/Raiton/Fuuinjutsu, Nv1 efeitos de ambos e máx. 2 escolhas seguidas no mesmo poder (LB p.242)." };
}
export function gateEspeciaisTensai(o = {}) {
  const especiais = [...new Set(listaOu(obj(o).especiais)
    .map((p) => txt(p)).filter(Boolean))];
  const ok = especiais.length <= 2; // Nv2 não conta (LB p.244)
  return { ok, especiais, maxEspeciais: 2, nivel2Conta: false,
    fonte: "LB p.244",
    aviso: ok ? "" : "Tensai: até 2 Aptidões Especiais diferentes; o nível 2 não conta no limite (LB p.244)." };
}
export function planoCapacidadeTensai(o = {}) {
  const c = obj(o), nivel = nn(c.nivel) >= 2 ? 2 : 1;
  const ok = nn(c.espirito) >= (nivel === 2 ? 12 : 8);
  return { ok, nivel, fonte: "LB p.244",
    // +1 dano base Ninpou/elementos (incl. Versatilidade/Hibon),
    // cumulativo; não afeta exclusivos de elemento.
    bonusDanoBase: ok && !sim(c.exclusivoElemento) ? 1 : 0,
    cumulativo: true,
    metaAcao: nivel === 2 && ok ? "parcial" : null,
    maxMetaSimultaneas: nivel === 2 ? 1 : null,
    metaEmTecnicaCompleta: nivel === 2 ? false : null,
    aviso: ok ? "" : `Capacidade Nv${nivel} exige Espírito ${nivel === 2 ? 12 : 8} (LB p.244).` };
}
export function planoInstintoDeBatalha(o = {}) {
  const c = obj(o), nivel = nn(c.nivel) >= 2 ? 2 : 1;
  const atributo = Math.max(nn(c.destreza), nn(c.agilidade));
  const ok = atributo >= (nivel === 2 ? 12 : 8);
  const bases = listaOu(c.bases).map((b) => nn(b));
  return { ok, nivel, fonte: "LB p.244",
    // +1 na base de 1 Habilidade; vedado se alguma base for 5
    // (antes ou depois do ponto extra).
    bonusBase: ok && !bases.some((b) => b >= 5) ? 1 : 0,
    tetoPenalidade: nivel === 2 && ok ? -2 : -3, // p.244; geral p.251
    aviso: ok ? "" : `Instinto de Batalha Nv${nivel} exige Destreza ou Agilidade ${nivel === 2 ? 12 : 8} (LB p.244).` };
}
const TAMANHO_HIRAISHIN = { pequeno: 1, medio: 3, grande: 5,
  enorme: 7, imenso: 9, colossal: 11 }; // LB p.246
export function planoDeusDoTrovao(o = {}) {
  const c = obj(o), nivel = nn(c.nivel) >= 2 ? 2 : 1;
  const operacao = txt(c.operacao) ?? "teletransporte";
  if (operacao === "anularSelo") { // LB p.245
    const ok = nn(c.fuuinjutsu) >= 8;
    return { ok, operacao, acao: "parcial", custoChakra: ok ? 1 : null,
      fonte: "LB p.245",
      aviso: ok ? "" : "Anular jutsu-shiki exige Fuuinjutsu 8, ação parcial e 1 de chakra (LB p.245)." };
  }
  const ok = nn(c.fuuinjutsu) >= 8
    && nn(c.inteligencia) >= (nivel === 2 ? 18 : 14); // p.244
  const base = { ok, nivel, operacao, fonte: "LB pp.244–246",
    aviso: ok ? "" : `Deus do Trovão Nv${nivel} exige Fuuinjutsu 8 e Inteligência ${nivel === 2 ? 18 : 14} (LB p.244).` };
  if (!ok) return base;
  if (operacao === "criarSelo") return { ...base, acao: "parcial",
    custoChakra: 1, tamanhoMinimoCm: 10, limiteSelos: null,
    duracao: c.superficie === "tarjaAvancada"
      ? "permanente" : "continua-cena",
    toqueAdversario: "padrao + teste CC toque desarmado" };
  if (operacao === "espalharKunais") return { ...base,
    ok: sim(c.saqueRapido), acao: "parcial", maxKunais: 8,
    areaDiametroM: 16, custoChakra: null, // não consta
    aviso: sim(c.saqueRapido) ? "" : "Espalhar kunais marcadas exige Saque Rápido (LB p.246)." };
  if (operacao === "desaparecer") return { ...base,
    defesa: txt(c.defesa), acoes: ["parcial", "movimento"],
    custoChakra: 2, reroll: "pior", // custo normal do Hiraishin
    vedadoCritico: true, vedadoFalhaCriticaAntecipar: true,
    mesmoSeErrou: true, imuneFintar: true,
    superAceleradoViraAcelerado: true };
  if (operacao === "seloFuga") return { ...base, maxSelosFuga: 2,
    acao: "completa", custoChakra: null }; // custo não consta p/ fuga
  const extra = TAMANHO_HIRAISHIN[txt(c.tamanho) ?? ""] ?? 0;
  return { ...base, acoes: ["parcial", "movimento"],
    custoChakra: 2 + extra, funcionaAgarrado: true,
    funcionaImpedido: true, funcionaArmaduraPesada: true,
    carregaTocando: true, objetoSozinho: false,
    tocarPessoaExigeCC: true };
}
export function planoHiraishinDorai(o = {}) {
  const c = obj(o);
  const ok = nn(c.inteligencia) >= 18 && nn(c.deusDoTrovaoNivel) >= 2
    && nn(c.distanciaSeloM) >= 200; // LB p.247
  const custo = typeof c.custoJutsuDefendido === "number"
    ? Math.max(0, nn(c.custoJutsuDefendido))
    : (TAMANHO_HIRAISHIN[txt(c.tamanho) ?? ""] ?? null);
  return { ok, acao: "completa", alcance: "pessoal",
    duracao: "instantanea", selosDeMao: false,
    custoChakra: ok ? custo : null, distanciaMinimaSeloM: 200,
    sucessoAutomatico: true, excecaoCritico: true,
    redirecionaAteBijuudama: true, fonte: "LB p.247",
    aviso: ok ? "" : "Hiraishin: Dörai exige Inteligência 18, Deus do Trovão Nv2 e selo a pelo menos 200m (LB p.247)." };
}

// R33 H1 pp.30-41 — exclusivas Ichibi→Gobi. Plano puro delegando
// helpers do config (número não copiado); parcial honesto: sem
// consumidor novo no executor (gancho Frente 1: botão Nekozume/
// Sangoshō/Vulcão do Jinchuuriki com pré-requisito do H1, não a
// versão GAS de não-Jinchuuriki).
export function planoBijuuExclusivasH1(o = {}) {
  const c = obj(o);
  const n = Math.max(1, Math.min(10, nn(c.nivel) || 1));
  const esp = Math.max(0, nn(c.espirito));
  return { nivel: n,
    // Sabaku (pp.31-34): alcance médio 10+2Esp, tamanho 2Esp,
    // criações dureza+2, sólidos contínua/cena, vantagem Katon,
    // desvantagem Suiton/Sakin, Fuuton+Doton grátis 1, restrição
    // de elemento; solo firme +movimento, alto mar impossível
    // sem Areia Especial (1 compartimento/nível, >3 penalidade).
    sabaku: { alcanceMetros: 10 + 2 * esp, tamanhoMetros: 2 * esp,
      durezaAdicional: 2, compartimentosAreiaEspecial: n,
      durezaArmadura: durezaArmaduraAreia(n),
      deslocamentoNuvem: 10 + n, custoAreiaSuspensa: 2,
      nuvemDurezaPadrao: true, vooIgualEspirit: true,
      elementosGratis: ["fuuton", "doton"] },
    // Nekozume (p.35): livre, contínua, segue Potência da Besta
    // (comum/Maior), corte, Crítico Aprimorado grátis c/ pré-req.
    nekozume: { nivelMin: 4, acao: "Livre", seguePotenciaBesta: true,
      tipoDano: "corte", criticoAprimoradoGratis: true },
    // Sangoshō (p.37): só Modo, padrão/toque/sem dano, lento+
    // debilitado cena, Força Dif 9+2x do 2º turno, corais
    // Absorção 1/dureza 2x; Nv6 impedido, Nv10 indefeso.
    sangoshou: { nivelMin: 4, modoExigido: "modo", acao: "Padrão",
      difEscape: difEscapeSangoshou(n), durezaCorais: durezaCorais(n),
      absorcaoCorais: 1, impedido: n >= 6, indefeso: n >= 10 },
    // Yonbi Youton (p.39) + Vulcão (p.40): Forma exigida, 6
    // círculos 10m, Meteoros LB p.108, Tremor Nv4 livre, 2 defesas.
    yonbiYouton: { alcanceMetros: alcanceYouton(esp),
      tamanhoMetros: tamanhoYouton(esp), danoAdicional: 2 },
    vulcao: { nivelMin: 10, acao: "Completa", formaExigida: true,
      circulos: 6, diametroCirculoMetros: 10, tremorNv4Livre: true },
    // Tsunoori (p.41): Forma+Nv8, custo 4, Atropelar, Dano de
    // Arma 6, Vigor Dif 2+CC p/ não derrubar.
    tsunoori: { nivelMin: 8, custoChakra: 4, danoArma: 6,
      difVigor: difTsunoori(nn(c.cc)), formaExigida: true },
    // R34 Gobi Futton (pp.42-43): Restrição de Uso (só Ebulição
    // com Manto/Modo/Forma); Armadura a Vapor p/ vapor.
    gobiFutton: { restricaoUso: true, ebulicaoExcecao: true,
      elementosPermitidos: ["futton", "suiton", "katon"],
      ebulicao: { nivelMin: 2, dif: difEbulicao(n),
        danoBase: danoBaseEbulicao(n), custoChakra: n },
      aceleracaoVapor: { nivelMin: 5, custoChakra: 3,
        bonusAgilidade: bonusAgiAceleracaoVapor(n) },
      forcaVapor: { nivelMin: 5, bonusForca: bonusForcaVapor(n),
        custoChakra: custoForcaVapor(n) } },
    // Rokubi (pp.43-46): bolhas +1 dano/+1 Dif, sem Domínio da
    // Água, Soprador sem selos; Bolha Flutuante Jinchuuriki
    // custo 2 (H1) x 3 GAS; Corrosão Forma, Hiruma Modo.
    rokubi: { tecnicasBolhas: { bonusDano: 1, bonusDifResistencia: 1,
        dominioDaAgua: false, selosDeMao: false },
      corrosao: { nivelMin: 8, formaExigida: true,
        diametroMetros: 4 * n, danoBase: danoCorrosaoLesma(n),
        duracaoTurnos: 3, hirumaModoDanoFixo: danoCorrosaoLesma(n) },
      bolhaFlutuante: { nivelMin: 7, custoChakra: 2,
        deslocamentoMetros: deslocamentoBolhaFlutuante(n),
        maxPessoas: 2 } },
    // Nanabi (pp.46-48).
    nanabi: { poDePrata: { nivelMin: 2, diametroMetros: 2 * n,
        difVigor: 8 + 2 * n, cegoTurnos: n >= 10 ? "cena" : 1 },
      redeDeFios: { nivelMin: 6, diametroMaxMetros: n,
        durezaFios: 2 * n, duracao: n >= 8 ? "sustentada" : "concentracao" },
      casulo: { nivelMin: 9, diametroMaxMetros: 2 * n,
        dureza: 6 + 2 * n, drenagemMetade: true } },
    // Hachibi (pp.48-50): Tornado = Onda área x2 (pré-req Nv10).
    hachibi: { tinta: { nivelMin: 2, nevoaNivel: 2 },
      caudaMorta: { nivelMin: 9, duracaoDias: 1, kawarimiExtra: true },
      tornado: { nivelMin: 10, formaExigida: true,
        multiplicadorArea: 2 },
      selamento: { nivelMin: 10, acao: "Completa" } },
    // Kyuubi (pp.50-52).
    kyuubi: { curaRaposa: { nivelMin: 2,
        multiplicadorRecuperacao: 2, sangramentoPorTurno: 1,
        frenesiMetadeAteControleTotal: true },
      modoKurama: { nivelMin: 10, acao: "Completa", custoChakra: 10,
        durezaCorpoAdicional: 2, durezaCorpoTotal: 3,
        bonusAgilidade: 2, bonusPotenciaMaior: 4,
        perdeMantoEModo: true } } };
}

// R35 H1 pp.53-54 — Jiton. O Jiton II (H2 p.63) substitui esta
// versao (nao usar as duas); plano registra o H1 e onde o H2
// diverge, delegando planoAreiaSelada (config). Parcial honesto:
// vertente nao e guardada na ficha (efeitos das duas vertentes
// coexistem no container, como Peso do Ouro/Marca de Ferro).
export function planoJitonH1(o = {}) {
  const c = obj(o);
  const n = Math.max(1, Math.min(10, nn(c.nivel) || 1));
  const esp = Math.max(0, nn(c.espirito));
  return { nivel: n, substituidoPorJitonII: true,
    vertentes: ["sakin", "satetsu"], areiaEspecialObrigatoria: true,
    elementosPermitidos: ["jiton", "fuuton", "doton"],
    fuutonDotonGratis: 1, canhaoNivel: "jiton",
    genialidade: { aptidoes: ["talentoNaturalNinpou",
      "tecnicaAvancada", "capacidade", "controlePerfeito",
      "instintoDeBatalha"], aptidoesEspeciaisMaximas: 1 },
    // H1 p.53: Satetsu sem Armadura/Terceiro Olho/Piramide; Sakin
    // sem Armadura/Areia Suspensa/Piramide, com Colisao de Ondas e
    // vantagem contra Sabaku. H2 pp.65/67: Sakin ganha Areia
    // Suspensa e vantagem Katon/desvantagem Suiton; Satetsu ganha
    // Imergir/Colisao/Areia Selada.
    sakin: { sabakuExcluidos: ["armaduraAreia", "piramide"],
      sabakuExcluidosH1: ["armaduraAreia", "areiaSuspensa", "piramide"],
      alcanceMetros: 10 + 2 * esp, tamanhoMaximoMetros: esp,
      durezaAdicional: 2, vantagemContra: ["katon", "sabaku"],
      desvantagemContra: ["suiton"] },
    satetsu: { sabakuExcluidos: ["armaduraAreia", "terceiroOlho",
      "piramide"], alcanceMetros: 10 + 2 * esp,
      tamanhoMaximoMetros: esp, danoAdicional: 1,
      vantagemContra: ["katon"], desvantagemContra: ["suiton"] },
    // Areia Selada Nv3 (H1 pp.53-54 = H2 pp.65-66): Int 6 +
    // Areia Especial, 1 rodada selar, liberar livre antes da
    // defesa, permanente, so a Areia Especial.
    areiaSelada: planoAreiaSelada(n, nn(c.areiaSeladaAtual)),
    // Projetil Venenoso Nv5 Satetsu (H1 p.54): Veneficio 8,
    // padrao, dano 2/projetil como Flechas Nv3, arma venenosa,
    // 1 tipo de veneno, injeta com grau 3+, sem fintar. Caiu no
    // Jiton II (Areia de Ferro Venenosa Nv6 Veneficio 12, H2 p.69).
    projetilVenenosoH1: { nivelMin: 5, vertente: "satetsu",
      preRequisitoVeneficio: 8, acao: "padrao", danoPorProjetil: 2,
      segueFlechasNivel: 3, tiposVenenoSimultaneos: 1,
      grauMinimoInjetar: 3, fintar: false, vigenteNoJitonII: false },
    // Opcional H1 p.53 (mestre): Sabaku como poder do Jiton sem
    // ser Jinchuuriki, descartando regras do Jinchuuriki. Nao
    // consta no Jiton II — mesa decide, sistema nao concede.
    opcionalSabakuSemJinchuuriki: "mesa" };
}

// R35 H1 pp.54-57 — Juuinka. Plano puro delegando planoJuuinka
// (bonus); parcial honesto: pre-requisitos/incompatibilidade/
// influencia/Ceu-Terra sem gate nem consumidor no executor
// (gancho Frente 1/HUD), numeros fechados aqui.
export function planoJuuinkaH1(o = {}) {
  const c = obj(o);
  const selo = ["ceu", "terra"].includes(c.selo) ? c.selo : null;
  return { incompativelCom: ["senninka", "senjutsu"],
    aquisicao: { criacaoSemRestricaoComoHijutsu: true,
      campanhaSomenteJuuinJutsu: true,
      mesmoSemRegraDoisHijutsus: true, riscoMorte: true },
    influenciaDoConcessor: true,
    juuinJutsu: { preRequisitos: { fuuinjutsu: 10, ocultismo: 20,
      medicina: 20 }, celulasSenninka: true, acao: "padrao",
      alcanceMetros: 50, alvo: 1, duracao: "permanente",
      custoChakra: 10, testeAcerto: false,
      somenteIndefesoOuForaDeCombate: true, horasInconsciente: 4,
      dadosPorHora: 1, somaMinimaAdaptacao: 24,
      rejeicaoMata: true, mestrePodeAlterarTeste: true },
    ichi: { preRequisitoEspOuVig: 8, sobreviveuJuuinJutsu: true,
      acao: "parcial", custoVitalidade: 8, duracao: "continua",
      bonusEscolhidos: 2, escolhaImutavel: true },
    ni: { preRequisitoIchi: true, preRequisitoEspOuVig: 10,
      ritualNevoaNegraHoras: 1, acao: "parcial",
      exigeIchiLiberadoAntes: true, custoVitalidade: 4,
      duracao: "continua", acelerado: true, chakraCena: 20,
      trocasNaCompraImutaveis: true },
    aoDesativar: { fatigadoMinutos: 30 },
    semControle: { ativaAoUsarChakra: true,
      consomeVitalidadeSemBeneficio: true, exaustoMinutos: 30 },
    selo: selo,
    seloExtra: selo === "ceu"
      ? { vooNivel: 2, alturaVooMetros: 2,
        deslocamentoExtraMetros: 3, saltoExtraMetros: 3,
        consideradoAlado: false,
        asas: { tamanho: "mediana", tipo: "corte", danoArma: 3,
          bloqueiaArmadoDesarmadoProjetil: true,
          bloqueiaOrigemPoder: false } }
      : selo === "terra"
      ? { precisaoAgilidade: 1, deslocamentoExtraMetros: 3,
        cauda: { tamanho: "pesada", tipo: "esmagamento",
          danoArma: 5, forcaMinima: 12 } }
      : null };
}

// R36 H1 pp.57-61 — Kamijutsu. Plano puro delegando planoDanoKami
// (numero nao copiado); parcial honesto: pre-requisitos, escolha
// Arte x Espirito e gate dos extras sem consumidor novo (Frente 1).
export function planoKamijutsuH1(o = {}) {
  const c = obj(o);
  const n = Math.max(1, Math.min(10, nn(c.nivel) || 1));
  const chave = sim(c.usarArte) ? nn(c.arte) : nn(c.espirito);
  const nivelShikigami = Math.min(2, nn(c.nivelShikigami));
  return { nivel: n, periciaChave: sim(c.usarArte) ? "arte" : "espirito",
    alcanceMetros: 10 + 2 * chave, tamanhoMaximoMetros: chave,
    // Kami +1 dano (p.58); Shikigami +1 dano/+1 Dif cumulativo (p.60).
    danoAdicional: 1 + (nivelShikigami >= 1 ? 1 : 0),
    difAdicional: nivelShikigami >= 1 ? 1 : 0,
    desvantagemContraKaton: nivelShikigami < 2,
    efeitosPermitidos: ["canhao", "criarArma", "raio", "flechas",
      "soproDestrutivo", "coluna", "lanca", "missil", "ricochete",
      "correnteza"],
    efeitosComShikigami: ["algemar", "orbe", "barreira", "prisaoDeAgua"],
    // R39 (gancho F1): pre-requisitos do Shikigami no Mai no
    // plano (H1 p.60) — helper de compra da F3 consome daqui e
    // a tabela minima dele cai.
    shikigami: { niveis: {
      1: { kamiNinpou: 4, arteOuEspirito: 9 },
      2: { kamiNinpou: 6, evolucaoDe: 1 } } },
    restricaoMaterialInterpretativa: nivelShikigami < 1,
    trabalhoDuro: { juntoSemOutroRestrito: true,
      trocarAoComprarShikigami: true },
    pontosKamiMaximo: nivelShikigami >= 1 ? 3 * chave : 0,
    revitalizacao: { acao: "padrao", chakraPorTresPk: 1 },
    desativar: { acao: "livre", perdePontosKami: true },
    intocavel: { acao: "padrao", escapaPrisaoFisicaSemTeste: true },
    anjoDePapel: { nivelMin: 5, preRequisitoShikigami: true,
      voar: { custoPk: 2, acao: "parcial", vooNivel: chave },
      vooRapido: { custoPk: 1, acao: null }, // acao nao consta (p.59)
      flechasNivel: 3 },
    julgamento: { nivelMin: 6, acao: "completa",
      preRequisitos: { anjoDePapel: true, shikigamiNivel: 2 },
      evolucaoNivel: 9, alvosPorDoisNiveis: Math.floor(n / 2) },
    emissarioDivino: { nivelMin: 10,
      preRequisitos: { fuuinjutsu: 8, anjoDePapel: true,
        shikigamiNivel: 2 },
      areaDiametroMetros: 3 * chave, dano: 2 * n,
      estagiosPk: [10, 12, 0], usuarioGrauDano: 3, ignoraDureza: true },
    danoKami: (dano, pkAtual, tipoDano) => planoDanoKami(
      { dano, pkAtual, nivelShikigami, tipoDano }) };
}

// R36/R37 H1 pp.61-65 — Nintaijutsu completo (efeitos delegando
// planoElbow; Lariat Nv8 sem distancia informada nao cunha bonus,
// soma evolucao+base nao consta). Parcial sem consumidor novo.
export function planoNintaijutsuH1(o = {}) {
  const c = obj(o);
  const n = Math.max(1, Math.min(10, nn(c.nivel) || 1));
  const forca = nn(c.forca), metadeForca = Math.ceil(forca / 2);
  const dano = n + metadeForca, dif = 7 + n + metadeForca;
  const dist = typeof c.distanciaAntesMetros === "number"
    && Number.isFinite(c.distanciaAntesMetros)
    ? Math.max(0, Math.floor(c.distanciaAntesMetros)) : null;
  const elbow = planoElbow(forca, n);
  return { nivel: n,
    preRequisitos: { forca: 2, aptidoes: ["velocista",
      "ataqueEmMovimento"] },
    danoComum: dano, difResistencia: dif,
    alcance: "toque", teste: "cc", alvoUnico: true,
    duracao: "instantanea", custoSegueNinpou: true,
    restricoes: { aptidaoTecnica: false,
      aptidaoManobraSomenteForcaBruta: true,
      danoSemAptidaoCombate: true },
    avancoRapido: { distanciaMinimaMetros: 10, acao: "completa",
      curvaOuDesvio: false, fintaAceleradaSeAcelerado: true },
    forcaBruta: { nivelMin: 1, acao: "padrao", custoChakra: 0,
      beneficiosPunhoDeFerro: true, usaDanoComum: false,
      aceitaBonusDanoEAptidaoManobra: true },
    efeitos: {
      elbow: { nivelMin: 2, acao: "padrao", custoChakra: n,
        ataqueDesarmadoComForcaBruta: true, aptidaoManobra: false,
        difVigor: elbow.difVigor,
        distanciaArremesso: elbow.distanciaArremesso,
        distanciaSePassarNv5: n >= 5
          ? elbow.distanciaSePassarNv5 : null, alvoCai: false },
      straight: { nivelMin: 3, acao: "completa", custoChakra: n,
        avancoRapido: true, dano, difVigor: dif,
        distanciaArremesso: 10 + 2 * forca, alvoCai: true,
        fintaAceleradaAgilidadeNv6: n >= 6 ? 2 : 0 },
      lariat: { nivelMin: 4, acao: "completa", custoChakra: n,
        avancoRapido: true, dano: dano + 1, bonusBase: 1,
        continuarCorrendoMetros: 5,
        nivelEvolucaoBonusNv8: 8, passoBonusEvolucaoNv8Metros: 5, tetoBonusEvolucaoNv8: 3,
        // H1 p.63 nao diz se a evolucao soma ao +1 base: nao cunhar.
        somaBonusEvolucaoComBase: null,
        bonusEvolucaoNv8: n >= 8 && dist !== null
          ? Math.min(3, Math.floor(dist / 5)) : null },
      hellStab: { nivelMin: 5, acao: "parcial-preparar",
        custoChakra: n, preRequisitoArmaduraDeRaios: true,
        comoLaminaDeRaiosNivel: n >= 9 ? 9 : n >= 7 ? 7 : 5,
        atributoDano: "forca", dano,
        ignoraDureza: n >= 7 ? "toda-salvo-fuuton-metade-raiton" : 1,
        criticoAprimoradoNv9: n >= 9,
        dominioDoRaioGratisNv9: n >= 9 },
      guillotineDrop: { nivelMin: 7, acao: "padrao", custoChakra: n,
        dano, difVigor: dif, condicoesSeFalhar: ["atordoado", "caido"],
        duracaoCondicoesTurnos: 1 },
      lingerBomb: { nivelMin: 9, acao: "padrao", custoChakra: n,
        requerAgarrar: true, dano: n + forca, forcaIntegral: true,
        bonusDano: false },
      reverseChop: { nivelMin: 10, acao: "padrao", custoChakra: n,
        dano, difVigor: dif, condicoesSeFalhar: ["atordoado", "caido"],
        duracaoCondicoesTurnos: 1, grauMinimo: 3 } },
    armaduraDeRaios: {
      niveis: [1, 2, 3].map((nv) => ({ nivel: nv,
        preRequisitos: { nintaijutsu: [5, 6, 8][nv - 1],
          espirito: [6, 9, 14][nv - 1] },
        custoChakra: [4, 6, 8][nv - 1], acaoAtivar: "parcial",
        durezaCorpo: nv, deslocamentoMetros: 5 * nv,
        acelerado: true, duracao: nv === 1 ? "sustentada" : "continua",
        bonusDanoNintaijutsu: nv - 1 })),
      ataquesCorporaisEnergizarRaiton: true,
      durezaElemento: "raiton", deslocamentoCumulativo: true,
      defesaAtiva: { custoChakra: 2, teste: "cc-no-lugar-do-lm",
        incluiEspecialista: true, durezaExtra: "espirito",
        ateFimTurnoAtacante: true,
        acaoPorNivel: ["movimento", "movimento", "livre"] } } };
}

// R37 H1 pp.65-69 — Rinnegan (aptidao + Shurado/Jigokudo/
// Ningendo/Gakido; Chikushodo p.69 em diante fica p/ R38).
// Metades p/ cima (LB p.27). Parcial honesto sem consumidor novo:
// visao/medida/distincao e respostas sao cena/mesa.
export function planoRinneganH1(o = {}) {
  const c = obj(o), esp = nn(c.espirito), conc = nn(c.concentracao),
    cd = nn(c.cd), nivelCriatura = nn(c.nivelCriatura);
  const metadeEsp = Math.ceil(esp / 2);
  return { chakraTotalPercentual: -10, doujutsuPermanente: true,
    visaoDeChakra: true, medirPoder: true, distinguirChakra: true,
    transformacoesNatureza: { elementosBasicos: 5,
      poderAnotado: "Rinne Ninpou", acaoTroca: "parcial",
      antesDeUsarNoTurno: true, soEfeitosPermitidosNoElemento: true,
      efeitosExclusivosElementais: false,
      mantemSustentadoContinuaPermanente: true,
      mantemConcentracao: false,
      nivelCumprePreRequisitoElemental: true,
      beneficioNoRinneNinpouValePTransformacoes: true,
      cloneVerdadeiroUsa: true },
    shurado: { preRequisitos: { rinnegan: true, ocultismo: 12,
        mecanismos: 12 },
      membrosAdicionais: { acao: "movimento", custoChakra: 6,
        bracosMaximo: 4, duracao: "cena",
        semFlanqueioBloqueio: true,
        ataqueMultiploAgarrarTodos: true,
        ataqueLivreNoAgarradoDanoMetadeCima: true },
      arsenalHumano: { requerRinneNinpou: 6,
        parametro: "mecanismos-no-lugar-do-espirito",
        selosDeMao: false, impedirSelosAfeta: false,
        drenagemAfeta: "so-canhao-sopro-ou-missil" } },
    jigokudo: { preRequisitos: { rinnegan: true, ocultismo: 12,
        espirito: 12 },
      invocar: { acao: "movimento", custoChakra: 6 },
      interrogar: { acao: "padrao", alvoIndefeso: true,
        mentiuOuRecusouDifVigor: 9, falharMorre: true,
        verdadeOuSucesso: "exausto", capangaFalhaAutomatico: true,
        sabeQueMentiuMesmoPassando: true } },
    ningendo: { preRequisitos: { rinnegan: true, ocultismo: 14,
        concentracao: 12 },
      acao: "completa", custoChakra: 7, duracao: "concentracao",
      alvoIndefeso: true, difEspirito: 9 + conc,
      danoFixoPorTurno: conc, quartoTurnoDifVigor: 9,
      capangaFalhaAutomatico: true },
    gakido: { preRequisitos: { rinnegan: true, ocultismo: 14,
        espirito: 14 },
      custoChakra: 0, recebeChakraAbsorvido: false,
      absorverTecnica: { acao: "reacao", teste: "lm-contra-ataque" },
      absorverTecnicaCustoMaximo: metadeEsp,
      absorverChakra: { acao: "padrao", duracao: "concentracao",
        alvoIndefeso: true },
      absorverChakraPorTurno: metadeEsp,
      curaFerimentoPermanenteAoAbsorver: true,
      membroPerdidoCura: false,
      absorverSenjutsuSemPoderViraPedra: true },
    // R38 H1 pp.69-75. Listas GAS pp.46-48 sao opcionais do
    // narrador (nao substituem as do H1; ver ESPECIES_KUCHIYOSE).
    chikushodo: { preRequisitos: { rinnegan: true, ocultismo: 16,
        rinneNinpou: 7 },
      kuchiyoseGratisNivelIgualRinneNinpou: true,
      regrasKuchiyoseComum: true, inteligenciaElevada: false,
      criaturas: ["passaro", "cachorroQuimera", "camaleaoQuimera",
        "panda", "touro", "crustaceo", "centopeia", "rinoceronte"],
      unicas: true, tamanhoMinimo: "enorme",
      invocacaoNumerosaCapangas: true,
      invocacaoNumerosaFalhaHabilidadeCombateVsNaoCapanga: true,
      divisaoAnimal: { aoZerarVitalidade: true, divideEm: 2,
        tamanhoMenosUm: true, custoChakra: 0, acoes: 0,
        tresOuMaisRegraNumerosa: true, tamanhoMinimo: "medio" },
      camaleaoCamuflagem: { total: true, imovel: true,
        rastreavelOcularOuChakra: true },
      crustaceoAcido: { efeito: "sopro-destrutivo", nivelEfeito: 3,
        // dano = nivel da criatura + 1/2 Espirito (cima, LB p.27)
        dano: nivelCriatura + metadeEsp } },
    tendo: { preRequisitos: { rinnegan: true, ocultismo: 16,
        rinneNinpou: 8 },
      // 1 turno por cada 5 de chakra; divisao p/ cima (LB p.27)
      descansoTurnos: (chakra) => Math.ceil(nn(chakra) / 5),
      levitar: { acao: "movimento", custoChakra: 1,
        alturaMaximaMetros: esp, horizontal: false,
        desfazerAcao: "livre" },
      acelerar: { acao: "livre", custoChakra: 1, naCorrida: true,
        acelerado: true },
      repelirReativo: { acao: "reacao", custoChakra: 0,
        teste: "lm", soAtaquesBasicos: true, campoDiametroMetros: 1 },
      repelirDefensivo: { acao: "movimento",
        custoIgualTecnicaDefendida: true,
        afastaTecnicaSobreCorpo: true, semTeste: true },
      repelirOfensivo: { efeitos: ["missil", "onda-explosiva"],
        bonusDano: 4, sucessoAutomatico: true, grauRola: true,
        dissipaNuvemNevoaDurezaImaginaria: true },
      atrair: { alcanceMetros: 10 + 2 * esp,
        // tabela H1 p.73 delegada (fonte unica); base do "+"
        // nao consta no texto — cobrado o valor da tabela.
        custoPorTamanho: { ...CUSTO_ATRAIR_BANSHO },
        baseDoMaisNaoConsta: true,
        objetos: { acao: "parcial", semTesteSeLivre: true },
        criaturas: { acao: "padrao", sucessoAutomatico: true,
          indefesaAteFimTurnoUsuario: true },
        difImpedirTecnica: 9 + cd, difImpedirForca: 5 + cd } },
    gedo: { preRequisitos: { rinnegan: true, ocultismo: 18,
        espirito: 18 },
      receptor: { acao: "parcial", custoChakra: 1, danoArma: 2,
        critico: "15-16", dureza: esp, armaSimplesLevePerfuracao: true },
      obstruir: { acao: "padrao", custoChakra: 8, semTeste: true,
        perfurarExigeCritico: true,
        sucessoAutomaticoSeJaPerfurado: true,
        difVigorSair: 9 + esp, sairAcao: "completa",
        maisDeUmaHasteSemTeste: true, aliadoRetiraAcao: "padrao" },
      reanimacao: { corposMaximo: 6, penalidadePrecisao: -3,
        semPoderesEAptidoesProprios: true, caminhoCopiadoPorCorpo: 1,
        iniciativaDoUsuario: true, custosDoProprioCorpo: true,
        evolui: false, curavel: false, distanciaMaximaKm: 30,
        usuarioConcentradoImovelIndefeso: true,
        custoAtivacao: 0 }, // decisao Ricardo (duvida 13)
      transmissaoVisual: { visaoCompartilhada: true,
        semSurpresaFlancoFintaSeUmVeOrigem: true,
        excecaoFintaSuperAcelerada: true },
      animalMaior: { invocaCorposReanimados: true },
      // Caminhos Maiores (H1 pp.74-75): pre 20/20 (container).
      maiores: { requer: { ocultismo: 20, espirito: 20 } },
      devaMaiorRepelir: { acao: "completa", custoDobrado: true,
        parametrosDobrados: true },
      chibakuTensei: { acao: "completa", custoChakra: 10,
        alturaMetros: 75, alcanceMetros: 100,
        duracao: "concentracao", tamanhoInicial: "pequeno",
        tamanhoMaximo: "incrivel", tamanhoMaisUmPorTurno: true,
        difResistir: 11 + cd, defesasBasicas: false,
        absorcaoEsfera: 5 * esp, absorcaoPlanetoide: 10 * esp,
        dureza: 0, sufocamentoNoPlanetoide: true,
        quedaDif: 27, quedaDanoFixo: 40, quedaDiametroMetros: 100 },
      narakaMaior: { requer: { ocultismo: 20, espirito: 20 },
        acao: "completa", vitalidadePorChakra: 3,
        // "maximo igual ao Espirito": nao consta se limita o
        // chakra gasto ou a Vitalidade; executor limita o chakra.
        maximoIgualEspiritoAmbiguo: true,
        concentracaoRepetePorTurno: true },
      caminhoDaVida: { requer: { ocultismo: 20, espirito: 20 },
        acao: "completa", chakraMinimo: 1, semTeste: true,
        daPropriaVida: true,
        vitalidadeCheia: true }, // decisao Ricardo 2026-12-27
      mazo: { requer: { ocultismo: 20, espirito: 20 },
        acao: "completa", custoChakra: 10, duracao: "concentracao",
        tamanho: "incrivel", dureza: 0, absorcao: 200,
        varreAlmasAlcanceMetros: 100, sucessoAutomatico: true,
        morteInstantanea: true,
        indefesoPermanenteAteTratamento: true,
        reusarSemTratarMorre: true } } };
}
