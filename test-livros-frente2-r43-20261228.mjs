// R43 Frente 2 — H2 pp.23-29: Buki Senmon (Acuidade Perfeita,
// Arsenal Completo, Mestre de Manobras) + Chouju-Giga completo
// (Arte de Combate, Sumi Ninpou, exclusivos, Pergaminho, Sumi
// Bushin). GAS so soma Repelir/Cegante p/ Sumi (pp.50-51).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const P = await import("./module/automacao-planos.mjs");
const cfg = await import("./module/config.mjs");
const det = (id) => cfg.HIJUTSU_DETALHES.find((d) => d.id === id);
const efeitos = cfg.efeitosDeHijutsu("choujuGiga");
const porId = Object.fromEntries(efeitos.map((e) => [e.id, e]));

// Ja correto conferido (numero a numero).
check("Custo-formula: Selamento 2x nivel do Poder, Pergaminho 2x usado (H2 pp.26-27)",
  cfg.CUSTO_FORMULA_EFEITO_RESTRITO.selamentoDeTinta === "2xnivelPoder"
  && cfg.CUSTO_FORMULA_EFEITO_RESTRITO.pergaminhoDaSuperBesta === "2xnivel");
check("GAS Repelir/Cegante disponiveis p/ Sumi Ninpou (GAS pp.50-51)",
  porId.repelir?.nivel === 2 && porId.cegante?.nivel === 5);
check("Especie Desenhos: Vit 1, sem chakra, Int 0, pericias/aptidoes do livro (H2 pp.27-29)",
  cfg.especiePorId("desenho")?.vitalidadeFixa === 1
  && cfg.especiePorId("desenho")?.semChakra === true
  && cfg.especiePorId("desenho")?.pericias.join() ===
    "acrobacia,atletismo,escapar, furtividade,procurar,prontidao,rastrear".replace(" ", ""));
check("Mestre de Manobras: escolha 2 aptidoes de manobra gravada (H2 pp.23-24)",
  cfg.ESCOLHAS_APTIDAO?.mestreDeManobras?.quantidade === 2
  || JSON.stringify(cfg).includes("aptidoesManobra"));

// Divergencias R43 (reproduzem antes).
check("Efeitos permitidos Sumi completos c/ niveis do livro (H2 p.25)",
  [["canhao",1],["orbe",2],["raio",2],["restringente",2],["montaria",2],
   ["barreira",3],["flechas",3],["lanca",3],["ricochete",3],["coluna",4],
   ["energizar",4],["nuvem",4],["soproDestrutivo",4],["correnteza",5],
   ["missil",5],["ondaExplosiva",5],["algemar",6],["imergir",2],
   ["nevoa",2],["prisaoDeAgua",3]]
    .every(([id, nv]) => porId[id]?.nivel === nv));
check("Ressalvas Sumi na descricao: Montaria Kibaku, Imergir so tinta, Nevoa/Prisao Suiton (H2 p.25)",
  /Kibaku/.test(porId.montaria?.descricao ?? "")
  && /tinta/i.test(porId.imergir?.descricao ?? "")
  && /Suiton/.test(porId.nevoa?.descricao ?? "")
  && /Suiton/.test(porId.prisaoDeAgua?.descricao ?? ""));
check("Container Chouju-Giga completo: Arte 2, Sumi (Arte, 15+3/Arte, Dif+1, dureza 1, Suiton), Pergaminho, Bushin (H2 pp.24-29)",
  /Arte 2/.test(det("choujuGiga").preRequisitos)
  && /15 ?\+ ?3/.test(det("choujuGiga").mecanica)
  && /dureza 1/i.test(det("choujuGiga").mecanica)
  && /Suiton/.test(det("choujuGiga").mecanica)
  && /Sumi Bushin/.test(det("choujuGiga").mecanica));
check("Container Buki completo: Acuidade/Arsenal/Mestre c/ numeros (H2 pp.23-24)",
  /Acuidade Perfeita/.test(det("bukiSenmon").mecanica)
  && /Destreza 12/.test(det("bukiSenmon").mecanica)
  && /três vezes|3 vezes/.test(det("bukiSenmon").mecanica)
  && !/gancho R43/.test(det("bukiSenmon").todo));
check("planoSumiNinpou: Arte chave, alcance 15+3/Arte, tamanho 1m/Arte, Dif+1, dureza 1, sem selos c/ pincel 1 comp, Concentracao c/ Arte (H2 p.25)",
  P.planoSumiNinpou?.(6)?.alcanceMetros === 33
  && P.planoSumiNinpou(6).tamanhoMaximoMetros === 6
  && P.planoSumiNinpou(6).difAdicional === 1
  && P.planoSumiNinpou(6).dureza === 1
  && P.planoSumiNinpou(6).periciaChave === "arte"
  && P.planoSumiNinpou(6).selosDeMao === false
  && P.planoSumiNinpou(6).equipamentoCompartimentos === 1
  && P.planoSumiNinpou(6).concentracaoComArte === true
  && P.planoSumiNinpou(6).fraquezaElemental === "suiton"
  && P.planoSumiNinpou(6).efeitosPermitidos.length === 20);
check("Acuidade Perfeita completa: pre Des 8/Acuidade/Arsenal, Des cumpre pre-req, dano opcional (H2 p.23)",
  P.planoAcuidadePerfeita(4, 9).preRequisitos?.destreza === 8
  && P.planoAcuidadePerfeita(4, 9).destrezaCumprePreRequisitoArma === true
  && P.planoAcuidadePerfeita(4, 9).substituicaoDanoOpcional === true
  && P.planoAcuidadePerfeita(4, 9).todaArmaAcurada === true);
check("Arsenal Completo completo: pre, preparo, nao especiais infinitas, Sacar Arma/Saque Rapido, veneno, unica 0 comp (H2 p.23)",
  P.planoArsenalCompleto(2, 12).preRequisitos?.fuuinjutsuAlternativo === 2
  && P.planoArsenalCompleto(2, 12).preparoInicioAventura === true
  && P.planoArsenalCompleto(2, 12).armasNaoEspeciaisInfinitas === true
  && P.planoArsenalCompleto(2, 12).manobra === "sacarArma"
  && P.planoArsenalCompleto(2, 12).saqueRapidoAfeta === true
  && P.planoArsenalCompleto(2, 12).armaUnicaCompartimentos === 0
  && P.planoArsenalCompleto(2, 12).danoArmaBonus === 1
  && P.planoArsenalCompleto(1, 8).danoArmaBonus === 0);
check("Mestre de Manobras completo: pre Guerreiro/Acuidade Perfeita, Des preenche pre-req, diferentes (H2 pp.23-24)",
  P.planoMestreDeManobras(3).aptidoesManobra === 6
  && P.planoMestreDeManobras(3).destrezaPreenchePreRequisitoManobra === true
  && P.planoMestreDeManobras(3).escolhasDiferentes === true
  && P.planoMestreDeManobras(3).preRequisitos?.aptidoes.includes("acuidadePerfeita"));
check("Arte de Combate permite obter/evoluir Sumi Ninpou (H2 p.24)",
  P.planoArteDeCombate(10).permiteSumiNinpou === true
  && P.planoArteDeCombate(10).ryosSustento === 20);
check("Desenhos Rastreadores completo: 1-Arte, por desenho, sem chakra/visao, testes dif comum, sucesso automatico (H2 pp.25-26)",
  P.planoDesenhosRastreadores(2, 6).desenhosMin === 1
  && P.planoDesenhosRastreadores(2, 6).desenhosMax === 6
  && P.planoDesenhosRastreadores(2, 6).alcancePorDesenhoMetros === 20
  && P.planoDesenhosRastreadores(7, 6).alcancePorDesenhoMetros === 50
  && P.planoDesenhosRastreadores(7, 6).custoChakra === 7
  && P.planoDesenhosRastreadores(2, 6).distingueChakra === false
  && P.planoDesenhosRastreadores(2, 6).ataqueContraDesenho === "sucessoAutomatico");
check("Nevoa de Tinta completa: pre Furt 10/Nevoa/Velocista, pessoal/instantanea, fim proximo turno (H2 p.26)",
  P.planoNevoaDeTinta().preRequisitos?.furtividade === 10
  && P.planoNevoaDeTinta().alcance === "pessoal"
  && P.planoNevoaDeTinta().duracao === "instantanea"
  && P.planoNevoaDeTinta().custoChakra === 5);
check("Selamento completo: condicoes, desprevenido/falha automatica, retirar custo igual, Nv10 Fuuinjutsu 10 (H2 pp.26-27)",
  P.planoSelamentoDeTinta(6).custoChakra === 12
  && P.planoSelamentoDeTinta(6).retirarCustoChakra === 12
  && P.planoSelamentoDeTinta(6).usuarioDesprevenido === true
  && P.planoSelamentoDeTinta(6).falhaSeAlvoSairDaPrisao === true
  && P.planoSelamentoDeTinta(10).preRequisitosEvolucao?.fuuinjutsu === 10
  && P.planoSelamentoDeTinta(10).acao === "movimento");
check("Pergaminho completo: cancelado nao reinvoca, padrao/continua/Jikuukan, nao-Senjutsu (H2 pp.27-28)",
  P.planoPergaminhoSuperBesta(5, 2).custoChakra === 10
  && P.planoPergaminhoSuperBesta(5, 2).canceladoNaoReinvocaNaCena === true
  && P.planoPergaminhoSuperBesta(5, 2).acao === "padrao"
  && P.planoPergaminhoSuperBesta(5, 2).preRequisitoSenjutsu === false);
check("Sumi Bushin completo: pre Clone/Rank C, 0-1 clone sem penalidade, origem Sumi, mancha (H2 p.29)",
  P.planoSumiBushin(1).penalidadePrecisao === false
  && P.planoSumiBushin(0).penalidadePrecisao === false
  && P.planoSumiBushin(3).penalidadePrecisao === true
  && P.planoSumiBushin(3).custoChakra === 3
  && P.planoSumiBushin(1).preRequisitos?.aptidoes.includes("clone")
  && P.planoSumiBushin(1).pontoPartidaSumiNinpou === true);
check("Fontes exatas: Arsenal p.23 (lote-c), Desenhos pp.25-26 (consequencia)",
  !/Arsenal Completo \(aptidão\)",\n    fonte: "H2 p\. 22–23"/.test(
    readFileSync(new URL("./module/lote-c-armazenamento.mjs", import.meta.url), "utf8"))
  && !/H2 p\.25-29/.test(
    readFileSync(new URL("./module/restritos-consequencia.mjs", import.meta.url), "utf8")));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
