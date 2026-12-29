// Oiroke/Haremu sustentada (GAS p.43–44; decisão Ricardo
// 2026-12-27): cabeçalho traz contínua E sustentada; prevalece
// sustentada (manter = parcial/turno, LB p.88; desativa livre ou
// incapaz). Antes: catálogo/plano diziam dúvida e o executor não
// armava estado nem liberava as condições do vínculo.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const auto = await import("./module/automacao.mjs");
const catalogo = await import("./module/catalogo-aptidoes-completo.mjs");
const docs = ler("./module/documents.mjs");
const gasFaltantes = ler("./module/gas-faltantes.mjs");
const regGas = ler("../REGISTRO-AUTOMACOES-COMPLETAS-GAS.md");
const auditoria = ler("../AUDITORIA-FALTANTES-GAS-20261227.md");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

const oiroke = auto.planoTecnicaAptidao("oirokeNoJutsu",
  { ncAlvo: 10, disfarce: 8 });
const haremu = auto.planoTecnicaAptidao("haremuNoJutsu",
  { ncAlvo: 10, disfarce: 10 });
t("plano Oiroke sustentada parcial",
  oiroke.duracaoTipo === "sustentada" && oiroke.acaoManter === "parcial"
  && oiroke.desativaSeIncapaz === true && /sustentada/.test(oiroke.nota));
t("plano Oiroke condições alvo/usuário",
  oiroke.condicoesAlvo?.join() === "fascinado,fintado"
  && oiroke.condicoesUsuario?.join() === "desprevenido");
t("plano Haremu sustentada parcial",
  haremu.duracaoTipo === "sustentada" && haremu.acaoManter === "parcial"
  && haremu.desativaSeIncapaz === true && /sustentada/.test(haremu.nota));
t("plano Haremu condições alvo",
  haremu.condicoesAlvo?.join() === "fascinado,desprevenido");
const estado = auto.estadoConcentracaoInicial(
  auto.planoConcentracaoPoder({ duracao: oiroke.duracaoTipo, nivelUsado: 1 }));
t("motor sustentada sem Dif de quebra",
  estado.ativa && estado.acaoManter === "parcial" && estado.difQuebra === null);
t("transição incapaz/encerrar desativa, dano não quebra sustentada",
  auto.transicaoConcentracao(estado, { tipo: "incapaz" }).ativa === false
  && auto.transicaoConcentracao(estado, { tipo: "encerrar" }).ativa === false
  && auto.transicaoConcentracao(estado, { tipo: "dano", sucesso: false }).ativa === true);

for (const id of ["oirokeNoJutsu", "haremuNoJutsu"]) {
  const entrada = catalogo.APTIDOES_COMPLETAS.find((a) => a.id === id);
  t(`catálogo ${id} sustentada sem TODO`,
    /^Sustentada/.test(entrada?.duracao ?? "") && entrada?.todo === ""
    && /Ricardo/.test(entrada?.nota ?? ""));
}
const iExec = docs.indexOf("async _usarTecnicaAptidaoInterno");
const trechoExec = docs.slice(iExec, docs.indexOf("async criarRegiaoAreaEfemera", iExec));
t("executor arma estado sustentado com vínculo",
  /duracaoTipo === "sustentada"/.test(trechoExec)
  && /concentracaoPoder/.test(trechoExec)
  && /vinculoCondicoes/.test(trechoExec)
  && /vinculoVitimas/.test(trechoExec));
t("executor aplica condições do plano com marcador",
  /condicoesAlvo/.test(trechoExec) && /condicoesUsuario/.test(trechoExec)
  && /efeitoVinculo: id/.test(trechoExec));
t("executor Haremu não fica só no card",
  /haremuNoJutsu/.test(trechoExec) && /aplicarCondicao/.test(trechoExec));
const iLiberar = docs.indexOf("async _liberarVinculoConcentracao");
const trechoLiberar = docs.slice(iLiberar, docs.indexOf("async _testarQuebraConcentracaoInterno", iLiberar));
t("liberar vínculo remove todas as condições marcadas",
  /vinculoCondicoes/.test(trechoLiberar)
  && /condicoesUsuario/.test(trechoLiberar));
t("encerrar voluntário existe com gate/trava",
  /async encerrarConcentracaoPoder\(\)/.test(docs)
  && /_encerrarConcentracaoPoderInterno/.test(docs));
const iReset = docs.indexOf("async _resetarEstadoCenaInterno");
const trechoReset = docs.slice(iReset, iReset + 12000);
t("reset de cena libera vínculo antes de limpar",
  /_liberarVinculoConcentracao\(/.test(trechoReset));
t("gas-faltantes sem dúvida Oiroke",
  !/dúvida p\/ Ricardo: Oiroke/.test(gasFaltantes));
t("registro GAS fecha Oiroke/Haremu sustentada",
  /Oiroke\/Haremu sustentada resolvida/.test(regGas)
  && !/Dúvidas abertas sem decisão: Oiroke/.test(regGas));
t("auditoria GAS fecha Oiroke/Haremu",
  /Oiroke\/Haremu sustentada resolvida/.test(auditoria));
console.log(`oiroke haremu sustentada: ${ok}/${total}`);
if (ok !== total) process.exit(1);
