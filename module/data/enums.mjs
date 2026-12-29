/**
 * data/enums.mjs — enums fechados dos DataModels (Onda 56, auditoria
 * de dados): choices no schema + saneamento no migrateData, para
 * valor fora da lista (legado/editado à mão/forjado) não travar a
 * validação do Foundry nem vazar p/ automação que lê o campo.
 *
 * Só entram campos cujo vocabulário é fechado no código/pack —
 * conferido contra os valores reais do compêndio (test-caca-erros,
 * Onda 56: nenhum valor do pack muda). "" é escolha explícita onde
 * vazio significa "não consta/não escolhido".
 *
 * Descarte de valor NÃO-VAZIO não é silencioso: entra em
 * DESCARTES_MIGRACAO (registro global da sessão, export simples p/
 * relatório de migração ler). Vazio/ausente vira o padrão sem
 * registro; caixa/acento/alias conhecido normaliza sem registro
 * (significado preservado, nada foi descartado).
 */

export const RANKS = ["E", "D", "C", "B", "A", "S"];
export const HABILIDADES_TESTE = ["cc", "cd", "nenhum"];
export const DANOS_BASE_TIPO = ["corporal", "distancia", "ninpou", "fixo"];
export const NATUREZAS_ID = ["", "doton", "fuuton", "katon", "raiton", "suiton", "ninpou"];
export const ORIGENS_TIPO = ["", "cla", "hijutsu"];
export const HIJUTSU_TIPOS = ["poderRestrito", "aptidoesRestritas", "poderEAptidoes", "naoConsta"];
export const RECURSOS_ESPECIAIS_ID = ["", "ps", "pk", "senjutsu", "kujaku", "jiongu"];
export const MODOS_JINCHUURIKI = ["", "presenca", "manto", "modo", "forma", "kurama"];
export const BIJUUS = ["", "ichibi", "nibi", "sanbi", "yonbi", "gobi", "rokubi", "nanabi", "hachibi", "kyuubi"];
/** Elemento dos exclusivos do Hibon Ninpou (LB p.212); "" = não escolhido. */
export const ELEMENTOS_HIBON = ["", "doton", "fuuton", "katon", "raiton", "suiton"];
/** Vertente do Jiton II escolhida ao comprar (H1 p.53); "" = nao escolhida. */
export const VERTENTES_JITON = ["", "sakin", "satetsu"];
/** Pack/ficha usam "Marcial" (singular); "Marciais" é só rótulo de grupo. */
export const CLASSES_EQUIPAMENTO = ["", "Simples", "Marcial"];
export const ORIGENS_AQUISICAO = ["", "comprado", "vila", "mestre"];
/** Nomes da tabela de tamanhos (LB p. 271–272; config TAMANHOS). */
export const TAMANHOS_ATOR = ["Minúsculo", "Diminuto", "Miúdo", "Pequeno", "Médio",
  "Grande", "Enorme", "Imenso", "Colossal", "Incrível"];
/** Categoria de tamanho da arma (LB p. 129): "" = Média (tabela do livro). */
export const TAMANHOS_ARMA = ["", ...TAMANHOS_ATOR];
/** Marionete (H2 p. 89–91): só Pequena/Média/Grande. */
export const TAMANHOS_MARIONETE = ["Pequena", "Média", "Grande"];
/** Slot instalado do dispositivo; "" = não escolhido (validação avisa). */
export const SLOTS_DISPOSITIVO = ["", "Leve", "Padrão", "Pesado"];

/**
 * Identidade estável (sns.*): segmentos alfanuméricos separados por
 * "." ou "-" — sem ponto final/duplo, underscore, espaço ou acento
 * (Onda 68: a regex antiga aceitava "sns.arma."/"sns..arma").
 * Fonte única: registro.mjs e os DataModels leem daqui.
 */
export const SNS_ID_REGEX = /^sns\.[a-zA-Z0-9]+(?:[.-][a-zA-Z0-9]+)*$/;
export const snsIdValido = (v) => SNS_ID_REGEX.test(String(v ?? "").trim());
/** Segmento de id de catálogo que pode virar parte de um snsId. */
export const segmentoIdValido = (v) =>
  /^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(String(v ?? "").trim());

/**
 * Onda 136 — mapa de consulta sem protótipo: campo forjado chamado
 * "constructor"/"__proto__"/"toString" lia a herança de Object
 * (função/objeto) e derrubava o migrateData inteiro na
 * desestruturação da faixa, ou gravava função no dado (booleanos).
 */
const mapaFechado = (o) => Object.assign(Object.create(null), o);

/**
 * Registro global dos descartes de migração da sessão:
 * [{campo, descartado, substituidoPor, vezes}] — só valor não-vazio
 * fora do enum/faixa. Deduplicado contando repetições (`vezes`) e
 * com teto (migrateData roda a cada carga; sem isso o registro
 * cresceria sem limite repetindo o mesmo fato). Estourar o teto não
 * é silencioso: DESCARTES_OMITIDOS conta o que ficou de fora e o
 * relatório avisa (Onda 68).
 */
export const DESCARTES_MIGRACAO = [];
export const DESCARTES_OMITIDOS = { total: 0 };
const TETO_DESCARTES = 500;
const TETO_LINHAS_RELATORIO = 100;

/**
 * Onda 136 — tamanho serializado estimado COM orçamento: DAG
 * compartilhado expande exponencial no JSON.stringify (profundidade
 * 21 já travava segundos) e circular/BigInt lança. Conta repetição
 * de DAG (é o tamanho que a gravação JSON pagaria), mas para ao
 * passar do teto; circular/não-serializável = Infinity.
 */
function tamanhoJsonSeguro(v, teto = 50000) {
  let total = 0;
  // Onda 220 — nós empilhados também têm orçamento: array esparso
  // gigante (length forjado, memória O(1)) empilhava todos os
  // buracos antes de o total conferir o teto e travava a migração.
  // JSON ≤ teto tem no máximo teto nós (cada nó ≥ 1 caractere).
  let nos = 1;
  const ancestrais = new WeakSet();
  const pilha = [[v, false]];
  while (pilha.length) {
    const [atual, saindo] = pilha.pop();
    if (saindo) { ancestrais.delete(atual); continue; }
    if (typeof atual === "string") total += atual.length + 2;
    else if (atual === null || atual === undefined
      || typeof atual === "number"
      || typeof atual === "boolean") total += 8;
    else if (!atual || typeof atual !== "object") return Infinity;
    // Onda 235 — Map/Set aninhado serializa "{}" (entradas somem
    // no JSON): não é pequeno, é não-preservável como está.
    else if (atual instanceof Map || atual instanceof Set) return Infinity;
    else {
      if (ancestrais.has(atual)) return Infinity;
      ancestrais.add(atual);
      pilha.push([atual, true]);
      total += 2;
      if (Array.isArray(atual)) {
        // Onda 220: length sozinho já estoura o teto de nós —
        // nem itera os buracos do esparso.
        if (atual.length > teto) return Infinity;
        nos += atual.length;
        if (nos > teto) return Infinity;
        for (const e of atual) pilha.push([e, false]);
      } else for (const k in atual) {
        // Onda 235 — sem Object.entries: materializar milhões de
        // pares antes do orçamento travava o resumo (idem array
        // esparso, onda 220); for-in para no teto de nós.
        if (!Object.hasOwn(atual, k)) continue;
        total += k.length + 3;
        if (++nos > teto) return Infinity;
        pilha.push([atual[k], false]);
      }
    }
    if (total > teto) return total;
  }
  return total;
}

/**
 * Onda 205 — corte por teto sem partir par surrogate: slice por
 * code unit deixava surrogate solto na borda (emoji no fim do
 * texto truncado virava caractere quebrado no dado/relatório).
 */
const cortarTexto = (v, teto) => {
  if (v.length <= teto) return v;
  const corte = v.slice(0, teto);
  const ultimo = corte.charCodeAt(corte.length - 1);
  return ultimo >= 0xD800 && ultimo <= 0xDBFF ? corte.slice(0, -1) : corte;
};

/**
 * Onda 91 — resumo seguro p/ o registro: objeto/circular/string
 * gigante não entra inteiro (nem lança no JSON.stringify do
 * relatório); primitivo curto fica como está (relatório/testes
 * leem o valor exato).
 */
export function resumoValorMigracao(valor) {
  if (typeof valor === "string")
    return valor.length <= 200 ? valor : `${cortarTexto(valor, 197)}…`;
  if (valor === null || typeof valor === "number" || typeof valor === "boolean")
    return valor;
  // Onda 190 — Set/Map serializa "{}" (entradas não são chaves):
  // o registro mostraria vazio p/ dado cheio.
  if (valor instanceof Map || valor instanceof Set)
    return `[${valor.constructor.name} de ${valor.size} item(ns)]`;
  // Onda 136 — só serializa o que já se sabe pequeno e acíclico.
  if (tamanhoJsonSeguro(valor, 200) > 200)
    return "[valor grande/circular/não serializável]";
  try {
    const s = JSON.stringify(valor) ?? String(valor);
    return s.length <= 200 ? s : `${cortarTexto(s, 197)}…`;
  } catch { return "[valor circular/não serializável]"; }
}

export function registrarDescarteMigracao(campo, descartado, substituidoPor) {
  // Onda 136 — caminho com chave forjada gigante não entra inteiro
  // no registro/relatório (campo legítimo tem dezenas de caracteres).
  campo = cortarTexto(String(campo), 200);
  descartado = resumoValorMigracao(descartado);
  substituidoPor = resumoValorMigracao(substituidoPor);
  // Onda 156 — Object.is: NaN repetido deduplica (=== nunca casa
  // NaN e cada migração enchia o teto do registro com a mesma linha).
  const existente = DESCARTES_MIGRACAO.find((d) => d.campo === campo
    && Object.is(d.descartado, descartado)
    && Object.is(d.substituidoPor, substituidoPor));
  if (existente) { existente.vezes = (existente.vezes ?? 1) + 1; return; }
  if (DESCARTES_MIGRACAO.length >= TETO_DESCARTES) {
    DESCARTES_OMITIDOS.total++;
    return;
  }
  DESCARTES_MIGRACAO.push({ campo, descartado, substituidoPor, vezes: 1 });
}

const normalizar = (v) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

/**
 * Saneia `alvo[campo]` contra `escolhas` (no migrateData, antes da
 * validação das choices). Campo ausente não é criado (o initial do
 * schema vale). `aliases`: mapa chave-normalizada → escolha, p/
 * legado com mesmo significado (ex.: marciais → Marcial).
 */
export function sanearEnum(alvo, campo, escolhas, padrao, aliases = {}) {
  if (!alvo || typeof alvo !== "object" || !(campo in alvo)) return;
  const valor = alvo[campo];
  if (escolhas.includes(valor)) return;
  // Onda 136 — enum válido/alias é curto; string gigante não passa
  // pela normalização (NFD+regex+caixa em MBs) só p/ ser descartada.
  if (typeof valor === "string" && valor.length <= 128 && valor.trim()) {
    const chave = normalizar(valor);
    const canonico = escolhas.find((e) => e && normalizar(e) === chave)
      ?? (Object.hasOwn(aliases, chave) ? aliases[chave] : undefined);
    if (canonico !== undefined && escolhas.includes(canonico)) {
      alvo[campo] = canonico;
      return;
    }
  }
  const naoVazio = valor !== null && valor !== undefined
    && !(typeof valor === "string" && !valor.trim());
  if (naoVazio) registrarDescarteMigracao(campo, valor, padrao);
  alvo[campo] = padrao;
}

/**
 * Bounds numéricos técnicos (Onda 68): teto generoso anti-Infinity/
 * importação forjada, NÃO teto de regra (quem manda na regra é o
 * livro/validação da ficha). Schema e migrateData usam os mesmos.
 */
export const TETOS_NUMERICOS = Object.freeze({
  nivelCampanha: 99, atributo: 99, pontos: 99, recurso: 9999,
  recursoEspecial: 999, ryos: 999999999, custo: 999, dano: 999,
  quantidade: 9999, preco: 999999999, compartimentos: 99,
  absorcao: 999, cargas: 999, tier: 99
});

/**
 * Onda 156 — número legado: número ou string DECIMAL (forma de
 * formulário/planilha). Hex/científico/binário ("0x10"/"1e3") é
 * forjado e não cunha valor (idem submit, onda 144); boolean/array/
 * objeto também não. NaN = inválido, quem chama volta ao inicial.
 */
export function numeroDecimalLegado(v) {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return NaN;
  const t = v.trim();
  // Onda 220 — vírgula decimal pt-BR igual ao ponto (planilha/
  // formulário: EXP "0,4", atributo "5,0"; idem sensores, onda
  // 217). Milhar ("1.000,5") e repetida ("5,5,0") seguem fora.
  return /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(t)
    ? Number(t.replace(",", ".")) : NaN;
}

/**
 * Saneia `alvo[campo]` p/ número finito em [min, max] (migrateData,
 * antes da validação): fora da faixa prende na borda, não-finito/
 * não-numérico volta ao padrão, string decimal converte — mudança
 * de valor não-vazio entra no relatório de descartes. Campo ausente
 * não é criado. `campo` pode ser caminho ("recursos.chakra.value")
 * p/ o relatório identificar onde foi.
 */
export function sanearNumero(alvo, campo, { min = 0, max = TETOS_NUMERICOS.recurso,
  inteiro = true, padrao = null, rotulo = null } = {}) {
  if (!alvo || typeof alvo !== "object" || !(campo in alvo)) return;
  const valor = alvo[campo];
  const numero = numeroDecimalLegado(valor);
  // Onda 111 — inválido (null/""/objeto/boolean/lixo) volta ao
  // inicial do schema (padrao), não ao mínimo da faixa: Vitalidade
  // inválida virava -99 (morto) e Outro inválido -9. Vazio não
  // registra descarte; não-vazio registra.
  const base = padrao ?? min;
  let saneado = Number.isFinite(numero)
    ? Math.min(max, Math.max(min, numero)) : base;
  if (inteiro) saneado = Math.floor(saneado);
  if (saneado !== valor) {
    if (valor !== null && valor !== undefined
      && !(typeof valor === "string" && !valor.trim()))
      registrarDescarteMigracao(rotulo ?? campo, valor, saneado);
    alvo[campo] = saneado;
  }
}

/** Faixa por nome de campo p/ a varredura genérica do migrateData. */
const FAIXAS_POR_CAMPO = mapaFechado({
  nivel: [0, TETOS_NUMERICOS.nivelCampanha], nivelComprado: [0, 10],
  ppPorNC: [2, 4],
  nivelPoder: [0, 10], quantidade: [0, TETOS_NUMERICOS.quantidade],
  ryos: [0, TETOS_NUMERICOS.ryos], ryosGuardados: [0, TETOS_NUMERICOS.ryos],
  preco: [0, TETOS_NUMERICOS.preco], custoChakra: [0, TETOS_NUMERICOS.custo],
  custoVitalidade: [0, TETOS_NUMERICOS.custo], danoArma: [0, TETOS_NUMERICOS.dano],
  danoFixo: [0, TETOS_NUMERICOS.dano], absorcao: [0, TETOS_NUMERICOS.absorcao],
  absorcaoAtual: [0, TETOS_NUMERICOS.recurso],
  compartimentos: [0, TETOS_NUMERICOS.compartimentos],
  armazem: [0, TETOS_NUMERICOS.compartimentos],
  cargas: [0, TETOS_NUMERICOS.cargas], tier: [0, TETOS_NUMERICOS.tier],
  valor: [0, TETOS_NUMERICOS.atributo], pontos: [0, TETOS_NUMERICOS.pontos],
  outro: [-9, 9], base: [1, 5], penalidade: [-9, 0],
  dureza: [0, TETOS_NUMERICOS.recursoEspecial],
  ultimoDanoRecebido: [0, TETOS_NUMERICOS.recursoEspecial],
  ejeccoesCena: [0, TETOS_NUMERICOS.recursoEspecial],
  mecanismos: [0, TETOS_NUMERICOS.atributo],
  prestidigitacao: [0, TETOS_NUMERICOS.atributo],
  espirito: [0, TETOS_NUMERICOS.atributo],
  durezaEscudoChakra: [0, TETOS_NUMERICOS.atributo],
  difFacasOcultas: [0, TETOS_NUMERICOS.atributo],
  coneLancaChamas: [0, TETOS_NUMERICOS.atributo],
  durezaParede: [0, TETOS_NUMERICOS.atributo],
  difEstrangular: [0, TETOS_NUMERICOS.atributo]
});

/**
 * Inicial do schema por campo (Onda 111): número inválido volta
 * aqui, não ao mínimo da faixa. `nivel` genérico é 0 (legado de
 * jutsu não inventa nível conhecido; talento/hijutsu/ator têm
 * padrão próprio no migrate deles).
 */
const PADRAO_POR_CAMPO = mapaFechado({
  ppPorNC: 2, quantidade: 1, ryos: 100, base: 3,
  // Onda 156 — iniciais não-zero dos parâmetros da marionete
  // (actor.mjs): inválido volta aqui, não a 0.
  difFacasOcultas: 9, durezaParede: 2, difEstrangular: 8
});

/**
 * Varredura numérica do dado cru (Onda 68): todo número com nome de
 * campo conhecido é preso à faixa, com caminho no relatório.
 * `value`/`max` de recurso: faixa do recurso (value pode ser
 * negativo — Vitalidade até −99 no schema); `exp` decimal 0–100;
 * nível de escolha de poder 1–10. Número desconhecido não é tocado.
 * Onda 111 — campo numérico com objeto/array/boolean/null também
 * saneia (antes a recursão tratava objeto como container e o valor
 * escapava p/ validação); `escolha.valor` é texto (id da opção),
 * não número — a varredura apagava a escolha válida p/ 0.
 */
/**
 * Onda 180 — visto por CONTEXTO de saneamento, não só por objeto:
 * DAG compartilhado entre caminhos com faixa/tipo diferentes
 * (recursos.vitalidade × recursosEspeciais.ps, escolha × genérico)
 * saneava só pelo primeiro caminho e escapava do bound do segundo.
 * Contexto é balde finito (não o caminho inteiro): cada objeto
 * revisita no máximo uma vez por balde — DAG profundo continua
 * linear (onda 136) e circular termina.
 */
const jaVisto = (vistos, alvo, contexto) => {
  let contextos = vistos.get(alvo);
  if (!contextos) { contextos = new Set(); vistos.set(alvo, contextos); }
  if (contextos.has(contexto)) return true;
  contextos.add(contexto);
  return false;
};
const contextoNumero = (caminho) =>
  caminho === "" ? "raiz"
  : caminho === "escolha" ? "escolha"
  : caminho === "recursos" ? "recursos"
  : caminho === "pericias" ? "pericias"
  : caminho === "kuchiyose" ? "kuchiyose"
  : caminho.startsWith("recursosEspeciais") ? "recursosEspeciais"
  : caminho === "recursos.vitalidade" || caminho === "recursos.chakra"
    ? "recursoPadrao10"
  : caminho.includes("escolhasPoder") ? "escolhasPoder"
  : caminho.endsWith("parametros") ? "parametros"
  : "geral";
const contextoTipo = (caminho) =>
  caminho === "escolha" ? "escolha"
  : MAPAS_ENTRADA_OBJETO.has(caminho) ? "mapaEntrada"
  : "geral";

export function sanearNumerosLegado(alvo, caminho = "", opcoes = {},
  estado = { vistos: new WeakMap(), profundidade: 0 }) {
  // Onda 91 — circular/profundidade forjada não estoura a pilha
  // (schema real tem <10 níveis; 64 é teto generoso).
  if (!alvo || typeof alvo !== "object" || estado.profundidade > 64
    || jaVisto(estado.vistos, alvo, contextoNumero(caminho))) return alvo;
  for (const [campo, valor] of Object.entries(alvo)) {
    const aqui = caminho ? `${caminho}.${campo}` : campo;
    const spec = (() => {
      if (caminho === "escolha" && campo === "valor") return null;
      // Homônimos container × número: recursos.absorcao é {value,max}
      // (absorção numérica é do equipamento) e pericias.mecanismos/
      // prestidigitacao são {pontos,outro} (número é da marionete).
      if (caminho === "recursos" && campo === "absorcao") return null;
      if (caminho === "pericias"
        && (campo === "mecanismos" || campo === "prestidigitacao"))
        return null;
      if (campo === "exp")
        return { min: 0, max: 100, inteiro: false, padrao: 0, rotulo: aqui };
      if ((campo === "value" || campo === "max")
        && caminho.startsWith("recursosEspeciais"))
        // Onda 77: recurso especial tem teto próprio do schema (999).
        return { min: 0, max: TETOS_NUMERICOS.recursoEspecial,
          padrao: 0, rotulo: aqui };
      if (campo === "value" || campo === "max")
        return { min: campo === "value" ? -99 : 0,
          max: TETOS_NUMERICOS.recurso,
          padrao: ["recursos.vitalidade", "recursos.chakra"].includes(caminho)
            ? 10 : 0,
          rotulo: aqui };
      if (campo === "quantidade" && caminho === "kuchiyose")
        // Onda 77: quantidade da Kuchiyose é 1–8 (schema da invocação).
        return { min: 1, max: 8, padrao: 1, rotulo: aqui };
      if (campo === "nivel" && caminho.includes("escolhasPoder"))
        return { min: 1, max: 10, padrao: 1, rotulo: aqui };
      if (campo === "nivel" && caminho === "" && opcoes.nivelMinimo)
        // Onda 77: nível do ATOR (NC) mínimo 1; nível de item
        // (talento/hijutsu) tem faixa própria no migrate dele.
        return { min: opcoes.nivelMinimo,
          max: TETOS_NUMERICOS.nivelCampanha, padrao: 4, rotulo: aqui };
      if (FAIXAS_POR_CAMPO[campo]) {
        const [min, max] = FAIXAS_POR_CAMPO[campo];
        // compartimentos: equipamento nasce 0, marionete nasce 3.
        const padrao = campo === "compartimentos"
          ? (caminho.endsWith("parametros") ? 3 : 0)
          : (PADRAO_POR_CAMPO[campo] ?? 0);
        return { min, max, padrao, rotulo: aqui };
      }
      return null;
    })();
    if (spec) { sanearNumero(alvo, campo, spec); continue; }
    if (valor && typeof valor === "object")
      sanearNumerosLegado(valor, aqui, opcoes,
        { vistos: estado.vistos, profundidade: estado.profundidade + 1 });
  }
  // Onda 136/180 — vistos NÃO apaga: DAG re-saneado por caminho
  // explodia exponencial (2^profundidade); por contexto (balde
  // finito) revisita só quando a faixa do caminho muda.
  return alvo;
}

/**
 * Onda 111 — tipo errado fora do equipamento (a Onda 105 só cobriu
 * ele): texto não-string, boolean "false"/1, container não-objeto
 * e array não-array passavam p/ validação do Foundry e p/
 * automação que lê o campo (legado "false" é truthy). Varredura
 * por nome de campo do schema, igual à numérica: texto vira "",
 * boolean volta ao inicial (só true de verdade liga; selos/legado
 * nascem true), container vira {} e array vira [] — o initial do
 * schema preenche. Campo ausente não é criado; descarte não-vazio
 * registra. Enum fechado fica fora (sanearEnum registra o dele).
 * Id aparado e com teto curto: id gigante não casa catálogo nenhum
 * e só pesava no mundo/relatório.
 */
const TEXTOS_SCHEMA = new Set(["descricao", "fonte", "vila", "cla", "claId",
  "patente", "parMangekyou", "estilo", "especie", "invocadorId",
  "invocadorNome", "marionetistaId", "marionetistaNome", "aptidoes",
  "aptArmada", "poderes", "acao", "alcance", "duracao", "efeitoId",
  "poderId", "basicoId", "origemId", "efeitoRestritoId", "requerAptidaoId",
  "tipo", "categoria", "bonus", "critico", "armaFogoId", "ferramentaId",
  "armaId", "equipamentoId", "dispositivoId", "todo", "aptidaoId",
  "categoriaLegada", "preRequisitos", "hijutsuId", "claAssociado"]);
const BOOLEANOS_SCHEMA = mapaFechado({ legado: true, selos: true, sensor: false,
  ativo: false, resistenciaMaior: false, estudanteAcademia: false,
  aptidoesBanidas: false, danoExtraAutomatico: false, yinYang: false,
  especializacaoCritico: false, furtividadeGrupo: false,
  recuperacaoAcelerada: false, pontosKamiArte: false, parcial: false,
  completa: false, acoplado: false, comoHijutsu: false, capanga: false,
  conectada: false, conjuntoAkahigi: false, armadura: false,
  restrita: false, escolhaDefinida: false, equipada: false, vestida: false,
  carregada: false, danificada: false, modificada: false, robusto: false });
const OBJETOS_SCHEMA = new Set(["identidade", "claHijutsu", "recursos",
  "recursosEspeciais", "atributos", "habilidades", "pericias", "sociais",
  "criacao", "configuracoes", "kugutsu", "receptaculo", "pdm", "kuchiyose",
  "marionete", "parametros", "escolha"]);
const ARRAYS_SCHEMA = new Set(["traits", "efeitosEscolhidos",
  "escolhasPoder", "dispositivos"]);
/** Entrada de mapa do schema é objeto ({valor}/{base}/{value,max}). */
const MAPAS_ENTRADA_OBJETO = new Set(["atributos", "habilidades",
  "pericias", "sociais", "recursos", "recursosEspeciais"]);
// Onda 190 — plano de verdade: Map/Date/Set/classe passava como
// container, ficava no dado sem campos acessíveis (Object.entries
// vazio) e sem registro; container do schema é objeto de JSON.
export const ehObjetoPlano = (v) => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};
const valorVazioMigracao = (v) => v === null || v === undefined || v === false
  || (typeof v === "string" && !v.trim()) || (typeof v === "number" && !v)
  || (Array.isArray(v) && !v.length)
  || ((v instanceof Map || v instanceof Set) && !v.size)
  || (ehObjetoPlano(v) && !Object.keys(v).length);
export function sanearTiposLegado(alvo, caminho = "",
  estado = { vistos: new WeakMap(), profundidade: 0 }) {
  if (!alvo || typeof alvo !== "object" || estado.profundidade > 64
    || jaVisto(estado.vistos, alvo, contextoTipo(caminho))) return alvo;
  const filho = { vistos: estado.vistos,
    profundidade: estado.profundidade + 1 };
  for (const [campo, valor] of Object.entries(alvo)) {
    const aqui = caminho ? `${caminho}.${campo}` : campo;
    // Onda 136 — chave __proto__ própria (JSON forjado) sai com
    // registro: atribuir nela mutaria o protótipo do objeto em vez
    // de gravar campo, e nenhum schema tem esse campo.
    if (campo === "__proto__") {
      if (!valorVazioMigracao(valor))
        registrarDescarteMigracao(aqui, valor, "removido na migração");
      delete alvo[campo];
      continue;
    }
    const textoEscolha = caminho === "escolha"
      && (campo === "tipo" || campo === "valor");
    if (textoEscolha || TEXTOS_SCHEMA.has(campo)) {
      if (typeof valor !== "string") {
        if (!valorVazioMigracao(valor))
          registrarDescarteMigracao(aqui, valor, "");
        alvo[campo] = "";
      } else if (textoEscolha || /Id$/.test(campo)
        || campo === "especie" || campo === "parMangekyou") {
        const aparado = valor.trim();
        if (aparado.length > 200) {
          // Onda 136 — id gigante LIMPA, não trunca (idem snsId,
          // Onda 111): truncado virava identidade falsa e duas
          // escolhas distintas colidiam na mesma. Nome (especie/
          // parMangekyou) continua truncado: exibição, não identidade.
          const ehId = textoEscolha || /Id$/.test(campo);
          registrarDescarteMigracao(aqui,
            `id de ${aparado.length} caracteres`,
            ehId ? "" : "truncado em 200");
          alvo[campo] = ehId ? "" : cortarTexto(aparado, 200);
        // Onda 180 — sem atribuição redundante: válido congelado
        // (preset/forjado) lançava ao regravar o mesmo valor.
        } else if (aparado !== valor) alvo[campo] = aparado;
      }
      continue;
    }
    if (campo in BOOLEANOS_SCHEMA) {
      if (typeof valor !== "boolean") {
        if (!valorVazioMigracao(valor))
          registrarDescarteMigracao(aqui, valor, BOOLEANOS_SCHEMA[campo]);
        alvo[campo] = BOOLEANOS_SCHEMA[campo];
      }
      continue;
    }
    if (OBJETOS_SCHEMA.has(campo)
      || (MAPAS_ENTRADA_OBJETO.has(caminho)
        && !["dureza", "ultimoDanoRecebido", "sensor"].includes(campo))) {
      if (!ehObjetoPlano(valor)) {
        if (!valorVazioMigracao(valor))
          registrarDescarteMigracao(aqui, valor, "removido na migração");
        alvo[campo] = {};
      } else sanearTiposLegado(valor, aqui, filho);
      continue;
    }
    if (ARRAYS_SCHEMA.has(campo)) {
      // Onda 190 — Set de macro/import vira array (o derivado já
      // aceitava dispositivos em Set, onda 170; o migrate roda
      // antes e apagava sem registro, pois Set "vazio" p/ chaves).
      if (valor instanceof Set) {
        alvo[campo] = [...valor];
        sanearTiposLegado(alvo[campo], aqui, filho);
      } else if (!Array.isArray(valor)) {
        if (!valorVazioMigracao(valor))
          registrarDescarteMigracao(aqui, valor, "removido na migração");
        alvo[campo] = [];
      } else sanearTiposLegado(valor, aqui, filho);
      continue;
    }
    if (valor && typeof valor === "object")
      sanearTiposLegado(valor, aqui, filho);
  }
  return alvo; // Onda 136: vistos persiste (DAG linear, idem números)
}

/** snsId explícito inválido: limpa e relata (identidade reconcilia
 * dos ids de catálogo — registro.snsIdDeItem/Ator). */
export function sanearSnsId(alvo) {
  if (!alvo || typeof alvo !== "object" || !("snsId" in alvo)) return;
  const valor = alvo.snsId;
  if (typeof valor === "string" && !valor.trim()) {
    if (valor !== "") alvo.snsId = ""; // onda 180: idem tipos
    return;
  }
  // Onda 111 — snsId gigante "válido" truncava p/ identidade falsa
  // de 20000 chars; identidade real tem dezenas de caracteres.
  if (typeof valor === "string" && valor.trim().length > 200) {
    registrarDescarteMigracao("snsId",
      `id de ${valor.trim().length} caracteres`, "");
    alvo.snsId = "";
    return;
  }
  if (!snsIdValido(valor)) {
    registrarDescarteMigracao("snsId", valor, "");
    alvo.snsId = "";
  } else if (String(valor).trim() !== valor)
    alvo.snsId = String(valor).trim();
}

/** Texto legado de elemento → naturezaId (LB p. 89–90). */
const NATUREZA_POR_TEXTO = mapaFechado({
  doton: "doton", terra: "doton", fuuton: "fuuton", vento: "fuuton",
  katon: "katon", fogo: "katon", raiton: "raiton", trovao: "raiton",
  suiton: "suiton", agua: "suiton", ninpou: "ninpou", "arte ninja": "ninpou"
});
export function naturezaDeTextoLegado(texto) {
  if (typeof texto !== "string" || texto.length > 64) return "";
  return NATUREZA_POR_TEXTO[normalizar(texto)] ?? "";
}
/** Natureza recuperável do dado legado: elemento/natureza texto,
 * trait `natureza:<id>` ou poder elemental/ninpou (poderId é a
 * própria natureza — LB p. 89–90). "" = não consta. */
export function naturezaLegadaRecuperavel(system = {}) {
  if (!system || typeof system !== "object") return "";
  for (const texto of [system.elemento, system.natureza]) {
    const n = naturezaDeTextoLegado(texto);
    if (n) return n;
  }
  // Onda 91 — traits forjado não-iterável (número/objeto) não lança.
  for (const t of Array.isArray(system.traits) ? system.traits : []) {
    // Onda 235 — trait manual com caixa/espaço ("Natureza:Katon")
    // é a mesma trait do pack; sem isso a natureza se perdia.
    const m = /^natureza:\s*([a-z]+)$/i.exec(String(t ?? "").trim());
    if (m && NATUREZAS_ID.includes(m[1].toLowerCase()))
      return m[1].toLowerCase();
  }
  const poder = typeof system.poderId === "string" ? system.poderId.trim() : "";
  return NATUREZAS_ID.includes(poder) && poder ? poder : "";
}

/** Linhas legíveis dos descartes p/ relatório do mestre (main.mjs):
 * repetição vira "×N", linhas têm teto e o excedente/omitido por
 * teto do registro é resumido numa linha — nunca some em silêncio. */
export function linhasDescartesMigracao(descartes = DESCARTES_MIGRACAO,
  omitidos = DESCARTES_OMITIDOS.total) {
  const fmt = (v) => {
    const s = String(resumoValorMigracao(v));
    return s.length > 80 ? `${cortarTexto(s, 77)}…` : s;
  };
  const linhas = descartes.slice(0, TETO_LINHAS_RELATORIO).map((d) =>
    `descarte de migração: campo "${fmt(d.campo)}" = "${fmt(d.descartado)}" → "${fmt(d.substituidoPor)}"`
    + ((d.vezes ?? 1) > 1 ? ` (×${d.vezes})` : ""));
  const excedente = descartes.length - linhas.length;
  if (excedente > 0 || omitidos > 0)
    linhas.push(`descarte de migração: mais ${excedente} descarte(s) fora do relatório`
      + (omitidos > 0 ? ` e ${omitidos} omitido(s) pelo teto do registro` : "")
      + " — corrija os dados e reabra o mundo p/ ver o restante.");
  return linhas;
}

/**
 * Legado ÚNICO que o migrateData apaga e o catálogo não repõe
 * (Onda 59 + Onda 68): hijutsu custom (sem hijutsuId/claId) com
 * efeitos/todo/livro/atualização, talento livre (sem aptidaoId) com
 * gratuita/todo/origem/custo/tipo, jutsu manual (sem poder/efeito/
 * básico/restrito) com elemento irrecuperável/custoVitalidade/livro
 * e snapshot efeitosCatalogo de item custom. Item de catálogo: o
 * campo é cópia do catálogo central — não duplica em flags. Texto
 * acima do teto preserva truncado com marca (antes sumia inteiro).
 */
const textoLegado = (v, teto) => {
  if (typeof v !== "string" || !v.trim()) return null;
  return v.length <= teto ? v
    : `${cortarTexto(v, teto)}…[truncado na preservação do legado]`;
};
export function legadoUnicoItem(tipo, system) {
  if (!system || typeof system !== "object") return null;
  const legado = {};
  const pegar = (campo, teto = 5000) => {
    const t = textoLegado(system[campo], teto);
    if (t) legado[campo] = t;
  };
  const snapshotCustom = () => {
    // Onda 190 — snapshot em Set preserva como array (idem migrate).
    const snap = system.efeitosCatalogo instanceof Set
      ? [...system.efeitosCatalogo] : system.efeitosCatalogo;
    if (Array.isArray(snap) && snap.length && snap.length <= 1000
      && tamanhoJsonSeguro(snap, 50000) <= 50000) legado.efeitosCatalogo = snap;
  };
  // Onda 111 — id não-string (123/{}) não é identidade de catálogo:
  // item é custom/manual e o legado único preserva, em vez de o
  // migrateData apagar sem destino.
  // Onda 136 — id gigante não é identidade de catálogo (o migrate
  // limpa id >200): item é custom e o legado único preserva.
  const idTexto = (v) => typeof v === "string" && !!v.trim()
    && v.trim().length <= 200;
  if (tipo === "hijutsu" && !idTexto(system.hijutsuId) && !idTexto(system.claId)) {
    pegar("efeitos", 50000); pegar("todo"); pegar("livro"); pegar("atualizacao");
    snapshotCustom();
  } else if (tipo === "talento" && !idTexto(system.aptidaoId)) {
    if (system.gratuita === true) legado.gratuita = true;
    pegar("todo"); pegar("origem"); pegar("custo"); pegar("tipo");
    // Onda 156 — categoria divergente da categoriaLegada já ocupada
    // era apagada na migração sem destino (só resumo no registro).
    if (typeof system.categoriaLegada === "string"
      && system.categoriaLegada.trim()
      && system.categoria !== system.categoriaLegada) pegar("categoria");
  } else if (tipo === "jutsu" && !idTexto(system.poderId)
    && !idTexto(system.efeitoId) && !idTexto(system.basicoId)
    && !idTexto(system.efeitoRestritoId)) {
    // Elemento recuperável vira naturezaId na migração — só o
    // irrecuperável precisa de preservação. Onda 156: naturezaId
    // válida DIVERGENTE do texto também preserva (o texto era
    // apagado sem destino); igual/vazia já migrou, não duplica.
    const naturezaId = typeof system.naturezaId === "string"
      ? system.naturezaId.trim() : "";
    for (const campo of ["elemento", "natureza"]) {
      const doTexto = naturezaDeTextoLegado(system[campo]);
      if (!doTexto
        || (naturezaId && NATUREZAS_ID.includes(naturezaId)
          && doTexto !== naturezaId)) pegar(campo);
    }
    // Onda 136 — faixa/tipo do custo: boolean não vira 1 e valor
    // gigante prende no teto técnico de custo (schema do hijutsu).
    const custoVit = numeroDecimalLegado(system.custoVitalidade);
    if (Number.isFinite(custoVit) && custoVit > 0)
      legado.custoVitalidade = Math.min(TETOS_NUMERICOS.custo,
        Math.floor(custoVit));
    pegar("livro");
    // Onda 235 — todo do jutsu manual idem hijutsu/talento: fora
    // do schema, sumia sem legado nem registro.
    pegar("todo");
    snapshotCustom();
  }
  return Object.keys(legado).length ? legado : null;
}

/**
 * Legado único do ATOR (Onda 68): campos de identidade removidos do
 * schema (tendência/filiação/gênero/idade/etc., v2.40.3), biografia/
 * databook e recursoExtra/stamina não-vazios — o Foundry descarta
 * campo fora do schema ao salvar; preserva em flags antes disso.
 */
export function legadoUnicoAtor(system) {
  if (!system || typeof system !== "object") return null;
  const legado = {};
  // Onda 190 — identidade em Map preserva as entradas (o migrate
  // descarta o container não-plano com registro; o legado é o
  // destino antes disso). Onda 235 — teto TOTAL dos extras (cada
  // valor já tinha teto, a soma não: 20 mil chaves ≈ 1,2 MB nas
  // flags) e valor Map/Set converte p/ forma JSON (antes virava
  // "{}" ao gravar); excedente sai com registro, não em silêncio.
  const identidade = system.identidade instanceof Map
    || ehObjetoPlano(system.identidade) ? system.identidade : {};
  const extras = {};
  let orcamento = 20000, omitidos = 0;
  const entradasIdentidade = identidade instanceof Map
    ? identidade.entries()
    : (function* () { for (const k in identidade)
        if (Object.hasOwn(identidade, k)) yield [k, identidade[k]]; })();
  for (const [k, bruto] of entradasIdentidade) {
    // Onda 136/205 — __proto__/constructor não preserva: flag
    // gravada por merge mutaria protótipo (constructor.prototype)
    // em vez de guardar o campo; nenhum é campo de identidade.
    if (typeof k !== "string" || k === "__proto__" || k === "constructor"
      || ["vila", "cla", "claId", "patente"].includes(k)
      || bruto === null || bruto === undefined
      || (typeof bruto === "string" && !bruto.trim())) continue;
    // Onda 111 — texto gigante de identidade preserva truncado
    // com marca, não inteiro nas flags.
    let v = typeof bruto === "string" ? textoLegado(bruto, 5000) : bruto;
    if (v instanceof Map && v.size <= 1000) v = Object.fromEntries(v);
    else if (v instanceof Set && v.size <= 10000) v = [...v];
    if (v && typeof v === "object"
      && tamanhoJsonSeguro(v, 5000) > 5000) continue;
    const custo = k.length + (typeof v === "string"
      ? v.length : tamanhoJsonSeguro(v, 5000));
    if (custo > orcamento) { omitidos++; continue; }
    orcamento -= custo;
    extras[k] = v;
  }
  if (omitidos) registrarDescarteMigracao("identidade.legado",
    `${omitidos} campo(s)`, "fora do teto de preservação do legado");
  if (Object.keys(extras).length) legado.identidade = extras;
  for (const campo of ["biografia", "databook", "recursoExtra"]) {
    let v = system[campo];
    // Onda 235 — Map/Set no topo converte (idem identidade, onda
    // 190); gigante demais p/ o teto sai com registro.
    if ((v instanceof Map || v instanceof Set) && v.size > 10000) {
      registrarDescarteMigracao(campo, `${v.size} item(ns)`,
        "fora do teto de preservação do legado");
      continue;
    }
    if (v instanceof Map) v = Object.fromEntries(v);
    else if (v instanceof Set) v = [...v];
    const t = textoLegado(v, 20000);
    if (t) legado[campo] = t;
    else if (v && typeof v === "object" && Object.keys(v).length
      && tamanhoJsonSeguro(v, 20000) <= 20000) legado[campo] = v;
  }
  // Onda 156 — o recursoExtra legado vivia em recursos.recursoExtra
  // (nome/value/max/cor), não no topo: a preservação lia o caminho
  // errado e nunca alcançava o dado real. Padrão vazio não preserva.
  const recursoExtra = system.recursos?.recursoExtra instanceof Map
    ? Object.fromEntries(system.recursos.recursoExtra)
    : system.recursos?.recursoExtra;
  if (!legado.recursoExtra && recursoExtra
    && typeof recursoExtra === "object" && !Array.isArray(recursoExtra)
    && tamanhoJsonSeguro(recursoExtra, 5000) <= 5000
    && ((typeof recursoExtra.nome === "string" && recursoExtra.nome.trim())
      || Number(recursoExtra.value) || Number(recursoExtra.max)))
    legado.recursoExtra = recursoExtra;
  const stamina = system.recursos?.stamina instanceof Map
    ? Object.fromEntries(system.recursos.stamina)
    : system.recursos?.stamina;
  if (stamina && typeof stamina === "object"
    && tamanhoJsonSeguro(stamina, 5000) <= 5000
    && (Number(stamina.value) || Number(stamina.max))) legado.stamina = stamina;
  return Object.keys(legado).length ? legado : null;
}

/**
 * Onda 77 (P0) — legado pendente por documento, capturado ANTES do
 * `super(data)` do construtor: o super roda o migrateData do
 * DataModel e apaga o campo fora do schema, então capturar depois
 * (ou ler o `data` do preCreate, que já é toObject limpo) nunca via
 * o legado — e item/ator criado depois do ready nunca preservava.
 * WeakMap: sem vazar documento morto nem poluir o _source.
 */
const LEGADO_PENDENTE = new WeakMap();
export function registrarLegadoPendente(documento, legado) {
  if (documento && (typeof documento === "object") && legado)
    LEGADO_PENDENTE.set(documento, legado);
}
export const legadoPendenteDe = (documento) =>
  (documento && typeof documento === "object")
    ? LEGADO_PENDENTE.get(documento) ?? null : null;
export function limparLegadoPendente(documento) {
  if (documento && typeof documento === "object")
    LEGADO_PENDENTE.delete(documento);
}

/**
 * Onda 77 — ator novo vazio de verdade: nenhum dado além do padrão
 * do schema. A heurística antiga (10/10 de Vitalidade/Chakra)
 * tratava importado com recurso 10/10 e ficha cheia como vazio e
 * sobrescrevia recurso/legado na criação. Folha vazia ("" / 0 /
 * false / null) e os padrões não-zero conhecidos não contam;
 * qualquer outro valor é dado do importado e não se toca.
 */
const PADROES_ATOR = mapaFechado({
  nivel: 4, ryos: 100, postura: "nenhuma", tamanho: "Médio",
  "recursos.vitalidade.value": 10, "recursos.vitalidade.max": 10,
  "recursos.chakra.value": 10, "recursos.chakra.max": 10,
  "configuracoes.ppPorNC": 2, "claHijutsu.legado": true,
  "pdm.modo": "completo", "kuchiyose.quantidade": 1,
  "marionete.tamanho": "Média",
  "marionete.parametros.compartimentos": 3,
  "marionete.parametros.difFacasOcultas": 9,
  "marionete.parametros.durezaParede": 2,
  "marionete.parametros.difEstrangular": 8
});
export function sistemaAtorVazio(system) {
  if (!system || typeof system !== "object") return true;
  const anda = (valor, caminho, vistos = new WeakSet(), profundidade = 0) => {
    if (Array.isArray(valor)) return valor.length === 0;
    // Onda 190 — Map/Set/Date cheio tem Object.entries vazio e
    // passava por vazio (importado sobrescrito como ator novo).
    if (valor && typeof valor === "object" && !ehObjetoPlano(valor))
      return false;
    if (valor && typeof valor === "object") {
      // Onda 91 — circular/profundo é dado, não vazio (não sobrescreve).
      if (profundidade > 64 || vistos.has(valor)) return false;
      vistos.add(valor);
      // Onda 136 — sem apagar de vistos: DAG vazio compartilhado
      // explodia exponencial; revisita conta como dado (conservador:
      // não sobrescreve recurso/legado de importado).
      return Object.entries(valor).every(([k, v]) =>
        anda(v, caminho ? `${caminho}.${k}` : k, vistos, profundidade + 1));
    }
    if (valor === null || valor === undefined || valor === ""
      || valor === 0 || valor === false) return true;
    if (PADROES_ATOR[caminho] === valor) return true;
    // Base das habilidades de combate nasce 3 (LB p. 35).
    if (/^habilidades\.[^.]+\.base$/.test(caminho) && valor === 3) return true;
    return false;
  };
  return anda(system, "");
}

/**
 * Onda 77 — tetos de texto/array no migrateData: importação
 * forjada com string/array gigante não entra inteira no mundo
 * (nem no relatório). Tetos generosos acima do pack real
 * (descrição máx. 6910, traits máx. 28): descrição 50000, demais
 * strings 20000; traits/efeitosEscolhidos 200, escolhasPoder 100,
 * dispositivos 50, array qualquer 1000. Corte entra no relatório.
 */
const TETOS_ARRAY = mapaFechado({ traits: 200, efeitosEscolhidos: 200,
  escolhasPoder: 100, dispositivos: 50 });
export function sanearTextosLegado(alvo, caminho = "",
  estado = { vistos: new WeakSet(), profundidade: 0 }) {
  // Onda 91 — circular/profundidade forjada não estoura a pilha.
  if (!alvo || typeof alvo !== "object" || estado.profundidade > 64
    || estado.vistos.has(alvo)) return alvo;
  estado.vistos.add(alvo);
  const filho = { vistos: estado.vistos,
    profundidade: estado.profundidade + 1 };
  for (const [campo, valor] of Object.entries(alvo)) {
    const aqui = caminho ? `${caminho}.${campo}` : campo;
    if (typeof valor === "string") {
      const teto = campo === "descricao" ? 50000 : 20000;
      if (valor.length > teto) {
        registrarDescarteMigracao(aqui,
          `texto de ${valor.length} caracteres`, `truncado em ${teto}`);
        alvo[campo] = cortarTexto(valor, teto);
      }
    } else if (Array.isArray(valor)) {
      const teto = TETOS_ARRAY[campo] ?? 1000;
      if (valor.length > teto) {
        registrarDescarteMigracao(aqui,
          `${valor.length} item(ns)`, `${teto} mantido(s)`);
        alvo[campo] = valor.slice(0, teto);
      }
      // Onda 91 — string dentro de array também tem teto.
      alvo[campo].forEach((elemento, i) => {
        if (typeof elemento === "string" && elemento.length > 20000) {
          registrarDescarteMigracao(`${aqui}[]`,
            `texto de ${elemento.length} caracteres`, "truncado em 20000");
          alvo[campo][i] = cortarTexto(elemento, 20000);
        } else if (elemento && typeof elemento === "object")
          sanearTextosLegado(elemento, `${aqui}[]`, filho);
      });
    } else if (valor && typeof valor === "object") {
      sanearTextosLegado(valor, aqui, filho);
    }
  }
  return alvo; // Onda 136: vistos persiste (DAG linear, idem números)
}

/**
 * Onda 77 — campo que o migrateData apaga (cópia de catálogo fora
 * do schema) com valor NÃO-VAZIO não some em silêncio: entra no
 * relatório de descartes do mestre. Quem já migrou/preservou o
 * valor (natureza recuperada, categoriaLegada, flag de legado)
 * não chama — só o apagado sem destino registra.
 */
export function registrarApagadoMigracao(dados, campo) {
  const valor = dados?.[campo];
  const vazio = valor === null || valor === undefined || valor === false
    || (typeof valor === "string" && !valor.trim())
    || (typeof valor === "number" && !valor)
    || (Array.isArray(valor) && !valor.length)
    || ((valor instanceof Map || valor instanceof Set) && !valor.size)
    || (ehObjetoPlano(valor) && !Object.keys(valor).length);
  if (vazio) return;
  const resumo = Array.isArray(valor) ? `${valor.length} item(ns)`
    : resumoValorMigracao(valor);
  registrarDescarteMigracao(campo, resumo, "removido na migração");
}
