import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./styles/sistema.css", import.meta.url), "utf8");
const tpl = readFileSync(new URL("./templates/actor/principal.hbs", import.meta.url), "utf8");
let ok = 0;
const check = (nome, cond) => { assert.ok(cond, nome); ok++; };

// Reproduz o print do Ricardo (2026-12-28): no Editar entram a
// linha de pontos e a conferência (.so-editar) acima das colunas;
// com a Principal em overflow:hidden (encaixe sem rolar), o fim das
// colunas (ESQ/LM, Sociais, Testes Sociais) é cortado e os campos
// ficam inalcançáveis — "somem e não estão podendo ser editadas".
check("pontos de criação só no Editar", /pontos-criacao so-editar/.test(tpl));
check("conferência só no Editar", /conferencia-criacao so-editar/.test(tpl));
check("encaixe sem rolar existe", /\.principal\.active\{[^}]*overflow:hidden/.test(css));
// Correção: Editar rola a Principal (mesma exceção da conferência
// aberta/fonte ampliada); Jogar continua sem rolar em 1300×800.
check("Editar rola a Principal em vez de cortar",
  /\.modo-editar[^{]*\.principal\.active[^{]*\{[^}]*overflow-y:auto/.test(css));
check("exceção não vaza para o Jogar",
  !/\.modo-jogar[^{]*\.principal\.active[^{]*\{[^}]*overflow-y:auto/.test(css));

console.log(`editar principal não some: ${ok}/${ok}`);
