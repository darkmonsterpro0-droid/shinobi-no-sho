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

const norm = (v) => (v ?? "").toString().trim().toLowerCase();

/** Subtipos com part própria em templates/item/. */
export const SUBTIPOS_ITEM = [
  "arma", "arma-fogo", "armadura", "ferramenta", "municao",
  "dispositivo", "generico", "aptidao", "aptidao-restrita",
  "poder", "efeito", "efeito-restrito", "jutsu-basico", "hijutsu"
];

/** Categorias da Tabela de Armas (LB p. 137–139). */
export const CATEGORIAS_ARMA = ["Leve", "Mediana", "Longa", "Pesada", "Arremesso", "Disparo", "Explosivo"];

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
      if (categoria === "munição" || tipo === "munição") return "municao";
      if ((sys.dispositivoId ?? "").trim() || tipo.startsWith("dispositivo")) return "dispositivo";
      if ((sys.armaFogoId ?? "").trim() || tipo === "arma de fogo" || categoria === "armas de fogo") return "arma-fogo";
      if ((sys.ferramentaId ?? "").trim() || tipo.startsWith("ferramenta")) return "ferramenta";
      if (tipo === "armadura" || tipo.startsWith("traje") || categoria.startsWith("armadura")) return "armadura";
      if (tipo.startsWith("arma") || CATEGORIAS_ARMA.some((c) => norm(c) === categoria)) return "arma";
      return "generico";
    }
    case "talento": {
      // Aptidões restritas de kugutsu/Saika Ikki são itens talento com
      // tipo "Restrita …" — ficha própria (somente leitura do catálogo
      // + estado), diferente da aptidão comum editável.
      if (tipo.startsWith("restrita")) return "aptidao-restrita";
      return "aptidao";
    }
    case "jutsu": {
      if ((sys.poderId ?? "").trim() && !(sys.efeitoId ?? "").trim()) return "poder";
      if ((sys.efeitoId ?? "").trim()) return "efeito";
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
    system: { tipo: "Combate", categoria: "Combate", nivel: 1 } },
  { id: "aptidao-restrita", rotulo: "Aptidão restrita (clã/hijutsu/kugutsu)", type: "talento",
    img: "icons/svg/book.svg",
    system: { tipo: "Restrita", categoria: "", nivel: 1 } },
  // Poder comum e efeito de poder NÃO têm preset: nascem do catálogo
  // (poderId/efeitoId) arrastando do compêndio ou pelo diálogo de
  // escolher efeitos — criar um à mão sem vínculo cairia na ficha de
  // técnica manual abaixo, que tem os mesmos campos editáveis.
  { id: "jutsu-basico", rotulo: "Técnica / jutsu básico (manual)", type: "jutsu",
    img: "icons/svg/aura.svg",
    system: { nivelUsado: 1, custoChakra: 1 } },
  { id: "hijutsu", rotulo: "Hijutsu / clã (container)", type: "hijutsu",
    img: "icons/svg/aura.svg",
    system: { tipo: "naoConsta", nivel: 1 } }
];

export function presetCriacaoItem(id) {
  return PRESETS_CRIACAO_ITEM.find((p) => p.id === id) ?? null;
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
