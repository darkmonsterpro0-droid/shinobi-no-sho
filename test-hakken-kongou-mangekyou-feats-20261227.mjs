// Bugs do teste ao vivo hijutsus (2026-12-27, 19 fichas):
// 1. Hakken ligou e gastou 2 chakra, botão seguiu "desligado":
//    estado dos sentidos é gravado em flags com chave snsId COM
//    pontos ("sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu"); o
//    update do Foundry expande chave com ponto em objeto aninhado
//    e a leitura por chave exata não acha — sentido nunca fica ligado.
// 2. Kongou Fuusa: Roll só avisava "não é rolado aqui" — descritor
//    diz superfície ação/rolável (plano completo CD), mas o executor
//    recusava qualquer efeito com acao "Aptidão".
// 3. Mangekyou: Amaterasu etc. escolhidos no container não aparecem
//    em Poderes (só Mímica/Hipnose) — sem par gravado, a visibilidade
//    ignorava a escolha já registrada no container; e o diálogo de
//    escolha oferecia técnica fora do par (legado forçado).
// 4. Feats "No feats yet" com aptidões restritas adquiridas — a
//    lista exclui restritas (decisão v2.63.3, sem seção Restritas),
//    mas o estado vazio afirmava que não há aptidão nenhuma.
import { readFileSync } from "node:fs";
import * as sensores from "./module/sensores.mjs";
import { apresentacaoEfeito, descritorPorSnsId } from "./module/automacao.mjs";
import { efeitosDeCla, efeitoClaHijutsuVisivel } from "./module/config.mjs";
import { planoConsequenciaRestrito } from "./module/restritos-consequencia.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const sheet = readFileSync(new URL("./module/sheets/actor-sheet.mjs", import.meta.url), "utf8");
const dialogo = readFileSync(new URL("./module/dialogo-poder.mjs", import.meta.url), "utf8");
const tplApt = readFileSync(new URL("./templates/actor/aptidoes.hbs", import.meta.url), "utf8");
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));

// 1 — Hakken: estado gravado sobrevive à expansão de chave com ponto
const HAKKEN = "sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu";
const ctxHakken = (estado) => sensores.sentidosDoAtor({
  rastrear: 1, espirito: 0, posse: { hakken: true }, modos: {},
  estado, statuses: [], sentidosAnulados: []
}).find((s) => s.snsId === HAKKEN);
// forma que o Foundry devolve depois de expandir a chave com ponto
const expandido = { sns: { "efeito-restrito": { "cla-inuzuka":
  { hakkenNoJutsu: { ligado: true, sensorExpira: null } } } } };
t("Hakken ligado na flag expandida pelo Foundry (legado aninhado)",
  ctxHakken(expandido)?.ligado === true && ctxHakken(expandido)?.ativo === true);
t("helpers de estado de sentidos existem (gravar sem ponto na chave)",
  typeof sensores.estadoSentidosParaGravar === "function"
  && typeof sensores.estadoSentidosDoGravado === "function");
if (typeof sensores.estadoSentidosParaGravar === "function") {
  const gravavel = sensores.estadoSentidosParaGravar(
    { [HAKKEN]: { ligado: true, sensorExpira: null } });
  t("chave gravável sem ponto (update não expande)",
    Object.keys(gravavel).every((k) => !k.includes(".")));
  t("ida e volta gravar→ler preserva ligado",
    sensores.estadoSentidosDoGravado(gravavel)?.[HAKKEN]?.ligado === true
    && ctxHakken(gravavel)?.ligado === true);
  t("leitura do legado aninhado reconstrói a chave snsId",
    sensores.estadoSentidosDoGravado(expandido)?.[HAKKEN]?.ligado === true);
}
t("documents grava/lê sentidos pelos helpers (sem chave crua)",
  /estadoSentidosParaGravar/.test(doc) && /estadoSentidosDoGravado/.test(doc));

// 2 — Kongou Fuusa rolável de verdade (descritor × executor × plano)
const dKongou = descritorPorSnsId("sns.efeito-restrito.cla-uzumaki.kongouFuusa");
t("descritor Kongou é ação rolável custo 7",
  dKongou?.tipoSuperficie === "acao"
  && apresentacaoEfeito(dKongou.snsId, { acao: "Aptidão" }).rolavel === true);
t("plano Kongou completo com gate CD existe",
  planoConsequenciaRestrito("uzumaki", "kongouFuusa",
    { nivelUsado: 10, atributos: { espirito: 14 } })?.ataque === "cd");
t("executor não recusa Aptidão de superfície ação (Kongou/Saimin)",
  !/if \(\(efeito\.acao \?\? ""\) === "Aptidão"\) return/.test(doc)
  && /tipoSuperficie !== "acao"/.test(doc.slice(doc.indexOf("async usarEfeitoClaHijutsu"))));

// 3 — Mangekyou escolhido no container aparece; fora do par, não
const talentos = ["sharinganNv1", "nidanSharingan", "sandanSharingan",
  "mangekyouSharingan", "eienNoMangekyouSharingan"]
  .map((id) => ({ type: "talento", name: id, system: { aptidaoId: id } }));
const container = { type: "hijutsu", name: "Clã Uchiha", system: {
  claId: "uchiha", nivel: 10, escolhaDefinida: true,
  efeitosEscolhidos: ["mimicaSharingan", "hipnoseSharingan",
    "amaterasu", "tsukuyomi", "susanoo"] } };
const visivel = (id, extra = {}) => efeitoClaHijutsuVisivel(
  efeitosDeCla("uchiha").find((e) => e.id === id),
  { talentos, legado: false, parMangekyou: "", container, ...extra });
t("Amaterasu escolhido no container visível sem par gravado",
  visivel("amaterasu") === true && visivel("tsukuyomi") === true
  && visivel("susanoo") === true);
t("Kamui/Kagutsuchi não escolhidos seguem invisíveis",
  visivel("kamui") === false && visivel("kagutsuchi") === false);
t("par gravado manda: escolhido fora do par não aparece",
  visivel("amaterasu", { parMangekyou: "kamui" }) === false
  && visivel("susanoo", { parMangekyou: "kamui" }) === true);
t("diálogo de escolha não força legado (não oferece fora do par)",
  !/efeitoClaHijutsuVisivel\(e, \{ \.\.\.posse, legado: true \}\)/.test(dialogo));

// 4 — Feats vazio honesto com restritas possuídas
t("ficha conta aptidões restritas possuídas p/ o estado vazio",
  /aptidoesRestritasPossuidas/.test(sheet));
t("template do vazio distingue restritas possuídas de nenhuma",
  /aptidoesRestritasPossuidas/.test(tplApt)
  && /SemAptidoesComRestritas/.test(tplApt));
t("i18n da mensagem nova em pt e en",
  typeof pt.SHINOBI?.SemAptidoesComRestritas === "string"
  && typeof en.SHINOBI?.SemAptidoesComRestritas === "string");

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
