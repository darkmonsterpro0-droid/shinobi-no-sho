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
    /** Id do efeito no catálogo PODERES_COMUNS (v2.7.0) — "" = técnica fora do catálogo (ex.: jutsus básicos). */
    schema.efeitoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /**
     * v2.26.2 — Item de PODER (o poder em si, ex.: "Katon"): o jogador
     * arrasta o PODER do compêndio e escolhe os efeitos dentro dele
     * (diálogo de editar o poder). `poderId` liga o item ao catálogo
     * PODERES_COMUNS; `nivel` é o nível do poder (1–10, LB p. 84: 1
     * nível = 1 ponto de poder). Efeitos têm `efeitoId` e `poderId`
     * vazio; poderes têm `poderId` e `efeitoId` vazio.
     */
    schema.poderId = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.nivel = new fields.NumberField({ required: true, integer: true, initial: 1, min: 0, max: 10 });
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
 * v1.1.0 — Aptidões de Combate: os campos novos ligam o item ao
 * catálogo APTIDOES_COMBATE (config.mjs) — id, categoria escolhida
 * (ex.: Especialista: Armas de Disparo; Usar Arma: Katana), nível
 * (1 ou 2, p/ aptidões evolutivas), fonte e `todo`. `gratuita`
 * marca se esta é uma das 3 gratuitas da criação; as demais custam
 * 2 pontos de poder (a conta vive em documents.mjs, custoAptidoesPP).
 * Itens antigos (só tipo/origem/custo) continuam válidos: os campos
 * novos têm valor inicial vazio e a ficha os completa à mão.
 */
export class TalentoData extends BaseItemData {
  static defineSchema() {
    const schema = super.defineSchema();
    schema.tipo = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.origem = new fields.StringField({ required: true, blank: true, initial: "" });
    schema.custo = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Id no catálogo APTIDOES_COMBATE ("" = aptidão fora do catálogo). */
    schema.aptidaoId = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Categoria escolhida (ex.: "Armas de Disparo", "Katana", "Ninpou"). */
    schema.categoria = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Nível da aptidão: 1, 2 nas evolutivas (ex.: Trespassar, Lutar às Cegas) e 3 nas de 3 níveis (Shunjutsu, LB p. 85; Rashoumon, H2 p. 140–141) — v2.24.0. */
    schema.nivel = new fields.NumberField({ required: true, integer: true, initial: 1, min: 1, max: 3 });
    /** Pré-requisitos em texto (a versão estruturada vive no catálogo). */
    schema.preRequisitos = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Fonte da regra: "LB p. 56–83" ou "GAS p. 23–30". */
    schema.fonte = new fields.StringField({ required: true, blank: true, initial: "" });
    /** O que NÃO CONSTA nos livros para esta aptidão (fonte do que falta). */
    schema.todo = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Uma das 3 gratuitas da criação (LB p. 20) — as demais custam 2 PP. */
    schema.gratuita = new fields.BooleanField({ required: true, initial: false });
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
    /** Modo do Jinchuuriki: "" | "presenca" | "manto" | "modo" | "forma" | "kurama" (H1 p. 22–52). */
    schema.modoJinchuuriki = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Bijuu do Jinchuuriki: "" | "ichibi" | "nibi" | "sanbi" | "yonbi" | "gobi" | "rokubi" | "nanabi" | "hachibi" | "kyuubi" (H1 p. 29–52). */
    schema.bijuu = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Ação para usar (ex.: "Padrão", "Parcial", "Livre"). */
    schema.acao = new fields.StringField({ required: true, blank: true, initial: "Padrão" });
    /** Fonte da regra: "LB p. 213; H1 p. 22–52". */
    schema.fonte = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Livro de origem: "LB" | "GAS" | "H1" | "H2" (v2.4.0 — divisão por livro). */
    schema.livro = new fields.StringField({ required: true, blank: true, initial: "" });
    /** Resumo textual das atualizações posteriores (revisão/complemento/substituição) — "" quando não há (v2.4.0). */
    schema.atualizacao = new fields.StringField({ required: true, blank: true, initial: "" });
    /** O que NÃO CONSTA nos livros para este hijutsu (com a fonte do que falta). */
    schema.todo = new fields.StringField({ required: true, blank: true, initial: "" });
    return schema;
  }
}
