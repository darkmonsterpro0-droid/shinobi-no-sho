// R45 Frente 2 — H2 pp.32-38: Gorudogumo (Seis Bracos, Ouro
// Pegajoso, Olho de Aranha, Kumo Ninpou, Kuchiyose Aranhas,
// Kyodaigumo, Kumo Soukei, Kumo Sausei). GAS: sem revisao do
// bloco; so lista Kumo Ninpou nos efeitos novos Projetar/Purificar/
// Repelir/Cegante (GAS pp.49-51, ja em NINPOU_NOVOS_POR_ORIGEM).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const P = await import("./module/automacao-planos.mjs");
const cfg = await import("./module/config.mjs");
const det = (id) => cfg.HIJUTSU_DETALHES.find((d) => d.id === id);
const efeitos = cfg.efeitosDeHijutsu("gorudogumo");
const porId = Object.fromEntries(efeitos.map((e) => [e.id, e]));
const srcAutomacao = readFileSync(
  new URL("./module/automacao.mjs", import.meta.url), "utf8");

// Ja correto conferido (numero a numero).
check("Catalogo: 6 entradas restritas, custos/acoes do livro (H2 pp.33-38)",
  ["seisBracos", "ouroPegajoso", "olhoDeAranha", "kumoSoukei",
    "kumoSauseiTekunikku", "kyodaigumo"].every((id) => porId[id])
  && porId.olhoDeAranha.custoChakra === 1
  && porId.kumoSoukei.custoChakra === 1 && porId.kumoSoukei.acao === "Padrão"
  && porId.kumoSauseiTekunikku.custoChakra === 0
  && porId.kumoSauseiTekunikku.acao === "Parcial");
check("GAS efeitos novos do Kumo: Projetar/Purificar/Repelir/Cegante (GAS pp.49-51)",
  ["projetar", "purificar", "repelir", "cegante"]
    .every((id) => porId[id])
  && cfg.NINPOU_NOVOS_POR_ORIGEM.gorudogumo.length === 4);
check("Restricao de elemento: nenhum basico alem do Kumo Ninpou (H2 p.35)",
  cfg.RESTRICOES_ELEMENTO.gorudogumo.permitidos.length === 0);
check("Aranhas: max 8, Medio, Int 0, atributos/pericias/aptidoes (H2 pp.35-36)",
  (() => { const a = cfg.ESPECIES_KUCHIYOSE?.find?.((e) => e.id === "aranha")
    ?? cfg.KUCHIYOSE_ESPECIES?.find?.((e) => e.id === "aranha");
    return a?.quantidadeMaxima === 8 && a?.tamanhoMax === "Médio"
      && a?.inteligenciaZero === true && a?.aptidoes.length === 30; })());
check("Planos base: Seis/Ouro/Olho/Soukei/Sausei numeros (H2 pp.33-38)",
  P.planoSeisBracos().preRequisitoDestreza === 4
  && P.planoOuroPegajoso().bonusDano === 1
  && P.planoOuroPegajoso().bonusDureza === 2
  && P.planoOlhoDeAranha().grauDanoMinimoMiraApurada === 2
  && P.planoKumoSoukei(8).diametroMetros === 54
  && P.planoKumoSausei().custoChakra === 0);

// Divergencias R45 (reproduzem antes).
check("Efeitos permitidos Kumo: 11 do livro incl. Algemar 6 e Pele de Pedra 6 (H2 p.35)",
  ["canhao", "orbe", "raio", "restringente", "flechas", "ricochete",
    "soproDestrutivo", "missil", "ondaExplosiva", "algemar",
    "peleDePedra"].every((id) => porId[id])
  && porId.algemar.nivel === 6 && porId.peleDePedra.nivel === 6);
check("Criar Arma Nv2 gratis do Ouro Pegajoso entra com gate da aptidao (H2 p.34)",
  porId.criarArma?.nivel === 2
  && porId.criarArma?.requerAptidaoId === "ouroPegajoso"
  && /Ouro Pegajoso/.test(porId.criarArma?.descricao ?? ""));
check("Container Gorudogumo completo: pre-reqs, mecanica pp.32-38, todo honesto",
  /Destreza 4/.test(det("gorudogumo").preRequisitos)
  && /Kumo Ninpou 4/.test(det("gorudogumo").preRequisitos)
  && /Percepção 12/.test(det("gorudogumo").preRequisitos)
  && /Kuchiyose 6/.test(det("gorudogumo").preRequisitos)
  && /15m \+ 3m/.test(det("gorudogumo").mecanica)
  && /Algemar/.test(det("gorudogumo").mecanica)
  && /Kyodaigumo/.test(det("gorudogumo").mecanica)
  && det("gorudogumo").todo.length > 0);
check("Aranhas: falham em qualquer teste de Habilidade, sem 'de combate' (H2 p.35)",
  (() => { const a = cfg.ESPECIES_KUCHIYOSE?.find?.((e) => e.id === "aranha")
    ?? cfg.KUCHIYOSE_ESPECIES?.find?.((e) => e.id === "aranha");
    return /qualquer teste de Habilidade/.test(a?.notas ?? "")
      && !/teste de habilidade de combate/.test(a?.notas ?? ""); })());
check("Fontes exatas: Olho p.34, Ouro p.34, Soukei pp.37-38, Sausei p.38",
  !/olhoDeAranha: \{ superficie: "acao"[^}]*fonte: "H2 p\. 33"/.test(srcAutomacao)
  && !/"gorudogumo:ouroPegajoso": \[_mod\("danoBase", 1, "arma\/técnica de teia dourada", "H2 p\. 33-34"\)/.test(srcAutomacao)
  && !/"gorudogumo:kumoSauseiTekunikku": \[_mod\("chakra", 0,[^]]*"H2 p\. 37-38"\)\]/.test(srcAutomacao));
check("planoKumoNinpou: alcance longo 15+3/Esp, tamanho 1m/Esp cima, Dif +1, 11 permitidos (H2 p.35)",
  typeof P.planoKumoNinpou === "function"
  && P.planoKumoNinpou(8).alcanceMetros === 39
  && P.planoKumoNinpou(8).tamanhoMaximoMetros === 8
  && P.planoKumoNinpou(8).difAdicional === 1
  && P.planoKumoNinpou(8).efeitosPermitidos.length === 11
  && P.planoKumoNinpou(8).efeitosPermitidos.includes("algemar")
  && P.planoKumoNinpou(8).efeitosPermitidos.includes("peleDePedra")
  && P.planoKumoNinpou(-5).alcanceMetros === 15);
check("planoKuchiyoseAranhas: 8 capangas, Canhao limite NC, Restringente/Algemar maior nivel (H2 p.35)",
  typeof P.planoKuchiyoseAranhas === "function"
  && P.planoKuchiyoseAranhas().quantidadeMaxima === 8
  && P.planoKuchiyoseAranhas().tamanhoMaximo === "medio"
  && P.planoKuchiyoseAranhas().inteligencia === 0
  && P.planoKuchiyoseAranhas().falhaAutomaticaInteligencia === true
  && P.planoKuchiyoseAranhas().canhaoNivel === "limitePoderNC"
  && P.planoKuchiyoseAranhas().efeitosOpcionais.join() === "restringente,algemar"
  && P.planoKuchiyoseAranhas().kinoboriCustoChakra === 0);
check("Planos completados: Seis opcoes/proibicoes, Ouro tecnica, Olho bandana/Mira (H2 pp.33-34)",
  P.planoSeisBracos().especialistaOpcoesLista?.length === 4
  && P.planoSeisBracos().ambidestriaComBracosExtras === false
  && P.planoSeisBracos().agarrarEAtacarComExtras === false
  && P.planoOuroPegajoso().bonusDanoTecnica === 1
  && P.planoOuroPegajoso().bonusDurezaTecnica === 2
  && P.planoOlhoDeAranha().retirarBandanaAcao === "livre"
  && P.planoOlhoDeAranha().miraApuradaExigePreRequisitos === true);
check("Soukei/Sausei completados: alvo ambiente, altura comum, 30 dedos, pessoal (H2 pp.37-38)",
  P.planoKumoSoukei(8).alvo === "ambiente"
  && P.planoKumoSoukei(8).alturaComumPoder === true
  && P.planoKumoSoukei(8).dedosLigados === 30
  && P.planoKumoSoukei(8).precisaEstarAcordado === false
  && P.planoKumoSausei().alcance === "pessoal"
  && P.planoKumoSausei().projeteisAceitos?.includes("flechas"));
check("Kyodaigumo completado: Leito de Morte, Parceiros, sem poderes/aptidoes, dano NC-3 sem negativo (H2 pp.36-37)",
  P.planoKyodaigumo(10).danoGrupo === 7
  && P.planoKyodaigumo(0).danoGrupo === 0
  && P.planoKyodaigumo(10).leitoDeMorteEfeito === "algemar"
  && P.planoKyodaigumo(10).leitoDeMorteDuracao === "continua"
  && P.planoKyodaigumo(10).chuvaContaParceiros === false
  && P.planoKyodaigumo(10).ataquesPequenasContamParceiros === true
  && P.planoKyodaigumo(10).gruposSemPoderesAptidoes === true
  && P.planoKyodaigumo(10).fala === true);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
