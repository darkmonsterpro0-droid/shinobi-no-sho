// R30 Frente 2 — LB pp.279-287 fecha o Livro Básico (Pergaminho V:
// Mestre e o Jogo). PdM/capanga pp.280-281, planejamento/Boss p.282,
// tendência pp.282-285 (campo removido da ficha por decisão de
// Ricardo v2.40.3 — não reintroduzido), missões pp.285-287
// (economia/custo fora por decisão; recompensa já tinha consumidor;
// Bingo Book fora; tabela de recompensa Nukenin não consta nas
// pp.279-287). Guia Avançado não revisa o bloco (só menciona
// capangas/PdMs). Plano sem consumidor = parcial honesto.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");

// --- Já correto conferido (consumidor existente) ---
check("Recompensa missão D/C/B/A/S valor+bônus, grupo suposto 4 (LB pp.286-287)",
  aut.recompensaMissao("D").porShinobi === 100
  && aut.recompensaMissao("C", 3).porShinobi === 330
  && aut.recompensaMissao("B", 2).porShinobi === 720
  && aut.recompensaMissao("A").porShinobi === 1000
  && aut.recompensaMissao("S", 1).porShinobi === 2900
  && aut.recompensaMissao("X") === null);
check("Simular 1 dado contra capanga: acerto 8+precisão, grau rola (LB p.281)",
  aut.simularDados({ modo: "um", precisao: 7, emCombate: true, contraCapanga: true }).capangaDefendeContra === 15
  && aut.simularDados({ modo: "um", precisao: 7, emCombate: true, contraCapanga: true }).exigeRolagemGrauDano === true);
check("Capanga base: precisão 3+NC, dano NC-3, Vit 1, grau máx 3 (LB p.281)",
  aut.planoCapanga({ nc: 7 }).precisao === 10
  && aut.planoCapanga({ nc: 7 }).danoBase === 4
  && aut.planoCapanga({ nc: 7 }).vitalidade === 1
  && aut.planoCapanga({ nc: 7 }).grauMaximo === 3);
check("PdM modos completo/simplificado/capanga; forjado volta completo (LB pp.280-281)",
  aut.apresentacaoPdM({ modo: "completo" }).modo === "completo"
  && aut.apresentacaoPdM({ modo: "capanga", nc: 7 }).precisaoSugerida === 10
  && aut.apresentacaoPdM({ modo: "inventado" }).modo === "completo");

// --- Estilos do PdM simplificado (LB p.281) ---
check("ESTILOS_PDM_LB: Tai For/Agi/Vig, Nin Des/Agi/Esp, Gen Int/Agi/Esp",
  JSON.stringify(cfg.ESTILOS_PDM_LB?.taijutsu?.atributos) === JSON.stringify(["for", "agi", "vig"])
  && JSON.stringify(cfg.ESTILOS_PDM_LB?.ninjutsu?.atributos) === JSON.stringify(["des", "agi", "esp"])
  && JSON.stringify(cfg.ESTILOS_PDM_LB?.genjutsu?.atributos) === JSON.stringify(["int", "agi", "esp"]));
check("Nin/Gen podem Percepção no lugar de Agilidade; Tai não (LB p.281)",
  cfg.ESTILOS_PDM_LB?.ninjutsu?.alternativa === "per"
  && cfg.ESTILOS_PDM_LB?.genjutsu?.alternativa === "per"
  && !cfg.ESTILOS_PDM_LB?.taijutsu?.alternativa);
check("apresentacaoPdM simplificado com estilo expõe atributos do estilo",
  JSON.stringify(aut.apresentacaoPdM({ modo: "simplificado", estilo: "ninjutsu" }).atributosEstilo)
    === JSON.stringify(["des", "agi", "esp"]));
check("Estilo forjado não cunha atributos (LB p.281)",
  aut.apresentacaoPdM({ modo: "simplificado", estilo: "inventado" }).atributosEstilo === null);

// --- Capanga: faixa de dano, precisões, exceção Parceiro (LB p.281) ---
check("Faixa de dano capanga: Limite de Poder..NC reusando limitePoderPericia",
  aut.planoCapanga({ nc: 7 }).danoFaixa?.min === cfg.limitePoderPericia(7)
  && aut.planoCapanga({ nc: 7 }).danoFaixa?.max === 7
  && aut.planoCapanga({ nc: 7 }).danoSugeridoForaDaFaixa === false);
check("NC4: sugerido NC-3=1 abaixo da faixa 2..4 — livro diz os dois, plano sinaliza",
  aut.planoCapanga({ nc: 4 }).danoBase === 1
  && aut.planoCapanga({ nc: 4 }).danoFaixa?.min === 2
  && aut.planoCapanga({ nc: 4 }).danoSugeridoForaDaFaixa === true);
check("Precisão de ataque e de defesa/Esquiva separadas, sugerida 3+NC",
  aut.planoCapanga({ nc: 7 }).precisaoAtaqueSugerida === 10
  && aut.planoCapanga({ nc: 7 }).precisaoDefesaSugerida === 10);
check("Restrições capanga são contra não-capanga (crítico/grau/oportuno/misericórdia)",
  aut.planoCapanga({ nc: 7 }).criticoContraNaoCapanga === false
  && aut.planoCapanga({ nc: 7 }).grauMaximoContraNaoCapanga === 3
  && aut.planoCapanga({ nc: 7 }).oportunoContraNaoCapanga === false
  && aut.planoCapanga({ nc: 7 }).misericordiaContraNaoCapanga === false);
check("Parceiro capanga: Vit maior só se declarada; falha automática só se explícita",
  aut.planoCapanga({ nc: 7, parceiro: true, vitalidadeDeclarada: 12 }).vitalidade === 12
  && aut.planoCapanga({ nc: 7, parceiro: true }).vitalidade === 1
  && aut.planoCapanga({ nc: 7, parceiro: true }).falhaAutomaticaAtributoPericia === false
  && aut.planoCapanga({ nc: 7, parceiro: true, falhaExplicita: true }).falhaAutomaticaAtributoPericia === true
  && aut.planoCapanga({ nc: 7 }).falhaAutomaticaAtributoPericia === true);
check("Parceiro forjado (string/negativo) não cunha Vit nem falha",
  aut.planoCapanga({ nc: 7, parceiro: "sim", vitalidadeDeclarada: "99" }).vitalidade === 1
  && aut.planoCapanga({ nc: 7, parceiro: true, vitalidadeDeclarada: -5 }).vitalidade === 1);
check("Gerador de capangas: 3 modelos Nin/Tai/Gen, NC menor que jogadores (dica p.281)",
  JSON.stringify(aut.planoCapanga({ nc: 7 }).modelosGerador) === JSON.stringify(["ninjutsu", "taijutsu", "genjutsu"])
  && aut.planoCapanga({ nc: 7 }).geradorNcMenorQueJogadores === true);

// --- Planejamento de combates / Boss (LB p.282, plano puro) ---
check("Boss: NC dos PJs + quantidade; exemplo do livro 3x NC7 -> NC10",
  aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 3 })?.bossNcSugerido === 10);
check("Teto do Boss: no máximo NC dos PJs +4; acima sinaliza sem impor",
  aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 3 })?.bossNcTeto === 11
  && aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 6 })?.bossAcimaDoTeto === true
  && aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 6 })?.bossNcSugerido === 13);
check("Capangas de abertura: 1 por PJ, Vit 1; grupo com área até o dobro",
  aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 3 })?.capangasSugeridos === 3
  && aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 3 })?.capangasComAreaAte === 6
  && aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 3 })?.capangaVitalidade === 1);
check("Planejamento forjado não cunha (string/float/zero/ausente)",
  aut.planoPlanejamentoCombateLB({ ncJogadores: "7", quantidadeJogadores: 3 })?.ok === false
  && aut.planoPlanejamentoCombateLB({ ncJogadores: 7.5, quantidadeJogadores: 3 })?.ok === false
  && aut.planoPlanejamentoCombateLB({ ncJogadores: 7, quantidadeJogadores: 0 })?.ok === false
  && aut.planoPlanejamentoCombateLB({})?.ok === false);

// --- Missões sem economia (LB pp.286-287, plano puro) ---
check("Encontro com shinobis inimigos: A 80%, S 100%; D/C/B sem % no livro",
  aut.planoMissaoLB("A")?.encontroShinobiPercentual === 80
  && aut.planoMissaoLB("S")?.encontroShinobiPercentual === 100
  && aut.planoMissaoLB("B")?.encontroShinobiPercentual === null
  && aut.planoMissaoLB("D")?.encontroShinobiPercentual === null);
check("Rank B só Chuunin/Jounin; S só elite (LB pp.286-287)",
  aut.planoMissaoLB("B")?.quemPode === "chuuninOuJounin"
  && aut.planoMissaoLB("S")?.quemPode === "elite");
check("Missão D em cidade distante/fora do país vira Rank C (LB p.286)",
  aut.planoMissaoLB("D", { foraDoPais: true })?.rankEfetivo === "C"
  && aut.planoMissaoLB("D")?.rankEfetivo === "D"
  && aut.planoMissaoLB("C", { foraDoPais: true })?.rankEfetivo === "C");
check("Plano de missão reusa recompensaMissao e NÃO expõe custo (economia fora)",
  aut.planoMissaoLB("B", { participantes: 2 })?.recompensa?.porShinobi === aut.recompensaMissao("B", 2).porShinobi
  && !("custo" in (aut.planoMissaoLB("B") ?? {})));
check("Rank forjado não cunha missão",
  aut.planoMissaoLB("X")?.ok === false && aut.planoMissaoLB(7)?.ok === false
  && aut.planoMissaoLB("b")?.rankEfetivo === "B");

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
