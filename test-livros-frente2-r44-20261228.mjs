// R44 Frente 2 — H2 pp.29-32: Daikiga (Fome Insaciavel) completo
// (Resistencia, Ingestao, Rakanken, Terra, Cortina Nv4, Golem Nv7).
// GAS nao revisa Daikiga (sem ocorrencia); arredondamento LB p.27.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const P = await import("./module/automacao-planos.mjs");
const cfg = await import("./module/config.mjs");
const det = (id) => cfg.HIJUTSU_DETALHES.find((d) => d.id === id);
const porId = Object.fromEntries(
  cfg.efeitosDeHijutsu("daikiga").map((e) => [e.id, e]));

// Ja correto conferido (numero a numero).
check("Catalogo Daikiga: 6 entradas, niveis/fontes do livro (H2 pp.30-32)",
  Object.keys(porId).length === 6
  && porId.resistenciaInsaciavel?.fonte === "H2 p. 30"
  && porId.ingestaoDeChakra?.fonte === "H2 p. 30-31"
  && porId.rakanken?.fonte === "H2 p. 31"
  && porId.terraInsaciavel?.fonte === "H2 p. 31-32"
  && porId.cortinaDePoeira?.nivel === 4
  && porId.golemDeTerraInsaciavel?.nivel === 7);
check("Custo-formula: Cortina metade do Tremor, Golem nivel usado (H2 p.32)",
  cfg.CUSTO_FORMULA_EFEITO_RESTRITO.cortinaDePoeira === "metadeNivelUsado"
  && cfg.CUSTO_FORMULA_EFEITO_RESTRITO.golemDeTerraInsaciavel === "nivelUsado"
  && cfg.resolverCustoFormulaRestrito("metadeNivelUsado", { nivelUsado: 5 }) === 3);
check("Punho de Ferro concedido por Rakanken (H2 p.31)",
  cfg.nivelEfetivoAptidao(
    [{ type: "talento", name: "Rakanken", system: { snsId: "rakanken" } }],
    "punhoDeFerro") >= 1
  || /punhoDeFerro: \["rakanken"\]/.test(
    readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8")));
check("Resistencia: dureza 1, Vigor 10 -> 2, Vigor 14 -> 3 (H2 p.30)",
  P.planoResistenciaInsaciavel(9).durezaCorpo === 1
  && P.planoResistenciaInsaciavel(10).durezaCorpo === 2
  && P.planoResistenciaInsaciavel(14).durezaCorpo === 3
  && P.planoResistenciaInsaciavel(14).todosTiposDano === true);

// Divergencias R44 (reproduzem antes).
check("Container Daikiga completo: aptidoes restritas, pre-reqs e mecanica pp.29-32",
  det("daikiga").tipo === "aptidoesRestritas"
  && /Espírito 1/.test(det("daikiga").preRequisitos)
  && /Doton Nv 6/.test(det("daikiga").preRequisitos)
  && /dureza de corpo 1/.test(det("daikiga").mecanica)
  && /Cortina de Poeira Nv 4/.test(det("daikiga").mecanica)
  && /Golem de Terra Insaciável Nv 7/.test(det("daikiga").mecanica)
  && /só Doton|somente.*Doton/i.test(det("daikiga").mecanica));
check("Fonte exata Resistencia p.30 no config (nao p.31)",
  !/Resistência Insaciável", fonte: "H2 p\. 31/.test(
    readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8")));
check("Ingestao: teto metade p/ cima (LB p.27), cura ferimento permanente sem membros (H2 pp.30-31)",
  P.planoIngestaoChakra(5, 15).drenaPorTurno === 2
  && P.planoIngestaoChakra(5, 15).tetoArmazenado === 8
  && P.planoIngestaoChakra(5, 15).curaFerimentoPermanenteInstantanea === true
  && P.planoIngestaoChakra(5, 15).curaMembrosPerdidos === false
  && P.planoIngestaoChakra(5, 15).excedenteDisperso === true);
check("Rakanken: custo metade Forca p/ cima, pre-reqs, manobras/Agarrar/Atropelar (H2 p.31)",
  P.planoRakanken(5).custoChakra === 3
  && P.planoRakanken(5).ingestaoForcaCustoChakra === 3
  && P.planoRakanken(5).preRequisitos?.aptidoes.includes("ingestaoDeChakra")
  && P.planoRakanken(5).preRequisitos?.aptidoes.includes("lutador")
  && P.planoRakanken(5).podeComAptidoesManobra === true
  && P.planoRakanken(5).agarrarContatoTurnoInteiro === true
  && P.planoRakanken(5).atropelarBloqueioAcao === "parcial"
  && P.planoRakanken(5).atropelarBloqueioAptidao === "arremessar");
check("Rakanken Supressao/Ingestao de Forca: Forca 6, Bloqueio CC, imune Soco Agarrado, chakra armazenado (H2 p.31)",
  P.planoRakanken(6).supressao?.forcaMinima === 6
  && P.planoRakanken(6).supressao?.bloqueioQualquerCorpoACorpo === true
  && P.planoRakanken(6).supressao?.excetoIgnoraDurezaOuAbsorcao === true
  && P.planoRakanken(6).supressao?.imuneSocoAgarrado === true
  && P.planoRakanken(6).supressao?.bloqueiaChuteInverso === true
  && P.planoRakanken(6).ingestaoForcaUsaChakraArmazenado === true
  && P.planoRakanken(6).bonusFimTerceiroTurno === true);
check("Terra: dreno 1/4 Espirito p/ cima (LB p.27), pre-reqs, CC x CD/LM+2, concentracao maos (H2 pp.31-32)",
  P.planoTerraInsaciavel(5).drenaPorTurno === 2
  && P.planoTerraInsaciavel(5).preRequisitos?.aptidoes.includes("ingestaoDeChakra")
  && P.planoTerraInsaciavel(5).prenderTeste === "CC"
  && P.planoTerraInsaciavel(5).prenderSubstitui === "CD"
  && P.planoTerraInsaciavel(5).defenderSubstitui === "LM+2"
  && P.planoTerraInsaciavel(5).exigeConcentracao === true
  && P.planoTerraInsaciavel(5).exigeTocarBarreiraMaos === true
  && P.planoTerraInsaciavel(5).drenaTodosNaRedoma === true);
check("Terra Prisao Indestrutivel: rodada seguinte, Barreira Nv6, paga custo de novo (H2 pp.31-32)",
  P.planoTerraInsaciavel(8).prisaoAPartirRodadaSeguinte === true
  && P.planoTerraInsaciavel(8).prisaoBarreiraNivel === 6
  && P.planoTerraInsaciavel(8).prisaoPagaNovamenteCustoBarreira === true
  && P.planoTerraInsaciavel(8).prisaoRenovaDureza === true);
check("Cortina: custo metade Tremor p/ cima, pre-reqs, junto Tremor, alvo ambiente area circular (H2 p.32)",
  P.planoCortinaPoeira(5, 6).custoChakra === 3
  && P.planoCortinaPoeira(5, 6).duracaoTurnos === 6
  && P.planoCortinaPoeira(5, 6).preRequisitos?.efeitoDoton === "tremor"
  && P.planoCortinaPoeira(5, 6).preRequisitos?.alternativa.includes("lutarAsCegas")
  && P.planoCortinaPoeira(5, 6).juntoComTremor === true
  && P.planoCortinaPoeira(5, 6).alvo === "ambiente"
  && P.planoCortinaPoeira(5, 6).areaCircularTamanhoComumPoder === true);
check("Golem: dreno 1/4 Espirito p/ cima, pre-reqs, pessoal/continua, segue Golem de Pedra p.74 (H2 p.32)",
  P.planoGolemTerraInsaciavel(5, 7).drenaPorAtaqueCorporal === 2
  && P.planoGolemTerraInsaciavel(5, 7).preRequisitos?.aptidoes.includes("terraInsaciavel")
  && P.planoGolemTerraInsaciavel(5, 7).alcance === "pessoal"
  && P.planoGolemTerraInsaciavel(5, 7).duracao === "continua"
  && P.planoGolemTerraInsaciavel(5, 10).segueGolemDePedra === true
  && P.planoGolemTerraInsaciavel(5, 10).tamanhoEnorme === true);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
