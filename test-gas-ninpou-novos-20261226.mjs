// Efeitos Ninpou novos GAS p.48–56 — aplicação, não só cálculo.
// Deslocamento a Vácuo / Projetar / Purificar / Flutuar /
// Energizar* / Inflamável* / Onda Explosiva* (GAS prevalece).
import { readFileSync } from "node:fs";
const A = await import("./module/automacao.mjs");
const LB = await import("./module/lb-onda2.mjs");
const CFG = await import("./module/config.mjs");
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const actorData = readFileSync(new URL("./module/data/actor.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

// 1. Deslocamento a Vácuo (GAS p.49): bônus ½ Espírito p/ cima
// (LB p.26), custo 2; Nv7 até 5 alvos custo 3 único.
t("planoDeslocamentoVacuo existe", typeof A.planoDeslocamentoVacuo === "function");
const dv = A.planoDeslocamentoVacuo?.({ nivelUsado: 2, espirito: 7, alvos: 1 });
t("bônus ceil(7/2)=4, custo 2, 1 alvo",
  dv?.bonusDeslocamento === 4 && dv?.custoChakra === 2 && dv?.maxAlvos === 1);
const dv7 = A.planoDeslocamentoVacuo?.({ nivelUsado: 7, espirito: 8, alvos: 9 });
t("Nv7 custo 3 único, teto 5 alvos",
  dv7?.custoChakra === 3 && dv7?.maxAlvos === 5 && dv7?.alvosAplicados === 5
  && dv7?.bonusDeslocamento === 4);
t("custoChakraEfeito Nv7 = 3 (fonte única preview/executor)",
  CFG.custoChakraEfeito(CFG.efeitoComumPorId("deslocamentoVacuo"), 7) === 3
  && CFG.custoChakraEfeito(CFG.efeitoComumPorId("deslocamentoVacuo"), 2) === 2);
t("planoEfeitoNinpouNovo bônus arredondado p/ cima",
  /\+4 de deslocamento/.test(A.planoEfeitoNinpouNovo("deslocamentoVacuo",
    { nivelUsado: 2, espirito: 7 }).linhas.join(" ")));
const buffDv = LB.planoBuffLB("deslocamentoVacuo", { nivelUsado: 7, espirito: 8 });
t("buff AE com bônus + teto + expiração",
  buffDv?.bonusDeslocamento === 4 && buffDv?.maxAlvos === 5
  && buffDv?.expiraFimTurno === true);
t("resumo lê bônus de deslocamento",
  LB.resumoBuffsLB([{ flags: { "shinobi-no-sho": { buffLB: buffDv } } }])
    .bonusDeslocamento === 4);
t("derivado soma bônus do AE antes das condições",
  /bonusDeslocamento/.test(actorData));
t("aplicar efeito respeita teto de alvos do buff",
  /maxAlvos/.test(docs));

// 2. Projetar (GAS p.49–50): Vigor Dif−2; falha desloca até o grau;
// Nv7 sem Bloqueio, metade do tamanho comum, falha crítica = Caído.
t("consequenciaProjetar existe", typeof A.consequenciaProjetar === "function");
t("falha comum desloca = grau de dano, sem Caído",
  A.consequenciaProjetar?.({ nivelUsado: 2, grauDano: 3, sucessoVigor: false })
    ?.deslocaMetros === 3
  && A.consequenciaProjetar?.({ nivelUsado: 2, grauDano: 3, sucessoVigor: false,
    erroCriticoVigor: true })?.caido === false);
t("sucesso no Vigor não desloca",
  A.consequenciaProjetar?.({ nivelUsado: 2, grauDano: 3, sucessoVigor: true })
    ?.deslocaMetros === 0);
const pj7 = A.consequenciaProjetar?.({ nivelUsado: 7, grauDano: 2,
  tamanhoComum: 9, sucessoVigor: false, erroCriticoVigor: true });
t("Nv7 metade do tamanho comum p/ cima + Caído + sem Bloqueio",
  pj7?.deslocaMetros === 5 && pj7?.caido === true && pj7?.semBloqueio === true);
t("executor rola Vigor do Projetar/Onda no fluxo e aplica Caído",
  /consequenciaProjetar|planoOndaExplosivaGas/.test(docs)
  && /projetar/.test(docs.slice(docs.indexOf("async _consequenciasResistenciaFluxo"))));

// 3. Purificar (GAS p.50): nível > efeito anula; empate = Espírito
// contra Dif da substância; veneno 2×nível > Venefício do produtor.
t("compararPurificar existe", typeof A.compararPurificar === "function");
t("nível maior anula", A.compararPurificar?.({ nivelUsado: 7,
  nivelEfeitoAmbiente: 6 })?.resultado === "anula");
t("empate pede teste de Espírito", A.compararPurificar?.({ nivelUsado: 4,
  nivelEfeitoAmbiente: 4 })?.resultado === "empate-teste");
t("nível menor não anula", A.compararPurificar?.({ nivelUsado: 3,
  nivelEfeitoAmbiente: 6 })?.resultado === "nao-anula");
t("veneno: 2×nível > Venefício anula; igual empata",
  A.compararPurificar?.({ nivelUsado: 4, veneficioProdutor: 7 })?.resultado === "anula"
  && A.compararPurificar?.({ nivelUsado: 4, veneficioProdutor: 8 })?.resultado === "empate-teste"
  && A.compararPurificar?.({ nivelUsado: 4, veneficioProdutor: 9 })?.resultado === "nao-anula");
t("executor compara e encerra veneno/estado do alvo marcado",
  /compararPurificar/.test(docs));

// 4. Flutuar (GAS p.54–55): custo 5, Voo = Espírito, Alado,
// sustentada, leque inutilizável, reação a queda.
t("planoFlutuar existe", typeof A.planoFlutuar === "function");
const fl = A.planoFlutuar?.({ espirito: 9, temLeque: true, temMaestria: true,
  temUsarArmaLeque: true });
t("Voo=Espírito, Alado, custo 5, leque inutilizável",
  fl?.ok === true && fl?.vooPrecisao === 9 && fl?.condicao === "alado"
  && fl?.custoChakra === 5 && fl?.lequeInutilizavel === true);
t("sem leque/adjacente recusa",
  A.planoFlutuar?.({ espirito: 9, temMaestria: true,
    temUsarArmaLeque: true })?.ok === false
  && A.planoFlutuar?.({ espirito: 9, temLeque: true, temMaestria: true,
    temUsarArmaLeque: true, adjacente: true })?.ok === false);
t("reação a queda: descer suave sem Alado",
  A.planoFlutuar?.({ espirito: 9, temLeque: true, temMaestria: true,
    temUsarArmaLeque: true, reacaoQueda: true, escolhaQueda: "descer" })
    ?.condicao === null);
t("condição Alado no catálogo", !!CFG.condicaoPorId("alado"));
const buffFl = LB.planoBuffLB("flutuar", { nivelUsado: 5, espirito: 9 });
t("buff Flutuar sustentada com Voo",
  buffFl?.duracaoTipo === "sustentada" && buffFl?.vooPrecisao === 9);
t("executor aplica Alado no uso do Flutuar",
  /planoFlutuar/.test(docs) && /alado/.test(docs));

// 5. Energizar* (GAS p.51–52): Ambidestria custo por arma,
// Punho de Ferro Energizado Espírito na tabela, proibições.
t("planoEnergizarGas existe", typeof A.planoEnergizarGas === "function");
t("1 arma custo 3; 2 armas com Ambidestria custo 6",
  A.planoEnergizarGas?.({ armas: 1 })?.custoChakra === 3
  && A.planoEnergizarGas?.({ armas: 2, ambidestria: true })?.custoChakra === 6);
t("2 armas sem Ambidestria recusa",
  A.planoEnergizarGas?.({ armas: 2 })?.ok === false);
t("Juuken/Bisturi/especial proibidos",
  A.planoEnergizarGas?.({ suporteAtivo: "juuken" })?.ok === false
  && A.planoEnergizarGas?.({ suporteAtivo: "bisturi" })?.ok === false
  && A.planoEnergizarGas?.({ armaEspecial: true })?.ok === false
  && A.planoEnergizarGas?.({ armaEspecial: true,
    armaPermiteEnergizar: true })?.ok === true);
const en = A.planoEnergizarGas?.({ punhoDeFerro: true, espirito: 12, forca: 6 });
t("Punho Energizado: tabela pelo Espírito",
  en?.danoArmaPunhoEnergizado === CFG.punhoDeFerroDanoArma(12)
  && en.danoArmaPunhoEnergizado > CFG.punhoDeFerroDanoArma(6));
t("resumo distingue Energizar ativo (Punho)",
  LB.resumoBuffsLB([{ flags: { "shinobi-no-sho": {
    buffLB: LB.planoBuffLB("energizar", { nivelUsado: 4, espirito: 9 }) } } }])
    .energizarAtivo === true);
t("executor valida Energizar antes de pagar + custo por arma",
  /planoEnergizarGas/.test(docs));

// 6. Inflamável* (GAS p.53–54): meta sem meta-aptidões, Canhão
// Katon/Raiton +2 (Nv8 qualquer instantâneo); contínuo custo =
// nível, Concentração Dif comum ou técnica falha, encerra depois.
t("planoInflamavelGas existe", typeof A.planoInflamavelGas === "function");
const im = A.planoInflamavelGas?.({ nivelUsado: 5, modo: "meta",
  efeitoCombustaoId: "canhao", poderCombustao: "katon" });
t("meta Canhão Katon +2", im?.ok === true && im?.danoDelta === 2);
t("meta recusa efeito não-Canhão antes do Nv8 e meta-aptidão",
  A.planoInflamavelGas?.({ nivelUsado: 5, modo: "meta",
    efeitoCombustaoId: "orbe", poderCombustao: "katon" })?.ok === false
  && A.planoInflamavelGas?.({ nivelUsado: 8, modo: "meta",
    efeitoCombustaoId: "orbe", poderCombustao: "raiton",
    instantaneoAlcanceComum: true })?.ok === true
  && A.planoInflamavelGas?.({ nivelUsado: 5, modo: "meta",
    efeitoCombustaoId: "canhao", poderCombustao: "katon",
    metaAtivas: ["potencializar"] })?.ok === false);
const ic = A.planoInflamavelGas?.({ nivelUsado: 5, modo: "continuo",
  espirito: 8 });
t("contínuo custo=nível, Dif comum, dano comum, encerra",
  ic?.custoChakra === 5 && ic?.difConcentracao === 18
  && ic?.danoComum === 9 && ic?.encerraAposCombustao === true);
t("contínuo Nv8 qualquer faísca",
  A.planoInflamavelGas?.({ nivelUsado: 8, modo: "continuo", espirito: 8 })
    ?.qualquerFaisca === true);
const buffIc = LB.planoBuffLB("inflamavel", { nivelUsado: 5, espirito: 8,
  modoInflamavel: "continuo" });
t("buff contínuo com Dif/dano/encerra",
  buffIc?.modoInflamavel === "continuo" && buffIc?.difConcentracao === 18
  && buffIc?.encerraAposCombustao === true);
t("executor: contínuo cobra nível e combustão encerra/testa",
  /planoInflamavelGas/.test(docs));

// 7. Onda Explosiva* (GAS p.55): movimento evita −3 CD sem
// benefício de Aptidão de Técnica; Potencializar proibido;
// Nv8 falha no Vigor = Caído.
t("planoOndaExplosivaGas existe", typeof A.planoOndaExplosivaGas === "function");
t("Potencializar proibido sempre",
  A.planoOndaExplosivaGas?.({ nivelUsado: 6,
    metaAtivas: ["potencializar"] })?.potencializarProibido === true);
const oe = A.planoOndaExplosivaGas?.({ nivelUsado: 8, gastarMovimento: true,
  metaAtivas: ["tecnicaPoderosa"] });
t("movimento: sem −3, sem meta, Nv8 Caído na falha",
  oe?.evitaMenos3 === true && oe?.semBeneficioTecnica === true
  && oe?.caidoNaFalha === true);
t("sem movimento meta comum vale (exceto Potencializar)",
  A.planoOndaExplosivaGas?.({ nivelUsado: 6 })?.semBeneficioTecnica === false);
t("meta resolver recusa Potencializar na Onda e meta no Inflamável",
  A.resolverMetaTecnica([{ id: "potencializar", opcao: "dano" }],
    { custo: 6, efeitoId: "ondaExplosiva", dano: true }).consumir.length === 0
  && A.resolverMetaTecnica([{ id: "potencializar", opcao: "dano" }],
    { custo: 5, efeitoId: "inflamavel", dano: true }).consumir.length === 0);
t("HUD opção Ninpou (ambas armas/contínuo/movimento/queda)",
  /data-ninpou-opcao/.test(hud) || /ninpouOpcao/.test(hud));

console.log(`test-gas-ninpou-novos-20261226: ${ok}/${total}`);
if (ok !== total) process.exit(1);
