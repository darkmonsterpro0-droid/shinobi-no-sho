// Dúvida 9 (2026-12-26): Ricardo decidiu — Surto de Chakra
// Natural (GAS p.16–21) só serve para ENTRAR no Modo Eremita;
// já estando no modo, recusa SEM consumir o 1×/dia.
import * as A from "./module/automacao.mjs";
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond, extra = "") => { total++;
  if (cond) ok++; else console.log("FALHOU:", nome, extra); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");

// Plano: fora do modo entra; já no modo recusa (sem recarregar).
const fora = A.planoSenjutsuNivel({ nivel: 3, opcao: "surto" });
check("fora do modo: plano ok", fora.ok === true, JSON.stringify(fora));
check("fora do modo: declara só entrar",
  fora.somenteEntrar === true && /entrar|entra/.test(fora.linhas?.join(" ") ?? ""));
const dentro = A.planoSenjutsuNivel(
  { nivel: 3, opcao: "surto", modoEremitaAtivo: true });
check("já no Modo Eremita: recusa", dentro.ok === false, JSON.stringify(dentro));
check("recusa diz que não consome o 1×/dia",
  /já está|já no Modo Eremita/.test(dentro.motivo ?? "")
  && /não consome|sem consumir|guardado/.test(dentro.motivo ?? ""),
  dentro.motivo);
check("Nv2 segue sem Surto",
  A.planoSenjutsuNivel({ nivel: 2, opcao: "surto" }).ok === false);
check("flag forjada string não bloqueia nem libera",
  A.planoSenjutsuNivel({ nivel: 3, opcao: "surto",
    modoEremitaAtivo: "false" }).ok === true);

// Executor: confere o modo ANTES de gravar a flag do dia e
// desfaz a flag se a ativação falhar (nada consumido à toa).
// R24: o método cresceu (débito custoSenjutsu dos bônus Nv2
// antes do Surto, flag em ~3553) — fatia maior que o método.
const uso = docs.slice(docs.indexOf("async usarSenjutsuNivel"),
  docs.indexOf("async usarSenjutsuNivel") + 7000);
check("executor passa modoEremitaAtivo ao plano",
  /modoEremitaAtivo:\s*this\.modoAtivo\("modoEremita"\)/.test(uso));
const iFlag = uso.indexOf('_setFlagAptidao("senjutsuSurtoDia", true)');
const iAtiva = uso.indexOf('ativarModo?.("modoEremita")');
check("executor ainda ativa o Modo Eremita", iAtiva > iFlag && iFlag >= 0);
check("ativação recusada desfaz a flag do dia",
  /senjutsuSurtoDia", null/.test(uso.slice(iAtiva))
  && /ativacao\?\.ok|ativ\?\.ok/.test(uso.slice(iAtiva)));
check("sem catch mudo consumindo o Surto",
  !/catch \{ \/\* mesa confere \*\/ \}/.test(uso));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
