import assert from "node:assert";
import { readFileSync } from "node:fs";
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (n, f) => { total++; try { f(); ok++; console.log("ok", n); } catch (e) { console.log("FAIL", n, String(e.message).slice(0, 140)); } };
// Executor de área nos marcados T (padrão ferramentas/restritos)
t("helper area jinchuuriki existe", () => assert.match(doc, /_aplicarAreaJinchuuriki\s*\(/));
t("onda aplica dano+caido nos marcados", () => assert.match(doc, /rollOndaChakra[\s\S]{0,2600}_aplicarAreaJinchuuriki/));
t("disparo aplica nos marcados", () => assert.match(doc, /rollDisparoChakra[\s\S]{0,2600}_aplicarAreaJinchuuriki/));
t("bijuudama aplica nos marcados", () => assert.match(doc, /rollBijuudama[\s\S]{0,2600}_aplicarAreaJinchuuriki/));
t("tornado aplica nos marcados", () => assert.match(doc, /rollTornadoPolvo[\s\S]{0,2200}_aplicarAreaJinchuuriki/));
t("po de prata cego nos marcados", () => assert.match(doc, /rollPoDePrata[\s\S]{0,2200}_aplicarAreaJinchuuriki/));
t("rede de fios impedido nos marcados", () => assert.match(doc, /rollRedeDeFios[\s\S]{0,2200}_aplicarAreaJinchuuriki/));
t("helper sem permissao assistido", () => assert.match(doc, /_aplicarAreaJinchuuriki[\s\S]{0,3000}usuarioPodeControlarAtor/));
t("helper dano base x grau", () => assert.match(doc, /_aplicarAreaJinchuuriki[\s\S]{0,3000}grauDeDano/));
// Sub-regras H1 pp.24-26
t("kai automatico controle total", () => assert.match(doc, /kaiAutomaticoBijuu|Kai automático[\s\S]{0,200}Controle Total/));
t("drenar chakra bijuu dano fixo nivel", () => assert.match(doc, /danoDrenoBijuu/));
console.log(`${ok}/${total}`); if (ok < total) process.exit(1);
