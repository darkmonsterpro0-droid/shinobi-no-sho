// Sensors HUD estado (2026-12-28): a seção hud-sentidos vive na
// parte "aptidoes" (templates/hud/aptidoes.hbs), mas faltava no
// mapa SECAO_PARA_PARTE_HUD (fluxo-uso.mjs). Sem parte conhecida,
// _carimbarSecoesHud nunca carimbava a seção com o ator e
// _esconderSecoesObsoletasHud nunca a escondia: ao trocar de
// token/ator, a carta Sensores seguia mostrando os sensores e o
// estado ligado/desligado do ator anterior (botão clicável com
// snsId alheio). Idem hud-meta-secao, mesma parte.
import { readFileSync, readdirSync } from "node:fs";
import { parteHudDaSecao, secaoObsoletaHud } from "./module/hud/fluxo-uso.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

t("seção Sensores pertence à parte aptidoes",
  parteHudDaSecao("hud-sentidos") === "aptidoes");
t("seção meta pertence à parte aptidoes",
  parteHudDaSecao("hud-meta-secao") === "aptidoes");
t("Sensores de outro ator é seção obsoleta (some na troca)",
  secaoObsoletaHud({ parte: parteHudDaSecao("hud-sentidos"),
    atorSecao: "Actor.aaa", atorAtual: "Actor.bbb" }) === true);
t("Sensores do ator atual não é obsoleta",
  secaoObsoletaHud({ parte: parteHudDaSecao("hud-sentidos"),
    atorSecao: "Actor.aaa", atorAtual: "Actor.aaa" }) === false);

// Guarda de recorrência: toda <section class="hud-*"> dos
// templates do HUD precisa de parte conhecida, senão nasce
// sem carimbo de ator e vaza estado entre atores.
const dirTpl = new URL("./templates/hud/", import.meta.url);
for (const arquivo of readdirSync(dirTpl).filter((f) => f.endsWith(".hbs"))) {
  const tpl = readFileSync(new URL(arquivo, dirTpl), "utf8");
  for (const m of tpl.matchAll(/<section class="(hud-[a-z-]+)"/g))
    t(`${arquivo}: seção ${m[1]} tem parte no mapa`,
      parteHudDaSecao(m[1]) !== null);
}

// A vista Sensores não pode desesconder seção obsoleta: ela roda
// antes de _aplicarFicharioHud trocar a carta p/ Personagem quando
// o ator novo não tem sensor, e o estado do anterior reaparecia.
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
t("vista Sensores respeita seção obsoleta ao desesconder",
  /secao\.hidden = !secao\.classList\.contains\("hud-sentidos"\)\s*\|\| this\._secaoObsoletaDomHud\(secao\)/.test(hud));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
