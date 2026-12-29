// Estabilidade P1 (auditoria 2026-12-27, Ricardo autorizou
// executar testes e corrigir): tick de turno idempotente no
// retry, lote4 com trava, Caminho da Vida só mortos, Cristalização
// sem reduzir grau nem duplicar em área, área sem alvo não cai no
// usuário, Oiroke só arma após resistência, executores antigos
// com trava/gate, HUD sem alvo e diálogo sem página de livro.
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const estado = await import("./module/hud/estado-combate.mjs");
const docs = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const ataques = ler("./templates/hud/ataques.hbs");
const kugutsu = ler("./templates/hud/kugutsu.hbs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

// P1-1 — etapas/subetapas de tick sobrevivem à normalização
// (retry não reaplica dano/dreno nem decrementa de novo).
const prog = estado.normalizarEstadoCombate({
  etapasInicioTurno: {
    chave: "combate1:2:ator1",
    feitas: ["Restritos Tick", "GAS Faltantes", "Etapa Forjada"],
    concentracao: false,
    sub: {
      "tick-restrito-efeito123": true,
      "tick-restrito-../forjado": true,
      "gas-bolha-dano": { valor: 5 },
      "gas-desastre-ataque": true,
      "gas-kong-alongar": true
    }
  }
}).etapasInicioTurno;
t("feitas preserva Restritos Tick/GAS Faltantes, descarta forjada",
  prog?.feitas.includes("Restritos Tick")
  && prog?.feitas.includes("GAS Faltantes")
  && !prog?.feitas.includes("Etapa Forjada"));
t("sub tick-restrito-<id> preservada; id inválido descartado",
  prog?.sub["tick-restrito-efeito123"] === true
  && !("tick-restrito-../forjado" in (prog?.sub ?? {})));
t("sub GAS bolha/desastre/kong preservadas",
  prog?.sub["gas-bolha-dano"]?.valor === 5
  && prog?.sub["gas-desastre-ataque"] === true
  && prog?.sub["gas-kong-alongar"] === true);
t("executor GAS usa subetapas idempotentes",
  /subetapa\("gas-bolha-dano"/.test(docs)
  && /subetapa\("gas-desastre-ataque"/.test(docs)
  && /subetapa\("gas-kong-alongar"/.test(docs));

// UI P1 — sem alvo no HUD, sem página de livro em diálogo.
t("ataques.hbs sem nome/distância do alvo",
  !/alvoNome|distanciaM/.test(ataques));
t("kugutsu.hbs sem nome do alvo da possessão",
  !/possessao\.alvoNome/.test(kugutsu));
t("diálogos sem página de livro",
  !/por hora completa \(LB/.test(hud)
  && !/Dureza de Corpo \(H2/.test(hud));

// P1-5 — área sem marcados/região não cai no usuário nem
// consome o claim; retry parcial não duplica arma/tick cumulativo.
const iAplicar = docs.indexOf("static async _aplicarEfeitoPoderChat");
const trechoAplicar = docs.slice(iAplicar,
  docs.indexOf("async rolarConfuso", iAplicar));
t("área sem alvo libera claim e recusa (não aplica no usuário)",
  /areaSemMarcados && !alvosMarcados\.length/.test(trechoAplicar)
  && /_liberarClaimChatAtor\(origem, msg, "aplicarEfeitoPoder", "aberto", claim\)/.test(trechoAplicar));
t("criaArma idempotente por cartão no retry",
  /armaCriadaCartao/.test(trechoAplicar));
t("tick cumulativo idempotente por cartão no retry",
  /ultimoCartao/.test(trechoAplicar));

// P1-4 — Cristalização: nunca reduz grau, consome uma vez só
// em área, Congelamento com combatId, reset de cena limpa.
const R = await import("./module/restritos-consequencia.mjs");
const main = ler("./module/main.mjs");
t("grauComCristalizacao nunca reduz (5→5, 4.5→4.5, 3→4)",
  R.grauComCristalizacao(5) === 5
  && R.grauComCristalizacao(4.5) === 4.5
  && R.grauComCristalizacao(3) === 4
  && R.grauComCristalizacao(4) === 4);
t("elegível exige mesmo combate quando carimbo tem combatId",
  R.cristalizacaoElegivel({ armada: true, poderId: "shouton",
    testeAcerto: true,
    congelamentoRodada: { combatId: "c1", round: 2 },
    rodadaAtual: 3, combatIdAtual: "c1" }) === true
  && R.cristalizacaoElegivel({ armada: true, poderId: "shouton",
    testeAcerto: true,
    congelamentoRodada: { combatId: "c1", round: 2 },
    rodadaAtual: 3, combatIdAtual: "c2" }) === false);
t("consumo síncrono marca memória/preparo (área não duplica)",
  /_cristalizacaoArmadaMemoria = false/.test(docs)
  && /preparo\.cristalizacaoArmada = false/.test(docs));
t("carimbo legado inteiro sem combatId não vale",
  R.cristalizacaoElegivel({ armada: true, poderId: "shouton",
    testeAcerto: true, congelamentoRodada: 2,
    rodadaAtual: 3, combatIdAtual: "c1" }) === false);
t("Congelamento grava combatId+round pelo marcador do gatilho",
  /congelamentoRodada",\s*\{\s*combatId/.test(docs)
  && /congelamento: g\.id === "congelamento"/.test(docs)
  && /opts\?\.congelamento === true/.test(docs)
  && !/tem\("congelamento"\)/.test(main));
t("sem ganho de grau não consome Cristalização",
  /grauEfetivo < 4/.test(docs));
t("reset de cena limpa Cristalização armada e carimbo",
  /"cristalizacaoArmada", "congelamentoRodada"/.test(docs));

// P1-2 — lote4 com trava do ator (wrapper + Interno).
const iLote4 = docs.indexOf("async usarSubAcaoLote4(");
const trechoLote4 = docs.slice(iLote4,
  docs.indexOf("async usarSenjutsuRestrito", iLote4));
t("usarSubAcaoLote4 trava grupo próprio e delega ao Interno",
  /_comTravaAtor\("subacao-lote4"/.test(trechoLote4)
  && /_usarSubAcaoLote4Interno\(origemId, efeitoId, subId, opts\)/.test(trechoLote4)
  && /async _usarSubAcaoLote4Interno\(/.test(trechoLote4));
t("catch do lote4 restaura flag Cristalização (sem armar grátis)",
  /cristalizacaoArmadaAntes/.test(trechoLote4));

// P1-3 — Caminho da Vida: só mortos provados, pré-voo total,
// usuário morre primeiro com relida, rollback se ninguém revive.
t("Caminho exige morto Vit<=-21 não-imortal em todos marcados",
  /elegivelCaminhoDaVida|alvosInelegiveis/.test(trechoLote4)
  && /-21/.test(trechoLote4)
  && /imortal/.test(trechoLote4));
t("Caminho mata usuário antes de reviver e relê",
  trechoLote4.indexOf('"system.recursos.vitalidade.value": -21')
    < trechoLote4.indexOf("revividos.push")
  && /vitUsuarioAntes/.test(trechoLote4));
t("Caminho card nomeia falhados e declaração da mesa >1",
  /falhadosReviver|não reviveram/.test(trechoLote4)
  && /mesa confere/.test(trechoLote4));

// P1-6 — Oiroke/Haremu só arma sustentada após resistência
// falhar e condição aplicar no alvo; Token HUD inconsciente libera.
const iTec = docs.indexOf("async _usarTecnicaAptidaoInterno");
const trechoTec = docs.slice(iTec,
  docs.indexOf("async criarRegiaoAreaEfemera", iTec));
t("sustentada arma depois da resistência (não antes)",
  trechoTec.indexOf("rollTeste") > -1
  && trechoTec.indexOf("rollTeste")
    < trechoTec.indexOf('duracao: "sustentada"')
  && /aplicouNoAlvo/.test(trechoTec));
t("inconsciente Token HUD libera vínculo (hook main, sem delete)",
  /tem\("inconsciente"\)/.test(main)
  && /tipoHook === "delete"/.test(main));

// P1-7 — executores antigos com trava do ator + gate de uso.
for (const [nome, grupo] of [
  ["usarPilulasSoldado", "pilulas"], ["usarMedicina", "medicina"],
  ["descansar", "descansar"], ["usarDispositivoKugutsu", "kugutsu-dispositivo"],
  ["usarTecnicaEspecie", "tecnica-especie"],
  ["recarregarArmaFogo", "recarregar-arma-fogo"],
  ["usarKamui", "kamui"], ["usarKagutsuchi", "kagutsuchi"],
  ["rollRecargaRapida", "recarga-rapida"],
  ["rollDisparo", "disparo"], ["rollDisparar", "disparar"],
  ["rollRoubar", "roubar"]]) {
  const i = docs.indexOf(`async ${nome}(`);
  const trecho = docs.slice(i, i + 900);
  t(`${nome} com trava ${grupo} + Interno`,
    trecho.includes(`_comTravaAtor("${grupo}"`)
    && trecho.includes(`_${nome}Interno(`));
}
t("medicina/descansar/recarregar/roubar com gate de uso",
  (docs.match(/_motivoGateUso\(this\)/g) ?? []).length >= 12);

// Achados adjacentes das frentes read-only.
t("proteção do Desastre casa com a chave do tick",
  /protegidoTurno \?\? ""\)\s*\n?\s*\.startsWith/.test(docs)
  || !/combat\.turn/.test(docs.slice(docs.indexOf("protegerDoDesastre"),
    docs.indexOf("protegerDoDesastre") + 1200)));
t("repararArmaFogo com trava+gate",
  /_comTravaAtor\("reparar-arma-fogo"/.test(docs));
t("posse: arma no inventário, espécie vinculada, marionete própria, roubar não si",
  /_itemDoInventario/.test(docs)
  && /fichasInvocacaoSistema\(\)\s*\n?\s*\.some/.test(docs)
  && /marionetes\(\)\.some/.test(docs)
  && /alvo === this/.test(docs.slice(docs.indexOf("_rollRoubarInterno"),
    docs.indexOf("_rollRoubarInterno") + 600)));
t("rollback visão Kamui/Kagutsuchi por delta na fila",
  /_devolverPontosVisao/.test(docs));
t("Oiroke/Haremu sem alvo recusa antes de pagar",
  /Mire o alvo com T/.test(docs));
const pt = readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8");
const en = readFileSync(new URL("./lang/en.json", import.meta.url), "utf8");
t("i18n Possessão sem página visível/aria",
  !/Possessao\w*": "[^"]*p\. 88/.test(pt)
  && !/Possession\w*": "[^"]*p\. 88/.test(en)
  && !/PossessaoDetalhe": "\(H2/.test(pt));

console.log(`test-estabilidade-p1: ${ok}/${total}`);
if (ok !== total) process.exitCode = 1;
