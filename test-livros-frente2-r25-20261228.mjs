// R25 Frente 2 — LB Sistema de Testes pp.248-252.
// Antes: FALHA (sem tabela de Dif p.249, sem plano contra
// dificuldade/alvo/coisa/comparação/bônus de precisão/ataque-defesa
// automático; simular 2 dados sem exigir tempo à vontade p.251;
// simular 1 dado contra capanga em combate recusado p.251).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");

// --- Tabela de dificuldades (LB p.249) ---
const tab = Object.fromEntries((aut.DIFICULDADES_TESTE_LB ?? []).map((d) => [d.id, d]));
check("Tabela Dif: Rotineira 4/Civis … Absurda 28/Madara (p.249)",
  tab.rotineira?.dif === 4 && tab.rotineira?.referencia === "Civis"
  && tab.muitoFacil?.dif === 8 && tab.facil?.dif === 12 && tab.media?.dif === 16
  && tab.dificil?.dif === 20 && tab.muitoDificil?.dif === 24
  && tab.absurda?.dif === 28 && tab.absurda?.referencia === "Madara");

// --- Dif contra alvo / contra coisa (LB p.249) ---
check("Contra alvo: Dif = 9 + precisão do alvo (Esq 5 → 14) (p.249)",
  aut.planoDificuldadeTesteLB?.({ tipo: "alvo", precisaoAlvo: 5 })?.dif === 14);
const coisa = aut.planoDificuldadeTesteLB?.({ tipo: "coisa", nivelCampanha: 10 });
check("Contra coisa NC10: faixa parâmetro 16–20, Dif é do mestre (null) (p.249)",
  coisa?.dif === null && coisa?.faixaParametro?.[0] === 16 && coisa?.faixaParametro?.[1] === 20);
const coisaHab = aut.planoDificuldadeTesteLB?.({ tipo: "coisa", nivelCampanha: 10, habilidadeCombate: true });
check("Contra coisa habilidade (CC/CD/ESQ/LM): +3 de ajuste na faixa (19–23) (p.249)",
  coisaHab?.faixaParametro?.[0] === 19 && coisaHab?.faixaParametro?.[1] === 23);

// --- Teste contra dificuldade (LB pp.249-250) ---
const t1 = aut.planoTesteContraDificuldadeLB?.({ dados: 9, precisao: 5, dif: 14 });
check("2d8+precisão >= Dif sucesso; abaixo fracasso (9+5=14 Dif14; 8+5=13) (p.249)",
  t1?.sucesso === true && t1?.total === 14
  && aut.planoTesteContraDificuldadeLB?.({ dados: 8, precisao: 5, dif: 14 })?.sucesso === false);
check("Crítico 15–16 sempre sucesso, mesmo Dif 28 (p.250)",
  aut.planoTesteContraDificuldadeLB?.({ dados: 15, precisao: 0, dif: 28 })?.sucesso === true
  && aut.planoTesteContraDificuldadeLB?.({ dados: 16, precisao: 0, dif: 28 })?.critico === true);
check("Erro crítico 2–3 sempre fracasso, mesmo precisão 20/Dif 4 (p.250)",
  aut.planoTesteContraDificuldadeLB?.({ dados: 3, precisao: 20, dif: 4 })?.sucesso === false
  && aut.planoTesteContraDificuldadeLB?.({ dados: 2, precisao: 20, dif: 4 })?.erroCritico === true);
check("Dados fora de 2–16 não cunham resultado (p.249: 2d8)",
  aut.planoTesteContraDificuldadeLB?.({ dados: 17, precisao: 5, dif: 14 })?.ok === false);

// --- Teste contra teste / resistido existente (LB pp.249-250) ---
check("Resistido: maior total vence; empate maior precisão; igual refaz (p.249)",
  cfg.resolverTesteOposto({ total: 18, precisao: 5 }, { total: 17, precisao: 9 }).vencedor === "ataque"
  && cfg.resolverTesteOposto({ total: 18, precisao: 5 }, { total: 18, precisao: 9 }).vencedor === "defesa"
  && cfg.resolverTesteOposto({ total: 18, precisao: 5 }, { total: 18, precisao: 5 }).vencedor === "refazer");
check("Resistido: crítico vence total maior; ambos críticos refazem (p.250)",
  cfg.resolverTesteOposto({ total: 15, precisao: 0, critico: true }, { total: 30, precisao: 20 }).vencedor === "ataque"
  && cfg.resolverTesteOposto({ total: 15, precisao: 0, critico: true }, { total: 16, precisao: 0, critico: true }).vencedor === "refazer");

// --- Ataque × defesa automático (LB p.250) ---
check("Ataque crítico: defensor sem direito a defesa (p.250)",
  aut.planoAtaqueDefesaAutomaticoLB?.({ dadosAtaque: 15, defesaExigeTeste: true })?.defensorTemDefesa === false);
check("Ataque erro crítico: defensor bem-sucedido sem teste (p.250)",
  aut.planoAtaqueDefesaAutomaticoLB?.({ dadosAtaque: 2, defesaExigeTeste: true })?.defesaSucessoAutomatico === true);
check("Defesa inválida: atacante sucesso automático (p.250)",
  aut.planoAtaqueDefesaAutomaticoLB?.({ dadosAtaque: 9, defesaInvalida: true })?.ataqueSucessoAutomatico === true);
check("Defensor crítico na defesa: sucesso auto se ataque não crítico (p.250)",
  aut.planoAtaqueDefesaAutomaticoLB?.({ dadosAtaque: 9, dadosDefesa: 15, defesaExigeTeste: true })?.defesaSucessoAutomatico === true);
check("Esquiva (sem teste): não beneficiada nem prejudicada pelo automático (p.250)",
  aut.planoAtaqueDefesaAutomaticoLB?.({ dadosAtaque: 9, defesaExigeTeste: false })?.defesaAutomaticoAplica === false);

// --- Teste sem dados / simular (LB pp.250-251) ---
check("Meio-dado: precisão >= Dif−4, assume 4, vale sob pressão, nível mínimo (p.250)",
  aut.simularDados({ modo: "meio", precisao: 8, dif: 12, sobPressao: true }).permitido === true
  && aut.simularDados({ modo: "meio", precisao: 8, dif: 12 }).dados === 4
  && aut.simularDados({ modo: "meio", precisao: 7, dif: 12 }).permitido === false);
check("Simular 1 dado: assume 8, vedado sob pressão (p.251)",
  aut.simularDados({ modo: "um", precisao: 5 }).total === 13
  && aut.simularDados({ modo: "um", precisao: 5, sobPressao: true }).permitido === false);
const cap = aut.simularDados({ modo: "um", precisao: 5, emCombate: true, contraCapanga: true });
check("Simular 1 dado contra capanga em combate: acerto 8+precisão, capanga defende, rola grau de dano (p.251)",
  cap.permitido === true && cap.total === 13 && cap.capangaDefendeContra === 13
  && cap.exigeRolagemGrauDano === true);
check("Simular em combate sem regra/capanga: vedado (p.250)",
  aut.simularDados({ modo: "um", precisao: 5, emCombate: true }).permitido === false);
check("Simular 2 dados: assume 16, 16× tempo, exige tempo à vontade e sem penalidade por falhar (p.251)",
  aut.simularDados({ modo: "dois", precisao: 5, tempoAVontade: true }).dados === 16
  && aut.simularDados({ modo: "dois", precisao: 5, tempoAVontade: true }).multiplicadorTempo === 16
  && aut.simularDados({ modo: "dois", precisao: 5, tempoAVontade: false }).permitido === false
  && aut.simularDados({ modo: "dois", precisao: 5, tempoAVontade: true, penalidadeFalha: true }).permitido === false);

// --- Comparação (LB p.251) ---
check("Comparação: maior valor vence automático; empate não consta (null) (p.251)",
  aut.planoTesteComparacaoLB?.({ valorA: 12, valorB: 10 })?.vencedor === "a"
  && aut.planoTesteComparacaoLB?.({ valorA: 10, valorB: 10 })?.vencedor === null);

// --- Bônus/penalidade de precisão (LB pp.251-252) ---
const bp = aut.planoBonusPrecisaoLB?.({ precisao: 10, teste: "cc",
  modificadores: [{ valor: 1, fonte: "aptidaoA", escopo: "ataque" },
    { valor: 1, fonte: "aptidaoB", escopo: "cc" },
    { valor: 2, fonte: "medicinaAntidoto", escopo: "medicinaAntidoto" }] });
check("Bônus fontes diferentes cumulam (+1+1); escopo errado não entra; ataque vale CC (pp.251-252)",
  bp?.precisaoFinal === 12 && bp?.bonusTotal === 2);
check("Bônus defesa não especificado vale ESQ/LM e CC-bloqueio (p.251)",
  aut.planoBonusPrecisaoLB?.({ precisao: 5, teste: "esq",
    modificadores: [{ valor: 2, fonte: "x", escopo: "defesa" }] })?.precisaoFinal === 7
  && aut.planoBonusPrecisaoLB?.({ precisao: 5, teste: "bloqueio",
    modificadores: [{ valor: 2, fonte: "x", escopo: "defesa" }] })?.precisaoFinal === 7);
check("Bônus não conta pré-requisito/NC/Dif; precisão pode passar do NC (pp.251-252)",
  bp?.contaPreRequisito === false && bp?.contaLimiteNC === false && bp?.contaDificuldade === false);
const pen = aut.planoBonusPrecisaoLB?.({ precisao: 2, teste: "cc",
  modificadores: [{ valor: -2, fonte: "a", escopo: "cc" }, { valor: -2, fonte: "b", escopo: "cc" }] });
check("Penalidades fontes diferentes até −3; precisão final pode ficar negativa (2−3=−1) (p.252)",
  pen?.penalidadeTotal === -3 && pen?.precisaoFinal === -1);
check("limitarPenalidade existente: −2−2 → −3; teto Instinto −2 (pp.252/244)",
  cfg.limitarPenalidade([-2, -2]) === -3 && cfg.limitarPenalidade([-2, -2], -2) === -2);
check("Bônus de Esquiva perdido desprevenido/sem mover (p.252)",
  aut.planoBonusPrecisaoLB?.({ precisao: 5, teste: "esq", desprevenido: true,
    modificadores: [{ valor: 1, fonte: "reflexos", escopo: "esq" }] })?.precisaoFinal === 5
  && aut.planoBonusPrecisaoLB?.({ precisao: 5, teste: "esq", naoPodeMover: true,
    modificadores: [{ valor: 1, fonte: "reflexos", escopo: "esq" }] })?.bonusEsquivaPerdido === 1);
check("Bônus tamanho For/Vig: permanente conta pré-req/Vitalidade; temporário não (p.252)",
  aut.planoBonusPrecisaoLB?.({ precisao: 10, teste: "forca",
    bonusTamanho: { valor: 2, permanente: true } })?.tamanhoContaPreRequisito === true
  && aut.planoBonusPrecisaoLB?.({ precisao: 10, teste: "forca",
    bonusTamanho: { valor: 2, permanente: false } })?.tamanhoContaPreRequisito === false);

// --- Ajuda (remetida: LB p.37, já existente) ---
check("Prestar Ajuda: Dif líder−2 (−5 Auxiliador); bônus +1 +1/4 acima (p.37)",
  cfg.difPrestarAjuda(16, false) === 14 && cfg.difPrestarAjuda(16, true) === 11
  && cfg.bonusPrestarAjuda(18, 10, 14) === 2 && cfg.bonusPrestarAjuda(13, 3, 14) === 0);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
