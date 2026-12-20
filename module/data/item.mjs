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

const fields = foundry.data.fields;

/** Base comum: descrição em HTML (texto rico). */
class BaseItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      descricao: new fields.HTMLField({ required: true, blank: true, initial: "" }),
      /** v3.18.0 — Identidade estável explícita (sns.*) p/ item sem
       * campo de catálogo próprio (arma/equipamento do compêndio).
       * "" = deriva dos ids de catálogo (registro.snsIdDeItem). */
      snsId: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();
  }

  static migrateData(source, options) {
    return super.migrateData(source, options);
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
    schema.rank = new fields.StringField({ required: true, blank: true, initial: "E" });
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "Padrão" });
    schema.alcance = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.duracao = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.custoChakra = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.habilidadeTeste = new fields.StringField({ required: true, blank: true, initial: "nenhum" });
    schema.danoBaseTipo = new fields.StringField({ required: true, blank: true, initial: "ninpou" });
    /** Dano de arma (p/ corporal/distância) ou dano fixo (p/ "fixo"). */
    schema.danoArma = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.danoFixo = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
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
    schema.naturezaId = new fields.StringField({ required: true, blank: true, initial: "" });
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
    schema.escolhasPoder = new fields.ArrayField(new fields.ObjectField(), { required: true, initial: [] });
    /** v2.55.0 — Técnica restrita arrastável: identidade é
     * (origemTipo, origemId, efeitoRestritoId); gate e traits
     * estruturados p/ índice do compêndio. O item é referência
     * materializada — posse/escolha/PP moram no container. */
    schema.origemTipo = new fields.StringField({ required: true, blank: true, initial: "" });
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
      if (!(dados.naturezaId ?? "").trim()) {
        const mapa = {
          doton: "doton", terra: "doton", fuuton: "fuuton", vento: "fuuton",
          katon: "katon", fogo: "katon", raiton: "raiton", "trovão": "raiton",
          trovao: "raiton", suiton: "suiton", "água": "suiton", agua: "suiton",
          ninpou: "ninpou", "arte ninja": "ninpou"
        };
        for (const texto of [dados.elemento, dados.natureza]) {
          const natureza = typeof texto === "string" ? mapa[texto.trim().toLowerCase()] : null;
          if (natureza) { dados.naturezaId = natureza; break; }
        }
      }
      if (!dados.nivelComprado) {
        const conhecido = typeof dados.nivel === "number" && dados.nivel > 0
          && ((dados.poderId ?? "").trim() || !(dados.efeitoId ?? "").trim())
          ? dados.nivel
          : (typeof dados.nivelUsado === "number" && dados.nivelUsado > 0 ? dados.nivelUsado : 0);
        if (conhecido > 0) dados.nivelComprado = Math.max(0, Math.min(10, conhecido));
      }
      for (const campo of ["elemento", "nivel", "nivelUsado", "natureza", "fonte", "livro", "custoVitalidade", "efeitosCatalogo"]) {
        delete dados[campo];
      }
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
     * "Simples" | "Marciais" — "" = não consta (ex.: armas de fogo,
     * cuja classe o Guia Avançado não atribui, GAS p. 56–58).
     */
    schema.classe = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.quantidade = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0 });
    schema.bonus = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.danoArma = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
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
    schema.preco = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    /** v3.16.0 — Origem de aquisição p/ economia assistida (LB p. 126):
     * "" (não consta) | "comprado" | "vila" (fornecido p/ missão;
     * vender avisa, não bloqueia) | "mestre". */
    schema.origemAquisicao = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Compartimentos ocupados (LB p. 127: até 3 sem penalidade). */
    schema.compartimentos = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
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
    schema.absorcao = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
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
    /** v2.68.0 — Manobras especiais sem penalidades comuns nesta
     * arma (ids agarrar/derrubar/desarmar/empurrar/atropelar), so
     * onde livros/catalogo indicam (LB p. 131-133). Vazio = nao
     * consta no item; mecanica cai p/ catalogo pelo nome. */
    schema.manobrasSemPenalidade = new fields.ArrayField(
      new fields.StringField({ required: true, blank: false }), { initial: [] });
    /**
     * v2.26.0 — Armadura vestida (LB p. 135–136): uma só por vez. Quando
     * marcada, a absorção do item vai para `recursos.absorcao` e a
     * penalidade vale em Esquiva/Agilidade/Acrobacia/Atletismo/Escapar/
     * Furtividade (ver ShinobiActor.vestirArmadura()). Atores antigos
     * não têm o campo — o schema dá `false` como inicial, nada quebra.
     */
    schema.vestida = new fields.BooleanField({ required: true, initial: false });
    /**
     * v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
     * LB p. 130, 134–135). `ferramentaId` liga o item ao catálogo
     * FERRAMENTAS_UTILITARIAS (config.mjs) — "" = não é ferramenta
     * utilitária. A quantidade do item é o estoque (ex.: 6 bombas);
     * cada uso consome a quantidade que o livro diz (ver documents.mjs
     * `rollUsarFerramenta()`).
     */
    schema.ferramentaId = new fields.StringField({ required: true, blank: true, initial: "" });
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
      valor: new fields.StringField({ required: true, blank: true, initial: "" })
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
      if (typeof dados.tipo === "string"
        && dados.tipo.trim().toLowerCase().startsWith("restrita")) dados.restrita = true;
      if (!dados.categoriaLegada && typeof dados.categoria === "string" && dados.categoria.trim()) {
        dados.categoriaLegada = dados.categoria;
      }
      for (const campo of ["tipo", "origem", "custo", "fonte", "todo", "gratuita", "categoria"]) {
        delete dados[campo];
      }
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
    schema.tipo = new fields.StringField({ required: true, blank: true, initial: "naoConsta" });
    /** Clã associado (ex.: "Hozuki") — vazio para hijutsus sem clã. */
    schema.claAssociado = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Nível do poder (1–10); 1 nível = 1 ponto de poder (LB p. 84). */
    schema.nivel = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0, max: 10 });
    /** Custo de chakra explícito; 0 = regra geral (custo = nível usado). */
    schema.custoChakra = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    /** Custo em Vitalidade (só quando o livro prevê — ex.: Jinchuuriki). */
    schema.custoVitalidade = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.preRequisitos = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Recurso especial associado: "ps" | "pk" | "senjutsu" | "kujaku" | "jiongu" | "". */
    schema.recursoEspecial = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Modo do Jinchuuriki: "" | "presenca" | "manto" | "modo" | "forma" | "kurama" (H1 p. 22–52). */
    schema.modoJinchuuriki = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Bijuu do Jinchuuriki: "" | "ichibi" | "nibi" | "sanbi" | "yonbi" | "gobi" | "rokubi" | "nanabi" | "hachibi" | "kyuubi" (H1 p. 29–52). */
    schema.bijuu = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Ação para usar (ex.: "Padrão", "Parcial", "Livre"). */
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "Padrão" });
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
    const dados = super.migrateData(source, options);
    if (dados && typeof dados === "object") {
      for (const campo of ["efeitos", "fonte", "livro", "atualizacao", "todo", "efeitosCatalogo"]) {
        delete dados[campo];
      }
    }
    return dados;
  }
}

