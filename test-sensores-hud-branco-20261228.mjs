// Sensors branco (2026-12-28, teste ao vivo v367): Inuzuka
// (Hakken), Uzumaki (Kagura) e Yamanaka (Mentes) abriam a carta
// Sensores vazia; Uchiha/Hyuuga mostravam a nota. Diferença:
// Hakken/Kagura/Mentes são BOTÃO (alternavel), Sharingan/Byakugan
// são nota (span). Causa: _aplicarVistaHud não conhecia a carta
// "sensores" no filtro — ativo=false escondia TODOS os botões e
// todas as seções; depois _aplicarDivisaoAcaoHud desescondia só a
// <section class="hud-sentidos">, sem desesconder os botões dentro
// dela. Nota (span) aparecia, botão sumia = carta em branco.
import { readFileSync } from "node:fs";
import { classificarItemHud } from "./module/hud/fluxo-uso.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

// Botões da seção de sentidos pertencem à carta Sensores.
for (const acao of ["alternarSentido", "alternarAlcanceSentido",
  "marcarSementeTransmissora", "recolherKumoSoukei",
  "alternarSupressao", "usarEfeitoClaHijutsu"]) {
  t(`${acao} na seção hud-sentidos classifica p/ sensores`,
    classificarItemHud({ acao, secao: "hud-sentidos", dataset: {} }).aba === "sensores");
}
// Fora da seção, a mesma ação não vira Sensores (Kumo é efeito
// restrito comum nas outras vistas).
t("usarEfeitoClaHijutsu fora da seção não é sensores",
  classificarItemHud({ acao: "usarEfeitoClaHijutsu", secao: "hud-jutsus", dataset: {} }).aba !== "sensores");

// A vista precisa tratar "sensores" como carta ativa: sem isso o
// filtro esconde todos os botões antes da divisão desesconder a seção.
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
t("_aplicarVistaHud inclui sensores no filtro de cartas",
  /const filtro = \[[^\]]*"sensores"[^\]]*\]\.includes\(this\._abaHud\)/.test(hud));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
