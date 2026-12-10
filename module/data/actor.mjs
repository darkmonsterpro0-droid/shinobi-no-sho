/**
 * data/actor.mjs — DataModels de Actor (Foundry VTT v14)
 * ---------------------------------------------------------------------------
 * Preenchido com o Livro Básico 4.1.b (ver config.mjs e README.md).
 *
 * Fórmulas implementadas em prepareDerivedData() (LB):
 * - Vitalidade = 10 + 3×Vigor + 5×NC            (LB p. 20, 258–259)
 * - Chakra     = 10 + 3×Espírito                (LB p. 20, 260)
 * - Habilidade = Atributo + Valor Base (base 3)  (LB p. 19, 35)
 * - Perícia    = metade do atributo (p/ cima) + pontos gastos (LB p. 20, 35)
 * - Deslocamento = 10 m + Agilidade ÷ 2 (p/ cima) (LB p. 262)
 * - Iniciativa (parte fixa) = Agilidade + Prontidão; rolagem 1d8 (LB p. 253)
 * - Limite de Máximo Atributo = NC; Limite de Poder/Perícia = NC÷2 (p/ baixo)
 *   (LB p. 27 — única exceção ao arredondamento p/ cima)
 * - PS (Hozuki) = 3×Vigor; PK (Kamijutsu) = 3×Espírito — só quando ativos
 *   (H1 p. 10–13 e p. 57–61)
 * - Faixas de Vitalidade (LB p. 258–259): 0 fora de combate; −1 a −10
 *   inconsciente; −11 a −20 morrendo; ≤ −21 morto.
 *
 * Derivados são calculados em memória neste método e NUNCA escritos no
 * banco — exceto os `max` de recursos, que vivem no schema (formato que
 * system.json usa para as barras do token).
 * ---------------------------------------------------------------------------
 */

import { ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS, PERITO_BONUS, TAMANHOS, limitePoderPericia, pontosPorNC, pontosSociaisPorNC, ryosIniciaisPorNC, chakraSenjutsuMax, especiePorId, pontosPoderInvocacao, vitalidadeMaximaInvocacao, danoCorpoACorpoInvocacao, validarTamanhoInvocacao, absorcaoMarionete, durezaCorpoMarionete, alcanceControleKugutsu, alcanceAtaqueDistanciaKugutsu, deslocamentoMarionete, danoBaseMarionete, validarDispositivosMarionete, pontosSociaisYinYang, ppPorNCValido, opcaoMundo, BONUS_PP_APTIDOES_BANIDAS, valorAcaoSocialYinYang, ACOES_SOCIAIS_YIN_YANG, espacosCoracaoJiongu, recursosEspeciaisAutomaticos, bonusPosturaEsquiva, lerModos, portaoHachimon } from "../config.mjs";

const fields = foundry.data.fields;

/**
 * Um atributo: só o valor é guardado; o limite (NC) é derivado.
 * `outro`: bônus/penalidade manual (ex.: aptidões, condições) — soma na
 * Precisão, que é o número usado nos testes (LB p. 248–251: precisão =
 * nível do atributo, perícia ou habilidade usada, + bônus/penalidades).
 * `resistenciaMaior`: marca a aptidão genérica Resistência Maior (LB
 * p. 56–83) para este atributo — o efeito numérico NÃO CONSTA na
 * análise dos livros, por isso a caixa NÃO dá bônus automático (TODO).
 */
function campoAtributo() {
  return new fields.SchemaField({
    valor: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
    outro: new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 9 }),
    resistenciaMaior: new fields.BooleanField({ required: true, initial: false })
  });
}

/** Recurso com {value, max}. Vitalidade pode ficar negativa (até −21+). */
function campoRecurso(maxInicial) {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, initial: maxInicial, min: -99 }),
    max: new fields.NumberField({ required: true, integer: true, initial: maxInicial, min: 0 })
  });
}

/**
 * Campos comuns a todo Actor do sistema (substitui a herança de
 * template.json, deprecado na v14).
 */
export class BaseActorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      identidade: new fields.SchemaField({
        vila: new fields.StringField({ required: true, blank: true, initial: "" }),
        cla: new fields.StringField({ required: true, blank: true, initial: "" }),
        hijutsu: new fields.StringField({ required: true, blank: true, initial: "" }),
        patente: new fields.StringField({ required: true, blank: true, initial: "" }),
        tendencia: new fields.StringField({ required: true, blank: true, initial: "" }),
        /** Campos da planilha (aba PRINCIPAL). Sem regra nos livros — só texto. */
        filiacao: new fields.StringField({ required: true, blank: true, initial: "" }),
        genero: new fields.StringField({ required: true, blank: true, initial: "" }),
        idade: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        localNascimento: new fields.StringField({ required: true, blank: true, initial: "" }),
        sexualidade: new fields.StringField({ required: true, blank: true, initial: "" }),
        jeitoNinja: new fields.StringField({ required: true, blank: true, initial: "" })
      }),
      /** Nível de Campanha (NC). Genin iniciante = NC 4 (LB p. 18, 27). */
      nivel: new fields.NumberField({ required: true, integer: true, initial: 4, min: 1 }),
      /**
       * v2.6.0 — Postura de combate (LB p. 265): "nenhuma" |
       * "defensiva" (Lutar na Defensiva: −3 no ataque corporal, +2
       * Esquiva) | "defesaTotal" (Defesa Total: +3 Esquiva e +3
       * Antecipar/LM). Definida pelo HUD; a ficha só mostra. O bônus
       * de Esquiva entra no valor DERIVADO de ESQ (prepareDerivedData)
       * — a Dif do ataque contra o personagem já inclui a postura; a
       * penalidade de ataque e o +3 de LM entram em rollAtaque e
       * rollDefesa (documents.mjs).
       */
      postura: new fields.StringField({ required: true, blank: false, initial: "nenhuma" }),
      /**
       * Ryos (planilha, aba INVENTÁRIO; LB p. 126–140). Genin começa
       * com 100 Ryos. "Ryos Guardados" é a parte guardada (na vila) —
       * a planilha mostra 100 nos dois campos, mas o livro dá 100
       * Ryos no total ao Genin; o desdobramento é manual (TODO:
       * confirmar com o mestre se guardados é parte dos 100).
       */
      ryos: new fields.NumberField({ required: true, integer: true, initial: 100, min: 0 }),
      ryosGuardados: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      recursos: new fields.SchemaField({
        vitalidade: campoRecurso(10),
        chakra: campoRecurso(10),
        /**
         * Absorção (LB p. 135–136): pontos extras de Vitalidade da
         * armadura — o dano reduz primeiro a absorção, só depois a
         * Vitalidade. Preenchida pela armadura vestida (manual).
         */
        absorcao: campoRecurso(0),
        /**
         * Dureza de corpo (LB p. 274–275): cada ponto reduz 1 do dano
         * base; não diminui nem se perde; não acumula (só o maior).
         * NÃO é aplicada automaticamente em sofrerDano() — o dano
         * chega já com o grau aplicado, e a dureza atua no dano BASE.
         * O mestre/jogador desconta na hora de lançar o dano. A
         * dureza DERIVADA (clã/aptidão — Armadura Óssea, Predador
         * Aquático, Resistência Insaciável, Resiliência) vive em
         * `derivados.durezaCorpo` (v2.9.0); este campo manual continua
         * para as demais fontes (ex.: armaduras).
         */
        dureza: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        /**
         * v2.9.0 — Dano do último ataque recebido (In'yu Shoumetsu,
         * LB p. 121): o livro não define um campo/valor de "dano
         * recebido" — é o dano do último ataque, que o jogador
         * precisa lembrar. Este campo é o registro manual dele na
         * ficha; `rollInyuShoumetsu` usa-o como padrão quando o
         * jogador não informa o dano na hora.
         */
        ultimoDanoRecebido: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        /**
         * Recurso Extra (planilha, aba PRINCIPAL; aba CONFIGURAÇÕES:
         * só 1 recurso extra por personagem). Nome livre, sem fórmula
         * — o valor máximo depende do recurso escolhido (ex.: PS, PK,
         * Pontos de Saúde) e é preenchido manualmente (TODO).
         */
        recursoExtra: new fields.SchemaField({
          nome: new fields.StringField({ required: true, blank: true, initial: "" }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          /**
           * v1.9.0 — Cor do Recurso Extra (planilha, aba CONFIGURAÇÕES:
           * HEX "E74C 3C"). Só apresentação (cor da barra no HUD).
           */
          cor: new fields.StringField({ required: true, blank: true, initial: "#E74C3C" })
        }),
        /**
         * Sensor (aptidão Sensor, LB p. 56–83): dá a localização exata
         * e ignora camuflagem (LB p. 273). A planilha traz "NÃO SENSOR"
         * — false por padrão. Sem efeito automático (TODO).
         */
        sensor: new fields.BooleanField({ required: true, initial: false })
      }),
      /**
       * Tamanho (LB p. 271–272). Padrão: Médio — alcance CC 1 m.
       * O alcance CC derivado vive em `derivados.alcanceCC`.
       */
      tamanho: new fields.StringField({ required: true, blank: true, initial: "Médio" }),
      /**
       * Recursos especiais condicionais — só têm valor quando `ativo`
       * (o jogador marca na ficha ao possuir Suika ou Shikigami no Mai).
       * Sem inventar outros recursos: Stamina NÃO CONSTA no livro.
       */
      recursosEspeciais: new fields.SchemaField({
        ps: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
        }),
        pk: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
        }),
        /**
         * v0.4.0 — Hijutsu. Chakra Senjutsu (GAS p. 16–18): máx. = ½ do
         * maior entre Vigor e Espírito; limite de 10 min/dia no Modo
         * Eremita. Pontos de Saúde do Kujaku Myoho (H2 p. 15–16): 10
         * pontos ao comprar o 1º ponto do poder; cada efeito custa 1.
         * Corações do Jiongu (H2 p. 53–57): espaços nos níveis 1, 2, 4,
         * 6, 8 — máx. 5. v1.9.0: o máx. do Jiongu é ligado ao nível do
         * Item hijutsu quando ele existe (espacosCoracaoJiongu); sem
         * o item, o máx. continua manual (planilha, "Corações do
         * Jiongu 0"). Os 5 recursos ativam sozinhos pela posse do
         * hijutsu/aptidão/clã (ver prepareDerivedData) — a caixa
         * `ativo` continua como override manual.
         */
        senjutsu: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
        }),
        kujaku: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
        }),
        jiongu: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
        })
      }),
      biografia: new fields.HTMLField({ required: true, blank: true, initial: "" }),
      /**
       * v1.8.0 — DATABOOK (Planilha Ficha SnS 2.1e, aba DATABOOK).
       * Mapa de Poder: 8 eixos, escala 0–5, preenchidos pelo
       * jogador/mestre — só apresentação, sem efeito em testes,
       * dano ou custos (ver config.mjs, EIXOS_MAPA_PODER). "Estamina"
       * é eixo do radar na planilha, mas Stamina NÃO CONSTA nos
       * v2.17.0 — a aba Databook foi removida: o Mapa de Poder (radar)
       * saiu da ficha (duplicava dados das outras abas) e as
       * Curiosidades passaram a ser editadas na aba Identidade. O
       * campo continua no schema só por migração — atores antigos
       * não perdem os dados (mapaPoder e curiosidades).
       */
      databook: new fields.SchemaField({
        mapaPoder: new fields.SchemaField({
          ninjutsu: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          taijutsu: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          genjutsu: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          inteligencia: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          forca: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          velocidade: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          estamina: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 }),
          selos: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 5 })
        }),
        curiosidades: new fields.StringField({ required: true, blank: true, initial: "" })
      })
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    // Implementado nas subclasses (ShinobiData), que têm atributos.
  }

  static migrateData(source, options) {
    // Migração da base provisória 0.1.0: "vida" → "vitalidade",
    // "stamina" removido (NÃO CONSTA no livro).
    if (source?.recursos) {
      if (source.recursos.vida && !source.recursos.vitalidade) {
        source.recursos.vitalidade = source.recursos.vida;
      }
      delete source.recursos.vida;
      delete source.recursos.stamina;
    }
    // Atributos no formato antigo (ObjectField de números) → {valor}.
    if (source?.atributos && typeof source.atributos === "object") {
      for (const [id, v] of Object.entries(source.atributos)) {
        if (typeof v === "number") source.atributos[id] = { valor: v };
      }
    }
    return super.migrateData(source, options);
  }
}

/** Shinobi (personagem jogador) — e base para NPC. */
export class ShinobiData extends BaseActorData {
  static defineSchema() {
    const schema = super.defineSchema();

    const atributos = {};
    for (const a of ATRIBUTOS) atributos[a.id] = campoAtributo();
    schema.atributos = new fields.SchemaField(atributos);

    const habilidades = {};
    for (const h of HABILIDADES_COMBATE) {
      habilidades[h.id] = new fields.SchemaField({
        // Valor Base 3; pode-se mover até 2 pontos entre as bases (LB p. 35):
        // base fica em [1, 5] e a soma das 4 bases é sempre 12.
        base: new fields.NumberField({ required: true, integer: true, initial: h.base, min: 1, max: 5 }),
        // `outro`: bônus/penalidade manual (planilha, coluna Outro).
        outro: new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 9 })
      });
    }
    schema.habilidades = new fields.SchemaField(habilidades);

    const pericias = {};
    for (const p of PERICIAS) {
      pericias[p.id] = new fields.SchemaField({
        // Pontos GASTOS na perícia (o nível inicial vem do atributo).
        pontos: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        // `outro`: bônus/penalidade manual (planilha, coluna Outro).
        outro: new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 9 }),
        // `perito`: aptidão Perito nesta perícia — +2 de precisão
        // (GAS p. 126: "Perito: Acrobacia (+2 de Precisão)").
        perito: new fields.BooleanField({ required: true, initial: false })
      });
    }
    schema.pericias = new fields.SchemaField(pericias);

    const sociais = {};
    for (const s of ATRIBUTOS_SOCIAIS) {
      sociais[s.id] = new fields.SchemaField({
        valor: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
      });
    }
    /**
     * v1.9.0 — Yin/Yang (GAS p. 90–96, regra opcional): substituem
     * Carisma/Manipulação quando o toggle `configuracoes.yinYang`
     * está ligado. Os campos coexistem — a ficha mostra um ou outro.
     */
    for (const s of [{ id: "yin" }, { id: "yang" }]) {
      sociais[s.id] = new fields.SchemaField({
        valor: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
      });
    }
    schema.sociais = new fields.SchemaField(sociais);

    /**
     * v1.5.0 — Shinobi (criação e evolução, LB p. 27–32).
     * `estudanteAcademia`: Estudante da Academia usa a pontuação de
     * Genin, mas SEM pontos de poder (LB p. 28) — com a caixa marcada,
     * os pontos de poder totais viram 0 (ver prepareDerivedData).
     * `exp`: contagem da Regra de Experiência Opcional, 0 a 100 (LB
     * p. 32) — ao completar 100, o mestre aumenta o NC e concede os
     * pontos da tabela; a contagem zera. A EXP normal do livro é
     * dada diretamente como pontos de ficha, por categoria (LB
     * p. 31–32) — esses pontos aparecem como "restantes" nos
     * derivados, sem campo próprio.
     * v2.9.0 — EXP decimal (LB p. 31, Evolução Lenta): o campo aceita
     * decimais (ex.: 0.4, 0.3) — por isso NÃO é `integer`.
     */
    schema.criacao = new fields.SchemaField({
      estudanteAcademia: new fields.BooleanField({ required: true, initial: false }),
      exp: new fields.NumberField({ required: true, initial: 0, min: 0, max: 100 })
    });

    /**
     * v1.9.0 — Configurações (planilha Ficha SnS 2.1e, aba
     * CONFIGURAÇÕES; GAS p. 88–99). Regras opcionais como toggles,
     * padrão DESLIGADO; `ppPorNC` é 2 (padrão, LB p. 31), 3 (GAS
     * p. 88–89) ou 4 (planilha). Coisas ligadas a hijutsu/aptidão
     * NÃO têm toggle aqui — ativam sozinhas pela posse (ver
     * prepareDerivedData e documents.mjs, ativacoesAutomaticas).
     * v2.17.0 — os toggles de regras opcionais e o ppPorNC são
     * LEGADO: as regras opcionais e os PP por NC viraram
     * configurações de MUNDO (game.settings, registradas em main.mjs,
     * só o mestre altera) e o código lê de lá (opcaoMundo), com o
     * campo da ficha como fallback. Os campos continuam no schema
     * para não perder dados antigos. `alcanceArmaCC` é a variável
     * manual da planilha (alcance da arma CC usada, padrão 1 m) — não
     * substitui o alcance CC derivado do tamanho
     * (`derivados.alcanceCC`, LB p. 271–272).
     */
    schema.configuracoes = new fields.SchemaField({
      ppPorNC: new fields.NumberField({ required: true, integer: true, initial: 2, min: 2, max: 4 }),
      aptidoesBanidas: new fields.BooleanField({ required: true, initial: false }),
      danoExtraAutomatico: new fields.BooleanField({ required: true, initial: false }),
      yinYang: new fields.BooleanField({ required: true, initial: false }),
      especializacaoCritico: new fields.BooleanField({ required: true, initial: false }),
      furtividadeGrupo: new fields.BooleanField({ required: true, initial: false }),
      recuperacaoAcelerada: new fields.BooleanField({ required: true, initial: false }),
      pontosKamiArte: new fields.BooleanField({ required: true, initial: false }),
      alcanceArmaCC: new fields.NumberField({ required: true, integer: true, initial: 1, min: 1 })
    });

    // v1.7.0 — Receptáculo do Hitokugutsu (H2 p. 98–100). Parcial:
    // até 2 slots Leve/Padrão de dispositivos no próprio corpo.
    // Completa: o Receptáculo guarda o coração e o chakra do
    // marionetista (Vitalidade = 2 × Mecanismos — derivado).
    schema.kugutsu = new fields.SchemaField({
      receptaculo: new fields.SchemaField({
        parcial: new fields.BooleanField({ required: true, initial: false }),
        completa: new fields.BooleanField({ required: true, initial: false }),
        acoplado: new fields.BooleanField({ required: true, initial: false }),
        ejeccoesCena: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        dispositivos: new fields.ArrayField(new fields.ObjectField())
      })
    });

    return schema;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    const nc = this.nivel ?? 4;
    const at = (id) => this.atributos?.[id]?.valor ?? 0;

    // Limites (LB p. 27).
    const limite = limitePoderPericia(nc);
    // v1.5.0 — Estudante da Academia (LB p. 28): pontuação de Genin,
    // mas SEM pontos de poder — os pontos de poder totais viram 0.
    const estudante = this.criacao?.estudanteAcademia ?? false;
    // v1.9.0 — Configurações: PP por NC (2 padrão, LB p. 31; 3, GAS
    // p. 88–89; 4, planilha, aba CONFIGURAÇÕES) e +4 PP com as
    // aptidões de habilidade de combate banidas (GAS p. 88–89). O
    // Estudante da Academia continua sem PP (LB p. 28).
    // v2.17.0 — PP por NC e a regra de banidas são configurações de
    // MUNDO (game.settings, só o mestre altera); o campo da ficha é
    // só o fallback legado.
    const cfg = this.configuracoes ?? {};
    const ppPorNC = ppPorNCValido(opcaoMundo("pontosPoderPorNC", cfg.ppPorNC));
    const pontosTabela = pontosPorNC(nc, ppPorNC);
    const pontos = { ...pontosTabela };
    if (opcaoMundo("aptidoesBanidas", cfg.aptidoesBanidas)) pontos.poderes += BONUS_PP_APTIDOES_BANIDAS;
    if (estudante) pontos.poderes = 0;

    // Habilidades de combate: Atributo + Valor Base + Outro (LB p. 35).
    for (const h of HABILIDADES_COMBATE) {
      const hab = this.habilidades?.[h.id];
      if (!hab) continue;
      hab.valor = at(h.atributo) + (hab.base ?? 3) + (hab.outro ?? 0);
    }

    // v2.6.0 — Postura de combate (LB p. 265): Lutar na Defensiva +2
    // Esquiva; Defesa Total +3 Esquiva. O bônus entra no valor
    // DERIVADO de ESQ — a Dif do ataque contra o personagem (9 + ESQ)
    // já inclui a postura, sem tocar na base/outro da ficha.
    const esq = this.habilidades?.esq;
    if (esq) esq.valor += bonusPosturaEsquiva(this.postura ?? "nenhuma");

    // Perícias: metade do atributo (p/ cima) + pontos gastos + Outro
    // + Perito (+2, GAS p. 126) (LB p. 35).
    for (const p of PERICIAS) {
      const per = this.pericias?.[p.id];
      if (!per) continue;
      per.valor = Math.ceil(at(p.atributo) / 2) + (per.pontos ?? 0) + (per.outro ?? 0) + (per.perito ? PERITO_BONUS : 0);
      per.limite = limite;
    }

    // Atributos: limite = NC (LB p. 27); Precisão = valor + Outro
    // (LB p. 248–251: precisão = nível do atributo + bônus/penalidades).
    for (const a of ATRIBUTOS) {
      const campo = this.atributos?.[a.id];
      if (!campo) continue;
      campo.limite = nc;
      campo.precisao = (campo.valor ?? 0) + (campo.outro ?? 0);
    }

    // Testes sociais da planilha (LB p. 53–55):
    // Atuação = Carisma + ½ Arte; Mudar Atitude = Carisma + ½ Percepção.
    // v1.9.0 — com Yin/Yang ligado (GAS p. 90–96), os testes passam a
    // ser as 11 ações sociais (social + ½ atributo); Carisma e
    // Manipulação deixam de contar.
    const yinYang = !!opcaoMundo("yinYang", cfg.yinYang);
    const carisma = this.sociais?.carisma?.valor ?? 0;
    const testesSociais = {};
    const acoesSociais = {};
    if (yinYang) {
      const vals = {
        yin: this.sociais?.yin?.valor ?? 0, yang: this.sociais?.yang?.valor ?? 0,
        int: at("int"), esp: at("esp"), per: at("per")
      };
      for (const a of ACOES_SOCIAIS_YIN_YANG) acoesSociais[a.id] = valorAcaoSocialYinYang(a, vals);
    } else {
      for (const t of TESTES_SOCIAIS) {
        const metade = t.pericia
          ? Math.ceil((this.pericias?.[t.pericia]?.valor ?? 0) / 2)
          : Math.ceil(at(t.atributo) / 2);
        testesSociais[t.id] = carisma + metade;
      }
    }

    // Alcance CC pelo tamanho (LB p. 271–272). Tamanho desconhecido
    // ou menor que Médio: 1 m (TODO — o livro não dá alcance p/ menores).
    const tamanho = (this.tamanho ?? "Médio").toLowerCase();
    const tam = TAMANHOS.find((t) => t.nome.toLowerCase() === tamanho);
    const alcanceCC = tam ? tam.alcanceCC : 1;

    // Pontos sociais totais (LB p. 31–32): 2 no NC 4; a partir do
    // NC 7, +2 a cada NC ímpar em que o atributo mínimo sobe.
    // v1.9.0 — com Yin/Yang ligado (GAS p. 90–96): 2 × nível mínimo
    // de atributo, com piso 2 (Genin NC 4 tem 2 pontos).
    const pontosSociaisTotais = yinYang ? pontosSociaisYinYang(nc) : pontosSociaisPorNC(nc);
    const gastosAtributos = ATRIBUTOS.reduce((s, a) => s + (this.atributos?.[a.id]?.valor ?? 0), 0);
    const gastosPericias = PERICIAS.reduce((s, p) => s + (this.pericias?.[p.id]?.pontos ?? 0), 0);
    const gastosSociais = yinYang
      ? (this.sociais?.yin?.valor ?? 0) + (this.sociais?.yang?.valor ?? 0)
      : ATRIBUTOS_SOCIAIS.reduce((s, so) => s + (this.sociais?.[so.id]?.valor ?? 0), 0);

    // Recursos (LB p. 258–260).
    const vig = at("vig");
    const esp = at("esp");
    // v2.9.0 — modificadores de máximo verificados nos livros:
    // - Corpulência (Akimichi, LB p. 150–151): +3× Vigor de Vitalidade.
    // - Chakra Expandido (Uzumaki, LB p. 193): chakra total +50%.
    // - Rinnegan (H1 p. 65–75): chakra total −10%.
    // A detecção é por clã ou pelo talento/hijutsu na ficha (o sinal
    // da planilha é o nome do talento/hijutsu — ver config.mjs).
    // v2.12.0 — CORREÇÃO: `itensAtor` e `claNome` precisam ser
    // declarados ANTES do primeiro uso (o bloco abaixo os usava nas
    // linhas 470–475, mas eles só eram declarados depois, no bloco de
    // recursos especiais — ReferenceError por TDZ que derrubava
    // prepareDerivedData() inteiro: `derivados` nunca era criado e a
    // ficha/HUD mostravam os valores do schema, sem alcance CC,
    // sem bônus de postura, sem pontos restantes, etc.).
    const itensAtor = this.parent?.items ?? [];
    const claNome = (this.identidade?.cla ?? "").trim();
    const normNome = (s) => (s ?? "").trim().toLowerCase();
    const temTalento = (nome) => itensAtor.some((i) => i.type === "talento" && normNome(i.name) === normNome(nome));
    const temHijutsu = (nome) => itensAtor.some((i) => i.type === "hijutsu" && normNome(i.name) === normNome(nome));
    const claLower = normNome(claNome);
    const corpulencia = claLower === "akimichi" || temTalento("Corpulência");
    const chakraExpandido = claLower === "uzumaki" || temTalento("Chakra Expandido");
    const rinnegan = temHijutsu("Rinnegan");
    this.recursos.vitalidade.max = 10 + 3 * vig + 5 * nc + (corpulencia ? 3 * vig : 0);
    let chakraMax = 10 + 3 * esp;
    if (chakraExpandido) chakraMax = Math.floor(chakraMax * 1.5);
    if (rinnegan) chakraMax = Math.floor(chakraMax * 0.9);
    this.recursos.chakra.max = chakraMax;

    // Recursos especiais condicionais (H1 p. 10–13, p. 57–61).
    // v1.9.0 — ativação automática pela posse (regra do usuário):
    // a caixa `ativo` continua como override manual, mas o recurso
    // ativa sozinho quando o ator tem o hijutsu/aptidão/clã
    // (recursosEspeciaisAutomaticos). O máx. do Jiongu passa a vir
    // do nível do Item hijutsu (antes era só manual — TODO fechado).
    // (`itensAtor` e `claNome` já foram declarados acima, no bloco de
    // modificadores de máximo — v2.12.0.)
    const recAuto = recursosEspeciaisAutomaticos(itensAtor, claNome);
    const ps = this.recursosEspeciais?.ps;
    if (ps) ps.max = (ps.ativo || recAuto.ps) ? 3 * vig : 0;
    const pk = this.recursosEspeciais?.pk;
    // PK = 3 × Arte com a variante opcional ligada (H1 p. 57–61);
    // Arte é a perícia Arte (já calculada acima).
    const arte = this.pericias?.arte?.valor ?? 0;
    if (pk) pk.max = (pk.ativo || recAuto.pk) ? 3 * (opcaoMundo("pontosKamiArte", cfg.pontosKamiArte) ? arte : esp) : 0;
    const sen = this.recursosEspeciais?.senjutsu;
    if (sen) sen.max = (sen.ativo || recAuto.senjutsu) ? chakraSenjutsuMax(vig, esp) : 0;
    const kuj = this.recursosEspeciais?.kujaku;
    if (kuj) kuj.max = (kuj.ativo || recAuto.kujaku) ? 10 : 0;
    const jio = this.recursosEspeciais?.jiongu;
    if (jio) {
      if (recAuto.jiongu) jio.max = espacosCoracaoJiongu(recAuto.jionguNivel);
      else if (!jio.ativo) jio.max = 0;
      // ativo manual sem o item: mantém o máx. manual (planilha,
      // "Corações do Jiongu 0").
    }
    // Sensor: talento "Sensor" (LB p. 56–83) ativa sozinho; a caixa
    // manual continua como override.
    const sensorAtivo = (this.recursos?.sensor ?? false) || recAuto.sensor;
    // Regra clã OU hijutsu (LB p. 29): personagem de clã não pode
    // comprar Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo
    // se a regra do hijutsu permitir (ex.: Hachimon, Senjutsu). Só
    // AVISA — o mestre pode permitir 2+ hijutsus ou hijutsu + clã
    // (regra opcional, LB p. 29). A contagem de tipos de hijutsu vive
    // no Actor (documents.mjs, validarHijutsu) — aqui só o conflito
    // entre os dois campos de identidade.
    const cla = claNome;
    const hij = (this.identidade?.hijutsu ?? "").trim();
    const hijutsuRegra = {
      cla, hijutsu: hij,
      estado: cla && hij ? "conflito" : "ok",
      aviso: cla && hij
        ? "Clã e Hijutsu preenchidos: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre (regra opcional permite)."
        : ""
    };

    // v2.9.0 — Dureza de corpo DERIVADA (LB p. 274–275: não acumula,
    // só o maior vence). Fontes verificadas nos livros:
    // - Armadura Óssea (Kaguya, H1 p. 15): 1; Vig 10 → 2; Vig 14 → 3.
    // - Predador Aquático (Hoshigaki, H1 p. 8): 1; Vig 8 → 2; Vig 12 → 3.
    // - Resistência Insaciável (Daikiga, H2 p. 31): 1; Vig 10 → 2; Vig 14 → 3.
    // - Resiliência (Akimichi, LB p. 151): 1 a cada 4 pontos completos
    //   de Vigor; −5 m no deslocamento; −3 de precisão em Esquiva e
    //   nos testes de Agilidade, Acrobacia e Furtividade.
    // O campo manual `recursos.dureza` continua para as demais fontes
    // (ex.: armaduras); a dureza efetiva é o MAIOR entre a derivada e
    // a manual — o jogador soma na hora de lançar o dano.
    const fontesDureza = [];
    if (claLower === "kaguya") fontesDureza.push({ nome: "Armadura Óssea", valor: vig >= 14 ? 3 : vig >= 10 ? 2 : 1 });
    if (claLower === "hoshigaki") fontesDureza.push({ nome: "Predador Aquático", valor: vig >= 12 ? 3 : vig >= 8 ? 2 : 1 });
    if (temTalento("Resistência Insaciável")) fontesDureza.push({ nome: "Resistência Insaciável", valor: vig >= 14 ? 3 : vig >= 10 ? 2 : 1 });
    const resiliencia = claLower === "akimichi" || temTalento("Resiliência");
    if (resiliencia) fontesDureza.push({ nome: "Resiliência", valor: Math.floor(vig / 4) });
    const durezaCorpo = {
      valor: fontesDureza.reduce((m, f) => Math.max(m, f.valor), 0),
      fontes: fontesDureza
    };
    // Chakra 0 = exausto até recuperar ≥ 1 (LB p. 259–260).
    const exaustoChakraZero = (this.recursos.chakra.value ?? 0) <= 0;

    // Resumo derivado — lido pela ficha e pelo HUD, nunca editado no form.
    const vit = this.recursos.vitalidade.value ?? 0;
    // v2.18.0 — Hachimon Tonkou ativo (LB p. 202–207): o bônus de Agi
    // vale para o deslocamento (Acelerado dobra a Agi para o
    // deslocamento; Super Acelerado também) e o Acelerado dá +2 na
    // iniciativa (+4 com Super Acelerado). O bônus de Agi do portão
    // NÃO entra na iniciativa (o livro não lista a iniciativa entre
    // os usos do bônus). Interpretação documentada: a Agi efetiva
    // para o deslocamento é (Agi + bônus) dobrada.
    const modoHachimon = lerModos(this.parent ?? this).hachimon ?? null;
    const portaoAberto = modoHachimon ? portaoHachimon(modoHachimon.nivel, modoHachimon.nivelPoder ?? 0) : null;
    const agiDeslocamento = portaoAberto ? (at("agi") + portaoAberto.agi) * 2 : at("agi");
    const bonusIniciativaHachimon = portaoAberto ? (portaoAberto.condicao === "superAcelerado" ? 4 : 2) : 0;
    this.derivados = {
      deslocamento: Math.max(1, 10 + Math.ceil(agiDeslocamento / 2) + (resiliencia ? -5 : 0)),
      iniciativaBonus: at("agi") + (this.pericias?.prontidao?.valor ?? 0) + bonusIniciativaHachimon,
      limitePoderPericia: limite,
      maxAtributo: nc,
      atributoMinimo: pontos.atributoMinimo,
      pontosTotais: pontos,
      pontosGastos: { atributos: gastosAtributos, pericias: gastosPericias, sociais: gastosSociais },
      pontosRestantes: {
        atributos: pontos.atributos - gastosAtributos,
        pericias: pontos.pericias - gastosPericias,
        sociais: pontosSociaisTotais - gastosSociais
      },
      pontosSociaisTotais,
      testesSociais,
      alcanceCC,
      // v1.9.0 — Configurações: ações sociais Yin/Yang (quando o
      // toggle está ligado), recursos especiais ativados sozinhos
      // pela posse, Sensor ativo e a variável manual de alcance da
      // arma CC (planilha, aba CONFIGURAÇÕES).
      acoesSociais,
      yinYang,
      recursosEspeciaisAuto: recAuto,
      sensorAtivo,
      ppPorNC,
      alcanceArmaCC: cfg.alcanceArmaCC ?? 1,
      hijutsuRegra,
      // v1.5.0 — Ryos iniciais do nível shinobi do NC (LB p. 126).
      ryosIniciais: ryosIniciaisPorNC(nc),
      estudanteAcademia: estudante,
      faixaVitalidade: vit > 0 ? "normal" : vit === 0 ? "foraDeCombate" : vit >= -10 ? "inconsciente" : vit >= -20 ? "morrendo" : "morto",
      // v2.9.0 — dureza de corpo derivada (maior fonte vence) e exaustão
      // por Chakra 0 (LB p. 259–260).
      durezaCorpo,
      exaustoChakraZero
    };

    // v1.7.0 — Receptáculo do Hitokugutsu Completa (H2 p. 98–100):
    // Vitalidade = 2 × Mecanismos; só pode ser atacado diretamente se
    // a marionete acoplada chegar a 0 de absorção ou estiver indefesa.
    this.derivados.receptaculo = {
      vitalidadeMax: (this.kugutsu?.receptaculo?.completa ?? false) ? 2 * (this.pericias?.mecanismos?.valor ?? 0) : 0,
      ativa: (this.kugutsu?.receptaculo?.parcial ?? false) || (this.kugutsu?.receptaculo?.completa ?? false)
    };
  }
}

/** NPC — mesmo schema do shinobi (PdMs importantes têm ficha completa, LB p. 279). */
export class NpcData extends ShinobiData {}

/**
 * v1.6.0 — INVOCAÇÃO (Kuchiyose, LB p. 224–232; planilha, aba KUCHIYOSE).
 * Reutiliza o schema do shinobi (mesmos 7 atributos, mesmas habilidades
 * de combate, mesmas perícias + Judô) com as diferenças do livro:
 * - Vitalidade máx. = regra comum PELA METADE (LB p. 226–227).
 * - Pontos de poder: 1 a cada 2 NC completos (LB p. 226); só 1 poder.
 * - Perícias: a criatura NÃO distribui pontos; usa o nível do atributo
 *   nas perícias da espécie (Judô incluída, só planilha); as demais
 *   são 0 (LB p. 226). Por isso pontos de perícias e sociais são 0.
 * - Sociais: a ficha da invocação não tem Carisma/Manipulação
 *   (não constam na aba KUCHIYOSE da planilha nem no LB p. 224–232).
 * - Dano corpo-a-corpo: Força − 3 (mínimo 3); +1 com arma marcial
 *   (LB p. 227) — em `derivados.danoCorpoACorpo`.
 * - Tamanho validado contra o NC (LB p. 227, 271–272).
 * - `kuchiyose`: vínculo com o invocador (id/nome), espécie, nível do
 *   poder usado, quantidade e se é capanga (LB p. 224).
 */
export class InvocacaoData extends ShinobiData {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.kuchiyose = new fields.SchemaField({
      /** Id no catálogo ESPECIES_KUCHIYOSE ("" = espécie não escolhida). */
      especie: new fields.StringField({ required: true, blank: true, initial: "" }),
      /** Vínculo invocador–invocação (LB p. 224: pacto de sangue). */
      invocadorId: new fields.StringField({ required: true, blank: true, initial: "" }),
      invocadorNome: new fields.StringField({ required: true, blank: true, initial: "" }),
      /** Nível do poder Kuchiyose usado para invocar (1–10). */
      nivelPoder: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 10 }),
      /** Quantidade de criaturas invocadas neste uso (1–8). */
      quantidade: new fields.NumberField({ required: true, integer: true, initial: 1, min: 1, max: 8 }),
      /** Kuchiyose comprado como Hijutsu (2 usos/cena) ou comum (1). */
      comoHijutsu: new fields.BooleanField({ required: true, initial: false }),
      /** Capanga (LB p. 224): Kuchiyose comum com clã ou outro hijutsu → −3 de precisão (Dokis −1, H2 p. 106). */
      capanga: new fields.BooleanField({ required: true, initial: false })
    });
    return schema;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    const nc = this.nivel ?? 4;
    const especie = especiePorId(this.kuchiyose?.especie ?? "");
    // Vitalidade pela metade (LB p. 226–227); desenhos: fixa 1 (H2 p. 27–28).
    this.recursos.vitalidade.max = vitalidadeMaximaInvocacao(this.atributos?.vig?.valor ?? 0, nc, especie);
    // Sem chakra (desenhos — H2 p. 27–28): o máximo vira 0.
    if (especie?.semChakra) this.recursos.chakra.max = 0;
    // Pontos de poder: 1 a cada 2 NC completos (LB p. 226). Perícias e
    // sociais não usam pontos na invocação (LB p. 226; planilha).
    // ATENÇÃO: pontosPorNC() devolve a linha COMPARTILHADA da tabela
    // NIVEL_CAMPANHA — copiar antes de sobrescrever, senão a tabela
    // fica corrompida para os próximos atores (bug pego pelo teste
    // de regressão do Sasuke na v1.6.0).
    this.derivados.pontosTotais = {
      ...this.derivados.pontosTotais,
      poderes: pontosPoderInvocacao(nc),
      pericias: 0,
      sociais: 0
    };
    this.derivados.pontosSociaisTotais = 0;
    this.derivados.pontosRestantes.pericias = 0;
    this.derivados.pontosRestantes.sociais = 0;
    // Perícias da espécie valem o nível do atributo (+ Perito +2 e
    // Outro manual); as demais são 0 (LB p. 226). Judô (só planilha)
    // vale o nível de Agilidade, como as demais da espécie.
    const listaEspecie = new Set([...(especie?.pericias ?? []), "judo"]);
    for (const p of PERICIAS) {
      const per = this.pericias?.[p.id];
      if (!per) continue;
      const attrVal = this.atributos?.[p.atributo]?.valor ?? 0;
      per.valor = listaEspecie.has(p.id) ? attrVal + (per.perito ? PERITO_BONUS : 0) + (per.outro ?? 0) : 0;
    }
    // Dano corpo-a-corpo da invocação (LB p. 227) e validação de tamanho.
    this.derivados.danoCorpoACorpo = danoCorpoACorpoInvocacao(this.atributos?.for?.valor ?? 0, false);
    this.derivados.especie = especie;
    this.derivados.validacaoTamanho = validarTamanhoInvocacao(nc, this.tamanho ?? "Médio", especie);
    // v2.9.0 — Voo (LB p. 53; Combate Aéreo, LB p. 270–271): perícia
    // especial, nível = Agilidade; voa 1 m de altura por nível (fora
    // de combate +10 m); levantar voo/mover no ar conta como
    // deslocamento; em combate, recebe a condição "alada". Só vale
    // para espécies com a perícia Voo na lista.
    const agi = this.atributos?.agi?.valor ?? 0;
    this.derivados.voo = (especie?.periciasExtras ?? []).includes("Voo")
      ? { altura: agi, foraCombate: agi + 10 }
      : null;
  }
}

/**
 * v1.7.0 — MARIONETE (Kugutsu, H2 p. 85–103; planilha, aba KUGUTSU).
 * Reutiliza o schema do shinobi (mesmos 7 atributos, mesmas
 * habilidades de combate, mesmas perícias) com as diferenças do livro:
 * - A marionete NÃO tem Vitalidade nem Chakra próprios: sua "vida" é
 *   a Absorção (5 × Mecanismos; Pequena −5, Grande +5; conjunto
 *   Akahigi 10 × Mecanismos — H2 p. 89, 97–98). A 0 de absorção, fica
 *   inutilizável até ser reparada (H2 p. 89).
 * - Dureza de corpo 1 (H2 p. 89); com Armadura, +1 (total 2) — com
 *   Mecanismos 14, +2 (total 3) (H2 p. 92).
 * - Perícias: a marionete só faz testes de Agilidade/Destreza
 *   (Acrobacia, Escapar, Furtividade, Prestidigitação), substituídos
 *   pelo teste de Prestidigitação do usuário (H2 p. 86) — por isso
 *   as perícias da ficha ficam 0 e o ataque usa a CD do marionetista.
 * - Pontos: a marionete não distribui pontos — as aptidões dela são
 *   compradas com os pontos de poder do marionetista (H2 p. 90).
 * - `marionete`: vínculo com o marionetista (id/nome), tamanho,
 *   valores do marionetista fotografados na criação (Mecanismos,
 *   Prestidigitação, Espírito), absorção atual, dispositivos
 *   instalados e parâmetros da planilha.
 */
export class MarioneteData extends ShinobiData {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.marionete = new fields.SchemaField({
      /** Vínculo marionetista–marionete. */
      marionetistaId: new fields.StringField({ required: true, blank: true, initial: "" }),
      marionetistaNome: new fields.StringField({ required: true, blank: true, initial: "" }),
      /** Tamanho (H2 p. 89–91): Pequena, Média ou Grande. */
      tamanho: new fields.StringField({ required: true, initial: "Média" }),
      /** Valores do marionetista na criação (H2 p. 85–91). */
      mecanismos: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      prestidigitacao: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      espirito: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      /** Absorção atual (máx. derivado = 5 × Mecanismos ± ajuste). */
      absorcaoAtual: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      /** Fios de chakra conectados (ação parcial + 1 chakra — H2 p. 85). */
      conectada: new fields.BooleanField({ required: true, initial: false }),
      /** Conjunto das 100 marionetes do Akahigi (H2 p. 97–98). */
      conjuntoAkahigi: new fields.BooleanField({ required: true, initial: false }),
      /** Dispositivos instalados: [{id, slot, cargas, robusto}]. */
      dispositivos: new fields.ArrayField(new fields.ObjectField()),
      /** Parâmetros da planilha, aba KUGUTSU. */
      parametros: new fields.SchemaField({
        compartimentos: new fields.NumberField({ required: true, integer: true, initial: 3, min: 0 }),
        armazem: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        armadura: new fields.BooleanField({ required: true, initial: false }),
        durezaEscudoChakra: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        difFacasOcultas: new fields.NumberField({ required: true, integer: true, initial: 9, min: 0 }),
        coneLancaChamas: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        durezaParede: new fields.NumberField({ required: true, integer: true, initial: 2, min: 0 }),
        difEstrangular: new fields.NumberField({ required: true, integer: true, initial: 8, min: 0 }),
        aptidoes: new fields.StringField({ required: true, blank: true, initial: "" }),
        aptArmada: new fields.StringField({ required: true, blank: true, initial: "" })
      }),
      /** Poderes/Aptidões da marionete (5 linhas na planilha). */
      poderes: new fields.StringField({ required: true, blank: true, initial: "" })
    });
    return schema;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    const m = this.marionete ?? {};
    const mec = m.mecanismos ?? 0;
    const pres = m.prestidigitacao ?? 0;
    const esp = m.espirito ?? 0;
    const temArmadura = (m.dispositivos ?? []).some((d) => d.id === "armadura") || (m.parametros?.armadura ?? false);
    const conjunto = m.conjuntoAkahigi ?? false;
    // A marionete não tem Vitalidade nem Chakra próprios (H2 p. 89).
    this.recursos.vitalidade.max = 0;
    this.recursos.chakra.max = 0;
    // Pontos: a marionete não distribui pontos (H2 p. 90).
    this.derivados.pontosTotais = { ...this.derivados.pontosTotais, atributos: 0, pericias: 0, poderes: 0, sociais: 0 };
    this.derivados.pontosSociaisTotais = 0;
    this.derivados.pontosRestantes.atributos = 0;
    this.derivados.pontosRestantes.pericias = 0;
    this.derivados.pontosRestantes.sociais = 0;
    // Perícias da marionete: 0 — os testes usam a Prestidigitação
    // do marionetista (H2 p. 86).
    for (const p of PERICIAS) {
      const per = this.pericias?.[p.id];
      if (!per) continue;
      per.valor = 0;
    }
    const absorcaoMax = absorcaoMarionete(mec, m.tamanho ?? "Média", conjunto);
    const armazem = (m.dispositivos ?? []).some((d) => d.id === "armazem");
    this.derivados.marionete = {
      absorcaoMax,
      absorcaoAtual: Math.min(m.absorcaoAtual ?? 0, absorcaoMax),
      inutilizavel: (m.absorcaoAtual ?? 0) <= 0,
      durezaCorpo: durezaCorpoMarionete(temArmadura, mec),
      alcanceControle: alcanceControleKugutsu(esp, temArmadura),
      alcanceAtaque: alcanceAtaqueDistanciaKugutsu(esp),
      deslocamento: deslocamentoMarionete(pres),
      danoBase: danoBaseMarionete(mec, 0),
      temArmadura,
      compartimentosArmazem: armazem ? ((m.tamanho ?? "Média") === "Pequena" ? 3 : (m.tamanho ?? "Média") === "Grande" ? 9 : 6) : 0,
      durezaEscudoChakra: mec,
      durezaParede: 2 + mec,
      difFacasOcultas: 9 + mec,
      difEstrangular: 8 + mec,
      coneLancaChamas: mec,
      validacaoDispositivos: validarDispositivosMarionete(m.tamanho ?? "Média", m.dispositivos ?? [])
    };
  }
}
