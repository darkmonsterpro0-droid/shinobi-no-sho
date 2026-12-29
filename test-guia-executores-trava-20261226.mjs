// P1-4 Executores Guia sem trava/gate + Kongounyoi sem posse:
// grupo único _comTravaAtor("guia-aptidao") + _motivoGateUso,
// internos sem deadlock (ativarModo=modos, gastarChakra=fila),
// gastarPontosVisao na fila _serializarRecurso, CS via
// gastarRecursoEspecial, Kongounyoi exige posse (item OU aptidão
// OU transformado), veneno/Ninpou com trava no alvo.
import { readFileSync } from "node:fs";
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
// trecho de um método até o próximo método no mesmo nível
const trecho = (nome) => {
  const i = docs.indexOf(`async ${nome}(`);
  if (i < 0) return "";
  const resto = docs.slice(i + 10);
  const m = resto.search(/\n  (?:async |static async |[a-zA-Z_#][\w#]*\()/);
  return docs.slice(i, m < 0 ? i + 4000 : i + 10 + m);
};
const GUIA = ["usarRecargaSenjutsu", "usarSenjutsuNivel", "usarBonusSenninka",
  "usarKongounyoi", "criarArmaOsso", "armarTecnicaAcelerada",
  "testarQuebraConcentracao", "usarConcentracaoPoder", "usarRyouseiEstado",
  "usarControleRestrito", "definirHibonBonus"];
for (const nome of GUIA) {
  const tr = trecho(nome);
  t(`${nome}: gate + trava guia-aptidao`,
    /_motivoGateUso\(this\)/.test(tr)
    && /_comTravaAtor\("guia-aptidao"/.test(tr));
  t(`${nome}: interno sem reentrar na trava`,
    new RegExp(`_${nome}Interno`).test(docs)
    && !new RegExp(`async _${nome}Interno[\\s\\S]{0,200}_comTravaAtor\\("guia-aptidao"`).test(docs));
}
// gastarPontosVisao: fila de recurso (chamadores Kamui/Kagutsuchi
// já têm gate; interno relê saldo dentro da fila)
const trVisao = trecho("gastarPontosVisao");
t("gastarPontosVisao serializa na fila de recurso",
  /_serializarRecurso/.test(trVisao) && /_gastarPontosVisaoInterno/.test(docs));
// Sem deadlock: internos chamam ativarModo (grupo modos) e
// gastarChakra (fila recurso), nunca o próprio wrapper guia
t("surto/recarga ativam modo pelo grupo modos (sem deadlock)",
  /ativarModo\?\.\("modoEremita"\)|ativarModo\("modoEremita"\)/.test(trecho("_usarSenjutsuNivelInterno")
    || docs.slice(docs.indexOf("_usarSenjutsuNivelInterno"),
      docs.indexOf("_usarSenjutsuNivelInterno") + 3000)));
// Kongounyoi posse sem quebrar dúvida 11 (débito no clicado)
const trKong = docs.slice(docs.indexOf("_usarKongounyoiInterno"),
  docs.indexOf("_usarKongounyoiInterno") + 3500);
t("Kongounyoi: posse item kongounyoi",
  /armaId === "kongounyoi"|sns\.arma\.kongounyoi|equipamentoId === "kongounyoi"/.test(trKong));
t("Kongounyoi: posse aptidão kongounyoiHijutsu",
  /temAptidao\("kongounyoiHijutsu"\)/.test(trKong));
t("Kongounyoi: posse estado transformado",
  /kongounyoiEstado[\s\S]{0,300}transformado|transformado === true/.test(trKong));
t("Kongounyoi: sem posse recusa (dúvida transformar pendente)",
  /Sem Kongounyoi|não tem o Kongounyoi|posse/.test(trKong));
// Veneno/Ninpou: trava no ALVO (não só no usuário)
for (const nome of ["usarVeneno", "usarAntidotoVeneno"]) {
  const tr = trecho(nome);
  t(`${nome}: trava veneno no alvo`,
    /alvo\._comTravaAtor\?\.\("veneno"|alvo\._comTravaAtor\("veneno"/.test(tr)
    || /_comTravaAlvo\(alvo, "veneno"/.test(tr));
}
t("resistirVeneno: trava veneno em si",
  /_comTravaAtor\("veneno"/.test(trecho("resistirVeneno")));
for (const nome of ["aplicarEstadoNinpouNovo"]) {
  const tr = trecho(nome);
  t(`${nome}: trava ninpou-novo no alvo`,
    /alvo\._comTravaAtor\?\.\("ninpou-novo"|_comTravaAlvo\(alvo, "ninpou-novo"/.test(tr));
}
for (const nome of ["avancarEstadoNinpouNovo", "limparEstadoNinpouNovo"])
  t(`${nome}: trava ninpou-novo em si`,
    /_comTravaAtor\("ninpou-novo"/.test(trecho(nome)));
console.log(`guia executores trava: ${ok}/${total}`);
if (ok !== total) process.exit(1);
