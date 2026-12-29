// Dúvida 15 (Ricardo, 2026-12-26): Explosão Final do
// Emissário Divino (H1 p.59-60) sem custo em PK — só os
// estágios pagam (10 + 12 PK). Antes: custoPk 0, mas a
// descrição/nota diziam "não consta", deixando a dúvida aberta.
import * as auto from "./module/automacao.mjs";
import { readFileSync } from "node:fs";

let ok = 0, total = 0;
const t = (cond, msg) => { total++; if (cond) ok++; else console.log("FALHA:", msg); };
const d = auto.DESCRITORES.find(
  (x) => x.origem.id === "kamijutsu" && x.snsId.endsWith(".emissarioDivino"));
const subs = Object.fromEntries(
  (d?.custo.subCustos ?? []).map((s) => [s.id, s]));

// Estágios pagam; Explosão Final não.
t(subs.primeiroEstagio?.custoPk === 10, `1º estágio 10 PK (${subs.primeiroEstagio?.custoPk})`);
t(subs.segundoEstagio?.custoPk === 12, `2º estágio 12 PK (${subs.segundoEstagio?.custoPk})`);
t(subs.explosaoFinal?.custoPk === 0, `Explosão Final 0 PK (${subs.explosaoFinal?.custoPk})`);
t(subs.explosaoFinal?.acao === "Padrão", `Explosão Final ação Padrão (${subs.explosaoFinal?.acao})`);
t(/sem custo em PK/i.test(subs.explosaoFinal?.descricao ?? "")
  && !/não informa|não consta/i.test(subs.explosaoFinal?.descricao ?? ""),
  `descrição sem custo, sem 'não consta' (${subs.explosaoFinal?.descricao})`);

// Lote4: subação fechada custoPk 0, nota da decisão.
const lote = auto.planoLote4H1H2("kamijutsu", "emissarioDivino",
  { nivelUsado: 10, espirito: 10 });
const final = lote?.subAcoes.find((s) => s.id === "explosaoFinal");
t(final?.custoPk === 0 && final?.executor === "fechado",
  `lote4 Explosão Final 0 PK fechado (${final?.custoPk}/${final?.executor})`);
t(/sem custo em PK/i.test(final?.nota ?? "")
  && !/não consta|inventado/i.test(final?.nota ?? ""),
  `lote4 nota sem custo (${final?.nota})`);
t(lote?.subAcoes.find((s) => s.id === "primeiroEstagio")?.custoPk === 10
  && lote?.subAcoes.find((s) => s.id === "segundoEstagio")?.custoPk === 12,
  "lote4 estágios seguem 10/12 PK");

// Executor: só debita PK quando custo > 0; final exige 2º estágio
// e zera a sequência.
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
t(/sub\.custoPk > 0 && !\(await this\.gastarRecursoEspecial\("pk", sub\.custoPk\)\)/.test(docs),
  "executor só debita PK com custo > 0");
t(/subId === "explosaoFinal" && this\._flagKami\("emissarioDivinoEstagio", 0\) !== 2/.test(docs)
  && /subId === "explosaoFinal"\) await this\._gravarFlagKami\("emissarioDivinoEstagio", 0\)/.test(docs),
  "executor exige 2º estágio e encerra a sequência");
t(!/custo em PK não consta|não informa custo em PK para a Explosão/.test(docs),
  "documents sem 'não consta' da Explosão Final");

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
