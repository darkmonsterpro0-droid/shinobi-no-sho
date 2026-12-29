/**
 * config.mjs — Shinobi no Sho (Foundry VTT v14)
 * ---------------------------------------------------------------------------
 * ÚNICA FONTE DE VERDADE das constantes do sistema (princípio DRY).
 * Ficha, HUD e rolagens apenas LEEM daqui; nenhuma regra vive duplicada
 * em template, sheet ou HUD.
 *
 * CANONICIDADE (decisão do projeto, 2026-12-09 — ver README.md):
 * - Base: Livro Básico 4.1.b.
 * - Revisões do Guia Avançado do Shinobi, Edição 10 Anos (2026): só os
 *   itens marcados com `*` no Guia substituem o texto original (regra do
 *   próprio Guia, p. 7). O sistema social Yin/Yang (GAS p. 90–96) é um
 *   APÊNDICE OPCIONAL ("pode ser retirado sem alterar o resto do jogo"),
 *   por isso NÃO é o padrão aqui: o padrão continua Carisma/Manipulação
 *   (Livro Básico, p. 21, 53–55).
 * - Jiton II (Hijutsus Vol. 2, p. 63) SUBSTITUI o Jiton do Hijutsus
 *   4.1.b — declaração expressa do Vol. 2, p. 63. O Jiton antigo NÃO
 *   está implementado.
 * - Todo o resto do Vol. 2 e do Hijutsus 4.1.b é adição/complemento.
 *   v0.4.0 (Hijutsu): o catálogo completo vive em HIJUTSU_DETALHES e
 *   CLA_DETALHES abaixo, e os itens de hijutsu vivem no módulo do compêndio
 *   (compendium/packs/hijutsus-*.db, um por livro). REGRA DESTE INCREMENTO (correção do usuário):
 *   só entram regras que ESTÃO nos livros ou na planilha. Tudo que
 *   não consta fica em `todo` com a fonte do que falta — nunca com
 *   chute ou aproximação, e o campo fica vazio/desabilitado.
 * - v1.3.0 (Ferramentas Shinobi Utilitárias): o catálogo completo vive
 *   em FERRAMENTAS_UTILITARIAS abaixo (9 da lista GAS p. 59 + Tampões
 *   de Ouvido da tabela GAS p. 70), e os itens de ferramenta vivem no
 *   módulo do compêndio (compendium/packs/ferramentas-utilitarias.db). Os TODOs de Arremessador
 *   de Utilitários e Utilitarista Rápido foram limpos; o de Arremessador
 *   Eficiente já estava vazio — a regra vive em `minimoProjeteis()`.
 *   APTIDOES_COMBATE abaixo (32 do LB + 13 novas do GAS), e os itens
 *   de aptidão vivem no módulo do compêndio
 *   (compendium/packs/aptidoes-combate.db). As 10
 *   aptidões marcadas com `*` no GAS são REVISÕES e substituem o
 *   texto do LB (regra do Guia, p. 7); o campo `revisao` marca isso
 *   e `fonte` traz as duas referências. Pré-requisitos são dados
 *   estruturados (`preRequisitos`) para validação como AVISO, nunca
 *   bloqueio — igual à regra clã-ou-hijutsu.
 *
 * FONTES: cada constante cita livro + página na análise correspondente:
 * - LB  = Livro Básico 4.1.b
 * - GAS = Guia Avançado do Shinobi, Edição 10 Anos (2026)
 * - H1  = Livro de Hijutsus 4.1.b
 * - H2  = Livro de Hijutsus Vol. 2 (2026)
 * ---------------------------------------------------------------------------
 */

// v2.8.0 — Efeitos por nível dos hijutsus e clãs (efeitos-hijutsu.mjs,
// gerado a partir da pesquisa pesquisa-v280-a/b/c/d/e.json): dados
// transcritos dos 4 livros, nada inventado. config.mjs só reexporta e
// oferece os helpers de leitura; a regra vive no arquivo de dados.
import { EFEITOS_HIJUTSU, EFEITOS_CLA } from "./efeitos-hijutsu.mjs";
export { EFEITOS_HIJUTSU, EFEITOS_CLA };
import { APTIDOES_COMPLETAS } from "./catalogo-aptidoes-completo.mjs";
import { ARMAS_GUIA_AVANCADO, ARMAS_ESPECIAIS_H1, TESOUROS_H2, ARMAS_ESPECIAIS_H2, VENENOS_GAS } from "./catalogo-equipamentos-livros.mjs";
export { ARMAS_GUIA_AVANCADO, ARMAS_ESPECIAIS_H1, TESOUROS_H2, ARMAS_ESPECIAIS_H2, VENENOS_GAS };
import { escaparHtml } from "./registro.mjs";
import { naturezaLegadaRecuperavel } from "./data/enums.mjs";
// R21: exclusivos por elemento do Hibon (LB p.212) — fonte única
// em lb-onda2 (módulo puro, sem ciclo).
import { EXCLUSIVOS_ELEMENTO_LB } from "./lb-onda2.mjs";
export { APTIDOES_COMPLETAS };

/** Guarda de finito das funções puras: NaN/Infinity/lixo viram o padrão, nunca propagam p/ custo/dano/Dif.
 * Onda 124: booleano/null/array/objeto/"" também são lixo numérico
 * (Number(true)=1, Number("")=0, Number(null)=0 ligavam NC/outro
 * fantasma) — só número e string numérica convertem, como no
 * sanearNumero da migração (onda 111). */
const finitoOu = (v, padrao = 0) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : padrao;
  // Onda 154: string só decimal — "0x9"/"1e2" cunhavam atributo/
  // nível/custo (ondas 146/149 fecharam o mesmo nos outros módulos).
  if (typeof v !== "string" || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(v.trim()))
    return padrao;
  // Onda 183: decimal gigante ("999…") passava no regex e o Number
  // virava Infinity — NC/atributo forjado furava gate/mínimo.
  const numero = Number(v.trim());
  return Number.isFinite(numero) ? numero : padrao;
};
/** Onda 124: flag crua só liga com true/"true" — "false" (string de
 * import/macro) é truthy e ligava conjunto/armadura/velocista. */
const ligadoOu = (v) => v === true || v === "true";
/** Onda 103 — inteiro preso em [min, max] p/ derivado: fracionário
 * floor, string numérica converte, NaN/Infinity/lixo volta ao padrão. */
const inteiroEntre = (v, min, max, padrao = min) =>
  Math.min(max, Math.max(min, Math.floor(finitoOu(v, padrao))));

/** Onda 100 — NC e nível são inteiros (schema/migrate saneiam no
 * Foundry; macro/import/objeto forjado não): fracionário faz floor,
 * string numérica converte, NaN/lixo volta ao padrão — PP fantasma
 * (NC 4,5 = +1 PP), PP fracionário/NaN do container e gate de nível
 * furado por NaN nasciam daqui. NC<4 inteiro segue como estava. */
// Onda 145: piso 1 do schema (min: 1) também nos helpers — NC 0/
// negativo dava maxAtributo negativo/limite negativo, divergindo
// do derivado (que prende em 1). Sem teto: NC gigante segue como
// decidido na onda 142.
const ncInteiro = (nc) => Math.max(1, Math.floor(finitoOu(nc, 4)));
const nivelContainerDe = (item) => {
  const bruto = lerSeguro(lerSeguro(item, "system"), "nivel") ?? 1; // onda 229
  return Math.max(0, Math.min(10, Math.floor(finitoOu(bruto, 1))));
};

/** Onda 94: campo legado/importado/macro não-string vira "" — textoTrim(x)
 * lançava em número/objeto/array e derrubava ficha/HUD (residual onda 91). */
const textoOu = (v) => (typeof v === "string" ? v : "");
/** Onda 208: nível de poder/Bijuu inteiro 0–10 (idem custoChakraKuchiyose). */
const nivelPoderOu = (v) => inteiroEntre(v, 0, 10);
const textoTrim = (v) => textoOu(v).trim();
// Onda 223: name Symbol/getter nos avisos lançava no template.
const nomeSeguro = (item) => {
  try { return textoTrim(item?.name); } catch { return ""; }
};
// Onda 223: cartão só imprime string/número finito (Symbol imprimia,
// null-proto lançava no String() cru).
const textoCartao = (v) => (typeof v === "string" ? v
  : typeof v === "number" && Number.isFinite(v) ? String(v) : "");
/** Iterável de verdade (array ou Collection do Foundry); resto = vazio. */
const iteravelOu = (v) => (v && typeof v !== "string"
  && typeof v[Symbol.iterator] === "function" ? v : []);
// Onda 229: getter que lança (import/macro/proxy) nos puros de
// criação/evolução/PP derrubava a conta inteira e o item bom ao
// lado sumia junto. Campo ilegível = ausente (padrão vigente,
// onda 223); lista que lança no meio preserva o já lido.
const lerSeguro = (o, k) => { try { return o?.[k]; } catch { return undefined; } };
const listaSegura = (v) => {
  const out = [];
  try { for (const x of iteravelOu(v)) out.push(x); } catch { /* preserva o lido */ }
  return out;
};
// Snapshot raso dos campos de criação/PP do item: leitura segura
// uma vez na fronteira, lógica interna segue igual sobre dado plano.
const itemCriacaoSeguro = (item) => {
  if (!item || typeof item !== "object") return item;
  const bruto = lerSeguro(item, "system");
  const sys = {};
  if (bruto && typeof bruto === "object") {
    for (const k of ["aptidaoId", "nivel", "poderId", "efeitoId",
      "efeitoRestritoId", "origemTipo", "origemId", "basicoId",
      "naturezaId", "hijutsuId", "claId", "nivelComprado",
      "categoriaLegada", "categoria", "tipo", "escolhaDefinida",
      "vestida", "absorcao", "restrita", "compartimentos",
      // v3.77.358 lote C: quantidade p/ ocupação de compartimento
      // (LB p. 127-128) — sem ela 36 shurikens ocupavam 1 comp.
      "quantidade", "compartimentoId", "compartimentosConcedidos", "guardadoTipo",
      // Onda 238: ids dos DoItem (getter hostil derrubava ficha/HUD).
      "armaId", "snsId", "equipamentoId", "armaFogoId", "ferramentaId",
      "dispositivoId", "elemento", "natureza", "recursoEspecial"]) {
      const v = lerSeguro(bruto, k);
      if (v !== undefined) sys[k] = v;
    }
    const esc = lerSeguro(bruto, "escolha");
    if (esc && typeof esc === "object")
      sys.escolha = { tipo: lerSeguro(esc, "tipo"), valor: lerSeguro(esc, "valor"),
        valor2: lerSeguro(esc, "valor2") };
    const escP = lerSeguro(bruto, "escolhasPoder");
    if (Array.isArray(escP)) sys.escolhasPoder = listaSegura(escP).map((c) =>
      c && typeof c === "object" ? { nivel: lerSeguro(c, "nivel"),
        efeitoId: lerSeguro(c, "efeitoId"), tier: lerSeguro(c, "tier") } : c);
    for (const k of ["efeitosEscolhidos", "traits"]) {
      const v = lerSeguro(bruto, k);
      if (Array.isArray(v)) sys[k] = listaSegura(v);
    }
  }
  // Lote A compartimentos: prova do guardado (flags do executor)
  // p/ ocupação/aba não confiarem em guardadoTipo cru.
  const flagsSns = lerSeguro(lerSeguro(item, "flags"), "shinobi-no-sho");
  const arm = lerSeguro(flagsSns, "armazenamento");
  const conteudo = lerSeguro(arm, "conteudo");
  const flags = { "shinobi-no-sho": {
    guardadoEm: lerSeguro(flagsSns, "guardadoEm"),
    armazenamento: arm && typeof arm === "object" ? {
      tipo: lerSeguro(arm, "tipo"),
      conteudo: Array.isArray(conteudo) ? listaSegura(conteudo).map((c) =>
        c && typeof c === "object" ? { itemId: lerSeguro(c, "itemId"),
          compartimentos: lerSeguro(c, "compartimentos") } : c) : []
    } : undefined } };
  return { id: lerSeguro(item, "id"), type: lerSeguro(item, "type"), name: lerSeguro(item, "name"), system: sys, flags };
};
const itensCriacaoSeguros = (itens) => listaSegura(itens).map(itemCriacaoSeguro);

/**
 * LB p. 253. v2.59.0 — uma via só: tracker e HUD usam o bônus
 * derivado (Agi + Prontidão + Diligente + Hachimon), sem conta
 * paralela no rollIniciativa.
 */
export const INITIATIVE_FORMULA = "1d8 + @derivados.iniciativaBonus";

// v2.27.0 — O compêndio vive no módulo próprio "Shinobi no Sho —
// Compêndio" (pacote separado, mesmo repositório): os 25 packs e os
// 285 ícones saíram do sistema. O sistema declara o módulo como
// obrigatório (system.json > relationships.requires); sem ele, os
// compêndios não existem no mundo e o arrastar do compêndio não
// funciona — o sistema avisa e segue funcionando (ver main.mjs).
export const COMPENDIUM_ID = "shinobi-no-sho-compendium";
export const COMPENDIUM_MANIFEST_URL = "https://github.com/darkmonsterpro0-droid/shinobi-no-sho/releases/latest/download/module.json";

/** v2.27.0 — true quando o módulo do compêndio está ativo no mundo.
 * Recebe um objeto no formato de `game` (para testar sem o Foundry);
 * sem `game` (import fora do Foundry), retorna false. */
export function compendioDisponivel(jogo = globalThis.game) {
  return jogo?.modules?.get(COMPENDIUM_ID)?.active === true;
}

/** Recursos do personagem: só Vitalidade e Chakra (LB p. 258–260;
 *  Stamina NÃO CONSTA, LB §7.5). Onda 83: RECURSOS/ITEM_TYPES
 *  mortos fora (só definição; tipos de Item em system.json). */
export const ACTOR_TYPES = ["shinobi", "npc", "invocacao", "marionete"];

/** LB p. 19, 33–34. Todos começam no nível 0; 1 nível = 1 ponto. */
export const ATRIBUTOS = [
  { id: "for", nome: "Força", abrev: "FOR" },
  { id: "des", nome: "Destreza", abrev: "DES" },
  { id: "agi", nome: "Agilidade", abrev: "AGI" },
  { id: "per", nome: "Percepção", abrev: "PER" },
  { id: "int", nome: "Inteligência", abrev: "INT" },
  { id: "vig", nome: "Vigor", abrev: "VIG" },
  { id: "esp", nome: "Espírito", abrev: "ESP" }
];

/**
 * LB p. 19, 35. Habilidade = Atributo + Valor Base. Todas começam com
 * Valor Base 3; pode-se mover até 2 pontos entre os valores base
 * (ex.: CC 5 / CD 3 / ESQ 3 / LM 1). O valor base não pode ser alterado
 * depois (salvo exceção do Mestre).
 */
export const HABILIDADES_COMBATE = [
  { id: "cc", nome: "Combate Corporal", abrev: "CC", atributo: "for", base: 3 },
  { id: "cd", nome: "Combate à Distância", abrev: "CD", atributo: "des", base: 3 },
  { id: "esq", nome: "Esquiva", abrev: "ESQ", atributo: "agi", base: 3 },
  { id: "lm", nome: "Ler Movimento", abrev: "LM", atributo: "per", base: 3 }
];

/**
 * LB p. 20, 35–53. 18 perícias.
 * Nível inicial = metade do atributo ligado, arredondado para cima.
 * Custo: 1 nível = 1 ponto. Limite por perícia = metade do NC (p/ baixo).
 * treinada: só pode ser usada com pelo menos 1 ponto gasto.
 * Venefício é [x][x]: não pode ser comprada em nenhum nível, salvo com a
 * aptidão Químico (requer Inteligência 8).
 * armadura: sofre penalidade de armadura (LB p. 135–136: Acrobacia,
 * Atletismo, Escapar e Furtividade — v2.26.0 corrige Escapar, que
 * estava false; a Esquiva e os testes de Agilidade entram por
 * habilidadeEfetiva/precisaoAtributo).
 */
export const PERICIAS = [
  { id: "acrobacia", nome: "Acrobacia", atributo: "agi", treinada: false, armadura: true },
  { id: "arte", nome: "Arte", atributo: "int", treinada: false, armadura: false },
  { id: "atletismo", nome: "Atletismo", atributo: "for", treinada: false, armadura: true },
  { id: "ciencias", nome: "Ciências Naturais", atributo: "int", treinada: false, armadura: false },
  { id: "concentracao", nome: "Concentração", atributo: "int", treinada: false, armadura: false },
  { id: "cultura", nome: "Cultura", atributo: "int", treinada: false, armadura: false },
  { id: "disfarces", nome: "Disfarces", atributo: "per", treinada: false, armadura: false },
  { id: "escapar", nome: "Escapar", atributo: "des", treinada: false, armadura: true },
  { id: "furtividade", nome: "Furtividade", atributo: "agi", treinada: false, armadura: true },
  { id: "lidarAnimais", nome: "Lidar com Animais", atributo: "per", treinada: true, armadura: false },
  { id: "mecanismos", nome: "Mecanismos", atributo: "int", treinada: true, armadura: false },
  { id: "medicina", nome: "Medicina", atributo: "int", treinada: true, armadura: false },
  { id: "ocultismo", nome: "Ocultismo", atributo: "int", treinada: true, armadura: false },
  { id: "prestidigitacao", nome: "Prestidigitação", atributo: "des", treinada: false, armadura: false },
  { id: "procurar", nome: "Procurar", atributo: "per", treinada: false, armadura: false },
  { id: "prontidao", nome: "Prontidão", atributo: "per", treinada: false, armadura: false },
  { id: "rastrear", nome: "Rastrear", atributo: "per", treinada: false, armadura: false },
  { id: "veneficio", nome: "Venefício", atributo: "int", treinada: true, treinadaDupla: true, armadura: false },
  /** v1.6.0 — Judô (Agi): só aparece na aba KUCHIYOSE da planilha
   * (19ª perícia da ficha da invocação). NÃO CONSTA nos livros — só
   * na planilha (ver ESPECIES_KUCHIYOSE: a perícia vale o nível de
   * Agilidade da invocação; sem regra própria nos livros). */
  { id: "judo", nome: "Judô", atributo: "agi", treinada: false, armadura: false, somenteInvocacao: true }
];

/** LB p. 21, 53–55. 2 pontos no NC 4, começam em 0. */
export const ATRIBUTOS_SOCIAIS = [
  { id: "carisma", nome: "Carisma" },
  { id: "manipulacao", nome: "Manipulação" }
];

/**
 * LB p. 53–55. Testes sociais da planilha (aba PRINCIPAL).
 * Atuação = Carisma + ½ Arte; Mudar Atitude = Carisma + ½ Percepção.
 * (Barganha, Blefar, Intimidação e Obter Informação existem no livro,
 * mas NÃO estão na planilha — ficam para depois, manuais.)
 */
export const TESTES_SOCIAIS = [
  { id: "atuacao", nome: "Atuação", formula: "Carisma + ½ Arte", atributoSocial: "carisma", pericia: "arte" },
  { id: "mudarAtitude", nome: "Mudar Atitude", formula: "Carisma + ½ Percepção", atributoSocial: "carisma", atributo: "per" }
];

/**
 * Bônus da aptidão Perito numa perícia: +2 de precisão.
 * LB p. 76 (Aptidões Gerais): "Escolha uma perícia. O personagem será
 * especialmente treinado na perícia selecionada. Benefício: O
 * personagem recebe +2 de precisão nos testes da perícia escolhida."
 * Sem pré-requisito no texto. É aptidão GENÉRICA (LB p. 57): pode ser
 * comprada mais de uma vez, sempre para categorias (perícias)
 * diferentes — nunca +4 na mesma perícia.
 */
export const PERITO_BONUS = 2;

/* =========================================================================
 * APTIDÕES GENÉRICAS COM ESCOLHA (v2.41.0 bloco 3 — LB p. 57, 76)
 * -------------------------------------------------------------------------
 * Perito (escolha uma perícia, +2 de precisão nos testes dela),
 * Resistência Maior (escolha um atributo, refazer um teste de
 * resistência dele recém-realizado, aceitando a segunda rolagem,
 * sem falha crítica no primeiro) e Perícia Inata (escolha uma
 * perícia, refazer um teste dela — automação da re-rolagem ainda
 * TODO, fora do bloco 3) são as três Aptidões Gerais genéricas da
 * LB p. 76 (lista p. 59). Nenhuma tem pré-requisito no texto — o
 * "Espírito 6" que o catálogo atribuía à Resistência Maior é o
 * pré-requisito do Clone, na mesma página; corrigido no bloco 3.
 * Como genéricas (LB p. 57), podem ser compradas mais de uma vez,
 * sempre para categorias diferentes.
 *
 * A ESCOLHA vive em `system.escolha` do item talento (v2.47.0;
 * texto antigo em `categoriaLegada` só migra) — guardada pelo NOME da
 * perícia/atributo ("Acrobacia", "Vigor"), como as demais escolhas.
 * Itens antigos/criados à mão também são reconhecidos pelo nome
 * ("Perito: Medicina", "Perito (Medicina)", "Resistência Maior
 * (Vigor)") quando a categoria não resolve. Categoria do compêndio
 * ("Gerais") não é escolha: sem escolha resolvida, nenhum bônus/
 * re-rolagem é aplicado e a ficha avisa para escolher.
 * ========================================================================= */

/** Normaliza p/ comparar nomes de perícia/atributo: sem acento/caixa. */
const _normEscolha = (v) => textoOu(v).normalize("NFD") // onda 193: [valor]/obj não cunha escolha.replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

/**
 * Aptidões que podem ser compradas mais de uma vez (outra escolha
 * ou nova compra): lista ÚNICA p/ ficha (drop) e preCreateItem —
 * cópias locais divergiam e a Aprendizagem Rápida (LB p. 243:
 * cada compra libera comprar Versatilidade de novo) ficava fora
 * das duas e a segunda compra era bloqueada (Onda 77).
 */
export const APTIDOES_REPETIVEIS = Object.freeze([
  "especialista", "danoExtra", "usarArma", "maestria",
  "perito", "periciaInata", "resistenciaMaior", "aprendizagemRapida"
]);

/** As três genéricas da LB p. 76 e o tipo de escolha de cada uma. */
export const APTIDOES_GENERICAS_ESCOLHA = [
  { id: "perito", nome: "Perito", escolha: "pericia" },
  { id: "resistenciaMaior", nome: "Resistência Maior", escolha: "atributo" },
  { id: "periciaInata", nome: "Perícia Inata", escolha: "pericia" }
];

/**
 * Resolve a escolha guardada num item talento genérico.
 * @returns {{aptidaoId:string, nome:string, escolha:"pericia"|"atributo",
 *   escolhaId:string, escolhaNome:string}|null}
 *   null = não é uma das três genéricas; escolhaId "" = genérica sem
 *   escolha resolvida (categoria vazia/"Gerais"/texto desconhecido).
 */
export function escolhaAptidaoGenerica(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 229
  if (!item || item.type !== "talento") return null;
  const aptidaoId = textoTrim(item.system?.aptidaoId);
  const nomeItem = nomeSeguro(item);
  const nomeNorm = _normEscolha(nomeItem);
  // v2.46.0 — identidade só por aptidaoId; nome só legado sem id.
  const generica = APTIDOES_GENERICAS_ESCOLHA.find((g) => g.id === aptidaoId)
    ?? (aptidaoId ? null : APTIDOES_GENERICAS_ESCOLHA.find((g) => {
      const base = _normEscolha(g.nome);
      return nomeNorm === base || nomeNorm.startsWith(`${base}:`) || nomeNorm.startsWith(`${base} (`) || nomeNorm.startsWith(`${base} -`);
    }))
    ?? null;
  if (!generica) return null;
  const lista = generica.escolha === "pericia" ? PERICIAS : ATRIBUTOS;
  const resolver = (texto) => {
    const t = _normEscolha(texto);
    if (!t) return null;
    return lista.find((e) => e.id === t || _normEscolha(e.nome) === t || _normEscolha(e.abrev ?? "") === t) ?? null;
  };
  // v2.47.0 — 1) escolha estruturada; 2) texto legado em categoria;
  // 3) sufixo do nome ("Perito: X").
  // Onda 244: tipo trocado não resolve (como resolverEscolhaAptidao)
  // e categoriaLegada em branco (initial do schema) não bloqueia a
  // categoria legada (onda 235 na migração).
  const esc = item.system?.escolha;
  let resolvida = (!esc?.tipo || esc.tipo === generica.escolha
      ? resolver(esc?.valor ?? "") : null)
    ?? resolver(textoTrim(item.system?.categoriaLegada)
      ? item.system.categoriaLegada : (item.system?.categoria ?? ""));
  if (!resolvida) {
    const base = _normEscolha(generica.nome);
    // v3.72.0 (Onda 63): sufixo legado exige separador — nome
    // colado ("PeritoFurtividade") não resolve a escolha.
    if (nomeNorm.startsWith(base)
      && /[\s:()\-–—]/.test(nomeNorm[base.length] ?? "")) {
      resolvida = resolver(nomeItem.slice(generica.nome.length).replace(/^[\s:()\-–—]+|[\s)]+$/g, ""));
    }
  }
  return {
    aptidaoId: generica.id, nome: generica.nome, escolha: generica.escolha,
    escolhaId: resolvida?.id ?? "", escolhaNome: resolvida?.nome ?? ""
  };
}

/**
 * Bônus de Perito por perícia: {periciaId: PERITO_BONUS}. Genérica
 * não acumula na mesma categoria (LB p. 57): dois Peritos na mesma
 * perícia valem +2 uma vez só (a ficha avisa a duplicidade).
 */
export function peritoBonusPorPericia(itens) {
  const bonus = {};
  for (const item of itensCriacaoSeguros(itens)) { // onda 229
    const e = escolhaAptidaoGenerica(item);
    if (e?.aptidaoId === "perito" && e.escolhaId) bonus[e.escolhaId] = PERITO_BONUS;
    // Arte de Combate (H2 p.24): Perito: Arte gratis — posse por
    // talento ou efeito escolhido do container Chouju-Giga.
    if (idAptidaoItem(item) === "arteDeCombate"
      || (Array.isArray(item?.system?.efeitosEscolhidos)
        && item.system.efeitosEscolhidos.includes("arteDeCombate")))
      bonus.arte = PERITO_BONUS;
  }
  return bonus;
}

/** Atributos com Resistência Maior escolhida (sem repetir — LB p. 57). */
export function resistenciaMaiorAtributos(itens) {
  const atributos = [];
  for (const item of itensCriacaoSeguros(itens)) { // onda 229
    const e = escolhaAptidaoGenerica(item);
    if (e?.aptidaoId === "resistenciaMaior" && e.escolhaId && !atributos.includes(e.escolhaId)) {
      atributos.push(e.escolhaId);
    }
  }
  return atributos;
}

/**
 * Avisos (nunca bloqueio) das genéricas: escolha faltando e mesma
 * categoria comprada 2× (LB p. 57 — só vale uma, para categoria
 * diferente). `atributosLegado`: ids marcados no campo antigo
 * `atributos.<id>.resistenciaMaior` (checkbox removido na v2.40.2) —
 * com um item Resistência Maior sem escolha, a marcação antiga conta
 * como a escolha, então o aviso de escolha faltando não aparece.
 */
export function avisosAptidoesGenericas(itens, opcoes = {}) {
  const atributosLegado = lerSeguro(opcoes, "atributosLegado") ?? []; // onda 229
  const avisos = [];
  const vistos = new Map();
  let rmSemEscolha = 0;
  for (const item of itensCriacaoSeguros(itens)) { // onda 229
    const e = escolhaAptidaoGenerica(item);
    if (!e) continue;
    if (!e.escolhaId) {
      if (e.aptidaoId === "resistenciaMaior") rmSemEscolha++;
      else avisos.push(`${nomeSeguro(item) || "?"}: escolha a perícia na ficha da aptidão — sem escolha, o benefício não é aplicado (LB p. 76).`);
      continue;
    }
    const chave = `${e.aptidaoId}:${e.escolhaId}`;
    if (vistos.has(chave)) {
      avisos.push(`${nomeSeguro(item) || "?"}: ${e.nome} já foi comprado para ${e.escolhaNome} — aptidão genérica só pode ser comprada de novo para categoria diferente, e o benefício não acumula (LB p. 57). Confirme com o mestre.`);
    } else vistos.set(chave, item);
  }
  if (rmSemEscolha > 0 && !listaSegura(atributosLegado).length) { // onda 193: string não suprime
    avisos.push(`Resistência Maior: escolha o atributo na ficha da aptidão — sem escolha, a re-rolagem não é oferecida (LB p. 76).`);
  }
  return avisos;
}

/**
 * LB p. 271–272. Tabela completa de tamanhos (v2.9.0 — antes só havia
 * `alcanceCC`). Campos: forcaVigor (ajuste em Força e Vigor),
 * ataqueContraMedio (ajuste de CC e CD contra um Médio — só vale
 * quando o alvo se defende com Esquiva, Bloqueio ou Antecipar; não é
 * possível bloquear ataques de inimigos 2+ categorias maiores),
 * alcanceCC, furtividade (precisão de Furtividade), intimidar (testes
 * de Intimidar e Difs para resistir a medo; anula-se contra oponentes
 * do mesmo tamanho), deslocamento (não pode reduzir a movimentação a
 * menos de 1 m), altura e peso (referência). A partir de Imenso: se
 * todos os inimigos à frente dentro do alcance CC forem 3+ categorias
 * menores, ataca todos ao mesmo tempo com um só teste de CC (sem
 * aptidões de manobra).
 */
export const TAMANHOS = [
  { id: "minusculo", nome: "Minúsculo", token: 0.25, forcaVigor: -7, ataqueContraMedio: 2, alcanceCC: 1, furtividade: 5, intimidar: -2, deslocamento: -12, altura: "15 cm ou menos", peso: "125 g ou menos" },
  { id: "diminuto", nome: "Diminuto", token: 0.4, forcaVigor: -5, ataqueContraMedio: 1, alcanceCC: 1, furtividade: 3, intimidar: -2, deslocamento: -9, altura: "15 cm a 30 cm", peso: "125 g a 0,5 kg" },
  { id: "miudo", nome: "Miúdo", token: 0.6, forcaVigor: -3, ataqueContraMedio: 1, alcanceCC: 1, furtividade: 2, intimidar: -1, deslocamento: -6, altura: "30 cm a 60 cm", peso: "0,5 kg a 4 kg" },
  { id: "pequeno", nome: "Pequeno", token: 0.8, forcaVigor: -1, ataqueContraMedio: 0, alcanceCC: 1, furtividade: 1, intimidar: -1, deslocamento: -3, altura: "60 cm a 1,2 m", peso: "4 kg a 30 kg" },
  { id: "medio", nome: "Médio", token: 1, forcaVigor: 0, ataqueContraMedio: 0, alcanceCC: 1, furtividade: 0, intimidar: 0, deslocamento: 0, altura: "1,2 m a 2,4 m", peso: "30 kg a 250 kg" },
  { id: "grande", nome: "Grande", token: 2, forcaVigor: 1, ataqueContraMedio: 0, alcanceCC: 2, furtividade: -1, intimidar: 1, deslocamento: 3, altura: "2,4 m a 4,8 m", peso: "250 kg a 2 t" },
  { id: "enorme", nome: "Enorme", token: 3, forcaVigor: 3, ataqueContraMedio: 0, alcanceCC: 3, furtividade: -2, intimidar: 1, deslocamento: 6, altura: "4,8 m a 9,6 m", peso: "2 t a 16 t" },
  { id: "imenso", nome: "Imenso", token: 4, forcaVigor: 5, ataqueContraMedio: 0, alcanceCC: 4, furtividade: -3, intimidar: 2, deslocamento: 9, altura: "9,6 m a 19,2 m", peso: "16 t a 125 t" },
  { id: "colossal", nome: "Colossal", token: 5, forcaVigor: 7, ataqueContraMedio: 0, alcanceCC: 5, furtividade: -5, intimidar: 2, deslocamento: 12, altura: "19,2 m a 38,4 m", peso: "125 t a 1.000 t" },
  { id: "incrivel", nome: "Incrível", token: 6, forcaVigor: 9, ataqueContraMedio: 0, alcanceCC: 6, furtividade: -7, intimidar: 3, deslocamento: 15, altura: "38,4 m ou mais", peso: "1.000 t ou mais" }
];

/** Tamanho do catálogo por id (ou null) — v2.9.0. */
export function tamanhoPorId(id) {
  return TAMANHOS.find((t) => t.id === id) ?? null;
}

/** Decisão 15 (Ricardo 2026-12-28) — Lado do token em
 * quadrados por categoria. Acima do Médio, escala mantida
 * (Grande 2 … Incrível 6); abaixo, frações novas (Pequeno
 * 0,8; Miúdo 0,6; Diminuto 0,4; Minúsculo 0,25). O livro
 * (LB pp.271–272) dá as categorias, não o footprint: escala
 * é desenho da casa. Id desconhecido/forjado = Médio (1). */
export function ladoTokenTamanho(id) {
  return tamanhoPorId(id)?.token ?? 1;
}

/**
 * Ajustes de tamanho de um atacante contra um defensor (LB p. 272).
 * O ajuste de ataque da tabela vale contra um Médio; contra outro
 * tamanho, usa-se a diferença entre os ajustes (tabela é relativa a
 * Médio). Retorna { ataque, furtividade, intimidar, deslocamento,
 * forcaVigor } do atacante, já relativos ao defensor.
 */
/**
 * Ajustes de tamanho de um atacante contra um defensor (LB p. 272).
 * O ajuste de ataque da tabela vale contra um Médio; contra outro
 * tamanho, usa-se a diferença entre os ajustes (tabela é relativa a
 * Médio). Retorna { ataque, furtividade, intimidar, deslocamento,
 * forcaVigor } do atacante, já relativos ao defensor.
 * v2.22.0 — Correção: o livro concede o bônus de ataque só a quem
 * ataca um alvo MAIOR ("+1 em CC e CD para cada 2 categorias de
 * diferença ao atacar um alvo maior", LB p. 272). A fórmula antiga
 * (a.ataqueContraMedio − d.ataqueContraMedio) dava −2 para Grande vs
 * Minúsculo — penalidade que o livro não prevê; atacar alvo menor
 * não penaliza nem bonifica. `ataqueContraMedio` da tabela já é
 * floor(máx(0, 4 − índice)/2), ou seja, a mesma regra.
 */
export function ajustesTamanho(atacanteId, defensorId) {
  const a = tamanhoPorId(atacanteId) ?? tamanhoPorId("medio");
  const d = tamanhoPorId(defensorId) ?? tamanhoPorId("medio");
  return {
    ataque: ajusteAtaquePorTamanho(atacanteId, defensorId),
    furtividade: a.furtividade ?? 0,
    intimidar: TAMANHOS.indexOf(a) === TAMANHOS.indexOf(d) ? 0 : (a.intimidar ?? 0), // LB p.272: anula contra mesmo tamanho
    deslocamento: a.deslocamento ?? 0,
    forcaVigor: a.forcaVigor ?? 0
  };
}

// v2.22.0 — Regra de tamanho, nº 1 (LB p. 272): "+1 em CC e CD para cada
// 2 categorias de diferença ao atacar um alvo maior". Só vale quando o
// alvo defende com Esquiva, Bloqueio ou Antecipar. Nunca negativo.
export function ajusteAtaquePorTamanho(atacanteId, defensorId) {
  const a = TAMANHOS.indexOf(tamanhoPorId(atacanteId) ?? tamanhoPorId("medio"));
  const d = TAMANHOS.indexOf(tamanhoPorId(defensorId) ?? tamanhoPorId("medio"));
  return Math.floor(Math.max(0, d - a) / 2);
}

// Decisão 23 (Ricardo 2026-12-28, "Literal do livro") — Manobras
// Especiais (LB p. 267): "Caso o alvo seja maior do que você, ele
// recebe +1 de precisão em sua defesa e +1 adicional para cada
// categoria de tamanho acima da sua." 1 categoria acima = +2,
// 2 = +3, 3 = +4; alvo igual/menor sem bônus (livro não dá
// penalidade); sem teto no texto. Fonte única: plano, cartão e
// rolagem leem daqui; categorias pelo tamanho efetivo (decisão
// 15, temporário conta).
export function bonusDefesaManobraEspecialTamanho(categoriasAcima) {
  const acima = Math.floor(Number(categoriasAcima));
  return Number.isFinite(acima) && acima > 0 ? 1 + acima : 0;
}

// v2.22.0 — Índice da categoria na tabela (Minúsculo 0 … Incrível 9);
// −1 quando o id não existe.
export function indiceTamanho(id) {
  return TAMANHOS.findIndex((t) => t.id === id);
}

// v2.22.0 — Converte o nome do tamanho (com ou sem acento, qualquer
// caixa) para o id da tabela; null quando não corresponde a nada.
// Aceita "Média"/"medio", "Miúdo"/"miudo", "Incrível"/"incrivel" etc.
export function tamanhoIdPorNome(nome) {
  // v2.41.0 (bloco 2) — correção: lia `texto` (inexistente) em vez
  // do parâmetro `nome` e retornava antes do mapa — ReferenceError
  // em tamanhoEfetivoDe(), chamado no prepareDerivedData de TODO
  // ator: os derivados (habilidades etc.) nunca eram calculados e
  // os chips CC/CD/ESQ/LM mostravam 0 (a Principal mascarava com
  // o fallback 3). Mesma classe do chaveCla corrigido no bloco 1.
  // Onda 91 — feminino completo; nome não-string não lança.
  const norm = (typeof nome === "string" ? nome : "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const mapa = { minusculo: "minusculo", minuscula: "minusculo", diminuto: "diminuto", diminuta: "diminuto", miudo: "miudo", miuda: "miudo", pequeno: "pequeno", pequena: "pequeno", medio: "medio", media: "medio", grande: "grande", enorme: "enorme", imenso: "imenso", colossal: "colossal", incrivel: "incrivel" };
  return mapa[norm] ?? null;
}

// v2.22.0 — Regra de tamanho, nº 7 (LB p. 272): "não é possível bloquear
// ataques de inimigos 2 ou mais categorias maiores".
export function podeBloquear(atacanteId, defensorId) {
  return indiceTamanho(atacanteId) - indiceTamanho(defensorId) < 2;
}

// v2.22.0 — Regra de tamanho, nº 9 (LB p. 272): a partir de Imenso, se
// todos os inimigos à frente dentro do alcance CC forem 3+ categorias
// menores, ataca todos de uma vez com um só teste de CC (sem aptidões
// de manobra).
export function podeAtacarTodosImenso(tamanhoId) {
  return indiceTamanho(tamanhoId) >= 7;
}

// v2.22.0 — Regra de tamanho, nº 5 (LB p. 272): "O modificador de
// deslocamento não pode reduzir a movimentação a menos de 1 metro".
export function deslocamentoComTamanho(base, tamanhoId) {
  const tam = tamanhoPorId(tamanhoId) ?? tamanhoPorId("medio");
  return Math.max(1, finitoOu(base) + tam.deslocamento);
}

// v2.22.0 — Baika no Jutsu (LB p. 151–152): Nv 1 — roliço (sem aumento de
// tamanho, só Nikudan Sensha); Nv 4 — Grande; Nv 5 — Enorme; Nv 6 —
// Imenso. Nv 2 e 3 não aumentam o tamanho (só liberam Nikudan Sensha e
// Bunbun Baika). Custo: Nv 1 = 1, Nv 4 = 3, Nv 5 = 4, Nv 6 = 5.
export function baikaTamanhoPorNivel(nivelBruto) {
  const nivel = inteiroEntre(nivelBruto, 0, 10);
  if (nivel >= 6) return { tamanhoId: "imenso", custoChakra: 5 };
  if (nivel >= 5) return { tamanhoId: "enorme", custoChakra: 4 };
  if (nivel >= 4) return { tamanhoId: "grande", custoChakra: 3 };
  return { tamanhoId: null, custoChakra: 1 };
}

// v2.22.0 — Tamanhos que o Baika no Jutsu pode atingir num dado nível
// (a escolha fica com o jogador; custo de cada um como acima).
export function baikaTamanhosDisponiveis(nivelBruto) {
  const nivel = inteiroEntre(nivelBruto, 0, 10);
  const lista = [];
  if (nivel >= 4) lista.push({ tamanhoId: "grande", custoChakra: 3 });
  if (nivel >= 5) lista.push({ tamanhoId: "enorme", custoChakra: 4 });
  if (nivel >= 6) lista.push({ tamanhoId: "imenso", custoChakra: 5 });
  return lista;
}

// v2.22.0 — Forma Bijuu (H1 p. 25): tamanho Enorme; Nv 8 — Imenso;
// Nv 10 — Colossal.
export function tamanhoFormaBijuu(nivelBruto) {
  const nivel = inteiroEntre(nivelBruto, 0, 10);
  if (nivel >= 10) return "colossal";
  if (nivel >= 8) return "imenso";
  return "enorme";
}

// v2.22.0 — Yamata no Jutsu (H2 pp. 41–42): forma Enorme no Nv 1;
// Imenso no Nv 2.
export function tamanhoYamata(nivelBruto) {
  return inteiroEntre(nivelBruto, 0, 10) >= 2 ? "imenso" : "enorme";
}

// v2.22.0 — Resolve o tamanho efetivo do ator a partir do tamanho base
// (campo da ficha) e das transformações ativas. Prioridade quando há
// mais de uma ao mesmo tempo (decisão L1 — o livro não define): Forma
// Bijuu > Baika no Jutsu > Monstro de Água > Yamata no Jutsu; o mestre
// decide em conflito. Devolve { baseId, efetivoId, temporario } onde
// `temporario` é { origem, tamanhoId } ou null.
export function tamanhoEfetivoDe(arg = {}) {
  // Onda 238: arg null/getter não lança; monstroDeAgua "false" não liga.
  const tamanhoBase = lerSeguro(arg, "tamanhoBase") ?? "medio";
  const baika = lerSeguro(arg, "baika") ?? null;
  const formaBijuuNivel = lerSeguro(arg, "formaBijuuNivel") ?? 0;
  const monstroDeAgua = lerSeguro(arg, "monstroDeAgua") ?? false;
  const yamataNivel = lerSeguro(arg, "yamataNivel") ?? 0;
  const baseId = tamanhoIdPorNome(tamanhoBase) ?? "medio";
  let temporario = null;
  // Onda 103: transformação sem tamanho válido (Baika Nv<4, modo
  // primitivo/forjado, tamanhoId lixo) não vira temporário fantasma.
  const baikaNivel = baika && typeof baika === "object"
    ? inteiroEntre(lerSeguro(baika, "nivel") ?? 0, 0, 10) : 0;
  const baikaGravado = baika && typeof baika === "object"
    ? tamanhoPorId(lerSeguro(baika, "tamanhoId"))?.id ?? null : null;
  // LB p.152: nível conhecido fecha o teto (Nv<4 só roliço;
  // Grande Nv4/Enorme Nv5/Imenso Nv6) — tamanho gravado acima
  // do nível cai p/ o teto; escolha menor válida é respeitada.
  // Sem nível gravado (legado) mantém o tamanho gravado.
  const baikaTamanho = baikaNivel > 0
    ? (baikaTamanhosDisponiveis(baikaNivel)
        .some((d) => d.tamanhoId === baikaGravado)
        ? baikaGravado
        : baikaTamanhoPorNivel(baikaNivel).tamanhoId)
    : baikaGravado;
  if (inteiroEntre(formaBijuuNivel, 0, 10) > 0) temporario = { origem: "formaBijuu", tamanhoId: tamanhoFormaBijuu(formaBijuuNivel) };
  else if (baikaTamanho) temporario = { origem: "baika", tamanhoId: baikaTamanho };
  else if (ligadoOu(monstroDeAgua)) temporario = { origem: "monstroDeAgua", tamanhoId: "enorme" };
  else if (inteiroEntre(yamataNivel, 0, 10) > 0) temporario = { origem: "yamata", tamanhoId: tamanhoYamata(yamataNivel) };
  const efetivoId = temporario?.tamanhoId ?? baseId;
  return { baseId, efetivoId, temporario };
}

// v2.22.0 — Banshō Ten'in (H1 p. 72): o custo de chakra da atração varia
// pelo tamanho do alvo: Pequeno +1, Médio +3, Grande +5, Enorme +7,
// Imenso +9. (O efeito ainda não está no catálogo — TODO da v2.22.0;
// a tabela fica pronta aqui para quando entrar.)
export const CUSTO_ATRAIR_BANSHO = { pequeno: 1, medio: 3, grande: 5, enorme: 7, imenso: 9 };
export function custoAtrairBansho(tamanhoId) {
  const id = textoOu(tamanhoId); // onda 164: [id]/obj não coage chave
  return Object.hasOwn(CUSTO_ATRAIR_BANSHO, id) ? CUSTO_ATRAIR_BANSHO[id] : 3; // onda 154: "constructor" devolvia função
}

/* =========================================================================
 * TABELA DE ARMAS (v2.9.0; v2.26.0 completa p. 139) — Livro Básico, p. 137–139.
 * -------------------------------------------------------------------------
 * Transcrição da tabela impressa (colunas: Arma, Preço, Dano, Alcance,
 * Crítico, Compartimentos, Tipo). Campos: id, nome, classe ("Simples" |
 * "Marcial"), categoria ("Leve" | "Mediana" | "Longa" | "Pesada" |
 * "Arremesso" | "Disparo" | "Explosivo" | "Munição"), preco (Ryos; null = "—" no
 * livro), danoArma (null = "—"; 0 = "+0"), danoTexto (texto original
 * quando é duplo, ex.: "+1/+1" — uma arma em cada mão), alcance (m;
 * 0 = "—"), alcanceTexto (quando é área, ex.: "5 m de diâmetro"),
 * critico, itensPorComp, compartimentos, tipo, minProjeteis (mínimo
 * por ataque, só arremesso), notas, manobrasSemPenalidade (v2.68.0: ids de manobra especial
 * sem penalidades comuns, so onde LB p. 131-133 indica; ausente =
 * nao consta, nao afirmar).
 * O dano de arma da tabela é usado por Criar Arma, Puxar Projétil,
 * Disparar e Lançar Projétil (ver `armaTabelaPorNome` e
 * `danoArmaTabela`). Preço "—" = o livro não lista preço.
 * ========================================================================= */
export const TABELA_ARMAS = [
  // --- Armas Simples ---
  { id: "ataqueDesarmado", nome: "Ataque Desarmado", classe: "Simples", categoria: "Leve", preco: null, danoArma: 0, danoTexto: "+0", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: null, compartimentos: null, tipo: "Esmagamento", minProjeteis: null, notas: "" },
  { id: "espadaCurta", nome: "Espada Curta", classe: "Simples", categoria: "Leve", preco: 8, danoArma: 2, danoTexto: "+2", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "tanto", nome: "Tantō", classe: "Simples", categoria: "Leve", preco: 10, danoArma: 2, danoTexto: "+2", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "tonfa", nome: "Tonfa (par)", classe: "Simples", categoria: "Leve", preco: 8, danoArma: 1, danoTexto: "+1/+1", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "Um par: +1 em cada mão." },
  { id: "clava", nome: "Clava", fonte: "GAS p. 62, 69", classe: "Simples", categoria: "Leve", preco: null, danoArma: 2, danoTexto: "+2", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "" },
  { id: "lanca", nome: "Lança", classe: "Simples", categoria: "Mediana", preco: 2, danoArma: 3, danoTexto: "+3", alcance: 10, alcanceTexto: "10 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "" },
  { id: "maca", nome: "Maça", classe: "Simples", categoria: "Mediana", preco: 12, danoArma: 3, danoTexto: "+3", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "" },
  { id: "ninjaTo", nome: "Ninja-tō", fonte: "GAS p. 65, 70", classe: "Marcial", categoria: "Leve", preco: 20, danoArma: 1, danoTexto: "+1", alcance: 0, alcanceTexto: "—", critico: "14-15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "bastaoD", nome: "Bastão (D)", classe: "Simples", categoria: "Longa", preco: null, danoArma: 2, danoTexto: "+2/+2", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "Duas pontas: +2 em cada extremidade." },
  { id: "pique", nome: "Pique", classe: "Simples", categoria: "Longa", preco: 2, danoArma: 3, danoTexto: "+3", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "" },
  { id: "tacape", nome: "Tacape", classe: "Simples", categoria: "Pesada", preco: null, danoArma: 4, danoTexto: "+4", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "" },
  { id: "senbon", nome: "Senbon", classe: "Simples", categoria: "Arremesso", preco: 3, danoArma: 1, danoTexto: "+1", alcance: 20, alcanceTexto: "20 m", critico: "15-16", itensPorComp: 15, compartimentos: 1, tipo: "Perfuração", minProjeteis: 3, notas: "CC ou CD; preço por unidade." },
  { id: "shuriken", nome: "Shuriken", classe: "Simples", categoria: "Arremesso", preco: 3, danoArma: 1, danoTexto: "+1", alcance: 20, alcanceTexto: "20 m", critico: "15-16", itensPorComp: 30, fonte: "GAS p. 67, 69", compartimentos: 1, tipo: "Perfuração", minProjeteis: 3, notas: "Preço por unidade." },
  { id: "kunai", nome: "Kunai", classe: "Simples", categoria: "Arremesso", preco: 2, danoArma: 1, danoTexto: "+1", alcance: 15, alcanceTexto: "15 m", critico: "15-16", itensPorComp: 10, compartimentos: 1, tipo: "Perfuração", minProjeteis: 3, notas: "CC ou CD; preço por unidade." },
  { id: "arcoCurto", nome: "Arco Curto", classe: "Simples", categoria: "Disparo", preco: 30, danoArma: 1, danoTexto: "+1", alcance: 25, alcanceTexto: "25 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "" },
  { id: "bestaLeve", nome: "Besta Leve", classe: "Simples", categoria: "Disparo", preco: 35, danoArma: 2, danoTexto: "+2", alcance: 25, alcanceTexto: "25 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Recarregar: ação de movimento; exige duas mãos (LB p. 130)." },
  { id: "tarjaExplosivaTabela", nome: "Tarja Explosiva", classe: "Simples", categoria: "Explosivo", preco: 10, danoArma: 4, danoTexto: "4", alcance: 0, alcanceTexto: "5 m de diâmetro", critico: "—", itensPorComp: 6, compartimentos: 1, tipo: "Fogo", minProjeteis: null, notas: "Preço por unidade; ver a ferramenta Tarja Explosiva (LB p. 134–135)." },
  { id: "bombaFumacaTabela", nome: "Bomba de Fumaça", classe: "Simples", categoria: "Explosivo", preco: 10, danoArma: null, danoTexto: "—", alcance: 0, alcanceTexto: "10 m de diâmetro", critico: "—", itensPorComp: 6, compartimentos: 1, tipo: "—", minProjeteis: null, notas: "Preço por unidade; ver a ferramenta Bomba de Fumaça (LB p. 130)." },
  { id: "bombaLuminosaTabela", nome: "Bomba Luminosa", classe: "Simples", categoria: "Explosivo", preco: 10, danoArma: null, danoTexto: "—", alcance: 0, alcanceTexto: "10 m de diâmetro", critico: "—", itensPorComp: 6, compartimentos: 1, tipo: "—", minProjeteis: null, notas: "Preço por unidade." },
  // --- Armas Marciais ---
  { id: "aianNakkuru", nome: "Aian Nakkuru (par)", classe: "Marcial", categoria: "Leve", preco: 100, danoArma: 1, danoTexto: "+1/+1", alcance: 15, alcanceTexto: "15 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "Um par: +1 em cada mão." },
  { id: "kousenTabela", nome: "Kousen (15 m)", classe: "Marcial", categoria: "Leve", preco: 2, danoArma: null, danoTexto: "—", alcance: 0, alcanceTexto: "—", critico: "—", itensPorComp: 1, compartimentos: 1, tipo: "—", minProjeteis: null, notas: "Kousen de 15 m; ver a ferramenta Kousen (manobra Amarrar, LB p. 132)." },
  { id: "nunchaku", nome: "Nunchaku", fonte: "GAS p. 65–66, 70", classe: "Marcial", categoria: "Leve", preco: 2, danoArma: 2, danoTexto: "+2 (+3)", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "Punho de Ferro até +3 (opcional, sem Ambidestria); conta como Ataque Desarmado p/ benefícios e manobras; +1 Bloquear (não acumula com Ambidestria) (GAS p. 65–66)." , manobrasSemPenalidade: ["agarrar", "desarmar"] },
  { id: "sai", nome: "Sai (par)", classe: "Marcial", categoria: "Leve", preco: 5, danoArma: 1, danoTexto: "+1/+1", alcance: 20, alcanceTexto: "20 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Um par: +1 em cada mão." , manobrasSemPenalidade: ["desarmar"] },
  { id: "wakizashi", nome: "Wakizashi", classe: "Marcial", categoria: "Leve", preco: 15, danoArma: 2, danoTexto: "+2", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "chicote", nome: "Chicote", fonte: "GAS p. 61, 71", classe: "Marcial", categoria: "Mediana", preco: 1, danoArma: 1, danoTexto: "+1", alcance: 6, alcanceTexto: "6 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" , manobrasSemPenalidade: ["agarrar", "desarmar", "derrubar"] },
  { id: "chokuto", nome: "Chokutō", classe: "Marcial", categoria: "Mediana", preco: 20, danoArma: 4, danoTexto: "+4", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "cimitarra", nome: "Cimitarra", fonte: "GAS p. 61", classe: "Marcial", categoria: "Mediana", preco: 20, danoArma: 2, danoTexto: "+2", alcance: 0, alcanceTexto: "—", critico: "14-15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "Crítico: Sangrando 1 por 3 de dano base (em vez de 4); não atropela mesmo com Guerreiro (GAS p. 61)." },
  { id: "correnteCravos", nome: "Corrente com Cravos", fonte: "GAS p. 62, 71", classe: "Marcial", categoria: "Mediana", preco: 25, danoArma: 2, danoTexto: "+2", alcance: 6, alcanceTexto: "6 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "" , manobrasSemPenalidade: ["agarrar", "desarmar", "derrubar"] },
  { id: "espadaLonga", nome: "Espada Longa", fonte: "GAS p. 63", classe: "Marcial", categoria: "Mediana", preco: 15, danoArma: 4, danoTexto: "+4", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte/Perfuração", minProjeteis: null, notas: "Tipo Corte ou Perfuração, à escolha no ataque (GAS p. 63)." },
  { id: "florete", nome: "Florete", fonte: "GAS p. 63", classe: "Marcial", categoria: "Mediana", preco: 20, danoArma: 2, danoTexto: "+2", alcance: 0, alcanceTexto: "—", critico: "14-15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Sem Acuidade: −1 de dano; Defesa Debilitada do crítico não removível com ação completa; não atropela com Guerreiro (GAS p. 63)." },
  { id: "katana", nome: "Katana", classe: "Marcial", categoria: "Mediana", preco: 20, danoArma: 3, danoTexto: "+3", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "machado", nome: "Machado", fonte: "GAS p. 65, 71", classe: "Marcial", categoria: "Mediana", preco: 10, danoArma: 4, danoTexto: "+4 (+2)", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Corte", minProjeteis: null, notas: "Ataque brutal: movimento + padrão = +2 dano de arma, sem aptidões de manobra nesse ataque (GAS p. 65)." },
  { id: "shuangGou", nome: "Shuang Gou", fonte: "GAS p. 67", classe: "Marcial", categoria: "Mediana", preco: 10, danoArma: 1, danoTexto: "+1/+1(3)", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 2, compartimentos: 1, tipo: "Corte/Perfuração", minProjeteis: null, notas: "Par de espadas-gancho: dano 1 com uma, 3 em par; pode usar com uma mão e com Acuidade; ambidestria só com outra igual (GAS p. 67).", manobrasSemPenalidade: ["desarmar", "agarrar", "derrubar"] },
  { id: "marteloGuerra", nome: "Martelo de Guerra", fonte: "GAS p. 65, 71", classe: "Marcial", categoria: "Mediana", preco: 12, danoArma: 3, danoTexto: "+3", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Esmagamento", minProjeteis: null, notas: "Ignora 2 de dureza de objetos/corpos (GAS p. 65)." },
  // --- v2.26.0 — Armas da p. 139 (continuação da seção ARMAS MARCIAIS) ---
  { id: "foice", nome: "Foice", classe: "Marcial", categoria: "Longa", preco: 18, danoArma: 4, danoTexto: "+4", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 2, tipo: "Corte", minProjeteis: null, notas: "Bloquear desarmado contra ela: −1 de precisão no teste de CC (LB p. 131)." },
  { id: "lequeGigante", nome: "Leque Gigante", fonte: "GAS p. 64–65, 71", classe: "Marcial", categoria: "Longa", preco: 100, danoArma: 2, danoTexto: "+2 (+4)", alcance: 2, alcanceTexto: "2 m", critico: "15-16", itensPorComp: 1, compartimentos: 2, tipo: "Esmagamento", minProjeteis: null, notas: "Pré-req. Des 8; afiado/energizado por Fuuton dano +4; Fuuton sem selos; Potencializar/Técnica Poderosa/Domínio do Vento grátis p/ Fuuton (com pré-req); efeito Flutuar; não pode ser criado por Criar Arma (GAS p. 64–65)." },
  { id: "espadaDuasLaminas", nome: "Espada de Duas Lâminas (D)", fonte: "GAS p. 62, 72", classe: "Marcial", categoria: "Pesada", preco: 100, danoArma: 2, danoTexto: "+2/+2(+5)", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 2, tipo: "Corte", minProjeteis: null, notas: "Arma dupla: +2 em cada extremidade; com Ambidestria o dano vira +5 (GAS p. 62)." },
  { id: "espadaGrande", nome: "Espada Grande", classe: "Marcial", categoria: "Pesada", preco: 20, danoArma: 5, danoTexto: "+5", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 2, tipo: "Corte", minProjeteis: null, notas: "" },
  { id: "machadoGrande", nome: "Machado Grande", classe: "Marcial", categoria: "Pesada", preco: 50, danoArma: 5, danoTexto: "+5 (+1)", alcance: 0, alcanceTexto: "—", critico: "15-16", itensPorComp: 1, compartimentos: 2, tipo: "Corte", minProjeteis: null, notas: "Ação completa: +1 dano de arma; sem aptidões de manobra (LB p. 133)." },
  { id: "fuumaGigante", nome: "Fuuma Shuriken Gigante", classe: "Marcial", categoria: "Arremesso", preco: 10, danoArma: 5, danoTexto: "+5", alcance: 20, alcanceTexto: "20 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Pré-req. For/Des 12; 1 por ação; alvo testa Vigor Dif 7+Des ou fica Caído (LB p. 131)." },
  { id: "fuumaLaminaReta", nome: "Fuuma Shuriken Lâmina Reta", classe: "Marcial", categoria: "Arremesso", preco: 15, danoArma: 3, danoTexto: "+3", alcance: 20, alcanceTexto: "20 m", critico: "15-16", itensPorComp: 2, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Pré-req. For/Des 10 + Ponto Cego; Finta com Des ao puxar o Kousen (LB p. 131–132)." },
  { id: "fuumaKageFusha", nome: "Fuuma Shuriken Kage Fushä", classe: "Marcial", categoria: "Arremesso", preco: 20, danoArma: 2, danoTexto: "+2", alcance: 20, alcanceTexto: "20 m", critico: "14-15-16", itensPorComp: 2, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Pré-req. For/Des 8 + Ponto Cego; não recebe Crítico Aprimorado (LB p. 132)." },
  { id: "arcoComposto", nome: "Arco Composto/Longo", classe: "Marcial", categoria: "Disparo", preco: 100, danoArma: 3, danoTexto: "+3", alcance: 10, alcanceTexto: "10 m + 2 m × Des", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Alcance 10 m + 2 m por nível de Destreza; exige duas mãos (LB p. 130, 139)." },
  { id: "arcoLongoGas", nome: "Arco Longo", fonte: "GAS p. 59, 72", classe: "Marcial", categoria: "Disparo", preco: 100, danoArma: 2, danoTexto: "+2", alcance: 15, alcanceTexto: "15 m + 3 m × Des", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Item distinto do Arco Composto no Guia: dano +2, alcance 15 m + 3× Destreza, duas mãos (GAS p. 59, tabela p. 72)." },
  { id: "bestaPesada", nome: "Besta Pesada", fonte: "GAS p. 59, 72", classe: "Marcial", categoria: "Disparo", preco: 50, danoArma: 5, danoTexto: "+5", alcance: 35, alcanceTexto: "35 m", critico: "15-16", itensPorComp: 1, compartimentos: 1, tipo: "Perfuração", minProjeteis: null, notas: "Recarregar: ação padrão; exige duas mãos (GAS p. 59; LB p. 130)." },
  { id: "flechas", nome: "Flechas para arcos", classe: "Simples", categoria: "Munição", preco: 1, danoArma: null, danoTexto: "—", alcance: 0, alcanceTexto: "—", critico: "—", itensPorComp: 20, compartimentos: 1, tipo: "—", minProjeteis: null, notas: "Preço por unidade; dividem o compartimento com o arco (LB p. 128, 139)." },
  { id: "virotes", nome: "Virotes para bestas", classe: "Simples", categoria: "Munição", preco: 1, danoArma: null, danoTexto: "—", alcance: 0, alcanceTexto: "—", critico: "—", itensPorComp: 20, compartimentos: 1, tipo: "—", minProjeteis: null, notas: "Preço por unidade; dividem o compartimento com a besta (LB p. 128, 139)." }
];

// v3.77.316 — armas novas do Guia + Kongounyoi na mesma tabela.
TABELA_ARMAS.push(...ARMAS_GUIA_AVANCADO);

const _semSufixoArma = (x) =>
  x.replace(/\s*\((?:par|d|[\d.,]+\s*m)\)\s*$/i, "").trim();
const _slugArma = (s) => textoOu(s).replace(/([a-z])([A-Z])/g, "$1-$2")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\s*\(.*?\)\s*/g, "").replace(/[^a-z0-9]+/g, "-")
  .replace(/-de-/g, "-").replace(/^-|-$/g, ""); // snsId = slug do ícone

// Onda 132 — índices preguiçosos da Tabela de Armas (1ª ocorrência
// vence, como o find): antes armaTabelaDoItem por snsId recalculava
// 3 slugs das 46 armas por chamada (101–178µs medidos; chamado por
// arma em cada render/preparo) e PorNome varria nome+regex (6µs).
let _indicesArmaTabela = null;
function _indicesArma() {
  if (_indicesArmaTabela) return _indicesArmaTabela;
  const porId = new Map(), porNome = new Map(), porNomeBase = new Map();
  const porSlug = new Map(); // slug -> [índice na tabela, arma]
  TABELA_ARMAS.forEach((a, i) => {
    if (!porId.has(a.id)) porId.set(a.id, a);
    const nome = a.nome.toLowerCase();
    if (!porNome.has(nome)) porNome.set(nome, a);
    const base = _semSufixoArma(nome);
    if (!porNomeBase.has(base)) porNomeBase.set(base, a);
    // slug do ícone varia: omite o "de" (espada-duas-laminas),
    // mantém em outros (martelo-de-guerra) e sufixa "(par)"/medida.
    for (const s of [_slugArma(a.id), _slugArma(a.nome),
      _slugArma(a.nome).replace(/-/g, "-de-")])
      if (!porSlug.has(s)) porSlug.set(s, [i, a]);
  });
  return (_indicesArmaTabela = { porId, porNome, porNomeBase, porSlug });
}

/** Arma da Tabela de Armas por id (ou null) — v2.9.0. */
export function armaTabelaPorId(id) {
  return _indicesArma().porId.get(id) ?? null;
}

/** Arma da Tabela de Armas por nome (insensível a maiúsculas; aceita o nome sem o "(par)" e sem o comprimento) — v2.9.0. */
export function armaTabelaPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  const { porNome, porNomeBase } = _indicesArma();
  const exato = porNome.get(n);
  if (exato) return exato;
  // v3.74.0 (Onda 65): parêntese legado só como sufixo conhecido
  // ((par)/(D)/medida) — "Kunai (falsa)" não vira Kunai.
  const base = _semSufixoArma(n);
  if (base !== n && /[()]/.test(base)) return null;
  return porNomeBase.get(base) ?? null;
}

/**
 * v3.42.0 (Onda 33) — Arma da Tabela do item: armaId/snsId manda
 * (renomear não perde dano/categoria/alcance, LB p. 137–139; id de
 * outra origem não vira arma da tabela pelo nome); nome só
 * legado/manual sem id.
 */
export function armaTabelaDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const armaId = textoTrim(item?.system?.armaId);
  if (armaId) return armaTabelaPorId(armaId);
  const snsId = textoTrim(item?.system?.snsId);
  if (snsId) {
    const slug = snsId.replace(/^sns\.arma\./, "");
    if (slug === snsId) return null;
    // v3.75.0 (Onda 66): sufixo legado só (par)/(d)/medida —
    // "katana-falsa" não vira katana por prefixo. Onda 132: entre
    // slug exato e base vence a arma mais cedo da tabela, como o
    // find antigo (não o slug exato a qualquer custo).
    const base = slug.replace(/-(?:par|d|\d+(?:-\d+)?-m)$/, "");
    const { porSlug } = _indicesArma();
    const exata = porSlug.get(slug);
    const daBase = base !== slug ? porSlug.get(base) : undefined;
    if (exata && daBase) return (exata[0] <= daBase[0] ? exata : daBase)[1];
    return (exata ?? daBase)?.[1] ?? null;
  }
  return armaTabelaPorNome(item?.name);
}

/** v3.60.0 (Onda 51) — Categoria efetiva da arma (LB p. 137–139):
 * armaId/snsId conhecido manda (categoria-texto digitada não muda
 * kunai Arremesso p/ Pesada nem katana Mediana p/ Leve); manual sem
 * id conhecido segue a categoria digitada; sem categoria, tabela
 * pelo nome legado (v2.43.2). */
export function categoriaEfetivaArma(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const temId = !!(textoTrim(item?.system?.armaId)
    || textoTrim(item?.system?.snsId));
  if (temId) {
    const tabela = armaTabelaDoItem(item);
    if (tabela) return tabela.categoria ?? "";
  }
  const cat = textoTrim(item?.system?.categoria);
  if (cat) return cat;
  return armaTabelaDoItem(item)?.categoria ?? "";
}

/**
 * v2.24.0 — Espadas da Tabela de Armas (LB p. 137–139) para a
 * cobertura do Espadachim (Samurai, H1 p. 76): "Usar Arma Marcial
 * para todos os tipos de espada, com exceção de armas pesadas". A
 * lista usa os nomes da tabela, normalizados (sem acento). Armas
 * pesadas não entram (nenhuma espada da tabela é Pesada — a
 * categoria Pesada vive em `categoria`, não no nome).
 */
export const ESPADAS_SAMURAI = [
  "katana", "chokuto", "espada longa", "espada curta", "tanto",
  "ninja-to", "wakizashi", "cimitarra", "florete"
];

// v3.76.0 (Onda 67): parêntese legado só como sufixo conhecido
// ((par)/(D)/medida) — "Katana (falsa)" não vira katana.
const _normArmaHud = (t) => textoOu(t).normalize("NFD") // onda 193: [nome] não vira katana
  .replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\s*\((?:par|d|[\d.,]+\s*m)\)\s*$/i, "").trim();

/** Nome/categoria da arma: armaId/snsId manda (v3.47.0 Onda 38 —
 * renomeada mantém, nome trocado com outro id não vira); string ou
 * item manual sem id resolve pelo nome legado. */
const _armaNomeCategoria = (armaOuNomeBruto) => {
  const armaOuNome = typeof armaOuNomeBruto === "object" && armaOuNomeBruto !== null
    ? { ...itemCriacaoSeguro(armaOuNomeBruto),
        categoria: lerSeguro(armaOuNomeBruto, "categoria") } : armaOuNomeBruto; // onda 238
  if (typeof armaOuNome === "object" && armaOuNome !== null
    && (textoTrim(armaOuNome.system?.armaId)
      || textoTrim(armaOuNome.system?.snsId))) {
    const tabela = armaTabelaDoItem(armaOuNome);
    return tabela ? { nome: tabela.nome, categoria: tabela.categoria } : null;
  }
  const nome = typeof armaOuNome === "string" ? armaOuNome : textoOu(armaOuNome?.name);
  const categoria = (typeof armaOuNome === "object"
    ? textoTrim(armaOuNome.system?.categoria ?? armaOuNome.categoria) : "")
    || armaTabelaPorNome(nome)?.categoria || ""; // onda 193: categoria lixo cai na tabela
  return { nome, categoria };
};

/** v2.69.0 — Espada leve/mediana derivada da arma (nome na lista +
 * categoria do item/tabela); o HUD não pergunta mais (H1 p. 76). */
export function ehEspadaLeveMediana(armaOuNome) {
  if (!armaOuNome) return false;
  const arma = _armaNomeCategoria(armaOuNome);
  if (!arma || !ESPADAS_SAMURAI.includes(_normArmaHud(arma.nome))) return false;
  return ["leve", "mediana"].includes(_normArmaHud(arma.categoria));
}

/** v2.69.0 — Katana derivada da arma equipada (Iaido, H1 p. 77). */
export function ehKatana(armaOuNome) {
  const arma = armaOuNome ? _armaNomeCategoria(armaOuNome) : null;
  return !!arma && _normArmaHud(arma.nome) === "katana";
}

/** v3.48.0 (Onda 39) — Item "Ataque Desarmado" do inventário:
 * armaId/snsId manda (renomeado mantém, nome trocado com outro id
 * não some do HUD); nome só legado/manual sem id. */
export function ehItemAtaqueDesarmado(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  if (!item || typeof item !== "object") return false;
  if (textoTrim(item.system?.armaId) || textoTrim(item.system?.snsId))
    return armaTabelaDoItem(item)?.id === "ataqueDesarmado";
  return ["desarmado", "ataque desarmado"]
    .includes(nomeSeguro(item).toLowerCase()); // onda 193
}

/**
 * v2.24.0 — Penalidade de proficiência com arma (LB p. 263):
 * armas marciais (e especiais) sem a aptidão Usar Arma correspondente
 * sofrem −3 de precisão; armas Simples qualquer um usa. `categorias`
 * são as categorias das aptidões "Usar Arma" do ator (o campo
 * `categoria` do talento — ex.: "Katana", "Espadas"); `temEspadachim`
 * é a aptidão restrita do Samurai (H1 p. 76), que cobre todas as
 * espadas da tabela, exceto pesadas. Armas especiais fora da Tabela
 * de Armas não têm classe nos dados do sistema — a penalidade delas
 * continua manual (TODO, ver README v2.24.0).
 * @returns {-3|0}
 */
/** v3.56.0 (Onda 47) — Entrada da Tabela de Armas de nome, id,
 * item (armaId/snsId manda; nome só legado/manual sem id) ou da
 * própria entrada. */
const _entradaArma = (armaOuNome) => {
  if (!armaOuNome) return null;
  if (typeof armaOuNome === "string")
    return armaTabelaPorId(armaOuNome.trim()) ?? armaTabelaPorNome(armaOuNome);
  if (lerSeguro(armaOuNome, "system") || lerSeguro(armaOuNome, "name"))
    return armaTabelaDoItem(armaOuNome); // onda 238
  return armaOuNome;
};

export function bonusElementoNatural(poderId, posseIds = []) {
  const posse = new Set([...iteravelOu(posseIds)]);
  if (poderId === "suiton" && posse.has("elementoNaturalSuiton")) return 2;
  if (poderId === "doton" && posse.has("elementoNaturalTerra")) return 1;
  if (poderId === "fuuton" && posse.has("tubosDeAr")) return 2; // Tubos de Ar (H2 p. 49)
  // R17 (LB pp.180-181 × p.91): Elemento Natural: Katon NÃO soma
  // +2 — o +2 citado é o bônus de dano do elemento Katon, já em
  // danoAdicional do poder; com o poder, o Sopro segue as regras
  // comuns. Sem o poder, o Sopro 4 da aptidão tem fórmula própria
  // (dano Espírito +2, custo ½Espírito p/ cima — planoUchiha).
  return 0;
}

/** Tesouros Sagrados (H2 p. 137–140): enquanto empunha, perde
 * temporariamente 10% do chakra, não acumulável entre Tesouros.
 * Bastão de Yagura não é Tesouro (sem consumo). Item equipado por
 * id estável (equipamentoId/snsId), quantidade > 0. */
export const TESOUROS_SAGRADOS = Object.freeze(
  ["bashousen", "koukinjou", "shichiseiken", "benihisago"]);
export function consumoTesouroChakra(itens, chakraMax) {
  const max = Math.max(0, Math.floor(
    typeof chakraMax === "number" && Number.isFinite(chakraMax)
      ? chakraMax : 0));
  const empunhando = [];
  for (const item of iteravelOu(itens)) {
    if (item?.type !== "equipamento"
      || item.system?.equipada !== true) continue;
    const qtd = item.system?.quantidade;
    if (typeof qtd === "number" && qtd <= 0) continue;
    const id = TESOUROS_SAGRADOS.find((t) =>
      item.system?.equipamentoId === t
      || item.system?.snsId === `sns.equipamento.${t}`);
    if (id && !empunhando.includes(id)) empunhando.push(id);
  }
  if (!empunhando.length) return { empunhando, perda: 0, max };
  const novoMax = Math.floor(max * 0.9);
  return { empunhando, perda: max - novoMax, max: novoMax };
}
export function penalidadeUsarArma(armaOuNome, categorias = [], temEspadachim = false, posseIds = []) {
  const entrada = _entradaArma(armaOuNome);
  if (!entrada || lerSeguro(entrada, "classe") !== "Marcial") return 0; // onda 238
  // v2.41.0 (bloco 2) — correção: a linha do helper `norm` tinha
  // virado `return (texto ?? ...)` (`texto` inexistente) —
  // ReferenceError ao atacar com arma marcial.
  const norm = (t) => textoOu(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 193
  const nomeArma = norm(textoOu(lerSeguro(entrada, "nome")).replace(/\s*\(.*?\)\s*/g, "").trim());
  const coberto = [...iteravelOu(categorias)].some((c) => {
    // v2.47.0 — escolha estruturada grava o id da arma (ex.: "katana").
    const porId = TABELA_ARMAS.find((a) => a.id === c);
    const cc = norm(porId ? porId.nome.replace(/\s*\(.*?\)\s*/g, "") : c);
    if (!cc) return false;
    // v3.61.0 (Onda 52): id/nome inteiro manda — substring qualquer
    // ("Kat") não cobre a arma; prefixo digitado ("Usar Arma: X") sim.
    if (cc === nomeArma || cc.endsWith(` ${nomeArma}`)
      || cc.endsWith(`: ${nomeArma}`)) return true;
    // v2.24.0 — o grupo "Espadas" (ou "Espada") cobre qualquer espada
    // da tabela (ex.: Katana, Chokutō, Wakizashi), não só o nome exato.
    if ((cc === "espadas" || cc === "espada") && ESPADAS_SAMURAI.includes(nomeArma)) return true;
    // v2.26.0 — Daisho (LB p. 132): comprar Usar Arma: Katana dá
    // proficiência para a Wakizashi também.
    if (nomeArma === "wakizashi" && cc === "katana") return true;
    return false;
  });
  if (coberto) return 0;
  const posse = new Set([...iteravelOu(posseIds)]);
  if (posse.has("usarArmaArsenal")) return 0;
  if (posse.has("laminaDaLua") && ESPADAS_SAMURAI.includes(nomeArma)) return 0;
  if (posse.has("mestreDosLeques") && nomeArma === "leque gigante") return 0;
  if (posse.has("demonioDoVento") && nomeArma.startsWith("fuuma shuriken")) return 0;
  if (ligadoOu(temEspadachim) && ESPADAS_SAMURAI.includes(nomeArma) && lerSeguro(entrada, "categoria") !== "Pesada") return 0;
  return -3;
}

/**
 * Dano de arma da tabela por nome (null quando a tabela não lista dano
 * — ex.: Kousen — ou a arma não está na tabela). O chamador decide:
 * Criar Arma usa o valor como padrão e o jogador pode sobrescrever.
 */
export function danoArmaTabela(nome) {
  const arma = armaTabelaPorNome(nome);
  return arma ? arma.danoArma : null;
}

/**
 * v2.26.0 — Margem mínima de crítico de uma arma da tabela (LB p. 129:
 * "Quando um personagem acerta um ataque com um resultado 15 ou 16 nos
 * dados, consegue um acerto crítico. Algumas armas têm margem de ameaça
 * maior que 15-16. Por exemplo, um acerto com uma Cimitarra pode ser um
 * crítico com um rolamento 14, 15 ou 16."). "15-16" → 15; "14-15-16" →
 * 14; "—" (ex.: explosivos, munições) → null (sem margem de crítico).
 */
export function criticoMinArma(armaOuNome) {
  const a = _entradaArma(armaOuNome);
  const critico = textoTrim(a?.critico);
  if (!a || !critico || critico === "—") return null;
  // Onda 105 — crítico forjado não lança nem inventa margem 15;
  // margem válida é resultado de 2d8 (2–16, LB p. 129).
  const nums = critico.split("-").map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 2 && n <= 16);
  return nums.length ? Math.min(...nums) : null;
}

/**
 * v2.26.0 — Pré-requisitos de atributo para empunhar uma arma (LB p. 128):
 * Leve For/Des 8; Mediana For/Des 10; Longa For/Des 10; Pesada For 12;
 * Disparo Des 8 (simples) / 10 (marcial). Armas de arremesso usáveis no
 * corpo a corpo (Kunai, Senbon) não têm pré-requisito (LB p. 128); demais
 * Arremesso/Explosivo/Munição também não têm pré-requisito na regra geral
 * — só os específicos abaixo. Específicos (LB p. 130–132): Aian Nakkuru
 * For/Des 10; Fuuma Gigante For/Des 12; Lâmina Reta For/Des 10 + Ponto
 * Cego; Kage Fushä For/Des 8 + Ponto Cego; Leque Gigante só Des 8.
 * Tantō: pode usar sem o pré-req, mas o dano base cai −1 (LB p. 134).
 * @returns {{for:number|null, des:number|null, aptidaoId:string|null, aptidaoNome:string|null, semPreReqDano:number, nota:string}|null}
 * for/des: mínimo em UM dos dois ("For ou Des"); null nos dois = sem pré-req.
 */
export function preRequisitosArma(armaOuNome) {
  const a = _entradaArma(armaOuNome);
  if (!a) return null;
  switch (a.id) {
    case "ataqueDesarmado":
      // v2.82.0 — desarmado não é arma leve: sem pré-requisito
      // (o aviso de For/Des 8 saía no cartão de dano do Golpear).
      return null;
    case "tanto":
      return { for: 8, des: 8, aptidaoId: null, aptidaoNome: null, semPreReqDano: 1, nota: "Tantō: pode usar sem o pré-requisito (For/Des 8), mas o dano base cai −1 (LB p. 134)." };
    case "aianNakkuru":
      return { for: 10, des: 10, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Aian Nakkuru: é necessário Força ou Destreza 10 para usá-las (LB p. 130)." };
    case "lequeGigante":
      return { for: null, des: 8, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Leque Gigante: requer somente Destreza 8 para ser empunhado (LB p. 133)." };
    case "fuumaGigante":
      return { for: 12, des: 12, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Fuuma Shuriken Gigante: requer Força ou Destreza 12 (LB p. 131)." };
    case "fuumaLaminaReta":
      return { for: 10, des: 10, aptidaoId: "pontoCego", aptidaoNome: "Ponto Cego", semPreReqDano: 0, nota: "Fuuma Shuriken Lâmina Reta: requer Força ou Destreza 10 e Ponto Cego (LB p. 131–132)." };
    case "fuumaKageFusha":
      return { for: 8, des: 8, aptidaoId: "pontoCego", aptidaoNome: "Ponto Cego", semPreReqDano: 0, nota: "Fuuma Shuriken Kage Fushä: requer Força ou Destreza 8 e Ponto Cego (LB p. 132)." };
    default:
      break;
  }
  switch (a.categoria) {
    case "Leve":
      // Arremesso usável corpo a corpo (Kunai, Senbon) não tem pré-req.
      return { for: 8, des: 8, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Arma leve: é necessário nível 8 ou mais em Força ou Destreza (LB p. 128)." };
    case "Mediana":
      return { for: 10, des: 10, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Arma mediana: é necessário nível 10 ou mais em Força ou Destreza (LB p. 128)." };
    case "Longa":
      return { for: 10, des: 10, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Arma longa: é necessário nível 10 ou mais em Força ou Destreza (LB p. 128)." };
    case "Pesada":
      return { for: 12, des: null, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Arma pesada: é necessário Força 12 ou mais (LB p. 128)." };
    case "Disparo":
      return a.classe === "Marcial"
        ? { for: null, des: 10, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Arma de disparo marcial: é necessário nível 10 ou mais em Destreza (LB p. 128)." }
        : { for: null, des: 8, aptidaoId: null, aptidaoNome: null, semPreReqDano: 0, nota: "Arma de disparo simples: é necessário nível 8 ou mais em Destreza (LB p. 128)." };
    default:
      return null;
  }
}

/**
 * v2.26.0 — Verifica os pré-requisitos de uma arma (só avisa, nunca
 * bloqueia — regra do projeto). `temAptidao` é uma função (id) => bool.
 * @returns {{ok:boolean, avisos:string[], danoBasePenalidade:number}}
 */
export function verificarPreRequisitosArma(armaOuNome, forca, destreza, temAptidao = () => false) {
  const req = preRequisitosArma(armaOuNome);
  if (!req) return { ok: true, avisos: [], danoBasePenalidade: 0 };
  const avisos = [];
  // Onda 105 — atributo cru (string/NaN/fracionário) vira inteiro
  // na faixa do schema antes do gate; NaN não cumpre.
  const forcaOk = inteiroEntre(forca, 0, 99, 0);
  const destrezaOk = inteiroEntre(destreza, 0, 99, 0);
  // "For ou Des X": basta UM dos dois (quando os dois são informados).
  const okAtributo = (req.for != null && req.des != null)
    ? (forcaOk >= req.for || destrezaOk >= req.des)
    : (req.for != null ? forcaOk >= req.for : (req.des != null ? destrezaOk >= req.des : true));
  if (!okAtributo) {
    if (req.semPreReqDano > 0) {
      avisos.push(`${req.nota} Dano base −${req.semPreReqDano} aplicado.`);
      return { ok: true, avisos, danoBasePenalidade: req.semPreReqDano };
    }
    avisos.push(`Pré-requisito não cumprido: ${req.nota}`);
  }
  if (req.aptidaoId && !(typeof temAptidao === "function" && temAptidao(req.aptidaoId))) avisos.push(`Pré-requisito não cumprido: requer a aptidão ${req.aptidaoNome} (LB p. 131–132).`);
  return { ok: avisos.length === 0, avisos, danoBasePenalidade: 0 };
}

/**
 * v2.26.0 — Alcance efetivo de uma arma de disparo/arremesso (LB p. 129,
 * 139). Arco Composto/Longo: 10 m + 2 m por nível de Destreza; demais
 * armas usam o alcance da tabela. `destreza` é o nível do atributo.
 */
export function alcanceEfetivoArma(armaOuNome, destreza = 0, opts = {}) {
  const a = _entradaArma(armaOuNome);
  if (!a) return 0;
  const des = inteiroEntre(destreza, 0, 99, 0);
  // v3.77.334: Arco Longo do Guia (15+3×Des) e Tiro Longo* dobra
  // qualquer arma de disparo/arremesso, não só de fogo (GAS p. 29).
  let base = a.id === "arcoComposto" ? 10 + 2 * des
    : a.id === "arcoLongoGas" ? 15 + 3 * des
    : inteiroEntre(a.alcance, 0, 9999, 0);
  if (opts && typeof opts === "object" && opts.tiroLongo === true && base > 0)
    base *= 2;
  return base;
}

/**
 * v2.26.0 — Penalidade de precisão por distância (LB p. 129): até o
 * alcance, sem penalidade; até o dobro, −1; até o quádruplo, −3; além
 * disso, não pode atacar. `distanciaM` null = sem alvo mirado (sem
 * penalidade; o mestre confirma).
 * @returns {{penalidade:number, podeAtacar:boolean, nota:string}}
 */
export function penalidadeAlcance(distanciaM, alcanceM, opts = {}) {
  // Onda 105 — distância NaN = sem alvo mirado (como null); negativa
  // é 0; Infinity não entra no texto da nota.
  // Onda 223: Number() cru cunhava [30]/"0x1e" e Symbol lançava.
  const alcance = finitoOu(alcanceM, 0);
  const distancia = finitoOu(distanciaM, NaN);
  if (distanciaM == null || (Number.isNaN(distancia) && distanciaM !== Infinity)
    || alcance <= 0)
    return { penalidade: 0, podeAtacar: true, nota: "" };
  if (distanciaM === Infinity)
    return { penalidade: 0, podeAtacar: false, nota: `Alcance (LB p. 129): alvo além do quádruplo do alcance (${alcance} m) — não pode atacar.` };
  distanciaM = Math.max(0, distancia);
  alcanceM = alcance;
  // v3.77.334: Disparar* (GAS p. 86) — além do alcance, −2 por
  // incremento de 50% do alcance, sem veto do quádruplo.
  if (opts && typeof opts === "object" && opts.dispararGas === true) {
    if (distanciaM <= alcanceM) return { penalidade: 0, podeAtacar: true, nota: "" };
    const incrementos = Math.ceil((distanciaM / alcanceM - 1) / 0.5);
    return { penalidade: -2 * incrementos, podeAtacar: true,
      nota: `Disparar (GAS p. 86): alvo a ${distanciaM} m além do alcance (${alcanceM} m) — ${incrementos} incremento(s) de 50%, ${-2 * incrementos} de precisão.` };
  }
  if (distanciaM <= alcanceM) return { penalidade: 0, podeAtacar: true, nota: "" };
  if (distanciaM <= 2 * alcanceM) return { penalidade: -1, podeAtacar: true, nota: `Alcance (LB p. 129): alvo a ${distanciaM} m — até o dobro do alcance (${alcanceM} m) — −1 de precisão.` };
  if (distanciaM <= 4 * alcanceM) return { penalidade: -3, podeAtacar: true, nota: `Alcance (LB p. 129): alvo a ${distanciaM} m — até o quádruplo do alcance (${alcanceM} m) — −3 de precisão.` };
  return { penalidade: 0, podeAtacar: false, nota: `Alcance (LB p. 129): alvo a ${distanciaM} m — além do quádruplo do alcance (${alcanceM} m) — não pode atacar.` };
}

/**
 * Lote LB restante (2026-12-23) — Capacidade de carga (LB p. 33):
 * 10 kg por nível de Força; Grande+ carrega no mínimo o próprio
 * peso, Pequeno− no máximo o próprio peso. O livro manda usar como
 * parâmetro, "não como regra fixa" — sem penalidade inventada e sem
 * campo de peso próprio, o piso/teto vira nota (mesa confere).
 */
export function capacidadeCargaKg(forca, tamanhoId = "medio") {
  const f = Math.min(99, Math.max(0, Math.floor(finitoOu(forca, 0))));
  const idx = indiceTamanho(tamanhoIdPorNome(tamanhoId) ?? tamanhoId);
  const nota = idx >= indiceTamanho("grande")
    ? "Tamanho Grande ou maior: carrega no mínimo o próprio peso (LB p. 33)."
    : idx >= 0 && idx <= indiceTamanho("pequeno")
      ? "Tamanho Pequeno ou menor: carrega no máximo o próprio peso (LB p. 33)."
      : "";
  return { kg: 10 * f, nota };
}

/** Carga do inventário em kg (pesoKg × quantidade, só equipamento)
 * contra a capacidade (LB p. 33). Excesso é informação, sem
 * penalidade — o livro trata como parâmetro, não regra fixa. */
export function resumoCargaKg(itens, forca, tamanhoId = "medio") {
  let total = 0;
  for (const i of iteravelOu(itens)) {
    if (!i || typeof i !== "object" || lerSeguro(i, "type") !== "equipamento") continue;
    const sys = lerSeguro(i, "system") ?? {};
    const peso = Math.min(99999, Math.max(0, finitoOu(lerSeguro(sys, "pesoKg"), 0)));
    const qtd = Math.min(9999, Math.max(0, Math.floor(finitoOu(lerSeguro(sys, "quantidade"), 1))));
    total += peso * qtd;
  }
  const cap = capacidadeCargaKg(forca, tamanhoId);
  const totalKg = Math.round(total * 100) / 100;
  return { totalKg, capacidadeKg: cap.kg,
    excessoKg: Math.round(Math.max(0, totalKg - cap.kg) * 100) / 100,
    nota: cap.nota };
}

/**
 * Lote LB restante — Arma: tamanho, improvisada e mão inábil
 * (LB p. 128–129). ±1 categoria de tamanho: −3; ±2 ou mais: não
 * pode usar (proibido). Improvisada: −3 (dano/crítico do mestre).
 * Mão inábil: −3, Ambidestria isenta. Soma bruta aqui; o teto
 * global de penalidades (LB p. 252) é do preparo do ataque.
 */
export function penalidadesArmaLB(opts = {}) {
  const o = opts && typeof opts === "object" && !Array.isArray(opts) ? opts : {};
  let penalidade = 0, proibido = false;
  const notas = [];
  const idxAtacante = indiceTamanho(tamanhoIdPorNome(o.tamanhoAtacante) ?? o.tamanhoAtacante);
  const idxArma = indiceTamanho(tamanhoIdPorNome(o.tamanhoArma) ?? o.tamanhoArma);
  if (idxAtacante >= 0 && idxArma >= 0) {
    const dif = Math.abs(idxArma - idxAtacante);
    if (dif >= 2) {
      proibido = true;
      notas.push("Arma duas ou mais categorias de tamanho diferente da sua: não pode usar (LB p. 129).");
    } else if (dif === 1) {
      penalidade -= 3;
      notas.push("Arma uma categoria de tamanho diferente da sua: −3 de precisão (LB p. 129).");
    }
  }
  if (o.improvisada === true) {
    penalidade -= 3;
    notas.push("Arma improvisada: −3 de precisão; dano e crítico definidos pelo mestre (LB p. 128–129).");
  }
  if (o.maoInabil === true && o.ambidestria !== true) {
    penalidade -= 3;
    notas.push("Mão inábil: −3 de precisão (Ambidestria isenta — LB p. 128).");
  }
  return { penalidade, proibido, nota: notas.join(" ") };
}

/**
 * Lote LB restante — Controle de Caloria / Modo Chou (LB p. 154–155).
 * Só o Vermelho entra no Modo Chou; Verde/Amarelo são queima de
 * caloria (bônus de Força/chakra valem igual). Chakra cumulativo
 * entre níveis, teto da reserva; 1×/cena cada nível e nível maior
 * usado bloqueia o menor depois. Penalidade só via pílula
 * (contínua por 3 turnos, penalidade no fim do último;
 * sem pílula encerra sem penalidade — decisão 16, LB p.154).
 */
export const CONTROLE_CALORIA = Object.freeze({
  verde: Object.freeze({ custoVitalidade: 3, chakra: 6, bonusForca: 2, penalidade: "fatigado", turnosPenalidade: 1 }),
  amarelo: Object.freeze({ custoVitalidade: 5, chakra: 10, bonusForca: 4, penalidade: "exausto", turnosPenalidade: 2 }),
  vermelho: Object.freeze({ custoVitalidade: 7, chakra: 14, bonusForca: 6, penalidade: "inconsciente", turnosPenalidade: null, modoChou: true })
});
export const NIVEIS_CONTROLE_CALORIA = Object.freeze(["verde", "amarelo", "vermelho"]);

/** Nível gravado do modo (legado sem nível = Modo Chou pleno). */
export function nivelControleCaloria(modo) {
  if (!modo || typeof modo !== "object" || Array.isArray(modo)) return null;
  if (!("nivelChou" in modo)) return "vermelho"; // legado pré-nível
  const n = typeof modo.nivelChou === "string"
    ? modo.nivelChou.trim().toLowerCase() : "";
  return NIVEIS_CONTROLE_CALORIA.includes(n) ? n : null;
}

export function bonusForcaControleCaloria(modo) {
  const n = nivelControleCaloria(modo);
  return n ? CONTROLE_CALORIA[n].bonusForca : 0;
}

/** 1×/cena cada nível; maior usado bloqueia o menor (LB p. 154). */
export function controleCaloriaBloqueado(usados, nivel) {
  const alvo = NIVEIS_CONTROLE_CALORIA.indexOf(
    typeof nivel === "string" ? nivel.trim().toLowerCase() : "");
  if (alvo < 0 || !usados || typeof usados !== "object") return false;
  return NIVEIS_CONTROLE_CALORIA.some((n, i) => i >= alvo && usados[n] === true);
}

/**
 * v2.29.0 — Teto global de penalidades (LB p. 252): "Caso você sofra
 * mais de uma penalidade de precisão por fontes diferentes, aplique
 * todas, mas somente até o limite de -3 de precisão para um mesmo
 * teste." `penalidades` é a lista das penalidades do teste (cada uma
 * ≤ 0 — bônus positivos NÃO entram no teto). `teto` é −3 por padrão;
 * com Instinto de Batalha Nv 2 o máximo cai para −2 (LB p. 244).
 * Devolve o total limitado (sempre ≤ 0).
 */
export function limitarPenalidade(penalidades, teto = -3) {
  // Onda 223: teto [−1] cunhava, lista não-array/Symbol lançava.
  const limite = Math.min(0, finitoOu(teto, NaN) || -3);
  const soma = [...iteravelOu(penalidades)]
    .reduce((t, p) => t + Math.min(0, finitoOu(p, 0)), 0);
  return Math.max(soma, limite);
}

/**
 * v2.29.0 — Dano com dureza (LB p. 274–275). A dureza de corpo reduz
 * o DANO BASE em 1 por ponto (antes do grau) e não é cumulativa —
 * vale só a maior fonte (o chamador passa a dureza efetiva já
 * resolvida). Contra dano fixo, a dureza vale o dobro na comparação.
 * Ignorar dureza reduz a dureza pelo valor ignorado (efeitos que
 * ignoram não acumulam — vale só o maior, que o chamador já resolve).
 * Dano base mínimo zero (LB p. 257).
 * @returns {{base:number, fixo:number, durezaEfetiva:number}}
 */
export function danoComDureza(danoBase, dureza, { danoFixo = 0, ignorarDureza = 0 } = {}) {
  const durezaEfetiva = Math.max(0, finitoOu(dureza) - Math.max(0, finitoOu(ignorarDureza)));
  return {
    base: Math.max(0, finitoOu(danoBase) - durezaEfetiva),
    fixo: Math.max(0, finitoOu(danoFixo) - durezaEfetiva * 2),
    durezaEfetiva
  };
}

/** Escape HTML do chat = o único do sistema (registro.mjs). */
export const escaparHtmlChat = escaparHtml;

/**
 * v2.83.0 — Cartão de ataque no chat (pedido Ricardo: refazer as
 * mensagens das ações; a de ataque especificada): arma usada,
 * alvos do ataque, dano base, grau de dano e dano total, sempre
 * rotulados. Quem atacou não entra (Ricardo, 2026-12-28): o
 * Foundry já mostra o speaker da mensagem; só o alvo é
 * especificado. Função pura — quem chama passa os valores já
 * calculados (base/grau/total vêm de _calcularDanoAtaque; a conta
 * continua LB p. 257–258: Final = Base × Grau + fixo fora do grau).
 * `grauTexto` preserva ajustes/piso ("Grau 2 +1 = 3 (Iaigiri)") quando
 * houver; sem ele, mostra o grau efetivo. Sem alvo marcado, diz isso
 * em vez de omitir a linha.
 */
export function cartaoAtaqueHtml(opcoes = {}) {
  const { arma = "", alvos = [], danoBase = 0, grau = 0,
    grauTexto = "", danoFixo = 0, danoTotal = 0, semDano = false } =
    opcoes && typeof opcoes === "object" ? opcoes : {}; // onda 223: null lançava
  const nomes = (Array.isArray(alvos) ? alvos : [alvos])
    .map((a) => textoCartao(a).trim()).filter(Boolean);
  const grauExibido = textoCartao(grauTexto)
    ? escaparHtmlChat(textoCartao(grauTexto).replace(/^Grau\s+/i, ""))
    : escaparHtmlChat(textoCartao(grau));
  const fixo = finitoOu(danoFixo, 0); // onda 223: [5] cunhava fixo
  return `<div class="sns-cartao-ataque">`
    + `<p class="sns-cartao-linha"><span class="sns-cartao-rotulo">Arma</span> <strong>${escaparHtmlChat(textoCartao(arma) || "—")}</strong></p>`
    + `<p class="sns-cartao-linha"><span class="sns-cartao-rotulo">${nomes.length === 1 ? "Alvo" : "Alvos"}</span> <strong>${nomes.length ? nomes.map(escaparHtmlChat).join(", ") : "sem alvo marcado"}</strong></p>`
    + (ligadoOu(semDano) ? "" : `<div class="sns-cartao-conta">` // onda 223: "false" escondia dano
    + `<span><span class="sns-cartao-rotulo">Dano base</span> <strong>${escaparHtmlChat(textoCartao(danoBase))}</strong></span>`
    + `<span aria-hidden="true">×</span>`
    + `<span><span class="sns-cartao-rotulo">Grau de dano</span> <strong>${grauExibido}</strong></span>`
    + (fixo ? `<span><span class="sns-cartao-rotulo">Fixo</span> <strong>+${escaparHtmlChat(fixo)}</strong></span>` : "")
    + `<span aria-hidden="true">=</span>`
    + `<span><span class="sns-cartao-rotulo">Dano total</span> <strong>${escaparHtmlChat(textoCartao(danoTotal))}</strong></span>`
    + `</div>`) + `</div>`;
}

/**
 * v3.1.0 — Cartão genérico de ação no chat (pedido Ricardo: todas
 * as ações no padrão do cartão de ataque v2.83.0): ação, alvo(s)
 * quando houver e linhas rotuladas (teste/custo/resultado). O ator
 * não entra (Ricardo, 2026-12-28): o Foundry já mostra o speaker
 * da mensagem; só o alvo é especificado.
 * Função pura; o hook renderChatMessage (main.mjs) envolve toda
 * mensagem do sistema neste cartão preservando conteúdo/botões.
 */
export function cartaoAcaoHtml(opcoes = {}) {
  // Onda 223: String() cru lançava/imprimia lixo; textoCartao fecha.
  const bruto = opcoes && typeof opcoes === "object" ? opcoes : {};
  const acao = textoCartao(bruto.acao);
  const alvos = bruto.alvos ?? [], linhas = bruto.linhas ?? [];
  const nomes = (Array.isArray(alvos) ? alvos : [alvos])
    .map((a) => textoCartao(a).trim()).filter(Boolean);
  const rows = (Array.isArray(linhas) ? linhas : [])
    .filter((l) => l && textoCartao(l.rotulo).trim() && textoCartao(l.valor).trim());
  if (!acao.trim() && !nomes.length && !rows.length) return "";
  const linha = (rotulo, valor) => `<p class="sns-cartao-linha"><span class="sns-cartao-rotulo">${escaparHtmlChat(textoCartao(rotulo))}</span> <strong>${escaparHtmlChat(textoCartao(valor))}</strong></p>`;
  return `<div class="sns-cartao-acao">`
    + (acao.trim() ? linha("Ação", acao) : "")
    + (nomes.length ? linha(nomes.length === 1 ? "Alvo" : "Alvos", nomes.join(", ")) : "")
    + rows.map((l) => linha(l.rotulo, l.valor)).join("")
    + `</div>`;
}

/**
 * v2.29.0 — Resolução de um teste contra teste (LB p. 249–250).
 * `ataque` e `defesa` são { dados (soma dos 2d8), total (2d8 + precisão),
 * precisao, critico, erroCritico }. Regras: acerto crítico sempre vence,
 * mesmo com resultado/precisão menor; se AMBOS criticarem, é empate e os
 * testes são refeitos; erro crítico (2–3) sempre falha; em empate, vence
 * quem tiver a maior precisão; precisões iguais → refazer.
 * @returns {{vencedor:"ataque"|"defesa"|"refazer", motivo:string}}
 */
export function resolverTesteOposto(ataqueBruto, defesaBruta) {
  // Onda 143: crítico/erro só booleanos de verdade ("false" string
  // não vence) e total/precisão numéricos (string não compara
  // lexicográfico); ambos erro crítico refazem, simétrico a ambos
  // críticos — erro sempre perde, dos dois lados (LB p. 249–250).
  const lado = (l) => ({ total: finitoOu(l?.total), precisao: finitoOu(l?.precisao),
    critico: l?.critico === true, erroCritico: l?.erroCritico === true });
  const ataque = lado(ataqueBruto), defesa = lado(defesaBruta);
  if (ataque.critico && defesa.critico) return { vencedor: "refazer", motivo: "Ambos com acerto crítico — empate, os testes são refeitos (LB p. 250)." };
  if (ataque.erroCritico && defesa.erroCritico) return { vencedor: "refazer", motivo: "Ambos com erro crítico — empate, os testes são refeitos (LB p. 250)." };
  if (ataque.critico) return { vencedor: "ataque", motivo: "Acerto crítico do ataque sempre vence (LB p. 250)." };
  if (ataque.erroCritico) return { vencedor: "defesa", motivo: "Erro crítico do ataque — a defesa é bem-sucedida automaticamente (LB p. 250)." };
  if (defesa.critico) return { vencedor: "defesa", motivo: "Acerto crítico da defesa sempre vence (LB p. 250)." };
  if (defesa.erroCritico) return { vencedor: "ataque", motivo: "Erro crítico da defesa — o ataque vence (LB p. 250)." };
  if (ataque.total > defesa.total) return { vencedor: "ataque", motivo: `Total do ataque (${ataque.total}) maior que o da defesa (${defesa.total}) (LB p. 249).` };
  if (defesa.total > ataque.total) return { vencedor: "defesa", motivo: `Total da defesa (${defesa.total}) maior que o do ataque (${ataque.total}) (LB p. 249).` };
  if (ataque.precisao > defesa.precisao) return { vencedor: "ataque", motivo: `Empate no total — vence a maior precisão (ataque ${ataque.precisao} × defesa ${defesa.precisao}) (LB p. 249).` };
  if (defesa.precisao > ataque.precisao) return { vencedor: "defesa", motivo: `Empate no total — vence a maior precisão (defesa ${defesa.precisao} × ataque ${ataque.precisao}) (LB p. 249).` };
  return { vencedor: "refazer", motivo: "Empate no total e na precisão — o teste é refeito (LB p. 249)." };
}

/**
 * v2.26.0 — Alcance corpo a corpo com uma arma (LB p. 128, 131): arma
 * longa dobra o alcance natural do atacante (2 m pequeno/médio, 4 m
 * grande, 6 m enorme); Chicote e Corrente com Cravos atacam a até 4 m.
 * `tamanhoId` é o id da tabela de tamanhos ("Pequeno" | "Médio" |
 * "Grande" | "Enorme" | "Imenso"...). null = sem arma (usa o alcance
 * por tamanho, que vive em derivados.alcanceCC).
 */
export function alcanceCCArma(armaOuNome, tamanhoId) {
  const a = _entradaArma(armaOuNome);
  if (!a) return null;
  if (a.id === "chicote" || a.id === "correnteCravos") return 4;
  if (a.categoria === "Longa") {
    // Dobra o alcance natural do atacante (tabela de tamanhos, LB p. 271):
    // 2 m pequeno/médio, 4 m grande, 6 m enorme, 8 m imenso.
    const natural = tamanhoPorId(tamanhoId)?.alcanceCC ?? 1;
    return 2 * natural;
  }
  return null;
}

/**
 * v2.26.0 — Manobras especiais que uma arma permite sem as penalidades
 * comuns (LB p. 131–133): Chicote e Corrente com Cravos → Desarmar e
 * Derrubar; Nunchaku → Agarrar; Sai → Desarmar. `manobraId` é
 * "agarrar" | "derrubar" | "desarmar" | "empurrar" | "atropelar".
 */
export function manobrasSemPenalidadeArma(armaOuNome) {
  // v3.10.0 — decisão Ricardo: sem override manual de manobra; vale
  // só a derivação pela arma (tabela/catálogo). O campo antigo
  // system.manobrasSemPenalidade do item não libera mais nada.
  // v3.55.0 (Onda 46): armaId/snsId manda (armaTabelaDoItem);
  // nome só legado/manual sem id.
  const a = typeof armaOuNome === "string" ? armaTabelaPorNome(armaOuNome)
    : (armaOuNome?.manobrasSemPenalidade && !armaOuNome?.system ? armaOuNome
      : armaTabelaDoItem(armaOuNome));
  return Array.isArray(a?.manobrasSemPenalidade) ? [...a.manobrasSemPenalidade] : [];
}

export function armaPermiteManobra(armaOuNome, manobraId) {
  if (!armaOuNome || !manobraId) return false;
  return manobrasSemPenalidadeArma(armaOuNome)
    .includes(String(manobraId).toLowerCase());
}

/**
 * LB p. 30. Tabela de REFERÊNCIA — NÃO é regra de pré-requisitos.
 * poderMin/poderMax = nível de poder; atributoMin/atributoMax = atributo.
 */
export const RANKS_JUTSU = [
  { rank: "E", poderMin: 0, poderMax: 0, atributoMin: 0, atributoMax: 1 },
  { rank: "D", poderMin: 1, poderMax: 2, atributoMin: 2, atributoMax: 5 },
  { rank: "C", poderMin: 3, poderMax: 4, atributoMin: 6, atributoMax: 9 },
  { rank: "B", poderMin: 5, poderMax: 6, atributoMin: 10, atributoMax: 13 },
  { rank: "A", poderMin: 7, poderMax: 8, atributoMin: 14, atributoMax: 17 },
  { rank: "S", poderMin: 9, poderMax: 10, atributoMin: 18, atributoMax: 20 }
];

/**
 * Rank de referência de um efeito pelo nível do poder (RANKS_JUTSU,
 * LB p. 30). Rank é tabela de REFERÊNCIA, não pré-requisito.
 */
export function rankPorNivel(nivel) {
  const n = Math.floor(finitoOu(nivel, 0)); // onda 238: hex/Symbol/Infinity
  const r = RANKS_JUTSU.find((x) => n >= x.poderMin && n <= x.poderMax);
  return r?.rank ?? "E";
}

/**
 * LB p. 89–90. Os 5 elementos básicos + Ninpou (não-elemental).
 * Ciclo de vantagens CONFIRMADO no diagrama da p. 90 (lido no PDF
 * original em 2026-12-09; as setas partem do elemento com vantagem
 * para o elemento com desvantagem) e no exemplo do texto (Raiton tem
 * vantagem sobre Doton, p. 90): Suiton > Katon > Fuuton > Raiton >
 * Doton > Suiton. Regra confirmada: elemento em desvantagem tem
 * dureza e dano reduzidos pela metade; Ninpou e kekkei genkais de
 * elemento (ex.: Mokuton) não têm vantagem nem desvantagem, salvo
 * descrição em contrário.
 */
export const ELEMENTOS = [
  { id: "doton", nome: "Doton", elemento: "Terra" },
  { id: "fuuton", nome: "Fuuton", elemento: "Vento" },
  { id: "katon", nome: "Katon", elemento: "Fogo" },
  { id: "raiton", nome: "Raiton", elemento: "Trovão" },
  { id: "suiton", nome: "Suiton", elemento: "Água" },
  { id: "ninpou", nome: "Ninpou", elemento: "Arte Ninja (não-elemental)" }
];

/** LB p. 90 — os 5 elementos básicos do ciclo (Ninpou fica fora). */
export const ELEMENTOS_BASICOS = ["doton", "fuuton", "katon", "raiton", "suiton"];

/**
 * LB p. 90 (diagrama). VANTAGEM_ELEMENTAL[vencedor] = perdedor.
 * Suiton > Katon > Fuuton > Raiton > Doton > Suiton.
 */
export const VANTAGEM_ELEMENTAL = {
  suiton: "katon",
  katon: "fuuton",
  fuuton: "raiton",
  raiton: "doton",
  doton: "suiton"
};

/**
 * Normaliza um elemento escrito na ficha (id ou nome em português)
 * para o id do catálogo; null quando não é um elemento conhecido.
 * Ex.: "Katon" → "katon"; "Trovão" → "raiton"; "Arte Ninja" → "ninpou".
 */
export function normalizarElemento(valor) {
  // v2.41.0 (bloco 2) — correção: lia `texto` (inexistente) em vez
  // do parâmetro `valor` — ReferenceError em todo confronto
  // elemental (HUD/documentos).
  const v = textoOu(valor).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 164: [elemento] não resolve
  if (!v) return null;
  const mapa = {
    doton: "doton", terra: "doton",
    fuuton: "fuuton", vento: "fuuton",
    katon: "katon", fogo: "katon",
    raiton: "raiton", trovao: "raiton",
    suiton: "suiton", agua: "suiton",
    ninpou: "ninpou", "arte ninja": "ninpou"
  };
  return mapa[v] ?? null;
}

/** Nome de exibição de um elemento (id → "Katon"). */
export function nomeElemento(id) {
  const extra = { youton: "Youton", futton: "Futton" };
  return ELEMENTOS.find((e) => e.id === id)?.nome
    ?? (Object.hasOwn(extra, textoOu(id)) ? extra[textoOu(id)] : textoOu(id)); // onda 164
}

/**
 * Confronto de Elementos (LB p. 90) — ciclo geral, do ponto de vista
 * do atacante: "vantagem" (o atacante vence o defensor),
 * "desvantagem" (o atacante perde para o defensor) ou "neutro".
 * Ninpou, kekkei genkais e elementos desconhecidos não têm vantagem
 * nem desvantagem (LB p. 90), salvo descrição em contrário — ver
 * EXCECOES_CONFRONTO_ELEMENTAL.
 */
export function confrontoElemental(atacante, defensor) {
  const a = normalizarElemento(atacante);
  const d = normalizarElemento(defensor);
  if (!a || !d || a === d) return "neutro";
  if (!ELEMENTOS_BASICOS.includes(a) || !ELEMENTOS_BASICOS.includes(d)) return "neutro";
  if (VANTAGEM_ELEMENTAL[a] === d) return "vantagem";
  if (VANTAGEM_ELEMENTAL[d] === a) return "desvantagem";
  return "neutro";
}

/**
 * Exceções ao ciclo geral, ditas nas descrições dos próprios poderes
 * /efeitos (LB p. 90: "salvo se a descrição disser o contrário").
 * Chave = id do poder/efeito no catálogo ou nome normalizado.
 * - vantagemSobre: elementos contra os quais tem vantagem.
 * - desvantagemContra: elementos contra os quais tem desvantagem.
 * - semDesvantagemContra: desvantagens do ciclo que NÃO se aplicam.
 */
export const EXCECOES_CONFRONTO_ELEMENTAL = {
  aoiKaton: { vantagemSobre: [], desvantagemContra: [], semDesvantagemContra: ["suiton"], fonte: "GAS p. 100" },
  yonbiYouton: { vantagemSobre: [], desvantagemContra: ["suiton"], semDesvantagemContra: [], fonte: "GAS p. 102–103" },
  jiton2: { vantagemSobre: ["katon"], desvantagemContra: ["suiton"], semDesvantagemContra: [], fonte: "H2 p. 63" },
  sabaku: { vantagemSobre: ["katon"], desvantagemContra: ["suiton"], semDesvantagemContra: [], nota: "Também desvantagem contra Sakin (H1 p. 30–31); Sakin não é um dos 5 elementos.", fonte: "H1 p. 30–31" },
  nevoa: { vantagemSobre: [], desvantagemContra: ["fuuton"], semDesvantagemContra: ["doton"], fonte: "LB p. 111" }
};

/** Exceção de confronto por chave (id do poder/efeito) — null se não há. */
export function excecaoConfrontoElemental(chave) {
  const id = textoOu(chave); // onda 164
  return Object.hasOwn(EXCECOES_CONFRONTO_ELEMENTAL, id) ? EXCECOES_CONFRONTO_ELEMENTAL[id] : null;
}

/**
 * Exceção de confronto pelo NOME do poder/efeito (a ficha identifica
 * poderes pelo nome — mesmo padrão de poderBijuuPorNome/temTalento).
 * Ex.: "Aoi Katon" → aoiKaton; "Sakin" → jiton2; "Névoa" → nevoa.
 */
export function excecaoConfrontoPorNome(nome) {
  // v2.41.0 (bloco 2) — correção: lia `texto` (inexistente) em vez
  // do parâmetro `nome` — ReferenceError nas exceções de confronto.
  const n = textoOu(nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 164: [nome] não resolve
  if (!n) return null;
  // Nome inicial (legado sem id): "Não Aoi Katon"/"Não Névoa" não
  // ganham exceção por substring; variantes "Jiton II (...)",
  // "Sabaku Hijutsu" seguem.
  const inicial = (base) => n === base || n.startsWith(`${base} `)
    || n.startsWith(`${base}:`) || n.startsWith(`${base} (`)
    || n.startsWith(`${base} -`);
  if (inicial("aoi katon")) return EXCECOES_CONFRONTO_ELEMENTAL.aoiKaton;
  if (inicial("yonbi youton")) return EXCECOES_CONFRONTO_ELEMENTAL.yonbiYouton;
  if (inicial("jiton") || n === "sakin" || n === "satetsu") return EXCECOES_CONFRONTO_ELEMENTAL.jiton2;
  if (inicial("sabaku")) return EXCECOES_CONFRONTO_ELEMENTAL.sabaku;
  if (inicial("nevoa")) return EXCECOES_CONFRONTO_ELEMENTAL.nevoa;
  return null;
}

/**
 * Elemento de um poder das Bijuus (v2.0.0) para o confronto. Youton
 * não é um dos 5 elementos básicos — o confronto dele vem só da
 * exceção (desvantagem contra Suiton, GAS p. 102–103).
 */
export function elementoDoPoderBijuu(poderId) {
  const mapa = { aoiKaton: "katon", sanbiSuiton: "suiton", yonbiYouton: "youton", gobiFutton: "futton", rokubiSuiton: "suiton" };
  const id = textoOu(poderId); // onda 164
  return Object.hasOwn(mapa, id) ? mapa[id] : null;
}

/**
 * Confronto com exceções: a exceção (quando há) vence o ciclo geral.
 * @param {object|null} excecao Uma entrada de EXCECOES_CONFRONTO_ELEMENTAL.
 */
export function confrontoElementalComExcecao(atacante, defensor, excecao = null) {
  const a = normalizarElemento(atacante);
  const d = normalizarElemento(defensor);
  // A exceção vale mesmo quando o elemento do poder não é um dos 5
  // básicos (ex.: Youton, Jiton) — ela é verificada antes do ciclo.
  if (excecao && typeof excecao === "object" && d) {
    // Onda 154: lista forjada string casava por substring.
    const lista = (v) => (Array.isArray(v) ? v : []);
    if (lista(excecao.desvantagemContra).includes(d)) return "desvantagem";
    if (lista(excecao.vantagemSobre).includes(d)) return "vantagem";
    if (lista(excecao.semDesvantagemContra).includes(d)) return "neutro";
  }
  if (!a || !d || a === d) return "neutro";
  return confrontoElemental(a, d);
}

/**
 * Aplica o confronto a um valor (dano base ou dureza — LB p. 90):
 * elemento em desvantagem tem o valor reduzido pela metade
 * (arredonda para cima, regra geral de arredondamento, LB).
 * @returns {{valor:number, confronto:"vantagem"|"desvantagem"|"neutro"}}
 */
export function valorComConfrontoElemental(valor, elemento, elementoOponente, excecao = null) {
  const confronto = confrontoElementalComExcecao(elemento, elementoOponente, excecao);
  const v = Math.max(0, finitoOu(valor)); // onda 238: bruto não vaza
  if (confronto !== "desvantagem") return { valor: v, confronto };
  return { valor: Math.ceil(v / 2), confronto };
}

/**
 * v2.3.0 — Selos de mão (LB p. 86; perícia Concentração, LB p. 40;
 * Mestre dos Selos, LB p. 56–83; Samurai, H1 p. 78).
 * ---------------------------------------------------------------------------
 * VERIFICAÇÃO (feita no PDF original antes de codificar — o usuário pediu
 * para confirmar antes de levar como verdade):
 * - (1) Aptidão que impede os selos do samurai: CONFIRMADA — "Impedir
 *   Selos" (H1 p. 78). Pré-requisitos: Destreza 12; Espadachim; Saque
 *   Rápido; Iaido (v2.9.0 — Destreza 14 é do Iaigiri, H1 p. 78;
 *   corrigido aqui; ver APTIDOES_SELOS_SAMURAI abaixo).
 * - (2) Regra de combate próximo: CONFIRMADA — LB p. 87 (alcance) e
 *   LB p. 40 (perícia Concentração, Teste de Combate Próximo): técnica
 *   de alcance à distância usada dentro do alcance corpo-a-corpo de um
 *   inimigo (normalmente 1 m) exige teste de Concentração (Dif 3 + nível
 *   de CC do inimigo de maior precisão); falhando, a técnica falha e os
 *   custos pagos são perdidos. Opcionalmente, em vez do teste, −3 de
 *   precisão no teste de CD (se a técnica tiver teste de acerto). O
 *   mestre pode dispensar o teste se o inimigo próximo não for ameaça.
 * - Lista dos 12 selos POR NOME: NÃO CONSTA em nenhum dos 4 livros.
 *   O LB trata selos genericamente ("todo poder ou técnica necessita de
 *   selos de mão ou outro tipo de gestos, a menos que a descrição diga o
 *   contrário; é necessário ter ambas as mãos livres" — LB p. 86) e as
 *   descrições de poderes trazem só o campo "Selos de Mão: Não" quando
 *   a técnica dispensa selos. O único nome de selo que aparece nos
 *   livros é o "meio selo do carneiro" (GAS p. 44, postura dos Mil
 *   Braços Assassinos). Por isso NÃO há catálogo com os 12 nomes neste
 *   incremento — os nomes seriam inventados (do anime), o que o loop
 *   proíbe. O selo entra como PRÉ-REQUISITO (a técnica usa selos ou
 *   não), que é exatamente a função dele no sistema: alimentar as
 *   Aptidões e mecânicas que dependem de selos (Mestre dos Selos,
 *   Impedir Selos, Seguir Passo, Combate Próximo, Amputado, Modo e
 *   Forma Bijuu). A lista de nomes fica como TODO explícito.
 * ---------------------------------------------------------------------------
 */

/**
 * Lista dos 12 selos de mão por nome: NÃO CONSTA nos livros (ver acima).
 * null = "não consta" — nunca preencher com nomes do anime. A única
 * menção a um selo específico nos 4 livros é o "meio selo do carneiro"
 * (GAS p. 44). A regra geral dos selos está em SELOS_MAO_REGRA_GERAL.
 */
export const NOMES_12_SELOS = null;

/**
 * Regra geral dos selos (LB p. 86): todo poder ou técnica necessita de
 * selos de mão ou outro tipo de gestos, salvo se a descrição disser o
 * contrário. É necessário ter ambas as mãos livres para realizar selos.
 */
export const SELOS_MAO_REGRA_GERAL = "Todo poder ou técnica necessita de selos de mão ou outro tipo de gestos, salvo se a descrição disser o contrário. É necessário ter ambas as mãos livres para realizar selos. (LB p. 86)";

/**
 * Dif do Teste de Combate Próximo (LB p. 40): Dif 3 + nível de CC do
 * inimigo de maior precisão.
 */
export function difCombateProximo(ccInimigo) {
  return 3 + finitoOu(ccInimigo, 0); // onda 223
}

/**
 * Dif dos selos rápidos do Mestre dos Selos (LB p. 56–83): teste de
 * Prestidigitação, Dif 9 + 2× nível do poder.
 */
export function difSelosRapidos(nivel) {
  return 9 + 2 * finitoOu(nivel, 0); // onda 223
}

/**
 * O ator pode fazer selos de mão? (LB p. 86; LB p. 275–278; H1 p. 22)
 * @param {{amputado?:boolean, temMestreDosSelos?:boolean, prestidigitacao?:number, modoJinchuuriki?:string, maosLivres?:boolean}} ctx
 *   amputado: condição Amputado ativa (sem braço/mão).
 *   temMestreDosSelos: aptidão Mestre dos Selos na ficha.
 *   prestidigitacao: nível da perícia Prestidigitação.
 *   modoJinchuuriki: "" | "presenca" | "manto" | "modo" | "forma" | "kurama".
 *   maosLivres: false = mãos ocupadas (o jogador/mestre marca — o
 *     sistema não sabe sozinho o que o personagem segura).
 * @returns {{pode:boolean, motivo:string}}
 */
export function podeFazerSelos(ctxBruto = {}) {
  // Onda 223: ctx null lançava; flag "false" ligava amputado/mestre.
  const ctx = ctxBruto && typeof ctxBruto === "object" ? ctxBruto : {};
  const modo = textoOu(ctx.modoJinchuuriki).toLowerCase();
  if (modo === "modo" || modo === "forma") {
    return { pode: false, motivo: "Modo/forma Bijuu: não pode fazer selos de mão (H1 p. 22)." };
  }
  if (ligadoOu(ctx.amputado)) {
    if (ligadoOu(ctx.temMestreDosSelos) && finitoOu(ctx.prestidigitacao, 0) >= 14) {
      return { pode: true, motivo: "" };
    }
    return { pode: false, motivo: "Amputado: não faz selos de mão, salvo com Mestre dos Selos + Prestidigitação 14 (LB p. 275–278)." };
  }
  if (ctx.maosLivres === false) {
    // Lote A2 — Mestre dos Selos (LB p. 58–60): Prestidigitação 14
    // faz selos com uma só mão (não só amputado).
    if (ligadoOu(ctx.temMestreDosSelos) && finitoOu(ctx.prestidigitacao, 0) >= 14
      && finitoOu(ctx.maosLivresQtd, 1) >= 1)
      return { pode: true, motivo: "Mestre dos Selos: selos com uma mão (Prestidigitação 14, LB p. 58–60)." };
    // v3.77.334: Saque Rápido* (GAS p. 29) — selos com uma mão
    // quando só a arma impede (uma mão ocupada).
    if (ligadoOu(ctx.saqueRapido) && finitoOu(ctx.maosOcupadas, 2) === 1)
      return { pode: true, motivo: "Saque Rápido: selos com uma mão, só a arma impede (GAS p. 29)." };
    // v3.77.334: Selos Especiais (Yuki, H1 p. 18) — selos com uma
    // mão, basta uma livre; sem -3 em combate próximo (card/mesa).
    if (ligadoOu(ctx.temSelosEspeciais) && finitoOu(ctx.maosLivresQtd, 0) >= 1)
      return { pode: true, motivo: "Selos Especiais: selos com uma mão (H1 p. 18)." };
    // Lote C2: Seis Braços (H2 p. 33) — selos segurando objeto
    // com 1 mão livre de cada lado; a mesa informa a quantidade
    // de mãos livres (lados não são verificáveis no sistema).
    if (ctx.temSeisBracos === true && finitoOu(ctx.maosLivresQtd, 0) >= 2)
      return { pode: true, motivo: "Seis Braços: selos com uma mão livre de cada lado (H2 p. 33)." };
    return { pode: false, motivo: "Mãos ocupadas: é necessário ter ambas as mãos livres para realizar selos (LB p. 86)." };
  }
  return { pode: true, motivo: "" };
}

/**
 * Aptidões do Samurai ligadas a selos (H1 p. 78) — as únicas
 * aptidões restritas do Samurai que entram nesta versão (o incremento
 * é dos selos; as demais aptidões do Samurai — Espadachim, Sabre
 * Samurai, Yojinbo, Iaido, Iaigiri, Issen, Armadura Samurai — seguem
 * como TODO no hijutsu Samurai).
 * Seguir Passo (v2.9.0 — CONFIRMADO): não é aptidão separada — é um
 * sub-efeito do Impedir Selos (H1 p. 78), sem pré-requisitos próprios;
 * exige a cadeia do Impedir Selos (Des 12, Espadachim, Saque Rápido,
 * Iaido). O botão no HUD só aparece para quem tem Impedir Selos.
 */
export const APTIDOES_SELOS_SAMURAI = [
  { id: "impedirSelos", nome: "Impedir Selos", fonte: "H1 p. 78",
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 12 }, { tipo: "aptidao", id: "espadachim" }, { tipo: "aptidao", id: "saqueRapido" }, { tipo: "aptidao", id: "iaido" }],
    efeito: "Técnicas incompatíveis com armas duplas; única espada em mãos, guardada na bainha. Quando um inimigo tentar realizar selos de mão dentro do seu alcance corpo-a-corpo, você pode sacar sua arma e imediatamente atacá-lo, com uma ação parcial. Este ataque não causa dano e é automaticamente esquivado, porém impede a realização dos selos de mão. Não é realizado qualquer teste de ataque ou defesa e possíveis efeitos resultantes da esquiva bem-sucedida não são ativados. A técnica ou poder que seria usado pelo inimigo é imediatamente interrompida e ele não poderá utilizar poderes e técnicas dependentes de selos de mão durante esse turno, mas não perde sua ação, podendo refazê-la como achar melhor. Não pode ser usada em resposta a uma técnica defensiva do inimigo que você mesmo atacou.",
    acao: "Parcial", todo: "" },
  { id: "seguirPasso", nome: "Seguir Passo", fonte: "H1 p. 78",
    preRequisitos: [],
    efeito: "Sub-efeito do Impedir Selos (sem compra nem pré-requisito próprio — quem tem Impedir Selos tem o Seguir Passo; o item separado na ficha é legado). Caso o oponente tenha realizado o Passo Seguro (LB p. 265) e tente atacá-lo com uma técnica ou poder com selos de mão, você pode gastar uma ação parcial para forçá-lo a receber −3 de precisão em seu teste de CD, como se ainda estivesse em seu alcance corpo-a-corpo, ou realizar um teste de combate próximo, à escolha do inimigo (LB p. 40). Esta aptidão não pode ser utilizada com Aptidões de Manobra.",
    acao: "Parcial", todo: "" }
];

export function aptidaoSelosSamuraiPorId(id) {
  return APTIDOES_SELOS_SAMURAI.find((a) => a.id === id) ?? null;
}

/* =========================================================================
 * SAMURAI COMPLETO (v2.5.0) — Livro de Hijutsus 4.1.b, p. 75–79 (R39).
 * Lido no PDF original antes de codificar. As 2 aptidões de selos
 * (Impedir Selos e Seguir Passo) já entraram na v2.3.0 — NÃO são
 * refeitas aqui; entram só as 7 restantes: Espadachim, Sabre Samurai,
 * Iaido, Yojinbo, Issen, Iaigiri e Armadura Samurai.
 * Regras gerais do hijutsu (H1 p. 75): algumas aptidões não podem ser
 * usadas com Aptidões de Manobra (está na descrição de cada uma);
 * Restrição de Ninjutsu — não pode comprar qualquer poder comum nem
 * qualquer Aptidão Shinobi; sem Bunshin, Henge ou Shunshin (o mestre
 * pode retirar a restrição opcionalmente). Só o "sem Bunshin, Henge ou
 * Shunshin" é verificável pelo sistema (ver `validarSamurai()` em
 * documents.mjs): não há campo que distinga "poder comum" de poder
 * restrito nos itens jutsu, nem "Aptidão Shinobi" de aptidão de
 * combate nos itens talento — essas duas restrições vivem como texto
 * no hijutsu Samurai e no resumo da ficha.
 * ---------------------------------------------------------------------------
 * O que é texto e o que é número (só entra o que o livro dá como número):
 * - Espadachim: manobras especiais com espada leve/mediana SEM a
 *   penalidade de −2 do teste (exceto Agarrar, que precisa de mãos
 *   livres) — as manobras especiais só têm nome e ação no sistema
 *   (LB p. 261–268), então o −2 é removido pelo jogador na hora do
 *   teste; o Desarme Agressivo não tem efeito próprio transcrito na
 *   análise (TODO). Aparar Lâmina: sem teste — só texto no chat.
 * - Sabre Samurai: "Usar Arma Marcial para todos os tipos de espada
 *   (exceto pesadas)" é texto (o jogador marca Usar Arma: Espadas);
 *   Especialista em Espadas: +1 em CC com espadas (número — entra
 *   nos rolls de espada, sem acumular com Especialista comprado).
 * - Iaido: Acuidade com espada leve/mediana (número — entra nos
 *   rolls de espada como CC = base + Des quando o ator não tem
 *   Acuidade); katana sem Ambidestria: +1 de dano (número — somado
 *   ao dano base, decisão SM4); Corte Rápido: Des no dano em vez
 *   de For (número) + Finta como ação livre (texto).
 * - Yojinbo: +0,5 no grau de dano, arredonda o dano final para cima
 *   (número); sem penalidades de defesa da Investida (texto).
 * - Issen: dobra o Dano de Arma no dano base do Corte de Chakra com
 *   duas espadas (número); Hadan: texto (o mestre interrompe o
 *   movimento do inimigo).
 * - Iaigiri: +1 no grau de dano, total 5 no Golpe de Misericórdia
 *   (número); só como Golpe de Misericórdia (regra — o botão avisa).
 * - Armadura Samurai: Usar Armaduras Pesadas é texto (o jogador
 *   marca a aptidão); a Armadura de Batalha Samurai é um item de
 *   equipamento do compêndio `equipamentos` (ver ARMADURA_...).
 * =========================================================================
 */

/**
 * As 7 aptidões restritas restantes do Samurai (H1 p. 76–78).
 * Mesmo formato de APTIDOES_SELOS_SAMURAI: id, nome, fonte,
 * preRequisitos (estrutura de checarPreRequisito), efeito, acao, todo.
 */
export const APTIDOES_SAMURAI = [
  { id: "espadachim", nome: "Espadachim", fonte: "H1 p. 76",
    preRequisitos: [],
    efeito: "Enquanto empunhar uma espada leve ou mediana, você pode utilizar as manobras especiais de combate com sua precisão naquela arma e sem a penalidade de −2 no teste (com exceção de Agarrar, que necessita de mãos livres). Adicionalmente, você recebe os benefícios da aptidão Desarme Agressivo. Aparar Lâmina [requer Destreza 10]: quando usa a reação de Bloqueio contra uma arma cortante, você desvia o fio da lâmina do inimigo sem enfrentá-la diretamente — isso impede que sua própria espada seja danificada ou destruída por armas que ignoram dureza.",
    acao: "— (Aparar Lâmina: Reação)",
    todo: "Desarme Agressivo está no catálogo de Aptidões de Combate (LB p. 70; v2.9.0). O −2 removido pelo Espadachim vale de verdade nas rolagens das manobras especiais (v2.6.0 — `ajusteManobraEspecial` em config.mjs; marque \"espada leve/mediana\" no HUD)." },
  { id: "sabreSamurai", nome: "Sabre Samurai", fonte: "H1 p. 76–77",
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 12 }],
    efeito: "Você recebe a aptidão Usar Arma Marcial para todos os tipos de espada, com exceção de armas pesadas (ainda precisa cumprir os requisitos de Força ou Destreza para usar as armas). Especialista em Espadas: todos os seus testes de CC usando espadas afetadas por esta aptidão recebem o bônus da aptidão Especialista (+1 de precisão). Lâmina de Chakra [ação parcial / duração sustentada / 3 de chakra]: você pode envolver de chakra a lâmina das espadas que estiver empunhando, como um uso do efeito Energizar; opcionalmente, pode moldar a lâmina de chakra para ter uma aparência diferente. Corte de Chakra [ação padrão / duração instantânea]: quando estiver usando o efeito da Lâmina de Chakra, você pode brandir a espada no ar para disparar um projétil de chakra contra um alvo. Disparar o projétil é um teste de CC, tem alcance curto (5 m + 1 m por Espírito) e causa dano de um ataque comum do personagem com a Lâmina de Chakra. Custo de chakra igual à metade do Espírito. Não pode ser utilizada com Aptidões de Manobra.",
    acao: "Parcial (Lâmina) / Padrão (Corte)",
    todo: "" },
  { id: "iaido", nome: "Iaido", fonte: "H1 p. 77",
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 8 }, { tipo: "aptidao", id: "espadachim" }, { tipo: "aptidao", id: "saqueRapido" }],
    efeito: "Você recebe o benefício da aptidão Acuidade quando usa qualquer espada leve ou mediana. Atacar com uma katana (sem Ambidestria) lhe concede +1 de bônus de dano. Corte Rápido: quando você ataca um inimigo imediatamente após sacar sua espada, poderá utilizar a Destreza no cálculo de dano no lugar da Força; e também poderá realizar uma Finta como uma ação livre. Esta técnica deve ser usada com uma única espada em mãos e é incompatível com armas duplas.",
    acao: "— (Corte Rápido: ataque após sacar; ação não consta no H1 p. 77)",
    todo: "" },
  { id: "yojinbo", nome: "Yojinbo", fonte: "H1 p. 77",
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 10 }, { tipo: "aptidao", id: "espadachim" }, { tipo: "aptidao", id: "saqueRapido" }, { tipo: "aptidao", id: "iaido" }, { tipo: "aptidao", id: "ataqueEmMovimento" }],
    efeito: "Você avança contra o inimigo e desfere um golpe rápido com a espada. Você realiza a manobra Investida, saca sua espada e ataca o inimigo. Seu ataque recebe +0,5 no grau de dano; caso o dano final total tenha valor decimal, aproxime-o para cima. Você não recebe as penalidades de defesa pela manobra Investida quando ataca com esta aptidão, porém não pode utilizar outras manobras. A técnica desta aptidão é incompatível com armas duplas e deve ser usada com uma única espada em mãos, que deve estar guardada na bainha antes do ataque. Esta aptidão não pode ser utilizada com Aptidões de Manobra.",
    acao: "Completa (Investida)",
    todo: "" },
  { id: "issen", nome: "Issen", fonte: "H1 p. 77–78",
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 12 }, { tipo: "atributo", id: "esp", valor: 12 }, { tipo: "aptidao", id: "sabreSamurai" }, { tipo: "aptidao", id: "ambidestria" }],
    efeito: "Seu Corte de Chakra fica mais poderoso ao ser usado com duas espadas. Quando usa duas espadas durante a técnica Corte de Chakra, você pode dobrar o dano de arma no cálculo de dano base do ataque. Hadan [ação completa / duração instantânea]: esta técnica somente pode ser usada quando um inimigo que esteja a 10 m de distância ou mais tentar se aproximar e você deve anunciar a técnica logo após o inimigo informar sua ação. Realize um ataque com o Corte de Chakra. Caso você seja bem-sucedido, o inimigo terá sua movimentação interrompida, perdendo a ação de movimento, mas mantendo sua ação padrão (mesmo que tenha tentado atacar usando a manobra Investida). Esta aptidão não pode ser utilizada com Aptidões de Manobra.",
    acao: "Completa (Hadan)",
    todo: "" },
  { id: "iaigiri", nome: "Iaigiri", fonte: "H1 p. 78",
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 14 }, { tipo: "aptidao", id: "espadachim" }, { tipo: "aptidao", id: "saqueRapido" }, { tipo: "aptidao", id: "iaido" }],
    efeito: "A última forma do Iaido, desenvolvida para finalizar inimigos. Esta manobra somente pode ser usada como um Golpe de Misericórdia. Você ataca o alvo usando o Corte Rápido do Iaido e recebe +1 em seu grau de dano (total de grau de dano 5 para o Golpe de Misericórdia). Esta aptidão não pode ser utilizada com Aptidões de Manobra.",
    acao: "Completa (Golpe de Misericórdia)",
    todo: "" },
  { id: "armaduraSamurai", nome: "Armadura Samurai", fonte: "H1 p. 78–79",
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "for", valor: 10 }, { tipo: "atributo", id: "vig", valor: 12 }] }],
    efeito: "Você recebe os benefícios da aptidão Usar Armaduras Pesadas. Além disso, torna-se apto a usar a exclusiva Armadura de Batalha Samurai (ver compêndio Equipamentos): armadura pesada, 600 Ryos, Absorção +20, Dureza de Corpo +2, penalidade 0 — usá-la sem esta aptidão gera penalidade de armadura de −5. Os samurais conseguem carregar consigo até quatro espadas (duas leves e duas medianas), cujas bainhas são montadas diretamente na armadura, sem penalidade de armadura ou de locomoção por carregá-las. O capacete possui máscara com rádio embutido e funciona como respirador contra veneno (+3 de precisão nos testes de resistência); deixar de usar o capacete não altera a dureza ou a absorção da armadura. Se a absorção da armadura for zerada, a dureza de corpo continua, mas somente para proteger contra ataques armados e desarmados (comuns ou com o efeito Energizar).",
    acao: "—",
    todo: "" }
];

/** Aptidão restrita do Samurai por id (ou null) — v2.5.0. */
export function aptidaoSamuraiPorId(id) {
  return APTIDOES_SAMURAI.find((a) => a.id === id) ?? null;
}

/** Aptidão restrita do Samurai por nome (insensível a maiúsculas — p/ itens criados à mão). */
export function aptidaoSamuraiPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return APTIDOES_SAMURAI.find((a) => a.nome.toLowerCase() === n) ?? null;
}

/**
 * Alcance curto do Corte de Chakra (H1 p. 76): 5 m + 1 m por Espírito.
 */
export function alcanceCorteChakra(esp) {
  return 5 + finitoOu(esp, 0); // onda 223
}

/**
 * Custo de chakra do Corte de Chakra (H1 p. 76): metade do Espírito.
 * Arredonda para cima (regra geral de arredondamento, LB).
 */
export function custoCorteChakra(esp) {
  return Math.max(0, Math.ceil(finitoOu(esp, 0) / 2)); // onda 223
}

/**
 * Dano base do Corte Rápido do Iaido (H1 p. 77): Destreza no lugar
 * da Força — (Des ÷ 2, arred. p/ cima) + Dano de Arma. Katana sem
 * Ambidestria: +1 de dano, somado ao dano base (decisão SM4 — o livro
 * diz só "+1 de bônus de dano"; somar na base é o lugar onde o dano
 * de arma entra, e o +1 passa pelo grau como o resto do dano base).
 */
export function danoBaseCorteRapido(des, danoArma = 0, opcoes = {}) {
  // Onda 223: opts null lançava; "false" ligava katana/ambidestria.
  const { katana = false, ambidestria = false } = opcoes ?? {};
  return Math.max(0, Math.ceil(finitoOu(des, 0) / 2) + finitoOu(danoArma, 0)
    + (ligadoOu(katana) && !ligadoOu(ambidestria) ? 1 : 0));
}

/**
 * Dano base do Corte de Chakra (H1 p. 76): dano de um ataque comum
 * com a Lâmina de Chakra — (For ÷ 2, arred. p/ cima) + Dano de Arma.
 * Com Issen e duas espadas, o Dano de Arma é dobrado (H1 p. 77).
 */
export function danoBaseCorteChakra(forca, danoArma = 0, duasEspadas = false) {
  return Math.max(0, Math.ceil(finitoOu(forca, 0) / 2) + finitoOu(danoArma, 0) * (ligadoOu(duasEspadas) ? 2 : 1)); // onda 223
}

/**
 * Dano final com +0,5 no grau (Yojinbo, H1 p. 77): dano base ×
 * (grau + 0,5), arredondado para cima se o total tiver decimal.
 */
export function danoFinalMeioGrau(danoBase, grau) {
  return Math.max(0, Math.ceil(finitoOu(danoBase, 0) * (finitoOu(grau, 0) + 0.5))); // onda 223
}

/**
 * Armadura de Batalha Samurai (H1 p. 78): armadura pesada exclusiva
 * do Samurai. Compartimentos "−3" no livro: a armadura LIBERA 3
 * compartimentos (as bainhas das espadas são montadas nela) — o
 * schema de equipamento não aceita compartimentos negativos
 * (mínimo 0), então o item do compêndio traz 0 e a regra vive na
 * descrição. Dureza de corpo +2 vive no ator (recursos.dureza) —
 * o jogador aplica; a absorção vestida é copiada manualmente para
 * recursos.absorcao, como as demais armaduras (LB p. 135–136).
 */
export const ARMADURA_BATALHA_SAMURAI = {
  id: "armaduraBatalhaSamurai",
  nome: "Armadura de Batalha Samurai",
  tipo: "Pesada",
  preco: 600,
  compartimentosLivres: 3,
  absorcao: 20,
  durezaCorpo: 2,
  penalidade: 0,
  penalidadeSemAptidao: -5,
  fonte: "H1 p. 78–79"
};

/**
 * v2.26.0 — Armaduras do Livro Básico (LB p. 135–136, tabela p. 139).
 * Campos: nome, tipo ("Leve" | "Pesada"), preco (Ryos), absorcao
 * (pontos extras de Vitalidade), penalidade (valor fora dos parênteses
 * — com Usar Armaduras Pesadas), penalidadeSemAptidao (valor dentro
 * dos parênteses — sem a aptidão; null = igual à penalidade),
 * compartimentos (delta: +1 = libera 1; −1/−2 = ocupa; 0 = neutro),
 * requisitos (texto), vestir (tempo p/ vestir ou remover), descricao,
 * fonte, todo. Regras (LB p. 135–136): penalidade em Esquiva e testes
 * de Agilidade, Acrobacia, Atletismo, Escapar e Furtividade; não se
 * pode vestir uma armadura sobre outra; leve veste/remove com ação
 * completa, pesada com 5 minutos; pesada exige For 10 ou Vig 15.
 */
export const ARMADURAS_LB = [
  { nome: "Roupa Comum", tipo: "Leve", preco: 10, absorcao: 0, penalidade: 0, penalidadeSemAptidao: null, compartimentos: 0,
    requisitos: "", vestir: "Ação completa",
    descricao: "Roupa comum de ninja, sem proteção especial. Absorção +0; sem penalidade de armadura.",
    fonte: "LB p. 139", todo: "" },
  { nome: "Manopla", tipo: "Leve", preco: 5, absorcao: 0, penalidade: 0, penalidadeSemAptidao: null, compartimentos: 0,
    requisitos: "", vestir: "Ação completa",
    descricao: "Luva com proteção metálica leve nas costas das mãos e/ou antebraços. Permite realizar a reação de Bloqueio sem sofrer ferimentos (regras específicas, como Afiar e Armas Especiais e Pesadas, ainda devem ser observadas caso a caso). Não atrapalha o movimento das mãos: é possível realizar selos e aptidões de manobra normalmente com ela. Absorção zero; é destruída se receber qualquer dano que ignore dureza.",
    fonte: "LB p. 136, 139", todo: "" },
  { nome: "Colete Ninja", tipo: "Leve", preco: 100, absorcao: 0, penalidade: 0, penalidadeSemAptidao: null, compartimentos: 1,
    requisitos: "Chuunin ou superior", vestir: "Ação completa",
    descricao: "Colete de couro batido, tingido com as cores da vila, com bolsos adicionais (+1 compartimento). Absorção +0; sem penalidade de armadura. Só pode ser usado por ninjas de patente Chuunin ou superior.",
    fonte: "LB p. 136, 139", todo: "" },
  { nome: "Colete Ninja Resistente", tipo: "Leve", preco: 150, absorcao: 10, penalidade: 0, penalidadeSemAptidao: null, compartimentos: -1,
    requisitos: "Chuunin ou superior", vestir: "Ação completa",
    descricao: "Colete de couro reforçado para dar proteção. Absorção +10; sem penalidade de armadura; −1 compartimento. Só pode ser usado por ninjas de patente Chuunin ou superior.",
    fonte: "LB p. 136, 139", todo: "" },
  { nome: "Armadura de Batalha", tipo: "Pesada", preco: 250, absorcao: 15, penalidade: 0, penalidadeSemAptidao: -2, compartimentos: -1,
    requisitos: "Força 10 ou Vigor 15", vestir: "5 minutos",
    descricao: "Meia-armadura, combinação de cota de malha e placas de metal sobre as áreas vitais. Absorção +15; penalidade de armadura 0 com Usar Armaduras Pesadas, −2 sem ela; −1 compartimento. Pré-requisito: Força 10 ou Vigor 15.",
    fonte: "LB p. 136, 139", todo: "" },
  { nome: "Armadura de Batalha Reforçada", tipo: "Pesada", preco: 600, absorcao: 20, penalidade: -2, penalidadeSemAptidao: -4, compartimentos: -2,
    requisitos: "Força 10 ou Vigor 15", vestir: "5 minutos",
    descricao: "Armadura de batalha mais reforçada, com elmo incluso (pode ser aberto ou fechado). Absorção +20; penalidade de armadura −2 com Usar Armaduras Pesadas, −4 sem ela; −2 compartimentos. Pré-requisito: Força 10 ou Vigor 15.",
    fonte: "LB p. 136, 139", todo: "" }
];

const slugArmaduraLb = (s) => textoOu(s)
  .replace(/([a-z])([A-Z])/g, "$1-$2").normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/-de-/g, "-").replace(/^-|-$/g, ""); // snsId omite o "de"

/**
 * v3.41.0 (Onda 32) — Armadura LB do item: snsId/equipamentoId
 * manda (renomear não perde penalidade/compartimentos, LB
 * p. 135–136/139; id de outra origem não vira LB pelo nome);
 * nome só legado/manual sem id.
 */
export function armaduraLbDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  // Onda 105 — id forjado não-string não lança (textoTrim).
  const id = slugArmaduraLb(textoTrim(item?.system?.snsId)
    .replace(/^sns\.equipamento\./, "") || textoTrim(item?.system?.equipamentoId));
  if (id) return ARMADURAS_LB.find((a) => slugArmaduraLb(a.nome) === id) ?? null;
  return armaduraLbPorNome(item?.name);
}

/** Armadura do Livro Básico por nome (ou null) — v2.26.0. */
export function armaduraLbPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return ARMADURAS_LB.find((a) => a.nome.toLowerCase() === n) ?? null;
}

/** v3.59.0 (Onda 50) — Armadura pesada (LB p. 135–136; Samurai
 * H1 p. 78; a Vapor H1 p. 42–43): o id manda — colete leve com
 * categoria-texto "pesada" não vira pesada (Velocista, LB
 * p. 58–60); categoria/nome só legado/manual sem id conhecido. */

/** Id de equipamento do item, normalizado: o pack grava slug
 * (armadura-a-vapor) e o catálogo usa camelCase (armaduraAVapor);
 * sem normalizar, item arrastado nunca resolvia. */
export function idEquipamentoDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const bruto = textoTrim(item?.system?.equipamentoId)
    || textoOu(item?.system?.snsId).replace(/^sns\.equipamento\./, "").trim();
  const camel = bruto.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  return camel === "armaduraDeBatalhaSamurai" ? "armaduraBatalhaSamurai" : camel;
}

export function ehArmaduraPesada(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const lb = armaduraLbDoItem(item);
  if (lb) return lb.tipo === "Pesada";
  const id = idEquipamentoDoItem(item);
  if (id === "armaduraBatalhaSamurai" || id === "armaduraAVapor") return true;
  // v3.62.0 (Onda 53): categoria manual é nome inteiro — substring
  // fazia "Não pesada" virar pesada e anular o Velocista.
  const categoria = textoTrim(item?.system?.categoria).toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (categoria === "pesada" || categoria === "armadura pesada") return true;
  return !id && textoTrim(item?.name).toLowerCase()
    === "armadura de batalha samurai";
}

/**
 * v2.26.0 — Penalidade efetiva de uma armadura (LB p. 135–136): armaduras
 * pesadas têm dois valores — fora dos parênteses com Usar Armaduras
 * Pesadas, dentro sem ela. Leves e pesadas com a aptidão usam `penalidade`.
 */
export function penalidadeArmaduraEfetiva(armaduraOuNome, temUsarArmadurasPesadas) {
  const a = typeof armaduraOuNome === "string" ? armaduraLbPorNome(armaduraOuNome) : armaduraOuNome;
  if (!a) return 0;
  // Onda 238: getter não lança; "false" não é ter a aptidão.
  const valor = (lerSeguro(a, "tipo") === "Pesada" && !ligadoOu(temUsarArmadurasPesadas)
    && lerSeguro(a, "penalidadeSemAptidao") != null)
    ? lerSeguro(a, "penalidadeSemAptidao") : lerSeguro(a, "penalidade");
  return inteiroEntre(valor, -9, 0, 0);
}

/**
 * v3.77.358 lote B decisão 7 — Estrutura de compartimentos.
 * Livro primeiro (LB p. 127): bolsa/mochila e semelhantes FORNECEM
 * compartimentos; limite de 3 preenchidos sem penalidade; por
 * excedente −3 m de deslocamento (piso 10 m por esta regra) e −1
 * de precisão em testes de mobilidade/Força/Agilidade. Tabela
 * LB p. 140: Coldre/Bolsa com cinto +1, Mochila +4. Colete Ninja
 * +1 (bolsos, LB p. 136/139, só vestida — delta já no limite) e
 * Armadura de Batalha Samurai libera 3 (H1 p. 78; limite dela
 * segue TODO pré-existente, regra por item é de outro lote).
 * Lote A (auditoria v358): capacidade deriva de fato provado —
 * id de catálogo (equipamentoId/snsId/dispositivoId) ou talento
 * presente — nunca do campo cru `compartimentosConcedidos`
 * (forjável; item novo entra no mapa abaixo). Armazém 3/6/9 por
 * tamanho e Cápsula 1/3 por slot (H2 p. 92–93) resolvem na aba
 * com o contexto da marionete; aqui o item-dispositivo vale o
 * mínimo p/ existir aba/proteção. Estômago (H2 p. 41) e Arsenal
 * Completo arma única (H2 p. 23) são abas virtuais do talento.
 */
export const CAPACIDADE_COMPARTIMENTO_POR_ID = Object.freeze({
  mochila: 4, coldreBolsaCinto: 1, coleteNinja: 1,
  armaduraBatalhaSamurai: 3, pergaminhoJutsus: 3
});
const CAPACIDADE_DISPOSITIVO = Object.freeze({
  armazem: 3, capsulaPergaminho: 1 });
/** Capacidade que o item concede (0 = não é item de compartimento). */
export function capacidadeCompartimentoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto);
  if (item?.type !== "equipamento") return 0;
  return CAPACIDADE_COMPARTIMENTO_POR_ID[idEquipamentoDoItem(item)]
    ?? CAPACIDADE_DISPOSITIVO[textoTrim(
      lerSeguro(lerSeguro(item, "system"), "dispositivoId"))] ?? 0;
}
export function ehItemCompartimento(item) {
  return capacidadeCompartimentoItem(item) > 0;
}
/** Talentos que concedem aba virtual (estômago/arsenal). */
export const TALENTOS_ABA_COMPARTIMENTO = Object.freeze({
  possessaoDaSerpenteBranca: "estomago", arsenalCompleto: "arsenalCompleto" });
/**
 * Não-apagar (decisão 7): item que concede compartimento não sai
 * da ficha pela mão do jogador (a aba e o conteúdo ficariam
 * órfãos); o mestre administra e pode apagar. Vale também p/ o
 * talento que concede aba virtual. Sem padrão anterior de item
 * protegido no sistema — esta é a regra, documentada.
 */
export function podeApagarItemCompartimento(itemBruto, { mestre = false } = {}) {
  if (mestre === true) return true;
  const item = itemCriacaoSeguro(itemBruto);
  if (ehItemCompartimento(item)) return false;
  return !(item?.type === "talento"
    && TALENTOS_ABA_COMPARTIMENTO[idAptidaoItem(item)]);
}
const ITENS_POR_COMP_LB140 = { pergaminhoEscrita: 6,
  tarjaEspecialSelos: 6, racaoDeViagem: 6 };
const flagsSnsDe = (item) => lerSeguro(lerSeguro(item, "flags"),
  "shinobi-no-sho") ?? {};
/** Guardado provado: vínculo + conteúdo registrado no recipiente
 * (ou aba virtual). guardadoTipo cru sozinho não prova nada. */
export function guardadoProvado(itemBruto, itens) {
  const item = itemCriacaoSeguro(itemBruto);
  const recipienteId = textoTrim(
    lerSeguro(lerSeguro(item, "system"), "compartimentoId"));
  if (!recipienteId
    || textoTrim(flagsSnsDe(item).guardadoEm) !== recipienteId) return null;
  if (recipienteId === "estomago" || recipienteId === "arsenalCompleto"
    || recipienteId.startsWith("dispositivo:")) return recipienteId;
  const lista = itens ? itensCriacaoSeguros(itens) : [];
  const recipiente = lista.find((i) => textoTrim(i?.id) === recipienteId);
  const conteudo = lerSeguro(lerSeguro(flagsSnsDe(recipiente),
    "armazenamento"), "conteudo");
  return Array.isArray(conteudo)
    && conteudo.some((c) => textoTrim(lerSeguro(c, "itemId"))
      === textoTrim(item.id)) ? recipienteId : null;
}
/** Ocupação de um item (LB p. 127–128; divisão p/ cima, LB p. 26;
 * munição divide o compartimento com a arma, LB p. 128). */
export function ocupacaoCompartimentoItem(itemBruto, itens) {
  const item = itemCriacaoSeguro(itemBruto);
  if (item?.type !== "equipamento") return 0;
  // Selado (LB p. 114), arma única do Arsenal (H2 p. 23) e item
  // no estômago (H2 p. 41) não ocupam compartimento — só com
  // prova (guardadoProvado); físico conta normal (a capacidade
  // do recipiente já credita o limite).
  const guardadoTipo = lerSeguro(lerSeguro(item, "system"), "guardadoTipo");
  if ((guardadoTipo === "selo" || guardadoTipo === "arsenalCompleto"
    || guardadoTipo === "estomago") && guardadoProvado(item, itens)) return 0;
  const sys = lerSeguro(item, "system");
  const qtdBruta = lerSeguro(sys, "quantidade");
  const qtd = qtdBruta == null ? 1 : inteiroEntre(qtdBruta, 0, 9999, 0);
  if (!qtd) return 0;
  const arma = armaTabelaDoItem(item);
  if (arma?.categoria === "Munição") return 0;
  const itensPorComp = inteiroEntre(
    arma?.itensPorComp ?? ferramentaDoItem(item)?.itensPorComp
    ?? ITENS_POR_COMP_LB140[idEquipamentoDoItem(item)], 1, 9999, 1);
  return Math.ceil(qtd / itensPorComp) * inteiroEntre(
    lerSeguro(sys, "compartimentos"), 0, 99, 0);
}
/**
 * Abas de compartimento: uma por recipiente provado — item
 * (mochila/coldre/colete/samurai/pergaminho/dispositivo-item),
 * dispositivo instalado na marionete (contexto.dispositivos +
 * tamanhoMarionete) e aba virtual de talento (estômago/arsenal).
 * Conteúdo = compartimentoId = id da aba; ocupação da aba usa o
 * compartimento registrado pelo executor (selado conta na aba,
 * não no limite geral). Recipiente em recipiente não entra.
 */
export function abasCompartimento(itens, contexto = {}) {
  const lista = itensCriacaoSeguros(itens);
  const equipamentos = lista.filter((i) => i?.type === "equipamento");
  const conteudoDe = (abaId) => equipamentos.filter((i) =>
    textoTrim(i.id) !== abaId && !ehItemCompartimento(i)
    && textoTrim(lerSeguro(lerSeguro(i, "system"), "compartimentoId"))
      === abaId && abaId);
  const montar = ({ itemId, nome, tipo, capacidade }) => {
    const conteudo = conteudoDe(itemId);
    const registrado = new Map();
    const recipiente = equipamentos.find((i) => textoTrim(i.id) === itemId);
    const bruto = lerSeguro(lerSeguro(flagsSnsDe(recipiente),
      "armazenamento"), "conteudo");
    if (Array.isArray(bruto)) for (const c of bruto)
      registrado.set(textoTrim(lerSeguro(c, "itemId")),
        inteiroEntre(lerSeguro(c, "compartimentos"), 0, 99, 0));
    const itensAba = conteudo.map((i) => ({ itemId: i.id,
      nome: nomeSeguro(i),
      quantidade: inteiroEntre(
        lerSeguro(lerSeguro(i, "system"), "quantidade"), 0, 9999, 1),
      // Sem registro (aba virtual): conta físico, sem o zero do
      // guardadoTipo — a aba mostra o que está dentro.
      ocupacao: registrado.get(textoTrim(i.id))
        ?? ocupacaoCompartimentoItem(
          { ...i, system: { ...i.system, guardadoTipo: "" } }, lista) }));
    const ocupado = itensAba.reduce((s, i) => s + i.ocupacao, 0);
    return { itemId, nome, tipo, capacidade, ocupado,
      excedenteAba: Math.max(0, ocupado - capacidade), itens: itensAba };
  };
  const abas = equipamentos.filter(ehItemCompartimento).map((recipiente) => {
    const qtdBruta = lerSeguro(lerSeguro(recipiente, "system"), "quantidade");
    const qtd = qtdBruta == null ? 1 : inteiroEntre(qtdBruta, 0, 9999, 0);
    const idEquip = idEquipamentoDoItem(recipiente);
    const dispId = textoTrim(
      lerSeguro(lerSeguro(recipiente, "system"), "dispositivoId"));
    // Pergaminho: capacidade do selo pelo Fuuinjutsu (LB p. 114–115).
    // Pergaminho: selo é por pergaminho (pilha não multiplica);
    // Armazém-item segue o tamanho da marionete do contexto.
    const capacidade = idEquip === "pergaminhoJutsus"
      ? (inteiroEntre(lerSeguro(contexto, "nivelFuuinjutsu"), 0, 99, 0) >= 2
        ? 6 : 3)
      : dispId === "armazem"
        ? (({ Pequena: 3, "Média": 6, Media: 6, Grande: 9 })[
            textoTrim(lerSeguro(contexto, "tamanhoMarionete"))] ?? 6) * qtd
        : capacidadeCompartimentoItem(recipiente) * qtd;
    return montar({ itemId: recipiente.id, nome: nomeSeguro(recipiente),
      tipo: idEquip === "pergaminhoJutsus" ? "selo"
        : dispId === "armazem" ? "armazemMarionete"
        : dispId === "capsulaPergaminho" ? "capsulaPergaminho" : "fisico",
      capacidade });
  });
  const dispositivos = listaSegura(lerSeguro(contexto, "dispositivos"));
  dispositivos.forEach((d, idx) => {
    const id = textoTrim(lerSeguro(d, "id"));
    if (id === "armazem") abas.push(montar({
      itemId: `dispositivo:armazem:${idx}`, nome: "Armazém",
      tipo: "armazemMarionete",
      capacidade: ({ Pequena: 3, "Média": 6, Media: 6, Grande: 9 })[
        textoTrim(lerSeguro(contexto, "tamanhoMarionete"))] ?? 6 }));
    if (id === "capsulaPergaminho") abas.push(montar({
      itemId: `dispositivo:capsulaPergaminho:${idx}`,
      nome: "Cápsula de Pergaminho", tipo: "capsulaPergaminho",
      capacidade: textoTrim(lerSeguro(d, "slot")) === "Padrão" ? 3 : 1 }));
  });
  if (temTalentoId(lista, "possessaoDaSerpenteBranca")) abas.push(montar({
    itemId: "estomago", nome: "Estômago", tipo: "estomago", capacidade: 1 }));
  if (temTalentoId(lista, "arsenalCompleto")) abas.push(montar({
    itemId: "arsenalCompleto", nome: "Arsenal Completo — arma única",
    tipo: "arsenalCompleto", capacidade: 1 }));
  return abas;
}
/** Penalidade de compartimento ligada? Setting de mundo
 * `penalidadeCompartimentos` (padrão ligada, LB p. 127); sem
 * game.settings (testes) vale o livro. Só `false` desliga. */
export function penalidadeCompartimentoAtiva() {
  return opcaoMundo("penalidadeCompartimentos", true) !== false;
}

/**
 * v3.77.317 — Compartimentos (LB p. 127): até 3 sem penalidade;
 * por compartimento excedente, −3 m no deslocamento (esta regra
 * não reduz abaixo de 10 m) e −1 de precisão em todos os testes
 * que necessitem de mobilidade, Força ou Agilidade. Limite sobe
 * com Burro de Carga (GAS p. 40: 4; For 8 → 5; For 12 → 6),
 * Possessão da Serpente Branca (4) e o delta da armadura vestida
 * (LB p. 136/139). Fonte única: ficha (exibição), derivado
 * (deslocamento) e acessores de rolagem (precisão) leem daqui.
 * Decisão 7: o limite continua existindo mesmo com a penalidade
 * desligada nas configurações do jogo — `excedente` segue
 * informado e só as penalidades zeram.
 */
export function resumoCompartimentos(itens, opts = {}) {
  const lista = itensCriacaoSeguros(itens);
  let capacidade = 0;
  const total = lista
    .filter((i) => i?.type === "equipamento")
    .reduce((s, i) => {
      const sys = lerSeguro(i, "system");
      const qtdBruta = lerSeguro(sys, "quantidade");
      const qtd = qtdBruta == null ? 1
        : inteiroEntre(qtdBruta, 0, 9999, 0);
      if (!qtd) return s;
      // Colete/Samurai: capacidade é da aba; no limite entra só o
      // delta da armadura vestida (conta atual, sem duplicar).
      // Dispositivo Kugutsu é da marionete, não credita o limite.
      const idEquip = idEquipamentoDoItem(i);
      const dispId = textoTrim(lerSeguro(sys, "dispositivoId"));
      if (idEquip !== "coleteNinja" && idEquip !== "armaduraBatalhaSamurai"
        && idEquip !== "pergaminhoJutsus"
        && dispId !== "armazem" && dispId !== "capsulaPergaminho")
        capacidade += capacidadeCompartimentoItem(i) * qtd;
      return s + ocupacaoCompartimentoItem(i, lista);
    }, 0);
  const forca = inteiroEntre(lerSeguro(opts, "forca"), 0, 99, 0);
  const burro = temAptidaoId(lista, "burroDeCarga")
    ? (forca >= 12 ? 6 : forca >= 8 ? 5 : forca >= 4 ? 4 : 3) : 3;
  const serpente = temTalentoId(lista, "possessaoDaSerpenteBranca") ? 4 : 0;
  const vestida = lista.find((i) => i?.type === "equipamento"
    && lerSeguro(lerSeguro(i, "system"), "vestida")
    && (textoTrim(lerSeguro(lerSeguro(i, "system"), "tipo")).toLowerCase() === "armadura"
      || textoTrim(lerSeguro(lerSeguro(i, "system"), "categoria")).toLowerCase().startsWith("armadura")));
  const deltaArmadura = vestida
    ? inteiroEntre(armaduraLbDoItem(vestida)?.compartimentos, -9, 9, 0) : 0;
  const limite = Math.max(burro, serpente) + deltaArmadura
    + capacidade;
  const excedente = Math.max(0, total - limite);
  const penalidadeAtiva = lerSeguro(opts, "penalidadeAtiva") != null
    ? lerSeguro(opts, "penalidadeAtiva") !== false
    : penalidadeCompartimentoAtiva();
  return { total, limite, excedente, penalidadeAtiva,
    penalidadeDeslocamento: penalidadeAtiva ? excedente * 3 : 0,
    penalidadePrecisao: penalidadeAtiva ? excedente : 0 };
}

/** LB p. 127: −3 m por excedente, sem esta regra reduzir abaixo
 * de 10 m (já abaixo por outra fonte, não sobe). */
export function deslocamentoComExcedente(base, excedente) {
  const valor = finitoOu(base);
  const exc = inteiroEntre(excedente, 0, 99, 0);
  return valor > 10 ? Math.max(10, valor - 3 * exc) : valor;
}

/**
 * v2.9.0 — Equipamentos especiais transcritos nos livros (TODOs fechados):
 * Armadura a Vapor (Gobi, H1 p. 42–43), Soprador de Bolhas (Rokubi,
 * H1 p. 46) e Bastão de Yagura (H2 p. 136). Entram no compêndio
 * `compendium/packs/equipamentos.db` pelo gerador `gerar-armadura-samurai.mjs`
 * (que gera também a Armadura de Batalha Samurai).
 * Campos: como o schema EquipamentoData (item.mjs) — descricao, tipo,
 * categoria, preco, danoArma, alcance, compartimentos, absorcao,
 * penalidade, critico, fonte, todo.
 */
export const EQUIPAMENTOS_ESPECIAIS = [
  { id: "armaduraAVapor", nome: "Armadura a Vapor", tipo: "Armadura", categoria: "Armadura Pesada",
    preco: 1200, danoArma: 0, alcance: "", compartimentos: 0, absorcao: 20,
    penalidade: -4, critico: "—", fonte: "H1 p. 42–43",
    descricao: "Armadura pesada que cobre todo o corpo de forma hermética, dos pés até o pescoço, com escapamento nas costas semelhante a uma fornalha. Absorção +20; Dureza de Corpo +2; penalidade de armadura −4; ocupa −2 compartimentos (a armadura LIBERA 2 compartimentos — o campo não aceita negativo, traz 0; ver a regra na descrição). Pré-requisito: Força 10 ou Vigor 15, e a aptidão Usar Armaduras Pesadas. Pré-requisito das técnicas Aceleração-Vapor e Força-Vapor (Gobi Futton). Por ser hermeticamente selada, permite usar o elemento Futton para ampliar as capacidades físicas através da pressão do vapor. Caso seja atingido por um ataque que ignore a dureza da armadura quando ela estiver com absorção zero, o selamento é rompido e não poderá mais usá-la dessa forma. A absorção vestida é copiada manualmente para recursos.absorcao na ficha; a dureza de corpo vai em recursos.dureza.",
    todo: "" },
  { id: "sopradorDeBolhas", nome: "Soprador de Bolhas", tipo: "Arma Especial", categoria: "Arma Especial",
    preco: 0, danoArma: 0, alcance: "—", compartimentos: 1, absorcao: 0,
    penalidade: 0, critico: "15–16", fonte: "H1 p. 46",
    descricao: "Canudo irregular de metal resistente usado para soprar bolhas de sabão e executar as Técnicas de Bolhas do Rokubi Suiton (sem selos; não pode ser alvo de Impedir Selos, mas pode ser desarmado). Dano +0; Alcance —; Crítico 15–16; 1 item/1 compartimento; tipo Esmagamento. Pode ser usado para bloquear armas leves e medianas comuns, como espadas e kunais. Embora seja uma arma especial, não é necessário comprar a aptidão Usar Arma para usá-lo sem penalidades. Sem custo de chakra e sem pré-requisito.",
    todo: "" },
  { id: "bastaoDeYagura", nome: "Bastão de Yagura", tipo: "Arma Especial", categoria: "Arma Especial",
    preco: 0, danoArma: 3, alcance: "2 m", compartimentos: 2, absorcao: 0,
    penalidade: 0, critico: "15–16", fonte: "H2 p. 136",
    descricao: "Arma especial longa (H2 p. 136, antes da seção dos Tesouros Sagrados). Dano +3; Alcance 2 m; Crítico 15–16; 1 item/2 compartimentos; tipo Esmagamento. Pré-requisito: Força ou Destreza 10. Preço não consta. Espelho D'água: requer Suiton ou Sanbi Suiton 5; se já possui, ação de movimento. Reposicionar: ao acertar, move o inimigo 1 m (Vigor Dif 2+CC evita). Bastão de Suiton: efeitos Suiton/Sanbi Suiton sem selos, +1 Dano Base/Dureza/Dif. Arma Energizável; Arma Acurada.",
    todo: "" }
  , ...ARMAS_ESPECIAIS_H1, ...TESOUROS_H2, ...ARMAS_ESPECIAIS_H2
];
/**
 * v3.46.0 (Onda 37) — Equipamento especial do item: equipamentoId/
 * snsId manda (renomear não perde a regra; id de outra origem não
 * vira especial pelo nome); nome só legado/manual sem id.
 */
export function equipamentoEspecialDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const id = idEquipamentoDoItem(item);
  if (id) return EQUIPAMENTOS_ESPECIAIS.find((e) => e.id === id) ?? null;
  const n = textoTrim(item?.name).toLowerCase();
  return EQUIPAMENTOS_ESPECIAIS.find((e) => e.nome.toLowerCase() === n) ?? null;
}


/**
 * LB p. 275–278. Condições Prejudiciais (lista completa).
 * Regras gerais: penalidades de precisão de condições diferentes se
 * somam até o limite de −3 num mesmo teste; livrar-se exige um teste
 * por condição (da mais grave p/ a menos grave).
 * Acelerado/Super Acelerado: definição no bloco do Hachimon
 * Tonkou (LB p. 205), fora da seção de condições prejudiciais.
 */
export const CONDICOES = [
  { id: "alado", nome: "Alado", efeito: "Está voando (Voo/Combate Aéreo, LB p. 270–271): altura e posição são da cena; Flutuar (GAS p. 54–55) concede com Voo = Espírito." },
  { id: "acelerado", nome: "Acelerado", efeito: "+2 na Iniciativa; Agilidade dobrada para o deslocamento; pode realizar finta acelerada." },
  { id: "agarrado", nome: "Agarrado", efeito: "Preso pela manobra Agarrar; fica impedido." },
  { id: "agarrador", nome: "Agarrador", efeito: "Mantém a manobra Agarrar: mãos ocupadas, lento ao arrastar e impedido quando atacado." },
  { id: "amedrontado", nome: "Amedrontado", efeito: "Sozinho (ou com aliados também amedrontados): foge o mais rápido possível ou se encolhe; debilitado e não pode atacar. Acaba fora da presença da fonte do medo." },
  { id: "amputado", nome: "Amputado", efeito: "Sem um braço/mão; não usa armas de duas mãos nem faz selos, salvo com Mestre dos Selos + Prestidigitação 14." },
  { id: "assustado", nome: "Assustado", efeito: "Afasta-se da origem do medo sem fugir do combate; se não puder se afastar, fica debilitado. Acaba fora da presença da fonte do medo." },
  { id: "atordoado", nome: "Atordoado", efeito: "Não realiza ações (nem livres), mas pode reagir (ex.: Esquiva)." },
  { id: "aterrorizado", nome: "Aterrorizado", efeito: "Como Amedrontado, mas fica atordoado." },
  { id: "caido", nome: "Caído", efeito: "CC debilitado (−3) e defesas debilitadas (−3) contra corpo-a-corpo e área; cobertura parcial contra ataques à distância de outros tipos (+3 nas defesas). Levantar-se é ação de movimento." },
  { id: "cego", nome: "Cego", efeito: "Incapaz de enxergar; sofre as penalidades de camuflagem visual total; sem testes de Procurar/Prontidão (visual) nem atividades que exijam visão." },
  { id: "controlado", nome: "Controlado", efeito: "Corpo/ações sob controle de outro (Yamanaka/Hipnose, LB p. 186, 196–201): quem controla e o que faz é da cena; estado e duração são do sistema." },
  { id: "confuso", nome: "Confuso", efeito: "Age aleatoriamente (1d8: 1–2 foge; 3–4 ataca a criatura mais próxima; 5–6 não faz nada; 7–8 age normalmente)." },
  { id: "ataqueDebilitado", nome: "Ataque Debilitado", efeito: "−1 de precisão nos ataques até o fim do 5º turno após o crítico de Esmagamento; retirar gastando uma ação completa para refocar (GAS pp. 96–97)." },
  { id: "debilitado", nome: "Debilitado", efeito: "−1 de precisão em todos os testes (pode aumentar, limite −3)." },
  { id: "defesaDebilitada", nome: "Defesa Debilitada", efeito: "−1 de precisão nas defesas até o fim do 5º turno após o crítico de Perfuração; retirar gastando uma ação completa para refocar — Florete não é removível assim (GAS pp. 63, 96–97)." },
  { id: "desprevenido", nome: "Desprevenido", efeito: "Defesa debilitada (−3) e perde qualquer bônus de Esquiva." },
  { id: "estavel", nome: "Estável", efeito: "Inconsciente mas não morrendo, com Vit entre −11 e −20; estabilizado não recupera Vit na hora, mas não perde mais Vit por turno." },
  { id: "exausto", nome: "Exausto", efeito: "Lento, ataque debilitado (−3) e defesa debilitada (−3). Sofrer de novo ou sofrer fatigado: fica inconsciente." },
  { id: "fascinado", nome: "Fascinado", efeito: "Move-se aleatoriamente só prestando atenção ao efeito fascinante; ameaça potencial permite novo teste contra o fascínio; ameaça óbvia (ex.: ataque) quebra o fascínio e defende normalmente." },
  { id: "fatigado", nome: "Fatigado", efeito: "Lento, ataque debilitado (−1) e defesa debilitada (−1). Sofrer pela segunda vez: fica exausto." },
  { id: "fintado", nome: "Fintado", efeito: "Defesa debilitada (−2)." },
  { id: "flanqueado", nome: "Flanqueado", efeito: "Defesa debilitada (−1) contra os dois inimigos que flanqueiam." },
  { id: "impedido", nome: "Impedido", efeito: "Não se desloca; ataque e defesa debilitados; sem Esquiva ou Antecipar contra ataques em área, ficando com defesa fixa igual a 9." },
  { id: "inconsciente", nome: "Inconsciente", efeito: "Indefeso; nenhuma ação, nem mentais." },
  { id: "indefeso", nome: "Indefeso / Paralisado", efeito: "Totalmente incapaz de agir ou se defender, mas pode realizar ações e testes para se livrar do efeito; ataques contra ele são sucessos automáticos e pode sofrer golpe de misericórdia." },
  { id: "lento", nome: "Lento", efeito: "Metade do deslocamento; sem Corrida ou Investida." },
  { id: "morrendo", nome: "Morrendo", efeito: "Sangrando, inconsciente e próximo da morte; Vit entre −11 e −20; nenhuma ação. Curado do sangramento: a condição acaba e fica estável." },
  { id: "ofuscado", nome: "Ofuscado", efeito: "Debilitado nos ataques e em testes de perícia/atributo, salvo ações sem visão." },
  { id: "sangrando", nome: "Sangrando", efeito: "Perde 2 de Vit no início de cada turno por acúmulo (x2 = 4, x3 = 6). Estabilizar: Vigor Dif 18 (reação no início do turno) ou Medicina Dif 16 (ação padrão); cada teste anula 1 nível." },
  { id: "sufocamento", nome: "Sufocamento", efeito: "Teste de Vigor por turno (ação livre) para prender a respiração, Dif +1 a cada turno; cada falha causa o dano fixo do efeito (sem dano declarado, igual ao NC). Vit zero: inconsciente; sufocado, sofre dano até a morte." },
  { id: "superAcelerado", nome: "Super Acelerado", efeito: "+4 na Iniciativa; Agilidade dobrada para o deslocamento; pode realizar finta super acelerada." },
  { id: "surdo", nome: "Surdo", efeito: "Iniciativa debilitada (−3); sem testes de Procurar/Prontidão (auditivos)." },
  { id: "tonto", nome: "Tonto", efeito: "Perde a ação de movimento (mantém as demais); ainda pode trocar a ação padrão por ações menores (movimento ou parcial)." }
];

/** R29 — "Condição mais grave" declarada no bloco (LB pp.276-278):
 * assustado→amedrontado→aterrorizado→paralisado (=indefeso no
 * catálogo); atordoado/impedido→indefeso; lento→fatigado→exausto→
 * inconsciente; tonto→atordoado. Regra geral p.276: havendo mais
 * grave, aplica-se só ela. */
export const CONDICAO_MAIS_GRAVE_LB = Object.freeze({
  assustado: "amedrontado", amedrontado: "aterrorizado",
  aterrorizado: "indefeso", atordoado: "indefeso",
  impedido: "indefeso", lento: "fatigado", fatigado: "exausto",
  exausto: "inconsciente", tonto: "atordoado"
});

/** R29 — Tabela de exemplos de dureza de objetos (LB p.275).
 * Tamanho é id de TAMANHOS; mestre pode determinar livremente. */
export const DUREZA_OBJETOS_EXEMPLOS_LB = Object.freeze([
  { id: "pote", nome: "Pote", tamanhoId: "minusculo", dureza: 0 },
  { id: "pergaminho", nome: "Pergaminho", tamanhoId: "diminuto", dureza: 0 },
  { id: "corda", nome: "Corda", tamanhoId: "miudo", dureza: 0 },
  { id: "livro", nome: "Livro", tamanhoId: "miudo", dureza: 0 },
  { id: "corrente", nome: "Corrente", tamanhoId: "miudo", dureza: 10 },
  { id: "cadeira", nome: "Cadeira", tamanhoId: "pequeno", dureza: 5 },
  { id: "portaMadeira", nome: "Porta de Madeira", tamanhoId: "grande", dureza: 5 },
  { id: "portaPedra", nome: "Porta de Pedra", tamanhoId: "grande", dureza: 8 },
  { id: "portaFerro", nome: "Porta de Ferro", tamanhoId: "grande", dureza: 10 }
]);

/** R30 — Estilos do PdM simplificado (LB p.281): máximo possível nos
 * atributos do estilo (ids de ATRIBUTOS); Nin/Gen podem focar
 * Percepção no lugar de Agilidade. Foco em Agilidade lembra comprar
 * Reflexos; foco em Percepção, o efeito Barreira (Ninpou/Elementos).
 * Tendência (LB pp.282-285) não entra: campo removido da ficha por
 * decisão de Ricardo (v2.40.3), não reintroduzido aqui. */
export const ESTILOS_PDM_LB = Object.freeze({
  taijutsu: Object.freeze({ atributos: Object.freeze(["for", "agi", "vig"]), alternativa: null }),
  ninjutsu: Object.freeze({ atributos: Object.freeze(["des", "agi", "esp"]), alternativa: "per" }),
  genjutsu: Object.freeze({ atributos: Object.freeze(["int", "agi", "esp"]), alternativa: "per" })
});

/**
 * v2.60.0 — Condições no token: ícone próprio (simples, provisório —
 * TODO arte) e dados do ActiveEffect com showIcon ALWAYS (v14:
 * CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS = 2), p/ o ícone aparecer no
 * token mesmo sem duração. "paralisado" é apelido de Indefeso.
 */
export function condicaoPorId(id) {
  const limpo = textoTrim(id); // onda 238
  const canonico = limpo === "paralisado" ? "indefeso" : limpo;
  return CONDICOES.find((c) => c.id === canonico) ?? null;
}
export function iconeCondicao(id) {
  const c = condicaoPorId(id);
  return c ? `systems/shinobi-no-sho/assets/icones/condicoes/${c.id}.svg` : "icons/svg/aura.svg";
}
/** v3.14.0 — Combatentes como lista [{id, actorId}] (Foundry: turns/
 * combatants; stub de teste: array). */
function combatentesLista(combate) {
  const bruto = lerSeguro(combate, "turns") ?? lerSeguro(combate, "combatants") ?? [];
  // Onda 170: turns/combatants forjado não-iterável lançava aqui e
  // derrubava condicaoVigente do derivado. Onda 238: getter de
  // combatente/actor/token idem — ilegível vira âncora nula.
  return listaSegura(bruto).map((c) => ({ id: lerSeguro(c, "id") ?? null,
    actorId: lerSeguro(c, "actorId") ?? lerSeguro(lerSeguro(c, "actor"), "id") ?? null,
    actorUuid: typeof lerSeguro(lerSeguro(c, "actor"), "uuid") === "string"
      ? lerSeguro(lerSeguro(c, "actor"), "uuid") : null,
    tokenId: lerSeguro(c, "tokenId") ?? lerSeguro(lerSeguro(c, "token"), "id") ?? null }));
}
/** Onda 128 — índice do combatente âncora: uuid manda (sintético
 * irmão tem o mesmo actorId do base e ancorava no turno errado;
 * mesmo padrão de _combatenteDoAtor, onda 116). Sintético resolve
 * pelo uuid do ator ou pelo tokenId embutido nele (combatente sem
 * actor carregado); base só casa combatente não-sintético; sem
 * uuid, legado casa actorId. Sem match próprio: -1 (não inventa
 * âncora no irmão — fica pendente p/ a entrada no combate). */
function indiceAncora(lista, actorId, actorUuid) {
  if (typeof actorUuid === "string" && actorUuid) {
    const exato = lista.findIndex((c) => c.actorUuid === actorUuid);
    if (exato >= 0) return exato;
    const tokenId = actorUuid.match(/\.Token\.([^.]+)\./)?.[1] ?? null;
    if (tokenId) return lista.findIndex((c) => c.tokenId === tokenId
      && (!actorId || c.actorId === actorId));
    return lista.findIndex((c) => c.actorId === actorId
      && !String(c.actorUuid ?? "").includes(".Token."));
  }
  return lista.findIndex((c) => c.actorId === actorId);
}
function turnoAbsoluto(combate, rodada, turno) {
  const porRodada = Math.max(1, combatentesLista(combate).length);
  return rodada * porRodada + turno;
}

/**
 * v3.14.0 — Duração em turnos conta pelos turnos de quem sofre o
 * efeito (LB p. 253): o 1º turno é aquele em que o efeito começa a
 * valer para a vítima (o turno dela em curso, ou o próximo dela) e
 * N turnos vão até o fim do turno da vítima N−1 rodadas depois.
 * Devolve o ponto de expiração {combatId, rodada, turno, combatantId,
 * ancoraActorId, valorDuracao} — valorDuracao é o duration.value
 * nativo (turnos da mesa até esse fim de turno, expiry turnEnd) —
 * ou null sem combate/vítima no tracker (não inventa âncora).
 */
export function expiracaoAncoraVitima(arg = {}) {
  // Onda 238: arg null/getter e Number cru (bool/hex/Symbol cunhava
  // turnos ou lançava) — finitoOu inteiro, como duracaoCondicao.
  const combate = lerSeguro(arg, "combate") ?? null;
  const ancoraActorId = lerSeguro(arg, "ancoraActorId") ?? null;
  const ancoraActorUuid = lerSeguro(arg, "ancoraActorUuid") ?? null;
  const n = Math.floor(finitoOu(lerSeguro(arg, "turnos"), 0));
  if (!combate || !ancoraActorId || n <= 0) return null;
  const lista = combatentesLista(combate);
  const idx = indiceAncora(lista, ancoraActorId, ancoraActorUuid);
  if (idx < 0) return null;
  const rodada = Math.floor(finitoOu(lerSeguro(combate, "round"), 0));
  const turno = Math.floor(finitoOu(lerSeguro(combate, "turn"), 0));
  const primeiraRodada = idx >= turno ? rodada : rodada + 1;
  const rodadaFim = primeiraRodada + n - 1;
  return { combatId: lerSeguro(combate, "id") ?? null, rodada: rodadaFim, turno: idx,
    combatantId: lista[idx].id, ancoraActorId,
    ancoraActorUuid: typeof ancoraActorUuid === "string" ? ancoraActorUuid : null,
    valorDuracao: turnoAbsoluto(combate, rodadaFim, idx) - turnoAbsoluto(combate, rodada, turno) + 1 };
}

/**
 * v3.14.0 — Fintado dura até o fim do próximo turno de quem fintou
 * (LB p. 263, 277). Aplicado no turno da origem (o caso da manobra),
 * o próximo turno dela é o da rodada seguinte; fora dele, é a
 * próxima ocorrência do turno da origem.
 */
export function expiracaoFintado(arg = {}) {
  const combate = lerSeguro(arg, "combate") ?? null; // onda 238
  const origemActorId = lerSeguro(arg, "origemActorId") ?? null;
  const origemActorUuid = lerSeguro(arg, "origemActorUuid") ?? null;
  if (!combate || !origemActorId) return null;
  const lista = combatentesLista(combate);
  const idx = indiceAncora(lista, origemActorId, origemActorUuid);
  if (idx < 0) return null;
  const rodada = Math.floor(finitoOu(lerSeguro(combate, "round"), 0));
  const turno = Math.floor(finitoOu(lerSeguro(combate, "turn"), 0));
  const rodadaFim = idx > turno ? rodada : rodada + 1;
  return { combatId: lerSeguro(combate, "id") ?? null, rodada: rodadaFim, turno: idx,
    combatantId: lista[idx].id, ancoraActorId: origemActorId,
    ancoraActorUuid: typeof origemActorUuid === "string" ? origemActorUuid : null,
    valorDuracao: turnoAbsoluto(combate, rodadaFim, idx) - turnoAbsoluto(combate, rodada, turno) + 1 };
}

/** v3.14.0 — O ponto de expiração ancorado já passou neste combate?
 * Onda 70: âncora é de UM combate — combate diferente ou ausente
 * (encerrado/apagado) expira, senão a condição nunca vencia fora do
 * combate de origem. O índice do turno é recalculado pelo
 * combatantId (fallback ancoraActorId): combatente que entra/sai
 * deslocava o índice gravado e expirava cedo/tarde; âncora fora do
 * tracker do mesmo combate também expira (o turno dela não volta). */
function turnoAncoraAtual(expira, combate) {
  const lista = combatentesLista(combate);
  if (!lista.length || (!lerSeguro(expira, "combatantId") && !lerSeguro(expira, "ancoraActorId")))
    return finitoOu(lerSeguro(expira, "turno"), 0); // onda 170/238
  if (lerSeguro(expira, "combatantId")) {
    const idx = lista.findIndex((c) => c.id === lerSeguro(expira, "combatantId"));
    return idx >= 0 ? idx : null;
  }
  // Onda 128: fallback sem combatantId lê pelo uuid da âncora —
  // actorId sozinho lia o turno do irmão sintético.
  const idx = indiceAncora(lista, lerSeguro(expira, "ancoraActorId"),
    lerSeguro(expira, "ancoraActorUuid"));
  return idx >= 0 ? idx : null;
}
export function expiracaoAncoradaPassou(expira, combate = globalThis.game?.combat ?? null) {
  if (!expira) return false;
  const combatId = lerSeguro(expira, "combatId"); // onda 238
  if (combatId && (!combate || lerSeguro(combate, "id") !== combatId)) return true;
  if (!combate) return false;
  const turno = turnoAncoraAtual(expira, combate);
  if (turno === null) return true;
  return turnoAbsoluto(combate, finitoOu(lerSeguro(combate, "round"), 0),
      finitoOu(lerSeguro(combate, "turn"), 0))
    > turnoAbsoluto(combate, finitoOu(lerSeguro(expira, "rodada"), 0), turno);
}

export function dadosCondicao(id, extra = {}) {
  const c = condicaoPorId(id);
  const canonico = c?.id ?? textoTrim(id);
  // Onda 238: extra com getter não lança e não sobrescreve a
  // identidade da condição (statuses/img/showIcon/duration/start);
  // name/flags/origin do chamador (Sangrando ×N) seguem valendo.
  const turnos = lerSeguro(extra, "turnos");
  const ancoraActorId = lerSeguro(extra, "ancoraActorId");
  const ancoraActorUuid = lerSeguro(extra, "ancoraActorUuid");
  const expiracao = lerSeguro(extra, "expiracao");
  const resto = {};
  let chaves = [];
  try { chaves = extra && typeof extra === "object" ? Object.keys(extra) : []; }
  catch { chaves = []; }
  for (const k of chaves) {
    if (["turnos", "ancoraActorId", "ancoraActorUuid", "expiracao",
      "statuses", "img", "showIcon", "duration", "start"].includes(k)) continue;
    const v = lerSeguro(extra, k);
    if (v !== undefined) resto[k] = v;
  }
  const n = Math.floor(finitoOu(turnos, 0));
  const combate = globalThis.game?.combat ?? null;
  // v3.14.0 — com âncora (vítima, LB p. 253) ou expiração pronta
  // (Fintado, LB p. 263), a duração nativa vai até o fim daquele
  // turno; sem âncora, comportamento anterior (turnos da mesa).
  const exp = expiracao ?? (n > 0 && ancoraActorId
    ? expiracaoAncoraVitima({ combate, ancoraActorId, ancoraActorUuid, turnos: n }) : null);
  const valor = Math.floor(finitoOu(lerSeguro(exp, "valorDuracao") ?? n, 0));
  const duracao = valor > 0 ? {
    duration: { value: valor, units: "turns", expiry: "turnEnd" },
    start: { combat: lerSeguro(combate, "id") ?? null,
      combatant: lerSeguro(exp, "combatantId") ?? null,
      round: lerSeguro(combate, "round") ?? null,
      turn: lerSeguro(combate, "turn") ?? null,
      time: globalThis.game?.time?.worldTime ?? null }
  } : {};
  const dados = {
    name: c?.nome ?? canonico,
    img: iconeCondicao(canonico),
    statuses: [`sns-${canonico}`],
    showIcon: globalThis.CONST?.ACTIVE_EFFECT_SHOW_ICON?.ALWAYS ?? 2,
    ...duracao,
    ...resto
  };
  if (exp) {
    const flagsBrutas = lerSeguro(dados, "flags");
    const flagsSns = flagsBrutas && typeof flagsBrutas === "object"
      ? lerSeguro(flagsBrutas, "shinobi-no-sho") : null;
    dados.flags = { ...(flagsBrutas && typeof flagsBrutas === "object" ? flagsBrutas : {}),
      "shinobi-no-sho": {
      ...(flagsSns && typeof flagsSns === "object" ? flagsSns : {}),
      condicao: { ...((flagsSns && typeof flagsSns === "object"
        && lerSeguro(flagsSns, "condicao")) || {}),
        id: canonico, ...(n > 0 ? { turnosVitima: n } : {}),
        expiraNoFimDoTurno: { combatId: lerSeguro(exp, "combatId"),
          rodada: lerSeguro(exp, "rodada"), turno: lerSeguro(exp, "turno"),
          combatantId: lerSeguro(exp, "combatantId") ?? null,
          ancoraActorId: lerSeguro(exp, "ancoraActorId"),
          ancoraActorUuid: lerSeguro(exp, "ancoraActorUuid") ?? null } }
    } };
  }
  return dados;
}
/** v2.92.0 — Turnos restantes da condição (Foundry v14:
 * duration.value/units + start.round/turn; legado rounds/turns).
 * Sem duração ou fora de combate: null (não inventa contagem).
 * v3.14.0 — com âncora na vítima (LB p. 253), conta turnos DELA
 * até o fim do turno de expiração, não turnos da mesa. */
export function duracaoCondicaoRestante(efeito, combate = globalThis.game?.combat ?? null) {
  const expira = lerSeguro(lerSeguro(lerSeguro(lerSeguro(efeito, "flags"),
    "shinobi-no-sho"), "condicao"), "expiraNoFimDoTurno"); // onda 238
  if (expira && lerSeguro(expira, "combatId")
    && (!combate || lerSeguro(combate, "id") !== lerSeguro(expira, "combatId"))) return 0;
  if (expira && combate && (!lerSeguro(expira, "combatId")
    || lerSeguro(combate, "id") === lerSeguro(expira, "combatId"))) {
    const porRodada = Math.max(1, combatentesLista(combate).length);
    const turnoAncora = turnoAncoraAtual(expira, combate);
    if (turnoAncora === null) return 0;
    const diff = turnoAbsoluto(combate, finitoOu(lerSeguro(expira, "rodada"), 0), turnoAncora)
      - turnoAbsoluto(combate, finitoOu(lerSeguro(combate, "round"), 0),
        finitoOu(lerSeguro(combate, "turn"), 0));
    if (diff < 0) return 0;
    return Math.floor(diff / porRodada) + 1;
  }
  const dBruto = lerSeguro(efeito, "duration");
  const d = dBruto && typeof dBruto === "object" ? dBruto : {};
  // Onda 170: duração bool/hex/array cunhava turnos (Number(true)=1,
  // Number("0x2")=2) — só decimal conta, idem demais números crus.
  const valor = finitoOu(lerSeguro(d, "value") ?? lerSeguro(d, "turns")
    ?? lerSeguro(d, "rounds"), NaN);
  if (!Number.isFinite(valor) || valor <= 0) return null;
  const unidades = lerSeguro(d, "units")
    ?? (lerSeguro(d, "turns") != null ? "turns" : "rounds");
  if (!combate) return valor;
  const inicioRodada = finitoOu(lerSeguro(lerSeguro(efeito, "start"), "round")
    ?? lerSeguro(d, "startRound"), NaN);
  const inicioTurno = finitoOu(lerSeguro(lerSeguro(efeito, "start"), "turn")
    ?? lerSeguro(d, "startTurn"), NaN);
  if (!Number.isFinite(inicioRodada)) return valor;
  const porRodada = Math.max(1, lerSeguro(lerSeguro(combate, "turns"), "length")
    ?? lerSeguro(lerSeguro(combate, "combatants"), "size") ?? 1);
  const rodadaAtual = finitoOu(lerSeguro(combate, "round"), inicioRodada);
  const decorridos = unidades === "rounds"
    ? Math.max(0, rodadaAtual - inicioRodada)
      : Math.max(0, (rodadaAtual - inicioRodada) * porRodada
        + (finitoOu(lerSeguro(combate, "turn"), inicioTurno)
          - (Number.isFinite(inicioTurno) ? inicioTurno : 0)));
  return Math.max(0, valor - decorridos);
}

/** v3.10.0 — Condição vigente: AE desligado, expirado ou suprimido
 * (isExpired/isSuppressed do núcleo v14) não conta como ativa em
 * nenhuma leitura. Fallback p/ legado/stub sem isExpired: duração
 * com restante 0 também não vige; sem duração, vige.
 * v3.14.0 — expiração ancorada (vítima/Fintado) passada também não
 * vige, mesmo sem o núcleo ter expirado o AE. */
export function condicaoVigente(efeito) {
  // Onda 145: disabled/isSuppressed/isExpired "false" (string de
  // import/macro) é truthy e apagava a condição do derivado.
  if (!efeito || typeof efeito !== "object" || ligadoOu(lerSeguro(efeito, "disabled"))
    || ligadoOu(lerSeguro(efeito, "isSuppressed"))
    || ligadoOu(lerSeguro(efeito, "isExpired"))) return false; // onda 238
  if (expiracaoAncoradaPassou(lerSeguro(lerSeguro(lerSeguro(
    lerSeguro(efeito, "flags"), "shinobi-no-sho"), "condicao"),
    "expiraNoFimDoTurno"))) return false;
  const dBruto = lerSeguro(efeito, "duration");
  const d = dBruto && typeof dBruto === "object" ? dBruto : {};
  const valor = finitoOu(lerSeguro(d, "value") ?? lerSeguro(d, "turns")
    ?? lerSeguro(d, "rounds"), NaN); // onda 170/238
  if (Number.isFinite(valor) && valor > 0)
    return (duracaoCondicaoRestante(efeito) ?? valor) > 0;
  return true;
}

/**
 * v3.14.0 — Penalidades de condição no ATAQUE e no TESTE genérico
 * (perícia/atributo), pelo catálogo CONDICOES (LB p. 275–278) — a
 * defesa já tinha as dela (_modificadorDefesaCondicoes). Escopos:
 * "ataque-cc" | "ataque-cd" | "teste". Só entra o que o catálogo
 * declara para aquele escopo (Fatigado/Exausto/Impedido/Caído são
 * ataque; Ofuscado é ataque+perícia/atributo; Debilitado é todos os
 * testes, nível 1–3 quando o dado existe — flag nivel; Amedrontado
 * fica debilitado e não pode atacar). Mais grave substitui a menos
 * grave (Exausto > Fatigado; Agarrado fica impedido, uma vez;
 * Aterrorizado sem penalidade declarada, igual à defesa). O teto
 * −3/−2 é de quem chama (limitarPenalidade, igual à defesa).
 * @returns {Array<{valor:number|null, nota:string}>}
 */
export function penalidadesCondicaoAtaqueTeste(statuses, escopo, opts = {}) {
  // Onda 145: statuses Set lançava (sem includes) e string casava
  // por substring — só array/Set de verdade, idem deslocamento.
  const lista = Array.isArray(statuses) || statuses instanceof Set ? [...statuses] : [];
  const tem = (id) => lista.includes(`sns-${id}`) || lista.includes(id);
  const ataque = escopo === "ataque-cc" || escopo === "ataque-cd";
  const itens = [];
  const penalizar = (valor, nota) => itens.push({ valor, nota });
  if (ataque && escopo === "ataque-cc" && tem("caido"))
    penalizar(-3, "caído: CC debilitado (−3) (LB p. 277)");
  if (ataque && tem("exausto")) penalizar(-3, "exausto: ataque debilitado (−3) (LB p. 277)");
  else if (ataque && tem("fatigado")) penalizar(-1, "fatigado: ataque debilitado (−1) (LB p. 277)");
  if (ataque && (tem("impedido") || tem("agarrado")))
    penalizar(-1, tem("agarrado") && !tem("impedido")
      ? "agarrado (fica impedido): ataque debilitado (−1) (LB p. 276, 278)"
      : "impedido: ataque debilitado (−1) (LB p. 278)");
  if (tem("ofuscado"))
    penalizar(-1, ataque ? "ofuscado: debilitado nos ataques (−1) (LB p. 278)"
      : "ofuscado: debilitado em testes de perícia/atributo (−1) (LB p. 278)");
  // Lote C — Perdendo a Visão (LB p. 183): ofuscado 1/2/3 permanente
  // pelos Pontos de Visão, FORA do limite de penalidade e cumulativo
  // com outro ofuscado. Quem chama soma foraDoLimite após o teto.
  const nivelVisao = inteiroEntre(lerSeguro(opts, "nivelOfuscadoVisao"), 0, 3, 0);
  if (nivelVisao > 0)
    itens.push({ valor: -nivelVisao, foraDoLimite: true,
      nota: `ofuscado ${nivelVisao} (Perdendo a Visão, LB p. 183): −${nivelVisao}, fora do limite de penalidade` });
  // Decisão 4 (GAS pp.96-97): Ataque Debilitado −1 só no ataque;
  // condição diferente das demais, soma no teto de quem chama
  // (LB p.276). Repetido não empilha: é o mesmo −1 (executor).
  if (ataque && tem("ataqueDebilitado"))
    penalizar(-1, "ataque debilitado: −1 de precisão nos ataques (GAS pp. 96–97)");
  if (tem("debilitado")) {
    const nivel = inteiroEntre(lerSeguro(opts, "nivelDebilitado"), 1, 3, 1); // onda 238
    penalizar(-nivel, `debilitado: −${nivel} de precisão em todos os testes (LB p. 276)`);
  }
  // Decisão 8 (Ricardo 2026-12-28): Aterrorizado é só a mais grave
  // substituindo Amedrontado — fica atordoado (derivado), SEM o −1
  // de amedrontado em ataque/teste nem defesa, igual à defesa.
  // R29 — Assustado (LB p.276): só fica debilitado se não puder se
  // afastar da fonte; contexto declarado por quem chama (flag só
  // boolean true — forjada não cunha penalidade).
  if (tem("assustado") && lerSeguro(opts, "assustadoSemAfastar") === true)
    penalizar(-1, "assustado sem poder se afastar: debilitado (−1) (LB p. 276)");
  if (tem("amedrontado") && !tem("aterrorizado"))
    penalizar(-1, ataque
      ? "amedrontado: debilitado (−1) e não pode atacar (LB p. 276)"
      : "amedrontado: debilitado, −1 de precisão (LB p. 276)");
  return itens;
}

/**
 * v3.14.0 — Condições derivadas, só leitura (catálogo LB p. 276–278:
 * Inconsciente = "Indefeso; nenhuma ação"; Aterrorizado = "como
 * Amedrontado, mas fica atordoado"). Não cria AE nem marca token:
 * quem lê condição enxerga a derivada; tirar a origem tira a derivada.
 */
export function condicoesDerivadas(statuses) {
  const lista = Array.isArray(statuses) || statuses instanceof Set ? [...statuses] : [];
  const tem = (id) => lista.includes(`sns-${id}`) || lista.includes(id);
  const derivadas = [];
  if (tem("inconsciente") && !tem("indefeso")) derivadas.push({ id: "indefeso", de: "inconsciente" });
  if (tem("aterrorizado") && !tem("atordoado")) derivadas.push({ id: "atordoado", de: "aterrorizado" });
  // R29 — Fatigado/Exausto: "você está lento" (LB p.277); Agarrado:
  // "você fica impedido" (LB p.276). Sem AE próprio, como as demais.
  if (!tem("lento") && (tem("exausto") || tem("fatigado")))
    derivadas.push({ id: "lento", de: tem("exausto") ? "exausto" : "fatigado" });
  if (tem("agarrado") && !tem("impedido")) derivadas.push({ id: "impedido", de: "agarrado" });
  return derivadas;
}

/**
 * v3.14.0 — Deslocamento derivado pelas condições (catálogo:
 * Lento = metade do deslocamento, sem Corrida/Investida;
 * Impedido/Agarrado = não se desloca). Informação derivada: o
 * jogador continua movendo o token; metade exata (sem arredondar —
 * o livro não diz como arredondar, TODO confirmar).
 */
export function deslocamentoComCondicoes(base, statuses, { fatorVento = 1 } = {}) {
  const lista = Array.isArray(statuses) || statuses instanceof Set
    ? [...statuses] : [];
  const tem = (id) => lista.includes(`sns-${id}`) || lista.includes(id);
  // Auditoria v358 lote B — Domínio do Vento (LB p. 73): ventos
  // sustentados reduzem o deslocamento pela metade; só o fator
  // fechado 0.5 vale (flag forjada não cunha outro fator).
  // Lento/Impedido por último (decisão Ricardo): aplicam depois.
  const vento = fatorVento === 0.5;
  const valor = Math.max(0, finitoOu(base)) * (vento ? 0.5 : 1);
  const notaVento = vento
    ? "Domínio do Vento: metade do deslocamento nos ventos sustentados (LB p. 73)" : "";
  if (tem("impedido") || tem("agarrado"))
    return { valor: 0, nota: [notaVento, "impedido: não se desloca (LB p. 278)"].filter(Boolean).join("; ") };
  // R29 — fatigado/exausto também estão lentos (LB p.277): metade
  // uma vez só, mesmo com lento marcado junto.
  if (tem("lento") || tem("fatigado") || tem("exausto"))
    return { valor: valor / 2, nota: [notaVento, tem("lento")
      ? "lento: metade do deslocamento, sem Corrida ou Investida (LB p. 278)"
      : `${tem("exausto") ? "exausto" : "fatigado"}: está lento, metade do deslocamento, sem Corrida ou Investida (LB pp. 277-278)`].filter(Boolean).join("; ") };
  return { valor, nota: notaVento };
}

/**
 * v2.18.0 — Condições DIRECIONADAS (LB p. 275–278): as condições cujo
 * efeito vale só contra quem as causou (ou para quem foi concedido),
 * não contra todo mundo. Cada uma guarda origem (quem causou) e, no
 * caso do Fintado, o beneficiário (para quem o −2 vale). As demais
 * condições da lista (CONDICOES) são gerais: afetam quem as tem, sem
 * alvo — continuam como estão (só o status sns-*).
 *
 * Verificação nos livros (LB p. 275–278 + regras das manobras):
 * - fintado (LB p. 263, 277): −2 na defesa contra o próximo ataque
 *   corporal ou técnica de toque DE QUEM FINTOU — ou do aliado a quem
 *   a finta foi concedida ("em vez de si mesmo"; o aliado recebe o
 *   benefício tanto à distância quanto corporalmente). Duração: até o
 *   fim do próximo turno de quem fintou. Guarda: quem fintou
 *   (origem), quem foi fintado (o alvo, dono do efeito) e para quem
 *   o −2 vale (beneficiário).
 * - flanqueado (LB p. 263, 277): −1 na defesa contra OS DOIS inimigos
 *   que flanqueiam — não contra um terceiro atacante. Guarda: os dois
 *   flanqueadores (origens).
 * - agarrado (LB p. 267–268): preso pela manobra Agarrar; quem
 *   agarrou mantém com concentração; a fuga é testada contra quem
 *   agarrou. Guarda: quem agarrou (origem).
 * - assustado / amedrontado / aterrorizado (LB p. 275–276): a condição
 *   acaba quando não estiver mais na presença da FONTE do medo; o
 *   personagem se afasta da origem. Guarda: a fonte do medo (origem).
 * - fascinado (LB p. 276): presta atenção ao efeito fascinante; a
 *   ameaça que quebra o fascínio é avaliada contra a origem. Guarda:
 *   o efeito/ator fascinante (origem).
 * "Fincado" NÃO consta em nenhum dos 4 livros (0 ocorrências) — não
 * existe como condição; não confundir com Fintado.
 */
export const CONDICOES_DIRECIONADAS = [
  { id: "fintado", nome: "Fintado", fonte: "LB p. 263, 277", origem: "quem fintou", beneficiario: "para quem o −2 vale", duracao: "até o fim do próximo turno de quem fintou", multiplasOrigens: false },
  { id: "flanqueado", nome: "Flanqueado", fonte: "LB p. 263, 277", origem: "os dois flanqueadores", beneficiario: null, duracao: "enquanto os dois flanqueadores estiverem em lados opostos", multiplasOrigens: true },
  { id: "agarrado", nome: "Agarrado", fonte: "LB p. 267–268", origem: "quem agarrou", beneficiario: null, duracao: "enquanto quem agarrou mantiver a manobra", multiplasOrigens: true },
  { id: "agarrador", nome: "Agarrador", fonte: "LB p. 267–268", origem: "quem está agarrado", beneficiario: null, duracao: "enquanto mantiver a manobra Agarrar", multiplasOrigens: true },
  { id: "assustado", nome: "Assustado", fonte: "LB p. 275–276", origem: "a fonte do medo", beneficiario: null, duracao: "até não estar mais na presença da fonte do medo", multiplasOrigens: false },
  { id: "amedrontado", nome: "Amedrontado", fonte: "LB p. 275–276", origem: "a fonte do medo", beneficiario: null, duracao: "até não estar mais na presença da fonte do medo", multiplasOrigens: false },
  { id: "aterrorizado", nome: "Aterrorizado", fonte: "LB p. 276", origem: "a fonte do medo", beneficiario: null, duracao: "até não estar mais na presença da fonte do medo", multiplasOrigens: false },
  { id: "fascinado", nome: "Fascinado", fonte: "LB p. 276", origem: "o efeito fascinante", beneficiario: null, duracao: "enquanto o efeito durar", multiplasOrigens: false }
];

/**
 * v2.75.1 — Paleta do Token HUD só com condições do sistema
 * (pedido Ricardo, print da paleta cheia de ícones do núcleo).
 * Foundry v14: CONFIG.statusEffects é Proxy indexado por id;
 * remover é `delete` por id (atribuir array inteiro é deprecado
 * e apaga o que outros pacotes registraram). Remove toda
 * entrada que não seja `sns-*` (núcleo e módulos) e conserta
 * CONFIG.specialStatusEffects: DEFEATED ("dead" do núcleo,
 * botão de derrotado do combat tracker) reaponta para
 * Morrendo, a condição do sistema mais próxima, e BLIND
 * ("blind" do núcleo) reaponta para Cego — é o núcleo que tira
 * a visão normal (basic sight) do token cego, sem matar os
 * modos de detecção não-visuais do sensor (chakra/olfato/solo/
 * Kagura/mentes funcionam cego, decisão vigente; Byakugan já
 * desliga por Cego em sentidosDoAtor). Sem o reapontamento, a
 * limpeza apagava o BLIND e o cego seguia enxergando o mapa
 * (teste ao vivo Ricardo, 2026-12-28). Qualquer outro especial
 * apontando para id removido sai (sem equivalente no sistema —
 * ex.: INVISIBLE; esconder token é visibilidade do núcleo,
 * separada da paleta).
 */
export function removerCondicoesForaDoSistema(statusEffects, specialStatusEffects) {
  // Onda 238: primitivo/getter não lança na inicialização e chave
  // divergente do id não deixa entrada fora do sistema na paleta.
  if (statusEffects && typeof statusEffects === "object") {
    let entradas = [];
    try { entradas = Object.entries(statusEffects); } catch { entradas = []; }
    for (const [chave, entrada] of entradas) {
      const id = textoOu(lerSeguro(entrada, "id"));
      if (!chave.startsWith("sns-") || (id && !id.startsWith("sns-"))) {
        try { delete statusEffects[chave]; } catch { /* proxy travado */ }
      }
    }
  }
  if (specialStatusEffects && typeof specialStatusEffects === "object") {
    try {
      specialStatusEffects.DEFEATED = "sns-morrendo";
      specialStatusEffects.BLIND = "sns-cego";
    } catch { return; }
    let entradas = [];
    try { entradas = Object.entries(specialStatusEffects); } catch { entradas = []; }
    for (const [chave, id] of entradas) {
      if (!textoOu(id).startsWith("sns-")) {
        try { delete specialStatusEffects[chave]; } catch { /* idem */ }
      }
    }
  }
}

/** Entrada da condição direcionada pelo id, ou null (condição geral). */
export function condicaoDirecionada(id) {
  return CONDICOES_DIRECIONADAS.find((c) => c.id === id) ?? null;
}

/** A condição é direcionada (guarda origem/alvo) ou geral? */
export function condicaoEhDirecionada(id) { return !!condicaoDirecionada(id); }

/** Amarrado (Kousen, LB p. 132) não é uma condição da lista: o alvo fica Impedido (condição geral) e a concentração é do jogador — desde a v2.24.0 o HUD não guarda estado de alvo amarrado. */
export const JUTSUS_BASICOS = [
  { id: "bunshin", nome: "Bunshin no Jutsu", rank: "E", acao: "Movimento ou Padrão", alcance: "Pessoal", duracao: "Sustentada", custoChakra: 1, selos: "—", nota: "1–2 clones ilusórios; fintar: ação padrão, custo 4." },
  { id: "henge", nome: "Henge no Jutsu", rank: "E", acao: "Movimento", alcance: "Pessoal", duracao: "Sustentada", custoChakra: 1, selos: "—", nota: "Transforma-se em pessoa, animal ou objeto da mesma categoria de tamanho." },
  { id: "kai", nome: "Kai", rank: "D", acao: "Padrão", alcance: "Toque", duracao: "Instantânea", custoChakra: null, selos: "Não", nota: "Custo = custo do genjutsu cancelado. Em si mesmo: sem teste nem custo (após Notar Genjutsu)." },
  { id: "kawarimi", nome: "Kawarimi no Jutsu", rank: "E", acao: "Movimento", alcance: "Pessoal", duracao: "Instantânea", custoChakra: 1, selos: "Opcional", nota: "1 vez por cena, como ação defensiva: evita completamente o ataque, sem teste." },
  { id: "kinobori", nome: "Kinobori", rank: "E", acao: "Livre", alcance: "Pessoal", duracao: "Contínua", custoChakra: 1, selos: "Não", nota: "Andar em paredes, árvores, teto; dura a cena inteira." },
  { id: "shunshin", nome: "Shunshin no Jutsu", rank: "D", acao: "Movimento", alcance: "Pessoal", duracao: "Instantânea", custoChakra: 1, selos: "—", nota: "Movimento super-rápido (não é teletransporte)." },
  { id: "tadayou", nome: "Tadayou", rank: "D", acao: "Livre", alcance: "Pessoal", duracao: "Contínua", custoChakra: 1, selos: "Não", nota: "Andar sobre água ou qualquer líquido não inflamável/ácido." }
];
/**
 * Poderes comuns do Livro Básico — v2.7.0.
 * Catálogo das técnicas comuns (Ninjutsu, Taijutsu e Genjutsu) do
 * Livro Básico 4.1.b, com as revisões e efeitos novos do Guia Avançado
 * Edição 10 Anos SnS 2026 (GAS) onde indicadas. Taijutsu NÃO tem
 * poderes próprios no livro: é simulado pelas aptidões de combate
 * (manobras, LB p. 30; ver MANOBRAS_DETALHES) — por isso não há
 * poder "Taijutsu" aqui.
 *
 * Divisão por livro (v2.4.0): cada poder/efeito traz livro + página.
 * Os 7 jutsus básicos (LB p. 123–125) NÃO estão aqui: já têm
 * compêndio próprio no módulo (compendium/packs/jutsus.db, v2.6.0).
 *
 * Campos de cada efeito:
 * - dano: "comum" (dano comum do poder), "2xNivel", "2porProjetil",
 *   "metadeComum", "laminaVento" (1 por lâmina + bônus Fuuton),
 *   "meteoros" (1 fixo por nível por meteoro), "colisaoOndas"
 *   (10 fixo, 14 no Nv 8, 18 no Nv 10), "rasenganBasico",
 *   "rasenganCompleto", "nenhum".
 * - custo: null = nível usado; número = fixo; "2+nivel" / "3xnivel";
 *   "variavel" = descrito no texto (ver descricao).
 * - resistencia: { teste, dif } — dif "padrao" = Dif do poder
 *   (9 + nível + Esp/2), com −2/−3 quando indicado.
 * - exclusivo: true = efeito exclusivo do elemento (Capacidade não
 *   se aplica, LB p. 91; p. 95 GAS — Rasengan Elemental também não
 *   recebe o bônus de dano do elemento).
 * - disponivel: poderes que podem usar o efeito; omitido = todos os
 *   poderes Ninpou/elementais comuns.
 * - habilidadeTeste: "cc" | "cd" | "nenhum" (área, defesa, Magen ou
 *   sem teste de precisão).
 * - todo: o que não consta no livro, nunca inventado.
 */
export const PODERES_COMUNS = [
  {
    id: "ninpou", nome: "Ninpou (Arte Ninja)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 91–102; GAS p. 48–55", modelo: "efeitos-escolhidos",
    prerequisito: "",
    alcance: "Médio (10 m + 2 m/Esp)", tamanho: "Escala Grande (1 m/Esp)",
    danoAdicional: 0, durezaAdicional: 0,
    descricao: "Poder base de Ninjutsu. Dano comum = nível usado + Espírito ÷ 2 (arred. p/ cima). Dif do poder = 9 + nível usado + Espírito ÷ 2. Dureza comum = nível usado + Espírito ÷ 2. Efeitos de nível 1 a 10; o nível usado é o nível do efeito. Efeitos exclusivos de elementos não recebem Capacidade.",
    efeitos: [
      { id: "canhao", nome: "Canhão", nivel: 1, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "2xNivel", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", descricao: "Jato ou projétil do elemento contra um alvo. A partir do Nv 2 do poder, pode ser usado sem custo de chakra, com o dano dividido pela metade (os bônus de dano também são divididos) e sem acumular benefícios de outros efeitos, aptidões e poderes.", evolucao: "", fonte: "LB p. 95" },
      { id: "criarArma", nome: "Criar Arma", nivel: 2, acao: "Parcial", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Ver texto", custo: 1, selos: false, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "suiton"], descricao: "Cria uma arma simples ou marcial leve, longa, mediana ou de arremesso (exceto Kage Fushä, Lâmina Reta e Leque Gigante) com o mesmo dano da versão comum (Tabela de Armas, LB p. 137). Um uso preenche um compartimento. É preciso cumprir os pré-requisitos de atributo e saber usar a arma criada (Usar Arma). Sólidas/rígidas: permanentes; não-sólidas: sustentadas, desfazem-se ao deixar a mão. Armas criadas recebem as vantagens/fraquezas do elemento (inclusive a dureza adicional, mas não o bônus de dano). Permitem Bloqueio contra projéteis (Canhão, Flechas), mas podem ser bloqueadas normalmente. Nível 6: cria armas pesadas e para personagens acima de médio. Armas de fogo só com Criar Arma Nv 6 e Usar Pólvora (GAS p. 57–58). Fuuma Shuriken só com Fuuma Shuriken Criadas (GAS p. 26).", evolucao: "", fonte: "LB p. 95", revisao: "GAS p. 57–58 (armas de fogo e Fuuma Shuriken)" },
      { id: "orbe", nome: "Orbe", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", descricao: "Esfera do elemento lançada contra um alvo.", evolucao: "Nv 7 (GAS p. 49): metade do chakra e não pode ser bloqueado (nem com Bloqueio nem com as aptidões de bloqueio), mas não recebe benefícios de outros efeitos, aptidões ou poderes.", fonte: "LB p. 95", revisao: "GAS p. 49" },
      { id: "raio", nome: "Raio", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma ou mais criaturas", dano: "2xNivel", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", descricao: "Raio do elemento contra um ou mais alvos. Não pode ser defendido com Bloqueio, salvo com uma arma especial.", evolucao: "Nv 5: 1 raio por 2 níveis no poder, em alvos a até 4 m entre si. Nv 8: ação completa, +2 no dano base, 1 único alvo.", fonte: "LB p. 95" },
      { id: "restringente", nome: "Restringente", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Círculo", dano: "nenhum", duracao: "Contínua", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "suiton"], resistencia: { teste: "Força", dif: "padrao" }, descricao: "Cria uma área que prende os pés das criaturas: vítimas lentas; com ação livre, teste de Força (Dif do poder) para retirar os pés e se livrar do lento até o fim do turno. Criaturas na área quando o efeito é criado também são afetadas.", evolucao: "Nv 6: as vítimas ficam impedidas em vez de lentas.", fonte: "LB p. 93, 95" },
      { id: "barreira", nome: "Barreira", nivel: 3, acao: "Movimento", alcance: "Comum do poder", alvo: "—", dano: "nenhum", duracao: "Sustentada (Ninpou); permanente (sólida)", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "fuuton", "suiton"], descricao: "Muro ou semicilindro de metade do tamanho comum do poder, com a dureza comum do poder. Defesa: teste de LM com +2 de precisão; o custo de chakra é pago antes do teste. Quando a barreira é destruída, os protegidos sofrem a diferença do dano após a dureza. Duração (LB p. 97–98): barreiras sólidas (pedra/madeira) são permanentes; os outros tipos, sustentadas. Ninpou é chakra, não sólido — a barreira de Ninpou é Sustentada.", evolucao: "Nv 6: redoma semiesférica; pode enjaular criaturas (ação padrão, CD −2). Nv 9: Dureza +2.", fonte: "LB p. 97–98", todo: "" },
      { id: "flechas", nome: "Flechas", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma ou mais criaturas", dano: "2porProjetil", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", descricao: "1 projétil por nível usado; cada projétil causa 2 de dano base. O bônus de dano é aplicado 1× por alvo atingido. Fintar com Flechas: 2 de chakra, teste de Finta com Prestidigitação no lugar de Agilidade.", evolucao: "Nv 6: se o alvo esquivou ou antecipou, pode refazer o teste de ataque com metade do dano. Nv 9: ao refazer o teste, causa o dano integral.", fonte: "LB p. 96" },
      { id: "lanca", nome: "Lança", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma ou mais criaturas", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", disponivel: ["ninpou", "doton", "suiton"], descricao: "Lança do elemento arremessada contra um ou mais alvos.", evolucao: "Nv 6 (GAS p. 51): surge debaixo do inimigo — ignora coberturas e bônus de defesa de criaturas caídas e até 2 de Dureza de Corpo. Nv 9 (GAS p. 51): teste de Prontidão antes da defesa; falhou = desprevenido; ignora toda a Dureza e a Dureza de Corpo.", fonte: "LB p. 96", revisao: "GAS p. 51" },
      { id: "ricochete", nome: "Ricochete", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma ou mais criaturas", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", descricao: "Projétil que salta de alvo em alvo: +1 alvo diferente por 2 níveis no poder, a até 10 m do alvo original. Se um alvo defender bem, o efeito acaba.", evolucao: "Nv 9: +1 de dano base por novo alvo atingido, até +5.", fonte: "LB p. 96" },
      { id: "coluna", nome: "Coluna", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "Cilindro", dano: "2xNivel", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Coluna do elemento que irrompe do chão contra todos na área (cilindro de tamanho comum do poder).", evolucao: "Nv 7: pode ser dividida em mini-colunas de 1 m de diâmetro. Nv 10: as mini-colunas cercam os alvos — Prontidão ou defesa debilitada (−2).", fonte: "LB p. 96–97" },
      { id: "energizar", nome: "Energizar", nivel: 4, acao: "Parcial", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Sustentada", custo: 3, selos: false, habilidadeTeste: "nenhum", descricao: "Envolve uma arma ou o corpo em chakra do elemento. Substitui Força ou Destreza por Espírito no dano (opcional). Armas energizadas bloqueiam projéteis (Canhão, Flechas). Não acumula com outra técnica de suporte de ataque corpo-a-corpo.", evolucao: "", fonte: "LB p. 97", revisao: "GAS p. 51–52 (Punho de Ferro Energizado)" },
      { id: "nuvem", nome: "Nuvem", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "Círculo (dobro do tamanho)", dano: "nenhum", duracao: "Concentração", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "fuuton", "suiton"], resistencia: { teste: "Vigor", dif: "padrao-2" }, descricao: "Nuvem do elemento que ocupa um círculo com o dobro do tamanho comum do poder: 1 de dano fixo por nível usado + lento; dureza imaginária = dureza comum do poder (a nuvem pode ser dispersada por dano).", evolucao: "Nv 7: duração Sustentada. Nv 10: +3 de dureza e o dano fixo é dobrado.", fonte: "LB p. 97" },
      { id: "soproDestrutivo", nome: "Sopro Destrutivo", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "Cone", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Sopro do elemento em cone (tamanho comum do poder) contra todos na área.", evolucao: "Nv 7: defesa por Esquiva ou Antecipar bem-sucedida — teste de Acrobacia ou sofre o dano com grau 1. Nv 10: dano remanescente com grau 2, se o ataque tiver tido grau ≥ 2.", fonte: "LB p. 97" },
      { id: "correnteza", nome: "Correnteza", nivel: 5, acao: "Padrão", alcance: "Comum do poder", alvo: "Onda", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "fuuton", "suiton"], resistencia: { teste: "Vigor", dif: "padrao-2" }, descricao: "Onda do elemento que empurra as criaturas atingidas até o fim da distância da onda; +1 de dano de concussão se colidirem com um obstáculo.", evolucao: "Nv 8: a colisão atordoa até o fim do próximo turno; a largura da onda pode ser moldada, com mínimo igual ao nível do poder.", fonte: "LB p. 97–98", revisao: "GAS p. 53" },
      { id: "missil", nome: "Míssil", nivel: 5, acao: "Padrão", alcance: "Comum do poder", alvo: "Linha", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", descricao: "Projétil em linha contra todos na trajetória. Após acertar, role o teste de ataque de novo (o alvo não refaz a defesa): acertou = +1 de dano base. Dragão de Fogo (Míssil Katon): com o alvo amarrado por kousen no mesmo turno, o míssil pode ser lançado como ação parcial — o kousen é destruído.", evolucao: "Nv 8: 2 testes de ataque, +1 de dano base por acerto. Nv 10: 4 testes de ataque.", fonte: "LB p. 98" },
      { id: "algemar", nome: "Algemar", nivel: 6, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Concentração", custo: null, selos: true, habilidadeTeste: "cd", disponivel: ["ninpou", "doton", "suiton"], descricao: "Algemas do elemento prendem o alvo: vítima impedida. Teste de acerto: CD — o alcance do Ninpou é Médio (à distância) pela regra geral (LB p. 88–89; p. 102). A vítima pode destruir as algemas (dureza comum do poder) ou se libertar com Força ou Escapar (ação padrão).", evolucao: "Nv 8: duração Sustentada. Nv 10: até 3 alvos a 5 m entre si; usar 2× nos mesmos alvos os deixa indefesos.", fonte: "LB p. 98", todo: "" },
      { id: "ondaExplosiva", nome: "Onda Explosiva", nivel: 5, acao: "Padrão", alcance: "Comum do poder", alvo: "Meia-esfera/Círculo (dobro do diâmetro)", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", resistencia: { teste: "Vigor", dif: "padrao-2" }, descricao: "Explosão do elemento em meia-esfera ou círculo com o dobro do diâmetro comum do poder: vítimas empurradas até o limite da área. Pode gastar a ação de movimento como custo adicional para não sofrer −3 em CD com inimigo próximo — aí não recebe benefícios de Aptidões de Técnica. Não pode usar Potencializar.", evolucao: "Nv 8: falha no teste de Vigor = Caído.", fonte: "LB p. 98", revisao: "GAS p. 55" },
      // Efeitos novos do Guia Avançado (GAS p. 48–55) — Ninpou/elementais.
      { id: "danoContinuo", nome: "Dano Contínuo", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "danoContinuo", duracao: "Ver texto", custo: null, selos: true, habilidadeTeste: "cd", disponivel: ["katon", "raiton"], resistencia: { teste: "Vigor", dif: "padrao-3" }, descricao: "Projétil que ateia fogo (Katon) ou carga elétrica (Raiton): a vítima sofre dano fixo igual ao nível do poder imediatamente e a partir do 2º turno. Dura até retirar a condição (ação completa, teste de Vigor Dif do poder −3) ou 3 turnos (3 danos).", evolucao: "Nv 7: dura 5 turnos; a Dif para retirar é a Dif do poder.", fonte: "GAS p. 48" },
      { id: "deslocamentoVacuo", nome: "Deslocamento a Vácuo", nivel: 2, acao: "Parcial", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "1 rodada", custo: 2, selos: true, habilidadeTeste: "nenhum", disponivel: ["doton", "fuuton", "suiton"], descricao: "O alvo ganha bônus no deslocamento igual à metade do Espírito até o início do próximo turno do usuário.", evolucao: "Nv 7: até 5 alvos, custo 3 (uma única vez para todos).", fonte: "GAS p. 49" },
      { id: "projetar", nome: "Projetar", nivel: 2, acao: "Padrão", alcance: "Metade do comum", alvo: "Uma criatura", dano: "comum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", disponivel: ["ninpou", "doton", "fuuton", "suiton"], resistencia: { teste: "Vigor", dif: "padrao-2" }, descricao: "Projétil que desloca o alvo em linha reta até o grau de dano causado; o alvo não é derrubado.", evolucao: "Nv 7: não pode ser bloqueado; deslocamento = metade do tamanho comum do poder; falha crítica no teste de Vigor = Caído.", fonte: "GAS p. 49–50" },
      { id: "purificar", nome: "Purificar", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Círculo (diâmetro comum)", dano: "nenhum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["fuuton", "suiton"], descricao: "Purifica a área do elemento de veneno ou impureza. O nível usado deve ser maior que o do efeito no ambiente; venenos: o nível ×2 deve ser maior que o Venefício do produtor. Em empate, teste de Espírito contra a Dif da substância.", evolucao: "", fonte: "GAS p. 50" },
      { id: "repelir", nome: "Repelir", nivel: 2, acao: "Movimento", alcance: "Comum do poder", alvo: "—", dano: "nenhum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "fuuton", "suiton"], descricao: "Reação a um ataque de projétil, técnica de toque ou golpe (contra você ou alguém no alcance). Teste de LM com +1 de precisão; o custo de chakra é pago antes do teste: proteção instantânea com a dureza comum do poder. Se absorver todo o dano, repele os adjacentes em 1 m. Com inimigo adjacente, exige teste de Concentração (ver Combate Próximo, LB p. 40).", evolucao: "Nv 7: os usos seguintes até o início do próximo turno usam ação livre e metade do custo; sem teste de Concentração.", fonte: "GAS p. 50–51" },
      { id: "cegante", nome: "Cegante", nivel: 5, acao: "Padrão", alcance: "Metade do comum", alvo: "Uma criatura", dano: "comum", duracao: "Ver texto", custo: null, selos: true, habilidadeTeste: "cd", disponivel: ["ninpou", "doton", "fuuton", "suiton"], descricao: "Além do dano, a vítima sofre as penalidades de camuflagem parcial até limpar o rosto ou por 3 turnos. Limpar o rosto: ação padrão (sem teste) ou ação de movimento + Força/Destreza (Dif do poder).", evolucao: "Nv 8: camuflagem total, 5 turnos.", fonte: "GAS p. 52–53" },
      { id: "flutuar", nome: "Flutuar", nivel: 5, acao: "Movimento", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Sustentada", custo: 5, selos: false, habilidadeTeste: "nenhum", disponivel: ["fuuton"], descricao: "Com o Leque Gigante empunhado e sem obstáculo ou inimigo adjacente: flutua com Kinobori (custo já incluso) e ganha Voo com precisão = Espírito e a condição Alado. Como reação a uma queda: pode ficar alado ou descer suavemente. O leque fica inutilizável enquanto sustentado.", evolucao: "", fonte: "GAS p. 54–55", prerequisito: "Maestria (Fuuton ou o poder usado); Usar Arma: Leque Gigante" },
      { id: "desastre", nome: "Desastre", nivel: 9, acao: "Concentração", alcance: "Epicentro até 2× o alcance comum", alvo: "Área de 3× o comum", dano: "3xNivel", duracao: "Concentração", custo: "3xnivel", selos: true, habilidadeTeste: "nenhum", disponivel: ["ninpou", "doton", "fuuton", "raiton", "suiton"], descricao: "Desastre natural (tempestade, furacão, terremoto...) em grande área. Todos na área exceto o usuário ficam Lentos e sofrem um ataque de CD no início de seus turnos. 1× por cena; não recebe benefícios de aptidões de técnica. Proteger alguém: ação livre + teste de Concentração (Dif 2× nível + 9).", evolucao: "", fonte: "GAS p. 55–56" }
    ]
  }
,
  {
    id: "doton", nome: "Doton (Terra)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 103–104", modelo: "efeitos-escolhidos",
    prerequisito: "",
    alcance: "Curto (5 m + 1 m/Esp)", tamanho: "Escala Grande (1 m/Esp)",
    danoAdicional: 0, durezaAdicional: 2,
    descricao: "Elemento Terra. Dano comum = nível usado + Espírito ÷ 2. Dif do poder = 9 + nível usado + Espírito ÷ 2. Dureza comum = nível usado + Espírito ÷ 2, +2 (dureza adicional Doton). Todos os efeitos de Ninpou podem ser usados com Doton.",
    efeitos: [
      { id: "imergir", nome: "Imergir", nivel: 2, acao: "Completa", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Contínua", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["doton", "suiton"], descricao: "Funde-se com o elemento (solo, parede, Barreira). Perito em Furtividade; sem mover-se; visão limitada a 10 m. Sair: ação de movimento. Falsa Decapitação: imerso + Furtividade — Agarrar como ataque furtivo (ação completa); vítima só com a cabeça fora, impedida; livrar-se: ação de movimento + Força ou Escapar (Dif 10).", evolucao: "Nv 4: mover-se no meio com metade do deslocamento, mantendo a furtividade.", fonte: "LB p. 103" },
      { id: "tremor", nome: "Tremor", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Círculo de 2 m", dano: "nenhum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Criaturas na área: defesa; falhou = Caído. Podem gastar a ação de movimento + teste de Acrobacia imediato para se manter de pé.", evolucao: "Nv 4: o círculo tem o diâmetro comum do poder.", fonte: "LB p. 103–104", todo: "" },
      { id: "peleDePedra", nome: "Pele de Pedra", nivel: 6, acao: "Movimento", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Instantânea ou Sustentada", custo: null, selos: false, habilidadeTeste: "nenhum", descricao: "Dureza de corpo = dureza comum do poder (+2 Doton) até o fim do turno. Sustentada: só 1 de dureza de corpo (sem o bônus do elemento). Defesa: teste de LM (ainda precisa da ação de movimento). Soco de Pedra: Energizar-Doton junto como ação livre; socos com dano letal e 4 de dano de arma.", evolucao: "Nv 9: dureza sustentada 2; não se pode usar Bloqueio contra o Soco de Pedra.", fonte: "LB p. 104" }
    ]
  },
  {
    id: "fuuton", nome: "Fuuton (Vento)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 105–106", modelo: "efeitos-escolhidos",
    prerequisito: "",
    alcance: "Médio (10 m + 2 m/Esp)", tamanho: "Escala Grande (1 m/Esp)",
    danoAdicional: 2, durezaAdicional: 0,
    descricao: "Elemento Vento. Dano comum = nível usado + Espírito ÷ 2, +2 (bônus de dano Fuuton). Dif do poder = 9 + nível usado + Espírito ÷ 2. Dureza comum = nível usado + Espírito ÷ 2. Todos os efeitos de Ninpou podem ser usados com Fuuton.",
    efeitos: [
      { id: "venenoso", nome: "Venenoso", nivel: 5, acao: "Padrão", alcance: "Comum do poder", alvo: "Cone (tamanho comum)", dano: "nenhum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", disponivel: ["fuuton", "suiton"], descricao: "Névoa ou fumaça venenosa com um veneno produzido com Venefício (só venenos até nível II). Não causa dano, mas garante a injeção do veneno; o veneno é consumido.", evolucao: "", fonte: "LB p. 105" },
      { id: "afiar", nome: "Afiar", nivel: 6, acao: "Parcial", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Sustentada", custo: null, selos: false, habilidadeTeste: "nenhum", descricao: "Só armas reais cortantes ou perfurantes (nunca naturais ou de Criar Arma). Benefícios do Energizar + fio melhorado: ignora 1 de dureza; arma comum bloqueada ou bloqueando é destruída, salvo sob Energizar — exceto Energizar Raiton — aí Sucesso Automático; crítico melhorado (+1 de margem); Lâmina Estendida (lâmina de chakra até 30 cm; Esp resistido vs Prontidão ou −1 nas reações de defesa); Shuriken Estendida (até 3 shurikens; o dano base das 3 = dano comum do poder).", evolucao: "", fonte: "LB p. 105–106", prerequisito: "Energizar" },
      { id: "laminaDeVento", nome: "Lâmina de Vento", nivel: 7, acao: "Completa", alcance: "5 m", alvo: "Uma criatura", dano: "laminaVento", duracao: "Instantânea", custo: null, selos: false, habilidadeTeste: "cd", descricao: "1 lâmina por nível usado; cada uma causa 1 de dano base (total = nível + 2 com o bônus Fuuton). Um só teste de acerto; uma só defesa. Antes da defesa: teste de Prontidão ou fintado (visão de chakra ou Kagura Shingan = automático; outros sensores −2 na Dif).", evolucao: "Nv 10: falhou na Prontidão = desprevenido.", fonte: "LB p. 106", prerequisito: "Energizar" }
    ]
  },
  {
    id: "katon", nome: "Katon (Fogo)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 107–108; GAS p. 51–52", modelo: "efeitos-escolhidos",
    prerequisito: "",
    alcance: "Médio (10 m + 2 m/Esp)", tamanho: "Escala Grande (2 m/Esp)",
    danoAdicional: 2, durezaAdicional: 0,
    descricao: "Elemento Fogo. Dano comum = nível usado + Espírito ÷ 2, +2 (bônus de dano Katon). Dif do poder = 9 + nível usado + Espírito ÷ 2. Dureza comum = nível usado + Espírito ÷ 2. Tamanho: 2 m por Espírito. Todos os efeitos de Ninpou podem ser usados com Katon.",
    efeitos: [
      { id: "inflamavel", nome: "Inflamável", nivel: 5, acao: "Movimento", alcance: "Comum do poder", alvo: "Círculo (diâmetro comum)", dano: "nenhum", duracao: "Ver texto", custo: "variavel", selos: true, habilidadeTeste: "nenhum", disponivel: ["fuuton", "katon", "suiton"], descricao: "Cria uma área de gás inflamável. Modo Meta-aptidão (ação padrão): Canhão Katon/Raiton + faísca = combustão, dano do Canhão +2. Modo Contínuo: área perigosa; Katon/Raiton dentro dela = combustão à queima-roupa, dano comum, teste de Concentração (Dif do poder) ou a técnica falha; identificar: Ciências Naturais (Dif do poder), ação livre. Custo: 3 + chakra do efeito de combustão (contínuo: nível usado).", evolucao: "Nv 8: qualquer efeito Katon/Raiton instantâneo no modo meta; qualquer faísca ignora no modo contínuo.", fonte: "LB p. 107", revisao: "GAS p. 53–54" },
      { id: "meteoros", nome: "Meteoros", nivel: 9, acao: "Completa", alcance: "Comum do poder", alvo: "Seis esferas de 5 m", dano: "meteoros", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "cd", disponivel: ["katon", "raiton"], descricao: "Seis meteoros: cada um causa 1 de dano fixo por nível usado (sem dano base nem bônus). Criatura ao alcance de mais de um meteoro sofre o dano de todos. Mirar em criaturas específicas: −3 de precisão; o alvo não pode usar Esquiva ou Antecipar.", evolucao: "", fonte: "LB p. 108" }
    ]
  },
  {
    id: "raiton", nome: "Raiton (Raio)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 109–110", modelo: "efeitos-escolhidos",
    prerequisito: "",
    alcance: "Longo (15 m + 3 m/Esp)", tamanho: "Escala Grande (0,5 m/Esp)",
    danoAdicional: 1, durezaAdicional: 0,
    descricao: "Elemento Raio. Dano comum = nível usado + Espírito ÷ 2, +1 (bônus de dano Raiton). Dif do poder = 9 + nível usado + Espírito ÷ 2. Dureza comum = nível usado + Espírito ÷ 2. Tamanho: 0,5 m por Espírito. Todos os efeitos de Ninpou podem ser usados com Raiton.",
    efeitos: [
      { id: "laminaDeRaios", nome: "Lâmina de Raios", nivel: 2, acao: "Movimento (preparar)", alcance: "Toque", alvo: "Uma criatura", dano: "comum", duracao: "Sustentada (1 ataque)", custo: null, selos: true, habilidadeTeste: "cc", descricao: "Lâmina de raios na mão; teste de CC para tocar; dano comum, ignora 1 de dureza; destrói arma comum usada como bloqueio (falha na defesa), mesmo sob Energizar (exceto Fuuton/Raiton). Sustentada: 1 só ataque (capanga abatido = +1 ataque). Surpresa + alvo desprevenido: no mínimo grau 2; o alvo testa Prontidão pelo ruído.", evolucao: "Nv 5: preparar vira ação Parcial; Investida +2 de dano, +1 por nível seguinte; guarda aberta — ataque oportuno se Esquivar/Antecipar, salvo Acelerado ou Nidan Sharingan; Mobilidade vale. Nv 7: ignora qualquer dureza, exceto Fuuton; metade da dureza Raiton. Nv 9: Crítico Aprimorado, cumulativo com Domínio do Raio.", fonte: "LB p. 109", prerequisito: "Espírito 8" },
      { id: "armaEletrica", nome: "Arma Elétrica", nivel: 4, acao: "Parcial", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Sustentada", custo: "variavel", selos: false, habilidadeTeste: "nenhum", descricao: "Energizar (3 de chakra, só corte/perfuração); Criar Projéteis (1 de chakra, arremesso de eletricidade, duram até o início do próximo turno); Criar Lâmina (4 de chakra, espada curta/leve, dano do Energizar, ignora 1 de dureza; estender até 5 m: ação padrão, CC ou CD, sem custo extra).", evolucao: "Nv 8: arma comum bloqueada ou bloqueando é destruída (salvo Energizar, exceto Energizar Doton — aí Sucesso Automático).", fonte: "LB p. 109–110", prerequisito: "Lâmina de Raios" },
      { id: "descarga", nome: "Descarga", nivel: 6, acao: "Padrão", alcance: "Comum do poder ou Toque", alvo: "Meia-esfera/Círculo", dano: "metadeComum", duracao: "Instantânea", custo: null, selos: true, habilidadeTeste: "nenhum", resistencia: { teste: "Vigor", dif: "padrao-3" }, descricao: "Descarga em meia-esfera ou círculo (tamanho comum do poder) com metade do dano comum; se causar dano, a vítima testa Vigor (Dif do poder −3) ou fica atordoada até o fim do próximo turno. Concentrada num projétil ou com Energizar-Raiton/Arma Elétrica: Dif +1; sem selos se por Energizar.", evolucao: "", fonte: "LB p. 110" }
    ]
  },
  {
    id: "suiton", nome: "Suiton (Água)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 111–113", modelo: "efeitos-escolhidos",
    prerequisito: "",
    alcance: "Médio (10 m + 2 m/Esp)", tamanho: "Escala Grande (1 m/Esp)",
    danoAdicional: 0, durezaAdicional: 0,
    descricao: "Elemento Água. Dano comum = nível usado + Espírito ÷ 2. Dif do poder = 9 + nível usado + Espírito ÷ 2. Dureza comum = nível usado + Espírito ÷ 2. Todos os efeitos de Ninpou podem ser usados com Suiton.",
    efeitos: [
      { id: "nevoa", nome: "Névoa", nivel: 2, acao: "Padrão", alcance: "1 m", alvo: "Círculo de 30 m + 3 m/Esp", dano: "nenhum", duracao: "Sustentada", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Névoa densa: além de 1 m, camuflagem parcial (25%). Dureza imaginária = dureza comum do poder; ataques em área (explosões/ventos) reduzem a dureza; zero = dissipa. Sem desvantagem contra Doton, com desvantagem contra Fuuton.", evolucao: "Nv 5: até 1 m, camuflagem parcial; além, camuflagem total (50%).", fonte: "LB p. 111", prerequisito: "Lutar às Cegas ou habilidade de sensor" },
      { id: "prisaoDeAgua", nome: "Prisão de Água", nivel: 3, acao: "Padrão", alcance: "1 m", alvo: "Uma criatura", dano: "nenhum", duracao: "Concentração", custo: null, selos: true, habilidadeTeste: "cd", descricao: "Teste de CD a 1 m (−3 pela proximidade ou Concentração por combate próximo). Vítima paralisada (respira e fala). Prisão com metade da dureza comum do poder; restaurar = gastar o chakra e a ação de novo, sem refazer o teste. Vítima: ação padrão + Força (Dif do poder) ou Vigor (Dif do poder −2) para ganhar mobilidade e atacar a prisão por dentro. Golpe de misericórdia: a prisão absorve e se desfaz (o dano remanescente passa; o ataque é Sucesso Automático, 2 dados para o grau).", evolucao: "Nv 9: sufocante (sufocamento, Dif do poder −2); com Mizu Bunshin: duração Sustentada.", fonte: "LB p. 112" },
      { id: "colisaoDeOndas", nome: "Colisão de Ondas", nivel: 6, acao: "Padrão", alcance: "Comum do poder", alvo: "Onda (tamanho comum)", dano: "colisaoOndas", duracao: "Concentração", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Onda de 10 de dano base; construções recebem o dobro. Manter: metade do custo por turno; quem falhar na defesa é capturado: Atletismo (ação de movimento) para nadar à superfície ou sufocamento (dano fixo = dano base); ação padrão para nadar sem testes; submersos não são alvos de outros ataques físicos.", evolucao: "Nv 8: dano base 14. Nv 10: dano base 18; sem a opção de nadar com ação padrão.", fonte: "LB p. 112–113" }
    ]
  }
,
  {
    id: "fuuinjutsu", nome: "Fuuinjutsu (Técnicas de Selamento)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 114–119", modelo: "tecnicas-ganhas",
    prerequisito: "Inteligência 6",
    alcance: "Toque", tamanho: "—",
    danoAdicional: 0, durezaAdicional: 0,
    descricao: "Técnicas de selamento. Pré-requisito do poder: Inteligência 6. Alcance Toque, ação Padrão (salvo indicado). Selos de Fuuinjutsu são permanentes (salvo indicado). Um selo não pode ser usado como base para outro selo. Se o selo for quebrado, o efeito acaba (salvo exceções).",
    efeitos: [
      { id: "seloArmazenamento", nome: "Selo de Armazenamento", nivel: 1, acao: "1 rodada (selar)", alcance: "Toque", alvo: "—", dano: "nenhum", duracao: "Permanente", custo: "variavel", selos: true, habilidadeTeste: "nenhum", descricao: "Sela até 3 compartimentos de itens, jutsus de até 3 de chakra, ou 1 objeto pequeno ou inferior por compartimento. Pergaminho de Jutsus: 10 Ryos, 1 compartimento. Armazenar/retirar: 1 de chakra por compartimento; jutsu armazenado custa +1 além do próprio custo; liberar jutsu = pagar o custo de novo. Liberar objeto/arma: sem selos; liberar jutsu: com selos. 1 compartimento ou 1 jutsu por ação. Não precisa de nível para desfazer o selo.", evolucao: "", fonte: "LB p. 114–115" },
      { id: "seloArmazenamentoMaior", nome: "Selo de Armazenamento Maior", nivel: 2, acao: "Ver texto", alcance: "Toque", alvo: "—", dano: "nenhum", duracao: "Permanente", custo: "variavel", selos: true, habilidadeTeste: "nenhum", descricao: "Como o Selo de Armazenamento, com 6 compartimentos ou até 1 + 1 por nível de poder em chakra.", evolucao: "", fonte: "LB p. 115" },
      { id: "misshi", nome: "Misshi", nivel: 3, acao: "Padrão", alcance: "Toque", alvo: "—", dano: "nenhum", duracao: "Permanente", custo: 3, selos: true, habilidadeTeste: "nenhum", descricao: "Selo avançado: grava uma mensagem de até 20 palavras; ativado por uma assinatura de chakra conhecida; ao tocar, reproduz a mensagem e se autodestrói. O usuário sabe quando é reproduzida.", evolucao: "", fonte: "LB p. 115–116" },
      { id: "bakudan", nome: "Bakudan", nivel: 4, acao: "Padrão", alcance: "Toque", alvo: "—", dano: "nenhum", duracao: "Permanente", custo: "variavel", selos: true, habilidadeTeste: "nenhum", descricao: "Tarjas explosivas customizadas: esfera de 2 m por nível do poder; 2 de dano por nível usado. Testes contra ativação remota: Dif 9 + 2× nível do poder. Sem as regras de adição por quantidade de tarjas; meta-aptidões valem (Potencializar: gastar a ação de movimento no momento da explosão). Pode virar armadilha (Mecanismos). Custo: 1 por tarja na criação; metade do nível do poder na ativação.", evolucao: "", fonte: "LB p. 116" },
      { id: "gensouNoIn", nome: "Gensou no In (Selo da Ilusão)", nivel: 5, acao: "Padrão", alcance: "Toque", alvo: "—", dano: "nenhum", duracao: "Permanente", custo: 5, selos: true, habilidadeTeste: "nenhum", descricao: "Selo de ilusão: cria a ilusão de que algo existe no local (objetos ou criaturas, até 1 m por nível de Inteligência). Reconhecer: interagir com a ilusão. Não pode ser cancelada por Kai. Remover ou destruir o selo desfaz a ilusão.", evolucao: "", fonte: "LB p. 116–117" },
      { id: "ninjutsuNoWana", nome: "Ninjutsu no Wana (Armadilha de Ninjutsu)", nivel: 6, acao: "1 rodada (criação)", alcance: "Toque", alvo: "Círculo de 0,5 m/Int", dano: "nenhum", duracao: "Permanente", custo: "variavel", selos: true, habilidadeTeste: "cd", descricao: "Armadilha fixa: lança um ninjutsu pré-selecionado (nível máx. 8, alcance à distância; sem poderes restritos). O teste de CD feito na criação fica registrado. A primeira criatura na área sofre a técnica com −1 de precisão nas defesas. A área vira um cone a partir do selo. Procurar/Prontidão para notar: Dif 7 + 2× nível do poder (só com Ocultismo ou Fuuinjutsu). Custo: 4 + chakra do ninjutsu.", evolucao: "", fonte: "LB p. 117", prerequisito: "Mecanismos 10" },
      { id: "chakraNoSouin", nome: "Chakra no Souin (Dreno de Chakra)", nivel: 7, acao: "Completa (ativação)", alcance: "Toque", alvo: "Círculo de 1 m/Int", dano: "nenhum", duracao: "Permanente", custo: "variavel", selos: true, habilidadeTeste: "nenhum", descricao: "Selo de absorção: na ativação, o chakra do usuário cai para 1 (precisa ter ao menos 15 antes). Toda criatura na área perde 2 de chakra por turno. Não consome quem tem a mesma assinatura de chakra; não reduz ninguém abaixo de 1.", evolucao: "", fonte: "LB p. 117–118", prerequisito: "Fuuinjutsu 7" },
      { id: "kekkaiNoIn", nome: "Kekkai no In (Selo da Barreira)", nivel: 8, acao: "Completa", alcance: "Toque", alvo: "Parede (0,5 m/Int de altura e largura)", dano: "nenhum", duracao: "Permanente", custo: 8, selos: true, habilidadeTeste: "nenhum", descricao: "Parede invisível e indestrutível de chakra (1 cm de espessura, formato quadrado): nada atravessa; dá cobertura, mas não esconde. Não impede técnicas de tempo-espaço (ex.: Hiraishin) nem doujutsus. Cancelada se o selo for movido, removido ou destruído.", evolucao: "", fonte: "LB p. 118" },
      { id: "shishouFuuin", nome: "Shishou Fuuin (Selo dos Quatro Símbolos)", nivel: 8, acao: "3 dias", alcance: "20 m", alvo: "Uma Bijuu", dano: "nenhum", duracao: "Permanente", custo: 16, selos: true, habilidadeTeste: "nenhum", descricao: "Ritual para selar uma Bijuu numa pessoa ou objeto especial (mín. 10 pessoas, ao menos 1 conhece a técnica; 3 dias; perturbação cancela). Selada num pote especial por até 10 anos; numa pessoa, ela vira Jinchuuriki. Pode ser feita instantaneamente no final do Shiki Fuujin.", evolucao: "", fonte: "LB p. 118–119", prerequisito: "Ocultismo 16" },
      { id: "keiyakuFuuin", nome: "Keiyaku Fuuin (Selo do Contrato)", nivel: 9, acao: "Padrão", alcance: "Toque", alvo: "Uma criatura", dano: "nenhum", duracao: "Permanente", custo: 8, selos: true, habilidadeTeste: "cc", descricao: "Cancela o controle de um usuário do Mangekyou Sharingan sobre uma Bijuu. Só o teste de toque (contra o alvo).", evolucao: "", fonte: "LB p. 119", prerequisito: "Ocultismo 16" },
      { id: "shikiFuujin", nome: "Shiki Fuujin (Selo Consumidor do Demônio da Morte)", nivel: 10, acao: "Padrão", alcance: "Longo (75 m)", alvo: "Uma criatura", dano: "nenhum", duracao: "Permanente", custo: 10, selos: true, habilidadeTeste: "nenhum", descricao: "Invoca o Shinigami e sela a alma do alvo com a do usuário — ambos morrem. Preparação: 1 turno (o usuário age e se defende livremente). Agarrar da alma: sucesso automático (braços invisíveis); o alvo fica indefeso, sem mover, deslocar ou usar técnicas. Selamento completo no início do próximo turno do usuário (dano sofrido: teste de Concentração com Dif do mestre ou +1 turno). Selamento parcial: só membros (ação parcial, no fim de qualquer turno); membros selados = inutilizados + exaustão permanente. Até 2 alvos extras com Kage Bunshin. Após o selamento, o usuário vive mais 5 minutos.", evolucao: "", fonte: "LB p. 119", prerequisito: "Ocultismo 20" }
    ]
  },
  {
    id: "iryou", nome: "Iryou Ninjutsu (Ninjutsu Médico)", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 120–121", modelo: "tecnicas-ganhas",
    prerequisito: "Aptidão Ninja Médico; Espírito 6",
    alcance: "Toque", tamanho: "—",
    danoAdicional: 0, durezaAdicional: 0,
    descricao: "Ninjutsu médico. Pré-requisitos do poder: aptidão Ninja Médico e Espírito 6. Alcance Toque, ação Padrão, duração Concentração, sem selos de mão. Taxa de cura: nível do poder + metade da perícia Medicina (arred. p/ cima), +1 com Perito: Medicina, +1 com Perícia Inata: Medicina.",
    efeitos: [
      { id: "iryouCura", nome: "Cura (técnica base)", nivel: 1, acao: "Padrão", alcance: "Toque", alvo: "Uma criatura", dano: "nenhum", duracao: "Concentração", custo: null, selos: false, habilidadeTeste: "nenhum", descricao: "No fim de cada turno sob tratamento, o paciente recupera Nível do Poder + metade da Medicina (arred. p/ cima) de Vitalidade (+1 Perito: Medicina; +1 Perícia Inata: Medicina). Sangramento e cortes de Bisturi são curados no 1º turno. Em si mesmo: metade (superado com nível 4+). Ambos imóveis durante o tratamento.", evolucao: "", fonte: "LB p. 120" },
      { id: "chakraNoMesu", nome: "Chakra no Mesu (Bisturi de Chakra)", nivel: 6, acao: "Movimento", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Sustentada", custo: null, selos: false, habilidadeTeste: "cc", descricao: "Duas lâminas de chakra (cortes internos, sem ferida aberta). Ataques = técnicas de toque, dano letal 2 por nível usado; divide com Ataque Múltiplo; sem Bloqueio desarmado contra ele. 3 acertos: teste de Vigor (Dif 7 + nível usado + metade da Medicina) ou lento e debilitado por 2 meses (cura: 1 turno de Iryou ou 1 mês de repouso). Ofensivo: enviar chakra em excesso — Vigor (mesma Dif) ou atordoado até o fim do próximo turno; falha crítica: repete o teste ou inconsciente.", evolucao: "", fonte: "LB p. 120–121", prerequisito: "Iryou Ninjutsu nível 6" },
      { id: "inyuShoumetsu", nome: "In'yu Shoumetsu (Destruição da Cura Yin)", nivel: 6, acao: "Movimento", alcance: "Pessoal", alvo: "—", dano: "nenhum", duracao: "Instantânea", custo: "variavel", selos: false, habilidadeTeste: "nenhum", descricao: "Cura instantânea em si mesmo até o limite do dano de um ataque (prevê onde será atingido). Sem testes; não vale contra acertos críticos nem ataques em área. 1× por dia. Custo: 1 por 2 de Vitalidade curada.", evolucao: "", fonte: "LB p. 121", prerequisito: "Iryou Ninjutsu nível 6; Perito e Perícia Inata para Medicina" },
      { id: "shousen", nome: "Shousen", nivel: 7, acao: "Padrão", alcance: "Toque", alvo: "Uma criatura", dano: "nenhum", duracao: "Concentração", custo: null, selos: false, habilidadeTeste: "nenhum", descricao: "Taxa de cura padrão do Iryou Ninjutsu (mesma da técnica base).", evolucao: "", fonte: "LB p. 121", prerequisito: "Iryou Ninjutsu nível 7" }
    ]
  },
  {
    id: "rasengan", nome: "Rasengan", tipo: "Ninjutsu", livro: "LB", fonte: "LB p. 121–123", modelo: "tecnicas-ganhas",
    prerequisito: "Espírito 8",
    alcance: "Toque", tamanho: "—",
    danoAdicional: 0, durezaAdicional: 0,
    descricao: "Técnica de rotação de chakra na palma da mão. Pré-requisito do poder: Espírito 8. Alcance Toque, sem selos de mão. Sem meta-aptidões (no Básico).",
    todo: "",
    efeitos: [
      { id: "rasenganBasico", nome: "Rasengan (Básico)", nivel: 1, acao: "Completa", alcance: "Toque", alvo: "Uma criatura", dano: "rasenganBasico", duracao: "Instantânea ou Sustentada", custo: null, selos: false, habilidadeTeste: "cc", descricao: "Dano 2 + nível do poder + metade do Espírito. Pode manter na mão com ação parcial (sustentada). Com Kage Bunshin (ou outra pessoa) ajudando na rotação: atacar com ação padrão. Alvo jogado a 3 m; teste de Vigor (Dif 7 + nível + metade do Espírito) ou cai (Acrobacia +2 Dif). Destrói arma comum usada como bloqueio (falha na defesa), mesmo sob Energizar.", evolucao: "", fonte: "LB p. 121–122" },
      { id: "rasenganCompleto", nome: "Rasengan (Completo)", nivel: 6, acao: "Padrão", alcance: "Toque", alvo: "Uma criatura", dano: "rasenganCompleto", duracao: "Instantânea", custo: null, selos: false, habilidadeTeste: "cc", descricao: "Como o Básico, com ação padrão para preparar e atacar. Dano = nível do poder + Espírito.", evolucao: "", fonte: "LB p. 122", prerequisito: "Poder Rasengan 6; Espírito 14 (ou 12 + Chakra Expandido)" },
      { id: "oodamaRasengan", nome: "Oodama Rasengan", nivel: 7, acao: "Completa (Padrão + Meta-aptidão)", alcance: "Toque", alvo: "Uma criatura", dano: "rasenganCompleto", duracao: "Instantânea", custo: null, selos: false, habilidadeTeste: "cc", descricao: "Como o Completo, com Técnica Poderosa (dano aumentado). Teste para se manter de pé: +1 Dif.", evolucao: "", fonte: "LB p. 122–123", prerequisito: "Poder Rasengan 7; Espírito 16 (ou 14 + Chakra Expandido); Técnica Poderosa" },
      { id: "rasenganElemental", nome: "Rasengan Elemental", nivel: 9, acao: "Completa", alcance: "Toque", alvo: "Uma criatura", dano: "rasenganCompleto", duracao: "Instantânea", custo: "2+nivel", selos: false, habilidadeTeste: "cc", exclusivo: true, descricao: "Como o Completo + efeito elemental (vantagens e desvantagens do elemento, sem o bônus de dano do elemento). Dano mínimo: grau 2 no alvo direto. Área: explosão de 10 m ao redor do alvo direto. Dano colateral: o usuário sofre o dano base com grau 1. Senpou Rasengan: +1 de Chakra Senjutsu — ataque à distância (CD, alcance comum do elemento), sem dano colateral.", evolucao: "", fonte: "LB p. 123", prerequisito: "Poder Rasengan 9; elemento nível 2 (Katon, Raiton ou Fuuton)" }
    ]
  },
  {
    id: "magen", nome: "Magen (Genjutsu)", tipo: "Genjutsu", livro: "LB", fonte: "LB p. 233–238", modelo: "efeitos-escolhidos",
    prerequisito: "Inteligência 6; aptidões Fascinar, Miragem e Ilusão Profunda",
    alcance: "Curto (5 m + 1 m/Int)", tamanho: "Ilusão mental até 1 m por Inteligência (diâmetro/comprimento/largura/altura)",
    danoAdicional: 0, durezaAdicional: 0,
    descricao: "Genjutsu (Fantasma/Compulsão/Aflição). Pré-requisitos: Inteligência 6 e Fascinar, Miragem e Ilusão Profunda. Ação padrão (salvo efeito contrário). Custo = nível do efeito usado (não do poder). Sem teste de precisão; alvo testa Inteligência, Dif = 9 + nível do poder + ½ Inteligência (↑; Ilusão Profunda já inclusa; capanga +3). Alcance 5 m + 1 m/Int, posição exata do alvo; depois de cair, afastar não quebra. Toque: CC contra a defesa, Dif 8 + 2× nível do poder. Multi-alvo mental: mesmo custo/ação, Dif reduzida −(1+n) (decisão 18, 2026-12-28: segue o livro). Duração: Compulsão contínua até libertar, Aflição contínua 2 turnos, Fantasma pelo texto. Notar do 2º turno (só Fantasma/Compulsão, Dif −1 acumulativo); Avaliar Percepção Dif −2 (ação de movimento). Cancelar com Kai ou dano ≥ dobro do custo (dano só Compulsão). Repetir efeito bem-sucedido não engana de novo na cena, salvo efeito que permita; novo genjutsu sobrepõe e cancela o anterior. Visão de chakra identifica Fantasma automaticamente, sem vantagem contra mental.",
    efeitos: [
      { id: "extase", nome: "Êxtase", nivel: 1, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Alvo fascinado. Pode ser repetido na mesma cena no mesmo alvo, com 1 turno de imunidade após se libertar (também após Fascinar).", evolucao: "", fonte: "LB p. 235" },
      { id: "amedrontar", nome: "Amedrontar", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua por 2 turnos", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Aflição. Alvo assustado.", evolucao: "Nv 5: amedrontado. Nv 8: aterrorizado.", fonte: "LB p. 235" },
      { id: "confundir", nome: "Confundir", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Alucinações ou ilusões aleatórias a cada rodada; a vítima fica confusa.", evolucao: "", fonte: "LB p. 236" },
      { id: "fadigar", nome: "Fadigar", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua por 2 turnos", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Aflição. Vítima fatigada (não acumula para exausto ou inconsciente).", evolucao: "Nv 5: exausta.", fonte: "LB p. 236" },
      { id: "segurar", nome: "Segurar", nivel: 2, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Vítima sofre os efeitos da condição Agarrado. Lutador é imune.", evolucao: "Nv 6: Lutador não é mais imune. Nv 10: vítima indefesa.", fonte: "LB p. 236" },
      { id: "adormecer", nome: "Adormecer", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Vítima fatigada por 5 turnos e cai inconsciente no final do 5º turno.", evolucao: "Nv 6: 4 turnos. Nv 9: 3 turnos.", fonte: "LB p. 236" },
      { id: "anularSentido", nome: "Anular Sentido", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Prejudica ou anula um sentido: audição (−2 em Procurar/Prontidão auditivos), olfato (sem cheiro), visão (camuflagem parcial).", evolucao: "Nv 6: visão — camuflagem total; audição — surdo. Nv 9: visão — cego; pode anular sentido especial (ex.: sensor de chakra).", fonte: "LB p. 236" },
      { id: "desequilibrar", nome: "Desequilibrar", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua por 2 turnos", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Aflição. Vítima caída e não pode se levantar até o fim do próximo turno dela.", evolucao: "Nv 6: não pode se levantar pelos próximos 2 turnos.", fonte: "LB p. 236–237" },
      { id: "desorientar", nome: "Desorientar", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Fracasso automático em Rastrear; a vítima anda em círculos. Sensores: +2 no teste para identificar o genjutsu.", evolucao: "Nv 6: múltiplos alvos sem penalidade na Dif. Nv 9: pode ser usado como Aflição.", fonte: "LB p. 237" },
      { id: "falsaVelocidade", nome: "Falsa Velocidade", nivel: 3, acao: "Padrão", alcance: "Comum do poder", alvo: "—", dano: "nenhum", duracao: "Até o fim do turno", custo: 2, selos: true, habilidadeTeste: "nenhum", descricao: "Fantasma. Como Fintar (ação padrão, ou ação de movimento com Ponto Cego), 2 de chakra por uso: o inimigo testa Notar Genjutsu ao ser atacado; falhou = fintado contra o ataque. Dura até o fim do turno.", evolucao: "", fonte: "LB p. 237" },
      { id: "aliviamento", nome: "Aliviamento", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua por 2 turnos (Nv 7: 3)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Aflição. Vítima desprevenida pela duração do efeito. Ao ser atacada, percebe a ilusão, mas as penalidades permanecem.", evolucao: "Nv 7: 3 turnos. Nv 10: não pode ser resistido.", fonte: "LB p. 237" },
      { id: "falsaPosicao", nome: "Falsa Posição", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "—", dano: "nenhum", duracao: "Sustentada", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Fantasma. Os inimigos ignoram sua presença (acreditam que está noutro lugar): ao ser atacado, teste de Notar Genjutsu; falhou = camuflagem parcial pelo resto da cena.", evolucao: "Nv 7: camuflagem total. Nv 10: pode forçar o inimigo a atacar numa direção à sua escolha caso erre.", fonte: "LB p. 237" },
      { id: "petrificar", nome: "Petrificar", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Vítima lenta; a partir do início do 2º turno, impedida.", evolucao: "Nv 7: impedida imediatamente. Nv 10: paralisada.", fonte: "LB p. 238" },
      { id: "paralisar", nome: "Paralisar", nivel: 4, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Vítima imóvel (só fala) e indefesa. Golpe de misericórdia quebra a ilusão (e ela pode se defender).", evolucao: "Nv 9: golpe de misericórdia não quebra a ilusão.", fonte: "LB p. 238" },
      { id: "adoecer", nome: "Adoecer", nivel: 5, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Contínua (até libertar)", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Compulsão. Vítima tonta pela duração da ilusão.", evolucao: "Nv 8: + fatigada. Nv 10: + exausta.", fonte: "LB p. 238" },
      { id: "atordoar", nome: "Atordoar", nivel: 5, acao: "Padrão", alcance: "Comum do poder", alvo: "Uma criatura", dano: "nenhum", duracao: "Até o fim do próximo turno da vítima", custo: null, selos: true, habilidadeTeste: "nenhum", descricao: "Aflição. Vítima atordoada até o fim do próximo turno. Pode ser repetido na mesma cena no mesmo alvo.", evolucao: "Nv 8: + desprevenida por toda a duração.", fonte: "LB p. 238" }
    ]
  }
];


/**
 * v2.54.0 — Poderes incremento 4: resumo curado do catálogo comum
 * (10 poderes + 74 efeitos), 1–2 frases fiéis à descrição do livro
 * já catalogada, sem página. Restrito resume por truncamento fiel
 * na ficha (lotes) até curadoria própria.
 */
export const RESUMOS_PODERES_COMUNS = {
  "ninpou": "Ninjutsu base sem elemento: efeitos escolhidos de nível 1 a 10, dano e Dif pelo nível usado e Espírito.",
  "doton": "Elemento Terra: efeitos do Ninpou com dureza adicional; efeitos exclusivos de pedra e solo.",
  "fuuton": "Elemento Vento: efeitos do Ninpou com bônus de dano; efeitos exclusivos de vento e lâminas.",
  "katon": "Elemento Fogo: efeitos do Ninpou com bônus de dano e tamanho maior; efeitos exclusivos de fogo.",
  "raiton": "Elemento Raio: efeitos do Ninpou com bônus de dano; efeitos exclusivos de eletricidade.",
  "suiton": "Elemento Água: efeitos do Ninpou; efeitos exclusivos de água e névoa.",
  "fuuinjutsu": "Técnicas de selamento ganhas por nível: selos permanentes de armazenamento, armadilha e contenção.",
  "iryou": "Ninjutsu médico: técnicas de cura ganhas por nível, sem selos de mão.",
  "rasengan": "Esfera de chakra giratório na palma da mão: formas ganhas por nível, sem selos de mão.",
  "magen": "Genjutsu: ilusões escolhidas que afetam a mente; o alvo resiste com Inteligência."
};
export const RESUMOS_EFEITOS_COMUNS = {
  canhao: "Jato ou projétil do elemento contra um alvo. A partir do Nv 2 do poder, pode ser usado sem custo de chakra, com o dano dividido pela metade (os bônus de dano também são divididos) e sem acumular benefícios de outros efeitos, aptidões e poderes.",
  criarArma: "Cria uma arma simples ou marcial leve, longa, mediana ou de arremesso, com o mesmo dano da versão comum.",
  orbe: "Esfera do elemento lançada contra um alvo.",
  raio: "Raio do elemento contra um ou mais alvos. Não pode ser defendido com Bloqueio, salvo com uma arma especial.",
  restringente: "Cria uma área que prende os pés das criaturas: vítimas lentas; com ação livre, teste de Força (Dif do poder) para retirar os pés e se livrar do lento até o fim do turno.",
  barreira: "Muro ou semicilindro de metade do tamanho comum do poder, com a dureza comum do poder.",
  flechas: "1 projétil por nível usado; cada projétil causa 2 de dano base.",
  lanca: "Lança do elemento arremessada contra um ou mais alvos.",
  ricochete: "Projétil que salta de alvo em alvo: +1 alvo diferente por 2 níveis no poder, a até 10 m do alvo original.",
  coluna: "Coluna do elemento que irrompe do chão contra todos na área (cilindro de tamanho comum do poder).",
  energizar: "Envolve uma arma ou o corpo em chakra do elemento. Substitui Força ou Destreza por Espírito no dano (opcional).",
  nuvem: "Nuvem do elemento que ocupa um círculo com o dobro do tamanho comum do poder: 1 de dano fixo por nível usado + lento; dureza imaginária = dureza comum do poder (a nuvem pode ser dispersada por dano).",
  soproDestrutivo: "Sopro do elemento em cone (tamanho comum do poder) contra todos na área.",
  correnteza: "Onda do elemento que empurra as criaturas atingidas até o fim da distância da onda; +1 de dano de concussão se colidirem com um obstáculo.",
  missil: "Projétil em linha contra todos na trajetória. Após acertar, role o teste de ataque de novo (o alvo não refaz a defesa): acertou = +1 de dano base.",
  algemar: "Algemas do elemento prendem o alvo: vítima impedida. Teste de acerto: CD — o alcance do Ninpou é Médio (à distância) pela regra geral.",
  ondaExplosiva: "Explosão do elemento em meia-esfera ou círculo com o dobro do diâmetro comum do poder: vítimas empurradas até o limite da área.",
  danoContinuo: "Projétil que ateia fogo (Katon) ou carga elétrica (Raiton): a vítima sofre dano fixo igual ao nível do poder imediatamente e a partir do 2º turno.",
  deslocamentoVacuo: "O alvo ganha bônus no deslocamento igual à metade do Espírito até o início do próximo turno do usuário.",
  projetar: "Projétil que desloca o alvo em linha reta até o grau de dano causado; o alvo não é derrubado.",
  purificar: "Purifica a área do elemento de veneno ou impureza. O nível usado deve ser maior que o do efeito no ambiente; venenos: o nível ×2 deve ser maior que o Venefício do produtor.",
  repelir: "Reação a um ataque de projétil, técnica de toque ou golpe (contra você ou alguém no alcance).",
  cegante: "Além do dano, a vítima sofre as penalidades de camuflagem parcial até limpar o rosto ou por 3 turnos.",
  flutuar: "Com o Leque Gigante empunhado e sem obstáculo ou inimigo adjacente: flutua com Kinobori (custo já incluso) e ganha Voo com precisão = Espírito e a condição Alado.",
  desastre: "Desastre natural do elemento (tempestade, furacão, terremoto etc.) contra a área.",
  imergir: "Funde-se com o elemento (solo, parede, Barreira). Perito em Furtividade; sem mover-se; visão limitada a 10 m.",
  tremor: "Criaturas na área: defesa; falhou = Caído. Podem gastar a ação de movimento + teste de Acrobacia imediato para se manter de pé.",
  peleDePedra: "Dureza de corpo = dureza comum do poder (+2 Doton) até o fim do turno.",
  venenoso: "Névoa ou fumaça venenosa com um veneno produzido com Venefício (só venenos até nível II).",
  afiar: "Só armas reais cortantes ou perfurantes (nunca naturais ou de Criar Arma).",
  laminaDeVento: "1 lâmina por nível usado; cada uma causa 1 de dano base (total = nível + 2 com o bônus Fuuton).",
  inflamavel: "Cria uma área de gás inflamável. Modo Meta-aptidão (ação padrão): Canhão Katon/Raiton + faísca = combustão, dano do Canhão +2.",
  meteoros: "Seis meteoros: cada um causa 1 de dano fixo por nível usado (sem dano base nem bônus).",
  laminaDeRaios: "Lâmina de raios na mão; teste de CC para tocar; dano comum, ignora 1 de dureza; destrói arma comum usada como bloqueio (falha na defesa), mesmo sob Energizar (exceto Fuuton/Raiton).",
  armaEletrica: "Energizar (3 de chakra, só corte/perfuração); Criar Projéteis (1 de chakra, arremesso de eletricidade, duram até o início do próximo turno); Criar Lâmina (4 de chakra, espada curta/leve, dano do Energizar, ignora 1 de dureza; estender até 5 m: ação padrão, CC ou CD, sem custo extra).",
  descarga: "Descarga em meia-esfera ou círculo (tamanho comum do poder) com metade do dano comum; se causar dano, a vítima testa Vigor (Dif do poder −3) ou fica atordoada até o fim do próximo turno.",
  nevoa: "Névoa densa: além de 1 m, camuflagem parcial (25%). Dureza imaginária = dureza comum do poder; ataques em área (explosões/ventos) reduzem a dureza; zero = dissipa.",
  prisaoDeAgua: "Teste de CD a 1 m (−3 pela proximidade ou Concentração por combate próximo).",
  colisaoDeOndas: "Onda de 10 de dano base; construções recebem o dobro. Manter: metade do custo por turno; quem falhar na defesa é capturado: Atletismo (ação de movimento) para nadar à superfície ou sufocamento (dano fixo = dano base); ação padrão para nadar sem testes; submersos não são alvos de outros ataques físicos.",
  seloArmazenamento: "Sela até 3 compartimentos de itens, jutsus de até 3 de chakra, ou 1 objeto pequeno ou inferior por compartimento.",
  seloArmazenamentoMaior: "Como o Selo de Armazenamento, com 6 compartimentos ou até 1 + 1 por nível de poder em chakra.",
  misshi: "Selo avançado: grava uma mensagem de até 20 palavras; ativado por uma assinatura de chakra conhecida; ao tocar, reproduz a mensagem e se autodestrói.",
  bakudan: "Tarjas explosivas customizadas: esfera de 2 m por nível do poder; 2 de dano por nível usado.",
  gensouNoIn: "Selo de ilusão: cria a ilusão de que algo existe no local (objetos ou criaturas, até 1 m por nível de Inteligência).",
  ninjutsuNoWana: "Armadilha fixa que lança um ninjutsu pré-selecionado quando ativada.",
  chakraNoSouin: "Selo de absorção: na ativação, o chakra do usuário cai para 1 (precisa ter ao menos 15 antes).",
  kekkaiNoIn: "Parede invisível e indestrutível de chakra (1 cm de espessura, formato quadrado): nada atravessa; dá cobertura, mas não esconde.",
  shishouFuuin: "Ritual para selar uma Bijuu numa pessoa ou objeto especial.",
  keiyakuFuuin: "Cancela o controle de um usuário do Mangekyou Sharingan sobre uma Bijuu.",
  shikiFuujin: "Invoca o Shinigami e sela a alma do alvo com a do usuário — ambos morrem.",
  iryouCura: "No fim de cada turno sob tratamento, o paciente recupera Vitalidade pela taxa de cura do Iryou.",
  chakraNoMesu: "Duas lâminas de chakra (cortes internos, sem ferida aberta).",
  inyuShoumetsu: "Cura instantânea em si mesmo até o limite do dano de um ataque (prevê onde será atingido).",
  shousen: "Taxa de cura padrão do Iryou Ninjutsu (mesma da técnica base).",
  rasenganBasico: "Dano 2 + nível do poder + metade do Espírito. Pode manter na mão com ação parcial (sustentada).",
  rasenganCompleto: "Como o Básico, com ação padrão para preparar e atacar. Dano = nível do poder + Espírito.",
  oodamaRasengan: "Como o Completo, com Técnica Poderosa (dano aumentado). Teste para se manter de pé: +1 Dif.",
  rasenganElemental: "Como o Completo + efeito elemental (vantagens e desvantagens do elemento, sem o bônus de dano do elemento).",
  extase: "Compulsão. Alvo fascinado. Pode ser repetido na mesma cena no mesmo alvo, com 1 turno de imunidade após se libertar (também após Fascinar).",
  amedrontar: "Aflição. Alvo assustado.",
  confundir: "Compulsão. Alucinações ou ilusões aleatórias a cada rodada; a vítima fica confusa.",
  fadigar: "Aflição. Vítima fatigada (não acumula para exausto ou inconsciente).",
  segurar: "Compulsão. Vítima sofre os efeitos da condição Agarrado. Lutador é imune.",
  adormecer: "Compulsão. Vítima fatigada por 5 turnos e cai inconsciente no final do 5º turno.",
  anularSentido: "Compulsão. Prejudica ou anula um sentido: audição (−2 em Procurar/Prontidão auditivos), olfato (sem cheiro), visão (camuflagem parcial).",
  desequilibrar: "Aflição. Vítima caída e não pode se levantar até o fim do próximo turno dela.",
  desorientar: "Compulsão. Fracasso automático em Rastrear; a vítima anda em círculos.",
  falsaVelocidade: "Fantasma. Como Fintar (ação padrão, ou ação de movimento com Ponto Cego), 2 de chakra por uso: o inimigo testa Notar Genjutsu ao ser atacado; falhou = fintado contra o ataque.",
  aliviamento: "Aflição. Vítima desprevenida pela duração do efeito. Ao ser atacada, percebe a ilusão, mas as penalidades permanecem.",
  falsaPosicao: "Fantasma. Os inimigos ignoram sua presença (acreditam que está noutro lugar): ao ser atacado, teste de Notar Genjutsu; falhou = camuflagem parcial pelo resto da cena.",
  petrificar: "Compulsão. Vítima lenta; a partir do início do 2º turno, impedida.",
  paralisar: "Compulsão. Vítima imóvel (só fala) e indefesa. Golpe de misericórdia quebra a ilusão (e ela pode se defender).",
  adoecer: "Compulsão. Vítima tonta pela duração da ilusão.",
  atordoar: "Aflição. Vítima atordoada até o fim do próximo turno. Pode ser repetido na mesma cena no mesmo alvo.",
};
export const resumoPoderComum=(id)=>Object.hasOwn(RESUMOS_PODERES_COMUNS,textoOu(id))?RESUMOS_PODERES_COMUNS[textoOu(id)]:""; // onda 164
export const resumoEfeitoComum=(id)=>Object.hasOwn(RESUMOS_EFEITOS_COMUNS,textoOu(id))?RESUMOS_EFEITOS_COMUNS[textoOu(id)]:""; // onda 164

/**
 * v3.13.0 — Ícone de cada efeito comum (arte já existente no módulo
 * do compêndio; 52 estavam órfãos, sem consumidor). Mapa explícito
 * efeitoId → arquivo, conferido contra o disco pelo validador;
 * anexado ao catálogo na carga p/ todo consumidor (diálogo, ficha,
 * HUD, item criado) enxergar `efeito.icone` sem arte nova.
 */
export const ICONES_EFEITOS_COMUNS = {
  canhao: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/canhao-ninpou.webp",
  criarArma: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/criar-arma-ninpou.webp",
  orbe: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/orbe-ninpou.webp",
  raio: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/raio-ninpou.webp",
  restringente: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/restringente-ninpou.webp",
  barreira: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/barreira-ninpou.webp",
  flechas: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/flechas-ninpou.webp",
  lanca: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/lanca-ninpou.webp",
  ricochete: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/ricochete-ninpou.webp",
  coluna: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/coluna-ninpou.webp",
  energizar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/energizar-ninpou.webp",
  nuvem: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/nuvem-ninpou.webp",
  soproDestrutivo: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/sopro-destrutivo-ninpou.webp",
  correnteza: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/correnteza-ninpou.webp",
  missil: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/missil-ninpou.webp",
  algemar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/algemar-ninpou.webp",
  ondaExplosiva: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/onda-explosiva-ninpou.webp",
  danoContinuo: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/dano-continuo-ninpou.webp",
  deslocamentoVacuo: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/deslocamento-a-vacuo-ninpou.webp",
  projetar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/projetar-ninpou.webp",
  purificar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/purificar-ninpou.webp",
  repelir: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/repelir-ninpou.webp",
  cegante: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/cegante-ninpou.webp",
  flutuar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/flutuar-ninpou.webp",
  desastre: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/desastre-ninpou.webp",
  imergir: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/imergir-doton.webp",
  tremor: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/tremor-doton.webp",
  peleDePedra: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/pele-de-pedra-doton.webp",
  venenoso: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/venenoso-fuuton.webp",
  afiar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/afiar-fuuton.webp",
  laminaDeVento: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/lamina-de-vento-fuuton.webp",
  inflamavel: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/inflamavel-katon.webp",
  meteoros: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/meteoros-katon.webp",
  laminaDeRaios: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/lamina-de-raios-raiton.webp",
  armaEletrica: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/arma-eletrica-raiton.webp",
  descarga: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/descarga-raiton.webp",
  nevoa: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/nevoa-suiton.webp",
  prisaoDeAgua: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/prisao-de-agua-suiton.webp",
  colisaoDeOndas: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/colisao-de-ondas-suiton.webp",
  seloArmazenamento: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/selo-de-armazenamento-fuuinjutsu.webp",
  seloArmazenamentoMaior: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/selo-de-armazenamento-maior-fuuinjutsu.webp",
  misshi: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/misshi-fuuinjutsu.webp",
  bakudan: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/bakudan-fuuinjutsu.webp",
  gensouNoIn: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/gensou-no-in-selo-da-ilusao-fuuinjutsu.webp",
  ninjutsuNoWana: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/ninjutsu-no-wana-armadilha-de-ninjutsu-fuuinjutsu.webp",
  chakraNoSouin: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/chakra-no-souin-dreno-de-chakra-fuuinjutsu.webp",
  kekkaiNoIn: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/kekkai-no-in-selo-da-barreira-fuuinjutsu.webp",
  shishouFuuin: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/shishou-fuuin-selo-dos-quatro-simbolos-fuuinjutsu.webp",
  keiyakuFuuin: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/keiyaku-fuuin-selo-do-contrato-fuuinjutsu.webp",
  shikiFuujin: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/shiki-fuujin-selo-consumidor-do-demonio-da-morte-fuuinjutsu.webp",
  iryouCura: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/cura-tecnica-base-iryou-ninjutsu.webp",
  chakraNoMesu: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/chakra-no-mesu-bisturi-de-chakra-iryou-ninjutsu.webp",
  inyuShoumetsu: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/inyu-shoumetsu-destruicao-da-cura-yin-iryou-ninjutsu.webp",
  shousen: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/shousen-iryou-ninjutsu.webp",
  rasenganBasico: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/rasengan-basico-rasengan.webp",
  rasenganCompleto: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/rasengan-completo-rasengan.webp",
  oodamaRasengan: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/oodama-rasengan-rasengan.webp",
  rasenganElemental: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/rasengan-elemental-rasengan.webp",
  extase: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/extase-magen.webp",
  amedrontar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/amedrontar-magen.webp",
  confundir: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/confundir-magen.webp",
  fadigar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/fadigar-magen.webp",
  segurar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/segurar-magen.webp",
  adormecer: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/adormecer-magen.webp",
  anularSentido: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/anular-sentido-magen.webp",
  desequilibrar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/desequilibrar-magen.webp",
  desorientar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/desorientar-magen.webp",
  falsaVelocidade: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/falsa-velocidade-magen.webp",
  aliviamento: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/aliviamento-magen.webp",
  falsaPosicao: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/falsa-posicao-magen.webp",
  petrificar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/petrificar-magen.webp",
  paralisar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/paralisar-magen.webp",
  adoecer: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/adoecer-magen.webp",
  atordoar: "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/atordoar-magen.webp"
};
for (const poder of PODERES_COMUNS)
  for (const efeito of poder.efeitos)
    efeito.icone = ICONES_EFEITOS_COMUNS[efeito.id] ?? null;

/**
 * Busca um poder comum por id.
 */
export function poderComumPorId(id) {
  return PODERES_COMUNS.find((p) => p.id === id) ?? null;
}

/**
 * Busca um efeito comum por id (qualquer poder). Retorna o efeito com
 * `poderId` anexado, ou null.
 */
let _indiceEfeitoComumPorId = null;
export function efeitoComumPorId(id) {
  // Onda 112 — índice preguiçoso (mesmo padrão de aptidaoPorNome):
  // antes varria 10 poderes/74 efeitos a cada leitura (HUD/ficha/
  // derivados por item). Cópia por chamada mantida: chamador pode
  // mutar o retorno sem envenenar o catálogo.
  if (!_indiceEfeitoComumPorId) {
    _indiceEfeitoComumPorId = new Map();
    for (const p of PODERES_COMUNS)
      for (const e of p.efeitos)
        if (!_indiceEfeitoComumPorId.has(e.id))
          _indiceEfeitoComumPorId.set(e.id, { e, poderId: p.id });
  }
  const achado = _indiceEfeitoComumPorId.get(id);
  return achado ? { ...achado.e, poderId: achado.poderId } : null;
}

/**
 * v2.51.0 — Poderes incremento 1: identidade + nível (mesmo método
 * das aptidões v2.46.0). Identidade é o id (poderId/efeitoId/
 * basicoId/hijutsuId/claId); nome só serve p/ migrar legado uma vez
 * — renomear não desliga automação, id presente e desconhecido
 * avisa sem casar pelo nome. Nível comprado é o teto conhecido
 * (PP = nível, LB p. 84); nível usado ≤ comprado é escolha de uso.
 */
const normIdentidadePoder = (s) => textoOu(s).normalize("NFD") // onda 160: nome [x] não resolve
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export function basicoPorId(id) {
  return JUTSUS_BASICOS.find((j) => j.id === textoTrim(id)) ?? null;
}
export function basicoIdPorNome(nome) {
  const alvo = normIdentidadePoder(nome);
  return JUTSUS_BASICOS.find((j) => normIdentidadePoder(j.nome) === alvo)?.id ?? null;
}
export const poderIdConhecido = (id) => !!poderComumPorId(textoTrim(id));
export const efeitoIdConhecido = (id) => !!efeitoComumPorId(textoTrim(id));
export const basicoIdConhecido = (id) => !!basicoPorId(id);
/** Id do jutsu básico do item: basicoId manda; sem id e sem vínculo
 * de poder/efeito, nome exato é legado ainda não migrado. */
export function idBasicoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const sys = item?.system ?? {};
  const id = textoTrim(sys.basicoId);
  if (id) return id;
  if (textoTrim(sys.poderId) || textoTrim(sys.efeitoId)) return "";
  return basicoIdPorNome(item?.name ?? "") ?? "";
}
export const ehJutsuBasicoItem = (item) => basicoIdConhecido(idBasicoItem(item));

/** Natureza estruturada: elementais são o próprio poder; Ninpou é
 * não-elemental; Fuuinjutsu/Iryou/Rasengan/Magen não têm natureza
 * do ciclo (LB p. 89–90). */
export function naturezaPoderComum(poderId) {
  if (ELEMENTOS_BASICOS.includes(poderId)) return poderId;
  return poderId === "ninpou" ? "ninpou" : "";
}
export function naturezaEfeitoComum(efeito) {
  return efeito ? naturezaPoderComum(efeito.poderId) : "";
}
export const NATUREZAS_PODER = [...ELEMENTOS_BASICOS, "ninpou"];
/** Natureza que a automação lê: naturezaId estruturada válida
 * vence (escolha do efeito, ex.: Canhão via Suiton); depois
 * catálogo (poder/efeito); por fim o elemento legado recuperável
 * (elemento/natureza texto, trait natureza:) — item importado/
 * ainda não migrado não perde o elemento (Onda 68). */
export function naturezaItemPoder(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const sys = item?.system ?? {};
  // Onda 91 — id forjado não-string não lança no trim.
  const txt = (v) => typeof v === "string" ? v.trim() : "";
  const estruturada = txt(sys.naturezaId);
  if (NATUREZAS_PODER.includes(estruturada)) return estruturada;
  const doPoder = naturezaPoderComum(txt(sys.poderId));
  if (doPoder) return doPoder;
  const doEfeito = naturezaEfeitoComum(efeitoComumPorId(txt(sys.efeitoId)));
  if (doEfeito) return doEfeito;
  return naturezaLegadaRecuperavel(sys);
}
/** Nível comprado/conhecido bruto do jutsu (só nivelComprado —
 * nivel/nivelUsado aposentados na v2.56.0, migração converte). */
export function nivelCompradoItem(item) {
  const bruto = lerSeguro(lerSeguro(item, "system"), "nivelComprado") ?? 1; // onda 229
  // Onda 91 — nível é inteiro: fracionário floor, string numérica
  // converte (sem teto aqui: o aviso fora de 1–10 lê o bruto).
  // Onda 160: parser próprio aceitava hex/científico ("0x9"/"1e1"
  // cunhavam nível/PP) — finitoOu (onda 154) é o dono da conversão.
  const numero = finitoOu(bruto, 1);
  return numero > 0 ? Math.floor(numero) : 1;
}
/** Nível conhecido de qualquer item de poder: jutsu lê
 * nivelComprado; hijutsu/talento leem nivel (container/aptidão). */
export function nivelConhecidoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 229
  const sys = item?.system ?? {};
  const bruto = item?.type === "jutsu" ? (sys.nivelComprado ?? 0) : (sys.nivel ?? 0);
  // Onda 100: inteiro finito (0 = não comprado, preservado).
  return Math.max(0, Math.floor(finitoOu(bruto, 0)));
}
/** Nível comprado utilizável: 1–10 (fora disso, aviso — não inventa). */
export function nivelCompradoValido(item) {
  return Math.max(1, Math.min(10, nivelCompradoItem(item) || 1));
}
/** Nível usado preso ao teto: [mínimo do efeito, comprado]. */
export function nivelUsadoValido(nivelUsado, opcoes = {}) {
  const minimo = lerSeguro(opcoes, "minimo") ?? 1; // onda 229
  const comprado = lerSeguro(opcoes, "comprado") ?? 10;
  // Onda 82 — nível é inteiro: decimal digitado/importado faz floor
  // na raiz (custo/dano/CD nunca recebem 2,9).
  const min = Math.max(1, Math.min(10, Math.floor(finitoOu(minimo, 1) || 1)));
  // v3.77.252 — comprado 0/negativo não vira 10 (nada comprado:
  // teto é o mínimo do efeito, nunca nível de graça).
  const teto = Math.max(min, Math.min(10, Math.floor(finitoOu(comprado, 10))));
  return Math.max(min, Math.min(teto, Math.floor(finitoOu(nivelUsado, min) || min)));
}

/** Restrição de Elemento (2026-12-28): elementos BÁSICOS que o
 * personagem ainda pode aprender/usar tendo a fonte; poder comum
 * elemental fora da lista avisa (nunca bloqueia — mestre decide).
 * Chave = id estável da fonte (hijutsu/clã/aptidão restrita). */
export const RESTRICOES_ELEMENTO = {
  suika: { permitidos: ["suiton"], rotulo: "Suika", fonte: "H1 p. 10-12" },
  yuki: { permitidos: ["suiton", "fuuton"], rotulo: "Hyouton (Yuki)", fonte: "H1 p. 18-20" },
  bakuton: { permitidos: ["doton", "raiton"], rotulo: "Bakuton", fonte: "H2 p. 19" }, // R42: p.76-80 era Kibaku Nendo
  gorudogumo: { permitidos: [], rotulo: "Kumo Ninpou", fonte: "H2 p. 35" },
  jiton2: { permitidos: ["doton", "fuuton"], rotulo: "Jiton", fonte: "H2 p. 63-69" },
  jinton: { permitidos: ["doton", "fuuton", "katon"], rotulo: "Jinton", fonte: "H2 p. 71-76" },
  mei: { permitidos: ["katon", "suiton"], rotulo: "Mei (Youton/Futton)", fonte: "H2 p. 108-112", excecao: "duplaLinhagem" },
  ranton: { permitidos: ["raiton", "suiton"], rotulo: "Ranton", fonte: "H2 p. 115-118" },
  shakuton: { permitidos: ["katon", "fuuton"], rotulo: "Shakuton", fonte: "H2 p. 120-123" },
  shouton: { permitidos: ["doton"], rotulo: "Shouton", fonte: "H2 p. 123-127" },
  yonbiYouton: { permitidos: ["doton", "katon"], rotulo: "Yonbi Youton", fonte: "GAS p. 102-103" },
  gobiFutton: { permitidos: ["suiton", "katon"], rotulo: "Gobi Futton", fonte: "GAS p. 103-105" }
};

/**
 * Avisos de identidade/nível/natureza dos poderes (só aviso, nunca
 * bloqueio — mestre decide): id desconhecido, duplicado, nível
 * comprado fora de 1–10 ou acima do limite metade do NC (LB p. 27),
 * nível usado acima do comprado ou abaixo do mínimo do efeito,
 * 2º poder elemental sem Espírito 10 (LB p. 89–90) e texto de
 * elemento divergindo da natureza estruturada/catálogo.
 */
export function avisosPoderesIdentidadeNivel(arg = {}) {
  // Onda 229: getter no arg/item fecha sem derrubar os avisos bons.
  const itemsBrutos = lerSeguro(arg, "items") ?? [];
  const ncBruto = lerSeguro(arg, "nc") ?? 4;
  const espiritoBruto = lerSeguro(arg, "espirito") ?? 0;
  const claId = lerSeguro(arg, "claId") ?? "";
  const claNome = lerSeguro(arg, "claNome") ?? "";
  const items = itensCriacaoSeguros(itemsBrutos);
  const nc = ncInteiro(ncBruto);
  const avisos = [];
  const limite = limitePoderPericia(nc);
  const vistos = { poder: new Map(), efeito: new Map(), basico: new Map(), hijutsu: new Map(), claContainer: new Map(), efeitoRestrito: new Map() };
  const comprados = new Map();
  const elementais = new Set();
  const duplicado = (tipo, chave, nome, rotulo) => {
    if (!chave) return;
    if (vistos[tipo].has(chave)) {
      avisos.push(`"${nome}": ${rotulo} duplicado (${chave}) — já possuído; a duplicada entrou mesmo assim e o PP conta de novo. Confirme com o mestre.`);
    } else vistos[tipo].set(chave, nome);
  };
  // Teto comprado primeiro: aviso do efeito não depende da ordem.
  for (const item of items) {
    const sys = item?.system ?? {};
    if (item?.type === "jutsu" && textoTrim(sys.poderId) && !textoTrim(sys.efeitoId)) {
      const poderId = textoTrim(sys.poderId);
      comprados.set(poderId, Math.max(comprados.get(poderId) ?? 0, nivelCompradoValido(item)));
    }
  }
  for (const item of items) {
    const sys = item?.system ?? {};
    if (item?.type === "hijutsu") {
      const id = idHijutsuItem(item);
      const claContainerId = textoTrim(sys.claId);
      // Onda 160: id presente mas lixo (array/número) também avisa —
      // textoTrim vazio passava calado, sem efeito e sem PP.
      const idPresente = (v) => v != null && v !== ""
        && !(typeof v === "string" && !v.trim());
      if (idPresente(sys.hijutsuId) && !hijutsuIdConhecido(sys.hijutsuId)) {
        avisos.push(`"${nomeSeguro(item) || "?"}": hijutsu desconhecido (${textoTrim(sys.hijutsuId) || "?"}) — sem efeitos do catálogo até o mestre corrigir.`);
      }
      if (idPresente(sys.claId) && !claIdConhecido(claContainerId)) {
        avisos.push(`"${nomeSeguro(item) || "?"}": clã desconhecido (${claContainerId || "?"}) — sem efeitos do catálogo até o mestre corrigir.`);
      }
      // Onda 183: duplicado pela chave canônica ("akimichi" × "Akimichi").
      if (claContainerId) duplicado("claContainer",
        claPorId(claContainerId)?.id ?? claContainerId, nomeSeguro(item) || "?", "container de clã");
      else duplicado("hijutsu", id || normIdentidadePoder(item.name), nomeSeguro(item) || "?", "hijutsu");
      // Onda 71: container acima do limite NC/2 avisa (como poder comum).
      const nivelContainer = nivelContainerDe(item);
      if (nivelContainer > limite) {
        avisos.push(`"${nomeSeguro(item) || "?"}": nível do container (${nivelContainer}) acima do Limite de Poder/Perícia (${limite} = metade do NC, LB p. 27). Confirme com o mestre.`);
      }
      if (id === "magen") {
        avisos.push(`"${nomeSeguro(item) || "?"}": Magen é um poder só — o container legado não cobra PP; a compra/efeitos são do item de poder Magen. Pode remover o container.`);
      }
      continue;
    }
    if (item?.type !== "jutsu") continue;
    const poderId = textoTrim(sys.poderId);
    const efeitoId = textoTrim(sys.efeitoId);
    const efeitoRestritoId = textoTrim(sys.efeitoRestritoId);
    if (efeitoRestritoId) {
      const origemTipo = textoTrim(sys.origemTipo);
      const origemId = textoTrim(sys.origemId);
      const efeito = efeitoRestritoPorOrigem(origemTipo, origemId, efeitoRestritoId);
      if (!efeito) {
        avisos.push(`"${nomeSeguro(item) || "?"}": efeito restrito desconhecido (${origemTipo}:${origemId}:${efeitoRestritoId}) — sem automação do catálogo até o mestre corrigir.`);
      } else {
        duplicado("efeitoRestrito", `${origemTipo}:${origemId}:${efeitoRestritoId}`, nomeSeguro(item) || "?", "efeito restrito");
        const conhecidoRestrito = Math.floor(finitoOu(sys.nivelComprado ?? efeito.nivel, efeito.nivel));
        if (typeof efeito.nivel === "number" && conhecidoRestrito < efeito.nivel) {
          avisos.push(`"${nomeSeguro(item) || "?"}": nível conhecido ${conhecidoRestrito} abaixo do mínimo do efeito (${efeito.nome} é Nv ${efeito.nivel}).`);
        }
      }
    }
    const basicoId = textoTrim(sys.basicoId);
    const naturezaId = textoTrim(sys.naturezaId);
    if (naturezaId && !NATUREZAS_PODER.includes(naturezaId)) {
      avisos.push(`"${nomeSeguro(item) || "?"}": natureza desconhecida (${naturezaId}) — a automação usa a do catálogo/legado.`);
    }
    if (poderId && !efeitoId) {
      if (!poderIdConhecido(poderId)) {
        avisos.push(`"${nomeSeguro(item) || "?"}": poder desconhecido (${poderId}) — sem automação do catálogo até o mestre corrigir.`);
      }
      duplicado("poder", poderId, nomeSeguro(item) || "?", "poder");
      const comprado = nivelCompradoItem(item);
      comprados.set(poderId, Math.max(comprados.get(poderId) ?? 0, nivelCompradoValido(item)));
      if (comprado < 1 || comprado > 10) {
        avisos.push(`"${nomeSeguro(item) || "?"}": nível comprado ${comprado} fora de 1–10 (LB p. 84).`);
      } else if (comprado > limite) {
        avisos.push(`"${nomeSeguro(item) || "?"}": nível comprado ${comprado} acima do Limite de Poder/Perícia (${limite} = metade do NC ${nc}, LB p. 27) — confirme com o mestre.`);
      }
      const natureza = naturezaPoderComum(poderId);
      if (ELEMENTOS_BASICOS.includes(natureza)) elementais.add(natureza);
    }
    if (efeitoId) {
      const efeito = efeitoComumPorId(efeitoId);
      if (!efeito) {
        avisos.push(`"${nomeSeguro(item) || "?"}": efeito desconhecido (${efeitoId}) — sem automação do catálogo até o mestre corrigir.`);
      } else {
        duplicado("efeito", efeitoId, nomeSeguro(item) || "?", "efeito");
        const conhecido = Math.floor(finitoOu(sys.nivelComprado ?? efeito.nivel, efeito.nivel));
        if (conhecido < efeito.nivel) {
          avisos.push(`"${nomeSeguro(item) || "?"}": nível conhecido ${conhecido} abaixo do mínimo do efeito (${efeito.nome} é Nv ${efeito.nivel}).`);
        }
        const comprado = comprados.get(efeito.poderId);
        if (comprado !== undefined && conhecido > comprado) {
          avisos.push(`"${nomeSeguro(item) || "?"}": nível conhecido ${conhecido} acima do nível comprado do poder (${comprado}) — o uso é preso ao teto.`);
        }
      }
    }
    if (basicoId) {
      if (!basicoIdConhecido(basicoId)) {
        avisos.push(`"${nomeSeguro(item) || "?"}": jutsu básico desconhecido (${basicoId}) — não é grátis até o mestre corrigir.`);
      } else duplicado("basico", basicoId, nomeSeguro(item) || "?", "jutsu básico");
    }
  }
  // Afinidade Elemental (LB p. 89): 1 poder de elemento básico;
  // o 2º só com Espírito 10. v3.77.317 — o gate antigo só olhava
  // Espírito < 10 e liberava 3º+ com Espírito 10. Exceções do
  // livro: Elementos Irrestritos (Zetsu, H2 p. 134) remove o
  // limite; Mímica Sharingan/Novo Elemento (LB p. 185) concede
  // +1 afinidade. Versatilidade (LB p. 243), Elemento Natural:
  // Katon (LB p. 180) e hijutsus de combinação não contam — não
  // são poder elemental comum, já fora da contagem acima.
  // Onda 160: Espírito cru ("0x10"/[10]) furava o gate do 2º elemental.
  const temRestrita = (id) => temTalentoId(items, id)
    || items.some((i) => i?.type === "jutsu"
      && textoTrim(lerSeguro(lerSeguro(i, "system"), "efeitoRestritoId")) === id);
  const limiteElemental = temRestrita("elementosIrrestritos") ? Infinity
    : 1 + (Math.floor(finitoOu(espiritoBruto, 0)) >= 10 ? 1 : 0)
      + (temRestrita("mimicaSharingan") ? 1 : 0);
  if (elementais.size > limiteElemental) {
    avisos.push(`Poderes elementais demais (${[...elementais].map(nomeElemento).join(", ")}): só 1 poder elemental; o 2º exige Espírito 10 (LB p. 89) — confirme com o mestre.`);
  }
  // Restrição de Elemento + Samurai (2026-12-28): fonte possuída
  // (id estável) × poder comum elemental comprado fora do permitido
  // avisa; uso de outro elemento segue a mesma régua na mesa.
  const fontes = new Set();
  for (const item of items) {
    if (item?.type === "hijutsu") {
      const hid = idHijutsuItem(item);
      if (hid) fontes.add(hid);
      const cid = textoTrim(item?.system?.claId);
      if (cid) fontes.add(cid);
    }
    const erid = textoTrim(item?.system?.efeitoRestritoId);
    if (erid) fontes.add(erid);
  }
  if (temRestrita("suika")) fontes.add("suika");
  for (const [fonteId, r] of Object.entries(RESTRICOES_ELEMENTO)) {
    if (!fontes.has(fonteId)) continue;
    if (r.excecao && temRestrita(r.excecao)) continue;
    const fora = [...elementais].filter((e) => !r.permitidos.includes(e));
    if (fora.length) {
      avisos.push(`Restrição de Elemento (${r.rotulo}, ${r.fonte}): não pode aprender/usar outro elemento além de ${r.permitidos.length ? r.permitidos.map(nomeElemento).join(", ") : "nenhum básico"} — ${fora.map(nomeElemento).join(", ")} comprado(s) fora da restrição. Confirme com o mestre.`);
    }
  }
  // Samurai (H1 p. 75): poder comum comprado é distinguível nos
  // itens (jutsu com poderId) — avisa; Aptidão Shinobi segue sem
  // campo que a distinga (não consta no item) e fica no resumo.
  if (fontes.has("samurai")) {
    const comuns = items.filter((i) => i?.type === "jutsu"
      && textoTrim(i?.system?.poderId)
      && !textoTrim(i?.system?.efeitoId)
      && poderIdConhecido(textoTrim(i.system.poderId)));
    if (comuns.length) {
      avisos.push(`Samurai (H1 p. 75): Restrição de Ninjutsu — não pode comprar poder comum (${comuns.map((i) => nomeSeguro(i) || textoTrim(i.system.poderId)).join(", ")}); o mestre pode retirar a restrição opcionalmente. Confirme com o mestre.`);
    }
  }
  const cla = textoTrim(claId);
  if (cla && !claIdConhecido(cla)) {
    avisos.push(`Clã desconhecido (${cla}) — sem efeitos do catálogo até o mestre corrigir.`);
  } else if (!cla && textoTrim(claNome) && !claIdPorNome(claNome)) {
    avisos.push(`Clã "${textoTrim(claNome)}" fora do catálogo — sem efeitos de clã (nome legado não migrado).`);
  }
  return avisos;
}

/**
 * v2.52.0 — Poderes incremento 2: escolha estruturada + pendente.
 * Comum "efeitos-escolhidos": a escolha na compra mora no item de
 * poder (`system.efeitosEscolhidos: [ids]`, 1 por nível, LB p. 92);
 * os itens jutsu dos efeitos continuam materializados p/ uso/HUD.
 * "tecnicas-ganhas": efeito por nível é DERIVADO do nível comprado
 * (LB p. 85), nunca gravado como escolha. Pendente/excedente avisa
 * sem bloquear; sem escolha, nenhum efeito entra (arrastar nasce
 * pendente). Restrito: container guarda `efeitosEscolhidos` +
 * `escolhaDefinida`; efeito por nível desbloqueia pelo nível do
 * container, mas só rola se escolhido (legado migra definido com o
 * que já estava desbloqueado/visível — nada possuído some).
 */
export function efeitosEscolhidosItem(item) {
  const brutos = itemCriacaoSeguro(item)?.system?.efeitosEscolhidos; // onda 229
  if (!Array.isArray(brutos)) return [];
  // Onda 160: id em array (["baika"]) cunhava escolha — só string.
  return [...new Set(brutos.map((id) => textoTrim(id)).filter(Boolean))];
}

/** v2.94.0 — Tiers de evolução do efeito (LB p. 94: evolução custa
 * uma escolha de nível, não é automática). Tier 0 = aprender;
 * tiers seguintes = limiares "Nv X" do texto de evolução. */
export function tiersEfeitoComum(efeito) {
  if (!efeito) return [];
  // Onda 244: getter/nível Symbol/lixo não lança nem vira tier cru.
  const nivelBase = inteiroEntre(lerSeguro(efeito, "nivel"), 1, 10, 1);
  const limiares = [...new Set([...textoOu(lerSeguro(efeito, "evolucao")).matchAll(/Nv (\d+)/g)]
    .map((m) => Number(m[1])).filter((n) => n > nivelBase && n <= 10))].sort((a,b)=>a-b);
  return [{ tier: 0, nivel: nivelBase },
    ...limiares.map((nivel, i) => ({ tier: i + 1, nivel }))];
}
/** v2.94.0 — Escolhas por nível do item de poder:
 * [{nivel, efeitoId, tier}] (slot = nível do poder em que escolheu).
 * Legado efeitosEscolhidos vira slots sequenciais tier 0. */
export function escolhasPoderItem(item) {
  const brutas = itemCriacaoSeguro(item)?.system?.escolhasPoder; // onda 229
  if (Array.isArray(brutas) && brutas.length) {
    const vistos = new Set(); const out = [];
    for (const c of brutas) {
      // Onda 100: slot fora de 1–10 é descartado (clamp p/ 1 criava
      // escolha fantasma no slot 1); fracionário faz floor.
      const nivel = Math.floor(finitoOu(c?.nivel, 0));
      const efeitoId = textoTrim(c?.efeitoId); // onda 160: [id] não cunha slot
      if (nivel < 1 || nivel > 10 || !efeitoId || vistos.has(nivel)) continue;
      vistos.add(nivel);
      out.push({ nivel, efeitoId, tier: Math.max(0, Math.floor(finitoOu(c?.tier, 0))) });
    }
    return out.sort((a,b)=>a.nivel-b.nivel);
  }
  return efeitosEscolhidosItem(item).map((efeitoId, i) => ({ nivel: i + 1, efeitoId, tier: 0 }));
}
/** Decisão 9 (Ricardo, 2026-12-28) — Rashoumon (H2 p.141):
 * custo/parâmetros por "Espírito ou Inteligência (o que for
 * usado)": oferece escolher, maior por padrão. Conta do livro:
 * alcance 5+atributo, parede ½ m por nível do atributo,
 * dureza = atributo (+2 Nv2, +3 Nv3 sem acumular), custo
 * ½ atributo p/ cima (LB p.27), portões 1/3/5. */
export function planoRashoumonEscolha(opcoes = {}) {
  const nivel = Math.max(1, Math.min(3,
    Math.floor(finitoOu(lerSeguro(opcoes, "nivel"), 1)) || 1));
  const bonusDureza = nivel >= 3 ? 3 : nivel >= 2 ? 2 : 0;
  const opcao = (atributo, bruto) => {
    const valor = Math.max(0, Math.floor(finitoOu(bruto, 0)));
    return { atributo, valor, custoChakra: Math.ceil(valor / 2),
      alcanceMetros: 5 + valor, paredeMetros: valor / 2,
      dureza: valor + bonusDureza };
  };
  const opcoesAtributo = {
    esp: opcao("esp", lerSeguro(opcoes, "espirito")),
    int: opcao("int", lerSeguro(opcoes, "inteligencia")) };
  const padrao = opcoesAtributo.int.valor > opcoesAtributo.esp.valor
    ? "int" : "esp";
  const escolha = lerSeguro(opcoes, "escolha");
  const escolhido = opcoesAtributo[escolha === "esp" || escolha === "int"
    ? escolha : padrao];
  return { nivel, portoes: nivel >= 3 ? 5 : nivel >= 2 ? 3 : 1,
    padrao, opcoes: opcoesAtributo, escolhido };
}
/** Decisão 5 (Ricardo, 2026-12-28) — Brisa de Navalha
 * (H2 pp.131-132; Lâmina de Vento LB pp.106-107): no lugar
 * normal do efeito; Fuuton 5-6 usa a aptidão (lâminas =
 * Espírito/2 p/ baixo, dano base 3/lâmina já com o bônus do
 * elemento, custo Espírito/2 p/ cima); Fuuton 7+ usa o efeito
 * padrão sem as mudanças da aptidão, exceto receber a Lâmina
 * no 7 além do efeito de direito e evoluir sozinha no 10.
 * O termo "evoluções gratuitas" é de Ricardo, não do livro. */
export function planoBrisaDeNavalha(opcoes = {}) {
  const temAptidao = lerSeguro(opcoes, "temAptidao") === true;
  const nivelFuuton = Math.max(0, Math.min(10,
    Math.floor(finitoOu(lerSeguro(opcoes, "nivelFuuton"), 0))));
  if (!temAptidao || nivelFuuton < 5) return null;
  const espirito = Math.max(0,
    Math.floor(finitoOu(lerSeguro(opcoes, "espirito"), 0)));
  if (nivelFuuton < 7) {
    const laminas = Math.floor(espirito / 2);
    return { versao: "aptidao", nivelFuuton, nivelUsado: nivelFuuton,
      laminas, danoBase: 3 * laminas,
      custoChakra: Math.ceil(espirito / 2), tier: 0,
      recebeSemEscolha: true, evoluiSemEscolha: false };
  }
  const nivelUsado = Math.max(7, Math.min(nivelFuuton,
    Math.floor(finitoOu(lerSeguro(opcoes, "nivelUsado"), nivelFuuton))
      || nivelFuuton));
  return { versao: "padrao", nivelFuuton, nivelUsado,
    laminas: nivelUsado, danoBase: nivelUsado + 2,
    custoChakra: nivelUsado, tier: nivelFuuton >= 10 ? 1 : 0,
    recebeSemEscolha: true, evoluiSemEscolha: nivelFuuton >= 10 };
}
/** v2.94.0 — Efeitos aprendidos a partir das escolhas por nível:
 * [{efeitoId, tier, nivelAprendido}] — evoluir sobe o tier. */
export function efeitosAprendidosPoder(poderId, escolhas = [], opcoes = {}) {
  const escolhiveis = new Map(efeitosEscolhiveisPoderComum(poderId).map((e) => [e.id, e]));
  const mapa = new Map();
  const slotsVistos = new Set(); // onda 160: 1 escolha por nível (LB p. 92)
  // Onda 183: slot fora de 1–10 não aprende (como escolhasPoderItem,
  // onda 100) e id/tier normalizam igual — slot 0/11 era fantasma.
  const normalizadas = listaSegura(escolhas).map((c) => ({ // onda 229
    nivel: Math.floor(finitoOu(lerSeguro(c, "nivel"), 0)),
    efeitoId: textoTrim(lerSeguro(c, "efeitoId")),
    tier: Math.max(0, Math.floor(finitoOu(lerSeguro(c, "tier"), 0))) }))
    .filter((c) => c.nivel >= 1 && c.nivel <= 10 && c.efeitoId)
    .sort((a, b) => a.nivel - b.nivel);
  for (const c of normalizadas) {
    if (slotsVistos.has(c.nivel)) continue;
    slotsVistos.add(c.nivel);
    const efeito = escolhiveis.get(c.efeitoId);
    if (!efeito) continue;
    const atual = mapa.get(c.efeitoId);
    if (!atual && c.tier === 0 && (efeito.nivel ?? 1) <= c.nivel) {
      mapa.set(c.efeitoId, { efeitoId: c.efeitoId, tier: 0, nivelAprendido: c.nivel });
    } else if (atual && c.tier === atual.tier + 1
      // Onda 214: evoluir só no limiar do tier (LB p. 94, como em
      // opcoesEscolhaNivelPoder) — slot cedo subia tier de Nv 8 com
      // poder Nv 3 no HUD/estado, sem pendência nem aviso.
      && tiersEfeitoComum(efeito).some((t) => t.tier === c.tier && t.nivel <= c.nivel)) {
      atual.tier = c.tier;
    }
  }
  // Decisão 5: Lâmina concedida pela Brisa entra aprendida sem
  // vaga; no Fuuton 10 o tier da evolução automática já vale.
  const brisa = poderId === "fuuton" ? planoBrisaDeNavalha({
    temAptidao: lerSeguro(opcoes, "temBrisaDeNavalha") === true,
    nivelFuuton: lerSeguro(opcoes, "nivelFuuton") }) : null;
  if (brisa) {
    const atual = mapa.get("laminaDeVento");
    if (atual) atual.tier = Math.max(atual.tier, brisa.tier);
    else mapa.set("laminaDeVento", { efeitoId: "laminaDeVento",
      tier: brisa.tier, nivelAprendido: Math.min(brisa.nivelFuuton, 7) });
  }
  return [...mapa.values()];
}
/** v2.94.0 — Opções da escolha do nível (slot): aprender efeito novo
 * (nível mínimo <= slot, pré-requisito atendido) ou evoluir efeito
 * aprendido em slot anterior (limiar do tier <= slot). */
export function opcoesEscolhaNivelPoder(poderId, opcoesBrutas = {}) {
  // Onda 229: getter em opcoes/ctx fecha sem derrubar as opções.
  const slotBruto = lerSeguro(opcoesBrutas, "slot") ?? 1;
  const escolhasAnteriores = lerSeguro(opcoesBrutas, "escolhasAnteriores") ?? [];
  const ctxBruto = lerSeguro(opcoesBrutas, "ctx") ?? {};
  const slot = Math.max(1, Math.min(10, Math.floor(finitoOu(slotBruto, 1)) || 1));
  const ctx = ctxBruto && typeof ctxBruto === "object" ? ctxBruto : {};
  // Decisão 5: com a Brisa, aprender/evoluir a Lâmina não
  // consome vaga — some das opções (slot legado cai ao salvar
  // e a vaga volta; a Lâmina continua concedida).
  const temBrisa = poderId === "fuuton"
    && (lerSeguro(ctx, "brisaDeNavalha") === true
      || listaSegura(lerSeguro(ctx, "aptidoes"))
        .some((a) => lerSeguro(a, "id") === "brisaDeNavalha"));
  const aprendidos = efeitosAprendidosPoder(poderId, escolhasAnteriores,
    { temBrisaDeNavalha: temBrisa, nivelFuuton: slot });
  const porId = new Map(aprendidos.map((a) => [a.efeitoId, a]));
  const poderesCtx = {};
  for (const p of PODERES_COMUNS) poderesCtx[p.id] = lerSeguro(lerSeguro(ctx, "poderes"), p.id);
  const ctxSlot = { atributos: lerSeguro(ctx, "atributos"),
    pericias: lerSeguro(ctx, "pericias"), aptidoes: lerSeguro(ctx, "aptidoes"),
    poderes: { ...poderesCtx, [poderId]: slot },
    efeitosPegos: [...new Set([...listaSegura(lerSeguro(ctx, "efeitosPegos")), ...aprendidos.map((a)=>a.efeitoId)])] };
  const opcoes = [];
  for (const e of efeitosEscolhiveisPoderComum(poderId)) {
    if (temBrisa && e.id === "laminaDeVento") continue;
    const atual = porId.get(e.id);
    if (!atual) {
      if ((e.nivel ?? 1) <= slot && preRequisitoEfeitoAtendido(e, { nivel: slot, ctx: ctxSlot })) {
        opcoes.push({ efeitoId: e.id, nome: e.nome, tier: 0, tipo: "aprender", nivelMinimo: e.nivel ?? 1, custo: e.custo });
      }
    } else {
      const prox = tiersEfeitoComum(e).find((t) => t.tier === atual.tier + 1);
      if (prox && prox.nivel <= slot) {
        opcoes.push({ efeitoId: e.id, nome: e.nome, tier: prox.tier, tipo: "evoluir", nivelMinimo: prox.nivel, custo: e.custo });
      }
    }
  }
  return opcoes.sort((a,b)=>a.nivelMinimo-b.nivelMinimo || a.nome.localeCompare(b.nome,"pt-BR"));
}
/** v2.63.2 — Efeitos que o poder pode escolher: os próprios + os de
 * Ninpou usáveis com o elemento ("Todos os efeitos de Ninpou podem
 * ser usados com Katon/Doton/…", LB p. 103–113), respeitando
 * `disponivel`. Sem isso Katon Nv 1 pedia 1 escolha sem nenhum
 * efeito elegível (próprios só Nv 5/9) — pendência impossível.
 * Ninpou não escolhe efeito restrito a elemento (disponivel). */
export function efeitosEscolhiveisPoderComum(poderId, item = null) {
  // v2.94.0 — catálogo central em código manda (modelo antigo):
  // compêndio é porta de entrada, item não guarda snapshot.
  const poder = poderComumPorId(poderId);
  if (!poder) return [];
  if (poder.modelo === "tecnicas-ganhas") return [...poder.efeitos];
  const ninpou = poderComumPorId("ninpou");
  // GAS p. 48–55: disponivel lista os poderes que podem usar o efeito
  // (incl. "ninpou" quando o Ninpou simples pode); sem disponivel =
  // Ninpou + todos os elementos básicos (regra geral LB p. 91–98).
  const base = poderId === "ninpou"
    ? poder.efeitos.filter((e) => !e.disponivel?.length || e.disponivel.includes("ninpou"))
    : ELEMENTOS_BASICOS.includes(poderId)
      ? [...(ninpou?.efeitos ?? []).filter((e) => !e.disponivel?.length || e.disponivel.includes(poderId)),
         ...poder.efeitos,
         ...PODERES_COMUNS.filter((p) => p.id !== poderId && p.id !== "ninpou")
           .flatMap((p) => p.efeitos)
           .filter((e) => e.disponivel?.includes(poderId))]
      : [...poder.efeitos];
  const vistos = new Set();
  return base.filter((e) => !vistos.has(e.id) && vistos.add(e.id))
    .sort((a, b) => (a.nivel ?? 1) - (b.nivel ?? 1) || a.nome.localeCompare(b.nome, "pt-BR"));
}
/** v2.64.2 — Opções do dropdown de escolha de efeito: exclui efeito
 * já pego (jaPegos) e efeito com pré-requisito não atendido (nível
 * acima do poder, requerAptidaoId sem posse, texto `prerequisito`).
 * ctx: {atributos, pericias, aptidoes:[{id,escolhaNome}], poderes:
 * {poderId:nivel}, efeitosPegos:[ids]}. */
export function preRequisitoEfeitoAtendido(efeito, opcoes = {}) {
  // Onda 229: getter em efeito/opcoes/ctx fecha (não atendido).
  const nivelBruto = lerSeguro(opcoes, "nivel") ?? 1;
  const ctxBruto = lerSeguro(opcoes, "ctx") ?? {};
  const ctx = ctxBruto && typeof ctxBruto === "object" ? ctxBruto : {};
  const nivel = Math.floor(finitoOu(nivelBruto, 1));
  // Onda 244: nível do efeito lixo/Symbol é não atendido, nunca
  // comparação crua que lança ou passa calada ("lixo" > nivel).
  const nivelReqBruto = lerSeguro(efeito, "nivel");
  const nivelReq = finitoOu(nivelReqBruto, NaN);
  if (nivelReqBruto != null && !Number.isFinite(nivelReq)) return false;
  if ((nivelReq || 1) > nivel) return false;
  const aptidoesBrutas = lerSeguro(ctx, "aptidoes");
  const aptidoes = (Array.isArray(aptidoesBrutas) ? listaSegura(aptidoesBrutas) : [])
    .map((a) => ({ id: lerSeguro(a, "id"), escolhaNome: lerSeguro(a, "escolhaNome") }));
  const temApt = (id) => aptidoes.some((a) => a.id === id);
  const requer = lerSeguro(efeito, "requerAptidaoId");
  if (requer && !temApt(requer)) return false;
  const texto = textoTrim(lerSeguro(efeito, "prerequisito"));
  if (!texto) return true;
  const norm = (t) => textoOu(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 154: escolhaNome não-string lançava
  const pegosBrutos = lerSeguro(ctx, "efeitosPegos");
  const pegos = new Set(Array.isArray(pegosBrutos) ? listaSegura(pegosBrutos) : []); // onda 229
  const clausula = (c) => {
    c = c.trim(); const n = norm(c);
    let m;
    if ((m = n.match(/^(forca|destreza|agilidade|percepcao|inteligencia|vigor|espirito) (\d+)(?: \(ou (\d+) \+ chakra expandido\))?$/))) {
      const id = { forca: "for", destreza: "des", agilidade: "agi", percepcao: "per", inteligencia: "int", vigor: "vig", espirito: "esp" }[m[1]];
      const v = Math.floor(finitoOu(lerSeguro(lerSeguro(ctx, "atributos"), id), 0)); // onda 121: inteiro
      return v >= +m[2] || (!!m[3] && v >= +m[3] && temApt("chakraExpandido"));
    }
    // v3.64.0 (Onda 55): perícia é nome inteiro — prefixo ("M 10")
    // casava a primeira perícia com aquela inicial.
    if ((m = n.match(/^([a-z ]+) (\d+)$/)) && PERICIAS.some((p) => norm(p.nome) === m[1])) {
      const per = PERICIAS.find((p) => norm(p.nome) === m[1]);
      return Math.floor(finitoOu(lerSeguro(lerSeguro(ctx, "pericias"), per.id), 0)) >= +m[2];
    }
    if ((m = n.match(/^(?:poder )?([a-z ]+?)(?: nivel)? (\d+)$/))) {
      const poder = PODERES_COMUNS.find((p) => norm(p.nome.replace(/\s*\(.*\)$/, "")) === m[1] || norm(p.id) === m[1].replace(/ /g, ""));
      if (poder) return Math.floor(finitoOu(lerSeguro(lerSeguro(ctx, "poderes"), poder.id), 0)) >= +m[2];
    }
    if ((m = n.match(/^elemento nivel (\d+) \(([^)]+)\)$/)))
      return m[2].split(",").some((el) => Math.floor(finitoOu(lerSeguro(lerSeguro(ctx, "poderes"), norm(el).trim()), 0)) >= +m[1]);
    if (n === "lutar as cegas ou habilidade de sensor")
      // Onda 146: id exato — substring ("naoSensor") cumpria e
      // id não-string lançava no norm().
      return temApt("lutarAsCegas") || temApt("sensor");
    // v3.70.0 (Onda 61): Maestria é nome inteiro (com sufixo do
    // catálogo "Maestria (Fuuton…)") — prefixo qualquer ("Maestria
    // Falsa") cumpria o pré-requisito.
    if (n === "maestria" || n.startsWith("maestria (")
      || n.startsWith("maestria:")) return temApt("maestria");
    // Escolha é nome inteiro (catálogo grava exato): "Não Leque
    // Gigante"/"Não Medicina" não atende por substring.
    if (n.startsWith("usar arma:")) return aptidoes.some((a) => a?.id === "usarArma" && norm(a.escolhaNome) === norm(c.split(":")[1] ?? ""));
    if (n === "perito e pericia inata para medicina")
      return aptidoes.some((a) => a?.id === "perito" && norm(a.escolhaNome) === "medicina")
        && aptidoes.some((a) => a?.id === "periciaInata" && norm(a.escolhaNome) === "medicina");
    // Nome de efeito já pego ou de aptidão possuída.
    const efeitoReq = PODERES_COMUNS.flatMap((p) => p.efeitos ?? []).find((e) => norm(e.nome) === n);
    if (efeitoReq) return pegos.has(efeitoReq.id);
    const aptReq = aptidaoPorNome(c);
    if (aptReq) return temApt(aptReq.id);
    return false; // não verificável = não atendido (fora das opções)
  };
  return texto.split(";").every(clausula);
}
export function opcoesEfeitoPoderComum(poderId, opcoes = {}) {
  const nivel = lerSeguro(opcoes, "nivel") ?? 1; // onda 229
  const ctx = lerSeguro(opcoes, "ctx") ?? {};
  const item = lerSeguro(opcoes, "item") ?? null;
  const pegos = new Set(listaSegura(lerSeguro(opcoes, "jaPegos") ?? []));
  return efeitosEscolhiveisPoderComum(poderId, item)
    .filter((e) => !pegos.has(e.id) && preRequisitoEfeitoAtendido(e, { nivel, ctx }));
}
export function estadoEscolhaPoderComum(poderId, opcoes = {}) {
  // Onda 229: getter em opcoes/escolha fecha sem derrubar o estado.
  const nivel = lerSeguro(opcoes, "nivel") ?? 1;
  const escolhidosBrutos = lerSeguro(opcoes, "escolhidos") ?? [];
  const efeitosItems = lerSeguro(opcoes, "efeitosItems") ?? [];
  const escolhas = lerSeguro(opcoes, "escolhas") ?? null;
  const temBrisaDeNavalha = lerSeguro(opcoes, "temBrisaDeNavalha") === true;
  const escolhidos = (Array.isArray(escolhidosBrutos) ? listaSegura(escolhidosBrutos) : [])
    .map((id) => textoTrim(id)).filter(Boolean);
  const poder = poderComumPorId(poderId);
  const modelo = poder?.modelo ?? "";
  const nivelEfetivo = Math.max(1, Math.min(10, Math.floor(finitoOu(nivel, 1)) || 1));
  if (!poder) return { poderId, modelo, nivel: nivelEfetivo, escolhidos: [], conhecidos: [], gratuitos: [], preenchidos: 0, desconhecidos: [...escolhidos], acima: [], faltam: 0, excedentes: 0, pendente: false, porNivel: [] };
  if (modelo === "tecnicas-ganhas") {
    const desbloqueadas = poder.efeitos.filter((e) => (e.nivel ?? 1) <= nivelEfetivo);
    const vigentes = poderId === "rasengan" && desbloqueadas.length
      ? [desbloqueadas.reduce((a, b) => ((b.nivel ?? 0) > (a.nivel ?? 0) ? b : a))]
      : desbloqueadas;
    return { poderId, modelo, nivel: nivelEfetivo, escolhidos: [], conhecidos: vigentes.map((e) => e.id), gratuitos: [], preenchidos: 0, desconhecidos: [], acima: [],
      faltam: 0, excedentes: 0, pendente: false, porNivel: vigentes.map((e) => e.id) };
  }
  const escolhiveis = efeitosEscolhiveisPoderComum(poderId);
  const idsCatalogo = new Set(escolhiveis.map((e) => e.id));
  // v2.94.0 — escolhas por nível/tier mandam; legado (ids soltos ou
  // item materializado) vira slots sequenciais tier 0.
  const dosItens = [...new Set(listaSegura(efeitosItems)
    .map((i) => textoTrim(itemCriacaoSeguro(i)?.system?.efeitoId) || textoTrim(i)).filter(Boolean))];
  const escolhasLista = Array.isArray(escolhas) ? listaSegura(escolhas) : [];
  const slotsBrutos = escolhasLista.length
    ? escolhasLista.map((c) => ({ nivel: Math.floor(finitoOu(lerSeguro(c, "nivel"), 0)),
        efeitoId: textoTrim(lerSeguro(c, "efeitoId")),
        tier: Math.max(0, Math.floor(finitoOu(lerSeguro(c, "tier"), 0))) }))
    : [...new Set([...escolhidos, ...dosItens])].map((efeitoId, i) => ({ nivel: i + 1, efeitoId, tier: 0 }));
  // Onda 160: slot duplicado (mesmo nível) — o primeiro vence, como
  // em escolhasPoderItem; o segundo não aprende efeito de graça.
  const niveisVistos = new Set();
  const slots = slotsBrutos.filter((c) => !niveisVistos.has(c.nivel)
    && niveisVistos.add(c.nivel));
  const brisa = poderId === "fuuton" ? planoBrisaDeNavalha({
    temAptidao: temBrisaDeNavalha, nivelFuuton: nivelEfetivo }) : null;
  const aprendidos = efeitosAprendidosPoder(poderId,
    slots.filter((c) => (c.nivel ?? 0) <= nivelEfetivo),
    { temBrisaDeNavalha, nivelFuuton: nivelEfetivo });
  const desconhecidos = [...new Set(slots.map((c)=>c.efeitoId).filter((id)=>id && !idsCatalogo.has(id)))];
  const acimaBruta = [...new Set([
    ...aprendidos.filter((a) => (escolhiveis.find((e) => e.id === a.efeitoId)?.nivel ?? 1) > nivelEfetivo).map((a)=>a.efeitoId),
    // v3.77.252 — slot tier0 antes do nível do efeito é pendência
    // visível mesmo sem aprender (efeitosAprendidos não concede).
    ...slots.filter((c) => c.tier === 0 && (c.nivel ?? 0) >= 1 && (c.nivel ?? 0) <= nivelEfetivo
      && (escolhiveis.find((e) => e.id === c.efeitoId)?.nivel ?? 1) > c.nivel).map((c)=>c.efeitoId)])];
  // Decisão 5: Lâmina concedida antes do 7 não é "acima".
  const acima = brisa ? acimaBruta.filter((id) => id !== "laminaDeVento")
    : acimaBruta;
  const dentro = aprendidos.map((a)=>a.efeitoId).filter((id) => !acima.includes(id));
  const preenchidos = new Set(slots.filter((c)=>(c.nivel??0)>=1 && (c.nivel??0)<=nivelEfetivo).map((c)=>c.nivel)).size;
  const faltam = Math.max(0, nivelEfetivo - preenchidos);
  const excedentes = slots.filter((c)=>(c.nivel??0)>nivelEfetivo).length;
  // Onda 214: slot de evolução que não aplicou (antes do limiar ou
  // fora de sequência) é pendência visível, não slot gasto calado.
  const evolucoesInvalidas = slots.filter((c) => c.tier > 0
    && (c.nivel ?? 0) >= 1 && (c.nivel ?? 0) <= nivelEfetivo
    && (aprendidos.find((a) => a.efeitoId === c.efeitoId)?.tier ?? -1) < c.tier)
    .map((c) => c.efeitoId);
  return { poderId, modelo, nivel: nivelEfetivo, escolhidos: dentro,
    conhecidos: dentro, gratuitos: brisa ? ["laminaDeVento"] : [],
    brisaDeNavalha: brisa, preenchidos, aprendidos, desconhecidos, acima,
    faltam, excedentes, evolucoesInvalidas, // onda 160: desconhecido também é pendência
    pendente: faltam > 0 || excedentes > 0 || acima.length > 0 || desconhecidos.length > 0
      || evolucoesInvalidas.length > 0,
    porNivel: [...slots].sort((a,b)=>(a.nivel??0)-(b.nivel??0)) };
}
/** PP do container restrito: poder restrito compra em níveis
 * (1 nível = 1 PP, LB p. 84); container só de aptidões é acesso
 * gratuito (LB p. 29 — aptidão paga 2 PP cada); tipo não consta = 0
 * (não inventa). Tipo do catálogo vence texto editado divergente. */
/** Onda 121 — tipo do container pelo catálogo, um dono só: clã
 * conhecido resolve por tipoContainerCla (efeitosDeCla), hijutsu
 * conhecido pelo detalhe; texto system.tipo só p/ item manual fora
 * do catálogo. Antes o container de clã lia o texto editável:
 * tipo "aptidoesRestritas" zerava o PP e liberava efeito sem
 * escolha (container fantasma); Sarutobi editado cobrava PP. */
const tipoContainerItem = (item) => {
  const claId = textoTrim(item?.system?.claId);
  if (claId && claIdConhecido(claId)) return tipoContainerCla(claId);
  return hijutsuPorId(idHijutsuItem(item))?.tipo ?? textoTrim(item?.system?.tipo);
};
/** Senjutsu separado por fonte (decisão Ricardo): padrão é a linha
 * de aptidões do Guia Avançado (GAS p. 16–20); a mesa pode escolher
 * o poder do Livro Básico (LB p. 239) em Configurações do mundo.
 * A fonte não escolhida fica preservada, inativa e sem PP — nunca
 * cobra em dobro quando os dois estão na ficha. */
export function fonteSenjutsuMesa(valor) {
  const v = valor === undefined ? opcaoMundo("senjutsuFonte", "gas") : valor;
  return v === "lb" ? "lb" : "gas";
}
const ehSenjutsuLB = (i) => i?.type === "hijutsu" && idHijutsuItem(i) === "senjutsu";
const nivelSenjutsuGASItem = (i) => i?.type === "talento"
  ? Number(/^senjutsuNivel([123])$/.exec(textoTrim(i.system?.aptidaoId))?.[1] ?? 0) : 0;
export function nivelSenjutsuDeItens(itens = [], fonte) {
  const lista = itensCriacaoSeguros(itens).filter((i) => i && typeof i === "object");
  // Decisão 20: LB é nível do poder (0–10, LB p.239); o teto 3
  // era faixa do Guia vazando. GAS segue faixa de aptidão 1–3.
  if (fonteSenjutsuMesa(fonte) === "lb")
    return Math.max(0, ...lista.filter(ehSenjutsuLB).map((i) => nivelContainerDe(i)));
  return Math.max(0, ...lista.map(nivelSenjutsuGASItem));
}
/** Teto de Chakra Senjutsu por fonte (decisão 20): LB = 1 ponto
 * por nível do poder (LB p.239); GAS = ½ do maior entre Vigor e
 * Espírito, p/ cima (GAS p.16). Um dono só p/ ficha/HUD/executor. */
export function chakraSenjutsuMaxFonte(fonte, o = {}) {
  if (fonteSenjutsuMesa(fonte) === "lb")
    return inteiroEntre(o?.nivel, 0, 10);
  return chakraSenjutsuMax(o?.vigor, o?.espirito);
}
export function avisoSenjutsuSeparado(itens = [], fonte) {
  const lista = itensCriacaoSeguros(itens).filter((i) => i && typeof i === "object");
  const temLB = lista.some(ehSenjutsuLB);
  const temGAS = lista.some((i) => nivelSenjutsuGASItem(i) > 0);
  const escolhida = fonteSenjutsuMesa(fonte);
  if (temLB && temGAS) return `Senjutsu do Livro Básico e do Guia Avançado estão separados: vale o ${escolhida === "lb" ? "poder do Livro Básico" : "Senjutsu de aptidão do Guia Avançado"} (configuração da mesa); o outro fica preservado, inativo e sem PP em dobro.`;
  if (temLB && escolhida === "gas") return "Senjutsu (Poder — Livro Básico) está inativo: a mesa usa o Senjutsu de aptidão do Guia Avançado. Para usar o do Livro Básico, mude em Configurações do mundo; sem PP em dobro.";
  if (temGAS && escolhida === "lb") return "Senjutsu de aptidão do Guia Avançado está inativo: a mesa usa o Senjutsu (Poder — Livro Básico). Para usar o do Guia, mude em Configurações do mundo; sem PP em dobro.";
  return "";
}
export function custoPPHijutsu(itemBruto, fonteSenjutsu) {
  const item = itemCriacaoSeguro(itemBruto); // onda 229
  if (ehSenjutsuLB(item) && fonteSenjutsuMesa(fonteSenjutsu) !== "lb") return 0;
  // v2.55.0 — Magen é UM poder só (LB p. 233): o container legado
  // Magen é só acesso/gate; quem cobra PP é o item de poder comum
  // poderId "magen" (efeitos escolhidos). Sem dupla cobrança.
  if (idHijutsuItem(item) === "magen" && !textoTrim(item?.system?.claId)) return 0;
  if (!["poderRestrito", "poderEAptidoes"].includes(tipoContainerItem(item))) return 0;
  return nivelContainerDe(item);
}
export function estadoEscolhaHijutsu(itemBruto, opcoes = {}) {
  const item = itemCriacaoSeguro(itemBruto); // onda 229
  void lerSeguro(opcoes, "posse");
  const efeitos = efeitosDoItemHijutsu(item);
  const nivel = nivelContainerDe(item);
  const rolaveis = efeitos.filter((e) => !["Aptidão", "Item"].includes(e.acao ?? ""));
  const escolhidosBrutos = efeitosEscolhidosItem(item);
  const idsRolaveis = new Set(rolaveis.map((e) => e.id));
  const escolhidos = escolhidosBrutos.filter((id) => idsRolaveis.has(id));
  // R47: aptidao restrita escolhida no container e posse (Ouro/
  // Olho so no Gorudogumo barravam no catalogo) — nao e efeito
  // rolavel nem desconhecida; campo proprio p/ o gate de posse.
  const idsAptidoes = new Set(efeitos
    .filter((e) => (e.acao ?? "") === "Aptidão").map((e) => e.id));
  const aptidoesEscolhidas = escolhidosBrutos
    .filter((id) => idsAptidoes.has(id));
  const desconhecidos = escolhidosBrutos
    .filter((id) => !idsRolaveis.has(id) && !idsAptidoes.has(id));
  // Onda 121 — nível 0 = poder não comprado: nada desbloqueia,
  // nem efeito sem nível numérico (Mímica/Hipnose) já escolhido.
  const porNivel = nivel < 1 ? []
    : rolaveis.filter((e) => typeof e.nivel !== "number" || e.nivel <= nivel).map((e) => e.id);
  const acima = rolaveis.filter((e) => nivel < 1 || (typeof e.nivel === "number" && e.nivel > nivel)).map((e) => e.id);
  const definida = item?.system?.escolhaDefinida === true;
  const poderRestrito = ["poderRestrito", "poderEAptidoes"].includes(tipoContainerItem(item));
  return { nivel, definida, poderRestrito, escolhidos, aptidoesEscolhidas, desconhecidos, porNivel, acima,
    pendente: poderRestrito && rolaveis.length > 0 && !definida,
    disponiveis: definida ? escolhidos.filter((id) => porNivel.includes(id)) : [] };
}
/** Avisos de escolha pendente/excedente (comum + container restrito). */
export function avisosEscolhasPoderes(arg = {}) {
  const items = itensCriacaoSeguros(lerSeguro(arg, "items") ?? []); // onda 229
  const avisos = [];
  const efeitosPorPoder = new Map();
  for (const item of items) {
    const efeito = item?.type === "jutsu" ? efeitoComumPorId(textoTrim(item.system?.efeitoId)) : null;
    if (efeito) {
      if (!efeitosPorPoder.has(efeito.poderId)) efeitosPorPoder.set(efeito.poderId, []);
      efeitosPorPoder.get(efeito.poderId).push(item);
    }
  }
  for (const item of items) {
    const sys = item?.system ?? {};
    if (item?.type === "jutsu" && textoTrim(sys.poderId) && !textoTrim(sys.efeitoId)) {
      const poder = poderComumPorId(textoTrim(sys.poderId));
      if (!poder || poder.modelo === "tecnicas-ganhas") continue;
      // Onda 199: escolhas por nível/tier mandam (v2.94, como na
      // ficha) — sem elas, evolução de tier avisava faltam falso e
      // slot excedente/desconhecido passava calado.
      const estado = estadoEscolhaPoderComum(poder.id, {
        nivel: nivelCompradoValido(item), escolhidos: efeitosEscolhidosItem(item),
        efeitosItems: efeitosPorPoder.get(poder.id) ?? [],
        escolhas: escolhasPoderItem(item),
        temBrisaDeNavalha: items.some((i) =>
          textoTrim(i?.system?.aptidaoId) === "brisaDeNavalha"
          || efeitosEscolhidosItem(i).includes("brisaDeNavalha")) });
      const nome = poder.nome.replace(/\s*\(.*\)$/, "");
      if (estado.faltam > 0) avisos.push(`${nome}: escolha pendente — faltam ${estado.faltam} efeito(s) (${estado.preenchidos ?? estado.escolhidos.length} de ${estado.nivel}, 1 por nível, LB p. 92). Escolha na ficha do poder; sem escolha, nenhum efeito novo entra.`);
      if (estado.excedentes > 0) avisos.push(`${nome}: ${estado.preenchidos ?? estado.escolhidos.length} efeitos escolhidos p/ Nv ${estado.nivel} — excedente de ${estado.excedentes} (1 por nível, LB p. 92). Confirme com o mestre.`);
      if (estado.acima.length) avisos.push(`${nome}: efeito(s) escolhido(s) acima do nível (${estado.acima.join(", ")}) não entram até subir o nível do poder.`);
      if (estado.desconhecidos.length) avisos.push(`${nome}: escolha com id desconhecido (${estado.desconhecidos.join(", ")}) — sem efeito até o mestre corrigir.`);
      if (estado.evolucoesInvalidas?.length) avisos.push(`${nome}: evolução de efeito antes do limiar do tier (${estado.evolucoesInvalidas.join(", ")}) não aplicou — evoluir custa a escolha do nível do limiar (LB p. 94). Confirme com o mestre.`);
    }
    if (item?.type === "hijutsu") {
      const estado = estadoEscolhaHijutsu(item);
      if (estado.pendente) avisos.push(`${nomeSeguro(item) || "?"}: escolha pendente no container — escolha os efeitos na ficha do hijutsu; sem escolha definida, nenhum efeito restrito rola.`);
      if (estado.desconhecidos.length) avisos.push(`${nomeSeguro(item) || "?"}: escolha com id desconhecido (${estado.desconhecidos.join(", ")}) — sem efeito até o mestre corrigir.`);
      const acimaEscolhidos = estado.escolhidos.filter((id) => estado.acima.includes(id));
      if (acimaEscolhidos.length) avisos.push(`${nomeSeguro(item) || "?"}: efeito(s) escolhido(s) acima do nível do container (${acimaEscolhidos.join(", ")}) só rolam ao subir o nível.`);
    }
  }
  return avisos;
}

/**
 * v2.31.0 — Diz se um efeito comum do catálogo atinge uma ÁREA (LB
 * p. 86–88), a partir do campo estruturado `alvo` do efeito. Os tipos de
 * área do livro são Cone, Círculo, Cilindro, Esfera, Linha e Onda
 * (o livro diz "5 tipos" mas lista 6); "Meia-esfera" (redoma da Barreira,
 * LB p. 97) e "esferas" (Meteoros, LB p. 108) são variantes cobertas aqui.
 * "Uma ou mais criaturas" NÃO é área — são projéteis em sequência
 * (ex.: Raio, Flechas, Lança, Ricochete), cada alvo defende separado.
 * Efeitos fora do catálogo (jutsus básicos, hijutsus) não têm dado de
 * área — retornam false e o mestre adjudica (TODO v2.31.0).
 * Contra ataque em área, Bloqueio é impossível — nem com Bastão
 * Adamantino ou Energizar (LB p. 86).
 */
export function efeitoEmArea(efeito) {
  if (!efeito?.alvo) return false;
  const alvo = String(efeito.alvo).toLowerCase();
  return /cone|c[íi]rculo|cilindro|esfera|linha|onda|meia-esfera|esferas|área/.test(alvo);
}

/**
 * v2.9.0 — Combo de Elementos (LB p. 90–91). Validação pura (só
 * aviso, nunca bloqueio): une 2 técnicas de elementos diferentes
 * (ou elemento + Ninpou). Regras verificadas:
 * - Espírito ou Inteligência 12;
 * - exige a aptidão Técnica Acelerada, OU um aliado de elemento
 *   diferente (neste caso dispensa a aptidão);
 * - só efeitos de ação padrão, duração instantânea, que causem dano;
 * - diferença de níveis ≤ 1;
 * - sozinho = ação completa; com aliado = ação padrão para ambos;
 * - pagam-se os dois custos (custo = nível usado, LB p. 91);
 * - um só teste de acerto (precisão do principal); testes de
 *   resistência por efeito;
 * - com aliado, a diferença de precisão entre os dois ≤ 3;
 * - o efeito principal define todos os parâmetros; o secundário só
 *   soma benefícios; a compatibilidade final é do mestre.
 * @param {string} principalId id do efeito principal
 * @param {string} secundarioId id do efeito secundário
 * @param {object} opts { esp, int, temTecnicaAcelerada, comAliado, diferencaPrecisao, nivelPrincipal, nivelSecundario, custoPrincipal, custoSecundario }
 * @returns {{ok:boolean, avisos:string[], acao:string|null, custoTotal:number|null, principal:object|null, secundario:object|null}}
 */
export function validarComboElementos(principalId, secundarioId, optsBruto = {}) {
  const opts = optsBruto && typeof optsBruto === "object" ? optsBruto : {};
  const avisos = [];
  const p = efeitoComumPorId(principalId);
  const s = efeitoComumPorId(secundarioId);
  if (!p) avisos.push(`Combo de Elementos: efeito principal "${textoTrim(principalId)}" não encontrado no catálogo de poderes comuns.`);
  if (!s) avisos.push(`Combo de Elementos: efeito secundário "${textoTrim(secundarioId)}" não encontrado no catálogo de poderes comuns.`);
  if (!p || !s) return { ok: false, avisos, acao: null, custoTotal: null, principal: p, secundario: s };
  const espInt = Math.max(finitoOu(opts.esp), finitoOu(opts.int));
  if (espInt < 12) avisos.push("Combo de Elementos exige Espírito ou Inteligência 12 (LB p. 90–91).");
  if (!ligadoOu(opts.comAliado) && !ligadoOu(opts.temTecnicaAcelerada)) avisos.push("Combo de Elementos sozinho exige a aptidão Técnica Acelerada (LB p. 90–91); com um aliado de elemento diferente, a aptidão é dispensada.");
  // v3.77.321 — o elemento é o do poder DONO do efeito comprado
  // (Canhão Katon × Orbe Suiton), não o do catálogo Ninpou: sem o
  // dono, os dois viravam "ninpou" e o combo válido era acusado.
  // Só efeito comum do Ninpou entra — exclusivo de elemento, não
  // (LB p. 90: "não é possível usar efeito exclusivo de um elemento").
  const elem = (e, dono) => {
    const d = textoTrim(dono) || e.poderId;
    return ELEMENTOS_BASICOS.includes(d) ? d : (d === "ninpou" ? "ninpou" : null);
  };
  const ep = elem(p, opts.poderPrincipal), es = elem(s, opts.poderSecundario);
  if (p.id === s.id && ep && ep === es)
    avisos.push("Combo de Elementos: os dois efeitos precisam ser de elementos diferentes (LB p. 90–91).");
  for (const [rotulo, e] of [["principal", p], ["secundário", s]]) {
    if (ELEMENTOS_BASICOS.includes(e.poderId))
      avisos.push(`Combo de Elementos: o efeito ${rotulo} (${e.nome}) é exclusivo do elemento — só efeitos comuns do Ninpou entram (LB p. 90–91).`);
  }
  if (ep && es && ep === es) avisos.push(`Combo de Elementos: os efeitos precisam ser de elementos diferentes (ou elemento + Ninpou) — ambos são ${ep} (LB p. 90–91).`);
  // v3.77.252 — poder não-elemental (Iryou/Fuuinjutsu/Magen/
  // Rasengan) não entra no Combo, nem como principal nem secundário.
  if (!ep) avisos.push(`Combo de Elementos: o efeito principal (${p.nome}) não é elemental nem Ninpou — não entra no Combo (LB p. 90–91).`);
  if (!es) avisos.push(`Combo de Elementos: o efeito secundário (${s.nome}) não é elemental nem Ninpou — não entra no Combo (LB p. 90–91).`);
  for (const [rotulo, e] of [["principal", p], ["secundário", s]]) {
    if (e.acao !== "Padrão") avisos.push(`Combo de Elementos: o efeito ${rotulo} (${e.nome}) precisa ser de ação padrão (é ${e.acao || "—"}) (LB p. 90–91).`);
    if (e.duracao !== "Instantânea") avisos.push(`Combo de Elementos: o efeito ${rotulo} (${e.nome}) precisa ter duração instantânea (é ${e.duracao || "—"}) (LB p. 90–91).`);
    if (!e.dano || e.dano === "nenhum") avisos.push(`Combo de Elementos: o efeito ${rotulo} (${e.nome}) precisa causar dano (LB p. 90–91).`);
  }
  const np = inteiroEntre(opts.nivelPrincipal ?? p.nivel ?? 0, 0, 10);
  const ns = inteiroEntre(opts.nivelSecundario ?? s.nivel ?? 0, 0, 10);
  if (Math.abs(np - ns) > 1) avisos.push(`Combo de Elementos: a diferença de níveis entre os efeitos não pode passar de 1 (principal Nv ${np}, secundário Nv ${ns}) (LB p. 90–91).`);
  if (ligadoOu(opts.comAliado) && opts.diferencaPrecisao != null && Math.abs(finitoOu(opts.diferencaPrecisao)) > 3) avisos.push(`Combo de Elementos com aliado: a diferença de precisão entre os dois não pode passar de 3 (é ${Math.abs(finitoOu(opts.diferencaPrecisao))}) (LB p. 90–91).`);
  // v3.77.252 — custo variável não inventa número (null = texto).
  const custo = (e, nivel, custoOpt) => custoOpt != null
    ? Math.max(0, finitoOu(custoOpt, 0)) : custoChakraEfeito(e, nivel);
  const cp = custo(p, np, opts.custoPrincipal), cs = custo(s, ns, opts.custoSecundario);
  if (cp === null || cs === null)
    avisos.push("Combo de Elementos: custo de chakra variável — pague o que o texto do efeito descreve; total não consta (LB p. 90–91).");
  const custoTotal = cp === null || cs === null ? null : cp + cs;
  return {
    ok: avisos.length === 0,
    avisos,
    acao: ligadoOu(opts.comAliado) ? "Padrão (para ambos)" : "Completa",
    custoTotal,
    custoPrincipal: cp,
    custoSecundario: cs,
    nivelPrincipal: np,
    nivelSecundario: ns,
    elementoPrincipal: ep,
    elementoSecundario: es,
    principal: p,
    secundario: s
  };
}

/**
 * v3.77.321 — Técnicas defensivas p/ Defender com Técnica
 * (LB p. 266–267: "qualquer técnica defensiva disponível,
 * conforme descrito no poder ou no Efeito correspondente").
 * Comuns com uso defensivo fechado no livro: Barreira (LM +2,
 * LB p. 97–98), Repelir (LM +1, GAS p. 50–51) e Pele de Pedra
 * (LM, ação de movimento, LB p. 103–104) — custo = nível usado
 * (LB p. 91), dureza comum do poder.
 */
export const EFEITOS_DEFENSIVOS_COMUNS = {
  barreira: { bonusPrecisao: 2, fonte: "LB p. 97–98" },
  repelir: { bonusPrecisao: 1, fonte: "GAS p. 50–51" },
  peleDePedra: { bonusPrecisao: 0, fonte: "LB p. 103–104" }
};
export const ehEfeitoDefensivoComum = (efeitoId) =>
  Object.hasOwn(EFEITOS_DEFENSIVOS_COMUNS, textoTrim(efeitoId));
/**
 * Restritas cuja descrição declara o uso como Defender com
 * Técnica / técnica defensiva (id estável, sem ler nome/texto
 * p/ decidir). Custo/teste próprios vivem no texto do efeito:
 * o executor debita o custo estruturado (catálogo/plano) quando
 * há e anota o resto p/ a mesa — não inventa número.
 */
export const TECNICAS_DEFENSIVAS_RESTRITAS = new Set([
  "armaduraDeRaiosNivel1", // Defesa Ativa (H1 Nintaijutsu)
  "gakido", // Absorver Técnica (Rinnegan)
  "bakushou", // Palma Explosiva (Bakuton)
  "reducaoDePeso", // Nv 8: Defender com Técnica (Jinton)
  "kajousatsu", // uso defensivo da esfera (Shakuton)
  "hakkeshouKaiten", // uso defensivo (Hyuuga, LB pp. 160-161)
  "karamatsuNoMai", // ação defensiva (Kaguya)
  "kamui" // barreira dimensional defensiva (Uchiha)
]);
export const ehTecnicaDefensivaRestrita = (efeitoId) =>
  TECNICAS_DEFENSIVAS_RESTRITAS.has(textoTrim(efeitoId));

/**
 * Bônus de dano do elemento (LB p. 91): Fuuton +2, Katon +2, Raiton +1.
 * Não vale para Meteoros, Colisão de Ondas nem Rasengan Elemental
 * (exclusivo, sem bônus — LB p. 123).
 */
export function bonusDanoElemento(elemento) {
  if (elemento === "fuuton" || elemento === "katon") return 2;
  if (elemento === "raiton") return 1;
  return 0;
}

/**
 * Dano base de um efeito comum de Ninpou/elemento.
 * - "comum": nível + Espírito ÷ 2 (o bônus do elemento e a Capacidade
 *   são somados pelo chamador, que conhece o ator).
 * - "2xNivel": 2 × nível usado.
 * - "2porProjetil": 2 por projétil (Flechas: 1 projétil por nível).
 * - "metadeComum": metade do dano comum (Descarga).
 * - "laminaVento": 1 por lâmina (1 por nível) — o bônus Fuuton é
 *   somado pelo chamador.
 * - "meteoros": 1 fixo por nível por meteoro (sem dano base nem bônus).
 * - "colisaoOndas": 10 fixo (14 no Nv 8, 18 no Nv 10).
 * - "rasenganBasico": 2 + nível + Espírito ÷ 2.
 * - "rasenganCompleto": nível + Espírito.
 * - "3xNivel": 3 × nível (Desastre, GAS p. 55).
 * - "nenhum": 0.
 */
/** v2.61.0 — Dano FIXO de efeito comum (LB p. 258: sem grau, dureza
 * vale o dobro): Meteoros 1/nível por meteoro (LB p. 108) e Dano
 * Contínuo = nível (GAS p. 48–49). 0 = efeito sem dano fixo. */
export function danoFixoEfeitoComum(efeitoId, nivelBruto) {
  const e = efeitoComumPorId(efeitoId);
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  if (e?.dano === "meteoros" || e?.dano === "danoContinuo") return nivel;
  // Nuvem (LB p. 97): 1 fixo por nível usado; Nv 10 dobra.
  if (efeitoId === "nuvem") return nivel >= 10 ? 2 * nivel : nivel;
  return 0;
}

export function danoBaseEfeitoComum(efeitoId, nivelBruto, espiritoBruto = 0) {
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  const espirito = Math.max(0, Math.floor(finitoOu(espiritoBruto)));
  const esp2 = Math.ceil(espirito / 2);
  const e = efeitoComumPorId(efeitoId);
  const tipo = e?.dano ?? "comum";
  switch (tipo) {
    case "2xNivel": return 2 * nivel;
    case "2porProjetil": return 2;
    case "metadeComum": return Math.ceil((nivel + esp2) / 2); // LB p.26
    case "laminaVento": return nivel;
    case "meteoros": return 0; // fixo: ver danoFixoEfeitoComum
    case "danoContinuo": return 0; // fixo: ver danoFixoEfeitoComum
    case "colisaoOndas": return nivel >= 10 ? 18 : nivel >= 8 ? 14 : 10;
    case "rasenganBasico": return 2 + nivel + esp2;
    case "rasenganCompleto": return nivel + espirito;
    case "3xNivel": return 3 * nivel;
    case "nenhum": return 0;
    default: return nivel + esp2;
  }
}

/**
 * Custo de chakra de um efeito comum (LB p. 91: custo = nível usado,
 * salvo indicado). Retorna null quando o custo é "variavel" (o texto
 * descreve — ver descricao do efeito).
 */
export function custoChakraEfeito(efeito, nivelBruto, ctx = {}) {
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  // Decisão 5: antes de Fuuton 7, custo da aptidão; 7+ padrão.
  if (efeito?.id === "laminaDeVento") {
    const brisa = planoBrisaDeNavalha({
      temAptidao: lerSeguro(ctx, "brisaDeNavalha") === true,
      nivelFuuton: lerSeguro(ctx, "comprado") ?? nivel,
      espirito: lerSeguro(ctx, "espirito"), nivelUsado: nivel });
    if (brisa) return brisa.custoChakra;
  }
  // Orbe Nv 7+ (GAS p. 48-49, prevalece): metade do chakra.
  if (efeito?.id === "orbe" && nivel >= 7) return Math.ceil(nivel / 2);
  // Deslocamento a Vácuo Nv 7+ (GAS p. 49): até 5 alvos, custo 3 único.
  if (efeito?.id === "deslocamentoVacuo" && nivel >= 7) return 3;
  if (!efeito) return nivel;
  const c = efeito.custo;
  if (c === null || c === undefined) return nivel;
  if (typeof c === "number") return c;
  if (c === "2+nivel") return 2 + nivel;
  if (c === "3xnivel") return 3 * nivel;
  // v3.77.357 lote C: os 8 "variavel" têm custo fechado na própria
  // descrição (descrição primeiro) — sem contexto da escolha que
  // o livro cobra (subação/quantidade), null honesto, nunca 0.
  const o = ctx && typeof ctx === "object" ? ctx : {};
  const qtd = (v, padrao = null) => Number.isFinite(Number(v))
    && v !== null && v !== undefined && v !== ""
    ? Math.max(0, Math.floor(Number(v))) : padrao;
  switch (efeito.id) {
    case "inflamavel": // 3 + chakra da combustão (LB p.108; GAS p.53)
      // Sem contexto, a combustão é o Canhão no nível usado
      // (custo = nível); opts.custoCombustao declara outra.
      return 3 + qtd(o.custoCombustao, nivel);
    case "armaEletrica": // subações 3/1/4 (LB p. 109–110)
      return { energizar: 3, criarProjeteis: 1, criarLamina: 4 }[o.subId]
        ?? null;
    case "seloArmazenamento": // 1/compartimento (LB p. 114–115)
    case "seloArmazenamentoMaior": // como o Selo (LB p. 115)
      return qtd(o.compartimentos, 1);
    case "bakudan": // 1/tarja criação; ½ nível poder ativação (↑)
      return o.subId === "ativacao"
        ? Math.ceil(qtd(o.comprado, nivel) / 2)
        : o.subId === "criacao" ? qtd(o.tarjas, 1) : null;
    case "ninjutsuNoWana": // 4 + chakra do ninjutsu (LB p. 117)
      return qtd(o.chakraNinjutsu) === null
        ? null : 4 + qtd(o.chakraNinjutsu);
    case "chakraNoSouin": // chakra cai p/ 1, mín. 15 antes (LB p. 117–118)
      return qtd(o.chakraAtual) === null || qtd(o.chakraAtual) < 15
        ? null : qtd(o.chakraAtual) - 1;
    case "inyuShoumetsu": // 1 por 2 de Vitalidade curada (↑, LB p. 121)
      return qtd(o.vitalidadeCurada) === null
        ? null : Math.ceil(qtd(o.vitalidadeCurada) / 2);
    default: return null;
  }
}

/**
 * Dif de resistência de um efeito comum (LB p. 91: Dif do poder =
 * 9 + nível + Espírito ÷ 2). "padrao-2"/"padrao-3" aplicam o redutor.
 */
/**
 * v2.53.0 — Preview do diálogo de uso (poderes incremento 3): nível
 * usado transitório ≤ comprado, chakra derivado, dano base do
 * catálogo, execução e selos. Puro/testável; bônus da ficha
 * (Capacidade, elemento, aptidões) entram na rolagem, não aqui.
 */
export function previewUsoPoderComum(efeito, { nivelUsado = null, comprado = 10, espirito = 0, inteligencia = 0, poderDonoId = "", capacidade = false, canhaoSemCusto = false, bonusElementoNatural: bonusNatural = 0, ilusaoProfunda = false, brisaDeNavalha = false, ...ctxCusto } = {}) {
  if (!efeito) return null;
  // Decisão 5: versão vigente relida do Fuuton comprado.
  const brisa = efeito.id === "laminaDeVento" ? planoBrisaDeNavalha({
    temAptidao: brisaDeNavalha === true, nivelFuuton: comprado,
    espirito, nivelUsado }) : null;
  const minimo = brisa?.versao === "aptidao"
    ? brisa.nivelFuuton : (efeito.nivel ?? 1);
  const teto = brisa?.versao === "aptidao" ? brisa.nivelFuuton
    : Math.max(minimo, Math.min(10, Math.floor(finitoOu(comprado)) || minimo));
  const nivel = brisa?.versao === "aptidao" ? brisa.nivelFuuton
    : nivelUsadoValido(nivelUsado ?? teto, { minimo, comprado: teto });
  // Canhão sem custo (LB p. 95; decisão Ricardo 2026-12-22): só com
  // o poder no Nv 2+; soma os bônus e depois divide pela metade
  // (bônus de dano também são divididos), sem acumular benefícios.
  const semCusto = efeito.id === "canhao" && !!canhaoSemCusto && teto >= 2;
  const chakra = semCusto ? 0
    : custoChakraEfeito(efeito, nivel,
      { ...ctxCusto, comprado: teto, brisaDeNavalha, espirito });
  let danoBase = null;
  // Chakra no Mesu (LB p. 120–121): dano letal 2×nível mesmo com
  // dano "nenhum" no catálogo — preview = executor.
  if (efeito.id === "chakraNoMesu") danoBase = 2 * nivel;
  else if (brisa?.versao === "aptidao") danoBase = brisa.danoBase;
  else if (efeito.dano && efeito.dano !== "nenhum")
    danoBase = danoBaseEfeitoComum(efeito.id, nivel, espirito);
  const poderId = poderDonoId || efeito.poderId
    || PODERES_COMUNS.find((p) => p.efeitos.some((e) => e.id === efeito.id))?.id;
  // v2.94.0 — funcionamento pelo poder dono: Katon/Fuuton +2 dano,
  // Raiton +1, Doton +2 dureza (durezaPoderComum abaixo).
  const semBeneficios = efeito.id === "orbe" && nivel >= 7; // GAS p. 48-49
  if (danoBase !== null && !semBeneficios && !efeito.exclusivo && !["meteoros","colisaoDeOndas"].includes(efeito.id)) {
    // Aptidão: 3/lâmina já inclui o bônus Fuuton — não soma +2.
    if (brisa?.versao !== "aptidao")
      danoBase += poderComumPorId(poderId)?.danoAdicional ?? 0;
    // Capacidade (LB p. 244): +1 no dano base (não exclusivo).
    if (capacidade && danoBase > 0) danoBase += 1;
    if (danoBase > 0) danoBase += Math.max(0, Math.floor(finitoOu(bonusNatural)));
  }
  if (semCusto && danoBase !== null) danoBase = Math.ceil(danoBase / 2); // LB p.26
  const dif = poderId === "magen"
    ? difResistenciaMagen(nivel, inteligencia, { ilusaoProfunda })
    : efeito.resistencia ? difResistenciaEfeito(efeito, nivel, espirito) : null;
  return { nivelUsado: nivel, minimo, comprado: teto, chakra, canhaoSemCusto: semCusto,
    brisaVersao: brisa?.versao ?? null, laminas: brisa?.laminas ?? null,
    danoFixo: danoFixoEfeitoComum(efeito.id, nivel),
    chakraVariavel: chakra === null, danoBase, difResistencia: dif,
    dureza: durezaEfeitoComum(efeito.id, poderId, nivel, espirito), // v3.77.250 fonte unica
    execucao: { acao: efeito.acao ?? "", alcance: efeito.alcance ?? "",
      alvo: efeito.alvo ?? "", duracao: efeito.duracao ?? "",
      selos: efeito.selos ?? true, habilidadeTeste: efeito.habilidadeTeste ?? "nenhum",
      area: efeitoEmArea(efeito) } };
}
/** v3.77.341 — Custo-fórmula de efeito restrito: fonte única
 * preview/descritor/executor (antes só no descritor; preview dizia
 * "variável" e Jiraiken/Enmaku cobravam nível usado contra o livro,
 * que manda nível do Poder — H2 p. 19–21). Vocabulário fechado:
 * nivelUsado | nivelPoder | N+nivel | Nxnivel | NxnivelPoder |
 * metadeOcultismo (½ Ocultismo p/ cima, H2 p. 59–61) | fixo:N.
 * v3.77.343 — regra geral LB p. 86: custo de chakra ao usar um
 * poder é igual ao nível usado, salvo descrição com custo
 * diferente ou sem custo. Efeito de ação sem custo detalhado na
 * própria descrição custa o nível usado (Ricardo, 2026-12-24:
 * sempre ler o efeito antes — Guizo H2 p. 51 tem regra própria:
 * nível usado OU 0 por 6 projéteis com guizos, Dif Vigor 13).
 * Arredondamento LB p. 26: divisões para cima, qualquer
 * parâmetro; única exceção Limite de Poder/Perícia (p/ baixo). */
export const CUSTO_FORMULA_EFEITO_RESTRITO = Object.freeze({
  shintenshin: "nivelUsado", jiraiken: "nivelPoder", enmaku: "nivelPoder",
  jiraikenExplosaoAberta: "nivelPoder", bakushou: "nivelPoder",
  jiraikenExplosaoControlada: "nivelPoder", selamentoDeTinta: "2xnivelPoder",
  pergaminhoDaSuperBesta: "2xnivel", nendoBunshinVolatil: "3+nivel",
  kajousatsu: "nivelUsado", kageMane: "nivelUsado",
  kageManeShuriken: "nivelUsado", kageKubishibari: "nivelUsado",
  kageyose: "nivelUsado", kageNui: "nivelUsado", kagezukami: "nivelUsado",
  shindenshin: "nivelUsado", shinranshin: "nivelUsado",
  shintenKugutsuJuin: "nivelUsado", ebulicao: "nivelUsado",
  vulcao: "nivelUsado", bolhaTinta: "nivelUsado",
  soproAcido: "nivelUsado", bolhaSufocante: "nivelUsado",
  // Nintaijutsu segue o Ninpou (H1 p. 61) = nível usado (LB p. 91).
  elbow: "nivelUsado", straight: "nivelUsado", lariat: "nivelUsado",
  hellStab: "nivelUsado", guillotineDrop: "nivelUsado",
  lingerBomb: "nivelUsado", reverseChop: "nivelUsado",
  // Lote 3 H2: custo no texto do bloco, antes sem estrutura.
  infligirMedo: "nivelUsado", // 1/nível usado (H2 p. 39–40)
  genkaiHakuriNoJutsu: "nivelUsado", // nível usado (H2 p. 75–76)
  adicaoDePeso: "nivelUsado", // como Pele de Pedra (H2 p. 73–74; LB p. 91)
  tentaculoDeFios: "metadeOcultismo", // ½ Ocultismo p/ cima (H2 p. 59–61)
  costuraDeMembros: "fixo:3", // parcial + 3 (H2 p. 59; restaurar membro = 10, cena)
  // Lote 4 resíduos LB: Kaiten ofensivo 2 (defensivo 1/nível usado
  // no Defender com Técnica, LB p. 160–161); Juuho ½ nível do poder
  // por turno (p. 162, p/ cima — arredondamento não consta, regra
  // geral LB); 128 nível do poder (p. 162).
  hakkeshouKaiten: "fixo:2", juuhoSoshiken: "metadeNivelPoder",
  hakkeHyakunijuuhachiShou: "nivelPoder",
  // Senju: técnica que segue efeito Ninpou custa nível usado
  // (LB p. 91): Daijurin/Selar = Raio, Mokujōheki/Shichūrō =
  // Barreira, Golem/Mokujin = Golem, Nitten segue Selar (p. 176–180).
  // Transmissor sem custo detalhado: regra geral nível usado.
  sonsDeGuizo: "nivelUsado", // H2 p. 51: nível usado ou 0 (projéteis)
  kageShibari: "nivelUsado", // LB p. 168: 1 por nível do poder (= usado, p. 86)
  daijurin: "nivelUsado", selarChakra: "nivelUsado",
  mokujoheki: "nivelUsado", shichuro: "nivelUsado",
  golem: "nivelUsado", mokujin: "nivelUsado", nittenSuishu: "nivelUsado",
  // Lote C H2 (descrição primeiro): Cortina paga metade do nível
  // do Tremor usado, p/ cima (H2 p. 32; LB p. 26); Golem de Terra
  // segue o Golem de Pedra (H2 p. 32/74); Sopro/Chuva sem custo
  // detalhado = nível usado (LB p. 86; metade/dreno são variante/
  // consequência, não custo-base — H2 p. 112/135).
  cortinaDePoeira: "metadeNivelUsado",
  golemDeTerraInsaciavel: "nivelUsado", soproConcentrado: "nivelUsado",
  chuvaDeEsporos: "nivelUsado",
  // Auditoria Hijutsus 2026-12-26: invocação pelas regras do
  // Kuchiyose comum custa 2x nível usado (LB p. 224), não nível
  // usado — Tubarão (H1 p. 9-10) e Kyodaigumo (H2 p. 36-37).
  kuchiyoseTubarao: "2xnivel", kyodaigumo: "2xnivel",
  // Dúvida 10 (Ricardo, 2026-12-26): Energizar Venenoso
  // (Dokujutsu*, GAS p. 10) custa 3, igual ao Energizar comum
  // (LB p. 97) — não o nível usado da regra geral.
  energizarVenenoso: "fixo:3",
  // Dúvida 13 (Ricardo, 2026-12-26): Ouro Reluzente (H2 p. 66-67)
  // efeito de ação sem custo detalhado = nível usado (LB p. 86);
  // Gedō Reanimação (H1 p. 73-74) controle contínuo sem custo de
  // ativação — ações/custos são do próprio corpo reanimado.
  ouroReluzente: "nivelUsado", gedoReanimacao: "fixo:0",
  // R31 H1 p.10: Ataque do Cardume é técnica das criaturas
  // (completa de todas, sem dano), sem custo de chakra do
  // usuário — a invocação já paga 2x nível (LB p.224).
  ataqueDoCardume: "fixo:0",
  // R5 (Ricardo, 2026-12-26): Sangoshou (GAS p.101-102) e
  // Manto de Lava (GAS p.102-103, Youton basico do Yonbi, nao
  // manto Bijuu) sem custo detalhado = nivel usado (LB p.86),
  // nao fixo 4/5 do nivel minimo.
  sangoshou: "nivelUsado", mantoLava: "nivelUsado"
});
/** Efeitos cuja descrição traz custo próprio (subcustos, NC do
 * alvo, custo da técnica anulada, Vitalidade, sem custo etc.) —
 * a regra geral LB p. 86 NÃO sobrescreve; seguem assistidos/
 * subcusto. Lidos um a um na auditoria v3.77.343. */
export const CUSTO_PROPRIO_TEXTO_RESTRITO = Object.freeze(new Set([
  "gyakuKuchiyose", "senpouRyouseiNoJutsu", "tendoLevitarAcelerar",
  "tendoRepelir", "tendoAtrair", "gedoReceptor", "gedoCaminhosMaiores",
  "gedoNarakaMaior", "gedoCaminhoDaVida",
  "controleDeCaloria", "kagutsuchi", "kamui", "espelhoAgua", "forcaVapor",
  "areiaSelada", // H2 p.65-66: ver texto, 1/compartimento (LB p.114)
  "senpouShinSusenju" // LB p.179: 5 de Chakra Senjutsu, não comum
]));
/** R17 — Custo de Pontos de Visão do uso principal (LB pp.187-192):
 * fonte única descritor/preview; Kamui/Kagutsuchi cobram por
 * subação (SUBCUSTOS_POR_EFEITO em automacao.mjs). Tsukuyomi 2 =
 * Torturador (plano de consequência vigente); Mensageiro custa 1
 * e não tem plano — mesa/subação futura. +1/turno (concentração
 * do Amaterasu, sustentada do Susanoo) é manutenção do executor. */
export const CUSTO_VISAO_EFEITO_RESTRITO = Object.freeze({
  amaterasu: 2, tsukuyomi: 2, susanoo: 2
});
export function custoVisaoEfeitoRestrito(efeitoId) {
  return Object.hasOwn(CUSTO_VISAO_EFEITO_RESTRITO, efeitoId)
    ? CUSTO_VISAO_EFEITO_RESTRITO[efeitoId] : null;
}
/** Fórmula de custo do efeito restrito: tabela, ou regra geral
 * nível usado p/ efeito de ação sem custo detalhado (LB p. 86).
 * Passiva/aptidão/controle não é uso de jutsu: sem fórmula. */
export function formulaCustoEfeitoRestrito(efeito) {
  if (!efeito || typeof efeito !== "object") return null;
  if (Object.hasOwn(CUSTO_FORMULA_EFEITO_RESTRITO, efeito.id))
    return CUSTO_FORMULA_EFEITO_RESTRITO[efeito.id];
  // v3.77.357 lote C: efeito comum permitido ao restrito chega com
  // custoChakra string do catálogo comum ("3xnivel" do Desastre,
  // GAS p. 55) — é a fórmula da descrição, não "nivelUsado" (9≠27).
  if (typeof efeito.custoChakra === "string"
    && /^\d{1,2}[+x]nivel(Poder)?$/.test(efeito.custoChakra))
    return efeito.custoChakra;
  if (typeof efeito.custoChakra === "number"
    || typeof efeito.custoVitalidade === "number"
    || (Array.isArray(efeito.custosPk) && efeito.custosPk.length)
    || CUSTO_PROPRIO_TEXTO_RESTRITO.has(efeito.id)) return null;
  return ["Aptidão", "Poder", "Item"].includes(efeito.acao) ? null : "nivelUsado";
}
// Areia Selada (H2 p. 65-66): auxiliar da Areia Especial do
// Sabaku (H1 p. 31-32), nao armazenamento generico. Sela TODA a
// Areia Especial disponivel pelo nivel do poder (1 compartimento
// por nivel), selo na pele sem ocupar compartimentos, mantem
// propriedades/beneficios, reutilizavel. Pelas regras do Selo de
// Armazenamento Maior (LB p. 114-115): 1 chakra por compartimento
// selado ou liberado; criar selo 1 hora, selar 1 rodada, liberar
// acao livre (inclusive antes da acao defensiva).
export function planoAreiaSelada(nivelPoder = 3, seladaAtual = 0) {
  const capacidade = Math.max(0, Math.min(10,
    Math.floor(finitoOu(nivelPoder)) || 0));
  const selada = Math.max(0, Math.min(capacidade,
    Math.floor(finitoOu(seladaAtual)) || 0));
  const disponivel = capacidade - selada;
  const liberar = capacidade > 0 && disponivel === 0;
  const movidos = liberar ? selada : disponivel;
  return { preRequisitoInteligencia: 6, preRequisitoAreiaEspecial: true,
    somenteAreiaEspecial: true, mantemPropriedades: true,
    capacidadeCompartimentos: capacidade, seladaAtual: selada,
    disponivel, acaoUso: liberar ? "liberar" : "selar",
    compartimentosMovidos: movidos, custoChakra: movidos,
    custoPorCompartimento: 1, acaoSelar: "1 rodada",
    primeiraVez: "1 hora", liberarAcao: "livre",
    liberarAntesDefesa: true, alcance: "toque",
    duracao: "permanente", compartimentos: 0,
    compartimentosEquipamento: 0, selaTodaAreiaDisponivel: true,
    reutilizavel: true };
}

/** Kibaku Nendo (H2 p. 76-80): alem do chakra, TODO efeito e
 * tecnica consome Bombas de Argila = nivel usado ou o indicado
 * (Mina Explosiva/Volatil = nivel usado; Montaria/Nendo Bunshin
 * = 1 ou mais, minimo 1). Boca de Moldagem e aptidao que CRIA
 * bombas: nao debita. 1 compartimento carrega ate 30. */
export function custoArgilaKibaku(origemId, efeito, nivelBruto) {
  if (origemId !== "kibakuNendo" || !efeito
    || ["Aptidão", "Poder", "Item"].includes(efeito.acao)) return 0;
  if (["montaria", "nendoBunshin"].includes(efeito.id)) return 1;
  return Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto)) || 0));
}
/** Relampago Negro (H2 p. 104), modo ativavel da aptidao
 * (decisao Ricardo 2026-12-24): ligado, efeito do elemento
 * beneficiado (Raiton) paga +2 de chakra e margem de critico
 * -2 (15-16 vira 13-16); outro elemento nao paga nem ganha.
 * Nao afeta Energizar nem acumula com Lamina de Raios Nv 9. */
export function planoRelampagoNegro({ ativo = false, poderId = "", elemento = "", efeitoId = "", nivelUsado = 0 } = {}) {
  const aplica = ativo === true && (poderId === "raiton" || elemento === "raiton")
    && efeitoId !== "energizar"
    && !(efeitoId === "laminaDeRaios" && nivelUsado >= 9);
  return { aplica, custoExtra: aplica ? 2 : 0, margemDelta: aplica ? -2 : 0 };
}
export function resolverCustoFormulaRestrito(formula, { nivelUsado = 1, comprado = null, ocultismo = null, ...ctx } = {}) {
  const usado = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelUsado)) || 0));
  const poder = comprado == null ? usado
    : Math.max(0, Math.min(10, Math.floor(finitoOu(comprado)) || 0));
  const f = typeof formula === "string" ? formula : "";
  if (f === "nivelUsado") return usado;
  if (f === "nivelPoder") return poder;
  if (f === "areiaSeladaCompartimentos") return poder; // selar/liberar toda: 1/compartimento
  if (f === "metadeOcultismo")
    return ocultismo == null ? null : Math.ceil(Math.max(0, finitoOu(ocultismo)) / 2);
  if (f === "metadeNivelPoder") return Math.ceil(poder / 2);
  if (f === "metadeNivelUsado") return Math.ceil(usado / 2); // LB p. 26
  // v3.77.357 lote C: custo da descrição que depende da escolha
  // (quantidade/tamanho/custo defendido) — sem o dado, null.
  const qtdCtx = (v) => Number.isFinite(Number(v))
    && v !== null && v !== undefined && v !== ""
    ? Math.max(0, Math.floor(Number(v))) : null;
  if (f === "3+combustoes") return 3 + (qtdCtx(ctx.combustoes) ?? 0);
  if (f === "1xcompartimentos") return qtdCtx(ctx.compartimentos) ?? 1;
  if (f === "1xtarjas") return qtdCtx(ctx.tarjas) ?? 1;
  if (f === "4+chakraNinjutsu")
    return qtdCtx(ctx.chakraNinjutsu) === null
      ? null : 4 + qtdCtx(ctx.chakraNinjutsu);
  if (f === "chakraAtualMenos1")
    return qtdCtx(ctx.chakraAtual) === null || qtdCtx(ctx.chakraAtual) < 15
      ? null : qtdCtx(ctx.chakraAtual) - 1;
  if (f === "metadeVitalidadeCurada")
    return qtdCtx(ctx.vitalidadeCurada) === null
      ? null : Math.ceil(qtdCtx(ctx.vitalidadeCurada) / 2);
  if (f === "custoTecnicaDefendida") return qtdCtx(ctx.custoTecnicaDefendida);
  if (f === "custoTamanhoAlvo") {
    const tam = typeof ctx.tamanhoAlvo === "string"
      ? ctx.tamanhoAlvo.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase() : "";
    return Object.hasOwn(CUSTO_ATRAIR_BANSHO, tam)
      ? CUSTO_ATRAIR_BANSHO[tam] : null;
  }
  // R20 Hipnose Sharingan (LB pp.186-187): base 5; Paralisar
  // soma o nível do efeito (maior da campanha, declarado pela
  // mesa — sem declarar, null) e Roubar soma o chakra do jutsu
  // roubado (declarado). Nunca chutar o dado da cena.
  if (f === "5+nivelEfeitoParalisar") {
    const n = qtdCtx(ctx.nivelEfeitoParalisar);
    return n === null || n < 1 || n > 10 ? null : 5 + n;
  }
  if (f === "5+chakraJutsuRoubado") {
    const n = qtdCtx(ctx.custoChakraJutsuRoubado);
    return n === null ? null : 5 + n;
  }
  if (f === "kamuiTeletransporte")
    return ctx.arrastarAlvo === true ? 2 : 1;
  const m = /^(\d{1,2})([+x])nivel(Poder)?$/.exec(f);
  if (m) { const base = m[3] ? poder : usado;
    return m[2] === "+" ? Number(m[1]) + base : Number(m[1]) * base; }
  const fixo = /^fixo:(\d{1,3})$/.exec(f);
  return fixo ? Number(fixo[1]) : null;
}

/** Preview restrito: custo do catálogo/fórmula (null = variável/não
 * consta, não inventa), Vitalidade quando o livro cobra, ação do
 * efeito. Selos/pré-requisito não são campo do catálogo — ver texto. */
export function previewUsoEfeitoRestrito(efeito, { nivelUsado = null, comprado = null, ocultismo = null, origemId = "", areiaSeladaAtual = 0 } = {}) {
  if (!efeito) return null;
  const minimo = typeof efeito.nivel === "number" ? efeito.nivel : 1;
  const teto = Math.max(minimo, Math.min(10, comprado ?? minimo));
  const nivel = nivelUsadoValido(nivelUsado ?? teto, { minimo, comprado: teto });
  const areiaSelada = efeito.id === "areiaSelada"
    ? planoAreiaSelada(teto, areiaSeladaAtual) : null;
  const chakra = areiaSelada ? areiaSelada.custoChakra
    : typeof efeito.custoChakra === "number" ? efeito.custoChakra
    : resolverCustoFormulaRestrito(formulaCustoEfeitoRestrito(efeito),
        { nivelUsado: nivel, comprado: teto, ocultismo });
  return { nivelUsado: nivel, minimo, comprado: teto,
    chakra, chakraVariavel: chakra === null, areiaSelada,
    visao: custoVisaoEfeitoRestrito(efeito.id),
    argila: custoArgilaKibaku(origemId, efeito, nivel),
    vitalidade: typeof efeito.custoVitalidade === "number" ? efeito.custoVitalidade : 0,
    execucao: { acao: efeito.acao ?? "", selos: null } };
}

/**
 * v3.0.0 — Prévia rica da ação no HUD (pedido Ricardo, comparando
 * com Argon/Token Action HUD): cartão flutuante ao lado do botão
 * no hover/foco, sem abrir janela. Puro/testável: recebe os dados
 * já resolvidos (catálogo/item/ator) e devolve título, subtítulo,
 * linhas rotuladas e resumo curto — ou null quando não há nada
 * além do nome (prévia vazia não aparece). Não inventa dado:
 * campo ausente simplesmente não vira linha.
 */
export function previaAcaoHud(dados = {}) {
  const { nome = "", subtitulo = "", acao = "", custo = "",
    alcance = "", alvo = "", area = false, danoBase = null, danoFixo = null,
    duracao = "", selos = null, resumo = "" } = dados ?? {};
  const titulo = String(nome ?? "").trim();
  if (!titulo) return null;
  const texto = (v) => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const linhas = [];
  const linha = (rotulo, valor) => { const v = texto(valor); if (v && v !== "—") linhas.push({ rotulo, valor: v }); };
  linha("Ação", acao);
  linha("Custo", custo);
  linha("Alcance", alcance);
  linha(area ? "Área" : "Alvo", alvo);
  if (typeof danoBase === "number" && danoBase !== 0) linha("Dano base", danoBase);
  if (typeof danoFixo === "number" && danoFixo !== 0) linha("Dano fixo", danoFixo);
  linha("Duração", duracao);
  if (selos === true) linha("Selos", "Exige selos");
  else if (selos === false) linha("Selos", "Sem selos");
  let resumoCurto = texto(resumo);
  if (resumoCurto.length > 220) resumoCurto = `${resumoCurto.slice(0, 219).trimEnd()}…`;
  if (!linhas.length && !resumoCurto) return null;
  return { titulo, subtitulo: texto(subtitulo), linhas, resumo: resumoCurto };
}

/**
 * v3.77.322 — Evoluções de efeito comum no motor (lote 3 parte 3).
 * Fonte única executor/preview/fluxo: o que o livro fecha vira
 * flag imposta; o que depende da cena (alvos, cobertura, Dif de
 * Acrobacia do Sopro — não consta) vira nota p/ a mesa, sem
 * inventar número. Guia Avançado prevalece (Orbe/Lança/Repelir).
 */
export function evolucaoEfeitoComum(efeitoId, nivelBruto) {
  const id = textoTrim(efeitoId);
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  const e = { efeitoId: id, nivel, notas: [], semBloqueio: false,
    bloqueioSoArmaEspecial: false, custoMetade: false,
    semBeneficios: false, ignorarDurezaCorpo: 0,
    ignorarDurezaBarreira: 0, alvosMax: null, projeteis: null,
    refazerTeste: null, danoExtraPorAlvo: 0,
    danoRemanescenteGrau: 0, acaoPreparar: null, bonusInvestida: 0,
    usosSeguintesLivres: false, custoMetadeSeguintes: false };
  switch (id) {
    case "raio": // LB p. 95-96
      e.bloqueioSoArmaEspecial = true;
      if (nivel >= 5) { e.alvosMax = Math.floor(nivel / 2);
        e.notas.push(`Raio Nv 5+: até ${e.alvosMax} raios/alvos a no máximo 4 m entre si (LB p. 95–96).`); }
      if (nivel >= 8) e.notas.push("Raio Nv 8 (opcional): ação completa contra um único alvo, +2 de dano base (LB p. 95–96) — declare antes; o motor não soma sozinho.");
      e.notas.push("Raio não pode ser defendido com Bloqueio, salvo arma especial que bloqueie técnicas (LB p. 95–96).");
      break;
    case "orbe": // GAS p. 48-49 prevalece sobre LB p. 95-96
      if (nivel >= 7) { e.semBloqueio = true; e.custoMetade = true;
        e.semBeneficios = true;
        e.notas.push("Orbe Nv 7+ (GAS p. 48–49): metade do chakra, não pode ser bloqueado (nem aptidões de bloqueio) e não recebe benefícios de outros efeitos, aptidões de técnica ou poderes."); }
      break;
    case "flechas": // LB p. 97-98
      e.projeteis = nivel; e.alvosMax = nivel;
      e.notas.push(`Flechas: ${nivel} projéteis (2 de dano base cada); bônus de dano 1× por alvo; cada alvo uma única defesa (LB p. 97–98).`);
      if (nivel >= 6) { e.refazerTeste = nivel >= 9 ? "integral" : "metade";
        e.notas.push(`Flechas Nv ${nivel >= 9 ? 9 : 6}: mirando um só alvo, se ele esquivar/antecipar, refaz o teste de ataque com dano ${e.refazerTeste === "integral" ? "integral" : "base pela metade"}; o alvo não refaz a defesa (LB p. 97–98).`); }
      break;
    case "lanca": // GAS p. 50-51 revisa LB p. 98-99
      e.ignorarDurezaBarreira = 3; e.ignorarDurezaCorpo = 1;
      e.notas.push("Lança (GAS p. 50–51): ignora 3 de dureza de barreiras/objetos e 1 de Dureza de Corpo; dano base dividido entre os alvos atacados.");
      if (nivel >= 6) { e.ignorarDurezaCorpo = 2;
        e.notas.push("Lança Nv 6: surge debaixo do inimigo — ignora coberturas preexistentes e bônus de defesa de caídos, até 2 de Dureza de Corpo (GAS p. 50–51)."); }
      if (nivel >= 9) { e.ignorarDurezaCorpo = 99; e.ignorarDurezaBarreira = 99;
        e.notas.push("Lança Nv 9: Prontidão antes da defesa (falhou = desprevenido); ignora toda Dureza e Dureza de Corpo (GAS p. 50–51)."); }
      break;
    case "ricochete": // LB p. 98-99
      e.alvosMax = 1 + Math.floor(nivel / 2);
      e.notas.push(`Ricochete: até ${e.alvosMax} alvos diferentes a no máximo 10 m do original; se um defender bem, o efeito acaba (LB p. 98–99).`);
      if (nivel >= 9) { e.danoExtraPorAlvo = 1;
        e.notas.push("Ricochete Nv 9: +1 de dano base por novo alvo atingido, até +5 (LB p. 98–99)."); }
      break;
    case "soproDestrutivo": // LB p. 100-101; Dif da Acrobacia não consta
      if (nivel >= 7) { e.danoRemanescenteGrau = nivel >= 10 ? 2 : 1;
        e.notas.push(`Sopro Nv ${nivel >= 10 ? 10 : 7}: Esquiva/Antecipar bem-sucedida ainda exige Acrobacia (Dif não consta no texto — mesa define; acelerado tem sucesso automático); falhou = dano remanescente grau ${e.danoRemanescenteGrau}${nivel >= 10 ? ", só se o ataque teve grau ≥ 2" : ""} (LB p. 100–101).`); }
      break;
    case "laminaDeVento": // LB pp.106-107
      e.notas.push("Lâmina de Vento: antes da defesa, Prontidão ou fintado (visão de chakra/Kagura Shingan automático; outros sensores −2 na Dif) (LB pp.106-107).");
      if (nivel >= 10) e.notas.push("Lâmina de Vento Nv 10: falhou na Prontidão = desprevenido (LB p.107).");
      break;
    case "laminaDeRaios": // LB p. 109-110
      e.ignorarDurezaCorpo = 1; e.acaoPreparar = "Movimento";
      e.notas.push("Lâmina de Raios: ignora 1 de dureza; destrói arma comum usada como bloqueio (falha na defesa), mesmo sob Energizar exceto Fuuton/Raiton; 1 ataque sustentado (capanga abatido = +1) (LB p. 109–110).");
      if (nivel >= 5) { e.acaoPreparar = "Parcial";
        e.bonusInvestida = 2 + (nivel - 5);
        e.notas.push(`Lâmina de Raios Nv 5+: preparar é ação parcial; com Investida +${e.bonusInvestida} de dano; guarda aberta — ataque oportuno se o alvo esquivar/antecipar, salvo Acelerado/Nidan Sharingan; Mobilidade vale (LB p. 109–110).`); }
      if (nivel >= 7) { e.ignorarDurezaCorpo = 99;
        e.notas.push("Lâmina de Raios Nv 7: ignora qualquer dureza, exceto Fuuton; metade da dureza Raiton (LB p. 109–110)."); }
      if (nivel >= 9) e.notas.push("Lâmina de Raios Nv 9: Crítico Aprimorado neste efeito, cumulativo com Domínio do Raio (LB p. 109–110).");
      break;
    case "barreira": // LB p. 97-98 (Ninpou/Doton/Fuuton/Suiton)
      if (nivel >= 6) e.notas.push("Barreira Nv 6: redoma semiesférica sem aberturas; pode enjaular inimigos (ação padrão, CD −2) (LB p. 97–98).");
      if (nivel >= 9) e.notas.push("Barreira Nv 9: Dureza +2 (já na dureza do card) (LB p. 97–98).");
      break;
    case "repelir": // GAS p. 50-51
      if (nivel >= 7) { e.usosSeguintesLivres = true;
        e.custoMetadeSeguintes = true;
        e.notas.push("Repelir Nv 7: após o primeiro uso, os seguintes até o início do próximo turno são ação livre com metade do custo e sem teste de Concentração por inimigo adjacente (GAS p. 50–51)."); }
      break;
  }
  return e;
}

/** Derrubar Agressivo (LB p. 70) + Arremessar (GAS p. 31-32). */
export function planoDerrubarAgressivoArremessar({ cc = 0, forca = 0,
  derrubarAgressivo = false, arremessar = false } = {}) {
  const f = Math.max(0, Math.floor(finitoOu(forca)));
  return { derrubarAgressivo: !!derrubarAgressivo,
    arremessar: !!arremessar,
    difVigor: derrubarAgressivo ? 2 + Math.floor(finitoOu(cc)) : null,
    distanciaMax: arremessar ? Math.min(10, f) : 0,
    danoColisao: arremessar ? Math.min(10, f) : 0,
    arremessoSoSeFalharVigor: !!(derrubarAgressivo && arremessar),
    notas: [
      ...(derrubarAgressivo ? [`Derrubar Agressivo (LB p. 70): causa dano e derruba; alvo testa Vigor Dif ${2 + Math.floor(finitoOu(cc))} (2+CC) para ficar de pé.`] : []),
      ...(arremessar ? [`Arremessar (GAS p. 31–32): até ${Math.min(10, f)} m (1 m/Força, máx. 10); colisão lateral dano fixo ${Math.min(10, f)} (Força, máx. 10); para cima cai no fim do turno; outro alvo atingido defende contra o total original e, se falhar, ambos sofrem a colisão dividida por 2.`] : []),
      ...(derrubarAgressivo && arremessar ? ["Juntos: o alvo só é arremessado se falhar no Vigor do Derrubar Agressivo (LB p. 70)."] : [])
    ] };
}

/** Hiraishin: Ni no Dan (LB p. 246-247). Custo não consta. */
export function planoHiraishinNiNoDan({ inteligencia = 0,
  saqueRapido = false, pontoCego = false, deusDoTrovao = false,
  forma = "kunai" } = {}) {
  const avisos = [];
  if (!deusDoTrovao) avisos.push("Ni no Dan exige Deus do Trovão (LB p. 246–247).");
  if (finitoOu(inteligencia) < 16) avisos.push("Ni no Dan exige Inteligência 16 (LB p. 246–247).");
  if (!saqueRapido) avisos.push("Ni no Dan exige Saque Rápido (LB p. 246–247).");
  if (!pontoCego) avisos.push("Ni no Dan exige Ponto Cego (LB p. 246–247).");
  const notas = ["Custo de chakra do Ni no Dan não consta no texto (LB p. 246–247) — mesa confere; o sistema não debita valor inventado."];
  if (forma === "marcado") notas.push("Oponente marcado: teleportar para a marca e atacar — alvo automaticamente fintado, sem testes (LB p. 246–247).");
  else if (forma === "reaparecer") notas.push("Reaparecer: após Desaparecer, reação p/ voltar às costas do oponente e usar a ação padrão como oponente marcado; não conta no limite de deslocamento (LB p. 246–247).");
  else notas.push("Kunai arremessada: ação parcial de Finta (CD contra a defesa); sucesso = teleporta e a ação padrão corporal/toque é sucesso automático (camuflagem ainda aplica) (LB p. 246–247).");
  return { ok: avisos.length === 0, avisos, custoChakra: null, notas };
}

/** Hiraishin: Dörai (LB p. 247): custo do jutsu ou tabela de tamanho. */
export function custoHiraishinDorai({ custoJutsuDefendido = null,
  tamanho = "" } = {}) {
  if (typeof custoJutsuDefendido === "number"
    && Number.isFinite(custoJutsuDefendido))
    return Math.max(0, Math.floor(custoJutsuDefendido));
  const tabela = { pequeno: 1, medio: 3, grande: 5, enorme: 7,
    imenso: 9, colossal: 11 };
  const t = textoTrim(tamanho).toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
  return Object.hasOwn(tabela, t) ? tabela[t] : null;
}

export function difResistenciaEfeito(efeito, nivelBruto, espirito = 0) {
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  const base = 9 + nivel + Math.ceil(Math.max(0, finitoOu(espirito)) / 2);
  const dif = efeito?.resistencia?.dif ?? "padrao";
  if (dif === "padrao-2") return base - 2;
  if (dif === "padrao-3") return base - 3;
  return base;
}

/**
 * Dif de resistência de Magen (LB p. 234): 9 + nível do poder +
 * ½ Inteligência (↑), com o bônus de Ilusão Profunda JÁ incluso
 * no 9 (pré-requisito do poder; exemplo p. 238: Int 12, Magen 6
 * → Dif 21). Somar +1 de novo duplicava. O +2 da aptidão é só
 * no Kai (planoKaiGenjutsu soma o +1 extra). Capanga +3: mesa.
 * `ilusaoProfunda` segue aceito p/ compatibilidade, sem somar.
 */
export function difResistenciaMagen(nivelBruto, inteligencia = 0,
  { ilusaoProfunda = false } = {}) {
  void ilusaoProfunda;
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  return 9 + nivel + Math.ceil(Math.max(0, finitoOu(inteligencia)) / 2);
}

/** Ilusão Fluida [meta] (LB p. 238): Dif usa Int do ALVO, só se
 * Int do usuário >= dobro do nível USADO de Magen (decisão
 * Ricardo 2026-12-24; pré-requisito de compra Int 12/Magen 6
 * fica no catálogo). Sem Int do alvo, dif null (assistido
 * honesto, nunca inventar). */
export function difMagenIlusaoFluida({ nivelUsado = 0,
  inteligencia = 0, inteligenciaAlvo = null } = {}) {
  // Uso (p. 238): só Int >= dobro do nível usado; Int 12/Magen 6
  // é pré-requisito de COMPRA (catálogo), não gate extra de uso.
  const aplicavel = finitoOu(inteligencia) >= 2 * finitoOu(nivelUsado);
  if (!aplicavel) return { aplicavel: false, dif: null };
  if (inteligenciaAlvo === null || inteligenciaAlvo === undefined
    || !Number.isFinite(Number(inteligenciaAlvo)))
    return { aplicavel: true, dif: null };
  return { aplicavel: true,
    dif: difResistenciaMagen(nivelUsado, Number(inteligenciaAlvo)) };
}

/** Regras especiais das armas revisadas (GAS p. 61-65), executor:
 * Espada de Duas Lâminas +5 com Ambidestria (p. 62); Martelo de
 * Guerra ignora 2 de dureza de objetos/corpos (p. 65); Cimitarra
 * crítico Sangrando 1 por 3 de dano base (p. 61). */
export function regraEspecialArmaGas(armaId, { ambidestria = false } = {}) {
  const arma = armaTabelaPorId(textoTrim(armaId));
  if (!arma) return null;
  return { armaId: arma.id,
    danoArma: arma.id === "espadaDuasLaminas" && ambidestria ? 5 : arma.danoArma,
    // Martelo ignora 2 (objetos/corpos); Yari ignora 1 de corpo,
    // não somável com outras formas (GAS p.65, 68) — maior vale.
    ignoraDureza: arma.id === "marteloGuerra" ? 2 : arma.id === "yari" ? 1 : 0,
    sangrandoDivisor: arma.id === "cimitarra" ? 3 : 4,
    // GAS onda 2 — números fechados das armas revisadas (p.61-68).
    ataqueBrutalDano: arma.id === "machado" ? 2 : 0,
    bonusBloqueio: arma.id === "nunchaku" ? 1 : 0,
    escalada: arma.id === "tekkoKagi" ? 1 : 0,
    naoDesarmavel: arma.id === "tekkoKagi",
    arremessarBonusMetros: arma.id === "otsuchi" ? 6 : 0,
    arremessarTetoMetros: arma.id === "otsuchi" ? 16 : null };
}

/** Regras especiais de arma LB p.130–135 (texto → dado do executor). */
export function regraEspecialArmaLb(armaId, { ambidestria = false } = {}) {
  const id = textoTrim(armaId) === "bastao" ? "bastaoD" : textoTrim(armaId);
  const arma = armaTabelaPorId(id);
  if (!arma && id !== "manopla") return null;
  return { armaId: id, fonte: "LB p. 130–135",
    desarmarSemPenalidade: (arma?.manobrasSemPenalidade ?? []).includes("desarmar"),
    agarrarSemPenalidade: (arma?.manobrasSemPenalidade ?? []).includes("agarrar"),
    penalidadeBloquearDesarmado: id === "foice" ? -1 : 0,
    penalidadeDesarmarContraUsuario: id === "aianNakkuru" ? -2 : 0,
    bonusArremesso: id === "aianNakkuru" ? 1 : 0,
    alcanceCC: id === "chicote" || id === "correnteCravos" ? 4 : null,
    arremessoComCCForca: id === "lanca",
    fuutonSemSelos: id === "lequeGigante",
    potencializarFuutonGratis: id === "lequeGigante",
    bloqueioSemFerimento: id === "manopla",
    bonusDuplaSemAmbidestria: id === "bastaoD" && !ambidestria ? 2 : 0,
    notas: [id === "foice" ? "Bloquear desarmado contra Foice: −1 CC (LB p. 131)." : "",
      id === "aianNakkuru" ? "Desarmar contra usuário de Aian Nakkuru: −2; arremesso +1 (LB p. 130)." : "",
      id === "lequeGigante" ? "Leque Gigante: Fuuton sem selos, Potencializar grátis p/ Fuuton (LB p. 132; GAS p. 64–65)." : "",
      id === "manopla" ? "Manopla: bloqueio sem ferimento (LB p. 133)." : "",
      id === "bastaoD" && !ambidestria ? "Bastão dupla sem Ambidestria: +2 (LB p. 130)." : "",
      id === "lanca" ? "Lança arremessada usa CC/Força (LB p. 132)." : ""].filter(Boolean) };
}

/**
 * Dureza comum de um poder comum (LB p. 91): nível + Espírito ÷ 2,
 * + durezaAdicional (Doton +2).
 */
export function durezaPoderComum(poderId, nivelBruto, espirito = 0) {
  const p = poderComumPorId(poderId);
  const nivel = Math.max(0, Math.min(10, Math.floor(finitoOu(nivelBruto))));
  return nivel + Math.ceil(Math.max(0, finitoOu(espirito)) / 2) + (p?.durezaAdicional ?? 0);
}
/** Dureza do efeito (fonte única): Prisão de Água metade (LB p.112),
 * Barreira Nv9 +2 (LB p.97-98), Nuvem Nv10 +3 (LB p.97). */
export function durezaEfeitoComum(efeitoId, poderId, nivel, espirito = 0) {
  const base = durezaPoderComum(poderId, nivel, espirito);
  if (efeitoId === "prisaoDeAgua") return Math.ceil(base / 2);
  if (efeitoId === "barreira" && finitoOu(nivel) >= 9) return base + 2;
  if (efeitoId === "nuvem" && finitoOu(nivel) >= 10) return base + 3;
  return base;
}

/**
 * Taxa de cura do Iryou Ninjutsu (LB p. 120): nível do poder + metade
 * da perícia Medicina (arred. p/ cima), +1 Perito: Medicina, +1
 * Perícia Inata: Medicina. Em si mesmo: metade (superado com nível 4+).
 */
export function curaIryou(nivelBruto, medicina = 0, { perito = false, periciaInata = false, emSiMesmo = false } = {}) {
  const nivel = finitoOu(nivelBruto);
  let valor = nivel + Math.ceil(finitoOu(medicina) / 2) + (perito ? 1 : 0) + (periciaInata ? 1 : 0);
  // Metade em si p/ cima (divisões p/ cima, LB p.26-27).
  if (emSiMesmo && nivel < 4) valor = Math.ceil(valor / 2);
  return valor;
}

/**
 * Custo do In'yu Shoumetsu (LB p. 121): 1 de chakra por 2 de
 * Vitalidade curada.
 */
export function custoInyuShoumetsu(vitalidadeCurada) {
  return Math.ceil(vitalidadeCurada / 2);
}


/**
 * LB p. 27–28 e p. 31 (Tabela de Evolução).
 * Por NC: +6 Atributos, +4 Perícias, +2 Poderes. Exceção: NC 20 tem
 * +6 em Poderes (34 → 40).
 * DIVERGÊNCIA INTERNA DO LIVRO (TODO — confirmar com o mestre):
 * a tabela da p. 28 lista Jounin no NC 12 e Sannin/Kage no NC 20,
 * enquanto a Tabela de Evolução da p. 31 lista Jounin no NC 13 e
 * Sannin/Kage no NC 19. Os PONTOS abaixo seguem a p. 31 (mais
 * detalhada); as patentes seguem a p. 31, com Sannin/Kage em 19–20.
 */
export const NIVEL_CAMPANHA = Object.freeze([ // onda 199: fonte única congelada
  { nc: 4, atributos: 12, pericias: 8, poderes: 4, atributoMinimo: 0 },
  { nc: 5, atributos: 18, pericias: 12, poderes: 6, atributoMinimo: 1 },
  { nc: 6, atributos: 24, pericias: 16, poderes: 8, atributoMinimo: 1 },
  { nc: 7, atributos: 30, pericias: 20, poderes: 10, atributoMinimo: 2 },
  { nc: 8, atributos: 36, pericias: 24, poderes: 12, atributoMinimo: 2 },
  { nc: 9, atributos: 42, pericias: 28, poderes: 14, atributoMinimo: 3 },
  { nc: 10, atributos: 48, pericias: 32, poderes: 16, atributoMinimo: 3 },
  { nc: 11, atributos: 54, pericias: 36, poderes: 18, atributoMinimo: 4 },
  { nc: 12, atributos: 60, pericias: 40, poderes: 20, atributoMinimo: 4 },
  { nc: 13, atributos: 66, pericias: 44, poderes: 22, atributoMinimo: 5 },
  { nc: 14, atributos: 72, pericias: 48, poderes: 24, atributoMinimo: 5 },
  { nc: 15, atributos: 78, pericias: 52, poderes: 26, atributoMinimo: 6 },
  { nc: 16, atributos: 84, pericias: 56, poderes: 28, atributoMinimo: 6 },
  { nc: 17, atributos: 90, pericias: 60, poderes: 30, atributoMinimo: 7 },
  { nc: 18, atributos: 96, pericias: 64, poderes: 32, atributoMinimo: 7 },
  { nc: 19, atributos: 102, pericias: 68, poderes: 34, atributoMinimo: 8 },
  { nc: 20, atributos: 108, pericias: 72, poderes: 40, atributoMinimo: 8 }
].map(Object.freeze));

/** LB p. 27–28 (patentes) — ver divergência anotada em NIVEL_CAMPANHA. */
export const PATENTES = Object.freeze([
  { nc: 4, nome: "Estudante da Academia / Genin" },
  { nc: 8, nome: "Chuunin" },
  { nc: 10, nome: "Jounin Especial (Tokubetsu Jounin)" },
  { nc: 13, nome: "Jounin" },
  { nc: 16, nome: "Jounin Elite" },
  { nc: 19, nome: "Sannin / Kage" }
].map(Object.freeze));

/** LB p. 27. Limite de Máximo Atributo = NC. */
export function maxAtributo(nc) { return ncInteiro(nc); }

/** LB p. 27. Limite de Poder/Perícia = metade do NC, arredondado p/ baixo.
 *  Aplica-se a Poderes, Perícias e Atributos Sociais. Única exceção à
 *  regra geral de arredondar para cima (LB p. 27). */
export function limitePoderPericia(nc) { return Math.floor(ncInteiro(nc) / 2); }

/** Pontos totais da Tabela de Evolução (LB p. 31) para um NC. */
/**
 * Pontos de Poder por NC, com a regra opcional de 3 ou 4 PP/NC
 * (GAS p. 88–89: 3 PP/NC — NC 4 = 6, +3 por NC, NC 19→20 = +9,
 * NC 20 = 60; planilha, aba CONFIGURAÇÕES: 4 PP/NC — NC 4 = 8,
 * NC 20 = 80). O padrão do sistema é 2 PP/NC (LB p. 31):
 * NC 4 = 4, +2 por NC, NC 19→20 = +6, NC 20 = 40.
 * @param {number} nc Nível de Campanha.
 * @param {number} ppPorNC 2 (padrão), 3 ou 4.
 * @returns {number} Pontos de poder totais.
 */
export function poderesPorNC(ncBruto, ppPorNC = 2) {
  const nc = ncInteiro(ncBruto);
  const pp = ppPorNCValido(ppPorNC);
  if (nc < 4) return pp * 2;
  if (nc <= 19) return pp * (nc - 2);
  return pp * nc;
}

/** v1.9.0 — `pontosPorNC()` agora devolve SEMPRE UMA CÓPIA da linha
 * (antes devolvia a linha compartilhada de `NIVEL_CAMPANHA`; a v1.6.0
 * documentou o bug que isso causava — decisão J15 — e o `ppPorNC`
 * novo torna a cópia obrigatória, porque os pontos de poder variam
 * com a regra opcional de 3/4 PP por NC). */
export function pontosPorNC(ncBruto, ppPorNC = 2) {
  const nc = ncInteiro(ncBruto);
  const linha = NIVEL_CAMPANHA.find((l) => l.nc === nc);
  if (linha) return { ...linha, poderes: poderesPorNC(nc, ppPorNC) };
  if (nc < 4) return { ...NIVEL_CAMPANHA[0], nc, poderes: poderesPorNC(nc, ppPorNC) };
  if (nc > 20) {
    // LB p. 32: progressão infinita somando +6/+4/+2 por NC além do 20.
    const extra = nc - 20;
    const base = NIVEL_CAMPANHA[NIVEL_CAMPANHA.length - 1];
    return { nc, atributos: base.atributos + 6 * extra, pericias: base.pericias + 4 * extra, poderes: poderesPorNC(nc, ppPorNC), atributoMinimo: 8 + Math.floor((nc - 19) / 2) };
  }
  return { ...NIVEL_CAMPANHA[0], nc, poderes: poderesPorNC(nc, ppPorNC) };
}

/** LB p. 31. Atributo mínimo: 0 no NC 4, +1 a cada NC ímpar. */
export function atributoMinimoPorNC(nc) { return pontosPorNC(nc).atributoMinimo; }

/** Patente (nome) correspondente ao NC — maior patente com nc <= NC dado. */
export function patentePorNC(ncBruto) {
  const nc = ncInteiro(ncBruto);
  let nome = PATENTES[0].nome;
  for (const p of PATENTES) if (nc >= p.nc) nome = p.nome;
  return nome;
}

/**
 * v1.5.0 — Shinobi (criação e evolução).
 * LB p. 18–25 (passo a passo da criação), p. 27–32 (NC, limites,
 * evolução e EXP), p. 53–55 (sociais), p. 126 (Ryos iniciais).
 */


/**
 * LB p. 126. Dinheiro inicial por patente (o NC da patente é o da
 * tabela PATENTES). Estudante da Academia usa o valor de Genin.
 */
export const RYOS_INICIAIS = Object.freeze([
  { nc: 4, patente: "Estudante da Academia / Genin", ryos: 100 },
  { nc: 8, patente: "Chuunin", ryos: 1000 },
  { nc: 10, patente: "Jounin Especial (Tokubetsu Jounin)", ryos: 5000 },
  { nc: 13, patente: "Jounin", ryos: 13000 },
  { nc: 16, patente: "Jounin Elite", ryos: 36000 },
  { nc: 19, patente: "Sannin / Kage", ryos: 88000 }
].map(Object.freeze));

/** LB p. 126. Ryos iniciais do nível shinobi correspondente ao NC. */
export function ryosIniciaisPorNC(ncBruto) {
  const nc = ncInteiro(ncBruto);
  let ryos = RYOS_INICIAIS[0].ryos;
  for (const r of RYOS_INICIAIS) if (nc >= r.nc) ryos = r.ryos;
  return ryos;
}

/**
 * LB p. 31–32. Pontos sociais totais: 2 no NC 4; a partir do NC 7,
 * +2 a cada NC ímpar em que o atributo mínimo sobe.
 */
export function pontosSociaisPorNC(ncBruto) {
  const nc = ncInteiro(ncBruto);
  // Onda 142: forma fechada do mesmo laço (+2 por NC ímpar ≥ 7) —
  // NC gigante não trava; valor pós-20 inalterado (não decidido).
  return nc < 7 ? 2 : 2 + 2 * (Math.floor((nc - 7) / 2) + 1);
}

/**
 * LB p. 35. Bases de combate: cada base em [1, 5] e a soma das 4
 * bases é sempre 12 (mover até 2 pontos entre as bases).
 * @param {{cc:number, cd:number, esq:number, lm:number}} bases
 * @returns {{soma:number, ok:boolean, avisos:string[]}}
 */
export function validarBasesCombate(bases) {
  const avisos = [];
  const ids = ["cc", "cd", "esq", "lm"];
  // Onda 100: base é inteira — fracionária faz floor (2,5+3,5 somava
  // 12 calada), string numérica converte (soma concatenava), NaN = 0.
  // Onda 244: cada campo lido uma vez — getter mutável gerava
  // aviso de uma leitura e soma de outra.
  const valores = ids.map((id) =>
    Math.floor(finitoOu(lerSeguro(bases, id) ?? 3, 0))); // onda 229
  ids.forEach((id, i) => {
    const base = valores[i];
    if (base < 1 || base > 5) avisos.push(`Base de ${id.toUpperCase()} = ${base}: cada base fica entre 1 e 5 (LB p. 35).`);
  });
  const soma = valores.reduce((s, v) => s + v, 0);
  if (soma !== 12) avisos.push(`Soma das bases de combate = ${soma}: a soma das 4 bases é sempre 12 (LB p. 35).`);
  return { soma, ok: avisos.length === 0, avisos };
}

/**
 * LB p. 27. Atributo mínimo: gastar nos atributos de nível mais
 * baixo primeiro, até que TODOS estejam no mínimo, e só depois
 * distribuir o restante livremente.
 * @param {{[id:string]:number}} valores Valores dos 7 atributos.
 * @param {number} minimo Atributo mínimo do NC.
 * @returns {{ok:boolean, abaixo:string[], aviso:string}}
 */
export function validarAtributoMinimo(valores, minimoBruto) {
  // Onda 100: confere os 7 atributos — ausente/NaN conta 0 (parcial
  // passava calado na criação/evolução); chave extra não conta.
  const minimo = Math.max(0, Math.floor(finitoOu(minimoBruto, 0)));
  // Onda 121: atributo é inteiro — 2,9 não cumpre mínimo 3.
  // Onda 244: idem — uma leitura por atributo (abaixo/acima da
  // mesma leitura).
  const lidos = ATRIBUTOS.map((a) => ({ id: a.id,
    valor: Math.floor(finitoOu(lerSeguro(valores, a.id), 0)) })); // onda 229
  const abaixo = lidos.filter((a) => a.valor < minimo).map((a) => a.id);
  const acima = lidos.some((a) => a.valor > minimo);
  return {
    ok: abaixo.length === 0,
    abaixo,
    aviso: abaixo.length > 0
      ? `Atributo mínimo ${minimo} (LB p. 27): ${abaixo.join(", ").toUpperCase()} abaixo do mínimo${acima ? " — gaste nos atributos de nível mais baixo primeiro, antes de distribuir o restante" : ""}.`
      : ""
  };
}

/**
 * LB p. 31–32. Pontos ganhos ao evoluir de um NC para outro (diferença
 * da Tabela de Evolução). Por NC: +6 Atributos, +4 Perícias, +2
 * Poderes — exceção: do NC 19 para o NC 20, Poderes +6 (34 → 40).
 * Sociais: +2 a cada NC ímpar ≥ 7 cruzado (LB p. 31–32).
 * @returns {{atributos:number, pericias:number, poderes:number, sociais:number, ncAntigo:number, ncNovo:number}}
 */
export function pontosEvolucao(ncAntigoBruto, ncNovoBruto, ppPorNC = 2) {
  const ncAntigo = ncInteiro(ncAntigoBruto);
  const ncNovo = ncInteiro(ncNovoBruto);
  const vazio = { atributos: 0, pericias: 0, poderes: 0, sociais: 0, ncAntigo, ncNovo };
  if (!ncNovo || ncNovo <= ncAntigo) return vazio;
  const de = pontosPorNC(ncAntigo, ppPorNC);
  const para = pontosPorNC(ncNovo, ppPorNC);
  return {
    atributos: para.atributos - de.atributos,
    pericias: para.pericias - de.pericias,
    poderes: para.poderes - de.poderes,
    sociais: pontosSociaisPorNC(ncNovo) - pontosSociaisPorNC(ncAntigo),
    ncAntigo,
    ncNovo
  };
}

/** LB p. 254–255. Ações por turno: 1 Padrão + 1 Movimento +
 * 1 Parcial + Livres/Reações, OU 1 Completa (Padrão+Movimento) +
 * 1 Parcial. Fonte viva: GRUPOS_ACAO (HUD); ACOES_TURNO morto
 * removido na onda 83 (ninguém lia; docs citavam como fonte). */

/** LB p. 261–268. Manobras — catálogo (nomes e ações; as regras
 *  completas vivem em MANOBRAS_DETALHES, com fonte livro+página). */
export const MANOBRAS = {
  comuns: [
    { nome: "Ataque Furtivo", acao: "Padrão" },
    { nome: "Ataque Oportuno", acao: "Livre (1/rodada)" },
    { nome: "Atrasar Iniciativa", acao: "Livre" },
    { nome: "Deslocamento", acao: "Movimento" },
    { nome: "Disparar", acao: "Padrão" },
    { nome: "Fintar", acao: "Padrão" },
    { nome: "Flanquear", acao: "—" },
    { nome: "Golpe de Misericórdia", acao: "Completa" },
    { nome: "Golpear", acao: "Padrão" },
    { nome: "Investida", acao: "Completa" },
    { nome: "Lançar Projétil", acao: "Padrão" },
    { nome: "Lutar na Defensiva", acao: "—" },
    { nome: "Defesa Total", acao: "Padrão" },
    { nome: "Passo Seguro", acao: "Movimento (1 m, máx. 1/rodada)" },
    { nome: "Preparar", acao: "Padrão" },
    { nome: "Sacar Arma ou Objeto", acao: "Parcial" },
    { nome: "Recuar", acao: "Completa" }
  ],
  previsao: [
    { nome: "Antecipar", acao: "Reação (teste resistido de LM)" },
    { nome: "Evadir", acao: "Movimento" },
    { nome: "Anular Técnica", acao: "Padrão" },
    { nome: "Superar Técnica", acao: "Movimento (após Anular)" },
    { nome: "Defender com Técnica", acao: "Parcial / Movimento / Padrão" },
    { nome: "Ajudar Aliado", acao: "Padrão" }
  ],
  especiais: [
    { nome: "Agarrar", acao: "Padrão (teste de CC −2)" },
    { nome: "Atropelar", acao: "Padrão (com Investida)" },
    { nome: "Derrubar", acao: "Padrão (teste de CC −2)" },
    { nome: "Desarmar", acao: "Padrão (teste de CC −2)" },
    { nome: "Empurrar", acao: "Padrão (teste de CC −2)" }
  ]
};

/* =========================================================================
 * MANOBRAS — AVALIAR / AUXILIAR + CRIAR ARMA / KOUSEN (v1.4.0) E
 * MANOBRAS DE COMBATE RESTANTES (v2.6.0)
 * -------------------------------------------------------------------------
 * Manobras com regras completas (teste, Dif, ação, efeito) — o catálogo
 * do LB p. 261–268 está completo a partir da v2.6.0 (28 entradas novas:
 * comuns, previsões e especiais; as 8 da v1.4.0 não foram refeitas).
 * "Auxiliar Aliado" (GAS p. 86, benefício do Auxiliador Especialista)
 * é a mesma manobra que "Ajudar Aliado" (GAS p. 87; LB p. 267) — o
 * livro usa os dois nomes para a mesma manobra de previsão.
 * ========================================================================= */

/**
 * v1.4.0. Catálogo das manobras implementadas.
 * `acaoBase`: ação sem as aptidões ligadas. `teste`: como rolar.
 * `dif`: Dif fixa (null = sem Dif no livro — o mestre compara/decide).
 */
export const MANOBRAS_DETALHES = [
  { id: "avaliar", nome: "Avaliar", fonte: "GAS p. 86",
    acaoBase: "Padrão", teste: "Percepção ou Inteligência", dif: 18,
    efeito: "Teste de Percepção ou Inteligência Dif 18. Sucesso: quando o turno do alvo terminar, o mestre informa o nível de poder do alvo (o NC, ou a precisão de um atributo/perícia/nível de poder, conforme o que o alvo fez no turno). Se sofrer dano ou condição que distraia antes do alvo agir, teste de Concentração para não perder a avaliação (a Dif do teste de Concentração não consta no livro — o mestre decide). Com Avaliador do Perigo: ação de movimento e +2 de precisão; com ação padrão, a informação vem imediatamente.",
    todo: "" },
  { id: "auxiliarAliado", nome: "Auxiliar Aliado (Ajudar Aliado)", fonte: "GAS p. 86–87; LB p. 267",
    acaoBase: "Padrão", teste: "LM ou Esquiva (2d8 + Esquiva)", dif: null,
    efeito: "Teste de LM ou Esquiva (2d8 + precisão de Esquiva — não a Reação de Esquiva). Ajuda um aliado de outra forma não descrita pelas outras manobras (ex.: segurá-lo caso seja derrubado, ou jogar-se na frente dele para receber o ataque). Gasta também as outras ações que a intenção pedir (ex.: ação de movimento para correr até o aliado). Com Auxiliador Especialista: a manobra custa ação de movimento (além da necessária). Vale como Esquiva para a Esquiva de Risco (GAS p. 25). A Dif do teste não consta no livro — o mestre compara/decide.",
    todo: "" },
  { id: "prestarAjuda", nome: "Prestar Ajuda", fonte: "LB p. 36–37",
    acaoBase: "Movimento", teste: "A mesma do teste ajudado", dif: null,
    efeito: "O ajudante faz o mesmo teste do líder (normalmente quem tem a maior precisão é o líder), contra a mesma Dif −2. Sucesso: +1 no resultado do líder, +1 adicional a cada 4 pontos acima da Dif. Com Auxiliador Especialista: testa contra a mesma Dif −5. Ação: movimento, pela regra geral 'AÇÃO REQUERIDA' (LB p. 36) — perícia de suporte ao aliado; o texto da ação (LB p. 37) não fixa a ação, e o mestre define conforme a tarefa. Nem toda tarefa aceita ajuda (ex.: não dá para ajudar a ser mais silencioso em Furtividade) e o mestre limita o nº de ajudantes.",
    todo: "" },
  { id: "desarmeDistancia", nome: "Desarme à Distância", fonte: "GAS p. 32",
    acaoBase: "Padrão", teste: "CD", dif: null,
    efeito: "Pré-requisitos: CD 11, Inteligência 3. Com arma de Arremesso ou de Disparo, realiza a manobra Desarmar à distância, sem penalidade, com um ataque à distância (CD contra Dif 9 + ESQ do alvo). O ataque não causa dano e não recebe benefício de nenhuma outra aptidão de manobra que afete Desarmar. O item cai a 3 m + 1 m por 4 pontos de diferença entre o teste de acerto e a defesa (LB p. 268). Com Disparos Sujos (GAS p. 13–15): pode causar o dano do disparo em grau 1, se o disparo for bem-sucedido. Nível 2 (CD 17, Inteligência 7): passa a causar dano ao desarmar — igual a um ataque à distância normal da arma, com −1 no grau de dano (mínimo 1); num acerto crítico, a arma é arremessada para longe do portador, na direção oposta do ataque, por ½ da Destreza do atacante.",
    todo: "" },
  { id: "flechadaJoelho", nome: "Flechada no Joelho", fonte: "GAS p. 33",
    acaoBase: "Padrão", teste: "CD", dif: null,
    efeito: "Pré-requisitos: CD 11, Inteligência 3. Com arma de Arremesso ou de Disparo, realiza a manobra Derrubar à distância, sem penalidade, com um ataque à distância (CD contra Dif 9 + ESQ do alvo). O ataque não causa dano e não recebe benefício de nenhuma outra aptidão de manobra que afete Derrubar. No acerto, o alvo fica Caído. Nível 2 (CD 17, Inteligência 7): passa a causar dano ao derrubar — igual a um ataque à distância normal da arma, com −1 no grau de dano (mínimo 1).",
    todo: "" },
  { id: "amarrar", nome: "Amarrar (Kousen)", fonte: "LB p. 132",
    acaoBase: "Padrão", teste: "— (sem teste)", dif: null,
    efeito: "Só contra alvo desprevenido ou indefeso; também contra alvos fintados, se tiver Des 12. Arremessa 6 projéteis amarrados com kousen (3 em cada mão) e os puxa para que se enrolem no corpo do alvo, que fica Impedido (a condição desprevenido/indefeso é mantida). Manter o alvo preso requer concentração e só é possível contra um único alvo. Escapar das amarras é uma ação padrão e não requer testes; opcionalmente, a vítima pode tentar se livrar com uma ação de movimento e um teste de Força ou Escapar Dif 17. Com Fuuma Shuriken Kousen: cada manobra pode ser feita arremessando uma única Fuuma Shuriken. A ação não consta no texto da manobra (LB p. 132) — usa-se Padrão, como Lançar Projétil (LB p. 264), por ser um ataque com projéteis. Não há teste na manobra: o alvo não pode se defender (desprevenido/indefeso). Imobilização com Kousen (GAS p. 34): com a aptidão Imobilização e sem o benefício do Utilitarista Rápido, pode substituir Força por Destreza.",
    todo: "" },
  { id: "puxarProjetil", nome: "Puxar Projétil (Kousen)", fonte: "LB p. 132",
    acaoBase: "— (na mesma ação do arremesso)", teste: "CD −2", dif: null,
    efeito: "Ao arremessar uma kunai ou shuriken com kousen amarrado, caso erre o ataque, pode usar o kousen para puxar o projétil de volta para si (para apanhar a arma) ou puxá-lo na direção do inimigo, para atacá-lo novamente na mesma ação. O segundo ataque recebe −2 de penalidade de precisão (CD contra Dif 9 + ESQ do alvo). Com Fuuma Shuriken Kousen: vale também com Fuuma Shurikens. O dano de arma do projétil vem da Tabela de Armas (LB p. 137–138), na base (TABELA_ARMAS).",
    todo: "" },
  { id: "criarArma", nome: "Criar Arma (efeito Ninpou)", fonte: "LB p. 95–96",
    acaoBase: "Parcial", teste: "— (sem teste)", dif: null,
    efeito: "Efeito de nível 2 de Ninpou, Doton e Suiton. Ação Parcial; alcance Pessoal; custo 1 de chakra (criação); sem selos de mão. Cria uma arma simples ou marcial leve, longa, mediana ou de arremesso — exceto Kage Fushä, Lâmina Reta e Leque Gigante — com o mesmo dano da versão comum (Tabela de Armas, LB p. 137), para personagens de tamanho médio ou menor. Um uso cria armas ou munições suficientes para preencher um compartimento. É preciso cumprir os pré-requisitos de atributo e saber usar a arma criada (Usar Arma) para usá-la sem penalidades. Armas sólidas e rígidas têm duração permanente; as não-sólidas, sustentada, e se desfazem caso deixem a mão do usuário. As armas criadas recebem as vantagens e fraquezas do elemento usado, inclusive a dureza adicional (mas não o bônus de dano do elemento). Permitem usar a reação de Bloqueio contra técnicas/efeitos do tipo projétil (como Canhão e Flechas), mas podem ser bloqueadas normalmente. Nível 6: cria armas pesadas e para personagens de tamanho acima de médio. Armas de fogo só com Criar Arma Nv 6 e a aptidão Usar Pólvora (GAS p. 57–58). Fuuma Shuriken (arma especial) só com a aptidão Fuuma Shuriken Criadas (GAS p. 26).",
    todo: "" },
  // --- v2.6.0 — Manobras de combate restantes (LB p. 261–268; revisão
  // Disparar GAS p. 86, Evadir GAS p. 87) — catálogo completo. ---
  { id: "ataqueOportuno", nome: "Ataque Oportuno", fonte: "LB p. 261",
    acaoBase: "Livre (1/rodada)", teste: "CC", dif: null,
    efeito: "Ataque corporal como ação livre, 1 por rodada, que interrompe a fuga do inimigo (o inimigo sofre o ataque antes de se afastar). Sem manobras especiais e sem aptidões de manobra no ataque oportuno. Só se sofre ataque oportuno ao fugir do corpo a corpo — não ao teletransportar, ao ser movido contra a vontade, ou se o inimigo estiver caído, paralisado ou incapaz de atacar. Defesa contra ele: só reações básicas (Esquiva, Antecipar, Bloqueio); aliados não podem intervir. Evita-se com Passo Seguro, Recuar ou Acrobacia (só contra a fuga do corpo a corpo).",
    todo: "O ataque oportuno é a reação ao movimento do inimigo — o mestre decide quando ele acontece; o HUD só registra o ataque (1/rodada) e não detecta a fuga sozinho." },
  { id: "ataqueFurtivo", nome: "Ataque Furtivo", fonte: "LB p. 261",
    acaoBase: "Padrão", teste: "CC ou CD", dif: null,
    efeito: "Pré-requisito: teste de Furtividade bem-sucedido — o alvo é considerado Desprevenido (defesa debilitada −3, perde qualquer bônus de Esquiva; LB p. 259). O ataque é um ataque comum (corporal ou à distância) contra o alvo desprevenido. No fim do turno do atacante, o inimigo faz um teste de Prontidão contra a Furtividade do atacante (reação) para tentar encontrar sua posição.",
    todo: "" },
  { id: "atrasarIniciativa", nome: "Atrasar Iniciativa", fonte: "LB p. 262",
    acaoBase: "Livre", teste: "— (sem teste)", dif: null,
    efeito: "Reduz voluntariamente o valor da sua iniciativa para qualquer valor até o mínimo de −10 − nível da iniciativa (ex.: iniciativa 5 → mínimo −15). A iniciativa reduzida vale pelo resto da rodada (ou até nova redução).",
    todo: "" },
  { id: "deslocamento", nome: "Deslocamento", fonte: "LB p. 262",
    acaoBase: "Movimento", teste: "— (sem teste)", dif: null,
    efeito: "Desloca-se até 10 m + Agilidade ÷ 2 (arredondado para cima) por ação de movimento. Nadar e escalar: ¼ do deslocamento; rastejar: ½. Máximo de 1 deslocamento por rodada. Se já usou a ação de movimento para se deslocar, não pode fazer Passo Seguro no mesmo turno (e vice-versa).",
    todo: "" },
  { id: "disparar", nome: "Disparar", fonte: "LB p. 262; GAS p. 86 (revisão *)",
    acaoBase: "Padrão", teste: "CD", dif: null,
    efeito: "Ataque à distância com arma de longo alcance (arco, besta) — teste de CD contra Dif 9 + ESQ do alvo. −3 de precisão quando há um inimigo em combate próximo (1 m) — ou, opcionalmente, o Teste de Combate Próximo (Concentração, LB p. 40; v2.3.0). Recarga: arco não consome ação; besta leve ação de movimento e pesada ação padrão (LB p. 130; GAS p. 59–60), Saque Rápido reduz. Revisão do Guia (GAS p. 86): também pode atacar além do alcance padrão, com −2 de precisão por incremento de 50% do alcance (ex.: arma de 10 m — 15 m com −2, 20 m com −4). O alcance da arma vem da Tabela de Armas (LB p. 137–138), na base (TABELA_ARMAS). Armas de fogo usam o disparo de Armas de Fogo (v1.2.0), não este botão.",
    todo: "A recarga é manual — o jogador registra a ação; o alcance vem da Tabela de Armas, na base (v2.9.0)." },
  { id: "fintar", nome: "Fintar", fonte: "LB p. 263",
    acaoBase: "Padrão", teste: "Agilidade contra Prontidão", dif: null,
    efeito: "Teste de Agilidade contra a Prontidão do alvo (teste resistido — Dif 9 + Prontidão do alvo). Sucesso: o alvo fica Fintado — −2 de precisão na defesa dele contra o próximo ataque corporal ou técnica de toque, até o fim do próximo turno de quem fintou. Pode conceder a finta a um aliado (o aliado recebe o benefício). Só 1 finta por rodada por jogador, contra 1 inimigo.",
    todo: "" },
  { id: "flanquear", nome: "Flanquear", fonte: "LB p. 263",
    acaoBase: "— (posição)", teste: "— (sem teste)", dif: null,
    efeito: "Não é uma ação — é uma posição. Dois atacantes em lados opostos do alvo, posicionados antes do ataque: o alvo recebe −1 de precisão na defesa contra os ataques corporais (CC) do par que flanqueia. Um terceiro atacante não ganha o benefício (precisaria de um quarto flanqueando com ele). Não vale à distância. O alvo flanqueado sofre a condição defesa debilitada (LB p. 259).",
    todo: "A posição de flanqueio é detectada pelo HUD a partir dos tokens no mapa (v2.18.0, LB p. 263) — sem caixa manual (decisão Ricardo 2026-12-19: sem override)." },
  { id: "golpeMisericordia", nome: "Golpe de Misericórdia", fonte: "LB p. 263",
    acaoBase: "Completa", teste: "CC ou CD", dif: null,
    efeito: "1 ataque corporal ou à distância contra um alvo indefeso ou paralisado — acerto crítico automático (o grau do dano não consta no livro — a mesa confere). A vítima testa Vigor Dif 10: se falhar, morre ou é nocauteada, à escolha do atacante. Capangas não têm direito ao teste. O efeito que deixava a vítima indefesa (ou paralisada) acaba imediatamente após o golpe.",
    todo: "" },
  { id: "golpear", nome: "Golpear", fonte: "LB p. 263",
    acaoBase: "Padrão", teste: "CC", dif: null,
    efeito: "Ataque corporal comum (teste de CC) contra alvos adjacentes. Armas marciais: −3 de precisão sem a aptidão Usar Arma correspondente; armas improvisadas: −3 (ou mais, a critério do mestre). Dano corporal: (For ÷ 2) + Dano de Arma (LB p. 257).",
    todo: "A penalidade de −3 para arma marcial sem a aptidão Usar Arma correspondente é aplicada de verdade no ataque corporal (v2.24.0, LB p. 263) — vale para as armas da Tabela de Armas; armas especiais fora da tabela continuam manuais." },
  { id: "investida", nome: "Investida", fonte: "LB p. 263–264",
    acaoBase: "Completa", teste: "CC", dif: null,
    efeito: "Corrida (Atletismo, mínimo de 3 m em linha reta) + 1 ataque corporal ou manobra especial (Atropelar, Derrubar ou Empurrar). +1 de precisão no ataque; −1 na defesa até o início do próximo turno. Não pode ser usada com técnicas de toque, salvo se a técnica disser o contrário.",
    todo: "A Corrida (Atletismo) é rolada pelo modo Investida no HUD (v2.18.0, LB p. 38, 263–264); o jogador confirma que correu ao menos 3 m em linha reta." },
  { id: "lancarProjetil", nome: "Lançar Projétil", fonte: "LB p. 264",
    acaoBase: "Padrão", teste: "CD", dif: null,
    efeito: "Ataque à distância com projétil (teste de CD) — mesmo em combate próximo. −3 de precisão contra qualquer alvo quando há um inimigo no alcance corpo a corpo do atacante. Quantidade mínima de projéteis por ataque (tabela da arma): arremessar a mesma quantidade com a outra mão dobra o Dano de Arma, com um só teste; os projéteis podem ser divididos entre alvos. Rebater Projétil: defesa com a mesma quantidade de projéteis (ver a manobra Rebater Projétil, LB p. 264).",
    todo: "A quantidade mínima de projéteis (tabela da arma) e o estoque são controlados pelo jogador — a manobra não consome itens sozinha." },
  { id: "rebaterProjetil", nome: "Rebater Projétil", fonte: "LB p. 264",
    acaoBase: "Parcial (defesa)", teste: "CD", dif: null,
    efeito: "Ao ser alvo de um ataque com projéteis, rebata com a mesma quantidade de projéteis: teste de CD contra o teste de ataque do oponente. Pré-requisitos: aptidão Saque Rápido; não pode ser usada se o oponente tiver mais Destreza que você.",
    todo: "A quantidade de projéteis (tabela da arma) e o estoque são controlados pelo jogador — a manobra não consome itens sozinha." },
  { id: "lutarDefensiva", nome: "Lutar na Defensiva", fonte: "LB p. 265",
    acaoBase: "— (declara antes do ataque)", teste: "— (sem teste)", dif: null,
    efeito: "Declarada antes de um ataque corporal: −3 de precisão no ataque e +2 de Esquiva até o próximo turno de quem declarou. Com a aptidão Combate Defensivo (LB p. 58–60): −2 no ataque e +3 de Esquiva.",
    todo: "" },
  { id: "defesaTotal", nome: "Defesa Total", fonte: "LB p. 265",
    acaoBase: "Padrão", teste: "— (sem teste)", dif: null,
    efeito: "Desiste dos ataques do turno: +3 de Esquiva e +3 de Antecipar (LM) até o início do próximo turno. Só pode usar técnicas de alcance Pessoal; não pode se mover, exceto com Passo Seguro; técnicas sustentadas continuam, mas a concentração é cancelada.",
    todo: "" },
  { id: "passoSeguro", nome: "Passo Seguro", fonte: "LB p. 265",
    acaoBase: "Movimento (1 m, máx. 1/rodada)", teste: "— (sem teste)", dif: null,
    efeito: "Dá um passo de exatamente 1 m em qualquer direção, sem provocar ataques oportunos. Máximo de 1 por rodada; segue o limite de deslocamento (se já se deslocou no turno, não pode dar o Passo Seguro).",
    todo: "" },
  { id: "preparar", nome: "Preparar", fonte: "LB p. 265–266",
    acaoBase: "Padrão", teste: "— (sem teste)", dif: null,
    efeito: "Define uma ação e um gatilho (ex.: \"atacar quando o inimigo se aproximar\"). Quando o gatilho acontece, a ação preparada é executada como reação (os testes ainda são rolados). Se o gatilho não acontecer até o próximo turno, a ação preparada se perde.",
    todo: "" },
  { id: "sacarArma", nome: "Sacar Arma ou Objeto", fonte: "LB p. 266",
    acaoBase: "Parcial", teste: "— (sem teste)", dif: null,
    efeito: "Sacar uma arma ou objeto. Armas de arremesso: várias de uma vez (normalmente 3 por mão). Duas armas com Ambidestria: 1 ação. Munição: ação parcial — ou ação livre, se sacar a arma de disparo no mesmo turno. Apanhar outro objeto: ação de movimento. Entregar um objeto: ação de movimento + sacar.",
    todo: "" },
  { id: "recuar", nome: "Recuar", fonte: "LB p. 261–262",
    acaoBase: "Completa", teste: "— (sem teste)", dif: null,
    efeito: "Afasta-se do inimigo usando o deslocamento normal, sem sofrer ataque oportuno.",
    todo: "" },
  { id: "antecipar", nome: "Antecipar", fonte: "LB p. 266–267",
    acaoBase: "Reação (ação livre)", teste: "LM", dif: null,
    efeito: "Teste resistido de LM contra um ataque à distância ou corporal, físico ou de poder. Sucesso: o ataque é antecipado. É a exceção entre as Manobras de Previsão: pode ser usada contra ataque oportuno e mesmo quando o personagem está desprevenido (as outras previsões, não). É a única previsão que não exige uma ação disponível no momento da defesa.",
    todo: "" },
  { id: "evadir", nome: "Evadir", fonte: "LB p. 266–267; GAS p. 87 (revisão *)",
    acaoBase: "Movimento", teste: "LM ou Esquiva", dif: null,
    efeito: "Teste resistido de LM contra o ataque. Sucesso: o personagem se desloca durante a defesa, sem sofrer ataque oportuno do defensor original (mas concede ataques oportunos a outros inimigos em alcance corpo a corpo). Não pode ser usada se o personagem já se deslocou na rodada. Se o teste de LM falhar, além de sofrer o ataque, o deslocamento é interrompido (e não conta no limite de deslocamento). Revisão do Guia (GAS p. 87): pode ser feita puramente por reflexos/velocidade, com 2d8 + Esquiva (não a Reação de Esquiva).",
    todo: "" },
  { id: "anularTecnica", nome: "Anular Técnica", fonte: "LB p. 266–267",
    acaoBase: "Padrão", teste: "LM", dif: null,
    efeito: "Revida a técnica inimiga com um ataque idêntico ou apropriado: só técnicas que causem dano e usem as regras de Ninpou podem ser anuladas. A diferença de nível entre as técnicas não pode passar de 1. A ação e o custo de chakra da defesa são gastos ANTES do teste de LM. Não é possível usar meta-aptidões nesta manobra, nem usá-la contra poderes sob efeito de meta-aptidões.",
    todo: "" },
  { id: "superarTecnica", nome: "Superar Técnica", fonte: "LB p. 266–267",
    acaoBase: "Movimento (após Anular)", teste: "O da técnica", dif: null,
    efeito: "Imediatamente após um Anular Técnica bem-sucedido, com uma ação de movimento. Mesmo tipo de alcance da técnica anulada. Se o dano base da sua técnica for maior que o da técnica inimiga (aplicando as vantagens elementais), faça um teste de acerto da técnica com −3 de penalidade. Sucesso: causa ao inimigo dano base igual à diferença dos danos das técnicas.",
    todo: "" },
  { id: "defenderComTecnica", nome: "Defender com Técnica", fonte: "LB p. 266–267",
    acaoBase: "Parcial / Movimento / Padrão", teste: "LM", dif: null,
    efeito: "Vence o teste resistido de LM contra o uso de um poder inimigo e bloqueia/defende com qualquer técnica defensiva disponível, conforme descrito no poder/efeito (ex.: uma técnica de barreira). A ação e o custo de chakra da técnica defensiva são gastos ANTES do teste de LM.",
    todo: "" },
  { id: "agarrar", nome: "Agarrar", fonte: "LB p. 267–268",
    acaoBase: "Padrão", teste: "CC −2", dif: null,
    efeito: "Teste de CC −2 contra a defesa do alvo. Exige as mãos livres (ou uma arma que permita agarrar). A vítima fica Impedida: não pode se deslocar, ataque e defesa debilitados, sem Esquiva ou Antecipar contra ataques em área, ficando com defesa fixa igual a 9. Escapar: ação padrão, teste resistido de CC ou de Força, ou Escapar (Dif 4 + CC ou 7 + Força do agarrador, à escolha do atacante). Manter: ação padrão por turno, mãos ocupadas, lento, arrasta a vítima; soltar é ação livre. Dano sofrido enquanto mantém o agarrão dá à vítima um teste para escapar como reação. Libertar um aliado usa os mesmos testes. O agarrador também fica Impedido quando atacado enquanto mantém o agarrão. Ataques de área atingem os dois; ataques corpo a corpo, projéteis ou técnicas de alvo único que errarem têm 50% de chance de acertar o agarrador (role 1d8: 4 ou menos acerta; o atacante mantém o mesmo teste de acerto e o agarrador tem direito a uma ação defensiva).",
    todo: "A condição Impedida da vítima e do agarrador é marcada pelo jogador na ficha — o HUD não marca sozinho." },
  { id: "atropelar", nome: "Atropelar", fonte: "LB p. 267–268",
    acaoBase: "Padrão (com Investida)", teste: "CC −2", dif: null,
    efeito: "Só com a manobra Investida. Teste de CC −2 contra a defesa do alvo (+1 da Investida). Vitória: derruba o alvo (Caído) e permite avançar. Se o alvo vencer com Esquiva ou Antecipar, sai da frente e evita a manobra; se vencer com Bloqueio, continua de pé e detém o avanço. Outras defesas aplicam os efeitos descritos nelas.",
    todo: "" },
  { id: "derrubar", nome: "Derrubar", fonte: "LB p. 268",
    acaoBase: "Padrão", teste: "CC −2", dif: null,
    efeito: "Teste de CC −2 contra a defesa do alvo. O alvo cai (Caído). A queda normalmente não causa dano (Acrobacia para evitar dano em queda de grande altura — ver LB p. 268).",
    todo: "" },
  { id: "desarmar", nome: "Desarmar", fonte: "LB p. 268",
    acaoBase: "Padrão", teste: "CC −2", dif: null,
    efeito: "Teste de CC −2 contra a defesa do alvo. O item cai a 3 m + 1 m por 4 pontos de diferença entre o teste de acerto e a defesa. Apanhar o item é uma ação parcial.",
    todo: "" },
  { id: "empurrar", nome: "Empurrar", fonte: "LB p. 268",
    acaoBase: "Padrão", teste: "CC −2", dif: null,
    efeito: "Teste de CC −2 contra a defesa do alvo. Empurra o alvo 1 m + 1 m por 4 pontos de diferença. Você deve avançar junto com o alvo, até o limite do seu deslocamento.",
    todo: "" }
];

/** Manobra do catálogo MANOBRAS_DETALHES por id (ou null). */
export function manobraPorId(id) { return MANOBRAS_DETALHES.find((m) => m.id === id) ?? null; }

/** Manobra do catálogo MANOBRAS_DETALHES por nome (insensível a maiúsculas/minúsculas). */
export function manobraPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  return MANOBRAS_DETALHES.find((m) => m.nome.toLowerCase() === n) ?? null;
}

/** Ação da manobra Avaliar: Movimento com Avaliador do Perigo (GAS p. 24), senão Padrão (GAS p. 86). */
export function acaoAvaliar(temAvaliador) { return ligadoOu(temAvaliador) ? "Movimento" : "Padrão"; } // onda 208

/** Ação da manobra Auxiliar Aliado: Movimento com Auxiliador Especialista (GAS p. 24), senão Padrão (GAS p. 86–87). */
export function acaoAuxiliarAliado(temAuxiliador) { return ligadoOu(temAuxiliador) ? "Movimento" : "Padrão"; } // onda 208

/** Dif do teste de Prestar Ajuda: mesma Dif do líder −2, ou −5 com Auxiliador Especialista (LB p. 37; GAS p. 24). */
export function difPrestarAjuda(dif, temAuxiliador) { return finitoOu(dif) - (ligadoOu(temAuxiliador) ? 5 : 2); } // onda 208

/**
 * Bônus de Prestar Ajuda ao resultado do líder (LB p. 37): sucesso
 * dá +1, +1 adicional a cada 4 pontos acima da Dif do ajudante.
 * Crítico (15–16) sempre sucesso; erro crítico (2–3) sempre fracasso.
 * @returns {number} 0 se o teste de ajuda falhou.
 */
export function bonusPrestarAjuda(total, dados, difAjudante) {
  // Onda 208: total/dados/Dif crus ([20] cunhava sucesso, Symbol lançava).
  const t = finitoOu(total, NaN), d = finitoOu(dados, NaN),
    dif = finitoOu(difAjudante, NaN);
  if (!Number.isFinite(t) || !Number.isFinite(d) || !Number.isFinite(dif)
    || d <= 3) return 0;
  const sucesso = d >= 15 || t >= dif;
  if (!sucesso) return 0;
  return 1 + Math.floor(Math.max(0, t - dif) / 4);
}

/** Distância que o item cai no Desarmar (LB p. 268): 3 m + 1 m por 4 pontos de diferença entre o acerto e a defesa. */
export function distanciaDesarme(diferenca) { return 3 + Math.floor(Math.max(0, finitoOu(diferenca)) / 4); } // onda 208

/**
 * Dano das manobras Desarme à Distância / Flechada no Joelho
 * (GAS p. 32–33): sem dano por padrão; com Disparos Sujos, o dano do
 * disparo em grau 1; no Nível 2, dano de um ataque à distância normal
 * da arma, com −1 no grau (mínimo 1).
 * @returns {number} Dano Final (0 = sem dano).
 */
export function danoManobraDistancia(danoBase, grau, opts = {}) {
  // Onda 208: opts null lançava; flag "false" e dano/grau crus cunhavam.
  const { nivel2 = false, disparosSujos = false } =
    opts && typeof opts === "object" ? opts : {};
  const base = Math.max(0, finitoOu(danoBase));
  if (ligadoOu(nivel2)) return base * Math.max(finitoOu(grau) - 1, 1);
  if (ligadoOu(disparosSujos)) return base * 1;
  return 0;
}

/* =========================================================================
 * v2.18.0 — HUD reorganizado por ataque e por ação (LB p. 261–268).
 * Classificação automática, flanqueamento, camuflagem/névoa, modos e o
 * veto da Investida. Tudo função pura e testável — o HUD só lê.
 * ========================================================================= */

/** Grupos de ação do HUD, na ordem de exibição (LB p. 254–255). */
export const GRUPOS_ACAO = [
  { id: "padrao", nome: "Padrão" },
  { id: "movimento", nome: "Movimento" },
  { id: "parcial", nome: "Parcial" },
  { id: "completa", nome: "Completa" },
  { id: "livre", nome: "Livre" },
  { id: "reacao", nome: "Reação" }
];

/**
 * Normaliza o texto da ação de uma manobra (MANOBRAS_DETALHES.acaoBase)
 * no grupo do HUD. "Parcial / Movimento / Padrão" cai em Parcial (a
 * primeira listada) e o texto completo continua exibido como rótulo.
 * "— (posição)" (Flanquear), "— (declara antes do ataque)" (Lutar na
 * Defensiva) e "— (na mesma ação do arremesso)" (Puxar Projétil) não
 * são ações — vão para os baldes "posicao", "postura" e "mesma".
 */
export function grupoAcaoDeTexto(acaoBase) {
  const t = textoTrim(acaoBase).toLowerCase();
  // v3.71.0 (Onda 62): palavra inteira — "Padrãozinho"/"Livremente"
  // não são a ação; sufixo do catálogo (" (…)", " / …") preservado.
  const palavra = (base) => t === base || t.startsWith(`${base} `)
    || t.startsWith(`${base} (`) || t.startsWith(`${base}/`)
    || t.startsWith(`${base}:`);
  if (palavra("padrão")) return "padrao";
  if (palavra("movimento")) return "movimento";
  if (palavra("parcial")) return "parcial";
  if (palavra("completa")) return "completa";
  if (palavra("livre")) return "livre";
  if (palavra("reação")) return "reacao";
  if (t.includes("posição")) return "posicao";
  if (t.includes("declara antes do ataque")) return "postura";
  if (t.includes("mesma ação")) return "mesma";
  return "outro";
}

/**
 * Mecanismo genérico "aptidão muda a categoria da ação": cada entrada
 * diz que, com a aptidão, a manobra ganha mais uma categoria de ação
 * (a categoria base continua valendo). O HUD consulta esta tabela —
 * um item novo que siga o mesmo padrão cai no lugar certo sozinho.
 * Casos verificados nos livros:
 * - Ponto Cego: Fintar com ação de movimento (LB p. 58–60).
 * - Iaido/Corte Rápido: Fintar como ação livre, só logo após sacar a
 *   espada (H1 p. 77) — o HUD não verifica o saque sozinho (nota).
 * - Avaliador do Perigo: Avaliar com ação de movimento (GAS p. 24);
 *   com ação padrão, a informação vem imediatamente (por isso a
 *   categoria base Padrão continua).
 * - Auxiliador Especialista: Auxiliar Aliado com ação de movimento
 *   (GAS p. 24).
 * - Utilitarista Rápido: ferramenta que custaria ação padrão pode ser
 *   usada com ação de movimento (GAS p. 30) — já tratado por
 *   acaoEfetivaFerramenta(); fica aqui como extensão do mecanismo.
 * - Técnica Acelerada: executar uma técnica de ação padrão como ação
 *   de movimento (LB p. 58–60) — afeta PODERES, não manobras;
 *   documentado como extensão, sem botão próprio nesta versão.
 */
export const MUDANCAS_CATEGORIA_ACAO = [
  { aptidao: "pontoCego", manobra: "fintar", adiciona: "movimento", fonte: "LB p. 58–60", nota: "Finta como ação de movimento (normal: ação padrão)." },
  { aptidao: "iaido", manobra: "fintar", adiciona: "livre", fonte: "H1 p. 77", nota: "Corte Rápido: Finta como ação livre — só logo após sacar a espada (o HUD não verifica o saque)." },
  { aptidao: "avaliadorPerigo", manobra: "avaliar", adiciona: "movimento", fonte: "GAS p. 24", nota: "Avaliar com ação de movimento (+2); com ação padrão, a informação vem imediatamente." },
  { aptidao: "auxiliadorEspecialista", manobra: "auxiliarAliado", adiciona: "movimento", fonte: "GAS p. 24", nota: "Auxiliar Aliado com ação de movimento." },
  { aptidao: "utilitaristaRapido", manobra: "ferramenta", adiciona: "movimento", fonte: "GAS p. 30", nota: "Ferramenta de ação padrão pode ser usada com ação de movimento." },
  { aptidao: "tecnicaAcelerada", manobra: "poder", adiciona: "movimento", fonte: "LB p. 58–60", nota: "Técnica de ação padrão como ação de movimento — afeta poderes, não manobras (extensão documentada)." }
];

/**
 * Categorias de ação de uma manobra, dados os talentos do ator
 * (flags: { pontoCego, iaido, avaliadorPerigo, auxiliadorEspecialista, ... }).
 * A categoria base (do livro) sempre vem primeiro.
 */
export function categoriasAcaoManobra(manobraId, flags = {}) {
  const m = manobraPorId(manobraId);
  if (!m) return [];
  const grupos = [grupoAcaoDeTexto(m.acaoBase)];
  for (const mud of MUDANCAS_CATEGORIA_ACAO) {
    if (mud.manobra !== manobraId) continue;
    if (!flags[mud.aptidao]) continue;
    if (!grupos.includes(mud.adiciona)) grupos.push(mud.adiciona);
  }
  return grupos;
}

/**
 * Manobras que NÃO vão para o HUD (continuam no catálogo da ficha e
 * no compêndio — nenhuma manobra é removida do sistema). Critério:
 * manobra muito específica/situacional, que só existe dentro de outra
 * ação ou de um preparo específico.
 */
export const MANOBRAS_FORA_DO_HUD = [
  { id: "amarrar", motivo: "Exige o Kousen (ferramenta específica) e as linhas preparadas — manobra muito específica; continua no catálogo da ficha (LB p. 132)." },
  { id: "puxarProjetil", motivo: "Segundo ataque na mesma ação do arremesso com Kousen — só existe junto ao Amarrar; continua no catálogo da ficha (LB p. 132)." },
  { id: "criarArma", motivo: "É o efeito Criar Arma do Ninpou (LB p. 95–96) — usa-se pelo poder na seção Poderes, não como manobra solta." },
  { id: "superarTecnica", motivo: "Só existe imediatamente após um Anular Técnica bem-sucedido — é um seguimento, não uma ação solta (LB p. 266–267)." }
];

/** A manobra aparece no HUD? */
export function manobraNoHud(id) { return !MANOBRAS_FORA_DO_HUD.some((m) => m.id === id); }

/**
 * Classificação automática de um item do ator para o HUD, a partir dos
 * dados do item (não de listas fixas): um item novo arrastado do
 * compêndio cai no lugar certo sozinho.
 * - jutsu/hijutsu → "poder" (seção Poderes; a ação vem do efeito usado)
 * - equipamento com ferramentaId → "utilitario" (seção Utilitários)
 * - equipamento Arremesso/Disparo → "distancia" (seção A Distância)
 * - equipamento Leve/Mediana/Longa/Pesada → "corpoACorpo" (seção Corpo a Corpo)
 * - equipamento arma de fogo → "armaFogo" (seção Armas de Fogo)
 * - talento → "aptidao" (seção Aptidões)
 * - o resto → "outro": sem botão no HUD (o item continua na ficha).
 * TODO: item sem categoria clara (ex.: equipamento sem `categoria`
 * nem `ferramentaId`) cai em "outro" — o livro não define o tipo de
 * uso dele; o mestre decide na ficha.
 */
export function tipoUsoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  if (!item) return "outro";
  if (item.type === "jutsu" || item.type === "hijutsu") return "poder";
  if (item.type === "talento") return "aptidao";
  if (item.type === "equipamento") {
    // Onda 144 — id conhecido manda: munição de fogo não é arma de
    // fogo no HUD, id desconhecido/não-string não inventa uso, e a
    // categoria é a efetiva (armaId/snsId, LB p. 137–139), não o
    // texto digitado que a automação já ignorava.
    if (ferramentaPorId(textoTrim(item.system?.ferramentaId)))
      return "utilitario";
    const fogo = armaFogoPorId(textoTrim(item.system?.armaFogoId));
    if (fogo) return fogo.tipo === "arma" ? "armaFogo" : "outro";
    const cat = categoriaEfetivaArma(item);
    if (cat === "Arremesso" || cat === "Disparo") return "distancia";
    if (cat === "Leve" || cat === "Mediana" || cat === "Longa" || cat === "Pesada") return "corpoACorpo";
    return "outro";
  }
  return "outro";
}

/** Distância de um ponto a um segmento, em unidades de grade. */
export function distanciaPontoSegmento(px, py, x1, y1, x2, y2) {
  // Onda 208: coordenada lixo = distância desconhecida (Infinity,
  // nunca flanco); Symbol lançava e [x]/hex coagia.
  [px, py, x1, y1, x2, y2] = [px, py, x1, y1, x2, y2]
    .map((v) => finitoOu(v, NaN));
  if (![px, py, x1, y1, x2, y2].every(Number.isFinite)) return Infinity;
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/**
 * Flanqueamento (LB p. 263; GAS p. 98 — regra do tabuleiro).
 * alvo: { x, y, tamanho } — centro em unidades de grade, tamanho em quadrados.
 * atacantes: [{ x, y, tamanho, alcanceCC }] — alcanceCC em quadrados (padrão 1).
 * Dois atacantes flanqueiam se: (1) ambos estão no alcance corpo-a-corpo
 * do alvo (distância entre bordas ≤ alcanceCC); (2) a linha que liga os
 * centros dos dois passa "por dentro" do alvo (distância do centro do alvo
 * ao segmento ≤ metade do tamanho do alvo — "a linha passe por dentro do
 * inimigo", GAS p. 98).
 * @returns {{a:number,b:number}|null} índices dos dois flanqueadores na lista, ou null.
 */
export function flanqueadores(alvo, atacantes = []) {
  // Onda 208: lista não-iterável lançava; tamanho/alcance crus
  // cunhavam flanco. Coordenada lixo cai no Infinity acima.
  if (!alvo || typeof alvo !== "object") return null;
  const raioAlvo = Math.max(0, finitoOu(alvo.tamanho, 1)) / 2;
  const lista = [...iteravelOu(atacantes)]
    .map((a, i) => ({ ...(a && typeof a === "object" ? a : {}), i }));
  const emAlcance = (a) => {
    const centro = Math.hypot(finitoOu(a.x, NaN) - finitoOu(alvo.x, NaN),
      finitoOu(a.y, NaN) - finitoOu(alvo.y, NaN));
    const bordas = centro - Math.max(0, finitoOu(a.tamanho, 1)) / 2 - raioAlvo;
    return bordas <= Math.max(0, finitoOu(a.alcanceCC, 1));
  };
  const proximos = lista.filter(emAlcance);
  for (let k = 0; k < proximos.length; k++) {
    for (let j = k + 1; j < proximos.length; j++) {
      const a = proximos[k], b = proximos[j];
      if (distanciaPontoSegmento(alvo.x, alvo.y, a.x, a.y, b.x, b.y) <= raioAlvo) return { a: a.i, b: b.i };
    }
  }
  return null;
}

/**
 * Camuflagem ao alvejar um alvo em névoa (LB p. 273; efeito Névoa, LB p. 111).
 * distanciaM: distância atacante→alvo em metros. nivelNevoa: 2 ou 5.
 * flags: { sensor, avisadoPorSensor, lutarAsCegas, tiroPreciso, tiroPrecisoNv2, byakugan }
 * - Nv 2: além de 1 m, camuflagem parcial (25%); até 1 m, nada.
 * - Nv 5: até 1 m, parcial; além, total (50%).
 * - Sensor (ou Byakugan ativo): localização exata, ignora o erro.
 * - Aliado avisado por Sensor: pode atacar, mas ainda sofre o erro.
 * - Lutar às Cegas: ao errar o dado de camuflagem, rola de novo.
 * - Tiro Preciso: ignora parcial. Tiro Preciso Nv 2: ignora total e
 *   dispensa localizar (GAS p. 29).
 * - Na total, sem localizar (ou sem ser avisado), não se pode atacar.
 * @returns {{tipo:"nenhuma"|"parcial"|"total", falhaMax:number|null, precisaLocalizar:boolean, ignora:boolean, rerolarErro:boolean, motivo:string}}
 */
/** R29 — Camuflagem (LB p.273), fonte única dos números: parcial
 * 25% (1 dado, falha com 2 ou menos), total 50% (4 ou menos),
 * teste depois do acerto; crítico dispensa. Cobertura do ambiente
 * segue fora por decisão — nenhum número dela aqui. */
export const CAMUFLAGEM_LB = Object.freeze({
  parcial: Object.freeze({ percentualFalha: 25, falhaMax: 2 }),
  total: Object.freeze({ percentualFalha: 50, falhaMax: 4 })
});
export function camuflagemDoAlvo(distanciaM, nivelNevoa, flags = {}) {
  const vazio = { tipo: "nenhuma", falhaMax: null, precisaLocalizar: false, ignora: false, rerolarErro: false, motivo: "" };
  // Onda 122: nível/distância/flag forjados não liberam o ataque —
  // nível só 2|5 (string numérica converte), distância negativa ou
  // bool é desconhecida, flag só vale boolean true.
  // Onda 143: finitoOu — [5]/true/"" não cunham nível nem distância
  // 0 ("" / [] viravam 0 m e liberavam o ataque).
  const nivel = finitoOu(nivelNevoa, 0);
  if (nivel !== 2 && nivel !== 5) return vazio;
  flags = flags && typeof flags === "object" ? flags : {};
  let tipo = "nenhuma";
  // Onda 80: distância desconhecida = pior caso (sem token/sem
  // medida não prova estar a ≤1 m; Byakugan/sensor idem — o
  // alcance não é provado sem distância, ignoraCamuflagemSentido).
  const distBruta = finitoOu(distanciaM, Infinity);
  const dist = distBruta < 0 ? Infinity : distBruta;
  if (nivel === 2) tipo = dist > 1 ? "parcial" : "nenhuma";
  else tipo = dist <= 1 ? "parcial" : "total";
  if (tipo === "nenhuma") return vazio;
  if (flags.sensor === true || flags.byakugan === true) return { ...vazio, tipo, ignora: true, motivo: "Sensor/Byakugan: localização exata, ignora o erro de camuflagem (LB p. 273)." };
  if (flags.tiroPrecisoNv2 === true) return { ...vazio, tipo, ignora: true, motivo: "Tiro Preciso Nv 2: ignora camuflagem total e dispensa localizar (GAS p. 29)." };
  if (tipo === "parcial" && flags.tiroPreciso === true) return { ...vazio, tipo, ignora: true, motivo: "Tiro Preciso: ignora camuflagem parcial (LB p. 56–83)." };
  return {
    tipo,
    falhaMax: CAMUFLAGEM_LB[tipo].falhaMax,
    precisaLocalizar: tipo === "total" && flags.avisadoPorSensor !== true,
    ignora: false,
    rerolarErro: flags.lutarAsCegas === true,
    motivo: tipo === "parcial"
      ? "Camuflagem parcial: após o acerto, 1d8 ≤ 2 erra (LB p. 273)."
      : "Camuflagem total: após o acerto, 1d8 ≤ 4 erra; sem localizar o alvo, o ataque falha sozinho (LB p. 273)."
  };
}

/**
 * Os Oito Portões do Hachimon Tonkou (LB p. 202–207).
 * forca/agi: bônus do portão; danoPorTurno: dano em Vitalidade por
 * turno (a cura do 2º Portão já está descontada nos valores da tabela
 * — LB p. 203–204). duracaoTurnos: Nv 1 dura 2 turnos; Nv 2+ dura 5
 * turnos; liberar gradualmente não afeta a duração total (LB p. 203).
 * forcaPorNivel/danoPorTurnoPorNivel: Nv 7 e 8 usam o nível do poder.
 */
export const HACHIMON_PORTOES = [
  { nivel: 1, nome: "Kaimon (Abertura)", forca: 1, agi: 0, beneficios: ["acelerado"], danoPorTurno: 3, duracaoTurnos: 2, fonte: "LB p. 205", tecnica: "Omote Renge" },
  { nivel: 2, nome: "Kyūmon (Cura)", forca: 2, agi: 0, beneficios: ["acelerado", "cura"], danoPorTurno: 2, duracaoTurnos: 5, fonte: "LB p. 205–206", tecnica: "" },
  { nivel: 3, nome: "Seimon (Vida)", forca: 3, agi: 0, beneficios: ["acelerado", "genjutsu-1"], danoPorTurno: 3, duracaoTurnos: 5, fonte: "LB p. 206", tecnica: "Ura Renge" },
  { nivel: 4, nome: "Shōmon (Dor)", forca: 4, agi: 1, beneficios: ["acelerado", "genjutsu-1"], danoPorTurno: 4, duracaoTurnos: 5, fonte: "LB p. 206", tecnica: "" },
  { nivel: 5, nome: "Tomon (Limite)", forca: 5, agi: 2, beneficios: ["acelerado", "genjutsu-2"], danoPorTurno: 5, duracaoTurnos: 5, fonte: "LB p. 206", tecnica: "" },
  { nivel: 6, nome: "Keimon (Visão)", forca: 6, agi: 3, beneficios: ["acelerado", "genjutsu-2"], danoPorTurno: 6, duracaoTurnos: 5, fonte: "LB p. 206", tecnica: "Asa Kujaku" },
  { nivel: 7, nome: "Kyōmon (Milagre)", forcaPorNivel: 1, agi: 3, beneficios: ["superAcelerado", "genjutsu-3"], danoPorTurnoPorNivel: 1, duracaoTurnos: 5, fonte: "LB p. 207", tecnica: "Hirudora" },
  { nivel: 8, nome: "Shimon (Morte)", forcaPorNivel: 2, agi: 6, beneficios: ["superAcelerado", "genjutsu-8", "acertoAutomatico"], danoPorTurno: 0, duracaoTurnos: 5, fonte: "LB p. 207", tecnica: "Sekizō, Yagai", morte: true }
];

/** Benefícios de um portão do Hachimon, dado o nível do poder (para Nv 7–8). */
export function portaoHachimon(nivelBruto, nivelPoder = 0) {
  const nivel = inteiroEntre(nivelBruto, 0, 8);
  const p = HACHIMON_PORTOES.find((g) => g.nivel === nivel);
  if (!p) return null;
  const n = inteiroEntre(nivelPoder, 0, 10) || nivel;
  return {
    ...p,
    forca: p.forca ?? (p.forcaPorNivel ?? 0) * n,
    danoPorTurno: p.danoPorTurno ?? (p.danoPorTurnoPorNivel ?? 0) * n,
    // v2.18.0 — aliases derivados: a condição é "acelerado" (Nv 1–6)
    // ou "superAcelerado" (Nv 7–8), conforme os benefícios; a duração
    // em turnos é duracaoTurnos (2 no Nv 1, 5 nos demais).
    condicao: p.beneficios.includes("superAcelerado") ? "superAcelerado" : "acelerado",
    duracao: p.duracaoTurnos
  };
}

/**
 * Modos: aptidões/poderes ativáveis que concedem benefícios temporários
 * (não permanentes). Cada entrada traz ativação, custo, duração e
 * benefícios conforme o livro — nada inventado.
 * - Sharingan (LB p. 181–183, clã Uchiha): parcial + 1 chakra, 1 cena.
 * - Byakugan (LB pp. 157–158, clã Hyuuga): parcial + 1 chakra, 1 cena.
 * - Hachimon Tonkou (LB p. 202–207): portões 1–8, ver HACHIMON_PORTOES.
 * - Modo Eremita / Senjutsu (LB p. 239; GAS p. 16–20, revisão *):
 *   ação padrão de concentração até o início do próximo turno.
 * - Juuinka (H1 p. 54–56): Ichi (parcial, 8 Vit) e Ni (parcial, 4 Vit,
 *   exige Ichi); ao desativar, fatigado por 30 min.
 * - Shikigami no Mai (H1 p. 57–61): corpo vira papel; dano vai para
 *   os Pontos Kami; desativar é ação livre (perde os PK).
 * - Jinchuuriki: os modos (Presença/Manto/Modo/Forma/Kurama) vivem na
 *   seção Jinchuuriki do HUD (H1 p. 22) — aqui só a referência, sem
 *   duplicar.
 */
export const MODOS = [
  { id: "sharingan", nome: "Sharingan", fonte: "LB p. 181–183", tipo: "aptidao", ativacao: "Ação parcial", custo: "1 de chakra", duracao: "1 cena (contínua)", beneficios: ["Visão de Chakra", "Medir Poder", "Distinguir Chakra", "Esquiva Perceptiva (LM no lugar de ESQ; Dif do atacante = 9 + precisão de LM)"], estagios: "Nidan: Visão Acelerada (Intuição grátis, +2 Prontidão vs Fintar), Foco Aprimorado (não pode ser flanqueado), Olhar Hipnótico sem selos (9 m), Fascinar pelo olhar (+1 Dif, repetível, 1 turno de imunidade), +2 vs genjutsu ocular, Mímica Sharingan. Sandan: Visão Acelerada Maior (imune à finta acelerada, ataque oportuno vs acelerados), Previsão Perfeita, Reverter Ilusão (padrão, 9 m, mesmo chakra), Hipnose Sharingan." },
  { id: "byakugan", nome: "Byakugan", fonte: "LB p. 157–158", tipo: "aptidao", ativacao: "Ação parcial", custo: "1 de chakra", duracao: "1 cena (contínua)", beneficios: ["Visão de Raio-X 360° (atravessa matéria e cobertura)", "Imune a camuflagem parcial/total do ambiente", "Visão de Chakra e Através do Chakra", "Não sofre ataque surpresa nem pode ser flanqueado", "1×/cena: simular 2 dados em Percepção/Procurar/Prontidão/Rastrear (ação livre)", "Alcance de visão 10 m + 2 m/Rastrear (Rastrear 5: dobro c/ concentração; Rastrear 9: 50 m/Rastrear imóvel concentrado)", "Analisar Emoção, Medir Poder e Distinguir Chakra"] },
  // v2.97.0 — Shunjutsu como modo Shinobi (pedido Ricardo): ativar
  // gasta 1 chakra; no inicio de cada turno seguinte o sistema
  // pergunta se mantem e, se sim, gasta 1 de novo.
  { id: "shunjutsu", nome: "Shunjutsu", fonte: "LB p. 83-85", tipo: "shinobi", ativacao: "Ação livre (durante o deslocamento ou a defesa)", custo: "1 de chakra por turno", duracao: "Enquanto mantiver (pergunta no início do turno)", manutencaoChakraPorTurno: 1, beneficios: ["Deslocamento usando o Espírito no lugar dos atributos/perícias do cálculo e dos testes de manobra de deslocamento", "Kawarimi no Jutsu uma vez adicional por cena", "Nv 2: fintar com Destreza ou Inteligência no lugar da Agilidade", "Nv 3: considerado acelerado ao se mover; na defesa, anula a finta acelerada do oponente"] },
  { id: "hachimon", nome: "Hachimon Tonkou", fonte: "LB p. 202–207", tipo: "poder", ativacao: "Liberar o portão (ver texto)", custo: "0 de chakra; dano em Vitalidade por turno", duracao: "Nv 1: 2 turnos; Nv 2+: 5 turnos", beneficios: ["Bônus de Força (dobrado no dano)", "Bônus de Agilidade (testes e deslocamento)", "Acelerado (Nv 1–6) / Super Acelerado (Nv 7–8)", "Resistência a Genjutsus (Dif reduzida)", "Ataque Pesado a partir do 2º Portão"] },
  { id: "modoEremita", nome: "Modo Eremita (Senjutsu)", fonte: "LB pp. 239–241; GAS p. 16–20 (fonte da mesa)", tipo: "poder", ativacao: "Guia: padrão, concentração até o próximo turno · Livro Básico: 2 turnos concentrado e imóvel", custo: "Nenhum (Guia: Chakra Senjutsu = ½ do maior entre Vig e Esp · Livro Básico: 1 ponto por nível do poder)", duracao: "Enquanto tiver ≥ 1 Chakra Senjutsu (Guia: máx. 10 min/dia)", beneficios: ["Sensor de Chakra gratuito, distingue assinaturas (Guia: 5 m + 1 m/Esp; Nv 2: 10 m + 2 m/Esp · Livro Básico: alcance da aptidão Sensor)", "Bônus de Senjutsu (1 Chakra Senjutsu, ação livre): For +4, Dano Base +2, Precisão de Ataque +1, Precisão de Defesa +1, Acelerado, Dificuldades de Técnicas +1, Dureza de Corpo +1 (Livro Básico: + Chakra +20/Vitalidade +30 na lista; Guia: energia no Nv 2)"] },
  { id: "juuinka", nome: "Juuinka (Selo Amaldiçoado)", fonte: "H1 p. 54–56", tipo: "aptidao", ativacao: "Ação parcial", custo: "Ichi: 8 Vit; Ni: 4 Vit (exige Ichi)", duracao: "Contínua (ao desativar: fatigado 30 min)", beneficios: ["Ichi: 2 bônus à escolha (For +4, Dano Base +2, Precisão de Ataque +1, Precisão de Defesa +1, Dificuldades de Técnicas +1, Dureza de Corpo +1)", "Ni: todos os de Ichi + Acelerado e Chakra +20 (1×/cena) — ou trocar cada um por um bônus da lista de Ichi"] },
  { id: "shikigamiNoMai", nome: "Shikigami no Mai", fonte: "H1 p. 57–61", tipo: "aptidao", ativacao: "— (o corpo vira papel)", custo: "Pontos Kami (3× Espírito ou 3× Arte)", duracao: "Permanente enquanto tiver chakra ou PK; desativar é ação livre (perde os PK)", beneficios: ["Dano vai para os PK em vez da Vitalidade (fogo/Katon dobra)", "Kami Ninpou melhorado (+1 dano, +1 Dif)", "Revitalização dos Papéis (ação padrão: 1 chakra → 3 PK)", "Intocável (escapar de prisão física, ação padrão)"] },
  { id: "jinchuuriki", nome: "Modos Bijuu (Jinchuuriki)", fonte: "H1 p. 22", tipo: "poder", ativacao: "Presença: livre; Manto/Modo: parcial; Forma: ver texto", custo: "Ver tabela da Bijuu", duracao: "Ver tabela da Bijuu", beneficios: ["Os modos do Jinchuuriki vivem na seção Jinchuuriki do HUD — não duplicados aqui."], referencia: "jinchuuriki" },
  // v2.21.0 — Modos de aptidão (mesmo mecanismo dos demais modos;
  // só aparecem no HUD para quem tem a aptidão). Declarar antes do
  // ataque: o modo é consumido pelo próximo ataque corpo-a-corpo
  // que se qualifica (Golpe Atemi só desarmado); ataque à distância
  // não consome. Penalidades somam até −3 (LB p. 251).
  { id: "combateDefensivo", nome: "Combate Defensivo", fonte: "LB p. 58–60", tipo: "aptidao", ativacao: "Declarar antes do ataque (ação livre)", custo: "—", duracao: "Até o próximo ataque; +3 Esquiva até o início do próximo turno", beneficios: ["−2 de precisão no ataque corpo-a-corpo ou técnica de alcance toque", "+3 de Esquiva até o início do próximo turno", "Não combina com manobras/aptidões de manobra que dão bônus de precisão (Rasteira, Investida)"] },
  { id: "ataquePoderoso", nome: "Ataque Poderoso", fonte: "LB p. 68–69", tipo: "aptidao", ativacao: "Declarar antes do ataque (ação livre)", custo: "—", duracao: "Até o próximo ataque", beneficios: ["−1 de precisão no ataque corpo-a-corpo", "+1 de bônus de dano", "Com Ataque Múltiplo, vale no golpe escolhido", "Não combina com aptidão de manobra que conceda bônus de precisão ou de dano"] },
  { id: "golpeAtemi", nome: "Golpe Atemi", fonte: "LB p. 70", tipo: "aptidao", ativacao: "Declarar antes do ataque desarmado (ação livre)", custo: "—", duracao: "Até o próximo ataque", beneficios: ["−1 de precisão no ataque", "+2 de bônus de dano no ataque desarmado", "Sem bônus contra armadura completa (o mestre confirma)", "+2 de dano também no acerto crítico sem aptidão de manobra"] },
  { id: "apanharObjetos", nome: "Apanhar Objetos", fonte: "GAS p. 31", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de defesa", beneficios: ["Ao bloquear projétil apanha arma ou técnica e devolve como ação livre com precisão do Bloqueio e dano base original; Rebater Projétil como reação. Não responde a outro Apanhar Objeto."] },
  { id: "arremessar", nome: "Arremessar", fonte: "GAS p. 31-32", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["No Derrubar arremessa até 1m/Força (máx. 10m); colisão dano fixo = Força (máx. 10). Via Lutador só desarmado, via Guerreiro só armas."] },
  { id: "ataqueAtordoante", nome: "Ataque Atordoante", fonte: "LB p. 68", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Ação padrão, ataque corporal sem dano; Vigor Dif 7+Força ou atordoado até fim do próximo turno."] },
  { id: "ataqueGiratorio", nome: "Ataque Giratório", fonte: "LB p. 68", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Acerta todos no alcance corpo-a-corpo com 1 teste; cada alvo defende; pode usar armas pesadas."] },
  { id: "ataqueMultiplo", nome: "Ataque Múltiplo", fonte: "LB p. 68-69", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["2-3 ataques na mesma ação padrão dividindo dano base; defesa por ataque. Admite +1 outra manobra em um ataque dividido."] },
  { id: "ataqueProgressivo", nome: "Ataque Progressivo", fonte: "LB p. 69", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Exige Ataque Múltiplo e nenhuma outra aptidão de manobra além dele", "Se último golpe acertar, +2 rolagens contra última defesa, cada acerto +1 dano no último"] },
  { id: "bloquearArma", nome: "Bloquear Arma", fonte: "LB p. 69", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de defesa", beneficios: ["+1 precisão no Bloqueio vs armado corporal; margem 4+ Desarmar como livre; crítico desarma automático."] },
  { id: "chuteDuplo", nome: "Chute Duplo", fonte: "LB p. 70", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Chute Giratório no 1º golpe + chute comum; 1º acertando, 2º +1 precisão."] },
  { id: "chuteGiratorio", nome: "Chute Giratório", fonte: "LB p. 70", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Desarmado giratório com +2 dano; no Chute Duplo entra no 1º golpe."] },
  { id: "chuteInverso", nome: "Chute Inverso", fonte: "LB p. 70", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Ação padrão: Fintar + ataque desarmado sem defesa por Bloqueio."] },
  { id: "contragolpe", nome: "Contragolpe", fonte: "LB p. 70", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de defesa", beneficios: ["Bloquear Golpear com margem 4+ gera ataque oportuno; crítico/falha crítica inimiga, oportuno automático."] },
  { id: "derrubarAgressivo", nome: "Derrubar Agressivo", fonte: "LB p. 70", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Derrubar causando dano; Vigor Dif 2+CC para ficar de pé. Combina com Arremessar e Rasteira; base da Voadora."] },
  { id: "desarmeDistancia", nome: "Desarme à Distância", fonte: "GAS p. 32", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Desarmar à distância sem penalidade/dano; Nv2 dano normal -1 grau. Nenhuma outra manobra que afete Desarmar."] },
  { id: "estiloZuiQuan", nome: "Estilo Zui Quan", fonte: "GAS p. 32-33", tipo: "aptidao", ativacao: "Ação parcial (Nv2: livre)", custo: "—", duracao: "5 turnos; espera de 2 turnos p/ reentrar (Nv2: contínua, espera continua)", beneficios: ["Postura Punhos Bêbados por 5 turnos; Golpear desarmado finta grátis; atacantes 25% falha. Nv2 livre/contínuo."] },
  { id: "flechadaJoelho", nome: "Flechada no Joelho", fonte: "GAS p. 33-34", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Derrubar à distância sem penalidade/dano; Nv2 dano -1 grau, crítico lento. Nenhuma outra manobra que afete Derrubar."] },
  { id: "golpeCarate", nome: "Golpe Caratê", fonte: "LB p. 71", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Ignora até 2 dureza de corpo, até 10 contra objeto."] },
  { id: "instanciaFalange", nome: "Instância de Falange", fonte: "GAS p. 34-35", tipo: "aptidao", ativacao: "Ação parcial empunhando arma longa", custo: "—", duracao: "Até deslocar, ficar Caído ou soltar a arma longa", beneficios: ["Postura com arma longa; inimigo entrando a 1m gera ataque oportuno só com arma longa, sem impedir aproximação."] },
  { id: "rasteira", nome: "Rasteira", fonte: "LB p. 71", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Derrubar +1 precisão. Combina com Derrubar Agressivo; não com Ataque Poderoso/Combate Defensivo."] },
  { id: "seguirSombra", nome: "Seguir Sombra", fonte: "LB p. 71", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Após Arremessar, parcial para alcançar + padrão extra; extra sem manobras exceto Múltiplo/Progressivo. Exige acelerado."] },
  { id: "socoAgarrado", nome: "Soco Agarrado", fonte: "LB p. 72", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Ataque desarmado sem defesa por Bloqueio, só vs alvo desarmado/arma leve."] },
  { id: "socoGancho", nome: "Soco em Gancho", fonte: "LB p. 72", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Último golpe do Múltiplo +1 precisão e +1 dano; sem Progressivo/Poderoso."] },
  { id: "voadora", nome: "Voadora", fonte: "LB p. 72", tipo: "aptidao", ativacao: "Declarar antes da ação (modo)", custo: "—", duracao: "Até a próxima ação de ataque", beneficios: ["Investida com Derrubar Agressivo desarmado: -1 precisão, +2 dano, +3 Dif para não cair; sem Múltiplo nem acumular Poderoso."] },
  // v2.22.0 — Modos de tamanho (mesmo mecanismo dos demais modos; só
  // aparecem no HUD para quem tem o poder/aptidão). Ao ativar, o
  // tamanho efetivo do ator muda e os valores derivados (alcance CC,
  // deslocamento, Furtividade, Vitalidade quando permanente) se
  // recalculam; ao desativar, volta ao tamanho base (LB p. 271–272).
  { id: "baika", nome: "Baika no Jutsu", fonte: "LB p. 151–152", tipo: "poder", ativacao: "Ação de movimento", custo: "Nv 1: 1; Nv 4: 3; Nv 5: 4; Nv 6: 5 de chakra", duracao: "Contínua (o jogador escolhe quando encerrar)", beneficios: ["Nv 1: fica roliço (Nikudan Sensha)", "Nv 4: tamanho Grande; Nv 5: Enorme; Nv 6: Imenso", "A partir do Nv 4, itens e armas crescem junto (danos não mudam)", "Não pode usar Clone enquanto estiver sob efeito"] },
  { id: "monstroDeAgua", nome: "Monstro de Água", fonte: "H1 p. 13", tipo: "poder", ativacao: "Ação padrão", custo: "— (o livro não declara custo)", duracao: "Sustentada", beneficios: ["Tamanho Enorme", "Ataques corporais com os benefícios do Braço de Água (+3 de Espírito no lugar da Força)", "Funde-se com água já existente (o livro não declara a quantidade)"] },
  { id: "armaduraDeRaios", nome: "Armadura de Raios", fonte: "H1 p. 64–65", tipo: "aptidao", ativacao: "Ação parcial", custo: "Nv 1: 4; Nv 2: 6; Nv 3: 8 de chakra", duracao: "Nv 1 sustentada; Nv 2+ contínua", beneficios: ["Dureza de corpo 1/2/3 (maior vence)", "Deslocamento +5/+10/+15 m e acelerado", "Nv 2+: +1/+2 de dano em efeitos Nintaijutsu", "Ataques corporais sob Energizar Raiton (vantagem elemental no card)"] },
  { id: "yamataNoJutsu", nome: "Yamata no Jutsu", fonte: "H2 pp. 41–42", tipo: "aptidao", ativacao: "Ação de movimento", custo: "Nv 1: 5; Nv 2: 7 de chakra", duracao: "Contínua", beneficios: ["Forma de serpente Enorme (Nv 2: Imenso)", "Bônus em Destreza igual ao de Força e Vigor da forma", "+1 de Dureza de Corpo (Nv 2: +2)", "Incapaz de usar armas ou técnicas além das do Hebi Ninpou (sem selos, sem penalidade por combate próximo)"] },
  { id: "relampagoNegro", nome: "Relâmpago Negro", fonte: "H2 p. 104", tipo: "aptidao", ativacao: "Declarar antes do efeito (modo)", custo: "+2 de chakra por efeito Raiton", duracao: "Enquanto ligado", beneficios: ["Efeito Raiton: +2 de chakra e margem de crítico −2 (15–16 vira 13–16)", "Outro elemento: sem custo e sem bônus", "Não afeta Energizar; não acumula com Lâmina de Raios Nv 9"] },
  { id: "modoChou", nome: "Modo Chou (Controle de Caloria)", fonte: "LB p. 154", tipo: "poder", ativacao: "Ação parcial (Controle de Caloria Nv 3)", custo: "Verde: 3 Vit; Amarelo: 5 Vit; Vermelho: 7 Vit (1×/cena cada nível)", duracao: "1 cena (por pílulas: contínua por 3 turnos)", beneficios: ["Deixa de sofrer as penalidades da Resiliência", "Pode substituir Agilidade pelo dobro do nível do Baika Ninpou no deslocamento e em testes de Finta (sem aumento do Baika)", "Pré-requisito: Controle de Caloria, Vigor 14 (pílula colorida dispensa); Verde −3 Vit/+6 chakra/Força +2, Amarelo −5/+10/+4, Vermelho −7/+14/+6 e entra no Modo Chou — custo, chakra (teto da reserva), bônus de Força, ordem maior→menor e penalidade ao fim só via pílula são do sistema (LB p. 154–155)"] },
  // Decisao 14 (Ricardo 2026-12-28): Souma fundido/separado
  // (H2 pp.127-128). Ativo = fundidos (padrao); desativar =
  // separar. Estado guardado na flag soumaEstado da ficha.
  { id: "soumaFundidos", nome: "Souma — Fundidos", fonte: "H2 p. 127–128", tipo: "aptidao", ativacao: "Fundir: ação de movimento; separar: ação livre", custo: "—", duracao: "Até fundir/separar de novo", beneficios: ["Fundidos: Anatomia Gêmea (+2 Atletismo, −4 Disfarce, +1 Procurar, +1 Prontidão), Combate Conjunto, dano só no Hospedeiro, Regeneração Gêmea; Nv 2: Duas Visões (não pode ser flanqueado), Vida Partilhada, Membros Escondidos, Poder Partilhado", "Separados: Parasita funciona pela regra de Parceiro; Destruição Parasita (Nv 3) exige separados", "Combo de Elementos Gêmeos vale fundidos ou separados"] }
];

/**
 * v2.78.0 — Modos de manobra (pedido Ricardo): as aptidões de
 * manobra declaradas antes do ataque vivem como modos, mas só
 * UM defensivo e UM ofensivo por vez. Ativar um desliga o outro
 * da mesma classe (documents.ativarModo); estado legado com os
 * dois ofensivos aplica só um no ataque (efeitosModosAptidaoAtaque).
 */

/** v2.89.0 — 28 Aptidões de Manobra como modos (LB p.67: uma por ação ofensiva/defensiva, salvo exceções; Ricardo: 1 ataque+1 defesa). */
export const MODOS_MANOBRA_DETALHES = [
  { id: "apanharObjetos", classe: "defesa", coexisteCom: [] },
  { id: "arremessar", bonusDano:true, classe: "ataque", coexisteCom: ["derrubarAgressivo", "seguirSombra"] },
  { id: "ataqueAtordoante", classe: "ataque", coexisteCom: [] },
  { id: "ataqueGiratorio", classe: "ataque", coexisteCom: ["chuteGiratorio", "chuteDuplo"] },
  { id: "ataqueMultiplo", classe: "ataque", coexisteCom: ["ataquePoderoso", "ataqueProgressivo", "chuteDuplo", "socoGancho", "seguirSombra"] },
  { id: "ataquePoderoso", classe: "ataque", coexisteCom: ["ataqueMultiplo"] },
  { id: "ataqueProgressivo", bonusDano:true, classe: "ataque", coexisteCom: ["ataqueMultiplo", "seguirSombra"] },
  { id: "bloquearArma", bonusPrecisao:true, classe: "defesa", coexisteCom: ["contragolpe"] },
  { id: "chuteDuplo", bonusPrecisao:true, classe: "ataque", coexisteCom: ["ataqueMultiplo", "ataqueGiratorio", "chuteGiratorio"] },
  { id: "chuteGiratorio", bonusDano:true, classe: "ataque", coexisteCom: ["ataqueGiratorio", "chuteDuplo"] },
  { id: "chuteInverso", classe: "ataque", coexisteCom: [] },
  { id: "contragolpe", classe: "defesa", coexisteCom: ["bloquearArma"] },
  { id: "derrubarAgressivo", bonusDano:true, classe: "ataque", coexisteCom: ["arremessar", "rasteira", "voadora"] },
  { id: "desarmeDistancia", bonusDano:true, classe: "ataque", coexisteCom: [] },
  { id: "estiloZuiQuan", classe: "defesa", coexisteCom: [] },
  { id: "flechadaJoelho", bonusDano:true, classe: "ataque", coexisteCom: [] },
  { id: "golpeAtemi", bonusDano:true, classe: "ataque", coexisteCom: [] },
  { id: "golpeCarate", classe: "ataque", coexisteCom: [] },
  { id: "instanciaFalange", classe: "defesa", coexisteCom: [] },
  { id: "rasteira", bonusPrecisao:true, classe: "ataque", coexisteCom: ["derrubarAgressivo"] },
  { id: "seguirSombra", classe: "ataque", coexisteCom: ["arremessar", "ataqueMultiplo", "ataqueProgressivo"] },
  { id: "socoAgarrado", classe: "ataque", coexisteCom: [] },
  { id: "socoGancho", bonusPrecisao:true, bonusDano:true, classe: "ataque", coexisteCom: ["ataqueMultiplo"] },
  { id: "voadora", bonusDano:true, classe: "ataque", coexisteCom: ["derrubarAgressivo"] },
];
export function modoManobraPorId(id){ return MODOS_MANOBRA_DETALHES.find(m=>m.id===id) ?? null; }
/** v3.77.331 — Restrições das aptidões de manobra (LB p. 67-72;
 * GAS p. 31-36): uma por ação ofensiva/defensiva salvo exceção do
 * livro. Poderoso só com outra sem bônus de precisão/dano;
 * Progressivo exige Múltiplo e nenhuma outra além dele (Seguir
 * Sombra é a ação anterior que libera o ataque extra); Múltiplo
 * admite só 1 outra no ataque dividido (cadeia do Chute Duplo
 * conta como essa uma). Função pura: HUD, ativação e leitor
 * legado usam a mesma verdade. */
export function modosManobraValidos(idsBrutos) {
  const ids=[...new Set((Array.isArray(idsBrutos)?idsBrutos:[]).filter(id=>id==="combateDefensivo"||modoManobraPorId(id)))];
  const tem=(id)=>ids.includes(id);
  const nome=(id)=>modoPorId(id)?.nome ?? id;
  const invalido=(motivo)=>({ok:false,motivo});
  const defesa=ids.filter(id=>id==="combateDefensivo"||modoManobraPorId(id)?.classe==="defesa");
  if(defesa.length>1 && !(defesa.length===2&&tem("bloquearArma")&&tem("contragolpe")))
    return invalido(`Só uma aptidão de manobra defensiva por vez: ${defesa.map(nome).join(" + ")}.`);
  const ataque=ids.filter(id=>modoManobraPorId(id)?.classe==="ataque");
  if(tem("ataqueProgressivo")) {
    if(!tem("ataqueMultiplo")) return invalido("Ataque Progressivo exige Ataque Múltiplo ativo.");
    const outras=ataque.filter(id=>!["ataqueProgressivo","ataqueMultiplo","seguirSombra"].includes(id));
    if(outras.length) return invalido(`Ataque Progressivo não combina com outra aptidão de manobra além do Ataque Múltiplo: ${outras.map(nome).join(", ")}.`);
  }
  if(tem("ataquePoderoso")) {
    const bonus=ataque.filter(id=>id!=="ataquePoderoso"&&(modoManobraPorId(id)?.bonusPrecisao||modoManobraPorId(id)?.bonusDano));
    if(bonus.length) return invalido(`Ataque Poderoso não combina com aptidão de manobra que conceda bônus de precisão ou de dano: ${bonus.map(nome).join(", ")}.`);
    if(tem("seguirSombra")) return invalido("Ataque extra do Seguir Sombra só admite Ataque Múltiplo e Ataque Progressivo.");
  }
  if(tem("combateDefensivo")) {
    const bonus=ataque.filter(id=>modoManobraPorId(id)?.bonusPrecisao);
    if(bonus.length) return invalido(`Combate Defensivo não combina com aptidão de manobra que conceda bônus de precisão: ${bonus.map(nome).join(", ")}.`);
  }
  if(tem("seguirSombra")) {
    const outras=ataque.filter(id=>!["seguirSombra","arremessar","ataqueMultiplo","ataqueProgressivo"].includes(id));
    if(outras.length) return invalido(`Ataque extra do Seguir Sombra só admite Ataque Múltiplo e Ataque Progressivo: ${outras.map(nome).join(", ")}.`);
    if(tem("arremessar")&&tem("derrubarAgressivo")) return invalido("Seguir Sombra não vale se Arremessar foi executado com Derrubar Agressivo (LB p. 71).");
    // LB p. 71: idem se o Arremessar foi com Ataque Múltiplo —
    // Múltiplo só entra no ataque extra, depois do arremesso.
    if(tem("arremessar")&&tem("ataqueMultiplo")) return invalido("Seguir Sombra não vale se Arremessar foi executado com Ataque Múltiplo (LB p. 71); declare o Múltiplo só no ataque extra.");
  }
  // v3.77.358 lote B — dependências do próprio efeito:
  // Chute Duplo usa o Múltiplo p/ Giratório+comum (LB p. 70);
  // Soco em Gancho é o último golpe do Múltiplo (LB p. 72);
  // Voadora é Investida com Derrubar Agressivo (LB p. 72).
  if(tem("chuteDuplo")&&!tem("ataqueMultiplo")) return invalido("Chute Duplo exige Ataque Múltiplo ativo (LB p. 70).");
  if(tem("chuteDuplo")&&!tem("chuteGiratorio")) return invalido("Chute Duplo exige Chute Giratório ativo no 1º golpe (LB p. 70).");
  if(tem("socoGancho")&&!tem("ataqueMultiplo")) return invalido("Soco em Gancho exige Ataque Múltiplo ativo (LB p. 72).");
  if(tem("voadora")&&!tem("derrubarAgressivo")) return invalido("Voadora exige Derrubar Agressivo ativo (LB p. 72).");
  if(tem("ataqueMultiplo")) {
    let outras=ataque.filter(id=>!["ataqueMultiplo","seguirSombra"].includes(id));
    if(tem("chuteDuplo")) outras=outras.filter(id=>!["chuteDuplo","chuteGiratorio","ataqueGiratorio"].includes(id));
    if(outras.length>1||(tem("chuteDuplo")&&outras.length>0))
      return invalido("Ataque Múltiplo admite só 1 outra aptidão de manobra em um dos ataques divididos.");
  }
  // Pares sem exceção expressa continuam valendo um por vez,
  // salvo Poderoso+sem-bônus e Múltiplo+uma (regras acima).
  for(let i=0;i<ataque.length;i++) for(let j=i+1;j<ataque.length;j++) {
    const a=ataque[i],b=ataque[j];
    const par=modoManobraPorId(a)?.coexisteCom.includes(b)||modoManobraPorId(b)?.coexisteCom.includes(a);
    const poderosoSemBonus=(a==="ataquePoderoso"||b==="ataquePoderoso")
      && !modoManobraPorId(a==="ataquePoderoso"?b:a)?.bonusPrecisao
      && !modoManobraPorId(a==="ataquePoderoso"?b:a)?.bonusDano;
    const multiploUma=a==="ataqueMultiplo"||b==="ataqueMultiplo";
    if(!par&&!poderosoSemBonus&&!multiploUma)
      return invalido(`Só uma aptidão de manobra ofensiva por vez: ${nome(a)} + ${nome(b)} não combinam.`);
  }
  return {ok:true,motivo:""};
}
export function motivoModoManobra(ids,id) {
  if(!id||ids?.includes?.(id)) return "";
  const r=modosManobraValidos([...(ids??[]),id]);
  return r.ok?"":r.motivo;
}
/** v2.90.0 — Ataque Múltiplo (LB p.68-69): dano base total dividido igualmente, resto nos primeiros (10=5+5 ou 4+3+3). */
export function dividirDanoBaseAtaqueMultiplo(base, golpes){ const n=golpes===3?3:2, b=Math.max(0,Math.floor(finitoOu(base))), q=Math.floor(b/n), r=b-q*n; return Array.from({length:n},(_,i)=>q+(i<r?1:0)); }

/** Recarga de arma de disparo (decisão Ricardo 2026-12-22, livros
 * conferidos): arco não consome ação; besta leve = movimento e
 * pesada = padrão (LB p. 130; GAS p. 59–60); Saque Rápido reduz
 * leve p/ parcial e pesada p/ movimento (LB/GAS revisão). */
export function recargaArmaDisparo(armaId, saqueRapido=false){
  const id=String(armaId??"");
  if(/^arco/.test(id)) return "livre";
  if(id==="bestaLeve") return saqueRapido ? "parcial" : "movimento";
  if(id==="bestaPesada") return saqueRapido ? "movimento" : "padrao";
  return null;
}

/** Kurohigi (H2 p. 96–97; decisão Ricardo): evolução sequencial —
 * Nv 4 exige ter cumprido o Nv 3, não pula nível. */
export function nivelKurohigiEfetivo({tem=false,prestidigitacao=0,mecanismos=0}={}){
  if(!tem) return 0;
  const pres=finitoOu(prestidigitacao), mec=finitoOu(mecanismos);
  let nivel=1;
  if(pres>=10) nivel=2;
  if(nivel===2 && pres>=12 && mec>=12) nivel=3;
  if(nivel===3 && pres>=14) nivel=4;
  return nivel;
}

/** Arma de par em item único (Sai/Tonfa/Aian Nakkuru +1/+1, LB
 * p. 58–60, 130): sem Ambidestria usa só uma (dano de uma); com
 * Ambidestria soma as duas. Shuang Gou é par de itens (GAS p. 67:
 * 1 uma, 3 em par) — tratado em documents.danoArmaPar. */
export function danoArmaParItem(armaId, ambidestria=false){
  const tab=armaTabelaPorId(armaId);
  if(!tab || tab.id==="shuangGou" || !String(tab.danoTexto??"").includes("/")) return null;
  const partes=String(tab.danoTexto).split("/").map(x=>parseInt(x,10)).filter(Number.isFinite);
  if(partes.length<2) return null;
  return ambidestria ? partes[0]+partes[1] : partes[0];
}

/** v3.77.271 — Ambidestria (LB p. 60; GAS p. 23): armas
 * diferentes precisam mesmo atributo de dano, margem de crítico e
 * precisão; Shuang Gou só com outra igual (GAS p. 67). Retorna
 * motivos; vazio = compatível. Aviso, não bloqueio (Ricardo). */
export function incompatibilidadeAmbidestria(a,b){
  if(!a||!b) return [];
  const motivos=[];
  if((a.id==="shuangGou")!==(b.id==="shuangGou")) motivos.push("Shuang Gou só funciona com outra Shuang Gou");
  if(a.atributoDano&&b.atributoDano&&a.atributoDano!==b.atributoDano) motivos.push(`atributo de dano diferente (${a.atributoDano} × ${b.atributoDano})`);
  if(a.critico&&b.critico&&a.critico!==b.critico) motivos.push(`margem de crítico diferente (${a.critico} × ${b.critico})`);
  if(Number.isFinite(a.precisao)&&Number.isFinite(b.precisao)&&a.precisao!==b.precisao) motivos.push(`precisão diferente (${a.precisao} × ${b.precisao})`);
  return motivos;
}
/** Mãos necessárias: Longa/Pesada/Disparo e arma dupla/par em item
 * único ocupam as duas; Leve/Mediana/Arremesso uma (LB p. 128–134). */
export function maosNecessariasArma(arma){
  if(!arma) return 1;
  if(arma.duasMaos===true) return 2;
  if(["Longa","Pesada","Disparo"].includes(arma.categoria)) return 2;
  if(String(arma.danoTexto??"").includes("/")) return 2;
  return 1;
}
/** Estado das mãos a partir dos itens equipados (system.mao:
 * esquerda|direita|ambas; legado equipado sem mão ocupa direita,
 * depois esquerda). */
export function estadoMaos(itens=[]){
  const maos={esquerda:null,direita:null};
  const equipados=(Array.isArray(itens)?itens:[]).filter(i=>i?.system?.equipada);
  for(const i of equipados){
    const mao=i.system?.mao;
    if(mao==="ambas"){maos.esquerda??=i;maos.direita??=i;}
    else if(mao==="esquerda"||mao==="direita") maos[mao]??=i;
  }
  for(const i of equipados){
    if(i.system?.mao) continue;
    if(!maos.direita) maos.direita=i; else if(!maos.esquerda) maos.esquerda=i;
  }
  return {...maos,livres:["esquerda","direita"].filter(m=>!maos[m])};
}

export const MODOS_MANOBRA = {
  defensivo: ["combateDefensivo", ...MODOS_MANOBRA_DETALHES.filter(m=>m.classe==="defesa").map(m=>m.id)],
  ofensivo: MODOS_MANOBRA_DETALHES.filter(m=>m.classe==="ataque").map(m=>m.id)
};


/** v2.93.0 — Grupo da aba Modos (pedido Ricardo): Manobra
 * (aptidões de manobra + Combate Defensivo), Poder (Jinchuuriki,
 * Eremita/Sennin, Hachimon, Baika...) e Aptidão (Juuinka,
 * Sharingan, Byakugan...). Manobra vence o tipo "aptidao" do
 * catálogo; o resto segue o tipo declarado em MODOS. */
export function grupoDoModo(id) {
  if (id === "shunjutsu") return "aptidao";
  if (id === "combateDefensivo" || MODOS_MANOBRA_DETALHES.some((m) => m.id === id)) return "manobra";
  return modoPorId(id)?.tipo === "poder" ? "poder" : "aptidao";
}

/** v2.98.0 — Ficha de aptidão comum (prévia aprovada): uma ficha só,
 * a categoria muda subtítulo/selos/uso. Geral/Shinobi/Técnica/
 * Manobra/Combate; nível só em multinível; modo (Shunjutsu,
 * manobra, Combate Defensivo) vira selo vermelho + botão na ficha;
 * uso direto não é passiva. Sem página/custo. */
export const USOS_DIRETOS_APTIDAO = ["ataqueEmMovimento","dePe","rolamento","retiradaRapida","trespassar","oportunistaNv2","diligente"];
export function fichaAptidaoComum(det, nivel = 1) {
  if (!det) return { subtitulo: "Aptidão", selos: [], modoId: null };
  const cat = { Gerais: "Geral", "Técnicas": "Técnica" }[det.categoria] ?? det.categoria ?? "";
  const maximo = det.nivel3 ? 3 : det.nivel2 ? 2 : 1;
  const selos = [];
  if (maximo > 1) selos.push({ rotulo: `Nível ${Math.min(Math.max(1, nivel || 1), maximo)} de ${maximo}` });
  if (cat) selos.push({ rotulo: cat });
  let modoId = null;
  if (det.id === "shunjutsu") {
    modoId = "shunjutsu";
    selos.push({ rotulo: "Modo Shinobi", modo: true }, { rotulo: "1 chakra/turno" }, { rotulo: "Pergunta no início do turno" });
  } else if (det.id === "combateDefensivo" || modoManobraPorId(det.id)) {
    modoId = det.id;
    const classe = det.id === "combateDefensivo" ? "defesa" : modoManobraPorId(det.id).classe;
    selos.push({ rotulo: `Modo de ${classe}`, modo: true }, { rotulo: "1 de ataque + 1 de defesa" });
  } else if (USOS_DIRETOS_APTIDAO.includes(det.id)) {
    selos.push({ rotulo: "Uso direto" });
  } else if (det.acao || det.superficie) {
    selos.push({ rotulo: det.acao || ({acao:"Ação",reacao:"Reação",defesa:"Defesa",controle:"Controle",modo:"Modo"}[det.superficie] ?? "Uso") });
  } else {
    selos.push({ rotulo: "Passiva" });
  }
  if (APTIDOES_GENERICAS_ESCOLHA.some((g) => g.id === det.id))
    selos.push({ rotulo: "Genérica: pode repetir p/ outra escolha" });
  const subtitulo = det.id === "shunjutsu" ? "Aptidão Shinobi · Modo Shinobi"
    : cat === "Técnica" ? "Aptidão de Técnica"
    : cat === "Manobra" ? "Aptidão de Manobra"
    : cat ? `Aptidão ${cat}` : "Aptidão";
  return { subtitulo, selos, modoId };
}

/** v2.99.0 — Ficha de poder comum (prévia aprovada): dois modelos,
 * mesmo desenho da arma/aptidão. Efeito escolhido (1 escolha por
 * nível, vaga Aprender/Evoluir, pendente destacada) × técnica ganha
 * por nível (entra sozinha, acima esmaecida). Modelo em selo
 * vermelho; sem PP/página. */
export function fichaPoderComum(poder, { nivel = 1, escolhas = [], naturezaNome = "" } = {}) {
  const nv = Math.max(1, Math.min(10, nivel || 1));
  if (!poder) return { subtitulo: "Poder comum", selos: [], slots: [], slotsRotulo: "", podeEscolher: false };
  const ganha = poder.modelo === "tecnicas-ganhas";
  const selos = [];
  if (naturezaNome) selos.push({ rotulo: naturezaNome });
  if (poder.tipo && poder.tipo !== naturezaNome) selos.push({ rotulo: poder.tipo });
  selos.push({ rotulo: ganha ? "Técnicas ganhas por nível" : "Efeitos escolhidos (1 por nível)", modelo: true });
  selos.push({ rotulo: `Nível ${nv}` });
  let slots;
  if (ganha) {
    const vigentes = new Set(estadoEscolhaPoderComum(poder.id, { nivel: nv }).porNivel);
    slots = [...poder.efeitos].sort((a,b)=>(a.nivel??1)-(b.nivel??1)).map((e) => {
      const acima = (e.nivel ?? 1) > nv;
      return { nivel: e.nivel ?? 1, nome: e.nome, acima, pendente: false,
        estado: acima ? "acima do nível" : vigentes.has(e.id) ? "ganha por nível" : "substituída por nível maior" };
    });
  } else {
    const porSlot = new Map();
    for (const c of escolhas ?? []) if (!porSlot.has(c.nivel)) porSlot.set(c.nivel, c);
    const catalogo = new Map(efeitosEscolhiveisPoderComum(poder.id).map((e) => [e.id, e]));
    const aprendidos = efeitosAprendidosPoder(poder.id, [...porSlot.values()]);
    slots = Array.from({ length: nv }, (_, i) => i + 1).map((n) => {
      const c = porSlot.get(n);
      if (!c) return { nivel: n, nome: "escolha pendente", estado: "pendente", pendente: true, acima: false };
      const efeito = catalogo.get(c.efeitoId);
      if (!efeito) return { nivel: n, nome: "efeito desconhecido", estado: "pendente", pendente: true, acima: false };
      const acimaSlot = (c.tier ?? 0) === 0 && (efeito.nivel ?? 1) > n;
      const evolucaoInvalida = (c.tier ?? 0) > 0
        && (aprendidos.find((a) => a.efeitoId === c.efeitoId)?.tier ?? -1) < c.tier;
      const pendente = acimaSlot || evolucaoInvalida;
      return { nivel: n, nome: efeito.nome, pendente, acima: acimaSlot,
        estado: pendente ? "pendente" : (c.tier ?? 0) > 0 ? `evolução ${c.tier}` : "aprendido" };
    });
  }
  return { subtitulo: poder.tipo ? `Poder comum · ${poder.tipo}` : "Poder comum",
    selos, slots, slotsRotulo: ganha ? "Técnicas ganhas" : "Escolha de cada nível",
    podeEscolher: !ganha };
}

/** v2.99.0 — Poder restrito no mesmo desenho (adendo Ricardo):
 * container hijutsu/clã com selos de Propriedades, modelo em
 * vermelho (efeitos escolhidos × técnicas ganhas por nível). */
export function fichaPoderRestrito({ tipoRotulo = "", claNome = "", nivel = 1, poderRestrito = false } = {}) {
  const nv = Math.max(0, Math.min(10, nivel ?? 1));
  const selos = [];
  if (tipoRotulo) selos.push({ rotulo: tipoRotulo });
  if (claNome) selos.push({ rotulo: `Clã ${claNome}` });
  selos.push({ rotulo: poderRestrito ? "Efeitos escolhidos" : "Técnicas ganhas por nível", modelo: true });
  selos.push({ rotulo: `Nível ${nv}` });
  return { subtitulo: claNome ? `${tipoRotulo || "Poder restrito"} · Clã ${claNome}` : (tipoRotulo || "Hijutsu"),
    selos, podeEscolher: !!poderRestrito,
    slotsRotulo: poderRestrito ? "Efeitos do poder" : "Técnicas ganhas" };
}

/** Modo do catálogo MODOS por id (ou null). */
export function modoPorId(id) { return MODOS.find((m) => m.id === id) ?? null; }

/** Lê os modos ativos de um ator (flags shinobi-no-sho.modos).
 * Snapshot (quem lê não muta a flag viva) + dedupe de manobra no
 * leitor: estado legado/forjado com vários ofensivos (ou defensivos)
 * não empilha no ataque — fica o mais recente de cada classe e os
 * coexistentes do livro (coexisteCom, LB p. 67); ativar um já
 * desligava o outro, o leitor só fecha a porta do legado. */
/** Onda 143 — modo explicitamente desligado na flag (false/"false"/
 * {ativo:false}) não está ativo: quem grava usa {ativo:true} ou
 * apaga a chave; registro sem `ativo` (ataquePesado, esquiva do
 * Combate Defensivo) continua valendo como antes. v3.77.309 —
 * `ativo` presente e ≠ true (0/"0"/null/[]/1 forjados) também é
 * desligado na raiz: derivados/HUD/ficha liam lerModos cru e o
 * modo desligado bonificava (documents já filtrava, onda 179). */
const modoLigado = (m) => m !== undefined && m !== null && m !== false
  && m !== "false" && m !== 0
  && !(m && typeof m === "object" && "ativo" in m && m.ativo !== true);
export function lerModos(fonte) {
  if (!fonte) return {};
  const brutosBruto = fonte.flags?.["shinobi-no-sho"]?.modos ?? fonte._modos ?? {};
  const brutos = brutosBruto && typeof brutosBruto === "object"
    && !Array.isArray(brutosBruto) ? brutosBruto : {};
  const entradas = Object.entries(brutos)
    .filter(([, m]) => modoLigado(m))
    .map(([id, m]) => [id, m && typeof m === "object" ? { ...m } : m]);
  const classeDe = (id) => id === "combateDefensivo" ? "defesa" : modoManobraPorId(id)?.classe ?? null;
  const mantidos = [];
  // Dependências primeiro (lote B): chave fora de ordem não
  // derruba Progressivo/Chute Duplo/Voadora válidos.
  const prioridade = ["ataqueMultiplo", "derrubarAgressivo", "chuteGiratorio", "arremessar"];
  const ordenadas = [...entradas].sort((a, b) =>
    (prioridade.indexOf(a[0]) === -1 ? 99 : prioridade.indexOf(a[0]))
    - (prioridade.indexOf(b[0]) === -1 ? 99 : prioridade.indexOf(b[0])));
  for (const [id] of ordenadas) {
    const classe = classeDe(id);
    if (!classe) continue;
    if (modosManobraValidos([...mantidos,id]).ok) mantidos.push(id);
  }
  return Object.fromEntries(entradas.filter(([id]) => !classeDe(id) || mantidos.includes(id)));
}

/**
 * v2.21.0 — Efeitos dos modos de aptidão (Combate Defensivo,
 * Ataque Poderoso, Golpe Atemi) sobre um ataque. Função pura, para
 * teste sem Foundry. `modos` é o objeto de lerModos (chave = id do
 * modo ativo); `habilidadeId` é "cc" ou "cd"; `desarmado` é true
 * quando o ataque é desarmado (categoria "desarmado", sem poder);
 * `ehManobraEspecial` é true para Derrubar/Desarmar/etc. — a
 * manobra não causa dano (o bônus de dano não entra), mas a
 * penalidade de precisão vale, porque a manobra é um ataque
 * corpo-a-corpo (LB p. 263–264 trata a manobra especial como
 * ataque). Regras: Combate Defensivo LB p. 58–60 (−2 precisão,
 * +3 Esquiva até o próximo turno); Ataque Poderoso LB p. 68–69
 * (−1 precisão, +1 de bônus de dano); Golpe Atemi LB p. 70
 * (−1 precisão, +2 de bônus de dano no ataque desarmado).
 * Penalidades de fontes diferentes somam até −3 num mesmo teste
 * (LB p. 251). Bônus de dano soma na base (decisão SM4). Só
 * ataques de CC consomem os modos; ataque à distância não
 * consome (o modo fica armado para o próximo ataque de CC).
 * Devolve { penalidade, bonusDano, consumidos, notas, esquiva }:
 * `esquiva` é true quando o ataque consumiu o Combate Defensivo
 * (o +3 de Esquiva passa a valer até o início do próximo turno).
 */
/** v3.77.332 — Posturas (GAS p. 32–35): Zui Quan dura 5 turnos
 * e espera 2 p/ reentrar (Nv2 contínuo, espera continua);
 * Falange sai ao ficar Caído ou soltar a arma longa
 * (deslocamento é da mesa, sem mover token). Função pura. */
export function planoPosturaTurno(id, estado = null, { nivel = 1, esperaTurnos = 0, caido = false, armaLongaEquipada = true } = {}) {
  const int = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
  if (id === "instanciaFalange")
    return { acao: (caido === true || armaLongaEquipada !== true) ? "encerrar" : "continuo",
      turnosRestantes: 0, esperaTurnos: 0 };
  if (id !== "estiloZuiQuan") return { acao: "continuo", turnosRestantes: 0, esperaTurnos: 0 };
  if (!estado) {
    const espera = int(esperaTurnos, 2);
    return espera > 0 ? { acao: "espera", turnosRestantes: 0, esperaTurnos: espera - 1 }
      : { acao: "continuo", turnosRestantes: 0, esperaTurnos: 0 };
  }
  if (int(nivel, 2) >= 2) return { acao: "continuo", turnosRestantes: 0, esperaTurnos: 0 };
  const restantes = int(estado.turnosRestantes ?? 5, 5) - 1;
  return restantes > 0 ? { acao: "contar", turnosRestantes: restantes, esperaTurnos: 0 }
    : { acao: "encerrar", turnosRestantes: 0, esperaTurnos: 2 };
}
export function modosDefesaConsumiveis(modos, { tipo="", habilidadeId="", categoria="", somente=null } = {}) {
  const tem=(id)=>modoLigado((modos??{})[id]); const cat=String(categoria).trim().toLowerCase(); const ids=[];
  if (tipo==="bloqueio" && habilidadeId==="cc" && cat && cat!=="desarmado") { if(tem("bloquearArma"))ids.push("bloquearArma"); if(tem("contragolpe"))ids.push("contragolpe"); }
  if (tipo==="bloqueio" && habilidadeId==="cd" && tem("apanharObjetos")) ids.push("apanharObjetos");
  // P1 lote A: `somente` consome só o modo cujo gatilho fechou
  // (erro crítico do atacante = Contragolpe; Bloquear Arma fica
  // armado p/ a próxima defesa real, sem consumir sem aplicar).
  return Array.isArray(somente) ? ids.filter((id) => somente.includes(id)) : ids; // posturas (Zui Quan/Falange) duram turnos: nao consomem
}
/** Auditoria v358 lote B — consequência ESTRUTURADA dos modos de
 * defesa consumidos (fonte única; notas derivam daqui e o executor
 * em documents aplica de verdade): margem ≥ 4, crítico no
 * Bloqueio, falha crítica do atacante e devolução do Apanhar
 * Objetos com precisão/dano originais. Modo declarado antes da
 * defesa é a escolha do jogador registrada. */
export function consequenciasModosDefesa(consumidos, { margem=null, erroCriticoAtaque=false, precisaoBloqueio=null, danoBaseOriginal=null, criticoBloqueio=false, ataqueApanharObjeto=false } = {}) {
  const ids = Array.isArray(consumidos) ? consumidos : [];
  const cons = [];
  const margemOk = typeof margem === "number" && Number.isFinite(margem) && margem >= 4;
  // LB p. 69: crítico no Bloqueio desarma automaticamente;
  // margem 4+ libera Desarmar como ação livre.
  if (ids.includes("bloquearArma") && criticoBloqueio === true)
    cons.push({ tipo: "desarmarAutomatico", margem,
      nota: "Bloquear Arma (LB p. 69): acerto crítico no Bloqueio — o atacante é desarmado automaticamente." });
  else if (ids.includes("bloquearArma") && margemOk)
    cons.push({ tipo: "desarmarLivre", margem,
      nota: `Bloquear Arma (LB p. 69): margem ${margem} ≥ 4 — Desarmar como ação livre contra o atacante.` });
  // LB p. 70: crítico no bloqueio ou falha crítica do inimigo
  // = ataque oportuno como Sucesso Automático; margem 4+ oportuno.
  if (ids.includes("contragolpe") && (criticoBloqueio === true || erroCriticoAtaque === true))
    cons.push({ tipo: "oportunoAutomatico", margem,
      nota: `Contragolpe (LB p. 70): ${criticoBloqueio === true ? "acerto crítico no Bloqueio" : "falha crítica do atacante"} — ataque oportuno como sucesso automático.` });
  else if (ids.includes("contragolpe") && margemOk)
    cons.push({ tipo: "oportuno", margem,
      nota: `Contragolpe (LB p. 70): margem ${margem} ≥ 4 — ataque oportuno contra o atacante.` });
  // GAS p. 31: não responde a outro Apanhar Objeto; devolução
  // é Lançar Projétil c/ precisão do Bloqueio e dano original.
  if (ids.includes("apanharObjetos") && ataqueApanharObjeto !== true
    && typeof margem === "number" && margem > 0
    && typeof precisaoBloqueio === "number" && Number.isFinite(precisaoBloqueio)
    && typeof danoBaseOriginal === "number" && Number.isFinite(danoBaseOriginal))
    cons.push({ tipo: "devolver", margem, precisaoBloqueio, danoBaseOriginal,
      nota: `Apanhar Objetos (GAS p. 31): projétil apanhado — devolve como ação livre (Lançar Projétil) com precisão ${precisaoBloqueio} e dano base original ${danoBaseOriginal}, sem alteração.` });
  return cons;
}
export function notasModosDefesa(consumidos, ctx = {}) {
  return consequenciasModosDefesa(consumidos, ctx).map((c) => c.nota);
}
export function efeitosModosAptidaoAtaque(modos, { habilidadeId, desarmado = false, ehManobraEspecial = false, manobraEspecialId = null, investida = false, forca = 0, bonusForca = 0, cc = 0, agilidade = 0, hachimonNivel = 0, categoriaAlvo = null, nivelDesarmeDistancia = 1, nivelFlechadaJoelho = 1 } = {}) {
  // v3.77.331 — executor não empilha conjunto inválido legado/forjado.
  // Dependências primeiro: ordem das chaves não pode derrubar
  // Progressivo/Chute Duplo/Voadora válidos (lote B).
  const ordemMantidos=["ataqueMultiplo","derrubarAgressivo","chuteGiratorio","arremessar",
    ...Object.keys(modos??{}).reverse()];
  const mantidos=[]; for(const id of [...new Set(ordemMantidos)])
    if(modoLigado(modos[id]) && modosManobraValidos([...mantidos,id]).ok) mantidos.push(id);
  const tem = (id) => modoLigado((modos ?? {})[id])
    && (!(id==="combateDefensivo"||modoManobraPorId(id)) || mantidos.includes(id));
  const consumidos = [];
  const notas = [];
  let penalidade = 0;
  let bonusDano = 0;
  let bonusPrecisao = 0;
  let esquiva = false;
  let semDano = false;
  let ignorarDureza = 0;
  // v3.77.358 lote B — consequência estruturada (não só nota):
  // fluxo/direto executam Vigor, veto de Bloqueio, todos no
  // alcance, rolagens do Progressivo e arremesso.
  let semBloqueio = false;
  let todosAlcance = false;
  let difVigorAtordoante = null;
  let difVigorDerrubar = null;
  let rolagensProgressivo = 0;
  let arremessarDistancia = 0;
  let arremessarColisao = 0;
  let ajusteGrauManobra = 0;
  let criticoLento = false;
  let fintarIncluso = false;
  let seguirSombra = false;
  const extras = () => ({ semBloqueio, todosAlcance, difVigorAtordoante,
    difVigorDerrubar, rolagensProgressivo, arremessarDistancia,
    arremessarColisao, ajusteGrauManobra, criticoLento, fintarIncluso,
    seguirSombra });
  // Onda 80: modo corporal não consome nem bonifica CD — em CD só
  // Desarme à Distância/Flechada no Joelho (GAS p. 32-34); em CC
  // esses dois não entram.
  if (habilidadeId === "cd") {
    for (const id of ["desarmeDistancia", "flechadaJoelho"]) {
      if (!tem(id)) continue;
      if (manobraEspecialId !== (id==="desarmeDistancia" ? "desarmar" : "derrubar")) continue;
      consumidos.push(id);
      // GAS p. 32-34: Nv2 é compra (CD17/Int7 habilita comprar),
      // não automático por atributo — nível vem da aptidão.
      const nivel2 = (id==="desarmeDistancia" ? nivelDesarmeDistancia : nivelFlechadaJoelho) >= 2;
      if (nivel2) ajusteGrauManobra = -1; else semDano = true;
      if (id==="flechadaJoelho" && nivel2) criticoLento = true;
      notas.push(id==="desarmeDistancia"
        ? `Desarme à Distância (GAS p. 32): Desarmar à distância sem penalidade${nivel2 ? ", dano normal −1 grau (mín. 1); crítico arremessa a arma ½ Destreza para longe" : " e sem dano"}.`
        : `Flechada no Joelho (GAS p. 33–34): Derrubar à distância sem penalidade${nivel2 ? ", dano −1 grau (mín. 1) e crítico deixa lento até o fim do próximo turno" : " e sem dano"}; alvo fica Caído.`);
    }
    return { penalidade, bonusDano, bonusPrecisao, consumidos, notas, esquiva, semDano, ignorarDureza, ...extras() };
  }
  if (habilidadeId !== "cc") return { penalidade, bonusDano, bonusPrecisao, consumidos, notas, esquiva, semDano, ignorarDureza, ...extras() };
  // v2.24.0 — Hachimon Tonkou (LB p. 204, "Restrição de Bônus"):
  // com os portões abertos, todos os outros bônus de dano ou de
  // Força são anulados (valem só os bônus de Força por tamanho, o
  // bônus de dano de arma e os bônus cujo texto diga que podem ser
  // usados com o poder). As penalidades de precisão dos modos
  // continuam valendo (não são bônus) e os modos seguem consumidos.
  const hachimonAtivo = tem("hachimon");
  if (tem("combateDefensivo")) {
    consumidos.push("combateDefensivo");
    penalidade += -2;
    esquiva = true;
    notas.push("Combate Defensivo (LB p. 58–60): −2 de precisão; +3 de Esquiva até o início do próximo turno; não combina com Rasteira/Investida (bônus de precisão anulado).");
  }
  // v2.78.0 — só um modo ofensivo por vez: legado com Ataque
  // Poderoso + Golpe Atemi ativos aplica um só (Atemi desarmado,
  // Poderoso armado) e consome os dois p/ limpar o estado.
  const ofensivo = tem("golpeAtemi") && desarmado ? "golpeAtemi"
    : tem("ataquePoderoso") ? "ataquePoderoso"
    : tem("golpeAtemi") && desarmado ? "golpeAtemi" : null;
  if (tem("ataquePoderoso") && tem("golpeAtemi")) consumidos.push(ofensivo === "golpeAtemi" ? "ataquePoderoso" : "golpeAtemi");
  if (ofensivo === "ataquePoderoso") {
    consumidos.push("ataquePoderoso");
    penalidade += -1;
    if (!ehManobraEspecial && !hachimonAtivo) bonusDano += 1;
    notas.push(hachimonAtivo
      ? "Ataque Poderoso (LB p. 68–69): −1 de precisão; o +1 de bônus de dano é anulado com os portões do Hachimon abertos (LB p. 204)."
      : "Ataque Poderoso (LB p. 68–69): −1 de precisão; +1 de bônus de dano.");
  }
  if (ofensivo === "golpeAtemi") {
    consumidos.push("golpeAtemi");
    penalidade += -1;
    if (!ehManobraEspecial && !hachimonAtivo) bonusDano += 2;
    notas.push(hachimonAtivo
      ? "Golpe Atemi (LB p. 70): −1 de precisão; o +2 de bônus de dano é anulado com os portões do Hachimon abertos (LB p. 204)."
      : "Golpe Atemi (LB p. 70): −1 de precisão; +2 de bônus de dano no ataque desarmado (sem bônus contra armadura completa — o mestre confirma).");
  }

  // v2.89.0 — demais modos de ataque: consome e aplica números simples; resto vira nota p/ fluxo/mestre.
  // v3.77.224 — contexto do livro: modo fora do contexto não
  // consome nem bonifica (fica armado p/ a ação certa).
  const multiplo = tem("ataqueMultiplo");
  for (const m of MODOS_MANOBRA_DETALHES.filter(x=>x.classe==="ataque")) {
    if (!tem(m.id) || consumidos.includes(m.id)) continue;
    if (m.id==="golpeAtemi" && !desarmado) continue;
    if (m.id==="desarmeDistancia" || m.id==="flechadaJoelho") continue;
    if (m.id==="rasteira" && (manobraEspecialId!=="derrubar" || tem("combateDefensivo"))) continue;
    if (m.id==="socoGancho" && !multiplo) continue;
    if (m.id==="ataqueProgressivo" && !multiplo) continue;
    if (m.id==="chuteGiratorio" && !desarmado) continue;
    if (m.id==="golpeCarate" && !desarmado) continue; // LB p. 71: ataque desarmado
    if (m.id==="voadora" && !(investida && desarmado)) continue;
    if (m.id==="ataqueAtordoante" && ehManobraEspecial) continue;
    if (m.id==="derrubarAgressivo" && manobraEspecialId!=="derrubar" && !tem("voadora")) continue;
    // Arremessar consome no Derrubar (GAS p. 31-32); Seguir
    // Sombra consome no ataque extra, nunca na manobra que
    // arremessou (LB p. 71) — antes nenhum dos dois consumia.
    if (m.id==="arremessar" && manobraEspecialId!=="derrubar") continue;
    if (m.id==="seguirSombra" && ehManobraEspecial) continue;
    if (["chuteInverso","socoAgarrado"].includes(m.id) && !desarmado) continue;
    consumidos.push(m.id);
    if (m.id==="rasteira"||m.id==="socoGancho") bonusPrecisao+=1;
    if (!hachimonAtivo && (m.id==="chuteGiratorio"||m.id==="voadora")) bonusDano+=2;
    if (!hachimonAtivo && m.id==="socoGancho") bonusDano+=1;
    if (m.id==="voadora") penalidade+=-1;
    if (m.id==="ataqueAtordoante") { semDano=true;
      // LB p. 68: Dif 7+Força; bônus de Força entra até +2.
      difVigorAtordoante = 7 + Math.max(0, Math.trunc(finitoOu(forca)))
        + Math.min(2, Math.max(0, Math.trunc(finitoOu(bonusForca))));
      notas.push(`Ataque Atordoante (LB p. 68): ataque corporal sem dano; se acertar, o alvo testa Vigor Dif ${difVigorAtordoante} ou fica atordoado até o fim do próximo turno.`); continue; }
    if (m.id==="ataqueGiratorio") { todosAlcance=true; notas.push("Ataque Giratório (LB p. 68): um teste atinge todos no alcance corpo-a-corpo (marque os alvos); cada alvo defende separadamente; pode usar armas pesadas."); continue; }
    if (m.id==="chuteGiratorio") { todosAlcance=true; notas.push("Chute Giratório (LB p. 70): Giratório desarmado, +2 de bônus de dano; atinge todos no alcance corpo-a-corpo, cada alvo defende separadamente."); continue; }
    if (m.id==="ataqueProgressivo") {
      // LB p. 69: +2 rolagens; Agi 16 ou Hachimon 7 = +3.
      rolagensProgressivo = (finitoOu(agilidade) >= 16 || finitoOu(hachimonNivel) >= 7) ? 3 : 2;
      notas.push(`Ataque Progressivo (LB p. 69): se o último golpe do Ataque Múltiplo acertar, +${rolagensProgressivo} rolagens contra a última defesa; cada acerto soma +1 de dano ao último golpe.`); continue; }
    if (m.id==="golpeCarate") { ignorarDureza = Math.max(ignorarDureza, 2); notas.push("Golpe Caratê (LB p. 71): ataque desarmado ignora até 2 de dureza de corpo (até 10 contra objeto)."); continue; }
    if (m.id==="derrubarAgressivo") {
      if (manobraEspecialId==="derrubar" || tem("voadora"))
        difVigorDerrubar = 2 + Math.trunc(finitoOu(cc)) + (tem("voadora") ? 3 : 0);
      notas.push(`Derrubar Agressivo (LB p. 70): Derrubar causando dano; alvo testa Vigor Dif ${difVigorDerrubar ?? "2+CC"} para ficar de pé.`); continue; }
    if (m.id==="voadora") { difVigorDerrubar = 2 + Math.trunc(finitoOu(cc)) + 3;
      notas.push(`Voadora (LB p. 72): Investida desarmada com Derrubar Agressivo — −1 precisão, +2 dano, Vigor Dif ${difVigorDerrubar} para não cair; bônus da Investida não se aplicam, penalidades sim.`); continue; }
    if (m.id==="chuteDuplo") { notas.push("Chute Duplo (LB p. 70): Chute Giratório no 1º golpe + chute comum; se o 1º acertar, o 2º recebe +1 de precisão."); continue; }
    if (m.id==="chuteInverso") { semBloqueio=true; fintarIncluso=true;
      notas.push("Chute Inverso (LB p. 70): ação padrão Fintar + ataque desarmado; o alvo não pode se defender com Bloqueio."); continue; }
    if (m.id==="socoAgarrado") {
      // LB p. 72: só contra alvo desarmado ou com arma leve.
      const catAlvo = typeof categoriaAlvo === "string" ? categoriaAlvo.trim().toLowerCase() : "";
      semBloqueio = catAlvo === "desarmado" || catAlvo === "leve"; // LB p.72: desconhecida não veta
      notas.push(semBloqueio
        ? "Soco Agarrado (LB p. 72): ataque desarmado sem defesa por Bloqueio (alvo desarmado ou com arma leve)."
        : "Soco Agarrado (LB p. 72): alvo com arma que não é leve — a aptidão não se aplica e o Bloqueio continua válido."); continue; }
    if (m.id==="seguirSombra") { seguirSombra=true; notas.push("Seguir Sombra (LB p. 71): ataque extra após Arremessar bem-sucedido (exige acelerado; parcial p/ alcançar + padrão extra, sem contar no limite de deslocamento); extra só admite Múltiplo/Progressivo; alvo no ar sem Evadir/deslocamento e desprevenido em Esquiva/Antecipar; acerto arremessa p/ baixo, Caído e dano de queda sem redução por Acrobacia."); continue; }
    if (m.id==="rasteira") { notas.push("Rasteira (LB p. 71): +1 de precisão no Derrubar."); continue; }
    if (m.id==="socoGancho") { notas.push("Soco em Gancho (LB p. 72): último golpe do Ataque Múltiplo +1 precisão e +1 dano."); continue; }
    if (m.id==="arremessar") { arremessarDistancia = Math.min(10, Math.max(0, Math.trunc(finitoOu(forca))));
      arremessarColisao = arremessarDistancia;
      notas.push(`Arremessar (GAS p. 31–32): arremessa até ${arremessarDistancia} m p/ trás ou p/ cima (cai no fim do turno); colisão lateral dano fixo ${arremessarColisao}; outro alvo atingido defende contra o total original e, se falhar, ambos sofrem a colisão dividida por 2.`); continue; }
    notas.push(`Modo de manobra ${m.id} declarado — efeito do livro aplicado/notado no fluxo.`);
  }
  // LB p. 251: penalidades de fontes diferentes somam até −3.
  const penalidadeCap = Math.max(-3, penalidade);
  if (penalidadeCap !== penalidade) notas.push(`Penalidades limitadas a −3 no mesmo teste (LB p. 251): ${penalidade} → ${penalidadeCap}.`);
  return { penalidade: penalidadeCap, bonusDano, bonusPrecisao, consumidos, notas, esquiva, semDano, ignorarDureza, ...extras() };
}

/** v3.77.358 lote B — Zui Quan (GAS p. 32–33): 1d8 no início
 * do turno (Nv1); Nv2 sem confusão e duração contínua. */
export function planoZuiQuanTurno(dado, nivel = 1) {
  if (Math.trunc(finitoOu(nivel)) >= 2) return { acao: "normal", nota: "Estilo Zui Quan Nv 2 (GAS p. 33): sem confusão, duração contínua; espera de 2 rodadas p/ reentrar ao encerrar." };
  const d = Math.trunc(finitoOu(dado));
  if (d >= 1 && d <= 2) return { acao: "nada", nota: `Estilo Zui Quan (GAS p. 32–33): 1d8=${d} — não faz nada neste turno (gaguejando coisas sem sentido).` };
  if (d >= 3 && d <= 4) return { acao: "alvoProximo", nota: `Estilo Zui Quan (GAS p. 32–33): 1d8=${d} — ataca o alvo mais próximo neste turno.` };
  return { acao: "normal", nota: `Estilo Zui Quan (GAS p. 32–33): 1d8=${d || "?"} — age normalmente neste turno.` };
}
/** GAS p. 33: quem ataca o Zui Quan tem 25% de chance de
 * falha, que sensores não negam — 1d8 ≤ 2. */
export function falhaAtacanteZuiQuan(dado) {
  const d = Math.trunc(finitoOu(dado));
  return d >= 1 && d <= 2;
}
/** v3.77.358 lote B — Falange (GAS p. 34–35): entrar a 1 m gera
 * oportuno só com arma longa, sem impedir aproximação; Passo
 * Seguro evita; Cambalhota testa Acrobacia Dif 2+CC do defensor. */
export function planoFalangeOportuno({ passoSeguro = false, cambalhotaTotal = null, cc = 0 } = {}) {
  const difCambalhota = 2 + Math.trunc(finitoOu(cc));
  if (passoSeguro === true) return { gera: false, difCambalhota, nota: "Instância de Falange (GAS p. 34–35): Passo Seguro evita o ataque oportuno." };
  if (typeof cambalhotaTotal === "number" && Number.isFinite(cambalhotaTotal))
    return cambalhotaTotal >= difCambalhota
      ? { gera: false, difCambalhota, nota: `Instância de Falange (GAS p. 34–35): Cambalhota ${cambalhotaTotal} ≥ Dif ${difCambalhota} — sem ataque oportuno.` }
      : { gera: true, difCambalhota, nota: `Instância de Falange (GAS p. 34–35): Cambalhota ${cambalhotaTotal} < Dif ${difCambalhota} — ataque oportuno com a arma longa, sem impedir a aproximação.` };
  return { gera: true, difCambalhota, nota: "Instância de Falange (GAS p. 34–35): inimigo entrando a 1 m gera ataque oportuno só com a arma longa, sem impedir a aproximação e sem aumentar o máximo de oportunos." };
}
/** v3.77.358 lote B — Anular Técnica (LB p. 266–267): LM
 * resistido contra o teste da técnica inimiga. */
export function resultadoAnularTecnica(totalLM, totalInimigo) {
  const lm = finitoOu(totalLM, NaN), ini = finitoOu(totalInimigo, NaN);
  if (!Number.isFinite(lm) || !Number.isFinite(ini)) return { vencedor: null, nota: "Anular Técnica (LB p. 266–267): compare o total do LM com o teste de ataque da técnica inimiga." };
  if (lm > ini) return { vencedor: "defesa", nota: `Anular Técnica (LB p. 266–267): LM ${lm} vence ${ini} — técnica anulada pelo revide.` };
  if (lm < ini) return { vencedor: "ataque", nota: `Anular Técnica (LB p. 266–267): LM ${lm} perde p/ ${ini} — a técnica inimiga não foi anulada.` };
  return { vencedor: "refazer", nota: `Anular Técnica (LB p. 266–267): empate ${lm} × ${ini} — refaça os testes (LB p. 249).` };
}

/** v3.77.358 lote B2 — geometria em metros (1 quadrado = 1 m,
 * GAS p. 98): distância entre bordas de retângulos {x,y,largura,
 * altura} (canto superior esquerdo). Adjacente = 0. Entrada
 * forjada (string/bool/NaN) devolve null — não cunha alcance. */
export function distanciaBordasM(a, b) {
  const ret = (r) => {
    if (!r || typeof r !== "object") return null;
    const num = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
    const x = num(r.x), y = num(r.y);
    const largura = num(r.largura) > 0 ? num(r.largura) : 1;
    const altura = num(r.altura) > 0 ? num(r.altura) : 1;
    return x === null || y === null ? null : { x, y, largura, altura };
  };
  const ra = ret(a), rb = ret(b);
  if (!ra || !rb) return null;
  const dx = Math.max(0, Math.max(ra.x - (rb.x + rb.largura), rb.x - (ra.x + ra.largura)));
  const dy = Math.max(0, Math.max(ra.y - (rb.y + rb.altura), rb.y - (ra.y + ra.altura)));
  return Math.hypot(dx, dy);
}
/** Ataque/Chute Giratório (LB p. 68, 70): TODAS as criaturas
 * dentro do alcance corpo-a-corpo (bordas ≤ alcance, mesma
 * convenção do flanqueamento) — medido dos tokens, marcação T
 * é só fallback sem cena. Devolve ids na ordem dos candidatos. */
export function alvosNoAlcanceCC(origem, candidatos, alcanceM) {
  const alcance = typeof alcanceM === "number" && Number.isFinite(alcanceM)
    ? Math.min(20, Math.max(0, alcanceM)) : null;
  if (alcance === null || !Array.isArray(candidatos)) return [];
  const ids = [];
  for (const c of candidatos) {
    if (!c || typeof c !== "object" || c.id == null || c.id === origem?.id) continue;
    const d = distanciaBordasM(origem, c);
    if (d !== null && d <= alcance && !ids.includes(c.id)) ids.push(c.id);
  }
  return ids;
}
/** Arremessar (GAS p. 31–32): direção declarada/derivada fecha a
 * consequência. P/ cima: cai no fim do turno (altura = distância
 * arremessada), sem colisão lateral. Lateral em obstáculo: dano
 * fixo = Força (máx. 10). Em outro alvo: ele defende contra o
 * total do ataque original; falhando, AMBOS sofrem a colisão
 * dividida por 2 (p/ cima, LB p. 26). Movimento do token é do
 * jogador — aqui só a conta estruturada. */
export function planoArremessarDirecao({ direcao = "tras", distanciaM = 0,
  colisao = 0, obstaculo = false, outroAlvo = false, totalAtaque = null } = {}) {
  const dir = ["cima", "tras", "lateral"].includes(direcao) ? direcao : "tras";
  const dist = Math.min(10, Math.max(0, Math.trunc(finitoOu(distanciaM))));
  const col = Math.min(10, Math.max(0, Math.trunc(finitoOu(colisao))));
  const total = typeof totalAtaque === "number" && Number.isFinite(totalAtaque)
    ? Math.trunc(totalAtaque) : null;
  if (dir === "cima") return { direcao: dir, distanciaM: dist, alturaM: dist,
    caiFimTurno: true, danoColisao: 0, danoCadaColisao: 0,
    difDefesaOutroAlvo: null,
    nota: `Arremessado p/ cima até ${dist} m: cai no fim do turno (GAS p. 31–32).` };
  if (outroAlvo === true) return { direcao: dir, distanciaM: dist, alturaM: 0,
    caiFimTurno: false, danoColisao: col, danoCadaColisao: Math.ceil(col / 2),
    difDefesaOutroAlvo: total,
    nota: `Arremessado contra outro alvo: ele defende contra o total original${total === null ? "" : ` (Dif ${total})`}; se falhar, ambos sofrem ${Math.ceil(col / 2)} de dano fixo de colisão (${col} ÷ 2, p/ cima — GAS p. 31–32; LB p. 26).` };
  if (obstaculo === true) return { direcao: dir, distanciaM: dist, alturaM: 0,
    caiFimTurno: false, danoColisao: col, danoCadaColisao: 0,
    difDefesaOutroAlvo: null,
    nota: `Arremessado lateralmente contra obstáculo: dano fixo ${col} de colisão (Força, máx. 10 — GAS p. 31–32).` };
  return { direcao: dir, distanciaM: dist, alturaM: 0, caiFimTurno: false,
    danoColisao: 0, danoCadaColisao: 0, difDefesaOutroAlvo: null,
    nota: `Arremessado até ${dist} m p/ trás (GAS p. 31–32); mova o token — colisão lateral causaria dano fixo ${col}.` };
}
/** Seguir Sombra (LB p. 71): exige acelerado; acerto no ar
 * arremessa p/ baixo — Caído + dano de queda (1 fixo/m, teto
 * 2×Vigor, LB p. 275) SEM redução por Acrobacia. Altura é a do
 * arremesso p/ cima que abriu o Seguir. */
export function planoQuedaSeguirSombra({ acelerado = false, alturaM = 0, vigor = 0 } = {}) {
  const altura = Math.min(99, Math.max(0, Math.trunc(finitoOu(alturaM))));
  const teto = 2 * Math.min(99, Math.max(0, Math.trunc(finitoOu(vigor))));
  if (acelerado !== true) return { ok: false, danoQuedaFixo: 0,
    semAcrobacia: true, alturaM: altura,
    motivo: "Seguir Sombra exige estar acelerado (LB p. 71)." };
  return { ok: true, danoQuedaFixo: Math.min(teto, altura),
    semAcrobacia: true, alturaM: altura,
    nota: `Seguir Sombra (LB p. 71): alvo arremessado p/ baixo de ${altura} m — Caído e ${Math.min(teto, altura)} de dano fixo de queda (1/m, teto 2×Vigor, sem redução por Acrobacia; LB p. 275). Você pousa ao chão no fim do turno.` };
}
/** Instância de Falange (GAS p. 34–35): gatilho é ADENTRAR a
 * área de 1 m ao redor (bordas) — já estar dentro não gera de
 * novo; Passo Seguro evita. Cambalhota decide em
 * planoFalangeOportuno (Dif 2+CC). */
export function gatilhoFalangeMovimento({ distanciaAntesM = null,
  distanciaDepoisM = null, passoSeguro = false } = {}) {
  if (passoSeguro === true) return false;
  const antes = typeof distanciaAntesM === "number" && Number.isFinite(distanciaAntesM) ? distanciaAntesM : null;
  const depois = typeof distanciaDepoisM === "number" && Number.isFinite(distanciaDepoisM) ? distanciaDepoisM : null;
  if (antes === null || depois === null) return false;
  return antes > 1 && depois <= 1;
}

/**
 * v2.21.0 — Validade do +3 de Esquiva do Combate Defensivo
 * (LB p. 58–60: até o início do próximo turno). `registro` é o
 * que foi gravado ao consumir o modo: { rodada, turno } do combate
 * no momento do ataque (null fora de combate). `combate` é o
 * combate atual: { rodada, turno, indiceAtor } — indiceAtor é a
 * posição do combatente do ator em game.combat.turns (−1 fora do
 * combate). O bônus vale até o turno do ator começar de novo:
 * se o turno do ator é depois do turno do consumo na mesma rodada,
 * expira no turno dele dessa rodada; senão, na rodada seguinte.
 * Fora de combate (registro sem rodada/turno), vale enquanto não
 * houver combate; combate encerrado expira o bônus.
 */
export function esquivaCombateDefensivoValida(registro, combate) {
  if (!registro) return false;
  if (registro.rodada == null || registro.turno == null) return combate == null;
  if (!combate) return false;
  if (combate.indiceAtor == null || combate.indiceAtor < 0) return false;
  const proximaRodada = combate.indiceAtor > registro.turno ? registro.rodada : registro.rodada + 1;
  return combate.rodada < proximaRodada || (combate.rodada === proximaRodada && combate.turno < combate.indiceAtor);
}

/**
 * Ataques que podem ser o ataque da Investida (LB p. 263–264): um
 * único ataque corpo-a-corpo (Golpear) ou uma manobra especial
 * (Atropelar, Derrubar ou Empurrar).
 */
export const ATAQUES_INVESTIDA = ["golpear", "atropelar", "derrubar", "empurrar"];

/**
 * Técnicas que o livro permite EXPLICITAMENTE com a Investida
 * (exceções à regra geral — "a menos que a técnica diga o contrário",
 * LB p. 263–264).
 * - Lâmina de Raios Nv 5+: atacar com a técnica usando Investida
 *   (+2 de dano, +1 por nível seguinte — LB p. 109).
 * - Tsunoori: ataca avançando com a manobra Atropelar (H1 p. 41–42).
 * Kyoudo Kyouka (LB p. 102–103) também permite ("pode usar o ataque
 * desarmado em manobras comuns, como Investida") — ataque desarmado
 * comum já é o Golpear da Investida, sem exceção de técnica.
 */
export const EXCECOES_INVESTIDA = [
  { efeitoId: "laminaDeRaios", nivelMin: 5, fonte: "LB p. 109", nota: "Nv 5+: atacar com a técnica usando Investida (+2 de dano, +1 por nível seguinte, aplicado no danoBase; guarda aberta: oportuno do alvo que esquiva/antecipa, executado no fluxo)." },
  { efeitoId: "tsunoori", nivelMin: 8, fonte: "H1 p. 41–42", nota: "Ataca avançando com a manobra Atropelar (Dano de Arma 6)." }
];

/**
 * Veto da Investida (modo ativo): o que não pode ser usado com ela.
 * acao: { tipo, id, efeitoId? } — tipo: "manobra" | "ataque" | "poder" |
 *   "efeito" | "postura" | "samurai" | "invocar" | "marionete".
 * flags: { temCombateDefensivo }.
 * Regras aplicadas (só o que o livro diz):
 * - A ação completa já gastou Padrão + Movimento (LB p. 254–255):
 *   com o modo ativo, só o que cabe na ação parcial, nas livres e nas
 *   reações — mais os ataques da própria Investida.
 * - O ataque da Investida é só corpo a corpo ou Atropelar/Derrubar/
 *   Empurrar; técnicas de toque são vetadas (LB p. 263–264).
 * - Combate Defensivo não pode ser usado com a Investida (LB p. 58–60).
 * - Defesa Total desiste dos ataques do turno (LB p. 265).
 * - Yojinbo é uma Investida própria (H1 p. 77).
 * @returns {string|null} motivo do veto, ou null se permitido.
 */
export function vetoInvestida(acao, flags = {}) {
  if (!acao) return null;
  if (acao.tipo === "manobra") {
    if (ATAQUES_INVESTIDA.includes(acao.id)) return null;
    if (acao.id === "investida") return null;
    // A manobra que não está no catálogo (ex.: uma ferramenta, cuja
    // ação efetiva vem dos dados do item) usa os grupos informados.
    const grupos = acao.grupos ?? categoriasAcaoManobra(acao.id, flags);
    if (grupos.includes("parcial") || grupos.includes("livre") || grupos.includes("reacao")) return null;
    if (grupos.includes("postura") || grupos.includes("posicao") || grupos.includes("mesma")) return null;
    return "Investida: a ação completa já gastou Padrão + Movimento (LB p. 254–255); o ataque da Investida é só Golpear ou Atropelar/Derrubar/Empurrar (LB p. 263–264).";
  }
  if (acao.tipo === "ataque") {
    if (acao.id === "cc") return null;
    return "Investida: o ataque tem que ser corpo a corpo (LB p. 263–264).";
  }
  if (acao.tipo === "poder") {
    if (EXCECOES_INVESTIDA.some((e) => e.efeitoId === acao.efeitoId)) return null;
    return "Investida: o ataque é corporal ou manobra especial — técnicas não valem; técnicas de toque são vetadas (LB p. 263–264).";
  }
  if (acao.tipo === "efeito") {
    if (acao.id === "tsunoori") return null;
    return "Investida: o ataque é corporal ou manobra especial (LB p. 263–264).";
  }
  if (acao.tipo === "postura") {
    if (acao.id === "defesaTotal") return "Defesa Total desiste dos ataques do turno (LB p. 265) — não combina com a Investida.";
    if (acao.id === "defensiva" && flags.temCombateDefensivo) return "Combate Defensivo não pode ser usado com a Investida (LB p. 58–60).";
    return null;
  }
  if (acao.tipo === "samurai") {
    if (acao.id === "yojinbo") return "Yojinbo é uma Investida própria — não combina com o modo Investida; use um ou outro (H1 p. 77).";
    if (acao.id === "corteChakra" || acao.id === "laminaChakra") return "Investida: o ataque é corporal ou manobra especial — técnicas de sabre não valem (LB p. 263–264).";
    if (acao.id === "corteRapido") return "Investida: o ataque é só Golpear ou Atropelar/Derrubar/Empurrar — o Corte Rápido (Iaido) não vale (LB p. 263–264; H1 p. 77).";
    if (acao.id === "iaigiri") return "Investida: o Iaigiri só é usado como Golpe de Misericórdia — ação completa, já gasta (LB p. 254–255; H1 p. 78).";
    if (acao.id === "hadan") return "Investida: o Hadan é uma ação completa — a do turno já foi gasta (LB p. 254–255; H1 p. 77).";
    return null;
  }
  if (acao.tipo === "invocar") return "Investida: invocar é um poder — não é o ataque da Investida (LB p. 263–264).";
  if (acao.tipo === "marionete") return "Investida: o ataque da marionete é à distância (CD) — a Investida é só corpo a corpo (LB p. 263–264; H2 p. 86).";
  return null;
}

/* =========================================================================
 * v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86).
 * Funções puras e testáveis das manobras que faltavam: Fintar,
 * Atrasar Iniciativa, manobras especiais (CC −2 e quem remove o −2),
 * Empurrar, escape do Agarrar, Lançar Projétil, posturas e as previsões
 * Anular/Superar Técnica.
 * ========================================================================= */

/** Manobras especiais que a aptidão Guerreiro permite com cada categoria de arma (LB p. 58–60; GAS p. 27 revisão *). */
export const GUERREIRO_MANOBRAS = {
  leve: ["desarmar"],
  mediana: ["atropelar", "derrubar", "desarmar"],
  longa: ["atropelar", "derrubar", "desarmar", "empurrar"],
  pesada: ["atropelar", "derrubar", "desarmar", "empurrar"]
};

/** Normaliza uma categoria de arma/aptidão ("Leves" → "leve", "Mediana" → "mediana"). */
export function normalizarCategoriaArma(categoria) {
  return textoTrim(categoria).toLowerCase().replace(/s$/, "");
}

/**
 * Ajuste de precisão das manobras especiais (LB p. 267–268): teste de CC −2.
 * O −2 NÃO vale: desarmado com Lutador; com arma que permite a manobra;
 * com a aptidão Guerreiro e a arma na categoria escolhida; com espada leve
 * ou mediana e a aptidão Espadachim (exceto Agarrar, que exige as mãos
 * livres — H1 p. 76). Com Guerreiro E a arma já permitindo a manobra, +1
 * (LB p. 58–60). Guerreiro não vale para Agarrar (nenhuma categoria lista
 * Agarrar — LB p. 58–60; GAS p. 27).
 * @returns {{ajuste:number, nota:string}} ajuste somado à precisão de CC.
 */
export function ajusteManobraEspecial(opts = {}) {
  const { manobraId = "", armado = false, categoriaArma = "", armaPermite = false,
    temLutador = false, temGuerreiro = false, categoriasGuerreiro = [],
    temEspadachim = false, espadaLeveMediana = false } = opts;
  if (manobraId === "agarrar") {
    if (armaPermite) return { ajuste: 0, nota: "Arma que permite Agarrar: sem o −2 (LB p. 267–268)." };
    if (!armado && temLutador) return { ajuste: 0, nota: "Lutador: sem o −2 em Agarrar desarmado (LB p. 58–60)." };
    return { ajuste: -2, nota: "Agarrar: teste de CC −2 (LB p. 267–268). O Espadachim não remove o −2 aqui — Agarrar exige as mãos livres (H1 p. 76)." };
  }
  if (!armado) {
    if (temLutador) return { ajuste: 0, nota: "Lutador: sem o −2 em manobras especiais desarmado (LB p. 58–60)." };
    return { ajuste: -2, nota: "Manobra especial: teste de CC −2 (LB p. 267–268)." };
  }
  const cat = normalizarCategoriaArma(categoriaArma);
  const guerreiroVale = temGuerreiro
    && (categoriasGuerreiro ?? []).map(normalizarCategoriaArma).includes(cat)
    && (GUERREIRO_MANOBRAS[cat] ?? []).includes(manobraId);
  if (guerreiroVale && armaPermite) return { ajuste: 1, nota: "Guerreiro: a arma já permitia a manobra — +1 de precisão (LB p. 58–60)." };
  if (guerreiroVale) return { ajuste: 0, nota: "Guerreiro: sem o −2 com arma da categoria escolhida (LB p. 58–60)." };
  if (armaPermite) return { ajuste: 0, nota: "Arma que permite a manobra: sem o −2 (LB p. 267–268)." };
  if (temEspadachim && espadaLeveMediana) return { ajuste: 0, nota: "Espadachim: sem o −2 com espada leve ou mediana (H1 p. 76)." };
  return { ajuste: -2, nota: "Manobra especial com arma que não a permite: teste de CC −2 (LB p. 267–268)." };
}

/** Dif do teste de Fintar: teste resistido — 9 + Prontidão do alvo (LB p. 263). */
export function difFintar(prontidaoAlvo) { return 9 + finitoOu(prontidaoAlvo); } // onda 208: "5" concatenava ("95")

/** Menor iniciativa a que se pode atrasar: −10 − nível da iniciativa (LB p. 262). */
export function limiteAtrasarIniciativa(iniciativa) { return -10 - finitoOu(iniciativa); } // onda 208

/** Distância do Empurrar (LB p. 268): 1 m + 1 m por 4 pontos de diferença. */
export function distanciaEmpurrar(diferenca) { return 1 + Math.floor(Math.max(0, finitoOu(diferenca)) / 4); } // onda 208

/** Dif do Escapar do Agarrar (LB p. 267–268): Dif 4 + CC ou 7 + Força do agarrador, à escolha do atacante. */
export function difEscaparAgarrar(ccAtacante, forcaAtacante) {
  return { porCC: 4 + finitoOu(ccAtacante), porForca: 7 + finitoOu(forcaAtacante) }; // onda 208
}

/**
 * Dano base do Lançar Projétil (LB p. 264): (Des ÷ 2) + Dano de Arma;
 * com a mesma quantidade de projéteis na outra mão, o Dano de Arma dobra.
 */
export function danoBaseLancarProjetil(des, danoArma, duasMaos = false) {
  return Math.ceil(finitoOu(des) / 2)
    + finitoOu(danoArma) * (ligadoOu(duasMaos) ? 2 : 1); // onda 208
}

/** Bônus de Esquiva da postura: Lutar na Defensiva +2, Defesa Total +3 (LB p. 265). */
export function bonusPosturaEsquiva(postura) {
  return postura === "defensiva" ? 2 : postura === "defesaTotal" ? 3 : 0;
}

/** Penalidade de precisão no ataque corporal em Lutar na Defensiva: −3, ou −2 com Combate Defensivo (LB p. 265). */
export function penalidadePosturaDefensiva(temCombateDefensivo) {
  return ligadoOu(temCombateDefensivo) ? -2 : -3; // onda 208
}

/** Bônus de Antecipar (LM) em Defesa Total: +3 (LB p. 265). */
export function bonusPosturaAntecipar(postura) { return postura === "defesaTotal" ? 3 : 0; }

/**
 * Anular Técnica (LB p. 266–267): a diferença de nível entre as técnicas
 * não pode passar de 1.
 * @returns {{ok:boolean, aviso:string}}
 */
export function validarAnularTecnica(nivelProprio, nivelInimigo) {
  const nivelOu = (v) => (v == null ? 0 : finitoOu(v, NaN));
  const a = nivelOu(nivelProprio), b = nivelOu(nivelInimigo);
  const dif = Math.abs(a - b);
  if (!Number.isFinite(dif) || dif > 1) return { ok: false, aviso: `Anular Técnica: a diferença de nível entre as técnicas não pode passar de 1 (sua: ${a}, inimiga: ${b} — LB p. 266–267).` };
  return { ok: true, aviso: "" };
}

/**
 * Superar Técnica (LB p. 266–267): o dano base da sua técnica precisa
 * ser MAIOR que o da técnica inimiga (aplicando as vantagens elementais);
 * o dano base causado é a diferença.
 * @returns {{ok:boolean, danoBase:number, aviso:string}}
 */
export function danoSuperarTecnica(danoBaseProprio, danoBaseInimigo) {
  const dif = finitoOu(danoBaseProprio) - finitoOu(danoBaseInimigo); // onda 208
  if (dif <= 0) return { ok: false, danoBase: 0, aviso: "Superar Técnica: o dano base da sua técnica precisa ser maior que o da técnica inimiga (LB p. 266–267)." };
  return { ok: true, danoBase: dif, aviso: "" };
}

/** Armas que o efeito Criar Arma NÃO pode criar (LB p. 95–96). */
export const CRIAR_ARMA_EXCLUIDAS = ["Kage Fushä", "Lâmina Reta", "Leque Gigante"];

/**
 * Valida o uso do efeito Criar Arma (LB p. 95–96; GAS p. 57–58).
 * Disponibilidade do efeito (nível do poder, categoria, arma de fogo)
 * NÃO é pré-requisito com aviso: sem o nível ou a aptidão exigida, o
 * efeito não existe para aquele uso — o método avisa e não rola (o
 * mesmo padrão de rollEsquivaDeRisco, que exige a aptidão).
 * @param {{nivelPoder:number, categoria:string, pesada:boolean, tamanhoAcimaMedio:boolean, armaFogo:boolean, temUsarPolvora:boolean, nomeArma:string, temFuumaCriadas:boolean}} opts
 * @returns {{ok:boolean, avisos:string[]}}
 */
export function criarArmaValidar(optsBruto = {}) {
  const opts = optsBruto && typeof optsBruto === "object" ? optsBruto : {};
  const avisos = [];
  const nivel = inteiroEntre(opts.nivelPoder, 0, 10);
  if (nivel < 2) avisos.push("Criar Arma é um efeito de nível 2 (LB p. 95–96) — o poder precisa estar no nível 2 ou mais.");
  const categoria = textoTrim(opts.categoria);
  // v3.57.0 (Onda 48): armaId manda (excluída renomeada segue
  // excluída, kunai chamada "Lâmina Reta" não é); nome/categoria
  // texto só sem id (legado/digitado).
  const armaId = textoTrim(opts.armaId);
  const excluida = armaId
    ? ["fuumaKageFusha", "fuumaLaminaReta", "lequeGigante"].includes(armaId)
    : CRIAR_ARMA_EXCLUIDAS.some((x) => x.toLowerCase() === categoria.toLowerCase())
      // v3.67.0 (Onda 58): nome inteiro — substring ("Não Leque
      // Gigante") não bloqueia; id segue mandando quando há.
      || CRIAR_ARMA_EXCLUIDAS.some((x) => x.toLowerCase() === textoTrim(opts.nomeArma).toLowerCase());
  if (excluida) {
    avisos.push("Criar Arma não pode criar Kage Fushä, Lâmina Reta ou Leque Gigante (LB p. 95–96).");
  }
  // Teste Criar Arma 2026-12-28: a tabela manda na categoria —
  // pesada/disparo/explosivo por id não passa com flag falsa do
  // chamador. Categorias do efeito: leve/longa/mediana/arremesso
  // (+ munição p/ preencher compartimento); pesada só Nv 6;
  // arco longo/composto só com Ouro Pegajoso (H2 p. 34).
  const entrada = armaId ? armaTabelaPorId(armaId) : null;
  const categoriaEfetiva = entrada?.categoria ?? categoria;
  if (categoriaEfetiva === "Disparo") {
    if (!["arcoLongoGas", "arcoComposto"].includes(armaId)
      || !ligadoOu(opts.temOuroPegajoso))
      avisos.push("Criar Arma não cria armas de disparo — arco longo/composto só com Ouro Pegajoso (LB p. 95–96; H2 p. 34).");
  } else if (categoriaEfetiva === "Explosivo") {
    avisos.push("Criar Arma não cria explosivos (LB p. 95–96).");
  }
  if ((ligadoOu(opts.pesada) || categoriaEfetiva === "Pesada"
    || ligadoOu(opts.tamanhoAcimaMedio)) && nivel < 6) {
    avisos.push("Armas pesadas e armas para personagens de tamanho acima de médio exigem Criar Arma Nv 6 (LB p. 95–96).");
  }
  if (ligadoOu(opts.armaFogo) && nivel < 6) avisos.push("Armas de fogo só podem ser criadas com Criar Arma Nv 6 (GAS p. 57–58).");
  if (ligadoOu(opts.armaFogo) && !ligadoOu(opts.temUsarPolvora)) avisos.push("Criar uma arma de fogo exige a aptidão Usar Pólvora (GAS p. 57–58).");
  const ehFuuma = armaId
    ? ["fuumaGigante", "fuumaLaminaReta", "fuumaKageFusha"].includes(armaId)
    : textoTrim(opts.nomeArma).toLowerCase() === "fuuma shuriken";
  if (ehFuuma && !ligadoOu(opts.temFuumaCriadas)) {
    avisos.push("Criar Fuuma Shuriken (arma especial) exige a aptidão Fuuma Shuriken Criadas (GAS p. 26).");
  }
  return { ok: avisos.length === 0, avisos };
}

/** Decisão 34 (2026-12-28): opções do seletor Criar Arma ao usar
 * (LB pp.95-96) — tabela inteira, bloqueada nomeia o motivo sem
 * página (UI do jogador não cita fonte). Validação é a mesma do
 * executor (criarArmaValidar); ataque desarmado não se cria. */
export function opcoesCriarArma(optsBruto = {}) {
  const opts = optsBruto && typeof optsBruto === "object" ? optsBruto : {};
  return TABELA_ARMAS
    .filter((a) => a.id !== "ataqueDesarmado")
    .map((a) => {
      const v = criarArmaValidar({ nivelPoder: opts.nivelPoder,
        categoria: a.categoria, armaId: a.id, nomeArma: a.nome,
        temFuumaCriadas: opts.temFuumaCriadas,
        temOuroPegajoso: opts.temOuroPegajoso,
        temUsarPolvora: opts.temUsarPolvora });
      return { id: a.id, nome: a.nome, categoria: a.categoria,
        classe: a.classe ?? "", danoArma: a.danoArma ?? 0,
        bloqueada: !v.ok,
        motivo: v.avisos.join(" ")
          .replace(/\s*\((?:LB|GAS|H1|H2)[^)]*\)/g, "") };
    });
}



/**
 * v2.4.0 — Livros-fonte (divisão por livro de clãs e hijutsus).
 * LB = Livro Básico 4.1.b; GAS = Guia Avançado do Shinobi — Edição 10 Anos
 * SnS 2026; H1 = Livro de Hijutsus 4.1.b; H2 = Livro de Hijutsus Vol 2 (2026).
 * Cada entrada de HIJUTSU_DETALHES / CLA_DETALHES traz `livro` (origem) e
 * `atualizacoes` (lista, possivelmente vazia): quando um hijutsu/clã tem uma
 * ATUALIZAÇÃO num livro posterior, NÃO há entrada duplicada — fica UMA só
 * entrada, com a versão atualizada valendo, e a atualização registrada aqui.
 * Tipos: "revisao" (Guia prevalece, GAS p. 7 — itens marcados com *),
 * "complemento" (livro posterior expande sem reescrever) e "substituicao"
 * (o novo substitui o antigo — ex.: Jiton II substitui o Jiton, H2 p. 63).
 */
export const LIVROS_FONTE = [
  { id: "LB", nome: "Livro Básico 4.1.b", sigla: "LB" },
  { id: "GAS", nome: "Guia Avançado do Shinobi — Edição 10 Anos SnS 2026", sigla: "GAS" },
  { id: "H1", nome: "Livro de Hijutsus 4.1.b", sigla: "H1" },
  { id: "H2", nome: "Livro de Hijutsus Vol 2 (2026)", sigla: "H2" }
];

/** Nome completo do livro-fonte pelo id ("LB" | "GAS" | "H1" | "H2"). */
export function nomeLivro(livroId) {
  return LIVROS_FONTE.find((l) => l.id === livroId)?.nome ?? textoOu(livroId);
}

/** Hijutsus do catálogo detalhado originários de um livro. */
export function hijutsusPorLivro(livroId) {
  return HIJUTSU_DETALHES.filter((h) => h.livro === livroId);
}

/** Clãs do catálogo detalhado originários de um livro. */
export function clasPorLivro(livroId) {
  return CLA_DETALHES.filter((c) => c.livro === livroId);
}

/** Grupos de hijutsus por livro, na ordem LB, GAS, H1, H2 (só livros com entradas). */
export function gruposHijutsusPorLivro() {
  return LIVROS_FONTE
    .map((l) => ({ livro: l, hijutsus: hijutsusPorLivro(l.id) }))
    .filter((g) => g.hijutsus.length > 0);
}

/** Grupos de clãs por livro, na ordem LB, GAS, H1, H2 (só livros com entradas). */
export function gruposClasPorLivro() {
  return LIVROS_FONTE
    .map((l) => ({ livro: l, clas: clasPorLivro(l.id) }))
    .filter((g) => g.clas.length > 0);
}

/** Texto resumido das atualizações de uma entrada ("" quando não há). */
export function textoAtualizacoes(atualizacoes) {
  // Onda 238: não-array/null/getter não lança na ficha.
  return listaSegura(atualizacoes)
    .filter((a) => a && typeof a === "object")
    .map((a) => `${lerSeguro(a, "tipo") === "revisao" ? "Revisão"
      : lerSeguro(a, "tipo") === "substituicao" ? "Substitui" : "Complemento"}`
      + ` (${textoOu(lerSeguro(a, "fonte"))}): ${textoOu(lerSeguro(a, "nota"))}`)
    .join(" ");
}

/**
 * v2.8.0 — Efeitos por nível dos hijutsus e clãs (efeitos-hijutsu.mjs).
 * Cada efeito: { id, nome, nivel (null = aptidão/poder sem nível),
 *   acao (null = "ver texto"), custoChakra (null = não consta/varia),
 *   custoVitalidade (null = não há), descricao, fonte }.
 * A exibição é só leitura (ficha, aba Clã/Hijutsu; compêndio, campo
 * `efeitos` do Item hijutsu) — o uso em combate continua pelo `usar()`
 * do item. Efeito com nível acima do nível do item é só marcado na
 * linha do efeito (`efeitosAcimaDoNivel()`); o aviso em lista foi
 * removido na v2.26.1 a pedido do usuário (poluía a ficha).
 */

/** v2.51.0 — Gate no dado do catálogo: técnica ligada a aptidão
 * carrega `requerAptidaoId` (nunca registro externo — compêndio
 * separado não pode quebrar o gate em silêncio). */
export function efeitoRestritoComGate(efeito) {
  if (!efeito) return efeito;
  const requerida = Object.hasOwn(TECNICA_APTIDAO_REQUERIDA, textoOu(efeito.id)) ? TECNICA_APTIDAO_REQUERIDA[textoOu(efeito.id)] : ""; // onda 164
  return requerida ? { ...efeito, requerAptidaoId: requerida } : efeito;
}

/** Efeitos catalogados de um hijutsu pelo id do catálogo ([]) quando não há). */
/** Efeitos Permitidos dos livros (procurado nos 4 livros antes de
 * dizer "sem efeitos"): poder restrito com efeitos segue as regras
 * do Ninpou/elemento base, salvo regra própria (Gobi/Bakuton).
 * Listas verificadas: Dokujutsu GAS p. 8–9; Hibon LB p. 212
 * (= Ninpou); Yonbi GAS p. 102–103; Sanbi/Rokubi = Suiton comum
 * GAS p. 101/106; Aoi = Katon comum GAS p. 100; Kami H1;
 * Senninka H1; Sumi/Kumo/Hebi/Ototon/Kibaku/Futton/Shakuton/
 * Shouton H2; Jiton II H2 p. 63 (todos Ninpou + Imergir +
 * Colisão de Ondas). Exclusivos vêm de EFEITOS_HIJUTSU/PODERES_BIJUU. */
const EFEITOS_PERMITIDOS_RESTRITOS = {
  dokujutsu: ["canhao","orbe","raio","danoContinuo","purificar","flechas","lanca","ricochete","coluna","energizar","nuvem","soproDestrutivo","missil","correnteza","ondaExplosiva","cegante"], // GAS p. 9-10 (Cegante 5)
  hibon: "ninpou", magen: "magen",
  aoiKaton: "katon", sanbiSuiton: "suiton", rokubiSuiton: "suiton",
  yonbiYouton: ["canhao","orbe","flechas","coluna","soproDestrutivo","raio","energizar","missil","ondaExplosiva","ricochete","tremor"],
  kamijutsu: ["canhao","criarArma","raio","flechas","soproDestrutivo","coluna","lanca","missil","ricochete","correnteza"],
  senninka: ["canhao","criarArma","orbe","raio","flechas","energizar","soproDestrutivo","missil"],
  // R43 H2 p.25 lista inteira (antes 9 de 20): Montaria (Kibaku),
  // Imergir (so tinta), Nevoa/Prisao de Agua (Suiton) entram como
  // extrasSumi anotados em efeitosDeHijutsu.
  choujuGiga: ["canhao","orbe","raio","restringente","barreira","flechas","lanca","ricochete","coluna","energizar","nuvem","soproDestrutivo","correnteza","missil","ondaExplosiva","algemar"],
  // R45 H2 p.35 lista inteira (antes 9 de 11): Algemar (6) e
  // Pele de Pedra (6, Doton) entram; Criar Arma so pelo Ouro
  // Pegajoso (extrasGorudogumo em efeitosDeHijutsu).
  gorudogumo: ["canhao","orbe","raio","restringente","flechas","ricochete","soproDestrutivo","missil","ondaExplosiva","algemar","peleDePedra"],
  // R46 H2 p.39 lista inteira (antes 15 de 17): Venenoso (5,
  // Fuuton) e Algemar (6) entram; Imergir e o do Doton (2).
  hebinomichi: ["canhao","orbe","raio","restringente","imergir","barreira","flechas","lanca","ricochete","coluna","nuvem","soproDestrutivo","correnteza","missil","ondaExplosiva","venenoso","algemar"],
  jingokuon: ["canhao","orbe","raio","barreira","ricochete","coluna","flechas","soproDestrutivo","correnteza","missil","ondaExplosiva"],
  kibakuNendo: ["canhao","orbe","imergir","flechas","coluna","nuvem","missil","ondaExplosiva","inflamavel"],
  mei: ["canhao","orbe","nevoa","raio","danoContinuo","projetar","flechas","ricochete","coluna"],
  shakuton: ["canhao","orbe","raio","flechas","coluna","energizar","nuvem","missil","ondaExplosiva","meteoros"], // H2 p.122: + Nuvem 4, Meteoros (Katon) 9
  // Dúvida 5 (2026-12-26) + decisão 2 (2026-12-28, Ricardo):
  // Senju/Yuki/Shouton/Jiton II, sem lista própria, herdam a
  // lista do Ninpou (LB pp.95–98, efeitosNinpouUniversal) + os
  // listados no GAS p.48–55 da origem (NINPOU_NOVOS_POR_ORIGEM,
  // somado em efeitosDeHijutsu/Cla).
  shouton: "ninpouUniversal+imergir+peleDePedra",
  jiton2: "ninpouUniversal+imergir+colisaoDeOndas",
  jinton: "doton"
};
/** Efeitos Ninpou novos (GAS p. 48-55) por origem real do sistema:
 * Kikai=Aburame, Mokuton=Senju, Hyouton=Yuki, Hebi=Hebinomichi,
 * Ototon=Jingokuon, Futton/Youton=Mei, Jiton=Jiton II, Kumo=
 * Gorudogumo, Sumi=Chouju Giga. Flutuar é só Fuuton/Leque (p. 54):
 * nenhum hijutsu. Kujaku Myoho mora no H2 p. 15-18 (clã
 * Hoshigakure, container do clã): Projetar (GAS p. 49) e
 * Repelir (GAS p. 50-51) entram por essa origem. */
export const NINPOU_NOVOS_POR_ORIGEM = Object.freeze({
  aburame: ["danoContinuo", "purificar", "repelir", "cegante"],
  senju: ["danoContinuo", "deslocamentoVacuo", "projetar", "repelir", "cegante"],
  dokujutsu: ["danoContinuo", "purificar", "cegante"],
  yuki: ["danoContinuo", "deslocamentoVacuo", "projetar", "repelir", "cegante", "desastre"],
  hebinomichi: ["danoContinuo", "projetar", "purificar", "repelir", "cegante"],
  jingokuon: ["danoContinuo", "projetar", "repelir"],
  mei: ["danoContinuo", "projetar", "cegante", "desastre"],
  shakuton: ["danoContinuo"],
  shouton: ["danoContinuo", "deslocamentoVacuo", "projetar", "repelir", "cegante"],
  jiton2: ["deslocamentoVacuo", "projetar", "repelir", "desastre"],
  kamijutsu: ["projetar", "repelir", "cegante"],
  gorudogumo: ["projetar", "purificar", "repelir", "cegante"],
  kibakuNendo: ["projetar", "repelir"],
  choujuGiga: ["repelir", "cegante"],
  ranton: ["cegante"],
  hoshigakure: ["projetar", "repelir"]
});
const efeitoComumComoRestrito = (e) => ({ id: e.id, nome: e.nome,
  nivel: e.nivel ?? null, acao: e.acao ?? "Padrão",
  custoChakra: e.custo ?? null, custoVitalidade: null, custosPk: null,
  descricao: e.descricao ?? "", fonte: e.fonte ?? "", efeitoComumId: e.id });
/** Herança do Ninpou (decisão 2 Ricardo 2026-12-28): poder sem
 * lista própria de efeitos permitidos pega a lista do Ninpou —
 * efeito disponível ao Ninpou entra mesmo também sendo de outro
 * elemento (Criar Arma/Restringente/Algemar/Lança Ninpou+Doton+
 * Suiton, Barreira/Nuvem/Correnteza +Fuuton, LB pp.95–98);
 * efeito sem Ninpou (Inflamável/Meteoros/Venenoso) não entra.
 * Só a lista do LB: efeitos novos do GAS pp.48–56 têm lista de
 * origens própria no Guia (NINPOU_NOVOS_POR_ORIGEM). */
export function efeitosNinpouUniversal() {
  return efeitosEscolhiveisPoderComum("ninpou")
    .filter((e) => /^LB\b/.test(e.fonte ?? ""));
}
/** Ids permitidos do livro p/ um restrito ([] se regra nao e lista). */
export function efeitosPermitidosRestritoIds(id) {
  const regra = EFEITOS_PERMITIDOS_RESTRITOS[textoOu(id)];
  return Array.isArray(regra) ? [...regra] : [];
}
function efeitosPermitidosRestrito(id) {
  const regra = EFEITOS_PERMITIDOS_RESTRITOS[id];
  if (!regra) return [];
  if (Array.isArray(regra))
    return regra.map((eid) => efeitoComumPorId(eid)).filter(Boolean).map(efeitoComumComoRestrito);
  if (regra.includes("+")) {
    const [base, ...extras] = regra.split("+");
    return [...(base === "ninpouUniversal" ? efeitosNinpouUniversal()
        : efeitosEscolhiveisPoderComum(base)),
      ...extras.map((eid) => efeitoComumPorId(eid)).filter(Boolean)]
      .map(efeitoComumComoRestrito);
  }
  return efeitosEscolhiveisPoderComum(regra).map(efeitoComumComoRestrito);
}
export function efeitosDeHijutsu(hijutsuId, opcoes = {}) {
  const id = textoOu(hijutsuId); // onda 164: [hijutsuId] não resolve (residual 163)
  const lista = Object.hasOwn(EFEITOS_HIJUTSU, id) ? EFEITOS_HIJUTSU[id] : [];
  const base = Array.isArray(lista) ? lista : [];
  // Bijuu não-Jinchuuriki: exclusivos do PODERES_BIJUU (GAS p. 100–107).
  const bijuu = (typeof PODERES_BIJUU !== "undefined" ? PODERES_BIJUU : [])
    .find((p) => p.id === id);
  const exclusivos = (bijuu?.efeitos ?? []).map((e) => ({ id: e.id,
    nome: e.nome, nivel: e.nivelMin ?? null, acao: e.acao ?? "Padrão",
    custoChakra: e.custoChakra ?? null, custoVitalidade: null,
    custosPk: null, descricao: e.descricao ?? "", fonte: bijuu.fonte ?? "" }));
  // Kugutsu: sistema próprio de marionetes (H2 p. 85–103) —
  // aptidões restritas próprias, sem efeitos Ninpou.
  const kugutsu = id === "kugutsu" && typeof APTIDOES_KUGUTSU !== "undefined"
    ? APTIDOES_KUGUTSU.map((a) => ({ id: a.id, nome: a.nome, nivel: null,
        acao: "Aptidão", custoChakra: null, custoVitalidade: null,
        custosPk: null, descricao: a.efeito ?? "", fonte: a.fonte ?? "" }))
    : [];
  // v3.77.334 — remissões H2: aptidão de outra origem citada na
  // opção do hijutsu entra no gate dele (regra é a da origem).
  const remissao = { jinton: ["senju", "maximizar"], // H2 p. 71-76, ver Senju
    shouton: ["yuki", "congelamento"], // H2 p. 123-127, requer Shouton 6
    jashin: ["uzumaki", "regeneracao"] }[id]; // H2 p. 42-45
  const extra = remissao
    ? (EFEITOS_CLA[remissao[0]] ?? []).filter((e) => e.id === remissao[1]) : [];
  const vistos = new Set();
  const ninpouNovos = (NINPOU_NOVOS_POR_ORIGEM[id] ?? [])
    .map((eid) => efeitoComumPorId(eid)).filter(Boolean).map(efeitoComumComoRestrito);
  // R21 Hibon (LB p.212): exclusivos de UM elemento básico, o
  // guardado no container (opcoes.elementoHibon); sem escolha
  // guardada nenhum exclusivo entra — não inventar elemento.
  const elementoHibon = id === "hibon"
    ? textoTrim(opcoes?.elementoHibon).toLowerCase() : "";
  const exclusivosHibon = Object.hasOwn(EXCLUSIVOS_ELEMENTO_LB,
      elementoHibon)
    ? EXCLUSIVOS_ELEMENTO_LB[elementoHibon]
        .map((eid) => efeitoComumPorId(eid)).filter(Boolean)
        .map(efeitoComumComoRestrito)
    : [];
  // R35 H1 p.53 x H2 pp.65/67: Jiton (substituido pelo Jiton II)
  // usa os exclusivos do Sabaku Hijutsu menos Armadura de Areia/
  // Piramide nas duas vertentes e menos Terceiro Olho no Satetsu;
  // Areia Especial tem compra obrigatoria. Fonte unica: entradas
  // do Ichibi em TABELAS_BIJUU, sem copiar descricao/numero.
  const sabakuJiton = id === "jiton2"
    ? (TABELAS_BIJUU.find((b) => b.id === "ichibi")?.efeitos ?? [])
      .filter((e) => !["armaduraAreia", "piramide"].includes(e.id))
      .map((e) => ({ id: e.id, nome: e.nome, nivel: e.nivelMin ?? null,
        acao: e.acao ?? "Padrão", custoChakra: e.custoChakra ?? null,
        custoVitalidade: null, custosPk: null,
        descricao: (e.id === "areiaEspecial"
          ? "Compra obrigatória no Jiton (H1 p. 53; H2 pp. 65/67): os grãos de ferro/ouro não existem prontos na natureza, só pelas técnicas via Areia Especial. Regras do Sabaku Hijutsu com Pó de Ouro/Areia de Ferro no lugar da areia; trechos de Forma Bijuu são do Jinchuuriki e não se aplicam ao Jiton. "
          : e.id === "terceiroOlho"
          ? "Só Sakin: o Satetsu exclui o Terceiro Olho (H1 p. 53; H2 p. 67). "
          : e.id === "areiaSuspensa"
          ? "Efeito do Sabaku Hijutsu permitido ao Jiton II nas duas vertentes (H2 pp. 65/67; no H1 p. 53 o Sakin o excluía), com Pó de Ouro/Areia de Ferro. "
          : "Efeito do Sabaku Hijutsu permitido ao Jiton (H1 p. 53; H2 pp. 65/67), com Pó de Ouro/Areia de Ferro. ")
          + (e.descricao ?? ""),
        fonte: { areiaEspecial: "H1 p. 32", terceiroOlho: "H1 p. 33",
          prisaoAreia: "H1 p. 33", areiaSuspensa: "H1 p. 34" }[e.id]
          ?? "H1 pp. 31-34" }))
    : [];
  // R36 H1 pp.58/60: com Shikigami no Mai o Kami Ninpou ganha
  // Algemar/Orbe/Barreira/Prisao de Agua (Suiton). Derivados do
  // catalogo comum sem copiar numero; posse da aptidao nao e
  // guardada no container — prefixo + requerAptidaoId (gate e da
  // Frente 1), padrao Terceiro Olho so-Sakin da R35.
  const extrasShikigami = id === "kamijutsu"
    ? ["algemar", "orbe", "barreira", "prisaoDeAgua"]
      .map((eid) => efeitoComumPorId(eid)).filter(Boolean)
      .map((e) => ({ ...efeitoComumComoRestrito(e),
        requerAptidaoId: "shikigamiNoMaiNivel1",
        descricao: "Só com Shikigami no Mai (aptidão): efeito permitido "
          + "adicional do Kami Ninpou (H1 pp. 58/60), com +1 de dano e "
          + "+1 de Dif cumulativos do corpo de papel. "
          + (e.descricao ?? "") }))
    : [];
  // R43 H2 p.25: ressalvas da lista Sumi — Montaria e a do Kibaku
  // Nendo (descricao/custo de la, sem copiar numero), Imergir so
  // em tinta, Nevoa/Prisao de Agua nas versoes Suiton.
  const extrasSumi = id === "choujuGiga"
    ? [...(EFEITOS_HIJUTSU.kibakuNendo ?? [])
        .filter((e) => e.id === "montaria")
        .map((e) => ({ ...e,
          descricao: "Permitido ao Sumi Ninpou (H2 p. 25: Montaria 2; Kibaku Nendo): " + (e.descricao ?? "") })),
      ...[["imergir", "Permitido ao Sumi Ninpou apenas em tinta (H2 p. 25). "],
        ["nevoa", "Permitido ao Sumi Ninpou na versao Suiton (H2 p. 25). "],
        ["prisaoDeAgua", "Permitido ao Sumi Ninpou na versao Suiton (H2 p. 25). "]]
        .map(([eid, prefixo]) => [efeitoComumPorId(eid), prefixo])
        .filter(([e]) => e)
        .map(([e, prefixo]) => ({ ...efeitoComumComoRestrito(e),
          descricao: prefixo + (e.descricao ?? "") }))]
    : [];
  // R45 H2 p.34: Ouro Pegajoso concede Criar Arma Nv 2 gratis
  // (com evolucoes) ao Kumo Ninpou, fora da lista p.35 — entra
  // com gate da aptidao, padrao extrasShikigami da R36.
  const extrasGorudogumo = id === "gorudogumo"
    ? ["criarArma"].map((eid) => efeitoComumPorId(eid)).filter(Boolean)
      .map((e) => ({ ...efeitoComumComoRestrito(e),
        requerAptidaoId: "ouroPegajoso",
        descricao: "So com Ouro Pegajoso (aptidao): efeito Nv 2 "
          + "gratuito com evolucoes para o Kumo Ninpou; pode criar "
          + "Arcos Longos e Compostos; arma criada +1 de dano de "
          + "arma e +2 de Dureza (H2 p. 34). " + (e.descricao ?? "") }))
    : [];
  return [...efeitosPermitidosRestrito(id), ...ninpouNovos, ...extrasShikigami, ...extrasSumi, ...extrasGorudogumo, ...exclusivosHibon, ...exclusivos, ...kugutsu, ...extra, ...sabakuJiton, ...base]
    // Flutuar (GAS p. 54) é só Fuuton com Leque Gigante: sai da
    // lista genérica Ninpou dos restritos (Shouton/Jiton II).
    .filter((e) => e?.id && e.id !== "flutuar" && !vistos.has(e.id) && vistos.add(e.id))
    .map(efeitoRestritoComGate);
}

/**
 * v2.22.0 — Efeitos catalogados de um item hijutsu pelo nome ([]) quando
 * não há). Os poderes de clã não estão no catálogo de hijutsus
 * (HIJUTSU_DETALHES) — o "Baika Ninpou" é um efeito do clã Akimichi
 * (EFEITOS_CLA["akimichi"]) e o "Yamata no Jutsu" é um efeito do
 * Hebinomichi (EFEITOS_HIJUTSU["hebinomichi"]); sem este desvio, o
 * item criado à mão na ficha não mostraria nenhum efeito no HUD.
 */
export function efeitosDoItemHijutsu(itemOuNome) {
  // v2.84.3 — catálogo embutido no item (compêndio v1.5.0, um item
  // por poder/container) manda, como no poder comum; sem ele, código.
  // Antes o snapshot de hijutsu/clã era dado morto (287 KB sem leitor).
  // v2.94.0 — sem snapshot no item: catálogo central resolve.
  // v2.51.0 — identidade manda: item com hijutsuId resolve por id
  // (renomear não quebra; id desconhecido = sem efeitos + aviso na
  // validação). Nome só legado sem id / migração.
  const item = itemOuNome && typeof itemOuNome === "object" ? itemOuNome : null;
  const nome = item ? item.name : itemOuNome;
  const claContainerId = textoTrim(item?.system?.claId);
  if (claContainerId) return efeitosDeCla(claContainerId);
  const idGravado = textoTrim(item?.system?.hijutsuId);
  if (idGravado === "baikaNinpou") {
    return efeitosDeCla("akimichi").filter((e) => ["baikaNoJutsu", "nikudanSensha", "nikudanHariSensha", "bunbunBaika", "choudanBakugeki", "controleDeCaloria"].includes(e.id));
  }
  if (idGravado === "yamataNoJutsu") {
    return efeitosDeHijutsu("hebinomichi").filter((e) => e.id === "yamataNoJutsu");
  }
  const id = idGravado || hijutsuIdPorNome(nome);
  if (id) {
    const efeitos = efeitosDeHijutsu(id,
      { elementoHibon: item?.system?.elementoHibon });
    // v2.26.0 — Aptidões especiais do Tensai ligadas a clãs (LB p. 155,
    // 174–175): a aptidão usa o emblema do clã como imagem — só os
    // clãs com emblema em EMBLEMA_CLA ganham imagem (ver abaixo).
    if (id === "tensai") return efeitos.map((e) => emblemaEfeitoCla(e, CLA_APTIDAO_TENSAI[e.id] ?? ""));
    return efeitos;
  }
  if (idGravado) return [];
  const n = textoTrim(nome).toLowerCase();
  if (n === "baika ninpou") {
    return efeitosDeCla("akimichi").filter((e) => ["baikaNoJutsu", "nikudanSensha", "nikudanHariSensha", "bunbunBaika", "choudanBakugeki", "controleDeCaloria"].includes(e.id));
  }
  if (n === "yamata no jutsu") return efeitosDeHijutsu("hebinomichi").filter((e) => e.id === "yamataNoJutsu");
  return [];
}

/**
 * v2.8.0 — Id do catálogo de um hijutsu pelo nome do item na ficha.
 * v2.51.0 — compara sem caixa/acento; só p/ migração/legado.
 * Devolve null quando não há hijutsu com esse nome.
 */
export function hijutsuIdPorNome(nome) {
  const alvo = normIdentidadePoder(nome);
  const entrada = HIJUTSU_DETALHES.find((h) => normIdentidadePoder(h.nome) === alvo);
  if (entrada) return entrada.id;
  if (alvo === "baika ninpou") return "baikaNinpou";
  if (alvo === "yamata no jutsu") return "yamataNoJutsu";
  return null;
}
export function hijutsuPorId(id) {
  return HIJUTSU_DETALHES.find((h) => h.id === textoTrim(id)) ?? null;
}
export const hijutsuIdConhecido = (id) => !!hijutsuPorId(id)
  || ["baikaNinpou", "yamataNoJutsu"].includes(textoTrim(id));
/** Id do container: hijutsuId gravado manda; sem ele, nome legado. */
export function idHijutsuItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const id = textoTrim(item?.system?.hijutsuId);
  return id || (hijutsuIdPorNome(item?.name ?? "") ?? "");
}

/**
 * v3.47.0 (Onda 38) — Item de origem (hijutsu/clã) de uma restrita:
 * id gravado casa primeiro (origem pode ser id ou nome do catálogo);
 * nome exibido só legado/manual sem hijutsuId/claId — item renomeado
 * de outra origem não rouba a origem pelo nome.
 */
export function origemRestritaDoItem(itens, origem) {
  const lista = [...iteravelOu(itens)];
  const porId = lista.find((i) => idHijutsuItem(i) === origem
    || (i.system?.claId ?? "") === origem
    || hijutsuPorId(idHijutsuItem(i))?.nome === origem
    // Onda 183: claId caixa/nome casa com a origem pelo id canônico.
    || (claPorId(i.system?.claId ?? "")?.id ?? "") === (claPorId(origem)?.id ?? "\0")
    || claPorId(i.system?.claId ?? "")?.nome === origem);
  if (porId) return porId;
  return lista.find((i) => !textoTrim(i.system?.hijutsuId)
    && !textoTrim(i.system?.claId) && i.name === origem) ?? null;
}

/** Normaliza o nome do clã para a chave de EFEITOS_CLA (minúsculas, sem acento). */
export function chaveCla(nome) {
  // v2.41.0 (bloco 1) — correção: lia `texto` (inexistente) em vez do
  // parâmetro `nome` — ReferenceError em todo efeitosDeCla(), que é
  // chamado no contexto das abas Poderes/Aptidões/Clã e no HUD
  // ("texto is not defined", abas fechando a ficha em silêncio).
  return textoOu(nome).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 160: [clã] não resolve
}

/**
 * v2.26.0 — Emblemas dos clãs (a foto das aptidões de cada clã passa a
 * ser o emblema do clã). Só 2 clãs têm emblema verificado:
 * - Uchiha: o leque (símbolo canônico do clã; LB p. 180 não traz o
 *   desenho, mas o leque é o símbolo canônico confirmado pelo usuário).
 * - Uzumaki: o espiral (confirmado pelo próprio Ricardo; LB p. 193).
 * Os outros 17 clãs NÃO têm emblema nos livros: as páginas de clã do
 * Livro Básico (p. 142–196), do Livro de Hijutsus (p. 7–21) e do Vol. 2
 * (p. 7–18) trazem só o nome do clã em texto e ilustrações de
 * personagens — nenhum emblema desenhado. Por regra do projeto, o
 * emblema não foi inventado: as aptidões desses clãs seguem sem imagem
 * (TODO — ver README v2.26.0). Quando um emblema for confirmado, basta
 * adicionar o arquivo em assets/icones/emblemas-clas/ e uma linha aqui.
 */
export const EMBLEMA_CLA = {
  uchiha: "systems/shinobi-no-sho/assets/icones/emblemas-clas/uchiha.png",
  uzumaki: "systems/shinobi-no-sho/assets/icones/emblemas-clas/uzumaki.png"
};

/**
 * v2.26.0 — Aptidão especial do Tensai → clã (LB p. 155, 174–175):
 * Presa de Prata (Hatake), Vontade do Fogo (Sarutobi), Maximizar
 * (Senju). Demônio do Vento (Fuuma), Lâmina da Lua (Yotsuki) e
 * Congelamento (Yuki) vivem só em EFEITOS_CLA (sem entrada no Tensai)
 * e usam o emblema pela via do clã (efeitosDeCla).
 */
export const CLA_APTIDAO_TENSAI = {
  presaDePrata: "hatake",
  vontadeDoFogo: "sarutobi",
  maximizar: "senju"
};

/**
 * v2.26.0 — Devolve o efeito com o emblema do clã em `img` quando ele
 * for uma Aptidão do clã e o clã tiver emblema (EMBLEMA_CLA). Outros
 * efeitos (poderes, técnicas) e clãs sem emblema voltam como estão —
 * sem inventar imagem. Não muta o efeito original.
 */
export function emblemaEfeitoCla(efeito, claChave) {
  if (!efeito || efeito.acao !== "Aptidão") return efeito;
  const img = Object.hasOwn(EMBLEMA_CLA, textoOu(claChave)) ? EMBLEMA_CLA[textoOu(claChave)] : null; // onda 164
  return img ? { ...efeito, img } : efeito;
}

/** Efeitos catalogados de um clã pelo id (ou nome legado) ([]) quando não há). */
export function efeitosDeCla(claIdOuNome) {
  const chave = chaveCla(claIdOuNome);
  const lista = Object.hasOwn(EFEITOS_CLA, chave) ? EFEITOS_CLA[chave] : [];
  const base = Array.isArray(lista) ? lista : [];
  // Sarutobi (LB p. 173–174): sem poder/aptidão própria de clã;
  // opções Kuchiyose Restrito: Macacos ou Tensai + Vontade do Fogo.
  const extra = chave === "sarutobi"
    ? efeitosDeHijutsu("tensai").filter((e) => e.id === "vontadeDoFogo")
    : chave === "hatake"
      ? efeitosDeHijutsu("tensai").filter((e) => e.id === "presaDePrata")
      : chave === "hoshigakure" // H2 p. 15-16: remissão ao Uzumaki
        ? (EFEITOS_CLA.uzumaki ?? []).filter((e) => e.id === "chakraExpandido")
      // R31 H1 pp.8/14: Hoshigaki lista Chakra Expandido e Kaguya
      // lista Regeneração, ambos "ver clã Uzumaki, LB p.193".
      : chave === "hoshigaki"
        ? (EFEITOS_CLA.uzumaki ?? []).filter((e) => e.id === "chakraExpandido")
      : chave === "kaguya"
        ? (EFEITOS_CLA.uzumaki ?? []).filter((e) => e.id === "regeneracao") : [];
  const permitidosCla = { aburame: ["canhao","orbe","raio","barreira","flechas","ricochete","coluna","nuvem","soproDestrutivo","missil"],
    senju: "ninpouUniversal+imergir", yuki: "ninpouUniversal+imergir",
    // Kujaku Myoho (H2 p. 16): efeitos permitidos do Ninpou roxo.
    hoshigakure: ["canhao","criarArma","orbe","raio","barreira","flechas","lanca","ricochete","coluna","energizar","soproDestrutivo","correnteza","missil","ondaExplosiva","algemar","meteoros"] }[chave];
  const comuns = permitidosCla
    ? (Array.isArray(permitidosCla)
        ? permitidosCla.map((eid) => efeitoComumPorId(eid)).filter(Boolean)
        : [...efeitosNinpouUniversal(), efeitoComumPorId("imergir")].filter(Boolean))
        .map(efeitoComumComoRestrito)
    : [];
  const ninpouNovos = (NINPOU_NOVOS_POR_ORIGEM[chave] ?? [])
    .map((eid) => efeitoComumPorId(eid)).filter(Boolean).map(efeitoComumComoRestrito);
  const vistos = new Set();
  return [...comuns, ...ninpouNovos, ...extra, ...base]
    .filter((e) => e?.id && e.id !== "flutuar" && !vistos.has(e.id) && vistos.add(e.id))
    .map((e) => emblemaEfeitoCla(efeitoRestritoComGate(e), chave));
}

/**
 * v2.55.0 — Poderes incremento 5: restritos arrastáveis + AE.
 * Identidade do efeito restrito é (origemTipo, origemId,
 * efeitoRestritoId) — nunca o nome. Traits estruturadas vivem no
 * item do compêndio e entram no índice (CONFIG.Item.
 * compendiumIndexFields) p/ filtro por origem/gate/ação/natureza.
 */
export function efeitoRestritoPorOrigem(origemTipo, origemId, efeitoId) {
  const lista = origemTipo === "cla" ? efeitosDeCla(origemId)
    : origemTipo === "hijutsu" ? efeitosDeHijutsu(origemId) : [];
  return lista.find((e) => e.id === textoTrim(efeitoId)) ?? null;
}
const traitSlug = (v) => textoOu(v).normalize("NFD") // onda 193
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-de-/g, "-").replace(/^-|-$/g, ""); // snsId omite o "de"
export function traitsRestrito(entrada = {}) {
  const { origemTipo = "", origemId = "", livro = "", efeito = null, naturezaId = "" } = entrada ?? {};
  const traits = ["restrito"];
  if (textoTrim(origemTipo) && textoTrim(origemId)) traits.push(`origem:${textoTrim(origemTipo)}:${textoTrim(origemId)}`);
  if (textoTrim(livro)) traits.push(`livro:${textoTrim(livro).toLowerCase()}`);
  if (textoTrim(naturezaId)) traits.push(`natureza:${textoTrim(naturezaId)}`);
  if (textoTrim(efeito?.acao)) traits.push(`acao:${traitSlug(efeito.acao)}`);
  const requerida = textoTrim(efeito?.requerAptidaoId) || (efeito && Object.hasOwn(TECNICA_APTIDAO_REQUERIDA, textoOu(efeito.id)) ? TECNICA_APTIDAO_REQUERIDA[textoOu(efeito.id)] : ""); // onda 164
  if (requerida) traits.push(`gate:aptidao:${requerida}`);
  if (efeito && TECNICAS_MANGEKYOU.includes(efeito.id)) traits.push("gate:par-mangekyou");
  return [...new Set(traits)];
}
/** Técnicas restritas arrastáveis: tudo que não é aptidão (talento),
 * item/equipamento nem a definição do próprio poder (container). */
export function efeitosRestritosArrastaveis() {
  const linhas = [];
  for (const h of HIJUTSU_DETALHES) {
    for (const e of efeitosDeHijutsu(h.id)) {
      if (["Aptidão", "Item", "Poder"].includes(e.acao ?? "")) continue;
      linhas.push({ origemTipo: "hijutsu", origemId: h.id, origemNome: h.nome, livro: h.livro, efeito: e });
    }
  }
  for (const c of CLAS) {
    for (const e of efeitosDeCla(c.id)) {
      if (["Aptidão", "Item", "Poder"].includes(e.acao ?? "")) continue;
      linhas.push({ origemTipo: "cla", origemId: c.id, origemNome: c.nome, livro: c.livro, efeito: e });
    }
  }
  return linhas;
}
/** Tipo do container de clã pelo catálogo: poder comprado em níveis
 * quando há técnica/poder; só aptidões = acesso gratuito (LB p. 29);
 * sem efeitos catalogados (Sarutobi) = não consta, 0 PP. */
export function tipoContainerCla(claId) {
  const efeitos = efeitosDeCla(claId);
  const temPoder = efeitos.some((e) => !["Aptidão", "Item"].includes(e.acao ?? ""));
  const temAptidao = efeitos.some((e) => (e.acao ?? "") === "Aptidão");
  if (temPoder && temAptidao) return "poderEAptidoes";
  if (temPoder) return "poderRestrito";
  if (temAptidao) return "aptidoesRestritas";
  return "naoConsta";
}
/**
 * AE aplicado/manutenção de poder (v2.55.0): marcador copiado ao
 * alvo (nunca transfer — ligaria a possuir, não a ser alvo), com
 * origem + nível usado + escolha nas flags. Sem changes numéricos
 * nem duração inventados: o texto do efeito manda, a mesa resolve;
 * o AE só torna o estado visível/rastreável no token.
 */
export function dadosEfeitoAplicadoPoder({ nome = "", img = "", descricao = "",
  origemActorId = null, origemNome = "", origemUuid = "",
  efeitoId = "", poderId = "", origemTipo = "", origemId = "",
  nivelUsado = null } = {}) {
  return {
    name: nome || efeitoId || "Efeito de poder",
    img: img || "icons/svg/aura.svg",
    description: descricao || "",
    origin: origemUuid || undefined,
    transfer: false,
    changes: [],
    statuses: [],
    flags: { "shinobi-no-sho": { efeitoPoder: {
      efeitoId, poderId, origemTipo, origemId, nivelUsado,
      origem: { actorId: origemActorId, nome: origemNome }
    } } }
  };
}

/**
 * v2.45.0 — Posse de aptidões restritas e técnicas ligadas a aptidão
 * (decisão do Ricardo, 2026-12-13: a aba Clã/Hijutsu saiu; não se
 * mostra ao jogador o catálogo do que ele pode pegar pelo clã).
 * Regras: escolher clã/hijutsu só dá ACESSO DE COMPRA às aptidões e
 * poderes exclusivos — a escolha em si não custa pontos (LB p. 29);
 * aptidão restrita pode ser uma das 3 gratuitas se os pré-requisitos
 * forem alcançáveis por Genin NC 4, senão custa 2 PP como as demais
 * aptidões adicionais (LB p. 55–56). Posse = item talento na ficha
 * (comprado/grátis, arrastado ou adquirido no modo Editar), como já
 * era com as aptidões restritas de Kugutsu/Saika Ikki. Atores
 * existentes antes da v2.45.0 são "legado" (system.claHijutsu.legado):
 * tudo que já aparecia continua aparecendo — nada possuído some.
 */
export const PARES_MANGEKYOU = [
  { id: "tsukuyomi-amaterasu", nome: "Tsukuyomi e Amaterasu", tecnicas: ["tsukuyomi", "amaterasu"], fonte: "LB p. 183" },
  { id: "kagutsuchi-amaterasu", nome: "Kagutsuchi e Amaterasu", tecnicas: ["kagutsuchi", "amaterasu"], fonte: "LB p. 183" },
  { id: "kamui", nome: "Kamui (curto e longo alcance)", tecnicas: ["kamui"], fonte: "LB p. 183" }
];
/** Técnicas do Mangekyou: o par escolhido + Susanoo, terceira técnica
 * fixa, aprendida ao atingir os requisitos das outras duas (LB p. 183;
 * Susanoo p. 192). Todas nível de poder 10 (LB p. 183). */
export const TECNICAS_MANGEKYOU = ["amaterasu", "kagutsuchi", "kamui", "tsukuyomi", "susanoo"];
export function parMangekyouPorId(id) {
  return PARES_MANGEKYOU.find((p) => p.id === id) ?? null;
}
export function tecnicasDoParMangekyou(parId) {
  const par = parMangekyouPorId(parId);
  return par ? [...par.tecnicas, "susanoo"] : [];
}
/**
 * Técnica que só existe com a aptidão que a concede (pré-requisito do
 * próprio texto do efeito nos livros): Mímica ← Nidan (LB p. 181–182),
 * Hipnose ← Sandan/Olhar Hipnótico (LB p. 182), técnicas do Mangekyou
 * ← Mangekyou + par escolhido (LB p. 183), Hakke ← Tenketsu Byakugan,
 * Suika, Corpulência, Companheiro Animal, Elemento Natural: Terra,
 * Sensibilidade Auditiva, Ritual de Conexão e Rinnegan (pré-requisitos
 * nas descrições catalogadas). Fora deste mapa, o poder possuído
 * continua rolável como hoje (posse pelo container clã/hijutsu).
 */
export const TECNICA_APTIDAO_REQUERIDA = {
  mimicaSharingan: "nidanSharingan",
  hipnoseSharingan: "sandanSharingan",
  amaterasu: "mangekyouSharingan",
  kagutsuchi: "mangekyouSharingan",
  kamui: "mangekyouSharingan",
  tsukuyomi: "mangekyouSharingan",
  susanoo: "mangekyouSharingan",
  hakkeSanjuuniShou: "tenketsuByakugan",
  hakkeRokujuuyonShou: "tenketsuByakugan",
  hakkeHyakunijuuhachiShou: "tenketsuByakugan",
  bracoDeAgua: "suika",
  afogar: "suika",
  monstroDeAgua: "suika",
  cloneDeOleo: "suika",
  choudanBakugeki: "corpulencia",
  juujinBunshin: "companheiroAnimal",
  // R14: Shikakyu no Jutsu pré-requisito Hakken no Jutsu (LB p.165).
  shikakyuNoJutsu: "hakkenNoJutsu",
  adicaoDePeso: "elementoNaturalTerra",
  osekkai: "sensibilidadeAuditiva",
  pontosVitais: "ritualDeConexao"
};
const normNomeRestrita = (s) => textoOu(s).normalize("NFD") // onda 160
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^nv\s*\d+\s*[—-]\s*/, "").trim();
/** O ator possui esta aptidão restrita? Item talento com aptidaoId do
 * efeito ou nome igual (sem o prefixo "Nv N —"), ou ator legado. */
export function aptidaoRestritaPossuida(efeito, { talentos = [], legado = false } = {}) {
  if (!efeito) return false;
  if (legado) return true;
  return talentos.some((t) => textoTrim(t.system?.aptidaoId)
    ? textoTrim(t.system?.aptidaoId) === efeito.id
    : normNomeRestrita(t.name) === normNomeRestrita(efeito.nome));
}
export function temAptidaoRestritaId(aptidaoId, { talentos = [], legado = false, nome = "" } = {}) {
  if (legado) return true;
  return talentos.some((t) => textoTrim(t.system?.aptidaoId)
    ? textoTrim(t.system?.aptidaoId) === aptidaoId
    : (nome && normNomeRestrita(t.name) === normNomeRestrita(nome)));
}
/**
 * Efeito de clã/hijutsu visível/rolável para este ator (v2.45.0):
 * - Aptidão restrita: só possuída (item talento) ou legado.
 * - Técnica do Mangekyou: exige Mangekyou possuído e estar no par
 *   escolhido (+ Susanoo); legado sem par escolhido mantém todas
 *   (migração: acesso preservado até escolher o par na configuração).
 * - Técnica ligada a aptidão (mapa acima): exige a aptidão possuída.
 * - Demais poderes: como hoje (posse pelo clã/hijutsu do ator).
 */
export function efeitoClaHijutsuVisivel(efeito, { talentos = [], legado = false, parMangekyou = "", container = null } = {}) {
  if (!efeito) return false;
  // R47: posse escolhida no container (definida, nivel >= 1)
  // vale como talento p/ aptidao e p/ gate requerAptidaoId.
  const aptidaoNoContainer = (id) => {
    if (!container || legado) return false;
    const estado = estadoEscolhaHijutsu(container);
    return estado.definida && estado.nivel >= 1
      && estado.aptidoesEscolhidas.includes(id);
  };
  if ((efeito.acao ?? "") === "Aptidão")
    return aptidaoRestritaPossuida(efeito, { talentos, legado })
      || aptidaoNoContainer(efeito.id);
  if (TECNICAS_MANGEKYOU.includes(efeito.id)) {
    if (!temAptidaoRestritaId("mangekyouSharingan", { talentos, legado, nome: "Mangekyou Sharingan" })
      && !temAptidaoRestritaId("eienNoMangekyouSharingan", { talentos, legado, nome: "Eien no Mangekyou Sharingan" })) return false;
    if (legado) return true;
    // Par gravado manda (LB p.183): fora do par não aparece, mesmo
    // escolhido no container. Sem par, a escolha já registrada no
    // container é a posse — técnica escolhida não some da ficha
    // (teste ao vivo 2026-12-27: Amaterasu escolhido, só Mímica/
    // Hipnose apareciam); não escolhida segue invisível.
    if (parMangekyou)
      return tecnicasDoParMangekyou(parMangekyou).includes(efeito.id)
        && (!container || !estadoEscolhaHijutsu(container).poderRestrito
          || estadoEscolhaHijutsu(container).disponiveis.includes(efeito.id));
    return !!container
      && estadoEscolhaHijutsu(container).disponiveis.includes(efeito.id);
  }
  if (["bastiaoInsano", "avancoOfensivo"].includes(efeito.id) && !legado)
    return valoresEscolhaAptidao(talentos, "combatenteSadico").includes(efeito.id);
  const requerida = textoTrim(efeito.requerAptidaoId) || (Object.hasOwn(TECNICA_APTIDAO_REQUERIDA, textoOu(efeito.id)) ? TECNICA_APTIDAO_REQUERIDA[textoOu(efeito.id)] : ""); // onda 164
  if (requerida && !temAptidaoRestritaId(requerida, { talentos, legado })
    && !aptidaoNoContainer(requerida)) return false;
  // v2.52.0 — Container restrito: nível + escolha guardada. Legado
  // (ator pré-v2.45.0) mantém o acesso antigo até a migração definir
  // a escolha; clã sem container segue gate de aptidão/par acima.
  if (container && !legado) {
    const estado = estadoEscolhaHijutsu(container);
    // Onda 71: gate de nível vale p/ qualquer tipo de container
    // (naoConsta/aptidoesRestritas liberavam efeito acima do nível).
    // Onda 121: nível 0 não libera nem efeito sem nível numérico.
    if (estado.nivel < 1) return false;
    if (typeof efeito.nivel === "number" && efeito.nivel > estado.nivel) return false;
    if (estado.poderRestrito) return estado.disponiveis.includes(efeito.id);
  }
  return true;
}
/** Estado de posse do ator p/ os filtros acima (system.claHijutsu). */
export function posseClaHijutsu(actor) {
  // Onda 238: getter items/system/type não derruba a posse inteira.
  const claHijutsu = lerSeguro(lerSeguro(actor, "system"), "claHijutsu");
  return {
    talentos: listaSegura(lerSeguro(actor, "items"))
      .filter((i) => lerSeguro(i, "type") === "talento"),
    legado: lerSeguro(claHijutsu, "legado") !== false,
    parMangekyou: lerSeguro(claHijutsu, "parMangekyou") ?? ""
  };
}

/** Efeito catalogado de um hijutsu pelo id do efeito (null quando não há). */
export function efeitoHijutsuPorId(hijutsuId, efeitoId) {
  return efeitosDeHijutsu(hijutsuId).find((e) => e.id === efeitoId) ?? null;
}

/** Efeitos de um hijutsu cujo nível mínimo é maior que o nível do item (só aviso). */
export function efeitosAcimaDoNivel(hijutsuId, nivelItem) {
  const nivel = Math.floor(finitoOu(nivelItem, 0));
  return efeitosDeHijutsu(hijutsuId).filter((e) => typeof e.nivel === "number" && e.nivel > nivel);
}

/** Texto de um efeito para o compêndio/ficha: "Nv X — Nome (Ação; custo) — descrição [fonte]". */
export function textoEfeito(e) {
  // Onda 238: null/getter/custo Infinity não lança nem imprime lixo.
  const num = (k) => { const v = lerSeguro(e, k);
    return typeof v === "number" && Number.isFinite(v) ? v : null; };
  const nivel = num("nivel") !== null ? `Nv ${num("nivel")}` : "—";
  const custo = [
    num("custoChakra") !== null ? `${num("custoChakra")} chakra` : null,
    num("custoVitalidade") !== null ? `${num("custoVitalidade")} Vit` : null
  ].filter(Boolean).join(" + ");
  const acao = textoOu(lerSeguro(e, "acao")) || "ver texto";
  return `${nivel} — ${textoOu(lerSeguro(e, "nome"))} (${acao}`
    + `${custo ? `; ${custo}` : ""}) — ${textoOu(lerSeguro(e, "descricao"))}`
    + ` [${textoOu(lerSeguro(e, "fonte"))}]`;
}

/** Texto de todos os efeitos (um por linha; "" quando não há). */
export function textoEfeitos(efeitos) {
  return listaSegura(efeitos).map((e) => textoEfeito(e)).join("\n"); // onda 238
}

/**
 * Catálogo de clãs (nomes + fonte). Mecânicas completas: TODO compêndio.
 * LB p. 142–200 (11 clãs); H1 p. 7–21 (6 clãs); H2 p. 7–17 (Shimura,
 * Hoshigakure; Uchiha e Uzumaki são complementos ao LB).
 */
export const CLAS = [
  { id: "aburame", nome: "Aburame", livro: "LB", fonte: "LB p. 142" }, { id: "akimichi", nome: "Akimichi", livro: "LB", fonte: "LB p. 150" },
  { id: "hatake", nome: "Hatake", livro: "LB", fonte: "LB p. 155" }, { id: "hyuuga", nome: "Hyuuga", livro: "LB", fonte: "LB p. 157" },
  { id: "inuzuka", nome: "Inuzuka", livro: "LB", fonte: "LB p. 163" }, { id: "nara", nome: "Nara", livro: "LB", fonte: "LB p. 168" },
  { id: "sarutobi", nome: "Sarutobi", livro: "LB", fonte: "LB p. 173" }, { id: "senju", nome: "Senju", livro: "LB", fonte: "LB p. 174" },
  { id: "uchiha", nome: "Uchiha", livro: "LB", fonte: "LB p. 180; H2 p. 11" }, { id: "uzumaki", nome: "Uzumaki", livro: "LB", fonte: "LB p. 193; H2 p. 13" },
  { id: "yamanaka", nome: "Yamanaka", livro: "LB", fonte: "LB p. 196" },
  { id: "fuuma", nome: "Fuuma", livro: "H1", fonte: "H1 p. 7" }, { id: "hoshigaki", nome: "Hoshigaki", livro: "H1", fonte: "H1 p. 8" },
  { id: "hozuki", nome: "Hozuki", livro: "H1", fonte: "H1 p. 10" }, { id: "kaguya", nome: "Kaguya", livro: "H1", fonte: "H1 p. 14" },
  { id: "yotsuki", nome: "Yotsuki", livro: "H1", fonte: "H1 p. 18" }, { id: "yuki", nome: "Yuki", livro: "H1", fonte: "H1 p. 18" },
  { id: "shimura", nome: "Shimura", livro: "H2", fonte: "H2 p. 7" }, { id: "hoshigakure", nome: "Hoshigakure", livro: "H2", fonte: "H2 p. 15" }
];

/** v2.51.0 — Clã por identidade: claId manda, nome é exibição/legado.
 * Onda 183: mesma chave dos efeitos (chaveCla) — "Akimichi" resolvia
 * efeito mas não PP/gate de escolha (id exato), rolando de graça. */
export function claPorId(id) {
  return CLAS.find((c) => c.id === chaveCla(id)) ?? null;
}
export function claIdPorNome(nome) {
  const alvo = normIdentidadePoder(nome);
  return CLAS.find((c) => normIdentidadePoder(c.nome) === alvo)?.id ?? null;
}
export const claIdConhecido = (id) => !!claPorId(id);
/** Id do clã do ator: claId gravado (mesmo desconhecido, p/ avisar);
 * sem ele, nome legado que casa com o catálogo. */
export function claIdDoAtor(actor) {
  const identidade = lerSeguro(lerSeguro(actor, "system"), "identidade"); // onda 238
  const id = textoTrim(lerSeguro(identidade, "claId"));
  if (id) return id;
  const porNome = claIdPorNome(lerSeguro(identidade, "cla") ?? "") ?? "";
  if (porNome) return porNome;
  // v2.63.2 — container de clã possuído (técnica restrita arrastada)
  // também diz o clã: cabeçalho não mostra mais "Sem clã × Hijutsu
  // Clã Akimichi".
  const container = listaSegura(lerSeguro(actor, "items"))
    .map(itemCriacaoSeguro)
    .find((i) => i?.type === "hijutsu" && textoTrim(i.system?.claId));
  return textoTrim(container?.system?.claId);
}
/** v2.63.2 — Origem de item restrito pelas traits do pack
 * (`origem:cla:hyuuga` / `origem:hijutsu:…`); null sem trait. */
export function origemRestritaItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  for (const t of iteravelOu(item?.system?.traits)) {
    const m = /^origem:(cla|hijutsu):(.+)$/.exec(textoTrim(t)); // onda 193: [[trait]] não resolve
    if (m) return { origemTipo: m[1], origemId: m[2] };
  }
  const tipo = textoTrim(item?.system?.origemTipo);
  const id = textoTrim(item?.system?.origemId);
  return tipo && id ? { origemTipo: tipo, origemId: id } : null;
}
/** v2.63.2 — Aviso (nunca bloqueio) quando aptidão/técnica restrita
 * entra em ator sem a origem: Byakugan em ator sem clã entrava
 * calada. Posse = identidade/container do clã ou container do
 * hijutsu. Retorna texto ou null. */
export function avisoOrigemRestrita(actor, itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const origem = origemRestritaItem(item);
  const restrito = item?.system?.restrita === true || !!origem
    || (Array.isArray(item?.system?.traits) && item.system.traits.includes("restrito"));
  if (!restrito) return null;
  // Regra opcional 2+ Hijutsus / clã+hijutsu (LB p. 29) ligada no
  // mundo: combinação permitida, sem aviso de confirmação.
  if (origem && opcaoMundo("doisHijutsus", false) === true) return null;
  if (!origem) return `${nomeSeguro(item) || "Item restrito"}: aptidão/técnica restrita sem origem registrada — confirme com o mestre se o personagem pode tê-la.`;
  if (origem.origemTipo === "cla") {
    // Onda 183: posse pela chave canônica ("Akimichi" é o clã akimichi).
    if ((claPorId(claIdDoAtor(actor))?.id ?? claIdDoAtor(actor))
      === (claPorId(origem.origemId)?.id ?? origem.origemId)) return null;
    const nome = claPorId(origem.origemId)?.nome ?? origem.origemId;
    return `${nomeSeguro(item) || "?"}: restrita do clã ${nome}, mas o personagem não é desse clã — entrou mesmo assim, confirme com o mestre.`;
  }
  if (origem.origemId === "senjutsu") return null; // GAS: linha complementar, sem container
  const tem = listaSegura(lerSeguro(actor, "items")).some((i) =>
    lerSeguro(i, "type") === "hijutsu" && idHijutsuItem(i) === origem.origemId);
  if (tem) return null;
  const nome = hijutsuPorId(origem.origemId)?.nome ?? origem.origemId;
  return `${nomeSeguro(item) || "?"}: restrita do hijutsu ${nome}, mas o personagem não o possui — entrou mesmo assim, confirme com o mestre.`;
}
/** v3.77.268 — decisão Ricardo: técnica/aptidão de clã é comprada
 * (item talento/container com PP ou vaga gratuita) e só liberada ao
 * clã correspondente; cabeçalho sozinho não libera. Legado preserva
 * acesso sem apagar, com aviso para comprar/confirmar. */
export function acessoEfeitoCla(actor, claId, efeito) {
  const cla = claPorId(claId)?.id ?? textoTrim(claId);
  const doAtor = claPorId(claIdDoAtor(actor))?.id ?? claIdDoAtor(actor);
  const posse = posseClaHijutsu(actor);
  if (!efeito || !cla) return { liberado: false, aviso: null };
  if (doAtor !== cla) return { liberado: false,
    aviso: `${efeito.nome}: restrita do clã ${claPorId(cla)?.nome ?? cla}; item preservado, sem liberar para outro clã.` };
  if (posse.legado) return { liberado: true,
    aviso: `${efeito.nome}: acesso legado preservado — compre/confirme a técnica ou aptidão do clã.` };
  const itens = listaSegura(lerSeguro(actor, "items"));
  if ((efeito.acao ?? "") === "Aptidão") {
    const comprada = itens.some((i) => lerSeguro(i, "type") === "talento"
      && aptidaoRestritaPossuida(efeito, { talentos: [i] })
      && (!origemRestritaItem(i) || (origemRestritaItem(i).origemTipo === "cla"
        && (claPorId(origemRestritaItem(i).origemId)?.id ?? origemRestritaItem(i).origemId) === cla)));
    return { liberado: comprada, aviso: comprada ? null
      : `${efeito.nome}: aptidão de clã precisa ser comprada.` };
  }
  const container = itens.find((i) => lerSeguro(i, "type") === "hijutsu"
    && (claPorId(lerSeguro(lerSeguro(i, "system"), "claId"))?.id
      ?? textoTrim(lerSeguro(lerSeguro(i, "system"), "claId"))) === cla);
  const materializada = itens.some((i) => lerSeguro(i, "type") === "jutsu"
    && textoTrim(lerSeguro(lerSeguro(i, "system"), "origemTipo")) === "cla"
    && (claPorId(lerSeguro(lerSeguro(i, "system"), "origemId"))?.id
      ?? textoTrim(lerSeguro(lerSeguro(i, "system"), "origemId"))) === cla
    && textoTrim(lerSeguro(lerSeguro(i, "system"), "efeitoRestritoId")) === efeito.id);
  const liberado = materializada
    || (!!container && efeitoClaHijutsuVisivel(efeito, { ...posse, container }));
  return { liberado, aviso: liberado ? null
    : `${efeito.nome}: técnica de clã precisa ser comprada no container do clã correspondente.` };
}
/** Nome de exibição do clã do ator (catálogo pelo id; senão o texto). */
export function claNomeDoAtor(actor) {
  return claPorId(claIdDoAtor(actor))?.nome
    ?? textoTrim(lerSeguro(lerSeguro(lerSeguro(actor, "system"),
      "identidade"), "cla")); // onda 238
}

/**
 * Catálogo de hijutsus (nomes + fonte). Mecânicas completas: TODO compêndio.
 * Jiton II (H2) substitui o Jiton (H1) — o Jiton antigo não está listado.
 */
export const HIJUTSUS = [
  { nome: "Dokujutsu", livro: "LB", fonte: "LB p. 201; GAS p. 8 (revisão)" },
  { nome: "Hachimon Tonkou", livro: "LB", fonte: "LB p. 202" },
  { nome: "Hibon Ninpou", livro: "LB", fonte: "LB p. 212" },
  { nome: "Jinchuuriki", livro: "LB", fonte: "LB p. 213; H1 p. 22" },
  { nome: "Kuchiyose", livro: "LB", fonte: "LB p. 224; GAS p. 10 (Macaco, revisão)" },
  { nome: "Magen", livro: "LB", fonte: "LB p. 233" },
  { nome: "Senjutsu", livro: "LB", fonte: "LB p. 239; GAS p. 16 (revisão)" },
  { nome: "Tensai", livro: "LB", fonte: "LB p. 241" },
  { nome: "Versatilidade", livro: "LB", fonte: "LB p. 242" },
  { nome: "Jiton II (Sakin / Satetsu)", livro: "H2", fonte: "H2 p. 63 — substitui o Jiton (H1 p. 53)" },
  { nome: "Kakuran Tensai", livro: "H2", fonte: "H2 p. 69" },
  { nome: "Juuinka", livro: "H1", fonte: "H1 p. 54" },
  { nome: "Kamijutsu", livro: "H1", fonte: "H1 p. 57" },
  { nome: "Nintaijutsu", livro: "H1", fonte: "H1 p. 61" },
  { nome: "Rinnegan", livro: "H1", fonte: "H1 p. 65" },
  { nome: "Samurai", livro: "H1", fonte: "H1 p. 75" },
  { nome: "Senninka", livro: "H1", fonte: "H1 p. 79" },
  { nome: "Bakuton", livro: "H2", fonte: "H2 p. 18" },
  { nome: "Buki Senmon", livro: "H2", fonte: "H2 p. 22" },
  { nome: "Chouju-Giga", livro: "H2", fonte: "H2 p. 24" },
  { nome: "Daikiga", livro: "H2", fonte: "H2 p. 29" },
  { nome: "Gorudogumo", livro: "H2", fonte: "H2 p. 32" },
  { nome: "Hebinomichi", livro: "H2", fonte: "H2 p. 38" },
  { nome: "Jashin Juusha", livro: "H2", fonte: "H2 p. 42" },
  { nome: "Jingokuon (Ototon)", livro: "H2", fonte: "H2 p. 48" },
  { nome: "Jiongu", livro: "H2", fonte: "H2 p. 53" },
  { nome: "Jinton", livro: "H2", fonte: "H2 p. 71" },
  { nome: "Kibaku Nendo", livro: "H2", fonte: "H2 p. 76" },
  { nome: "Kugutsu no Jutsu", livro: "H2", fonte: "H2 p. 85" },
  { nome: "Kuroi Kaminari", livro: "H2", fonte: "H2 p. 104" },
  { nome: "Mateki", livro: "H2", fonte: "H2 p. 104" },
  { nome: "Mei Kekkei Genkai (Futton / Youton)", livro: "H2", fonte: "H2 p. 108" },
  { nome: "Nan no Kaizou", livro: "H2", fonte: "H2 p. 113" },
  { nome: "Ranton", livro: "H2", fonte: "H2 p. 115" },
  { nome: "Rinbo: Hengoku", livro: "H2", fonte: "H2 p. 119" },
  { nome: "Shakuton", livro: "H2", fonte: "H2 p. 120" },
  { nome: "Shouton", livro: "H2", fonte: "H2 p. 123" },
  { nome: "Souma no Jutsu", livro: "H2", fonte: "H2 p. 127" },
  { nome: "Tessenjutsu", livro: "H2", fonte: "H2 p. 130" },
  { nome: "Zetsu Seitai", livro: "H2", fonte: "H2 p. 132" },
  { nome: "Aoi Katon", livro: "GAS", fonte: "GAS p. 100" },
  { nome: "Sanbi Suiton", livro: "GAS", fonte: "GAS p. 101–102" },
  { nome: "Yonbi Youton", livro: "GAS", fonte: "GAS p. 102–103" },
  { nome: "Gobi Futton", livro: "GAS", fonte: "GAS p. 103–105" },
  { nome: "Rokubi Suiton", livro: "GAS", fonte: "GAS p. 106–107" }
];

/**
 * Recursos especiais CONDICIONAIS — só existem quando o livro prevê.
 * H1 Hozuki p. 10–13: PS = 3× Vigor (aptidão Suika).
 * H1 Kamijutsu p. 57–61: PK = 3× Espírito (ou 3× Arte, opcional;
 * o sistema usa Espírito por padrão — ver README).
 * TODO (livros): Chakra Senjutsu (GAS p. 16–18, ½ Vigor ou Espírito,
 * máx. 10 min/dia) e Pontos de Saúde do Kujaku Myoho (H2 p. 15–16)
 * ainda não têm campo — entram quando as regras de ativação forem
 * implementadas, sem inventar outros recursos.
 */
export const RECURSOS_ESPECIAIS = [
  { id: "ps", nome: "Pontos Suika (PS)", formula: "3 × Vigor", condicao: "Aptidão Suika (clã Hozuki)", fonte: "H1 p. 10–12" },
  { id: "pk", nome: "Pontos Kami (PK)", formula: "3 × Espírito", condicao: "Aptidão Shikigami no Mai (Kamijutsu)", fonte: "H1 p. 57–61" },
  { id: "senjutsu", nome: "Chakra Senjutsu", formula: "½ do maior entre Vigor e Espírito", condicao: "Senjutsu Nível 1+ (Modo Eremita)", fonte: "GAS p. 16–18" },
  { id: "kujaku", nome: "Pontos de Saúde (Kujaku)", formula: "10 pontos ao comprar o 1º ponto do poder", condicao: "Kujaku Myoho (clã Hoshigakure)", fonte: "H2 p. 15–16" },
  { id: "jiongu", nome: "Corações (Jiongu)", formula: "Espaços nos níveis 1, 2, 4, 6, 8 — máx. 5", condicao: "Poder Jiongu", fonte: "H2 p. 53–57" },
  { id: "argila", nome: "Bombas de Argila", formula: "1 compartimento = 30", condicao: "Kibaku Nendo", fonte: "H2 p. 76–80" },
  { id: "areiaSelada", nome: "Areia Especial Selada", formula: "1 compartimento por nível do poder", condicao: "Jiton II com Areia Selada + Areia Especial", fonte: "H2 p. 65–66" },
  { id: "visao", nome: "Pontos de Visão", formula: "10 pontos (ambos os olhos)", condicao: "Mangekyou Sharingan", fonte: "LB p. 183–184" }
];

/* v2.40.3 — TENDENCIAS saiu com a aba Identidade (removida do sistema a pedido do usuário). */

/** Abas da ficha de personagem (ordem de exibição). v2.23.0 — a aba Combate foi removida (o HUD cobre combate); a lista antiga ainda trazia "notas" (removida na v2.14.0). v2.26.2 — a aba Configurações foi removida (o usuário não precisa dela: as regras opcionais são configurações de mundo, o alcance CC é derivado e o recurso extra genérico saiu). v2.40.0 — navegação nova: Principal primeiro (a antiga Atributos & Perícias em colunas). v2.40.3 — a aba Identidade saiu do sistema (pedido do usuário); Kuchiyose/Kugutsu condicionais por último. */

/* ===========================================================================
 * v0.4.0 — HIJUTSU (todos os hijutsus)
 * ---------------------------------------------------------------------------
 * Cada entrada tem: id, nome, fonte, tipo, claAssociado, preRequisitos,
 * recursoEspecial, mecanica (só o que ESTÁ nos livros, com a fonte) e
 * todo (o que NÃO CONSTA, com a fonte do que falta — campo vazio na
 * ficha/compêndio, nunca preenchido com chute).
 * tipo: "poderRestrito" | "aptidoesRestritas" | "poderEAptidoes" |
 *       "naoConsta" (o livro não classifica o hijutsu nesses termos).
 * ========================================================================= */

/** H1 p. 22–52. Duração Segura do Jinchuuriki = 1 turno + 1 por nível. */
export function duracaoSeguraJinchuuriki(nivel) { return 1 + nivelPoderOu(nivel); } // onda 208

/* ==========================================================================
 * v2.1.0 — Completar o Jinchuuriki: tabelas de benefícios por nível das
 * 9 Bijuu e nível do Controle Total (H1 p. 29–52). Cada Bijuu tem sua
 * tabela: os benefícios gerais (Chakra Bijuu, modos, Onda/Braço/
 * Disparo/Bijuudama) entram nos níveis da tabela, e os efeitos do
 * poder elemental da Bijuu entram nos níveis indicados ("Efeito Nv X"
 * do elemento). O Controle Total é o nível da tabela em que o
 * Jinchuuriki deixa de sofrer dano na Vitalidade e passa a pagar
 * chakra igual ao nível total do poder, uma única vez (H1 p. 23).
 * Divergências registradas (ver DECISOES-AUTOMACAO.md, BJ11–BJ14):
 * a regra geral (H1 p. 22) pede Jinchuuriki nível 2 para a Presença
 * Bijuu, mas 8 das 9 tabelas listam a Presença já no Nv 1 — só o
 * Ichibi a lista no Nv 2; vale a tabela de cada Bijuu. A Corrosão da
 * Lesma está na linha Nv 7 da tabela da Rokubi, mas o texto do efeito
 * pede Jinchuuriki nível 8 — vale o pré-requisito explícito (Nv 8).
 * A Kyuubi não tem Forma Bijuu na tabela: a Forma comum só é usada
 * quando perde o controle (testes de domínio); no Nv 10 vem o Modo
 * Kurama, transformação exclusiva. Os efeitos exclusivos de cada
 * Bijuu que já existem na v2.0.0 e são idênticos nas duas versões
 * (Espelho d'Água, Manto de Lava, Ebulição, Aceleração/Força-Vapor,
 * Bolhas) NÃO são duplicados aqui — a tabela os referencia e o HUD
 * reusa os botões da v2.0.0, com o nível do Jinchuuriki como
 * parâmetro. R33: Nekozume (H1 p. 35), Sangoshō (H1 p. 37) e
 * Vulcão (H1 p. 40) têm entrada própria do Jinchuuriki em
 * `efeitos`, porque a versão GAS pp. 100–103 é p/ não-Jinchuuriki
 * e difere (ação/custo/pré-requisito de modo/forma).
 * ========================================================================= */

/**
 * Tabelas de benefícios por nível das 9 Bijuu (H1 p. 29–52).
 * `tabela`: entradas {nivel, ate?, beneficios[]} — `ate` cobre as
 * linhas de faixa ("8-10"). `efeitos`: só os exclusivos que NÃO
 * estão na v2.0.0 (os da v2.0.0 entram em `efeitosCompartilhados`,
 * com o id do efeito no PODERES_BIJUU).
 */
export const TABELAS_BIJUU = [
  {
    id: "ichibi", nome: "Ichibi — Shukaku", besta: "Shukaku", caudas: 1,
    fonte: "H1 p. 29–34", controleTotal: 5, elemento: "Sabaku Hijutsu",
    formaDiferencas: "Manto, Modo e Forma são de areia (não de chakra): +1 de dureza de corpo extra; sem bônus de Agilidade nem condição acelerado. Braço de Chakra também é de areia e recebe a dureza adicional. Na Forma Bijuu, pode usar técnicas do Sabaku Hijutsu sem selos (só desfazendo as mãos em areia) e Bijuudama/Disparo de Chakra como se fossem Fuuton (regras e danos mantidos, só muda o tipo).",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Sabaku Hijutsu: Efeito Canhão"] },
      { nivel: 2, beneficios: ["Presença Bijuu", "Sabaku Hijutsu: Efeito Nv 2", "Manto Bijuu", "Onda de Chakra"] },
      { nivel: 3, beneficios: ["Bônus por 1 cauda", "Sabaku Hijutsu: Efeito Nv 3", "Modo Bijuu"] },
      { nivel: 4, beneficios: ["Braço de Chakra", "Forma Bijuu"] },
      { nivel: 5, beneficios: ["Controle Total", "Disparo de Chakra"] },
      { nivel: 6, beneficios: ["Sabaku Hijutsu: Efeito Nv 6", "Bijuudama"] },
      { nivel: 7, beneficios: ["Sabaku Hijutsu: Efeito Nv 7"] },
      { nivel: 8, ate: 10, beneficios: ["Sabaku Hijutsu: Efeitos Nv 8–10"] }
    ],
    efeitosCompartilhados: [],
    efeitos: [
      { id: "areiaEspecial", nome: "Areia Especial", nivelMin: 2, acao: "Reação", custoChakra: 0, descricao: "Mantém areia alimentada com chakra (1 compartimento por nível do poder; mais de 3 compartimentos gera penalidades de mobilidade, LB p. 127). Usar Sabaku com a areia especial não gasta ações para converter o solo e permite usar em alto mar (1 compartimento por nível usado); reutilizável. Defesa Rápida: como reação defensiva, bloqueia ataques corporais e projéteis com 1 compartimento e teste de LM, sem custo de chakra (pode usar junto com Defesa Total; pode usar mesmo impedido, indefeso ou paralisado, desde que consciente). Barreira Rápida: Barreira com a areia especial pode ser conjurada como reação defensiva. Não pode usar Barreira/Defesa Rápida se estiver fintado ou durante a Forma Bijuu. Nv 8: pode usar Barreira/Defesa Rápida mesmo fintado (não contra finta super acelerada) e contra Amaterasu do Mangekyou Sharingan (LB p. 187). Custo de chakra: 0 (H1 p. 32); Defesa Rápida sem custo, Barreira Rápida mantém o custo do efeito Barreira." },
      { id: "armaduraAreia", nome: "Armadura de Areia", nivelMin: 3, acao: "Padrão", custoChakra: null, descricao: "Segunda pele de areia: dureza de corpo 1 para cada nível par do poder (máximo 3). Se sofrer ataque que ignore a dureza (parte ou toda) ou Acerto Crítico, a armadura se quebra; para consertar, reutilizar o efeito. Enquanto com a armadura: −5 m no deslocamento e −3 de precisão em Esquiva, Agilidade, Acrobacia e Furtividade (deslocamento não pode ser reduzido a menos de 1 m). O mestre pode permitir usar logo no início do dia para ter a proteção pelo restante do dia (custo normal). Custo de chakra = nível usado — regra geral (LB p. 86); H1 pp. 32–33 não declara custo próprio (o texto manda retirar o custo normalmente)." },
      { id: "terceiroOlho", nome: "Terceiro Olho", nivelMin: 3, acao: "Padrão", custoChakra: null, descricao: "Cria olho artificial de areia flutuante (alcance comum do poder; Duração: Concentração). Conecta a visão fechando um dos próprios olhos; permite observar/espionar em qualquer ponto do alcance. Pode ser criado/recriado em qualquer ponto do alcance; pode tentar escondê-lo com ação de movimento, sem testes. Notar/encontrar: teste de Prontidão ou Procurar contra Dif comum do poder (regras de Furtividade). Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 33 não declara custo próprio." },
      { id: "prisaoAreia", nome: "Prisão de Areia", nivelMin: 5, acao: "Padrão", custoChakra: null, descricao: "Segue as regras da Prisão de Água (Suiton), com diferenças: usada à distância, sem necessidade de contato para manter; somente um alvo por vez. A partir do turno seguinte, pode pagar novamente o custo de chakra para mantê-la sustentada naquela rodada e utilizar o Funeral de Areia (só pode torná-la sustentada para usar o Funeral). Funeral de Areia: golpe de misericórdia à distância, com metade do dano comum do poder e sem custo de chakra; dureza da Prisão desconsiderada. Nv 9: a prisão torna-se sufocante (sufocamento, testes Dif padrão −2); Funeral causa o dano comum do poder (não mais a metade). Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 33 não declara custo próprio (pagar novamente p/ sustentar/Funeral é esse mesmo custo; o Funeral em si é sem custo)." },
      { id: "areiaSuspensa", nome: "Areia Suspensa", nivelMin: 5, acao: "Movimento", custoChakra: 2, descricao: "Nuvem de Transporte (ação de movimento): cria nuvem de areia sob os pés (ou de aliado no alcance comum) para levitar/transportar; criatura sobre a nuvem recebe temporariamente Voo, nível igual ao Espírito; deslocamento da nuvem = 10 m + 1 m por nível do poder. Atacar de Cima: mover areia para região acima do alvo antes de atacar é manobra de finta, usa Destreza no teste no lugar de Agilidade. Barreira Suspensa: ao usar Barreira, pode criar paredes flutuantes no ar, sem custos adicionais. Luta sobre a nuvem: regras de Combate Aéreo (LB p. 270); não cai se ficar impedido, cai se a nuvem for destruída. A nuvem possui dureza padrão, sendo destruída caso receba dano suficiente; o deslocamento não é afetado pela regra de limite de compartimentos desde que todos os espaços em excesso estejam ocupados pela Areia Especial (H1 p. 34)." },
      { id: "piramide", nome: "Pirâmide", nivelMin: 9, acao: "Completa", custoChakra: null, descricao: "Pré-requisito: Prisão de Areia. Reforça a Prisão até virar pirâmide de areia com 1 categoria de tamanho acima da vítima. Dureza aumenta para 3× nível usado do poder (bônus de elemento incluso); torna-se sufocante (sufocamento, testes Dif padrão −2). Não é possível usar Funeral de Areia com este efeito. Com Fuuinjutsu 8 ou na Forma Bijuu do Shukaku, pode adicionar selamentos nas paredes, impedindo que seja quebrada ou desfeita por dentro. Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 34 não declara custo próprio." }
    ],
    todo: ""
  },
  {
    id: "nibi", nome: "Nibi — Matatabi", besta: "Matatabi", caudas: 2,
    fonte: "H1 p. 34–36", controleTotal: 5, elemento: "Aoi Katon",
    formaDiferencas: "Mantém a condição acelerado e o bônus de Agilidade do Manto/Modo Bijuu. Pode usar técnicas do Aoi Katon como ataques naturais expelidos pela boca; Bijuudama e Disparo de Chakra como se fossem Aoi Katon (regras e danos mantidos, só muda o tipo).",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Aoi Katon: Efeito Canhão", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Aoi Katon: Efeito Nv 2", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Modo Bijuu"] },
      { nivel: 4, beneficios: ["Braço de Chakra", "Nekozume (Garras de Gato)", "Forma Bijuu"] },
      { nivel: 5, beneficios: ["Controle Total", "Disparo de Chakra"] },
      { nivel: 6, beneficios: ["Aoi Katon: Efeito Nv 6", "Bijuudama"] },
      { nivel: 7, beneficios: ["Aoi Katon: Efeito Nv 7"] },
      { nivel: 8, ate: 10, beneficios: ["Aoi Katon: Efeitos Nv 8–10"] }
    ],
    efeitosCompartilhados: [],
    // R33: Nekozume do Jinchuuriki (H1 p. 35) difere da versão
    // GAS p. 100 p/ não-Jinchuuriki (Parcial/custo 4/Dano de Arma
    // próprio) — entrada própria, sem reusar a do PODERES_BIJUU.
    efeitos: [
      { id: "nekozume", nome: "Nekozume (Garras de Gato)", nivelMin: 4, acao: "Livre", custoChakra: 0, descricao: "Pré-requisito: Jinchuuriki nível 4. Alcance Pessoal; Duração Contínua. Ao usar a Potência da Besta, materializa garras de chakra das unhas das mãos ou pés: a Garra Felina segue todas as regras da Potência da Besta usada (comum ou Maior), o dano passa a ser do tipo corte e recebe gratuitamente os benefícios da aptidão Crítico Aprimorado (se possuir os pré-requisitos) (H1 p. 35)." }
    ],
    todo: ""
  },
  {
    id: "sanbi", nome: "Sanbi — Isobu", besta: "Isobu", caudas: 3,
    fonte: "H1 p. 36–38", controleTotal: 5, elemento: "Sanbi Suiton",
    formaDiferencas: "Dureza de corpo +1, além dos bônus do poder. Pode usar Sanbi Suiton como ataques naturais expelidos pela boca.",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Sanbi Suiton: Efeito Canhão", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Sanbi Suiton: Efeito Nv 2", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Bônus por 3 caudas", "Modo Bijuu"] },
      { nivel: 4, beneficios: ["Braço de Chakra", "Sangoshō (Soco do Coral)", "Forma Bijuu"] },
      { nivel: 5, beneficios: ["Controle Total", "Disparo de Chakra", "Kagenade (Arrancada das Sombras)", "Sangoshō (Soco do Coral) Nível 2"] },
      { nivel: 6, beneficios: ["Sanbi Suiton: Efeito Nv 6", "Bijuudama"] },
      { nivel: 7, beneficios: ["Sanbi Suiton: Efeito Nv 7"] },
      { nivel: 8, ate: 9, beneficios: ["Sanbi Suiton: Efeitos Nv 8–9", "Sangoshō (Soco do Coral) Nível 3"] },
      { nivel: 10, beneficios: ["Sanbi Suiton: Efeito Nv 10"] }
    ],
    efeitosCompartilhados: [{ id: "espelhoAgua", poderId: "sanbiSuiton" }],
    efeitos: [
      // R33: Sangoshō do Jinchuuriki (H1 p. 37) exige Modo Bijuu
      // (e só Modo) — a versão GAS p. 101 não tem esse pré-req.
      { id: "sangoshou", nome: "Sangoshō (Soco do Coral)", nivelMin: 4, acao: "Padrão", custoChakra: null, descricao: "Pré-requisito: Modo Bijuu; Jinchuuriki nível 4 — só pode ser usado no Modo Bijuu, nenhum outro modo. Alcance Toque; sem dano. Ataque corpo-a-corpo desarmado contamina o alvo com corais: fica lento e debilitado pelo restante da cena. A partir do 2º turno, no início de cada turno, teste de Força Dif 9 + 2× nível de Jinchuuriki para quebrar os corais e se libertar (ou atacar os corais: Absorção 1, dureza 2× nível de Jinchuuriki). Nível 2 (Jinchuuriki 6): corais atingem tronco e pernas — alvo impedido. Nível 3 (Jinchuuriki 10): se não se livrar até o fim do 2º turno, fica indefeso. Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 37 não declara custo próprio." },
      { id: "kagenade", nome: "Kagenade (Arrancada das Sombras)", nivelMin: 5, acao: "—", custoChakra: null, descricao: "Pré-requisito: Forma Bijuu. Na Forma Bijuu, enrola-se e avança como gigantesca bola de espinhos. Mesmas regras do Nikudan Hari Sensha, clã Akimichi (LB p. 152): variação do Nikudan Sensha, com o tipo corte adicionado; preparar a corrente de kunais é uma ação parcial; opcionalmente, 1 de chakra para crescer o cabelo é uma ação livre; custo do Sensha 1 + Baika." }
    ],
    todo: ""
  },
  {
    id: "yonbi", nome: "Yonbi — Son Goku", besta: "Son Goku", caudas: 4,
    fonte: "H1 p. 38–40", controleTotal: 5, elemento: "Yonbi Youton",
    formaDiferencas: "Pode usar Yonbi Youton como ataques naturais expelidos pela boca; Bijuudama e Disparo de Chakra como se fossem Katon, fogo de coloração verde (só muda o tipo).",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Yonbi Youton: Efeito Canhão", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Yonbi Youton: Efeito Nv 2", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Bônus por 3 caudas"] },
      { nivel: 4, beneficios: ["Modo Bijuu", "Braço de Chakra", "Bônus por 4 caudas", "Forma Bijuu"] },
      { nivel: 5, beneficios: ["Controle Total", "Disparo de Chakra"] },
      { nivel: 6, beneficios: ["Yonbi Youton: Efeito Nv 6", "Bijuudama"] },
      { nivel: 7, beneficios: ["Yonbi Youton: Efeito Nv 7"] },
      { nivel: 8, ate: 10, beneficios: ["Yonbi Youton: Efeitos Nv 8–10"] }
    ],
    efeitosCompartilhados: [{ id: "mantoLava", poderId: "yonbiYouton" }],
    // R33: Vulcão do Jinchuuriki (H1 p. 40) exige Forma Bijuu do
    // Yonbi — a versão GAS p. 103 (não-Jinchuuriki) não exige.
    efeitos: [
      { id: "vulcao", nome: "Vulcão", nivelMin: 10, acao: "Completa", custoChakra: null, descricao: "Pré-requisito: estar na Forma Bijuu do Yonbi. Alcance comum do poder; seis círculos de 10 m de diâmetro; Instantânea. Segue as regras do efeito Meteoros (Katon, LB p. 108), com até seis focos circulares de erupção. Com Tremor Nv 4, pode usá-lo ao mesmo tempo como ação livre, pagando seu custo de chakra. Um único teste de acerto; o alvo tem direito a duas defesas separadas (uma contra o Vulcão, outra contra o Tremor). Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 40 não declara custo próprio." }
    ],
    todo: ""
  },
  {
    id: "gobi", nome: "Gobi — Kokuō", besta: "Kokuō", caudas: 5,
    fonte: "H1 p. 40–43", controleTotal: 6, elemento: "Gobi Futton",
    formaDiferencas: "Pode usar a técnica Ebulição, sem selos de mão, como ataque natural expelido pela boca.",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Gobi Futton: Ebulição", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Bônus por 3 caudas"] },
      { nivel: 4, beneficios: ["Braço de Chakra", "Gobi Futton: Ebulição 2", "Bônus por 4 caudas", "Modo Bijuu"] },
      { nivel: 5, beneficios: ["Disparo de Chakra", "Gobi Futton: Aceleração-Vapor", "Gobi Futton: Força-Vapor", "Bônus por 5 caudas"] },
      { nivel: 6, beneficios: ["Controle Total", "Forma Bijuu", "Bijuudama"] },
      { nivel: 7, beneficios: ["Gobi Futton: Força-Vapor 2", "Gobi Futton: Aceleração-Vapor 2"] },
      { nivel: 8, beneficios: ["Tsunoori (Investida do Chifre)"] },
      { nivel: 9, beneficios: ["Gobi Futton: Força-Vapor 3"] },
      { nivel: 10, beneficios: ["Gobi Futton: Força-Vapor 4"] }
    ],
    efeitosCompartilhados: [{ id: "ebulicao", poderId: "gobiFutton" }],
    // R34: Aceleração/Força-Vapor do Jinchuuriki (H1 p.42) têm
    // Restrição de Uso — sem Manto/Modo/Forma (Ebulição é a
    // exceção); a versão GAS não-Jinchuuriki não tem modos.
    efeitos: [
      { id: "aceleracaoVapor", nome: "Aceleração-Vapor", nivelMin: 5, acao: "Parcial", custoChakra: 3, descricao: "Pré-requisito: Armadura a Vapor (item). Alcance Pessoal; Duração Sustentada. Restrição de Uso (H1 p. 42): com exceção da Ebulição, não é possível utilizar as técnicas do Gobi Futton junto com o Manto Bijuu, Modo Bijuu ou Forma Bijuu. Sem penalidades de precisão pela armadura pesada e considerado acelerado. Aceleração-Vapor 2: também +3 em Agilidade, para testes (ex.: Fintar) e para o cálculo do deslocamento — a tabela lista a evolução na linha Nv 7, mas o texto do efeito pede nível 8 (divergência do livro registrada; vale o pré-requisito explícito, padrão BJ12)." },
      { id: "forcaVapor", nome: "Força-Vapor", nivelMin: 5, acao: "Parcial", custoChakra: null, descricao: "Pré-requisito: Armadura a Vapor (item). Alcance Pessoal; Duração Sustentada. Restrição de Uso (H1 p. 42): com exceção da Ebulição, não é possível utilizar as técnicas do Gobi Futton junto com o Manto Bijuu, Modo Bijuu ou Forma Bijuu. Força +4 nos testes de atributo e no cálculo de dano dos ataques desarmados; custo 4. Com Aceleração-Vapor, pode utilizá-lo e sustentá-lo ao mesmo tempo como ação livre (custos pagos normalmente). Evoluções: Força-Vapor 2 (Nv 7): For +5, custo 5; Força-Vapor 3 (Nv 9): For +6, custo 6; Força-Vapor 4 (Nv 10): For +8, custo 7." },
      { id: "tsunoori", nome: "Tsunoori (Investida do Chifre)", nivelMin: 8, acao: "—", custoChakra: 4, descricao: "Pré-requisito: Forma Bijuu, Jinchuuriki nível 8. Na Forma Bijuu, avança contra o inimigo e o atinge com os chifres, atacando com a manobra Atropelar e causando dano. O ataque com os chifres possui Dano de Arma 6. Alvo tem direito a teste de Vigor para não ser derrubado (Dif 2 + CC do personagem)." }
    ],
    todo: ""
  },
  {
    id: "rokubi", nome: "Rokubi — Saiken", besta: "Saiken", caudas: 6,
    fonte: "H1 p. 43–46", controleTotal: 6, elemento: "Rokubi Suiton",
    formaDiferencas: "Pode usar Rokubi Suiton como ataques naturais expelidos pela boca; também pode usar Corrosão da Lesma.",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Rokubi Suiton: Efeito Canhão", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Rokubi Suiton: Efeito Nv 2", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Bônus por 3 caudas"] },
      { nivel: 4, beneficios: ["Braço de Chakra", "Bônus por 4 caudas"] },
      { nivel: 5, beneficios: ["Modo Bijuu", "Disparo de Chakra", "Bônus por 5 caudas"] },
      { nivel: 6, beneficios: ["Rokubi Suiton: Efeito Nv 6", "Bônus por 6 caudas", "Controle Total"] },
      { nivel: 7, beneficios: ["Forma Bijuu", "Bijuudama", "Corrosão da Lesma"] },
      { nivel: 8, beneficios: ["Rokubi Suiton: Efeito Nv 8"] },
      { nivel: 9, ate: 10, beneficios: ["Rokubi Suiton: Efeitos Nv 9–10"] }
    ],
    efeitosCompartilhados: [{ id: "bolhaTinta", poderId: "rokubiSuiton" }, { id: "soproAcido", poderId: "rokubiSuiton" }, { id: "bolhaSufocante", poderId: "rokubiSuiton" }],
    // R34: Bolha Flutuante do Jinchuuriki custa 2 (H1 p.46); a
    // versão GAS não-Jinchuuriki custa 3 (GAS p.107) e fica intacta.
    efeitos: [
      { id: "bolhaFlutuante", nome: "Bolha Flutuante", nivelMin: 7, acao: "Completa", custoChakra: 2, descricao: "Pré-requisito: Barreira Nv 6. Alcance Pessoal; Duração Concentração; custo 2 (H1 p. 46). Bolha de transporte para até 2 pessoas; quem está dentro recebe temporariamente a perícia Voo, com nível igual ao Espírito do usuário; deslocamento 10 m + 1 m por nível do poder; dobro da dureza padrão. Combate Aéreo (LB p. 270) dentro da bolha; atacar de dentro danifica a dureza por completo, destruindo-a. Não cai se ficar impedido; cai se a bolha for destruída." },
      { id: "corrosaoLesma", nome: "Corrosão da Lesma", nivelMin: 8, acao: "Padrão", custoChakra: null, descricao: "Pré-requisito: Forma Bijuu; Jinchuuriki nível 8 (o texto do efeito pede Nv 8, embora a tabela liste a Corrosão na linha Nv 7 — ver decisão BJ12). Alcance comum do poder; área: círculo de 4 m de diâmetro por nível do poder; Duração: Contínua por 3 turnos. Na Forma Bijuu, dispersa névoa corrosiva pela boca; atingidos sofrem dano base 2 por nível do poder. Causa no mínimo grau de dano 2 caso o alvo tenha se defendido com Esquiva ou Antecipar, mas somente se o teste de ataque teve grau 2 ou mais. Névoa fica na área por 3 turnos; no início de cada turno do usuário, quem permanecer na área sofre 2 de dano fixo por nível do poder. Névoa possui dureza imaginária de valor padrão do poder; ataques em área com explosões (ex.: Katon) ou ventos (ex.: Fuuton) sobre/dentro dela reduzem a dureza; se chegar a zero, a névoa se dissipa. A dureza imaginária segue as regras comuns de dureza de objeto, porém não protege contra danos (o dano base dos ataques não é reduzido por ela). Hiruma (Superfície Sanguessuga): no Modo Bijuu, pode expelir líquido corrosivo e causar dano a quem estiver em contato direto pela manobra Agarrar; vítima sofre 2 de dano fixo por nível do poder no início de cada turno dela. Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 44 não declara custo próprio." }
    ],
    todo: ""
  },
  {
    id: "nanabi", nome: "Nanabi — Chōmei", besta: "Chōmei", caudas: 7,
    fonte: "H1 p. 46–48", controleTotal: 7, elemento: "—",
    formaDiferencas: "Pode usar Pó de Prata pelo bater das asas e Rede de Fios como ataque natural expelido pela boca. Possui asas e pode voar, recebendo gratuitamente Voo com nível igual à Agilidade (voa a 1 m de altura por nível da perícia; LB p. 53 e Combate Aéreo p. 270). Na Transformação Parcial, pode criar um par de asas nas costas da cintura para voar.",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Pó de Prata", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Bônus por 3 caudas"] },
      { nivel: 4, beneficios: ["Braço de Chakra", "Bônus por 4 caudas"] },
      { nivel: 5, beneficios: ["Modo Bijuu", "Disparo de Chakra", "Bônus por 5 caudas"] },
      { nivel: 6, beneficios: ["Rede de Fios", "Bijuudama"] },
      { nivel: 7, beneficios: ["Bônus por 6 caudas", "Bônus por 7 caudas", "Controle Total"] },
      { nivel: 8, beneficios: ["Forma Bijuu", "Rede de Fios Nível 2"] },
      { nivel: 9, beneficios: ["Casulo de Fios"] },
      { nivel: 10, beneficios: ["Pó de Prata Nível 2"] }
    ],
    efeitosCompartilhados: [],
    efeitos: [
      { id: "poDePrata", nome: "Pó de Prata", nivelMin: 2, acao: "Padrão", custoChakra: null, descricao: "Área: círculo de diâmetro 2 m por nível do poder Jinchuuriki; Instantânea. Produz pó brilhante e dispersa pelo ambiente pela boca (ou asas, na Forma Bijuu); o brilho cega todos dentro da área. Todos na área têm direito a ação defensiva contra teste de CD do usuário, mas não é possível se defender com Esquiva ou Antecipar. Atingidos testam Vigor, dificuldade 8 + 2× Nível do Poder; falhando, ficam cegos por 1 turno. Nível 2 (requer Jinchuuriki 10): se falharem no teste, ficam cegos pelo restante da cena; a partir do 2º turno, novo teste a cada turno para se recuperar. Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 47 não declara custo próprio." },
      { id: "redeDeFios", nome: "Rede de Fios", nivelMin: 6, acao: "Padrão", custoChakra: null, descricao: "Área: esfera de diâmetro máximo 1 m por nível do poder Jinchuuriki; Duração: Concentração. Produz rede de fios como teia de aranha, de chakra materializado, dispersos pela boca ou mãos; pode carregar objetos ou prender inimigos (que têm direito à defesa). Inimigos capturados ficam impedidos se falharem nas defesas. No turno da vítima, pode destruir os fios (dureza 2 por nível do poder Jinchuuriki) ou se libertar por teste de Força ou Escapar; qualquer escolha requer ação padrão. Também pode se libertar por outro efeito que não necessite mobilidade dos pés. Se a vítima presa for alvo de ataque em área, os fios também sofrem o dano, reduzindo sua dureza. Nível 2 (requer Jinchuuriki 8): duração Sustentada; usá-la duas vezes sobre os mesmos alvos deixa-os indefesos. Custo de chakra = nível usado — regra geral (LB p. 86); H1 pp. 47–48 não declara custo próprio." },
      { id: "casuloFios", nome: "Casulo de Fios", nivelMin: 9, acao: "Movimento", custoChakra: null, descricao: "Área: esfera de diâmetro máximo 2 m por nível do poder Jinchuuriki; Duração: Contínua. Cria fios finos que se unem ao redor, criando casulo resistente a dano e a chakra. Casulo possui dureza 6 + 2× Nível do Poder Jinchuuriki. Se o usuário e qualquer outra pessoa dentro do casulo estiver sob efeito externo de drenagem de chakra, a drenagem é reduzida pela metade. Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 48 não declara custo próprio." }
    ],
    todo: ""
  },
  {
    id: "hachibi", nome: "Hachibi — Gyūki", besta: "Gyūki", caudas: 8,
    fonte: "H1 p. 48–50", controleTotal: 8, elemento: "—",
    formaDiferencas: "Produz tinta para técnicas de aprisionamento. A Forma Bijuu segue as regras gerais (Enorme; Nv 8 Imenso; Nv 10 Colossal) — o livro não lista diferença própria para o Hachibi.",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Tinta do Polvo", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Braço de Chakra", "Bônus por 3 caudas"] },
      { nivel: 4, beneficios: ["Modo Bijuu"] },
      { nivel: 5, beneficios: ["Disparo de Chakra", "Bônus por 4 caudas"] },
      { nivel: 6, beneficios: ["Bônus por 5 caudas", "Bijuudama"] },
      { nivel: 7, beneficios: ["Bônus por 6 caudas"] },
      { nivel: 8, beneficios: ["Bônus por 7 caudas", "Bônus por 8 caudas", "Controle Total"] },
      { nivel: 9, beneficios: ["Forma Bijuu", "Cauda Morta", "Tornado do Polvo"] },
      { nivel: 10, beneficios: ["Selamento do Polvo"] }
    ],
    efeitosCompartilhados: [],
    efeitos: [
      { id: "tintaPolvo", nome: "Tinta do Polvo", nivelMin: 2, acao: "—", custoChakra: null, descricao: "Produz tinta extremamente escura a partir do chakra bijuu. Névoa de Tinta: funciona como o efeito Névoa Nv 2 (Suiton), usando o nível do poder Jinchuuriki nos cálculos de dureza da névoa. Sumi Bunshin: pode usar a tinta para criar cópias de si com a aptidão Clone (que ainda precisa ser comprada); clone de tinta segue as regras de um Mizu Bunshin. Custo de produzir a tinta não consta (H1 p. 49); os usos seguem as técnicas filhas — Névoa de Tinta como Névoa Nv 2 (Suiton) e Sumi Bunshin como Clone, com os custos delas." },
      { id: "caudaMorta", nome: "Cauda Morta", nivelMin: 9, acao: "—", custoChakra: null, descricao: "Pré-requisito: Jinchuuriki nível 9; Controle Total. Em Transformação Parcial, pode soltar a cauda criada e transformá-la em Clone, que segue as regras da aptidão, porém é imóvel e tem duração de 1 dia ou até sofrer qualquer dano. Pode usar como uso extra de Kawarimi no Jutsu na cena. Custo de chakra não consta (H1 p. 50); segue as regras da aptidão Clone/Kawarimi — mesa aplica, sem cunhar custo." },
      { id: "tornadoPolvo", nome: "Tornado do Polvo", nivelMin: 10, acao: "—", custoChakra: null, descricao: "Pré-requisito: Jinchuuriki nível 10; Forma Bijuu. Na Forma Bijuu, enrola-se nas caudas e gira em grande velocidade, criando imenso tornado. Mesmas regras da Onda de Chakra do Jinchuuriki, porém com o dobro da área de efeito. Custo de chakra = nível do poder, como a Onda de Chakra que ele segue (H1 p. 50; custo da Onda no cabeçalho dela). A tabela lista o Tornado na linha Nv 9, mas o texto do efeito pede Jinchuuriki nível 10 (divergência do livro registrada; vale o pré-requisito explícito, padrão BJ12)." },
      { id: "selamentoPolvo", nome: "Selamento do Polvo", nivelMin: 10, acao: "Completa", custoChakra: null, descricao: "Com ação completa, pode desfazer um Sumi Bunshin que esteja agarrando um alvo, para que a tinta escorra pelo corpo do inimigo e endureça, deixando-o paralisado. Na Forma Bijuu, com ação completa, pode criar o máximo de clones possíveis, movê-los e usar Agarrar nos alvos dentro do alcance; clones realizam testes de ataque normalmente (mesmo que sejam da aptidão Clone nível 2), porém somente em alvos capangas. Custo de chakra = nível usado — regra geral (LB p. 86); H1 p. 50 não declara custo próprio." }
    ],
    todo: ""
  },
  {
    id: "kyuubi", nome: "Kyuubi — Kurama", besta: "Kurama", caudas: 9,
    fonte: "H1 p. 50–52", controleTotal: 10, elemento: "—",
    formaDiferencas: "A Kyuubi possui 2 Formas Bijuu diferentes: a primeira segue as regras comuns da Forma Bijuu e é usada quando o Jinchuuriki perde o controle nos testes de domínio; a segunda é o Modo Kurama, transformação exclusiva. Na Forma Bijuu comum, segue as regras gerais (Enorme; Nv 8 Imenso; Nv 10 Colossal).",
    tabela: [
      { nivel: 1, beneficios: ["Chakra Bijuu", "Presença Bijuu"] },
      { nivel: 2, beneficios: ["Cura da Raposa", "Manto Bijuu"] },
      { nivel: 3, beneficios: ["Onda de Chakra", "Bônus por 1–2 caudas", "Braço de Chakra"] },
      { nivel: 4, beneficios: ["Bônus por 3 caudas", "Modo Bijuu"] },
      { nivel: 5, beneficios: ["Disparo de Chakra", "Bônus por 4 caudas"] },
      { nivel: 6, beneficios: ["Bônus por 5 caudas"] },
      { nivel: 7, beneficios: ["Bijuudama"] },
      { nivel: 8, ate: 9, beneficios: ["Bônus por 7–8 caudas", "Bônus por 9 caudas"] },
      { nivel: 10, beneficios: ["Controle Total", "Modo Kurama"] }
    ],
    efeitosCompartilhados: [],
    efeitos: [
      { id: "curaRaposa", nome: "Cura da Raposa", nivelMin: 2, acao: "Nenhuma", custoChakra: 0, descricao: "Recuperação de Energia: recuperação de Chakra e Vitalidade dobrada; válido também para técnicas de cura como Iryou Ninjutsu, mas não para técnicas/itens que forçam a produção de chakra no corpo, como Pílulas do Soldado. Cura de Sangramento: não precisa de testes para se recuperar de sangrando; cura 1 nível de sangramento a cada turno instantaneamente; pode ainda realizar o teste padrão de Vigor para recuperar 1 nível adicional naquele turno. Cura em Frenesi: custos e danos na Vitalidade pelo uso do poder são reduzidos à metade; em contrapartida, fica exausto no final da cena após o uso do poder, caso tenha usado o Manto Bijuu ou modo superior; cansaço cumulativo com penalidades de falha no Teste de Domínio. Cura em Frenesi deixa de existir quando adquire o controle total. Sem custo de chakra: ação nenhuma, duração permanente (H1 pp. 50–51)." },
      { id: "modoKurama", nome: "Modo Kurama", nivelMin: 10, acao: "Completa", custoChakra: 10, descricao: "Deve ser usado com a Presença Bijuu ativa; não pode ser usado com os outros modos, salvo permitido neste texto. Manto de chakra dourado: mesmas regras e benefícios do Manto Bijuu, com diferenças — Perda de Modos: depois que ganha acesso ao Modo Kurama, não é mais capaz de usar o Manto Bijuu ou o Modo Bijuu. Proteção: dureza de corpo +2 (total 3). Velocidade: Agilidade +2, mantém acelerado; imune à finta super acelerada, porém inimigo Super Acelerado ainda pode realizar finta acelerada contra ele. Potência da Besta Maior: +4 de bônus de dano na Potência da Besta. Sensor de Emoções Negativas: recebe Sensor, duração contínua enquanto estiver no Modo Kurama; distingue assinaturas de chakra; sente ódio e intenções assassinas, podendo encontrar os inimigos mesmo que disfarcem ou escondam a assinatura de chakra. Transformação Parcial: pode usar Transformação Parcial enquanto mantém o Modo Kurama; segue todas as regras do Braço de Chakra, sem restrições; pode assumir a forma de um braço, uma cauda ou uma réplica da cabeça da Kurama. Forma Kurama: com ação parcial, pode expandir o manto dourado, criando réplica gigante da Kurama ao redor de si; segue todas as regras da Forma Bijuu e mantém Sensor e Transformação Parcial (demais benefícios do Modo Kurama são perdidos)." }
    ],
    todo: ""
  }
];

/** Tabela de uma Bijuu por id (\"ichibi\"..\"kyuubi\") ou null. */
export function bijuuPorId(id) { return TABELAS_BIJUU.find((b) => b.id === id) ?? null; }

/** Benefícios desbloqueados de uma Bijuu até o nível `nivel` (linhas da tabela com nível <= `nivel`). */
export function beneficiosBijuuAteNivel(bijuuId, nivel) {
  const b = bijuuPorId(bijuuId);
  if (!b) return [];
  const out = [];
  for (const linha of b.tabela) {
    const fim = linha.ate ?? linha.nivel;
    if (nivelPoderOu(nivel) >= linha.nivel) out.push({ nivel: linha.nivel, ate: fim, beneficios: linha.beneficios }); // onda 208
  }
  return out;
}

/** Tem Controle Total? (nível do Jinchuuriki >= nível da tabela da Bijuu — H1 p. 23). */
export function temControleTotal(bijuuId, nivel) {
  const b = bijuuPorId(bijuuId);
  return !!b && nivelPoderOu(nivel) >= b.controleTotal; // onda 208
}

/**
 * Nível mínimo de cada modo do Jinchuuriki pela tabela da Bijuu
 * (H1 p. 29–52). A Kyuubi não tem Forma Bijuu na tabela (null) —
 * a Forma comum só é usada quando perde o controle; no Nv 10 vem
 * o Modo Kurama. Retorna {nivelMin} ou {nivelMin: null, nota}.
 */
export function modoBijuuNivelMinimo(bijuuId, modo) {
  const b = bijuuPorId(bijuuId);
  if (!b) return { nivelMin: null, nota: "Bijuu não escolhida." };
  const achar = (texto) => {
    for (const linha of b.tabela) {
      if (linha.beneficios.some((x) => x.includes(texto))) return linha.nivel;
    }
    return null;
  };
  if (modo === "presenca") return { nivelMin: achar("Presença Bijuu") };
  if (modo === "manto") return { nivelMin: achar("Manto Bijuu") };
  if (modo === "modo") return { nivelMin: achar("Modo Bijuu") };
  if (modo === "forma") {
    const n = achar("Forma Bijuu");
    return n === null
      ? { nivelMin: null, nota: "A Kyuubi não tem Forma Bijuu na tabela — a Forma comum só é usada quando perde o controle (H1 p. 50–52); no Nv 10 vem o Modo Kurama." }
      : { nivelMin: n };
  }
  if (modo === "kurama") return { nivelMin: achar("Modo Kurama") };
  return { nivelMin: null, nota: "Modo desconhecido." };
}

/** Dano base da Onda de Chakra = 2× nível (H1 p. 26–27). */
export function danoBaseOndaChakra(nivel) { return 2 * nivelPoderOu(nivel); } // onda 208
/** Dif do teste de Vigor para não ser empurrado pela Onda de Chakra = 7 + 2× nível (H1 p. 26–27). */
export function difEmpurrarOndaChakra(nivel) { return 7 + 2 * nivelPoderOu(nivel); } // onda 208
/** Área da Onda de Chakra: meia-esfera de 2 m de diâmetro por nível (H1 p. 26–27). */
export function areaOndaChakra(nivel) { return 2 * nivelPoderOu(nivel); } // onda 208
/** Alcance do Braço de Chakra estendido = 10 m + 4 m por nível (H1 p. 27). */
export function alcanceBracoChakra(nivel) { return 10 + 4 * nivelPoderOu(nivel); } // onda 208
/** Dureza do Braço de Chakra = 3× nível (H1 p. 27). */
export function durezaBracoChakra(nivel) { return 3 * nivelPoderOu(nivel); } // onda 208
/** Dano base do Disparo de Chakra = 2× nível (H1 p. 27–28). */
export function danoBaseDisparoChakra(nivel) { return 2 * nivelPoderOu(nivel); } // onda 208
/** Alcance do Disparo de Chakra e da Bijuudama: Longo, 15 m + 6 m por nível (H1 p. 27–29). */
export function alcanceDisparoChakra(nivel) { return 15 + 6 * nivelPoderOu(nivel); } // onda 208
/** Dano base da Bijuudama = 3× nível (H1 p. 28–29). */
export function danoBaseBijuudama(nivel) { return 3 * nivelPoderOu(nivel); } // onda 208
/** Custo de chakra da Bijuudama = 1/2 do dano (H1 p. 28–29); arredonda para cima (regra geral de arredondamento, LB). */
export function custoBijuudama(nivel) { return Math.ceil((3 * nivelPoderOu(nivel)) / 2); } // onda 208
/** Dif do teste de Agilidade após Esquiva/Antecipar contra a Bijuudama = 9 + 2× nível (H1 p. 28–29). */
export function difAgiBijuudama(nivel) { return 9 + 2 * nivelPoderOu(nivel); } // onda 208
/** Dureza da Armadura de Areia = 1 por nível par do poder, máximo 3 (H1 p. 31–32). */
export function durezaArmaduraAreia(nivel) { return Math.min(3, Math.floor(nivelPoderOu(nivel) / 2)); } // onda 208
/** Dif do teste de Vigor do Pó de Prata = 8 + 2× nível (H1 p. 46–47). */
export function difPoDePrata(nivel) { return 8 + 2 * nivelPoderOu(nivel); } // onda 208
/** Dureza da Rede de Fios = 2× nível (H1 p. 47). */
export function durezaRedeDeFios(nivel) { return 2 * nivelPoderOu(nivel); } // onda 208
/** Dureza do Casulo de Fios = 6 + 2× nível (H1 p. 47–48). */
export function durezaCasuloFios(nivel) { return 6 + 2 * nivelPoderOu(nivel); } // onda 208
/** Dano base da Corrosão da Lesma = 2× nível; dano fixo por turno na névoa também 2× nível (H1 p. 45). */
export function danoCorrosaoLesma(nivel) { return 2 * nivelPoderOu(nivel); } // onda 208
/** Dif do teste de Vigor do Tsunoori para não ser derrubado = 2 + CC do personagem (H1 p. 41–42). */
export function difTsunoori(cc) { return 2 + inteiroEntre(cc, 0, 999); } // onda 208

/**
 * Bônus de Força do Manto Bijuu por cauda (H1 p. 24): Nv 2 → 1ª
 * cauda → For +1; Nv 3 → 2ª → +3; Nv 4 → 3ª → +3; Nv 5 → 4ª → +3;
 * Nv 6 → 5ª → +4; Nv 7 → 6ª → +5; Nv 8 → 7ª → +6; Nv 9 → 8ª → +7;
 * Nv 10 → 9ª → +8. É bônus de Força (o jogador aplica na ficha;
 * o sistema não altera o atributo sozinho).
 */
export function bonusForcaMantoBijuu(nivel) {
  const t = [0, 0, 1, 3, 3, 3, 4, 5, 6, 7, 8];
  return t[nivelPoderOu(nivel)] ?? 0; // onda 208: fracionário/Symbol
}

/**
 * Dano de Arma da Potência da Besta (H1 p. 26): 1 por padrão;
 * Jinchuuriki 4 → 2; 5 → 3; 6+ → 4 (máximo). Dano base do ataque
 * corporal com Potência da Besta = (Espírito ÷ 2) + Dano de Arma.
 */
export function danoArmaPotenciaBesta(nivel) {
  const n = nivelPoderOu(nivel); // onda 208
  if (n >= 6) return 4;
  if (n === 5) return 3;
  if (n === 4) return 2;
  return 1;
}

/**
 * v2.20.0 — Dano de Arma do Juuken (LB p. 159): 1 por padrão;
 * Juuken 4 → 2; 5 → 3; 6 → 4 (máximo). Dano base do ataque corporal
 * na postura Juuken = (Destreza ÷ 2) + Dano de Arma. Só vale com o
 * Byakugan ativo (o poder exige Byakugan — ver ataqueDesarmado()).
 */
export function danoArmaJuuken(nivel) {
  const n = nivelPoderOu(nivel); // onda 208
  if (n >= 6) return 4;
  if (n === 5) return 3;
  if (n === 4) return 2;
  return 1;
}

/**
 * R14 — Dano de Arma das garras/mordida do Shikakyu (LB p.165):
 * dano base corporal = (Força ÷ 2) + dano de arma; Shikakyu 4
 * → 2; 5 → 3; 6 → 4 (máximo). Mesma escala do Juuken (p.159),
 * fonte própria p/ Tsuuga/Garouga/Ooiga e forma quadrúpede.
 */
export function danoArmaShikakyu(nivel) {
  const n = nivelPoderOu(nivel);
  if (n >= 6) return 4;
  if (n === 5) return 3;
  if (n === 4) return 2;
  return 1;
}

/**
 * Bônus de dano da Potência da Besta Maior (Forma Bijuu, H1
 * p. 25 — coluna direita é continuação da Forma; R32):
 * 1/2 do bônus de Força do Manto Bijuu por número de caudas.
 * Interpretação (ver BJ15): metade do bônus (arredondada para
 * baixo) × nº de caudas — confirmar com o mestre.
 */
export function bonusPotenciaBestaMaior(nivel, caudas) {
  return Math.floor(bonusForcaMantoBijuu(nivel) / 2) * inteiroEntre(caudas, 0, 99); // onda 208
}

/* ==========================================================================
 * v2.0.0 — Poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108).
 * Regra opcional: personagens não Jinchuurikis podem comprar os 5
 * poderes das Bijuus, trocando o "Kit Básico de Jinchuuriki" pelo
 * acesso às aptidões do Tensai (Genialidade, LB p. 241–244). O
 * Genialidade dá direito a comprar 5 aptidões do Tensai — Talento
 * Natural e Técnica Avançada (Aptidões Restritas) e Capacidade,
 * Controle Perfeito e Instinto de Batalha (Aptidões Especiais) — e o
 * limite de Aptidões Especiais é 2 para o Aoi Katon e 1 para os
 * outros 4 poderes (o limite conta só as 3 Especiais da lista; as 2
 * Restritas não entram nele — ver decisão BJ2). Todos os 5 poderes
 * exigem Espírito 4. Efeitos exclusivos de cada poder vivem no
 * catálogo PODERES_BIJUU (nível, ação, custo e regra).
 * ========================================================================= */

/** Aptidões do Tensai liberadas pelo Genialidade (LB p. 243–244). */
export const GENIALIDADE_APTIDOES = [
  { id: "talentoNatural", nome: "Talento Natural", tipo: "restrita", fonte: "LB p. 243", efeito: "Via Genialidade (GAS pp.99–108): somente efeitos de Ninpou. Escolha um efeito possível (não exclusivo de elemento); ganha o efeito e suas evoluções gratuitamente, sem contar para o limite de escolha de efeitos. Pré-requisito: Inteligência ou Espírito 6 (LB p.243)." },
  { id: "tecnicaAvancada", nome: "Técnica Avançada", tipo: "restrita", fonte: "LB p. 243", efeito: "Adquire duas aptidões de técnica, à sua escolha (LB p. 72). Pré-requisito: atender aos requisitos das aptidões recebidas." },
  { id: "capacidade", nome: "Capacidade", tipo: "especial", fonte: "LB p. 244", efeito: "+1 de dano base dos efeitos de Ninpou e elementos, inclusive Versatilidade e Hibon Ninpou (cumulativo com qualquer outro; não afeta efeitos exclusivos de elementos). Pré-requisito: Espírito 8. Nv 2 (Esp 12): pode usar meta-aptidões como ação parcial — não é possível utilizar duas meta-aptidões ao mesmo tempo nem usar meta-aptidão em técnicas de ação completa." },
  { id: "controlePerfeito", nome: "Controle Perfeito", tipo: "especial", fonte: "LB p. 244", efeito: "Pode usar Inteligência em vez de Espírito para dano, tamanho, alcance, dificuldade e qualquer outro parâmetro dos poderes e aptidões, inclusive custo de chakra (todos os parâmetros trocam). Pré-requisito: Inteligência 8. Nv 2 (Int 12): +Int nos pontos de chakra." },
  { id: "instintoBatalha", nome: "Instinto de Batalha", tipo: "especial", fonte: "LB p. 244", efeito: "Escolha uma Habilidade de Combate: +1 no valor base (não se já tiver base 5 em qualquer uma). Pré-requisito: Destreza ou Agilidade 8. Nv 2 (Des/Agi 12): penalidade máx. de precisão por teste reduzida para −2." }
];

/** As 3 Aptidões Especiais da lista do Genialidade (LB p. 244). */
export const GENIALIDADE_ESPECIAIS = ["capacidade", "controlePerfeito", "instintoBatalha"];

/** Catálogo dos 5 poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108). */
export const PODERES_BIJUU = [
  {
    id: "aoiKaton", nome: "Aoi Katon", fonte: "GAS p. 100", bijuu: "Matatabi (Duas Caudas)",
    elemento: "Katon", limiteEspeciais: 2, restricaoElemento: null,
    mecanica: "Funciona como o Katon comum, exceto: sem desvantagem elemental contra Suiton. Todos os ataques com Aoi Katon recebem gratuitamente o benefício da aptidão Domínio do Fogo, se aplicável ao efeito e usando nível 5 neste poder. Efeitos ou técnicas da Matatabi que dependam de poder, aptidão ou técnica do poder Jinchuuriki não podem ser adquiridos por esta versão.",
    efeitos: [
      { id: "nekozume", nome: "Nekozume (Garras de Gato)", nivelMin: 4, acao: "Parcial", custoChakra: 4, descricao: "Alcance Pessoal; Duração Sustentada; sem selos. Dano de Arma + ½ Espírito, tipo corte; recebe gratuitamente os benefícios de Crítico Aprimorado (se cumprir os pré-requisitos). Dano de Arma da Garra Felina: Aoi Katon 4 → 2; 5 → 3; 6 → 4; 7+ segue o valor do Nv6 (não consta no livro — decisão da mesa). Arma Especial: recebe benefícios de qualquer aptidão de manobra, exceto as exclusivas para armas longas ou pesadas. Conta como Guerreiro, Lutador e Especialista só para preencher pré-requisitos. Não pode ser usada com Ambidestria." }
    ],
    todo: ""
  },
  {
    id: "sanbiSuiton", nome: "Sanbi Suiton", fonte: "GAS p. 101–102", bijuu: "Isobu (Três Caudas)",
    elemento: "Suiton", limiteEspeciais: 1, restricaoElemento: null,
    mecanica: "Manipulação de água que funciona como o Suiton comum. Pode ser usado com aptidões de técnicas cabíveis ao Suiton comum, como Domínio da Água.",
    efeitos: [
      { id: "sangoshou", nome: "Sangoshō (Soco do Coral)", nivelMin: 4, acao: "Padrão", custoChakra: null, descricao: "Alcance Toque; sem dano. Ataque corpo-a-corpo desarmado contamina o alvo com corais: fica lento e debilitado pelo resto da cena. A partir do 2º turno, no início de cada turno, teste de Força Dif 9 + 2× nível do poder para se libertar (ou atacar os corais: Absorção 1, dureza 2× nível). Nv 6: corais atingem tronco e pernas — alvo impedido. Nv 10: se não se livrar até o fim do 2º turno, fica indefeso. Custo de chakra = nível usado — regra geral (LB p. 86; R5 Ricardo 2026-12-26); o GAS não declara o custo explicitamente." },
      { id: "espelhoAgua", nome: "Espelho d'Água", nivelMin: 5, acao: "Padrão", custoChakra: null, descricao: "Alcance comum do poder; Instantânea. Usado na manobra de previsão Anular Técnica: anula ataques corpo-a-corpo, técnicas de toque, projéteis e técnicas de área em formato linha, qualquer nível ou dano. Custo de chakra = o mesmo da técnica anulada, mínimo 3." }
    ],
    todo: ""
  },
  {
    id: "yonbiYouton", nome: "Yonbi Youton", fonte: "GAS p. 102–103", bijuu: "Son Goku (Quatro Caudas)",
    elemento: "Youton", limiteEspeciais: 1, restricaoElemento: ["Youton", "Doton", "Katon"],
    mecanica: "Tratar como poder Ninpou. Alcance Longo (15 m + 3 m por nível de Espírito); tamanho até 2 m por nível de Espírito. Dano Adicional: todo efeito Yonbi Youton causa +2 de dano. Efeitos permitidos: Canhão, Orbe, Flechas, Coluna, Sopro Destrutivo, Raio, Energizar (somente punho), Míssil, Onda Explosiva, Ricochete, Tremor (Doton). Desvantagem contra Suiton. Recebe gratuitamente 1 nível em Doton e Katon; pode usar o efeito Canhão para Doton e Katon usando o nível de Yonbi Youton como parâmetro (mais níveis, evoluir separadamente). Não pode aprender outros elementos além de Youton, Doton e Katon.",
    efeitos: [
      { id: "mantoLava", nome: "Manto de Lava", nivelMin: 5, acao: "Movimento", custoChakra: null, descricao: "Pré-requisito: Energizar. Alcance Pessoal; Duração Sustentada. Custo de ativação = nível usado — regra geral (LB p. 86; R5 Ricardo 2026-12-26); o GAS não declara o custo de ativação explicitamente. Queimadura: contato direto sofre dano comum do poder com grau 1 (não aplicar se o inimigo já sofreu outro dano na mesma ação). Ataque com Lava: ataques corporais como Youton com Energizar ou dano comum do poder (à escolha); custa chakra igual ao nível usado. Bloquear com arma comum: falha automática e destruição da arma; com as mãos nuas: falha automática. Dano Indireto: alvo que se defendeu com Esquiva ou Antecipar, mesmo com sucesso, testa Vigor (Dif padrão −2); falhando, sofre a queimadura (com Ataque Múltiplo, só uma vez e só se errar todos os ataques). Endurecimento: atingido por técnica em área de Suiton, o manto é cancelado. Nv 8: Dano Indireto com grau 2." },
      { id: "vulcao", nome: "Vulcão", nivelMin: 10, acao: "Completa", custoChakra: null, descricao: "Alcance comum do poder; seis círculos de 10 m de diâmetro; Instantânea. Segue as regras do efeito Meteoros (Katon, LB p. 108), com até seis focos de erupção. Com Tremor Nv 4, pode usá-lo ao mesmo tempo como ação livre, pagando seu custo de chakra. Um único teste de acerto; o alvo tem direito a duas defesas separadas (uma contra o Vulcão, outra contra o Tremor)." }
    ],
    todo: ""
  },
  {
    id: "gobiFutton", nome: "Gobi Futton", fonte: "GAS p. 103–105", bijuu: "Kokuo (Cinco Caudas)",
    elemento: "Futton", limiteEspeciais: 1, restricaoElemento: ["Futton", "Suiton", "Katon"],
    mecanica: "Não segue as regras do poder Ninpou — tem regras próprias. A cada determinado nível recebe uma técnica ou aprimora uma já possuída. Benefícios de vapor só com a Armadura a Vapor (item; ver Gobi, Cinco Caudas, H1). Não pode aprender outros elementos além de Futton, Suiton e Katon.",
    efeitos: [
      { id: "ebulicao", nome: "Ebulição", nivelMin: 2, acao: "Padrão", custoChakra: null, descricao: "Meia-esfera ou círculo de 2 m de diâmetro; Instantânea; custo = nível do poder usado (mín. 2, máx. = nível do poder). Sem teste de acerto: quem está na área testa Agilidade ou Prontidão (Dif 8 + 2× nível usado) para evitar (impedido ou sem deslocamento não testa). Atingidos sofrem 2 de dano base por nível do poder (rolar 2 dados para o grau). Ebulição 2 (requer nível 4): Dif +1, dano base +2, nível mínimo usado 4." },
      { id: "aceleracaoVapor", nome: "Aceleração-Vapor", nivelMin: 5, acao: "Parcial", custoChakra: 3, descricao: "Pré-requisito: Armadura a Vapor (item). Alcance Pessoal; Duração Sustentada. Sem penalidades de precisão pela armadura pesada e considerado acelerado. Aceleração-Vapor 2 (requer Gobi Futton Nv 8): também +3 em Agilidade, para testes (ex.: Fintar) e para o deslocamento. Custo 3 fixo de chakra, inclusive no Nv 8 (R6 Ricardo 2026-12-26)." },
      { id: "forcaVapor", nome: "Força-Vapor", nivelMin: 5, acao: "Parcial", custoChakra: null, descricao: "Pré-requisito: Armadura a Vapor (item). Alcance Pessoal; Duração Sustentada. Força +4 nos testes de atributo e no dano dos ataques desarmados. Com Aceleração-Vapor, pode usá-lo e sustentá-lo ao mesmo tempo como ação livre (custos pagos normalmente). Evoluções: Força-Vapor 2 (Nv 7): For +5, custo 5; Força-Vapor 3 (Nv 9): For +6, custo 6; Força-Vapor 4 (Nv 10): For +8, custo 7." }
    ],
    todo: ""
  },
  {
    id: "rokubiSuiton", nome: "Rokubi Suiton", fonte: "GAS p. 106–107", bijuu: "Saiken (Seis Caudas)",
    elemento: "Suiton", limiteEspeciais: 1, restricaoElemento: null,
    mecanica: "Manipulação de água que funciona como o Suiton comum. Pode ser usado com aptidões de técnicas cabíveis ao Suiton comum, como Domínio da Água. Técnicas de Bolhas: usam o Soprador de Bolhas (sem selos; não pode ser alvo de Impedir Selos, mas pode ser desarmado); +1 de dano e +1 na dificuldade dos testes de resistência; não podem ser usadas com Domínio da Água. Criação Livre e efeitos comuns de Ninpou e Suiton podem ser usados como Técnicas de Bolhas.",
    efeitos: [
      { id: "bolhaTinta", nome: "Bolha de Tinta", nivelMin: 2, acao: "Padrão", custoChakra: null, descricao: "Alcance comum do poder; 1 alvo; dano comum do poder; Instantânea. Cego por 1 turno. O inimigo alvo pela 2ª vez na mesma cena tem sucesso automático para evitar. Nv 5: mais de um alvo, máx. 1 alvo para cada 2 níveis no poder; alvos a no máx. 4 m entre si." },
      { id: "soproAcido", nome: "Sopro Ácido", nivelMin: 4, acao: "Padrão", custoChakra: null, descricao: "Alcance comum do poder; cone; dano comum do poder; Instantânea. Mesmo funcionamento e regras do Sopro Destrutivo de Ninpou, com as mesmas evoluções." },
      { id: "bolhaSufocante", nome: "Bolha Sufocante", nivelMin: 5, acao: "Padrão", custoChakra: null, descricao: "Alcance Toque; círculo; Duração Contínua. Captura a cabeça do alvo: sufocamento, dano fixo igual ao dano comum do poder. Para se libertar, o alvo precisa causar qualquer dano à bolha, que tem dureza comum do poder." },
      { id: "bolhaFlutuante", nome: "Bolha Flutuante", nivelMin: 7, acao: "Completa", custoChakra: 3, descricao: "Pré-requisito: Barreira Nv 6. Alcance Pessoal; Duração Concentração. Bolha de transporte para até 2 pessoas; quem está dentro recebe temporariamente a perícia Voo, com nível igual ao Espírito do usuário; deslocamento 10 m + 1 m por nível do poder; dobro da dureza padrão. Combate Aéreo (LB p. 270) dentro da bolha; atacar de dentro danifica a dureza por completo, destruindo-a. Não cai se ficar impedido; cai se a bolha for destruída." }
    ],
    todo: ""
  }
];

/** Busca um poder das Bijuus pelo id (ou null). */
export function poderBijuuPorId(id) {
  return PODERES_BIJUU.find((p) => p.id === id) ?? null;
}

/** Busca um poder das Bijuus pelo nome (insensível a maiúsculas/acentos na comparação simples). */
export function poderBijuuPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return PODERES_BIJUU.find((p) => p.nome.toLowerCase() === n) ?? null;
}

/** Poder Bijuu do item: hijutsuId gravado manda (outra origem nao
 * vira Bijuu pelo nome); sem id, nome legado/manual resolve. */
export function poderBijuuDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const id = textoTrim(item?.system?.hijutsuId);
  return id ? poderBijuuPorId(id) : poderBijuuPorNome(item?.name ?? "");
}

/** Limite de Aptidões Especiais do Genialidade por poder (GAS p. 100–107): Aoi 2, demais 1. */
export function limiteAptidoesEspeciaisBijuu(poderId) {
  const p = poderBijuuPorId(poderId);
  return p ? p.limiteEspeciais : null;
}

/** GAS p. 100. Dano de Arma da Garra Felina (Nekozume) por nível de
 * Aoi Katon: 4→2, 5→3, 6→4; 7+ não consta no livro e segue o valor
 * do Nv6 (decisão Ricardo 2026-12-27, manter tabelado). null < 4. */
export function danoArmaNekozume(nivelPoder) {
  const nv = nivelPoderOu(nivelPoder);
  return nv < 4 ? null : { 4: 2, 5: 3 }[nv] ?? 4;
}

/** GAS p. 104. Dano base da Ebulição: 2 por nível usado (+2 com Ebulição 2). */
export function danoBaseEbulicao(nivelUsado, ebulicao2 = false) {
  return 2 * nivelPoderOu(nivelUsado) + (ligadoOu(ebulicao2) ? 2 : 0); // onda 208
}

/** GAS p. 104. Dif do teste de Agilidade/Prontidão para evitar a Ebulição: 8 + 2× nível (+1 com Ebulição 2). */
export function difEbulicao(nivelUsado, ebulicao2 = false) {
  return 8 + 2 * nivelPoderOu(nivelUsado) + (ligadoOu(ebulicao2) ? 1 : 0); // onda 208
}

/** GAS p. 104. Nível mínimo usado na Ebulição: 2 (4 com Ebulição 2). */
export function nivelMinimoEbulicao(ebulicao2 = false) { return ligadoOu(ebulicao2) ? 4 : 2; } // onda 208

/** GAS p. 105. Bônus de Força da Força-Vapor por nível de Gobi Futton (0 = efeito indisponível). */
export function bonusForcaVapor(nivelPoder) {
  const n = nivelPoderOu(nivelPoder); // onda 208
  if (n >= 10) return 8;
  if (n >= 9) return 6;
  if (n >= 7) return 5;
  if (n >= 5) return 4;
  return 0;
}

/** GAS p. 105. Custo de chakra da Força-Vapor por nível de Gobi Futton (0 = efeito indisponível). */
export function custoForcaVapor(nivelPoder) {
  const n = nivelPoderOu(nivelPoder); // onda 208
  if (n >= 10) return 7;
  if (n >= 9) return 6;
  if (n >= 7) return 5;
  if (n >= 5) return 4;
  return 0;
}

/** GAS p. 105. Bônus de Agilidade da Aceleração-Vapor 2 (requer Gobi Futton Nv 8). */
export function bonusAgiAceleracaoVapor(nivelPoder) { return nivelPoderOu(nivelPoder) >= 8 ? 3 : 0; } // onda 208

/** GAS p. 101. Dif do teste de Força para escapar do Sangoshō: 9 + 2× nível do poder. */
export function difEscapeSangoshou(nivelPoder) { return 9 + 2 * nivelPoderOu(nivelPoder); } // onda 208

/** GAS p. 101. Dureza dos corais do Sangoshō: 2× nível do poder. Absorção dos corais: 1. */
export function durezaCorais(nivelPoder) { return 2 * nivelPoderOu(nivelPoder); } // onda 208
export function absorcaoCorais() { return 1; }

/** Decisão 21 (2026-12-28): custo do Vulcão (GAS p. 103;
 * Jinchuuriki H1 p. 40) — base = nível usado (regra geral
 * LB p. 86); com Tremor Nv 4 aprendido, o Tremor junto como
 * ação livre soma +4 automático. Fonte única: botão, prévia,
 * cobrança e cartão leem daqui. */
export function custoVulcao(nivelUsado, temTremorNv4) {
  const base = Math.max(0, Math.floor(Number(nivelUsado) || 0));
  const tremor = temTremorNv4 === true ? 4 : 0;
  return { base, tremor, total: base + tremor };
}

/** GAS p. 102. Custo de chakra do Espelho d'Água: o mesmo da técnica anulada, mínimo 3. */
export function custoEspelhoAgua(custoAnulada) { return Math.max(3, finitoOu(custoAnulada)); } // onda 208

/** GAS p. 102. Alcance Longo do Yonbi Youton: 15 m + 3 m por nível de Espírito. Tamanho: 2 m por nível de Espírito. */
export function alcanceYouton(espirito) { return 15 + 3 * inteiroEntre(espirito, 0, 99); } // onda 208
export function tamanhoYouton(espirito) { return 2 * inteiroEntre(espirito, 0, 99); } // onda 208

/** GAS p. 107. Deslocamento da Bolha Flutuante: 10 m + 1 m por nível do poder. */
export function deslocamentoBolhaFlutuante(nivelPoder) { return 10 + nivelPoderOu(nivelPoder); } // onda 208

/**
 * GAS p. 107. Dureza da Bolha Flutuante: o dobro da dureza padrão.
 * Dureza padrão do Ninpou = nível usado + Espírito ÷ 2 (LB p. 91–95).
 */
export function durezaBolhaFlutuante(nivelPoder, espirito) {
  return 2 * (nivelPoderOu(nivelPoder) + Math.ceil(inteiroEntre(espirito, 0, 99) / 2)); // onda 208
}

/**
 * Valida um poder das Bijuus no personagem — só AVISA, nunca bloqueia
 * (padrão do sistema). Pré-requisito Espírito 4 (GAS p. 100–107),
 * toggle da regra opcional, conflito com Jinchuuriki (os poderes são
 * para não-Jinchuurikis, GAS p. 99) e limite de Aptidões Especiais
 * do Genialidade (GAS p. 100–107).
 */
export function validarPoderBijuu(entrada = {}) {
  const { poderId, espirito, temJinchuuriki, toggleAtivo, especiaisCompradas } = entrada ?? {};
  const avisos = [];
  const poder = poderBijuuPorId(poderId);
  if (!poder) return { ok: true, avisos };
  if (!ligadoOu(toggleAtivo)) avisos.push(`${poder.nome}: a regra opcional "Poderes das Bijuus para não-Jinchuurikis" está desligada nas Configurações (GAS p. 99–108).`);
  if (finitoOu(espirito) < 4) avisos.push(`${poder.nome}: pré-requisito Espírito 4 — Espírito atual ${finitoOu(espirito)} (GAS p. 100–107).`);
  if (ligadoOu(temJinchuuriki)) avisos.push(`${poder.nome}: poder para não-Jinchuurikis — o personagem também tem o hijutsu Jinchuuriki (GAS p. 99). Confirme com o mestre.`);
  if (finitoOu(especiaisCompradas) > poder.limiteEspeciais) avisos.push(`${poder.nome}: ${finitoOu(especiaisCompradas)} Aptidões Especiais do Genialidade compradas, limite ${poder.limiteEspeciais} (GAS p. 100–107).`);
  return { ok: avisos.length === 0, avisos };
}

/** H2 p. 53–57. Espaços de Coração do Jiongu: níveis 1, 2, 4, 6, 8; máx. 5. */
export function espacosCoracaoJiongu(nivelBruto) {
  const nivel = inteiroEntre(nivelBruto, 0, 10);
  if (nivel < 1) return 0;
  return Math.min(5, 1 + [2, 4, 6, 8].filter((n) => nivel >= n).length);
}

/** GAS p. 16–18. Chakra Senjutsu máx. = ½ do maior entre Vigor e Espírito. */
export function chakraSenjutsuMax(vigor, espirito) {
  return Math.ceil(Math.max(inteiroEntre(vigor, 0, 99),
    inteiroEntre(espirito, 0, 99)) / 2);
}

/**
 * v2.9.0 — Bônus de 1 ponto de Chakra Senjutsu (GAS p. 18). Gastar 1
 * ponto de Chakra Senjutsu dá um dos bônus abaixo, até o início do
 * turno seguinte. Usar é ação livre; não se pode gastar mais de 1
 * ponto no mesmo bônus. Campos: id, nome, descricao. O gasto é
 * aplicado pelo jogador/mestre (o sistema só debita o ponto e
 * registra o bônus usado — ver `usarBonusSenjutsu` em documents.mjs).
 */
export const BONUS_SENJUTSU = [
  { id: "forca", nome: "Força +4", descricao: "Força +4 (não cumulativo com o bônus Dano Base +2)." },
  { id: "danoBase", nome: "Dano Base +2", descricao: "Dano Base +2 para um ataque (incluindo Energizar; não cumulativo com Força +4)." },
  { id: "precisaoAtaque", nome: "Precisão de Ataque +1", descricao: "Precisão de Ataque +1." },
  { id: "precisaoDefesa", nome: "Precisão de Defesa +1", descricao: "Precisão de Defesa +1." },
  { id: "acelerado", nome: "Acelerado", descricao: "Fica acelerado." },
  { id: "dificuldadeTecnica", nome: "Dificuldades de Técnicas +1", descricao: "Dificuldades de Técnicas +1." },
  { id: "durezaCorpo", nome: "Dureza de Corpo +1", descricao: "Dureza de Corpo +1." }
];

/** Bônus LB (p.240): os 7 comuns + energia já na lista base
 * (Chakra +20/Vitalidade +30, 1×/cena, duram 1 cena). No Guia
 * energia é Bônus de Energia do Nv2 (GAS pp.18–19), fora da
 * lista base — decisão 20, sem vazamento entre fontes. */
export const BONUS_SENJUTSU_LB = [
  ...BONUS_SENJUTSU,
  { id: "chakra", nome: "Chakra +20", valor: 20, energia: true,
    descricao: "Chakra +20 (1 vez por cena; dura 1 cena)." },
  { id: "vitalidade", nome: "Vitalidade +30", valor: 30,
    energia: true,
    descricao: "Vitalidade +30 (1 vez por cena; dura 1 cena)." }
];

/** Bônus de Senjutsu por id na fonte da mesa (ou null). */
export function bonusSenjutsuPorId(id, fonte) {
  const lista = fonteSenjutsuMesa(fonte) === "lb"
    ? BONUS_SENJUTSU_LB : BONUS_SENJUTSU;
  return lista.find((b) => b.id === id) ?? null;
}

export const HIJUTSU_DETALHES = [
  { id: "dokujutsu", nome: "Dokujutsu", livro: "LB", fonte: "LB p. 201; GAS p. 8–10 (revisão)", atualizacoes: [{ tipo: "revisao", fonte: "GAS p. 8–10", nota: "Revisão marcada com * (GAS p. 7): vale o texto do Guia em detrimento do original." }], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Venefício 4; aptidão Químico", recursoEspecial: null, mecanica: "Atributo-chave: Venefício (não Espírito/Inteligência). Alcance Médio (10 m + 2 m por nível de Venefício); tamanho 1 m por nível de Venefício. Veneno Melhorado: +2 níveis gratuitos em Venefício para testes e pré-requisitos de fabricação, Dif de resistência do veneno 8 + Venefício, métodos de contágio melhorados e acesso aos Venenos Especiais. Dano com veneno por contágio (Inalação basta chegar, Toque basta acertar, Corrente Sanguínea grau 2+). Efeitos permitidos GAS p. 9–10, incl. Dano Contínuo, Purificar e Cegante.", todo: "Energizar Venenoso custa 3 de chakra (dúvida 10, Ricardo 2026-12-26: igual ao Energizar comum LB p. 97; GAS p. 10 não fecha o valor). Dose/veneno específico consumido é item da mesa." },
  { id: "hachimon", nome: "Hachimon Tonkou", livro: "LB", fonte: "LB p. 202–207", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Vigor 6", recursoEspecial: null, mecanica: "Bônus de Força via Hachimon servem para dano e testes de Força, não para CC (LB p. 251). Causa dano na Vitalidade (não consome chakra — LB p. 84–86).", todo: "As técnicas de Taijutsu associadas aos portões (Omote Renge, Ura Renge, Asa Kujaku, Hirudora, Sekizō e Yagai, LB p. 210–212) não foram transcritas em detalhe por estarem fora do escopo pedido (efeitos dos 8 portões); seus pré-requisitos e ações constam nas p. 210–212. Dano do 7º portão = 1 por nível do poder (portaoHachimon calcula)." },
  { id: "hibon", nome: "Hibon Ninpou", livro: "LB", fonte: "LB p. 212", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Hijutsu de estilo único: funciona como o Ninpou comum, mas com duas bonificações à escolha (dano +1, dureza +2 ou Dif de resistência +1) e acesso aos efeitos exclusivos de um dos cinco elementos básicos, sem contar como elemento comum.", todo: "" },
  { id: "jinchuuriki", nome: "Jinchuuriki", livro: "LB", fonte: "LB p. 213; H1 p. 22–52", atualizacoes: [{ tipo: "complemento", fonte: "H1 p. 22–52", nota: "Modos, técnicas gerais, tabelas das 9 Bijuu e Controle Total." }], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Modos: Presença Bijuu (ação livre); Manto Bijuu e Modo Bijuu (ação parcial, exigem o modo anterior ativo); voltar a modo inferior é ação livre. Dano na Vitalidade = nível usado, na ativação do Manto/Modo e no início de cada turno seguinte (Presença e Forma não causam dano, salvo transformação forçada). Duração Segura = 1 + nível do poder; depois dela, o dano na Vitalidade dobra e até a Presença causa dano. Teste de Domínio: 2d8 sem precisão, Dif 9, quando a Vitalidade chega a 0 usando o poder ou sob forte estresse. Controle Total (nível por tabela da Bijuu — Ichibi 5; Nibi 5; Sanbi 5; Yonbi 5; Gobi 6; Rokubi 6; Nanabi 7; Hachibi 8; Kyuubi 10): não sofre dano na Vitalidade; custo de chakra igual ao nível total do poder, pago uma única vez enquanto ativo; Duração Segura deixa de valer; não pode pagar custos de técnica com Vitalidade; Kai da Bijuu automático no início do 2º turno sob ilusão. Técnicas gerais: Onda de Chakra (Nv 3; dano base 2× nível; Vigor Dif 7 + 2× nível), Braço de Chakra (Nv 4; alcance 10 m + 4 m/nível; dureza 3× nível), Disparo de Chakra (Nv 5; dano base 2× nível; alcance Longo 15 m + 6 m/nível), Bijuudama (Nv 7; dano base 3× nível; custo 1/2 do dano). Potência da Besta (Nv 2; H1 p. 26): com algum modo ativo, dano base corporal = (Esp ÷ 2) + Dano de Arma (1; Nv 4 → 2; Nv 5 → 3; Nv 6+ → 4). Modo Bijuu (H1 p. 25): mantém o Manto; Agi +2, dureza de corpo +1 (total 2); não pode fazer selos nem usar poderes/técnicas que não sejam as gerais. Forma Bijuu (H1 p. 25): mantém Manto e Modo; dureza de corpo +1 (total 3); perde o bônus de Agilidade e a condição acelerado; não pode usar o Braço de Chakra; tamanho Enorme (Nv 8 Imenso; Nv 10 Colossal); Onda/Disparo/Bijuudama +2 de dano e Técnica Poderosa, cilindro da Bijuudama +10m de diâmetro, dano remanescente grau 2 se o ataque teve grau 2+; Potência da Besta Maior (1/2 do bônus de Força do Manto por cauda, BJ15); restrição de técnicas com exceção da técnica especial/poder da própria Bijuu. Transformação Parcial (H1 p. 25): com a Presença ativa; custo metade do nível do poder; braço/cauda segue as regras do Braço de Chakra (alcance 5 m; sem Perseguir, Puxar, Aumento de Número ou de Tamanho). Tabelas de benefícios por nível das 9 Bijuu: H1 p. 29–52 (ver ficha, aba Clã/Hijutsu).", todo: "Ficha da Bijuu solta (NC 20, H1 p. 23) no pack bijuus-soltas-hijutsus-4-1b (v3.77.340); atributos por Bijuu não constam — mestre distribui. Dano de Arma da Garra Felina 7+ segue o valor do Nv6 (não consta no livro; decisão Ricardo 2026-12-27). Bônus de Força do Manto Bijuu por cauda (H1 p. 22) é informado na ficha — o jogador aplica; o sistema não altera o atributo sozinho." },
  { id: "kuchiyose", nome: "Kuchiyose", livro: "LB", fonte: "LB p. 224; GAS p. 10 (Macaco, revisão)", atualizacoes: [{ tipo: "revisao", fonte: "GAS p. 10–12", nota: "Revisão marcada com *: Kuchiyose: Macaco." }, { tipo: "complemento", fonte: "H2 p. 80–85", nota: "Novas espécies: Doninha, Marisco, Salamandra, Tartaruga." }], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "v1.6.0 — Poder Kuchiyose (LB p. 224–232): pré-requisito Espírito ou Inteligência 6; ação Padrão; duração Contínua; 1×/cena (2× como Hijutsu); custo de chakra = 2 × nível usado; NC máx. da invocação = 2 × nível usado (−2 com 2 criaturas); 1 ou 2 criaturas. Como Hijutsu: Comandar Parceiro melhorado e +1 uso/cena. Como poder comum com clã ou outro hijutsu: invocações são capangas (−3 de precisão). Ficha da criatura: ator tipo \"invocacao\" (catálogo ESPECIES_KUCHIYOSE, 23 espécies).", todo: "Gyaku Kuchiyose e Senpou: Ryousei no Jutsu — ver o hijutsu Senjutsu (GAS p. 20–21, v2.8.0)." },
  { id: "magen", nome: "Magen", livro: "LB", fonte: "LB p. 233–238", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Inteligência 6; aptidões Fascinar, Miragem e Ilusão Profunda", recursoEspecial: null, mecanica: "Ação padrão (salvo efeito contrário). Custo = nível do efeito usado. Sem teste de precisão. Alvo testa Inteligência, Dif = 9 + nível do poder + ½ Inteligência (↑; Ilusão Profunda já inclusa; capanga +3); alcance 5 m + 1 m/Int; toque CC Dif 8 + 2× nível. Compulsão contínua, Aflição 2 turnos, Fantasma pelo texto. Notar do 2º turno só Fantasma/Compulsão; cancelar com Kai ou dano ≥ dobro do custo (dano só Compulsão); novo genjutsu sobrepõe o anterior.", todo: "" },
  { id: "senjutsu", nome: "Senjutsu", livro: "LB", fonte: "LB p. 239–241; GAS p. 16–21 (revisão *, Níveis 1–3)", atualizacoes: [{ tipo: "revisao", fonte: "GAS p. 16–21", nota: "Revisão marcada com * (GAS p. 7): aptidão restrita em Níveis 1–3 + técnicas Gyaku Kuchiyose/Ryousei; vale o texto do Guia. Poder do LB só se a mesa escolher essa fonte (sem PP em dobro)." }], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Guia (padrão): Nv 1 Vigor e Espírito 10; Kuchiyose Restrito 7 ou (Mokuton 7 e Regeneração) — Lesmas só abdicando do Byakugou no In. Nv 2: Senjutsu Nv 1; Kuchiyose Restrito 8 ou (Mokuton 8 e Regeneração). Nv 3: Senjutsu Nv 2; Kuchiyose Restrito 9 ou (Mokuton 9 e Regeneração). LB (escolha separada da mesa): Vigor 14; Kuchiyose 8 (Cobras ou Sapos) + Resistência Maior (Vigor), ou Mokuton 8 + Resistência Maior (Vigor) ou Regeneração; Lesmas nunca, Macacos só com permissão do mestre", recursoEspecial: "senjutsu", mecanica: "Guia (GAS p. 16–21): entrar no Modo Eremita = ação padrão de concentração, ativa no início do próximo turno (dano ou ser forçado a se defender quebra); Chakra Senjutsu = ½ do maior entre Vigor e Espírito (p/ cima, LB p. 26), nunca acima do limite; duração contínua enquanto tiver ≥ 1 ponto, máx. 10 minutos/dia (reinicia após descanso completo). Sensor de Chakra grátis no modo: 5 m + 1 m/Espírito (Nv 2: 10 m + 2 m/Espírito; Nv 3 Maximizado: ação completa + 2 CS = 50 m/Espírito até o fim do próximo turno, mantível por concentração), distingue assinaturas. Bônus (1 CS cada, ação livre, máx. 1 ponto por bônus, até o início do próximo turno): Força +4 (não cumulativo com Dano Base), Dano Base +2 p/ um ataque (incl. Energizar), Precisão de Ataque +1, Precisão de Defesa +1, Acelerado, Dificuldades de Técnicas +1, Dureza de Corpo +1. Nv 2: Técnica Continuada (não perde o modo por mudança de cena) + Chakra +20 e Vitalidade +30 (1×/cena cada, 1 CS, duram 1 cena). Nv 3: Surto de Chakra Natural (padrão não acelerável, outro só após descanso completo) entra na hora com CS cheio. Formas alternativas: Ryousei, Kage Bunshin absorvendo (até 2 clones em lugar seguro), Transplante Senninka (passivo/permanente, ¼ do Vigor/turno), recarga Mokuton a cada 3 turnos (padrão; Mokuton 8 movimento, 9 livre), Concentração Furtiva. Quem drena o chakra de usuário em Modo Eremita–Kuchiyose vira pedra e morre, salvo Senjutsu Nv 1/Senninka. Técnicas restritas: Gyaku Kuchiyose e Senpou Ryousei (Kuchiyose 7 + Senjutsu Nv 1). LB (só se a mesa escolher o poder, pp. 239–241 — não misturar com o Guia): Vigor 14 + Kuchiyose/Mokuton 8, concentrado e imóvel por 2 turnos (cabeçalho diz Ação: 3 turnos), Chakra Senjutsu = 1 por nível do poder, só recarrega depois de gastar todos e refazer os passos, bônus de energia já na lista base, Sensor sem fórmula de alcance, sem limite de 10 min/dia, recargas próprias (Senninka Iryou 10/Medicina e Ocultismo 20; Senjutsu 8 + Mokuton 8 a cada 3 turnos) e Ryousei pré Senjutsu 6/Kuchiyose 8.", todo: "Decisão 20 (2026-12-28): fonte LB separada de verdade — teto 1/nível, energia na lista base, recargas/restritos/sensor próprios, sem Surto/Sensor Maximizado/10 min/dia do Guia. Não consta LB: fórmula própria de alcance do Sensor (usa a da aptidão Sensor), custo do Gyaku p/ pessoa, ação da criatura na recarga do Ryousei; cabeçalho Ação: 3 turnos × texto 2 turnos de concentração (vale o texto). Custo do Senpou Ryousei = custo da invocação (decisão 6 de Ricardo, cabeçalho GAS p. 20): 2 x nível usado do Kuchiyose que comporta o NC da criatura (LB pp. 224-225)." },
  { id: "tensai", nome: "Tensai", livro: "LB", fonte: "LB pp. 241–247", atualizacoes: [{ tipo: "complemento", fonte: "H1 p. 7", nota: "Demônio do Vento (Fuuma): aptidão restrita, deve ser uma das 2 Aptidões Especiais." }, { tipo: "complemento", fonte: "H1 p. 18", nota: "Lâmina da Lua (Yotsuki): aptidão restrita, deve ser uma das 2 Aptidões Especiais." }, { tipo: "complemento", fonte: "H2 p. 69–71", nota: "Kakuran Taijutsu: nova Aptidão Especial (ver entrada própria Kakuran Tensai)." }, { tipo: "complemento", fonte: "H2 p. 104", nota: "Relâmpago Negro: nova Aptidão Especial (ver entrada própria Kuroi Kaminari)." }, { tipo: "complemento", fonte: "H2 p. 113–115", nota: "Nan no Kaizou: novas Aptidões Especiais (ver entrada própria)." }, { tipo: "complemento", fonte: "GAS p. 99–108", nota: "Genialidade: poderes das Bijuus para não-Jinchuurikis dão acesso às aptidões do Tensai (limite 1–2 Especiais)." }], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder Restrito: Versatilidade ou Hibon Ninpou. Aptidões Restritas: Aprendizagem Rápida, Talento Natural, Técnica Avançada. Aptidões Especiais (máx. 2, Nv 2 não conta no limite): Capacidade (+1 dano base de Ninpou/elementos, exceto efeitos exclusivos; Esp 8), Controle Perfeito (usa Int em vez de Esp para todos os parâmetros dos poderes/aptidões; Int 8), Instinto de Batalha (+1 na base de uma Habilidade de Combate; Des ou Agi 8), Deus do Trovão (técnica Hiraishin, LB pp.245–247: jutsu-shiki parcial/1 chakra, teletransporte 2 + tabela de tamanho, Desaparecer, Ni no Dan, Dörai no Nv 2/Int 18; Fuuinjutsu 8, Int 14), Presa de Prata (Hatake), Vontade do Fogo (Sarutobi), Maximizar (Senju). Genialidade (GAS p. 99–108): quem tem um poder das Bijuus para não-Jinchuurikis pode comprar Talento Natural, Técnica Avançada, Capacidade, Controle Perfeito e Instinto de Batalha, com limite de 1–2 Aptidões Especiais.", todo: "" },
  { id: "versatilidade", nome: "Versatilidade", livro: "LB", fonte: "LB p. 242", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito do Tensai que funciona como Ninpou (LB p.91): dois poderes versáteis diferentes da lista Ninpou, Suiton, Katon, Doton, Fuuton, Raiton, Fuuinjutsu em um só poder. Nível 1: efeitos de nível 1 de ambos; a partir do nível 2, escolhe qual poder ganha efeito naquele nível (qualquer efeito daquele nível ou inferior, inclusive exclusivos), máximo de 2 escolhas seguidas para o mesmo poder. Ao usar, o parâmetro é o nível da Versatilidade (ex.: Versatilidade 6 usa Sopro Destrutivo Nv4 até o nível 6, gastando 6 de chakra). Benefícios gerais (ex.: Maestria) valem para os dois versáteis; o nível da Versatilidade serve de pré-requisito de compra dos versáteis. Não conta para o limite de afinidade elemental (LB p.89): 3º elemento na criação e 4º com Espírito 10. Clone Verdadeiro usa os poderes versáteis livremente, sem os benefícios das Aptidões Especiais de Tensai. Poder versátil sem efeitos (ex.: Fuuinjutsu): acesso às técnicas nos níveis em que ele é selecionado.", todo: "" },
  { id: "jiton2", nome: "Jiton II (Sakin / Satetsu)", livro: "H2", fonte: "H2 p. 63 — substitui o Jiton (H1 p. 53)", atualizacoes: [{ tipo: "substituicao", fonte: "H2 p. 63", nota: "Substitui o Jiton (H1 p. 53) — o Jiton antigo não está listado; não usar os dois juntos." }], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Escolhe uma vertente ao comprar: Sakin (Poeira de Ouro) ou Satetsu (Areia de Ferro) — dois poderes separados. Funciona como versão alternativa do Sabaku Hijutsu: Ninpou + Imergir + Colisão de Ondas + exclusivos do Sabaku menos Armadura de Areia/Pirâmide (Satetsu também sem Terceiro Olho), com Areia Especial de compra obrigatória (H1 p. 53; H2 pp. 65/67). Sakin: alcance 10m +2m/Espírito, tamanho 1m/Espírito, criações +2 de dureza, vantagem contra Katon e Sabaku Hijutsu, desvantagem contra Suiton. Satetsu: mesmo alcance/tamanho, criações +1 de dano, vantagem contra Katon, desvantagem contra Suiton. Fuuton e Doton grátis nível 1, com Canhão pelo nível do Jiton; não aprende outros elementos além de Jiton/Fuuton/Doton. Genialidade: pode comprar Talento Natural (só Ninpou), Técnica Avançada, Capacidade, Controle Perfeito e Instinto de Batalha do Tensai, com no máximo 1 Aptidão Especial. Substitui o Jiton do vol. 1 — não usar os dois juntos.", todo: "Ouro Reluzente: custo = nível usado (LB p. 86, dúvida 13 Ricardo 2026-12-26). Areia Selada (v3.77.345): auxiliar da Areia Especial, 1 chakra/compartimento selado ou liberado (H2 p. 65-66; LB p. 114-115). Custo de chakra de Membros de Ferro registrado como 1 por membro (o livro diz '1 por membro'); o custo de ativação do Manto registrado como 1 por turno mantido ativo, conforme o texto." },
  { id: "juuinka", nome: "Juuinka", livro: "H1", fonte: "H1 p. 54–57", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Ichi: Espírito ou Vigor 8 e ter sobrevivido ao Juuin Jutsu. Ni: Ichi, Espírito ou Vigor 10 e Ritual da Névoa Negra (H1 pp. 56–57).", recursoEspecial: null, mecanica: "Aptidões restritas do Selo Amaldiçoado, versão menor do Senninka sem a instabilidade mental. Na criação compram-se sem restrição, como um Hijutsu; durante a campanha só pelo Juuin Jutsu (mesmo sem a regra opcional de 2 Hijutsus), com risco de morte. Incompatível com Senninka e Senjutsu. O portador fica sob influência de quem concedeu o selo, salvo se essa pessoa estiver enfraquecida demais ou morta. Ichi: parcial, 8 de Vitalidade, contínua, 2 bônus escolhidos na compra; ao desativar, fatigado 30 min; sem o Ichi o selo ativa sozinho ao usar chakra, consome a Vitalidade sem benefício e deixa exausto 30 min. Ni: parcial após o Ichi, 4 de Vitalidade, contínua, soma Acelerado e Chakra +20 (1×/cena), cada um trocável na compra por bônus da lista do Ichi; Selos do Céu/Terra dão membros extras (asas/cauda).", todo: "Pré-requisitos, incompatibilidade e influência do concessor sem gate estruturado na criação — conferência da mesa (gancho R35)." },
  { id: "kamijutsu", nome: "Kamijutsu", livro: "H1", fonte: "H1 p. 57–61", atualizacoes: [], tipo: "poderEAptidoes", claAssociado: null, preRequisitos: "Shikigami no Mai Nv 1: Kami Ninpou 4 e Arte ou Espírito 9; Nv 2: Kami Ninpou 6. Anjo de Papel: Shikigami no Mai. Julgamento: Anjo de Papel e Shikigami Nv 2. Emissário Divino: Fuuinjutsu 8, Anjo de Papel e Shikigami Nv 2 (H1 pp. 59–61).", recursoEspecial: "pk", mecanica: "Kami Ninpou é versão do Ninpou (LB p. 91) com lista reduzida (Canhão, Criar Arma, Raio, Flechas, Sopro Destrutivo, Coluna, Lança, Míssil, Ricochete, Correnteza; GAS: Projetar/Repelir/Cegante) e perícia-chave opcional Arte no lugar do Espírito p/ alcance/dano/Dif. Alcance médio 10m +2m por Espírito ou Arte; tamanho até 1m por Espírito ou Arte; todo efeito +1 de dano base; desvantagem elemental contra Katon (cai com Shikigami Nv 2). Restrição de material interpretativa: precisa de papéis nos itens; com Shikigami usa os do próprio corpo e ganha Algemar/Orbe/Barreira/Prisão de Água (Suiton), +1 de dano e +1 de Dif cumulativos. Sem outro poder/aptidão restrita pode comprar Trabalho Duro junto; ao comprar Shikigami, Trabalho Duro deve ser trocado. Pontos Kami (PK) = 3 × Espírito (opcional 3 × Arte; sistema usa Espírito por padrão); dano pode ir p/ PK em vez da Vitalidade (fogo/Katon dobra no Nv 1).", todo: "Pré-requisitos sem gate estruturado na compra (requerAptidaoId só nos extras do Shikigami) e escolha Arte×Espírito informada, não guardada — gancho R36 (Frente 1)." },
  { id: "nintaijutsu", nome: "Nintaijutsu", livro: "H1", fonte: "H1 p. 61–65", atualizacoes: [], tipo: "poderEAptidoes", claAssociado: null, preRequisitos: "Força 2; Velocista e Ataque em Movimento (aptidões) (H1 p. 61). Hell Stab: Armadura de Raios (H1 p. 63). Armadura de Raios Nv 1: Nintaijutsu 5 e Espírito 6; Nv 2: Nintaijutsu 6 e Espírito 9; Nv 3: Nintaijutsu 8 e Espírito 14 (H1 pp. 64–65).", recursoEspecial: null, mecanica: "Efeitos escolhidos como no Ninpou, só os do próprio poder (nunca efeitos de Ninpou); custo de chakra segue o Ninpou (nível usado, salvo Força Bruta zero). Dano comum = nível usado + ½ Força (cima); efeito com dano específico usa o dele (Elbow ataque com Força Bruta sem manobra, Linger Bomb Força integral sem bônus). Dif de resistência = 7 + nível usado + ½ Força (cima). Alcance Toque, testes de CC; um alvo, instantâneo (exceto Hell Stab, como Lâmina de Raios). Avanço Rápido: deslocar no mínimo 10m p/ atacar, ação completa pelas regras de Ataque em Movimento, sem curva/desvio; acelerado pode usar finta acelerada. Restrições: nenhuma aptidão de técnica afeta o poder; aptidão de manobra só no Força Bruta; dano sem aptidão de combate. Efeitos: Força Bruta Nv1, Elbow Nv2 (Nv5 metade mesmo passando), Straight Nv3 (Nv6 finta +2), Lariat Nv4 (+1; Nv8 +1/5m teto +3), Hell Stab Nv5 (Nv7/9 como Lâmina; Nv9 Domínio do Raio grátis), Guillotine Drop Nv7, Linger Bomb Nv9, Reverse Chop Nv10 (grau mín. 3). Armadura de Raios 3 níveis comprados separados: ativar parcial 4/6/8, dureza Raiton 1/2/3, +5/+10/+15m cumulativo, acelerado, sustentada→contínua, +0/+1/+2 dano Nintaijutsu, ataques corporais Energizar Raiton; Defesa Ativa 2 chakra (movimento, livre no Nv3), CC no lugar do LM, dureza extra = Espírito.", todo: "Pré-requisitos sem gate estruturado na compra — gancho R37 (Frente 1). Soma do bônus Lariat Nv8 com o +1 base não consta — mesa." },
  { id: "rinnegan", nome: "Rinnegan", livro: "H1", fonte: "H1 p. 65–75", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Shuradō: Rinnegan, Ocultismo 12, Mecanismos 12 (Arsenal Humano: Rinne Ninpou 6). Jigokudō: Rinnegan, Ocultismo 12, Espírito 12. Ningendō: Rinnegan, Ocultismo 14, Concentração 12. Gakidō: Rinnegan, Ocultismo 14, Espírito 14 (H1 pp. 67–68). Chikushōdō: Rinnegan, Ocultismo 16, Rinne Ninpou 7. Tendō: Rinnegan, Ocultismo 16, Rinne Ninpou 8. Gedō: Rinnegan, Ocultismo 18, Espírito 18; Caminhos Maiores Naraka/Vida/Gedō Mazō: Ocultismo 20, Espírito 20 (H1 pp. 69–75).", recursoEspecial: null, mecanica: "Doujutsu permanente: chakra total −10%; visão de chakra (jutsu oculto, genjutsu, área/criatura afetada), medir poder (nível da ficha) e distinguir assinatura. Transformações da Natureza: cinco elementos básicos só com o Ninpou anotado Rinne Ninpou; trocar a natureza é ação parcial antes de usar o poder no turno, só p/ efeitos permitidos no elemento (sem exclusivos elementais); mantém sustentado/contínua/permanente, não concentração; nível cumpre pré-requisito elemental e benefício no Rinne Ninpou vale p/ as transformações (não o inverso); Clone Verdadeiro usa. 6 Caminhos + Gedō (Caminho Externo). Chikushōdō: Kuchiyose grátis com nível = Rinne Ninpou (regras do Kuchiyose Comum), 8 criaturas únicas de tamanho mínimo Enorme (Pássaro Bico-de-Broca, Cachorro/Camaleão Quimera, Panda, Touro, Crustáceo, Centopeia, Rinoceronte); invocar todas = capangas; Cachorro divide ao zerar a Vitalidade até Médio; listas alternativas de aptidões do GAS pp. 46–48 são opcionais do narrador, não substituem as do H1. Tendō (Caminho Deva): descanso de 1 turno por cada 5 de chakra gasto (p/ cima, LB p. 27); Levitar 1 chakra até 1 m/Espírito (movimento, só vertical), Acelerar 1 na Corrida; Repelir Reativo (reação LM, sem custo, campo 1 m), Defensivo (movimento, custo = técnica defendida) e Ofensivo (Míssil/Onda Explosiva do Rinne Ninpou, +4 dano, Sucesso Automático); Atrair alcance 10+2 m/Espírito, custo por tamanho Pequeno +1/Médio +3/Grande +5/Enorme +7/Imenso +9 (base do \"+\" não consta). Gedō: Receptor parcial+1 (arma leve perfuração dano 2, crítico 15–16, dureza 1/Espírito), Obstruir padrão+8 paralisa perfurado; Reanimação até 6 cadáveres (−3 precisão, 1 Caminho copiado cada, controle 30 km, sem custo de ativação — decisão Ricardo), Transmissão Visual; Deva Maior Repelir completa com custo/parâmetros dobrados, Chibaku Tensei completa+10 (bola 75 m, atrai 100 m, Dif 11+CD, absorção 5/Espírito esfera e 10/Espírito planetoide, queda Dif 27 ou 40 fixo); Naraka Maior 1 chakra = 3 Vitalidade (máx. Espírito); Caminho da Vida completa, mín. 1 chakra, dá a própria vida (revivido com Vitalidade cheia — decisão Ricardo); Gedō Mazō completa+10, incrível, dureza zero, absorção 200, varre almas a 100 m.", todo: "Pré-requisitos dos Caminhos sem gate estruturado na compra/uso — gancho Frente 1 (planos puros em planoRinneganH1). Não consta: base do \"+\" da tabela do Atrair; se o máximo do Naraka Maior limita o chakra gasto ou a Vitalidade recuperada (executor limita o chakra ao Espírito); custo da Invocação Numerosa das 8 criaturas além do Kuchiyose comum." },
  { id: "samurai", nome: "Samurai", livro: "H1", fonte: "H1 p. 75–79", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Espadachim: nenhum (Aparar Lâmina requer Destreza 10). Sabre Samurai: Combate Corporal 12. Iaido: Destreza 8, Espadachim, Saque Rápido. Yojinbo: Destreza 10, Espadachim, Saque Rápido, Iaido, Ataque em Movimento. Issen: Destreza 12, Espírito 12, Sabre Samurai, Ambidestria. Impedir Selos (com o sub-efeito Seguir Passo): Destreza 12, Espadachim, Saque Rápido, Iaido. Iaigiri: Destreza 14, Espadachim, Saque Rápido, Iaido. Armadura Samurai: Força 10 ou Vigor 12 (H1 pp. 76–78).", recursoEspecial: null, mecanica: "Restrição de Manobra (H1 p. 75): algumas aptidões não podem ser usadas com Aptidões de Manobra (Corte de Chakra, Yojinbo, Issen/Hadan, Seguir Passo, Iaigiri). Restrição de Ninjutsu (H1 p. 75): não pode comprar poder comum nem Aptidão Shinobi; sem Bunshin, Henge ou Shunshin (mestre pode retirar opcionalmente) — sistema só avisa, nunca bloqueia. 8 aptidões restritas + sub-efeito Seguir Passo. Espadachim: manobras especiais com espada leve/mediana sem o −2 (exceto Agarrar), Desarme Agressivo, Aparar Lâmina (Des 10, Bloqueio contra cortante protege a própria espada). Sabre Samurai: Usar Arma Marcial p/ espadas não-pesadas, Especialista em Espadas, Lâmina de Chakra (parcial, sustentada, 3 chakra, como Energizar), Corte de Chakra (padrão, CC, alcance 5+1 m/Espírito, dano de ataque comum com a Lâmina, custo metade do Espírito p/ cima). Iaido: Acuidade com espada leve/mediana, katana sem Ambidestria +1 dano, Corte Rápido (Des no dano, Finta livre, única espada; ação não consta). Yojinbo: Investida sacando da bainha, +0,5 grau (final p/ cima), sem penalidades de defesa da Investida, sem outras manobras. Issen: Corte de Chakra com duas espadas dobra o Dano de Arma; Hadan (completa, inimigo a 10 m+ se aproximando, interrompe o movimento). Impedir Selos: parcial, ataque sem dano automaticamente esquivado que interrompe os selos do turno; Seguir Passo: parcial, −3 CD ou teste de combate próximo após Passo Seguro. Iaigiri: só Golpe de Misericórdia com Corte Rápido, +1 grau (total 5). Armadura Samurai: Usar Armaduras Pesadas + Armadura de Batalha Samurai (pesada, 600 Ryos, absorção +20, dureza de corpo +2, penalidade 0/−5 sem a aptidão, −3 compartimentos, até 4 espadas nas bainhas, capacete respirador +3 resistência a veneno).", todo: "Aptidão Shinobi sem campo que a distinga nos itens — restrição só em texto/aviso (poder comum e básicos já avisam). Seguir Passo é sub-efeito do Impedir Selos: executor ainda exige item separado (legado) — liberar com Impedir Selos é gancho Frente 1. Katana +1 do Iaido no Yojinbo não entra no executor — gancho Frente 1. Custo do Hadan = Corte de Chakra por remissão (não consta custo próprio). GAS não revisa o bloco (só menções de cenário/arma)." },
  { id: "senninka", nome: "Senninka", livro: "H1", fonte: "H1 p. 79–82", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Não consta pré-requisito de compra no bloco (Kekkei Genkai, H1 p. 79).", recursoEspecial: null, mecanica: "Poder restrito (Ninjutsu/Kekkei Genkai), alcance pessoal, duração contínua, ação ver texto. Modo diferenciado do Senjutsu: não usar junto nem misturar regras. Surto Homicida: instabilidade mental; em combate não para/foge até todos os inimigos mortos (gatilhos e Jaula do Homicida são da mesa). Primeiro Estágio (Nv 1): cada nível = 25% (100% no Nv 4); liberar até metade do nível = parcial, acima = movimento; custo 1 chakra/nível liberado + 1 por bônus; bônus livre, sem repetir, máx. 1/nível até 4, até o início do próximo turno (chakra dura 1 cena): Força +4 (não acumula com Dano Base), Dano Base +2 (ataque Senninka/Energizar), Precisão Ataque +1 (CC/técnica Senninka), Precisão Defesa +1, Dificuldades +1, Dureza de Corpo +1. Segundo Estágio (Nv 5): parcial após Primeiro completo, +2 chakra, 1 bônus original contínuo incluso + até 4 pagos/turno, lista soma Acelerado e Chakra +3/nível (1×/cena); corpo vira armas/canhões. Efeitos: Canhão no Nv 1 + 1 escolha/nível (regras do Ninpou), dano comum 2× nível usado; permitidos Canhão, Criar Arma, Orbe, Raio, Flechas, Energizar, Sopro Destrutivo, Míssil; sem selos, braços livres (Canhão também do tórax); no Primeiro Estágio só com Nv 5. Exclusivos: Corrente Nv 3 (parcial, contínua, braço até 10 m, Agarrar à distância sem penalidades comuns) e Transferência Celular Nv 6 (1 rodada, toque, sem teste, alvo fora de combate: absorve toda a Vitalidade restante, mesmo negativa, matando; ou doa até 15 a compatível com Juuinka e rejuvenesce).", todo: "Não consta: pré-requisito de compra; custo próprio de Corrente/Transferência Celular além do nível usado (LB p. 86); se o bônus contínuo do Segundo Estágio conta no teto de 4 (texto: 1 incluso + outros quatro — plano modela fora do limite, sem consumidor). Bônus contínuo incluso e liberação por porcentagem sem executor próprio — gancho Frente 1. GAS não revisa (só Transplante Senninka no Senjutsu)." },
  { id: "bakuton", nome: "Bakuton", livro: "H2", fonte: "H2 p. 18–22", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Espírito 3 (H2 p. 19). Demolição: Bakuton 5 (Nv 2: Bakuton 8). Enmaku: Lutar às Cegas ou habilidade de sensor (H2 p. 20).", recursoEspecial: null, mecanica: "Elemento Explosão (Terra+Relâmpago, Iwagakure/Corpo de Explosão); não segue as regras do poder Ninpou — regras próprias: a cada nível recebe/aprimora uma técnica (Jiraiken Nv 1, Enmaku Nv 2, Bakushou Nv 4, Jiraiken Explosão Aberta Nv 5, Explosão Controlada Nv 6; custo = nível do Poder). Recebe gratuitamente 1 nível em Doton e Raiton e pode usar o Efeito Canhão para Doton e Raiton usando o nível de Bakuton como parâmetro; mais níveis nesses poderes, evoluir separadamente. Restrição de Elemento: não pode aprender outros elementos além de Bakuton, Doton e Raiton. Aptidão restrita Demolição (H2 p. 19): técnicas Bakuton ignoram 2 de dureza de objeto/barreira/dureza imaginária (Bakuton 7: 3; exceção opcional p/ durezas de Bakuton; corpo só no Nv 2, que também libera outras aptidões de técnica). GAS não revisa o bloco (R42).", todo: "Planos puros R42 (planoBakutonH2 e técnicas) sem consumidor no executor — parcial honesto; Doton/Raiton grátis e Canhão pelo nível Bakuton seguem assistidos/mesa. Descrições do catálogo gerado omitem nuances (manobras do Jiraiken) — corrigir na pesquisa e regenerar." },
  { id: "bukiSenmon", nome: "Buki Senmon", livro: "H2", fonte: "H2 p. 22–24", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Usar Arma: Arsenal: Destreza 8 (p. 22). Acuidade Perfeita: Destreza 8, Acuidade, Usar Arma: Arsenal (p. 23). Arsenal Completo: Usar Arma: Arsenal, Criar Arma ou Fuuinjutsu 2 (p. 23). Mestre de Manobras: Guerreiro, Acuidade Perfeita (pp. 23–24).", recursoEspecial: null, mecanica: "Mestre de Armas (H2 p. 22): aptidões restritas Usar Arma: Arsenal; Acuidade Perfeita; Arsenal Completo; Mestre de Manobras; Instinto de Batalha 1 e 2 (ver Tensai, LB p. 244). Usar Arma: Arsenal (Destreza 8): proficiente com todas as armas marciais, pré-requisito de atributo ainda exigido sem penalidade; Especialista/Dano Extra/Crítico Aprimorado valem para todas as armas. Acuidade Perfeita (p. 23): Destreza cumpre pré-requisito de atributo de qualquer arma, toda arma conta Acurada e pode substituir Força por Destreza no dano com arma acurada. Arsenal Completo (p. 23): preparo no início da aventura, 1 ou 2 compartimentos geram infinitas armas não especiais daquele tamanho sem gastar o compartimento; gerar custa 1 chakra, manobra Sacar Arma (parcial, Saque Rápido afeta), características originais, veneno pré-preparado se capaz; arma única guardada sem custo e sem ocupar compartimento; Destreza 12: +1 Dano de Arma nas derivadas, só quem tem a aptidão empunha sem penalidade. Mestre de Manobras (pp. 23–24): Destreza preenche pré-requisito de atributo de aptidões de manobra; 2 aptidões de manobra à escolha por compra (pré-requisitos preenchidos ao comprar), só utilizáveis armado; até três vezes, escolhas diferentes. GAS não revisa o bloco (R42/R43).", todo: "Instinto de Batalha 1 e 2: regras no Tensai (LB p. 244), não neste volume. Extensão Especialista/Dano Extra/Crítico p/ todas as armas e planos R43 (Acuidade/Arsenal/Mestre) sem consumidor novo no executor — parcial honesto, gancho Frente 1." },
  { id: "choujuGiga", nome: "Chouju-Giga", livro: "H2", fonte: "H2 p. 24–29", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Arte de Combate: Arte 2 (p. 24). Sumi Ninpou: Arte de Combate (p. 25). Pergaminho da Super Besta: Sumi Ninpou 4 (p. 27). Sumi Bushin: Clone (p. 29).", recursoEspecial: null, mecanica: "Pergaminho da Super Besta (H2 pp. 24–29). Aptidão restrita Arte de Combate (Arte 2): permite obter/evoluir Sumi Ninpou, Perito: Arte e Perícia Inata: Arte gratuitas, dobro de Ryos no Sustento (Arte). Poder restrito Sumi Ninpou (p. 25): versão do Ninpou genérico, perícia chave Arte no lugar do Espírito nos parâmetros; alcance longo 15 + 3m por Arte, tamanho até 1m por Arte, Dif de resistência +1, dureza 1, fraqueza contra Suiton (Confronto Elemental); sem selos, mas exige pincel/tinta/superfície (1 compartimento), combate próximo afeta, Concentração com Arte; efeitos permitidos p. 25 (Canhão 1 a Algemar 6, Montaria do Kibaku, Imergir só tinta, Névoa/Prisão de Água Suiton) + Repelir/Cegante do GAS (pp. 50–51). Exclusivos: Desenhos Rastreadores Nv 2 (pp. 25–26), Névoa de Tinta Nv 5 (p. 26), Selamento de Tinta Nv 6 (pp. 26–27). Poder restrito Pergaminho da Super Besta (pp. 27–28): 1×/cena, 1 ou 2 Desenhos Vivos (Vit 1, sem chakra, Int 0, não vivos), custo 2× nível usado, cancelado não reinvoca na cena, nunca pré-requisito de Senjutsu. Técnica restrita Sumi Bushin (p. 29): Rank C, 1 chakra/clone, 1 clone sem penalidade de precisão em CC/Esquiva.", todo: "Planos puros R43 (planoSumiNinpou e exclusivos) sem consumidor novo: Arte no lugar do Espírito, Dif +1 e dureza 1 nos efeitos comuns seguem assistidos/mesa — gancho Frente 1. Dobro de Ryos é economia, fora." },
  { id: "daikiga", nome: "Daikiga", livro: "H2", fonte: "H2 p. 29–32", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Ingestão de Chakra: Espírito 1 (p. 30). Rakanken: Força 4, Ingestão de Chakra, Lutador (p. 31). Terra Insaciável: Ingestão de Chakra, Doton Nv 6, Barreira Nv 3 (Doton) (p. 31). Efeitos Doton: Ingestão de Chakra e Terra Insaciável; Cortina de Poeira ainda Lutar às Cegas ou sensor e Tremor (p. 32).", recursoEspecial: null, mecanica: "Aptidões restritas (H2 pp. 29–32), sem poder restrito próprio. Resistência Insaciável (p. 30): dureza de corpo 1 contra todos os tipos de dano (Vigor 10 → 2; Vigor 14 → 3). Ingestão de Chakra (pp. 30–31): padrão/concentração sobre vítima Indefeso, drena 1/4 do Espírito por turno (cima); armazena até metade do chakra total por 24h, excedente disperso; ao absorver cura ferimento permanente (não membro perdido); parcial 2 chakra = 1 Vitalidade. Rakanken (p. 31): Punho de Ferro gratuito, vale com aptidões de manobra; livre metade da Força em chakra (cima) → +4 Força até o fim do 3º turno; contato 1 turno inteiro usa Ingestão; bloquear Atropelar → parcial levanta e Arremessar; Ingestão de Força gasta chakra armazenado igual à metade da Força p/ levantar como Grande (250 kg–2 t) por cena; Supressão (Força 6) Bloqueio p/ qualquer corpo a corpo salvo ignore Dureza/Absorção, imune a Soco Agarrado, bloqueia Chute Inverso. Terra Insaciável (pp. 31–32): Barreira Nv 6 gratuita, CC em vez de CD p/ prender e de LM+2 p/ defender; concentração tocando a Barreira drena todos na redoma, 1/4 do Espírito (cima) no início do turno de cada preso, pode ficar abaixo de zero; Prisão Indestrutível renova dureza 1×/turno parcial da rodada seguinte pagando de novo o custo, 1×/barreira; ao comprar, só Doton entre poderes elementais. Efeitos Doton exclusivos (p. 32): Cortina de Poeira Nv 4 (parcial junto do Tremor com CC, custo metade do nível do Tremor p/ cima, área circular comum, contínua por turnos = nível do Poder, segue Névoa Nv 2) e Golem de Terra Insaciável Nv 7 (movimento, pessoal, contínua, sem selos, segue Golem de Pedra; ataque corporal drena 1/4 do Espírito disperso; Nv 10 Enorme, comandos livres).", todo: "Planos puros R44 sem consumidor novo: teto/saldo de 24h, cura de ferimento, Supressão e drenos seguem assistidos/mesa — gancho Frente 1. Livro p. 32 remete Golem de Pedra à p. 71; efeito impresso na p. 74." },
  { id: "gorudogumo", nome: "Gorudogumo", livro: "H2", fonte: "H2 p. 32–38", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Seis Braços: Destreza 4 (pp. 33–34). Ouro Pegajoso: Espírito 8, Kumo Ninpou 4 (p. 34). Olho de Aranha: Percepção 12, Espírito 8 (p. 34). Kumo Soukei/Kumo Sausei Tekunikku: Kumo Ninpou 1 (pp. 37–38). Kyodaigumo: Kuchiyose 6 (Aranhas) (pp. 36–37).", recursoEspecial: null, mecanica: "Aranha Dourada (H2 pp. 32–38): aptidões restritas Seis Braços, Ouro Pegajoso e Olho de Aranha; poder restrito Kumo Ninpou; Kuchiyose exclusivo Aranhas. Seis Braços (pp. 33–34): 4 braços extras (3/lado), selos segurando objeto com 1 mão livre/lado, combate conta como 2 braços (sem Ambidestria/agarrar+atacar com extras); Especialista em 2 de Desarmado/Arremesso/Disparo/Leves; Kinobori sem chakra. Ouro Pegajoso (p. 34): Criar Arma Nv 2 gratuito com evoluções, Arcos Longos/Compostos, arma +1 dano/+2 Dureza; fundir resina no suor sem chakra, técnicas +1 dano/+2 Dureza. Olho de Aranha (p. 34): retirar bandana livre; ativar/manter parcial 1 chakra; Perito em Percepção visual pagando 1/teste; Mira Apurada se cumprir pré-requisitos, acerto com Grau de Dano mínimo 2. Kumo Ninpou (pp. 34–35): versão do Ninpou, alcance longo 15m + 3m por Espírito, tamanho até 1m por Espírito (cima), Dif de resistência +1; permitidos Canhão 1, Orbe 2, Raio 2, Restringente 2, Flechas 3, Ricochete 3, Sopro Destrutivo 4, Míssil 5, Onda Explosiva 5, Algemar 6, Pele de Pedra 6 (Doton), mais Projetar/Purificar/Repelir/Cegante do GAS (pp. 49–51); nenhum outro elemento além do Kumo Ninpou. Aranhas (pp. 35–36): Inteligência 0, não falam, ordens simples; até 8 ao mesmo tempo no nível mais alto, falham em qualquer teste de Habilidade, capangas; tamanho até Médio (exceto Kyodaigumo); Canhão no limite de poder pelo NC sem selos, Restringente/Algemar opcionais no maior nível sem selos; Kinobori sem chakra. Kyodaigumo (pp. 36–37): fala, até Imenso; Chuva de Aranhas padrão dela + movimento do invocador cortando a bolsa, 4 grupos de 10, 1 Vitalidade, dano NC −3, alvo flanqueado, sem poderes/aptidões, criação não conta Parceiros; Leito de Morte Algemar maior nível no inimigo mais próximo, contínua, retorna sem morrer. Kumo Soukei (pp. 37–38): padrão, 1 chakra, círculo 30m + 3m/Espírito, contínua, detecta toque mesmo dormindo, visão de chakra passa com metade do deslocamento. Kumo Sausei (p. 38): parcial, 0 chakra, pessoal, permanente, Kousen natural exigindo Usar Arma, flechas sem redução de alcance.", todo: "Planos puros R45 (planoKumoNinpou/planoKuchiyoseAranhas e completados) sem consumidor novo: Dif +1/alcance/tamanho do Kumo, Perito visual e Grau mínimo do Olho seguem assistidos/mesa — gancho Frente 1. Descrições do catálogo gerado com fontes deslocadas (Seis p. 33, Ouro pp. 33–34, Soukei p. 37, Sausei pp. 37–38) — corrigir na pesquisa e regenerar." },
  { id: "hebinomichi", nome: "Hebinomichi", livro: "H2", fonte: "H2 p. 38–42", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Hebi Ninpou: Possessão da Serpente Branca (p. 39). Possessão da Serpente Branca: Ocultismo 2, Espírito 2 (Nv 2: Ocultismo 10, Medicina 10) (p. 41). Yamata no Jutsu: Ocultismo 11, Possessão da Serpente Branca, Hebi Ninpou 5 (Nv 2: Ocultismo 15, Hebi Ninpou 7, Possessão Nv 2) (pp. 41–42). Sōjasōsai no Jutsu: Hebi Ninpou 5 (p. 42).", recursoEspecial: null, mecanica: "Caminho da Serpente (H2 pp. 38–42): aptidões restritas Possessão da Serpente Branca e Yamata no Jutsu; poder restrito Hebi Ninpou; técnica restrita Sōjasōsai no Jutsu. Hebi Ninpou (pp. 38–40): versão do Ninpou genérico, mesmos padrões de dano/alcance/tamanho; alcance curto 5m + 1m por Espírito, tamanho até 1m por Espírito, Dif de resistência +1; permitidos Canhão 1, Orbe 2, Raio 2, Restringente 2, Imergir 2 (Doton), Barreira 3, Flechas 3, Lança 3, Ricochete 3, Coluna 4, Nuvem 4, Sopro Destrutivo 4, Correnteza 5, Míssil 5, Onda Explosiva 5, Venenoso 5 (Fuuton), Algemar 6, mais Dano Contínuo/Projetar/Purificar/Repelir/Cegante do GAS (pp. 48–52). Exclusivos: Infligir Medo Nv 2 (pp. 39–40, padrão, custo 1/nível usado, Inteligência Dif comum −2, −1 −1/alvo extra, Assustado 2 rodadas, Nv 5 Amedrontado, Nv 7 Aterrorizado, quem falha imune na cena, incompatível com Ilusão Profunda, sem regras do Magen, na forma Yamata soma bônus de tamanho de Intimidar) e Braços de Serpente Nv 4 (p. 40, parcial, 4 chakra, contínua, sem selos, arma longa simples 6m/dano 3, bloqueia armado/energizado, Destreza no lugar da Força, extensão dos braços sem empunhar armas/usar técnicas, Guerreiro sim Lutador não, dureza comum, veneno por Corrente Sanguínea como ação livre). Possessão da Serpente Branca (p. 41): +1 compartimento no estômago (item até 1 compartimento, preservado, Saque Rápido vale), sem penalidade 4 em vez de 3; Kawarimi parcial sem deslocar (movimento desloca pelas regras normais), outros usos de Kawarimi também melhorados; Nv 2 Corpo Esguio (GAS p. 25; H2 cita GAS p. 8) e +1 uso de Kawarimi. Yamata no Jutsu (pp. 41–42): movimento, contínua, Enorme/Dureza de Corpo 1/custo 5 (Nv 2 Imenso/2/custo 7), Destreza igual ao bônus de Força/Vigor, só técnicas Hebi Ninpou sem selos nem penalidade por combate próximo, sem armas. Sōjasōsai (p. 42): padrão, toque/adjacente, 10 chakra, CC vs Defesa p/ segurar a mão, alvo agarrado, 2 rodadas depois ambos mortos; interromper o agarramento cancela; clone/alvo errado deixa o usuário Atordoado até o fim da cena; sem Clone Verdadeiro.", todo: "Planos puros R46 (planoHebiNinpou e completados) sem consumidor novo: Dif +1/alcance/tamanho do Hebi nos efeitos comuns, bônus de Intimidar do Yamata no Infligir Medo e alcance por tamanho nos Braços seguem assistidos/mesa — gancho Frente 1. Fontes deslocadas fora do escopo: Yamata citado como pp. 40–41 em documents.mjs/data/actor.mjs (corrigir na frente dona). Descrição do catálogo gerado cita Venefício GAS p. 51 e Corpo Esguio GAS p. 8 como o H2; no GAS 2026 Corpo Esguio está na p. 25 — corrigir na pesquisa e regenerar." },
  { id: "jashin", nome: "Jashin Juusha", livro: "H2", fonte: "H2 p. 42–48", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Usar Armas de Jashin: Ocultismo 4, Força 4. Ritual de Conexão: Ocultismo 8. Imortalidade: Regeneração, Duro de Matar, Vigor 10. Combatente Sádico: Usar Armas de Jashin, Ocultismo 12 (2ª compra Ocultismo 16). Jashinista Experiente: Ocultismo 16, Ritual de Conexão, Imortalidade. Pontos Vitais: Ritual de Conexão, Medicina 6. Bastião Insano: Vigor 8, Ocultismo 12, Usar Armas de Jashin, Combatente Sádico. Avanço Ofensivo: Combate Corporal 16, Ambidestria, Combatente Sádico.", recursoEspecial: null, mecanica: "Pacto da não Cura (H2 p. 42): não pode ser usuário de Iryou Ninjutsu. Aptidões restritas: Regeneração (LB p. 193), Usar Armas de Jashin, Ritual de Conexão, Imortalidade, Combatente Sádico, Jashinista Experiente. Usar Armas (pp. 43–44): proficiência com Lança Retrátil (+1, crítico 14–16, dureza 20, Força 4; Sucção Força 8, 1 sangramento em grau 3 sem Ambidestria) e Foice de Jashin (+2, 6m, crítico 14–16, dureza 30, Força 10; Derrubar/Agarrar sem penalidade, Puxar movimento); Especialista/Dano Extra/Crítico Aprimorado valem para todas as armas Jashin; preço 50–100 Ryos a critério do Mestre. Ritual de Conexão (p. 44): Ocultismo 8, usa Conexão-Corpo e Conexão-Boneco. Imortalidade (pp. 44–45): imune a Morrendo (sangramento ainda perde Vit), combate com Vit 0 a −20, −21 decapitado indefeso/fora de combate mas vivo, Duro de Matar contra críticos, cura de membros 1 dia com Iryou Ninjutsu 8 ou Costura de Membros (Jiongu). Combatente Sádico (p. 45): escolhe Bastião Insano ou Avanço Ofensivo ao comprar, 2ª compra pega a outra. Jashinista Experiente (p. 45): Ritual melhorado (sangue com 13 nos dados, 12 com margem de crítico 13, grau 3 sem sangramento) e Ritual Rápido (Técnica Acelerada, movimento logo após o golpe que obtém sangue, sem ataque livre). Conexão-Corpo/Boneco (pp. 45–47): completa, custo 4, alcance 10m + 2m/Ocultismo, sustentada, sem selos, círculo de 1m, dano espelhado à vítima ignorando Dureza de Corpo; boneco 1 compartimento, absorção Mecanismos ×3. Pontos Vitais (p. 47): padrão, custo 0, grau mínimo 2 e 1 sangramento em ambos, 1×/ritual. Bastião Insano (p. 47): parcial, custo 0, inimigos −2 para acertar outro alvo até o fim do combate, sem bônus de defesa exceto Reflexos/Intuição, 1 aliado ativo. Avanço Ofensivo (pp. 47–48): parcial, custo 0, Investida com ambas as armas Jashin +1 dano/+0,5 grau, defesa bem-sucedida sem dano mas Defesa Debilitada −2 até o fim do próximo turno do usuário.", todo: "Catálogo gerado (efeitos-hijutsu) ainda atribui Ritual melhorado/Rápido ao Ritual de Conexão e diz que Jashinista Experiente não tem efeito: corrigido em pesquisa-v280-c.json (R47), regenerar provando diff — regeneração hoje reintroduz desvios antigos fora do bloco (Jinchuuriki/Nikudan, ações Livre/Completa ou Parcial, Senjutsu/Kagura), reconciliar a pesquisa antes. Pacto da não Cura sem gate no executor (gancho Frente 1); Ritual Rápido e círculo/sangue são da cena/mesa; Sucção de Sangue no equipamento segue decisão de Ricardo (crítico) divergindo do grau 3 do livro (H2 p. 44). Regeneração: regras no Clã Uzumaki (LB p. 193), remissão já no gate." },
  { id: "jingokuon", nome: "Jingokuon (Ototon)", livro: "H2", fonte: "H2 p. 48–53", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Ototon — Elemento Som (p. 50–51).", todo: "Badalar do Sino (H2 p. 52) e Osekkai (H2 p. 52): o livro não informa custo de chakra para nenhum dos dois; custoChakra está null." },
  { id: "jiongu", nome: "Jiongu", livro: "H2", fonte: "H2 p. 53–62", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Aptidão Corpo de Fios (Ocultismo 2)", recursoEspecial: "jiongu", mecanica: "Comprado uma única vez; ao comprar, escolhe 1 poder elemental básico como natureza do primeiro coração e recebe o efeito Canhão do nível 1. Espaços de Coração nos níveis 1, 2, 4, 6 e 8 — máximo de 5 (4 + o original). Cada coração dá uma natureza de chakra; efeitos usam o nível de Jiongu como nível do poder. Chakra Expandido Jiongu: +10% de chakra máximo por coração além do primeiro (máx. +40% com 5 corações). Perder corações: acerto crítico mata 1 coração; dano que levaria a 0 de Vit consome corações igual ao grau do dano (ou 2 por Dano Fixo) e o usuário volta a 1 de Vit.", todo: "" },
  { id: "kakuranTensai", nome: "Kakuran Tensai", livro: "H2", fonte: "H2 p. 69–71", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "" },
  { id: "jinton", nome: "Jinton", livro: "H2", fonte: "H2 p. 71–76", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Kekkei Touta: Elemento Poeira. Poder restrito: Jinton (p. 75–76); efeitos Doton (p. 72–74).", todo: "A aptidão Maximizar (mencionada na Opção 1 de Hijutsu, 'ver Clã Senju, apenas para Jinton ou Doton') entra no gate do Jinton por remissão (v3.77.334), regra do Senju LB p. 175. Custo de chakra de Adição de Peso consta como 'ver texto' e remete ao custo do Pele de Pedra (Doton), não verificado nesta pesquisa; o custo de Golem de Pedra não consta no livro (bloco sem linha de custo). O custo de chakra de Genkai Hakuri no Jutsu é variável ('nível usado do poder'), por isso registrado como null." },
  { id: "kibakuNendo", nome: "Kibaku Nendo", livro: "H2", fonte: "H2 p. 76–80", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Perícia-chave: Arte (no lugar do Espírito). Todo efeito causa +2 de dano. Fraco contra Raiton (penalidades do Confronto Elemental). Bombas de Argila: quantidade igual ao nível do poder usado; 1 compartimento carrega até 30 bombas. Recebe gratuitamente 1 nível em Doton (Canhão com o nível de Kibaku Nendo).", todo: "Mina Explosiva: chakra = nível usado (regra geral LB p. 86) e argila = nível usado (H2 p. 78–79); todo efeito/técnica Kibaku consome Bombas de Argila (H2 p. 77). O custo de chakra de Nendo Bunshin Volátil é variável (nível usado do poder +3), por isso registrado como null. O 'nível' de Nendo Bunshin e Nendo Bunshin Volátil não consta no livro (são técnicas restritas, não efeitos de nível)." },
  { id: "kugutsu", nome: "Kugutsu no Jutsu", livro: "H2", fonte: "H2 p. 85–103", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Técnica de Marionetes (H2 p. 85–103). Absorção da marionete = 5 × Mecanismos; dano = Mecanismos ÷ 2 + Dano de Arma; alcance de controle 10 m + 2 m/Esp; alcance de ataque à distância 5 m + 1 m/Esp; deslocamento da marionete 10 m + ½ Prestidigitação. Ficha da marionete: ator tipo \"marionete\" (v1.7.0) — catálogo DISPOSITIVOS_KUGUTSU (20 dispositivos) e aptidões restritas APTIDOES_KUGUTSU.", todo: "Marionete Morta (Hitokugutsu Completa): manter os Poderes (incl. restritos) e as Aptidões Restritas do corpo é manual — o jogador copia os itens para a ficha da marionete (H2 p. 99–100)." },
  { id: "kuroiKaminari", nome: "Kuroi Kaminari", livro: "H2", fonte: "H2 p. 104", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "" },
  { id: "mateki", nome: "Mateki", livro: "H2", fonte: "H2 p. 104–108", atualizacoes: [], tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Kuchiyose exclusivo: Doki (p. 106–107).", todo: "O custo de chakra de Ilusões Avançadas (5) refere-se apenas aos novos usos de hipnose; o livro não informa custo de chakra próprio para a aptidão em si." },
  { id: "mei", nome: "Mei Kekkei Genkai (Futton / Youton)", livro: "H2", fonte: "H2 p. 108–112", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poderes restritos: Youton (p. 109–111) e Futton (p. 111–112).", todo: "Nenhum dos efeitos exclusivos de Mei (Carga de Lava, Onda Queimante, Petrificação, Sopro Concentrado, Neblina Ácida) traz linha de custo de chakra no livro; todos os custos foram registrados como null. O custo de chakra de Sopro Concentrado Nv 7 ('metade do custo') também depende desse custo-base ausente." },
  { id: "nanNoKaizou", nome: "Nan no Kaizou", livro: "H2", fonte: "H2 p. 113–115", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "" },
  { id: "ranton", nome: "Ranton", livro: "H2", fonte: "H2 p. 115–118", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Nenhum dos efeitos exclusivos de Ranton (Feixe de Luz, Nuvem Tempestuosa, Circo de Laser) traz linha de custo de chakra no livro; todos os custos foram registrados como null. O dano de Circo de Laser registrado (2 por laser) consta no bloco do efeito; o custo de chakra de Nuvem Tempestuosa também não consta." },
  { id: "rinbo", nome: "Rinbo: Hengoku", livro: "H2", fonte: "H2 p. 119–120", atualizacoes: [], tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Espírito 20; Ocultismo 20; Rinnegan", recursoEspecial: null, mecanica: "Perde a Reanimação do Caminho Externo para sempre. Sombra sem custo de chakra; criar só 1×/cena (decisão Ricardo 2026-12-26).", todo: "" },
  { id: "shakuton", nome: "Shakuton", livro: "H2", fonte: "H2 p. 120–123", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Shakuton — Elemento Calor (p. 121–122).", todo: "" },
  { id: "shouton", nome: "Shouton", livro: "H2", fonte: "H2 p. 123–127", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Shouton — Elemento Cristal (p. 124–125).", todo: "A aptidão Congelamento (requer Shouton 6; Livro de Hijutsus, Clã Yuki, p. 18) entra no gate do Shouton por remissão (v3.77.334), regra do Yuki H1 p. 19. Custos de chakra de Prisão Cristalina, Aprimorar Técnica e Labirinto não constam no livro (blocos sem linha de custo). O custo de chakra de Prisma (7) é o custo base, mais o custo dos ataques realizados a partir dele." },
  { id: "souma", nome: "Souma no Jutsu", livro: "H2", fonte: "H2 p. 127–130", atualizacoes: [], tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "" },
  { id: "tessenjutsu", nome: "Tessenjutsu", livro: "H2", fonte: "H2 p. 130–132", atualizacoes: [], tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "" },
  { id: "zetsu", nome: "Zetsu Seitai", livro: "H2", fonte: "H2 p. 132–135", atualizacoes: [], tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Efeitos Mokuton para Zetsu (p. 134–135).", todo: "O custo de chakra de Chuva de Esporos é variável (nível do poder), por isso registrado como null. O custo de Vitalidade de Clone Zetsu (Clone Reserva: 3 de Vitalidade permanente) não foi registrado no campo custoVitalidade porque se refere apenas à variante Clone Reserva, não ao efeito como um todo; está descrito no texto do efeito." },
  { id: "aoiKaton", nome: "Aoi Katon", livro: "GAS", fonte: "GAS p. 100", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Espírito 4", recursoEspecial: null, mecanica: "Poder das Bijuus para não-Jinchuurikis (Matatabi, Duas Caudas; regra opcional — toggle nas Configurações). Funciona como o Katon comum, exceto: sem desvantagem elemental contra Suiton; ataques com Aoi Katon recebem gratuitamente o benefício de Domínio do Fogo, se aplicável e usando nível 5. Genialidade: pode comprar Talento Natural (só Ninpou), Técnica Avançada, Capacidade, Controle Perfeito e Instinto de Batalha; limite de 2 Aptidões Especiais. Efeito Nv 4: Nekozume (Garras de Gato) — Ação Parcial, Sustentado, custo 4 de chakra, sem selos; Dano de Arma + ½ Espírito, tipo corte; Crítico Aprimorado gratuito (se cumprir os pré-requisitos); Dano de Arma 2/3/4 nos níveis 4/5/6; 7+ segue o valor do Nv6. Efeitos da Matatabi que dependam do poder Jinchuuriki não podem ser adquiridos.", todo: "" },
  { id: "sanbiSuiton", nome: "Sanbi Suiton", livro: "GAS", fonte: "GAS p. 101–102", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Espírito 4", recursoEspecial: null, mecanica: "Poder das Bijuus para não-Jinchuurikis (Isobu, Três Caudas; regra opcional — toggle nas Configurações). Funciona como o Suiton comum; pode usar aptidões de técnicas do Suiton comum, como Domínio da Água. Genialidade: pode comprar Talento Natural (só Ninpou), Técnica Avançada, Capacidade, Controle Perfeito e Instinto de Batalha; limite de 1 Aptidão Especial. Efeito Nv 4: Sangoshō (Soco do Coral) — Ação Padrão, Toque, sem dano; alvo lento e debilitado pelo resto da cena; a partir do 2º turno, teste de Força Dif 9 + 2× nível no início de cada turno para se libertar (corais: Absorção 1, dureza 2× nível); Nv 6: impedido; Nv 10: indefeso se não se livrar até o fim do 2º turno. Efeito Nv 5: Espelho d'Água — usado na manobra Anular Técnica; custo = o da técnica anulada, mínimo 3.", todo: "" },
  { id: "yonbiYouton", nome: "Yonbi Youton", livro: "GAS", fonte: "GAS p. 102–103", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Espírito 4", recursoEspecial: null, mecanica: "Poder das Bijuus para não-Jinchuurikis (Son Goku, Quatro Caudas; regra opcional — toggle nas Configurações). Tratar como poder Ninpou. Alcance Longo (15 m + 3 m/Esp); tamanho até 2 m/Esp. Todo efeito causa +2 de dano. Efeitos permitidos: Canhão, Orbe, Flechas, Coluna, Sopro Destrutivo, Raio, Energizar (somente punho), Míssil, Onda Explosiva, Ricochete, Tremor (Doton). Desvantagem contra Suiton. Recebe gratuitamente 1 nível em Doton e Katon; Canhão de Doton/Katon usa o nível de Yonbi Youton. Não pode aprender outros elementos além de Youton, Doton e Katon. Genialidade: limite de 1 Aptidão Especial. Efeito Nv 5: Manto de Lava (pré-requisito Energizar; Ação Movimento; Sustentado). Efeito Nv 10: Vulcão (Ação Completa; seis círculos de 10 m; segue o Meteoros, LB p. 108).", todo: "" },
  { id: "gobiFutton", nome: "Gobi Futton", livro: "GAS", fonte: "GAS p. 103–105", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Espírito 4", recursoEspecial: null, mecanica: "Poder das Bijuus para não-Jinchuurikis (Kokuo, Cinco Caudas; regra opcional — toggle nas Configurações). Não segue as regras do poder Ninpou — tem regras próprias. Benefícios de vapor só com a Armadura a Vapor (item). Não pode aprender outros elementos além de Futton, Suiton e Katon. Genialidade: limite de 1 Aptidão Especial. Técnicas: Nv 2 Ebulição (Ação Padrão; Dif 8 + 2× nível; 2 de dano base por nível); Nv 5 Aceleração-Vapor (Ação Parcial; custo 3; sem penalidades de armadura pesada, acelerado; Nv 8: +3 Agi) e Força-Vapor (Ação Parcial; For +4 desarmado; evoluções Nv 7/9/10: +5/+6/+8, custos 5/6/7). Armadura a Vapor — Tipo: Pesada. Preço: 1.200 Ryos. Bônus: +20 de Absorção, +2 de dureza de corpo. Penalidade de Armadura: –4. Compartimentos: –2 comp. Pré-requisito: Força 10 ou Vigor 15; Usar Armaduras Pesadas. Trata-se de uma armadura que cobre todo o corpo do personagem de forma hermética, dos pés até o pescoço. A armadura é completamente selada, sem que possa haver entrada ou fuga de ar. A única forma de troca de ar é através de um escapamento nas costas, semelhante a uma fornalha. Por ser hermeticamente selada, a Armadura a Vapor permite utilizar o elemento Futton para ampliar as capacidades físicas do personagem, através da pressão do vapor criado (técnicas Aceleração-Vapor e Força-Vapor). Contudo, caso você seja atingido por um ataque que ignore a dureza da armadura quando ela estiver com absorção zero, o selamento é rompido e não poderá mais usá-la dessa forma.", todo: "" },
  { id: "rokubiSuiton", nome: "Rokubi Suiton", livro: "GAS", fonte: "GAS p. 106–107", atualizacoes: [], tipo: "poderRestrito", claAssociado: null, preRequisitos: "Espírito 4", recursoEspecial: null, mecanica: "Poder das Bijuus para não-Jinchuurikis (Saiken, Seis Caudas; regra opcional — toggle nas Configurações). Funciona como o Suiton comum; pode usar aptidões de técnicas do Suiton comum, como Domínio da Água. Técnicas de Bolhas: usam o Soprador de Bolhas (sem selos; não pode ser alvo de Impedir Selos, mas pode ser desarmado); +1 de dano e +1 na Dif dos testes de resistência; não podem ser usadas com Domínio da Água. Genialidade: limite de 1 Aptidão Especial. Efeitos: Nv 2 Bolha de Tinta (cego 1 turno; Nv 5: vários alvos); Nv 4 Sopro Ácido (como o Sopro Destrutivo de Ninpou); Nv 5 Bolha Sufocante (sufocamento, dano fixo = dano comum do poder); Nv 7 Bolha Flutuante (pré-requisito Barreira Nv 6; custo 3; Voo = Espírito; deslocamento 10 m + 1 m/nível; dobro da dureza padrão). Soprador de Bolhas — Dano +0, Alcance —, Crítico 15-16, Compartimentos 1 item/1 comp., Tipo Esmagamento. O Soprador de Bolhas é um canudo irregular usado para soprar bolhas de sabão e executar as Técnicas de Bolhas do Rokubi Suiton. É feito de metal resistente, permitindo ser usado para bloqueio de armas leves e medianas comuns, como espadas e kunais. Embora seja uma arma especial, não é necessário comprar a aptidão Usar Arma para usá-lo sem penalidades.", todo: "" }
];

/**
 * Detalhes dos 19 clãs — só o que ESTÁ nos livros. `hijutsu` é o
 * hijutsu associado ao clã (quando o livro diz); `nota` traz só
 * mecânica verificada; `todo` marca o que não consta na análise.
 */
export const CLA_DETALHES = [
  {nome: "Aburame", livro: "LB", fonte: "LB p. 142", atualizacoes: [], hijutsu: null, nota: "", todo: "" },
  {nome: "Akimichi", livro: "LB", fonte: "LB p. 150", atualizacoes: [], hijutsu: null, nota: "", todo: "" },
  {nome: "Hatake", livro: "LB", fonte: "LB p. 155", atualizacoes: [], hijutsu: null, nota: "", todo: "Kuchiyose Restrito: Cães (LB p. 224) — ver o poder Kuchiyose (v1.6.0)." },
  {nome: "Hyuuga", livro: "LB", fonte: "LB p. 157", atualizacoes: [], hijutsu: null, nota: "Byakugan (estágios no Livro Básico).", todo: "" },
  {nome: "Inuzuka", livro: "LB", fonte: "LB p. 163", atualizacoes: [], hijutsu: null, nota: "", todo: "O livro não lista técnica de nível 4 do poder Shikakyu (salta do nível 3 para o nível 5); não há pré-requisitos informados para Garouga e Ooiga Gatenga além da forma correspondente." },
  {nome: "Nara", livro: "LB", fonte: "LB p. 168", atualizacoes: [], hijutsu: null, nota: "", todo: "O livro não lista técnicas de nível 2 e nível 7 do poder Kagejutsu (salta do nível 1 para o 3 e do nível 6 para o 8); o custo de chakra de todas as técnicas é \"1 por nível do poder\" e foi deixado como null por variar com o nível usado. O alcance do Kage Nui e do Kagezukami não é informado no livro (apenas que seguem as regras do Kage Mane)." },
  {nome: "Sarutobi", livro: "LB", fonte: "LB p. 173", atualizacoes: [], hijutsu: null, nota: "", todo: "O clã Sarutobi não possui aptidões ou poder próprios listados no Livro Básico (LB p. 173) — seus hijutsus são Kuchiyose: Macacos (LB p. 224) e Vontade do Fogo (ver Tensai)." },
  {nome: "Senju", livro: "LB", fonte: "LB p. 174", atualizacoes: [], hijutsu: null, nota: "Mokuton (p. 175) — hijutsu de combinação de elementos, com regras diferentes para o limite de afinidade (LB p. 89–90).", todo: "Custos sem linha própria (Selar/Golem/Daijurin/Mokujin/Mokujōheki/Nitten/Shichūrō/Transmissor) = nível usado pela regra geral (LB p.86, tabela de fórmula); Shin Susenju cobra 5 de Chakra Senjutsu, não chakra comum (LB p.179). Opção 1 inclui Regeneração (Uzumaki, LB p.193) e Senjutsu (LB p.239/GAS p.16-20)." },
  {nome: "Uchiha", livro: "LB", fonte: "LB p. 180; H2 p. 11–13", atualizacoes: [{ tipo: "complemento", fonte: "H2 p. 11–13", nota: "Izanagi e Izanami: só para PdM, custam a visão de um olho." }], hijutsu: null, nota: "Izanagi e Izanami (H2 p. 11–13): só para PdM, custam a visão de um olho.", todo: "O livro não define o que significa 'dominar o par de técnicas do Mangekyou Sharingan' (pré-requisito do Susanoo, LB p. 192) — registrado como está no livro, sem interpretação. Custo de visão do uso principal estruturado (CUSTO_VISAO_EFEITO_RESTRITO/subações Kamui-Kagutsuchi, R17); +1/turno de concentração (Amaterasu) e sustentada (Susanoo) e Mensageiro do Tsukuyomi (1 de visão) seguem manutenção/subação do executor. O custo de chakra do Kagutsuchi e do Kamui varia por uso e está descrito no texto (campo custoChakra null nesses casos)." },
  {nome: "Uzumaki", livro: "LB", fonte: "LB p. 193; H2 p. 13–14", atualizacoes: [{ tipo: "complemento", fonte: "H2 p. 13–14", nota: "Regeneração de Vigor." }], hijutsu: null, nota: "Regeneração de Vigor (H2 p. 13–14).", todo: "O livro não explica o que significam as 'Opções 1 e 2' das Aptidões Restritas (se são escolhas alternativas na criação ou outra coisa) — registrado como está no livro, sem interpretação. O custo de Vitalidade do Mil Clones (6 pontos) está no campo custoVitalidade; o custo de chakra do Kongou Fuusa (7) está no campo custoChakra." },
  {nome: "Yamanaka", livro: "LB", fonte: "LB p. 196", atualizacoes: [], hijutsu: null, nota: "", todo: "O livro não lista técnicas de nível 2 e nível 4 do poder Shindenshin (salta do nível 1 para o 3, do 3 para o 5 e do 6 para o 7); custos = nível usado na tabela de fórmula (LB p.86), Shinten Bunshin fixo 4; Dif padrão própria 9+nível+½Int (LB p.196, R18)." },
  {nome: "Fuuma", livro: "H1", fonte: "H1 p. 7", atualizacoes: [], hijutsu: "Tensai", nota: "Demônio do Vento (aptidão restrita, exige Tensai como uma das 2 Aptidões Especiais): dano base com qualquer fuuma shuriken = nível de Destreza.", todo: "" },
  {nome: "Hoshigaki", livro: "H1", fonte: "H1 p. 8–10", atualizacoes: [], hijutsu: null, nota: "Predador Aquático: respirar debaixo d'água; deslocamento na água dobrado; dureza de corpo 1 (Vigor 8 → 2; Vigor 12 → 3). Elemento Natural: Suiton — todo efeito Suiton recebe +2 de dano base. Reserva de Água: dobra os pontos de água do Domínio da Água (pré-req.: Suiton 5, Espírito 9, Domínio da Água, Elemento Natural).", todo: "" },
  {nome: "Hozuki", livro: "H1", fonte: "H1 p. 10–14", atualizacoes: [], hijutsu: null, nota: "Suika (pré-req.: Suiton 4, Espírito 9): PS = 3 × Vigor; dano pode ser retirado dos PS em vez da Vitalidade; imune a dano Suiton e a sufocamento por afogamento; metade do dano base de Katon, dobro de Raiton; PS substituem chakra de técnicas Suiton (1 PS = 1 chakra; se pagar tudo com PS, +2 de dano).", todo: "" },
  {nome: "Kaguya", livro: "H1", fonte: "H1 p. 14–17", atualizacoes: [], hijutsu: null, nota: "Shikotsumyaku: Artesão de Ossos — criar arma custa 1 Vit (leve), 2 Vit (mediana) ou 4 Vit (longa/pesada), dura 1 cena, dureza +2 e dano de arma +1. Armadura Óssea: dureza de corpo 1 (Vigor 10 → 2; Vigor 14 → 3).", todo: "" },
  {nome: "Yotsuki", livro: "H1", fonte: "H1 p. 18", atualizacoes: [], hijutsu: "Tensai", nota: "Lâmina da Lua (aptidão restrita, exige Tensai como uma das 2 Aptidões Especiais): recebe Acuidade e Domínio do Raio; Usar Arma para todas as espadas marciais.", todo: "" },
  {nome: "Yuki", livro: "H1", fonte: "H1 p. 18–21", atualizacoes: [], hijutsu: null, nota: "Hyouton (Elemento Gelo): segue as regras do Ninpou; toda criação Hyouton tem +2 de dureza; todo efeito recebe +1 na dificuldade de resistência; recebe gratuitamente 1 nível em Fuuton e Suiton; não pode aprender outros elementos além de Hyouton, Suiton e Fuuton. Congelamento (pré-req.: Hyouton 6): vítima de dano Hyouton testa Vigor (Dif padrão −2); falhando, fica impedida até o final do próximo turno dela.", todo: "" },
  {nome: "Shimura", livro: "H2", fonte: "H2 p. 7–11", atualizacoes: [{ tipo: "complemento", fonte: "H2 p. 7", nota: "2ª opção de hijutsu: Tensai (Genialidade, LB p. 241)." }], hijutsu: null, nota: "Elemento Natural: Fuuton. Kuchiyose: Baku. Juinjutsu — Selos Amaldiçoados (p. 9–11).", todo: "" },
  {nome: "Hoshigakure", livro: "H2", fonte: "H2 p. 15–18", atualizacoes: [], hijutsu: null, nota: "Kujaku Myoho (poder restrito, p. 15–16): ao comprar o 1º ponto, recebe 10 Pontos de Saúde; usar qualquer efeito custa 1 Ponto de Saúde, além do chakra normal.", todo: "A aptidão restrita Chakra Expandido é referenciada (ver Clã Uzumaki) e não tem regras neste livro; o pré-requisito de Kujaku Myoho depende dela." }
];

/* ===========================================================================
 * v1.1.0 — APTIDÕES DE COMBATE (TODAS)
 * ---------------------------------------------------------------------------
 * 32 do Livro Básico (lista p. 58–60; descrições p. 56–83) + 13 novas do
 * Guia Avançado (p. 23–30). 10 das 32 são REVISÕES marcadas com `*` no
 * GAS e substituem o texto do LB (GAS p. 7) — `revisao: true` e a fonte
 * traz as duas referências; onde o GAS muda um valor, o valor do GAS
 * é o implementado e a mudança está anotada no `efeito`.
 *
 * Cada entrada tem: id, nome, fonte, gratuita (uma das 3 gratuitas da
 * criação — LB p. 20, 56–60), revisao, preRequisitos (estruturados, p/
 * validação como AVISO — nunca bloqueio), efeito (só o que ESTÁ no
 * livro), bonus (efeito numérico estruturado, só onde o livro dá
 * número — usado por documents.mjs), nivel2 (versão evolutiva, quando
 * o livro prevê) e todo (o que NÃO CONSTA, com a fonte do que falta).
 *
 * Pré-requisito estruturado — tipos:
 * {tipo:"atributo", id, valor} | {tipo:"pericia", id, valor} |
 * {tipo:"habilidade", id, valor} | {tipo:"aptidao", id} |
 * {tipo:"aptidaoCategoria", id, categoria} | {tipo:"iniciativa", valor} |
 * {tipo:"ou", opcoes:[req, ...]} | {tipo:"manual", texto}
 * ("manual" = não validável automaticamente — ex.: nível de um poder
 * ou efeito — a validação só pede confirmação ao jogador/mestre).
 *
 * Bônus estruturado — tipos (documents.mjs aplica só os sem ambiguidade):
 * "esquiva" | "lm" | "iniciativa" (valores fixos) | "ccAcuidade" |
 * "deslocamentoVelocista" | "danoArmaDesarmado" | "ataquesOportunos" |
 * "bloqueio" | "esquivaOportuno" | "danoExtra" | "danoArco" |
 * "danoArremesso" | "critico" | "especialista" | "maestria" |
 * "esquivaDeRisco". O resto é só texto em `efeito` (situacional).
 * ========================================================================= */

/** LB p. 61–71 (descrições) — ver texto completo no livro. */
export const APTIDOES_COMBATE = [
  { id: "acuidade", categoria: "Combate", nome: "Acuidade", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 3 }],
    efeito: "Usa Destreza no lugar de Força para calcular o CC (Valor Base + Destreza), só para ataques desarmados, técnicas de toque, armas leves e armas de arremesso usáveis em corpo-a-corpo (ex.: kunai). O dano não muda. Vale para Bloqueio com arma permitida ou desarmado. O CC com Acuidade pode cumprir pré-requisitos, salvo para armas que não a aceitam (ex.: pesadas).",
    bonus: [{ tipo: "ccAcuidade" }], nivel2: null, todo: "" },
  { id: "ambidestria", categoria: "Combate", nome: "Ambidestria", fonte: "LB p. 58–60; GAS p. 23 (revisão *)", gratuita: false, revisao: true,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "habilidade", id: "cc", valor: 12 }, { tipo: "habilidade", id: "cd", valor: 12 }] }],
    efeito: "Ataca com armas duplas, em par ou leves em cada mão; soma o dano das duas armas. Armas diferentes precisam do mesmo atributo de dano, da mesma margem de crítico e da mesma precisão. Só armas empunháveis (não vale para armas naturais ou desarmado). Ao ser desarmado, perde só uma das armas (o atacante escolhe). Revisão GAS: o pré-requisito passa a ser CC 12 OU CD 12 (só armas de fogo); no LB era só CC 12.",
    bonus: [], nivel2: null, todo: "" },
  { id: "ataqueEmMovimento", categoria: "Combate", nome: "Ataque em Movimento", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "agi", valor: 4 }],
    efeito: "Divide o deslocamento em duas partes, antes e depois de um ataque (corpo-a-corpo, à distância ou técnica), sem passar do deslocamento máximo; não sofre ataque oportuno ao passar pelo inimigo atacado. Não vale com Investida; corpo-a-corpo exige o alvo a mais de 1 m. Com Ataque Múltiplo, move-se entre os ataques, no máximo 2 vezes na rodada.",
    bonus: [], nivel2: null, todo: "" },
  { id: "atirador", categoria: "Combate", nome: "Atirador", fonte: "LB p. 58–60; GAS p. 23 (revisão *)", gratuita: false, revisao: true,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 12 }],
    efeito: "Escolhe arcos ou armas simples de arremesso. Arcos: +2 de dano com qualquer arco. Arremesso: +3 de dano à distância com qualquer arma simples de arremesso. Só ataques com dano de arma. Revisão GAS: arcos passam de +1 (LB) para +2.",
    bonus: [{ tipo: "danoArco", valor: 2 }, { tipo: "danoArremesso", valor: 3 }], nivel2: null, todo: "" },
  { id: "bloqueioAmbidestro", categoria: "Combate", nome: "Bloqueio Ambidestro", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "ambidestria" }],
    efeito: "+1 nos testes de Bloqueio usando duas armas ou uma arma dupla.",
    bonus: [{ tipo: "bloqueio", valor: 1 }], nivel2: null, todo: "" },
  { id: "combateDefensivo", categoria: "Combate", nome: "Combate Defensivo", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 9 }],
    efeito: "Antes de um ataque corpo-a-corpo ou técnica de toque: −2 na precisão do ataque, +3 de Esquiva até o próximo turno. Não combina com manobras ou aptidões de manobra que dão bônus de precisão (ex.: Rasteira, Investida). Modo ativável no HUD (v2.21.0): declare antes do ataque e o sistema aplica a penalidade e o bônus.",
    bonus: [], nivel2: null, todo: "" },
  { id: "ataquePoderoso", categoria: "Manobra", nome: "Ataque Poderoso", fonte: "LB p. 68–69; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 7 }],
    efeito: "Declare que está usando esta aptidão antes de fazer um ataque corpo-a-corpo. Você sofre uma penalidade de –1 na precisão de ataque, mas recebe +1 em bônus de dano. Pode ser usada com Ataque Múltiplo (no primeiro ataque) e com outra aptidão de manobra que não conceda bônus de precisão nem de dano. Modo ativável no HUD (v2.21.0): declare antes do ataque e o sistema aplica a penalidade e o bônus.",
    bonus: [], nivel2: null, todo: "" },
  { id: "golpeAtemi", categoria: "Manobra", nome: "Golpe Atemi", fonte: "LB p. 71; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "ataquePoderoso" }, { tipo: "aptidao", id: "criticoAprimorado" }],
    efeito: "Você mira um ponto vital do alvo quando o ataca, sofrendo -1 de precisão no acerto, mas recebendo +2 de bônus de dano no seu ataque desarmado. Você também recebe esse bônus de dano caso consiga um acerto crítico ao atacar sem qualquer aptidão de manobra. Você não recebe bônus caso o oponente não tenha pontos vitais desprotegidos (ex.: armadura completa). Modo ativável no HUD (v2.21.0): declare antes do ataque desarmado e o sistema aplica a penalidade e o bônus; o bônus de crítico sem manobra também é aplicado sozinho.",
    bonus: [], nivel2: null, todo: "" },
  { id: "criticoAprimorado", categoria: "Combate", nome: "Crítico Aprimorado", fonte: "LB p. 58–60; GAS p. 25 (revisão *)", gratuita: false, revisao: true,
    preRequisitos: [{ tipo: "aptidao", id: "especialista" }, { tipo: "ou", opcoes: [{ tipo: "habilidade", id: "cc", valor: 13 }, { tipo: "habilidade", id: "cd", valor: 13 }] }],
    efeito: "Com qualquer arma ou combate desarmado que tenha Especialista, ao Golpear ou usar aptidão de manobra: crítico com 1 ponto a menos (ex.: 14–16 vira 13–16). Não acumula com outro bônus do mesmo tipo. Revisão GAS: vale para qualquer arma com Especialista; no LB era uma arma escolhida ou desarmado.",
    bonus: [{ tipo: "critico", valor: -1 }], nivel2: null, todo: "" },
  { id: "danoExtra", categoria: "Combate", nome: "Dano Extra", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "habilidade", id: "cc", valor: 18 }, { tipo: "habilidade", id: "cd", valor: 18 }] }],
    efeito: "Escolhe uma categoria de arma ou desarmado: +1 de dano base; +1 a cada 2 níveis de CC ou CD acima de 18. Só ataques com dano de arma. Cumulativo com Hachimon Tonkou. Pode comprar de novo para outra categoria.",
    bonus: [{ tipo: "danoExtra" }], nivel2: null, todo: "" },
  { id: "dePe", categoria: "Combate", nome: "De Pé", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Levanta-se com ação livre no próprio turno, em vez de ação de movimento. 1×/cena: como reação imediatamente após ser derrubado.",
    bonus: [], nivel2: null, todo: "" },
  { id: "diligente", categoria: "Combate", nome: "Diligente", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "+3 nos testes de Iniciativa. 1×/cena: rola de novo o teste de Iniciativa (inclusive desempate) e aceita o segundo resultado, mesmo que pior.",
    bonus: [{ tipo: "iniciativa", valor: 3 }], nivel2: null, todo: "" },
  { id: "especialista", categoria: "Combate", nome: "Especialista", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Escolhe uma categoria de arma (desarmado, naturais, disparo, arremesso, leves, medianas, longas, pesadas, especiais): +1 de precisão em CC ou CD com ela. Desarmado vale para ataques e técnicas de toque. Shikotsumyaku (Artesão de Ossos): vale para todas as armas de ossos. Não acumula com Maestria. Pode comprar de novo para outra categoria.",
    bonus: [{ tipo: "especialista" }], nivel2: null, todo: "" },
  { id: "guerreiro", categoria: "Combate", nome: "Guerreiro", fonte: "LB p. 58–60; GAS p. 27 (revisão *)", gratuita: false, revisao: true,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "for", valor: 8 }, { tipo: "atributo", id: "des", valor: 8 }] }],
    efeito: "Escolhe Leves, Medianas, Longas ou Pesadas: usa as manobras especiais com a arma corpo-a-corpo da categoria sem penalidade de precisão. Leves: Desarmar. Medianas: Atropelar, Derrubar, Desarmar. Longas e Pesadas: Atropelar, Derrubar, Desarmar, Empurrar. Se a arma já permitir a manobra, +1 na jogada de CC. Revisão GAS: o pré-requisito passa a ser For ou Des 8 (leves) ou 10 (medianas, longas, pesadas); no LB era For ou Des 10, só longas ou pesadas, e não valia para agarrar.",
    bonus: [], nivel2: null, todo: "" },
  { id: "intuicao", categoria: "Combate", nome: "Intuição", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "+1 de precisão em Ler Movimento.",
    bonus: [{ tipo: "lm", valor: 1 }], nivel2: null, todo: "" },
  { id: "lutador", categoria: "Combate", nome: "Lutador", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Sem a penalidade de −2 nas manobras especiais desarmado ou com armas naturais (agarrar, atropelar, derrubar, desarmar, empurrar).",
    bonus: [], nivel2: null, todo: "" },
  { id: "lutarAsCegas", categoria: "Combate", nome: "Lutar às Cegas", fonte: "LB p. 58–60; GAS p. 27 (revisão *)", gratuita: true, revisao: true,
    preRequisitos: [],
    efeito: "Não fica desprevenido contra inimigos que não vê (só camuflagem do ambiente — fumaças e névoas — e visão prejudicada, como escuridão ou cegueira); ao errar um ataque por camuflagem, rola de novo a chance de acerto.",
    bonus: [], nivel2: { preRequisitos: [{ tipo: "pericia", id: "prontidao", valor: 11 }], efeito: "Nível 2 (Prontidão 11 — GAS; LB: 12): contra Ataque Furtivo, teste de Prontidão contra a Furtividade do atacante como ação livre — vencendo, o furtivo vira ataque normal, com direito a todas as defesas e à posição exata do atacante. Quem perdeu a visão permanentemente não sofre mais Camuflagem Visual Total e luta sem contato visual olho a olho." }, todo: "" },
  { id: "maestria", categoria: "Combate", nome: "Maestria", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Escolhe um poder ou técnica: +1 de precisão em CC e CD com ele (ex.: Ninpou dá CD +1 no Canhão e CC +1 no Energizar). Não acumula com Especialista.",
    bonus: [{ tipo: "maestria" }], nivel2: null, todo: "" },
  { id: "mestreDosSelos", categoria: "Combate", nome: "Mestre dos Selos", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "pericia", id: "prestidigitacao", valor: 12 }, { tipo: "aptidao", id: "pontoCego" }],
    efeito: "Recebe os benefícios de Perito e Perícia Inata no teste de Prestidigitação para fintar com técnicas. Com Prestidigitação 14: faz selos com uma só mão. Selos rápidos exigem teste de Prestidigitação (Dif 9 + 2× nível do poder); falhando, gasta uma ação de movimento extra; falha crítica impede a técnica no turno. À distância, pode aceitar −3 em CD em vez do teste.",
    bonus: [], nivel2: null, todo: "" },
  { id: "miraApurada", acao: "Ação de Movimento", superficie: "modo", categoria: "Combate", nome: "Mira Apurada", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 12 }, { tipo: "aptidao", id: "tiroLongo" }],
    efeito: "Gasta uma ação de movimento para mirar um alvo com arma de disparo: +1 de precisão em CD contra ele na mesma rodada.",
    bonus: [], nivel2: null, todo: "" },
  { id: "mobilidade", categoria: "Combate", nome: "Mobilidade", fonte: "LB p. 58–60; GAS p. 27 (revisão *)", gratuita: true, revisao: true,
    preRequisitos: [{ tipo: "atributo", id: "agi", valor: 3 }, { tipo: "aptidao", id: "reflexos" }],
    efeito: "+3 de Esquiva contra os ataques oportunos provocados ao se movimentar. Revisão GAS: também recebe Perito: Acrobacia (+2) na ação Cambalhota, sem reduzir o deslocamento pela metade.",
    bonus: [{ tipo: "esquivaOportuno", valor: 3 }], nivel2: null, todo: "" },
  { id: "oportunista", categoria: "Combate", nome: "Oportunista", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Ataques oportunos adicionais = metade da Agilidade (ex.: Agi 5 → 3 oportunos na rodada: 1 normal + 2 da aptidão), sempre contra inimigos diferentes. Permite ataque oportuno mesmo desprevenido.",
    bonus: [{ tipo: "ataquesOportunos" }], nivel2: null, todo: "" },
  { id: "pontoCego", categoria: "Combate", nome: "Ponto Cego", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "agi", valor: 6 }, { tipo: "pericia", id: "prestidigitacao", valor: 6 }] }],
    efeito: "Finta como ação de movimento (normal: ação padrão). Vale também para poderes e técnicas com fintas especiais (ex.: efeito Flechas, Bunshin no Jutsu).",
    bonus: [], nivel2: null, todo: "" },
  { id: "punhoDeFerro", categoria: "Combate", nome: "Punho de Ferro", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "for", valor: 2 }],
    efeito: "Desarmado: dano letal ou não-letal à escolha; +1 de dano de arma. For 8: 2; For 10: 3; For 12: 4 (máximo). Não vale para ataques desarmados com dano de arma próprio (ex.: Juuken, Potência da Besta do Jinchuuriki).",
    bonus: [{ tipo: "danoArmaDesarmado" }], nivel2: null, todo: "" },
  { id: "reflexos", categoria: "Combate", nome: "Reflexos", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "+1 de precisão em Esquiva.",
    bonus: [{ tipo: "esquiva", valor: 1 }], nivel2: null, todo: "" },
  { id: "retiradaRapida", categoria: "Combate", nome: "Retirada Rápida", fonte: "LB p. 58–60; GAS p. 28 (revisão *)", gratuita: false, revisao: true,
    preRequisitos: [{ tipo: "atributo", id: "agi", valor: 9 }],
    efeito: "No Deslocamento, usa a ação parcial junto com a de movimento para fugir do corpo-a-corpo sem provocar ataques oportunos. 1×/cena: +10 m de deslocamento ao usar. Revisão GAS: pré-requisito Agi 9 (LB: Agi 10) e o bônus de +10 m 1×/cena.",
    bonus: [], nivel2: null, todo: "" },
  { id: "rolamento", categoria: "Combate", nome: "Rolamento", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "pericia", id: "acrobacia", valor: 2 }, { tipo: "aptidao", id: "dePe" }],
    efeito: "Após cair ou ser derrubado, fica de pé imediatamente como reação. Ao sofrer dano de queda, dobra a redução de altura dos testes de Acrobacia ou Atletismo (LB p. 275).",
    bonus: [], nivel2: null, todo: "" },
  { id: "saqueRapido", categoria: "Combate", nome: "Saque Rápido", fonte: "LB p. 58–60; GAS p. 29 (revisão *)", gratuita: true, revisao: true,
    preRequisitos: [],
    efeito: "Saca ou guarda arma (ou munição) como ação livre; pode sacar arma corpo-a-corpo durante Bloqueio. Recarrega besta pesada com ação de movimento e leve com ação parcial. Com Usar Pólvora: manobra Recarga Rápida de Pólvora. Ao executar técnica, se só a arma impede os selos, faz os selos com uma mão. Revisão GAS: recarga de bestas e Recarga Rápida de Pólvora.",
    bonus: [], nivel2: null, todo: "" },
  { id: "tiroLongo", categoria: "Combate", nome: "Tiro Longo", fonte: "LB p. 58–60; GAS p. 29 (revisão *)", gratuita: false, revisao: true,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 11 }],
    efeito: "Dobra a distância de acerto de qualquer arma de disparo ou arremesso. Revisão GAS: pré-requisito Des 11 (LB: Des 12) e passa a valer também para armas de arremesso (LB: só disparo).",
    bonus: [], nivel2: null, todo: "" },
  { id: "tiroPreciso", categoria: "Combate", nome: "Tiro Preciso", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 9 }],
    efeito: "Ataques com qualquer arma de disparo ignoram cobertura parcial e camuflagem parcial.",
    bonus: [], nivel2: null, todo: "" },
  { id: "trespassar", categoria: "Combate", nome: "Trespassar", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 7 }],
    efeito: "Ao abater uma criatura em combate corporal, faz um ataque corporal extra contra criatura ao alcance. 1×/rodada, só no próprio turno.",
    bonus: [], nivel2: { preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 9 }], efeito: "Nível 2 (CC 9): pode usar Trespassar quantas vezes quiser na mesma rodada." }, todo: "" },
  { id: "usarArma", categoria: "Combate", nome: "Usar Arma", fonte: "LB p. 58–60; GAS p. 29 (revisão *)", gratuita: true, revisao: true,
    preRequisitos: [{ tipo: "manual", texto: "Escolher uma arma marcial ou especial (preencher a categoria do item)" }],
    efeito: "Escolhe uma arma marcial ou especial: usa sem penalidades. Pode comprar de novo para outras armas. Sem ela: −3 de precisão com arma marcial/especial. Armas Simples qualquer um usa. Revisão GAS (substituição): com For ou Des 10, troca um Usar Arma de arma leve por mediana ou longa sem custo; com For 12, por pesada.",
    bonus: [], nivel2: null, todo: "" },
  { id: "usarArmadurasPesadas", categoria: "Combate", nome: "Usar Armaduras Pesadas", fonte: "LB p. 58–60; p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "for", valor: 10 }, { tipo: "atributo", id: "vig", valor: 15 }] }],
    efeito: "Sabe usar armaduras pesadas. Sem ela: penalidade de armadura maior (LB p. 135).",
    bonus: [], nivel2: null, todo: "" },
  { id: "velocista", categoria: "Combate", nome: "Velocista", fonte: "LB p. 58–60; p. 56–83", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Sem armadura ou com armadura leve: dobra a Agilidade para o deslocamento (ex.: Agi 3 → 13 m, como no Sasuke, LB p. 21–24). Acelerado ou super acelerado: +10 m de deslocamento, em vez disso.",
    bonus: [{ tipo: "deslocamentoVelocista" }], nivel2: null, todo: "" },
  /* --- Novas do Guia Avançado (p. 23–30) — nenhuma é gratuita --- */
  { id: "arremessadorUtilitarios", categoria: "Combate", nome: "Arremessador de Utilitários", fonte: "GAS p. 23", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 7 }, { tipo: "atributo", id: "int", valor: 4 }],
    efeito: "Com Ferramenta Shinobi Utilitária que já tenha alcance além de 1 m: o alcance passa a 5 m + 1 m por nível de Destreza.",
    bonus: [], nivel2: null, todo: "" },
  { id: "arremessadorEficiente", categoria: "Combate", nome: "Arremessador Eficiente", fonte: "GAS p. 23", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cd", valor: 8 }],
    efeito: "O mínimo de projéteis para causar dano com arma de arremesso cai para 1 (ex.: senbons passam a causar dano com 1 só). Arremessar mais que o normal com duas mãos não dá mais dano (máx. 2×, uma por mão).",
    bonus: [], nivel2: null, todo: "" },
  { id: "auxiliadorEspecialista", categoria: "Combate", nome: "Auxiliador Especialista", fonte: "GAS p. 24", gratuita: false, revisao: false,
    preRequisitos: [],
    efeito: "Usa a manobra Auxiliar Aliado com ação de movimento (além da necessária). Ao Prestar Ajuda, testa com Dif −5 em vez de −2.",
    bonus: [], nivel2: null, todo: "" },
  { id: "avaliadorPerigo", categoria: "Combate", nome: "Avaliador do Perigo", fonte: "GAS p. 24", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "int", valor: 4 }, { tipo: "atributo", id: "per", valor: 4 }] }],
    efeito: "Usa a manobra Avaliar com ação de movimento e +2 de precisão no teste escolhido. Recebe Perito e Perícia Inata em Concentração contra distração. Opcional: Avaliar com ação padrão obtém a informação na hora.",
    bonus: [], nivel2: null, todo: "" },
  { id: "corpoEsguio", categoria: "Combate", nome: "Corpo Esguio", fonte: "GAS p. 25", gratuita: false, revisao: false,
    preRequisitos: [],
    efeito: "No próprio turno, tenta sair de agarrado com ação parcial, +2 no teste. Mesmo bônus para sair de algemas ou cordas (incl. efeito Algemar).",
    bonus: [], nivel2: null, todo: "" },
  { id: "diligenteNv2", categoria: "Combate", nome: "Diligente Nível 2", fonte: "GAS p. 25", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "diligente" }, { tipo: "iniciativa", valor: 21 }],
    efeito: "Na 1ª rodada (não a de surpresa), quem ainda não teve turno conta como fintado em relação a você. Na rodada de surpresa, tem direito a todas as ações, em vez de só uma padrão ou de movimento. Pré-requisito de Iniciativa 21 não conta o bônus do Diligente.",
    bonus: [], nivel2: null, todo: "" },
  { id: "esquivaDeRisco", categoria: "Combate", nome: "Esquiva de Risco", fonte: "GAS p. 25", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "reflexos" }, { tipo: "habilidade", id: "esq", valor: 11 }],
    efeito: "Reação defensiva Esquiva de Risco: teste resistido, 2d8 + precisão de Esquiva; sem bônus de precisão além de Reflexos. Conta como Esquiva (ex.: contra Bastão Adamantino, o atacante ainda pode usar Ataque Oculto). Vale para Evadir e Ajudar Aliado.",
    bonus: [{ tipo: "esquivaDeRisco" }], nivel2: null, todo: "" },
  { id: "fuumaShurikenCriadas", categoria: "Combate", nome: "Fuuma Shuriken Criadas", fonte: "GAS p. 26", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidaoCategoria", id: "usarArma", categoria: "Fuuma Shuriken" }, { tipo: "manual", texto: "Criar Arma 2 (efeito Ninpou)" }],
    efeito: "Cria qualquer Fuuma Shuriken com o efeito Criar Arma. Com Usar Arma: Kousen e Fuuma Shuriken Kousen, pagando +1 de chakra, cria kousens já preparadas nas Fuuma shurikens; elas não ocupam compartimentos pelas kousens.",
    bonus: [], nivel2: null, todo: "" },
  { id: "fuumaShurikenKousen", categoria: "Combate", nome: "Fuuma Shuriken Kousen", fonte: "GAS p. 26", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidaoCategoria", id: "usarArma", categoria: "Kousen" }, { tipo: "aptidaoCategoria", id: "usarArma", categoria: "Fuuma Shuriken" }],
    efeito: "Usa todas as manobras das Kousens com Fuuma Shurikens; cada manobra pode ser feita arremessando uma única Fuuma Shuriken.",
    bonus: [], nivel2: null, todo: "" },
  { id: "oportunistaNv2", categoria: "Combate", nome: "Oportunista Nível 2", fonte: "GAS p. 28", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "oportunista" }, { tipo: "atributo", id: "des", valor: 13 }, { tipo: "ou", opcoes: [{ tipo: "aptidaoCategoria", id: "especialista", categoria: "Armas de Disparo" }, { tipo: "aptidaoCategoria", id: "especialista", categoria: "Armas de Arremesso" }] }],
    efeito: "Se um oponente se mover a até 10 m, faz Ataque Oportuno com arma de disparo ou arremesso empunhada. Com Saque Rápido, saca arma/munição durante o oportuno. Não impede a movimentação, sem manobras especiais, sem derrubar com Fuuma Shuriken Gigante. Não vale contra Passo Seguro, Recuar ou Acelerado. Cambalhota na área exige Acrobacia Dif 2 + CD.",
    bonus: [], nivel2: null, todo: "" },
  { id: "tiroPrecisoNv2", categoria: "Combate", nome: "Tiro Preciso Nível 2", fonte: "GAS p. 29", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "tiroPreciso" }, { tipo: "atributo", id: "des", valor: 13 }],
    efeito: "Ataques com arma de disparo ignoram camuflagem total (chance de erro de 50% para 0%) e não precisam de meio alternativo para localizar o alvo (ainda precisa saber que o inimigo existe e ter noção vaga da posição).",
    bonus: [], nivel2: null, todo: "" },
  { id: "usarPolvora", categoria: "Combate", nome: "Usar Pólvora", fonte: "GAS p. 30", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "pericia", id: "mecanismos", valor: 2 }, { tipo: "atributo", id: "des", valor: 2 }],
    efeito: "Proficiência com Armas de Fogo, sem penalidades. Faz manutenção: teste de Mecanismo para retirar a condição Danificada de arma de fogo.",
    bonus: [], nivel2: null, todo: "" },
  { id: "utilitaristaRapido", categoria: "Combate", nome: "Utilitarista Rápido", fonte: "GAS p. 30", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 11 }, { tipo: "atributo", id: "int", valor: 6 }, { tipo: "aptidao", id: "saqueRapido" }],
    efeito: "Ação com Ferramenta Shinobi Utilitária que custaria ação padrão pode ser feita com ação de movimento. Não pode usar a habilidade especial Dragão de Fogo (LB p. 102) se usar o benefício.",
    bonus: [], nivel2: null, todo: "" },
  /* v2.9.0 — Aptidões de combate verificadas nos livros (TODOs fechados):
   * Desarme Agressivo (LB p. 70), Resistência Maior (LB p. 76),
   * Shunjutsu (LB p. 85), Imobilização (GAS p. 34), Técnica Acelerada
   * (LB p. 56–83), Roubar (GAS p. 35–36) e Rashoumon (H2 p. 140–141). */
  { id: "agarrarAgressivo", categoria: "Manobra", nome: "Agarrar Agressivo", fonte: "GAS p. 31", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "aptidao", id: "lutador" }, { tipo: "aptidao", id: "guerreiro" }] }],
    efeito: "Assim que realizar a manobra Agarrar você pode optar por causar dano igual ao ataque desarmado ou arma utilizada para realizar a manobra; caso opte por causar dano, a vítima terá direito a um teste de Vigor (Dif 2 + CC do atacante) para não ficar agarrada (o dano é causado normalmente). Usar proíbe ataques adicionais na rodada.",
    bonus: [], nivel2: null, todo: "" },
  { id: "desarmeAgressivo", categoria: "Manobra", nome: "Desarme Agressivo", fonte: "LB p. 70", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "aptidao", id: "lutador" }, { tipo: "aptidao", id: "guerreiro" }] }],
    efeito: "Quando usa a manobra Desarmar, além de desarmar o alvo, você também causa dano (o dano do ataque — a manobra é um ataque; o livro não dá valor próprio).",
    bonus: [], nivel2: null, todo: "" },
  /* v2.41.0 bloco 3 — as três Aptidões Gerais genéricas da LB p. 76
   * (lista p. 59), relidas no PDF: nenhuma tem pré-requisito no
   * texto. O "Espírito 6" que a Resistência Maior carregava é o
   * pré-requisito do Clone, na mesma página — corrigido. Perito e
   * Perícia Inata faltavam no catálogo (logo, no compêndio gerado
   * dele): entram agora; o pack só ganha as entradas na próxima
   * regeneração do compêndio (bloco futuro — compêndio intocado
   * neste bloco). A escolha (perícia/atributo) vive em
   * categoriaLegada do item — ver escolhaAptidaoGenerica acima. */
  { id: "perito", categoria: "Gerais", nome: "Perito", fonte: "LB p. 76", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Escolha uma perícia. O personagem será especialmente treinado na perícia selecionada. Benefício: o personagem recebe +2 de precisão nos testes da perícia escolhida. Aptidão genérica: pode ser comprada mais de uma vez, sempre para perícias diferentes (LB p. 57).",
    bonus: [{ tipo: "perito" }], nivel2: null, todo: "" },
  { id: "periciaInata", categoria: "Gerais", nome: "Perícia Inata", fonte: "LB p. 76", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "O personagem possui grande talento na perícia. Benefício: escolha uma perícia. Você pode refazer um teste dessa perícia que tenha recém realizado. Você deve aceitar a segunda rolagem, mesmo que seja pior que a primeira. Você não pode usar esta aptidão se sofreu uma falha crítica no primeiro teste. Aptidão genérica: pode ser comprada mais de uma vez, sempre para perícias diferentes (LB p. 57).",
    bonus: [], nivel2: null, todo: "A re-rolagem da Perícia Inata ainda não é automatizada (a da Resistência Maior entrou na v2.41.0 bloco 3; esta é o mesmo mecanismo, incremento futuro) — por enquanto, refaça o teste à mão." },
  { id: "resistenciaMaior", categoria: "Gerais", nome: "Resistência Maior", fonte: "LB p. 76", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Você é especialmente resistente a determinados tipos de perigo. Benefício: escolha um atributo. Você pode refazer um teste de resistência desse atributo que tenha recém realizado. Você deve aceitar a segunda rolagem, mesmo que seja pior que a primeira. Você não pode usar esta aptidão se sofreu uma falha crítica no primeiro teste. Aptidão genérica: pode ser comprada mais de uma vez, sempre para atributos diferentes (LB p. 57).",
    bonus: [], nivel2: null, todo: "" },
  { id: "shunjutsu", categoria: "Shinobi", nome: "Shunjutsu", fonte: "LB p. 83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "des", valor: 10 }, { tipo: "atributo", id: "int", valor: 10 }] }, { tipo: "aptidao", id: "diligente" }, { tipo: "aptidao", id: "velocista" }],
    efeito: "Maximiza a técnica básica Shunshin no Jutsu para usá-la em combate. Usar shunjutsu é uma ação livre feita durante o seu deslocamento normal ou durante a defesa e custa 1 ponto de chakra. Você pode se deslocar usando o Espírito para substituir os atributos ou perícias no cálculo de distância e em qualquer teste de manobra de deslocamento (como Corrida ou a manobra Investida). Permite utilizar a técnica Kawarimi no Jutsu uma vez adicional por cena.",
    bonus: [], nivel2: { preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "des", valor: 12 }, { tipo: "atributo", id: "int", valor: 12 }] }], efeito: "Nível 2 (Des ou Int 12): você pode fintar utilizando Destreza ou Inteligência no lugar da Agilidade." },
    nivel3: { preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "des", valor: 16 }, { tipo: "atributo", id: "int", valor: 16 }] }], efeito: "Nível 3 (Des ou Int 16): você é considerado acelerado enquanto se move com shunjutsu; usá-lo durante a defesa anula a finta acelerada usada pelo oponente (LB p. 85)." }, todo: "Nível 3: o efeito 'anula a finta acelerada do oponente' não tem automação — a finta acelerada em si não existe no sistema (TODO, v2.24.0); o 'considerado acelerado' ao se mover vale para o deslocamento, aplicado à mão." },
  { id: "imobilizacao", categoria: "Manobra", nome: "Imobilização", fonte: "GAS p. 34", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "agarrarAgressivo" }, { tipo: "atributo", id: "for", valor: 13 }],
    efeito: "Após 1 rodada de agarramento, com uma ação padrão para manter o agarrão e uma ação de movimento, você melhora o agarrão para imobilização. A vítima testa contra sufocamento (Dif 7 + Força do agarrador) a cada manutenção — repetindo a cada vez que você mantiver, com −1 na Precisão de Vigor a cada teste seguinte — ou sofre Dano Fixo igual à sua Precisão de Força, sem bônus de Força. Com Amarrar sem o benefício do Utilitarista Rápido, pode substituir Força por Destreza (cláusula da Kousen). Não pode ser feita com armas especiais (Braços de Chakra, fios do Jiongu).",
    bonus: [], nivel2: null, todo: "" },
  { id: "tecnicaAcelerada", categoria: "Técnicas", nome: "Técnica Acelerada", fonte: "LB p. 56–83", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "esp", valor: 12 }, { tipo: "atributo", id: "int", valor: 12 }] }],
    efeito: "Você pode executar uma técnica de ação padrão como uma ação de movimento. Técnicas que causam dano ou perda de chakra não podem ser aceleradas (caso a técnica tenha outros efeitos além do dano, você pode reduzir o dano a zero e somente aplicar os outros efeitos para acelerá-la). Técnicas de toque não podem ter sua execução acelerada, mas sua preparação sim. Só pode ser usada em seu próprio turno e não afeta técnicas defensivas nem técnicas com tempo de execução igual ou maior que uma ação completa. Afeta somente a execução da técnica, não a sua duração. Pré-requisito do Combo de Elementos (LB p. 90–91).",
    bonus: [], nivel2: null, todo: "" },
  { id: "roubar", categoria: "Manobra", nome: "Roubar", fonte: "GAS p. 35–36", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 11 }, { tipo: "pericia", id: "prestidigitacao", valor: 5 }],
    efeito: "Ao desarmar o oponente — seja pela manobra Desarmar (e a aptidão Desarme Agressivo) ou pela aptidão Bloquear Arma (sucesso crítico ou vencer a jogada de Desarmar ao superar o teste de Bloqueio por 4) — você pode roubar a arma do adversário, desde que possua mãos livres para segurar tal arma.",
    bonus: [], nivel2: null, todo: "" },
  { id: "rashoumon", acao: "Ação de Movimento", superficie: "acao", categoria: "Shinobi", nome: "Rashoumon", fonte: "H2 p. 140–141", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "esp", valor: 8 }, { tipo: "atributo", id: "int", valor: 8 }] }],
    efeito: "Aptidão Comum (não segue as regras do poder Kuchiyose). Ação de movimento; alcance 5 m + 1 m por nível de Esp ou Int; ergue uma parede de largura/altura ½ m por nível de Esp ou Int, com dureza igual a Esp ou Int; duração contínua; custo ½ Esp ou Int. A defesa é feita com teste de LM +2 (custo pago antes). Nv 2 (Esp/Int 12): +2 de dureza e até 3 portões. Nv 3 (Esp/Int 18): +3 de dureza (não acumula com o Nv 2) e até 5 portões; os portões não recebem dano na dureza.",
    bonus: [], nivel2: { preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "esp", valor: 12 }, { tipo: "atributo", id: "int", valor: 12 }] }], efeito: "Nível 2: +2 de dureza e até 3 portões." },
    nivel3: { preRequisitos: [{ tipo: "ou", opcoes: [{ tipo: "atributo", id: "esp", valor: 18 }, { tipo: "atributo", id: "int", valor: 18 }] }], efeito: "Nível 3: +3 de dureza (não acumula com o Nv 2) e até 5 portões; os portões não recebem dano na dureza." }, todo: "Parede/portões/defesa LM +2 têm executor próprio oferecendo escolher Esp × Int (decisão 9, maior por padrão), debitando ½ do usado p/ cima antes do teste (H2 p. 140–142); posição da parede na cena é da mesa." },
  { id: "apanharObjetos", categoria: "Manobra", nome: "Apanhar Objetos", fonte: "GAS p. 31", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "Ao bloquear projétil apanha arma ou técnica e devolve como ação livre com precisão do Bloqueio e dano base original; Rebater Projétil como reação. Não responde a outro Apanhar Objeto. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "arremessar", categoria: "Manobra", nome: "Arremessar", fonte: "GAS p. 31-32", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "for", valor: 5 }],
    efeito: "No Derrubar arremessa até 1m/Força (máx. 10m); colisão dano fixo = Força (máx. 10). Via Lutador só desarmado, via Guerreiro só armas. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "ataqueAtordoante", categoria: "Manobra", nome: "Ataque Atordoante", fonte: "LB p. 68", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "atributo", id: "for", valor: 12 }],
    efeito: "Ação padrão, ataque corporal sem dano; Vigor Dif 7+Força ou atordoado até fim do próximo turno. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "ataqueGiratorio", categoria: "Manobra", nome: "Ataque Giratório", fonte: "LB p. 68", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 8 }],
    efeito: "Acerta todos no alcance corpo-a-corpo com 1 teste; cada alvo defende; pode usar armas pesadas. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "ataqueMultiplo", categoria: "Manobra", nome: "Ataque Múltiplo", fonte: "LB p. 68-69", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "manual", texto: "Ver pré-requisito no livro" }],
    efeito: "2-3 ataques na mesma ação padrão dividindo dano base; defesa por ataque. Admite +1 outra manobra em um ataque dividido. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "ataqueProgressivo", categoria: "Manobra", nome: "Ataque Progressivo", fonte: "LB p. 69", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "ataqueMultiplo" }],
    efeito: "Se último golpe acertar, +2 rolagens contra última defesa, cada acerto +1 dano no último. Exclusivo com Ataque Múltiplo. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "bloquearArma", categoria: "Manobra", nome: "Bloquear Arma", fonte: "LB p. 69", gratuita: true, revisao: false,
    preRequisitos: [],
    efeito: "+1 precisão no Bloqueio vs armado corporal; margem 4+ Desarmar como livre; crítico desarma automático. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "chuteDuplo", categoria: "Manobra", nome: "Chute Duplo", fonte: "LB p. 70", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "chuteGiratorio" }, { tipo: "aptidao", id: "ataqueMultiplo" }],
    efeito: "Ataque Múltiplo com Chute Giratório + chute comum; 1º acertando, 2º +1 precisão. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "chuteGiratorio", categoria: "Manobra", nome: "Chute Giratório", fonte: "LB p. 70", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 10 }, { tipo: "aptidao", id: "ataqueGiratorio" }],
    efeito: "Desarmado giratório com +2 dano. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "chuteInverso", categoria: "Manobra", nome: "Chute Inverso", fonte: "LB p. 70", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 14 }, { tipo: "aptidao", id: "pontoCego" }],
    efeito: "Ação padrão: Fintar + ataque desarmado sem defesa por Bloqueio. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "contragolpe", categoria: "Manobra", nome: "Contragolpe", fonte: "LB p. 70", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 12 }],
    efeito: "Bloquear Golpear com margem 4+ gera ataque oportuno; crítico/falha crítica inimiga, oportuno automático. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "derrubarAgressivo", categoria: "Manobra", nome: "Derrubar Agressivo", fonte: "LB p. 70", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "manual", texto: "Ver pré-requisito no livro" }],
    efeito: "Derrubar causando dano; Vigor Dif 2+CC para ficar de pé. Combina com Arremessar e Rasteira; base da Voadora. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "desarmeDistancia", categoria: "Manobra", nome: "Desarme à Distância", fonte: "GAS p. 32", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cd", valor: 11 }, { tipo: "atributo", id: "int", valor: 3 }],
    efeito: "Desarmar à distância sem penalidade/dano; Nv2 dano normal -1 grau. Nenhuma outra manobra que afete Desarmar. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: { danoGrau: -1, texto: "Nv2: dano normal −1 grau (GAS p. 32)." }, todo: "" },
  { id: "estiloZuiQuan", categoria: "Manobra", nome: "Estilo Zui Quan", fonte: "GAS p. 32-33", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "pontoCego" }, { tipo: "aptidao", id: "punhoDeFerro" }, { tipo: "atributo", id: "vig", valor: 8 }],
    efeito: "Postura Punhos Bêbados por 5 turnos; Golpear desarmado finta grátis; atacantes 25% falha. Nv2 livre/contínuo. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "flechadaJoelho", categoria: "Manobra", nome: "Flechada no Joelho", fonte: "GAS p. 33-34", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cd", valor: 11 }, { tipo: "atributo", id: "int", valor: 3 }],
    efeito: "Derrubar à distância sem penalidade/dano; Nv2 dano -1 grau, crítico lento. Nenhuma outra manobra que afete Derrubar. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: { danoGrau: -1, criticoLento: true, texto: "Nv2: dano −1 grau; crítico deixa lento (GAS p. 33–34)." }, todo: "" },
  { id: "golpeCarate", categoria: "Manobra", nome: "Golpe Caratê", fonte: "LB p. 71", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 15 }],
    efeito: "Ignora até 2 dureza de corpo, até 10 contra objeto. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "instanciaFalange", categoria: "Manobra", nome: "Instância de Falange", fonte: "GAS p. 34-35", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 14 }],
    efeito: "Postura com arma longa; inimigo entrando a 1m gera ataque oportuno só com arma longa, sem impedir aproximação. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "rasteira", categoria: "Manobra", nome: "Rasteira", fonte: "LB p. 71", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "manual", texto: "Ver pré-requisito no livro" }],
    efeito: "Derrubar +1 precisão. Combina com Derrubar Agressivo; não com Ataque Poderoso/Combate Defensivo. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "seguirSombra", categoria: "Manobra", nome: "Seguir Sombra", fonte: "LB p. 71", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "arremessar" }, { tipo: "aptidao", id: "ataqueEmMovimento" }],
    efeito: "Após Arremessar, parcial para alcançar + padrão extra; extra sem manobras exceto Múltiplo/Progressivo. Exige acelerado. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "socoAgarrado", categoria: "Manobra", nome: "Soco Agarrado", fonte: "LB p. 72", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "lutador" }],
    efeito: "Ataque desarmado sem defesa por Bloqueio, só vs alvo desarmado/arma leve. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "socoGancho", categoria: "Manobra", nome: "Soco em Gancho", fonte: "LB p. 72", gratuita: false, revisao: false,
    preRequisitos: [{ tipo: "habilidade", id: "cc", valor: 11 }, { tipo: "aptidao", id: "ataqueMultiplo" }],
    efeito: "Último golpe do Múltiplo +1 precisão e +1 dano; sem Progressivo/Poderoso. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" },
  { id: "voadora", categoria: "Manobra", nome: "Voadora", fonte: "LB p. 72", gratuita: true, revisao: false,
    preRequisitos: [{ tipo: "aptidao", id: "derrubarAgressivo" }, { tipo: "aptidao", id: "ataquePoderoso" }],
    efeito: "Investida com Derrubar Agressivo desarmado: -1 precisão, +2 dano, +3 Dif para não cair; sem Múltiplo nem acumular Poderoso. Modo ativável no HUD (v2.89.0): uma aptidão de manobra por ação de ataque/defesa, salvo exceções do livro.",
    bonus: [], nivel2: null, todo: "" }
];

/* v2.48.0 — Incremento 3 da pesquisa de aptidões: resumo curado do
 * que a aptidão faz (1–3 frases fiéis ao efeito catalogado do livro,
 * sem nota de sistema/revisão — o completo fica no `efeito`).
 * Combate primeiro (45); demais categorias caem no truncamento até
 * serem curadas. Diligente segue o exemplo aprovado pelo Ricardo. */
export const RESUMOS_APTIDOES_COMBATE = {
  acuidade: "Usa Destreza no lugar de Força para calcular o CC com ataques desarmados, técnicas de toque, armas leves e de arremesso usáveis em corpo-a-corpo. O dano não muda.",
  ambidestria: "Ataca com armas duplas, em par ou leves em cada mão, somando o dano das duas armas. Armas diferentes precisam do mesmo atributo de dano, margem de crítico e precisão.",
  ataqueEmMovimento: "Divide o deslocamento em duas partes, antes e depois de um ataque, sem passar do máximo e sem sofrer ataque oportuno do inimigo atacado ao passar por ele.",
  atirador: "Escolhe arcos ou armas simples de arremesso: +2 de dano com qualquer arco, ou +3 de dano à distância com qualquer arma simples de arremesso.",
  bloqueioAmbidestro: "+1 nos testes de Bloqueio usando duas armas ou uma arma dupla.",
  combateDefensivo: "Antes de um ataque corpo-a-corpo ou técnica de toque: −2 na precisão do ataque e +3 de Esquiva até o próximo turno.",
  criticoAprimorado: "Com arma ou combate desarmado que tenha Especialista, o crítico sai com 1 ponto a menos (ex.: 14–16 vira 13–16).",
  danoExtra: "Escolhe uma categoria de arma ou desarmado: +1 de dano base, e +1 a cada 2 níveis de CC ou CD acima de 18. Pode comprar de novo para outra categoria.",
  dePe: "Levanta-se com ação livre no próprio turno, em vez de ação de movimento. 1×/cena: como reação imediatamente após ser derrubado.",
  diligente: "Aumenta sua Iniciativa em +3 e possibilita rolar de novo a Iniciativa 1×/cena, ficando com a segunda rolagem, mesmo que pior.",
  especialista: "Escolhe uma categoria de arma: +1 de precisão em CC ou CD com ela. Pode comprar de novo para outra categoria.",
  guerreiro: "Escolhe Leves, Medianas, Longas ou Pesadas: usa as manobras especiais da categoria sem penalidade de precisão; se a arma já permitir a manobra, +1 na jogada de CC.",
  intuicao: "+1 de precisão em Ler Movimento.",
  lutador: "Sem a penalidade de −2 nas manobras especiais desarmado ou com armas naturais (agarrar, atropelar, derrubar, desarmar, empurrar).",
  lutarAsCegas: "Não fica desprevenido contra inimigos que não vê por camuflagem do ambiente ou visão prejudicada; ao errar um ataque por camuflagem, rola de novo a chance de acerto.",
  maestria: "Escolhe um poder ou técnica: +1 de precisão em CC e CD com ele. Não acumula com Especialista.",
  mestreDosSelos: "Benefícios de Perito e Perícia Inata no Prestidigitação para fintar com técnicas; com Prestidigitação 14, faz selos com uma só mão. Selos rápidos exigem teste de Prestidigitação.",
  miraApurada: "Gasta uma ação de movimento para mirar um alvo com arma de disparo: +1 de precisão em CD contra ele na mesma rodada.",
  mobilidade: "+3 de Esquiva contra ataques oportunos provocados ao se movimentar, e Perito: Acrobacia (+2) na Cambalhota sem reduzir o deslocamento pela metade.",
  oportunista: "Ataques oportunos adicionais iguais à metade da Agilidade, sempre contra inimigos diferentes; permite ataque oportuno mesmo desprevenido.",
  pontoCego: "Finta como ação de movimento, em vez de ação padrão — vale também para poderes e técnicas com fintas especiais.",
  punhoDeFerro: "Desarmado causa dano letal ou não-letal à escolha, com +1 de dano de arma (mais com Força alta, até +4).",
  reflexos: "+1 de precisão em Esquiva.",
  retiradaRapida: "Usa a ação parcial junto com a de movimento para fugir do corpo-a-corpo sem provocar ataques oportunos. 1×/cena: +10 m de deslocamento ao usar.",
  rolamento: "Após cair ou ser derrubado, fica de pé imediatamente como reação; em dano de queda, dobra a redução de altura dos testes de Acrobacia ou Atletismo.",
  saqueRapido: "Saca ou guarda arma (ou munição) como ação livre, inclusive sacar arma corpo-a-corpo durante Bloqueio; recarrega bestas mais rápido.",
  tiroLongo: "Dobra a distância de acerto de qualquer arma de disparo ou arremesso.",
  tiroPreciso: "Ataques com qualquer arma de disparo ignoram cobertura parcial e camuflagem parcial.",
  trespassar: "Ao abater uma criatura em combate corporal, faz um ataque corporal extra contra criatura ao alcance — 1×/rodada, só no próprio turno.",
  usarArma: "Escolhe uma arma marcial ou especial e a usa sem penalidades (sem a aptidão, −3 de precisão). Pode comprar de novo para outras armas.",
  usarArmadurasPesadas: "Sabe usar armaduras pesadas sem a penalidade maior de quem não sabe.",
  velocista: "Sem armadura ou com armadura leve, dobra a Agilidade para o deslocamento; acelerado ou super acelerado, +10 m em vez disso.",
  arremessadorUtilitarios: "Ferramenta Shinobi Utilitária com alcance além de 1 m passa a alcançar 5 m + 1 m por nível de Destreza.",
  arremessadorEficiente: "O mínimo de projéteis para causar dano com arma de arremesso cai para 1.",
  auxiliadorEspecialista: "Usa Auxiliar Aliado com ação de movimento; ao Prestar Ajuda, testa com Dif −5 em vez de −2.",
  avaliadorPerigo: "Usa Avaliar com ação de movimento e +2 de precisão no teste escolhido, com Perito e Perícia Inata em Concentração contra distração.",
  corpoEsguio: "No próprio turno, tenta sair de agarrado com ação parcial e +2 no teste; mesmo bônus para sair de algemas ou cordas.",
  diligenteNv2: "Na 1ª rodada (não a de surpresa), quem ainda não teve turno conta como fintado em relação a você; na rodada de surpresa, tem direito a todas as ações.",
  esquivaDeRisco: "Reação defensiva: teste resistido de 2d8 + precisão de Esquiva, sem bônus além de Reflexos. Conta como Esquiva.",
  fuumaShurikenCriadas: "Cria qualquer Fuuma Shuriken com o efeito Criar Arma; com Usar Arma: Kousen, cria kousens já preparadas nas Fuuma shurikens pagando +1 de chakra.",
  fuumaShurikenKousen: "Usa todas as manobras das Kousens com Fuuma Shurikens, cada uma arremessando uma única Fuuma Shuriken.",
  oportunistaNv2: "Se um oponente se mover a até 10 m, faz Ataque Oportuno com arma de disparo ou arremesso empunhada, sem impedir a movimentação dele.",
  tiroPrecisoNv2: "Ataques com arma de disparo ignoram camuflagem total e não precisam de meio alternativo para localizar o alvo.",
  usarPolvora: "Proficiência com Armas de Fogo, sem penalidades; faz manutenção para retirar a condição Danificada de arma de fogo.",
  utilitaristaRapido: "Ação com Ferramenta Shinobi Utilitária que custaria ação padrão pode ser feita com ação de movimento."
};
for (const _apt of APTIDOES_COMBATE) {
  if (RESUMOS_APTIDOES_COMBATE[_apt.id]) _apt.resumo = RESUMOS_APTIDOES_COMBATE[_apt.id];
}

/* =========================================================================
 * ARMAS DE FOGO (v1.2.0) — Guia Avançado, p. 56–58 (lista) e p. 72 (preços)
 * -------------------------------------------------------------------------
 * Armas à distância à base de pólvora. Regras gerais (GAS p. 56):
 * precisa da aptidão "Usar Pólvora" além dos pré-requisitos de
 * atributo para usar sem penalidade; todas precisam ser recarregadas
 * para disparar (ação de movimento), precisam de munição e sofrem
 * "Falha de Pólvora". Aptidões que afetam armas de "disparo" também
 * beneficiam as armas de fogo; dá para comprar "Especialista" para
 * "Armas de Fogo" (sem o bônus se já tiver Especialista para "Armas
 * de Disparo"). Disparos são barulhentos e expõem a posição do
 * atirador; identificar a posição de quem disparou é um teste de
 * Perceber Dif 14 (se ainda estiver escondido após o disparo).
 *
 * Campos: alcanceBase + alcancePorDes (alcance = base + porDes × Des);
 * danoArma; danoCurto/danoCurtoDes12 + alcanceBonus (Bacamarte: bônus
 * só até alcanceBonus metros); manuseio (Dif dos testes de Recarga
 * Rápida e de reparo); desMinimo (atributo mínimo além de Usar
 * Pólvora); compartimentos + itensPorComp (quantos itens cabem em
 * 1 compartimento); preco em Ryos (tabela GAS p. 72).
 * ========================================================================= */

/** GAS p. 57–58 (lista) e p. 72 (preços). Munição: 20 itens/1 comp., 1 Ryo cada. */
export const ARMAS_DE_FOGO = [
  { id: "pistolaPederneiraPequena", nome: "Pistola de Pederneira Pequena", tipo: "arma", fonte: "GAS p. 57; p. 72",
    danoArma: 1, alcanceBase: 20, alcancePorDes: 0, alcanceBonus: 0, danoCurto: 0, danoCurtoDes12: 0,
    critico: "15-16", compartimentos: 1, itensPorComp: 2, tipoDano: "Perfuração", preco: 100,
    manuseio: 10, desMinimo: 0, duasMaos: false, ambidestria: true,
    efeito: "Pistola de pólvora simples, leve e de fácil manuseio. Pode ser usada com Ambidestria; com duas e Ambidestria, recarrega ambas com uma única Recarga Rápida de Pólvora. Só precisa de Usar Pólvora.",
    todo: "" },
  { id: "pistolaPederneira", nome: "Pistola de Pederneira", tipo: "arma", fonte: "GAS p. 58; p. 72",
    danoArma: 2, alcanceBase: 25, alcancePorDes: 0, alcanceBonus: 0, danoCurto: 0, danoCurtoDes12: 0,
    critico: "15-16", compartimentos: 1, itensPorComp: 2, tipoDano: "Perfuração", preco: 200,
    manuseio: 14, desMinimo: 8, duasMaos: false, ambidestria: true,
    efeito: "Pistola de pólvora padrão, de fácil porte. Pode ser usada com Ambidestria (mesma regra de recarga dupla). Requer Usar Pólvora e Destreza 8.",
    todo: "" },
  { id: "bacamarte", nome: "Bacamarte", tipo: "arma", fonte: "GAS p. 58; p. 72",
    danoArma: 4, alcanceBase: 20, alcancePorDes: 0, alcanceBonus: 10, danoCurto: 1, danoCurtoDes12: 2,
    critico: "15-16", compartimentos: 1, itensPorComp: 1, tipoDano: "Perfuração", preco: 250,
    manuseio: 18, desMinimo: 10, duasMaos: true, ambidestria: false,
    efeito: "Cano curto e largo, para curta distância; projéteis de chumbo ou ferro. Alvo a no máximo 10 m: +1 de dano de arma, que aumenta para +2 com Destreza 12. Precisa de duas mãos. Requer Usar Pólvora e Destreza 10.",
    todo: "" },
  { id: "arcabuz", nome: "Arcabuz", tipo: "arma", fonte: "GAS p. 58; p. 72",
    danoArma: 4, alcanceBase: 10, alcancePorDes: 2, alcanceBonus: 0, danoCurto: 0, danoCurtoDes12: 0,
    critico: "15-16", compartimentos: 1, itensPorComp: 1, tipoDano: "Perfuração", preco: 250,
    manuseio: 16, desMinimo: 10, duasMaos: true, ambidestria: false,
    efeito: "Cano médio; arma padrão de muitos soldados. Alcance 10 m + 2× Destreza. Precisa de duas mãos. Requer Usar Pólvora e Destreza 10.",
    todo: "" },
  { id: "mosquete", nome: "Mosquete", tipo: "arma", fonte: "GAS p. 58; p. 72",
    danoArma: 5, alcanceBase: 15, alcancePorDes: 3, alcanceBonus: 0, danoCurto: 0, danoCurtoDes12: 0,
    critico: "15-16", compartimentos: 1, itensPorComp: 1, tipoDano: "Perfuração", preco: 500,
    manuseio: 22, desMinimo: 12, duasMaos: true, ambidestria: false,
    efeito: "Cano fino e longo, evolução do arcabuz; capaz de penetrar boas armaduras. Alcance 15 m + 3× Destreza. Precisa de duas mãos. Requer Usar Pólvora e Destreza 12.",
    todo: "" },
  { id: "municaoArmaFogo", nome: "Munição p/ Armas de Fogo", tipo: "municao", fonte: "GAS p. 58; p. 72",
    danoArma: 0, alcanceBase: 0, alcancePorDes: 0, alcanceBonus: 0, danoCurto: 0, danoCurtoDes12: 0,
    critico: "—", compartimentos: 1, itensPorComp: 20, tipoDano: "—", preco: 1,
    manuseio: 0, desMinimo: 0, duasMaos: false, ambidestria: false,
    efeito: "Munição de pólvora e projétil para armas de fogo: 1 Ryo cada; 20 itens por compartimento. Cada recarga (normal ou rápida) consome 1 munição do inventário.",
    todo: "" }
];

/* =========================================================================
 * APTIDÕES RESTRITAS — SAIKA IKKI (v1.2.0) — Guia Avançado, p. 13–15
 * -------------------------------------------------------------------------
 * Grupo mercenário do período Sengoku, liderado por Saika Magoichi,
 * especialista em armas de fogo (símbolo: Yatagarasu). NÃO é um clã
 * com poderes próprios: é um conjunto de APTIDÕES RESTRITAS, feito
 * para ser jogado com as regras de armas de fogo (GAS p. 56 em diante).
 * Mesmo formato das aptidões de combate (id, fonte, pré-requisitos,
 * efeito, bonus, nivel2, todo), mais `restrita: true`. Elas entram na
 * ficha como Item `talento`, contam no custo de pontos de poder como
 * qualquer aptidão (LB p. 20, 56) e têm os pré-requisitos validados
 * como AVISO, nunca bloqueio — igual às aptidões de combate.
 * ========================================================================= */

/** GAS p. 13–15. 7 aptidões restritas do Saika Ikki. */
export const APTIDOES_SAIKA_IKKI = [
  { id: "disparosSujos", nome: "Disparos Sujos", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "aptidaoCategoria", id: "especialista", categoria: "Armas de Fogo" }, { tipo: "habilidade", id: "cd", valor: 11 }, { tipo: "atributo", id: "int", valor: 3 }],
    efeito: "Recebe gratuitamente as aptidões de manobra Desarme à Distância e Flechada no Joelho. Ao usá-las, pode causar o dano do disparo em grau 1, caso o disparo seja bem-sucedido.",
    bonus: [], nivel2: { preRequisitos: [{ tipo: "habilidade", id: "cd", valor: 17 }, { tipo: "atributo", id: "int", valor: 7 }], efeito: "Nível 2 (CD 17 e Inteligência 7): pode comprar novamente para evoluir; recebe as evoluções de nível 2 de Desarme à Distância e Flechada no Joelho." },
    todo: "" },
  { id: "recargaPrecisa", nome: "Recarga Precisa", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 9 }, { tipo: "aptidao", id: "usarPolvora" }, { tipo: "aptidao", id: "saqueRapido" }],
    efeito: "Pode Simular 1 Dado (LB p. 251: assume-se 1d8 = 8) ao realizar Recarga Rápida de Pólvora com qualquer Arma de Fogo que possua os atributos mínimos, mesmo em situações de estresse como combate.",
    bonus: [], nivel2: null, todo: "" },
  { id: "gunFu", nome: "Gun Fu", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 11 }, { tipo: "aptidaoCategoria", id: "especialista", categoria: "Armas de Fogo" }, { tipo: "aptidao", id: "guerreiro" }],
    efeito: "Enquanto empunhar Armas de Fogo: pode bloquear com armas de fogo usando precisão de CD no lugar de CC, e a arma não fica Danificada como seria normalmente; pode realizar a manobra Golpear Corpo-a-corpo usando CD no lugar de CC (só aptidões de combate/manobra que possam beneficiar armas; dano igual ao da arma de fogo, com dano de arma reduzido em −2); caso alguém tente ataque com CD em alcance corpo-a-corpo contra ele, pode realizar Bloqueio com CD contra o teste de ataque — se vencer, a mira do alvo é desviada e ele não acerta ninguém; caso tente disparar com alguém à distância corpo-a-corpo dificultando, pode fazer teste de Prestidigitação, Dif CC +3 do inimigo de maior precisão em alcance corpo-a-corpo, para não sofrer as penalidades de combate próximo — se falhar, o oponente desviou sua mira e ele não acerta ninguém.",
    bonus: [], nivel2: null, todo: "" },
  { id: "miraVital", nome: "Mira Vital", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "atributo", id: "des", valor: 12 }, { tipo: "aptidao", id: "miraApurada" }],
    efeito: "Ao usar os benefícios de Mira Apurada e sem as manobras Desarme à Distância ou Flechada no Joelho, o disparo recebe +0,5 Grau de Dano.",
    bonus: [], nivel2: null, todo: "" },
  { id: "armamentoPesado", nome: "Armamento Pesado", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "pericia", id: "mecanismos", valor: 12 }, { tipo: "aptidaoCategoria", id: "especialista", categoria: "Armas de Fogo" }],
    efeito: "Após 8 horas de trabalho modificando suas armas de fogo: as armas recebem +1 de Dano de Arma, mas apenas o usuário tem proficiência para usá-las; outra pessoa que tente usá-las recebe −3 de penalidade para disparar.",
    bonus: [], nivel2: null, todo: "" },
  { id: "alcanceEstendido", nome: "Alcance Estendido", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "atributo", id: "per", valor: 12 }, { tipo: "aptidao", id: "tiroLongo" }],
    efeito: "Armas de Fogo recebem +10 m de Alcance (valor não aumentado por Tiro Longo).",
    bonus: [], nivel2: null, todo: "" },
  { id: "atiradorAgil", nome: "Atirador Ágil", fonte: "GAS p. 13–15", gratuita: false, revisao: false, restrita: true,
    preRequisitos: [{ tipo: "atributo", id: "agi", valor: 12 }, { tipo: "aptidao", id: "retiradaRapida" }],
    efeito: "Enquanto empunhar Arma de Fogo, pode utilizar Retirada Rápida usando apenas a ação de movimento, mantendo sua ação parcial.",
    bonus: [], nivel2: null, todo: "" }
];

/** LB p. 56–83. Deslocamento com Velocista: dobra a Agilidade (sem armadura ou armadura leve). 10 + Agi. Ex.: Agi 3 → 13 m (Sasuke, LB p. 21–24). */
export function deslocamentoVelocista(agi) { return 10 + inteiroEntre(agi, 0, 99); }

/** LB p. 56–83. Dano de arma do Punho de Ferro desarmado: 1; For 8 → 2; For 10 → 3; For 12 → 4 (máximo). */
export function punhoDeFerroDanoArma(forca) {
  const f = inteiroEntre(forca, 0, 999); // onda 208
  if (f >= 12) return 4;
  if (f >= 10) return 3;
  if (f >= 8) return 2;
  return 1;
}

/** LB p. 56–83. Dano Extra: +1 de dano base; +1 a cada 2 níveis de CC ou CD acima de 18. */
export function danoExtraBonus(combate) {
  const c = inteiroEntre(combate, 0, 999);
  if (c < 18) return 0;
  return 1 + Math.floor((c - 18) / 2);
}

/**
 * v2.78.0 — Deslocamento base com Velocista (LB p. 58–60): sem
 * armadura ou com armadura leve, dobra a Agilidade p/ o
 * deslocamento (10 + Agi; Agi 3 → 13 m); acelerado/super
 * acelerado, +10 m em vez de dobrar. Armadura pesada anula.
 * `agi` é a Agilidade já efetiva p/ deslocamento (Hachimon já
 * dobrou — aí `acelerado` só soma os +10, sem dobrar de novo).
 * Tamanho/Resiliência somam depois, no derivado.
 */
export function deslocamentoComVelocista(arg = {}) {
  const agi = lerSeguro(arg, "agi") ?? 0; // onda 238
  const velocista = lerSeguro(arg, "velocista") ?? false;
  const acelerado = lerSeguro(arg, "acelerado") ?? false;
  const armaduraPesada = lerSeguro(arg, "armaduraPesada") ?? false;
  const a = inteiroEntre(agi, 0, 999);
  const base = 10 + Math.ceil(a / 2);
  if (!ligadoOu(velocista) || ligadoOu(armaduraPesada)) return base;
  return ligadoOu(acelerado) ? base + 10 : 10 + a;
}

/**
 * v2.78.0 — Dano Extra aplicado ao ataque (LB p. 58–60): só na
 * categoria escolhida (ou desarmado) e só ataques com dano de
 * arma — quem chama garante isso (sem poder/manobra especial).
 * `automatico` (Dano Extra Automático, GAS p. 88–89) vale p/
 * qualquer categoria. Combate é o CC ou CD do ataque.
 */
export function danoExtraParaAtaque(arg = {}) {
  const escolhas = lerSeguro(arg, "escolhas") ?? []; // onda 238
  const categoria = lerSeguro(arg, "categoria") ?? null;
  const armaNome = lerSeguro(arg, "armaNome") ?? null;
  const combate = lerSeguro(arg, "combate") ?? 0;
  const automatico = lerSeguro(arg, "automatico") ?? false;
  const bonus = danoExtraBonus(combate); // onda 193: [20]/hex não cunha (finitoOu dentro)
  if (!bonus) return 0;
  if (ligadoOu(automatico)) return bonus; // onda 193: "false" não liga
  const norm = (t) => textoOu(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 193
  const escolhidas = new Set(listaSegura(escolhas).map(norm)); // onda 238
  if (!escolhidas.size) return 0;
  const cat = norm(categoria);
  const catArma = norm(armaNome ? (armaTabelaPorNome(armaNome)?.categoria ?? categoria) : categoria);
  const mapa = { leve: "leves", mediana: "medianas", longa: "longas", pesada: "pesadas",
    disparo: "disparo", arremesso: "arremesso", explosivo: "especiais" };
  if (cat === "desarmado" && escolhidas.has("desarmado")) return bonus;
  if (mapa[catArma] && escolhidas.has(mapa[catArma])) return bonus;
  // v3.65.0 (Onda 56): categoria é nome inteiro — substring
  // ("Não fogo") não ganha o bônus; nomes do livro seguem.
  if (["fogo", "arma de fogo", "armas de fogo"].includes(cat)
    && escolhidas.has("armasfogo")) return bonus;
  if (["natural", "naturais", "arma natural", "armas naturais"].includes(cat)
    && escolhidas.has("naturais")) return bonus;
  if (["especial", "especiais", "arma especial", "armas especiais"].includes(cat)
    && escolhidas.has("especiais")) return bonus;
  return 0;
}

/** LB p. 56–83. Ataques oportunos por rodada: 1 normal; com Oportunista, + metade da Agilidade (p/ baixo). Ex.: Agi 5 → 3. */
export function ataquesOportunos(agi, temOportunista) {
  return ligadoOu(temOportunista) ? 1 + Math.floor(inteiroEntre(agi, 0, 99) / 2) : 1;
}

/** GAS p. 23 (revisão). Atirador (GAS p. 23): arcos +2 de dano; arremesso +3 de dano. */
export function atiradorBonus(tipo) {
  if (tipo === "arcos") return 2;
  if (tipo === "arremesso") return 3;
  return 0;
}

/** v2.43.0 — Atirador (LB p. 58–60; GAS p. 23 revisão): a escolha
 * gravada na aptidão ("Arcos" × "Arremesso") casa com o tipo da arma.
 * Arco = nome contém "arco" (Arco Curto, Arco Composto/Longo);
 * arremesso simples = categoria Arremesso e classe Simples. Sem
 * escolha registrada, 0 — o livro manda escolher (aviso, não chute). */
export function bonusAtirador(escolhas, arg = {}) {
  const nome = lerSeguro(arg, "nome") ?? ""; // onda 238
  const categoria = lerSeguro(arg, "categoria") ?? "";
  const classe = lerSeguro(arg, "classe") ?? "";
  const esc = (Array.isArray(escolhas) ? escolhas : []).map((c) => textoTrim(c).toLowerCase());
  const n = textoOu(nome).toLowerCase();
  // v3.66.0 (Onda 57): arco é palavra inicial — substring
  // ("Barco"/"Não arco") não ganha o bônus; tabela segue.
  if (esc.includes("arcos") && /^arcos?\b/.test(n.trim()))
    return atiradorBonus("arcos");
  if (esc.includes("arremesso") && categoria === "Arremesso" && classe === "Simples") return atiradorBonus("arremesso");
  return 0;
}

/** v3.58.0 (Onda 49) — Arma dupla/par da Tabela (danoTexto "+X/+Y",
 * LB p. 128–139): o id manda via armaTabelaDoItem; "(d)" no nome só
 * legado/manual sem nenhum id (kunai chamada "Faca (d)" não é dupla). */
export function ehArmaDupla(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  if (/\+\d+\s*\/\s*\+\d+/.test(armaTabelaDoItem(item)?.danoTexto ?? "")) return true;
  const semId = !textoTrim(item?.system?.armaId)
    && !textoTrim(item?.system?.snsId)
    && !textoTrim(item?.system?.equipamentoId);
  // v3.73.0 (Onda 64): "(d)" legado só como sufixo — no meio do
  // nome ("Faca (d) de madeira") não marca arma dupla.
  return semId && /\(d\)\s*$/i.test(textoTrim(item?.name));
}

/** v2.43.0 — Bloqueio Ambidestro (LB p. 58–60): +1 no Bloqueio com duas armas ou uma arma dupla. */
export function bonusBloqueioAmbidestro(tem, { armasEquipadas = 0, armaDupla = false } = {}) {
  return ligadoOu(tem) && (finitoOu(armasEquipadas) >= 2 || ligadoOu(armaDupla)) ? 1 : 0; // onda 193
}

/** v2.43.0 — Corpo Esguio (GAS p. 25): +2 para sair de agarrado/algemas/cordas. */
export function bonusCorpoEsguio(tem) { return ligadoOu(tem) ? 2 : 0; } // onda 193

/** v2.43.0 — Mira Apurada (LB p. 58–60): +1 de CD contra o alvo mirado na mesma rodada. */
export function bonusMiraApurada(tem, mirado) { return ligadoOu(tem) && ligadoOu(mirado) ? 1 : 0; } // onda 193

/** v2.43.0 — Ação do Fintar: Movimento com Ponto Cego (LB p. 58–60), senão Padrão (LB p. 263). */
export function acaoFintar(temPontoCego) { return ligadoOu(temPontoCego) ? "Movimento" : "Padrão"; } // onda 193

/** GAS p. 25 (revisão). Crítico Aprimorado (GAS p. 25): crítico com 1 ponto a menos (ex.: margem 14 → 13). */
export function criticoAprimoradoMargem(margem) { return inteiroEntre(margem, 0, 99, 15) - 1; } // onda 208

/* --- v1.2.0 — Armas de Fogo (GAS p. 56–58) e Saika Ikki (GAS p. 13–15) --- */

/** Arma de fogo do catálogo por id (ou null). */
export function armaFogoPorId(id) { return ARMAS_DE_FOGO.find((a) => a.id === id) ?? null; }

/** Arma de fogo do catálogo por nome (insensível a maiúsculas). */
export function armaFogoPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return ARMAS_DE_FOGO.find((a) => a.nome.toLowerCase() === n) ?? null;
}

/** v3.44.0 (Onda 35) — arma de fogo do item: id manda (id de outra
 * origem não vira arma do catálogo pelo nome); nome só legado/manual. */
export function armaFogoDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const id = textoTrim(item?.system?.armaFogoId);
  return id ? armaFogoPorId(id) : armaFogoPorNome(item?.name ?? "");
}

/**
 * Alcance efetivo de uma arma de fogo (GAS p. 57–58): base + porDes × Des.
 * Alcance Estendido (GAS p. 13–15): +10 m — e Tiro Longo NÃO aumenta
 * esse valor. Sem Alcance Estendido, Tiro Longo dobra o alcance
 * (GAS p. 29: dobra a distância de acerto de qualquer arma de disparo).
 */
export function alcanceArmaFogo(arma, des, opts = {}) {
  opts = opts && typeof opts === "object" ? opts : {};
  const base = inteiroEntre(arma?.alcanceBase, 0, 9999, 0)
    + inteiroEntre(arma?.alcancePorDes, 0, 99, 0) * inteiroEntre(des, 0, 99, 0);
  // +10 não é aumentado pela dobra: soma depois (GAS p.13-15,29).
  return (opts.tiroLongo ? base * 2 : base) + (opts.alcanceEstendido ? 10 : 0);
}

/**
 * Dano de arma de uma arma de fogo (GAS p. 57–58). Bacamarte: alvo a
 * no máximo 10 m (alcanceBonus) recebe +1 de dano de arma, que aumenta
 * para +2 com Destreza 12. Armamento Pesado (GAS p. 13–15): arma
 * modificada após 8 h de trabalho recebe +1 de Dano de Arma.
 * `distancia` null = distância desconhecida — sem o bônus de curto alcance.
 */
export function danoArmaFogo(arma, des, distancia = null, opts = {}) {
  opts = opts && typeof opts === "object" ? opts : {};
  if (!arma || typeof arma !== "object") return 0;
  let dano = inteiroEntre(arma?.danoArma, 0, 999, 0);
  const alcanceBonus = inteiroEntre(arma?.alcanceBonus, 0, 9999, 0);
  const dist = distancia === null ? null : Number(distancia);
  const bonusCurto = alcanceBonus > 0 && dist !== null
    && Number.isFinite(dist) && dist >= 0 && dist <= alcanceBonus;
  if (bonusCurto) dano += inteiroEntre(des, 0, 99, 0) >= 12
    ? inteiroEntre(arma.danoCurtoDes12, 0, 999, 0)
    : inteiroEntre(arma.danoCurto, 0, 999, 0);
  if (opts.modificada) dano += 1;
  return dano;
}

/** Mira Vital (GAS p. 13–15): +0,5 Grau de Dano — Dano Final = base × (grau + 0,5). */
export function miraVitalDanoFinal(danoBase, grau) { return finitoOu(danoBase) * (finitoOu(grau) + 0.5); }

/**
 * Falha de Pólvora (GAS p. 56–57): a arma fica Danificada; se já
 * estava danificada e sofre outra Falha de Pólvora, é destruída
 * permanentemente. Retorna true quando a falha DESTRÓI a arma.
 */
export function falhaPolvoraDestroi(danificada) { return ligadoOu(danificada); } // onda 193: "false" não destrói

/**
 * Texto legível de um pré-requisito estruturado (ficha, item, compêndio).
 * Nomes de atributos/perícias/habilidades vêm das tabelas do config.
 */
export function textoPreRequisito(reqBruto, profundidade = 0) {
  // Onda 229: getter no req fecha como ilegível, sem lançar.
  const req = reqBruto && typeof reqBruto === "object" ? {
    tipo: lerSeguro(reqBruto, "tipo"), id: lerSeguro(reqBruto, "id"),
    valor: lerSeguro(reqBruto, "valor"), categoria: lerSeguro(reqBruto, "categoria"),
    texto: lerSeguro(reqBruto, "texto"),
    opcoes: (() => { const o = lerSeguro(reqBruto, "opcoes"); // onda 244: uma leitura
      return Array.isArray(o) ? listaSegura(o) : o; })() } : reqBruto;
  const prof = Math.floor(finitoOu(profundidade, 0)); // onda 244: Symbol lançava
  if (!req || prof > 20) return ""; // onda 199: "ou" autorreferente
  switch (req.tipo) {
    case "atributo": {
      const a = ATRIBUTOS.find((x) => x.id === req.id);
      return `${a?.nome ?? (textoTrim(req.id) || "?")} ${finitoOu(req.valor, "?")}`;
    }
    case "pericia": {
      const p = PERICIAS.find((x) => x.id === req.id);
      return `${p?.nome ?? (textoTrim(req.id) || "?")} ${finitoOu(req.valor, "?")}`;
    }
    case "habilidade": {
      const h = HABILIDADES_COMBATE.find((x) => x.id === req.id);
      return `${h?.nome ?? h?.abrev ?? (textoTrim(req.id) || "?")} ${finitoOu(req.valor, "?")}`;
    }
    case "aptidao": {
      const ap = aptidaoPorId(req.id);
      return ap?.nome ?? (textoTrim(req.id) || "?");
    }
    case "aptidaoCategoria": {
      const ap = aptidaoPorId(req.id);
      return `${ap?.nome ?? (textoTrim(req.id) || "?")}: ${textoTrim(req.categoria)}`;
    }
    case "poder": {
      const p = poderComumPorId(req.id) ?? hijutsuPorId(req.id);
      return `${p?.nome ?? (textoTrim(req.id) || "?")} ${finitoOu(req.valor, "?")}`;
    }
    case "iniciativa": return `Iniciativa ${finitoOu(req.valor, "?")}`;
    case "ou": return (Array.isArray(req.opcoes) ? req.opcoes : [])
      .map((o) => textoPreRequisito(o, prof + 1)).filter(Boolean).join(" ou ")
      || "pré-requisito alternativo";
    case "manual": return textoTrim(req.texto); // onda 160
    // Onda 100: tipo desconhecido não some do aviso.
    default: return textoTrim(req.texto) || `pré-requisito (${textoTrim(req.tipo) || "?"})`;
  }
}

/** Texto legível da lista de pré-requisitos (vazios = "—"). */
export function textoPreRequisitos(lista) {
  if (!Array.isArray(lista)) return ""; // onda 160
  return listaSegura(lista).map((r) => textoPreRequisito(r)).filter(Boolean).join("; "); // onda 229
}

/**
 * Checa UM pré-requisito estruturado contra o contexto do personagem.
 * ctx: { atributos:{id:valor}, pericias:{id:valor}, habilidades:{id:valor},
 *        iniciativa:number, aptidoes:[{id, categoria}] }.
 * Retorna {ok, manual} — manual=true quando não dá para validar sozinho
 * (o jogador/mestre confirma); nesses casos ok=true e a validação avisa.
 */
export function checarPreRequisito(reqBruto, ctxBruto, profundidade = 0) {
  // Onda 229: getter em req/ctx/entrada fecha (manual/não cumpre).
  const req = reqBruto && typeof reqBruto === "object" ? {
    tipo: lerSeguro(reqBruto, "tipo"), id: lerSeguro(reqBruto, "id"),
    valor: lerSeguro(reqBruto, "valor"), categoria: lerSeguro(reqBruto, "categoria"),
    opcoes: (() => { const o = lerSeguro(reqBruto, "opcoes"); // onda 244: uma leitura
      return Array.isArray(o) ? listaSegura(o) : o; })() } : reqBruto;
  if (!req) return { ok: true, manual: false };
  const prof = Math.floor(finitoOu(profundidade, 0)); // onda 244: Symbol lançava
  if (prof > 20) return { ok: true, manual: true }; // onda 199: "ou" autorreferente/profundo
  const ctx = ctxBruto && typeof ctxBruto === "object" ? ctxBruto : {};
  const aptBrutas = lerSeguro(ctx, "aptidoes");
  const aptidoesCtx = (Array.isArray(aptBrutas) ? listaSegura(aptBrutas) : [])
    .map((a) => ({ id: lerSeguro(a, "id"), categoria: lerSeguro(a, "categoria"),
      escolhaNome: lerSeguro(a, "escolhaNome") }));
  // Onda 121: número inteiro dos dois lados — string não concatena
  // nem compara como texto, fracionário faz floor, req sem valor
  // numérico é manual (confirmar), nunca cumprido/recusado calado.
  const num = (v) => Math.floor(finitoOu(v, 0));
  // Onda 142: valor do req só número/string numérica positiva —
  // [8]/true/0/negativo cumpriam calado (Number([8])=8).
  const reqValor = finitoOu(req.valor, NaN);
  // Onda 160: exigido fracionário não rebaixa (8,9 exige 9 — o
  // valor do personagem é inteiro e faz floor, o exigido faz ceil).
  const numerico = (atual) => Number.isFinite(reqValor) && reqValor > 0
    ? { ok: num(atual) >= Math.ceil(reqValor), manual: false }
    : { ok: true, manual: true };
  // Onda 160: id fora do catálogo é pré-requisito desconhecido =
  // manual; contexto forjado com o mesmo id não cumpre calado.
  const conhecido = (lista) => lista.some((x) => x.id === req.id);
  switch (req.tipo) {
    case "atributo": return conhecido(ATRIBUTOS)
      ? numerico(lerSeguro(lerSeguro(ctx, "atributos"), req.id)) : { ok: true, manual: true };
    case "pericia": return conhecido(PERICIAS)
      ? numerico(lerSeguro(lerSeguro(ctx, "pericias"), req.id)) : { ok: true, manual: true };
    case "habilidade": return conhecido(HABILIDADES_COMBATE)
      ? numerico(lerSeguro(lerSeguro(ctx, "habilidades"), req.id)) : { ok: true, manual: true };
    case "aptidao": {
      // Onda 142: sem id não há o que conferir — manual, nunca
      // cumprido por item também sem id. Onda 160: idem id
      // desconhecido do catálogo.
      if (!aptidaoIdConhecido(req.id)) return { ok: true, manual: true };
      return { ok: aptidoesCtx.some((a) => a?.id === req.id), manual: false };
    }
    case "aptidaoCategoria": {
      if (!aptidaoIdConhecido(req.id) || !textoTrim(req.categoria))
        return { ok: true, manual: true }; // onda 160
      // v3.69.0 (Onda 60): valor inteiro manda — substring ("Não
      // Armas de Fogo") e alvo vazio não cumprem; prefixo digitado
      // ("Especialista: X") segue.
      const alvo = textoTrim(req.categoria).toLowerCase();
      const casa = (v) => {
        const s = textoTrim(v).toLowerCase();
        return !!alvo && (s === alvo || s.endsWith(`: ${alvo}`));
      };
      return { ok: aptidoesCtx.some((a) => a?.id === req.id
        && (casa(a.categoria) || casa(a.escolhaNome))), manual: false };
    }
    case "poder": return (poderComumPorId(req.id) || hijutsuPorId(req.id))
      ? numerico(lerSeguro(lerSeguro(ctx, "poderes"), req.id)) : { ok: true, manual: true };
    case "iniciativa": return numerico(lerSeguro(ctx, "iniciativa"));
    case "ou": {
      const res = (Array.isArray(req.opcoes) ? req.opcoes : [])
        .map((o) => checarPreRequisito(o, ctx, prof + 1));
      // Onda 142: manual só some se alguma opção cumpre de verdade;
      // cumprido só pela manual continua a confirmar.
      return { ok: res.some((r) => r.ok),
        manual: !res.some((r) => r.ok && !r.manual) };
    }
    case "manual": return { ok: true, manual: true };
    // Onda 100: tipo desconhecido = a confirmar (manual), nunca
    // cumprido calado — catálogo só usa os tipos acima.
    default: return { ok: true, manual: true };
  }
}

/**
 * v2.9.0 — Guerreiro (GAS p. 27, revisão * do LB p. 58–60): o
 * pré-requisito depende da categoria escolhida no item: Leves → For ou Des 8; Medianas, Longas ou
 * Pesadas → For ou Des 10. Categoria vazia/não reconhecida → null
 * (o mestre confirma). O pré-requisito estruturado da entrada
 * (o "ou" de 8) é o piso; esta função é a checagem por categoria,
 * usada em `validarAptidoes` (documents.mjs).
 * @param {string} categoria
 * @returns {number|null} valor mínimo exigido de For ou Des.
 */
export function preRequisitoGuerreiro(categoria) {
  // v3.63.0 (Onda 54): nome inteiro — substring ("Não leve",
  // "Leveza") não baixa o pré-requisito (GAS p. 27).
  const c = textoTrim(categoria).toLowerCase();
  if (["leve", "leves"].includes(c)) return 8;
  if (["mediana", "medianas", "longa", "longas", "pesada", "pesadas"]
    .includes(c)) return 10;
  return null;
}

/** Aptidão do catálogo por id (ou null) — combate, restrita Saika Ikki (v1.2.0), restrita Kugutsu (v1.7.0), restrita Samurai/selos (v2.5.0) ou Tensai/Genialidade (v2.49.0, arrastável no compêndio). */
let _indiceAptidaoPorId = null;
export function aptidaoPorId(id) {
  // Onda 112 — índice preguiçoso na mesma ordem das listas (a
  // primeira ocorrência vence, como o find encadeado): antes 7
  // varreduras (161 entradas) por leitura.
  if (!_indiceAptidaoPorId) {
    _indiceAptidaoPorId = new Map();
    for (const lista of [APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, APTIDOES_KUGUTSU,
      APTIDOES_SAMURAI, APTIDOES_SELOS_SAMURAI, GENIALIDADE_APTIDOES, APTIDOES_COMPLETAS])
      for (const a of lista)
        if (!_indiceAptidaoPorId.has(a.id)) _indiceAptidaoPorId.set(a.id, a);
  }
  return _indiceAptidaoPorId.get(id) ?? null;
}

/** Aptidão do catálogo por nome (insensível a maiúsculas — p/ itens criados à mão). */
let _indiceAptidaoPorNome = null;
export function aptidaoPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  if (!_indiceAptidaoPorNome) {
    _indiceAptidaoPorNome = new Map();
    for (const lista of [APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, APTIDOES_KUGUTSU,
      APTIDOES_SAMURAI, APTIDOES_SELOS_SAMURAI, GENIALIDADE_APTIDOES, APTIDOES_COMPLETAS])
      for (const a of lista) if (!_indiceAptidaoPorNome.has(a.nome.toLowerCase()))
        _indiceAptidaoPorNome.set(a.nome.toLowerCase(), a);
  }
  return _indiceAptidaoPorNome.get(n) ?? null;
}

/**
 * v2.50.0 — Bônus numérico fechado lido do catálogo num lugar só
 * (campo `bonus` da entrada): valor do bônus `tipo` da aptidão
 * `id`, ou 0. Fluxos especiais (gate/uso/modo) continuam código
 * por id; o número não fica duplicado em documents.mjs.
 */
export function bonusCatalogoAptidao(id, tipo) {
  const entrada = aptidaoPorId(id);
  const bonus = (entrada?.bonus ?? []).find((b) => b.tipo === tipo);
  return typeof bonus?.valor === "number" ? bonus.valor : 0;
}

/* --- v2.46.0 — Incremento 1 da pesquisa de aptidões: identidade + custo.
 * Identidade é SÓ o `aptidaoId` do item talento: renomear não desliga
 * automação. Nome só serve na migração/criação (preencher o id uma vez
 * em item antigo/criado à mão) e como legado transitório enquanto o id
 * está vazio. Item com id presente e desconhecido NÃO casa pelo nome —
 * vira aviso (validarAptidoes), nunca automação silenciosa errada. */

/** Entradas separadas "X Nível 2" do catálogo = evolução da base. */
export const APTIDOES_EVOLUCAO_SEPARADA = Object.freeze({ // onda 199
  diligenteNv2: Object.freeze({ base: "diligente", nivel: 2 }),
  oportunistaNv2: Object.freeze({ base: "oportunista", nivel: 2 }),
  tiroPrecisoNv2: Object.freeze({ base: "tiroPreciso", nivel: 2 })
});

/** Id de identidade do item talento ("" = sem identidade gravada). */
export function idAptidaoItem(item) {
  return textoTrim(lerSeguro(lerSeguro(item, "system"), "aptidaoId")); // ondas 160/229
}

/** Detalhe do catálogo do item: id presente manda; nome só legado sem id. */
export function detalheAptidaoItem(item) {
  const id = idAptidaoItem(item);
  return id ? aptidaoPorId(id) : aptidaoPorNome(lerSeguro(item, "name")); // onda 229
}

// v3.12.0 (CON-20) — hífen/pontuação não são identidade: "Juuinka
// Ichi" e "Juuinka - Ichi" são o mesmo legado (um id só).
const _normNomeEfeito = (s) => textoOu(s).normalize("NFD") // onda 160
  .replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/^nv\s*\d+\s*[—-]\s*/, "")
  .replace(/[^a-z0-9]+/g, " ").trim();

/** Efeito restrito de clã/hijutsu pelo nome (só migração/legado). */
let _indiceEfeitoRestritoPorNome = null;
export function efeitoRestritoPorNome(nome) {
  const n = _normNomeEfeito(nome);
  if (!n) return null;
  if (!_indiceEfeitoRestritoPorNome) {
    _indiceEfeitoRestritoPorNome = new Map();
    for (const fonte of [EFEITOS_HIJUTSU, EFEITOS_CLA])
      for (const lista of Object.values(fonte ?? {}))
        for (const e of lista ?? []) {
          const k = _normNomeEfeito(e.nome);
          if (k && !_indiceEfeitoRestritoPorNome.has(k)) _indiceEfeitoRestritoPorNome.set(k, e);
        }
  }
  return _indiceEfeitoRestritoPorNome.get(n) ?? null;
}

/** Id conhecido? Catálogos base/restritos ou efeito de clã/hijutsu. */
let _idsEfeitoRestrito = null;
export function aptidaoIdConhecido(id) {
  const v = textoTrim(id); // onda 160: [id] não é conhecido
  if (!v) return false;
  if (aptidaoPorId(v)) return true;
  // Onda 112 — conjunto preguiçoso: antes varria todos os efeitos
  // de hijutsu/clã a cada miss.
  if (!_idsEfeitoRestrito) {
    _idsEfeitoRestrito = new Set();
    for (const fonte of [EFEITOS_HIJUTSU, EFEITOS_CLA])
      for (const lista of Object.values(fonte ?? {}))
        for (const x of lista ?? []) _idsEfeitoRestrito.add(x.id);
  }
  return _idsEfeitoRestrito.has(v);
}

/**
 * Id para gravar na migração/criação de item talento sem identidade:
 * casa o nome uma única vez (catálogo base ou efeito restrito).
 * null = já tem id, não é talento ou nome desconhecido (aptidão livre
 * do mestre — fica sem id, sem automação, sem apagar nada).
 */
export function idAptidaoParaMigracao(item) {
  if (!item || lerSeguro(item, "type") !== "talento" || idAptidaoItem(item)) return null; // onda 229
  const nome = lerSeguro(item, "name");
  return aptidaoPorNome(nome)?.id ?? efeitoRestritoPorNome(nome)?.id ?? null;
}

// Onda 142: nível array/bool é lixo (=1) — Math.trunc([3])=3
// cobrava 3 unidades de PP por item forjado/importado.
const _nivelItem = (item) => Math.min(3, Math.max(1,
  Math.floor(finitoOu(lerSeguro(lerSeguro(item, "system"), "nivel"), 1)))); // onda 229

/**
 * Nível efetivo da aptidão `id` nos itens talento (0 = não possui).
 * Só identidade: item sem id conta pelo nome legado (pré-migração);
 * item com id conta só pelo id. Entrada separada "Nv2" e base com
 * nivel 2 são a mesma evolução — vale o maior, sem somar.
 */
const CONCESSOES_FIXAS = { duroDeMatar: ["vontadeDoFogo", "armaduraOssea"],
  punhoDeFerro: ["rakanken"], corpoEsguio: ["manipulacaoFisica"] };
export function nivelEfetivoAptidao(itens, id) {
  let nivel = 0;
  const evolucao = Object.hasOwn(APTIDOES_EVOLUCAO_SEPARADA, textoOu(id)) // onda 164: [id] não cunha evolução
    ? APTIDOES_EVOLUCAO_SEPARADA[textoOu(id)] : null;
  for (const item of itensCriacaoSeguros(itens)) { // onda 229
    if (item?.type !== "talento") continue;
    const itemId = idAptidaoItem(item) || aptidaoPorNome(item.name)?.id || efeitoRestritoPorNome(item.name)?.id || "";
    if (itemId === id) nivel = Math.max(nivel, _nivelItem(item));
    else if ((CONCESSOES_FIXAS[id] ?? []).includes(itemId)) nivel = Math.max(nivel, 1);
    else if (itemId === "mestreDeManobras"
      && item.system?.escolha?.tipo === "aptidoesManobra"
      && [item.system.escolha.valor, item.system.escolha.valor2].includes(id)
      && item.system.escolha.valor !== item.system.escolha.valor2)
      nivel = Math.max(nivel, 1); // H2 p.23-24; só armado é gate de uso/HUD
    else if (Object.hasOwn(APTIDOES_EVOLUCAO_SEPARADA, itemId)
      && APTIDOES_EVOLUCAO_SEPARADA[itemId]?.base === id) {
      nivel = Math.max(nivel, APTIDOES_EVOLUCAO_SEPARADA[itemId].nivel);
    } else if (evolucao && itemId === evolucao.base && _nivelItem(item) >= evolucao.nivel) {
      nivel = Math.max(nivel, evolucao.nivel);
    }
  }
  return nivel;
}

/** Possui a aptidão `id`? (identidade, com evolução separada valendo) */
export function temAptidaoId(itens, id) {
  return nivelEfetivoAptidao(itens, id) > 0;
}

/**
 * v3.12.0 (CON-20) — Possui talento/restrita por ID (um ou vários),
 * com fallback legado só p/ item SEM id: nome resolve pelo catálogo
 * (aptidão/efeito restrito) ou casa `nomeLegado` normalizado (ex.:
 * "Shikigami no Mai" → shikigamiNoMaiNivel1/2, cujo nome de catálogo
 * é mais longo). Item com id presente casa só pelo id — renomear não
 * liga nem desliga. Substitui a busca por nome onde há id.
 */
export function temTalentoId(itens, ids, nomeLegado = null) {
  const alvo = new Set(listaSegura(Array.isArray(ids) ? ids : [ids]).filter(Boolean)); // onda 229
  if (!alvo.size) return false;
  const legado = nomeLegado ? _normNomeEfeito(nomeLegado) : "";
  return itensCriacaoSeguros(itens).some((item) => {
    if (item?.type !== "talento") return false;
    const id = idAptidaoItem(item);
    if (id) return alvo.has(id);
    const resolvido = aptidaoPorNome(item.name)?.id
      ?? efeitoRestritoPorNome(item.name)?.id ?? null;
    return (resolvido && alvo.has(resolvido))
      || (!!legado && _normNomeEfeito(item.name) === legado);
  });
}

/**
 * Custo interno em PP das aptidões (LB p. 20, 56; Ricardo: sempre 2,
 * evolução +2): conta UNIDADES = níveis. Subir `nivel` cobra +2 por
 * nível; base + entrada separada "Nv2" = 2 unidades (a evolução uma
 * vez só, sem dupla cobrança mesmo se as duas representações
 * coexistirem). Gratuitas: conta pelo total — as 3 primeiras unidades
 * (decisão padrão da pesquisa; TODO decisão Ricardo: mestre marcar
 * quais são as 3 no Editar da aba, sem custo na ficha da aptidão).
 * @returns {{total:number, unidades:number, itens:number,
 *   gratuitas:number, pagas:number, custo:number}}
 */
export function custoAptidoesPPDeItens(itens, fonteSenjutsu) {
  let talentos = itensCriacaoSeguros(itens).filter((i) => i?.type === "talento"
    && !(fonteSenjutsuMesa(fonteSenjutsu) === "lb" && nivelSenjutsuGASItem(i) > 0)); // onda 229
  // Linha evolutiva GAS: Nv1+Nv2+Nv3 são 3 unidades, não 1+2+3.
  const senjutsuGAS = talentos.filter((i) => nivelSenjutsuGASItem(i) > 0);
  if (senjutsuGAS.length > 1) {
    const maior = senjutsuGAS.reduce((a, b) => nivelSenjutsuGASItem(b) > nivelSenjutsuGASItem(a) ? b : a);
    talentos = talentos.filter((i) => nivelSenjutsuGASItem(i) === 0 || i === maior);
  }
  const idDe = (item) => idAptidaoItem(item) || aptidaoPorNome(item.name)?.id || "";
  let unidades = 0;
  const contados = new Set();
  for (const [nv2Id, { base, nivel }] of Object.entries(APTIDOES_EVOLUCAO_SEPARADA)) {
    const bases = talentos.filter((i) => idDe(i) === base);
    const nv2s = talentos.filter((i) => idDe(i) === nv2Id);
    if (!bases.length && !nv2s.length) continue;
    bases.concat(nv2s).forEach((i) => contados.add(i));
    const principal = Math.max(
      bases.length ? Math.max(...bases.map(_nivelItem)) : 0,
      (bases.length ? 1 : 0) + (nv2s.length ? 1 : 0),
      nv2s.length ? nivel : 0);
    const extras = bases.slice(1).reduce((s, i) => s + _nivelItem(i), 0)
      + Math.max(0, nv2s.length - 1);
    unidades += principal + extras;
  }
  for (const item of talentos) {
    if (!contados.has(item)) unidades += _nivelItem(item);
  }
  const gratuitas = Math.min(3, unidades);
  const pagas = Math.max(0, unidades - 3);
  return { total: unidades, unidades, itens: talentos.length, gratuitas, pagas, custo: pagas * 2 };
}


/* --- v2.47.0 — Incremento 2: escolha estruturada da aptidão.
 * A escolha vive no item como `system.escolha = {tipo, valor}` (valor
 * é ID de opção do catálogo, não texto exibido) e as opções vêm daqui
 * — uma fonte só p/ ficha, migração e automação. Texto legado em
 * `system.categoriaLegada` (ou sufixo do nome nas genéricas) só serve p/
 * migrar uma vez quando casa com opção conhecida; não casando, fica
 * escolha PENDENTE com o texto antigo preservado (nunca apagado, nada
 * inventado) e sem bônus até escolher. Sem página/custo na ficha. */

const _opcao = (valor, nome, sinonimos = []) => ({ valor, nome, sinonimos });
const _CATEGORIAS_ARMA_ESCOLHA = [
  _opcao("desarmado", "Desarmado", ["ataque desarmado", "desarmados"]),
  _opcao("naturais", "Armas Naturais", ["natural", "armas naturais"]),
  _opcao("disparo", "Armas de Disparo", ["disparo", "armas de disparo"]),
  _opcao("arremesso", "Armas de Arremesso", ["arremesso", "armas de arremesso"]),
  _opcao("leves", "Armas Leves", ["leve", "leves", "armas leves"]),
  _opcao("medianas", "Armas Medianas", ["mediana", "medianas", "armas medianas"]),
  _opcao("longas", "Armas Longas", ["longa", "longas", "armas longas"]),
  _opcao("pesadas", "Armas Pesadas", ["pesada", "pesadas", "armas pesadas"]),
  _opcao("especiais", "Armas Especiais", ["especial", "especiais", "armas especiais"]),
  _opcao("armasFogo", "Armas de Fogo", ["armas de fogo", "arma de fogo", "fogo"])
];

/** Definição de escolha por aptidaoId: {tipo, rotulo, opcoes:[{valor,nome,sinonimos}]}. */
export const ESCOLHAS_APTIDAO = {
  // Decisão 28: Especialista Shikotsumyaku (Artesão de Ossos,
  // H1 p.15) — benefício p/ todas as armas de ossos; opção só
  // do Especialista, Dano Extra não consta.
  especialista: { tipo: "categoriaArma", rotulo: "Categoria de arma", opcoes: [
    ..._CATEGORIAS_ARMA_ESCOLHA,
    _opcao("shikotsumyaku", "Shikotsumyaku (armas de ossos)",
      ["shikotsumyaku", "armas de ossos", "arma de osso", "ossos"])
  ] },
  danoExtra: { tipo: "categoriaArma", rotulo: "Categoria de arma", opcoes: _CATEGORIAS_ARMA_ESCOLHA },
  guerreiro: { tipo: "categoriaArma", rotulo: "Categoria de arma", opcoes: [
    _opcao("leve", "Leves", ["leve", "leves", "armas leves"]),
    _opcao("mediana", "Medianas", ["mediana", "medianas", "armas medianas"]),
    _opcao("longa", "Longas", ["longa", "longas", "armas longas"]),
    _opcao("pesada", "Pesadas", ["pesada", "pesadas", "armas pesadas"])
  ] },
  atirador: { tipo: "atirador", rotulo: "Arcos ou arremesso", opcoes: [
    _opcao("arcos", "Arcos", ["arco", "arcos"]),
    _opcao("arremesso", "Armas simples de arremesso", ["arremesso", "armas simples de arremesso", "arremesso simples"])
  ] },
  maestria: { tipo: "poder", rotulo: "Poder ou técnica",
    opcoes: PODERES_COMUNS.map((p) => _opcao(p.id, p.nome.replace(/\s*\(.*?\)\s*$/, ""), [p.nome])) },
  usarArma: { tipo: "arma", rotulo: "Arma", opcoes: [
    ...TABELA_ARMAS.filter((a) => a.classe === "Marcial")
      .map((a) => _opcao(a.id, a.nome.replace(/\s*\(.*?\)\s*$/, ""), [a.nome])),
    // R43 — Armas Especiais H1 (pp.82-92): proficiencia e
    // Usar Arma especifica p/ aquela arma; sem a opcao no
    // seletor, a escolha so existia digitada a mao. Valor =
    // armaId, que o executor ja le (fonte unica do catalogo).
    ...ARMAS_ESPECIAIS_H1.map((a) => _opcao(a.id, a.nome, [a.nome])),
    _opcao("soproDeBolhas", "Soprador de Bolhas", ["soprador de bolhas"]),
    _opcao("bastaoDeYagura", "Bastão de Yagura", ["bastao de yagura"]),
    _opcao("espadas", "Espadas", ["espada", "espadas"])
  ] },
  perito: { tipo: "pericia", rotulo: "Perícia escolhida",
    opcoes: PERICIAS.filter((p) => !p.somenteInvocacao).map((p) => _opcao(p.id, p.nome)) },
  periciaInata: { tipo: "pericia", rotulo: "Perícia escolhida",
    opcoes: PERICIAS.filter((p) => !p.somenteInvocacao).map((p) => _opcao(p.id, p.nome)) },
  resistenciaMaior: { tipo: "atributo", rotulo: "Atributo escolhido",
    opcoes: ATRIBUTOS.map((a) => _opcao(a.id, a.nome, [a.abrev ?? ""])) },
  // v3.20.0 — Sensor Limitado é opção na compra (LB p. 83): a
  // variante escolhida alimenta a fonte única de sentidos
  // (sensores.mjs). Sem escolha (item legado) = Sensor normal.
  sensor: { tipo: "sensorVariante", rotulo: "Variante do Sensor (LB p. 83)", opcoes: [
    _opcao("normal", "Sensor (chakra)", ["sensor", "chakra", "normal"]),
    _opcao("solo", "Sensor Limitado — Detecção pelo Solo", ["solo", "detecção pelo solo", "limitado solo"]),
    _opcao("olfato", "Sensor Limitado — Olfato", ["olfato", "cheiro", "limitado olfato"])
  ] },
  mangekyouSharingan: { tipo: "parMangekyou", rotulo: "Par de técnicas",
    opcoes: PARES_MANGEKYOU.map((p) => _opcao(p.id, p.nome)) },
  eienNoMangekyouSharingan: { tipo: "parMangekyou", rotulo: "Par de técnicas",
    opcoes: PARES_MANGEKYOU.map((p) => _opcao(p.id, p.nome)) },
  // Decisão Ricardo 2026-12-27: escolha de compra gravada na ficha.
  mestreDeManobras: { tipo: "aptidoesManobra", quantidade: 2,
    rotulo: "Aptidões de manobra escolhidas (só armado)",
    opcoes: APTIDOES_COMBATE.filter((a) => a.categoria === "Manobra")
      .map((a) => _opcao(a.id, a.nome)) },
  combatenteSadico: { tipo: "tecnicaSadico",
    rotulo: "Técnica escolhida na compra",
    opcoes: [_opcao("bastiaoInsano", "Bastião Insano"),
      _opcao("avancoOfensivo", "Avanço Ofensivo")] }
};

const _normEscolhaValor = (v) => textoOu(v).normalize("NFD") // onda 193: [categoria] não resolve
  .replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const _CATEGORIAS_LIVRO = new Set(["combate", "manobra", "tecnicas", "shinobi", "gerais", "cla/hijutsu", "restrita"]);

/**
 * Resolve a escolha de um item talento.
 * @param {object} item item talento (documento ou objeto)
 * @param {{parMangekyou?:string}} opts par gravado no ator (Mangekyou:
 *   a fonte continua `system.claHijutsu.parMangekyou` do ator; aqui só
 *   se lê p/ estado/aviso — a escolha estruturada é a mesma definição)
 * @returns {null|{aptidaoId,tipo,rotulo,opcoes,valor,nome,pendente,
 *   origem:"estruturada"|"legado"|"", textoLegado:string}}
 *   null = aptidão sem escolha. pendente = escolhe mas não resolveu.
 */
export function resolverEscolhaAptidao(itemBruto, opcoes = {}) {
  const item = itemCriacaoSeguro(itemBruto); // onda 229
  const parMangekyou = lerSeguro(opcoes, "parMangekyou") ?? "";
  if (!item || item.type !== "talento") return null;
  const aptidaoId = idAptidaoItem(item) || aptidaoPorNome(item.name)?.id
    || efeitoRestritoPorNome(item.name)?.id || "";
  const def = Object.hasOwn(ESCOLHAS_APTIDAO, aptidaoId) ? ESCOLHAS_APTIDAO[aptidaoId] : null;
  if (!def) return null;
  const base = { aptidaoId, tipo: def.tipo, rotulo: def.rotulo, opcoes: def.opcoes, quantidade: def.quantidade ?? 1 };
  const achar = (texto) => {
    const t = _normEscolhaValor(texto);
    if (!t) return null;
    return def.opcoes.find((o) => o.valor === texto
      || _normEscolhaValor(o.nome) === t
      || (o.sinonimos ?? []).some((sin) => _normEscolhaValor(sin) === t)) ?? null;
  };
  // 1) Estruturada no item (Mangekyou: par do ator).
  const gravada = def.tipo === "parMangekyou"
    ? { tipo: def.tipo, valor: parMangekyou }
    : (item.system?.escolha ?? {});
  if (gravada.valor && (!gravada.tipo || gravada.tipo === def.tipo)) {
    const escolhidas = [...new Set([gravada.valor, gravada.valor2]
      .map((v) => def.opcoes.find((o) => o.valor === v) ?? null)
      .filter(Boolean).map((o) => o.valor))];
    if (escolhidas.length >= base.quantidade) {
      const ops = escolhidas.slice(0, base.quantidade)
        .map((v) => def.opcoes.find((o) => o.valor === v));
      return { ...base, valor: ops[0].valor, valor2: ops[1]?.valor ?? "",
        valores: ops.map((o) => o.valor), nome: ops.map((o) => o.nome).join(" + "),
        pendente: false, origem: gravada.tipo ? "estruturada" : "legado", textoLegado: "" };
    }
    if (base.quantidade > 1) return { ...base,
      valor: escolhidas[0] ?? "", valor2: "", valores: escolhidas,
      nome: "", pendente: true, origem: "", textoLegado: "" };
  }
  // 2) Legado: texto em categoria / sufixo do nome (genéricas).
  // Onda 244: legada em branco não bloqueia a categoria (idem genérica).
  const textos = [textoTrim(item.system?.categoriaLegada)
    ? item.system.categoriaLegada : (item.system?.categoria ?? "")];
  const nomeBase = aptidaoPorId(aptidaoId)?.nome ?? "";
  // v3.72.0 (Onda 63): idem — sufixo sem separador não resolve.
  const _nomeNorm = _normEscolhaValor(item.name);
  const _baseNorm = _normEscolhaValor(nomeBase);
  if (nomeBase && _nomeNorm.startsWith(_baseNorm)
    && /[\s:()\-–—]/.test(_nomeNorm[_baseNorm.length] ?? "")) {
    textos.push(textoOu(item.name).slice(nomeBase.length).replace(/^[\s:()\-–—]+|[\s)]+$/g, ""));
  }
  for (const texto of textos) {
    const opcao = achar(texto);
    if (opcao && base.quantidade === 1) return { ...base, valor: opcao.valor, valor2: "", valores: [opcao.valor], nome: opcao.nome,
      pendente: false, origem: "legado", textoLegado: "" };
  }
  const textoLegado = [gravada.valor, item.system?.categoriaLegada ?? item.system?.categoria]
    .map((t) => textoTrim(t)) // onda 193: Symbol sem texto legado
    .find((t) => t && !_CATEGORIAS_LIVRO.has(_normEscolhaValor(t))) ?? "";
  return { ...base, valor: "", valor2: "", valores: [], nome: "", pendente: true, origem: "", textoLegado };
}

/** Escolha p/ gravar na migração (só legado que casou); null = nada a fazer. */
export function escolhaParaMigracao(item) {
  const r = resolverEscolhaAptidao(item);
  if (!r || r.pendente || r.origem !== "legado" || r.tipo === "parMangekyou") return null;
  return { tipo: r.tipo, valor: r.valor };
}

/** Valores estruturados escolhidos da aptidão `id` (automação lê daqui). */
export function valoresEscolhaAptidao(itens, id) {
  return itensCriacaoSeguros(itens) // onda 229
    .filter((i) => i?.type === "talento"
      && (idAptidaoItem(i) || aptidaoPorNome(i.name)?.id || "") === id)
    .map((i) => resolverEscolhaAptidao(i))
    .filter((r) => r && !r.pendente)
    .flatMap((r) => r.valores ?? [r.valor]);
}

/**
 * Avisos de escolha pendente (nunca bloqueio). Genéricas e Guerreiro
 * já avisam nos fluxos próprios; Mangekyou sem par pode ser legado
 * (técnicas liberadas) — não nagar aqui, a ficha mostra o estado.
 */
export function avisosEscolhasAptidoes(itens) {
  const avisos = [];
  for (const item of itensCriacaoSeguros(itens)) { // onda 229
    const r = resolverEscolhaAptidao(item);
    if (!r?.pendente) continue;
    if (["perito", "periciaInata", "resistenciaMaior", "guerreiro"].includes(r.aptidaoId)) continue;
    if (r.tipo === "parMangekyou") continue;
    avisos.push(`${nomeSeguro(item) || "?"}: escolha pendente (${r.rotulo.toLowerCase()}) — sem bônus até escolher na ficha da aptidão.${r.textoLegado ? ` Texto antigo preservado: "${r.textoLegado}".` : ""}`);
  }
  for (const id of ["mestreDeManobras", "combatenteSadico"]) {
    const vals = valoresEscolhaAptidao(itens, id);
    if (new Set(vals).size !== vals.length)
      avisos.push(`${id === "mestreDeManobras" ? "Mestre de Manobras" : "Combatente Sádico"}: escolhas repetidas entre compras — cada compra escolhe diferentes.`);
  }
  return avisos;
}

/** Aptidão restrita do Saika Ikki por id (ou null) — v1.2.0. */
export function aptidaoSaikaPorId(id) { return APTIDOES_SAIKA_IKKI.find((a) => a.id === id) ?? null; }

/* =========================================================================
 * FERRAMENTAS SHINOBI UTILITÁRIAS (v1.3.0) — Guia Avançado, §5.2 (p. 59)
 * e tabela p. 70; Bomba de Fumaça e Tarja Explosiva: Livro Básico,
 * p. 130 e p. 134–135 (tabela p. 137)
 * -------------------------------------------------------------------------
 * São "Ferramenta Shinobi Utilitária" (GAS p. 59): Boleadeira, Bomba de
 * Fumaça, Bomba de Marcação, Bomba Luminosa, Bomba Som de Trovão,
 * Estrepes, Kousen (apenas a manobra Amarrar), Rede e Tarja Explosiva.
 * Os Tampões de Ouvido constam na tabela GAS p. 70 (mesmo quadro), mas
 * NÃO na lista da p. 59 — entram no catálogo como ferramenta, com a
 * nota de que não se qualificam para os benefícios das aptidões
 * (sem alcance além de 1 m; ação de movimento, não padrão).
 *
 * Campos: danoArma (0 = sem dano); alcance em metros (0 = sem alcance
 * de arremesso — ex.: Tarja, que tem DIÂMETRO de explosão, não alcance);
 * critico ("—" = sem crítico); itensPorComp + compartimentos (quantos
 * itens cabem em 1 compartimento); tipoDano; preco em Ryos; desMinimo
 * (Destreza mínima para empunhar — só a Boleadeira, Des 10); acao
 * ("Padrão" | "Movimento" | "" = varia conforme o uso — ver efeito);
 * area (área de efeito, quando o livro dá); dif (Dif dos testes que a
 * ferramenta impõe, quando o livro dá); efeito (só o que ESTÁ nos
 * livros); todo (o que NÃO CONSTA).
 * ========================================================================= */

/**
 * GAS p. 59–60 e tabela p. 70; Bomba de Fumaça (LB p. 130) e Tarja
 * Explosiva (LB p. 134–135, tabela p. 137) não estão na tabela p. 70 —
 * os preços/danos delas vêm do Livro Básico.
 */
export const FERRAMENTAS_UTILITARIAS = [
  { id: "boleadeira", nome: "Boleadeira", fonte: "GAS p. 59–60; p. 70",
    danoArma: 0, alcance: 6, critico: "—", itensPorComp: 6, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 10, acao: "Padrão", area: "", dif: "",
    efeito: "Duas bolas interligadas por corda, arremessada para emaranhar as pernas e deixar o alvo Caído (não existe dificuldade em levantar-se). Só é possível arremessar uma bola por vez; considerada um projétil. Usar um par é ação padrão e consiste em ataque à distância contra o alvo. Requer Destreza 10 para empunhar.",
    todo: "" },
  { id: "bombaFumaca", nome: "Bomba de Fumaça", fonte: "LB p. 130; GAS p. 59 (lista)",
    danoArma: 0, alcance: 6, critico: "—", itensPorComp: 6, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 0, acao: "Padrão", area: "Meia-esfera de 10 m de diâmetro", dif: "",
    efeito: "Jogada a até 6 m; cria camuflagem parcial em meia-esfera de 10 m de diâmetro, dureza 0, por 3 turnos do usuário. Usar qualquer quantidade é ação padrão; as áreas se somam. Alvos na área podem usar Evadir ou outra defesa para sair, contra teste de CD do usuário.",
    todo: "" },
  { id: "bombaMarcacao", nome: "Bomba de Marcação", fonte: "GAS p. 59–60; p. 70",
    danoArma: 0, alcance: 6, critico: "—", itensPorComp: 6, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 0, acao: "Padrão", area: "Círculo de 10 m de diâmetro", dif: "9 + Inteligência do usuário",
    efeito: "Bomba de tinta e cheiro; raio da explosão de 10 m de diâmetro circular. Todos na área devem passar em teste de Agilidade ou Prontidão Dif 9 + Inteligência do usuário ou ficarão marcados. Quem tentar usar prontidão, procurar ou rastrear para encontrar alguém marcado recebe +3 de bônus de precisão. Com sensor por olfato, o sucesso é automático nesses testes. Para se livrar da marcação é preciso se lavar ou mascarar o cheiro, normalmente algo que demore 15 a 30 minutos. Usar qualquer quantidade é ação padrão (máximo de 2 bombas).",
    todo: "" },
  { id: "bombaLuminosa", nome: "Bomba Luminosa", fonte: "GAS p. 59–60 (revisão *); p. 70",
    danoArma: 0, alcance: 6, critico: "—", itensPorComp: 6, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 0, acao: "Padrão", area: "Meia-esfera de 10 m de diâmetro", dif: "9 + Inteligência do usuário",
    efeito: "Pequenas esferas que, ao serem jogadas contra o chão, criam um forte brilho que ofusca aqueles em sua região de efeito (meia-esfera com 10 m de diâmetro). O brilho deixa todos da região Ofuscados por 3 turnos, ao menos que tenham sucesso num teste de Prontidão ou Agilidade Dif 9 + Inteligência do usuário. Usar qualquer quantidade é ação padrão (máximo de 2 bombas).",
    todo: "" },
  { id: "bombaSomTrovao", nome: "Bomba Som de Trovão", fonte: "GAS p. 59–60; p. 70",
    danoArma: 0, alcance: 6, critico: "—", itensPorComp: 6, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 0, acao: "Padrão", area: "Esfera de 100 m de diâmetro", dif: "Vigor Dif 18",
    efeito: "Pequena bomba que explode fazendo som extremamente alto de trovão, feita para ensurdecer e mascarar sons (ex.: agir durante chuva ou tempestade). Todos dentro de uma esfera de 100 m de diâmetro devem fazer teste de Vigor Dif 18 para não ficarem Surdos durante o próximo minuto (10 turnos). Quem estiver protegido com tampões de orelha ou atrás de cobertura grossa o bastante não é afetado. O som pode ser ouvido até 1 km de distância. Não é possível falhar intencionalmente no teste de resistência. Usar é ação padrão.",
    todo: "" },
  { id: "estrepes", nome: "Estrepes", fonte: "GAS p. 59–60; p. 70",
    danoArma: 1, alcance: 6, critico: "—", itensPorComp: 2, compartimentos: 1, tipoDano: "Perfuração", preco: 10,
    desMinimo: 0, acao: "Padrão", area: "Círculo de 5 m de diâmetro", dif: "",
    efeito: "Pregos de metal entrelaçados jogados no chão para dificultar a mobilidade. Cada unidade é um pequeno pacote de estrepes. Ao jogar no chão, espalham-se criando área circular de 5 m de diâmetro centrada no ponto do arremesso. Todos que estão pisando a área ficam Lentos, ao menos quando usam a ação de Atletismo Saltar, que mantém o deslocamento normal. Caso alguém tente adentrar a área com corrida ou disparada, o movimento é cessado forçadamente assim que pisar nas estrepes. Atravessar a pé a área causa 1 ponto de dano para cada metro de estrepe percorrido. Quem conseguir se deslocar pela área sem pisar nas estrepes ignora o dano. É possível arremessar 2 estrepes usando as duas mãos, criando duas áreas; não existe benefício em sobrepor a mesma área com mais de uma unidade. Arremessar qualquer quantidade é ação padrão e podem ser arremessadas até 6 m.",
    todo: "" },
  { id: "kousen", nome: "Kousen (manobra Amarrar)", fonte: "LB p. 138–139; GAS p. 59 (lista)",
    danoArma: 0, alcance: 0, critico: "—", itensPorComp: 1, compartimentos: 1, tipoDano: "—", preco: 2,
    desMinimo: 0, acao: "", area: "", dif: "",
    efeito: "Apenas a manobra Amarrar da Kousen se qualifica como Ferramenta Shinobi Utilitária (GAS p. 59). A Kousen é uma arma marcial (LB p. 138–139; 2 Ryos). Compartimentos: 1 item/1 compartimento (Tabela de Armas, LB p. 138).",
    todo: "" },
  { id: "rede", nome: "Rede", fonte: "GAS p. 59–60; p. 70",
    danoArma: 0, alcance: 6, critico: "—", itensPorComp: 2, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 0, acao: "Padrão", area: "", dif: "Força ou Escapar Dif 16",
    efeito: "Rede de cordas para capturar inimigos simples e animais, também serve para pesca. Somente pode ser utilizada contra alvo desprevenido ou indefeso. Realize ataque com CD −2 contra o alvo. O alvo apenas pode bloquear esse ataque se empunhar uma arma de corte. Caso acerte, o alvo ficará Impedido, além de manter as outras condições. É possível escapar despendendo ação padrão; opcionalmente o alvo pode fazer teste de Força ou Escapar Dif 16 para escapar com ação padrão. Um alvo com arma de corte em mãos também pode escapar com ação padrão, sem necessidade de teste.",
    todo: "" },
  { id: "tarjaExplosiva", nome: "Tarja Explosiva", fonte: "LB p. 134–135; p. 137; GAS p. 59 (lista)",
    danoArma: 4, alcance: 0, critico: "—", itensPorComp: 6, compartimentos: 1, tipoDano: "—", preco: 10,
    desMinimo: 0, acao: "", area: "Círculo de 5 m de diâmetro (1 tarja)", dif: "7 + Inteligência do usuário",
    efeito: "Folhas de papel que explodem pelo contato ou por ativação remota (Tarja Explosiva: Ativar). Usadas em armadilhas ou como distração; podem ser lançadas em kunais, coladas em algum objeto ou até mesmo no inimigo. Quem estiver no raio da explosão tem direito a uma reação para fazer um teste de Agilidade e escapar dela, ou Prontidão para notar a tarja antes de explodir e fugir (Dif 7 + Inteligência do usuário; sem teste se estiver impedido ou sem poder se deslocar). Lançar com Kunai: preparar 1 tarja em 1 kunai é ação de movimento (além de sacar a kunai); ao ser lançada, a tarja explode automaticamente ao contato. Kunais já preparadas ocupam 3 unidades por compartimento. Colar em um inimigo: teste de Prestidigitação resistido por Prontidão, depois teste de CC contra a defesa do alvo; colada, pode ser ativada remotamente como ação livre (sem teste de Agilidade/Prontidão do inimigo). Cada tarja adicional aumenta o diâmetro em +1 m e a Dif dos testes de Agilidade/Prontidão em +1; o dano só aumenta a partir da 5ª tarja (5 tarjas = 5 de dano base; 6 tarjas = 6, e assim por diante).",
    todo: "" },
  { id: "tampoesOuvido", nome: "Tampões de Ouvido", fonte: "GAS p. 70 (tabela)",
    danoArma: 0, alcance: 0, critico: "—", itensPorComp: 1, compartimentos: 0, tipoDano: "—", preco: 1,
    desMinimo: 0, acao: "Movimento", area: "", dif: "",
    efeito: "Tampões para evitar ser afetado por efeitos sonoros (ex.: a Bomba Som de Trovão não afeta quem estiver protegido com tampões de orelha — GAS p. 59–60). Sacar e colocar os tampões despende ação de movimento (ação livre com Saque Rápido); fica Surdo enquanto estiver usando. Consta na tabela GAS p. 70, mas NÃO na lista da p. 59 — não se qualifica para Arremessador de Utilitários (sem alcance) nem para Utilitarista Rápido (ação de movimento, não padrão). Compartimentos: '–' (nenhum) na tabela GAS p. 70.",
    todo: "" }
];

/* --- v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70; LB p. 130, 134–135) --- */

/** Ferramenta do catálogo por id (ou null). */
export function ferramentaPorId(id) { return FERRAMENTAS_UTILITARIAS.find((f) => f.id === id) ?? null; }

/** Ferramenta do catálogo por nome (insensível a maiúsculas). */
export function ferramentaPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return FERRAMENTAS_UTILITARIAS.find((f) => f.nome.toLowerCase() === n) ?? null;
}

/** v3.44.0 (Onda 35) — ferramenta do item: id manda; nome só legado. */
export function ferramentaDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const id = textoTrim(item?.system?.ferramentaId);
  return id ? ferramentaPorId(id) : ferramentaPorNome(item?.name ?? "");
}

/**
 * Alcance efetivo de uma ferramenta (GAS p. 23 — Arremessador de
 * Utilitários): com a aptidão, qualquer Ferramenta Shinobi Utilitária
 * que já possua alcance além de 1 m passa a ter alcance 5 m + 1 m por
 * nível de Destreza. Sem a aptidão (ou sem alcance próprio), o alcance
 * do catálogo. `alcance` 0 = sem alcance de arremesso (ex.: Tarja).
 */
export function alcanceFerramenta(ferramenta, des, opts = {}) {
  opts = opts && typeof opts === "object" ? opts : {};
  const base = inteiroEntre(ferramenta?.alcance, 0, 9999, 0);
  if (opts.arremessador && base > 1) return 5 + inteiroEntre(des, 0, 99, 0);
  return base;
}

/**
 * Ação para usar uma ferramenta (GAS p. 30 — Utilitarista Rápido):
 * com a aptidão, uma ação com Ferramenta Shinobi Utilitária que custe
 * ação padrão passa a custar ação de movimento. "" = a ação varia
 * conforme o uso (ex.: Tarja Explosiva) — ver `efeito`.
 */
export function acaoFerramenta(ferramenta, opts = {}) {
  opts = opts && typeof opts === "object" ? opts : {};
  const base = textoOu(ferramenta?.acao);
  if (opts.utilitaristaRapido && base === "Padrão") return "Movimento";
  return base;
}

/**
 * Arremessador Eficiente (GAS p. 23): o número mínimo de projéteis
 * necessários para causar dano com uma arma de arremesso cai para 1
 * (ex.: senbons, que normalmente precisam de 3 — LB p. 137). Sem a
 * aptidão, vale o mínimo normal da arma.
 */
export function minimoProjeteis(minimoNormal, temArremessadorEficiente) {
  return ligadoOu(temArremessadorEficiente) ? 1 : inteiroEntre(minimoNormal, 1, 99, 1); // onda 208
}

/**
 * Tarja Explosiva (LB p. 134–135): 1 tarja = 4 de dano base; o dano
 * só aumenta a partir da 5ª tarja (5 tarjas = 5; 6 tarjas = 6, e assim
 * por diante — 1 de dano base por tarja). Diâmetro: 5 m com 1 tarja,
 * +1 m por tarja adicional. Dif dos testes de Agilidade/Prontidão:
 * 7 + Inteligência do usuário, +1 por tarja adicional.
 */
export function danoTarjaExplosiva(quantidade) {
  const q = inteiroEntre(quantidade, 0, 9999, 0);
  if (q === 0) return 0;
  return q < 5 ? 4 : q;
}
export function diametroTarjaExplosiva(quantidade) {
  const q = inteiroEntre(quantidade, 0, 9999, 0);
  if (q === 0) return 0;
  return 5 + (q - 1);
}
export function bonusDifTarjaExplosiva(quantidade) {
  return Math.max(0, inteiroEntre(quantidade, 0, 9999, 1) - 1);
}
export function difEscapeTarjaExplosiva(inteligencia, quantidade = 1) {
  return 7 + inteiroEntre(inteligencia, 0, 99, 0) + bonusDifTarjaExplosiva(quantidade);
}

/* ==========================================================================
 * v1.6.0 — KUCHIYOSE (Livro Básico p. 224–232; GAS p. 46–47; H1; H2)
 * --------------------------------------------------------------------------
 * Catálogo de espécies invocáveis. Cada espécie traz SÓ o que está nos
 * livros: atributos principais, perícias da espécie, poderes, aptidões
 * (lista do Guia Avançado quando ela existe — "Use a nova lista em
 * detrimento das originais", GAS p. 46), técnicas, tipos de ataque,
 * limites de tamanho/quantidade e o campo `todo` com o que NÃO CONSTA.
 *
 * Regras gerais do poder (LB p. 224–232) — vivem nas funções abaixo:
 * - Pré-requisito: Espírito ou Inteligência 6. Alcance Pessoal. Ação
 *   Padrão. Duração Contínua. 1×/cena (2× como Hijutsu).
 * - Custo de chakra = 2 × nível usado, qualquer que seja a quantidade.
 * - NC máx. da invocação = 2 × nível usado; com 2 criaturas, −2.
 * - Ficha da criatura: regras comuns de criação; Vitalidade pela
 *   metade; 1 ponto de poder a cada 2 NC completos; só 1 poder
 *   (dentre as opções da espécie); perícias = nível do atributo
 *   (só as da espécie; as demais são 0); 3 aptidões gratuitas.
 * - Dano corpo-a-corpo da invocação: Força − 3 (mínimo 3); +1 com
 *   arma marcial (LB p. 227). Não usa Força÷2 nem dano de arma.
 * - Tamanho: Miúdo mín. NC 14; Pequeno máx. NC 8; Grande mín. NC 12;
 *   Enorme mín. NC 14; Imenso mín. NC 16 (LB p. 227, 271–272).
 * - Comandar Parceiro (LB p. 269): a invocação não tem iniciativa;
 *   age no turno do personagem; se os dois usarem a ação padrão na
 *   mesma rodada, o dano de cada um é dividido por 2 (por 3 com
 *   2 parceiros).
 * Campos da espécie:
 * - `exclusiva`: clã/hijutsu que detém a espécie ("" = qualquer um).
 * - `unitaria`: só 1 criatura por cena. `quantidadeMaxima`: teto de
 *   criaturas por uso (padrão 2; 8 na numerosa; 3 nos Dokis).
 * - `penalidadeNCQuantidade`: quanto o NC máx. cai quando há mais
 *   de 1 criatura (padrão 2; 0 na numerosa — "todos no nível mais
 *   alto que o poder permitir", LB p. 228; 1 nos Dokis, H2 p. 106).
 * - `penalidadeCapanga`: precisão perdida quando a invocação é
 *   capanga (padrão −3, LB p. 224; Dokis −1, H2 p. 106).
 * - `inteligenciaZero`: Baixo Intelecto — Int sempre 0, falha
 *   automática em testes de Inteligência (tubarão H1 p. 8; aranha
 *   H2 p. 35; doki H2 p. 106; desenho H2 p. 27).
 * - `vitalidadeFixa` / `semChakra`: desenhos têm 1 de Vitalidade e
 *   nenhum chakra (H2 p. 27–28).
 * - `periciasExtras`: perícias da espécie fora das 18 do sistema
 *   (ex.: Voo) — só texto, sem valor numérico; o `todo` explica.
 * ========================================================================== */

/**
 * 23 espécies: 6 do Livro Básico + Tubarão (H1) + Baku, Doninha,
 * Marisco, Salamandra, Tartaruga (H2) + 8 do Caminho Animal do
 * Rinnegan (H1 p. 69–71) + Aranhas, Dokis e Desenhos (H2).
 */
export const ESPECIES_KUCHIYOSE = [
  {
    id: "aguia", nome: "Águias", fonte: "LB p. 227; GAS p. 46",
    exclusiva: "", unitaria: false, quantidadeMaxima: 2, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["agi", "per"],
    pericias: ["acrobacia", "atletismo", "prontidao", "rastrear"],
    periciasExtras: ["Voo"], poderes: [],
    aptidoes: ["Ataque em Movimento", "Combate Defensivo", "Crítico Aprimorado", "De Pé", "Especialista", "Reflexos", "Intuição", "Lutar às Cegas", "Mobilidade", "Retirada Rápida", "Rolamento", "Trespassar", "Velocista", "Perito", "Perícia Inata", "Ponto Cego", "Ataque Atordoante", "Ataque Giratório", "Ataque Poderoso", "Derrubar Agressivo", "Agarrar Agressivo (não requer Lutador; sem penalidade de precisão da manobra)", "Voadora (apenas Garras)", "Técnica Acelerada", "Auxiliador Especialista", "Esquiva de Risco", "Burro de Carga", "Furtividade Ágil"],
    tecnicas: ["Bater de Asas (ação padrão; área de vento 2 m por nível de Força; sem dano; dissipa gases)", "Kinobori (reação ou Acrobacia/Força resistida vs Força da águia)"],
    ataques: ["Garras (corte)", "Bico (perfuração)"],
    notas: "Não falam a língua humana (LB p. 227). Voo (LB p. 53; Combate Aéreo, LB p. 270–271): perícia especial, nível = Agilidade; voa 1 m de altura por nível (fora de combate +10 m); levantar voo/mover no ar conta como deslocamento; em combate, recebe a condição 'alada'; ataque com Grau 3 exige teste de Acrobacia (Dif 4 + precisão do ataque) ou cai; atacar criatura alada do chão reduz o alcance pela metade.",
    todo: ""
  },
  {
    id: "cao", nome: "Cães (Ninken)", fonte: "LB pp. 227–228; GAS p. 47",
    exclusiva: "Hatake", unitaria: false, quantidadeMaxima: 8, penalidadeNCQuantidade: 0, rinnegan: false,
    tamanhoMax: "Médio", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["agi", "per"],
    pericias: ["acrobacia", "atletismo", "escapar", "furtividade", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Crítico Aprimorado", "Especialista", "Intuição", "Reflexos", "Velocista", "Perito", "Perícia Inata", "Lutador", "Mobilidade", "Ponto Cego", "Retirada Rápida", "Trespassar", "Ataque Atordoante", "Ataque Poderoso", "Derrubar Agressivo", "De Pé", "Desarme Agressivo", "Rasteira", "Sensor (via Olfato; requer Per 1; duração contínua)", "Auxiliador Especialista", "Avaliador do Perigo", "Esquiva de Risco", "Agarrar Agressivo", "Roubar", "Furtividade Ágil"],
    tecnicas: ["Tadayou", "Kuchiyose: Doton: Tsuiga no Jutsu"],
    ataques: ["Mordida (perfuração)"],
    notas: "Invocação Numerosa: até 8 cães ao mesmo tempo, todos no nível mais alto que o poder permitir; falham em qualquer teste de Habilidade e são capangas com 1 de Vitalidade (LB p. 228). Exclusivo do clã Hatake.",
    todo: ""
  },
  {
    id: "cobra", nome: "Cobras (Kyodaija)", fonte: "LB p. 228; GAS p. 47",
    exclusiva: "", unitaria: false, quantidadeMaxima: 2, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["for", "agi", "per"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Ataque em Movimento", "De Pé", "Especialista", "Reflexos", "Intuição", "Velocista", "Oportunista", "Perito", "Perícia Inata", "Lutador", "Ponto Cego", "Rolamento", "Arremessar", "Ataque Atordoante", "Ataque Giratório", "Ataque Poderoso", "Derrubar Agressivo", "Sensor (via Olfato; requer Per 1; duração contínua)", "Técnica Acelerada", "Avaliador do Perigo", "Corpo Esguio", "Crítico Aprimorado", "Esquiva de Risco", "Agarrar Agressivo", "Imobilização", "Furtividade Ágil"],
    tecnicas: ["Kawarimi", "Kinobori", "Imergir (Doton)", "Amedrontar Nv 2 (Magen; Dif 6 + Int; só vs criaturas menores)"],
    ataques: ["Mordida", "Batida com Cauda"],
    notas: "",
    todo: ""
  },
  {
    id: "lesma", nome: "Lesmas", fonte: "LB pp. 228–229; GAS p. 47",
    exclusiva: "", unitaria: true, quantidadeMaxima: 1, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["int", "esp", "vig"],
    pericias: ["ciencias", "concentracao", "escapar", "furtividade", "medicina", "prontidao"],
    periciasExtras: [], poderes: ["Iryou Ninjutsu"],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Combate Defensivo", "De Pé", "Intuição", "Reflexos", "Rolamento", "Ninja Médico", "Perito", "Perícia Inata", "Lutar às Cegas", "Maestria", "Resistência Maior (Vigor)", "Duro de Matar", "Auxiliador Especialista", "Avaliador do Perigo", "Corpo Esguio", "Técnica de Cura Arriscada"],
    tecnicas: ["Tadayou", "Kinobori", "Katsuyu Daibunretsu", "Byakugou no In", "Ácido (Sopro Destrutivo Nv 4; dano base = Espírito; só tamanho médio ou maior)"],
    ataques: ["Batida de Corpo"],
    notas: "Invocação Unitária: só 1 lesma por cena (LB p. 228). Iryou Ninjutsu: para curar, lesma e invocador usam o poder ao mesmo tempo, no mesmo alvo, cada um com suas ações e seu chakra; os efeitos se somam; a lesma só usa a cura geral, não as técnicas específicas do Iryou (LB p. 229).",
    todo: ""
  },
  {
    id: "macaco", nome: "Macacos", fonte: "LB p. 229; GAS pp. 10–13",
    exclusiva: "Sarutobi", unitaria: false, quantidadeMaxima: 2, rinnegan: false,
    tamanhoMax: "Grande", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["for", "agi", "per", "vig"],
    pericias: ["acrobacia", "atletismo", "disfarces", "furtividade", "prontidao"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Ataque em Movimento", "Combate Defensivo", "Crítico Aprimorado", "De Pé", "Especialista", "Guerreiro", "Intuição", "Lutador", "Lutar às Cegas", "Mobilidade", "Oportunista", "Ponto Cego", "Punho de Ferro (funciona como Usar Arma para o Kuchiyose)", "Reflexos", "Retirada Rápida", "Rolamento", "Saque Rápido", "Trespassar", "Usar Arma", "Usar Armadura Pesada", "Velocista", "Perito", "Perícia Inata", "Apanhar Objetos", "Arremessar", "Ataque Atordoante", "Ataque Giratório", "Ataque Múltiplo", "Ataque Poderoso", "Bloquear Arma", "Desarme Agressivo", "Chute Duplo", "Chute Giratório", "Chute Inverso", "Contragolpe", "Derrubar Agressivo", "Golpe Atemi", "Golpe Caratê", "Rasteira", "Soco Agarrado", "Soco em Gancho", "Voadora", "Resistência Maior", "Auxiliador Especialista", "Agarrar Agressivo", "Estilo Zui Quan (o macaco já traz a própria bebida quando invocado com esta aptidão)", "Imobilização", "Instância de Falange", "Roubar", "Henge Perfeito", "Burro de Carga", "Furtividade Ágil"],
    tecnicas: ["Henge", "Henge: Kongounyoi", "Tadayou", "Kinobori"],
    ataques: ["Socos/Chutes"],
    notas: "Exclusivo do clã Sarutobi. Atributos principais e perícias seguem a revisão do Guia Avançado (GAS p. 10–12: For, Agi, Per, Vig; Furtividade adicionada). Henge: Kongounyoi: pré-req. Kuchiyose 6 (Macaco); Bastão Adamantino +5 de dano de arma (6 se macaco NC 16+); dureza 35 transformado; Alongar/Afinar/Enjaular/Ataque Oculto (LB pp. 230–231; GAS pp. 10–13).",
    todo: ""
  },
  {
    id: "sapo", nome: "Sapos", fonte: "LB p. 229; GAS p. 47",
    exclusiva: "", unitaria: false, quantidadeMaxima: 2, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["agi", "esp", "for"],
    pericias: ["acrobacia", "atletismo", "escapar", "prontidao"],
    periciasExtras: [], poderes: ["Fuuton", "Suiton", "Katon"],
    aptidoes: ["Ataque em Movimento", "Combate Defensivo", "Crítico Aprimorado", "Especialista", "Guerreiro", "Intuição", "Reflexos", "Velocista", "Maestria", "Perito", "Perícia Inata", "Usar Arma", "Saque Rápido", "Trespassar", "Arremessar", "Ataque Giratório", "Ataque Poderoso", "Bloquear Arma", "Contragolpe", "Derrubar Agressivo", "Corpo Esguio", "Esquiva de Risco", "Instância de Falange"],
    tecnicas: ["Tadayou", "Óleo do Sapo (se Suiton; efeito Inflamável Nv 5 gratuito; só tamanho médio ou maior)"],
    ataques: ["Clava", "Lança", "Espadas"],
    notas: "",
    todo: ""
  },
  {
    id: "tubarao", nome: "Tubarões", fonte: "H1 p. 8–10; GAS p. 47",
    exclusiva: "Hoshigaki", unitaria: false, quantidadeMaxima: 8, penalidadeNCQuantidade: 0, rinnegan: false,
    tamanhoMax: "Grande", tamanhoMinimo: "", falaHumano: false, inteligenciaZero: true,
    atributosPrincipais: ["for", "agi", "per"],
    pericias: ["atletismo", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Predador Aquático (ver Clã Hoshigaki, H1 p. 8)", "Ataque em Movimento", "Crítico Aprimorado", "Intuição", "Lutar às Cegas", "Mobilidade", "Oportunista", "Ponto Cego", "Retirada Rápida", "Especialista", "Reflexos", "Trespassar", "Velocista", "Perito", "Perícia Inata", "Ataque Atordoante", "Ataque Poderoso", "Ataque Giratório", "Contragolpe", "Derrubar Agressivo (não requer Lutador; sem penalidade de precisão da manobra)", "Voadora", "Sensor (via Olfato; requer Per 1; duração contínua)", "Duro de Matar", "Esquiva de Risco", "Agarrar Agressivo (não requer Lutador; sem penalidade de precisão da manobra)", "Furtividade Ágil"],
    tecnicas: ["Ataque do Cardume"],
    ataques: ["Mordida (perfuração)", "Batida com Corpo (esmagamento)"],
    notas: "Baixo Intelecto: Inteligência sempre zero, falha automática em qualquer teste deste atributo; não fala; obedece ordens simples (H1 p. 8). Kuchiyose como Poder Comum, exclusivo do clã Hoshigaki. Ataque do Cardume: após invocar 8 tubarões, 1 teste de CC com a maior precisão entre eles; se sucesso, a vítima na próxima defesa não pode usar Evadir nem defesas com deslocamento e fica desprevenida se defender com Esquiva ou Antecipar; sem dano; ação completa de todas as criaturas; não conta para a redução de Parceiros (H1 p. 9–10).",
    todo: ""
  },
  {
    id: "baku", nome: "Baku", fonte: "H2 p. 8–9",
    exclusiva: "Shimura", unitaria: true, quantidadeMaxima: 1, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["for", "per", "int", "esp"],
    pericias: ["atletismo", "concentracao", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Ataque em Movimento", "Crítico Aprimorado", "Especialista", "Intuição", "Lutador", "Oportunista", "Trespassar", "Usar Armaduras Pesadas", "Agarrar Agressivo", "Arremessar", "Ataque Atordoante", "Ataque Giratório", "Ataque Múltiplo", "Ataque Poderoso", "Contragolpe", "Derrubar Agressivo", "Instância de Falange", "Potencializar [META]", "Burro de Carga", "Duro de Matar", "Perícia Inata", "Perito", "Resistência Maior"],
    tecnicas: ["Akumu no Kyūin (ação Padrão; custo ½ Espírito + 4 por turno; H2 p. 9)", "Amedrontar Nv 2 (Magen; Dif 6 + Int; só vs criaturas menores)", "Kinobori"],
    ataques: ["Batida de Tromba (esmagamento; Arma Natural Longa)", "Garras (corte)"],
    notas: "Invocação Unitária: só 1 Baku por cena (H2 p. 8). Akumu no Kyūin: pré-req. Kuchiyose 6 (Baku); ação Padrão; área cone 10 m + 1 m por nível de Espírito ou Inteligência; duração Concentração; custo ½ Espírito + 4 por turno; só Baku NC 12+; sucção: todos na área (exceto o invocador) testam Força ou Escapar, Dif 8 + Espírito da invocação — falha = caído por 1 turno; Fuuton e Katon com a sucção têm grau de dano mínimo 2 (H2 p. 9).",
    todo: ""
  },
  {
    id: "doninha", nome: "Doninhas", fonte: "H2 p. 80–81",
    exclusiva: "", unitaria: false, quantidadeMaxima: 2, rinnegan: false,
    tamanhoMax: "Médio", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["agi", "esp", "des"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    periciasExtras: [], poderes: ["Fuuton"],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Combate Defensivo", "Crítico Aprimorado", "De Pé", "Especialista", "Guerreiro", "Maestria: Fuuton", "Mobilidade", "Oportunista", "Ponto Cego", "Reflexos", "Retirada Rápida", "Rolamento", "Trespassar", "Usar Arma (apenas Foice)", "Velocista", "Domínio do Vento", "Potencializar", "Técnica Acelerada", "Técnica Eficiente", "Técnica Elevada", "Técnica Poderosa", "Perito", "Perícia Inata"],
    tecnicas: ["Kirikiri Mai"],
    ataques: ["Foices (corte)"],
    notas: "Kirikiri Mai: Ninjutsu Rank B; pré-req. Kuchiyose 6 (Doninhas), Fuuton 6, Potencializar; ação Completa; custo = custo da invocação + custo do efeito; invoca uma doninha e usa uma técnica Fuuton ao mesmo tempo; a doninha precisa ser NC 12+, tamanho médio; a técnica ganha os 3 bônus de Potencializar e +0,5 grau de dano; 1×/cena mesmo com 2 doninhas (H2 p. 81–82).",
    todo: ""
  },
  {
    id: "marisco", nome: "Mariscos", fonte: "H2 p. 82–83",
    exclusiva: "", unitaria: true, quantidadeMaxima: 1, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["int", "esp", "vig"],
    pericias: ["furtividade", "prontidao", "procurar"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Combate Defensivo", "Especialista", "Intuição", "Lutar às Cegas", "Trespassar", "Ataque Atordoante", "Ataque Giratório", "Ataque Poderoso", "Contragolpe", "Ilusão Profunda", "Potencializar [META]", "Técnica Acelerada", "Duro de Matar", "Perícia Inata", "Perito", "Resistência Maior (Vigor)", "Fascinar", "Miragem", "Sensor"],
    tecnicas: ["Magen: Kijou no Roukaku (ação Padrão; custo 5 de chakra; H2 p. 82–83)"],
    ataques: ["Batida de Corpo (esmagamento)"],
    notas: "Invocação Unitária: só 1 marisco por cena (H2 p. 82). Clã Hozuki pode comprar Kuchiyose de Marisco apenas como poder comum; opcionalmente, mariscos podem ser comprados como Kuchiyose Restrito se o personagem não tiver outro clã ou hijutsu (H2 p. 82). Magen: Kijou no Roukaku: Genjutsu Rank B; pré-req. Kuchiyose 5 (Marisco), Miragem (da criatura); ação Padrão; alcance 1 m; duração Sustentada; custo 5; só mariscos NC 10+; produz névoa como Névoa Nv 5 com o chakra do marisco e, como ação livre, Miragem dentro da névoa sem limite de tamanho/alcance; enquanto a névoa não se dissipar, a Miragem não pode ser desfeita via Kai; marisco e invocador são imunes à névoa (H2 p. 82–83).",
    todo: ""
  },
  {
    id: "salamandra", nome: "Salamandras", fonte: "H2 p. 83–85",
    exclusiva: "", unitaria: true, quantidadeMaxima: 1, rinnegan: false,
    tamanhoMax: "Enorme", tamanhoMinimo: "Enorme", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["for", "agi", "int", "vig"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Combate Defensivo", "Crítico Aprimorado", "De Pé", "Especialista", "Lutar às Cegas", "Mobilidade", "Oportunista", "Ponto Cego", "Reflexos", "Retirada Rápida", "Rolamento", "Trespassar", "Velocista", "Perícia Inata", "Perito", "Resistência Maior (Vigor)"],
    tecnicas: ["Dokugiri (ação Padrão; custo 5 de chakra; H2 p. 83–84)", "Imergir Nv 2 (efeito Doton no maior nível permitido pelo NC da criatura)", "Engolimento (mínimo NC 12)"],
    ataques: ["Batida com cauda (esmagamento)"],
    notas: "Invocação Unitária: só 1 salamandra por cena. Tamanho Único: Enorme (H2 p. 83). Dokugiri: Ninjutsu Rank B; pré-req. Kuchiyose 6 (Salamandra), Venefício 10; ação Padrão; área cone 1 m por nível de Inteligência; custo 5; guarda até 1 compartimento de veneno por categoria de tamanho acima de Médio; só NC 12+; expelir gasta 1 compartimento e precisa esperar ao menos 2 rodadas para usar Venenoso de novo; engolido fica exposto a 1 compartimento (testes de Vigor com falha automática lá dentro, sem gastar o compartimento); Kuchiyose 10 (como Hijutsu) aprende Veneno de Salamandra Negra (Categoria VII), só para NC 20 (H2 p. 83–84). Engolimento: Ninjutsu Rank B; pré-req. Imergir; ação Completa; salamandra imersa no solo pode Agarrar de surpresa um alvo logo acima (precisa passar em Furtividade); a vítima precisa ser de categoria de tamanho menor; fica Atordoada (só pode tentar se libertar); no início do turno dela, ação Padrão: Força vs Força ou Escapar Dif 9 + Força da salamandra; falha = presa e dano fixo igual ao Venefício do invocador (H2 p. 84–85).",
    todo: ""
  },
  {
    id: "tartaruga", nome: "Tartarugas", fonte: "H2 p. 85",
    exclusiva: "", unitaria: false, quantidadeMaxima: 2, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: true, inteligenciaZero: false,
    atributosPrincipais: ["for", "per", "int", "vig"],
    pericias: ["atletismo", "ciencias", "cultura", "ocultismo", "procurar"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Crítico Aprimorado", "Combate Defensivo", "Especialista", "Intuição", "Lutador", "Trespassar", "Ataque Atordoante", "Ataque Giratório", "Ataque Poderoso", "Bloquear Arma", "Contragolpe", "Derrubar Agressivo", "Desarme Agressivo", "Duro de Matar", "Perito", "Perícia Inata", "Resistência Maior"],
    tecnicas: ["Pele de Pedra (efeito Doton no maior nível permitido pelo NC da criatura; dureza comum = Espírito)", "Tadayou", "Kinobori"],
    ataques: ["Batida de Casco (esmagamento)", "Mordida (perfuração)"],
    notas: "Casco de Proteção: 1 de dureza de corpo, 2 se Kuchiyose NC 12+, 3 se NC 16+ (não cumulativo com Pele de Pedra). Atletismo somente Nadar (H2 p. 85).",
    todo: ""
  },
  {
    id: "passaro", nome: "Pássaro Bico-de-Broca", fonte: "H1 p. 69; GAS p. 46",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["agi", "per"],
    pericias: ["acrobacia", "prontidao", "rastrear"],
    periciasExtras: ["Voo"], poderes: [],
    aptidoes: ["Ataque em Movimento", "Especialista", "Reflexos", "Intuição", "Velocista", "Perito", "Perícia Inata"],
    tecnicas: [],
    ataques: ["Garras (corte)", "Bico (perfuração)"],
    notas: "Caminho Animal do Rinnegan (H1 p. 69–71): pré-req. Rinnegan, Ocultismo 16, Rinne Ninpou 7; recebe o poder Kuchiyose gratuitamente, sempre no nível do Rinne Ninpou. Todas as invocações do Caminho Animal têm tamanho mínimo Enorme; cada tipo é único (não dá para invocar 2 do mesmo tipo ao mesmo tempo); pode invocar as 8 criaturas diferentes ao mesmo tempo, no maior nível permitido (consideradas capangas, falham em testes de habilidade de combate vs não-capangas). Especial (GAS p. 46): o narrador pode permitir a lista de aptidões das Águias para esta criatura. Voo (LB p. 53; Combate Aéreo, LB p. 270–271): perícia especial, nível = Agilidade; voa 1 m de altura por nível (fora de combate +10 m); levantar voo/mover no ar conta como deslocamento; em combate, recebe a condição 'alada'; ataque com Grau 3 exige teste de Acrobacia (Dif 4 + precisão do ataque) ou cai; atacar criatura alada do chão reduz o alcance pela metade.",
    todo: ""
  },
  {
    id: "cachorroQuimera", nome: "Cachorro Quimera", fonte: "H1 p. 69–70; GAS p. 47",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["agi", "per"],
    pericias: ["acrobacia", "atletismo", "escapar", "furtividade", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Especialista", "Intuição", "Reflexos", "Velocista", "Perito", "Perícia Inata", "Lutador", "Lutar às Cegas", "Ponto Cego", "Ataque Atordoante", "Ataque Poderoso", "Derrubar Agressivo", "De Pé", "Desarme Agressivo", "Rasteira"],
    tecnicas: ["Divisão Animal"],
    ataques: ["Mordida (perfuração)"],
    notas: "Cachorro de várias cabeças com duas asas (sem voo); pelagem marrom (H1 p. 69–70). Divisão Animal: quando a Vitalidade chega a zero, em vez de morrer/desaparecer, divide-se em 2 criaturas idênticas, uma categoria de tamanho menor (sem custo de chakra ou ações); o processo se repete para as duas novas; com 3+ criaturas vale a regra de invocação numerosa; não divide abaixo de Médio — se a Vitalidade chegar a zero nesse tamanho, morre (as outras continuam vivas) (H1 p. 69–70). Especial (GAS p. 47): o narrador pode permitir a lista dos Cães.",
    todo: ""
  },
  {
    id: "camaleaoQuimera", nome: "Camaleão Quimera", fonte: "H1 p. 70",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["agi", "per"],
    pericias: ["acrobacia", "atletismo", "escapar", "furtividade", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Especialista", "Intuição", "Reflexos", "Velocista", "Perito", "Perícia Inata", "Lutar às Cegas", "Ponto Cego", "Sensor (duração contínua)"],
    tecnicas: ["Camuflagem (Camuflagem Total; precisa ficar parado para funcionar; rastreável por técnicas oculares ou rastreamento de chakra)"],
    ataques: ["Mordida (perfuração)"],
    notas: "Camaleão com cauda de serpente; quatro membros com quatro garras grandes; escamas; bandagens no centro das costas (H1 p. 69–71).",
    todo: ""
  },
  {
    id: "panda", nome: "Panda", fonte: "H1 p. 70; GAS p. 47",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["for", "vig"],
    pericias: ["escapar", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Perito", "Perícia Inata", "Lutador", "Lutar às Cegas", "Ponto Cego", "Ataque Atordoante", "Ataque Poderoso", "Derrubar Agressivo", "De Pé", "Rasteira"],
    tecnicas: [],
    ataques: ["Garras (corte)", "Mordida (perfuração)"],
    notas: "Especial (GAS p. 47): o narrador pode permitir a lista dos Macacos para o Panda.",
    todo: ""
  },
  {
    id: "touro", nome: "Touro", fonte: "H1 p. 70–71; GAS p. 48",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["for", "vig"],
    pericias: ["escapar", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Perito", "Perícia Inata", "Lutador", "Lutar às Cegas", "Ponto Cego", "Ataque Atordoante", "Ataque Poderoso", "Derrubar Agressivo", "De Pé", "Rasteira"],
    tecnicas: [],
    ataques: ["Chifres (perfuração)"],
    notas: "Especial (GAS p. 48): o narrador pode permitir a lista dos Tubarões, exceto Predador Aquático.",
    todo: ""
  },
  {
    id: "crustaceo", nome: "Crustáceo", fonte: "H1 p. 71; GAS p. 48",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["esp", "vig"],
    pericias: ["atletismo", "escapar", "furtividade", "procurar", "prontidao"],
    periciasExtras: [], poderes: ["Suiton"],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Intuição", "Reflexos", "Perito", "Perícia Inata", "Maestria", "Resistência Maior (Vigor)", "Duro de Matar"],
    tecnicas: ["Ácido (efeito Sopro Destrutivo Nv 3; dano = nível da criatura + ½ Espírito)"],
    ataques: ["Batida de Corpo (esmagamento)"],
    notas: "Aptidões do H1 p. 71. Especial opcional (GAS p. 48): caso deseje, o narrador pode permitir a lista da Tartaruga (Crítico Aprimorado, Combate Defensivo, Especialista, Intuição, Lutador, Trespassar, Ataque Atordoante/Giratório/Poderoso, Bloquear Arma, Contragolpe, Derrubar/Desarme Agressivo, Duro de Matar, Perito, Perícia Inata, Resistência Maior) no lugar — não é a lista padrão.",
    todo: ""
  },
  {
    id: "centopeia", nome: "Centopeia", fonte: "H1 p. 71; GAS p. 47",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["for", "agi", "per"],
    pericias: ["acrobacia", "atletismo", "furtividade", "prontidao"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Ataque em Movimento", "Especialista", "Reflexos", "Velocista", "Perito", "Perícia Inata", "Lutador", "Ponto Cego", "Arremessar", "Ataque Atordoante", "Ataque Poderoso", "Derrubar Agressivo"],
    tecnicas: ["Kinobori"],
    ataques: ["Mordida (perfuração)"],
    notas: "Especial (GAS p. 47): o narrador pode permitir a lista das Cobras para a Centopéia.",
    todo: ""
  },
  {
    id: "rinoceronte", nome: "Rinoceronte", fonte: "H1 p. 71; GAS p. 48",
    exclusiva: "Rinnegan", unitaria: false, quantidadeMaxima: 1, rinnegan: true,
    tamanhoMax: "", tamanhoMinimo: "Enorme", falaHumano: false, inteligenciaZero: false,
    atributosPrincipais: ["for", "vig"],
    pericias: ["escapar", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Perito", "Perícia Inata", "Lutador", "Lutar às Cegas", "Ponto Cego", "Ataque Atordoante", "Ataque Poderoso", "Derrubar Agressivo", "De Pé", "Rasteira"],
    tecnicas: [],
    ataques: ["Chifres (perfuração)"],
    notas: "Especial (GAS p. 48): o narrador pode permitir a lista dos Tubarões, exceto Predador Aquático.",
    todo: ""
  },
  {
    id: "aranha", nome: "Aranhas", fonte: "H2 p. 35–36",
    exclusiva: "Gorudogumo", unitaria: false, quantidadeMaxima: 8, penalidadeNCQuantidade: 0, rinnegan: false,
    tamanhoMax: "Médio", tamanhoMinimo: "", falaHumano: false, inteligenciaZero: true,
    atributosPrincipais: ["des", "agi", "per"],
    pericias: ["atletismo", "furtividade", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: ["Kumo Ninpou (efeitos Canhão, Restringente e Algemar)"],
    aptidoes: ["Acuidade", "Ataque em Movimento", "Combate Defensivo", "Crítico Aprimorado", "De Pé", "Especialista", "Intuição", "Lutar às Cegas", "Maestria", "Mobilidade", "Oportunista", "Ponto Cego", "Reflexos", "Retirada Rápida", "Trespassar", "Velocista", "Ataque Atordoante", "Ataque Poderoso", "Potencializar [META]", "Perito", "Perícia Inata", "Resistência Maior (Vigor)", "Auxiliador Especialista", "Corpo Esguio", "Esquiva de Risco", "Agarrar Agressivo", "Imobilização", "Mestre da Criação", "Burro de Carga", "Furtividade Ágil"],
    tecnicas: ["Kinobori (sem consumo de chakra)", "Kyodaigumo (pré-req. Kuchiyose 6 (Aranhas); fala; tamanho até Imenso; H2 p. 36–37)", "Chuva de Aranhas (Kyodaigumo usa ação Padrão e invocador ação de Movimento cortando a bolsa; 4 grupos de 10, 1 de Vitalidade, dano de Kuchiyose comum NC −3, alvo flanqueado; custo não consta; H2 p. 36–37)", "Leito de Morte (ao receber o último ataque na cena, explode em teias: Algemar no maior nível possível no inimigo mais próximo, duração contínua; não morre, só retorna; H2 p. 36–37)"],
    ataques: ["Mordida (perfuração)", "Batida com o corpo (contusão)"],
    notas: "Baixo Intelecto: Inteligência sempre zero; não fala; obedece ordens simples (H2 p. 35). Invocação Numerosa: até 8 aranhas, todos no nível mais alto que o poder permitir; falham em qualquer teste de Habilidade e são capangas (H2 p. 35). Aranhas podem usar o efeito Canhão do Kumo Ninpou no nível igual ao limite de poder pelo NC, sem selos, expelindo a teia pela boca; também podem ter Restringente e Algemar (só estes) caso possuam Kumo Ninpou, sempre no maior nível possível e sem selos (H2 p. 35). Kyodaigumo: ao contrário das aranhas comuns, fala (Inteligência normal); única aranha que pode chegar a Imenso; Chuva de Aranhas: 4 grupos de 10 aranhas, cada grupo como 1 criatura com as precisões da Kyodaigumo (sem ajuste de tamanho), 1 de Vitalidade, dano padrão de Kuchiyose comum (NC −3), alvo flanqueado; Leito de Morte: ao receber o último ataque na cena, explode em teias (Algemar no maior nível possível) no inimigo mais próximo, por duração contínua; não morre, só retorna (H2 p. 36–37).",
    todo: ""
  },
  {
    id: "doki", nome: "Dokis", fonte: "H2 p. 106–107",
    exclusiva: "", unitaria: false, quantidadeMaxima: 3, penalidadeNCQuantidade: 1, penalidadeCapanga: 1, rinnegan: false,
    tamanhoMax: "Enorme", tamanhoMinimo: "", falaHumano: false, inteligenciaZero: true,
    atributosPrincipais: ["for", "des", "agi", "per"],
    pericias: ["acrobacia", "atletismo", "escapar", "prontidao", "procurar"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Ataque Atordoante", "Ataque em Movimento", "Ataque Giratório", "Ataque Poderoso", "Contragolpe", "Derrubar Agressivo", "Desarme Agressivo", "Especialista", "Furtividade Ágil (GAS p. 20)", "Guerreiro", "Lutador", "Perícia Inata", "Perito", "Ponto Cego", "Reflexos", "Resistência Maior", "Usar Arma", "Velocista"],
    tecnicas: ["Tadayou", "Kinobori"],
    ataques: [],
    notas: "Baixo Intelecto: Inteligência sempre zero; não fala; mentes sempre sob domínio da Flauta Demoníaca, precisando dela para serem controlados; não podem cair em Genjutsus ou efeitos mentais; sem mínimo de Inteligência do NC — os pontos podem ser redistribuídos (H2 p. 106). Controle por Melodia: para Comandar Parceiro é preciso usar a Flauta Demoníaca (Mateki); sem ela no turno, os Dokis ficam imóveis e só podem se defender (H2 p. 106). Testes de Furtividade ou Finta dos Dokis usam a Arte do invocador (com Perito: Arte e Perícia Inata: Arte); não sofrem penalidade de dano de parceiros nessas ações (H2 p. 106). Feitos para o Combate: apesar de serem Kuchiyoses comuns, as habilidades de combate só recebem −1 em vez do −3 usual (H2 p. 106). Invocação Tripla: máx. 3 criaturas; com 3, o NC máx. cai 1 nível (H2 p. 106). Doki nunca pode ser pré-requisito de Senjutsu (H2 p. 107). Ataque dos vermes (Shukyoku Daikyusetsu, H2 p. 108–109): dano = nível do Kuchiyose: Doki + ½ Arte do invocador; +1 com Perito ou Perícia Inata em Arte, 1×; não pode ser bloqueado; ignora dureza e absorção; alcance 6 m.",
    todo: ""
  },
  {
    id: "desenho", nome: "Desenhos Vivos", fonte: "H2 p. 27–28",
    exclusiva: "", unitaria: false, quantidadeMaxima: 2, formaAlternativa: true, rinnegan: false,
    tamanhoMax: "", tamanhoMinimo: "", falaHumano: false, inteligenciaZero: true,
    vitalidadeFixa: 1, semChakra: true,
    atributosPrincipais: ["for", "agi", "per"],
    pericias: ["acrobacia", "atletismo", "escapar", "furtividade", "procurar", "prontidao", "rastrear"],
    periciasExtras: [], poderes: [],
    aptidoes: ["Todas, exceto: Dano Extra, Diligente, Mestre dos Selos, Punho de Ferro, Usar Armadura Pesada, Aptidões de Técnica, Engenheiro, Ninja Médico, Químico, Aptidões Shinobi"],
    tecnicas: [],
    ataques: ["Corte, Esmagamento ou Perfuração (à escolha na criação)"],
    notas: "Forma alternativa do Kuchiyose Restrito via poder Pergaminho da Super Besta (pré-req. Sumi Ninpou 4; custo 2× nível usado; 1×/cena; 1 ou 2 desenhos; segue as regras do Kuchiyose Restrito com as diferenças abaixo — H2 p. 27–28). Todos os desenhos têm 1 de Vitalidade e nenhum chakra (não são afetados pela regra de chakra abaixo de 0); Não Inteligentes: Inteligência sempre zero, não podem ser alvo de efeitos puramente mentais; sem mínimo de Inteligência do NC — os pontos podem ser redistribuídos; Não vivos: apesar de terem Vitalidade e Vigor, não podem ser afetados por venenos ou doenças. Choujo Giga nunca pode ser pré-requisito de Senjutsu (H2 p. 27).",
    todo: ""
  }
];

/** Espécie por id ("" ou desconhecido → null). */
export function especiePorId(id) {
  return ESPECIES_KUCHIYOSE.find((e) => e.id === id) ?? null;
}

/** Lista de aptidões da espécie (GAS p.46–48): fora = aviso, exceção
 * entre parênteses na lista vira nota (ex.: Agarrar sem Lutador). */
export function validarAptidoesEspecieKuchiyose(especieId, aptidaoIds = []) {
  const especie = especiePorId(textoTrim(especieId));
  if (!especie) return { ok: false, especieId: textoTrim(especieId),
    foraDaLista: [], excecoes: [], avisos: ["Espécie de Kuchiyose desconhecida."] };
  const norm = (t) => textoOu(t).normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const permitidas = new Map(), excecoes = [];
  for (const entrada of especie.aptidoes ?? []) {
    const nome = textoOu(entrada).replace(/\s*\(.*\)\s*$/, "").trim();
    const apt = aptidaoPorNome(nome);
    if (apt) permitidas.set(apt.id, entrada);
    const par = /\(([^)]+)\)/.exec(textoOu(entrada));
    if (par) excecoes.push(`${nome}: ${par[1]}`);
  }
  const ids = (Array.isArray(aptidaoIds) ? aptidaoIds : [])
    .map((i) => textoTrim(i)).filter(Boolean);
  const foraDaLista = ids.filter((id) => !permitidas.has(id));
  return { ok: foraDaLista.length === 0, especieId: especie.id,
    foraDaLista, excecoes,
    avisos: foraDaLista.map((id) =>
      `${aptidaoPorId(id)?.nome ?? id} fora da lista de aptidões de ${especie.nome} (GAS p. 46–48; ${especie.fonte}).`) };
}

/** Espécie por nome (comparação sem acento/maiúscula — o nome vem da ficha). */
export function especiePorNome(nome) {
  // v2.41.0 (bloco 2) — correção: a linha do helper `norm` tinha
  // virado `return (texto ?? ...)` (`texto` inexistente).
  const norm = (t) => textoOu(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); // onda 193
  return ESPECIES_KUCHIYOSE.find((e) => norm(e.nome) === norm(nome)) ?? null;
}

/**
 * NC máx. da invocação (LB p. 225): 2 × nível usado; com mais de 1
 * criatura, cai o valor de `penalidadeNCQuantidade` da espécie
 * (padrão 2 — LB p. 225; 0 na numerosa — LB p. 228/H1 p. 8/H2 p. 35;
 * 1 nos Dokis — H2 p. 106). Sem piso 4: a ficha tem mínimo NC 4,
 * mas invocar abaixo de 4 é possível (LB p. 226).
 */
export function ncMaximoKuchiyose(nivelPoder, quantidade = 1, especie = null) {
  const nivel = inteiroEntre(nivelPoder, 0, 10);
  const qtd = inteiroEntre(quantidade, 1, 99, 1);
  const penalidade = qtd > 1 ? inteiroEntre(lerSeguro(especie, "penalidadeNCQuantidade"), 0, 99, 2) : 0; // onda 244
  return Math.max(0, 2 * nivel - penalidade);
}

/** Custo de chakra do poder Kuchiyose (LB p. 224): 2 × nível usado, qualquer que seja a quantidade. */
export function custoChakraKuchiyose(nivelPoder) {
  return 2 * inteiroEntre(nivelPoder, 0, 10);
}

/** Usos por cena do poder Kuchiyose (LB p. 224): 1; como Hijutsu, +1 (H1 p. 22). */
export function usosPorCenaKuchiyose(comoHijutsu) {
  return ligadoOu(comoHijutsu) ? 2 : 1;
}

/** Quantidade máx. de criaturas por uso (LB p. 224; numerosa/unitária por espécie). */
export function quantidadeMaximaKuchiyose(especie) {
  return inteiroEntre(lerSeguro(especie, "quantidadeMaxima"), 1, 99, 2); // onda 244
}

/** Kuchiyose é poder à parte (LB p. 224): ação Padrão, custo
 * 2×nível usado, fichas de invocação selecionadas da mesma espécie,
 * quantidade/NC pelos tetos da espécie. Não é um efeito solto. */
export function validarSelecaoKuchiyose({ nivelPoder = 0, fichas = [] } = {}) {
  const lista = Array.isArray(fichas) ? fichas.filter(Boolean) : [];
  const avisos = [];
  const nivel = inteiroEntre(nivelPoder, 0, 10);
  if (!lista.length) avisos.push("Selecione ao menos uma ficha de invocação na aba Kuchiyose.");
  if (lista.some((f) => f.type !== "invocacao")) avisos.push("Só fichas de invocação feitas no sistema podem ser selecionadas.");
  const especies = [...new Set(lista.map((f) => textoTrim(f.system?.kuchiyose?.especie)).filter(Boolean))];
  if (especies.length !== 1) avisos.push("Selecione fichas de uma única espécie.");
  const especie = especiePorId(especies[0] ?? "");
  if (lista.length && !especie) avisos.push("Espécie da ficha selecionada não consta no catálogo.");
  const quantidade = lista.length;
  if (especie && quantidade > quantidadeMaximaKuchiyose(especie))
    avisos.push(`Quantidade máxima por uso: ${quantidadeMaximaKuchiyose(especie)} (${especie.nome}).`);
  const ncMaximo = especie ? ncMaximoKuchiyose(nivel, quantidade, especie) : 0;
  if (lista.some((f) => inteiroEntre(f.system?.nivel, 0, 99) > ncMaximo))
    avisos.push(`NC da ficha acima do máximo ${ncMaximo} para Kuchiyose ${nivel} com ${quantidade} criatura(s).`);
  return { ok: avisos.length === 0, avisos, acao: "Padrão",
    custo: custoChakraKuchiyose(nivel), quantidade,
    especieId: especie?.id ?? "", especie, ncMaximo };
}

/** Pontos de poder da invocação (LB p. 226): 1 a cada 2 NC completos. */
export function pontosPoderInvocacao(nc) {
  return Math.floor(inteiroEntre(nc, 0, 99) / 2);
}

/**
 * Vitalidade máx. da invocação (LB p. 226): regra comum pela
 * metade, arredondando p/ cima (LB p. 27). Desenhos têm
 * Vitalidade fixa 1 (H2 p. 27–28).
 */
export function vitalidadeMaximaInvocacao(vigor, nc, especie = null) {
  // Onda 244: fixa crua (Symbol/string lixo/getter) não vira máximo.
  const fixa = finitoOu(lerSeguro(especie, "vitalidadeFixa"), NaN);
  if (Number.isFinite(fixa)) return Math.max(0, Math.floor(fixa));
  return Math.ceil((10 + 3 * inteiroEntre(vigor, 0, 999)
    + 5 * inteiroEntre(nc, 0, 99)) / 2);
}

/**
 * Máximos de recurso na CRIAÇÃO/importação (Onda 68, preCreateActor):
 * mesma conta do prepareDerivedData (data/actor.mjs), a partir dos
 * dados de criação — shinobi/NPC cheios, invocação pela metade
 * (LB p. 226–227, desenhos sem chakra H2 p. 27–28), marionete sem
 * Vitalidade/Chakra próprios e Absorção = 5×Mecanismos ± tamanho
 * (H2 p. 89). Corpulência/Chakra Expandido/Rinnegan pelo clã/itens
 * de criação. Retorna {vitalidade, chakra, absorcaoMarionete}.
 */
export function maximosRecursosCriacao(tipo, system = {}, items = []) {
  // Onda 124: system/items crus (null, objeto, entrada null) não
  // lançam nem divergem do derivado — NC null volta ao padrão 4.
  // Onda 229: getter em system/item fecha como campo ausente.
  const bruto = system && typeof system === "object" ? system : {};
  const atr = lerSeguro(bruto, "atributos");
  const mar = lerSeguro(bruto, "marionete");
  const kuc = lerSeguro(bruto, "kuchiyose");
  const ident = lerSeguro(bruto, "identidade");
  system = { nivel: lerSeguro(bruto, "nivel"), tamanho: lerSeguro(bruto, "tamanho"),
    atributos: { vig: { valor: lerSeguro(lerSeguro(atr, "vig"), "valor") },
      esp: { valor: lerSeguro(lerSeguro(atr, "esp"), "valor") } },
    marionete: mar && typeof mar === "object" ? {
      mecanismos: lerSeguro(mar, "mecanismos"), tamanho: lerSeguro(mar, "tamanho"),
      conjuntoAkahigi: lerSeguro(mar, "conjuntoAkahigi") } : mar,
    kuchiyose: { especie: lerSeguro(kuc, "especie") },
    identidade: { claId: lerSeguro(ident, "claId"), cla: lerSeguro(ident, "cla") } };
  const listaItens = itensCriacaoSeguros(items)
    .filter((i) => i && typeof i === "object");
  // Onda 103: criação = mesma conta do derivado (NC/atributo inteiros
  // nos tetos do schema), sem máximo fracionário divergente.
  const nc = inteiroEntre(system.nivel, 1, 99, 4);
  const vig = inteiroEntre(system.atributos?.vig?.valor, 0, 99);
  const esp = inteiroEntre(system.atributos?.esp?.valor, 0, 99);
  const fv = tamanhoPorId(tamanhoIdPorNome(system.tamanho ?? "Médio") ?? "medio")?.forcaVigor ?? 0;
  // Onda 77: clã pelo id, pelo NOME legado ou pelo container
  // possuído (claIdDoAtor, mesma fonte do derivado) — só claId
  // prendia Uzumaki/Akimichi importado abaixo do máximo real.
  const claId = claIdDoAtor({ system, items: listaItens });
  let chakra = 10 + 3 * esp;
  if (claId === "uzumaki" || temTalentoId(listaItens, "chakraExpandido"))
    chakra = Math.ceil(chakra * 1.5); // +50% p/ cima (LB p.27)
  if (listaItens.some((i) => i?.type === "hijutsu"
    && idHijutsuItem(i) === "rinnegan")) chakra = Math.floor(chakra * 0.9);
  // Onda 77: teto da absorção é o da armadura VESTIDA (maior
  // única, LB p. 135–136); sem vestida, null = não prender o
  // campo manual legado.
  const vestidas = listaItens.filter((i) => i?.type === "equipamento"
    && ligadoOu(i.system?.vestida)
    && (textoTrim(i.system?.tipo).toLowerCase() === "armadura" // onda 244: espaços
      || textoTrim(i.system?.categoria).toLowerCase().startsWith("armadura")));
  const absorcaoArmadura = vestidas.length
    ? Math.min(999, Math.max(0, ...vestidas.map((i) =>
      inteiroEntre(i.system?.absorcao, 0, 999)))) : null;
  if (tipo === "marionete") {
    const m = system.marionete ?? {};
    return { vitalidade: 0, chakra: 0, absorcaoArmadura,
      absorcaoMarionete: absorcaoMarionete(inteiroEntre(m.mecanismos, 0, 99),
        m.tamanho ?? "Média", ligadoOu(m.conjuntoAkahigi)) };
  }
  if (tipo === "invocacao") {
    const especie = especiePorId(system.kuchiyose?.especie ?? "");
    return { vitalidade: vitalidadeMaximaInvocacao(vig + fv, nc, especie),
      chakra: especie?.semChakra ? 0 : chakra, absorcaoMarionete: 0,
      absorcaoArmadura };
  }
  const vigEfetivo = vig + fv;
  const corpulencia = claId === "akimichi"
    || temTalentoId(listaItens, "corpulencia");
  return { vitalidade: 10 + 3 * vigEfetivo + 5 * nc
      + (corpulencia ? 3 * vigEfetivo : 0),
    chakra, absorcaoMarionete: 0, absorcaoArmadura };
}

/**
 * Dano base corpo-a-corpo da invocação (LB p. 227): Força − 3
 * (mínimo 3); +1 com arma marcial. Não usa Força÷2 nem dano de arma.
 */
export function danoCorpoACorpoInvocacao(forca, armaMarcial = false) {
  return Math.max(3, inteiroEntre(forca, 0, 999) - 3) + (ligadoOu(armaMarcial) ? 1 : 0);
}

/**
 * Penalidade de capanga da invocação (LB p. 224): −3 nas habilidades
 * de combate e nas dificuldades de efeitos/técnicas; Dokis −1
 * (H2 p. 106). 0 quando não é capanga.
 */
export function penalidadeCapangaKuchiyose(especie, capanga) {
  if (!ligadoOu(capanga)) return 0;
  return inteiroEntre(lerSeguro(especie, "penalidadeCapanga"), 0, 99, 3); // onda 244
}

/** Ordem dos tamanhos (LB p. 271–272) para comparar mínimo/máximo. */
const ORDEM_TAMANHO = ["Minúsculo", "Diminuto", "Miúdo", "Pequeno", "Médio", "Grande", "Enorme", "Imenso", "Colossal", "Incrível"];

/**
 * Valida o tamanho da invocação (LB p. 227, 271–272): Miúdo mín. NC 14;
 * Pequeno máx. NC 8; Grande mín. NC 12; Enorme mín. NC 14; Imenso
 * mín. NC 16. Também respeita tamanhoMax/tamanhoMinimo da espécie.
 * @returns {{ok:boolean, avisos:string[]}}
 */
export function validarTamanhoInvocacao(ncBruto, tamanho, especie = null) {
  const avisos = [];
  // Onda 103: NC inválido avisa — NaN calado furava o gate de tamanho.
  const ncValido = ncBruto !== null && ncBruto !== ""
    && Number.isFinite(finitoOu(ncBruto, NaN));
  const nc = ncValido ? inteiroEntre(ncBruto, 0, 99) : 0;
  if (!ncValido) avisos.push("NC da invocação inválido — confira o NC antes do tamanho (LB p. 227).");
  // Onda 145: caixa/acento/espaço normalizam (idem tamanho do ator)
  // — "grande" furava o gate de NC; tamanho lixo avisa, não passa.
  const nome = tamanhoPorId(tamanhoIdPorNome(tamanho ?? "Médio"))?.nome ?? null;
  if (!nome) avisos.push("Tamanho da invocação inválido — confira o tamanho (LB p. 227).");
  const idx = nome ? ORDEM_TAMANHO.indexOf(nome) : -1;
  const limites = { "Miúdo": { min: 14 }, "Pequeno": { max: 8 }, "Grande": { min: 12 }, "Enorme": { min: 14 }, "Imenso": { min: 16 } };
  const lim = (nome && limites[nome]) ?? null;
  if (lim?.min != null && nc < lim.min) avisos.push(`Tamanho ${nome} exige NC ${lim.min} ou maior (LB p. 227).`);
  if (lim?.max != null && nc > lim.max) avisos.push(`Tamanho ${nome} só até NC ${lim.max} (LB p. 227).`);
  // Onda 244: espécie lida segura uma vez (getter/Symbol lançava).
  const espNome = textoTrim(lerSeguro(especie, "nome")) || "Espécie";
  const espMax = lerSeguro(especie, "tamanhoMax");
  const espMin = lerSeguro(especie, "tamanhoMinimo");
  const espFonte = textoTrim(lerSeguro(especie, "fonte"));
  const maxNome = tamanhoPorId(tamanhoIdPorNome(espMax ?? ""))?.nome;
  const minNome = tamanhoPorId(tamanhoIdPorNome(espMin ?? ""))?.nome;
  if (maxNome && idx > ORDEM_TAMANHO.indexOf(maxNome)) avisos.push(`${espNome} é limitada a tamanho ${textoTrim(espMax)} (${espFonte}).`);
  if (minNome && idx >= 0 && idx < ORDEM_TAMANHO.indexOf(minNome)) avisos.push(`${espNome} tem tamanho mínimo ${textoTrim(espMin)} (${espFonte}).`);
  return { ok: avisos.length === 0, avisos };
}

/**
 * Valida um uso do poder Kuchiyose — só AVISA, nunca bloqueia.
 * @returns {{ok:boolean, avisos:string[]}}
 */
export function validarKuchiyose(entrada = {}) {
  // Onda 244: entrada lida segura (getter lançava na desestruturação).
  let especieId = lerSeguro(entrada, "especieId"),
    nivelPoder = lerSeguro(entrada, "nivelPoder"),
    quantidade = lerSeguro(entrada, "quantidade") ?? 1,
    nc = lerSeguro(entrada, "nc"), tamanho = lerSeguro(entrada, "tamanho");
  const espirito = lerSeguro(entrada, "espirito"),
    inteligencia = lerSeguro(entrada, "inteligencia"),
    temCla = lerSeguro(entrada, "temCla"),
    temOutroHijutsu = lerSeguro(entrada, "temOutroHijutsu"),
    comoHijutsu = lerSeguro(entrada, "comoHijutsu");
  const avisos = [];
  const especie = especiePorId(especieId ?? "");
  if (!especie) avisos.push("Escolha a espécie da invocação (LB p. 224–232).");
  if (inteiroEntre(espirito, 0, 99) < 6 && inteiroEntre(inteligencia, 0, 99) < 6) avisos.push("Pré-requisito do poder Kuchiyose: Espírito ou Inteligência 6 (LB p. 224).");
  quantidade = inteiroEntre(quantidade, 1, 99, 1);
  nivelPoder = inteiroEntre(nivelPoder, 0, 10);
  const qtdMax = quantidadeMaximaKuchiyose(especie);
  if (quantidade > qtdMax) avisos.push(`Quantidade máxima por uso: ${qtdMax} (${especie?.nome ?? "Kuchiyose"} — ${especie?.fonte ?? "LB p. 224"}).`);
  const ncMax = ncMaximoKuchiyose(nivelPoder, quantidade, especie);
  const ncValido = nc !== null && nc !== undefined && nc !== ""
    && Number.isFinite(finitoOu(nc, NaN));
  if (!ncValido) avisos.push("NC da invocação inválido — confira o NC (LB p. 224).");
  else if (inteiroEntre(nc, 0, 99) > ncMax) avisos.push(`NC da invocação (${inteiroEntre(nc, 0, 99)}) acima do máximo ${ncMax} para Kuchiyose ${nivelPoder} com ${quantidade} criatura(s) (LB p. 224).`);
  if (tamanho) avisos.push(...validarTamanhoInvocacao(nc, tamanho, especie).avisos);
  if (!ligadoOu(comoHijutsu) && (ligadoOu(temCla) || ligadoOu(temOutroHijutsu))) avisos.push("Kuchiyose como poder comum com clã ou outro hijutsu: as invocações são capangas, −3 de precisão em habilidades de combate e dificuldades de efeitos/técnicas (LB p. 224).");
  return { ok: avisos.length === 0, avisos };
}

/* ==========================================================================
 * v1.7.0 — KUGUTSU (H2 p. 85–103; planilha, aba KUGUTSU)
 * --------------------------------------------------------------------------
 * A marionete é tratada como um personagem (H2 p. 86): tem Absorção
 * como "vida" (a 0 fica inutilizável), dureza de corpo 1, deslocamento
 * próprio e dispositivos como armas exclusivas. Os ataques e as defesas
 * usam as Habilidades de Combate do marionetista (CD p/ atacar;
 * Antecipar/Evadir/Ajudar Aliado com as precisões dele — H2 p. 86).
 *
 * Campos dos dispositivos: slot ("Leve" | "Padrão" | "Pesado" |
 * "Leve/Padrão" = pode ser comprado como qualquer um dos dois |
 * "Especial" = não ocupa slot normal — ver efeito); danoArma (0 =
 * sem dano de arma); usos (null = ilimitado; número = usos por slot,
 * restaurados na Vila — H2 p. 91); requerMecanismos (0 = nenhum);
 * efeito (só o que ESTÁ no livro); todo (o que NÃO CONSTA).
 * ========================================================================== */

/**
 * Lista de dispositivos (H2 p. 92–96; tabela-resumo p. 103).
 * Ordem alfabética, como na tabela do livro.
 */
export const DISPOSITIVOS_KUGUTSU = [
  {
    id: "armadura", nome: "Armadura", slot: "Pesado", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 92",
    efeito: "Revestimento metálico rígido. Adiciona +1 de dureza de corpo à marionete (total 2), mas reduz o alcance de controle dela para Curto (5 m + 1 m por nível de Espírito). Com Mecanismos 14, adiciona +2 de dureza de corpo (total 3).",
    todo: ""
  },
  {
    id: "armazem", nome: "Armazém", slot: "Pesado", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 92",
    efeito: "Compartimento com interior próprio para carregamento de cargas. Equivale a 3, 6 e 9 compartimentos para marionetes Pequenas, Médias e Grandes, respectivamente. Adicionar ou retirar qualquer quantidade de itens nos compartimentos custa uma Ação de Movimento. Não é possível alojar criaturas, pergaminhos ou outras marionetes.",
    todo: ""
  },
  {
    id: "bau", nome: "Baú", slot: "Pesado", danoArma: 0, usos: null, requerMecanismos: 10, fonte: "H2 p. 92–93",
    efeito: "Interior oco que serve para prender pessoas ou alojar o usuário. Para prender um alvo, empurre-o até o baú com a aptidão Arremessar ou a manobra Empurrar. Abrir o baú é uma Ação Padrão e fechá-lo é uma Ação Livre. Enquanto estiver num baú com orifícios, o inimigo é Indefeso para ataques de fora do Baú e pode sofrer Golpes de Misericórdia com o dispositivo Facas Ocultas (um só alvo por vez). Manter alvos presos no baú requer gastar uma ação padrão todo início do turno da marionete. O alvo pode tentar sair forçando a abertura (Força, Dif 9 + Mecanismos) ou quebrando a marionete ao zerar sua absorção. O baú tem espaço para uma única criatura do mesmo tamanho da marionete, ou até três para cada tamanho superior. Com Mecanismos 16, pode alojar o usuário como ação livre e duração permanente (deslocamento 10 m na marionete). Apenas uma das marionetes pode possuir este dispositivo.",
    todo: ""
  },
  {
    id: "bombas", nome: "Bombas", slot: "Leve/Padrão", danoArma: 0, usos: 5, requerMecanismos: 0, fonte: "H2 p. 93",
    efeito: "Instala bombas de fumaça, luminosas ou projéteis com tarjas explosivas. Como slot Padrão, a nuvem de fumaça pode ser expelida a partir de um cano, assumindo o formato de uma esfera de diâmetro 5 m + 1 m por nível de Mecanismos. A Bomba de Fumaça pode ser venenosa e segue as mesmas regras das Bombas de Fumaça comuns. Limite de 5 usos para cada slot. Os efeitos das bombas usadas seguem as regras das Ferramentas Utilitárias (v1.3.0) — o jogador escolhe qual bomba usa.",
    todo: ""
  },
  {
    id: "caboAco", nome: "Cabo de Aço", slot: "Padrão", danoArma: 2, usos: null, requerMecanismos: 0, fonte: "H2 p. 93",
    efeito: "Cabo flexível com uma lança de ferro na ponta, usado para ataques à distância, com dano de arma 2. Alcance base: Curto (5 m + 1 m por Espírito) — regra geral de Kugutsu (H2 p. 87), pois o dispositivo não declara alcance próprio. Gastando dois slots Padrão, aumente o alcance desse dispositivo em +1 m por nível de Mecanismos. Pode ser embebido em veneno.",
    todo: ""
  },
  {
    id: "capsulaPergaminho", nome: "Cápsula de Pergaminho", slot: "Leve/Padrão", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 93",
    efeito: "Cápsulas escondidas que funcionam como 1 compartimento de pergaminhos de jutsus, do poder Fuuinjutsu. Armazena jutsus que o marionetista conheça ou de algum aliado, com os mesmos parâmetros de quem o conjurou, seguindo as regras do poder Fuuinjutsu. Usar o dispositivo requer a mesma ação que seria necessária para usar aquilo que foi selado. O marionetista usa o pergaminho gastando seu próprio Chakra. Como slot Padrão, a capacidade sobe para 3 compartimentos por slot.",
    todo: ""
  },
  {
    id: "chakraCortante", nome: "Chakra Cortante", slot: "Padrão", danoArma: 2, usos: null, requerMecanismos: 0, fonte: "H2 p. 93",
    efeito: "Chakra moldado em formatos cortantes através da marionete. O ataque é considerado energizado, com dano de arma 2. Com Mecanismos 8, passa a possuir dano de arma 3 e ignora 1 de Dureza.",
    todo: ""
  },
  {
    id: "damaFerro", nome: "Dama de Ferro", slot: "Pesado", danoArma: 0, usos: 5, requerMecanismos: 0, fonte: "H2 p. 93",
    efeito: "Como o Baú, mas a parte interna tem 2 de dureza de corpo e não há abertura para facas: a vítima não pode sofrer Golpes de Misericórdia como no Baú. No momento em que a vítima é aprisionada e no início de cada um de seus turnos dentro da Dama de Ferro, ela sofre dano fixo igual ao nível de Mecanismos. Limite de 5 usos para cada slot. Pode ser embebida em Veneno.",
    todo: ""
  },
  {
    id: "dispositivoRobusto", nome: "Dispositivo Robusto", slot: "Especial", danoArma: 0, usos: null, requerMecanismos: 10, fonte: "H2 p. 93",
    efeito: "Escolha um dispositivo de ataque da lista. Gastando um slot Padrão adicional ao custo desse dispositivo, você o torna maior e mais destrutivo: adicione +3 de bônus de dano ao dispositivo (até um limite de Mecanismos + 3 de dano base), mantendo seus efeitos. O ataque desse dispositivo tem recarga automática de duas rodadas após o uso e não permite controlar outras marionetes na rodada em que usá-lo.",
    todo: ""
  },
  {
    id: "divisaoCorpo", nome: "Divisão do Corpo", slot: "Pesado", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 93–94",
    efeito: "A marionete é capaz de ter seus membros e cabeça separados do corpo, com uma ação livre, e manipulados separadamente pelo controlador. Pode usar a divisão do corpo para fugir de prisões e agarramentos, sem a necessidade de testes. Enquanto não volta ao normal, a marionete não pode defender ou atacar (exceto com Facas Ocultas). Ela volta ao normal no final de seu turno.",
    todo: ""
  },
  {
    id: "escudoChakra", nome: "Escudo de Chakra", slot: "Padrão", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 94",
    efeito: "Dispositivo que se abre no formato de uma hélice e pode receber chakra do controlador, funcionando como um escudo circular de 2 m de diâmetro. Tem dureza igual a 1 por nível de Mecanismos. Usar o Escudo de Chakra é uma manobra de Defender com Técnica que pode ser feita como reação para defender a si próprio, a marionete ou um aliado. Caso o dano supere a dureza, ela não é reduzida pelas regras comuns, porém o dano excedente é sofrido diretamente na absorção da marionete. Não é possível defender ataques em área com Escudo de Chakra. Com uma Ação de Movimento da marionete, e ao custo de 2 de chakra, pode movê-la para próximo de si ou um aliado e utilizar este dispositivo na defesa; para isso é necessário que a marionete possa parar adjacente ao aliado que será protegido.",
    todo: ""
  },
  {
    id: "facasOcultas", nome: "Facas Ocultas", slot: "Padrão", danoArma: 2, usos: null, requerMecanismos: 0, fonte: "H2 p. 94",
    efeito: "Várias facas escondidas pela estrutura, usadas para atacar corporalmente ou à distância, com dano de arma 2. Quando o alvo é atacado por essas facas pela primeira vez, deve passar em um teste de Prontidão (Dif 9 + Mecanismos) ou ficará fintado. A partir da segunda vez, o truque não tem mais efeito. Com Mecanismos 12, pode gastar dois slots Padrão nesse dispositivo para moldar as Facas Ocultas em formatos longos e engrenados, com 5 m de alcance e dano de arma 3. Entretanto, as facas não podem mais ser usadas com o dispositivo Divisão do Corpo. Podem ser embebidas em veneno.",
    todo: ""
  },
  {
    id: "jatoAgua", nome: "Jato D'Água Cortante", slot: "Leve/Padrão", danoArma: 3, usos: 5, requerMecanismos: 0, fonte: "H2 p. 94",
    efeito: "Jato fino de água de alta pressão capaz de cortar ou perfurar, usado como ataque à distância com 3 de dano de arma. Com Mecanismos 8, pode comprar como slot Padrão para ignorar 2 de dureza. Com Mecanismos 10, pode moldar a área de efeito para um ataque em Linha de 1 m por nível de Mecanismos. Limite de 5 usos para cada slot.",
    todo: ""
  },
  {
    id: "kousenDupla", nome: "Kousen Dupla", slot: "Padrão", danoArma: 3, usos: null, requerMecanismos: 0, fonte: "H2 p. 94",
    efeito: "Linhas de aço usadas por duas marionetes ao mesmo tempo para realizar um ataque à distância. Para usar, é necessário que duas marionetes possuam o dispositivo, estejam a até 3 m uma da outra e não possuam restrições de movimento. O ataque é em conjunto e exige Ação Completa de ambas as marionetes para investir e atacar em uma área de linha de alcance Curto (5 m + 1 m por nível de Espírito), limitado ao alcance de controle, com dano de arma 3 e +1 de precisão. As marionetes utilizadas param no final do alcance. As penalidades da manobra Investida são aplicadas em ambas as marionetes após o ataque. Podem ser embebidas em Veneno.",
    todo: ""
  },
  {
    id: "lancaChamas", nome: "Lança-Chamas", slot: "Leve/Padrão", danoArma: 3, usos: 5, requerMecanismos: 0, fonte: "H2 p. 94",
    efeito: "Canhão de fogo usado como ataque à distância com 3 de dano de arma. Com Mecanismos 8, pode comprar como um slot Padrão para atingir alvos em uma área de cone, com tamanho de 1 m por nível de Mecanismos. Limite de 5 usos para cada slot.",
    todo: ""
  },
  {
    id: "maquinarioAvancado", nome: "Maquinário Avançado", slot: "Pesado", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 94",
    efeito: "Mecanismo capaz de direcionar chakra às juntas da marionete para torná-la mais rápida e precisa. Ao custo de uma Ação de Movimento, pode gastar 2 de chakra para adicionar +1 de dano base a qualquer dispositivo ou +15 m de alcance a algum de ataque à distância. É possível adicionar os dois bônus distintos de uma vez, pagando o custo de chakra de cada um. Os bônus duram até o fim da rodada.",
    todo: ""
  },
  {
    id: "marioneteArmada", nome: "Marionete Armada", slot: "Especial", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 94–95",
    efeito: "A marionete com este dispositivo dispensa todos os slots de dispositivos que pode ter. Em troca, torna-se uma marionete especialista em combate armado ofensivo, podendo empunhar armas e realizar ataques desarmados. Ainda precisa atender aos pré-requisitos das armas para usá-las, substituindo Força ou Destreza por Mecanismos. Ela pode sacar e recuperar armas caídas com uma ação livre, e as armas podem ser embebidas em veneno. Pode comprar as aptidões: Ambidestria, Arremessador de Utilitários, Arremessador Eficiente, Ataque em Movimento, Atirador, Crítico Aprimorado, Desarme à Distância, Dano Extra, Especialista, Flechada no Joelho, Fuuma Shuriken Kousen, Guerreiro, Instância de Falange, Lutador, Mira Apurada, Punho de Ferro, Tiro Longo, Tiro Preciso, Trespassar, Usar Arma, Usar Pólvora, Utilitarista Rápido; e todas as Aptidões de Manobra (exceto Apanhar Objetos, Bloquear Arma, Contragolpe e Estilo Zui Quan). Pode usar todas as armas simples e marciais, exceto Arcos de qualquer tipo e Leque Gigante.",
    todo: "Os ataques da Marionete Armada usam as armas da ficha (equipamentos) — o jogador escolhe a arma empunhada na hora; o dano segue a regra da arma, com Mecanismos no lugar de Força/Destreza."
  },
  {
    id: "membroElastico", nome: "Membro Elástico", slot: "Padrão", danoArma: 2, usos: null, requerMecanismos: 0, fonte: "H2 p. 95",
    efeito: "A marionete tem membros que podem ser alongados para realizar ataques corporais à distância, com dano de arma 2. Pode ser rotacionado como reação para bloquear projéteis (teste de CD). Gastando dois slots Padrão, pode utilizar manobras especiais à distância com −2 de precisão. Essa penalidade de precisão não é alterada pela aptidão Lutador. Com Mecanismos 12, diminua a penalidade de precisão para −1 em caso de usar manobras especiais à distância.",
    todo: ""
  },
  {
    id: "parede", nome: "Parede", slot: "Pesado", danoArma: 0, usos: null, requerMecanismos: 0, fonte: "H2 p. 95",
    efeito: "Apenas marionetes Grandes. Parede grande e espessa que pode ser impulsionada e erguida por chakra para defender ataques em área. A parede funciona como um escudo circular de 3 m de diâmetro e dureza 2 + 1 por nível de Mecanismos. Caso o dano supere a dureza, ela não é reduzida pelas regras comuns, porém o dano excedente é sofrido diretamente na absorção da marionete. Usar a Parede é uma manobra de Defender com Técnica que custa chakra igual a Mecanismos / 2, requer uma Ação de Movimento e um teste de LM+2, podendo defender a marionete ou até três criaturas médias que estejam atrás dela no momento do ataque, incluindo o próprio marionetista.",
    todo: ""
  },
  {
    id: "projeteis", nome: "Projéteis", slot: "Leve/Padrão", danoArma: 1, usos: 10, requerMecanismos: 0, fonte: "H2 p. 95",
    efeito: "Várias kunais, shurikens ou senbons armazenadas que são disparadas com extrema velocidade e força em direção ao alvo, com dano de arma 1. Com Mecanismos 8, pode comprar como slot Padrão, podendo lançar um torpedo para cima que em seguida gira no ar, lançando incontáveis projéteis, como um ataque em área. Essa chuva de projéteis tem área circular de 1 m de diâmetro por nível de Mecanismos, com dano de arma 2. Limite de 10 usos para cada slot. Podem ser embebidos em veneno.",
    todo: ""
  }
];

/** Dispositivo de Kugutsu por id ("" ou desconhecido → null). */
export function dispositivoKugutsuPorId(id) {
  return DISPOSITIVOS_KUGUTSU.find((d) => d.id === id) ?? null;
}

/** Dispositivo de Kugutsu por nome (insensível a maiúsculas — p/ itens criados à mão). */
export function dispositivoKugutsuPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return DISPOSITIVOS_KUGUTSU.find((d) => d.nome.toLowerCase() === n) ?? null;
}

/** v3.44.0 (Onda 35) — dispositivo do item: id manda; nome só legado. */
export function dispositivoKugutsuDoItem(itemBruto) {
  const item = itemCriacaoSeguro(itemBruto); // onda 238
  const id = textoTrim(item?.system?.dispositivoId);
  return id ? dispositivoKugutsuPorId(id)
    : dispositivoKugutsuPorNome(item?.name ?? "");
}

/**
 * Aptidões restritas do Kugutsu (H2 p. 85–103).
 * `restrita: true` — compradas como talento restrito (ver ficha).
 * Kurohigi tem `niveis` cumulativos (H2 p. 96–97): compra-se a aptidão
 * uma só vez e os benefícios dos níveis chegam ao cumprir os
 * pré-requisitos. Hitokugutsu tem `partes` Parcial/Completa (H2 p. 98–100).
 */
export const APTIDOES_KUGUTSU = [
  {
    id: "kugutsu", nome: "Kugutsu (Marionetes)", fonte: "H2 p. 85–86", restrita: true, gratuita: false,
    preRequisitos: [{ tipo: "pericia", id: "mecanismos", valor: 4 }, { tipo: "manual", texto: "Aptidão Engenheiro" }],
    efeito: "Pode construir e utilizar marionetes em combate. Sacar ou invocar marionete: ação livre. Conectar os fios de chakra: ação parcial, 1 de chakra por marionete (duração sustentada; enquanto controla uma marionete, não pode usar qualquer outra técnica ou poder, exceto os jutsus aplicáveis: Henge, Kawarimi e Imergir). Alcance de controle Médio (10 m + 2 m por nível de Espírito); alcance dos ataques à distância Curto (5 m + 1 m por nível de Espírito); deslocamento da marionete 10 m + ½ Prestidigitação. A marionete usa as Habilidades de Combate do marionetista (CD para atacar; Antecipar, Evadir e Ajudar Aliado com as precisões dele).",
    niveis: null, partes: null, todo: ""
  },
  {
    id: "estrangular", nome: "Estrangular", fonte: "H2 p. 96", restrita: true, gratuita: false,
    preRequisitos: [{ tipo: "pericia", id: "mecanismos", valor: 12 }, { tipo: "manual", texto: "Exclusivo para marionete" }],
    efeito: "Ao ser bem-sucedido em um teste de Agarrar, pode imediatamente começar a estrangular o alvo com sua marionete enquanto mantém a manobra. Além de sofrer a condição agarrado, o alvo também sofre sufocamento, com teste de resistência de Dif 8 + Mecanismos e dano fixo de sufocamento igual ao nível de Mecanismos. As demais regras da manobra agarrar e de sufocamento são mantidas.",
    niveis: null, partes: null, todo: ""
  },
  {
    id: "kurohigi", nome: "Kurohigi — Estilo Secreto Negro", fonte: "H2 p. 96–97", restrita: true, gratuita: false,
    preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "pericia", id: "prestidigitacao", valor: 6 }, { tipo: "pericia", id: "mecanismos", valor: 6 }],
    efeito: "Torna-se proficiente no controle de marionetes e pode controlar uma marionete a mais para cada nível desta aptidão, além de fazer marionetes maiores. Compra-se a aptidão somente uma vez, ganhando os benefícios dos níveis ao atingir seus pré-requisitos. As regras dos níveis são cumulativas.",
    niveis: [
      { nivel: 1, preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "pericia", id: "prestidigitacao", valor: 6 }, { tipo: "pericia", id: "mecanismos", valor: 6 }], efeito: "Pode confeccionar e controlar marionetes Médias. Normal: sem Kurohigi, somente marionetes Pequenas." },
      { nivel: 2, preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "pericia", id: "prestidigitacao", valor: 10 }], efeito: "Pode controlar duas marionetes por vez. Quando atacar com mais de uma marionete, divida o dano de cada uma pelo número de ações padrões usadas que causam dano (ou tentam causar). Todos os dispositivos ganham +1 de dano de arma." },
      { nivel: 3, preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "pericia", id: "prestidigitacao", valor: 12 }, { tipo: "pericia", id: "mecanismos", valor: 12 }], efeito: "Pode controlar 3 marionetes, mas só pode agir com 2 por rodada (atacar ou defender com dispositivos). Ainda pode deslocar a terceira e Antecipar ou Evadir ataques com ela. Pode confeccionar marionetes Grandes, mas só pode controlar uma única marionete Grande (as demais devem ser menores). Todos os dispositivos ganham +1 de dano de arma (total +2)." },
      { nivel: 4, preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "pericia", id: "prestidigitacao", valor: 14 }], efeito: "Pode controlar até 4 marionetes, mas está limitado a agir com até 3 por rodada. Ainda pode deslocar e reagir com a quarta marionete. Todos os dispositivos ganham +1 de dano de arma (total +3)." }
    ],
    partes: null, todo: ""
  },
  {
    id: "shirohigi", nome: "Shirohigi", fonte: "H2 p. 97–98", restrita: true, gratuita: false,
    preRequisitos: [{ tipo: "aptidao", id: "kurohigi" }, { tipo: "pericia", id: "mecanismos", valor: 16 }, { tipo: "pericia", id: "prestidigitacao", valor: 16 }, { tipo: "pericia", id: "ocultismo", valor: 16 }],
    efeito: "Pode controlar até 10 marionetes médias ao mesmo tempo, utilizando os benefícios de ações de Kurohigi. Pode invocar essas 10 marionetes a partir de um único pergaminho, pagando o custo de invocação de cada uma. Cada uma das marionetes de Shirohigi tem direito a 3 aptidões sem custos. Ação em grupo: pode separar as 10 marionetes em 2 grupos iguais (Ofensiva e Defensiva) e agir com um ou ambos os grupos na mesma rodada; agir com um ou ambos os grupos é uma ação completa e requer que as marionetes não possuam restrições de movimento. Ação Ofensiva: move as marionetes e ataca um único alvo, com dano base igual ao nível de Mecanismos; o alvo é considerado flanqueado. Ação Defensiva: move o grupo para próximo do usuário ou de um aliado, fornecendo +1 de precisão nas reações de defesa (Esquivar, Antecipar e Bloquear) até o fim da rodada.",
    niveis: null, partes: null, todo: ""
  },
  {
    id: "akahigi", nome: "Akahigi", fonte: "H2 p. 97–98", restrita: true, gratuita: false,
    preRequisitos: [{ tipo: "aptidao", id: "shirohigi" }, { tipo: "pericia", id: "mecanismos", valor: 18 }, { tipo: "pericia", id: "prestidigitacao", valor: 18 }, { tipo: "pericia", id: "ocultismo", valor: 18 }],
    efeito: "Uma vez por cena, pode invocar 100 marionetes sem dispositivos e aptidões a partir de um único pergaminho, distribuídas numa área em volta do usuário com raio igual ao alcance de controle (10 m + 2 m por Espírito). Invocá-las e ligar os fios custam 40 de chakra. As 100 marionetes formam um único conjunto de marionetes médias, com 1 de dureza de corpo e Absorção igual a 10 × Mecanismos. Enquanto controla as 100 marionetes, não é possível controlar outras deste Hijutsu. Atacar: todas atacam ao mesmo tempo usando armas cortantes; custa uma ação completa e funciona como um ataque em área com formato de círculo de raio igual ao alcance de controle, partindo do usuário, com dano base igual ao nível de Mecanismos. É possível selecionar quais alvos dentro da área serão atacados, devendo cada um fazer um teste de Prontidão (Dif 9 + Prestidigitação); falhando, ficam desprevenidos contra este ataque. Defender: se uma ou mais marionetes forem alvos de um ataque, é possível realizar um teste de Antecipar; qualquer dano recebido é deduzido da Absorção total do conjunto.",
    niveis: null, partes: null, todo: ""
  },
  {
    id: "hitokugutsu", nome: "Hitokugutsu", fonte: "H2 p. 98–100", restrita: true, gratuita: false,
    preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "manual", texto: "Aptidão Ninja Médico" }, { tipo: "pericia", id: "mecanismos", valor: 16 }, { tipo: "pericia", id: "medicina", valor: 16 }, { tipo: "pericia", id: "ocultismo", valor: 16 }],
    efeito: "Transforma corpos humanos em marionetes, incluindo o seu próprio, mantendo selada a energia vital.",
    niveis: null,
    partes: [
      { nome: "Parcial", preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "manual", texto: "Aptidão Ninja Médico" }, { tipo: "pericia", id: "mecanismos", valor: 16 }, { tipo: "pericia", id: "medicina", valor: 16 }, { tipo: "pericia", id: "ocultismo", valor: 16 }], efeito: "Pode adaptar ou substituir partes do próprio corpo por dispositivos, até um máximo de 2 slots Padrão ou Leve. Usar qualquer um desses dispositivos consome uma ação do personagem, seguindo as regras de Kugutsu." },
      { nome: "Completa", preRequisitos: [{ tipo: "aptidao", id: "kugutsu" }, { tipo: "manual", texto: "Aptidão Ninja Médico" }, { tipo: "manual", texto: "Poder Fuuinjutsu 9" }, { tipo: "pericia", id: "mecanismos", valor: 18 }, { tipo: "pericia", id: "medicina", valor: 18 }, { tipo: "pericia", id: "ocultismo", valor: 18 }], efeito: "Ao alcançar os pré-requisitos, a aptidão evolui automaticamente sem custo algum. Pode transformar um corpo humano inteiramente numa marionete, seja um cadáver ou a si próprio. Criar uma Marionete Viva (receptáculo para sua própria energia vital) ou uma Marionete Morta (a partir de um cadáver) requer uma Cirurgia (teste de Medicina, Dif 26) e um selamento que demora uma semana. Falhar em 4 ou mais implica na destruição do corpo ou morte do personagem. Marionete Viva: sela o coração e o chakra num receptáculo que, acoplado a uma marionete comum, permite controlá-la como se fosse o próprio personagem. Receptáculo: Agilidade é substituída pelo nível em Prestidigitação (testes e deslocamento); Força e Vigor pelo nível em Mecanismos (somente testes); os demais atributos, perícias, chakra, poderes e aptidões são mantidos e a evolução continua normalmente. Vitalidade do Receptáculo: 2 × o nível de Mecanismos; só pode ser atacado diretamente se a marionete acoplada chegar a 0 de absorção ou se estiver indefeso. Imunidade a envenenamento, fadiga, cansaço, velhice, fome, sede, sono, dor, sangramento e demais condições físicas humanas. Corpo Leve: enquanto acoplado, pode usar o dispositivo Cabo de Aço como apoio (caso o possua), recebendo a perícia Voo em nível igual a Mecanismos e +3 m no deslocamento e em saltos. Ejetar: até duas vezes por cena, limitado a uma vez por rodada, pode ejetar o Receptáculo para outra marionete distante até 10 m com uma ação livre; como ação defensiva, consome 1 ponto de chakra e evita completamente o ataque, sem teste; o adversário acerta a marionete abandonada, destruindo-a completamente. Marionete Morta: mantém os Poderes (incluindo restritos) do corpo, nos níveis em que estão (não podendo ser alterados), e usa-os com o próprio chakra e precisões; Aptidões de Técnicas e Aptidões Restritas também são mantidas; outras aptidões somente se forem compatíveis com a lista de aptidões de Kugutsu. Não é possível usar habilidades que necessitem de sentidos físicos ou mentais ou que alterem o corpo (como Baika Ninpou) através das marionetes humanas. Somente uma marionete humana por cena, e não é possível agir na mesma rodada com uma marionete humana juntamente de outras marionetes (exceto de dentro do baú de outra marionete)." }
    ],
    todo: ""
  }
];

/** Aptidão restrita de Kugutsu por id (ou null). */
export function aptidaoKugutsuPorId(id) {
  return APTIDOES_KUGUTSU.find((a) => a.id === id) ?? null;
}

/** Aptidão restrita de Kugutsu por nome (insensível a maiúsculas). */
export function aptidaoKugutsuPorNome(nome) {
  const n = textoTrim(nome).toLowerCase();
  if (!n) return null;
  return APTIDOES_KUGUTSU.find((a) => a.nome.toLowerCase() === n) ?? null;
}

/**
 * Marionetes de exemplo do livro (H2 p. 102): Ofensiva, Equilibrada e
 * Suporte. Os números entre parênteses no livro são a quantidade de
 * usos e o Dano de Arma do dispositivo. Os usos são restaurados se o
 * personagem estiver numa Vila. Os valores do marionetista
 * (Mecanismos, Prestidigitação, Espírito) não constam nos exemplos —
 * ficam 0 no compêndio e o jogador preenche na ficha da marionete.
 */
export const MARIONETES_EXEMPLO = [
  {
    id: "ofensiva", nome: "Marionete Ofensiva (exemplo)", fonte: "H2 p. 102", tamanho: "Média",
    dispositivos: [
      { id: "lancaChamas", slot: "Leve", cargas: 5 },
      { id: "jatoAgua", slot: "Padrão", cargas: 5 },
      { id: "lancaChamas", slot: "Padrão", cargas: 5 },
      { id: "maquinarioAvancado", slot: "Pesado", cargas: 0 }
    ],
    aptidoes: ["Especialista (Dispositivos)", "Ponto Cego"],
    notas: "Exemplo do livro (H2 p. 102): Média; Leve: Lança-Chamas, 5 usos, +3; Padrão: Jato D'Água, 5 usos, +3, e Lança-Chamas, 5 usos, +3; Pesado: Maquinário Avançado; Aptidões: Especialista (Dispositivos), Ponto Cego."
  },
  {
    id: "equilibrada", nome: "Marionete Equilibrada (exemplo)", fonte: "H2 p. 102", tamanho: "Média",
    dispositivos: [
      { id: "bombas", slot: "Leve", cargas: 5 },
      { id: "facasOcultas", slot: "Padrão", cargas: 0 },
      { id: "jatoAgua", slot: "Padrão", cargas: 5 },
      { id: "divisaoCorpo", slot: "Pesado", cargas: 0 }
    ],
    aptidoes: ["Especialista (Dispositivos)", "Lutador"],
    notas: "Exemplo do livro (H2 p. 102): Média; Leve: Bombas de Fumaça, 5 usos; Padrão: Facas Ocultas, +2, e Jato D'Água, 5 usos, +3; Pesado: Divisão do Corpo; Aptidões: Especialista (Dispositivos), Lutador."
  },
  {
    id: "suporte", nome: "Marionete Suporte (exemplo)", fonte: "H2 p. 102", tamanho: "Média",
    dispositivos: [
      { id: "bombas", slot: "Leve", cargas: 5 },
      { id: "escudoChakra", slot: "Padrão", cargas: 0 },
      { id: "membroElastico", slot: "Padrão", cargas: 0 },
      { id: "bau", slot: "Pesado", cargas: 0 }
    ],
    aptidoes: ["Lutador", "Ponto Cego", "Duro de Matar"],
    notas: "Exemplo do livro (H2 p. 102): Média; Leve: Bombas de Fumaça, 5 usos; Padrão: Escudo de Chakra e Membros Elásticos, +2; Pesado: Baú; Aptidões: Lutador, Ponto Cego, Duro de Matar."
  }
];

/** Marionete de exemplo por id (ou null). */
export function marioneteExemploPorId(id) {
  return MARIONETES_EXEMPLO.find((m) => m.id === id) ?? null;
}

/* --- Funções puras: marionete (H2 p. 85–91) --- */

/**
 * Slots de dispositivos por tamanho (H2 p. 90–91): Pequena 1/1/1;
 * Média 1/2/1; Grande 1/3/1 (Leve/Padrão/Pesado). É possível
 * substituir 3 slots Padrão por um Pesado, ou trocar um slot maior
 * por um menor. Não é possível instalar 2 dispositivos Pesados iguais.
 * @returns {{leve:number, padrao:number, pesado:number}}
 */
// Onda 145: forma canônica do tamanho da marionete (só Pequena/
// Média/Grande, H2 p. 89–91) — caixa/gênero/espaço normalizam como
// no tamanho do ator e fora do schema volta a Média, senão o
// breakdown divergia (base Pequeno com absorção/slots de Média).
const tamanhoMarioneteCanonico = (tamanho) => {
  const id = tamanhoIdPorNome(tamanho);
  return id === "pequeno" ? "Pequena" : id === "grande" ? "Grande" : "Média";
};

export function slotsMarionete(tamanho) {
  const t = tamanhoMarioneteCanonico(tamanho);
  if (t === "Pequena") return { leve: 1, padrao: 1, pesado: 1 };
  if (t === "Grande") return { leve: 1, padrao: 3, pesado: 1 };
  return { leve: 1, padrao: 2, pesado: 1 };
}

/** Custo dos materiais da marionete (H2 p. 91): Pequena 300, Média 600, Grande 900 Ryos. */
export function custoMarionete(tamanho) {
  const t = tamanhoMarioneteCanonico(tamanho);
  if (t === "Pequena") return 300;
  if (t === "Grande") return 900;
  return 600;
}

/** Custo do slot de dispositivo (H2 p. 91): Leve 10, Padrão 20, Pesado 30 Ryos. */
export function custoSlotDispositivo(slot) {
  // Onda 105 — slot mínimo "Leve/Padrão"/"Especial"/desconhecido não
  // tem preço único: null (a ficha explica), não o preço do Padrão.
  if (slot === "Leve") return 10;
  if (slot === "Padrão") return 20;
  if (slot === "Pesado") return 30;
  return null;
}

/**
 * Absorção da marionete (H2 p. 89): 5 × Mecanismos; Pequena −5,
 * Grande +5. A marionete fica inutilizável ao alcançar 0 de absorção.
 * Conjunto Akahigi: 10 × Mecanismos (H2 p. 97–98).
 */
export function absorcaoMarionete(mecanismos, tamanho, conjuntoAkahigi = false) {
  const mec = inteiroEntre(mecanismos, 0, 99);
  if (ligadoOu(conjuntoAkahigi)) return 10 * mec;
  const t = tamanhoMarioneteCanonico(tamanho);
  const ajuste = t === "Pequena" ? -5 : t === "Grande" ? 5 : 0;
  return Math.max(0, 5 * mec + ajuste);
}

/**
 * Dureza de corpo da marionete (H2 p. 89, 92): 1; com Armadura, +1
 * (total 2) — com Mecanismos 14, +2 (total 3).
 */
export function durezaCorpoMarionete(temArmadura, mecanismos = 0) {
  if (!ligadoOu(temArmadura)) return 1;
  return 1 + (inteiroEntre(mecanismos, 0, 99) >= 14 ? 2 : 1);
}

/**
 * Dano base do ataque da marionete (H2 p. 89): (Mecanismos ÷ 2) +
 * Dano de Arma, arredondado para cima.
 */
export function danoBaseMarionete(mecanismos, danoArma = 0) {
  // Onda 124: danoArma cru volta a 0 — o padrão era o mínimo (−999)
  // e zerava o dano base inteiro.
  return Math.max(0, Math.ceil(inteiroEntre(mecanismos, 0, 99) / 2)
    + inteiroEntre(danoArma, -999, 999, 0));
}

/**
 * Alcance de controle dos fios de chakra (H2 p. 86): Médio, 10 m +
 * 2 m por nível de Espírito. Com Armadura, cai para Curto
 * (5 m + 1 m por nível de Espírito — H2 p. 92).
 */
export function alcanceControleKugutsu(espirito, temArmadura = false) {
  const esp = inteiroEntre(espirito, 0, 99);
  return ligadoOu(temArmadura) ? 5 + esp : 10 + 2 * esp;
}

/** Alcance dos ataques à distância da marionete (H2 p. 86): Curto, 5 m + 1 m por nível de Espírito. */
export function alcanceAtaqueDistanciaKugutsu(espirito) {
  return 5 + inteiroEntre(espirito, 0, 99);
}

/** Deslocamento máximo da marionete (H2 p. 86): 10 m + ½ Prestidigitação (arredondado para cima). */
export function deslocamentoMarionete(prestidigitacao) {
  return 10 + Math.ceil(inteiroEntre(prestidigitacao, 0, 99) / 2);
}

// Kurohigi (H2 p. 96–97) nível 0–4; Shirohigi/Akahigi (H2 p. 97–98) à parte.
/**
 * Quantas marionetes podem ser controladas ao mesmo tempo (H2 p. 86,
 * 96–98): sem Kurohigi, 1; Kurohigi Nv 2: 2; Nv 3: 3; Nv 4: 4;
 * Shirohigi: 10; Akahigi: 100 (um único conjunto).
 */
export function maxMarionetesControladas(nivelKurohigi = 0, shirohigi = false, akahigi = false) {
  if (ligadoOu(akahigi)) return 100;
  if (ligadoOu(shirohigi)) return 10;
  const n = inteiroEntre(nivelKurohigi, 0, 4);
  return n <= 1 ? 1 : n;
}

/**
 * Com quantas marionetes é possível AGIR por rodada (H2 p. 96–97):
 * sem Kurohigi ou Nv 1–2: 1 (Nv 2 divide o dano entre as que atacam);
 * Nv 3: 2; Nv 4: 3. As demais ainda podem ser deslocadas e reagir
 * (Antecipar/Evadir). Shirohigi: os 2 grupos agem na mesma rodada
 * (ação completa); Akahigi: o conjunto age como um só.
 */
export function maxMarionetesAgirPorRodada(nivelKurohigi = 0, shirohigi = false, akahigi = false) {
  if (ligadoOu(akahigi) || ligadoOu(shirohigi)) return 10;
  const n = inteiroEntre(nivelKurohigi, 0, 4);
  if (n >= 4) return 3;
  if (n >= 3) return 2;
  return 1;
}

/**
 * Bônus de dano de arma dos dispositivos por nível de Kurohigi
 * (H2 p. 96–97): Nv 2: +1; Nv 3: +2; Nv 4: +3. Cumulativo.
 */
export function bonusDanoDispositivoKurohigi(nivelKurohigi = 0) {
  const n = inteiroEntre(nivelKurohigi, 0, 4);
  if (n >= 4) return 3;
  if (n >= 3) return 2;
  if (n >= 2) return 1;
  return 0;
}

/**
 * Tamanho máximo de marionete que o marionetista pode confeccionar
 * (H2 p. 96–97): sem Kurohigi, só Pequenas; Kurohigi Nv 1, Médias;
 * Nv 3, Grandes.
 */
export function tamanhoMaximoMarionete(nivelKurohigi = 0) {
  const n = inteiroEntre(nivelKurohigi, 0, 4);
  if (n >= 3) return "Grande";
  if (n >= 1) return "Média";
  return "Pequena";
}

/** Custo de chakra do Akahigi (H2 p. 97–98): 40, para invocar e ligar os fios das 100 marionetes. */
export function custoAkahigi() { return 40; }

/** Dano base do ataque em área do conjunto Akahigi (H2 p. 97–98): nível de Mecanismos. */
export function danoAkahigi(mecanismos) { return inteiroEntre(mecanismos, 0, 99); }

/**
 * Valida os dispositivos instalados numa marionete — só AVISA.
 * Slots por tamanho (H2 p. 90–91): 3 Padrão valem 1 Pesado; um slot
 * maior vale um menor. Não é possível instalar 2 dispositivos
 * Pesados iguais. Marionete Armada dispensa todos os slots (H2 p. 94).
 * @param {string} tamanho
 * @param {{id:string, slot:string, cargas?:number, robusto?:boolean}[]} dispositivos
 * @returns {{ok:boolean, avisos:string[], slots:{leve:number, padrao:number, pesado:number}, usados:{leve:number, padrao:number, pesado:number}}}
 */
export function validarDispositivosMarionete(tamanho, dispositivos = []) {
  tamanho = tamanhoMarioneteCanonico(tamanho);
  const avisos = [];
  const slots = slotsMarionete(tamanho);
  // Onda 105 — lista/entrada forjada avisa, não lança.
  // Onda 244: lista que lança no meio preserva o lido e entrada
  // com getter fecha (spread/id cru lançava).
  const lista = listaSegura(dispositivos)
    .filter((d) => d && typeof d === "object")
    .map((d) => { const id = textoTrim(lerSeguro(d, "id"));
      return { id, slot: textoTrim(lerSeguro(d, "slot")),
        robusto: lerSeguro(d, "robusto"),
        detalhe: dispositivoKugutsuPorId(id) }; });
  // Marionete Armada dispensa todos os slots (H2 p. 94) — os demais
  // dispositivos não podem coexistir com ela (ela é a marionete).
  const armada = lista.find((d) => d.id === "marioneteArmada");
  if (armada && lista.length > 1) avisos.push("Marionete Armada dispensa todos os slots de dispositivos — não instale outros dispositivos nela (H2 p. 94).");
  // Dispositivo Robusto é um slot Padrão ADICIONAL sobre outro
  // dispositivo (H2 p. 93) — Onda 81: o adicional CONTA no
  // encaixe, venha como item próprio ou flag `robusto` no device.
  const robustos = lista.filter((d) => d.id === "dispositivoRobusto");
  const normais = lista.filter((d) => d.id !== "dispositivoRobusto" && d.id !== "marioneteArmada");
  // Onda 170: robusto "false"/1 (flag crua) não conta slot extra.
  const robustosExtra = robustos.length + normais.filter((d) => ligadoOu(d.robusto)).length;
  const usados = { leve: 0, padrao: robustosExtra, pesado: 0 };
  for (const d of normais) {
    const det = d.detalhe;
    if (!det) { avisos.push(`Dispositivo desconhecido: ${d.id}.`); continue; }
    // Slot escolhido na ficha ("Leve", "Padrão" ou "Pesado"). O
    // dispositivo exige um tamanho MÍNIMO de slot (H2 p. 90–91: um
    // slot maior vale um menor — ex.: um dispositivo Padrão pode
    // ocupar um slot Pesado livre). "Leve/Padrão" aceita Leve ou
    // Padrão (ou maior); "Pesado" só Pesado; "Especial" não ocupa slot.
    const slot = textoTrim(d.slot);
    if (det.slot === "Especial") continue;
    const tamanhoSlot = { Leve: 1, "Padrão": 2, Pesado: 3 };
    const minimo = det.slot === "Leve/Padrão" ? 1 : (tamanhoSlot[det.slot] ?? 0);
    const escolhido = tamanhoSlot[slot] ?? 0;
    if (escolhido >= minimo && escolhido > 0) {
      if (slot === "Leve") usados.leve++;
      else if (slot === "Padrão") usados.padrao++;
      else usados.pesado++;
    } else {
      avisos.push(`${det.nome}: slot ${slot || "não escolhido"} inválido — o dispositivo aceita ${det.slot} (ou um slot maior — H2 p. 90–91).`);
    }
  }
  // Encaixe por classe de slot (H2 p. 90–91): 3 Padrão valem 1 Pesado;
  // um slot maior vale um menor (um Pesado pode abrigar um Padrão ou
  // um Leve; um Padrão pode abrigar um Leve).
  const pesadosQtd = normais.filter((d) => (d.slot ?? "") === "Pesado").length;
  const padroesQtd = normais.filter((d) => (d.slot ?? "") === "Padrão").length + robustosExtra;
  const levesQtd = normais.filter((d) => (d.slot ?? "") === "Leve").length;
  let dispL = slots.leve, dispP = slots.padrao, dispH = slots.pesado;
  // Pesados: usam os slots Pesados; o excedente pode vir de 3 Padrão.
  const pesadoEmPesado = Math.min(pesadosQtd, dispH);
  dispH -= pesadoEmPesado;
  let pesadoRestante = pesadosQtd - pesadoEmPesado;
  const pesadoDePadrao = Math.min(pesadoRestante, Math.floor(dispP / 3));
  dispP -= pesadoDePadrao * 3;
  pesadoRestante -= pesadoDePadrao;
  // Padrão: usam os slots Padrão; o excedente pode vir de um Pesado.
  const padraoEmPadrao = Math.min(padroesQtd, dispP);
  dispP -= padraoEmPadrao;
  let padraoRestante = padroesQtd - padraoEmPadrao;
  const padraoDePesado = Math.min(padraoRestante, dispH);
  dispH -= padraoDePesado;
  padraoRestante -= padraoDePesado;
  // Leves: cabem em qualquer slot restante.
  const leveRestante = Math.max(0, levesQtd - dispL - dispP - dispH);
  if (pesadoRestante > 0 || padraoRestante > 0 || leveRestante > 0) {
    avisos.push(`Slots excedidos: a marionete ${tamanho ?? "Média"} tem ${slots.leve} Leve / ${slots.padrao} Padrão / ${slots.pesado} Pesado e usa ${usados.leve} / ${usados.padrao} / ${usados.pesado} (3 Padrão valem 1 Pesado; um slot maior vale um menor — H2 p. 90–91).`);
  }
  // Não é possível instalar 2 dispositivos Pesados iguais (H2 p. 90–91).
  const pesados = normais.filter((d) => (d.slot ?? "") === "Pesado").map((d) => d.id);
  const duplicados = pesados.filter((id, i) => pesados.indexOf(id) !== i);
  if (duplicados.length > 0) avisos.push(`Não é possível instalar 2 dispositivos Pesados iguais: ${[...new Set(duplicados)].map((id) => dispositivoKugutsuPorId(id)?.nome ?? id).join(", ")} (H2 p. 90–91).`);
  // Parede só em marionetes Grandes (H2 p. 95).
  if (normais.some((d) => d.id === "parede") && (tamanho ?? "Média") !== "Grande") avisos.push("Parede: apenas marionetes Grandes (H2 p. 95).");
  // Dispositivo Robusto precisa de um dispositivo de ataque para acompanhar.
  for (const r of robustos) {
    if (normais.filter((d) => (dispositivoKugutsuPorId(d.id ?? "")?.danoArma ?? 0) > 0).length === 0) {
      avisos.push("Dispositivo Robusto precisa acompanhar um dispositivo de ataque (H2 p. 93).");
    }
  }
  return { ok: avisos.length === 0, avisos, slots, usados };
}

/**
 * Valida o Kugutsu do marionetista — só AVISA, nunca bloqueia.
 * @returns {{ok:boolean, avisos:string[]}}
 */
export function validarKugutsu(entrada = {}) {
  // Onda 244: entrada/marionete lidas seguras (getter lançava).
  const temKugutsu = lerSeguro(entrada, "temKugutsu"),
    mecanismos = lerSeguro(entrada, "mecanismos") ?? 0,
    temEngenheiro = lerSeguro(entrada, "temEngenheiro") ?? false,
    nivelKurohigi = lerSeguro(entrada, "nivelKurohigi") ?? 0,
    shirohigi = lerSeguro(entrada, "shirohigi") ?? false,
    akahigi = lerSeguro(entrada, "akahigi") ?? false;
  const marionetes = listaSegura(lerSeguro(entrada, "marionetes") ?? []);
  const avisos = [];
  if (!ligadoOu(temKugutsu)) avisos.push("Adicione a aptidão restrita Kugutsu (Marionetes) — pré-requisitos: Mecanismos 4 e a aptidão Engenheiro (H2 p. 85–86).");
  if (inteiroEntre(mecanismos, 0, 99) < 4) avisos.push(`Pré-requisito de Kugutsu: Mecanismos 4 (atual: ${inteiroEntre(mecanismos, 0, 99)} — H2 p. 85–86).`);
  if (!ligadoOu(temEngenheiro)) avisos.push("Pré-requisito de Kugutsu: aptidão Engenheiro (H2 p. 85–86).");
  const maxTam = tamanhoMaximoMarionete(nivelKurohigi);
  const ordem = ["Pequena", "Média", "Grande"];
  for (const m of marionetes) {
    // Onda 244: tamanho canônico — " grande " furava o gate.
    const tam = tamanhoMarioneteCanonico(lerSeguro(m, "tamanho"));
    if (ordem.indexOf(tam) > ordem.indexOf(maxTam)) {
      avisos.push(`Marionete ${textoTrim(lerSeguro(m, "nome"))} (${tam}): o marionetista só pode confeccionar até ${maxTam} (Kurohigi Nv ${inteiroEntre(nivelKurohigi, 0, 10)} — H2 p. 96–97).`);
    }
  }
  const maxControladas = maxMarionetesControladas(nivelKurohigi, ligadoOu(shirohigi), ligadoOu(akahigi));
  if (marionetes.length > maxControladas) avisos.push(`Marionetes demais: ${marionetes.length} na ficha, máximo controlável ${maxControladas} (Kurohigi Nv ${inteiroEntre(nivelKurohigi, 0, 10)}${ligadoOu(shirohigi) ? " + Shirohigi" : ""}${ligadoOu(akahigi) ? " + Akahigi" : ""} — H2 p. 96–98).`);
  return { ok: avisos.length === 0, avisos };
}

/* v2.17.0 — Databook removido: o Mapa de Poder (radar) saiu com a aba (duplicava dados das outras abas). As funções EIXOS_MAPA_PODER / valorEixoMapaPoder / pontosRadarMapaPoder / validarMapaPoder foram removidas junto — nada mais as usava. */

/* ==================================================================
 * v1.9.0 — Configurações (planilha Ficha SnS 2.1e, aba CONFIGURAÇÕES;
 * GAS p. 88–99). Regra de design do usuário: coisas ligadas a hijutsu
 * ou Aptidão são ATIVADAS AUTOMATICAMENTE quando o ator tem a
 * respectiva Aptidão/hijutsu — sem toggle manual. Regras opcionais
 * ficam como CONFIGURAÇÕES DE MUNDO (game.settings, só o mestre
 * altera, v2.17.0). O HUD só reflete o que já está ativo; nenhum
 * controle é duplicado no HUD.
 * ================================================================== */

/**
 * Regras opcionais — v2.17.0: NÃO são mais toggles da ficha. São
 * configurações de MUNDO (game.settings, registradas em main.mjs,
 * escopo "world", só o mestre altera) porque valem para todos os
 * jogadores. Padrão: desligado. Os 3/4 pontos de poder por NC não
 * são booleano: é a configuração de mundo `pontosPoderPorNC`
 * (2, 3 ou 4) — ver `poderesPorNC()`.
 */
export const REGRAS_OPCIONAIS = [
  { id: "aptidoesBanidas", nome: "Aptidões de Habilidade de Combate Banidas", fonte: "GAS p. 88–89", descricao: "Jogar sem Especialista, Maestria, Reflexos e Intuição; ignora todos os pré-requisitos que requeiram elas. As personagens ganham +4 pontos de poder para gastar." },
  { id: "danoExtraAutomatico", nome: "Dano Extra Automático", fonte: "GAS p. 88–89", descricao: "Todas as personagens ganham automática e gratuitamente a aptidão Dano Extra para tudo que poderia receber o benefício, assim que alcançarem CC ou CD 18." },
  { id: "yinYang", nome: "Regras Sociais Yin/Yang", fonte: "GAS p. 90–96", descricao: "Substitui Carisma/Manipulação por Yin/Yang + 11 ações sociais. Pontos sociais = 2 × nível mínimo de atributo (mínimo 2 — Genin NC 4 tem 2 pontos)." },
  { id: "especializacaoCritico", nome: "Especialização de Crítico", fonte: "GAS p. 96", descricao: "Efeitos de crítico por tipo de dano da arma: Corte (Sangrando 1 por cada 4 de dano base), Esmagamento (Sangrando 1 + Ataque Debilitado −1) e Perfuração (Sangrando 1 + Defesa Debilitada −1)." },
  { id: "furtividadeGrupo", nome: "Furtividade em Grupo", fonte: "GAS p. 97", descricao: "Teste de furtividade em equipe: soma das diferenças de cada resultado em relação à Dif; soma ≥ 0 = sucesso do grupo." },
  { id: "experienciaOpcional", nome: "Regra de Experiência Opcional (EXP)", fonte: "LB p. 32", descricao: "Contagem de EXP de 0 a 100 no cabeçalho sempre visível da ficha; só o mestre modifica o valor e, ao completar 100, aumenta o NC e concede os pontos da tabela de evolução, e a contagem zera. Desligado por padrão — o EXP só aparece na ficha com esta opção ligada." },
  // v2.40.5 — Estudante da Academia virou regra de MUNDO (pedido do
  // usuário: "a regra de estudante e a de xp deve ser selecionada pelo
  // mestre em configurações de jogo"). Padrão LIGADO (padrao: true):
  // até a v2.40.4 o checkbox funcionava sem opção nenhuma, então
  // mundos existentes mantêm o comportamento atual sem o mestre
  // precisar ligar nada. Desligada: sem checkbox na ficha e sem o
  // efeito (pontos de poder zerados) — a marcação guardada no ator
  // não é apagada, só deixa de valer enquanto a regra estiver fora.
  { id: "estudanteAcademia", nome: "Estudante da Academia", fonte: "LB p. 28", padrao: true, descricao: "Permite marcar um personagem como Estudante da Academia na ficha: pontuação de Genin, mas sem pontos de poder. Ligado por padrão (era o comportamento até a v2.40.4); desligando, o checkbox some da ficha e a marcação deixa de ter efeito." },
  { id: "recuperacaoAcelerada", nome: "Recuperação Acelerada", fonte: "GAS p. 98", descricao: "A cada troca de cena o narrador declara uma das 3 recuperações para todos os envolvidos na cena (2× NC; 2× Vig/Esp; ou 10 + 2× Vig / 5 + 2× Esp)." },
  { id: "pontosKamiArte", nome: "Pontos Kami = 3 × Arte (variante)", fonte: "H1 p. 57–61", descricao: "Variante opcional do Kamijutsu: Pontos Kami = 3 × Arte em vez de 3 × Espírito. O padrão do sistema é 3 × Espírito." },
  { id: "doisHijutsus", nome: "Dois ou mais Hijutsus / Clã + Hijutsu", fonte: "LB p. 29", descricao: "Regra opcional: permite combinar clã com hijutsu ou dois ou mais hijutsus. Ligada, o aviso de origem restrita deixa de cobrar confirmação do mestre para essas combinações." },
  { id: "poderesBijuu", nome: "Poderes das Bijuus para não-Jinchuurikis", fonte: "GAS p. 99–108", descricao: "Regra opcional: personagens não Jinchuurikis podem comprar os 5 poderes das Bijuus (Aoi Katon, Sanbi Suiton, Yonbi Youton, Gobi Futton, Rokubi Suiton), com acesso às aptidões do Tensai (Genialidade). Desligado por padrão." },
  // Dúvida 4 (Ricardo, 2026-12-26): descanso fracionado ligado como
  // opção do mestre. Padrão desligado (regra opcional do livro).
  { id: "descansoFracionado", nome: "Descanso Fracionado", fonte: "LB p. 259", descricao: "Regra opcional: descansar menos de 8 h recupera 1/8 do descanso completo por hora completa (arredondando para cima), sem passar do descanso completo. Ligada, o botão Descansar pergunta as horas (1–8). Desligado por padrão: só o descanso completo recupera." }
];

/** Opções válidas de pontos de poder por NC (2 = padrão, LB p. 31). */
export const PONTOS_PODER_POR_NC_OPCOES = Object.freeze([2, 3, 4]); // onda 199

/** Valida o valor de PP por NC (qualquer outro valor volta ao padrão 2). */
export function ppPorNCValido(v) {
  // Onda 145: "3" (string de import/macro) converte como os demais
  // números crus; booleano/lixo volta ao padrão 2.
  // Onda 160: opção é exata (2/3/4) — 3,9 não cunha regra opcional.
  const n = finitoOu(v, NaN);
  return PONTOS_PODER_POR_NC_OPCOES.includes(n) ? n : 2;
}

/**
 * v2.17.0 — Lê uma regra opcional (ou os PP por NC) da configuração
 * de MUNDO (game.settings, registrada em main.mjs, só o mestre
 * altera). Quando não há game.settings disponível (testes em node),
 * usa o valor legado da ficha (system.configuracoes) como fallback,
 * para não quebrar os testes nem os dados antigos.
 */
export function opcaoMundo(id, legado) {
  try {
    if (typeof game !== "undefined" && game?.settings?.get) {
      return game.settings.get("shinobi-no-sho", id);
    }
  } catch (e) { /* sem game.settings — usa o legado */ }
  return legado;
}

/**
 * v2.40.5 — Normalização para busca por digitação (combobox de clã
 * do cabeçalho, pedido do usuário: "eu gostaria de conseguir
 * pesquisar o nome do clan para agilizar o processo de selecionar"):
 * minúsculas e sem acentos, para "sem" achar "— Sem clã —". Só
 * apresentação/filtro — o valor salvo continua sendo o nome exato
 * do catálogo.
 *
 * v2.41.0 (bloco 2) — o reteste mostrou que "hyuga" NÃO achava
 * "Hyuuga" ("hyu" achava): a normalização antiga só tirava acento
 * e caixa, e "hyuuga".includes("hyuga") é falso. Agora a busca
 * também dobra as grafias de vogal longa dos nomes japoneses dos
 * livros, dos DOIS lados (termo e texto), de forma simples e
 * previsível: letra repetida vira uma só (Hyuuga→hyuga,
 * Fuuma→fuma, Juuinka→juinka, Senninka→seninka, Futton→futon) e
 * "ou" vira "o" (Youton→yoton, Shouton→shoton, Souma→soma).
 * Pontuação vira espaço ("Chouju-Giga"→"choju giga",
 * "Rinbo: Hengoku"→"rinbo hengoku", "— Sem clã —"→"sem cla").
 * É a mesma normalização do combobox de clã e do filtro das
 * listas das abas (listas usáveis, bloco 2).
 */
export function normalizarBusca(texto) {
  return textoOu(texto) // onda 193: [termo]/Symbol não busca
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/ou/g, "o")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * v2.41.0 (bloco 2) — O termo digitado casa com o texto? Termo
 * vazio casa com tudo (lista inteira). Comparação por substring
 * sobre a forma normalizada dos dois lados (ver normalizarBusca).
 * Usado pelo combobox de clã e pelo filtro das listas das abas.
 */
export function correspondeBusca(termo, texto) {
  const t = normalizarBusca(termo);
  if (!t) return true;
  return normalizarBusca(texto).includes(t);
}

/**
 * Aptidões banidas pela regra opcional (GAS p. 88–89).
 * O bônus delas é zerado e os pré-requisitos que as exigem são ignorados.
 */
export const APTIDOES_BANIDAS_OPCIONAL = ["especialista", "maestria", "reflexos", "intuicao"];

/** +4 pontos de poder quando as aptidões de combate estão banidas (GAS p. 88–89). */
export const BONUS_PP_APTIDOES_BANIDAS = 4;

/**
 * Pontos sociais Yin/Yang (GAS p. 90–96): 2 × nível mínimo de
 * atributo (LB p. 31). O livro dá 2 pontos ao Genin NC 4 mesmo com
 * mínimo 0 — por isso o piso é 2.
 */
export function pontosSociaisYinYang(nc) {
  return Math.max(2, 2 * atributoMinimoPorNC(nc));
}

/**
 * As 11 ações sociais Yin/Yang (GAS p. 90–96). `social` é "yin",
 * "yang" ou "yinOuYang" (o jogador escolhe na hora — o valor exibido
 * usa o maior dos dois); `atributo` é o atributo usado na fórmula,
 * ou "intOuEsp"/"perOuInt" (o jogador escolhe — o valor exibido usa
 * o maior). A fórmula é sempre social + ½ do atributo (arredondado
 * para cima — regra geral de arredondamento, LB).
 */
export const ACOES_SOCIAIS_YIN_YANG = [
  { id: "acalmar", nome: "Acalmar", social: "yin", atributo: "intOuEsp", fonte: "GAS p. 91", descricao: "Fazer alguém em surto ou sob fortes emoções voltar a um estado mais sereno. Uma das poucas ações sociais usáveis em combate (contra Assustado, Amedrontado e Aterrorizado)." },
  { id: "compostura", nome: "Compostura", social: "yin", atributo: "intOuEsp", fonte: "GAS p. 91–92", descricao: "Manter-se firme na convicção; ação oposta a Convencer, Encorajar, Intimidar, Presença e Provocar." },
  { id: "convencer", nome: "Convencer", social: "yang", atributo: "intOuEsp", fonte: "GAS p. 92", descricao: "Convencer alguém através do papo, argumentando (Inteligência) ou pela força do carisma (Espírito). Normalmente é teste disputado contra a Compostura do alvo." },
  { id: "empatia", nome: "Empatia", social: "yin", atributo: "per", fonte: "GAS p. 92", descricao: "Ler sentimentos e emoções, colocar-se no lugar do outro. Não é um detector de mentiras. Geralmente é a opção oposta a Enganar." },
  { id: "encorajar", nome: "Encorajar", social: "yang", atributo: "esp", fonte: "GAS p. 93", descricao: "Encorajar alguém abatido; erguer o espírito de uma pessoa e fazê-la se mover." },
  { id: "enganar", nome: "Enganar", social: "yinOuYang", atributo: "perOuInt", fonte: "GAS p. 93", descricao: "Mentir, blefar, enganar. Normalmente é teste disputado contra a Empatia de alguém." },
  { id: "etiqueta", nome: "Etiqueta", social: "yin", atributo: "perOuInt", fonte: "GAS p. 93–94", descricao: "Saber como se portar em cada situação social para não causar incômodo ou parecer inadequado." },
  { id: "intimidar", nome: "Intimidar", social: "yang", atributo: "intOuEsp", fonte: "GAS p. 94", descricao: "Fazer com que os outros temam você. Geralmente é jogada oposta contra a Compostura do alvo." },
  { id: "ouvirEspalharBoatos", nome: "Ouvir e Espalhar Boatos", social: "yinOuYang", atributo: "per", fonte: "GAS p. 94–95", descricao: "Ouvir boatos é Yin; espalhar boatos é Yang. Se quiser se ocultar enquanto faz isso, as dificuldades aumentam em +2 a +4." },
  { id: "presenca", nome: "Presença", social: "yang", atributo: "intOuEsp", fonte: "GAS p. 95", descricao: "Ser um 'imã' social: parecer mais importante do que realmente é, atrair os olhares, impor-se." },
  { id: "provocar", nome: "Provocar", social: "yang", atributo: "intOuEsp", fonte: "GAS p. 95–96", descricao: "Entrar dentro da pele de alguém e fazê-la querer resolver isso diretamente contigo. Normalmente é teste resistido contra a Compostura." }
];

/** Busca uma ação social Yin/Yang pelo id (ou null). */
export function acaoSocialYinYangPorId(id) {
  return ACOES_SOCIAIS_YIN_YANG.find((a) => a.id === id) ?? null;
}

/**
 * Valor de uma ação social Yin/Yang: social + ½ do atributo
 * (arredondado para cima). Quando a ação permite escolher entre dois
 * sociais ou dois atributos, usa-se o maior — o jogador escolhe na
 * hora; o valor exibido é o melhor caso.
 * @param {{id:string}} acao Ação da tabela ACOES_SOCIAIS_YIN_YANG.
 * @param {{yin:number, yang:number, int:number, esp:number, per:number}} valores Valores dos sociais e atributos.
 * @returns {number}
 */
export function valorAcaoSocialYinYang(acao, valores = {}) {
  // Onda 124: ação/valores crus não lançam nem ganham o melhor caso
  // (social/atributo desconhecidos valiam o maior dos dois).
  if (!acao || typeof acao !== "object") return 0;
  valores = valores && typeof valores === "object" ? valores : {};
  const n = (v) => inteiroEntre(v, 0, 99);
  const metade = (v) => Math.ceil(n(v) / 2);
  const social = acao.social === "yin" ? n(valores.yin)
    : acao.social === "yang" ? n(valores.yang)
    : acao.social === "yinOuYang" ? Math.max(n(valores.yin), n(valores.yang))
    : 0;
  const atr = acao.atributo === "intOuEsp" ? Math.max(metade(valores.int), metade(valores.esp))
    : acao.atributo === "perOuInt" ? Math.max(metade(valores.per), metade(valores.int))
    : ["int", "esp", "per"].includes(acao.atributo)
      ? metade(valores[acao.atributo] ?? 0) : 0;
  return social + atr;
}

/**
 * Efeito de crítico por tipo de dano (GAS p. 96) — regra opcional.
 * A quantidade de Sangrando é pelo tipo de dano da arma (decisão
 * Ricardo 2026-12-26; acumula de todas as formas no total vigente):
 * Corte: 1 nível por cada 4 de dano base, mín. 1. Esmagamento:
 * Sangrando 1 + Ataque Debilitado −1 até o fim do 5º turno.
 * Perfuração: Sangrando 1 + Defesa Debilitada −1 até o fim do 5º
 * turno. Outros tipos seguem o padrão 1 por 4 (lb-resistencia).
 * @param {string} tipoDano "Corte", "Esmagamento" ou "Perfuração".
 * @param {number} danoBase Dano base do ataque (antes do grau).
 * @returns {{sangrando:number, efeito:string, estabilizar:string}|null}
 */
export function efeitoCriticoEspecializado(tipoDano, danoBase = 0, { armaId = "" } = {}) {
  const tipo = textoTrim(tipoDano).toLowerCase().split("/")[0].trim();
  const estabilizar = "Estabilizar o sangramento: teste de Vigor (Dif 18, reação) ou Medicina (Dif 16, ação padrão); cada teste anula um nível por vez.";
  if (tipo === "corte") {
    return { sangrando: Math.max(1, Math.floor(Math.max(0, Number(danoBase) || 0) / (textoTrim(armaId) === "cimitarra" ? 3 : 4))), efeito: "", estabilizar }; // Cimitarra GAS p. 61: 1 por 3
  }
  if (tipo === "esmagamento") {
    return { sangrando: 1, debilitado: "ataque", turnosDebilitado: 5, efeito: "Ataque Debilitado −1 até o final do 5º turno após o acerto crítico (retirar: gastar uma ação completa para refocar no combate).", estabilizar };
  }
  if (tipo === "perfuração" || tipo === "perfuracao") {
    return { sangrando: 1, debilitado: "defesa", turnosDebilitado: 5, efeito: "Defesa Debilitada −1 até o final do 5º turno após o acerto crítico (retirar: gastar uma ação completa para refocar no combate).", estabilizar };
  }
  return null;
}

/**
 * Furtividade em Grupo (GAS p. 97): soma das diferenças de cada
 * resultado em relação à Dif; soma ≥ 0 = sucesso do grupo.
 * @param {number[]} resultados Resultados das rolagens do grupo.
 * @param {number} dif Dificuldade definida pelo narrador.
 * @returns {{soma:number, sucesso:boolean}}
 */
export function resultadoFurtividadeGrupo(resultados = [], dif = 0) {
  // Onda 238: não-array/hex/bool/Symbol não cunha nem lança.
  const d = finitoOu(dif, 0);
  const soma = listaSegura(resultados)
    .reduce((acc, r) => acc + (finitoOu(r, 0) - d), 0);
  return { soma, sucesso: soma >= 0 };
}

/**
 * Recuperação Acelerada (GAS p. 98): a cada troca de cena o narrador
 * declara UMA das 3 recuperações para todos os envolvidos na cena.
 * @param {number} nc Nível de Campanha.
 * @param {number} vig Nível de Vigor.
 * @param {number} esp Nível de Espírito.
 * @param {1|2|3} opcao 1, 2 ou 3.
 * @returns {{vitalidade:number, chakra:number}|null} null se a opção for inválida.
 */
export function recuperacaoAceleradaValores(nc, vig, esp, opcao) {
  const n = (v) => inteiroEntre(v, 0, 99);
  if (opcao === 1) return { vitalidade: 2 * n(nc), chakra: 2 * n(nc) };
  if (opcao === 2) return { vitalidade: 2 * n(vig), chakra: 2 * n(esp) };
  if (opcao === 3) return { vitalidade: 10 + 2 * n(vig), chakra: 5 + 2 * n(esp) };
  return null;
}

/** As 3 opções da Recuperação Acelerada (GAS p. 98), para a ficha. */
export const OPCOES_RECUPERACAO_ACELERADA = [
  { opcao: 1, descricao: "Vitalidade e Chakra igual a 2× o Nível de Campanha" },
  { opcao: 2, descricao: "Vitalidade igual a 2× Nível de Vigor e Chakra igual a 2× Nível de Espírito" },
  { opcao: 3, descricao: "Vitalidade igual a 10 + 2× Nível de Vigor e Chakra igual a 5 + 2× Nível de Espírito" }
];

/* --- Ativação automática por posse (planilha, aba CONFIGURAÇÕES) ---
 * Cada entrada diz COMO o sistema detecta a posse. `sinal` é o nome
 * (normalizado) a procurar; `em` diz onde: "talento" (item tipo
 * talento), "hijutsu" (item tipo hijutsu), "cla" (campo Clã da
 * identidade) ou "campo" (campo próprio do ator). `efeito` é o que
 * acontece quando está ativo; quando o efeito não consta nos livros
 * ou na planilha, fica "não consta — TODO" e NADA é automatizado. */

/** Aptidões não restritas da planilha (aba CONFIGURAÇÕES). */
export const ATIVACOES_APTIDOES_NAO_RESTRITAS = [
  { id: "acuidade", nome: "Acuidade", fonte: "LB p. 58–60; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Acuidade", efeito: "CC passa a usar Destreza em vez de Força (bonusAptidoes().ccAcuidade). Já aplicado por posse desde a v1.1.0." },
  { id: "combateDefensivo", nome: "Combate Defensivo", fonte: "LB p. 58–60; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Combate Defensivo", efeito: "Modo ativável no HUD (v2.21.0): declare antes do ataque; −2 de precisão, +3 de Esquiva até o início do próximo turno. Não combina com Investida/Rasteira. Lutar na Defensiva com a aptidão dá −2 de precisão e +3 de Esquiva (LB p. 265)." },
  { id: "ataquePoderoso", nome: "Ataque Poderoso", fonte: "LB p. 68–69; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Ataque Poderoso", efeito: "Modo ativável no HUD (v2.21.0): declare antes do ataque corpo-a-corpo; −1 de precisão, +1 de bônus de dano." },
  { id: "golpeAtemi", nome: "Golpe Atemi", fonte: "LB p. 70; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Golpe Atemi", efeito: "Modo ativável no HUD (v2.21.0): declare antes do ataque desarmado; −1 de precisão, +2 de bônus de dano. +2 de dano também no acerto crítico sem aptidão de manobra; sem bônus contra armadura completa." },
  { id: "diligente", nome: "Diligente", fonte: "LB p. 58–60; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Diligente", efeito: "+3 na Iniciativa (bonusAptidoes().iniciativa). Já aplicado por posse desde a v1.1.0." },
  { id: "quimico", nome: "Químico", fonte: "LB p. 35; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Químico", efeito: "Permite Venefício [x][x] (validarCriacao). Já aplicado por posse desde a v1.5.0." },
  { id: "velocista", nome: "Velocista", fonte: "LB p. 58–60; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Velocista", efeito: "Deslocamento = 10 + Agilidade (bonusAptidoes().deslocamentoVelocista). Já aplicado por posse desde a v1.1.0." },
  { id: "shunjutsu1", nome: "Shunjutsu Nível 1", fonte: "LB p. 85; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Shunjutsu Nível 1", efeito: "Pré-requisitos: Destreza ou Inteligência 10, Diligente, Velocista. Maximiza o Shunshin no Jutsu para usá-lo em combate: usar shunjutsu é uma ação livre durante o deslocamento normal ou durante a defesa e custa 1 ponto de chakra. Pode se deslocar usando o Espírito para substituir os atributos ou perícias no cálculo de distância e em qualquer teste de manobra de deslocamento (como Corrida ou a manobra Investida). Permite usar o Kawarimi no Jutsu uma vez adicional por cena." },
  { id: "shunjutsu2", nome: "Shunjutsu Nível 2", fonte: "LB p. 85", em: "talento", sinal: "Shunjutsu Nível 2", efeito: "Nível 2 (Destreza ou Inteligência 12): você pode fintar utilizando Destreza ou Inteligência no lugar da Agilidade." },
  { id: "shunjutsu3", nome: "Shunjutsu Nível 3", fonte: "LB p. 85; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Shunjutsu Nível 3", efeito: "Nível 3 (Destreza ou Inteligência 16): você é considerado acelerado enquanto se move com shunjutsu. Usá-lo durante a defesa anula a finta acelerada usada pelo oponente." },
  { id: "burroDeCarga", nome: "Burro de Carga", fonte: "GAS p. 40; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Burro de Carga", efeito: "Limite de compartimentos: 4 com Força 4, 5 com Força 8, 6 com Força 12 (GAS p. 40). Aplicado no cálculo de compartimentos da ficha (v2.9.0)." }
];

/** Aptidões e condições restritas da planilha (aba CONFIGURAÇÕES). */
export const ATIVACOES_RESTRITAS = [
  { id: "anatomiaGemea", nome: "Anatomia Gêmea", fonte: "H2 p. 127–128; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Anatomia Gêmea", efeito: "Souma Nv 1: fundidos, +2 em Atletismo, −4 em Disfarce, +1 em Procurar e +1 em Prontidão (H2 p. 127–128). Os bônus são aplicados à mão nas perícias." },
  { id: "armaduraOssea", nome: "Armadura Óssea (Kaguya)", fonte: "H1 p. 14–17; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Kaguya", efeito: "Dureza de corpo 1 (Vigor 10 → 2; Vigor 14 → 3). Recebe os benefícios de Duro de Matar e é imune a fraturas (H1 p. 15). A dureza derivada aparece na ficha (v2.9.0) — o campo Dureza manual continua para outras fontes." },
  { id: "byakugou", nome: "Byakugou no In", fonte: "LB pp. 231–232; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Byakugou no In", efeito: "Pré-requisitos: Kuchiyose 6 (Poder Restrito; Lesmas), Iryou Ninjutsu 8, Fuuinjutsu 5. Reserva permanente de 15 de chakra; ao liberar (ação padrão), dobra o chakra total — o extra só pode ser usado no Iryou Ninjutsu e nos efeitos do selo. Sozou Saisei: 1 chakra da reserva por 3 de Vit curada; Byakugou no Jutsu: 2 Vit por 1 chakra da reserva, regeneração instantânea após ferimento. Cura à distância via mini-lesmas sem liberar o selo (LB pp. 231–232)." },
  { id: "chakraExpandido", nome: "Chakra Expandido", fonte: "LB p. 193 (Uzumaki); planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Chakra Expandido", efeito: "Chakra total +50% (LB p. 193). Aplicado no cálculo do máximo de chakra da ficha (v2.9.0)." },
  { id: "cloneReserva", nome: "Clone Reserva (Zetsu)", fonte: "H2 p. 132–135; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Zetsu Seitai", efeito: "Anatomia Zetsu Nv 1–3, Clone Zetsu e Clone Reserva (H2 p. 132–134): o Clone Reserva exige Vigor 12 e paga 3 de Vitalidade + 5 de chakra permanentemente. Elementos Irrestritos (H2 p. 134)." },
  { id: "controlePerfeito1", nome: "Controle Perfeito Nível 1", fonte: "LB p. 244; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Controle Perfeito Nível 1", efeito: "Pré-requisito: Inteligência 8. Pode usar Inteligência no lugar de Espírito nos parâmetros dos poderes (dano, tamanho, alcance, dificuldade e qualquer outro parâmetro, inclusive custo de chakra — todos os parâmetros trocam; não afeta pré-requisitos) (LB p. 244)." },
  { id: "controlePerfeito2", nome: "Controle Perfeito Nível 2", fonte: "LB p. 244; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Controle Perfeito Nível 2", efeito: "Nv 2 (Inteligência 12, comprar de novo): bônus na quantidade total de pontos de chakra igual à Inteligência (LB p. 244)." },
  { id: "corpulencia", nome: "Corpulência (Akimichi)", fonte: "LB p. 150–151; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Akimichi", efeito: "+3× Vigor de Vitalidade extra; +2 de precisão em todos os testes de Vigor; pode queimar calorias: 2 de Vitalidade por 1 de chakra durante uma técnica. Em contrapartida, não recebe os benefícios de Acelerado (LB p. 150–151). A Vitalidade extra é aplicada no cálculo do máximo (v2.9.0)." },
  { id: "furtividadePerceptiva", nome: "Furtividade Perceptiva", fonte: "Planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Furtividade Perceptiva", efeito: "NÃO CONSTA em nenhum dos 4 livros — só na planilha (v2.9.0). Não há efeito a aplicar." },
  { id: "instintoBatalha", nome: "Instinto de Batalha", fonte: "LB p. 244; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Instinto de Batalha", efeito: "+1 no valor base de uma Habilidade de Combate escolhida (não se alguma base for 5). Nv 2: a penalidade máxima de precisão é −2 (LB p. 244). O jogador escolhe a habilidade e aplica à mão." },
  { id: "mantoBijuu", nome: "Manto Bijuu", fonte: "LB p. 213; H1 p. 22–52; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Jinchuuriki", efeito: "Modo do Jinchuuriki (ação parcial, exige Presença Bijuu ativa; dano na Vitalidade = nível usado na ativação e no início de cada turno). Duração Segura = 1 + nível." },
  { id: "modoBijuu", nome: "Modo Bijuu", fonte: "LB p. 213; H1 p. 22–52; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Jinchuuriki", efeito: "Modo do Jinchuuriki (ação parcial, exige Manto Bijuu ativo; dano na Vitalidade = nível usado na ativação e no início de cada turno). Duração Segura = 1 + nível." },
  { id: "formaBijuu", nome: "Forma Bijuu", fonte: "LB p. 213; H1 p. 22–52; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Jinchuuriki", efeito: "Modo do Jinchuuriki (Presença e Forma não causam dano na Vitalidade, salvo transformação forçada). Tabelas de benefícios por nível das 9 Bijuu: H1 p. 29–52 (ver ficha, aba Clã/Hijutsu)." },
  { id: "predadorAquatico", nome: "Predador Aquático", fonte: "H1 p. 8; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Hoshigaki", efeito: "Respirar debaixo d'água; deslocamento na água dobrado; dureza de corpo 1 (Vigor 8 → 2; Vigor 12 → 3) (H1 p. 8). A dureza derivada aparece na ficha (v2.9.0) — o campo Dureza manual continua para outras fontes." },
  { id: "resilienciaAkimichi", nome: "Resiliência (Akimichi)", fonte: "LB p. 151; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Akimichi", efeito: "Dureza de corpo 1 a cada 4 pontos completos de Vigor; −5 m no deslocamento; −3 de precisão em Esquiva e nos testes de Agilidade, Acrobacia e Furtividade (LB p. 151). A dureza derivada e o deslocamento aparecem na ficha (v2.9.0)." },
  { id: "resistenciaInsaciavel", nome: "Resistência Insaciável", fonte: "H2 p. 30 (Daikiga); planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Resistência Insaciável", efeito: "Daikiga (H2 p. 30): dureza de corpo 1 (Vigor 10 → 2; Vigor 14 → 3). A dureza derivada aparece na ficha (v2.9.0)." },
  { id: "rinnegan", nome: "Rinnegan", fonte: "H1 p. 65–75; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Rinnegan", efeito: "Doujutsu permanente: 6 Caminhos + Gedō (H1 p. 65–75). Chakra total −10% — aplicado no cálculo do máximo de chakra da ficha (v2.9.0). Os efeitos de cada Caminho vivem na entrada do hijutsu Rinnegan (catálogo)." },
  { id: "receptaculoHitokugutsu", nome: "Receptáculo Hitokugutsu", fonte: "H2 p. 99–100; planilha, aba CONFIGURAÇÕES", em: "campo", sinal: "kugutsu.receptaculo", efeito: "Vitalidade do Receptáculo = 2 × Mecanismos (só com a Completa); Ejetar até 2×/cena, 1 de chakra. Já aplicado por posse desde a v1.7.0." },
  { id: "sharingan", nome: "Sharingan (Esq. Perceptiva)", fonte: "LB p. 181–183 (clã Uchiha); planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Uchiha", efeito: "Esquiva Perceptiva (LB p. 181–183): usa Ler Movimento no lugar de Esquiva — a Dif do atacante é 9 + precisão de LM. Pode aplicar bônus de esquiva (como Reflexos), não bônus de precisão em LM (como Intuição). Ativação: ação parcial + 1 de chakra, duração 1 cena." },
  { id: "shykakyu", nome: "Shikakyu no Jutsu", fonte: "LB p. 165; planilha, aba CONFIGURAÇÕES (grafa 'Shykakyu')", em: "talento", sinal: "Shykakyu no Jutsu", efeito: "A planilha grafa 'Shykakyu'; o nome certo é Shikakyu no Jutsu (LB p. 165). Poder restrito Inuzuka Nv 1. Ver a entrada do hijutsu Inuzuka (catálogo)." },
  { id: "tesouro6Caminhos", nome: "Tesouro dos 6 Caminhos", fonte: "H2 p. 136; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Tesouro dos 6 Caminhos", efeito: "'Tesouros Sagrados dos Seis Caminhos' (H2 p. 136): 5 ferramentas. Proficiência com uma única compra da aptidão 'Usar Arma: Tesouros do Sábio dos Seis Caminhos'. O Bastão de Yagura está no compêndio Equipamentos (v2.9.0)." },
  { id: "vooKujaku", nome: "Voo (Kujaku Myoho)", fonte: "H2 p. 15–18; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Hoshigakure", efeito: "Kujaku Myoho (H2 p. 15–18): 10 Pontos de Saúde; efeitos Voo Nv 4, Cura, Saimin, Sacrifício e Gen'ei. Ver a entrada do poder restrito Kujaku Myoho (catálogo) e o recurso Pontos de Saúde Kujaku." }
];

/**
 * Recursos extras da planilha (aba CONFIGURAÇÕES) — a referência de
 * qual recurso especial o ator pode usar: quando a fonte está presente
 * na ficha, o recurso fica disponível (ps, pk, senjutsu, kujaku,
 * jiongu). v2.26.2 — o Recurso Extra genérico (`system.recursos.
 * recursoExtra`) foi removido junto com a aba Configurações; `max` é
 * a fórmula do máximo quando consta nos livros; null = "não consta".
 */
export const RECURSOS_EXTRAS_CONFIG = [
  { id: "bonecoJashin", nome: "Boneco de Jashin", fonte: "H2 p. 42–48; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Jashin Juusha", max: null, efeito: "Sem fórmula de máximo no livro (H2 p. 42–48): 1 compartimento por boneco; a absorção do boneco = Mecanismos × 3. O jogador preenche o máximo à mão." },
  { id: "kikaichuu", nome: "Kikaichuu (Aburame)", fonte: "LB p. 142–144; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Aburame", max: "1 por nível de Lidar com Animais", efeito: "1 kikaichuu por nível de Lidar com Animais (LB p. 142–144); Shōkaichuu idem; Kidaichuu 1 a cada 3 níveis. O jogador preenche o máximo conforme o nível da perícia." },
  { id: "pontosKamiArte", nome: "Pontos Kami Arte", fonte: "H1 p. 57–61; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Kamijutsu", max: "3 × Arte", efeito: "Pontos Kami = 3 × Arte — variante opcional (toggle 'Pontos Kami = 3 × Arte'). Sem o toggle, PK = 3 × Espírito." },
  { id: "pontosKamiEsp", nome: "Pontos Kami Espírito", fonte: "H1 p. 57–61; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Kamijutsu", max: "3 × Espírito", efeito: "Pontos Kami = 3 × Espírito (padrão). Já calculado como recurso especial PK desde a v0.4.0." },
  { id: "pontosVisaoMangekyo", nome: "Pontos de Visão Mangekyo", fonte: "LB p. 183; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Mangekyou", max: "10 pontos (ambos os olhos)", efeito: "10 pontos totais, ambos os olhos (LB p. 183). Ofuscado 1 com 7 pontos, 2 com 4, 3 com 1 ponto. Descanso de 24 h sem usar regenera até o máximo de 5, mantendo ofuscado −3. Zerar pela 2ª vez = cego." },
  { id: "pontosSaudeKujaku", nome: "Pontos de Saúde Kujaku", fonte: "H2 p. 15–16; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Hoshigakure", max: "10 pontos ao comprar o 1º ponto do poder", efeito: "10 Pontos de Saúde ao comprar o 1º ponto do Kujaku Myoho; usar qualquer efeito custa 1 Ponto de Saúde, além do chakra normal. Já calculado como recurso especial desde a v0.4.0." },
  { id: "pontosSuika", nome: "Pontos Suika (Hozuki)", fonte: "H1 p. 10–12; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Suika", max: "3 × Vigor", efeito: "Pontos Suika = 3 × Vigor; o dano pode ser retirado dos PS em vez da Vitalidade. Já calculado como recurso especial desde a v0.4.0." },
  { id: "senjutsuAtivo", nome: "Senjutsu Ativo", fonte: "GAS p. 16–20; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Senjutsu", max: "½ do maior entre Vigor e Espírito", efeito: "Chakra Senjutsu = ½ do maior entre Vigor e Espírito; limite de 10 minutos no Modo Eremita por dia. Já calculado como recurso especial desde a v0.4.0." },
  { id: "alteracoesPoderes", nome: "Alterações em Poderes", fonte: "Planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Alterações em Poderes", efeito: "NÃO CONSTA em nenhum dos 4 livros — só na planilha (v2.9.0). Não há efeito a aplicar." },
  { id: "bastaoYagura", nome: "Bastão de Yagura (Suiton)", fonte: "H2 p. 136; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Bastão de Yagura", efeito: "Arma especial (H2 p. 136): Dano +3, Alcance 2 m, Crítico 15–16, 1 item/2 compartimentos, Esmagamento; pré-requisito For ou Des 10. Técnicas: Espelho D'água, Reposicionar e Bastão de Suiton. Está no compêndio Equipamentos (v2.9.0)." },
  { id: "dominioMecanico", nome: "Domínio Mecânico", fonte: "GAS p. 35; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Domínio Mecânico", efeito: "Pré-requisitos: Mecanismo 10 e a aptidão Engenheiro. Ao usar Mecanismo no Ninpou, escolha 1 bônus: Dano +2, Dureza +2, Dif de resistência +1, ou Alcance +5 m + 1 m/Mecanismo (se o efeito já for à distância). Construir armadilhas com ação padrão em vez de 10 minutos (GAS p. 35)." },
  { id: "dominioSimples", nome: "Domínio Simples", fonte: "GAS p. 35; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Domínio Simples", efeito: "Pré-requisito: Ninpou 5. 1× por cena, escolha 1 benefício para o Ninpou até o fim da cena: Dano +1, Dureza +2, Dif de resistência +1, ou Alcance 15 m + 3 m/Esp (GAS p. 35)." },
  { id: "elementoSuiton", nome: "Elemento Natural: Suiton", fonte: "H1 p. 8–9; planilha, aba CONFIGURAÇÕES", em: "cla", sinal: "Hoshigaki", efeito: "Elemento Natural do clã Hoshigaki: todo efeito Suiton recebe +2 de dano base. O bônus é aplicado à mão no dano." },
  { id: "elementoTerra", nome: "Elemento Natural: Terra", fonte: "H2 p. 71; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Elemento Natural: Terra", efeito: "Pré-requisito: Doton 1. +1 de dano base em todas as técnicas de Doton (H2 p. 71). O bônus é aplicado à mão no dano, como o de Suiton." },
  { id: "marcaFerro", nome: "Marca de Ferro (Satetsu)", fonte: "H2 p. 63–64; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Jiton II (Sakin / Satetsu)", max: null, efeito: "Sem máximo no livro (H2 p. 63–64): a Marca de Ferro é binária — marcado/desmarcado. O jogador preenche o recurso à mão." },
  { id: "ouroPegajoso", nome: "Ouro Pegajoso (Kumo Ninpou)", fonte: "H2 p. 34; planilha, aba CONFIGURAÇÕES", em: "talento", sinal: "Ouro Pegajoso", efeito: "Kumo Ninpou (H2 p. 34): pré-requisitos Espírito 8 e Kumo Ninpou 4. Recebe gratuitamente Criar Arma Nv 2 e suas evoluções; pode criar Arcos Longos e Compostos; a arma criada recebe +1 de dano de arma e +2 de dureza." },
  { id: "pesoOuro", nome: "Peso do Ouro (Sakin)", fonte: "H2 p. 63–64; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Jiton II (Sakin / Satetsu)", max: null, efeito: "Sem máximo no livro (H2 p. 63–64): o Pó de Ouro tem limiares 3/6/9 = lento/fatigado/exausto. O jogador preenche o recurso à mão." },
  { id: "tubosAr", nome: "Tubos de Ar (Ototon)", fonte: "H2 p. 48–53; planilha, aba CONFIGURAÇÕES", em: "hijutsu", sinal: "Ototon", max: null, efeito: "Tubos de Ar é uma aptidão, não um recurso (H2 p. 48–53). O Ototon já está no catálogo como o poder restrito Jingokuon — ver a entrada do hijutsu." }
];

/**
 * v2.26.2 — COR_RECURSO_EXTRA_PADRAO removida junto com o recurso
 * extra genérico (o usuário não precisa dele: só os recursos
 * previstos nos livros, automatizados a partir da fonte).
 */

/**
 * Verifica se uma ativação automática está presente, a partir de
 * listas simples (nomes normalizados). Função pura — testável sem
 * Foundry; `ShinobiActor.ativacoesAutomaticas()` monta o contexto
 * a partir dos itens e do clã do ator.
 * @param {{id:string, em:string, sinal:string}} ativacao Entrada de uma das tabelas acima.
 * @param {{talentos:string[], hijutsus:string[], cla:string, campos?:Record<string, boolean>}} ctx Posse do ator.
 * @returns {boolean}
 */
export function ativacaoPresente(ativacao, ctx = {}) {
  // Onda 244: leitura segura; campo só próprio e ligado de verdade
  // ("constructor"/"__proto__" herdados e "false" cunhavam ativação).
  const norm = (s) => textoTrim(s).toLowerCase();
  const em = lerSeguro(ativacao, "em");
  const sinalBruto = lerSeguro(ativacao, "sinal");
  const sinal = norm(sinalBruto);
  if (em === "talento") return listaSegura(lerSeguro(ctx, "talentos"))
    .some((t) => norm(t) === sinal);
  if (em === "hijutsu") return listaSegura(lerSeguro(ctx, "hijutsus"))
    .some((h) => norm(h) === sinal);
  if (em === "cla") return norm(lerSeguro(ctx, "cla")) === sinal;
  if (em === "campo") {
    const campos = lerSeguro(ctx, "campos");
    return !!campos && typeof campos === "object"
      && typeof sinalBruto === "string"
      && Object.hasOwn(campos, sinalBruto)
      && ligadoOu(lerSeguro(campos, sinalBruto));
  }
  return false;
}

/**
 * Lista as ativações automáticas presentes, com o estado de cada uma.
 * @param {Array} tabela Uma das tabelas de ativação acima.
 * @param {{talentos:string[], hijutsus:string[], cla:string, campos?:Record<string, boolean>}} ctx Posse do ator.
 * @returns {Array} As entradas da tabela com `ativo: boolean`.
 */
export function ativacoesDaTabela(tabela, ctx = {}) {
  // Onda 244: tabela/entrada ilegível fecha sem derrubar as demais.
  return listaSegura(tabela)
    .filter((a) => a && typeof a === "object")
    .map((a) => { const copia = {};
      let chaves = [];
      try { chaves = Object.keys(a); } catch { /* ilegível = vazia */ }
      for (const k of chaves) copia[k] = lerSeguro(a, k);
      return { ...copia, ativo: ativacaoPresente(a, ctx) }; });
}

/**
 * Recursos especiais ativados automaticamente pela posse (v1.9.0).
 * Antes da v1.9.0, os 5 recursos especiais exigiam marcar a caixa
 * `ativo` à mão na ficha; agora a posse do hijutsu/aptidão/clã ativa
 * sozinha — a caixa manual continua existindo como override (para
 * quem tem o recurso sem o item na ficha, ou para desligar um
 * recurso do clã ainda não comprado, ex.: Kujaku Myoho).
 * - PS: aptidão Suika (H1 p. 10–12).
 * - PK: hijutsu Kamijutsu (recursoEspecial "pk") ou aptidão
 *   Shikigami no Mai (H1 p. 57–61).
 * - Senjutsu: hijutsu Senjutsu (GAS p. 16–20).
 * - Kujaku: clã Hoshigakure (o poder é restrito ao clã, H2 p. 15–16)
 *   ou item "Kujaku Myoho" — o jogador desmarca a caixa manual se
 *   ainda não comprou o 1º ponto do poder.
 * - Jiongu: hijutsu Jiongu (H2 p. 53–57); o nível do item define os
 *   espaços de coração (espacosCoracaoJiongu).
 * - Sensor: talento "Sensor" (LB p. 56–83). v2.40.4 — a caixa
 *   manual `system.recursos.sensor` saiu da ficha (pedido do
 *   usuário): sensor é derivado da posse da aptidão/efeito; o
 *   campo fica no schema, oculto, para o incremento futuro de
 *   visões extras (tipo visão às cegas).
 * Função pura sobre itens simples {type, name, system} — testável
 * sem Foundry.
 * @param {Array} itens Itens do ator (type/name/system).
 * @param {string} cla Clã do ator.
 * @returns {{ps:boolean, pk:boolean, senjutsu:boolean, kujaku:boolean, jiongu:boolean, jionguNivel:number, sensor:boolean}}
 */
export function recursosEspeciaisAutomaticos(itens = [], cla = "", fonteSenjutsu) {
  // v3.49.0 (Onda 40): id manda; nome só legado/manual sem id
  // (renomeado mantém, nome trocado com outro id não liga). `cla`
  // aceita claId ou nome legado do catálogo.
  const lista = itensCriacaoSeguros(itens) // onda 238
    .filter((i) => i && typeof i === "object");
  const temRecurso = (id) => lista.some((i) => i.type === "hijutsu" && i.system?.recursoEspecial === id);
  const temHijutsu = (id) => lista.some((i) => i.type === "hijutsu" && idHijutsuItem(i) === id);
  const claId = claPorId(cla)?.id ?? claIdPorNome(cla) ?? "";
  const jionguItem = lista.find((i) => i.type === "hijutsu"
    && (i.system?.recursoEspecial === "jiongu" || idHijutsuItem(i) === "jiongu"));
  const kujakuItem = lista.some((i) => {
    const efeito = textoTrim(i.system?.efeitoRestritoId);
    if (efeito) return efeito.startsWith("kujakuMyoho");
    return !textoTrim(i.system?.aptidaoId) && !idHijutsuItem(i)
      && textoTrim(i.name).toLowerCase() === "kujaku myoho";
  });
  const areiaItem = lista.find((i) => idHijutsuItem(i) === "jiton2"
    && efeitosEscolhidosItem(i).includes("areiaSelada"))
    ?? lista.find((i) => textoTrim(i.system?.efeitoRestritoId) === "areiaSelada");
  return {
    areiaSelada: !!areiaItem,
    areiaSeladaNivel: inteiroEntre(areiaItem?.system?.nivel, 0, 10),
    ps: temTalentoId(lista, "suika", "Suika"),
    pk: temRecurso("pk") || temHijutsu("kamijutsu")
      || temTalentoId(lista, ["shikigamiNoMai", "shikigamiNoMaiNivel1", "shikigamiNoMaiNivel2"], "Shikigami no Mai"),
    senjutsu: nivelSenjutsuDeItens(lista, fonteSenjutsu) > 0,
    kujaku: claId === "hoshigakure" || kujakuItem,
    jiongu: !!jionguItem,
    jionguNivel: inteiroEntre(jionguItem?.system?.nivel, 0, 10),
    sensor: temTalentoId(lista, "sensor", "Sensor"),
    argila: temHijutsu("kibakuNendo"),
    visao: temTalentoId(lista, "mangekyouSharingan", "Mangekyou Sharingan"),
    visaoEterno: temTalentoId(lista, "eienNoMangekyouSharingan", "Eien no Mangekyou Sharingan")
  };
}

/** Pontos de Visão do Mangekyou (LB p. 183–184): 10 no total;
 * ofuscado 1/2/3 com 7/4/1 restantes; zerar a 1ª vez = descanso
 * 24h regenera até 5 (ofuscado −3 fica); zerar a 2ª = cego;
 * Eterno não paga. Pura/testável. */
export function planoGastoVisao(o = {}) {
  const c = o && typeof o === "object" ? o : {};
  // Lote A v360: finitoOu (true/[2]/"0x2" não coagem) e Eterno
  // cura ofuscado/cego (LB p. 184) — saldo antigo não penaliza.
  const atual = Math.max(0, Math.min(10, Math.floor(finitoOu(c.atual, 0))));
  const custoBruto = Math.max(0, Math.floor(finitoOu(c.custo, 0)));
  const eterno = c.eterno === true;
  const custo = eterno ? 0 : custoBruto;
  if (custo > atual) return { ok: false, motivo: "Pontos de Visão insuficientes (LB p. 183–184).",
    atual, custo, restante: atual };
  const restante = atual - custo;
  // R19 — piso de ofuscado pós-descanso (LB p.184: regenera até
  // 5 mantendo ofuscado -3): display/plano não derivam só do
  // limiar; Eterno cura o piso. Clamp 0-3, inválido = 0.
  const piso = Math.max(0, Math.min(3,
    Math.floor(finitoOu(c.pisoOfuscado, 0))));
  const zerou = custo > 0 && restante === 0
    ? (c.zerouAntes === true ? "segunda" : "primeira") : null;
  return { ok: true, atual, custo, restante,
    ofuscado: eterno ? 0
      : Math.max(piso,
        restante <= 1 ? 3 : restante <= 4 ? 2 : restante <= 7 ? 1 : 0),
    zerou, cego: zerou === "segunda",
    descansoMaximo: zerou === "primeira" ? 5 : null };
}

/** Senninka bônus ativos somados (H1 p. 80–81): fonte única dos
 * totais que o derivado aplica. Força +4 não acumula com o
 * Dano Base +2 do próprio Senninka. Pura/testável. */
export function totaisBonusSenninka(ativos = []) {
  const set = new Set((Array.isArray(ativos) ? ativos : [])
    .filter((x) => typeof x === "string"));
  const forca = set.has("forca") ? 4 : 0;
  return { ativos: [...set], forca,
    danoBase: set.has("danoBase") && !forca ? 2 : 0,
    precisaoAtaque: set.has("precisaoAtaque") ? 1 : 0,
    precisaoDefesa: set.has("precisaoDefesa") ? 1 : 0,
    dificuldadeTecnica: set.has("dificuldadeTecnica") ? 1 : 0,
    durezaCorpo: set.has("durezaCorpo") ? 1 : 0,
    acelerado: set.has("acelerado"),
    chakraCena: set.has("chakraCena") };
}

/** v3.21.0 (Onda 12) — Estado visual do selo da ficha, derivado da
 * Vitalidade atual/máxima. Só apresentação: nenhum número de regra
 * muda; o rótulo em texto acompanha a cor (nunca só cor). */
export function estadoSeloFicha(atual, maximo) {
  const a = finitoOu(atual, 0), m = finitoOu(maximo, 0); // onda 238
  if (m <= 0) return { id: "inteiro", rotulo: "Vitalidade cheia" };
  if (a <= 0) return { id: "caido", rotulo: "Vitalidade zerada" };
  const fracao = a / m;
  if (fracao <= 0.25) return { id: "critico", rotulo: "Vitalidade crítica" };
  if (fracao < 1) return { id: "ferido", rotulo: "Vitalidade reduzida" };
  return { id: "inteiro", rotulo: "Vitalidade cheia" };
}

/** v3.21.0 (Onda 12) — Selo de resolução do chat: resultado em texto
 * (símbolo é decorativo, aria-hidden), legível sem depender de cor. */
export function seloResolucaoHtml(arg = {}) {
  const acerto = lerSeguro(arg, "vencedor") === "ataque"; // onda 238
  return `<p class="sns-selo-resolucao" role="status" data-resultado="${acerto ? "acerto" : "defesa"}">`
    + `<span aria-hidden="true">${acerto ? "✓" : "✕"}</span> `
    + `<strong>${acerto ? "Acerto" : "Defesa se sustenta"}</strong></p>`;
}

/** v3.21.0 (Onda 12) — todo do compêndio: lacuna do livro ("não
 * consta") × nota de automação/mesa (regra existe, fluxo é manual).
 * Só classifica o texto já catalogado; nada é inventado. */
export function classificarTodo(texto) {
  let bruto; // onda 238: null-proto/Symbol não lança
  try { bruto = String(texto ?? ""); } catch { bruto = ""; }
  const t = bruto.toLowerCase();
  if (!t.trim()) return "nota";
  return /não consta|nao consta|não traz|não descreve|não informa|não listad|não incluíd|não foi incluíd|sem linha de custo|apenas no|não neste volume|fora do escopo/.test(t)
    ? "lacuna" : "nota";
}
