// R24 Frente 2 — LB Tensai/Versatilidade pp.241-247.
// Antes: FALHA (sem planos puros de Versatilidade/Capacidade/
// Instinto/Deus do Trovão-Hiraishin/Dörai/limite de Especiais;
// fontes p.250 erradas p/ Controle Perfeito/Instinto (é p.244);
// catálogo Versatilidade/Tensai incompleto; Capacidade Nv2 sem
// as vedações de meta).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");

// --- Versatilidade (LB pp.242-243) ---
const v = aut.planoVersatilidade?.({ nivel: 6, poderes: ["katon", "suiton"],
  escolhas: ["katon", "suiton", "katon", "katon", "suiton"], nivelUsado: 6 });
check("Versatilidade: lista fechada, Nv1 ambos, uso até nível do poder, custo=nivel usado (p.242-243)",
  v?.ok && v.nivelParametro === 6 && v.custoChakra === 6
  && v.efeitosNivel1 === "ambos" && v.contaAfinidadeElemental === false
  && v.cloneVerdadeiroUsa === true && v.cloneRecebeEspeciais === false);
check("Versatilidade: 3 escolhas seguidas no mesmo poder recusa (p.242)",
  !aut.planoVersatilidade?.({ nivel: 5, poderes: ["katon", "suiton"],
    escolhas: ["katon", "katon", "katon", "suiton"] })?.ok);
check("Versatilidade: poder fora da lista (ex. Mokuton) recusa (p.242)",
  !aut.planoVersatilidade?.({ nivel: 3, poderes: ["katon", "mokuton"],
    escolhas: ["katon", "mokuton"] })?.ok);
check("Versatilidade: Fuuinjutsu versátil = técnicas nos níveis escolhidos (p.243)",
  aut.planoVersatilidade?.({ nivel: 3, poderes: ["fuuinjutsu", "ninpou"],
    escolhas: ["fuuinjutsu", "ninpou"] })?.ok === true);

// --- Limite de Especiais (LB p.244) ---
check("Especiais: máx 2 diferentes, Nv2 não conta (p.244)",
  aut.gateEspeciaisTensai?.({ especiais: ["capacidade", "controlePerfeito"] })?.ok
  && !aut.gateEspeciaisTensai?.({ especiais: ["capacidade", "controlePerfeito", "instintoDeBatalha"] })?.ok);

// --- Capacidade (LB p.244) ---
const cap = aut.planoCapacidadeTensai?.({ nivel: 2, espirito: 12, exclusivoElemento: false });
check("Capacidade: +1 dano base Ninpou/elementos, cumulativo; Nv2 Esp12 meta parcial (p.244)",
  cap?.ok && cap.bonusDanoBase === 1 && cap.metaAcao === "parcial"
  && cap.maxMetaSimultaneas === 1 && cap.metaEmTecnicaCompleta === false);
check("Capacidade: efeito exclusivo de elemento sem bônus (p.244)",
  aut.planoCapacidadeTensai?.({ nivel: 1, espirito: 8, exclusivoElemento: true })?.bonusDanoBase === 0);
check("Capacidade Nv1 Esp<8 / Nv2 Esp<12 recusa (p.244)",
  !aut.planoCapacidadeTensai?.({ nivel: 1, espirito: 7 })?.ok
  && !aut.planoCapacidadeTensai?.({ nivel: 2, espirito: 11 })?.ok);

// --- Instinto de Batalha (LB p.244) ---
const ins = aut.planoInstintoDeBatalha?.({ nivel: 2, destreza: 12, bases: [4, 3, 3, 2] });
check("Instinto: +1 base, Nv2 Des/Agi12 teto penalidade -2 (p.244)",
  ins?.ok && ins.bonusBase === 1 && ins.tetoPenalidade === -2);
check("Instinto: base 5 em qualquer habilidade veda o +1 (p.244)",
  aut.planoInstintoDeBatalha?.({ nivel: 1, agilidade: 8, bases: [5, 3, 3, 2] })?.bonusBase === 0);
check("Instinto Nv1 sem Des/Agi 8 recusa (p.244)",
  !aut.planoInstintoDeBatalha?.({ nivel: 1, destreza: 7, agilidade: 7 })?.ok);

// --- Deus do Trovão / Hiraishin (LB pp.244-246) ---
const h = aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 8, inteligencia: 14,
  operacao: "teletransporte", tamanho: "medio" });
check("Hiraishin teletransporte: 2 + tabela tamanho (Médio +3=5), parcial ou movimento (p.245-246)",
  h?.ok && h.custoChakra === 5 && h.acoes.includes("parcial") && h.acoes.includes("movimento")
  && h.funcionaAgarrado === true);
const selo = aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 8, inteligencia: 14,
  operacao: "criarSelo", superficie: "outra" });
check("Jutsu-shiki: parcial, 1 chakra, mín 10x10cm, outra superfície = contínua até fim da cena (p.245)",
  selo?.ok && selo.custoChakra === 1 && selo.acao === "parcial"
  && selo.duracao === "continua-cena" && selo.tamanhoMinimoCm === 10);
check("Jutsu-shiki em tarja avançada = permanente; anular exige Fuuinjutsu 8, parcial, 1 (p.245)",
  aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 8, inteligencia: 14,
    operacao: "criarSelo", superficie: "tarjaAvancada" })?.duracao === "permanente"
  && aut.planoDeusDoTrovao?.({ operacao: "anularSelo", fuuinjutsu: 8 })?.custoChakra === 1);
const esp = aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 8, inteligencia: 14,
  operacao: "espalharKunais", saqueRapido: true });
check("Espalhar kunais: Saque Rápido, parcial, até 8, área 16m diâmetro (p.246)",
  esp?.ok && esp.maxKunais === 8 && esp.areaDiametroM === 16 && esp.acao === "parcial");
const des = aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 8, inteligencia: 14,
  operacao: "desaparecer", defesa: "esquiva" });
check("Desaparecer: reroll pior resultado, custo normal, imune a Fintar (p.246)",
  des?.ok && des.reroll === "pior" && des.imuneFintar === true
  && des.vedadoCritico === true && des.vedadoFalhaCriticaAntecipar === true);
check("Selo de fuga: até 2, teletransporte ação completa (p.246)",
  aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 8, inteligencia: 14,
    operacao: "seloFuga" })?.maxSelosFuga === 2);
check("Deus do Trovão sem Fuuinjutsu 8/Int 14 recusa; Nv2 exige Int 18 (p.244)",
  !aut.planoDeusDoTrovao?.({ nivel: 1, fuuinjutsu: 7, inteligencia: 14, operacao: "teletransporte" })?.ok
  && !aut.planoDeusDoTrovao?.({ nivel: 2, fuuinjutsu: 8, inteligencia: 17, operacao: "teletransporte" })?.ok);

// --- Dörai (LB p.247) ---
const dor = aut.planoHiraishinDorai?.({ inteligencia: 18, deusDoTrovaoNivel: 2,
  custoJutsuDefendido: 7, distanciaSeloM: 200 });
check("Dörai: completa, custo=jutsu defendido, selo a ≥200m, sucesso auto exceto crítico (p.247)",
  dor?.ok && dor.acao === "completa" && dor.custoChakra === 7
  && dor.sucessoAutomatico === true && dor.excecaoCritico === true);
check("Dörai sem Int 18/Deus Nv2 ou selo <200m recusa (p.247)",
  !aut.planoHiraishinDorai?.({ inteligencia: 17, deusDoTrovaoNivel: 2, custoJutsuDefendido: 7, distanciaSeloM: 200 })?.ok
  && !aut.planoHiraishinDorai?.({ inteligencia: 18, deusDoTrovaoNivel: 2, custoJutsuDefendido: 7, distanciaSeloM: 199 })?.ok);

// --- Catálogo/fontes (config) ---
const ativ = Object.fromEntries(cfg.ATIVACOES_RESTRITAS.map((a) => [a.id, a]));
check("Fontes Controle Perfeito/Instinto = LB p.244 (não p.250)",
  ativ.controlePerfeito1.fonte.includes("p. 244") && ativ.instintoBatalha.fonte.includes("p. 244")
  && !ativ.controlePerfeito1.efeito.includes("p. 250") && !ativ.instintoBatalha.efeito.includes("p. 250"));
const gen = Object.fromEntries(cfg.GENIALIDADE_APTIDOES.map((a) => [a.id, a]));
check("Capacidade catálogo: vedações de meta do Nv2 (p.244)",
  /duas meta|2 meta/.test(gen.capacidade.efeito) && /completa/.test(gen.capacidade.efeito));
const det = Object.fromEntries(cfg.HIJUTSU_DETALHES.map((d) => [d.id, d]));
check("Catálogo Versatilidade completo (nível parâmetro, afinidade, clone, Fuuinjutsu)",
  /nível da Versatilidade|nível de Versatilidade/.test(det.versatilidade.mecanica)
  && /afinidade/i.test(det.versatilidade.mecanica) && /Clone Verdadeiro/.test(det.versatilidade.mecanica));
check("Catálogo Tensai fonte cobre Hiraishin pp.241-247",
  det.tensai.fonte.includes("247") && /Hiraishin/.test(det.tensai.mecanica));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
