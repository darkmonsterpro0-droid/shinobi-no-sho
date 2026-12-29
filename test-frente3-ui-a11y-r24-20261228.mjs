// Frente 3 R24 — UI/a11y/i18n (loop 2026-12-28 rodada 24).
// (1) Tiles Jinchuuriki/Bijuu: custoChakra null (catálogo R23
//     F2: 9 exclusivos = nível usado; Tinta/Cauda/Kagenade não
//     consta) caía em `?? 0` e exibia "sem custo" mentindo.
//     Bijuu não-Jinchuuriki idem, pior: executor debita nível
//     (Sangoshou/Manto/Vulcão/Bolhas), custoForcaVapor,
//     custoEspelhoAgua (mín. 3) e nível usado (Ebulição) e o
//     tile dizia "sem custo". Número vem do catálogo/executor,
//     nenhum cunhado; seletor de Vitalidade NÃO entra nos 9
//     (executor sem opts — controle morto mentiria).
// (2) Senjutsu: bônus Nv2 Chakra +20/Vitalidade +30 custam
//     1 Chakra Senjutsu (plano custoSenjutsu: 1, GAS p.18–19),
//     Sensor Maximizado 2, bônus da lista 1 cada — custo não
//     aparecia nem visível nem no aria-label.
// (3) CSS camada R24 p/ labels Jin/Bijuu sem classe e botões
//     Senjutsu com custo; i18n paridade, zero chave morta,
//     Principal intocada.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(JSON.parse(ler("./lang/pt-BR.json")));
const E = plano(JSON.parse(ler("./lang/en.json")));
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
const hud = ler("./module/hud/combat-hud.mjs");
const tplBijuu = ler("./templates/hud/bijuu.hbs");
const tplPoderes = ler("./templates/hud/poderes.hbs");
const css = ler("./styles/sistema.css");
const config = await import("./module/config.mjs");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// Catálogo (só leitura): os null que a superfície precisa tratar.
const exclusivos = config.TABELAS_BIJUU.flatMap((b) => b.efeitos ?? []);
const nulosJin = exclusivos.filter((e) => e.custoChakra === null)
  .map((e) => e.id).sort();
ok(nulosJin.length >= 12,
  `exclusivos Jinchuuriki custo null no catálogo: ${nulosJin.join(",")}`);
const NIVEL_USADO_JIN = ["armaduraAreia", "casuloFios",
  "corrosaoLesma", "piramide", "poDePrata", "prisaoAreia",
  "redeDeFios", "selamentoPolvo", "terceiroOlho"];
for (const id of NIVEL_USADO_JIN)
  ok(nulosJin.includes(id), `${id} null = nível usado (R23 F2)`);
for (const id of ["caudaMorta", "kagenade", "tintaPolvo"])
  ok(nulosJin.includes(id), `${id} null = não consta (R23 F2)`);

// (1a) Contexto Jinchuuriki conhece os 9 nível-usado e os 3
// não-consta; null nunca vira "sem custo".
ok(hud.includes("CUSTO_NIVEL_USADO_JIN"),
  "contexto HUD conhece exclusivos custo = nível usado");
for (const id of NIVEL_USADO_JIN)
  ok(hud.includes(`"${id}"`), `${id} no conjunto nível-usado do HUD`);
ok(hud.includes("CustoNaoConstaMesa"),
  "não-consta ganha texto honesto (não 'sem custo')");
ok(/const naoConsta = e\.custoChakra === null/.test(hud)
  && /: naoConsta\n/.test(hud),
  "null não-consta tem ramo próprio de texto (não 'sem custo')");

// (1b) Bijuu não-Jinchuuriki: custo efetivo do executor/catálogo.
const bijuuNulos = config.PODERES_BIJUU
  .flatMap((p) => p.efeitos ?? [])
  .filter((e) => e.custoChakra === null).map((e) => e.id);
ok(bijuuNulos.length >= 8,
  `efeitos Bijuu custo null: ${bijuuNulos.join(",")}`);
ok(hud.includes("custoForcaVapor") && hud.includes("custoEspelhoAgua"),
  "HUD importa as fórmulas únicas do config (sem duplicar)");
ok(hud.includes("custoEfetivo") && tplBijuu.includes("e.custoEfetivo"),
  "tile Bijuu usa custoEfetivo no selo data-custo-chakra");
ok(hud.includes("CustoEspelhoAguaTexto"),
  "Espelho de Água mostra fórmula (anulada, mín. 3), não 'sem custo'");

// (2) Senjutsu custo visível + aria.
ok(tplPoderes.includes("senjutsu-custo-hud"),
  "botões Senjutsu com custo ganham classe da camada R24");
ok((tplPoderes.match(/1 \{\{localize "SHINOBI\.Hud\.ChakraSenjutsu"\}\}/g)
  ?? []).length >= 4,
  "1 Chakra Senjutsu visível/aria nos bônus Nv2 e da lista");
ok(tplPoderes.includes('2 {{localize "SHINOBI.Hud.ChakraSenjutsu"}}'),
  "Sensor Maximizado mostra 2 Chakra Senjutsu");

// (3) i18n novas: existem, pt≠en, usadas.
for (const chave of ["SHINOBI.Loc.CustoNaoConstaMesa",
    "SHINOBI.Loc.CustoEspelhoAguaTexto",
    "SHINOBI.Loc.CustoNivelUsadoTexto"]) {
  ok(chave in P && chave in E, `${chave} existe pt+en`);
  ok(P[chave] !== E[chave], `${chave} pt≠en (sem vazar PT)`);
  ok(hud.includes(chave), `${chave} usada no HUD (zero morta)`);
}

// CSS camada R24: labels Jin/Bijuu + botões Senjutsu, padrão casa.
const camada = css.slice(css.indexOf("Frente 3 R24"));
ok(camada.length > 0, "camada CSS R24 existe");
for (const sel of [".hud-jinchuuriki .item label",
    ".hud-bijuu .item label", ".senjutsu-custo-hud"])
  ok(camada.includes(sel), `camada R24 cobre ${sel}`);
for (const regra of ["min-height:32px", "--sns-escala-fonte",
    "forced-colors", "prefers-reduced-motion", "focus-visible",
    "tabular-nums"])
  ok(camada.includes(regra), `camada R24 tem ${regra}`);
ok(!camada.includes(".principal"),
  "camada R24 não toca a Principal (densidade/alvo Ricardo)");

console.log(`test-frente3-ui-a11y-r24: ${n} asserções verdes`);
