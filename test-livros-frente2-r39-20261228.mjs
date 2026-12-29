// R39 Frente 2 — H1 pp.75-82: Samurai (restricoes p.75,
// Espadachim/Sabre pp.76-77, Iaido/Yojinbo/Issen pp.77-78,
// Impedir Selos/Iaigiri/Armadura pp.78-79) + Senninka
// (pp.79-82). Para nas Armas Especiais p.82 (gancho R40).
// GAS nao revisa Samurai/Senninka (so mencoes de cenario/arma).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const sam = (id) => [...cfg.APTIDOES_SAMURAI, ...cfg.APTIDOES_SELOS_SAMURAI].find((a) => a.id === id);
const det = (id) => cfg.HIJUTSU_DETALHES.find((h) => h.id === id);

// Ja correto: pre-requisitos e numeros centrais do Samurai.
check("Samurai pre-req livro: Sabre CC12; Iaido Des8; Yojinbo Des10+AtaqueMov; Issen Des12/Esp12; Impedir Des12; Iaigiri Des14; Armadura For10 ou Vig12",
  sam("sabreSamurai").preRequisitos.some((p) => p.id === "cc" && p.valor === 12)
  && sam("iaido").preRequisitos.some((p) => p.id === "des" && p.valor === 8)
  && sam("yojinbo").preRequisitos.some((p) => p.id === "ataqueEmMovimento")
  && sam("issen").preRequisitos.some((p) => p.id === "esp" && p.valor === 12)
  && sam("impedirSelos").preRequisitos.some((p) => p.id === "des" && p.valor === 12)
  && sam("iaigiri").preRequisitos.some((p) => p.id === "des" && p.valor === 14)
  && sam("armaduraSamurai").preRequisitos[0].opcoes.length === 2);
check("Helpers Samurai: alcance 5+Esp, custo metade cima (LB p.27), Corte Rapido Des, Issen dobra arma, meio grau cima",
  cfg.alcanceCorteChakra(9) === 14 && cfg.custoCorteChakra(9) === 5
  && cfg.danoBaseCorteRapido(9, 2, { katana: true }) === 8
  && cfg.danoBaseCorteChakra(8, 3, true) === 10
  && cfg.danoFinalMeioGrau(7, 2) === 18);
check("Armadura Batalha: 600, absorcao 20, dureza 2, penalidade 0/-5, libera 3",
  cfg.ARMADURA_BATALHA_SAMURAI.preco === 600
  && cfg.ARMADURA_BATALHA_SAMURAI.absorcao === 20
  && cfg.ARMADURA_BATALHA_SAMURAI.penalidadeSemAptidao === -5
  && cfg.ARMADURA_BATALHA_SAMURAI.compartimentosLivres === 3);
check("Catalogo Senninka fiel: 25%/nivel, 100% Nv4, 2o estagio parcial+2, Corrente 10m, Transferencia 15/1 rodada",
  /25%/.test(cfg.efeitosDeHijutsu("senninka").find((e) => e.id === "senninkaNivel1").descricao)
  && cfg.efeitosDeHijutsu("senninka").find((e) => e.id === "senninkaNivel5").custoChakra === 2
  && /10m/.test(cfg.efeitosDeHijutsu("senninka").find((e) => e.id === "corrente").descricao)
  && cfg.efeitosDeHijutsu("senninka").find((e) => e.id === "transferenciaCelular").acao === "1 rodada");

// Bug 1: fontes erradas — Impedir Selos comeca p.78 (nao 77-78);
// Sabre/Corte pp.76-77; Issen/Hadan pp.77-78; Armadura pp.78-79
// (tabela p.79); containers Samurai 75-79 e Senninka 79-82.
check("Fontes: Impedir p.78; Sabre 76-77; Issen 77-78; Armadura 78-79; containers 75-79/79-82",
  sam("impedirSelos").fonte === "H1 p. 78"
  && sam("sabreSamurai").fonte === "H1 p. 76–77"
  && sam("issen").fonte === "H1 p. 77–78"
  && sam("armaduraSamurai").fonte === "H1 p. 78–79"
  && det("samurai").fonte === "H1 p. 75–79"
  && det("senninka").fonte === "H1 p. 79–82");
// Bug 2: Impedir Selos sem a incompatibilidade do livro (unica
// espada na bainha, sem armas duplas, H1 p.78); Seguir Passo e
// sub-efeito dele, sem compra/pre proprio — texto nao dizia.
check("Impedir: unica espada/bainha/sem duplas no efeito; Seguir Passo declarado sub-efeito sem compra propria",
  /bainha/.test(sam("impedirSelos").efeito) && /armas duplas/.test(sam("impedirSelos").efeito)
  && /sub-efeito|subefeito/i.test(sam("seguirPasso").efeito)
  && /sem compra nem pré-requisito próprio/i.test(sam("seguirPasso").efeito));
// Bug 3: Corte Rapido com acao "Padrao" cunhada — H1 p.77 nao
// da acao; e ataque apos sacar (acao nao consta, nao inventar).
check("Iaido acao: Corte Rapido sem acao cunhada (nao consta no H1 p.77)",
  /não consta/.test(sam("iaido").acao) && !/Padrão/.test(sam("iaido").acao));
// Bug 4: containers incompletos (Samurai sem pre-req/mecanica das
// 8 aptidoes e contando Seguir Passo como 9a; Senninka so
// "1 nivel=25%").
check("Container samurai: pre-req das aptidoes, mecanica completa, 8 aptidoes + sub-efeito, todo honesto",
  /Combate Corporal 12/.test(det("samurai").preRequisitos)
  && /Destreza 14/.test(det("samurai").preRequisitos)
  && /Aparar Lâmina/.test(det("samurai").mecanica)
  && /Hadan/.test(det("samurai").mecanica)
  && /Armadura de Batalha/.test(det("samurai").mecanica)
  && !/Aptidões restritas \(9\)/.test(det("samurai").mecanica)
  && /Aptidão Shinobi/.test(det("samurai").todo));
check("Container senninka: mecanica completa (surto, estagios, efeitos, Corrente/Transferencia), pre-req nao consta",
  /Surto Homicida/.test(det("senninka").mecanica)
  && /Segundo Estágio/.test(det("senninka").mecanica)
  && /2×|2x/.test(det("senninka").mecanica)
  && /Transferência Celular/.test(det("senninka").mecanica)
  && /não consta/i.test(det("senninka").preRequisitos + det("senninka").todo));
// Bug 5: sem plano puro Samurai/Senninka delegando helpers.
check("planoSamuraiH1: restricoes, aptidoes delegadas, contas delegadas, armadura delegada",
  (() => { const p = aut.planoSamuraiH1?.({ espirito: 9, forca: 8, destreza: 9, danoArma: 3, katana: true });
    return p && p.restricoes.ninjutsu.basicosProibidos.join() === "bunshin,henge,shunshin"
      && p.restricoes.ninjutsu.avisaNuncaBloqueia === true
      && p.aptidoes.length === 8 && p.subEfeitos[0].id === "seguirPasso"
      && p.sabre.corte.alcance === cfg.alcanceCorteChakra(9)
      && p.sabre.corte.custoChakra === cfg.custoCorteChakra(9)
      && p.sabre.lamina.custoChakra === 3
      && p.iaido.corteRapido.danoBase === cfg.danoBaseCorteRapido(9, 3, { katana: true })
      && p.issen.danoBaseDuasEspadas === cfg.danoBaseCorteChakra(8, 3, true)
      && p.yojinbo.ajusteGrau === 0.5 && p.iaigiri.grauTotal === 5
      && p.armadura === cfg.ARMADURA_BATALHA_SAMURAI; })());
check("planoSenninkaH1: liberacao custo/acao/%, bonus delegados, estagio2, efeitos 2x nivel, exclusivos",
  (() => { const p = aut.planoSenninkaH1?.({ nivelPoder: 6, nivelLiberado: 3, nivelUsado: 4 });
    return p && p.primeiroEstagio.custoChakra === 3
      && p.primeiroEstagio.acao === "parcial" && p.primeiroEstagio.percentual === 75
      && p.segundoEstagio.custoChakra === 2 && p.segundoEstagio.bonusContinuoIncluso === true
      && p.efeitos.danoComum === 8 && p.efeitos.permitidos.includes("canhao")
      && p.exclusivos.corrente.alcance === 10
      && p.exclusivos.transferenciaCelular.maxDoar === 15
      && aut.planoSenninkaH1({ nivelPoder: 6, nivelLiberado: 5 }).primeiroEstagio.acao === "movimento"; })());
// Bug 6: planoBonusSenninka aceitava bonus do 2o estagio com
// nivel <5 se estagio2 viesse forjado; e nao modelava o bonus
// continuo incluso do 2o estagio (1 continuo + ate 4 pagos/turno).
check("planoBonusSenninka: estagio2 exige nivel>=5; continuo incluso fora do limite mas sem repetir",
  aut.planoBonusSenninka({ nivelPoder: 3, bonusId: "acelerado", estagio2: true, ativos: [] }).ok === false
  && aut.planoBonusSenninka({ nivelPoder: 6, bonusId: "durezaCorpo", estagio2: true,
      continuoId: "forca", ativos: ["danoBase", "precisaoAtaque", "precisaoDefesa"] }).ok === true
  && aut.planoBonusSenninka({ nivelPoder: 6, bonusId: "forca", estagio2: true,
      continuoId: "forca", ativos: [] }).ok === false);

console.log(`\n${ok}/${total} checks passaram`);
if (ok !== total) process.exit(1);
