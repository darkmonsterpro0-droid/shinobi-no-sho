// Sensors estado cego (2026-12-28, teste ao vivo do Ricardo:
// "deixe o personagem cego para verificar se o sensor dá visão";
// "cego está tirando a visão do token?").
//
// Decisão vigente (estudo-sensores-opcoes.md resp. 1/5/13, opção A):
// cego desliga sentido de VISÃO (Byakugan/Sharingan/Rinnegan), mas
// sensor não-visual (chakra/solo/olfato/Kagura/mentes) funciona
// cego — é a "visão" que o sensor dá. E a visão NORMAL do token
// tem de sair: quem faz isso no Foundry é o núcleo, via
// CONFIG.specialStatusEffects.BLIND apontando p/ o status cego
// (basic sight desligada; modos de detecção não-visuais seguem).
// removerCondicoesForaDoSistema apagava o BLIND do núcleo
// ("blind" não é sns-*) sem reapontar p/ sns-cego, como já fazia
// com DEFEATED→sns-morrendo: cego seguia enxergando o mapa.
import { removerCondicoesForaDoSistema } from "./module/config.mjs";
import { sentidosDoAtor, MODOS_DETECCAO_SNS } from "./module/sensores.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };

// Paleta/especial como o núcleo entrega no init.
const statusEffects = {
  blind: { id: "blind" }, invisible: { id: "invisible" },
  dead: { id: "dead" }, "sns-cego": { id: "sns-cego" }
};
const special = { DEFEATED: "dead", INVISIBLE: "invisible", BLIND: "blind" };
removerCondicoesForaDoSistema(statusEffects, special);
t("BLIND do núcleo reaponta p/ sns-cego (cego tira a visão do token)",
  special.BLIND === "sns-cego");
t("DEFEATED segue sns-morrendo", special.DEFEATED === "sns-morrendo");
t("INVISIBLE sem equivalente segue removido", !("INVISIBLE" in special));
t("paleta só com sns-* (blind do núcleo fora, sns-cego fica)",
  !("blind" in statusEffects) && "sns-cego" in statusEffects);

// Cego com sensor ligado: sensor não-visual continua dando visão.
const cego = sentidosDoAtor({
  rastrear: 5, espirito: 5,
  posse: { sensorVariante: "normal", hakken: true, kagura: true,
    byakugan: true, sharingan: true },
  modos: { byakugan: true, sharingan: true },
  estado: {
    "sns.aptidao.sensor": { ligado: true },
    "sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu": { ligado: true }
  },
  statuses: ["sns-cego"], sentidosAnulados: []
});
const por = (id) => cego.find((s) => s.snsId === id);
t("cego: Sensor (chakra) segue ligado",
  por("sns.aptidao.sensor")?.ligado === true
  && !por("sns.aptidao.sensor")?.desligadoPor);
t("cego: Hakken (olfato) segue ligado",
  por("sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu")?.ligado === true);
t("cego: Kagura segue ligado (imagem mental, LB p. 222–224)",
  por("sns.efeito-restrito.cla-uzumaki.kaguraShingan")?.ligado === true);
t("cego: Byakugan desliga por Cego",
  por("sns.efeito-restrito.cla-hyuuga.byakugan")?.ligado === false
  && por("sns.efeito-restrito.cla-hyuuga.byakugan")?.desligadoPor === "Cego");
t("cego: Sharingan desliga por Cego",
  por("sns.efeito-restrito.cla-uchiha.sharinganNv1")?.ligado === false
  && por("sns.efeito-restrito.cla-uchiha.sharinganNv1")?.desligadoPor === "Cego");

// Modo de detecção do sensor não é SIGHT (0): desligar a visão
// básica pelo BLIND não pode matar a detecção do sensor. Só o
// Byakugan é SIGHT — e ele já desliga por Cego na conta acima.
for (const modo of MODOS_DETECCAO_SNS)
  t(`modo ${modo.id} tipo ${modo.id === "snsByakugan" ? "SIGHT" : "não-visual"}`,
    modo.id === "snsByakugan" ? modo.type === 0 : modo.type !== 0);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
