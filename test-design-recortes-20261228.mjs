// Recortes de Ricardo 2026-12-28: barra de recurso, ícones das abas
// (mochila/shuriken/espiral/pergaminho), campo longo e carimbo NC.
// Redesenho Atlas: tinta #241109, lacre #a31f14, papel #fdf3d8.
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const svg = (n) => readFileSync(new URL(`./assets/design/${n}`, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA", nome); };

// Barra: segmentada, trilho com profundidade, gradiente por recurso
t("barra segmentada", /\.recurso-preenchimento\{[^}]*repeating-linear-gradient/.test(css.slice(css.lastIndexOf("Recursos-barras"))));
t("barra trilho inset", /\.recurso-barra\{[^}]*box-shadow:inset/.test(css.slice(css.lastIndexOf("Recursos-barras"))));
t("barra critico lacre", css.includes(".recurso-critico .recurso-preenchimento{background-image:repeating-linear-gradient"));

// Ícones: contorno tinta grosso, legível a 22px
for (const n of ["icone-equipamentos.svg","icone-aptidoes.svg","icone-principal.svg","icone-poderes.svg"])
  t(`${n} tinta`, svg(n).includes("#241109"));
t("mochila lacre", svg("icone-equipamentos.svg").includes("#a31f14"));
t("espiral lacre", svg("icone-principal.svg").includes("#a31f14"));

// Campo longo: papel com gradiente + sombra dura, raio 2
t("campo gradiente", /\.identidade input[^{]*\{[^}]*linear-gradient\(180deg,#fff8e2,#f7e7bd\)/.test(css));

// Carimbo NC: anéis nítidos, sem tracejado borrado
t("carimbo sem dasharray", !svg("carimbo-nc-circulo.svg").includes("dasharray"));
t("carimbo lacre", svg("carimbo-nc-circulo.svg").includes("#a31f14"));

// Hover nunca branco: genérico não pinta selecionado/pressionado/desabilitado
t("hover genérico exclui estados", css.includes('button:hover:not(:disabled):not([aria-disabled="true"]):not([aria-selected="true"]):not([aria-pressed="true"]):not(.on){background:#f6dd8e}'));
t("hover selecionado lacre", css.includes('button[aria-selected="true"]:hover') && css.includes('button[aria-pressed="true"]:hover'));
console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
