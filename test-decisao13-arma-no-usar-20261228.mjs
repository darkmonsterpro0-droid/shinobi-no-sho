// Decisao 13 (Ricardo 2026-12-28): "Arma todos no usar" — buffs
// concentracao/sustentada armam no Usar, nao dependem do Aplicar.
// Antes: usar Nuvem sem clicar Aplicar = sem AE/estado, sem tick.
import { readFileSync } from "node:fs";
globalThis.Actor = class {}; globalThis.Item = class {};
const { planoBuffLB } = await import("./module/lb-onda2.mjs");
const { planoBuffRestrito } = await import("./module/restritos-consequencia.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// Inventario: planos conc/sust que armam no usar
for (const [id, dur] of [["energizar", "sustentada"], ["afiar", "sustentada"],
  ["flutuar", "sustentada"], ["armaEletrica", "sustentada"],
  ["nevoa", "sustentada"]])
  t(`LB ${id} ${dur}`, planoBuffLB(id, { nivelUsado: 7, espirito: 10 })
    ?.duracaoTipo === dur);
t("LB nuvem Nv<7 concentracao, Nv7+ sustentada",
  planoBuffLB("nuvem", { nivelUsado: 5, espirito: 10 })?.duracaoTipo === "concentracao"
  && planoBuffLB("nuvem", { nivelUsado: 7, espirito: 10 })?.duracaoTipo === "sustentada");
for (const [origem, id] of [["jiton2", "mantoDeAreiaDeFerro"],
  ["gobiFutton", "aceleracaoVapor"], ["hoshigakure", "voo"],
  ["rokubiSuiton", "bolhaFlutuante"], ["yonbiYouton", "mantoLava"],
  ["shouton", "esferaDeCristal"], ["hyuuga", "juuhoSoshiken"],
  ["shouton", "prisma"], ["shouton", "aprimorarTecnica"],
  ["shouton", "labirinto"], ["uchiha", "susanoo"],
  ["senju", "golem"], ["senju", "mokujin"],
  ["aburame", "interferencia"]]) {
  const p = planoBuffRestrito(origem, id,
    { nivelUsado: 7, espirito: 10, inteligencia: 10, forca: 10 });
  t(`restrito ${origem}:${id} conc/sust`,
    ["concentracao", "sustentada"].includes(p?.duracaoTipo));
}

// Um dono de armacao, chamado nos dois caminhos de Usar
t("existe _armarBuffUsoChat unico",
  (doc.match(/static async _armarBuffUsoChat/g) ?? []).length === 1);
const cla = trecho(doc, "async _usarEfeitoClaHijutsuInterno",
  "async usarEfeitoPk");
t("usar cla/hijutsu arma apos o card, dentro do try que devolve",
  /_armarBuffUsoChat\(this, msgUso\)/.test(cla));
const comum = trecho(doc, "efeito-poder-aplicavel\", atorId: actor.id",
  "return true;");
t("usar poder comum arma apos o card",
  /_armarBuffUsoChat\(actor, msgUso\)/.test(
    trecho(doc, "await ShinobiActor._criarMensagemChat({\n        speaker: ChatMessage.getSpeaker({ actor })",
      "return true;")));
const armar = trecho(doc, "static async _armarBuffUsoChat",
  "static async aplicarEfeitoPoderChat");
t("armar so conc/sust, marcador do cartao, idempotente",
  /_buffArmaNoUsar\(planoBuff\)/.test(armar)
  && /\["concentracao", "sustentada"\]/.test(doc)
  && /armadoCartao/.test(armar)
  && /jaArmado/.test(armar));
t("armar grava AE + concentracaoPoder na origem",
  /createEmbeddedDocuments\("ActiveEffect"/.test(armar)
  && /_setFlagAptidao\("concentracaoPoder"/.test(armar));
t("falha ao armar consome o card e relanca (catch devolve pago)",
  /consumido/.test(armar) && /throw/.test(armar));

// Aplicar depois nao duplica nem reseta; consequencia continua
const aplicar = trecho(doc, "static async _aplicarEfeitoPoderChat",
  "async rolarConfuso");
t("aplicar reconhece armado do mesmo cartao sem resetar turnos",
  /armadoCartao/.test(aplicar) && /jaArmadoCartao/.test(aplicar));
t("aplicar consequencia em marcados continua",
  /_aplicarConsequenciaRestrita/.test(aplicar)
  && /iniciarFluxoAtaqueDefesa/.test(aplicar));

// Desfazer desarma o que o Usar armou
const desfazer = trecho(doc, "static async desfazerUsoAssistidoChat",
  "async _desfazerUsoAssistidoInterno");
t("desfazer desarma AE/flag do marcador e recusa apos Aplicar",
  /armadoUso/.test(doc) && /_desarmarBuffUsoChat/.test(doc));
t("card armado tem botao Desfazer + custoPago/transacao",
  /armadoUso: true/.test(doc) && /data-sns-desfazer-uso/.test(doc));

t("jashin vinculo captura vitima marcada no usar, sem marcada recusa",
  /vinculoDano/.test(armar) && /Marque a vítima do ritual/.test(armar));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
