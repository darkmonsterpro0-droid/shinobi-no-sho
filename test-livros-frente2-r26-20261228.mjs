// R26 Frente 2 — LB Combate pp.252-256 (cena/iniciativa/surpresa/
// ações/atacando-defendendo). Antes: FALHA (sem plano puro de ordem/
// desempate de iniciativa p.253, rodada surpresa pp.252/254, duração
// contada pelos turnos do afetado p.253, troca/guarda de ações
// p.255, ordem dos testes p.256). Guia não revisa o bloco (exceção
// pontual Diligente Nv2, GAS p.25, já no config).
// Não conta ações nem põe iniciativa/alvo no HUD (decisão Ricardo):
// planos puros/descritores, sem consumidor = parcial honesto.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");

// --- Já correto, fonte única fora de automacao (não duplicar) ---
check("Iniciativa fórmula 1d8 + bônus (Agi+Prontidão no actor) (p.253)",
  cfg.INITIATIVE_FORMULA === "1d8 + @derivados.iniciativaBonus");
check("Esquiva Dif = 9 + ESQ via planoDificuldadeTesteLB alvo (pp.249/255-256)",
  aut.planoDificuldadeTesteLB({ tipo: "alvo", precisaoAlvo: 7 }).dif === 16);
check("Defesa inválida = sucesso automático do atacante (pp.250/256)",
  aut.planoAtaqueDefesaAutomaticoLB({ dadosAtaque: 9, defesaInvalida: true })
    .ataqueSucessoAutomatico === true);
check("Bônus de Esquiva some desprevenido/sem mover (pp.252/256)",
  aut.planoBonusPrecisaoLB({ precisao: 7, teste: "esq", desprevenido: true,
    modificadores: [{ valor: 2, escopo: "esq" }] }).bonusEsquivaPerdido === 2);

// --- Cena/rodada/duração (pp.252-253) ---
check("Rodada ≈ 6 segundos (p.252)", aut.SEGUNDOS_POR_RODADA_LB === 6);
const durB = aut.planoDuracaoTurnosLB?.({ turnos: 2, tipo: "beneficio" });
check("Benefício 2 turnos: conta pelos turnos do usuário, 1º = turno em que se inicia, até fim do seguinte (p.253)",
  durB?.contaPor === "afetado" && durB?.primeiroTurno === "inicioDoEfeito"
  && durB?.terminaNoFimDoTurno === 2);
const durP = aut.planoDuracaoTurnosLB?.({ turnos: 2, tipo: "penalidade" });
check("Penalidade 2 turnos: 1º = 1º turno em que a vítima agiu sob o efeito (p.253)",
  durP?.primeiroTurno === "primeiroTurnoSobEfeito" && durP?.terminaNoFimDoTurno === 2);
check("Duração 0/inválida não cunha (p.253)",
  aut.planoDuracaoTurnosLB?.({ turnos: 0, tipo: "beneficio" })?.ok === false);

// --- Iniciativa: ordem e desempate (p.253) ---
const ordem = aut.planoOrdemIniciativaLB?.({ combatentes: [
  { id: "a", total: 14, precisao: 5 }, { id: "b", total: 18, precisao: 3 },
  { id: "c", total: 14, precisao: 9 }] });
check("Ordem maior→menor; empate de total, maior precisão primeiro (p.253)",
  JSON.stringify(ordem?.ordem) === JSON.stringify(["b", "c", "a"]));
const desemp = aut.planoOrdemIniciativaLB?.({ combatentes: [
  { id: "a", total: 14, precisao: 5, dadoDesempate: 3 },
  { id: "b", total: 14, precisao: 5, dadoDesempate: 7 }] });
check("Empate total+precisão: ambos rolam 1 dado, maior age primeiro (p.253)",
  JSON.stringify(desemp?.ordem) === JSON.stringify(["b", "a"]));
const semDesemp = aut.planoOrdemIniciativaLB?.({ combatentes: [
  { id: "a", total: 14, precisao: 5 }, { id: "b", total: 14, precisao: 5 }] });
check("Empate sem dado de desempate: exige rolagem, não cunha ordem (p.253)",
  semDesemp?.exigeDadoDesempate === true && semDesemp?.ordem === null);
const alt = aut.planoOrdemIniciativaLB?.({ combatentes: [
  { id: "a", total: 14, precisao: 5 }, { id: "b", total: 15, precisao: 5 }],
  alteracao: { id: "a", delta: 2 } });
check("Alteração (acelerado +2): não rerola, só verifica/reordena (p.253)",
  alt?.rerola === false && JSON.stringify(alt?.ordem) === JSON.stringify(["a", "b"]));
check("Entrar na luta depois do início: rola e age na rodada seguinte (p.254)",
  aut.planoOrdemIniciativaLB?.({ combatentes: [{ id: "a", total: 10, precisao: 5 }],
    entrandoDepois: true })?.ageNaRodadaSeguinte === true);

// --- Surpresa / rodada surpresa (pp.252/254) ---
const surp = aut.planoRodadaSurpresaLB?.({ combatentes: [
  { id: "a", ciente: true }, { id: "b", ciente: false }, { id: "c", ciente: true }] });
check("Alguns cientes: rodada surpresa; ciente faz padrão OU movimento, não ambas (pp.252/254)",
  surp?.ocorre === true
  && JSON.stringify(surp?.agem) === JSON.stringify(["a", "c"])
  && surp?.acaoPorCiente === "padraoOuMovimento");
check("Não-ciente não age na surpresa e está desprevenido (p.254)",
  JSON.stringify(surp?.naoAgem) === JSON.stringify(["b"])
  && JSON.stringify(surp?.desprevenidos) === JSON.stringify(["b"]));
check("Todos ou ninguém cientes: sem rodada surpresa (pp.252/254)",
  aut.planoRodadaSurpresaLB?.({ combatentes: [{ id: "a", ciente: true }] })?.ocorre === false
  && aut.planoRodadaSurpresaLB?.({ combatentes: [{ id: "a", ciente: false }] })?.ocorre === false);
const dil = aut.planoRodadaSurpresaLB?.({ combatentes: [
  { id: "a", ciente: true, todasAcoesSurpresa: true }, { id: "b", ciente: false }] });
check("Exceção Diligente Nv2: todas as ações na surpresa (GAS p.25)",
  JSON.stringify(dil?.todasAcoes) === JSON.stringify(["a"]));

// --- Ações: orçamento descritivo, troca, guarda, repetição (pp.254-255) ---
const orc = aut.ACOES_RODADA_LB;
check("Por rodada: 1 padrão+1 movimento+1 parcial ou 1 completa+1 parcial; livres/reações infinitas (p.255)",
  orc?.padrao === 1 && orc?.movimento === 1 && orc?.parcial === 1
  && orc?.completaConsome?.join("+") === "padrao+movimento"
  && orc?.livres === "infinitas" && orc?.reacoes === "infinitas");
check("Troca maior→menor livre: padrão→movimento, movimento→parcial (p.255)",
  aut.planoTrocaAcaoLB?.({ de: "padrao", para: "movimento", momento: "proprioTurno" })?.permitida === true
  && aut.planoTrocaAcaoLB?.({ de: "movimento", para: "parcial", momento: "defesa" })?.permitida === true);
check("Troca menor→maior nunca: parcial→padrão recusada (p.255)",
  aut.planoTrocaAcaoLB?.({ de: "parcial", para: "padrao", momento: "proprioTurno" })?.permitida === false);
check("Troca só no próprio turno ou no momento da defesa (p.255)",
  aut.planoTrocaAcaoLB?.({ de: "padrao", para: "parcial", momento: "turnoAlheio" })?.permitida === false);
const guarda = aut.planoGuardarAcaoLB?.({ rodadaGuardada: 2, rodadaUso: 3 });
check("Guardar ação não atravessa rodada (p.255)",
  guarda?.permitida === false);
check("Guardada e não usada: mestre PODE permitir no fim da rodada (null=mesa) (p.255)",
  aut.planoGuardarAcaoLB?.({ rodadaGuardada: 2, rodadaUso: 2, naoUsada: true })
    ?.usoFimRodada === null);
check("Livre igual não repete no turno; reação igual contra ataques diferentes pode (pp.254-255)",
  aut.planoRepeticaoAcaoLB?.({ tipo: "livre", jaUsadas: ["falar"], id: "falar" })?.permitida === false
  && aut.planoRepeticaoAcaoLB?.({ tipo: "reacao", jaUsadas: ["bloqueio@atk1"], id: "bloqueio@atk2" })?.permitida === true
  && aut.planoRepeticaoAcaoLB?.({ tipo: "reacao", jaUsadas: ["bloqueio@atk1"], id: "bloqueio@atk1" })?.permitida === false);

// --- Atacando/defendendo: descritor das 4 defesas (pp.255-256) ---
const defs = Object.fromEntries((aut.DEFESAS_COMBATE_LB ?? []).map((d) => [d.id, d]));
check("4 defesas: Esquiva reação sem teste Dif 9+ESQ; Bloqueio reação CC resistido (pp.255-256)",
  defs.esquiva?.acao === "reacao" && defs.esquiva?.teste === null
  && defs.esquiva?.dif === "9+esq" && defs.bloqueio?.habilidade === "cc"
  && defs.bloqueio?.teste === "resistido");
check("Antecipar reação LM resistido; Técnica LM resistido, ação conforme a técnica (p.256)",
  defs.antecipar?.habilidade === "lm" && defs.tecnica?.habilidade === "lm"
  && defs.tecnica?.acao === "conformeTecnica");
const bloq = aut.planoBloqueioLB?.({ categoriaAtacante: "pesada", categoriaDefensor: "leve",
  diferencaTamanho: 1, temArmaCapaz: true, ataque: "corporal" });
check("Bloqueio pesada × leve/mediana: −1 de precisão (p.256)", bloq?.penalidade === -1 && bloq?.valido === true);
check("Bloqueio impossível: tamanho +2, desarmado (mesmo manopla), técnica projétil sem arma capaz (p.256)",
  aut.planoBloqueioLB?.({ diferencaTamanho: 2, temArmaCapaz: true, ataque: "corporal" })?.valido === false
  && aut.planoBloqueioLB?.({ diferencaTamanho: 0, temArmaCapaz: false, ataque: "corporal" })?.valido === false
  && aut.planoBloqueioLB?.({ diferencaTamanho: 0, temArmaCapaz: true, ataque: "tecnicaProjetil",
      armaEspecialOuEnergizar: false })?.valido === false
  && aut.planoBloqueioLB?.({ diferencaTamanho: 0, temArmaCapaz: true, ataque: "tecnicaProjetil",
      armaEspecialOuEnergizar: true })?.valido === true);

// --- Ordem dos testes (p.256) ---
const ot = aut.planoOrdemTestesCombateLB?.({ alvos: [
  { id: "a", defesa: "esquiva" }, { id: "b", defesa: "tecnica", alteraCenario: true }] });
check("Anuncia ataque+defesas antes dos dados; atacante rola antes dos defensores (p.256)",
  ot?.anunciarAntesDosDados === true && ot?.atacanteRolaPrimeiro === true);
check("Defesa que altera o cenário (barreira p/ todos) rola antes das demais (p.256)",
  JSON.stringify(ot?.ordemDefesas) === JSON.stringify(["b", "a"]));

// --- Bônus pp.257-260 já correto (fonte única, sem duplicar) ---
check("Descanso completo: Vit 10+2×Vigor (Vig6→22), Chakra 5+2×Esp (Esp4→13) (pp.259-260)",
  aut.recuperacaoDescanso(6, 4).vit === 22 && aut.recuperacaoDescanso(6, 4).chakra === 13);
check("Morrendo −11..−20 perde 2 Vit/turno; −21 morto (p.259)",
  aut.estadoMorrendo(-15).perdaPorTurno === 2 && aut.estadoMorrendo(-21).id === "morto");
check("Estabilizar: Vigor Dif 18 reação ou Medicina Dif 16 padrão (p.259)",
  aut.planoEstabilizar("vigor").dif === 18 && aut.planoEstabilizar("medicina").dif === 16);
const pil = aut.planoPilulasSoldado({ quantidade: 4, espirito: 5 });
check("Pílula: metade do Espírito p/ cima (Esp5→3); >3 sem chakra extra + intoxicação (p.260)",
  pil.chakraPorPilula === 3 && pil.chakraTotal === 9 && pil.intoxicacao === true);

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
