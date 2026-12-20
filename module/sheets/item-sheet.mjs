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
  armaTabelaDoItem, armaduraLbDoItem, equipamentoEspecialDoItem,
  armaFogoPorId, ferramentaPorId, dispositivoKugutsuPorId, custoSlotDispositivo,
  detalheAptidaoItem, aptidaoIdConhecido, textoPreRequisitos,
  checarPreRequisito, textoPreRequisito, preRequisitoGuerreiro,
  PERICIAS, ATRIBUTOS, escolhaAptidaoGenerica, resolverEscolhaAptidao, PERITO_BONUS,
  poderComumPorId, efeitoComumPorId, custoChakraEfeito,
  resumoPoderComum, resumoEfeitoComum,
  basicoPorId, idBasicoItem, naturezaItemPoder, nomeElemento,
  nivelCompradoValido, nivelUsadoValido, hijutsuPorId, idHijutsuItem, origemRestritaDoItem,
  claIdDoAtor, claNomeDoAtor, estadoEscolhaPoderComum, efeitosEscolhiveisPoderComum, efeitosEscolhidosItem,
  estadoEscolhaHijutsu, custoPPHijutsu,
  JUTSUS_BASICOS, HIJUTSU_DETALHES, ESPECIES_KUCHIYOSE,
  RECURSOS_ESPECIAIS, efeitosDoItemHijutsu, efeitosDeCla,
  chaveCla, EMBLEMA_CLA, PARES_MANGEKYOU, parMangekyouPorId,
  aptidaoPorId, temAptidaoRestritaId, TECNICAS_MANGEKYOU, tecnicasDoParMangekyou,
  efeitoRestritoPorOrigem, claPorId, tipoContainerCla,
  fichaAptidaoComum, fichaPoderComum, fichaPoderRestrito, escolhasPoderItem, lerModos,
  classificarTodo
} from "../config.mjs";
import { resolverSubtipoItem, iconeReservaSubtipo, CATEGORIAS_ARMA } from "../item-subtipo.mjs";
import { abrirDialogoEditarPoder, abrirDialogoEscolherEfeitosHijutsu } from "../dialogo-poder.mjs";
import { updatePositionNaTela, renderizarJanelaNaTela } from "../janela.mjs";
import { descritorPorSnsId } from "../automacao.mjs";
import { criarEscopoListeners } from "../registro.mjs";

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

/** v2.45.3 — Resumo do que a aptidão faz (pedido do Ricardo): 1–3
 * frases derivadas do efeito/descrição catalogados (texto do livro
 * já resumido no catálogo — nada inventado). Ex.: Diligente "+3 nos
 * testes de Iniciativa. 1×/cena: rola de novo…" inteiro, por ser
 * curto. Texto longo: primeiras frases até ~300 caracteres; o
 * completo fica recolhível na ficha. */
export function resumoAptidao(textoCompleto) {
  const t = texto(textoCompleto).replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
  if (!t) return "";
  if (t.length <= 320) return t;
  const frases = t.match(/[^.!?]+[.!?]+/g) ?? [t];
  let resumo = "";
  for (const f of frases.slice(0, 3)) {
    if (resumo && (resumo + f).length > 320) break;
    resumo += f;
  }
  return resumo.trim() || t.slice(0, 320).trim();
}


/** v2.63.3 — Descrição completa só se acrescentar informação ao
 * resumo (print Diligente: resumo e completa iguais). Normaliza
 * (sem acento/pontuação/HTML) e esconde quando a completa é igual,
 * subconjunto ou quase o mesmo conteúdo do resumo; completa bem
 * mais longa sempre aparece. Vale aptidão/poder/item. */
export function descricaoAcrescenta(resumo, completa) {
  const norm = (t) => texto(t).replace(/<[^>]*>/g, " ").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9+]+/g, " ").trim();
  const r = norm(resumo), c = norm(completa);
  if (!c) return false;
  if (!r) return true;
  if (c === r || r.includes(c)) return false;
  // Resumo curado é paráfrase: completa de tamanho parecido com o
  // resumo é o mesmo conteúdo reescrito, não informação nova.
  if (c.length <= r.length * 1.3) return false;
  if (c.length > r.length * 1.6) return true;
  const tokensR = new Set(r.split(" ").filter((w) => w.length > 2));
  const tokensC = [...new Set(c.split(" ").filter((w) => w.length > 2))];
  if (!tokensC.length) return false;
  const contidos = tokensC.filter((w) => tokensR.has(w)).length;
  return contidos / tokensC.length < 0.6;
}

/** v2.54.0 — Ficha refinada de poderes (mesma linguagem da aptidão
 * v2.48.0): resumo em destaque, chips, linha de execução, gate
 * ✓/✗/? sem bloquear, efeitos agrupados por estado. PP e página
 * fora da ficha (conta interna preservada, só não exibe). */
const SUBTIPOS_PODER = ["poder", "efeito", "efeito-restrito", "hijutsu", "jutsu-basico"];

/** Linha de pré-requisito: ok true/false, null = manual (?), sem
 * ator = só texto (padrão da aptidão). Nunca bloqueia. */
const linhaGate = (textoGate, ok, temActor) => ({
  texto: textoGate,
  estado: !temActor ? "" : ok === null ? "manual" : ok ? "ok" : "falta",
  marca: !temActor ? "" : ok === null ? "?" : ok ? "✓" : "✗"
});

function atributoAtor(actor, id) {
  if (!actor) return null;
  if (typeof actor._contextoPreRequisitos === "function") {
    const v = actor._contextoPreRequisitos()?.atributos?.[id];
    if (typeof v === "number") return v;
  }
  if (typeof actor.atributo === "function") {
    const v = actor.atributo(id);
    if (typeof v === "number") return v;
  }
  const bruto = actor.system?.atributos?.[id];
  const v = typeof bruto === "number" ? bruto : bruto?.valor;
  return typeof v === "number" ? v : null;
}

const normNomeGate = (s) => texto(s).normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** v3.12.0 (CON-20) — posse por id (legado sem id pelo nome). */
function temAptidaoNome(actor, nome, id = null) {
  if (!actor) return null;
  if (id && typeof actor.temTalentoId === "function")
    return !!actor.temTalentoId(id, nome);
  if (typeof actor.temTalento === "function") return !!actor.temTalento(nome);
  const alvo = normNomeGate(nome);
  return [...(actor.items ?? [])].some((i) => i.type === "talento"
    && normNomeGate(i.name) === alvo);
}

/** Gate do poder comum (só os 4 com pré-requisito no catálogo). */
function gatesPoderComum(poderId, actor) {
  const temActor = !!actor;
  const atributo = (id, nome, valor) => {
    const atual = atributoAtor(actor, id);
    return linhaGate(`${nome} ${valor}`, atual === null ? null : atual >= valor, temActor);
  };
  const aptidao = (nome, id) => linhaGate(`Aptidão ${nome}`, temAptidaoNome(actor, nome, id), temActor);
  switch (poderId) {
    case "fuuinjutsu": return [atributo("int", "Inteligência", 6)];
    case "iryou": return [aptidao("Ninja Médico", "ninjaMedico"), atributo("esp", "Espírito", 6)];
    case "rasengan": return [atributo("esp", "Espírito", 8)];
    case "magen": return [atributo("int", "Inteligência", 6),
      aptidao("Fascinar", "fascinar"), aptidao("Miragem", "miragem"), aptidao("Ilusão Profunda", "ilusaoProfunda")];
    default: return [];
  }
}

/** Linha de execução: ação · selos · alcance/alvo · duração · chakra. */
function execucaoTexto({ acao = "", selos = null, alcance = "", alvo = "", duracao = "", chakra = "" } = {}) {
  return juntar([
    texto(acao),
    selos === true ? "selos de mão" : selos === false ? "sem selos" : "",
    texto(alcance) ? `alcance ${texto(alcance)}` : "",
    texto(alvo) && texto(alvo) !== "—" ? `alvo ${texto(alvo)}` : "",
    texto(duracao) ? `duração ${texto(duracao)}` : "",
    texto(chakra)
  ]);
}

/** Agrupa linhas de efeito por estado: disponíveis/escolhidos,
 * pendente, próximo desbloqueio (menor nível acima, esmaecido) e
 * níveis seguintes. `grupo` de cada linha: "dentro" | "pendente" |
 * "acima". Grupos vazios somem. */
function agruparEfeitos(linhas, { tituloDentro, tituloPendente = "Escolha pendente" } = {}) {
  const grupos = [];
  const dentro = linhas.filter((l) => l.grupo === "dentro");
  const pendente = linhas.filter((l) => l.grupo === "pendente");
  const acima = linhas.filter((l) => l.grupo === "acima")
    .sort((a, b) => (a.nivel ?? 99) - (b.nivel ?? 99));
  if (dentro.length) grupos.push({ titulo: tituloDentro, efeitos: dentro, esmaecido: false });
  if (pendente.length) grupos.push({ titulo: tituloPendente, efeitos: pendente, esmaecido: false });
  if (acima.length) {
    const proximoNivel = acima[0].nivel;
    const proximo = acima.filter((l) => l.nivel === proximoNivel);
    const seguintes = acima.filter((l) => l.nivel !== proximoNivel);
    grupos.push({ titulo: `Próximo desbloqueio — Nv ${proximoNivel}`, efeitos: proximo, esmaecido: true });
    if (seguintes.length) grupos.push({ titulo: "Níveis seguintes", efeitos: seguintes, esmaecido: true });
  }
  return grupos;
}

/** v2.45.0 — Configuração do Mangekyou na ficha da aptidão: par de
 * técnicas escolhido (LB p. 183), gravado no ator
 * (system.claHijutsu.parMangekyou). Sem ator, só leitura da regra. */
function configMangekyou(actor) {
  const atual = actor?.system?.claHijutsu?.parMangekyou ?? "";
  return {
    parAtual: atual,
    parNome: parMangekyouPorId(atual)?.nome ?? "",
    temActor: !!actor,
    opcoes: opcoes([{ valor: "", rotulo: "— escolher o par —" },
      ...PARES_MANGEKYOU.map((p) => ({ valor: p.id, rotulo: p.nome }))], atual)
  };
}
// v2.46.0 — identidade manda; nome só legado sem id (efeito restrito
// aberto pelo catálogo traz o id do efeito, sem item).
const ehMangekyou = (id, nome) => id === "mangekyouSharingan"
  || id === "eienNoMangekyouSharingan" || (!id && /mangekyou/i.test(nome ?? ""));
/** Listener do seletor do par (ficha de item e de efeito). */
function ligarSeletorParMangekyou(sheet, actor) {
  for (const seletor of sheet.element?.querySelectorAll("[data-par-mangekyou]") ?? []) {
    if (seletor.dataset.snsParLigado) continue;
    seletor.dataset.snsParLigado = "1";
    sheet._ligar(seletor, "change", async () => {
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
export function contextoFichaItem(item, { actor = null, editavel = true, modo = null } = {}) {
  const sys = item?.system ?? {};
  const subtipo = resolverSubtipoItem(item);
  // v2.55.0 — técnica restrita arrastável: mesma ficha somente
  // leitura do efeito do container (resumo/gate/Usar), identidade
  // por (origemTipo, origemId, efeitoRestritoId).
  if (subtipo === "efeito-restrito") {
    const origemTipo = texto(sys.origemTipo) || "hijutsu";
    const origemId = texto(sys.origemId);
    const efeito = efeitoRestritoPorOrigem(origemTipo, origemId, texto(sys.efeitoRestritoId));
    const origemNome = origemTipo === "cla"
      ? (claPorId(origemId)?.nome ?? origemId)
      : (hijutsuPorId(origemId)?.nome ?? origemId);
    if (efeito) {
      const ctx = contextoEfeitoRestrito(efeito, { actor, origemTipo, origemNome });
      ctx.item = item;
      ctx.nomeItem = item?.name ?? efeito.nome;
      ctx.imgItem = texto(item?.img) || ctx.imgItem;
      ctx.system = sys;
      ctx.editavel = editavel;
      ctx.modoEditar = false;
      ctx.modoJogar = true;
      return ctx;
    }
  }
  const ficha = {};
  const referencia = [];
  let subtitulo = "";
  const ref = (rotulo, valor, tooltip = "") => {
    if (texto(valor)) referencia.push({ rotulo, valor: texto(valor), tooltip });
  };
  // v3.21.0 (Onda 12): lacuna do livro × nota de automação/mesa.
  const refTodo = (valor) => ref(
    classificarTodo(valor) === "lacuna" ? "Não consta no livro" : "Nota de automação",
    valor);
  const refCatalogo = (id, fonte) => {
    if (texto(id)) referencia.push({
      rotulo: "Catálogo", valor: texto(id),
      tooltip: fonte ? `Vínculo com o catálogo em código (${fonte}). Trocar o vínculo é pelo diálogo de escolha/arrastar do compêndio, não digitando o id.` : "Vínculo com o catálogo em código."
    });
  };

  if (subtipo === "arma") {
    const tabela = armaTabelaDoItem(item);
    const especial = equipamentoEspecialDoItem(item); // v3.46.0: id manda, nome só legado sem id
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
    ficha.notasCatalogo = tabela?.notas ?? "";
    // v2.96.0 — Ficha de arma da previa aprovada (inspiracao D&D,
    // regras do livro): dano em destaque, formula so do dano base
    // (sem dano total, pedido Ricardo), propriedades como selos.
    const danoNum = Number(sys.danoArma ?? tabela?.danoArma);
    ficha.danoDestaque = ficha.danoTexto
      || (Number.isFinite(danoNum) ? `${danoNum >= 0 ? "+" : ""}${danoNum}` : "—");
    ficha.tipoDanoValor = texto(sys.tipoDano)
      || (tabela?.tipo && tabela.tipo !== "—" ? tabela.tipo : "");
    const categoria = texto(sys.categoria) || tabela?.categoria || "";
    const notas = tabela?.notas ?? "";
    const ccOuCd = /CC ou CD/.test(notas);
    const soCd = categoria === "Arremesso" && !ccOuCd;
    const soCc = !ccOuCd && !soCd && categoria !== "Disparo";
    ficha.formulaDanoBase = ccOuCd
      ? [`Dano base CC: Força ÷ 2 ${ficha.danoDestaque}`,
         `Dano base CD: Destreza ÷ 2 ${ficha.danoDestaque}`]
      : soCd || categoria === "Disparo"
        ? [`Dano base: Destreza ÷ 2 ${ficha.danoDestaque}`]
        : [`Dano base: Força ÷ 2 ${ficha.danoDestaque}`];
    ficha.alcanceValor = texto(sys.alcance) || tabela?.alcanceTexto || "—";
    ficha.selos = [
      categoria,
      ccOuCd ? "CC ou CD" : soCd || categoria === "Disparo" ? "À distância (CD)" : soCc ? "Corpo a corpo (CC)" : "",
      ficha.alcanceValor !== "—" ? `Alcance ${ficha.alcanceValor}` : "",
      ficha.itensPorComp && ficha.itensPorComp > 1 ? `${ficha.itensPorComp} por compartimento` : ""
    ].filter(Boolean).map((rotulo) => ({ rotulo, manobra: false }));
    // v2.68.0 — manobras sem penalidade guardadas (item ou catalogo);
    // sem dado = nao consta, nao exibe nada.
    const nomesManobra = { agarrar: "Agarrar", derrubar: "Derrubar", desarmar: "Desarmar", empurrar: "Empurrar", atropelar: "Atropelar" };
    // v3.10.0 — sem override manual: selo só da tabela/catálogo.
    const semPen = tabela?.manobrasSemPenalidade ?? [];
    ficha.manobrasSemPenalidade = semPen.map((id) => nomesManobra[id] ?? id).join(", ");
    // Manobra sem penalidade vira selo proprio (vermelho na ficha).
    ficha.selos.push(...semPen.map((id) => ({
      rotulo: `${nomesManobra[id] ?? id} sem penalidade`, manobra: true
    })));
    const fonte = especial?.fonte ?? "LB p. 137–139";
    subtitulo = juntar([
      classe ? `Arma ${classe}` : "Arma Especial",
      texto(sys.categoria) && texto(sys.categoria) !== "Arma Especial" ? texto(sys.categoria) : "",
      fonte,
      sys.preco ? `${sys.preco} Ryos` : ""
    ]);
    ref("Fonte", fonte);
    refTodo(sys.todo);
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
    refTodo(sys.todo || det?.todo);
  }

  if (subtipo === "armadura") {
    const lb = armaduraLbDoItem(item); // v3.43.0: id manda, nome só legado sem id
    const especial = equipamentoEspecialDoItem(item); // v3.46.0: id manda, nome só legado sem id
    ficha.categoriaOpcoes = opcoes(["Armadura Leve", "Armadura Pesada"], texto(sys.categoria));
    ficha.catalogo = lb;
    ficha.requisitos = lb?.requisitos ?? "";
    ficha.vestir = lb?.vestir ?? "";
    ficha.penalidadeSemAptidao = lb?.penalidadeSemAptidao ?? null;
    const fonte = lb?.fonte ?? especial?.fonte ?? "LB p. 135–136, tabela p. 139";
    const levePesada = texto(sys.categoria).replace(/^Armadura\s+/i, "");
    subtitulo = juntar([`Armadura ${levePesada}`.trim(), fonte, sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", fonte);
    refTodo(sys.todo);
  }

  if (subtipo === "ferramenta") {
    const det = ferramentaPorId(texto(sys.ferramentaId));
    ficha.catalogo = det;
    ficha.itensPorComp = det?.itensPorComp ?? null;
    subtitulo = juntar(["Ferramenta Shinobi Utilitária", det?.fonte ?? "GAS p. 59–60, 70; LB p. 130, 134–135",
      sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", det?.fonte);
    refCatalogo(sys.ferramentaId, det?.fonte);
    refTodo(sys.todo || det?.todo);
  }

  if (subtipo === "municao") {
    const tabela = armaTabelaDoItem(item);
    const fogo = armaFogoPorId(texto(sys.armaFogoId));
    ficha.itensPorComp = tabela?.itensPorComp ?? fogo?.itensPorComp ?? null;
    ficha.servePara = fogo ? "Armas de fogo (GAS p. 56–58)"
      : tabela?.notas ?? "";
    subtitulo = juntar(["Munição", fogo?.fonte ?? "LB p. 137–139", sys.preco ? `${sys.preco} Ryos` : ""]);
    ref("Fonte", fogo?.fonte ?? "LB p. 137–139");
    refCatalogo(sys.armaFogoId, fogo?.fonte);
    refTodo(sys.todo);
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
    refTodo(sys.todo || det?.todo);
  }

  if (subtipo === "generico") {
    subtitulo = juntar([texto(sys.tipo) || "Item genérico", texto(sys.categoria),
      sys.preco ? `${sys.preco} Ryos` : ""]);
    refTodo(sys.todo);
  }

  if (subtipo === "aptidao" || subtipo === "aptidao-restrita") {
    const det = detalheAptidaoItem(item);
    // v2.46.0 — id desconhecido avisa na ficha (sem página/custo).
    ficha.identidadeDesconhecida = texto(sys.aptidaoId) && !aptidaoIdConhecido(texto(sys.aptidaoId))
      ? texto(sys.aptidaoId) : "";
    ficha.catalogo = det;
    ficha.categoriaLivro = det?.categoria ?? (subtipo === "aptidao-restrita" ? "Restrita" : "");
    // v2.63.1 — "Categoria escolhida" só p/ aptidão livre: na
    // catalogada sem escolha, categoriaLegada é a categoria do
    // livro vazada do pack (ex.: Diligente "Combate") — campo morto.
    ficha.categoriaLegadaExibir = !det ? texto(sys.categoriaLegada) : "";
    // A categoria do livro vem do catálogo (somente leitura);
    // comum × restrita é o booleano `restrita` (subtipo da ficha).
    // v2.48.0 — pré-requisitos com estado ✓/✗ por item (contexto do
    // ator dono; sem ator, só texto), sem bloquear. Sem pré-requisito
    // a linha some (não cai no campo editável com texto velho do pack
    // — ex.: o "Espírito 6" que a Resistência Maior carregava).
    ficha.preRequisitosCatalogo = det ? (textoPreRequisitos(det.preRequisitos) || det.preRequisitosTexto || "") : "";
    ficha.preRequisitos = [];
    if (det) {
      const ctxPre = actor && typeof actor._contextoPreRequisitos === "function"
        ? actor._contextoPreRequisitos() : null;
      const linhaPre = (req, prefixo = "") => {
        const res = ctxPre ? checarPreRequisito(req, ctxPre) : null;
        return {
          texto: `${prefixo}${textoPreRequisito(req)}`,
          estado: !res ? "" : res.manual ? "manual" : res.ok ? "ok" : "falta",
          marca: !res ? "" : res.manual ? "?" : res.ok ? "✓" : "✗"
        };
      };
      if (det.id === "guerreiro") {
        // Pré-requisito depende da categoria escolhida (GAS p. 27).
        const escG = resolverEscolhaAptidao(item);
        const exigido = preRequisitoGuerreiro(escG?.valor ?? "");
        ficha.preRequisitos.push(exigido === null
          ? { texto: "For ou Des 8 (Leves) ou 10 (demais) — depende da categoria", estado: "manual", marca: ctxPre ? "?" : "" }
          : {
              texto: `For ou Des ${exigido} (${escG.nome})`,
              estado: !ctxPre ? "" : Math.max(ctxPre.atributos?.for ?? 0, ctxPre.atributos?.des ?? 0) >= exigido ? "ok" : "falta",
              marca: !ctxPre ? "" : Math.max(ctxPre.atributos?.for ?? 0, ctxPre.atributos?.des ?? 0) >= exigido ? "✓" : "✗"
            });
      } else {
        for (const req of det.preRequisitos ?? []) ficha.preRequisitos.push(linhaPre(req));
      }
      if (!ficha.preRequisitos.length && det.preRequisitosTexto)
        ficha.preRequisitos.push({ texto: det.preRequisitosTexto, estado: "manual", marca: ctxPre ? "?" : "" });
      if (det.nivel2) for (const req of det.nivel2.preRequisitos ?? []) ficha.preRequisitos.push(linhaPre(req, "Nível 2: "));
      if (det.nivel3) for (const req of det.nivel3.preRequisitos ?? []) ficha.preRequisitos.push(linhaPre(req, "Nível 3: "));
    }
    // v2.47.0 — escolha estruturada (todas que escolhem): seletor com
    // opções do catálogo gravando system.escolha {tipo, valor=id};
    // pendente avisa sem bloquear; texto legado preservado à vista.
    const escolha = resolverEscolhaAptidao(item,
      { parMangekyou: actor?.system?.claHijutsu?.parMangekyou ?? "" });
    if (escolha && escolha.tipo !== "parMangekyou") {
      const generica = escolhaAptidaoGenerica(item);
      ficha.escolha = {
        aptidaoId: escolha.aptidaoId, tipo: escolha.tipo, rotulo: escolha.rotulo,
        valor: escolha.valor, nome: escolha.nome, pendente: escolha.pendente,
        textoLegado: escolha.textoLegado,
        opcoes: opcoes([{ valor: "", rotulo: "— escolher —" },
          ...escolha.opcoes.map((o) => ({ valor: o.valor, rotulo: o.nome }))], escolha.valor),
        estado: escolha.aptidaoId === "sensor"
          ? (escolha.pendente
            ? "Sem variante escolhida vale o Sensor normal (legado); Sensor Limitado (solo/olfato) é opção na compra (LB p. 83)."
            : `Variante em uso: ${escolha.nome} — ligar/usar na ficha ou no HUD (sentidos).`)
          : escolha.pendente
          ? `Escolha pendente — sem bônus até escolher.${escolha.textoLegado ? ` Texto antigo preservado: "${escolha.textoLegado}".` : ""}`
          : generica?.aptidaoId === "perito"
            ? `+${PERITO_BONUS} de precisão nos testes de ${escolha.nome} — já somado no total da Principal e nas rolagens.`
            : generica?.aptidaoId === "resistenciaMaior"
              ? `Refazer um teste de resistência de ${escolha.nome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — botão no chat após rolar ${escolha.nome}.`
              : generica?.aptidaoId === "periciaInata"
                ? `Refazer um teste de ${escolha.nome} recém-realizado, aceitando a segunda rolagem (sem falha crítica no primeiro) — re-rolagem ainda manual.`
                : ""
      };
      // Compat: testes/templates antigos liam escolhaGenerica.
      if (generica) ficha.escolhaGenerica = ficha.escolha;
    }
    ficha.nivel2Texto = det?.nivel2 ? textoPreRequisitos(det.nivel2.preRequisitos) : "";
    ficha.evolutiva = !!(det?.nivel2 || det?.nivel3);
    // v2.48.0 — evolução como ação no Editar (não número livre):
    // nível atual/máximo do catálogo; evoluir cobra +2 na conta
    // interna (custo não aparece na ficha).
    const nivelAtual = Math.max(1, sys.nivel ?? 1);
    const nivelMaximo = det?.nivel3 ? 3 : det?.nivel2 ? 2 : 1;
    ficha.evolucao = ficha.evolutiva
      ? { nivelAtual, nivelMaximo, podeEvoluir: nivelAtual < nivelMaximo, proximoNivel: nivelAtual + 1 }
      : null;
    // v2.48.0 — botão Usar + estado na ficha, mesmo fluxo do HUD
    // (documents.usarAptidaoCombate / refazerIniciativaDiligente).
    // Só com ator dono; sem ator (compêndio/mundo) não há uso.
    if (actor && det) {
      const USOS_FICHA = {
        ataqueEmMovimento: {}, dePe: { flagCena: "dePeUsado" }, rolamento: {},
        retiradaRapida: { flagCena: "retiradaRapidaUsado" },
        trespassar: { flagRodada: "trespassarRodada" },
        oportunistaNv2: {}, diligenteNv2: {},
        diligente: { flagCena: "diligenteUsado", rotulo: "Refazer Iniciativa" }
      };
      const uso = USOS_FICHA[det.id];
      if (uso) {
        const flag = (nome) => actor.flags?.["shinobi-no-sho"]?.[nome] ?? null;
        let estadoTexto = "";
        let disponivel = true;
        if (uso.flagCena) {
          disponivel = !flag(uso.flagCena);
          estadoTexto = disponivel ? "1×/cena — disponível" : "1×/cena — já usada nesta cena";
        } else if (uso.flagRodada) {
          const rodada = globalThis.game?.combat?.round ?? null;
          disponivel = rodada === null || flag(uso.flagRodada) !== rodada;
          estadoTexto = disponivel ? "1×/rodada — disponível" : "1×/rodada — já usada nesta rodada";
        }
        ficha.uso = { id: det.id, rotulo: uso.rotulo ?? "Usar", estadoTexto, disponivel };
      } else {
        const desc = descritorPorSnsId(`sns.aptidao.${det.id}`);
        if (desc && (desc.tipoSuperficie === "acao" || desc.tipoSuperficie === "reacao") && !desc.foraDoHud) {
          ficha.uso = { id: det.id, snsId: desc.snsId, rotulo: "Usar",
            estadoTexto: desc.categoriaAcao ?? "", disponivel: true };
        }
      }
    }
    if (ehMangekyou(texto(sys.aptidaoId), item.name)) ficha.mangekyou = configMangekyou(actor);
    // v2.45.3 — custo fora da ficha da aptidão (Ricardo: custo é
    // sempre 2, evolução +2; conta interna de PP preservada, só não
    // exibe). v2.45.2 — sem citação de página na UI.
    // v2.48.0 — categoria só no chip (subtítulo não duplica).
    subtitulo = subtipo === "aptidao-restrita" ? "Aptidão restrita" : "Aptidão";
    ficha.descricaoCatalogo = texto(det?.efeito);
    // v2.48.0 — resumo curado do catálogo quando existe (Combate);
    // sem ele, truncamento do efeito/descrição como antes.
    ficha.resumo = texto(det?.resumo) || resumoAptidao(ficha.descricaoCatalogo || sys.descricao);
    // v2.98.0 — previa aprovada: selos por categoria + botao de modo
    // na ficha (mesmo ativar/desativar do HUD). Restrita fica como esta.
    if (subtipo === "aptidao" && det) {
      const comum = fichaAptidaoComum(det, nivelAtual);
      ficha.selos = comum.selos;
      subtitulo = comum.subtitulo;
      if (actor && comum.modoId) {
        const ativo = !!lerModos(actor)[comum.modoId];
        ficha.modo = { id: comum.modoId, ativo,
          rotulo: ativo ? "Desativar modo" : "Ativar modo",
          estadoTexto: ativo ? "ligado" : "desligado" };
      }
    }
  }

  if (subtipo === "poder") {
    const poder = poderComumPorId(texto(sys.poderId));
    ficha.catalogo = poder;
    ficha.modelo = poder?.modelo ?? "";
    ficha.modeloRotulo = ficha.modelo === "tecnicas-ganhas"
      ? "Técnicas ganhas por nível" : "Efeitos escolhidos (1 por nível)";
    // PP é conta interna (nível comprado) — fora da ficha, como o
    // custo da aptidão; o campo fica p/ compatibilidade de testes.
    ficha.custoPP = nivelCompradoValido(item);
    ficha.nivelComprado = ficha.custoPP;
    ficha.identidadeDesconhecida = texto(sys.poderId) && !poder ? texto(sys.poderId) : "";
    ficha.naturezaNome = nomeElemento(naturezaItemPoder(item));
    ficha.naturezaOpcoes = opcoes(
      [{ valor: "", rotulo: "—" },
       { valor: "doton", rotulo: "Doton" }, { valor: "fuuton", rotulo: "Fuuton" },
       { valor: "katon", rotulo: "Katon" }, { valor: "raiton", rotulo: "Raiton" },
       { valor: "suiton", rotulo: "Suiton" }, { valor: "ninpou", rotulo: "Ninpou" }],
      naturezaItemPoder(item));
    ficha.resumo = resumoPoderComum(texto(sys.poderId))
      || resumoAptidao(poder?.descricao || sys.descricao);
    ficha.descricaoCatalogo = texto(poder?.descricao);
    ficha.chips = [ficha.naturezaNome, poder?.tipo ?? "", `Nv ${ficha.nivelComprado}`,
      poder ? ficha.modeloRotulo : ""].filter(Boolean);
    ficha.execucaoTexto = execucaoTexto({
      alcance: poder?.alcance || sys.alcance,
      alvo: poder?.tamanho && poder.tamanho !== "—" ? `tamanho ${poder.tamanho}` : ""
    });
    ficha.preRequisitos = gatesPoderComum(texto(sys.poderId), actor);
    ficha.evolucaoPoder = actor && poder
      ? { podeEvoluir: ficha.nivelComprado < 10, proximoNivel: ficha.nivelComprado + 1 } : null;
    const grupo = actor && typeof actor.gruposPoderes === "function"
      ? actor.gruposPoderes().find((g) => g.poderId === texto(sys.poderId)) : null;
    ficha.escolha = estadoEscolhaPoderComum(texto(sys.poderId), {
      nivel: ficha.nivelComprado, escolhidos: efeitosEscolhidosItem(item),
      efeitosItems: grupo?.efeitos ?? [] });
    ficha.escolhaTexto = ficha.modelo === "tecnicas-ganhas"
      ? `${ficha.escolha.porNivel.length} técnica(s) ganha(s) por nível`
      : `${ficha.escolha.escolhidos.length} de ${ficha.nivelComprado} escolha(s)${ficha.escolha.faltam ? ` — pendente: faltam ${ficha.escolha.faltam}` : ""}${ficha.escolha.excedentes ? ` — excedente de ${ficha.escolha.excedentes}` : ""}`;
    const escolhidosIds = new Set(ficha.escolha.escolhidos);
    const porNivelIds = new Set(ficha.escolha.porNivel);
    ficha.efeitos = efeitosEscolhiveisPoderComum(texto(sys.poderId), item).map((e) => {
      const acima = (e.nivel ?? 1) > ficha.nivelComprado;
      const chakra = custoChakraEfeito(e, e.nivel ?? 1);
      const estado = ficha.modelo === "tecnicas-ganhas"
        ? (acima ? "acima do nível" : porNivelIds.has(e.id) ? "ganha por nível" : "substituída por nível maior")
        : escolhidosIds.has(e.id) ? "escolhido" : acima ? "acima do nível" : "disponível";
      return { id: e.id, nome: e.nome, nivel: e.nivel, estado, acima,
        grupo: acima ? "acima"
          : ficha.modelo === "tecnicas-ganhas" && !porNivelIds.has(e.id) ? "pendente"
          : "dentro",
        detalhe: juntar([texto(e.acao),
          chakra === null ? "chakra variável (ver texto)" : `${chakra} chakra`,
          e.selos ? "selos de mão" : "sem selos"]) };
    });
    ficha.gruposEfeitos = agruparEfeitos(ficha.efeitos, {
      tituloDentro: ficha.modelo === "tecnicas-ganhas"
        ? (texto(sys.poderId) === "rasengan" ? "Técnica atual" : "Técnicas ganhas")
        : ficha.escolha.faltam ? `Disponíveis — escolha pendente (faltam ${ficha.escolha.faltam})`
        : "Escolhidos e disponíveis",
      tituloPendente: "Substituída por nível maior"
    });
    ficha.temActor = !!actor;
    // v2.99.0 — prévia aprovada: selos/modelo, vagas por nível.
    const comumPoder = fichaPoderComum(poder, { nivel: ficha.nivelComprado,
      escolhas: escolhasPoderItem(item), naturezaNome: ficha.naturezaNome });
    ficha.selos = comumPoder.selos; ficha.slots = comumPoder.slots;
    ficha.slotsRotulo = comumPoder.slotsRotulo; ficha.podeEscolher = comumPoder.podeEscolher;
    subtitulo = comumPoder.subtitulo;
  }

  if (subtipo === "efeito" || subtipo === "jutsu-basico") {
    const efeito = subtipo === "efeito" ? efeitoComumPorId(texto(sys.efeitoId)) : null;
    const poder = efeito ? poderComumPorId(efeito.poderId) : null;
    const basico = subtipo === "jutsu-basico" ? basicoPorId(idBasicoItem(item)) : null;
    ficha.catalogo = efeito ?? basico;
    ficha.identidadeDesconhecida = subtipo === "efeito" && texto(sys.efeitoId) && !efeito
      ? texto(sys.efeitoId)
      : texto(sys.basicoId) && !basico ? texto(sys.basicoId) : "";
    ficha.naturezaNome = nomeElemento(naturezaItemPoder(item));
    ficha.naturezaOpcoes = opcoes(
      [{ valor: "", rotulo: "—" },
       { valor: "doton", rotulo: "Doton" }, { valor: "fuuton", rotulo: "Fuuton" },
       { valor: "katon", rotulo: "Katon" }, { valor: "raiton", rotulo: "Raiton" },
       { valor: "suiton", rotulo: "Suiton" }, { valor: "ninpou", rotulo: "Ninpou" }],
      naturezaItemPoder(item));
    ficha.poderNome = poder ? poder.nome.replace(/\s*\(.*\)$/, "") : "";
    ficha.rankOpcoes = opcoes(["E", "D", "C", "B", "A", "S"], texto(sys.rank));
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
    const nivelUsado = sys.nivelComprado || efeito?.nivel || 1;
    ficha.nivelUsado = nivelUsado;
    ficha.custoChakraEfetivo = efeito ? custoChakraEfeito(efeito, nivelUsado)
      : basico ? basico.custoChakra
      : (sys.custoChakra > 0 ? sys.custoChakra : nivelUsado);
    ficha.chakraTexto = ficha.custoChakraEfetivo === null
      ? "chakra variável (ver texto)" : `${ficha.custoChakraEfetivo} chakra`;
    ficha.custoChakraTooltip = efeito
      ? (efeito.custo == null
        ? `Regra geral: custo = nível usado (${nivelUsado}).`
        : "Custo próprio do efeito no catálogo; o campo Custo de Chakra do item só vale fora do catálogo.")
      : (sys.custoChakra > 0
        ? "Custo explícito do item (técnica com custo próprio)."
        : `Regra geral: custo = nível usado (${nivelUsado}). Preencha o custo explícito só se a técnica tiver custo próprio.`);
    ficha.alvo = efeito?.alvo ?? "";
    ficha.evolucao = efeito?.evolucao ?? "";
    ficha.temActor = !!actor;
    if (subtipo === "efeito") {
      ficha.resumo = resumoEfeitoComum(texto(sys.efeitoId))
        || resumoAptidao(efeito?.descricao || sys.descricao);
      ficha.descricaoCatalogo = efeito
        ? [efeito.descricao ?? "", efeito.evolucao ? `Evolução: ${efeito.evolucao}` : ""]
            .filter(Boolean).join("\n\n")
        : "";
      ficha.chips = [ficha.poderNome,
        efeito ? `Nv ${efeito.nivel}` : "", ficha.naturezaNome].filter(Boolean);
      ficha.execucaoTexto = execucaoTexto({
        acao: efeito?.acao || sys.acao,
        selos: efeito ? efeito.selos !== false : !!sys.selos,
        alcance: efeito?.alcance || sys.alcance,
        alvo: efeito?.alvo ?? "",
        duracao: efeito?.duracao || sys.duracao,
        chakra: ficha.chakraTexto
      });
      ficha.preRequisitos = [
        ...gatesPoderComum(efeito?.poderId ?? "", actor),
        ...(texto(efeito?.prerequisito)
          ? [linhaGate(texto(efeito.prerequisito), null, !!actor)] : [])
      ];
      subtitulo = "Efeito de poder comum";
    } else if (basico) {
      ficha.resumo = resumoAptidao(basico.nota);
      ficha.descricaoCatalogo = texto(basico.nota);
      ficha.chips = ["Jutsu básico", basico.rank ? `Rank ${basico.rank}` : ""].filter(Boolean);
      ficha.execucaoTexto = execucaoTexto({
        acao: basico.acao, selos: null,
        alcance: basico.alcance, duracao: basico.duracao, chakra: ficha.chakraTexto
      });
      if (texto(basico.selos) && texto(basico.selos) !== "—") {
        ficha.execucaoTexto = juntar([ficha.execucaoTexto, `selos: ${texto(basico.selos)}`]);
      }
      ficha.preRequisitos = [];
      subtitulo = "Jutsu básico";
    } else {
      // Técnica manual fora do catálogo: campos livres no Editar.
      ficha.resumo = resumoAptidao(sys.descricao);
      ficha.descricaoCatalogo = "";
      ficha.chips = ["Técnica", ficha.naturezaNome,
        texto(sys.rank) ? `Rank ${texto(sys.rank)}` : ""].filter(Boolean);
      ficha.execucaoTexto = execucaoTexto({
        acao: sys.acao, selos: !!sys.selos, alcance: sys.alcance,
        duracao: sys.duracao, chakra: ficha.chakraTexto
      });
      ficha.preRequisitos = texto(sys.preRequisitos)
        ? [linhaGate(texto(sys.preRequisitos), null, !!actor)] : [];
      subtitulo = "Técnica";
    }
  }

  if (subtipo === "hijutsu") {
    const claContainer = claPorId(texto(sys.claId));
    const detalhe = hijutsuPorId(idHijutsuItem(item));
    ficha.catalogo = detalhe ?? claContainer;
    ficha.identidadeDesconhecida = texto(sys.claId) && !claContainer
      ? texto(sys.claId)
      : texto(sys.hijutsuId) && !detalhe
        && !["baikaNinpou", "yamataNoJutsu"].includes(texto(sys.hijutsuId))
        ? texto(sys.hijutsuId) : "";
    ficha.tipoOpcoes = opcoes([
      { valor: "poderRestrito", rotulo: "Poder Restrito" },
      { valor: "aptidoesRestritas", rotulo: "Aptidões Restritas" },
      { valor: "poderEAptidoes", rotulo: "Poder + Aptidões" },
      { valor: "naoConsta", rotulo: "Não consta" }
    ], texto(sys.tipo) || "naoConsta");
    const tipoContainer = detalhe?.tipo
      ?? (claContainer ? tipoContainerCla(claContainer.id) : texto(sys.tipo));
    const tipoRotulo = { poderRestrito: "Poder restrito", aptidoesRestritas: "Aptidões restritas", poderEAptidoes: "Poder + aptidões", naoConsta: "tipo não consta" }[tipoContainer] ?? tipoContainer;
    // PP é conta interna — fora da ficha; campo fica p/ compatibilidade.
    ficha.custoPP = custoPPHijutsu(item);
    ficha.custoPPTooltip = "";
    // Resumo restrito: truncamento fiel da mecânica/descrição do
    // container, sem inventar; completa recolhível na descrição.
    ficha.resumo = resumoAptidao(detalhe?.mecanica || sys.descricao);
    // v3.21.0 (Onda 12): container/clã sem descrição catalogada mostra
    // "não consta" visível em vez de branco (efeitos seguem na lista).
    ficha.descricaoNaoConsta = !ficha.resumo && !texto(sys.descricao);
    ficha.descricaoCatalogo = texto(detalhe?.mecanica) || texto(sys.descricao);
    ficha.chips = [tipoRotulo, `Nv ${sys.nivel ?? 1}`,
      texto(sys.claAssociado) ? `Clã ${texto(sys.claAssociado)}` : ""].filter(Boolean);
    ficha.execucaoTexto = "";
    const preTexto = texto(detalhe?.preRequisitos) || texto(sys.preRequisitos);
    ficha.preRequisitos = preTexto
      ? preTexto.split(";").map((t) => t.trim()).filter(Boolean)
          .map((t) => linhaGate(t, null, !!actor))
      : [];
    ficha.escolha = estadoEscolhaHijutsu(item);
    ficha.escolhaTexto = ficha.escolha.pendente
      ? "Escolha pendente — nenhum efeito rola até escolher."
      : ficha.escolha.definida
        ? `${ficha.escolha.escolhidos.length} efeito(s) escolhido(s) de ${ficha.escolha.porNivel.length} desbloqueado(s) por nível.`
        : "";
    const recurso = RECURSOS_ESPECIAIS.find((r) => r.id === texto(sys.recursoEspecial));
    ficha.recursoEspecialNome = recurso ? `${recurso.nome} — ${recurso.formula}` : "";
    const efeitos = efeitosDoItemHijutsu(item);
    const nivelItem = sys.nivel ?? 1;
    const linha = (e) => {
      const acima = typeof e.nivel === "number" && e.nivel > nivelItem;
      const estado = (e.acao ?? "") === "Aptidão" ? "posse separada (talento)"
        : acima ? "acima do nível"
        : ficha.escolha.pendente ? "escolha pendente"
        : ficha.escolha.escolhidos.includes(e.id) ? "escolhido"
        : ficha.escolha.definida ? "não escolhido" : "por nível";
      return {
        id: e.id, nome: e.nome, nivel: e.nivel ?? null, acao: e.acao ?? "ver texto",
        custoChakra: e.custoChakra ?? null, acima, estado,
        grupo: acima ? "acima"
          : estado === "escolha pendente" || estado === "não escolhido" ? "pendente"
          : "dentro",
        detalhe: juntar([texto(e.acao) !== "Aptidão" ? texto(e.acao) : "",
          typeof e.custoChakra === "number" ? `${e.custoChakra} chakra` : "",
          typeof e.custoVitalidade === "number" ? `${e.custoVitalidade} Vitalidade` : "",
          estado])
      };
    };
    ficha.aptidoes = efeitos.filter((e) => e.acao === "Aptidão").map(linha);
    ficha.poderes = efeitos.filter((e) => e.acao !== "Aptidão" && e.acao !== "Item").map(linha);
    ficha.itens = efeitos.filter((e) => e.acao === "Item").map(linha);
    ficha.gruposEfeitos = [
      ...agruparEfeitos(ficha.poderes, { tituloDentro: "Poderes — escolhidos e disponíveis" })
        .filter((g) => !g.esmaecido),
      ...agruparEfeitos(ficha.aptidoes, { tituloDentro: "Aptidões restritas" })
        .filter((g) => !g.esmaecido),
      ...agruparEfeitos(ficha.itens, { tituloDentro: "Equipamentos" })
        .filter((g) => !g.esmaecido),
      ...agruparEfeitos([...ficha.poderes, ...ficha.aptidoes, ...ficha.itens]
        .filter((l) => l.grupo === "acima"), { tituloDentro: "" })
    ];
    const especies = ESPECIES_KUCHIYOSE.filter((e) =>
      e.exclusiva && (e.exclusiva === item.name || e.exclusiva === texto(sys.claAssociado)));
    ficha.invocacoes = especies.map((e) => ({ id: e.id, nome: e.nome }));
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
    // v2.99.0 — restrito no mesmo desenho da prévia aprovada.
    const restrito = fichaPoderRestrito({ tipoRotulo,
      claNome: texto(sys.claAssociado), nivel: nivelItem,
      poderRestrito: ficha.escolha.poderRestrito });
    ficha.selos = restrito.selos; ficha.slotsRotulo = restrito.slotsRotulo;
    ficha.podeEscolher = restrito.podeEscolher; ficha.nivelItem = nivelItem;
    ficha.slots = [...ficha.poderes, ...ficha.aptidoes, ...ficha.itens]
      .sort((a,b)=>(a.nivel??99)-(b.nivel??99))
      .map((l) => ({ ...l, pendente: l.grupo === "pendente" }));
    ficha.ehJinchuuriki = idHijutsuItem(item) === "jinchuuriki";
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
    ficha.bijuuNome = ficha.bijuuOpcoes.find((o) => o.selecionado && o.valor)?.rotulo ?? "";
    const MODOS_BIJUU = { "": "— nenhum modo ativo —", presenca: "Presença Bijuu", manto: "Manto Bijuu", modo: "Modo Bijuu", forma: "Forma Bijuu", kurama: "Modo Kurama" };
    ficha.modoAtualRotulo = MODOS_BIJUU[texto(sys.modoJinchuuriki)] ?? texto(sys.modoJinchuuriki);
    ficha.temActor = !!actor;
    subtitulo = claContainer ? "Clã (container)" : restrito.subtitulo;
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
    ehAptidaoFicha: subtipo.startsWith("aptidao"),
    ehPoderFicha: SUBTIPOS_PODER.includes(subtipo),
    ehResumoFicha: subtipo.startsWith("aptidao") || SUBTIPOS_PODER.includes(subtipo),
    subtitulo,
    system: sys,
    ficha,
    referencia,
    descricao: sys.descricao ?? "",
    // v2.54.0 — poder catalogado: descrição do catálogo manda (a do
    // item do pack carrega fonte/página e campos mortos). Livre e
    // demais itens: a do item; sem ela, a do catálogo.
    descricaoExibicao: (SUBTIPOS_PODER.includes(subtipo) && ficha.catalogo
      ? ficha.descricaoCatalogo || texto(sys.descricao)
      : texto(sys.descricao) || ficha.descricaoCatalogo) || "",
    // Descrição completa recolhível só quando passa do resumo.
    descricaoCompleta: (() => {
      const completa = (SUBTIPOS_PODER.includes(subtipo) && ficha.catalogo
        ? ficha.descricaoCatalogo || texto(sys.descricao)
        : texto(sys.descricao) || ficha.descricaoCatalogo) || "";
      return descricaoAcrescenta(ficha.resumo, completa) ? completa : "";
    })(),
    editavel,
    // Jogar = leitura limpa; Editar = campos. Sem ator (compêndio/
    // mundo) vale a permissão do documento.
    modoEditar: editavel && (modo ? modo === "editar" : !actor),
    modoJogar: !(editavel && (modo ? modo === "editar" : !actor))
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
  const itemHijutsu = origemRestritaDoItem(
    [...(actor?.items ?? [])].filter((i) => i.type === "hijutsu"),
    origemNome);
  const nivelOrigem = itemHijutsu?.system?.nivel ?? null;
  const acima = typeof efeito?.nivel === "number" && nivelOrigem !== null && efeito.nivel > nivelOrigem;
  const ficha = {
    origemNome,
    origemTipo,
    origemRotulo: origemTipo === "cla" ? `Clã ${origemNome}` : origemNome,
    nivel: efeito?.nivel ?? null,
    acao: efeito?.acao ?? "ver texto",
    // v2.48.0 — chip de chakra só com custo numérico (aptidão
    // passiva não mostra "não consta / varia" — ruído).
    custoChakraTexto: typeof efeito?.custoChakra === "number" ? `${efeito.custoChakra} chakra` : "",
    custoVitalidadeTexto: typeof efeito?.custoVitalidade === "number" ? `${efeito.custoVitalidade} Vitalidade` : "",
    custosPk: efeito?.custosPk ?? null,
    // v2.48.0 — estado em linguagem do jogador, sem "derivado".
    estado: acima ? `Acima do nível do hijutsu (Nv ${nivelOrigem}) — ainda não disponível`
      : actor ? "Disponível" : "",
    acima,
    podeUsar: !!actor && !ehAptidao && (efeito?.acao ?? "") !== "Item",
    efeitoId: efeito?.id ?? "",
    // v2.54.0 — resumo restrito: truncamento fiel da descrição,
    // aptidão e poder (sem inventar); completa recolhível.
    resumo: resumoAptidao(efeito?.descricao),
    chips: [],
    execucaoTexto: "",
    preRequisitos: []
  };
  ficha.chips = [typeof ficha.nivel === "number" ? `Nv ${ficha.nivel}` : ""].filter(Boolean);
  // v2.99.0 — restrito no mesmo desenho: selos de Propriedades.
  ficha.selos = [ficha.origemRotulo,
    typeof ficha.nivel === "number" ? `Nv ${ficha.nivel}` : ""].filter(Boolean)
    .map((rotulo) => ({ rotulo }));
  ficha.execucaoTexto = execucaoTexto({
    acao: ehAptidao ? "" : ficha.acao,
    chakra: juntar([ficha.custoChakraTexto, ficha.custoVitalidadeTexto])
  });
  // Gate restrito sem bloquear: aptidão requerida e par do Mangekyou.
  const talentos = [...(actor?.items ?? [])].filter((i) => i.type === "talento");
  const legado = actor?.system?.claHijutsu?.legado === true;
  const requeridaId = texto(efeito?.requerAptidaoId);
  if (requeridaId) {
    const daOrigem = [...efeitosDeCla(origemNome),
      ...efeitosDoItemHijutsu(itemHijutsu ?? origemNome)];
    const nomeRequerida = daOrigem.find((e) => e.id === requeridaId)?.nome
      ?? aptidaoPorId(requeridaId)?.nome ?? requeridaId;
    ficha.preRequisitos.push(linhaGate(`Aptidão ${nomeRequerida}`,
      actor ? temAptidaoRestritaId(requeridaId, { talentos, legado, nome: nomeRequerida }) : null,
      !!actor));
  }
  if (TECNICAS_MANGEKYOU.includes(efeito?.id ?? "")) {
    const parAtual = actor?.system?.claHijutsu?.parMangekyou ?? "";
    const parNome = parMangekyouPorId(parAtual)?.nome ?? "";
    ficha.preRequisitos.push(linhaGate(
      parNome ? `Par do Mangekyou: ${parNome}` : "Par do Mangekyou escolhido",
      actor ? tecnicasDoParMangekyou(parAtual).includes(efeito.id) : null,
      !!actor));
  }
  if (ehMangekyou(efeito?.id ?? "", efeito?.nome)) ficha.mangekyou = configMangekyou(actor);
  // Sharingan em cadeia (LB p. 180–184): estágio atual e próximo.
  const idx = CADEIA_SHARINGAN.indexOf(efeito?.id ?? "");
  if (idx >= 0) {
    const uchiha = efeitosDeCla("Uchiha");
    const porId = (id) => uchiha.find((e) => e.id === id) ?? null;
    const anterior = idx > 0 ? porId(CADEIA_SHARINGAN[idx - 1]) : null;
    const proximo = idx < CADEIA_SHARINGAN.length - 1 ? porId(CADEIA_SHARINGAN[idx + 1]) : null;
    ficha.cadeia = {
      anterior: anterior ? { id: anterior.id, nome: anterior.nome } : null,
      proximo: proximo ? { id: proximo.id, nome: proximo.nome, nivel: proximo.nivel ?? null } : null
    };
  }
  const recurso = RECURSOS_ESPECIAIS.find((r) => r.id === texto(itemHijutsu?.system?.recursoEspecial));
  ficha.recursoEspecialNome = recurso ? `${recurso.nome} — ${recurso.formula}`
    : efeito?.custosPk ? "Pontos Kami (PK) — 3 × Espírito" : "";
  // v2.54.0 — sem referência/página na ficha de poder (como aptidão).
  const referencia = [];
  return {
    item: { name: efeito?.nome ?? "", type: ehAptidao ? "talento" : "jutsu" },
    nomeItem: efeito?.nome ?? "",
    imgItem: texto(efeito?.img) || EMBLEMA_CLA[chaveCla(origemNome)] || iconeReservaSubtipo(subtipo),
    subtipo,
    ehAptidaoFicha: subtipo.startsWith("aptidao"),
    ehPoderFicha: !ehAptidao,
    ehResumoFicha: true,
    // Origem só no chip (subtítulo não duplica, sem página).
    subtitulo: ehAptidao ? "Aptidão restrita" : `${ficha.origemRotulo} · Técnica restrita`,
    system: {},
    ficha,
    referencia,
    descricao: [efeito?.descricao ?? "", efeito?.evolucao ? `Evolução: ${efeito.evolucao}` : ""].filter(Boolean).join("\n\n"),
    descricaoExibicao: [efeito?.descricao ?? "", efeito?.evolucao ? `Evolução: ${efeito.evolucao}` : ""].filter(Boolean).join("\n\n"),
    descricaoCompleta: (() => {
      const completa = [efeito?.descricao ?? "", efeito?.evolucao ? `Evolução: ${efeito.evolucao}` : ""].filter(Boolean).join("\n\n");
      return descricaoAcrescenta(ficha.resumo, completa) ? completa : "";
    })(),
    editavel: false,
    modoEditar: false,
    modoJogar: true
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
    const e = procurar(efeitosDoItemHijutsu(origemNome))
      ?? procurar(efeitosDoItemHijutsu({ name: "", system: { hijutsuId: origemNome } }));
    if (e) return { efeito: e, origemTipo: "hijutsu", origemNome };
  }
  // Sem origem conhecida: procura nos hijutsus/clã do ator.
  for (const h of actor?.items?.filter?.((i) => i.type === "hijutsu") ?? []) {
    const e = procurar(efeitosDoItemHijutsu(h));
    if (e) return { efeito: e, origemTipo: "hijutsu", origemNome: h.name };
  }
  const claId = claIdDoAtor(actor);
  if (claId) {
    const e = procurar(efeitosDeCla(claId));
    if (e) return { efeito: e, origemTipo: "cla", origemNome: claNomeDoAtor(actor) };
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
    // v2.54.0 — aptidão e poder enxutos: sem a seção Referência
    // (PP/página/catálogo fora da UI).
    options.parts = subtipo.startsWith("aptidao") || SUBTIPOS_PODER.includes(subtipo)
      ? ["cabecalho", subtipo, "descricao"]
      : ["cabecalho", subtipo, "descricao", "referencia"];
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
  /** v3.19.0 — Listener no escopo AbortController da janela:
   * idempotente por elemento+evento+chave; _onClose aborta tudo. */
  _ligar(elemento, evento, handler, opcoes) {
    this._escopoListeners ??= criarEscopoListeners();
    return this._escopoListeners.ligar(elemento, evento, handler, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }
  _onClose(options) {
    this._fecharEscopoListeners();
    super._onClose?.(options);
  }

  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item"],
    // Desenho §2.1: janela menor que a do ator, altura estável.
    position: { width: 460, height: "auto", left: 200, top: 80 },
    window: { resizable: true },
    actions: {
      editarIcone: ShinobiItemSheet.#onEditarIcone,
      escolherEfeitos: ShinobiItemSheet.#onEscolherEfeitos,
      escolherEfeitosHijutsu: ShinobiItemSheet.#onEscolherEfeitosHijutsu,
      abrirEfeito: ShinobiItemSheet.#onAbrirEfeito,
      abrirInvocacao: ShinobiItemSheet.#onAbrirInvocacao,
      usarItem: ShinobiItemSheet.#onUsarItem,
      usarEfeito: ShinobiItemSheet.#onUsarEfeitoRestrito,
      usarAptidao: ShinobiItemSheet.#onUsarAptidao,
      evoluirAptidao: ShinobiItemSheet.#onEvoluirAptidao,
      evoluirPoder: ShinobiItemSheet.#onEvoluirPoder,
      diminuirNivelPoder: ShinobiItemSheet.#onNivelPoder,
      aumentarNivelPoder: ShinobiItemSheet.#onNivelPoder,
      diminuirNivelHijutsu: ShinobiItemSheet.#onNivelHijutsu,
      aumentarNivelHijutsu: ShinobiItemSheet.#onNivelHijutsu,
      alternarEquipada: ShinobiItemSheet.#onAlternarEquipada,
      alternarModoAptidao: ShinobiItemSheet.#onAlternarModoAptidao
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

  /** v3.23.0 — Render parcial da ficha de item: handler que só muda
   * estado/nível/equipada re-renderiza cabeçalho+corpo+descrição
   * (referência só quando existe), sem reconstruir a janela. O
   * submit segue completo (subtipo pode ter mudado no Editar). */
  _renderParcialItem() {
    const subtipo = this._subtipo();
    const partes = subtipo.startsWith("aptidao") || SUBTIPOS_PODER.includes(subtipo)
      ? ["cabecalho", subtipo, "descricao"]
      : ["cabecalho", subtipo, "descricao", "referencia"];
    return this.render({ parts: partes });
  }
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
      editavel: this.isEditable ?? true,
      modo: this._ator()?.sheet?._modo?.() ?? null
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
      this._ligar(inputNome, "change", async () => {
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
    this._renderParcialItem();
  }

  /** Container restrito: diálogo de escolha guardada dos efeitos. */
  static async #onEscolherEfeitosHijutsu(event, target) {
    const actor = this._ator();
    if (!actor) {
      ui.notifications.warn("Escolher efeitos é no container do personagem — arraste o hijutsu para a ficha do ator primeiro.");
      return;
    }
    await abrirDialogoEscolherEfeitosHijutsu(actor, this.item.id);
    this._renderParcialItem();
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
    if (typeof this.item.usar === "function") await this.item.usar({ abrirOpcoesUso: !!event?.shiftKey });
  }

  /** v2.55.0 — Técnica restrita arrastável: uso pelo container/clã. */
  static async #onUsarEfeitoRestrito(event, target) {
    const actor = this._ator();
    if (!actor || typeof actor.usarEfeitoClaHijutsu !== "function") return;
    const res = await actor.usarEfeitoClaHijutsu(texto(this.item.system?.efeitoRestritoId), { abrirOpcoesUso: !!event?.shiftKey });
    if (res && !res.ok && res.motivo) ui.notifications.warn(res.motivo);
  }

  /** v2.48.0 — Usar da ficha da aptidão: mesmo fluxo do HUD. */
  static async #onUsarAptidao(event, target) {
    const actor = this._ator();
    const id = target.dataset.aptidao ?? "";
    if (!actor || !id) return;
    if (id === "diligente") await actor.refazerIniciativaDiligente?.();
    else if (target.dataset.snsId) await actor.usarDescritor?.(target.dataset.snsId);
    else await actor.usarAptidaoCombate?.(id);
    this._renderParcialItem();
  }

  /** v2.48.0 — Evoluir no Editar: sobe o nível (conta interna +2). */
  static async #onEvoluirAptidao(event, target) {
    const det = detalheAptidaoItem(this.item);
    const maximo = det?.nivel3 ? 3 : det?.nivel2 ? 2 : 1;
    const atual = Math.max(1, this.item.system?.nivel ?? 1);
    if (atual < maximo) await this.item.update({ "system.nivel": atual + 1 });
    this._renderParcialItem();
  }

  /** v2.98.0 — Botao de modo da ficha de aptidao: mesmo
   * ativar/desativar do HUD (documents.ativarModo/desativarModo). */
  static async #onAlternarModoAptidao(event, target) {
    const actor = this._ator();
    const id = target.dataset.modo ?? "";
    if (!actor || !id) return;
    const res = lerModos(actor)[id]
      ? await actor.desativarModo(id)
      : await actor.ativarModo(id, { golpes: 2 });
    if (res && !res.ok && res.motivo) ui.notifications.warn(res.motivo);
    this._renderParcialItem();
  }

  /** v2.51.0 — Evoluir o poder (+1 nível comprado/PP, avisos sem bloquear). */
  static async #onEvoluirPoder(event, target) {
    const actor = this._ator();
    if (!actor || typeof actor.evoluirPoder !== "function") return;
    const res = await actor.evoluirPoder(texto(this.item.system?.poderId));
    if (res?.ok) ui.notifications.info(`${this.item.name} Nv ${res.nivel}.`);
    else if (res?.motivo) ui.notifications.warn(res.motivo);
    this._renderParcialItem();
  }

  /** v2.99.0 — Nível −/+ da ficha de poder (prévia): passa pelo
   * atualizarPoder do ator (escolhas/técnicas sincronizam; avisos
   * de PP/limite sem bloquear, como evoluir). */
  static async #onNivelPoder(event, target) {
    const actor = this._ator();
    if (!actor || typeof actor.atualizarPoder !== "function") return;
    const poderId = texto(this.item.system?.poderId);
    const atual = nivelCompradoValido(this.item);
    const delta = target.dataset.action === "aumentarNivelPoder" ? 1 : -1;
    const novo = Math.max(1, Math.min(10, atual + delta));
    if (novo === atual) return;
    const grupo = typeof actor.gruposPoderes === "function"
      ? actor.gruposPoderes().find((g) => g.poderId === poderId) : null;
    const res = await actor.atualizarPoder(poderId,
      { nivel: novo, escolhas: grupo?.escolhasPoder ?? escolhasPoderItem(this.item) });
    if (res && !res.ok && res.motivo) ui.notifications.warn(res.motivo);
    this._renderParcialItem();
  }

  /** v2.99.0 — Nível −/+ do container restrito: mesmo campo do
   * Editar (system.nivel 0–10), sem automação nova. */
  static async #onNivelHijutsu(event, target) {
    const atual = Math.max(0, Math.min(10, this.item.system?.nivel ?? 1));
    const delta = target.dataset.action === "aumentarNivelHijutsu" ? 1 : -1;
    const novo = Math.max(0, Math.min(10, atual + delta));
    if (novo !== atual) await this.item.update({ "system.nivel": novo });
    this._renderParcialItem();
  }

  /** v2.96.0 — Botao Equipada/Equipar da ficha de arma (previa):
   * passa pela automacao do ator (uma arma por grupo). */
  static async #onAlternarEquipada(event, target) {
    if (!(this.isEditable ?? true)) return;
    const actor = this._ator();
    if (this.item.system?.equipada) await this.item.update({ "system.equipada": false });
    else if (actor && typeof actor.equiparArma === "function") await actor.equiparArma(this.item);
    else await this.item.update({ "system.equipada": true });
    this._renderParcialItem();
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
    // v2.56.0 — nível conhecido do efeito preso a [mínimo do
    // efeito, comprado do poder]; nível usado é transitório do
    // diálogo de uso, não campo do item.
    if (dados["system.nivelComprado"] !== undefined && this.item.type === "jutsu") {
      const efeito = efeitoComumPorId(texto(this.item.system?.efeitoId));
      if (efeito) {
        const comprado = actor && typeof actor.nivelPoderComum === "function"
          ? actor.nivelPoderComum(efeito.poderId) : 0;
        dados["system.nivelComprado"] = nivelUsadoValido(Number(dados["system.nivelComprado"]) || efeito.nivel,
          { minimo: efeito.nivel ?? 1, comprado: comprado || 10 });
      } else {
        dados["system.nivelComprado"] = Math.max(0, Math.min(10, Number(dados["system.nivelComprado"]) || 0));
      }
    }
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
  /** v3.19.0 — Listener no escopo AbortController da janela:
   * idempotente por elemento+evento+chave; _onClose aborta tudo. */
  _ligar(elemento, evento, handler, opcoes) {
    this._escopoListeners ??= criarEscopoListeners();
    return this._escopoListeners.ligar(elemento, evento, handler, opcoes);
  }
  _fecharEscopoListeners() {
    this._escopoListeners?.abortar();
    this._escopoListeners = null;
  }
  _onClose(options) {
    this._fecharEscopoListeners();
    super._onClose?.(options);
  }

  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "item", "efeito-restrito"],
    position: { width: 460, height: "auto", left: 200, top: 80 },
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
    const res = await this._actor.usarEfeitoClaHijutsu(this._efeito?.id ?? "", { abrirOpcoesUso: !!event?.shiftKey });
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
    ficha._actor = actor ?? null;
  }
  ficha.render({ force: true });
  return ficha;
}
