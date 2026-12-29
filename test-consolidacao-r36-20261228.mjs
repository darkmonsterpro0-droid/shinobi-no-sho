// Consolidacao R36 — gancho da Frente 2: Voo Rapido (Anjo de
// Papel, H1 p.59) tinha acao "Livre" inventada no catalogo
// efeitos-hijutsu.mjs; o livro e silente (plano R36 ja diz
// acao null = nao consta). Catalogo e plano devem concordar:
// sem acao cunhada (null -> selo vazio no HUD).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

const efeitos = ler("./module/efeitos-hijutsu.mjs");
const bloco = efeitos.slice(efeitos.indexOf('"id": "vooRapido"'),
  efeitos.indexOf('"id": "vooRapido"') + 400);
t("vooRapido sem acao cunhada no catalogo",
  /"acao": null/.test(bloco) && !/"acao": "Livre"/.test(bloco));
t("vooRapido custo 1 PK mantido", /"custoPk": 1/.test(bloco));

const automacao = ler("./module/automacao.mjs");
t("plano concorda: acao nao consta",
  /vooRapido: \{ custoPk: 1, acao: null \}/.test(automacao));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
