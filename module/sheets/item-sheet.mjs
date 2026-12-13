/**
 * sheets/item-sheet.mjs — Fichas próprias por tipo de item (Foundry v14)
 * ---------------------------------------------------------------------------
 * v2.41.0 (bloco 1) — desenho em desenho-fichas-item-v2410.md. Os 4
 * tipos de documento Item continuam os mesmos (sem migração de mundo,
 * sem regenerar packs): uma única ShinobiItemSheet registrada para os
 * 4 tipos, com PARTS por subtipo resolvido dos campos existentes
 * (module/item-subtipo.mjs). Moldura comum na identidade da ficha do
 * ator: cabeçalho (ícone clicável + nome largo + subtítulo
 * tipo/fonte/custo), Campos do tipo, Descrição e Referência.
 *
 * Campo de catálogo (crítico da arma, pré-requisito estruturado, custo
 * de PP derivado…) aparece somente leitura com a fonte no tooltip;
 * campo do item é editável. IDs de catálogo saem da vista principal e
 * viram linha pequena somente leitura na Referência. Item de
 * compêndio aberto direto é somente leitura pelo núcleo (isEditable).
 *
 * Aptidão/poder de clã/hijutsu não é item: é efeito escolhido do
 * catálogo em código (efeitos-hijutsu.mjs). A ficha dele é a
 * ShinobiEfeitoSheet (somente leitura + estado), aberta da lista do
 * container hijutsu ou das listas da ficha do ator — mesma moldura,
 * mesmas parts de cabeçalho/descrição/referência.
 * ---------------------------------------------------------------------------
 */

import {
  armaTabelaPorNome, armaduraLbPorNome, EQUIPAMENTOS_ESPECIAIS,
  armaFogoPorId, ferramentaPorId, dispositivoKugutsuPorId, custoSlotDispositivo,
  aptidaoPorId, aptidaoPorNome, textoPreRequisitos,
  PERICIAS, ATRIBUTOS, escolhaAptidaoGenerica, PERITO_BONUS,
  poderComumPorId, efeitoComumPorId, custoChakraEfeito, rankPorNivel,
  JUTSUS_BASICOS, HIJUTSU_DETALHES, ESPECIES_KUCHIYOSE,
  RECURSOS_ESPECIAIS, efeitosDoItemHijutsu, efeitosDeCla,
  chaveCla, EMBLEMA_CLA, PARES_MANGEKYOU, parMangekyouPorId
} from "../config.mjs";
import { resolverSubtipoItem, iconeReservaSubtipo, CATEGORIAS_ARMA } from "../item-subtipo.mjs";
import { abrirDialogoEditarPoder } from "../dialogo-poder.mjs";
import { updatePositionNaTela, renderizarJanelaNaTela } from "../janela.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const TPL = "systems/shinobi-no-sho/templates/item";
const PARTES_CORPO = [
  "arma", "arma-fogo", "armadura", "ferramenta", "municao", "dispositivo",
  "generico", "aptidao", "aptidao-restrita", "poder", "efeito",
  "efeito-restrito", "jutsu-basico", "hijutsu"
];

const texto = (v) => (v ?? "").toString().trim();
const opcoes = (valores, atual) => {
  const lista = [...valores];
  if (atual && !lista.some((v) => (typeof v === "string" ? v : v.valor) === atual)) lista.push(atual);
  return lista.map((v) => {
    const valor = typeof v === "string" ? v : v.valor;
    const rotulo = typeof v === "string" ? v : v.rotulo;
    return { valor, rotulo, selecionado: valor === atual };
  });
};
const juntar = (partes) => partes.filter((p) => texto(p)).join(" · ");

/** v2.45.0 — Configuração do Mangekyou na ficha da aptidão: par de
 * técnicas escolhido (LB p. 183), gravado no ator
 * (system.claHijutsu.parMangekyou). Sem ator, só leitura da regra. */
function configMangekyou(actor) {
  const atual = actor?.system?.claHijutsu?.parMangekyou ?? "";
  return {
    parAtual: atual,
    parNome: parMangekyouPorId(atual)?.nome ?? "",
    temActor: !!actor,
    opcoes: opcoes([{ valor: "", rotulo: "— escolher o par (LB p. 183) —" },
      ...PARES_MANGEKYOU.map((p) => ({ valor: p.id, rotulo: p.nome }))], atual)
  };
}
const ehMangekyou = (id, nome) => id === "mangekyouSharingan"
  || id === "eienNoMangekyouSharingan" || /mangekyou/i.test(nome ?? "");
/** Listener do seletor do par (ficha de item e de efeito). */
function ligarSeletorParMangekyou(sheet, actor) {
  for (const seletor of sheet.element?.querySelectorAll("[data-par-mangekyou]") ?? []) {
    if (seletor.dataset.snsParLigado) continue;
    seletor.dataset.snsParLigado = "1";
    seletor.addEventListener("change", async () => {
      if (actor) await actor.update({ "system.claHijutsu.parMangekyou": seletor.value });
      sheet.render();
    });
  }
}

/** Cadeia do Sharingan (LB p. 180–184): aptidões em cadeia, não poder. */
const CADEIA_SHARINGAN = ["sharinganNv1", "nidanSharingan", "sandanSharingan", "mangekyouSharingan", "eienNoMangekyouSharingan"];

/**
 * Contexto da ficha de um item (documento ou objeto {type,name,img,system}).
 * Exportado para o teste montar o contexto de cada subtipo sem Foundry.
 * `actor` é o ator dono quando o item está embutido (estado: efeitos
 * escolhidos do poder, invocações vinculadas, PP); sem ator, a ficha
 * mostra só o catálogo/item (compêndio ou item solto no mundo).
 */
export function contextoFichaItem(item, { actor = null, editavel = true } = {}) {
  const sys = item?.system ?? {};
  const subtipo = resolverSubtipoItem(item);
  const ficha = {};
  const referencia = [];
  let subtitulo = "";
  const ref = (rotulo, valor, tooltip = "") => {
    if (texto(valor)) referencia.push({ rotulo, valor: texto(valor), tooltip });
  };
  const refCatalogo = (id, fonte) => {
    if (texto(id)) referencia.push({
      rotulo: "Catálogo", valor: texto(id),
      tooltip: fonte ? `Vínculo com o catálogo em código (${fonte}). Trocar o vínculo é pelo diálogo de escolha/arrastar do compêndio, não digitando o id.` : "Vínculo com o catálogo em código."
    });
  };

  if (subtipo === "arma") {
    const tabela = armaTabelaPorNome(item.name);
    const especial = EQUIPAMENTOS_ESPECIAIS.find((e) => e.nome === item.name) ?? null;
    const classe = texto(sys.classe) || tabela?.classe || "";
    ficha.classeOpcoes = opcoes([{ valor: "", rotulo: "— não consta —" }, "Simples", "Marcial"], texto(sys.classe));
    ficha.categoriaOpcoes = opcoes(CATEGORIAS_ARMA, texto(sys.categoria));
    ficha.tipoDanoOpcoes = opcoes(
      [{ valor: "", rotulo: "—" }, "Corte", "Perfuração", "Esmagamento", "Fogo"],
      texto(sys.tipoDano) || (tabela?.tipo !== "—" ? tabela?.tipo ?? "" : ""));
    ficha.criticoCatalogo = tabela?.critico && tabela.critico !== "—" ? tabela.critico
      : especial?.critico && especial.critico !== "—" ? especial.critico : "";
    ficha.criticoSomenteLeitura = !!ficha.criticoCatalogo && !texto(sys.critico);
    ficha.criticoValor = texto(sys.critico) || ficha.criticoCatalogo;
    ficha.danoTexto = tabela?.danoTexto ?? "";
    ficha.itensPorComp = tabela?.itensPorComp ?? null;
    ficha.minProjeteis = tabela?.minProjeteis ?? null;
    ficha.notasCatalogo = tabela?.notas ?? "";
    const fonte = especial?.fonte ?? "LB p. 137–139";
    subtitulo = juntar([
      classe ? `Arma ${classe}` : "Arma Especial",
      texto(sys.categoria) && texto(sys.categoria) !== "Arma Especial" ? texto(sys.categoria) : "",
      fonte,
      sys.preco ? `${sys.preco} Ryos` : ""
    ]);
    ref("Fonte", fonte);
    ref("Não consta", sys.todo);
  }

  if (subtipo === "arma-fogo") {
    const det = armaFogoPorId(texto(sys.armaFogoId));
    ficha.catalogo = det;
    ficha.criticoValor = texto(sys.critico) || det?.critico || "";
    ficha.tipoDanoValor = texto(sys.tipoDano) || det?.tipoDano || "";
    subtitulo = juntar(["Arma de Fogo", det?.fonte ?? "GAS p. 56–58", sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", det?.fonte ?? "GAS p. 56–58");
    ref("Classe", "não consta no Guia Avançado (GAS p. 56–58)");
    refCatalogo(sys.armaFogoId, det?.fonte);
    ref("Não consta", sys.todo || det?.todo);
  }

  if (subtipo === "armadura") {
    const lb = armaduraLbPorNome(item.name);
    const especial = EQUIPAMENTOS_ESPECIAIS.find((e) => e.nome === item.name) ?? null;
    ficha.categoriaOpcoes = opcoes(["Armadura Leve", "Armadura Pesada"], texto(sys.categoria));
    ficha.catalogo = lb;
    ficha.requisitos = lb?.requisitos ?? "";
    ficha.vestir = lb?.vestir ?? "";
    ficha.penalidadeSemAptidao = lb?.penalidadeSemAptidao ?? null;
    const fonte = lb?.fonte ?? especial?.fonte ?? "LB p. 135–136, tabela p. 139";
    const levePesada = texto(sys.categoria).replace(/^Armadura\s+/i, "");
    subtitulo = juntar([`Armadura ${levePesada}`.trim(), fonte, sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", fonte);
    ref("Não consta", sys.todo);
  }

  if (subtipo === "ferramenta") {
    const det = ferramentaPorId(texto(sys.ferramentaId));
    ficha.catalogo = det;
    ficha.itensPorComp = det?.itensPorComp ?? null;
    subtitulo = juntar(["Ferramenta Shinobi Utilitária", det?.fonte ?? "GAS p. 59–60, 70; LB p. 130, 134–135",
      sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", det?.fonte);
    refCatalogo(sys.ferramentaId, det?.fonte);
    ref("Não consta", sys.todo || det?.todo);
  }

  if (subtipo === "municao") {
    const tabela = armaTabelaPorNome(item.name);
    const fogo = armaFogoPorId(texto(sys.armaFogoId));
    ficha.itensPorComp = tabela?.itensPorComp ?? fogo?.itensPorComp ?? null;
    ficha.servePara = fogo ? "Armas de fogo (GAS p. 56–58)"
      : tabela?.notas ?? "";
    subtitulo = juntar(["Munição", fogo?.fonte ?? "LB p. 137–139", sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", fogo?.fonte ?? "LB p. 137–139");
    refCatalogo(sys.armaFogoId, fogo?.fonte);
    ref("Não consta", sys.todo);
  }

  if (subtipo === "dispositivo") {
    const det = dispositivoKugutsuPorId(texto(sys.dispositivoId));
    ficha.catalogo = det;
    ficha.slot = det?.slot ?? "";
    ficha.custoSlot = det ? custoSlotDispositivo(det.slot) : null;
    ficha.requerMecanismos = det?.requerMecanismos ?? null;
    ficha.usos = det?.usos ?? null;
    subtitulo = juntar(["Dispositivo de Kugutsu", det?.slot ? `slot ${det.slot}` : "", det?.fonte ?? "H2 p. 92–96"]);
    ref("Fonte", det?.fonte ?? "H2 p. 92–96, tabela p. 103");
    refCatalogo(sys.dispositivoId, det?.fonte);
    ref("Não consta", sys.todo || det?.todo);
  }

  if (subtipo === "generico") {
    subtitulo = juntar([texto(sys.tipo) || "Item genérico", texto(sys.categoria),
      sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Não consta", sys.todo);
  }

  if (subtipo === "aptidao" || subtipo === "aptidao-restrita") {
    const det = aptidaoPorId(texto(sys.aptidaoId)) ?? aptidaoPorNome(item.name);
    ficha.catalogo = det;
    ficha.categoriaLivro = det?.categoria ?? (subtipo === "aptidao-restrita" ? "Restrita" : "");
    // A categoria do livro vem do catálogo (somente leitura); o campo
    // `tipo` do item só distingue comum × restrita (subtipo da ficha).
    ficha.tipoOpcoes = opcoes(["Combate", "Restrita"], texto(sys.tipo));
    // Sem pré-requisito no catálogo = "nenhum" somente leitura (não
    // cai no campo editável com texto velho do pack — ex.: o
    // "Espírito 6" que a Resistência Maior carregava, corrigido no
    // bloco 3; LB p. 76 não dá pré-requisito a ela).
    ficha.preRequisitosCatalogo = det ? (textoPreRequisitos(det.preRequisitos) || "nenhum") : "";
    // v2.41.0 bloco 3 — genéricas com escolha (Perito/Resistência
    // Maior/Perícia Inata, LB p. 57, 76): a escolha é um seletor de
    // perícia/atributo gravado em system.categoria (o mesmo campo da
    // categoria escolhida das demais genéricas), com o estado do
    // benefício. Categoria do compêndio ("Gerais") não é escolha —
    // o seletor nasce em "— escolher —".
    const generica = escolhaAptidaoGenerica(item);
    if (generica) {
      const lista = generica.escolha === "pericia"
        ? PERICIAS.filter((p) => !p.somenteInvocacao)
        : ATRIBUTOS;
      ficha.escolhaGenerica = {
        aptidaoId: generica.aptidaoId,
        tipo: generica.escolha,
        opcoes: opcoes(
          [{ valor: "", rotulo: "— escolher —" }, ...lista.map((e) => e.nome)],
          generica.escolhaNome),
        estado: !generica.escolhaId
          ? (generica.escolha === "pericia"
            ? "Sem perícia escolhida — o benefício não é aplicado. Escolha acima (LB p. 76)."
            : "Sem atributo escolhido — a re-rolagem não é oferecida. Escolha acima (LB p. 76).")
          : generica.aptidaoId === "perito"
            ? `+${PERITO_BONUS} de precisão nos testes de ${generica.escolhaNome} — já somado no total da Principal e nas rolagens (LB p. 76).`
            : generica.aptidaoId === "resistenciaMaior"
              ? `Refazer um teste de resistência de ${generica.escolhaNome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — botão no chat após rolar ${generica.escolhaNome} (LB p. 76).`
              : `Refazer um teste de ${generica.escolhaNome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — re-rolagem ainda manual (LB p. 76).`
      };
    }
    ficha.nivel2Texto = det?.nivel2 ? textoPreRequisitos(det.nivel2.preRequisitos) : "";
    ficha.evolutiva = !!(det?.nivel2 || det?.nivel3);
    if (ehMangekyou(texto(sys.aptidaoId), item.name)) ficha.mangekyou = configMangekyou(actor);
    ficha.custoPP = sys.gratuita ? 0 : 2;
    ficha.custoPPTooltip = sys.gratuita
      ? "Uma das 3 aptidões gratuitas da criação (LB p. 20). A conta de PP da ficha é pelo total de aptidões (3 gratuitas; demais 2 PP — LB p. 56), não por esta marcação."
      : "2 PP por aptidão além das 3 gratuitas da criação (LB p. 20, 56). A conta de PP da ficha é pelo total de aptidões.";
    const fonte = texto(sys.fonte) || det?.fonte || "";
    subtitulo = juntar([
      subtipo === "aptidao-restrita" ? `Aptidão ${texto(sys.tipo) || "Restrita"}` : `Aptidão de ${ficha.categoriaLivro || texto(sys.tipo) || "Combate"}`,
      fonte,
      sys.gratuita ? "gratuita da criação" : "2 PP"
    ]);
    refCatalogo(sys.aptidaoId, det?.fonte);
    ref("Não consta", sys.todo || det?.todo);
  }

  if (subtipo === "poder") {
    const poder = poderComumPorId(texto(sys.poderId));
    ficha.catalogo = poder;
    ficha.modelo = poder?.modelo ?? "";
    ficha.modeloRotulo = ficha.modelo === "tecnicas-ganhas"
      ? "Técnicas ganhas por nível (LB p. 85)" : "Efeitos escolhidos (1 por nível, LB p. 92)";
    ficha.custoPP = sys.nivel ?? 1;
    const grupo = actor && typeof actor.gruposPoderes === "function"
      ? actor.gruposPoderes().find((g) => g.poderId === texto(sys.poderId)) : null;
    const escolhidos = new Set((grupo?.efeitos ?? []).map((e) => e.system?.efeitoId ?? ""));
    ficha.efeitos = (poder?.efeitos ?? []).map((e) => {
      const acima = (e.nivel ?? 1) > (sys.nivel ?? 1);
      const estado = ficha.modelo === "tecnicas-ganhas"
        ? (acima ? "bloqueada" : "ganha por nível")
        : escolhidos.has(e.id) ? "escolhido" : acima ? "acima do nível" : "disponível";
      return { id: e.id, nome: e.nome, nivel: e.nivel, fonte: e.fonte ?? "", estado, acima };
    });
    ficha.temActor = !!actor;
    subtitulo = juntar(["Poder", texto(sys.elemento), poder?.fonte ?? "LB p. 84", `${ficha.custoPP} PP`]);
    ref("Fonte", poder?.fonte);
    ref("Pré-requisito do poder", poder?.prerequisito);
    refCatalogo(sys.poderId, poder?.fonte);
  }

  if (subtipo === "efeito" || subtipo === "jutsu-basico") {
    const efeito = subtipo === "efeito" ? efeitoComumPorId(texto(sys.efeitoId)) : null;
    const poder = efeito ? poderComumPorId(efeito.poderId) : null;
    const basico = JUTSUS_BASICOS.find((j) => j.nome === item.name) ?? null;
    ficha.catalogo = efeito;
    ficha.poderNome = poder ? poder.nome.replace(/\s*\(.*\)$/, "") : "";
    ficha.rankOpcoes = opcoes(["E", "D", "C", "B", "A", "S"], texto(sys.rank));
    ficha.elementoOpcoes = opcoes(
      [{ valor: "", rotulo: "—" }, "Doton", "Fuuton", "Katon", "Raiton", "Suiton", "Ninpou"],
      texto(sys.elemento));
    ficha.testeOpcoes = opcoes([
      { valor: "cc", rotulo: "CC — corpo-a-corpo / toque" },
      { valor: "cd", rotulo: "CD — à distância" },
      { valor: "nenhum", rotulo: "nenhum — pessoal / suporte" }
    ], texto(sys.habilidadeTeste) || "nenhum");
    ficha.danoBaseOpcoes = opcoes([
      { valor: "corporal", rotulo: "corporal — (For÷2) + arma" },
      { valor: "distancia", rotulo: "distância — (Des÷2) + arma" },
      { valor: "ninpou", rotulo: "ninpou — (Esp÷2) + nível" },
      { valor: "fixo", rotulo: "fixo" }
    ], texto(sys.danoBaseTipo) || "ninpou");
    const nivelUsado = sys.nivelUsado ?? 1;
    ficha.custoChakraEfetivo = efeito ? custoChakraEfeito(efeito, nivelUsado)
      : (sys.custoChakra > 0 ? sys.custoChakra : nivelUsado);
    ficha.custoChakraTooltip = efeito
      ? (efeito.custo == null
        ? `Regra geral: custo = nível usado (${nivelUsado}) — LB p. 84–86.`
        : `Custo próprio do efeito no catálogo (${efeito.fonte}); o campo Custo de Chakra do item só vale fora do catálogo.`)
      : (sys.custoChakra > 0
        ? "Custo explícito do item (técnica com custo próprio — LB p. 84–86)."
        : `Regra geral: custo = nível usado (${nivelUsado}) — LB p. 84–86. Preencha o custo explícito só se a técnica tiver custo próprio.`);
    ficha.alvo = efeito?.alvo ?? "";
    ficha.evolucao = efeito?.evolucao ?? "";
    ficha.temActor = !!actor;
    subtitulo = subtipo === "efeito"
      ? juntar([`${ficha.poderNome} Nv ${efeito?.nivel ?? nivelUsado}`.trim(),
          texto(sys.rank) ? `Rank ${texto(sys.rank)}` : "", efeito?.fonte ?? ""])
      : juntar([basico ? "Jutsu básico" : "Técnica", basico ? "grátis" : "",
          texto(sys.rank) ? `Rank ${texto(sys.rank)}` : "",
          basico ? "LB p. 123–125" : ""]);
    ref("Fonte", efeito?.fonte ?? (basico ? "LB p. 123–125" : ""));
    ref("Rank (referência)", texto(sys.rank) ? `${texto(sys.rank)} — tabela de referência, não pré-requisito (LB p. 30); nível ${nivelUsado} é Rank ${rankPorNivel(nivelUsado)}` : "");
    refCatalogo(sys.efeitoId, efeito?.fonte);
    ref("Não consta", efeito?.todo);
  }

  if (subtipo === "hijutsu") {
    const detalhe = HIJUTSU_DETALHES.find((h) => h.nome === item.name) ?? null;
    ficha.catalogo = detalhe;
    ficha.tipoOpcoes = opcoes([
      { valor: "poderRestrito", rotulo: "Poder Restrito" },
      { valor: "aptidoesRestritas", rotulo: "Aptidões Restritas" },
      { valor: "poderEAptidoes", rotulo: "Poder + Aptidões" },
      { valor: "naoConsta", rotulo: "Não consta" }
    ], texto(sys.tipo) || "naoConsta");
    ficha.livroOpcoes = opcoes([
      { valor: "", rotulo: "—" },
      { valor: "LB", rotulo: "LB — Livro Básico 4.1.b" },
      { valor: "GAS", rotulo: "GAS — Guia Avançado (10 Anos)" },
      { valor: "H1", rotulo: "H1 — Livro de Hijutsus 4.1.b" },
      { valor: "H2", rotulo: "H2 — Livro de Hijutsus Vol 2 (2026)" }
    ], texto(sys.livro));
    const poderRestrito = ["poderRestrito", "poderEAptidoes"].includes(texto(sys.tipo));
    ficha.custoPP = poderRestrito ? (sys.nivel ?? 1) : 0;
    ficha.custoPPTooltip = poderRestrito
      ? "Poder restrito comprado em níveis: 1 nível = 1 PP (LB p. 84). A conta de PP da ficha ainda não soma o hijutsu (TODO registrado) — o valor aqui é o do livro."
      : texto(sys.tipo) === "aptidoesRestritas"
        ? "Container gratuito; aptidões de clã/hijutsu custam 2 PP cada (LB p. 55) quando escolhidas — a escolha guardada entra no incremento do hijutsu-container."
        : "Tipo não consta nos livros para este hijutsu — custo em PP a confirmar com o mestre (nada inventado).";
    const recurso = RECURSOS_ESPECIAIS.find((r) => r.id === texto(sys.recursoEspecial));
    ficha.recursoEspecialNome = recurso ? `${recurso.nome} — ${recurso.formula} (${recurso.fonte})` : "";
    // Lista do container (somente leitura nesta versão): efeitos
    // derivados do catálogo em código, agrupados como na ficha do
    // ator. A escolha guardada (efeitosEscolhidos) é do incremento do
    // hijutsu-container; aqui o estado é derivado do nível.
    const efeitos = efeitosDoItemHijutsu(item.name);
    const nivelItem = sys.nivel ?? 1;
    const linha = (e) => ({
      id: e.id, nome: e.nome, nivel: e.nivel ?? null, acao: e.acao ?? "ver texto",
      custoChakra: e.custoChakra ?? null, fonte: e.fonte ?? "",
      acima: typeof e.nivel === "number" && e.nivel > nivelItem,
      estado: typeof e.nivel === "number"
        ? (e.nivel > nivelItem ? "acima do nível" : "disponível (derivado)")
        : "derivado"
    });
    ficha.aptidoes = efeitos.filter((e) => e.acao === "Aptidão").map(linha);
    ficha.poderes = efeitos.filter((e) => e.acao !== "Aptidão" && e.acao !== "Item").map(linha);
    ficha.itens = efeitos.filter((e) => e.acao === "Item").map(linha);
    // Invocações exclusivas: espécies cuja exclusiva é este
    // hijutsu/clã (ESPECIES_KUCHIYOSE) + atores invocação vinculados
    // ao dono, quando o item está embutido.
    const especies = ESPECIES_KUCHIYOSE.filter((e) =>
      e.exclusiva && (e.exclusiva === item.name || e.exclusiva === texto(sys.claAssociado)));
    ficha.invocacoes = especies.map((e) => ({ id: e.id, nome: e.nome, fonte: e.fonte }));
    ficha.invocacoesVinculadas = [];
    if (actor && especies.length && typeof game !== "undefined" && game.actors) {
      const ids = new Set(especies.map((e) => e.id));
      for (const a of game.actors) {
        if (a.type === "invocacao"
          && a.system?.kuchiyose?.invocadorId === actor.id
          && ids.has(a.system?.kuchiyose?.especie)) {
          ficha.invocacoesVinculadas.push({ id: a.id, nome: a.name });
        }
      }
    }
    ficha.ehJinchuuriki = item.name === "Jinchuuriki";
    ficha.bijuuOpcoes = opcoes([
      { valor: "", rotulo: "— escolher —" },
      { valor: "ichibi", rotulo: "Ichibi — Shukaku" },
      { valor: "nibi", rotulo: "Nibi — Matatabi" },
      { valor: "sanbi", rotulo: "Sanbi — Isobu" },
      { valor: "yonbi", rotulo: "Yonbi — Son Goku" },
      { valor: "gobi", rotulo: "Gobi — Kokuō" },
      { valor: "rokubi", rotulo: "Rokubi — Saiken" },
      { valor: "nanabi", rotulo: "Nanabi — Chōmei" },
      { valor: "hachibi", rotulo: "Hachibi — Gyūki" },
      { valor: "kyuubi", rotulo: "Kyuubi — Kurama" }
    ], texto(sys.bijuu));
    const MODOS_BIJUU = { "": "— nenhum modo ativo —", presenca: "Presença Bijuu", manto: "Manto Bijuu", modo: "Modo Bijuu", forma: "Forma Bijuu", kurama: "Modo Kurama" };
    ficha.modoAtualRotulo = MODOS_BIJUU[texto(sys.modoJinchuuriki)] ?? texto(sys.modoJinchuuriki);
    const tipoRotulo = { poderRestrito: "Poder restrito", aptidoesRestritas: "Aptidões restritas", poderEAptidoes: "Poder + aptidões", naoConsta: "tipo não consta" }[texto(sys.tipo)] ?? texto(sys.tipo);
    subtitulo = juntar(["Hijutsu", tipoRotulo, texto(sys.fonte) || detalhe?.fonte || ""]);
    ref("Não consta", sys.todo || detalhe?.todo);
  }

  const img = texto(item?.img);
  return {
    item,
    nomeItem: item?.name ?? "",
    // Ícone quebrado/vazio da ficha antiga: sem img (ou com o genérico
    // de item do núcleo), mostra o ícone de reserva do subtipo. Não
    // grava nada; clicar no ícone troca a imagem de verdade.
    imgItem: img && img !== "icons/svg/item-bag.svg" ? img : iconeReservaSubtipo(subtipo),
    subtipo,
    subtitulo,
    system: sys,
    ficha,
    referencia,
    descricao: sys.descricao ?? "",
    editavel
  };
}

/**
 * Contexto da ficha de um efeito escolhido de clã/hijutsu (aptidão ou
 * poder restrito — somente leitura + estado). `origemTipo` é "hijutsu"
 * ou "cla"; `actor` dá o estado (nível do hijutsu, poder usar).
 */
export function contextoEfeitoRestrito(efeito, { actor = null, origemTipo = "hijutsu", origemNome = "" } = {}) {
  const ehAptidao = (efeito?.acao ?? "") === "Aptidão";
  const subtipo = ehAptidao ? "aptidao-restrita" : "efeito-restrito";
  const itemHijutsu = actor?.items?.find?.((i) => i.type === "hijutsu" && i.name === origemNome) ?? null;
  const nivelOrigem = itemHijutsu?.system?.nivel ?? null;
  const acima = typeof efeito?.nivel === "number" && nivelOrigem !== null && efeito.nivel > nivelOrigem;
  const ficha = {
    origemNome,
    origemTipo,
    origemRotulo: origemTipo === "cla" ? `Clã ${origemNome}` : origemNome,
    nivel: efeito?.nivel ?? null,
    acao: efeito?.acao ?? "ver texto",
    custoChakraTexto: typeof efeito?.custoChakra === "number" ? `${efeito.custoChakra} chakra`
      : "não consta / varia — ver descrição",
    custoVitalidadeTexto: typeof efeito?.custoVitalidade === "number" ? `${efeito.custoVitalidade} Vitalidade` : "",
    custosPk: efeito?.custosPk ?? null,
    estado: acima ? `acima do nível do hijutsu (Nv ${nivelOrigem})`
      : actor ? "disponível (derivado da origem)" : "derivado da origem",
    acima,
    podeUsar: !!actor && !ehAptidao && (efeito?.acao ?? "") !== "Item",
    efeitoId: efeito?.id ?? "",
    custoPP: ehAptidao ? 2 : null,
    custoPPTooltip: "Aptidões de clã/hijutsu: 2 PP por aptidão adicional (LB p. 55); só a primeira pode ser gratuita na criação quando o livro diz (ex.: Sharingan). A conta de PP da ficha ainda não cobra aptidões derivadas (TODO registrado)."
  };
  if (ehMangekyou(efeito?.id ?? "", efeito?.nome)) ficha.mangekyou = configMangekyou(actor);
  // Sharingan em cadeia (LB p. 180–184): estágio atual e próximo.
  const idx = CADEIA_SHARINGAN.indexOf(efeito?.id ?? "");
  if (idx >= 0) {
    const uchiha = efeitosDeCla("Uchiha");
    const porId = (id) => uchiha.find((e) => e.id === id) ?? null;
    const anterior = idx > 0 ? porId(CADEIA_SHARINGAN[idx - 1]) : null;
    const proximo = idx < CADEIA_SHARINGAN.length - 1 ? porId(CADEIA_SHARINGAN[idx + 1]) : null;
    ficha.cadeia = {
      anterior: anterior ? { id: anterior.id, nome: anterior.nome, fonte: anterior.fonte } : null,
      proximo: proximo ? { id: proximo.id, nome: proximo.nome, nivel: proximo.nivel ?? null, fonte: proximo.fonte } : null
    };
  }
  const recurso = RECURSOS_ESPECIAIS.find((r) => r.id === texto(itemHijutsu?.system?.recursoEspecial));
  ficha.recursoEspecialNome = recurso ? `${recurso.nome} — ${recurso.formula} (${recurso.fonte})`
    : efeito?.custosPk ? "Pontos Kami (PK) — 3 × Espírito (H1 p. 57–61)" : "";
  const referencia = [];
  if (texto(efeito?.fonte)) referencia.push({ rotulo: "Fonte", valor: texto(efeito.fonte), tooltip: "" });
  referencia.push({ rotulo: "Origem", valor: ficha.origemRotulo, tooltip: "Efeito derivado do container (clã/hijutsu) — não é item arrastável; a escolha guardada entra no incremento do hijutsu-container." });
  referencia.push({ rotulo: "Catálogo", valor: texto(efeito?.id), tooltip: "Vínculo com o catálogo em código (efeitos-hijutsu.mjs)." });
  return {
    item: { name: efeito?.nome ?? "", type: ehAptidao ? "talento" : "jutsu" },
    nomeItem: efeito?.nome ?? "",
    imgItem: texto(efeito?.img) || EMBLEMA_CLA[chaveCla(origemNome)] || iconeReservaSubtipo(subtipo),
    subtipo,
    subtitulo: juntar([
      ehAptidao ? "Aptidão restrita" : "Poder de clã/hijutsu",
      origemNome,
      efeito?.fonte ?? "",
      ehAptidao ? "2 PP" : ""
    ]),
    system: {},
    ficha,
    referencia,
    descricao: [efeito?.descricao ?? "", efeito?.evolucao ? `Evolução: ${efeito.evolucao}` : ""].filter(Boolean).join("\n\n"),
    editavel: false
  };
}

/** Resolve um efeito de clã/hijutsu pelo id + origem (catálogo em código). */
export function resolverEfeitoRestrito(efeitoId, { actor = null, origemTipo = "", origemNome = "" } = {}) {
  const procurar = (lista) => (lista ?? []).find((e) => e.id === efeitoId) ?? null;
  if (origemTipo === "cla" && origemNome) {
    const e = procurar(efeitosDeCla(origemNome));
    if (e) return { efeito: e, origemTipo: "cla", origemNome };
  }
  if (origemNome) {
    const e = procurar(efeitosDoItemHijutsu(origemNome));
    if (e) return { efeito: e, origemTipo: "hijutsu", origemNome };
  }
  // Sem origem conhecida: procura nos hijutsus/clã do ator.
  for (const h of actor?.items?.filter?.((i) => i.type === "hijutsu") ?? []) {
    const e = procurar(efeitosDoItemHijutsu(h.name));
    if (e) return { efeito: e, origemTipo: "hijutsu", origemNome: h.name };
  }
  const cla = texto(actor?.system?.identidade?.cla);
  if (cla) {
    const e = procurar(efeitosDeCla(cla));
    if (e) return { efeito: e, origemTipo: "cla", origemNome: cla };
  }
  return null;
}

const PARTS_ITEM = {
  cabecalho: { template: `${TPL}/cabecalho.hbs` },
  ...Object.fromEntries(PARTES_CORPO.map((p) => [p, { template: `${TPL}/${p}.hbs` }])),
  descricao: { template: `${TPL}/descricao.hbs` },
  referencia: { template: `${TPL}/referencia.hbs` }
};

/**
 * Só cabecalho + corpo do subtipo + descricao + referencia renderizam
 * (mesmo padrão da ficha do ator, v2.39.0). Render parcial explícito é
 * respeitado; pedido com todas as parts é render completo.
 */
function configurarPartes(sheet, options, subtipo) {
  const explicitas = options.parts;
  const todas = Object.keys(PARTS_ITEM);
  const completo = !explicitas
    || (explicitas.length === todas.length && todas.every((p) => explicitas.includes(p)));
  if (completo) {
    options.parts = ["cabecalho", subtipo, "descricao", "referencia"];
    return;
  }
  options.parts = explicitas.filter((p) => todas.includes(p));
}

/** Remove part de corpo de subtipo antigo que tenha ficado no DOM. */
function limparCorpoAntigo(sheet, subtipo) {
  for (const el of sheet.element?.querySelectorAll(".item-corpo[data-subtipo]") ?? []) {
    if (el.dataset.subtipo !== subtipo) el.remove();
  }
  const titulo = sheet.element?.querySelector(".window-title");
  const nome = sheet._nomeJanela?.() ?? "";
  if (titulo && nome) titulo.textContent = nome;
  if (sheet.options?.window && nome) sheet.options.window.title = nome;
}

export class ShinobiItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item"],
    // Desenho §2.1: janela menor que a do ator, altura estável.
    position: { width: 520, height: 640, left: 200, top: 80 },
    window: { resizable: true },
    actions: {
      editarIcone: ShinobiItemSheet.#onEditarIcone,
      escolherEfeitos: ShinobiItemSheet.#onEscolherEfeitos,
      abrirEfeito: ShinobiItemSheet.#onAbrirEfeito,
      abrirInvocacao: ShinobiItemSheet.#onAbrirInvocacao,
      usarItem: ShinobiItemSheet.#onUsarItem
    },
    form: { handler: ShinobiItemSheet.#onSubmit, submitOnChange: true }
  };

  static PARTS = PARTS_ITEM;

  /** v2.44.2 — Clamp no _updatePosition oficial + abertura
   * force/focus com frente depois do await (ver janela.mjs). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  async render(options, _options) {
    return renderizarJanelaNaTela(this, super.render, options, _options);
  }

  _nomeJanela() { return this.item?.name ?? ""; }
  _subtipo() { return resolverSubtipoItem(this.item); }
  _ator() { return this.item?.actor ?? this.item?.parent ?? null; }

  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    configurarPartes(this, options, this._subtipo());
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    // O DocumentSheetV2 fornece `document`; o nome/ícone/subtítulo vão
    // explícitos (o nome vazio da ficha antiga era contexto faltando,
    // mesmo defeito corrigido na ficha do ator na v2.40.1).
    Object.assign(context, contextoFichaItem(this.item, {
      actor: this._ator(),
      editavel: this.isEditable ?? true
    }));
    context.isGM = game.user?.isGM ?? false;
    return context;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    limparCorpoAntigo(this, this._subtipo());
    ligarSeletorParMangekyou(this, this._ator());
    // Nome com salvamento próprio no change (defesa em profundidade,
    // padrão da ficha do ator): nome vazio nunca vai no patch.
    const inputNome = this.element?.querySelector('.item-nome input[name="name"]');
    if (inputNome && !inputNome.dataset.snsNomeLigado) {
      inputNome.dataset.snsNomeLigado = "1";
      inputNome.addEventListener("change", async () => {
        const valor = inputNome.value?.trim() ?? "";
        if (valor && valor !== this.item.name) await this.item.update({ name: valor });
      });
    }
  }

  /** Ícone clicável: troca a imagem do item (FilePicker, padrão do retrato). */
  static #onEditarIcone(event, target) {
    if (!(this.isEditable ?? true)) return;
    const picker = new foundry.applications.apps.FilePicker({
      type: "image",
      current: this.item.img,
      callback: (path) => this.item.update({ img: path })
    });
    picker.browse();
  }

  /** Poder comum: abre o diálogo de escolher efeitos (o mesmo da aba Poderes). */
  static async #onEscolherEfeitos(event, target) {
    const actor = this._ator();
    if (!actor) {
      ui.notifications.warn("Escolher efeitos é no poder do personagem — arraste o poder para a ficha do ator primeiro.");
      return;
    }
    await abrirDialogoEditarPoder(actor, texto(this.item.system?.poderId));
    this.render();
  }

  /** Container/poder: abre a ficha do efeito escolhido (somente leitura). */
  static #onAbrirEfeito(event, target) {
    abrirFichaEfeitoClaHijutsu({
      actor: this._ator(),
      origemTipo: target.dataset.origemTipo ?? "hijutsu",
      origemNome: target.dataset.origem ?? this.item.name,
      efeitoId: target.dataset.efeitoId ?? ""
    });
  }

  /** Container: abre a ficha do ator invocação vinculado. */
  static #onAbrirInvocacao(event, target) {
    const invocacao = game.actors?.get(target.dataset.invocacaoId);
    if (invocacao?.sheet) invocacao.sheet.render({ force: true });
  }

  /** Efeito/jutsu básico embutido: usa pelo fluxo de sempre (usar()). */
  static async #onUsarItem(event, target) {
    if (typeof this.item.usar === "function") await this.item.usar();
  }

  static async #onSubmit(event, form, formData) {
    const dados = { ...formData.object };
    if (typeof dados.name === "string") {
      dados.name = dados.name.trim();
      if (!dados.name) delete dados.name;
    } else if ("name" in dados) {
      delete dados.name;
    }
    // Equipada/Vestida embutidas passam pela automação do ator (uma
    // arma por grupo; absorção/penalidade da armadura vestida) — o
    // checkbox da ficha não grava o boolean cru por cima dela.
    const actor = this._ator();
    const equipada = dados["system.equipada"];
    const vestida = dados["system.vestida"];
    delete dados["system.equipada"];
    delete dados["system.vestida"];
    if (Object.keys(dados).length) await this.item.update(dados);
    if (actor && equipada !== undefined && !!equipada !== !!this.item.system?.equipada) {
      if (equipada && typeof actor.equiparArma === "function") await actor.equiparArma(this.item);
      else await this.item.update({ "system.equipada": !!equipada });
    } else if (!actor && equipada !== undefined) {
      await this.item.update({ "system.equipada": !!equipada });
    }
    if (actor && vestida !== undefined && !!vestida !== !!this.item.system?.vestida) {
      if (vestida && typeof actor.vestirArmadura === "function") await actor.vestirArmadura(this.item);
      else if (!vestida && typeof actor.removerArmadura === "function") await actor.removerArmadura(this.item);
      else await this.item.update({ "system.vestida": !!vestida });
    } else if (!actor && vestida !== undefined) {
      await this.item.update({ "system.vestida": !!vestida });
    }
    // Subtipo pode ter mudado (tipo/categoria editados): re-renderiza
    // para trocar a part do corpo.
    this.render();
  }
}

/**
 * Ficha do efeito escolhido de clã/hijutsu (aptidão/poder restrito).
 * Não é documento: aplicação somente leitura com a mesma moldura da
 * ficha de item. Usar passa pelo fluxo de sempre
 * (actor.usarEfeitoClaHijutsu).
 */
export class ShinobiEfeitoSheet extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item", "efeito-restrito"],
    position: { width: 520, height: 640, left: 200, top: 80 },
    window: { resizable: true },
    actions: {
      usarEfeito: ShinobiEfeitoSheet.#onUsarEfeito,
      abrirEfeito: ShinobiEfeitoSheet.#onAbrirEfeito
    }
  };

  static PARTS = PARTS_ITEM;

  constructor({ actor = null, origemTipo = "hijutsu", origemNome = "", efeito } = {}) {
    super({ id: `sns-efeito-${origemTipo}-${efeito?.id ?? "sem-id"}` });
    this._actor = actor;
    this._origemTipo = origemTipo;
    this._origemNome = origemNome;
    this._efeito = efeito;
  }

  /** v2.44.2 — Clamp no _updatePosition oficial + abertura
   * force/focus com frente depois do await (ver janela.mjs). */
  _updatePosition(posicao) {
    return updatePositionNaTela(this, posicao, super._updatePosition);
  }

  async render(options, _options) {
    return renderizarJanelaNaTela(this, super.render, options, _options);
  }

  _nomeJanela() { return this._efeito?.nome ?? ""; }
  _subtipo() { return (this._efeito?.acao ?? "") === "Aptidão" ? "aptidao-restrita" : "efeito-restrito"; }

  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    configurarPartes(this, options, this._subtipo());
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    Object.assign(context, contextoEfeitoRestrito(this._efeito, {
      actor: this._actor, origemTipo: this._origemTipo, origemNome: this._origemNome
    }));
    return context;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    limparCorpoAntigo(this, this._subtipo());
    ligarSeletorParMangekyou(this, this._actor);
  }

  static async #onUsarEfeito(event, target) {
    if (!this._actor || typeof this._actor.usarEfeitoClaHijutsu !== "function") return;
    const res = await this._actor.usarEfeitoClaHijutsu(this._efeito?.id ?? "");
    if (res && !res.ok && res.motivo) ui.notifications.warn(res.motivo);
  }

  /** Cadeia do Sharingan: abre o estágio anterior/próximo. */
  static #onAbrirEfeito(event, target) {
    abrirFichaEfeitoClaHijutsu({
      actor: this._actor,
      origemTipo: target.dataset.origemTipo ?? this._origemTipo,
      origemNome: target.dataset.origem ?? this._origemNome,
      efeitoId: target.dataset.efeitoId ?? ""
    });
  }
}

const fichasEfeitoAbertas = new Map();

/**
 * Abre (ou traz para frente) a ficha do efeito escolhido de
 * clã/hijutsu. Retorna a ficha, ou null se o efeito não está no
 * catálogo (avisa, nunca inventa).
 */
export function abrirFichaEfeitoClaHijutsu({ actor = null, origemTipo = "", origemNome = "", efeitoId = "" } = {}) {
  const resolvido = resolverEfeitoRestrito(efeitoId, { actor, origemTipo, origemNome });
  if (!resolvido) {
    ui.notifications.warn("Efeito de clã/hijutsu não encontrado no catálogo.");
    return null;
  }
  const chave = `${resolvido.origemTipo}:${resolvido.origemNome}:${resolvido.efeito.id}`;
  let ficha = fichasEfeitoAbertas.get(chave);
  if (!ficha) {
    ficha = new ShinobiEfeitoSheet({ actor, ...resolvido });
    fichasEfeitoAbertas.set(chave, ficha);
  } else {
    ficha._actor = actor ?? ficha._actor;
  }
  ficha.render({ force: true });
  return ficha;
}
