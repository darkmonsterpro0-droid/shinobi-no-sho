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

import { ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS, PERITO_BONUS, TAMANHOS, limitePoderPericia, pontosPorNC, chakraSenjutsuMax } from "../config.mjs";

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
         * O mestre/jogador desconta na hora de lançar o dano (TODO).
         */
        dureza: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
        /**
         * Recurso Extra (planilha, aba PRINCIPAL; aba CONFIGURAÇÕES:
         * só 1 recurso extra por personagem). Nome livre, sem fórmula
         * — o valor máximo depende do recurso escolhido (ex.: PS, PK,
         * Pontos de Saúde) e é preenchido manualmente (TODO).
         */
        recursoExtra: new fields.SchemaField({
          nome: new fields.StringField({ required: true, blank: true, initial: "" }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })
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
         * 6, 8 — máx. 5; o máx. aqui é MANUAL (o nível do poder vive no
         * Item hijutsu, não neste schema — TODO: ligar os dois).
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
      biografia: new fields.HTMLField({ required: true, blank: true, initial: "" })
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
    schema.sociais = new fields.SchemaField(sociais);

    return schema;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    const nc = this.nivel ?? 4;
    const at = (id) => this.atributos?.[id]?.valor ?? 0;

    // Limites (LB p. 27).
    const limite = limitePoderPericia(nc);
    const pontos = pontosPorNC(nc);

    // Habilidades de combate: Atributo + Valor Base + Outro (LB p. 35).
    for (const h of HABILIDADES_COMBATE) {
      const hab = this.habilidades?.[h.id];
      if (!hab) continue;
      hab.valor = at(h.atributo) + (hab.base ?? 3) + (hab.outro ?? 0);
    }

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
    const carisma = this.sociais?.carisma?.valor ?? 0;
    const testesSociais = {};
    for (const t of TESTES_SOCIAIS) {
      const metade = t.pericia
        ? Math.ceil((this.pericias?.[t.pericia]?.valor ?? 0) / 2)
        : Math.ceil(at(t.atributo) / 2);
      testesSociais[t.id] = carisma + metade;
    }

    // Alcance CC pelo tamanho (LB p. 271–272). Tamanho desconhecido
    // ou menor que Médio: 1 m (TODO — o livro não dá alcance p/ menores).
    const tamanho = (this.tamanho ?? "Médio").toLowerCase();
    const tam = TAMANHOS.find((t) => t.nome.toLowerCase() === tamanho);
    const alcanceCC = tam ? tam.alcanceCC : 1;

    // Pontos sociais totais: 2 no NC 4 (LB p. 53–55); a partir do NC 7,
    // +2 a cada NC ímpar em que o atributo mínimo sobe (LB p. 31–32).
    let pontosSociaisTotais = 2;
    for (let n = 7; n <= nc; n += 2) pontosSociaisTotais += 2;
    const gastosAtributos = ATRIBUTOS.reduce((s, a) => s + (this.atributos?.[a.id]?.valor ?? 0), 0);
    const gastosPericias = PERICIAS.reduce((s, p) => s + (this.pericias?.[p.id]?.pontos ?? 0), 0);
    const gastosSociais = ATRIBUTOS_SOCIAIS.reduce((s, so) => s + (this.sociais?.[so.id]?.valor ?? 0), 0);

    // Recursos (LB p. 258–260).
    const vig = at("vig");
    const esp = at("esp");
    this.recursos.vitalidade.max = 10 + 3 * vig + 5 * nc;
    this.recursos.chakra.max = 10 + 3 * esp;

    // Recursos especiais condicionais (H1 p. 10–13, p. 57–61).
    const ps = this.recursosEspeciais?.ps;
    if (ps) ps.max = ps.ativo ? 3 * vig : 0;
    const pk = this.recursosEspeciais?.pk;
    if (pk) pk.max = pk.ativo ? 3 * esp : 0;
    // v0.4.0 — Hijutsu: Chakra Senjutsu (GAS p. 16–18) e Pontos de
    // Saúde do Kujaku Myoho (H2 p. 15–16). Corações do Jiongu: o máx.
    // é manual — o nível do poder vive no Item hijutsu (TODO).
    const sen = this.recursosEspeciais?.senjutsu;
    if (sen) sen.max = sen.ativo ? chakraSenjutsuMax(vig, esp) : 0;
    const kuj = this.recursosEspeciais?.kujaku;
    if (kuj) kuj.max = kuj.ativo ? 10 : 0;
    // Regra clã OU hijutsu (LB p. 29): personagem de clã não pode
    // comprar Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo
    // se a regra do hijutsu permitir (ex.: Hachimon, Senjutsu). Só
    // AVISA — o mestre pode permitir 2+ hijutsus ou hijutsu + clã
    // (regra opcional, LB p. 29). A contagem de tipos de hijutsu vive
    // no Actor (documents.mjs, validarHijutsu) — aqui só o conflito
    // entre os dois campos de identidade.
    const cla = (this.identidade?.cla ?? "").trim();
    const hij = (this.identidade?.hijutsu ?? "").trim();
    const hijutsuRegra = {
      cla, hijutsu: hij,
      estado: cla && hij ? "conflito" : "ok",
      aviso: cla && hij
        ? "Clã e Hijutsu preenchidos: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre (regra opcional permite)."
        : ""
    };

    // Resumo derivado — lido pela ficha e pelo HUD, nunca editado no form.
    const vit = this.recursos.vitalidade.value ?? 0;
    this.derivados = {
      deslocamento: 10 + Math.ceil(at("agi") / 2),
      iniciativaBonus: at("agi") + (this.pericias?.prontidao?.valor ?? 0),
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
      hijutsuRegra,
      faixaVitalidade: vit > 0 ? "normal" : vit === 0 ? "foraDeCombate" : vit >= -10 ? "inconsciente" : vit >= -20 ? "morrendo" : "morto"
    };
  }
}

/** NPC — mesmo schema do shinobi (PdMs importantes têm ficha completa, LB p. 279). */
export class NpcData extends ShinobiData {}
