// Decisão 2 Ricardo 2026-12-28: poder sem lista própria herda a
// lista do Ninpou (LB pp.95–98). Efeito disponível ao Ninpou,
// mesmo também de outro elemento, entra; efeito sem Ninpou
// (Inflamável: Fuuton/Katon/Suiton) não entra. Efeitos novos do
// GAS pp.48–56 seguem a lista de origens do próprio Guia
// (NINPOU_NOVOS_POR_ORIGEM), não a herança genérica.
const CFG = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

const LB_NINPOU = ["canhao", "criarArma", "orbe", "raio", "restringente",
  "barreira", "flechas", "lanca", "ricochete", "coluna", "energizar",
  "nuvem", "soproDestrutivo", "correnteza", "missil", "ondaExplosiva",
  "algemar"];
const universal = CFG.efeitosNinpouUniversal().map((e) => e.id);
t("herança = lista LB do Ninpou (17, incl. Lança/Correnteza)",
  JSON.stringify([...universal].sort()) === JSON.stringify([...LB_NINPOU].sort()));
t("sem Inflamável/Meteoros/Venenoso (sem Ninpou)",
  !["inflamavel", "meteoros", "venenoso"].some((id) => universal.includes(id)));
t("sem efeitos novos GAS na herança genérica",
  !["projetar", "repelir", "cegante", "desastre", "danoContinuo",
    "deslocamentoVacuo", "purificar"].some((id) => universal.includes(id)));

for (const [origem, lista] of [["senju", CFG.efeitosDeCla("senju")],
    ["yuki", CFG.efeitosDeCla("yuki")],
    ["shouton", CFG.efeitosDeHijutsu("shouton")],
    ["jiton2", CFG.efeitosDeHijutsu("jiton2")]]) {
  const ids = lista.map((e) => e.id);
  t(`${origem} escolhe os 17 do Ninpou`,
    LB_NINPOU.every((id) => ids.includes(id)));
  t(`${origem} sem Inflamável`, !ids.includes("inflamavel"));
}
// GAS por origem continua: Desastre só Yuki/Jiton II, Cegante fora do Jiton II.
t("Desastre GAS: Yuki/Jiton II sim, Senju/Shouton não",
  CFG.efeitosDeCla("yuki").some((e) => e.id === "desastre")
  && CFG.efeitosDeHijutsu("jiton2").some((e) => e.id === "desastre")
  && !CFG.efeitosDeCla("senju").some((e) => e.id === "desastre")
  && !CFG.efeitosDeHijutsu("shouton").some((e) => e.id === "desastre"));
t("Cegante GAS fora do Jiton II, dentro do Senju",
  !CFG.efeitosDeHijutsu("jiton2").some((e) => e.id === "cegante")
  && CFG.efeitosDeCla("senju").some((e) => e.id === "cegante"));
// Poder com lista própria não ganha a do Ninpou por cima.
const shakuton = CFG.efeitosDeHijutsu("shakuton").map((e) => e.id);
t("Shakuton (lista própria H2 p.122) sem Criar Arma/Algemar",
  !shakuton.includes("criarArma") && !shakuton.includes("algemar")
  && shakuton.includes("nuvem") && shakuton.includes("meteoros"));
t("Kibaku mantém Inflamável da lista própria",
  CFG.efeitosDeHijutsu("kibakuNendo").some((e) => e.id === "inflamavel"));
// Gate de uso lê a mesma lista: escolhido usa, fora recusa (null).
t("gate: Senju Criar Arma resolve, Inflamável não",
  !!CFG.efeitoRestritoPorOrigem("cla", "senju", "criarArma")
  && !CFG.efeitoRestritoPorOrigem("cla", "senju", "inflamavel"));
t("gate: Jiton II Barreira resolve, Venenoso não",
  !!CFG.efeitoRestritoPorOrigem("hijutsu", "jiton2", "barreira")
  && !CFG.efeitoRestritoPorOrigem("hijutsu", "jiton2", "venenoso"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
