/**
 * data/item.mjs — DataModels de Item (Foundry VTT v14)
 * ---------------------------------------------------------------------------
 * Regra do projeto: o Item guarda a MECÂNICA (custo, alcance, dano,
 * descrição); o Actor guarda o ESTADO (quanto chakra o shinobi tem).
 *
 * Regras do Livro Básico aplicadas aqui:
 * - Custo de chakra — regra geral: igual ao nível usado (LB p. 84–86).
 *   `custoChakra` explícito vence quando a técnica tem custo próprio.
 * - Dano base padrão — Ninpou e elementos: (Espírito ÷ 2) + Nível usado
 *   (LB p. 91). Corporal: (Força ÷ 2) + Dano de Arma; à distância:
 *   (Destreza ÷ 2) + Dano de Arma (LB p. 257–258). Os cálculos vivem em
 *   documents.mjs (ShinobiActor) — aqui só os parâmetros de entrada.
 * - Rank é tabela de REFERÊNCIA, não pré-requisito (LB p. 30).
 * ---------------------------------------------------------------------------
 */

import { RANKS, HABILIDADES_TESTE, DANOS_BASE_TIPO, NATUREZAS_ID, ORIGENS_TIPO,
  HIJUTSU_TIPOS, RECURSOS_ESPECIAIS_ID, MODOS_JINCHUURIKI, BIJUUS,
  ELEMENTOS_HIBON, VERTENTES_JITON,
  CLASSES_EQUIPAMENTO, ORIGENS_AQUISICAO, TAMANHOS_ARMA, sanearEnum, sanearNumero, numeroDecimalLegado, sanearNumerosLegado,
  sanearSnsId, sanearTextosLegado, sanearTiposLegado, snsIdValido, ehObjetoPlano, naturezaLegadaRecuperavel,
  naturezaDeTextoLegado,
  registrarDescarteMigracao, registrarApagadoMigracao,
  TETOS_NUMERICOS } from "./enums.mjs";

const fields = foundry.data.fields;

/** Escolha de poder por nível/tier (v2.94.0): forma fechada. */
function campoEscolhaPoder() {
  return new fields.SchemaField({
    nivel: new fields.NumberField({ required: true, integer: true, initial: 1, min: 1, max: 10 }),
    efeitoId: new fields.StringField({ required: true, blank: true, initial: "" }),
    tier: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.tier })
  });
}

/** Base comum: descrição em HTML (texto rico). */
class BaseItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      descricao: new fields.HTMLField({ required: true, blank: true, initial: "" }),
      /** v3.18.0 — Identidade estável explícita (sns.*) p/ item sem
       * campo de catálogo próprio (arma/equipamento do compêndio).
       * "" = deriva dos ids de catálogo (registro.snsIdDeItem). */
      snsId: new fields.StringField({ required: true, blank: true, initial: "",
        validate: (v) => !v || snsIdValido(v) }),
      /** Proveniência (livro + página) do compêndio: arrastar não perde. */
      fonte: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();
  }

  static migrateData(source, options) {
    const dados = super.migrateData(source, options);
    if (dados && typeof dados === "object") {
      for (const campo of ["efeitosEscolhidos", "traits"])
        if (campo in dados) {
          // Onda 190 — Set vira array antes do não-array apagar
          // (macro/import; idem dispositivos no ator).
          if (dados[campo] instanceof Set)
            dados[campo] = [...dados[campo]];
          // Onda 111 — array gigante corta antes do dedupe (teto
          // final 200 é do sanearTextosLegado; bruto generoso).
          if (Array.isArray(dados[campo]) && dados[campo].length > 10000) {
            registrarDescarteMigracao(campo,
              `${dados[campo].length} item(ns)`, "10000 mantido(s)");
            dados[campo] = dados[campo].slice(0, 10000);
          }
          if (!Array.isArray(dados[campo])) {
            // Onda 180 — não-array não-vazio sumia sem registro
            // (escolhasPoder já registrava pela varredura de tipos).
            registrarApagadoMigracao(dados, campo);
            dados[campo] = [];
            continue;
          }
          const antes = dados[campo].length;
          // Onda 91 — trim antes do dedupe (" katon" ≠ "katon" duplicava).
          // Onda 136 — elemento gigante sai antes do trim/dedupe:
          // trait/efeito é id curto (pack máx. 28/43); truncado
          // colidia com outro e virava identidade falsa.
          const limpo = [...new Set(dados[campo]
            .filter((v) => typeof v === "string" && v.length <= 1000)
            .map((v) => v.trim())
            .filter((v) => v && v.length <= 200))];
          if (antes > limpo.length)
            registrarDescarteMigracao(campo, `${antes - limpo.length} repetido(s)/inválido(s)`,
              `${limpo.length} mantido(s)`);
          // Onda 180 — conteúdo já limpo não regrava (congelado).
          if (limpo.length !== antes
            || limpo.some((v, i) => v !== dados[campo][i]))
            dados[campo] = limpo;
        }
      // Onda 68/79 — escolhasPoder duplicada é efeitoId+tier:
      // aprender (tier 0) e evoluir (tier 1+) do mesmo efeito são
      // escolhas distintas (LB p. 94); dedupe só por efeitoId
      // apagava o tier 0 e a evolução sumia. Duplicata exata:
      // fica o menor nível (slot em que foi escolhida).
      if (dados.escolhasPoder instanceof Set)
        dados.escolhasPoder = [...dados.escolhasPoder]; // onda 190
      if (Array.isArray(dados.escolhasPoder)) {
        if (dados.escolhasPoder.length > 1000) {
          registrarDescarteMigracao("escolhasPoder",
            `${dados.escolhasPoder.length} item(ns)`, "1000 mantido(s)");
          dados.escolhasPoder = dados.escolhasPoder.slice(0, 1000);
        }
        const porEfeito = new Map();
        // Onda 156 — chave/comparação já na forma saneada (tier
        // forjado true/"0x1" vira 0 na varredura abaixo; dedupe na
        // forma crua deixava duplicata pós-saneamento). Não atribui
        // aqui: a varredura saneia e registra o descarte.
        const inteiroEscolha = (v, min, max, padrao) => {
          const n = numeroDecimalLegado(v);
          return Number.isFinite(n)
            ? Math.min(max, Math.max(min, Math.floor(n))) : padrao;
        };
        for (const c of dados.escolhasPoder) {
          // Onda 111 — efeitoId não-string (123) não é escolha válida.
          // Onda 220 — entrada classe/Date/Map idem dispositivo
          // (onda 190): ficava no dado e o Date virava string no
          // JSON, sem nivel/efeitoId acessíveis na volta.
          if (!ehObjetoPlano(c)
            || typeof c.efeitoId !== "string" || c.efeitoId.length > 1000
            || !c.efeitoId.trim() || c.efeitoId.trim().length > 200) continue;
          const chave = `${c.efeitoId.trim()}:${inteiroEscolha(c.tier, 0, TETOS_NUMERICOS.tier, 0)}`;
          const atual = porEfeito.get(chave);
          if (!atual || inteiroEscolha(c.nivel, 1, 10, 1)
            < inteiroEscolha(atual.nivel, 1, 10, 1))
            porEfeito.set(chave, c);
        }
        if (porEfeito.size !== dados.escolhasPoder.length) {
          registrarDescarteMigracao("escolhasPoder",
            `${dados.escolhasPoder.length - porEfeito.size} repetida(s)/inválida(s)`,
            `${porEfeito.size} mantida(s)`);
          dados.escolhasPoder = [...porEfeito.values()];
        }
      }
      registrarApagadoMigracao(dados, "manobrasSemPenalidade");
      delete dados.manobrasSemPenalidade;
      // Onda 68 — identidade inválida limpa c/ relatório; números
      // presos aos bounds técnicos (schema declara os mesmos max).
      // Onda 77 — tetos de texto/array do importado/forjado.
      sanearSnsId(dados);
      // Onda 111 — tetos de texto/array primeiro (array gigante não
      // entra nas outras varreduras), depois tipos e números.
      sanearTextosLegado(dados);
      sanearTiposLegado(dados);
      sanearNumerosLegado(dados);
    }
    return dados;
  }
}

/**
 * Onda 77 — apaga campo fora do schema registrando o não-vazio sem
 * destino (catálogo não repõe edição manual do campo apagado);
 * `migrados` = campos cujo valor já foi migrado/preservado.
 */
function apagarRegistrando(dados, campos, migrados = new Set()) {
  for (const campo of campos) {
    if (!migrados.has(campo)) registrarApagadoMigracao(dados, campo);
    delete dados[campo];
  }
}

/**
 * Jutsu (poder/técnica).
 * habilidadeTeste: "cc" (toque/corpo-a-corpo), "cd" (à distância),
 * "nenhum" (pessoal/suporte, sem teste de acerto — LB p. 88–89).
 * danoBaseTipo: "corporal" | "distancia" | "ninpou" | "fixo".
 */
export class JutsuData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    /** Rank: só técnica manual/livre (catalogado deriva do catálogo). */
    schema.rank = new fields.StringField({ required: true, blank: false, initial: "E", choices: RANKS });
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "" }); // Onda 84: container não tem ação própria; técnica manual informa a sua
    schema.alcance = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.duracao = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.custoChakra = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.custo });
    schema.habilidadeTeste = new fields.StringField({ required: true, blank: false, initial: "nenhum", choices: HABILIDADES_TESTE });
    schema.danoBaseTipo = new fields.StringField({ required: true, blank: false, initial: "ninpou", choices: DANOS_BASE_TIPO });
    /** Dano de arma (p/ corporal/distância) ou dano fixo (p/ "fixo"). */
    schema.danoArma = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.dano });
    schema.danoFixo = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.dano });
    /** Id do efeito no catálogo PODERES_COMUNS (v2.7.0) — "" = técnica fora do catálogo (ex.: jutsus básicos). */
    schema.efeitoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.26.2 — Item de PODER (o poder em si, ex.: "Katon"): o jogador
     * arrasta o PODER do compêndio e escolhe os efeitos dentro dele
     * (diálogo de editar o poder). `poderId` liga o item ao catálogo
     * PODERES_COMUNS (1 nível = 1 ponto de poder, LB p. 84).
     * Efeitos têm `efeitoId` e `poderId` vazio; poderes têm
     * `poderId` e `efeitoId` vazio.
     */
    schema.poderId = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.51.0 — Poderes incremento 1 (identidade + nível):
     * - `basicoId`: identidade do jutsu básico (grátis pelo id, não
     *   pelo nome — renomear não faz pagar PP).
     * - `naturezaId`: natureza estruturada (doton/fuuton/katon/
     *   raiton/suiton/ninpou) que a automação lê.
     * - `nivelComprado`: nível conhecido — teto do poder (PP =
     *   nível, LB p. 84); no efeito, o nível conhecido dele
     *   (mínimo do catálogo, ou maior no legado); na técnica
     *   manual/básica, o nível dela. Nível USADO não é estado do
     *   item: é escolha transitória do diálogo de uso (v2.53.0).
     */
    schema.basicoId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.naturezaId = new fields.StringField({ required: true, blank: true, initial: "", choices: NATUREZAS_ID });
    schema.nivelComprado = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 10 });
    schema.selos = new fields.BooleanField({ required: true, initial: true });
    /** v2.52.0 — Escolha na compra do poder comum (ids de efeito,
     * 1 por nível, LB p. 92). Técnicas ganhas não gravam (derivadas). */
    schema.efeitosEscolhidos = new fields.ArrayField(
      new fields.StringField({ required: true, blank: true, initial: "" }),
      { required: true, initial: [] });
    /** v2.94.0 — Modelo antigo adaptado: o item guarda só família
     * (poderId), nível comprado e escolhas por nível/tier
     * [{nivel, efeitoId, tier}]; funcionamento vem do catálogo
     * central em código. Sem snapshot no item/compêndio. */
    schema.escolhasPoder = new fields.ArrayField(campoEscolhaPoder(), { required: true, initial: [] });
    /** v2.55.0 — Técnica restrita arrastável: identidade é
     * (origemTipo, origemId, efeitoRestritoId); gate e traits
     * estruturados p/ índice do compêndio. O item é referência
     * materializada — posse/escolha/PP moram no container. */
    schema.origemTipo = new fields.StringField({ required: true, blank: true, initial: "", choices: ORIGENS_TIPO });
    schema.origemId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.efeitoRestritoId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.requerAptidaoId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.traits = new fields.ArrayField(
      new fields.StringField({ required: true, blank: true, initial: "" }),
      { required: true, initial: [] });
    return schema;
  }

  /**
   * v2.56.0 — Limpeza (incremento 6): aposenta elemento/nivel/
   * nivelUsado do jutsu. O que tinha função migra ANTES de apagar:
   * texto `elemento`/`natureza` → `naturezaId`; nível conhecido
   * (`nivel` do poder/manual, senão `nivelUsado` do efeito/técnica)
   * → `nivelComprado` quando vazio — posse/PP/legado intactos.
   * fonte/livro/custoVitalidade eram cópia de catálogo fora do
   * schema (técnica restrita do pack): fora. Idempotente.
   */
  static migrateData(source, options) {
    const dados = super.migrateData(source, options);
    if (dados && typeof dados === "object") {
      if (Array.isArray(dados.escolhasPoder)) for (const c of dados.escolhasPoder)
        if (c && typeof c === "object") {
          // Onda 156 — só decimal (a varredura já saneou; DAG/
          // profundidade que escapou dela não cunha aqui).
          const nivelEsc = numeroDecimalLegado(c.nivel);
          const tierEsc = numeroDecimalLegado(c.tier);
          // Onda 180 — sem atribuição redundante (congelado válido).
          const novoNivel = Number.isFinite(nivelEsc)
            ? Math.min(10, Math.max(1, Math.floor(nivelEsc))) : 1;
          if (novoNivel !== c.nivel) c.nivel = novoNivel;
          const novoTier = Number.isFinite(tierEsc)
            ? Math.min(TETOS_NUMERICOS.tier, Math.max(0, Math.floor(tierEsc))) : 0;
          if (novoTier !== c.tier) c.tier = novoTier;
          if (typeof c.efeitoId === "string"
            && c.efeitoId.trim() !== c.efeitoId)
            c.efeitoId = c.efeitoId.trim();
        }
      // Onda 68 — naturezaId vazia OU inválida recupera o elemento
      // do legado (elemento/natureza texto, trait natureza:, poder
      // elemental/ninpou) ANTES do saneamento do enum apagar; válida
      // escolhida (ex.: Canhão via Suiton) continua mandando.
      // Onda 91 — id forjado não-string não lança no trim; nível
      // legado fracionário/string vira inteiro (schema é integer).
      const txt = (v) => typeof v === "string" ? v.trim() : "";
      const nivelLegado = (v) => {
        const n = numeroDecimalLegado(v);
        return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
      };
      if (!NATUREZAS_ID.includes(txt(dados.naturezaId))
        || !txt(dados.naturezaId)) {
        const recuperada = naturezaLegadaRecuperavel(dados);
        if (recuperada) {
          if (txt(dados.naturezaId))
            registrarDescarteMigracao("naturezaId", dados.naturezaId, recuperada);
          dados.naturezaId = recuperada;
        }
      }
      if (!dados.nivelComprado) {
        const conhecido = nivelLegado(dados.nivel) > 0
          && (txt(dados.poderId) || !txt(dados.efeitoId))
          ? nivelLegado(dados.nivel)
          : nivelLegado(dados.nivelUsado);
        if (conhecido > 0) dados.nivelComprado = Math.max(0, Math.min(10, conhecido));
      }
      const migradosJutsu = new Set();
      // Só migra o texto que de fato virou a naturezaId — elemento
      // irrecuperável com natureza vinda do poder é descarte.
      for (const campo of ["elemento", "natureza"])
        if (dados.naturezaId
          && naturezaDeTextoLegado(dados[campo]) === dados.naturezaId)
          migradosJutsu.add(campo);
      for (const campo of ["nivel", "nivelUsado"])
        if (Number(dados[campo]) > 0
          && Number(dados[campo]) === Number(dados.nivelComprado))
          migradosJutsu.add(campo);
      apagarRegistrando(dados,
        ["elemento", "nivel", "nivelUsado", "natureza", "livro",
         // Onda 235 — todo fora do schema idem hijutsu/talento
         // (legado único preserva o do jutsu manual).
         "custoVitalidade", "efeitosCatalogo", "todo"], migradosJutsu);
      // Onda 56 — enums fechados: fora da lista volta ao padrão
      // (descarte não-vazio registrado em DESCARTES_MIGRACAO).
      sanearEnum(dados, "rank", RANKS, "E");
      sanearEnum(dados, "habilidadeTeste", HABILIDADES_TESTE, "nenhum");
      sanearEnum(dados, "danoBaseTipo", DANOS_BASE_TIPO, "ninpou");
      sanearEnum(dados, "naturezaId", NATUREZAS_ID, "");
      sanearEnum(dados, "origemTipo", ORIGENS_TIPO, "");
    }
    return dados;
  }
}

/** Equipamento (arma, ferramenta, pergaminho, etc.). LB p. 126–140. */
export class EquipamentoData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.tipo = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.categoria = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.26.2 — Classe da arma na Tabela de Armas (LB p. 137–139):
     * "Simples" | "Marcial" — "" = não consta (ex.: armas de fogo,
     * cuja classe o Guia Avançado não atribui, GAS p. 56–58).
     */
    schema.classe = new fields.StringField({ required: true, blank: true, initial: "", choices: CLASSES_EQUIPAMENTO });
    schema.quantidade = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0, max: TETOS_NUMERICOS.quantidade });
    schema.bonus = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.danoArma = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.dano });
    schema.alcance = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.41.0 (bloco 1) — Crítico e tipo de dano da arma (Tabela de
     * Armas, LB p. 137–139): até aqui só viviam no catálogo
     * TABELA_ARMAS/ARMAS_DE_FOGO. Adição compatível: initial vazio =
     * "vem do catálogo" (a ficha de item mostra o do catálogo somente
     * leitura); preenchido, é o valor do item (arma fora do catálogo
     * ou especial). Itens/packs antigos sem os campos ganham o
     * initial — sem migração, sem regenerar packs.
     */
    schema.critico = new fields.StringField({ required: true, blank: true, initial: "" });
    /** "Corte" | "Perfuração" | "Esmagamento" | "Fogo" | "" (catálogo/não consta). */
    schema.tipoDano = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.preco = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.preco });
    /** v3.16.0 — Origem de aquisição p/ economia assistida (LB p. 126):
     * "" (não consta) | "comprado" | "vila" (fornecido p/ missão;
     * vender avisa, não bloqueia) | "mestre". */
    schema.origemAquisicao = new fields.StringField({ required: true, blank: true, initial: "", choices: ORIGENS_AQUISICAO });
    /** Compartimentos ocupados (LB p. 127: até 3 sem penalidade). */
    schema.compartimentos = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.compartimentos });
    /**
     * Lote LB restante — Peso em kg p/ capacidade de carga (LB p. 33:
     * 10 kg/Força). 0 = não consta/não pesado (livro não dá peso por
     * item; mesa preenche). Sem penalidade por excesso (parâmetro).
     * `tamanhoArma`: categoria de tamanho da arma (LB p. 129; "" =
     * Média, a da tabela). `improvisada`: objeto não feito p/ lutar
     * (−3, dano/crítico do mestre, LB p. 128–129).
     */
    schema.pesoKg = new fields.NumberField({ required: true, initial: 0, min: 0, max: 99999 });
    schema.tamanhoArma = new fields.StringField({ required: true, blank: true, initial: "", choices: TAMANHOS_ARMA });
    schema.improvisada = new fields.BooleanField({ required: true, initial: false });
    /**
     * Absorção e penalidade da armadura (LB p. 135–136, tabela p. 139):
     * absorção = pontos extras de Vitalidade; penalidade aplica-se em
     * Esquiva e testes de Agilidade, Acrobacia, Atletismo, Escapar e
     * Furtividade. v2.26.0 — a armadura VESTIDA (`vestida`) é ligada
     * automaticamente por ShinobiActor.vestirArmadura(): a absorção vai
     * para system.recursos.absorcao (máx. e valor) e a penalidade entra
     * em habilidadeEfetiva ("esq"), precisaoAtributo ("agi") e
     * periciaEfetiva (perícias com `armadura: true`).
     */
    schema.absorcao = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.absorcao });
    schema.penalidade = new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 0 });
    /**
     * v1.2.0 — Armas de Fogo (GAS p. 56–58). `armaFogoId` liga o item
     * ao catálogo ARMAS_DE_FOGO (config.mjs) — "" = não é arma de fogo.
     * `danificada`: arma com Falha de Pólvora (−1 em CD; outra falha
     * a destrói permanentemente — GAS p. 56–57). `carregada`: a arma
     * precisa ser recarregada (ação de movimento, 1 munição) para
     * disparar; cada disparo a deixa descarregada (GAS p. 56).
     * `modificada`: Armamento Pesado (GAS p. 13–15) — após 8 h de
     * trabalho, +1 de Dano de Arma; só o usuário tem proficiência.
     */
    schema.armaFogoId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.danificada = new fields.BooleanField({ required: true, initial: false });
    schema.carregada = new fields.BooleanField({ required: true, initial: false });
    schema.modificada = new fields.BooleanField({ required: true, initial: false });
    /**
     * v2.15.0 — Arma equipada (Golpear): o jogador marca na ficha qual
     * arma o Golpear usa — uma corporal e uma à distância por vez.
     * Não é regra dos livros (não há estado "equipada" neles): é só
     * o seletor de qual arma entra no dano. Atores antigos não têm o
     * campo — o schema dá `false` como inicial, então nada quebra.
     */
    schema.equipada = new fields.BooleanField({ required: true, initial: false });
    schema.mao = new fields.StringField({ required: true, blank: true, initial: "", choices: ["", "esquerda", "direita", "ambas"] });
    /**
     * v2.26.0 — Armadura vestida (LB p. 135–136): uma só por vez. Quando
     * marcada, a absorção do item vai para `recursos.absorcao` e a
     * penalidade vale em Esquiva/Agilidade/Acrobacia/Atletismo/Escapar/
     * Furtividade (ver ShinobiActor.vestirArmadura()). Atores antigos
     * não têm o campo — o schema dá `false` como inicial, nada quebra.
     */
    schema.vestida = new fields.BooleanField({ required: true, initial: false });
    /** Decisão 7 (v3.77.358 lote B) — compartimentos: item que
     * concede compartimento (LB p. 127/140) ganha aba própria no
     * inventário; `compartimentosConcedidos` >0 declara a
     * capacidade de item fora do mapa conhecido (config.mjs).
     * `compartimentoId` = id do item recipiente onde este item
     * está guardado ("" = solto no inventário). */
    schema.compartimentosConcedidos = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 99 });
    schema.compartimentoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Lote C — tipo do recipiente onde está guardado (selo/
     * arsenalCompleto/estomago não ocupam compartimento; físico
     * conta normal). Executor: module/lote-c-armazenamento.mjs. */
    schema.guardadoTipo = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
     * LB p. 130, 134–135). `ferramentaId` liga o item ao catálogo
     * FERRAMENTAS_UTILITARIAS (config.mjs) — "" = não é ferramenta
     * utilitária. A quantidade do item é o estoque (ex.: 6 bombas);
     * cada uso consome a quantidade que o livro diz (ver documents.mjs
     * `rollUsarFerramenta()`).
     */
    schema.ferramentaId = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Caça: ids lidos por config.mjs (armaTabelaDoItem/armaduraLbDoItem)
     * precisam existir no schema, senão o Foundry descarta ao salvar. */
    schema.armaId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.equipamentoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.16.0 — Dispositivos Kugutsu (H2 p. 92–96; tabela p. 103).
     * `dispositivoId` liga o item ao catálogo DISPOSITIVOS_KUGUTSU
     * (config.mjs) — "" = não é dispositivo. O item é o catálogo
     * arrastável do compêndio; ao soltar na ficha da marionete ele
     * vira uma entrada instalada (system.marionete.dispositivos) e
     * NÃO fica como item embutido (ver ShinobiActor.instalarDispositivo
     * e ShinobiSheet._onDropItem). Segue o padrão de ferramentaId.
     */
    schema.dispositivoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /** O que NÃO CONSTA nos livros para este equipamento (fonte do que falta) — v1.3.0. */
    schema.todo = new fields.StringField({ required: true, blank: true, initial: "" });
    return schema;
  }

  static migrateData(source, options) {
    // Onda 105/111 — cru (null/""/objeto/boolean "false"/texto
    // não-string) saneia na varredura compartilhada do BaseItemData
    // (sanearTipos/NumerosLegado); aqui só enum e legado apagado.
    const dados = super.migrateData(source, options);
    if (dados && typeof dados === "object") {
      // Onda 56 — "Marciais" (rótulo de grupo) normaliza p/ o
      // "Marcial" do pack/ficha; resto fora do enum volta a "".
      sanearEnum(dados, "classe", CLASSES_EQUIPAMENTO, "", { marciais: "Marcial" });
      sanearEnum(dados, "origemAquisicao", ORIGENS_AQUISICAO, "");
      sanearEnum(dados, "tamanhoArma", TAMANHOS_ARMA, "");
      // Onda 105 — tipo de dano é vocabulário fechado (LB p. 137–139;
      // "Corte/Perfuração" é o Shuang Gou, GAS p. 67).
      sanearEnum(dados, "tipoDano",
        ["", "Corte", "Perfuração", "Esmagamento", "Fogo", "Corte/Perfuração"], "");
      // Onda 105 — peso/container legado sem modelo: apagado com
      // registro. Decisão 7 deu modelo próprio (compartimentoId/
      // compartimentosConcedidos) — containerId antigo não migra
      // (id de outro sistema não aponta p/ item desta ficha).
      apagarRegistrando(dados, ["peso", "containerId"]);
      // Onda 144 — crítico é margem de 2d8 (2–16, LB p. 129):
      // "99"/"abc"/"15-99" legado/forjado limpa c/ registro (a
      // ficha cai no crítico do catálogo); forma do livro fica.
      if (typeof dados.critico === "string" && dados.critico.trim()
        && dados.critico.trim() !== "—") {
        const partes = dados.critico.trim().split(/[-\u2013]/);
        const valido = partes.every((n) => /^\d{1,2}$/.test(n.trim())
          && Number(n) >= 2 && Number(n) <= 16);
        if (!valido) {
          registrarDescarteMigracao("critico", dados.critico, "");
          dados.critico = "";
        }
      }
    }
    return dados;
  }
}

/**
 * Talento — Aptidão (LB p. 56–83) ou habilidade de clã/hijutsu.
 * Aptidões adicionais custam 2 pontos de poder cada (LB p. 56);
 * 3 aptidões gratuitas na criação (LB p. 20).
 * Identidade é o `aptidaoId` (catálogo em config.mjs); escolha é
 * `escolha` estruturada; categoria do livro, fonte e resumo vêm do
 * catálogo — o item não duplica. Custo interno: 3 unidades
 * gratuitas, demais 2 PP, evolução +2 (custoAptidoesPP).
 */
export class TalentoData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    /** Id no catálogo de aptidões ("" = aptidão livre do mestre). */
    schema.aptidaoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Aptidão restrita de clã/hijutsu/kugutsu (ficha própria). */
    schema.restrita = new fields.BooleanField({ required: true, initial: false });
    /**
     * v2.50.0 — Texto legado da antiga `categoria` (escolha em texto
     * livre pré-v2.47.0 ou categoria de aptidão livre). Só serve p/
     * migrar/exibir o texto antigo; a escolha de verdade é
     * `escolha` e a categoria do livro vem do catálogo.
     */
    schema.categoriaLegada = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.47.0 — Escolha estruturada da aptidão: {tipo, valor} com valor
     * = id de opção do catálogo ESCOLHAS_APTIDAO (config.mjs). Item
     * antigo sem o campo ganha initial vazio = escolha pendente/legado.
     */
    schema.escolha = new fields.SchemaField({
      tipo: new fields.StringField({ required: true, blank: true, initial: "" }),
      valor: new fields.StringField({ required: true, blank: true, initial: "" }),
      valor2: new fields.StringField({ required: true, blank: true, initial: "" })
    });
    /** Nível da aptidão: 1, 2 nas evolutivas e 3 nas de 3 níveis. */
    schema.nivel = new fields.NumberField({ required: true, integer: true, initial: 1, min: 1, max: 3 });
    /** Pré-requisitos em texto (só aptidão livre; catalogada usa o catálogo). */
    schema.preRequisitos = new fields.StringField({ required: true, blank: true, initial: "" });
    /** v2.55.0 — Traits estruturadas p/ índice do compêndio. */
    schema.traits = new fields.ArrayField(
      new fields.StringField({ required: true, blank: true, initial: "" }),
      { required: true, initial: [] });
    schema.requerAptidaoId = new fields.StringField({ required: true, blank: true, initial: "" });
    return schema;
  }

  /**
   * v2.50.0 — Limpeza (incremento 5): aposenta tipo/origem/custo/
   * fonte/todo/gratuita/categoria do item talento. O que tinha
   * função migra: tipo "Restrita…" → `restrita`; texto de
   * `categoria` → `categoriaLegada` (escolha antiga preservada p/
   * migração da escolha estruturada). Fonte/todo/custo vivem no
   * catálogo; gratuitas contam pelo total (3 primeiras unidades).
   * Idempotente; item novo sem campos velhos passa intacto.
   */
  static migrateData(source, options) {
    const dados = super.migrateData(source, options);
    if (dados && typeof dados === "object") {
      sanearNumero(dados, "nivel", { min: 1, max: 3, padrao: 1 });
      if (typeof dados.tipo === "string"
        && dados.tipo.trim().toLowerCase().startsWith("restrita")) dados.restrita = true;
      // Onda 235 — categoriaLegada só com espaços é vazia: não
      // bloqueia a migração (a categoria se perdia sem destino).
      if ((typeof dados.categoriaLegada !== "string"
          || !dados.categoriaLegada.trim())
        && typeof dados.categoria === "string" && dados.categoria.trim()) {
        dados.categoriaLegada = dados.categoria;
      }
      const migradosTalento = new Set();
      if (dados.restrita === true
        && typeof dados.tipo === "string"
        && dados.tipo.trim().toLowerCase().startsWith("restrita"))
        migradosTalento.add("tipo");
      if (dados.categoria && dados.categoriaLegada === dados.categoria)
        migradosTalento.add("categoria");
      apagarRegistrando(dados,
        ["tipo", "origem", "custo", "todo", "gratuita", "categoria"],
        migradosTalento);
    }
    return dados;
  }
}

/**
 * Hijutsu (v0.4.0) — poder restrito e/ou conjunto de aptidões restritas.
 * Regras de escolha (LB p. 29): 1 clã OU 1 hijutsu; clã não pode comprar
 * Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo se a regra do
 * hijutsu permitir (ex.: Hachimon, Senjutsu). A validação vive em
 * ShinobiActor.validarHijutsu() — aqui só os parâmetros do item.
 * Fonte/livro/atualização/não-consta e a lista de efeitos vivem no
 * catálogo em código (HIJUTSU_DETALHES/EFEITOS_*), não no item
 * (v2.56.0 — eram cópia nunca lida).
 * Custo: regra geral, custo de chakra = nível usado (LB p. 84–86);
 * `custoVitalidade` só quando o livro diz (ex.: Jinchuuriki, Hachimon).
 */
export class HijutsuData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    /** v2.51.0 — Identidade do container no catálogo (renomear não
     * quebra lista/HUD/recurso; nome só migra legado uma vez). */
    schema.hijutsuId = new fields.StringField({ required: true, blank: true, initial: "" });
    /** "poderRestrito" | "aptidoesRestritas" | "poderEAptidoes" | "naoConsta". */
    schema.tipo = new fields.StringField({ required: true, blank: false, initial: "naoConsta", choices: HIJUTSU_TIPOS });
    /** Clã associado (ex.: "Hozuki") — vazio para hijutsus sem clã. */
    schema.claAssociado = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Nível do poder (1–10); 1 nível = 1 ponto de poder (LB p. 84). */
    schema.nivel = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0, max: 10 });
    /** Custo de chakra explícito; 0 = regra geral (custo = nível usado). */
    schema.custoChakra = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.custo });
    /** Custo em Vitalidade (só quando o livro prevê — ex.: Jinchuuriki). */
    schema.custoVitalidade = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.custo });
    schema.preRequisitos = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Recurso especial associado: "ps" | "pk" | "senjutsu" | "kujaku" | "jiongu" | "". */
    schema.recursoEspecial = new fields.StringField({ required: true, blank: true, initial: "", choices: RECURSOS_ESPECIAIS_ID });
    /** Modo do Jinchuuriki: "" | "presenca" | "manto" | "modo" | "forma" | "kurama" (H1 p. 22–52). */
    schema.modoJinchuuriki = new fields.StringField({ required: true, blank: true, initial: "", choices: MODOS_JINCHUURIKI });
    /** Bijuu do Jinchuuriki: "" | "ichibi" | "nibi" | "sanbi" | "yonbi" | "gobi" | "rokubi" | "nanabi" | "hachibi" | "kyuubi" (H1 p. 29–52). */
    schema.bijuu = new fields.StringField({ required: true, blank: true, initial: "", choices: BIJUUS });
    /** Elemento dos exclusivos do Hibon Ninpou (LB p.212): "" | um dos cinco básicos. */
    schema.elementoHibon = new fields.StringField({ required: true, blank: true, initial: "", choices: ELEMENTOS_HIBON });
    /** Vertente do Jiton II (H1 p.53): "" | "sakin" | "satetsu". */
    schema.vertenteJiton = new fields.StringField({ required: true, blank: true, initial: "", choices: VERTENTES_JITON });
    /** Ação para usar (ex.: "Padrão", "Parcial", "Livre"). */
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "" }); // Onda 84: container não tem ação própria; técnica manual informa a sua
    /** v2.55.0 — Container de clã arrastável: claId manda (hijutsuId
     * vazio); escolha guardada do container restrito (v2.52.0 — os
     * campos viviam por engano no schema de equipamento e o
     * container não os persistia de verdade); traits p/ índice. */
    schema.claId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.efeitosEscolhidos = new fields.ArrayField(
      new fields.StringField({ required: true, blank: true, initial: "" }),
      { required: true, initial: [] });
    schema.escolhaDefinida = new fields.BooleanField({ required: true, initial: false });
    schema.requerAptidaoId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.traits = new fields.ArrayField(
      new fields.StringField({ required: true, blank: true, initial: "" }),
      { required: true, initial: [] });
    return schema;
  }
  /**
   * v2.56.0 — Limpeza (incremento 6): aposenta efeitos (texto
   * gigante duplicando o catálogo, nunca lido), fonte, livro,
   * atualizacao e todo (só catálogo — a ficha lê HIJUTSU_DETALHES).
   * Container livre do mestre mantém tipo/claAssociado/acao/custos/
   * preRequisitos/recursoEspecial/modoJinchuuriki/bijuu. Idempotente.
   */
  static migrateData(source, options) {
    // Onda 111 — nivel inválido volta ao inicial 1 antes da
    // varredura genérica virar 0 (0 válido do schema fica 0).
    if (source && typeof source === "object" && "nivel" in source) {
      const v = source.nivel;
      // Onda 156 — hex/científico é inválido (volta ao inicial 1).
      const valido = Number.isFinite(numeroDecimalLegado(v));
      if (!valido) {
        if (v !== null && v !== "" && !(typeof v === "string" && !v.trim()))
          registrarDescarteMigracao("nivel", v, 1);
        source.nivel = 1;
      }
    }
    const dados = super.migrateData(source, options);
    if (dados && typeof dados === "object") {
      sanearNumero(dados, "nivel", { min: 0, max: 10, padrao: 1 });
      apagarRegistrando(dados,
        ["efeitos", "livro", "atualizacao", "todo", "efeitosCatalogo"]);
      // Onda 56 — enums fechados (descarte registrado, ver enums.mjs).
      sanearEnum(dados, "tipo", HIJUTSU_TIPOS, "naoConsta");
      sanearEnum(dados, "recursoEspecial", RECURSOS_ESPECIAIS_ID, "");
      sanearEnum(dados, "modoJinchuuriki", MODOS_JINCHUURIKI, "");
      sanearEnum(dados, "bijuu", BIJUUS, "");
      sanearEnum(dados, "elementoHibon", ELEMENTOS_HIBON, "");
      sanearEnum(dados, "vertenteJiton", VERTENTES_JITON, "");
    }
    return dados;
  }
}

