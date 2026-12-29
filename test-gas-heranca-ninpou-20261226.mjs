// Dúvida 5 (2026-12-26) + decisão 2 (2026-12-28): a linha
// "Efeitos Permitidos: Todos os efeitos de Ninpou; Imergir
// (Doton)…" do poder manda (Mokuton LB p.175, Hyouton H1 p.19,
// Shouton H2 p.124, Jiton II H2 pp.65/67). Herança = lista LB
// do Ninpou (17, LB pp.95–98, incl. Lança/Correnteza) + extras
// nomeados + listados GAS p.48–55 da origem. Efeito novo GAS
// (Desastre, Cegante…) só entra se o Guia listar p/ a origem.
import { efeitosDeCla, efeitosDeHijutsu, efeitosEscolhiveisPoderComum, NINPOU_NOVOS_POR_ORIGEM }
  from "./module/config.mjs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

const universal = efeitosEscolhiveisPoderComum("ninpou")
  .filter((e) => !e.disponivel?.length).map((e) => e.id);
check("universais sem disponivel existem (10, subconjunto)", universal.length === 10);

const origens = {
  senju: efeitosDeCla("senju").map((e) => e.id),
  yuki: efeitosDeCla("yuki").map((e) => e.id),
  shouton: efeitosDeHijutsu("shouton").map((e) => e.id),
  jiton2: efeitosDeHijutsu("jiton2").map((e) => e.id)
};
for (const [origem, ids] of Object.entries(origens)) {
  check(`${origem}: todos os universais presentes`,
    universal.every((id) => ids.includes(id)));
  check(`${origem}: listados GAS presentes`,
    (NINPOU_NOVOS_POR_ORIGEM[origem] ?? []).every((id) => ids.includes(id)));
  check(`${origem}: com Lança/Correnteza/Criar Arma (lista Ninpou)`,
    ["lanca", "correnteza", "criarArma", "restringente", "barreira",
     "nuvem", "algemar"].every((id) => ids.includes(id)));
  check(`${origem}: sem Inflamável (fora do Ninpou, não nomeado)`,
    !ids.includes("inflamavel"));
  check(`${origem}: sem duplicado`, new Set(ids).size === ids.length);
}
// Desastre (GAS p.55–56): só Yuki e Jiton II listados.
check("Desastre fora do Senju", !origens.senju.includes("desastre"));
check("Desastre fora do Shouton", !origens.shouton.includes("desastre"));
check("Desastre no Yuki (listado)", origens.yuki.includes("desastre"));
check("Desastre no Jiton II (listado)", origens.jiton2.includes("desastre"));
// Cegante: listado Senju/Yuki/Shouton, não Jiton II.
check("Cegante fora do Jiton II", !origens.jiton2.includes("cegante"));
check("Cegante no Senju (listado)", origens.senju.includes("cegante"));
// Projetar/Repelir listados nos quatro.
check("Projetar/Repelir nos quatro",
  Object.values(origens).every((ids) => ids.includes("projetar") && ids.includes("repelir")));
// Extras da regra própria de cada um seguem (não são herança Ninpou).
check("Imergir segue nos quatro",
  Object.values(origens).every((ids) => ids.includes("imergir")));
check("Pele de Pedra segue no Shouton", origens.shouton.includes("peleDePedra"));
check("Colisão de Ondas segue no Jiton II", origens.jiton2.includes("colisaoDeOndas"));
// Hibon não é a dúvida: segue Ninpou inteiro (LB p.212).
check("Hibon segue com Desastre/Lança (Ninpou inteiro)",
  efeitosDeHijutsu("hibon").some((e) => e.id === "desastre")
  && efeitosDeHijutsu("hibon").some((e) => e.id === "lanca"));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
