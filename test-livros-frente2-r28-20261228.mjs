// R28 Frente 2 — (1) 7 descrições MANOBRAS_DETALHES apontadas na
// R27, conferidas no PDF; (2) LB pp.269-272: Comandar Parceiro,
// Montarias, Combate Aéreo, Tamanho das Criaturas. Guia Avançado
// não revisa o bloco (só remete a Parceiro/Voo) — LB vale.
// Footprint do token e tamanho temporário: decisão de Ricardo,
// não mexer. Plano sem consumidor = parcial honesto.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const man = (id) => cfg.manobraPorId(id);

// --- 1. Descrições do catálogo (só texto, nenhum número novo) ---
check("Atrasar: resto da rodada, não do combate (LB p.262)",
  man("atrasarIniciativa").efeito.includes("resto da rodada")
  && !man("atrasarIniciativa").efeito.includes("resto do combate"));
check("Lançar: -3 com inimigo no CC do atacante, não adjacente ao alvo (LB p.264)",
  man("lancarProjetil").efeito.includes("corpo a corpo do atacante")
  && !man("lancarProjetil").efeito.includes("adjacente a ele"));
check("Antecipar: exceção que pode desprevenido/contra oportuno (LB p.266)",
  man("antecipar").efeito.includes("exceção")
  && man("antecipar").efeito.includes("desprevenido")
  && man("antecipar").efeito.includes("oportuno")
  && !man("antecipar").efeito.includes("Não pode ser usada contra ataque oportuno"));
check("Evadir: revisão GAS p.87, não p.86",
  man("evadir").fonte.includes("GAS p. 87")
  && man("evadir").efeito.includes("GAS p. 87")
  && !man("evadir").fonte.includes("86")
  && !man("evadir").efeito.includes("GAS p. 86"));
check("Flanquear: -1 só p/ o par flanqueando, terceiro sem quarto não ganha (LB p.263)",
  man("flanquear").efeito.includes("par")
  && man("flanquear").efeito.includes("terceiro")
  && !man("flanquear").efeito.includes("qualquer ataque corporal"));
check("Misericórdia: grau não consta, sem cravar grau 4/dano máximo (LB p.263)",
  !man("golpeMisericordia").efeito.includes("grau 4")
  && man("golpeMisericordia").efeito.includes("não consta"));
check("Agarrar: sem Esquiva ou Antecipar contra área, defesa fixa 9 (LB p.268)",
  man("agarrar").efeito.includes("sem Esquiva ou Antecipar contra ataques em área")
  && man("agarrar").efeito.includes("defesa fixa")
  && !man("agarrar").efeito.includes("Esquiva com valor fixo"));

// --- Já correto, fonte única config (tabela LB p.272) ---
check("TAMANHOS: 10 categorias, números da tabela (LB p.272)",
  cfg.TAMANHOS.length === 10
  && cfg.tamanhoPorId("minusculo").forcaVigor === -7
  && cfg.tamanhoPorId("minusculo").ataqueContraMedio === 2
  && cfg.tamanhoPorId("grande").alcanceCC === 2
  && cfg.tamanhoPorId("incrivel").forcaVigor === 9
  && cfg.tamanhoPorId("incrivel").deslocamento === 15
  && cfg.tamanhoPorId("incrivel").intimidar === 3);
check("Ataque tamanho: +1/2 categorias contra maior, nunca contra menor (LB p.272)",
  cfg.ajusteAtaquePorTamanho("minusculo", "medio") === 2
  && cfg.ajusteAtaquePorTamanho("medio", "grande") === 0
  && cfg.ajusteAtaquePorTamanho("grande", "minusculo") === 0);
check("Bloquear proibido contra 2+ categorias maior (LB p.272)",
  cfg.podeBloquear("enorme", "medio") === false
  && cfg.podeBloquear("grande", "medio") === true);
check("Deslocamento tamanho não reduz abaixo de 1m (LB p.272)",
  cfg.deslocamentoComTamanho(10, "minusculo") === 1
  && cfg.deslocamentoComTamanho(10, "grande") === 13);
check("Intimidar tamanho anula contra mesmo tamanho (LB p.272)",
  cfg.ajustesTamanho("grande", "grande").intimidar === 0
  && cfg.ajustesTamanho("grande", "medio").intimidar === 1);

// --- Comandar Parceiro (LB p.269) ---
const par = aut.planoComandarParceiroLB?.({ personagemUsouPadrao: true, parceirosUsaramPadrao: 1 });
check("Parceiro: sem iniciativa, age no turno do personagem, instruções livre, limites compartilhados (p.269)",
  par?.iniciativaPropria === false && par?.ageNoTurnoDoPersonagem === true
  && par?.passarInstrucoes === "livre" && par?.limitesCompartilhados === true
  && par?.aptidoesEPoderesCompartilhados === false);
check("Parceiro: divisor = nº de ações padrões (2 c/ 1 parceiro, 3 c/ 2, 4 c/ 3 — fórmula geral p.269)",
  par?.divisorDano === 2
  && aut.planoComandarParceiroLB?.({ personagemUsouPadrao: true, parceirosUsaramPadrao: 2 })?.divisorDano === 3
  && aut.planoComandarParceiroLB?.({ personagemUsouPadrao: true, parceirosUsaramPadrao: 3 })?.divisorDano === 4
  && aut.planoComandarParceiroLB?.({ personagemUsouPadrao: false, parceirosUsaramPadrao: 1 })?.divisorDano === 1);
check("Parceiro: divisão afeta base e fixo, não drenagem/perda de chakra; deixar de usar padrão anuncia antes (p.269)",
  par?.divideDanoBase === true && par?.divideDanoFixo === true
  && par?.divideDrenagemChakra === false
  && par?.anunciarAntesDeNaoUsarPadrao === true);
check("Parceiro: entrada forjada não cunha (string/negativo)",
  aut.planoComandarParceiroLB?.({ personagemUsouPadrao: "true", parceirosUsaramPadrao: 1 })?.ok === false
  && aut.planoComandarParceiroLB?.({ personagemUsouPadrao: true, parceirosUsaramPadrao: -1 })?.ok === false
  && aut.planoComandarParceiroLB?.({ personagemUsouPadrao: true, parceirosUsaramPadrao: "2" })?.ok === false);

// --- Montarias (LB pp.269-270) ---
const comum = aut.planoMontariaLB?.({ tipo: "comum", lidarComAnimais: 2 });
check("Montaria comum: subir movimento, exige Lidar com Animais 2 sem teste, sem ações, não combate (pp.269-270)",
  comum?.subir === "movimento" && comum?.permitido === true
  && comum?.testeParaUsar === null && comum?.montariaTemAcoes === false
  && comum?.usavelEmCombate === false);
check("Montaria comum sem Lidar 2 não permite; assustada Dif 12, falha caído sem dano (p.270)",
  aut.planoMontariaLB?.({ tipo: "comum", lidarComAnimais: 1 })?.permitido === false
  && comum?.assustada?.dif === 12
  && comum?.assustada?.testes?.includes("lidarComAnimais")
  && comum?.assustada?.falha === "caidoSemDano");
const esp = aut.planoMontariaLB?.({ tipo: "especial", tamanhoMontariaId: "grande", montariaTemAcoes: true });
check("Montaria especial: só Grande+, deslocar gasta movimento dos dois, defesa pela montaria 1/ataque (pp.269-270)",
  esp?.permitido === true && esp?.deslocar === "movimentoAmbos"
  && esp?.defesasPelaMontaria?.join() === "esquiva,bloqueio,antecipar"
  && esp?.defesasPorAtaque === 1 && esp?.tecnicaDefensivaPropria === true
  && aut.planoMontariaLB?.({ tipo: "especial", tamanhoMontariaId: "medio" })?.permitido === false);
check("Montaria especial sem ações: só personagem gasta movimento (p.269)",
  aut.planoMontariaLB?.({ tipo: "especial", tamanhoMontariaId: "enorme", montariaTemAcoes: false })?.deslocar === "movimentoPersonagem");
const danoMont = aut.planoMontariaLB?.({ tipo: "especial", tamanhoMontariaId: "grande",
  grauDanoSofrido: 3, precisaoAtaqueInimigo: 11, atingiuAmbos: true });
check("Montaria: grau 3 Acrobacia Dif 4+precisão, ambos atingidos ambos testam, crítico falha automática, queda sem dano salvo alada (p.270)",
  danoMont?.sofrendoDano?.difAcrobacia === 15
  && danoMont?.sofrendoDano?.ambosTestam === true
  && danoMont?.sofrendoDano?.criticoFalhaAutomatica === true
  && danoMont?.sofrendoDano?.queda === "semDanoSalvoAlada");
check("Montaria: grau <3 sem teste; forjado não cunha",
  aut.planoMontariaLB?.({ tipo: "especial", tamanhoMontariaId: "grande", grauDanoSofrido: 2, precisaoAtaqueInimigo: 11 })?.sofrendoDano === null
  && aut.planoMontariaLB?.({ tipo: "especial", tamanhoMontariaId: "gigante" })?.ok === false
  && aut.planoMontariaLB?.({ tipo: "comum", lidarComAnimais: "2" })?.ok === false);

// --- Combate Aéreo (LB pp.270-271) ---
const aereo = aut.planoCombateAereoLB?.({ vigor: 6 });
check("Aéreo: iniciar voo movimento além da preparação, só vertical, deslocamento gera oportuno, altura desprezada/alada (p.270)",
  aereo?.iniciarVoo === "movimentoAlemPreparacao"
  && aereo?.inicioSomenteVertical === true
  && aereo?.deslocamentoGeraOportuno === true
  && aereo?.alturaEmCombate === "desprezadaCondicaoAlada");
check("Aéreo: teto fechado <10m regras aéreas não aplicam; 10m aplica (p.270)",
  aut.planoCombateAereoLB?.({ vigor: 6, espacoFechado: true, alturaTetoM: 9 })?.regrasAereasAplicam === false
  && aut.planoCombateAereoLB?.({ vigor: 6, espacoFechado: true, alturaTetoM: 10 })?.regrasAereasAplicam === true);
check("Aéreo: chão->alado alcance metade (cima); alado->chão ignora cobertura vertical prévia e bônus de caído (p.271)",
  aut.planoCombateAereoLB?.({ vigor: 6, alcanceAtaque: 9, direcaoDistancia: "chaoParaAlado" })?.alcanceEfetivo === 5
  && aut.planoCombateAereoLB?.({ vigor: 6, direcaoDistancia: "aladoParaChao" })?.ignoraCoberturaVerticalPrevia === true
  && aut.planoCombateAereoLB?.({ vigor: 6, direcaoDistancia: "aladoParaChao" })?.anulaBonusDefesaCaido === true);
check("Aéreo CC: contra alado só alado ou forma de alcançar (p.271)",
  aut.planoCombateAereoLB?.({ vigor: 6, ataqueCorporalContraAlado: true })?.corporalPermitido === false
  && aut.planoCombateAereoLB?.({ vigor: 6, ataqueCorporalContraAlado: true, atacanteAlado: true })?.corporalPermitido === true
  && aut.planoCombateAereoLB?.({ vigor: 6, ataqueCorporalContraAlado: true, formaDeAlcancar: true })?.corporalPermitido === true);
const salto = aut.planoCombateAereoLB?.({ vigor: 6, investidaSalto: true, deslocamento: 13 });
check("Aéreo salto Investida: deslocamento metade (cima), sem bônus, mantém penalidade, pousa 1m depois (p.271)",
  salto?.salto?.deslocamentoEfetivo === 7 && salto?.salto?.bonusPrecisao === 0
  && salto?.salto?.penalidadeDefesa === -1 && salto?.salto?.pousaAposAlvoM === 1
  && salto?.salto?.falhaCriticaAtletismo === "danoQuedaECaido");
check("Aéreo ataque alado sem voo parado exige Ataque em Movimento; montaria exige ambos (p.271)",
  aut.planoCombateAereoLB?.({ vigor: 6, vooParado: false })?.ataqueCorporalAladoPermitido === false
  && aut.planoCombateAereoLB?.({ vigor: 6, vooParado: false, temAtaqueEmMovimento: true })?.ataqueCorporalAladoPermitido === true
  && aut.planoCombateAereoLB?.({ vigor: 6, vooParado: false, temAtaqueEmMovimento: true, viaMontaria: true, montariaTemAtaqueEmMovimento: false })?.ataqueCorporalAladoPermitido === false
  && aut.planoCombateAereoLB?.({ vigor: 6, vooParado: true })?.ataqueCorporalAladoPermitido === true);
const pert = aut.planoCombateAereoLB?.({ vigor: 6, grauDanoSofrido: 3, precisaoAtaqueInimigo: 10, atingiuAmbos: true });
check("Aéreo perturbação: grau 3 Acrobacia Dif 4+precisão, crítico falha automática, ambos testam (p.271)",
  pert?.perturbacao?.difAcrobacia === 14
  && pert?.perturbacao?.criticoFalhaAutomatica === true
  && pert?.perturbacao?.ambosTestam === true);
check("Aéreo restrição/queda: impedido/paralisado/inconsciente/derrubar cai; queda dano fixo = Vigor, caído, sem amortecer (p.271)",
  ["impedido", "paralisado", "inconsciente", "derrubar"].every((c) =>
    aut.planoCombateAereoLB?.({ vigor: 6, condicao: c })?.caiImediatamente === true)
  && aereo?.queda?.danoFixo === 6 && aereo?.queda?.caido === true
  && aereo?.queda?.amortecivelPorPericia === false);
check("Aéreo: forjado não cunha (vigor string, grau sem precisão)",
  aut.planoCombateAereoLB?.({ vigor: "6" })?.ok === false
  && aut.planoCombateAereoLB?.({ vigor: 6, grauDanoSofrido: 3 })?.ok === false);

// --- Tamanho das Criaturas (LB pp.271-272) ---
const tam = aut.planoTamanhoCriaturaLB?.({ tamanhoId: "grande", defensorId: "medio", baseDeslocamento: 12 });
check("Tamanho: For/Vig +1, alcance CC 2, Furt -1, Intim +1, desloc +3 sobre base (pp.271-272)",
  tam?.forcaVigor === 1 && tam?.alcanceCC === 2 && tam?.furtividade === -1
  && tam?.intimidar === 1 && tam?.deslocamentoEfetivo === 15);
check("Tamanho: bônus For não afeta CC, ultrapassa limite, pré-req/Vitalidade só permanente (p.271)",
  tam?.bonusForcaAfetaCC === false && tam?.ultrapassaLimiteAtributo === true
  && tam?.valePreRequisitoEVitalidade === true
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "grande", temporario: true })?.valePreRequisitoEVitalidade === false);
check("Tamanho ataque: bônus só contra Esquiva/Bloqueio/Antecipar; bloquear 2+ maior proibido (p.272)",
  aut.planoTamanhoCriaturaLB?.({ tamanhoId: "minusculo", defensorId: "medio", defesaTipo: "esquiva" })?.bonusAtaque === 2
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "minusculo", defensorId: "medio", defesaTipo: "outra" })?.bonusAtaque === 0
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "medio", defensorId: "enorme" })?.podeBloquear === false);
check("Tamanho intimidar anula mesmo tamanho; deslocamento mínimo 1m (p.272)",
  aut.planoTamanhoCriaturaLB?.({ tamanhoId: "grande", defensorId: "grande" })?.intimidar === 0
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "minusculo", baseDeslocamento: 10 })?.deslocamentoEfetivo === 1);
check("Tamanho Imenso+: todos à frente no alcance e 3+ menores, um teste CC sem aptidão de manobra (p.272)",
  aut.planoTamanhoCriaturaLB?.({ tamanhoId: "imenso", todosAFrenteDentroAlcance: true, menorDiferencaCategorias: 3 })?.ataqueTodos?.permitido === true
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "imenso", todosAFrenteDentroAlcance: true, menorDiferencaCategorias: 3 })?.ataqueTodos?.aptidoesManobra === false
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "enorme", todosAFrenteDentroAlcance: true, menorDiferencaCategorias: 3 })?.ataqueTodos?.permitido === false
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "imenso", todosAFrenteDentroAlcance: true, menorDiferencaCategorias: 2 })?.ataqueTodos?.permitido === false);
check("Tamanho: id forjado não cunha médio",
  aut.planoTamanhoCriaturaLB?.({ tamanhoId: "gigante" })?.ok === false
  && aut.planoTamanhoCriaturaLB?.({ tamanhoId: "grande", defensorId: "gigante" })?.ok === false);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
