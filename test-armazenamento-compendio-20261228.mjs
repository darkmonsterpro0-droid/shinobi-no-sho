// Itens de armazenamento no compêndio (Ricardo, 2026-12-28):
// Coldre faltando; todos os de armazenamento devem estar no pack
// Equipamentos (LB) com snsId que o motor reconhece
// (CAPACIDADE_COMPARTIMENTO_POR_ID / abas), preço do catálogo
// LB p. 140 e ícone existente.
import { readFileSync, existsSync } from "node:fs";
import { capacidadeCompartimentoItem, abasCompartimento }
  from "./module/config.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };

const pack = readFileSync(new URL(
  "./compendium/packs/equipamentos.db", import.meta.url), "utf8")
  .split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l))
  .filter((d) => "system" in d);
const porNome = new Map(pack.map((d) => [d.name, d]));

// nome, preco LB p.140, ocupacao, capacidade concedida (aba)
const esperados = [
  ["Coldre/Bolsa com cinto", 1, 0, 1],
  ["Mochila", 2, 0, 4],
  ["Pergaminho (Jutsus)", 10, 1, 3],
  ["Pergaminho (escrita)", 1, 1, 0],
  ["Tarja especial (selos)", 10, 1, 0],
  ["Colete Ninja", 100, 0, 1],
];
for (const [nome, preco, ocupacao, capacidade] of esperados) {
  const d = porNome.get(nome);
  t(`${nome} no pack`, !!d);
  if (!d) continue;
  t(`${nome} preco ${preco}`, d.system.preco === preco);
  t(`${nome} ocupacao ${ocupacao}`,
    d.system.compartimentos === ocupacao);
  t(`${nome} capacidade ${capacidade}`,
    capacidadeCompartimentoItem(d) === capacidade);
  const icone = String(d.img ?? "").replace(
    "modules/shinobi-no-sho-compendium/", "./compendium/");
  t(`${nome} icone existe`,
    existsSync(new URL(icone, import.meta.url)));
  if (capacidade > 0) {
    const abas = abasCompartimento(
      [{ ...d, id: "item1" }], { nivelFuuinjutsu: 1 });
    t(`${nome} gera aba`, abas.length === 1
      && abas[0].capacidade === capacidade);
  }
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
