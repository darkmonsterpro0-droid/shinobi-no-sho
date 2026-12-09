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
      descricao: new fields.HTMLField({ required: true, blank: true, initial: "" })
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
    schema.rank = new fields.StringField({ required: true, blank: true, initial: "E" });
    schema.elemento = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "Padrão" });
    schema.alcance = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.duracao = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.custoChakra = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    /** Nível usado do poder/efeito — custo padrão de chakra = nível usado. */
    schema.nivelUsado = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0, max: 10 });
    schema.habilidadeTeste = new fields.StringField({ required: true, blank: true, initial: "nenhum" });
    schema.danoBaseTipo = new fields.StringField({ required: true, blank: true, initial: "ninpou" });
    /** Dano de arma (p/ corporal/distância) ou dano fixo (p/ "fixo"). */
    schema.danoArma = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.danoFixo = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.selos = new fields.BooleanField({ required: true, initial: true });
    return schema;
  }
}

/** Equipamento (arma, ferramenta, pergaminho, etc.). LB p. 126–140. */
export class EquipamentoData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.tipo = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.categoria = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.quantidade = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0 });
    schema.bonus = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.danoArma = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.alcance = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.preco = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    /** Compartimentos ocupados (LB p. 127: até 3 sem penalidade). */
    schema.compartimentos = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    /**
     * Absorção e penalidade da armadura (LB p. 135–136, tabela p. 139):
     * absorção = pontos extras de Vitalidade; penalidade aplica-se em
     * Esquiva e testes de Agilidade, Acrobacia, Atletismo, Escapar e
     * Furtividade — o jogador aplica via "Outro" (negativo) nas
     * perícias/habilidade, porque a armadura vestida não é ligada
     * automaticamente (TODO). A absorção VESTIDA é copiada manualmente
     * para system.recursos.absorcao na ficha (TODO: ligar os dois).
     */
    schema.absorcao = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.penalidade = new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 0 });
    return schema;
  }
}

/**
 * Talento — Aptidão (LB p. 56–83) ou habilidade de clã/hijutsu.
 * Aptidões adicionais custam 2 pontos de poder cada (LB p. 56);
 * 3 aptidões gratuitas na criação (LB p. 20).
 */
export class TalentoData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.tipo = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.origem = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.custo = new fields.StringField({ required: true, blank: true, initial: "" });
    return schema;
  }
}

/**
 * Hijutsu (v0.4.0) — poder restrito e/ou conjunto de aptidões restritas.
 * Regras de escolha (LB p. 29): 1 clã OU 1 hijutsu; clã não pode comprar
 * Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo se a regra do
 * hijutsu permitir (ex.: Hachimon, Senjutsu). A validação vive em
 * ShinobiActor.validarHijutsu() — aqui só os parâmetros do item.
 * `todo`: o que NÃO CONSTA nos livros para este hijutsu (fonte do que
 * falta) — fica vazio na ficha/compêndio, nunca preenchido com chute.
 * Custo: regra geral, custo de chakra = nível usado (LB p. 84–86);
 * `custoVitalidade` só quando o livro diz (ex.: Jinchuuriki, Hachimon).
 */
export class HijutsuData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    /** "poderRestrito" | "aptidoesRestritas" | "poderEAptidoes" | "naoConsta". */
    schema.tipo = new fields.StringField({ required: true, blank: true, initial: "naoConsta" });
    /** Clã associado (ex.: "Hozuki") — vazio para hijutsus sem clã. */
    schema.claAssociado = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Nível do poder (1–10); 1 nível = 1 ponto de poder (LB p. 84). */
    schema.nivel = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0, max: 10 });
    /** Efeitos desbloqueados por nível — texto livre, lido do livro. */
    schema.efeitos = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Custo de chakra explícito; 0 = regra geral (custo = nível usado). */
    schema.custoChakra = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    /** Custo em Vitalidade (só quando o livro prevê — ex.: Jinchuuriki). */
    schema.custoVitalidade = new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 });
    schema.preRequisitos = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Recurso especial associado: "ps" | "pk" | "senjutsu" | "kujaku" | "jiongu" | "". */
    schema.recursoEspecial = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Modo do Jinchuuriki: "" | "presenca" | "manto" | "modo" | "forma" (H1 p. 22–52). */
    schema.modoJinchuuriki = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Ação para usar (ex.: "Padrão", "Parcial", "Livre"). */
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "Padrão" });
    /** Fonte da regra: "LB p. 213; H1 p. 22–52". */
    schema.fonte = new fields.StringField({ required: true, blank: true, initial: "" });
    /** O que NÃO CONSTA nos livros para este hijutsu (com a fonte do que falta). */
    schema.todo = new fields.StringField({ required: true, blank: true, initial: "" });
    return schema;
  }
}
