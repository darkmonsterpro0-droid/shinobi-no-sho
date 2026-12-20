/**
 * item-subtipo.mjs — Subtipo de item resolvido dos campos existentes
 * ---------------------------------------------------------------------------
 * v2.41.0 (bloco 1) — Fichas próprias por tipo de item, desenho em
 * desenho-fichas-item-v2410.md: os 4 tipos de documento Item
 * (jutsu/equipamento/talento/hijutsu) NÃO mudam — nenhuma migração de
 * mundo, nenhum pack regenerado. O subtipo (arma, armadura, aptidão,
 * poder, hijutsu-container…) é resolvido dos campos que já existem
 * (tipo/categoria/classe + ids de catálogo) e escolhe a part do corpo
 * da ficha (templates/item/<subtipo>.hbs).
 *
 * Este módulo é puro (sem globais do Foundry) para o teste varrer os
 * 318 itens do compêndio e garantir que nenhum cai em "genérico" sem
 * motivo. Item antigo criado à mão sem vínculo reconhecível cai em
 * genérico (equipamento) / jutsu básico (jutsu sem catálogo) /
 * aptidão (talento) — sem perda de dado: os campos continuam no item,
 * só a ficha mostra o conjunto mínimo até o vínculo existir.
 * ---------------------------------------------------------------------------
 */

// Onda 91 — campo forjado não-string não lança nem vira id.
// Onda 93 — sem acento: "Municao"/"Aptidão Restrita" digitados à
// mão resolvem o mesmo subtipo que a forma do livro.
const norm = (v) => typeof v === "string"
  ? v.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
const temId = (v) => typeof v === "string" && !!v.trim();
// Onda 144 — equipamentoId/snsId de catálogo sem tipo/categoria
// (importado/legado) caía em genérico e perdia vestida/dano da
// ficha própria. Conjuntos fechados dos catálogos em config.mjs
// (ARMADURAS_LB + ARMADURA_BATALHA_SAMURAI + EQUIPAMENTOS_ESPECIAIS),
// normalizados sem hífen/caixa (slug do pack × camelCase).
const idEquipNorm = (v) => norm(v).replace(/[^a-z0-9]/g, "");
const EQUIP_ARMADURA = new Set(["roupacomum", "manopla", "coleteninja",
  "coleteninjaresistente", "armadurabatalha", "armaduradebatalha",
  "armadurabatalhareforcada", "armaduradebatalhareforcada",
  "armadurabatalhasamurai", "armaduradebatalhasamurai", "armaduraavapor"]);
const EQUIP_ARMA = new Set(["sopradordebolhas", "bastaodeyagura"]);
const MUNICAO_TABELA = new Set(["flechas", "virotes"]);

/** Onda 73 — SUBTIPOS_ITEM saiu: sem uso no sistema/testes
 * (subtipo resolvido é string de resolverSubtipoItem). */

/** Categorias da Tabela de Armas (LB p. 137–139). */
export const CATEGORIAS_ARMA = Object.freeze(["Leve", "Mediana", "Longa", "Pesada", "Arremesso", "Disparo", "Explosivo"]);

/**
 * Resolve o subtipo de um item (documento ou objeto {type, name, system}).
 * A ordem importa: munição antes de arma de fogo (a munição de fogo tem
 * armaFogoId), armadura antes do prefixo "arma" ("armadura" começa com
 * "arma" — mesma armadilha de secaoEquipamento em documents.mjs).
 */
export function resolverSubtipoItem(item) {
  const sys = item?.system ?? {};
  const tipo = norm(sys.tipo);
  const categoria = norm(sys.categoria);

  switch (item?.type) {
    case "equipamento": {
      // Onda 105 — prefixo, não igualdade: "Munição de fogo",
      // "Armas de Fogo" e "Armadura Pesada" digitados à mão caíam
      // em genérico/arma ("armadura" começa com "arma").
      if (categoria.startsWith("municao") || tipo.startsWith("municao")) return "municao";
      if (temId(sys.dispositivoId) || tipo.startsWith("dispositivo")) return "dispositivo";
      if (temId(sys.armaFogoId) || ["arma de fogo", "armas de fogo"].includes(tipo) || ["arma de fogo", "armas de fogo"].includes(categoria)) return "arma-fogo";
      if (temId(sys.ferramentaId) || tipo.startsWith("ferramenta")) return "ferramenta";
      // Onda 144 — id manda sem tipo/categoria: armaId da tabela
      // (flechas/virotes são munição, LB p. 139), sns.arma.* e
      // equipamento especial/armadura conhecidos.
      if (temId(sys.armaId))
        return MUNICAO_TABELA.has(norm(sys.armaId)) ? "municao" : "arma";
      const sns = norm(sys.snsId);
      // Onda 163 — "sns.arma." sem id não cunha arma.
      if (sns.startsWith("sns.arma.") && sns.length > 9)
        return MUNICAO_TABELA.has(sns.slice(9)) ? "municao" : "arma";
      const equipId = idEquipNorm(sys.equipamentoId)
        || (sns.startsWith("sns.equipamento.")
          ? idEquipNorm(sns.slice(16)) : "");
      if (EQUIP_ARMADURA.has(equipId)) return "armadura";
      if (EQUIP_ARMA.has(equipId)) return "arma";
      if (tipo.startsWith("armadura") || tipo.startsWith("traje") || categoria.startsWith("armadura")) return "armadura";
      if (tipo.startsWith("arma") || CATEGORIAS_ARMA.some((c) => norm(c) === categoria)) return "arma";
      return "generico";
    }
    case "talento": {
      // v2.50.0 — restrita é o booleano `restrita`; tipo "Restrita …"
      // só como legado de objeto ainda não migrado (pack antigo).
      // Onda 163 — palavra, não substring: "irrestrita"/"não restrita"
      // não são restrita; legado camelCase do container segue válido.
      if (sys.restrita === true || tipo === "aptidoesrestritas"
        || (/(^|[^a-z])restritas?([^a-z]|$)/.test(tipo)
          && !/(^|[^a-z])nao\s+restritas?([^a-z]|$)/.test(tipo)))
        return "aptidao-restrita";
      return "aptidao";
    }
    case "jutsu": {
      if (temId(sys.efeitoRestritoId)) return "efeito-restrito";
      if (temId(sys.poderId) && !temId(sys.efeitoId)) return "poder";
      if (temId(sys.efeitoId)) return "efeito";
      return "jutsu-basico";
    }
    case "hijutsu":
      return "hijutsu";
    default:
      return "generico";
  }
}

/**
 * Presets de criação de item à mão (diálogo de criar item ganha a
 * escolha de subtipo — desenho §3): cada preset pré-preenche
 * type + campos de subtipo para o item já nascer na ficha certa, sem
 * tipo de documento novo. `img` é o ícone genérico do núcleo por
 * família (o usuário troca clicando no ícone da ficha); nunca vazio —
 * ícone vazio/quebrado era o defeito da ficha antiga.
 */
export const PRESETS_CRIACAO_ITEM = [
  { id: "arma", rotulo: "Arma (simples/marcial/especial)", type: "equipamento",
    img: "icons/svg/sword.svg",
    system: { tipo: "Arma Simples", categoria: "Leve", classe: "Simples", quantidade: 1 } },
  { id: "arma-fogo", rotulo: "Arma de fogo", type: "equipamento",
    img: "icons/svg/target.svg",
    system: { tipo: "Arma de Fogo", categoria: "Armas de Fogo", classe: "", quantidade: 1 } },
  { id: "armadura", rotulo: "Armadura / traje", type: "equipamento",
    img: "icons/svg/shield.svg",
    system: { tipo: "Armadura", categoria: "Armadura Leve", quantidade: 1 } },
  { id: "ferramenta", rotulo: "Ferramenta / consumível", type: "equipamento",
    img: "icons/svg/item-bag.svg",
    system: { tipo: "Ferramenta Shinobi Utilitária", categoria: "Ferramentas Utilitárias", quantidade: 1 } },
  { id: "municao", rotulo: "Munição", type: "equipamento",
    img: "icons/svg/ammo.svg",
    system: { tipo: "Munição", categoria: "Munição", quantidade: 1 } },
  { id: "dispositivo", rotulo: "Dispositivo de kugutsu", type: "equipamento",
    img: "icons/svg/gear.svg",
    system: { tipo: "Dispositivo Kugutsu", categoria: "Dispositivos Kugutsu", quantidade: 1 } },
  { id: "generico", rotulo: "Item genérico / utilitário", type: "equipamento",
    img: "icons/svg/item-bag.svg",
    system: { tipo: "", categoria: "", quantidade: 1 } },
  { id: "aptidao", rotulo: "Aptidão", type: "talento",
    img: "icons/svg/book.svg",
    system: { nivel: 1 } },
  { id: "aptidao-restrita", rotulo: "Aptidão restrita (clã/hijutsu/kugutsu)", type: "talento",
    img: "icons/svg/book.svg",
    system: { restrita: true, nivel: 1 } },
  // Poder comum e efeito de poder NÃO têm preset: nascem do catálogo
  // (poderId/efeitoId) arrastando do compêndio ou pelo diálogo de
  // escolher efeitos — criar um à mão sem vínculo cairia na ficha de
  // técnica manual abaixo, que tem os mesmos campos editáveis.
  { id: "jutsu-basico", rotulo: "Técnica / jutsu básico (manual)", type: "jutsu",
    img: "icons/svg/aura.svg",
    system: { nivelComprado: 1, custoChakra: 1 } },
  { id: "hijutsu", rotulo: "Hijutsu / clã (container)", type: "hijutsu",
    img: "icons/svg/aura.svg",
    system: { tipo: "naoConsta", nivel: 1 } }
];

// Onda 91 — preset é constante compartilhada: congelado na fonte e
// cópia na saída, mutação do chamador não corrompe a próxima criação.
for (const preset of PRESETS_CRIACAO_ITEM) {
  Object.freeze(preset.system);
  Object.freeze(preset);
}
Object.freeze(PRESETS_CRIACAO_ITEM);

export function presetCriacaoItem(id) {
  const preset = PRESETS_CRIACAO_ITEM.find((p) => p.id === id);
  return preset ? { ...preset, system: { ...preset.system } } : null;
}

/**
 * Ícone de reserva por subtipo quando o item não tem img (ou tem o
 * ícone genérico de item do núcleo): a ficha nunca mostra imagem
 * quebrada. Não grava nada — é só exibição; clicar no ícone troca a
 * imagem de verdade (FilePicker).
 */
export function iconeReservaSubtipo(subtipo) {
  return presetCriacaoItem(subtipo)?.img ?? "icons/svg/item-bag.svg";
}
