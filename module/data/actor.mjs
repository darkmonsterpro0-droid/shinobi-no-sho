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

import { ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS, tamanhoPorId, tamanhoEfetivoDe, tamanhoIdPorNome, idHijutsuItem, idAptidaoItem, limitePoderPericia, pontosPorNC, pontosSociaisPorNC, ryosIniciaisPorNC, chakraSenjutsuMaxFonte, nivelSenjutsuDeItens, fonteSenjutsuMesa, especiePorId, pontosPoderInvocacao, vitalidadeMaximaInvocacao, danoCorpoACorpoInvocacao, validarTamanhoInvocacao, absorcaoMarionete, durezaCorpoMarionete, alcanceControleKugutsu, alcanceAtaqueDistanciaKugutsu, deslocamentoMarionete, danoBaseMarionete, validarDispositivosMarionete, pontosSociaisYinYang, ppPorNCValido, opcaoMundo, BONUS_PP_APTIDOES_BANIDAS, valorAcaoSocialYinYang, ACOES_SOCIAIS_YIN_YANG, espacosCoracaoJiongu, recursosEspeciaisAutomaticos, bonusPosturaEsquiva, lerModos, portaoHachimon, peritoBonusPorPericia, temAptidaoId, temTalentoId as temTalentoIdCatalogo, deslocamentoComVelocista, resumoCompartimentos, deslocamentoComExcedente, ehArmaduraPesada, condicaoVigente, deslocamentoComCondicoes, claIdDoAtor, maxAtributo, resumoCargaKg, nivelControleCaloria, bonusForcaControleCaloria, totaisBonusSenninka, planoGastoVisao, consumoTesouroChakra } from "../config.mjs";
import { planoChakraExpandidoJiongu, bonusChakraControlePerfeito, planoBijuuSolta } from "../automacao.mjs";

import { TAMANHOS_ATOR, TAMANHOS_MARIONETE, SLOTS_DISPOSITIVO, sanearEnum,
  numeroDecimalLegado,
  sanearNumerosLegado, sanearSnsId, sanearTextosLegado,
  sanearTiposLegado, snsIdValido, ehObjetoPlano,
  registrarApagadoMigracao, registrarDescarteMigracao,
  TETOS_NUMERICOS } from "./enums.mjs";

const fields = foundry.data.fields;

/**
 * Um atributo: só o valor é guardado; o limite (NC) é derivado.
 * `outro`: bônus/penalidade manual (ex.: aptidões, condições) — soma na
 * Precisão, que é o número usado nos testes (LB p. 248–251: precisão =
 * nível do atributo, perícia ou habilidade usada, + bônus/penalidades).
 * `resistenciaMaior`: marcação antiga da aptidão Resistência Maior
 * (LB p. 76: escolher um atributo e refazer um teste de resistência
 * dele). v2.40.2 — a coluna de checkbox saiu da ficha; v2.41.0
 * bloco 3 — a automação vive na aptidão (a escolha é o
 * `system.escolha` do item; a re-rolagem é botão no chat, ver
 * documents.mjs `rollAtributo`/`rerolarResistenciaChat`). O campo
 * FICA no schema por compatibilidade: com um item Resistência
 * Maior sem escolha, a marcação antiga conta como a escolha.
 */
function campoAtributo() {
  return new fields.SchemaField({
    valor: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo }),
    outro: new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 9 }),
    resistenciaMaior: new fields.BooleanField({ required: true, initial: false })
  });
}

/** Recurso com {value, max}. Vitalidade pode ficar negativa (até −21+). */
/** Dispositivo de marionete/receptáculo (H2 p. 92–96): forma fechada. */
function campoDispositivo() {
  return new fields.SchemaField({
    id: new fields.StringField({ required: true, blank: true, initial: "" }),
    slot: new fields.StringField({ required: true, blank: true, initial: "", choices: SLOTS_DISPOSITIVO }),
    cargas: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.cargas }),
    robusto: new fields.BooleanField({ required: true, initial: false })
  });
}

function campoRecurso(maxInicial) {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, initial: maxInicial, min: -99, max: TETOS_NUMERICOS.recurso }),
    max: new fields.NumberField({ required: true, integer: true, initial: maxInicial, min: 0, max: TETOS_NUMERICOS.recurso })
  });
}

/**
 * Campos comuns a todo Actor do sistema (substitui a herança de
 * template.json, deprecado na v14).
 */
export class BaseActorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      /** v3.18.0 — Identidade de catálogo do ator (sns.*): invocação/
       * marionete de exemplo. "" = sem identidade de catálogo (PC/NPC)
       * ou deriva da espécie (registro.snsIdDeAtor). */
      snsId: new fields.StringField({ required: true, blank: true, initial: "",
        validate: (v) => !v || snsIdValido(v) }),
      /** Proveniência (livro + página) do compêndio: arrastar não perde. */
      fonte: new fields.StringField({ required: true, blank: true, initial: "" }),
      identidade: new fields.SchemaField({
        vila: new fields.StringField({ required: true, blank: true, initial: "" }),
        cla: new fields.StringField({ required: true, blank: true, initial: "" }),
        /** v2.51.0 — Identidade do clã (cla é exibição/legado). */
        claId: new fields.StringField({ required: true, blank: true, initial: "" }),
        patente: new fields.StringField({ required: true, blank: true, initial: "" })
        // v2.40.3 — tendência/filiação/gênero/idade/local de
        // nascimento/sexualidade/jeito ninja saíram do schema com a
        // aba Identidade (removida do sistema a pedido do usuário:
        // "não iremos precisar dessas informações"). Atores antigos
        // com esses dados: o Foundry descarta campo fora do schema
        // ao salvar.
      }),
      /** Nível de Campanha (NC). Genin iniciante = NC 4 (LB p. 18, 27). */
      nivel: new fields.NumberField({ required: true, integer: true, initial: 4, min: 1, max: TETOS_NUMERICOS.nivelCampanha }),
      /**
       * v2.45.0 — Posse de clã/hijutsu sem aba própria (decisão do
       * Ricardo): aptidão restrita possuída = item talento na ficha
       * (comprada/grátis, LB p. 29, 55–56); aqui só o par de técnicas
       * do Mangekyou escolhido na configuração da aptidão (LB p. 183)
       * e a marca de legado. `legado` nasce true no schema para ator
       * EXISTENTE (campo ausente nos dados salvos) manter tudo que já
       * aparecia; ator criado a partir da v2.45.0 nasce legado=false
       * (preCreateActor em main.mjs) e só vê o que possui.
       */
      claHijutsu: new fields.SchemaField({
        legado: new fields.BooleanField({ required: true, initial: true }),
        parMangekyou: new fields.StringField({ required: true, blank: true, initial: "" })
      }),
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
      postura: new fields.StringField({ required: true, blank: false, initial: "nenhuma",
        choices: ["nenhuma", "defensiva", "defesaTotal"] }),
      /**
       * Ryos (planilha, aba INVENTÁRIO; LB p. 126–140). Genin começa
       * com 100 Ryos. "Ryos Guardados" é a parte guardada (na vila) —
       * a planilha mostra 100 nos dois campos, mas o livro dá 100
       * Ryos no total ao Genin; o desdobramento é manual (TODO:
       * confirmar com o mestre se guardados é parte dos 100).
       */
      ryos: new fields.NumberField({ required: true, integer: true, initial: 100, min: 0, max: TETOS_NUMERICOS.ryos }),
      ryosGuardados: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.ryos }),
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
        dureza: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
        /**
         * v2.9.0 — Dano do último ataque recebido (In'yu Shoumetsu,
         * LB p. 121): o livro não define um campo/valor de "dano
         * recebido" — é o dano do último ataque, que o jogador
         * precisa lembrar. Este campo é o registro manual dele na
         * ficha; `rollInyuShoumetsu` usa-o como padrão quando o
         * jogador não informa o dano na hora.
         */
        ultimoDanoRecebido: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
        /**
         * Sensor (aptidão Sensor, LB p. 56–83): dá a localização exata
         * e ignora camuflagem (LB p. 273). v2.40.4 — checkbox removido
         * da ficha (pedido do usuário): sensor deriva da posse da
         * aptidão/efeito (recursosEspeciaisAutomaticos/temSensor). O
         * campo fica no schema, oculto e sem leitor, para o
         * incremento futuro de visões extras (TODO: visão às cegas
         * de sensor passivo etc., tipo D&D no Foundry).
         */
        sensor: new fields.BooleanField({ required: true, initial: false })
      }),
      /**
       * Tamanho (LB p. 271–272). Padrão: Médio — alcance CC 1 m.
       * O alcance CC derivado vive em `derivados.alcanceCC`.
       */
      tamanho: new fields.StringField({ required: true, blank: false, initial: "Médio", choices: TAMANHOS_ATOR }),
      /**
       * Recursos especiais condicionais — só têm valor quando `ativo`
       * (o jogador marca na ficha ao possuir Suika ou Shikigami no Mai).
       * Sem inventar outros recursos: Stamina NÃO CONSTA no livro.
       */
      recursosEspeciais: new fields.SchemaField({
        ps: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
        }),
        pk: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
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
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
        }),
        kujaku: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
        }),
        jiongu: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
        }),
        // Bombas de Argila (Kibaku Nendo, H2 p. 77): estoque
        // preparado; 1 compartimento carrega ate 30 (max manual
        // acima disso p/ mais compartimentos).
        argila: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
        }),
        // Areia Especial Selada (H2 p.65-66): compartimentos da
        // Areia Especial guardados no selo da pele; max = nivel do
        // poder (1 compartimento/nivel, H1 p.31-32), sem ocupar
        // compartimentos de equipamento.
        areiaSelada: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial })
        }),
        // Pontos de Visao (Mangekyou, LB p.183-184): nasce 10
        // (oculto sem Mangekyou); gastar e permanente, sem refill
        // ao readquirir. Eterno nao paga (max 0, some do chip).
        visao: new fields.SchemaField({
          ativo: new fields.BooleanField({ required: true, initial: false }),
          value: new fields.NumberField({ required: true, integer: true, initial: 10, min: 0, max: 10 }),
          max: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: 10 })
        })
      }),
      // v2.40.3 — biografia e databook (curiosidades/Mapa de Poder)
      // saíram do schema com a aba Identidade (idem acima).
    };
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    // Implementado nas subclasses (ShinobiData), que têm atributos.
  }

  static migrateData(source, options) {
    // Migração da base provisória 0.1.0: "vida" → "vitalidade",
    // "stamina" removido (NÃO CONSTA no livro).
    if (source?.recursos && typeof source.recursos === "object") {
      // Onda 91 — vida/vitalidade circular não lança no stringify.
      const jsonSeguro = (v) => { try { return JSON.stringify(v); }
        catch { return null; } };
      if (source.recursos.vida && !source.recursos.vitalidade) {
        source.recursos.vitalidade = source.recursos.vida;
      } else if (source.recursos.vida
        && jsonSeguro(source.recursos.vida)
          !== jsonSeguro(source.recursos.vitalidade)) {
        // Onda 77: vida legada divergente apagada não some calada.
        registrarApagadoMigracao(source.recursos, "vida");
      }
      delete source.recursos.vida;
      // Stamina não consta no livro: legado preserva em flags
      // (legadoUnicoAtor) e o apagado aqui também registra.
      registrarApagadoMigracao(source.recursos, "stamina");
      delete source.recursos.stamina;
    }
    // Atributos no formato antigo (ObjectField de números) → {valor}.
    // Onda 91 — string numérica idem; inválido sai (initial do
    // schema vale) com registro, em vez de travar a validação.
    if (Array.isArray(source?.atributos)) {
      registrarDescarteMigracao("atributos", "array", "removido na migração");
      delete source.atributos;
    } else if (source?.atributos && typeof source.atributos === "object") {
      for (const [id, v] of Object.entries(source.atributos)) {
        // Onda 136 — atributo "__proto__" forjado: atribuir nele
        // mutaria o protótipo em vez de gravar campo; sai registrado.
        if (id === "__proto__") {
          registrarDescarteMigracao("atributos.__proto__", v,
            "removido na migração");
          delete source.atributos[id];
          continue;
        }
        // Onda 156 — só decimal converte ("0x10" não cunha atributo).
        const numero = numeroDecimalLegado(v);
        if (Number.isFinite(numero)) source.atributos[id] = { valor: numero };
        else if (!v || typeof v !== "object") {
          if (v !== null && v !== undefined && v !== "")
            registrarDescarteMigracao(`atributos.${id}`, v, "removido na migração");
          delete source.atributos[id];
        }
      }
    }
    // Onda 41 — postura fora do enum (legado/editado à mão) volta a
    // "nenhuma" antes da validação das choices, sem travar a ficha.
    // Onda 56 — mesmo saneamento p/ tamanho/slot, e descarte
    // não-vazio de qualquer um deles entra no registro global
    // (DESCARTES_MIGRACAO) p/ relatório, em vez de sumir em silêncio.
    sanearEnum(source, "postura", ["nenhuma", "defensiva", "defesaTotal"], "nenhuma");
    sanearEnum(source?.pdm, "modo", ["completo", "simplificado", "capanga"], "completo");
    // Feminino (marionete/legado) e caixa/acento normalizam.
    // Onda 91 — feminino completo (Minúscula/Diminuta/Miúda faltavam).
    sanearEnum(source, "tamanho", TAMANHOS_ATOR, "Médio",
      { minuscula: "Minúsculo", diminuta: "Diminuto", miuda: "Miúdo",
        pequena: "Pequeno", media: "Médio" });
    sanearEnum(source?.marionete, "tamanho", TAMANHOS_MARIONETE, "Média",
      { pequeno: "Pequena", medio: "Média" });
    for (const pai of [source?.kugutsu?.receptaculo, source?.marionete])
      if (pai && typeof pai === "object"
        && (Array.isArray(pai.dispositivos)
          || pai.dispositivos instanceof Set)) {
        // Onda 190 — Set vira array aqui (o derivado aceitava,
        // onda 170, mas o migrate roda antes e a varredura de
        // tipos apagava sem registro; slot/id saneiam neste loop).
        if (pai.dispositivos instanceof Set)
          pai.dispositivos = [...pai.dispositivos];
        // Onda 111 — array gigante corta antes de processar entrada
        // a entrada (teto final 50 é do sanearTextosLegado).
        if (pai.dispositivos.length > 1000) {
          registrarDescarteMigracao("dispositivos",
            `${pai.dispositivos.length} item(ns)`, "1000 mantido(s)");
          pai.dispositivos = pai.dispositivos.slice(0, 1000);
        }
        // Onda 91 — entrada não-objeto sai; id/robusto na forma do
        // schema; cargas com o teto do schema (999).
        const antes = pai.dispositivos.length;
        // Onda 190 — entrada Map/Date/classe não é dispositivo
        // (ficava no array sem id/slot acessíveis).
        const filtrados = pai.dispositivos.filter(ehObjetoPlano);
        // Onda 180 — sem atribuição redundante (válido congelado).
        if (filtrados.length !== antes) {
          registrarDescarteMigracao("dispositivos",
            `${antes - filtrados.length} entrada(s) inválida(s)`,
            `${filtrados.length} mantida(s)`);
          pai.dispositivos = filtrados;
        }
        for (const d of pai.dispositivos) {
          // Onda 136 — id gigante limpa (não trunca p/ identidade
          // falsa, idem ids de item); slot/cargas do dispositivo ficam.
          let novoId = (typeof d.id === "string" && d.id.length <= 1000)
            ? d.id.trim() : "";
          if (novoId.length > 200) {
            registrarDescarteMigracao("dispositivos.id",
              `id de ${novoId.length} caracteres`, "");
            novoId = "";
          }
          if (novoId !== d.id) d.id = novoId;
          // Onda 156 — cargas/robusto NÃO pré-convertem aqui:
          // Number(true/[5]/"0x10") cunhava carga e o descarte
          // sumia sem registro. As varreduras abaixo (tipos/
          // números) saneiam com registro e teto do schema.
          sanearEnum(d, "slot", SLOTS_DISPOSITIVO, "");
        }
      }
    // Onda 68 — snsId inválido limpa c/ relatório; números presos
    // aos bounds técnicos (NC/atributos/recursos/ryos/...).
    if (source && typeof source === "object") {
      sanearSnsId(source);
      // Onda 111 — tetos primeiro, depois tipos e números (idem item).
      sanearTextosLegado(source);
      sanearTiposLegado(source);
      sanearNumerosLegado(source, "", { nivelMinimo: 1 });
    }
    return super.migrateData(source, options);
  }
}

/**
 * Onda 145 — inteiro cru único do derivado (super e subclasses):
 * só número/string numérica convertem; booleano/null/array/objeto/
 * "" voltam ao padrão (Number(true) = 1 ligava atributo/parâmetro
 * fantasma nas subclasses, que liam Number(v) direto).
 */
function inteiroCru(v, min, max, padrao = min) {
  // Onda 156 — string só decimal (idem migração): "0x10" não cunha.
  const n = numeroDecimalLegado(v);
  return Math.min(max, Math.max(min,
    Math.floor(Number.isFinite(n) ? n : padrao)));
}
// Onda 190/205 — container/entrada não-plano (array/Map/Date/Set/
// classe) não é container do schema: o derivado gravado sobre ele
// some/muda no JSON e os campos ficam inacessíveis (Vitalidade em
// Map lia value undefined e a faixa virava "morto"); vira objeto
// plano como o primitivo, idem migrate (onda 190).
const objetoCru = (v) => (ehObjetoPlano(v) ? v : null);
/**
 * Onda 170 — container/entrada frozen/sealed ou com campo derivado
 * non-writable (macro/import forjado) lançava ao gravar o derivado
 * e derrubava a preparação inteira. Clona raso só quando precisa
 * (valores preservados); objeto normal segue a mesma referência.
 */
function editavel(v, chaves = []) {
  const o = objetoCru(v);
  if (!o) return null;
  const precisa = !Object.isExtensible(o) || chaves.some((k) => {
    const d = Object.getOwnPropertyDescriptor(o, k);
    return d && !d.writable && !d.set;
  });
  return precisa ? { ...o } : o;
}

/**
 * Onda 124 — Invocação/marionete não têm sociais nem receptáculo
 * (LB p. 224–232; H2 p. 85–103): o breakdown do super (testes
 * sociais com a Arte do shinobi, receptáculo com Mecanismos do
 * shinobi, PK por essa Arte) ficava stale sobre as perícias
 * recalculadas/zeradas da subclasse. Zera sociais/receptáculo e
 * refaz o PK pela Arte exibida.
 */
function zerarBreakdownSemSociais(d) {
  for (const k of Object.keys(d.derivados.testesSociais ?? {}))
    d.derivados.testesSociais[k] = 0;
  for (const k of Object.keys(d.derivados.acoesSociais ?? {}))
    d.derivados.acoesSociais[k] = 0;
  d.derivados.receptaculo = { vitalidadeMax: 0, ativa: false };
  // Onda 170: selo de Estudante do super vazava p/ marionete/
  // invocação (ficha mostrava o selo; PP já era sobrescrito).
  d.derivados.estudanteAcademia = false;
  const pk = d.recursosEspeciais?.pk;
  const kamiArte = opcaoMundo("pontosKamiArte", d.configuracoes?.pontosKamiArte);
  if (pk && pk.max > 0 && (kamiArte === true || kamiArte === "true"))
    pk.max = 3 * (d.pericias?.arte?.valor ?? 0);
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
        pontos: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.pontos }),
        // `outro`: bônus/penalidade manual (planilha, coluna Outro).
        outro: new fields.NumberField({ required: true, integer: true, initial: 0, min: -9, max: 9 })
        // v2.29.0 — o campo `perito` saiu: o checkbox "Perito +2" não
        // era automatizado e não funcionava. v2.41.0 bloco 3 — a
        // aptidão Perito (LB p. 76) carrega a escolha da perícia em
        // `system.escolha` do item e o +2 entra sozinho na precisão
        // derivada (`pericias.<id>.precisao`, prepareDerivedData).
      });
    }
    schema.pericias = new fields.SchemaField(pericias);

    const sociais = {};
    for (const s of ATRIBUTOS_SOCIAIS) {
      sociais[s.id] = new fields.SchemaField({
        valor: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo })
      });
    }
    /**
     * v1.9.0 — Yin/Yang (GAS p. 90–96, regra opcional): substituem
     * Carisma/Manipulação quando o toggle `configuracoes.yinYang`
     * está ligado. Os campos coexistem — a ficha mostra um ou outro.
     */
    for (const s of [{ id: "yin" }, { id: "yang" }]) {
      sociais[s.id] = new fields.SchemaField({
        valor: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo })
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
     * para não perder dados antigos. v2.26.2 — `alcanceArmaCC` (a
     * variável manual da planilha) foi removido junto com a aba
     * Configurações; o alcance CC é só o derivado do tamanho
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
      pontosKamiArte: new fields.BooleanField({ required: true, initial: false })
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
        ejeccoesCena: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recursoEspecial }),
        dispositivos: new fields.ArrayField(campoDispositivo(), { required: true, initial: [] })
      })
    });

    return schema;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    // Onda 103 — NC e valores crus (aberto onda 100): o schema saneia
    // no Foundry, mas import/macro/objeto forjado chegava aqui cru —
    // NC 4,5 dava Vitalidade fracionária, NaN propagava p/ todo
    // derivado e atributo "8" concatenava na habilidade ("83").
    // Inteiro preso nos tetos do schema, igual ao migrateData.
    const inteiro = inteiroCru;
    const nc = inteiro(maxAtributo(this.nivel ?? 4), 1, TETOS_NUMERICOS.nivelCampanha, 4);
    const at = (id) => inteiro(this.atributos?.[id]?.valor, 0, TETOS_NUMERICOS.atributo);
    // Onda 124: outro ausente/NaN/lixo é 0 — o padrão era o mínimo
    // (−9) e derrubava precisão/habilidade/perícia inteiras.
    const outroDe = (campo) => inteiro(campo?.outro, -9, 9, 0);
    // Onda 145: container/campo primitivo forjado (recursos "x",
    // vitalidade "x") lançava ao gravar o max derivado.
    // Onda 170: frozen/sealed idem (editavel clona só se precisa);
    // trocarEntrada faz o mesmo p/ habilidades/perícias/atributos/
    // recursos especiais, incl. entrada primitiva falsy (0/""/null),
    // que antes ficava sem derivado.
    this.recursos = editavel(this.recursos,
      ["vitalidade", "chakra", "absorcao"]) ?? {};
    this.recursos.vitalidade = editavel(this.recursos.vitalidade, ["max"]) ?? { value: 0, max: 0 };
    this.recursos.chakra = editavel(this.recursos.chakra, ["max"]) ?? { value: 0, max: 0 };
    // Onda 220 — absorcao é entrada de recurso idem vitalidade/
    // chakra: Map ficava no dado com value/max inacessíveis.
    // Ausente não inventa (só normaliza o que veio).
    if (this.recursos.absorcao !== undefined)
      this.recursos.absorcao = editavel(this.recursos.absorcao)
        ?? { value: 0, max: 0 };
    // Onda 205 — container não-plano dos mapas de entrada idem
    // recursos: sem isso o loop via entrada ausente (inacessível
    // no Map/array) e o container forjado ficava no dado.
    // Onda 220: sociais é mapa de entrada idem e faltava na lista
    // (Carisma em Map lia 0 e o Map ficava no dado).
    for (const nome of ["atributos", "habilidades", "pericias",
      "sociais", "recursosEspeciais"])
      this[nome] = editavel(this[nome]) ?? {};
    const trocarEntrada = (nome, chave, entrada) => {
      this[nome] = editavel(this[nome], [chave]) ?? {};
      this[nome][chave] = entrada;
      return entrada;
    };
    // Onda 220 — entrada sociais não-plana vira {} (o valor
    // inacessível no Map/Date não se inventa; idem onda 205).
    for (const s of [...ATRIBUTOS_SOCIAIS, { id: "yin" }, { id: "yang" }])
      if (this.sociais[s.id] !== undefined && !objetoCru(this.sociais[s.id]))
        trocarEntrada("sociais", s.id, {});
    // Onda 235 — containers restantes do schema idem mapas de
    // entrada (ondas 205/220): Map/Set/Date ficava no dado com os
    // campos inacessíveis e some/muda no JSON. Plano normal segue
    // a mesma referência (nada aqui escreve derivado neles);
    // ausente não inventa. Subclasse normaliza o container dela.
    for (const nome of ["identidade", "claHijutsu", "criacao",
      "configuracoes"])
      if (this[nome] !== undefined && !objetoCru(this[nome]))
        this[nome] = {};
    if (this.kugutsu !== undefined) {
      this.kugutsu = editavel(this.kugutsu, ["receptaculo"]) ?? {};
      const receptaculo = this.kugutsu.receptaculo;
      if (receptaculo !== undefined)
        this.kugutsu.receptaculo =
          editavel(receptaculo, ["dispositivos"]) ?? {};
      const dispositivos = this.kugutsu.receptaculo?.dispositivos;
      if (dispositivos !== undefined && !Array.isArray(dispositivos))
        this.kugutsu.receptaculo.dispositivos =
          dispositivos instanceof Set ? [...dispositivos] : [];
    }

    // v2.22.0 — Regra de tamanho (LB p. 271–272): o tamanho efetivo
    // (base da ficha + transformações ativas) é resolvido aqui, antes
    // dos loops, porque afeta habilidades, perícias, Vitalidade e
    // deslocamento. `itensAtor`/`claNome` também sobem para cá (a
    // detecção de transformações precisa dos itens — ver v2.12.0:
    // declarar antes do primeiro uso, senão TDZ derruba o método).
    // Onda 124: items/efeitos forjados (objeto, string, entrada
    // null, statuses não-iterável) não derrubam a preparação —
    // Collection do Foundry é iterável e passa igual.
    const iteravelDe = (v) => (v && typeof v !== "string"
      && typeof v[Symbol.iterator] === "function" ? [...v] : []);
    const itensAtor = iteravelDe(this.parent?.items)
      .filter((i) => i && typeof i === "object");
    // Bijuu solta (H1 p. 23): flag do preset do compêndio.
    const bijuuSolta = this.parent?.flags?.["shinobi-no-sho"]?.bijuuSolta === true;
    const statusesCondicao = new Set(iteravelDe(this.parent?.effects)
      .filter((e) => condicaoVigente(e))
      // Onda 170: status não-string (NaN/null/objeto forjado) fora
      // do derivado — poluía condicoesDeslocamento sem casar nada.
      .flatMap((e) => (Array.isArray(e.statuses) || e.statuses instanceof Set
        ? [...e.statuses].filter((s) => typeof s === "string") : [])));
    const claNome = typeof this.identidade?.cla === "string" ? this.identidade.cla.trim() : "";
    // v3.49.0 (Onda 40): claId manda (nome é exibição/legado) —
    // Akimichi/Uzumaki/Kaguya/Hoshigaki não dependem mais do texto.
    const claId = claIdDoAtor({ system: this, items: itensAtor });
    const normNome = (s) => (typeof s === "string" ? s.trim().toLowerCase() : "");
    const temTalentoId = (ids, nomeLegado = null) => temTalentoIdCatalogo(itensAtor, ids, nomeLegado);
    // v3.48.0 (Onda 39): id manda; nome só legado/manual sem id.
    const temHijutsuId = (id, nomeLegado) => itensAtor.some((i) => i.type === "hijutsu"
      && (idHijutsuItem(i) === id
        || (!idHijutsuItem(i) && normNome(i.name) === normNome(nomeLegado))));
    const modos = lerModos(this.parent ?? this);
    const baikaAtivo = modos.baika ?? null;
    // R36 — Beneficios do modo Jinchuuriki nos derivados (H1
    // pp.24-25,51-52): fonte unica e o helper do documents
    // (_beneficiosModoJinchuuriki, R35 — modo forjado nao cunha,
    // Forma perde Agi+2/acelerado, Kurama mantem). Aqui so os
    // valores fechados dele (0/2, acelerado sim/nao) entram em
    // Esquiva/deslocamento/iniciativa derivados; nada e gravado
    // no atributo (precisao derivada segue sem o +2 p/ nao
    // duplicar com precisaoAtributo, que ja soma o helper).
    const beneficiosModoJin = (() => {
      try { return this.parent?._beneficiosModoJinchuuriki?.() ?? {}; }
      catch { return {}; } })();
    const bonusAgiModoJin = beneficiosModoJin.bonusAgilidade === 2
      ? 2 : 0;
    const aceleradoModoJin = beneficiosModoJin.acelerado === true;
    // R38 — Selo Ceu/Terra do Juuinka nos derivados (H1 p.57),
    // padrao Jinchuuriki acima: fonte unica e o helper do
    // documents (bonusJuuinka().seloExtra, de planoJuuinkaH1 —
    // so Ni ativo + selo guardado + talento; forjado nao
    // cunha). Aqui so os valores fechados do livro entram:
    // Ceu Voo 2 ate 2m/+3m; Terra +1 precisao Agilidade e
    // pericias dependentes/+3m. Nada e gravado no atributo
    // (precisao derivada, nivel intacto p/ pre-requisitos).
    const seloExtraJuuinka = (() => {
      try { return this.parent?.bonusJuuinka?.()?.seloExtra ?? null; }
      catch { return null; } })();
    const seloCeuJuuinka = seloExtraJuuinka?.vooNivel === 2
      && seloExtraJuuinka?.alturaVooMetros === 2
      && seloExtraJuuinka?.deslocamentoExtraMetros === 3
      ? seloExtraJuuinka : null;
    const seloTerraJuuinka = seloExtraJuuinka?.precisaoAgilidade === 1
      && seloExtraJuuinka?.deslocamentoExtraMetros === 3
      ? seloExtraJuuinka : null;
    const deslocamentoSeloJuuinka = (seloCeuJuuinka
      ?? seloTerraJuuinka)?.deslocamentoExtraMetros ?? 0;
    const precisaoAgiSeloJuuinka =
      seloTerraJuuinka?.precisaoAgilidade ?? 0;
    const formaBijuuNivel = (() => {
      const j = itensAtor.find((i) => i.type === "hijutsu" && idHijutsuItem(i) === "jinchuuriki");
      return (j?.system?.modoJinchuuriki ?? "") === "forma"
        ? inteiro(j?.system?.nivel, 0, 10) : 0;
    })();
    const monstroAtivo = !!modos.monstroDeAgua;
    const yamataNivel = (() => {
      if (!modos.yamataNoJutsu) return 0;
      // O Yamata pode estar como talento ou como item jutsu/hijutsu
      // criado à mão (não há compêndio de efeitos de clã) — aceita os
      // dois, no mesmo padrão do nivelYamata() do ator.
      // v3.48.0 (Onda 39): id manda (como nivelYamata do ator);
      // nome só legado/manual sem id.
      const t = itensAtor.find((i) => i.type === "talento"
        && (idAptidaoItem(i) === "yamataNoJutsu"
          || (!idAptidaoItem(i) && normNome(i.name) === "yamata no jutsu")));
      const nivelTalento = inteiro(t?.system?.nivel ?? t?.system?.nivelComprado, 0, 10);
      if (nivelTalento) return nivelTalento;
      const p = itensAtor.find((i) => (i.type === "jutsu" || i.type === "hijutsu")
        && ((i.system?.efeitoRestritoId ?? "") === "yamataNoJutsu"
          || (!(i.system?.efeitoRestritoId ?? "")
            && normNome(i.name) === "yamata no jutsu")));
      return inteiro(p?.system?.nivel ?? p?.system?.nivelComprado, 0, 10, 1) || 1;
    })();
    // Controle de Caloria (LB p. 154): bônus de Força por nível vale
    // em qualquer cor; Modo Chou (sem penalidades da Resiliência,
    // Agilidade = 2× Baika) só no Vermelho.
    const nivelCaloria = nivelControleCaloria(modos.modoChou);
    const bonusForcaCaloria = bonusForcaControleCaloria(modos.modoChou);
    const modoChouAtivo = nivelCaloria === "vermelho";
    const bunbunAtivo = !!modos.bunbunBaika;
    const tamInfo = tamanhoEfetivoDe({
      tamanhoBase: this.tamanho ?? "Médio",
      baika: baikaAtivo ? { tamanhoId: baikaAtivo.tamanhoId, nivel: baikaAtivo.nivel ?? 0 } : null,
      formaBijuuNivel, monstroDeAgua: monstroAtivo, yamataNivel
    });
    const tamEfetivo = tamanhoPorId(tamInfo.efetivoId) ?? tamanhoPorId("medio");
    const tamBase = tamanhoPorId(tamInfo.baseId) ?? tamanhoPorId("medio");
    // Bônus de Força/Vigor: só o PERMANENTE (tamanho base) vale para
    // pré-requisitos e Vitalidade (LB p. 272); o temporário (Baika,
    // Forma Bijuu, Monstro de Água, Yamata) vale para o resto (dano,
    // alcance, deslocamento, Furtividade, Intimidar). Yamata (H2
    // p. 40–41): bônus em Destreza igual ao de Força e Vigor da forma.
    const forcaVigorPermanente = tamBase.forcaVigor ?? 0;
    const forcaVigorDano = tamEfetivo.forcaVigor ?? 0;
    const bonusDestrezaYamata = yamataNivel > 0 ? (tamEfetivo.forcaVigor ?? 0) : 0;
    // Atributo efetivo para os usos (habilidades e perícias): só a
    // Destreza muda, e só na forma Yamata. O campo do atributo na
    // ficha continua com o valor base.
    // Senninka soma automatica (H1 p.80-81): flag de bonus ativos
    // validada contra posse/nivel/estagio; totais da fonte unica.
    const itemSenninka = itensAtor.find((i) => i.type === "hijutsu"
      && idHijutsuItem(i) === "senninka");
    const nivelSenninka = inteiro(itemSenninka?.system?.nivel, 0, 10);
    const flagSenninka = this.parent?.flags?.["shinobi-no-sho"]?.senninkaBonusAtivos;
    const liberadoSenninka = this.parent?.flags?.["shinobi-no-sho"]?.senninkaLiberado;
    const continuoSenninka = nivelSenninka >= 5 && liberadoSenninka
      && typeof liberadoSenninka === "object"
      && typeof liberadoSenninka.continuoId === "string"
      ? liberadoSenninka.continuoId : null;
    const validosSenninka = (Array.isArray(flagSenninka) ? flagSenninka : [])
      .filter((x) => typeof x === "string"
        && (nivelSenninka >= 5 || !["acelerado", "chakraCena"].includes(x)));
    // R40: contínuo do Segundo Estágio (H1 p.81) fora do limite de 4 pagos.
    const ativosSenninka = [
      ...validosSenninka.filter((x) => x !== continuoSenninka)
        .slice(0, Math.min(4, nivelSenninka)),
      ...(continuoSenninka && validosSenninka.includes(continuoSenninka)
        ? [continuoSenninka] : [])];
    const senninka = itemSenninka ? totaisBonusSenninka(ativosSenninka)
      : totaisBonusSenninka([]);
    // Lote A2 — Trabalho Duro (LB p. 83–84): bonificação do turno
    // (flag) no derivado — defesa (ESQ) e deslocamento; posse +
    // seletor/valor exatos do livro (flag forjada não soma).
    const flagTrabalho = this.parent?.flags?.["shinobi-no-sho"]?.trabalhoDuroAtivo;
    const trabalhoSeletor = temAptidaoId(itensAtor, "trabalhoDuro")
      && flagTrabalho && typeof flagTrabalho === "object"
      && ((flagTrabalho.seletor === "precisaoDefesa" && flagTrabalho.valor === 1)
        || (flagTrabalho.seletor === "deslocamento" && flagTrabalho.valor === 5))
      ? flagTrabalho.seletor : null;
    const atEfetivo = (id) => at(id) + (id === "des" ? bonusDestrezaYamata : 0)
      + (id === "for" ? bonusForcaCaloria + senninka.forca : 0);

    // Limites (LB p. 27).
    const limite = limitePoderPericia(nc);
    const cfg = this.configuracoes ?? {};
    // v1.5.0 — Estudante da Academia (LB p. 28): pontuação de Genin,
    // mas SEM pontos de poder — os pontos de poder totais viram 0.
    // v2.40.5 — A regra é selecionada pelo mestre em configurações
    // de mundo (pedido do usuário), LIGADA por padrão (era o
    // comportamento sem opção até a v2.40.4). Desligada: a marcação
    // guardada no ator não é apagada, só deixa de ter efeito aqui e
    // o checkbox some da ficha. Sem game.settings (testes), o
    // fallback é ligado — mesmo padrão do registro.
    // v2.80.0 — o Estudante virou TIPO DE FICHA (Sheet
    // Configuration > Ficha de Estudante da Academia): o núcleo
    // grava a escolha em flags.core.sheetClass
    // ("shinobi-no-sho.EstudanteAcademiaSheet") e o derivado lê
    // daqui, sem checkbox (faixa fora na v2.79.0). A marcação
    // legada criacao.estudanteAcademia continua valendo p/ atores
    // antigos; a regra de mundo continua sendo o gate.
    const sheetClass = this.parent?.flags?.core?.sheetClass;
    const fichaEstudante = typeof sheetClass === "string"
      && sheetClass.endsWith("EstudanteAcademiaSheet");
    // Onda 121: opção legada "false" (string) não liga regra de PP.
    const ligado = (v) => v === true || v === "true";
    // Onda 170: gate desligado também com 0/"0" (flag falsa crua);
    // ausente continua ligado (padrão da regra, v2.40.5).
    const estudante = (fichaEstudante || ligado(this.criacao?.estudanteAcademia))
      && ![false, "false", 0, "0"].includes(opcaoMundo("estudanteAcademia", cfg.estudanteAcademia ?? true));
    // v1.9.0 — Configurações: PP por NC (2 padrão, LB p. 31; 3, GAS
    // p. 88–89; 4, planilha, aba CONFIGURAÇÕES) e +4 PP com as
    // aptidões de habilidade de combate banidas (GAS p. 88–89). O
    // Estudante da Academia continua sem PP (LB p. 28).
    // v2.17.0 — PP por NC e a regra de banidas são configurações de
    // MUNDO (game.settings, só o mestre altera); o campo da ficha é
    // só o fallback legado.
    const ppPorNC = ppPorNCValido(opcaoMundo("pontosPoderPorNC", cfg.ppPorNC));
    const pontosTabela = pontosPorNC(nc, ppPorNC);
    const pontos = { ...pontosTabela };
    if (ligado(opcaoMundo("aptidoesBanidas", cfg.aptidoesBanidas))) pontos.poderes += BONUS_PP_APTIDOES_BANIDAS;
    if (estudante) pontos.poderes = 0;

    // Habilidades de combate: Atributo + Valor Base + Outro (LB p. 35).
    // v2.22.0 — Yamata no Jutsu (H2 p. 41–42): o bônus em Destreza da
    // forma entra em CD (as demais habilidades usam outros atributos).
    for (const h of HABILIDADES_COMBATE) {
      let hab = this.habilidades?.[h.id];
      if (hab === undefined) continue;
      hab = editavel(hab, ["valor"]) ?? {};
      if (hab !== this.habilidades[h.id]) trocarEntrada("habilidades", h.id, hab);
      hab.valor = atEfetivo(h.atributo)
        + inteiro(hab.base, 1, 5, h.base ?? 3) + outroDe(hab);
    }

    // v2.6.0 — Postura de combate (LB p. 265): Lutar na Defensiva +2
    // Esquiva; Defesa Total +3 Esquiva. O bônus entra no valor
    // DERIVADO de ESQ — a Dif do ataque contra o personagem (9 + ESQ)
    // já inclui a postura, sem tocar na base/outro da ficha.
    const esq = this.habilidades?.esq;
    if (esq) esq.valor += bonusPosturaEsquiva(this.postura ?? "nenhuma")
      + senninka.precisaoDefesa
      // R36: Agi+2 do Modo/Kurama entra na Esquiva derivada
      // (ESQ = Agilidade + base, LB p.35; H1 pp.25,52).
      + bonusAgiModoJin
      + (trabalhoSeletor === "precisaoDefesa" ? 1 : 0);
    // Senninka Precisao de Ataque +1: escopo CC/tecnica do poder;
    // CC derivado soma (CD nao).
    const ccHab = this.habilidades?.cc;
    if (ccHab) ccHab.valor += senninka.precisaoAtaque;

    // Perícias: metade do atributo (p/ cima) + pontos gastos + Outro
    // (LB p. 35) = `valor` (o NÍVEL da perícia). v2.41.0 bloco 3 —
    // Perito (LB p. 76): +2 de precisão nos testes da perícia
    // escolhida no item (system.escolha). O bônus NÃO entra no
    // nível: bônus de precisão não conta para pré-requisitos
    // (LB p. 56–60) nem para parâmetros derivados do nível (½
    // Medicina da cura do Iryou, que já soma +1 próprio do Perito,
    // LB p. 120; ½ Arte da Atuação; Mecanismos do receptáculo).
    // Ele vive em `peritoBonus` e a precisão de teste em `precisao`
    // (= valor + peritoBonus) — é o total que a Principal mostra e
    // o que periciaEfetiva() rola. Dois Peritos na mesma perícia
    // não acumulam (genérica, LB p. 57).
    // v2.22.0 — Regra de tamanho (LB p. 272): o modificador de
    // Furtividade da tabela entra na perícia Furtividade; perícias de
    // Destreza levam o bônus da forma Yamata (H2 p. 41–42).
    // v2.24.0 — Resiliência (Akimichi, LB p. 151): −3 de precisão em
    // Acrobacia e Furtividade. Mesma detecção do bloco de recursos
    // abaixo (clã Akimichi ou talento "Resiliência") — declarada aqui
    // porque o bloco de recursos vem depois do loop (não usar a
    // variável `resiliencia` de lá: TDZ, ver v2.12.0). Some sob o Modo
    // Chou (LB p. 154), como o −5 m no deslocamento.
    const resilienciaPericias = claId === "akimichi" || temTalentoId("resiliencia");
    const penalidadeResilienciaPericia = (resilienciaPericias && !modoChouAtivo) ? -3 : 0;
    const bonusPerito = peritoBonusPorPericia(itensAtor);
    for (const p of PERICIAS) {
      let per = this.pericias?.[p.id];
      if (per === undefined) continue;
      per = editavel(per, ["valor", "peritoBonus", "precisao", "limite"]) ?? {};
      if (per !== this.pericias[p.id]) trocarEntrada("pericias", p.id, per);
      // Bijuu solta sem perícias: teste usa o atributo integral.
      per.valor = bijuuSolta ? atEfetivo(p.atributo)
        : Math.ceil(atEfetivo(p.atributo) / 2)
        + inteiro(per.pontos, 0, TETOS_NUMERICOS.pontos) + outroDe(per)
        + (p.id === "furtividade" ? (tamEfetivo.furtividade ?? 0) : 0)
        + ((p.id === "acrobacia" || p.id === "furtividade") ? penalidadeResilienciaPericia : 0);
      per.peritoBonus = bonusPerito[p.id] ?? 0;
      // R38: cauda da Terra +1 precisao nas pericias de
      // Agilidade (H1 p.57), sem subir o nivel da pericia.
      per.precisao = per.valor + per.peritoBonus
        + (p.atributo === "agi" ? precisaoAgiSeloJuuinka : 0);
      per.limite = limite;
    }

    // Atributos: limite = NC (LB p. 27); Precisão = valor + Outro
    // (LB p. 248–251: precisão = nível do atributo + bônus/penalidades).
    for (const a of ATRIBUTOS) {
      let campo = this.atributos?.[a.id];
      if (campo === undefined) continue;
      campo = editavel(campo, ["limite", "precisao"]) ?? {};
      if (campo !== this.atributos[a.id]) trocarEntrada("atributos", a.id, campo);
      campo.limite = nc;
      // R38: cauda da Terra +1 precisao de Agilidade (H1 p.57).
      campo.precisao = atEfetivo(a.id) + outroDe(campo)
        + (a.id === "agi" ? precisaoAgiSeloJuuinka : 0);
    }

    // Testes sociais da planilha (LB p. 53–55):
    // Atuação = Carisma + ½ Arte; Mudar Atitude = Carisma + ½ Percepção.
    // v1.9.0 — com Yin/Yang ligado (GAS p. 90–96), os testes passam a
    // ser as 11 ações sociais (social + ½ atributo); Carisma e
    // Manipulação deixam de contar.
    const yinYang = ligado(opcaoMundo("yinYang", cfg.yinYang));
    const social = (id) => inteiro(this.sociais?.[id]?.valor, 0, TETOS_NUMERICOS.atributo);
    const carisma = social("carisma");
    const testesSociais = {};
    const acoesSociais = {};
    if (yinYang) {
      const vals = {
        yin: social("yin"), yang: social("yang"),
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

    // v2.22.0 — Alcance CC pelo tamanho EFETIVO (LB p. 271–272): a
    // tabela já dá alcance 1 m para os menores (não há mais o TODO
    // antigo). Bunbun Baika (LB p. 152–153) expande braço/perna para
    // Grande: alcance CC mínimo de 2 m enquanto o efeito dura.
    const alcanceCC = Math.max(tamEfetivo.alcanceCC ?? 1, bunbunAtivo ? 2 : 1);

    // Pontos sociais totais (LB p. 31–32): 2 no NC 4; a partir do
    // NC 7, +2 a cada NC ímpar em que o atributo mínimo sobe.
    // v1.9.0 — com Yin/Yang ligado (GAS p. 90–96): 2 × nível mínimo
    // de atributo, com piso 2 (Genin NC 4 tem 2 pontos).
    const pontosSociaisTotais = yinYang ? pontosSociaisYinYang(nc) : pontosSociaisPorNC(nc);
    const gastosAtributos = ATRIBUTOS.reduce((s, a) => s + at(a.id), 0);
    const gastosPericias = PERICIAS.reduce((s, p) => s
      + inteiro(this.pericias?.[p.id]?.pontos, 0, TETOS_NUMERICOS.pontos), 0);
    const gastosSociais = yinYang
      ? social("yin") + social("yang")
      : ATRIBUTOS_SOCIAIS.reduce((s, so) => s + social(so.id), 0);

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
    // sem bônus de postura, sem pontos restantes, etc.). v2.22.0:
    // subiram para o início do método (bloco de tamanho), junto com
    // `temTalento`/`temHijutsuId`/`normNome` — aqui só restam os usos.
    const corpulencia = claId === "akimichi" || temTalentoId("corpulencia");
    const chakraExpandido = claId === "uzumaki" || temTalentoId("chakraExpandido");
    const rinnegan = temHijutsuId("rinnegan", "Rinnegan") || temTalentoId("rinneganAptidao");
    // v2.22.0 — Vitalidade com o Vigor efetivo PERMANENTE (LB p. 272:
    // o bônus de Vigor do tamanho vale para a Vitalidade só quando o
    // aumento é permanente — ex.: Kuchiyose; Baika/Forma Bijuu não
    // mudam a Vitalidade). A Corpulência (+3× Vigor) usa o mesmo
    // Vigor efetivo.
    const vigEfetivo = vig + forcaVigorPermanente;
    this.recursos.vitalidade.max = 10 + 3 * vigEfetivo + 5 * nc + (corpulencia ? 3 * vigEfetivo : 0);
    let chakraMax = 10 + 3 * esp;
    // Controle Perfeito Nv 2 (LB p. 244): +Int no total de chakra
    // (Int 12, aptidão comprada de novo = nível 2 no item).
    const controlePerfeitoItem = itensAtor.find((i) =>
      idAptidaoItem(i) === "controlePerfeito");
    if (controlePerfeitoItem) chakraMax += bonusChakraControlePerfeito({
      nivel: controlePerfeitoItem.system?.nivel, inteligencia: at("int") });
    if (chakraExpandido) chakraMax = Math.ceil(chakraMax * 1.5); // +50% p/ cima (LB p.27)
    if (rinnegan) chakraMax = Math.floor(chakraMax * 0.9);
    this.recursos.chakra.max = chakraMax;
    // Infinito (H1 p. 23) no teto numérico do schema; o valor
    // guardado do preset nasce no teto e a mesa não o esgota.
    if (bijuuSolta) {
      this.recursos.vitalidade.max = TETOS_NUMERICOS.recurso;
      this.recursos.chakra.max = TETOS_NUMERICOS.recurso;
    }

    // Recursos especiais condicionais (H1 p. 10–13, p. 57–61).
    // v1.9.0 — ativação automática pela posse (regra do usuário):
    // a caixa `ativo` continua como override manual, mas o recurso
    // ativa sozinho quando o ator tem o hijutsu/aptidão/clã
    // (recursosEspeciaisAutomaticos). O máx. do Jiongu passa a vir
    // do nível do Item hijutsu (antes era só manual — TODO fechado).
    // (`itensAtor` e `claNome` já foram declarados acima, no bloco de
    // modificadores de máximo — v2.12.0.)
    const recAuto = recursosEspeciaisAutomaticos(itensAtor, claId);
    if (objetoCru(this.recursosEspeciais))
      for (const id of ["ps", "pk", "senjutsu", "kujaku", "jiongu", "argila", "areiaSelada", "visao"]) {
        const r = this.recursosEspeciais[id];
        if (r === undefined) continue;
        const entrada = editavel(r, ["max"]) ?? {};
        if (entrada !== r) trocarEntrada("recursosEspeciais", id, entrada);
      }
    // Onda 124: ativo/opção "false" (string) não liga recurso.
    const ps = this.recursosEspeciais?.ps;
    if (ps) ps.max = (ligado(ps.ativo) || recAuto.ps) ? 3 * vig : 0;
    const pk = this.recursosEspeciais?.pk;
    // PK = 3 × Arte com a variante opcional ligada (H1 p. 57–61);
    // Arte é a perícia Arte (já calculada acima).
    const arte = this.pericias?.arte?.valor ?? 0;
    if (pk) pk.max = (ligado(pk.ativo) || recAuto.pk) ? 3 * (ligado(opcaoMundo("pontosKamiArte", cfg.pontosKamiArte)) ? arte : esp) : 0;
    const sen = this.recursosEspeciais?.senjutsu;
    // Decisão 20: teto pela fonte da mesa (LB 1/nível do
    // poder; GAS ½ maior Vig/Esp) — fonte única config.
    if (sen) sen.max = (ligado(sen.ativo) || recAuto.senjutsu)
      ? chakraSenjutsuMaxFonte(fonteSenjutsuMesa(),
        { nivel: nivelSenjutsuDeItens(itensAtor), vigor: vig, espirito: esp })
      : 0;
    const kuj = this.recursosEspeciais?.kujaku;
    if (kuj) kuj.max = (ligado(kuj.ativo) || recAuto.kujaku) ? 10 : 0;
    const jio = this.recursosEspeciais?.jiongu;
    if (jio) {
      if (recAuto.jiongu) jio.max = espacosCoracaoJiongu(recAuto.jionguNivel);
      else if (!ligado(jio.ativo)) jio.max = 0;
      else jio.max = inteiro(jio.max, 0, TETOS_NUMERICOS.recursoEspecial);
      // ativo manual sem o item: mantém o máx. manual (planilha,
      // "Corações do Jiongu 0").
    }
    // Lote A v3.77.358 — Chakra Expandido Jiongu (H2 p. 58): +10%
    // por coração além do primeiro. O recurso Corações não
    // distingue natureza: o valor conta como corações com natureza
    // associada (mesa mantém o valor); sem a aptidão, nada muda.
    if (temTalentoId("chakraExpandidoJiongu") && !bijuuSolta) {
      const coracoes = Math.max(0, Math.min(5,
        Math.floor(Number(jio?.value) || 0)));
      this.recursos.chakra.max = planoChakraExpandidoJiongu(
        { base: this.recursos.chakra.max, coracoesComNatureza: coracoes }).max;
    }
    // Lote C consumo — Tesouro Sagrado empunhado: -10% temporario
    // do chakra total, nao acumulavel (H2 p. 137-140). Derivado:
    // guardar o Tesouro devolve o maximo; valor atual nao e tocado.
    if (!bijuuSolta) {
      const consumoTesouro = consumoTesouroChakra(itensAtor,
        this.recursos.chakra.max);
      this.recursos.chakra.max = consumoTesouro.max;
      this._consumoTesouro = consumoTesouro;
    }
    const arg = this.recursosEspeciais?.argila;
    if (arg) arg.max = (ligado(arg.ativo) || recAuto.argila)
      ? Math.max(30, inteiro(arg.max, 0, TETOS_NUMERICOS.recursoEspecial)) : 0;
    const visaoRec = this.recursosEspeciais?.visao;
    if (visaoRec) visaoRec.max = (!recAuto.visaoEterno
      && (ligado(visaoRec.ativo) || recAuto.visao)) ? 10 : 0;
    const areia = this.recursosEspeciais?.areiaSelada;
    if (areia) areia.max = recAuto.areiaSelada ? recAuto.areiaSeladaNivel
      : ligado(areia.ativo) ? inteiro(areia.max, 0, 10) : 0;
    // Sensor: talento "Sensor" (LB p. 56–83) ativa sozinho pela
    // posse (v2.40.4 — sem caixa manual na ficha; o campo do schema
    // fica oculto para as visões extras futuras).
    const sensorAtivo = recAuto.sensor;
    // Regra clã OU hijutsu (LB p. 29): personagem de clã não pode
    // comprar Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo
    // se a regra do hijutsu permitir (ex.: Hachimon, Senjutsu). Só
    // AVISA — o mestre pode permitir 2+ hijutsus ou hijutsu + clã
    // (regra opcional, LB p. 29). A contagem de tipos de hijutsu vive
    // no Actor (documents.mjs, validarHijutsu) — aqui só o conflito
    // entre os dois campos de identidade.
    const cla = claNome;
    const hij = itensAtor.find((i) => i.type === "hijutsu")?.name ?? "";
    const hijutsuRegra = {
      cla, hijutsu: hij,
      estado: (claId || cla) && hij ? "conflito" : "ok",
      aviso: (claId || cla) && hij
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
    if (claId === "kaguya" || temTalentoId("armaduraOssea")) fontesDureza.push({ nome: "Armadura Óssea", valor: vig >= 14 ? 3 : vig >= 10 ? 2 : 1 });
    if (claId === "hoshigaki" || temTalentoId("predadorAquatico")) fontesDureza.push({ nome: "Predador Aquático", valor: vig >= 12 ? 3 : vig >= 8 ? 2 : 1 });
    if (temTalentoId("resistenciaInsaciavel")) fontesDureza.push({ nome: "Resistência Insaciável", valor: vig >= 14 ? 3 : vig >= 10 ? 2 : 1 });
    const resiliencia = claId === "akimichi" || temTalentoId("resiliencia");
    if (resiliencia) fontesDureza.push({ nome: "Resiliência", valor: Math.floor(vig / 4) });
    // v2.22.0 — Yamata no Jutsu (H2 p. 41–42): +1 de Dureza de Corpo
    // (Nv 2: +2) — mais uma fonte para o "maior vence" (LB p. 274–275).
    if (senninka.durezaCorpo) fontesDureza.push({ nome: "Senninka", valor: senninka.durezaCorpo });
    if (yamataNivel > 0) fontesDureza.push({ nome: "Yamata no Jutsu", valor: yamataNivel >= 2 ? 2 : 1 });
    const nivelRaios = Math.min(3, Math.max(0, inteiro(modos.armaduraDeRaios?.nivel, 0, 3)));
    if (modos.armaduraDeRaios && nivelRaios > 0) fontesDureza.push({ nome: "Armadura de Raios", valor: nivelRaios });
    const durezaCorpo = {
      valor: fontesDureza.reduce((m, f) => Math.max(m, f.valor), 0),
      // Onda 103: fonte 0 (Resiliência Vig<4) não polui o breakdown.
      fontes: fontesDureza.filter((f) => f.valor > 0)
    };
    // Chakra 0 = exausto até recuperar ≥ 1 (LB p. 259–260). Sem
    // chakra próprio (max 0: marionete/desenho) não é exaustão.
    const exaustoChakraZero = this.recursos.chakra.max > 0
      && inteiro(this.recursos.chakra.value, -99, TETOS_NUMERICOS.recurso) <= 0;

    // Resumo derivado — lido pela ficha e pelo HUD, nunca editado no form.
    const vit = inteiro(this.recursos.vitalidade.value, -99, TETOS_NUMERICOS.recurso);
    // v2.18.0 — Hachimon Tonkou ativo (LB p. 202–207): o bônus de Agi
    // vale para o deslocamento (Acelerado dobra a Agi para o
    // deslocamento; Super Acelerado também) e o Acelerado dá +2 na
    // iniciativa (+4 com Super Acelerado). O bônus de Agi do portão
    // NÃO entra na iniciativa (o livro não lista a iniciativa entre
    // os usos do bônus). Interpretação documentada: a Agi efetiva
    // para o deslocamento é (Agi + bônus) dobrada.
    const modoHachimon = lerModos(this.parent ?? this).hachimon ?? null;
    const portaoAberto = modoHachimon ? portaoHachimon(modoHachimon.nivel, modoHachimon.nivelPoder ?? 0) : null;
    // v2.22.0 — Modo Chou (LB p. 154): pode substituir a Agilidade
    // pelo dobro do nível do Baika Ninpou no cálculo do deslocamento,
    // caso não esteja sob efeito do aumento de tamanho do Baika no
    // Jutsu. A substituição vale antes do bônus do Hachimon (que
    // dobra a Agilidade efetiva para o deslocamento).
    // O nível do Baika Ninpou vive no item jutsu/hijutsu "Baika Ninpou"
    // criado à mão (poder de clã, sem compêndio — padrão Juuken).
    // v3.49.0 (Onda 40): efeitoRestritoId manda; nome legado sem id.
    const itemBaikaNinpou = itensAtor.find((i) => (i.type === "jutsu" || i.type === "hijutsu")
      && ((i.system?.efeitoRestritoId ?? "") === "baikaNinpou"
        || (!(i.system?.efeitoRestritoId ?? "") && normNome(i.name) === "baika ninpou")));
    const nivelBaikaNinpou = inteiro(itemBaikaNinpou?.system?.nivel
      ?? itemBaikaNinpou?.system?.nivelComprado, 0, 10);
    // Aceleração-Vapor 2 (GAS p.104-105): +3 Agi p/ deslocamento.
    const bonusAgiVapor = Math.max(0, inteiro(
      this.parent?.flags?.["shinobi-no-sho"]?.aceleracaoVaporAtivo?.bonusAgi, 0, 9));
    const agiBase = ((modoChouAtivo && !baikaAtivo) ? 2 * nivelBaikaNinpou : at("agi"))
      + bonusAgiVapor
      // R36: Agi+2 do Modo/Kurama no deslocamento (H1 pp.25,52).
      + bonusAgiModoJin;
    const condicaoAcelerado = statusesCondicao.has("sns-acelerado")
      || statusesCondicao.has("sns-superAcelerado") || senninka.acelerado
      // R36: acelerado do Manto/Modo/Kurama (H1 pp.24-25,52) vale
      // como a condicao no deslocamento (dobra a Agi, LB p.205);
      // Corpulencia segue negando o beneficio abaixo.
      || aceleradoModoJin;
    // R13 — Corpulência (LB pp.150-151): "caso use alguma aptidão
    // ou poder que lhe conceda a condição Acelerado, você não
    // recebe os benefícios da condição" — sem dobrar Agi no
    // deslocamento, sem bônus de iniciativa e sem o +10 do
    // Velocista acelerado. Bônus de Agi do portão não é benefício
    // da condição: fica, sem dobrar. Condição segue marcada.
    const aceleradoBeneficio = !corpulencia
      && (!!portaoAberto || condicaoAcelerado);
    // LB p. 205: condição sozinha também dobra a Agi do deslocamento.
    const agiDeslocamento = aceleradoBeneficio
      ? (agiBase + (portaoAberto?.agi ?? 0)) * 2
      : agiBase + (portaoAberto?.agi ?? 0);
    const bonusIniciativaHachimon = portaoAberto ? (portaoAberto.condicao === "superAcelerado" ? 4 : 2) : 0;
    // v2.63.2 — Acelerado/Super Acelerado da CONDIÇÃO (toggle do HUD,
    // Token HUD) também entra na iniciativa (+2/+4, LB p. 205);
    // antes só o modo Hachimon somava e o toggle manual não fazia
    // nada no número. max() com o Hachimon: ele já marca a condição,
    // somar dobraria. Surdo −3 idem (condição promete, número cumpre).
    const bonusIniciativaCondicao = statusesCondicao.has("sns-superAcelerado") ? 4
      : (statusesCondicao.has("sns-acelerado") || modos.armaduraDeRaios
        // R36: acelerado de modo Bijuu +2 na iniciativa (LB p.205).
        || aceleradoModoJin) ? 2 : 0;
    const bonusIniciativaAcelerado = corpulencia ? 0
      : Math.max(bonusIniciativaHachimon, bonusIniciativaCondicao);
    const penalidadeIniciativaSurdo = statusesCondicao.has("sns-surdo") ? -3 : 0;
    // R16 Shikakyu no Jutsu (LB p.165): +2 iniciativa com a
    // técnica contínua ativa — mesmo AE próprio da forma
    // desarmada (documents R15); AE alheio/forjado não soma.
    const bonusIniciativaShikakyu = [...iteravelDe(this.parent?.effects)]
      .some((e) => {
        const ep = e?.flags?.["shinobi-no-sho"]?.efeitoPoder;
        return e?.disabled !== true
          && ep?.efeitoId === "shikakyuNoJutsu"
          && (!ep?.origem?.actorId
            || ep.origem.actorId === this.parent?.id);
      }) ? 2 : 0;
    const prontidaoIniciativa = this.pericias?.prontidao?.valor ?? 0;
    // v2.22.0 — Deslocamento com o modificador de tamanho (LB p. 272;
    // o modificador não pode reduzir a movimentação a menos de 1 m) e
    // sem a penalidade da Resiliência quando o Modo Chou está ativo
    // (LB p. 154: "deixa de sofrer as penalidades da Resiliência").
    // v2.78.0 — Velocista (LB p. 58–60) entra no deslocamento
    // derivado (antes bonusAptidoes calculava e ninguém lia — o
    // número exibido não mudava): sem armadura/armadura leve
    // dobra a Agilidade; acelerado/super acelerado +10 m em vez
    // disso; armadura pesada vestida anula.
    const armadurasVestidas = itensAtor.filter((i) => i?.type === "equipamento" && ligado(i.system?.vestida)
      && ((typeof i.system?.tipo === "string" && i.system.tipo.toLowerCase() === "armadura")
        || (typeof i.system?.categoria === "string" && i.system.categoria.toLowerCase().startsWith("armadura"))));
    // v3.59.0 (Onda 50): id manda via ehArmaduraPesada — categoria-
    // texto "pesada" não vence id de armadura leve (LB p. 135–136).
    // Onda 103: QUALQUER pesada vestida anula o Velocista — a leve
    // primeira na lista não escondia a pesada segunda.
    const armaduraPesada = armadurasVestidas.some((i) => ehArmaduraPesada(i));
    const deslocamentoBase = deslocamentoComVelocista({
      agi: temAptidaoId(itensAtor, "velocista") && condicaoAcelerado
        && !portaoAberto && !corpulencia
        ? agiBase : agiDeslocamento,
      velocista: temAptidaoId(itensAtor, "velocista"),
      acelerado: aceleradoBeneficio,
      armaduraPesada
    });
    const deslocamentoSemCondicao = Math.max(1, deslocamentoBase + (tamEfetivo.deslocamento ?? 0) + (resiliencia && !modoChouAtivo ? -5 : 0) + (modos.armaduraDeRaios ? nivelRaios * 5 : 0)
      // R38: asas/cauda do Juuinka Ni +3m (H1 p.57), antes das
      // condicoes (Lento/Impedido por ultimo, como os demais).
      + deslocamentoSeloJuuinka);
    // v3.77.317 — Compartimento excedente (LB p. 127): -3 m por
    // excedente no deslocamento derivado (piso 10 m por esta
    // regra), antes das condições; a precisão entra nos acessores
    // de rolagem (documents.mjs). Conta única: resumoCompartimentos.
    const compartimentos = resumoCompartimentos(itensAtor, { forca: at("for") });
    // Carga em kg (LB p. 33): capacidade pela Força efetiva (com
    // Controle de Caloria); excesso é informação, sem penalidade.
    const carga = resumoCargaKg(itensAtor, atEfetivo("for"), tamInfo.baseId);
    const deslocamentoComCarga = deslocamentoComExcedente(
      deslocamentoSemCondicao,
      compartimentos.penalidadeAtiva ? compartimentos.excedente : 0);
    // v3.14.0 — Lento metade / Impedido não se desloca (LB p. 278):
    // informação derivada (o token continua manual); 0 é 0, sem piso 1.
    // Decisão Ricardo (lote A): Lento/Impedido reduz DEPOIS de
    // todas as somas — Trabalho Duro +5 entra antes da redução.
    // Auditoria v358 lote B — Domínio do Vento (LB p. 73): a flag
    // sustentada enfim é lida aqui (antes ninguém lia); quem está
    // sob os ventos carrega a flag, Lento/Impedido por último.
    const fatorVento = this.parent?.flags?.["shinobi-no-sho"]
      ?.dominioVentoSustentado?.deslocamentoFator === 0.5 ? 0.5 : 1;
    // GAS p.49 — Deslocamento a Vácuo: bônus do AE (buffLB) soma
    // antes de Lento/Impedido (decisão: condições por último).
    const bonusVacuo = (() => { // bônus maior + penalidade menor (Pó de Ouro -10m)
      const vals = [...iteravelDe(this.parent?.effects)]
        .map((e) => e?.disabled === true ? 0
          : Number(e?.flags?.["shinobi-no-sho"]?.buffLB?.bonusDeslocamento) || 0);
      return Math.max(0, ...vals) + Math.min(0, ...vals); })();
    // R7 — Imergir Nv4 metade do deslocamento (LB p.104): o fator
    // do buffLB ativo entra no DERIVADO (ficha/HUD/clique leem o
    // mesmo número; documents não halva de novo). Só o fator
    // fechado 0.5 de AE ativo vale (flag forjada não cunha).
    const fatorBuff = [...iteravelDe(this.parent?.effects)].some((e) =>
      e?.disabled !== true
      && e?.flags?.["shinobi-no-sho"]?.buffLB?.ativa === true
      && e?.flags?.["shinobi-no-sho"]?.buffLB?.deslocamentoFator === 0.5)
      ? 0.5 : 1;
    // R30 — exausto de chakra 0 esta lento (LB pp.260,277-278):
    // o status derivado entra so nesta conta (condicoesDeslocamento
    // segue so AE vigente, p/ marionete/sem-chakra nao herdar).
    const statusesDeslocamento = exaustoChakraZero
      && !statusesCondicao.has("sns-exausto")
      ? [...statusesCondicao, "sns-exausto"] : [...statusesCondicao];
    const baseDeslocamentoCondicao = (deslocamentoComCarga
      + bonusVacuo
      + (trabalhoSeletor === "deslocamento" ? 5 : 0)) * fatorBuff;
    const deslocamentoCondicao = deslocamentoComCondicoes(
      baseDeslocamentoCondicao, statusesDeslocamento, { fatorVento });
    if (fatorBuff === 0.5)
      deslocamentoCondicao.nota = [deslocamentoCondicao.nota,
        "Imergir Nv4: metade do deslocamento no meio (LB p. 104)"]
        .filter(Boolean).join("; ");
    const deslocamento = deslocamentoCondicao.valor;
    this.derivados = {
      bijuuSolta,
      // Onda 2: planoBijuuSolta consumido — NC/tamanho/forma/
      // recursos infinitos/pericia integral (H1 p.23); atributos
      // por Bijuu nao constam (mestre distribui).
      bijuuSoltaInfo: bijuuSolta
        ? planoBijuuSolta(this.parent?.flags?.["shinobi-no-sho"]?.bijuuId)
        : null,
      senninka: { nivel: nivelSenninka, ...senninka },
      pontosVisao: { atual: inteiro(this.recursosEspeciais?.visao?.value, 0, 10),
        max: this.recursosEspeciais?.visao?.max ?? 0,
        eterno: recAuto.visaoEterno === true,
        ofuscado: planoGastoVisao({ atual: inteiro(this.recursosEspeciais?.visao?.value, 0, 10),
          custo: 0, eterno: recAuto.visaoEterno === true,
          // R19: piso pós-descanso (LB p.184) também no display.
          pisoOfuscado: this.parent?.flags?.["shinobi-no-sho"]
            ?.ofuscadoPermanenteVisao }).ofuscado },
      deslocamento,
      compartimentos,
      carga,
      controleCaloria: { nivel: nivelCaloria, bonusForca: bonusForcaCaloria,
        modoChou: modoChouAtivo },
      deslocamentoNota: deslocamentoCondicao.nota,
      // v2.59.0 — Diligente (+3) entra no bônus derivado: tracker,
      // HUD e ficha leem o mesmo número (identidade por aptidaoId).
      // R36: componente Agilidade inclui o Agi+2 do Modo/Kurama
      // (iniciativa = Agilidade + Prontidao, LB p.253).
      iniciativaBonus: at("agi") + bonusAgiModoJin
        + prontidaoIniciativa + bonusIniciativaAcelerado
        + penalidadeIniciativaSurdo + bonusIniciativaShikakyu
        + (temAptidaoId(itensAtor, "diligente") ? 3 : 0),
      // v2.63.2 — composição p/ subclasses corrigirem o delta quando
      // zeram/recalculam perícias (iniciativa fantasma +3).
      iniciativaProntidaoUsada: prontidaoIniciativa,
      iniciativaComposicao: { agilidade: at("agi") + bonusAgiModoJin,
        prontidao: prontidaoIniciativa,
        acelerado: bonusIniciativaAcelerado, surdo: penalidadeIniciativaSurdo,
        shikakyu: bonusIniciativaShikakyu,
        bonusAgilidadeModoJinchuuriki: bonusAgiModoJin,
        diligente: temAptidaoId(itensAtor, "diligente") ? 3 : 0 },
      // R36: resumo do modo p/ ficha/HUD sem recalcular a regra.
      modoJinchuuriki: { modo: beneficiosModoJin.modo ?? "",
        bonusAgilidade: bonusAgiModoJin,
        acelerado: aceleradoModoJin },
      // R38: resumo do selo p/ ficha/HUD sem recalcular a regra
      // (asas/cauda como arma natural seguem no card do Ni).
      juuinkaSelo: seloCeuJuuinka ? { selo: "ceu",
          vooNivel: seloCeuJuuinka.vooNivel,
          alturaVooMetros: seloCeuJuuinka.alturaVooMetros,
          deslocamentoExtraMetros:
            seloCeuJuuinka.deslocamentoExtraMetros,
          saltoExtraMetros: seloCeuJuuinka.saltoExtraMetros ?? 0,
          consideradoAlado: false }
        : seloTerraJuuinka ? { selo: "terra",
          precisaoAgilidade: seloTerraJuuinka.precisaoAgilidade,
          deslocamentoExtraMetros:
            seloTerraJuuinka.deslocamentoExtraMetros }
        : null,
      // Asas do Ceu: Voo 2 ate 2m (H1 p.57); invocacao
      // sobrescreve com o Voo da especie no prepare dela.
      voo: seloCeuJuuinka ? { nivel: seloCeuJuuinka.vooNivel,
        altura: seloCeuJuuinka.alturaVooMetros } : null,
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
      // Onda 103: as 11 ações Yin/Yang eram calculadas e descartadas
      // — ficha/HUD leem derivados.acoesSociais e mostravam 0.
      acoesSociais,
      condicoesDeslocamento: [...statusesCondicao],
      baseDeslocamentoCondicao,
      lentoExaustoChakraZero: exaustoChakraZero,
      alcanceCC,
      // v2.22.0 — Regra de tamanho (LB p. 271–272): tamanho base da
      // ficha, tamanho efetivo (com transformações) e os ajustes da
      // tabela, para a ficha e o HUD lerem sem recalcular. `temporario`
      // é { origem, tamanhoId } ou null; `forcaVigorPermanente` vale
      // para Vitalidade/pré-requisitos; `forcaVigorDano` vale para o
      // dano (o livro exclui explicitamente só o CC, LB p. 251).
      tamanho: {
        baseId: tamInfo.baseId, baseNome: tamBase.nome,
        efetivoId: tamInfo.efetivoId, efetivoNome: tamEfetivo.nome,
        temporario: tamInfo.temporario,
        forcaVigorPermanente, forcaVigorDano, bonusDestrezaYamata,
        bunbunAtivo, modoChouAtivo,
        ajustes: {
          forcaVigor: tamEfetivo.forcaVigor ?? 0,
          alcanceCC: tamEfetivo.alcanceCC ?? 1,
          furtividade: tamEfetivo.furtividade ?? 0,
          intimidar: tamEfetivo.intimidar ?? 0,
          deslocamento: tamEfetivo.deslocamento ?? 0
        }
      },
      // v1.9.0 — Configurações: ações sociais Yin/Yang (quando o
      // toggle está ligado), recursos especiais ativados sozinhos
      // v2.26.2 — AlcanceArmaCC saiu com a aba Configurações: o
      // alcance corpo a corpo é derivado das regras de arma/tamanho
      // (v2.26.0); o campo manual não tinha nenhum leitor além do
      // próprio input da aba.
      ppPorNC,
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
      vitalidadeMax: ligado(this.kugutsu?.receptaculo?.completa) ? 2 * (this.pericias?.mecanismos?.valor ?? 0) : 0,
      ativa: ligado(this.kugutsu?.receptaculo?.parcial) || ligado(this.kugutsu?.receptaculo?.completa)
    };
  }
}

/**
 * NPC/PdM — mesmo schema do shinobi + modo de apresentação por ator
 * (v3.17.0, LB p. 280–281): completo (ficha de PJ), simplificado
 * (sem distribuir perícias; teste usa o atributo) ou capanga (marca
 * + ajustes exibidos; o motor não impõe). Ator antigo nasce completo.
 */
export class NpcData extends ShinobiData {
  static defineSchema() {
    const schema = super.defineSchema();
    // v3.77.357: descrição do compêndio (9 Bijuu soltas são NPC) —
    // fora do schema, era descartada ao arrastar (idem invocação).
    schema.descricao = new fields.HTMLField({ required: true, blank: true, initial: "" });
    schema.pdm = new fields.SchemaField({
      modo: new fields.StringField({ required: true, initial: "completo",
        choices: ["completo", "simplificado", "capanga"] }),
      estilo: new fields.StringField({ required: true, blank: true, initial: "" }),
      // Frente 3 R35 — capanga Parceiro (LB p.281) sai das flags
      // p/ o schema. Tri-estado: null = nao declarado (a leitura
      // das 3 fontes da consolidacao R31 segue valendo — flag da
      // ficha/macro declara); false explicito manda. initial
      // false/0 mascararia a declaracao legada em flags.
      parceiro: new fields.BooleanField({ required: true,
        nullable: true, initial: null }),
      vitalidadeDeclarada: new fields.NumberField({ required: true,
        nullable: true, initial: null, integer: true, min: 2, max: 999 }),
      falhaExplicita: new fields.BooleanField({ required: true,
        nullable: true, initial: null })
    });
    return schema;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    // Onda 235 — container da subclasse idem super (Map/Set/Date
    // não fica no dado com os campos inacessíveis).
    if (this.pdm !== undefined && !objetoCru(this.pdm)) this.pdm = {};
  }
}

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
    // v2.84.3 — descrição da espécie (compêndio): antes `biografia`,
    // fora do schema desde a v2.40.3 e descartada ao arrastar.
    schema.descricao = new fields.HTMLField({ required: true, blank: true, initial: "" });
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
    // Onda 235 — container da subclasse idem super.
    if (this.kuchiyose !== undefined && !objetoCru(this.kuchiyose))
      this.kuchiyose = {};
    // Onda 103: mesmo NC saneado do super (maxAtributo = ncInteiro).
    const nc = Math.min(TETOS_NUMERICOS.nivelCampanha,
      Math.max(1, maxAtributo(this.nivel ?? 4)));
    const especie = especiePorId(this.kuchiyose?.especie ?? "");
    // Vitalidade pela metade (LB p. 226–227); desenhos: fixa 1 (H2 p. 27–28).
    // v2.22.0 — Regra de tamanho (LB p. 272): o bônus de Vigor do
    // tamanho PERMANENTE da invocação vale para a Vitalidade (o livro
    // cita a Kuchiyose como o exemplo de aumento permanente).
    const vigEfetivoInvocacao = inteiroCru(this.atributos?.vig?.valor, 0, TETOS_NUMERICOS.atributo)
      + (this.derivados.tamanho?.forcaVigorPermanente ?? 0);
    this.recursos.vitalidade.max = vitalidadeMaximaInvocacao(vigEfetivoInvocacao, nc, especie);
    // Sem chakra (desenhos — H2 p. 27–28): o máximo vira 0.
    if (especie?.semChakra) this.recursos.chakra.max = 0;
    this.derivados.exaustoChakraZero = this.recursos.chakra.max > 0
      && inteiroCru(this.recursos.chakra.value, -99, TETOS_NUMERICOS.recurso) <= 0;
    // R30 — sem chakra proprio nao fica exausto/lento derivado:
    // o super ja halvou o deslocamento; recomputa so com AE.
    if (especie?.semChakra && this.derivados.lentoExaustoChakraZero) {
      const semDerivado = deslocamentoComCondicoes(
        this.derivados.baseDeslocamentoCondicao ?? 0,
        this.derivados.condicoesDeslocamento ?? [],
        { fatorVento: this.parent?.flags?.["shinobi-no-sho"]
          ?.dominioVentoSustentado?.deslocamentoFator === 0.5 ? 0.5 : 1 });
      this.derivados.deslocamento = semDerivado.valor;
      this.derivados.deslocamentoNota = semDerivado.nota;
      this.derivados.lentoExaustoChakraZero = false;
    }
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
    // Onda 124: breakdown acompanha o total 0 (gastos do super vazavam).
    this.derivados.pontosGastos.pericias = 0;
    this.derivados.pontosGastos.sociais = 0;
    // v3.17.0 — NC<4: sem pontos nem aptidões (LB p. 225–226); a
    // tabela do NC 4 não vaza para a criatura que não distribui.
    this.derivados.invocacaoSemPontos = nc < 4;
    if (nc < 4) {
      this.derivados.pontosTotais = { ...this.derivados.pontosTotais,
        atributos: 0, pericias: 0, poderes: 0, atributoMinimo: 0 };
      this.derivados.pontosRestantes = { atributos: 0, pericias: 0, sociais: 0 };
      this.derivados.pontosGastos = { atributos: 0, pericias: 0, sociais: 0 };
      this.derivados.atributoMinimo = 0;
    }
    // Perícias da espécie valem o nível do atributo (e Outro manual);
    // as demais são 0 (LB p. 226). Judô (só planilha)
    // vale o nível de Agilidade, como as demais da espécie.
    const listaEspecie = new Set([...(especie?.pericias ?? []), "judo"]);
    for (const p of PERICIAS) {
      const per = this.pericias?.[p.id];
      if (!per) continue;
      const attrVal = inteiroCru(this.atributos?.[p.atributo]?.valor, 0, TETOS_NUMERICOS.atributo);
      // v2.22.0 — O loop do `super` já somou o modificador de
      // Furtividade do tamanho; aqui ele seria zerado — reaplicar.
      per.valor = listaEspecie.has(p.id) ? attrVal
        + inteiroCru(per.outro, -9, 9, 0)
        + (p.id === "furtividade" ? (this.derivados.tamanho?.ajustes?.furtividade ?? 0) : 0) : 0;
      // v2.41.0 bloco 3 — Perito da invocação (espécies listam
      // Perito entre as aptidões possíveis): o +2 vale na precisão
      // da perícia da espécie; fora da espécie a perícia é 0 e o
      // bônus não a ressuscita (LB p. 226).
      if (!listaEspecie.has(p.id)) per.peritoBonus = 0;
      per.precisao = per.valor + (per.peritoBonus ?? 0);
    }
    // v2.63.2 — perícias recalculadas acima: iniciativa acompanha a
    // Prontidão exibida (sem o +3 fantasma da fórmula do shinobi).
    this.derivados.iniciativaBonus += (this.pericias?.prontidao?.valor ?? 0)
      - (this.derivados.iniciativaProntidaoUsada ?? 0);
    this.derivados.iniciativaProntidaoUsada = this.pericias?.prontidao?.valor ?? 0;
    // Onda 103: breakdown acompanha o total (composição stale).
    if (this.derivados.iniciativaComposicao)
      this.derivados.iniciativaComposicao.prontidao = this.pericias?.prontidao?.valor ?? 0;
    zerarBreakdownSemSociais(this);
    // Dano corpo-a-corpo da invocação (LB p. 227) e validação de tamanho.
    // v2.22.0 — O dano usa a Força efetiva (com o bônus permanente de
    // tamanho); o bônus de Força do tamanho vale para o dano (o livro
    // exclui explicitamente só o CC, LB p. 251).
    const forEfetivoInvocacao = inteiroCru(this.atributos?.for?.valor, 0, TETOS_NUMERICOS.atributo)
      + (this.derivados.tamanho?.forcaVigorPermanente ?? 0);
    this.derivados.danoCorpoACorpo = danoCorpoACorpoInvocacao(forEfetivoInvocacao, false);
    this.derivados.especie = especie;
    this.derivados.validacaoTamanho = validarTamanhoInvocacao(nc, this.tamanho ?? "Médio", especie);
    // v2.9.0 — Voo (LB p. 53; Combate Aéreo, LB p. 270–271): perícia
    // especial, nível = Agilidade; voa 1 m de altura por nível (fora
    // de combate +10 m); levantar voo/mover no ar conta como
    // deslocamento; em combate, recebe a condição "alada". Só vale
    // para espécies com a perícia Voo na lista.
    const agi = inteiroCru(this.atributos?.agi?.valor, 0, TETOS_NUMERICOS.atributo);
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
    // v2.84.3 — descrição da marionete (compêndio), idem invocação.
    schema.descricao = new fields.HTMLField({ required: true, blank: true, initial: "" });
    schema.marionete = new fields.SchemaField({
      /** Vínculo marionetista–marionete. */
      marionetistaId: new fields.StringField({ required: true, blank: true, initial: "" }),
      marionetistaNome: new fields.StringField({ required: true, blank: true, initial: "" }),
      /** Tamanho (H2 p. 89–91): Pequena, Média ou Grande. */
      tamanho: new fields.StringField({ required: true, blank: false, initial: "Média", choices: TAMANHOS_MARIONETE }),
      /** Valores do marionetista na criação (H2 p. 85–91). */
      mecanismos: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo }),
      prestidigitacao: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo }),
      espirito: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo }),
      /** Absorção atual (máx. derivado = 5 × Mecanismos ± ajuste). */
      absorcaoAtual: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.recurso }),
      /** Fios de chakra conectados (ação parcial + 1 chakra — H2 p. 85). */
      conectada: new fields.BooleanField({ required: true, initial: false }),
      /** Conjunto das 100 marionetes do Akahigi (H2 p. 97–98). */
      conjuntoAkahigi: new fields.BooleanField({ required: true, initial: false }),
      /** Dispositivos instalados: [{id, slot, cargas, robusto}]. */
      dispositivos: new fields.ArrayField(campoDispositivo(), { required: true, initial: [] }),
      /** Parâmetros da planilha, aba KUGUTSU. */
      parametros: new fields.SchemaField({
        compartimentos: new fields.NumberField({ required: true, integer: true, initial: 3, min: 0, max: TETOS_NUMERICOS.compartimentos }),
        armazem: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.compartimentos }),
        armadura: new fields.BooleanField({ required: true, initial: false }),
        durezaEscudoChakra: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo }),
        difFacasOcultas: new fields.NumberField({ required: true, integer: true, initial: 9, min: 0, max: TETOS_NUMERICOS.atributo }),
        coneLancaChamas: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0, max: TETOS_NUMERICOS.atributo }),
        durezaParede: new fields.NumberField({ required: true, integer: true, initial: 2, min: 0, max: TETOS_NUMERICOS.atributo }),
        difEstrangular: new fields.NumberField({ required: true, integer: true, initial: 8, min: 0, max: TETOS_NUMERICOS.atributo }),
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
    // Onda 235 — container da subclasse idem super: marionete/
    // parametros Map/Set/Date viram {} e dispositivos Map vira []
    // (Set preserva as entradas como array, onda 170).
    if (this.marionete !== undefined) {
      this.marionete = editavel(this.marionete,
        ["parametros", "dispositivos"]) ?? {};
      if (this.marionete.parametros !== undefined
        && !objetoCru(this.marionete.parametros))
        this.marionete.parametros = {};
      const dispositivos = this.marionete.dispositivos;
      if (dispositivos !== undefined && !Array.isArray(dispositivos))
        this.marionete.dispositivos =
          dispositivos instanceof Set ? [...dispositivos] : [];
    }
    const m = this.marionete ?? {};
    const inteiroM = (v) => inteiroCru(v, 0, TETOS_NUMERICOS.atributo);
    const mec = inteiroM(m.mecanismos);
    const pres = inteiroM(m.prestidigitacao);
    const esp = inteiroM(m.espirito);
    // Onda 170: Set de dispositivos (macro/import) não some — a
    // validação já aceitava iterável; id com espaço casa como lá
    // (textoTrim), senão validava armadura sem ligar a dureza.
    const dispositivos = Array.isArray(m.dispositivos)
      || m.dispositivos instanceof Set ? [...m.dispositivos] : [];
    const idDispositivo = (d) => (typeof d?.id === "string" ? d.id.trim() : "");
    // Onda 124: "false" (string) não é armadura nem conjunto.
    const temArmadura = dispositivos.some((d) => idDispositivo(d) === "armadura")
      || m.parametros?.armadura === true || m.parametros?.armadura === "true";
    const conjunto = m.conjuntoAkahigi === true || m.conjuntoAkahigi === "true";
    // A marionete não tem Vitalidade nem Chakra próprios (H2 p. 89).
    this.recursos.vitalidade.max = 0;
    this.recursos.chakra.max = 0;
    this.derivados.exaustoChakraZero = false;
    // Pontos: a marionete não distribui pontos (H2 p. 90).
    this.derivados.pontosTotais = { ...this.derivados.pontosTotais, atributos: 0, pericias: 0, poderes: 0, sociais: 0, atributoMinimo: 0 };
    this.derivados.pontosSociaisTotais = 0;
    this.derivados.pontosRestantes.atributos = 0;
    this.derivados.pontosRestantes.pericias = 0;
    this.derivados.pontosRestantes.sociais = 0;
    // Onda 103: breakdown zerado por inteiro (gastos/mínimo do super
    // vazavam p/ uma ficha que não distribui pontos).
    this.derivados.pontosGastos = { atributos: 0, pericias: 0, sociais: 0 };
    this.derivados.atributoMinimo = 0;
    // Perícias da marionete: 0 — os testes usam a Prestidigitação
    // do marionetista (H2 p. 86). O Perito dela não cria precisão
    // própria (v2.41.0 bloco 3).
    for (const p of PERICIAS) {
      const per = this.pericias?.[p.id];
      if (!per) continue;
      per.valor = 0;
      per.peritoBonus = 0;
      per.precisao = 0;
    }
    zerarBreakdownSemSociais(this);
    // Onda 145: tamanho canônico único (Pequena/Média/Grande) p/
    // absorção, armazém, validação e tabela — "pequena"/"Enorme"
    // divergiam entre baseNome e os demais derivados.
    const tamIdBruto = tamanhoIdPorNome(m.tamanho ?? "Média");
    const tamIdMarionete = ["pequeno", "medio", "grande"].includes(tamIdBruto)
      ? tamIdBruto : "medio";
    const tamanhoMarionete = tamIdMarionete === "pequeno" ? "Pequena"
      : tamIdMarionete === "grande" ? "Grande" : "Média";
    const absorcaoMax = absorcaoMarionete(mec, tamanhoMarionete, conjunto);
    const armazem = dispositivos.some((d) => idDispositivo(d) === "armazem");
    // v2.22.0 — O tamanho da marionete (Pequena/Média/Grande, H2
    // p. 89) afeta os mesmos valores da tabela (LB p. 272): alcance CC
    // e deslocamento (o resto — Força/Vigor, Furtividade, Intimidar —
    // vive em `derivados.tamanho.ajustes`). O `super` usou
    // system.tamanho (sempre "Médio" na marionete); o tamanho efetivo
    // aqui é o da marionete.
    const tamMarionete = tamanhoPorId(tamIdMarionete) ?? tamanhoPorId("medio");
    this.derivados.tamanho = {
      baseId: tamMarionete.id, baseNome: tamMarionete.nome,
      efetivoId: tamMarionete.id, efetivoNome: tamMarionete.nome,
      temporario: null,
      forcaVigorPermanente: tamMarionete.forcaVigor ?? 0, forcaVigorDano: tamMarionete.forcaVigor ?? 0,
      bonusDestrezaYamata: 0, bunbunAtivo: false, modoChouAtivo: false,
      ajustes: { forcaVigor: tamMarionete.forcaVigor ?? 0, alcanceCC: tamMarionete.alcanceCC ?? 1, furtividade: tamMarionete.furtividade ?? 0, intimidar: tamMarionete.intimidar ?? 0, deslocamento: tamMarionete.deslocamento ?? 0 }
    };
    this.derivados.alcanceCC = tamMarionete.alcanceCC ?? 1;
    const deslocamentoMarioneteTamanho = Math.max(1, deslocamentoMarionete(pres) + (tamMarionete.deslocamento ?? 0));
    const absorcaoAtualCrua = inteiroCru(m.absorcaoAtual, 0, TETOS_NUMERICOS.recurso);
    // Onda 170: dureza dela também no derivado geral — o dano lê
    // derivados.durezaCorpo.valor (durezaCorpoEfetiva) e lia 0,
    // ignorando a dureza 1/2/3 da marionete (H2 p. 89, 92).
    const durezaMarionete = durezaCorpoMarionete(temArmadura, mec);
    this.derivados.durezaCorpo = { valor: durezaMarionete,
      fontes: [{ nome: "Marionete", valor: durezaMarionete }] };
    this.derivados.marionete = {
      absorcaoMax,
      absorcaoAtual: Math.min(absorcaoAtualCrua, absorcaoMax),
      inutilizavel: absorcaoAtualCrua <= 0,
      durezaCorpo: durezaMarionete,
      alcanceControle: alcanceControleKugutsu(esp, temArmadura),
      alcanceAtaque: alcanceAtaqueDistanciaKugutsu(esp),
      deslocamento: deslocamentoMarioneteTamanho,
      alcanceCC: tamMarionete.alcanceCC ?? 1,
      danoBase: danoBaseMarionete(mec, 0),
      temArmadura,
      compartimentosArmazem: armazem ? (tamanhoMarionete === "Pequena" ? 3 : tamanhoMarionete === "Grande" ? 9 : 6) : 0,
      durezaEscudoChakra: mec,
      durezaParede: 2 + mec,
      difFacasOcultas: 9 + mec,
      difEstrangular: 8 + mec,
      coneLancaChamas: mec,
      validacaoDispositivos: validarDispositivosMarionete(tamanhoMarionete, dispositivos)
    };
    // v2.22.0 — O deslocamento da ficha (resumo de Combate) é o da
    // marionete, com o modificador de tamanho (LB p. 272).
    // Onda 103: Lento/Impedido valem p/ ela também (a nota do super
    // ficava stale sobre o número sobrescrito).
    const deslocCond = deslocamentoComCondicoes(deslocamentoMarioneteTamanho,
      this.derivados.condicoesDeslocamento ?? [],
      { fatorVento: this.parent?.flags?.["shinobi-no-sho"]
        ?.dominioVentoSustentado?.deslocamentoFator === 0.5 ? 0.5 : 1 });
    this.derivados.deslocamento = deslocCond.valor;
    this.derivados.deslocamentoNota = deslocCond.nota;
    // v2.63.2 — perícias zeradas acima: iniciativa sem Prontidão
    // fantasma (marionete mostrava Prontidão 0 e iniciativa +3).
    this.derivados.iniciativaBonus += (this.pericias?.prontidao?.valor ?? 0)
      - (this.derivados.iniciativaProntidaoUsada ?? 0);
    this.derivados.iniciativaProntidaoUsada = this.pericias?.prontidao?.valor ?? 0;
    if (this.derivados.iniciativaComposicao)
      this.derivados.iniciativaComposicao.prontidao = this.pericias?.prontidao?.valor ?? 0;
  }
}
