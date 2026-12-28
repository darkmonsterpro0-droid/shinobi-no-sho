// Guardar no próprio item (Ricardo, 2026-12-28): o seletor
// "item + Guardar aqui" repetido em cada seção de compartimento
// polui com coisas iguais. Guardar/Retirar moram na linha do
// item; a seção do recipiente só lista o conteúdo (leitura).
// Destino: 1 recipiente = clique direto; vários = diálogo de
// escolha real. Executor continua executarArmazenamentoAba
// (capacidade, chakra do selo 1/comp. LB p. 114–115, card).
import { readFileSync } from "node:fs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const tpl = ler("./templates/actor/equipamentos.hbs");
const sheet = ler("./module/sheets/actor-sheet.mjs");
const pt = JSON.parse(ler("./lang/pt-BR.json"));
const en = JSON.parse(ler("./lang/en.json"));

// Poluição removida: sem seletor repetido por recipiente.
t("sem seletor por recipiente", !tpl.includes("data-compartimento-select"));
t("sem itensGuardaveis no template", !tpl.includes("itensGuardaveis"));
t("handler nao le select", !sheet.includes("data-compartimento-select"));

// Guardar na linha do item em todas as listas de equipamento:
// armas de fogo, armas, armaduras, consumiveis, utilitarios,
// municoes (6 linhas).
const botoesGuardar = tpl.split('data-action="guardarNoCompartimento"')
  .length - 1;
t(`guardar nas 6 listas (${botoesGuardar})`, botoesGuardar >= 6);
t("guardar so p/ item guardavel", tpl.includes("{{#if e.guardavel}}")
  && tpl.includes("{{#if f.guardavel}}"));
// Retirar tambem no item guardado (secao vira so leitura).
const botoesRetirar = tpl.split('data-action="retirarDoCompartimento"')
  .length - 1;
t(`retirar nas listas (${botoesRetirar})`, botoesRetirar >= 6);
t("retirar usa recipiente do item",
  tpl.includes('data-recipiente-id="{{e.recipienteGuardado}}"')
  && tpl.includes('data-recipiente-id="{{f.recipienteGuardado}}"'));

// Contexto anota guardavel/recipiente a partir das abas vivas.
t("contexto anota guardavel", sheet.includes(".guardavel ="));
t("contexto anota recipienteGuardado",
  sheet.includes(".recipienteGuardado ="));

// Handler: item vem do botao; destino unico direto, varios
// abrem dialogo; executor unico continua o mesmo.
const handler = sheet.slice(
  sheet.indexOf("static async #onGuardarNoCompartimento"),
  sheet.indexOf("static async #onRetirarDoCompartimento"));
t("handler usa item do botao",
  handler.includes("itemId: target.dataset.itemId")
  || handler.includes("const itemId = target.dataset.itemId"));
t("handler dialogo so com varios destinos",
  handler.includes("DialogV2.input")
  && /length\s*>\s*1|length\s*===\s*1/.test(handler));
t("handler chama executor unico",
  handler.includes("executarArmazenamentoAba"));
t("handler escapa nome no dialogo",
  handler.includes("escaparHtmlChat"));

// Rotulos curtos no item (Guardar/Selar/Retirar), pt = en chaves.
for (const chave of ["GuardarNoItem", "SelarNoItem",
  "GuardarNoItemTitulo", "GuardarDestino"]) {
  t(`pt ${chave}`, typeof pt.SHINOBI[chave] === "string");
  t(`en ${chave}`, typeof en.SHINOBI[chave] === "string");
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
