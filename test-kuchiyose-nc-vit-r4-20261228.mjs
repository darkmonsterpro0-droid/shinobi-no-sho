// Loop rodada 4, consolidação: achados da Frente 2 fora do
// escopo dela (config/documents), conferidos no livro.
// 1) NC máximo Kuchiyose (LB p.225): dobro do nível usado,
//    -2 com 2 criaturas; ficha tem mínimo NC 4 mas é possível
//    invocar abaixo de 4 (LB p.226) — piso 4 no máximo estava
//    errado (Kuchiyose 1 invocava NC 4).
// 2) Vitalidade da invocação = metade da comum (LB p.226);
//    divisão não exata arredonda p/ cima (LB p.27) — floor
//    devolvia 22 onde o livro dá 23 (Vig 5, NC 4: (10+15+20)/2).
// 3) Retomada de clone Iwa: teto Vit.max/5 sem ceil re-fracionava
//    o valor corrigido no plano (LB p.79 + p.27).
import assert from "node:assert";
import { readFileSync } from "node:fs";
const C = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (nome, fn) => { total++; try { fn(); ok++; }
  catch (e) { console.log("FALHA:", nome, "-", e.message); } };

t("nc maximo: kuchiyose 1 = NC 2 (sem piso 4)", () => {
  assert.equal(C.ncMaximoKuchiyose(1, 1), 2);
});
t("nc maximo: exemplo do livro, kuchiyose 5 = 10 ou 2x NC 8", () => {
  assert.equal(C.ncMaximoKuchiyose(5, 1), 10);
  assert.equal(C.ncMaximoKuchiyose(5, 2), 8);
});
t("nc maximo: 2 criaturas nivel 1 nao fica negativo", () => {
  assert.equal(C.ncMaximoKuchiyose(1, 2), 0);
});
t("vitalidade invocacao: metade arredonda p/ cima", () => {
  assert.equal(C.vitalidadeMaximaInvocacao(5, 4), 23);
  assert.equal(C.vitalidadeMaximaInvocacao(4, 4), 21); // (10+12+20)/2 exato
});
t("retomada iwa: teto com ceil no documents", () => {
  const src = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
  assert.match(src, /Math\.ceil\(\(inteiroGravado\(this\.system\.recursos\?\.vitalidade\?\.max\) \?\? 9999\) \/ 5\)/);
});

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
