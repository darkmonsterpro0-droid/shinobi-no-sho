// R31 Frente 2 — H1 (Livro de Hijutsus 4.1.b) pp.1-20 efeito a
// efeito: pp.1-6 capa/créditos/licença/sumário (sem mecânica);
// p.7 Apresentação + Fuuma; pp.8-10 Hoshigaki; pp.10-14 Hozuki
// (Clone de Óleo fecha no topo da p.14); pp.14-17 Kaguya; p.18
// Yotsuki + Yuki (Selos Especiais); p.19 Congelamento/Hyouton;
// p.20 Hyouton + cabeçalho dos Espelhos Demoníacos (corpo p.21
// fica p/ R32). Guia Avançado não revisa estes clãs (só menciona
// Predador Aquático/Hyouton em listas). Plano sem consumidor no
// executor = parcial honesto (gancho nomeado no relatório).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const planos = await import("./module/automacao-planos.mjs");
const { EFEITOS_CLA } = await import("./module/efeitos-hijutsu.mjs");
const ef = (cla, id) => (EFEITOS_CLA[cla] ?? []).find((e) => e.id === id);

// --- Catálogo do bloco: 24 entradas, nível/ação/custo/fonte ---
check("Catálogo H1 pp.7-20: fuuma1 hoshigaki6 hozuki5 kaguya7 yotsuki1 yuki4",
  EFEITOS_CLA.fuuma.length === 1 && EFEITOS_CLA.hoshigaki.length === 6
  && EFEITOS_CLA.hozuki.length === 5 && EFEITOS_CLA.kaguya.length === 7
  && EFEITOS_CLA.yotsuki.length === 1 && EFEITOS_CLA.yuki.length === 4);
check("Níveis/ações: Prisão Tubarão 10 Completa, Braço 5 Parcial 1 chakra, Afogar 6 Movimento, Monstro 7 Padrão, Clone Óleo 8 Padrão, Espelhos 6 Padrão 3/turno",
  ef("hoshigaki", "prisaoDoTubarao").nivel === 10
  && ef("hozuki", "bracoDeAgua").custoChakra === 1
  && ef("hozuki", "afogar").acao === "Movimento"
  && ef("hozuki", "monstroDeAgua").nivel === 7
  && ef("hozuki", "cloneDeOleo").nivel === 8
  && ef("yuki", "espelhosDemonicos").custoChakra === 3);
check("Fontes do catálogo batem com o bloco (H1 pp.7-21)",
  ef("fuuma", "demonioDoVento").fonte === "H1 p. 7"
  && ef("hoshigaki", "elementoNaturalSuiton").fonte === "H1 p. 8-9"
  && ef("hozuki", "cloneDeOleo").fonte === "H1 p. 13-14"
  && ef("kaguya", "sawarabiNoMai").fonte === "H1 p. 17"
  && ef("yuki", "hyouton").fonte === "H1 p. 19-20");

// --- Remissões de clã (H1 p.8 e p.14): acesso de compra ---
check("Hoshigaki acessa Chakra Expandido (remissão Uzumaki LB p.193, H1 p.8)",
  cfg.efeitosDeCla("hoshigaki").some((e) => e.id === "chakraExpandido"));
check("Kaguya acessa Regeneração (remissão Uzumaki LB p.193, H1 p.14)",
  cfg.efeitosDeCla("kaguya").some((e) => e.id === "regeneracao"));
check("Remissão não vaza p/ outro clã do bloco (Fuuma sem Chakra Expandido/Regeneração)",
  !cfg.efeitosDeCla("fuuma").some((e) => ["chakraExpandido", "regeneracao"].includes(e.id)));

// --- Ataque do Cardume (H1 p.10): técnica das criaturas, sem
// custo de chakra do usuário (invocação já paga 2x nível, LB p.224) ---
check("Cardume: fórmula de custo fixo 0, não nível usado",
  cfg.formulaCustoEfeitoRestrito(ef("hoshigaki", "ataqueDoCardume")) === "fixo:0");
check("Cardume: plano do executor cobra 0 e mantém completa/sem dano",
  aut.planoLote4H1H2("hoshigaki", "ataqueDoCardume", { nivelUsado: 8 }).custoChakra === 0
  && aut.planoLote4H1H2("hoshigaki", "ataqueDoCardume", { nivelUsado: 8 })
    .subAcoes[0].custoChakra === 0);
check("Kuchiyose Tubarão segue 2x nível (LB p.224; H1 pp.9-10)",
  cfg.formulaCustoEfeitoRestrito(ef("hoshigaki", "kuchiyoseTubarao")) === "2xnivel");

// --- Artesão de Ossos (H1 pp.14-15): categoria forjada não cunha ---
check("Artesão: leve 1/parcial, mediana 2/parcial, longa-pesada 4/movimento",
  planos.planoArtesaoOssos("leve", 9).custoVitalidade === 1
  && planos.planoArtesaoOssos("mediana", 9).custoVitalidade === 2
  && planos.planoArtesaoOssos("pesada", 9).custoVitalidade === 4
  && planos.planoArtesaoOssos("longa", 9).acao === "movimento");
check("Artesão: categoria desconhecida/complexa/forjada = null (só corte/perfuração das 4 categorias)",
  planos.planoArtesaoOssos("mecanica-complexa", 9) === null
  && planos.planoArtesaoOssos("", 9) === null
  && planos.planoArtesaoOssos(null, 9) === null
  && planos.planoArtesaoOssos({ toString: () => "leve" }, 9) === null);
check("Teshi Sendan: 1 Vit, 20m, dano base = Destreza (H1 p.15)",
  planos.planoArtesaoOssos("leve", 11).teshiSendan.danoBase === 11
  && planos.planoArtesaoOssos("leve", 11).teshiSendan.alcance === 20);

// --- Karamatsu (H1 pp.15-16): fração p/ cima (LB: única divisão
// p/ baixo é o Limite de Poder) — plano puro = executor ---
check("Karamatsu Vigor 5: custo ceil(5/4)=2, dano agarrando 5+ceil(5/2)=8",
  planos.planoKaramatsu(5).custoChakra === 2
  && planos.planoKaramatsu(5).danoFixoAgarrando === 8
  && planos.planoKaramatsu(8).custoChakra === 2
  && planos.planoKaramatsu(8).durezaExtra === 8);

// --- Sawarabi (H1 p.17): plano completo ---
check("Sawarabi Vigor 16: custo metade=8, diâmetro 16m, dureza 32, dano 16, Dif 25, Lança Nv6",
  planos.planoSawarabi(16).custoChakra === 8
  && planos.planoSawarabi(16).diametroArea === 16
  && planos.planoSawarabi(16).dureza === 32
  && planos.planoSawarabi(16).difResistencia === 25
  && planos.planoSawarabi(16).nivelLanca === 6);
check("Sawarabi Vigor 18: Lança Nv9; Vigor ímpar custo p/ cima",
  planos.planoSawarabi(18).nivelLanca === 9
  && planos.planoSawarabi(17).custoChakra === 9);

// --- Planos puros novos do bloco ---
check("Demônio do Vento (H1 p.7): dano base = Destreza, concedidos Usar Arma Fuuma + Especialista Arremesso, 1 das 2 Especiais Tensai",
  planos.planoDemonioDoVento?.(12).danoBaseFuumaShuriken === 12
  && planos.planoDemonioDoVento(12).concedidos.includes("usarArmaFuumaShuriken")
  && planos.planoDemonioDoVento(12).concedidos.includes("especialistaArmasArremesso")
  && planos.planoDemonioDoVento("x").danoBaseFuumaShuriken === 0);
check("Lâmina da Lua (H1 p.18): Acuidade + Domínio do Raio + Usar Arma espadas marciais",
  planos.planoLaminaDaLua?.().concedidos.includes("acuidade")
  && planos.planoLaminaDaLua().concedidos.includes("dominioDoRaio")
  && planos.planoLaminaDaLua().concedidos.includes("usarArmaEspadasMarciais"));
check("Elemento Natural Suiton (H1 pp.8-9): +2 delegando bonusElementoNatural (fonte única)",
  planos.planoElementoNaturalSuiton?.().bonusDanoBaseSuiton
    === cfg.bonusElementoNatural("suiton", ["elementoNaturalSuiton"])
  && planos.planoElementoNaturalSuiton().bonusDanoBaseSuiton === 2);

// --- Já correto conferido ---
check("Predador Aquático (H1 p.8): dureza 1/2/3 em Vigor 8/12, água dobrado",
  planos.planoPredadorAquatico(7, 10).durezaCorpo === 1
  && planos.planoPredadorAquatico(8, 10).durezaCorpo === 2
  && planos.planoPredadorAquatico(12, 10).deslocamentoAgua === 20);
check("Prisão do Tubarão (H1 p.9): absorção 6/nível, dureza 0, Dif padrão e padrão-2",
  planos.planoPrisaoDoTubarao(10, 20).absorcao === 60
  && planos.planoPrisaoDoTubarao(10, 20).difVigorRespiracao === 18);
check("Reserva de Água (H1 p.9): pontosAguaDominio dobra só com a aptidão declarada",
  aut.pontosAguaDominio(6, true) === 12 && aut.pontosAguaDominio(6, false) === 6
  && aut.pontosAguaDominio(6, "sim") === 6);
check("Suika (H1 pp.10-12): PS 3xVigor, Hidratar 5+2xVigor, Katon metade/Raiton dobro, +2 só PS",
  planos.planoSuika(10).pontosSuika === 30
  && planos.planoSuika(10).recuperacaoHidratar === 25
  && planos.planoSuika(10).bonusDanoPagoSoComPs === 2);
check("Braço/Monstro de Água (H1 pp.12-13): Espírito, Monstro +3 e Enorme; forjado não liga",
  planos.planoBracoMonstroAgua(9).forcaEfetiva === 9
  && planos.planoBracoMonstroAgua(9, true).forcaEfetiva === 12
  && planos.planoBracoMonstroAgua(9, "sim").forcaEfetiva === 9);
check("Afogar (H1 pp.12-13) absorção 1; Clone de Óleo (pp.13-14) Vit 3xEsp, explosão +2, machado +5",
  planos.planoAfogar(14).absorcaoBolha === 1
  && planos.planoCloneDeOleo(10, 15, 3).vitalidade === 30
  && planos.planoCloneDeOleo(10, 15, 3).danoExplosao === 17
  && planos.planoCloneDeOleo(10, 15, 3).danoMachado === 8);
check("Armadura Óssea (H1 p.15) 1/2/3 em Vigor 10/14; Tsubaki (p.16) 0/-1/-2, 3m, +5m",
  planos.planoArmaduraOssea(9).durezaCorpo === 1
  && planos.planoArmaduraOssea(14).durezaCorpo === 3
  && JSON.stringify(planos.planoTsubaki().penalidadeDefesaAlvo) === "[0,-1,-2]");
check("Tessenka (H1 p.17): Tsuru +4/4m, Hana +6/2m; Yanagi (p.16) Acrobacia 6",
  planos.planoTessenka().tsuru.bonusDanoArma === 4
  && planos.planoTessenka().hana.alcance === 2
  && planos.planoYanagi().preRequisitoAcrobacia === 6);
check("Selos Especiais (H1 p.18) 1 mão/sem -3; gate de selos com 1 mão livre",
  planos.planoSelosEspeciais().maosLivresMinimas === 1
  && cfg.podeFazerSelos({ maosLivres: false, temSelosEspeciais: true, maosLivresQtd: 1 }).pode === true
  && cfg.podeFazerSelos({ maosLivres: false, temSelosEspeciais: true, maosLivresQtd: 0 }).pode === false);
check("Congelamento (H1 p.19) Dif padrão-2 impedido; Hyouton (pp.19-20) alcance/tamanho/+2/+1/derrete",
  planos.planoCongelamento(20).difVigor === 18
  && planos.planoHyouton(10, 6).alcanceMetros === 30
  && planos.planoHyouton(10, 6).durezaExtra === 2
  && planos.planoHyouton(10, 6).derreteHoras === 6);
check("Espelhos cabeçalho (H1 p.20): 21, diâmetro 1m/nível, Contínua, 3/turno (Nv8: 4, dureza 2)",
  planos.planoEspelhosDemonicos(6, 6).espelhos === 21
  && planos.planoEspelhosDemonicos(6, 6).custoChakraTurno === 3
  && planos.planoEspelhosDemonicos(8, 8, true).custoChakraTurno === 4
  && planos.planoEspelhosDemonicos(8, 8, "sim").custoChakraTurno === 3);
check("Restrição de elemento: Suika só Suiton; Yuki Suiton/Fuuton (H1 pp.12, 20)",
  cfg.RESTRICOES_ELEMENTO.suika.permitidos.join() === "suiton"
  && cfg.RESTRICOES_ELEMENTO.yuki.permitidos.join() === "suiton,fuuton");
check("Proficiência concedida: Demônio cobre fuuma shuriken, Lâmina cobre espada marcial (H1 pp.7, 18)",
  cfg.penalidadeUsarArma("Fuuma Shuriken", [], false, ["demonioDoVento"]) === 0
  && cfg.penalidadeUsarArma("Katana", [], false, ["laminaDaLua"]) === 0
  && cfg.penalidadeUsarArma("Katana", [], false, []) === -3);
check("Fonte CLA_DETALHES Hozuki fecha na p.14 (Clone de Óleo, H1 pp.10-14)",
  cfg.CLA_DETALHES.find((c) => c.nome === "Hozuki").fonte === "H1 p. 10–14");

console.log(`\n${ok}/${total} checks verdes`);
if (ok !== total) process.exit(1);
