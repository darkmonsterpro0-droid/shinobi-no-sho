// Cristalização + Conexão-Boneco (decisão Ricardo 2026-12-27):
// Cristalização (H2 p.123-124) entra no ataque Shouton com
// +1 grau (máx.4) contra quem sofreu Congelamento na rodada
// anterior, pagando 4 só no acerto elegível. Conexão-Boneco
// (H2 p.46-47): dano ao boneco espelha integral à vítima
// ignorando Dureza de Corpo; absorção do boneco = Mecanismos×3.
// Antes: ajusteGrau sem consumidor; vínculo gravado no alvo e
// espelho pelo dano ao usuário (boneco nunca era a fonte).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const R = await import("./module/restritos-consequencia.mjs");
const A = await import("./module/automacao.mjs");
const docs = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const reg = ler("../REGISTRO-AUTOMACOES-COMPLETAS-HIJUTSUS.md");
const aud = ler("../AUDITORIA-FALTANTES-HIJUTSUS-20261227.md");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

// Cristalização: plano completo + elegibilidade pura
const planoC = R.planoConsequenciaRestrito("shouton", "cristalizacao",
  { nivelUsado: 7, comprado: 10 });
t("plano Cristalização ajusteGrau +1 completo",
  planoC?.ajusteGrau === 1 && planoC?.completa === true);
t("elegível: armada + Shouton + acerto + Congelamento rodada anterior",
  R.cristalizacaoElegivel?.({ armada: true, poderId: "shouton",
    testeAcerto: true, congelamentoRodada: { combatId: "c1", round: 2 }, rodadaAtual: 3, combatIdAtual: "c1" }) === true);
t("não elegível: mesma rodada / outro poder / sem teste de acerto",
  R.cristalizacaoElegivel?.({ armada: true, poderId: "shouton",
    testeAcerto: true, congelamentoRodada: { combatId: "c1", round: 3 }, rodadaAtual: 3, combatIdAtual: "c1" }) === false
  && R.cristalizacaoElegivel?.({ armada: true, poderId: "doton",
    testeAcerto: true, congelamentoRodada: { combatId: "c1", round: 2 }, rodadaAtual: 3, combatIdAtual: "c1" }) === false
  && R.cristalizacaoElegivel?.({ armada: true, poderId: "shouton",
    testeAcerto: false, congelamentoRodada: { combatId: "c1", round: 2 }, rodadaAtual: 3, combatIdAtual: "c1" }) === false);
t("grau +1 com teto Grau 4",
  R.grauComCristalizacao?.(2) === 3 && R.grauComCristalizacao?.(4) === 4
  && R.grauComCristalizacao?.(0) === 1);
const subC = A.planoLote4H1H2("shouton", "cristalizacao",
  { nivelUsado: 7 })?.subAcoes.find((s) => s.id === "uso");
t("subação arma pagando 4 (desarmar devolve se não consumir)",
  subC?.custoChakra === 4 && /armar|próximo ataque/i.test(subC?.nome ?? "")
  && /desarmar|devolve/i.test(subC?.nota ?? ""));
t("executor arma flag e consome/paga no ataque Shouton",
  /cristalizacaoArmada/.test(docs)
  && /cristalizacaoElegivel/.test(docs)
  && /grauComCristalizacao|ajusteGrau.*cristalizacao/i.test(docs));
t("Congelamento grava rodada no alvo ao aplicar",
  /congelamentoRodada/.test(docs));

// Conexão-Boneco: buff no usuário, absorção, espelho do boneco
const buffB = R.planoBuffRestrito("jashin", "conexaoBoneco",
  { nivelUsado: 1, comprado: 10, mecanismos: 5 });
t("buff Boneco completo, tipo boneco, absorção Mecanismos×3",
  buffB?.completa === true && buffB?.vinculoTipo === "boneco"
  && buffB?.bonecoAbsorcaoMax === 15 && buffB?.bonecoAbsorcaoAtual === 15);
const buffCorpo = R.planoBuffRestrito("jashin", "conexaoCorpo",
  { nivelUsado: 1, comprado: 10 });
t("buff Corpo segue tipo corpo (dano ao usuário espelha)",
  buffCorpo?.vinculoTipo === "corpo");
const danoB = R.danoBonecoJashin?.({ dano: 9, absorcaoAtual: 15 });
t("dano ao boneco espelha integral e consome absorção",
  danoB?.danoVitima === 9 && danoB?.absorcaoRestante === 6
  && danoB?.quebrado === false);
const danoQuebra = R.danoBonecoJashin?.({ dano: 20, absorcaoAtual: 6 });
t("absorção zerada quebra o boneco, vítima recebe integral",
  danoQuebra?.danoVitima === 20 && danoQuebra?.absorcaoRestante === 0
  && danoQuebra?.quebrado === true);
const planoB = A.planoLote4H1H2("jashin", "conexaoBoneco",
  { nivelUsado: 1, mecanismos: 5 });
t("subações Boneco: ritual + dano ao boneco",
  planoB?.subAcoes.some((s) => s.id === "uso" && s.custoChakra === 4)
  && planoB?.subAcoes.some((s) => s.id === "danoBoneco"
    && s.custoChakra === 0));
t("Aplicar grava AE do vínculo no usuário, vítima é o marcado",
  /vinculoDano/.test(docs) && /alvosVinculo|vinculo.*origem|origem.*vinculo/i.test(docs));
t("sofrerDano do usuário não espelha Boneco (só Corpo)",
  /vinculoTipo !== "boneco"|vinculoTipo === "corpo"/.test(docs));
t("executor dano ao boneco espelha e quebra encerra",
  /danoBonecoJashin/.test(docs) && /quebrado/.test(docs));
t("HUD pede quantidade do dano ao boneco (escolha real)",
  /danoBoneco/.test(hud) && /quantidadeDano/.test(hud));
t("registro/auditoria fecham a lista (sem parcial Cristalização/Boneco)",
  /Cristalização.*Boneco resolvida|Cristalização e Conexão-Boneco/.test(reg)
  && !/Cristalização ajusteGrau no ataque;\n\s*Conexão-Boneco espelhar/.test(aud));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
