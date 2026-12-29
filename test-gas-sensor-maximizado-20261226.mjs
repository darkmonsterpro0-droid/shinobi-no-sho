// P1-2 Sensor Senjutsu Maximizado (GAS p.19): Nv3 + Modo Eremita,
// 2 Chakra Senjutsu, alcance gravado/sincronizado, expira fim do
// próximo turno (concentração mantém). Antes: botão HUD debitava
// CS absoluto sem efeito; chip oferecia já no Nv2 cobrando chakra
// comum, sem Eremita/expiração.
import { readFileSync } from "node:fs";
const S = await import("./module/sensores.mjs");
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const sentido = (nivel, extra = {}) => S.sentidosDoAtor({
  rastrear: 5, espirito: 10,
  posse: { senjutsuNivel: nivel },
  modos: { modoEremita: true },
  estado: { "sns.aptidao.senjutsuNivel2":
    { alcanceModo: "maximizado", ...extra } },
  statuses: [], sentidosAnulados: []
}).find((s) => s.snsId === "sns.aptidao.senjutsuNivel2");

// Chip/defesa em sensores.mjs: maximizado só Nv>=3
const nv2 = sentido(2), nv3 = sentido(3);
t("Nv2 chip sem maximizado",
  !nv2.alcanceModos.some((m) => m.id === "maximizado"));
t("Nv2 alcanceModo gravado não vale (defesa alcanceDe)",
  nv2.alcance === 30); // padrão 10+2*Esp, não 50*Esp
t("Nv3 chip com maximizado", nv3.alcanceModos.some((m) => m.id === "maximizado"));
const chip = nv3.alcanceModos.find((m) => m.id === "maximizado");
t("chip custo é Chakra Senjutsu, não chakra comum",
  chip?.custoSenjutsu === 2 && !chip?.custoChakra);
t("Nv3 maximizado ligado = 50m/Espírito", nv3.alcance === 500 && nv3.ligado);

// Executor único nos dois caminhos (botão HUD recarga + chip)
const iInt = docs.indexOf("_ativarSensorMaximizadoInterno");
t("interno único existe", iInt > 0);
const trechoInt = iInt > 0 ? docs.slice(iInt, iInt + 3500) : "";
t("interno exige Nv>=3", /nivelSenjutsu\(\)\s*<\s*3|nivelSenjutsu\(\)\s*>=\s*3/.test(trechoInt));
t("interno exige Modo Eremita", /modoAtivo\("modoEremita"\)/.test(trechoInt));
t("interno debita gastarRecursoEspecial senjutsu 2",
  /gastarRecursoEspecial\("senjutsu",\s*2\)/.test(trechoInt));
t("interno grava alcanceModo maximizado + carimbo combat/round",
  /alcanceModo:\s*"maximizado"/.test(trechoInt)
  && /sensorMaximizadoExpira/.test(trechoInt)
  && /combatId/.test(trechoInt) && /round/.test(trechoInt));
t("interno sincroniza token", /sincronizarSentidosToken/.test(trechoInt));
t("rollback ajustarRecursoEspecial +2",
  /ajustarRecursoEspecial\("senjutsu",\s*2\)/.test(trechoInt));
const iAlt = docs.indexOf("async alternarAlcanceSentido");
const trechoAlt = docs.slice(iAlt, iAlt + 3000);
t("chip chama o interno único", /_ativarSensorMaximizadoInterno/.test(trechoAlt));
t("chip não cobra chakra comum pelo maximizado",
  !/gastarChakra\(custo\)/.test(trechoAlt));
const iRec = docs.indexOf("async usarRecargaSenjutsu");
const trechoRec = docs.slice(iRec, docs.indexOf("async armarTecnicaAcelerada", iRec));
t("botão HUD sensorMaximizado chama o interno único",
  /sensorMaximizado/.test(trechoRec)
  && /_ativarSensorMaximizadoInterno/.test(trechoRec));
t("sem débito CS absoluto no custo do sensor",
  !/atual - plano\.custoSenjutsu/.test(trechoRec));

// Expiração: etapa Expirações LB, round>=carimbo+2, concentração mantém
const iExp = docs.indexOf('etapaTurno("Expirações LB"');
const trechoExp = docs.slice(iExp, iExp + 3500);
t("expiração maximizado na etapa Expirações LB",
  /sensorMaximizadoExpira/.test(trechoExp) && /alcanceModo/.test(trechoExp));
t("expiração round >= carimbo+2 (fim do próximo turno)",
  /round\s*>=[^\n]*\+\s*2|carimbo[^\n]*\+\s*2/.test(trechoExp));
t("concentração ativa mantém maximizado",
  /concentracaoPoder/.test(trechoExp));
// Sem combate: reset de cena limpa só alcanceModo maximizado
const iReset = docs.indexOf("async _resetarEstadoCenaInterno");
const trechoReset = docs.slice(iReset, iReset + 9000);
t("reset cena limpa alcanceModo maximizado",
  /alcanceModo[^\n]*maximizado|maximizado[^\n]*alcanceModo/.test(trechoReset)
  && /sensorMaximizadoExpira/.test(trechoReset));
console.log(`sensor maximizado: ${ok}/${total}`);
if (ok !== total) process.exit(1);
