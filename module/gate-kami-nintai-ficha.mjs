/**
 * gate-kami-nintai-ficha.mjs — gate de compra Kamijutsu/
 * Nintaijutsu (+ visibilidade Rinnegan) na superfície
 * (Frente 3 R38, gancho R37). O executor já recusa no uso
 * (R37, documents._motivoGateKamijutsuNintaijutsu lendo os
 * planos); aqui é só o aviso na compra — padrão da casa
 * p/ gate de aquisição (Zetsu R11, Aburame R12): AVISA,
 * nunca bloqueia, legado preservado e nada é apagado.
 * Sem página/fonte no texto do jogador (diálogo/aba);
 * card/tooltip mantêm a fonte.
 *
 * Números vêm dos planos puros (planoKamijutsuH1/
 * planoNintaijutsuH1/planoRinneganH1, automacao.mjs) —
 * fonte única, nada copiado. R39: pré-requisitos do
 * Shikigami no Mai (H1 p. 60) expostos em
 * planoKamijutsuH1().shikigami — tabela mínima caiu.
 *
 * Puro e sem Foundry: devolve [{ chave, args }] e a ficha
 * formata com game.i18n (pt+en). Identidade pelos ids do
 * catálogo (hijutsuId/aptidaoId/efeitosEscolhidos), nunca
 * pelo nome exibido — nome só entra como exibição. Valor
 * de contexto desconhecido (null/ausente) não inventa
 * aviso, como no Aburame.
 */
import { idHijutsuItem, idAptidaoItem, efeitosEscolhidosItem }
  from "./config.mjs";
import { EFEITOS_HIJUTSU } from "./efeitos-hijutsu.mjs";
import { planoKamijutsuH1, planoNintaijutsuH1, planoRinneganH1 }
  from "./automacao.mjs";

// Pré do Shikigami lido do plano (R39, fonte única).
const preShikigamiDoPlano = () => Object.fromEntries(
  Object.entries(planoKamijutsuH1({}).shikigami?.niveis ?? {})
    .map(([nivel, pre]) => [`shikigamiNoMaiNivel${nivel}`, {
      kami: pre.kamiNinpou, arteOuEspirito: pre.arteOuEspirito,
      ...(pre.evolucaoDe
        ? { evolucaoDe: `shikigamiNoMaiNivel${pre.evolucaoDe}` }
        : {}) }]));
const IDS_GATE = new Set([
  "kamiNinpou", "anjoDePapel", "julgamento", "emissarioDivino",
  "nintaijutsuPoder", "hellStab",
  "armaduraDeRaiosNivel1", "armaduraDeRaiosNivel2",
  "armaduraDeRaiosNivel3",
  "rinneganAptidao", "shurado", "jigokudo", "ningendo", "gakido",
  "velocista", "ataqueEmMovimento",
  "shikigamiNoMaiNivel1", "shikigamiNoMaiNivel2"
]);
const nomeCatalogo = (origem, id) =>
  (EFEITOS_HIJUTSU[origem] ?? []).find((e) => e.id === id)?.nome
  ?? id;
const numero = (v) => Number.isFinite(Number(v))
  && v !== null && v !== undefined && v !== "" ? Number(v) : null;
const ehContainer = (i, id) => i?.type === "hijutsu"
  && idHijutsuItem(i) === id;

/** O item entrando toca o gate? (drop alheio num legado não
 * re-avisa — o aviso persistente da aba já cobre. Velocista/
 * Ataque em Movimento entram: comprá-los pode calar o aviso
 * do Nintaijutsu, e a ficha reavalia na hora.) */
export function itemTocaGateKamiNintai(item) {
  if (!item || typeof item !== "object") return false;
  return ehContainer(item, "kamijutsu")
    || ehContainer(item, "nintaijutsu")
    || ehContainer(item, "rinnegan")
    || (item.type === "talento" && IDS_GATE.has(idAptidaoItem(item)))
    || efeitosEscolhidosItem(item).some((id) => IDS_GATE.has(id));
}

/**
 * Avisos do gate p/ os itens atuais (+ itemNovo no drop).
 * @param {object} ctx valores relidos da ficha pela superfície:
 *   forca, espirito, arte, fuuinjutsu, ocultismo, mecanismos,
 *   concentracao, temVelocista, temAtaqueEmMovimento
 *   (ausente/null = desconhecido, não avisa).
 * @returns {{chave:string, args:object}[]}
 */
export function avisosGateKamiNintai(itens, ctx = {},
  itemNovo = null) {
  const lista = [...(Array.isArray(itens) ? itens : []), itemNovo]
    .filter((i) => i && typeof i === "object");
  const c = ctx && typeof ctx === "object" ? ctx : {};
  // Posse por id + origem (talento x escolhido): o Anjo só é
  // cobrado de Julgamento/Emissário escolhido com escolha
  // definida ou comprado como talento — legado sem escolha
  // definida não cunha aviso (espelho do executor R37).
  const posse = new Map();
  for (const i of lista) {
    if (i.type === "talento" && IDS_GATE.has(idAptidaoItem(i)))
      posse.set(idAptidaoItem(i), "talento");
    for (const id of efeitosEscolhidosItem(i))
      if (IDS_GATE.has(id) && !posse.has(id))
        posse.set(id, ehContainer(i, "kamijutsu")
          && i.system?.escolhaDefinida !== true
          ? "escolhido-legado" : "escolhido");
  }
  const containerKami = lista.find((i) => ehContainer(i, "kamijutsu"));
  const containerNintai = lista.find(
    (i) => ehContainer(i, "nintaijutsu"));
  const containerRinnegan = lista.find(
    (i) => ehContainer(i, "rinnegan"));
  if (!posse.size && !containerKami && !containerNintai
    && !containerRinnegan) return [];
  const avisos = [];
  // Nível do poder: sem container é 0 (não possui); container
  // legado sem nível válido é desconhecido (não avisa número).
  const nivelPoder = (container) => !container ? 0
    : numero(container.system?.nivel);
  const nivelKami = nivelPoder(containerKami);
  const nivelNintai = nivelPoder(containerNintai);
  const nivelShikigami = posse.has("shikigamiNoMaiNivel2") ? 2
    : posse.has("shikigamiNoMaiNivel1") ? 1 : 0;

  // --- Kamijutsu: Shikigami no Mai (pré do plano, R39) ---
  for (const [id, pre] of Object.entries(preShikigamiDoPlano())) {
    if (!posse.has(id)) continue;
    if (pre.evolucaoDe && !posse.has(pre.evolucaoDe)) {
      avisos.push({ chave: "SHINOBI.Loc.NotifShikigamiEvolucao",
        args: { nome: nomeCatalogo("kamijutsu", id),
          anterior: nomeCatalogo("kamijutsu", pre.evolucaoDe) } });
    }
    const faltas = [];
    if (nivelKami !== null && nivelKami < pre.kami)
      faltas.push(`Kami Ninpou ${pre.kami}`);
    if (pre.arteOuEspirito) {
      const arte = numero(c.arte), esp = numero(c.espirito);
      if (arte !== null && esp !== null
        && Math.max(arte, esp) < pre.arteOuEspirito)
        faltas.push(`Arte ou Espírito ${pre.arteOuEspirito}`);
    }
    if (faltas.length) {
      avisos.push({
        chave: "SHINOBI.Loc.NotifShikigamiPreRequisitos",
        args: { nome: nomeCatalogo("kamijutsu", id),
          exigencia: faltas.join("; ") } });
    }
  }

  // --- Kamijutsu: Anjo/Julgamento/Emissário (plano) ---
  const planoKami = planoKamijutsuH1({ nivelShikigami });
  const avisoEfeito = (id, exigencia) => avisos.push({
    chave: "SHINOBI.Loc.NotifKamiEfeitoPreRequisito",
    args: { nome: nomeCatalogo(
      id === "hellStab" || id.startsWith("armaduraDeRaios")
        ? "nintaijutsu" : "kamijutsu", id), exigencia } });
  if (posse.has("anjoDePapel")
    && planoKami.anjoDePapel.preRequisitoShikigami
    && nivelShikigami < 1)
    avisoEfeito("anjoDePapel", "Shikigami no Mai");
  for (const [id, pre] of [["julgamento",
      planoKami.julgamento.preRequisitos],
    ["emissarioDivino", planoKami.emissarioDivino.preRequisitos]]) {
    if (!posse.has(id)) continue;
    if (nivelShikigami < pre.shikigamiNivel)
      avisoEfeito(id, `Shikigami no Mai nível ${pre.shikigamiNivel}`);
    if (pre.anjoDePapel && !posse.has("anjoDePapel")
      && posse.get(id) !== "escolhido-legado")
      avisoEfeito(id, nomeCatalogo("kamijutsu", "anjoDePapel"));
    const fuuin = numero(c.fuuinjutsu);
    if (pre.fuuinjutsu && fuuin !== null && fuuin < pre.fuuinjutsu)
      avisoEfeito(id, `Fuuinjutsu ${pre.fuuinjutsu}`);
  }

  // --- Nintaijutsu: pré do poder + Hell Stab + Armadura ---
  const planoNintai = planoNintaijutsuH1({});
  if (containerNintai || posse.has("nintaijutsuPoder")) {
    const pre = planoNintai.preRequisitos;
    const faltas = [];
    const forca = numero(c.forca);
    if (forca !== null && forca < pre.forca)
      faltas.push(`Força ${pre.forca}`);
    const temApt = { velocista: c.temVelocista,
      ataqueEmMovimento: c.temAtaqueEmMovimento };
    const nomesApt = { velocista: "Velocista",
      ataqueEmMovimento: "Ataque em Movimento" };
    for (const id of pre.aptidoes)
      if (temApt[id] === false && !posse.has(id))
        faltas.push(nomesApt[id] ?? id);
    if (faltas.length) {
      avisos.push({
        chave: "SHINOBI.Loc.NotifNintaijutsuPreRequisitos",
        args: { exigencia: faltas.join("; ") } });
    }
  }
  if (posse.has("hellStab")
    && planoNintai.efeitos.hellStab.preRequisitoArmaduraDeRaios
    && ![1, 2, 3].some((nv) =>
      posse.has(`armaduraDeRaiosNivel${nv}`)))
    avisoEfeito("hellStab", "Armadura de Raios");
  for (const nivel of planoNintai.armaduraDeRaios.niveis) {
    const id = `armaduraDeRaiosNivel${nivel.nivel}`;
    if (!posse.has(id)) continue;
    const faltas = [];
    if (nivelNintai !== null
      && nivelNintai < nivel.preRequisitos.nintaijutsu)
      faltas.push(`Nintaijutsu ${nivel.preRequisitos.nintaijutsu}`);
    const esp = numero(c.espirito);
    if (esp !== null && esp < nivel.preRequisitos.espirito)
      faltas.push(`Espírito ${nivel.preRequisitos.espirito}`);
    if (faltas.length) avisoEfeito(id, faltas.join("; "));
  }

  // --- Rinnegan: Caminhos com pré no plano (visibilidade;
  // Chikushōdō em diante ainda sem plano — sem aviso cunhado) ---
  const planoRinnegan = planoRinneganH1({});
  const temRinnegan = !!containerRinnegan
    || posse.has("rinneganAptidao");
  const rotulos = { ocultismo: "Ocultismo",
    mecanismos: "Mecanismos", espirito: "Espírito",
    concentracao: "Concentração" };
  for (const caminho of ["shurado", "jigokudo", "ningendo",
    "gakido"]) {
    if (!posse.has(caminho)) continue;
    const pre = planoRinnegan[caminho]?.preRequisitos;
    if (!pre) continue;
    const faltas = [];
    if (pre.rinnegan && !temRinnegan) faltas.push("Rinnegan");
    for (const [campo, rotulo] of Object.entries(rotulos)) {
      const atual = numero(c[campo]);
      if (pre[campo] && atual !== null && atual < pre[campo])
        faltas.push(`${rotulo} ${pre[campo]}`);
    }
    if (faltas.length) {
      avisos.push({
        chave: "SHINOBI.Loc.NotifRinneganCaminhoPreRequisitos",
        args: { nome: nomeCatalogo("rinnegan", caminho),
          exigencia: faltas.join("; ") } });
    }
  }
  return avisos;
}
