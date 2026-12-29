// R27 Frente 2 — LB Manobras de Combate pp.261-265 + Previsão/
// Especiais pp.266-268. Guia revisa pontual: Disparar* GAS p.86
// (alcance estendido), Evadir*/Ajudar Aliado* GAS p.87 (opção
// Esquiva 2d8) — Guia prevalece nesses pontos. Antes: sem planos
// puros do bloco em automacao.mjs (números viviam só em
// config/documents/catálogo, alguns só em texto).
// Decisões Ricardo intactas: oportuno sem botão HUD mas executor
// com limite/rodada; atrasar/antecipar sem botão; agarrar CC-2
// par ligado, sem Manter Agarre, risco 4 ou menos; sistema não
// conta ações, sem alvo/iniciativa no HUD. Plano sem consumidor
// = parcial honesto.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");

// --- Já correto, fonte única fora de automacao (não duplicar) ---
check("Fintar Dif = 9 + Prontidão do alvo, config (LB p.263)",
  cfg.difFintar(6) === 15);
check("Limite atrasar = -10 - iniciativa, config (LB p.262)",
  cfg.limiteAtrasarIniciativa(3) === -13);
check("Postura: defensiva +2 Esquiva/-3, c/ Combate Defensivo +3/-2; total +3/+3 (LB p.265)",
  cfg.bonusPosturaEsquiva("defensiva") === 2
  && cfg.penalidadePosturaDefensiva(false) === -3
  && cfg.penalidadePosturaDefensiva(true) === -2
  && cfg.bonusPosturaEsquiva("defesaTotal") === 3
  && cfg.bonusPosturaAntecipar("defesaTotal") === 3);
check("Anular: diferença de nível >1 recusa, config (LB p.267)",
  cfg.validarAnularTecnica(5, 3).ok === false
  && cfg.validarAnularTecnica(5, 4).ok === true);
check("Superar: dano = diferença, só se maior, config (LB p.267)",
  cfg.danoSuperarTecnica(9, 6).danoBase === 3
  && cfg.danoSuperarTecnica(6, 6).ok === false);
check("Desarmar/Empurrar: 3m/1m +1m por 4 de diferença, config (LB p.268)",
  cfg.distanciaDesarme(9) === 5 && cfg.distanciaEmpurrar(9) === 3);
check("Manobra especial CC-2 sem Lutador/arma que permite, config (LB p.267)",
  cfg.ajusteManobraEspecial({ manobraId: "derrubar" }).ajuste === -2
  && cfg.ajusteManobraEspecial({ manobraId: "agarrar" }).ajuste === -2);
check("Disparar* GAS p.86: -2 por incremento de 50% além do alcance, config",
  cfg.penalidadeAlcance(20, 10, { dispararGas: true }).penalidade === -4
  && cfg.penalidadeAlcance(15, 10, { dispararGas: true }).penalidade === -2);

// --- Ataque Furtivo / Oportuno / Recuar (pp.261-262) ---
const furt = aut.planoAtaqueFurtivoLB?.({ furtividadeSucesso: true, camuflagemOuCobertura: true, totalmenteAsVistas: false });
check("Furtivo: alvo desprevenido, repete c/ camuflagem/cobertura, Prontidão×Furtividade reação no fim do turno (p.261)",
  furt?.alvoDesprevenido === true && furt?.podeRepetir === true
  && furt?.testeLocalizarFimTurno === "prontidaoContraFurtividade");
check("Furtivo sem Furtividade bem-sucedida não cunha (p.261)",
  aut.planoAtaqueFurtivoLB?.({ furtividadeSucesso: false })?.ok === false);
const op = aut.planoAtaqueOportunoLB?.({ gatilho: "fugirCorpoACorpo" });
check("Oportuno: livre, 1/rodada, corporal, sem manobra especial/aptidão de manobra, defesas só Esquiva/Antecipar/Bloqueio, aliado não intervém (p.261)",
  op?.provoca === true && op?.acao === "livre" && op?.limitePorRodada === 1
  && op?.manobrasEspeciais === false && op?.aptidoesManobra === false
  && JSON.stringify(op?.defesas) === JSON.stringify(["esquiva", "antecipar", "bloqueio"])
  && op?.aliadoIntervem === false);
for (const g of ["teletransporte", "movidoContraVontade", "inimigoCaido", "inimigoParalisado", "inimigoIncapaz", "passoSeguro", "recuar", "acrobacia"])
  check(`Oportuno não provoca: ${g} (pp.261-262)`,
    aut.planoAtaqueOportunoLB?.({ gatilho: g })?.provoca === false);
check("Recuar: completa, deslocamento normal sem oportuno (p.262)",
  aut.planoAtaqueOportunoLB?.({ gatilho: "recuar" })?.recuar?.acao === "completa");

// --- Atrasar / Deslocamento / Passo Seguro (pp.262/265) ---
const atr = aut.planoAtrasarIniciativaLB?.({ nivelIniciativa: 3, novaIniciativa: -13 });
check("Atrasar: livre, até -10-nível (ex. +3 -> -13), vale resto da RODADA, no limite age ou abre mão (p.262)",
  atr?.permitido === true && atr?.limite === -13 && atr?.acao === "livre"
  && atr?.valeAte === "fimDaRodada" && atr?.noLimite === "agirOuAbrirMao");
check("Atrasar além do limite recusa (p.262)",
  aut.planoAtrasarIniciativaLB?.({ nivelIniciativa: 3, novaIniciativa: -14 })?.permitido === false);
const atrVarios = aut.planoAtrasarIniciativaLB?.({ nivelIniciativa: 3, atrasando: [
  { id: "a", iniciativa: 10, agilidade: 5 }, { id: "b", iniciativa: 12, agilidade: 3 },
  { id: "c", iniciativa: 12, agilidade: 8 }] });
check("Vários atrasos: maior iniciativa (empate: maior Agilidade) age depois (p.262)",
  atrVarios?.ageDepois === "c");
const desl = aut.planoDeslocamentoLB?.({ agilidade: 5 });
check("Deslocamento: 10 + 1/2 Agi p/ cima (Agi5=13m), nadar/escalar 1/4, rastejar 1/2, máx 1/rodada (p.262)",
  desl?.metros === 13 && desl?.nadarEscalar === 4 && desl?.rastejar === 7
  && desl?.maximoPorRodada === 1 && desl?.incluiPassoSeguroETeletransporte === true);
check("Deslocamento interrompido por oportuno não conta no limite; dividir só Ataque em Movimento (p.262)",
  desl?.interrompidoPorOportunoConta === false
  && desl?.dividir === "ataqueEmMovimento");
const passo = aut.planoPassoSeguroLB?.({ deslocamento: 13 });
check("Passo Seguro: movimento, exatamente 1m, nunca provoca, 1/rodada, antes/durante/depois (p.265)",
  passo?.permitido === true && passo?.metros === 1 && passo?.acao === "movimento"
  && passo?.provocaOportuno === false && passo?.maximoPorRodada === 1);
check("Passo Seguro incapaz c/ deslocamento <=1m; já deslocou na rodada recusa (pp.262/265)",
  aut.planoPassoSeguroLB?.({ deslocamento: 1 })?.permitido === false
  && aut.planoPassoSeguroLB?.({ deslocamento: 13, jaDeslocouNaRodada: true })?.permitido === false);

// --- Disparar / Lançar / Rebater (pp.262/264; GAS p.86) ---
const disp = aut.planoDispararLB?.({ inimigoCorpoACorpoDoAtacante: true, distancia: 20, alcance: 10 });
check("Disparar: padrão CD mesmo em CC, -3 c/ inimigo no CC do ATACANTE, recarga parcial, GAS -2/50% além (pp.262; GAS p.86)",
  disp?.acao === "padrao" && disp?.habilidade === "cd"
  && disp?.penalidadeCombateProximo === -3 && disp?.recarga === "parcial"
  && disp?.penalidadeAlcanceEstendido === -4);
const lanc = aut.planoLancarProjetilLB?.({ inimigoCorpoACorpoDoAtacante: true, destreza: 8, danoArma: 1, duasMaosMesmaQuantidade: true });
check("Lançar: padrão CD, -3 c/ inimigo no CC do atacante, duas mãos mesma qtd dobra dano de arma, 1 teste (p.264)",
  lanc?.acao === "padrao" && lanc?.penalidadeCombateProximo === -3
  && lanc?.danoBase === 6 && lanc?.testes === 1);
const reb = aut.planoRebaterProjetilLB?.({ temSaqueRapido: true, destrezaPropria: 8, destrezaOponente: 8, mesmaQuantidade: true, alvo: "aliado" });
check("Rebater: parcial na defesa, mesma qtd, exige Saque Rápido, CD×ataque, vale p/ aliado, tarja própria não (p.264)",
  reb?.permitido === true && reb?.acao === "parcial" && reb?.tarjaExplosivaPropria === false);
check("Rebater recusa: oponente mais Destreza, sem Saque Rápido, qtd diferente (p.264)",
  aut.planoRebaterProjetilLB?.({ temSaqueRapido: true, destrezaPropria: 7, destrezaOponente: 8, mesmaQuantidade: true })?.permitido === false
  && aut.planoRebaterProjetilLB?.({ temSaqueRapido: false, destrezaPropria: 8, destrezaOponente: 8, mesmaQuantidade: true })?.permitido === false
  && aut.planoRebaterProjetilLB?.({ temSaqueRapido: true, destrezaPropria: 8, destrezaOponente: 8, mesmaQuantidade: false })?.permitido === false);

// --- Fintar / Flanquear / Misericórdia / Golpear / Investida (pp.263-264) ---
const fint = aut.planoFintarLB?.({ prontidaoAlvo: 6, beneficiario: "aliado" });
check("Fintar: padrão, Agi×Prontidão Dif 9+Pront, sucesso -2 defesa, 1/rodada/jogador 1 inimigo, parceiros só um (p.263)",
  fint?.acao === "padrao" && fint?.dif === 15 && fint?.penalidadeDefesa === -2
  && fint?.limitePorRodada === 1 && fint?.parceirosApenasUm === true);
check("Fintar p/ aliado vale corporal E distância; p/ si só corporal/toque até fim do próximo turno (p.263)",
  fint?.alcancesBeneficio?.includes("distancia") === true
  && JSON.stringify(aut.planoFintarLB?.({ prontidaoAlvo: 6 })?.alcancesBeneficio)
    === JSON.stringify(["corporal", "toque"])
  && aut.planoFintarLB?.({ prontidaoAlvo: 6 })?.duracao === "ateFimProximoTurnoQuemFintou");
const flanq = aut.planoFlanquearLB?.({ posicaoOpostaAntesDoAtaque: true, tipoAtaque: "corporal", parFlanqueando: true });
check("Flanquear: -1 defesa, só corporal, posição antes do ataque (p.263)",
  flanq?.penalidadeDefesa === -1 && flanq?.aplica === true);
check("Flanquear não vale distância nem terceiro sem par (p.263)",
  aut.planoFlanquearLB?.({ posicaoOpostaAntesDoAtaque: true, tipoAtaque: "distancia", parFlanqueando: true })?.aplica === false
  && aut.planoFlanquearLB?.({ posicaoOpostaAntesDoAtaque: true, tipoAtaque: "corporal", parFlanqueando: false })?.aplica === false);
const mis = aut.planoGolpeMisericordiaLB?.({ alvo: "indefeso" });
check("Misericórdia: completa, crítico automático, Vigor Dif 10 ou morre/nocaute escolha atacante, capanga sem teste, indefeso acaba após, 1 alvo (p.263)",
  mis?.acao === "completa" && mis?.criticoAutomatico === true
  && mis?.difVigor === 10 && mis?.capangaTesta === false
  && mis?.efeitoIndefesoAcabaApos === true && mis?.alvos === 1);
check("Misericórdia: ataque já completa não serve; grau não consta no bloco (null) (p.263)",
  aut.planoGolpeMisericordiaLB?.({ alvo: "paralisado", ataqueJaCompleta: true })?.permitido === false
  && mis?.grauDano === null);
const golp = aut.planoGolpearLB?.({ armaLonga: true, semProficiencia: true });
check("Golpear: CC adjacente 1m médio, longa dobra 2m, sem proficiência -3, simples sem aptidão (p.263)",
  golp?.habilidade === "cc" && golp?.alcance === 2
  && golp?.penalidadeSemProficiencia === -3 && golp?.armaSimplesExigeAptidao === false);
check("Golpear mão inábil -3 / duas armas exige Ambidestria — só número, executor fora por decisão (p.264)",
  aut.planoGolpearLB?.({})?.penalidadeMaoInabil === -3
  && aut.planoGolpearLB?.({})?.duasArmasExige === "ambidestria");
const inv = aut.planoInvestidaLB?.({ distanciaCorrida: 3, linhaReta: true, tipo: "manobraEspecial", manobra: "derrubar" });
check("Investida: completa, corrida mín 3m reta, +1 ataque, -1 defesa até início próximo turno, especial atropelar/derrubar/empurrar (pp.263-264)",
  inv?.acao === "completa" && inv?.bonusAtaque === 1
  && inv?.penalidadeDefesa === -1 && inv?.permitido === true);
check("Investida recusa <3m, sem reta, técnica de toque (salvo técnica dizer), manobra fora da lista (pp.263-264)",
  aut.planoInvestidaLB?.({ distanciaCorrida: 2, linhaReta: true, tipo: "corporal" })?.permitido === false
  && aut.planoInvestidaLB?.({ distanciaCorrida: 5, linhaReta: false, tipo: "corporal" })?.permitido === false
  && aut.planoInvestidaLB?.({ distanciaCorrida: 5, linhaReta: true, tipo: "toque" })?.permitido === false
  && aut.planoInvestidaLB?.({ distanciaCorrida: 5, linhaReta: true, tipo: "manobraEspecial", manobra: "agarrar" })?.permitido === false);

// --- Defensiva / Preparar / Sacar (pp.265-266) ---
const post = aut.planoPosturaDefensivaLB?.({ postura: "defensiva", temCombateDefensivo: true });
check("Lutar na Defensiva declara antes do CC: -2/+3 c/ aptidão, até próximo turno (p.265)",
  post?.penalidadeAtaque === -2 && post?.bonusEsquiva === 3
  && post?.declaraAntesDoAtaqueCorporal === true);
const total_ = aut.planoPosturaDefensivaLB?.({ postura: "defesaTotal" });
check("Defesa Total: padrão +3 Esquiva/+3 Antecipar até início próximo turno, sem ofensiva, só técnica pessoal, mover só Passo Seguro, concentração cancela (p.265)",
  total_?.acao === "padrao" && total_?.bonusEsquiva === 3 && total_?.bonusAntecipar === 3
  && total_?.acoesOfensivas === false && total_?.tecnicas === "pessoal"
  && total_?.deslocamento === "passoSeguro" && total_?.concentracaoCancela === true
  && total_?.sustentadasPermanecem === true);
const prep = aut.planoPrepararLB?.({ convertePara: "movimento" });
check("Preparar: padrão, reação após gatilho antes do próximo turno, testes rolam, não usou perde, converter p/ movimento/parcial dentro do preparo (pp.265-266)",
  prep?.acao === "padrao" && prep?.executaComo === "reacaoAposGatilho"
  && prep?.testesRolam === true && prep?.seNaoUsar === "perde"
  && prep?.conversaoPermitida === true && prep?.outrasAcoesJunto === false);
const sacar = aut.planoSacarArmaLB?.({ tipo: "arremesso" });
check("Sacar: parcial; arremesso várias (3/mão) 1 ação; duas armas Ambidestria 1 ação (p.266)",
  sacar?.acao === "parcial" && sacar?.arremessoPorMao === 3
  && sacar?.duasArmasAmbidestriaAcoes === 1);
check("Sacar munição parcial ou livre c/ arma de disparo no turno; outro objeto/entregar = movimento (+sacar) (p.266)",
  aut.planoSacarArmaLB?.({ tipo: "municao", sacouArmaDisparoNoTurno: true })?.acao === "livre"
  && aut.planoSacarArmaLB?.({ tipo: "municao" })?.acao === "parcial"
  && aut.planoSacarArmaLB?.({ tipo: "outroObjeto" })?.acao === "movimento"
  && aut.planoSacarArmaLB?.({ tipo: "entregar" })?.acao === "movimentoMaisSacar");

// --- Previsão (pp.266-267; GAS p.87) ---
const prev = aut.planoPrevisaoLB?.({ manobra: "evadir", desprevenido: true });
check("Previsão: exceto Antecipar, nenhuma desprevenido/contra oportuno (p.266)",
  prev?.permitido === false
  && aut.planoPrevisaoLB?.({ manobra: "antecipar", desprevenido: true })?.permitido === true
  && aut.planoPrevisaoLB?.({ manobra: "anularTecnica", contraOportuno: true })?.permitido === false
  && aut.planoPrevisaoLB?.({ manobra: "antecipar", contraOportuno: true })?.permitido === true);
check("Previsão: LM resistido, ação/chakra gastos antes do LM e não recuperam na falha; Anular/Superar/Defender defendem aliado (p.266)",
  prev?.teste === "lmResistido" && prev?.gastaAntesDoTeste === true
  && prev?.recuperaNaFalha === false
  && aut.planoPrevisaoLB?.({ manobra: "defenderComTecnica" })?.defendeAliado === true
  && aut.planoPrevisaoLB?.({ manobra: "evadir" })?.defendeAliado === false);
check("Antecipar reação livre; Evadir movimento, já deslocou recusa, falha interrompe sem contar limite, GAS opção 2d8+Esquiva (pp.266-267; GAS p.87)",
  aut.planoPrevisaoLB?.({ manobra: "antecipar" })?.acao === "reacao"
  && aut.planoPrevisaoLB?.({ manobra: "evadir" })?.acao === "movimento"
  && aut.planoPrevisaoLB?.({ manobra: "evadir", jaDeslocouNaRodada: true })?.permitido === false
  && aut.planoPrevisaoLB?.({ manobra: "evadir" })?.falhaInterrompeDeslocamento === true
  && aut.planoPrevisaoLB?.({ manobra: "evadir" })?.opcaoEsquiva2d8 === true);
check("Anular padrão só dano Ninpou, dif nível <=1, sem meta-aptidão; Superar movimento após Anular, mesmo alcance, teste -3 (p.267)",
  aut.planoPrevisaoLB?.({ manobra: "anularTecnica", nivelProprio: 5, nivelInimigo: 3 })?.permitido === false
  && aut.planoPrevisaoLB?.({ manobra: "anularTecnica", nivelProprio: 5, nivelInimigo: 4, metaAptidao: true })?.permitido === false
  && aut.planoPrevisaoLB?.({ manobra: "superarTecnica", aposAnularSucesso: true, mesmoAlcance: true })?.penalidadeTeste === -3
  && aut.planoPrevisaoLB?.({ manobra: "superarTecnica", aposAnularSucesso: false })?.permitido === false);
check("Ajudar Aliado padrão + outras ações, GAS LM ou Esquiva 2d8 (p.267; GAS p.87)",
  aut.planoPrevisaoLB?.({ manobra: "ajudarAliado" })?.acao === "padrao"
  && aut.planoPrevisaoLB?.({ manobra: "ajudarAliado" })?.teste === "lmOuEsquiva2d8");

// --- Especiais (pp.267-268) ---
const esp = aut.planoManobraEspecialLB?.({ manobra: "derrubar", categoriasTamanhoAcima: 2 });
check("Especial: padrão CC-2, alvo maior +1 defesa +1/categoria acima, desarmado (p.267)",
  esp?.acao === "padrao" && esp?.ajusteCC === -2 && esp?.bonusDefesaTamanho === 3);
check("Atropelar só c/ Investida e desfecho por defesa; Empurrar avança junto até limite do deslocamento (p.268)",
  aut.planoManobraEspecialLB?.({ manobra: "atropelar" })?.permitido === false
  && aut.planoManobraEspecialLB?.({ manobra: "atropelar", investida: true })?.permitido === true
  && aut.planoManobraEspecialLB?.({ manobra: "empurrar", diferenca: 9 })?.distancia === 3);
check("Agarrar no plano só remete decisão vigente: CC-2, risco 4 ou menos, sem Manter Agarre (p.268)",
  aut.planoManobraEspecialLB?.({ manobra: "agarrar" })?.ajusteCC === -2
  && aut.planoManobraEspecialLB?.({ manobra: "agarrar" })?.riscoAgarrador === "4OuMenos"
  && aut.planoManobraEspecialLB?.({ manobra: "agarrar" })?.manterAgarrarBotao === false);
check("Entrada forjada não cunha: string/bool onde número/flag (bloco inteiro)",
  aut.planoDeslocamentoLB?.({ agilidade: "5" })?.ok === false
  && aut.planoAtaqueOportunoLB?.({ gatilho: "fugirCorpoACorpo", inimigoCaido: "true" })?.provoca === true);

console.log(`\nR27 Frente 2: ${ok}/${total}`);
if (ok !== total) process.exit(1);
