// R47 Frente 2 — H2 pp.42-48: Jashin Juusha (Pacto p.42, aptidoes
// pp.43-45, tecnicas pp.45-48). GAS/H1: sem revisao do bloco.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const P = await import("./module/automacao-planos.mjs");
const cfg = await import("./module/config.mjs");
const det = (id) => cfg.HIJUTSU_DETALHES.find((d) => d.id === id);
const efeitos = cfg.efeitosDeHijutsu("jashin");
const porId = Object.fromEntries(efeitos.map((e) => [e.id, e]));
const srcAutomacao = readFileSync(new URL("./module/automacao.mjs", import.meta.url), "utf8");
const srcConseq = readFileSync(new URL("./module/restritos-consequencia.mjs", import.meta.url), "utf8");

// Ja correto conferido (numero a numero).
check("Catalogo: 10 entradas + Regeneracao remetida, acoes/custos do livro (H2 pp.43-48)",
  porId.regeneracao && porId.conexaoCorpo.acao === "Completa"
  && porId.conexaoCorpo.custoChakra === 4 && porId.conexaoBoneco.custoChakra === 4
  && porId.pontosVitais.acao === "Padrão" && porId.pontosVitais.custoChakra === 0
  && porId.bastiaoInsano.acao === "Parcial" && porId.avancoOfensivo.custoChakra === 0
  && porId.usarArmasDeJashin.nivel === null && porId.imortalidade.nivel === null);
check("Planos base: armas, imortalidade, conexao alcance/absorcao, pontos, bastiao, avanco",
  P.planoUsarArmasJashin().lanca.danoArma === 1
  && P.planoUsarArmasJashin().foice.dureza === 30
  && P.planoImortalidadeJashin().vitalidadeDecapitado === -21
  && P.planoConexaoJashin(8).alcanceMetros === 26
  && P.planoConexaoJashin(8, "boneco", 5).bonecoAbsorcao === 15
  && P.planoPontosVitaisJashin().grauDanoMinimo === 2
  && P.planoBastiaoInsano().penalidadeAcertarOutroAlvo === -2
  && P.planoAvancoOfensivo().bonusGrauDano === 0.5);

// Divergencias R47 (reproduzem antes).
const pesquisa = JSON.parse(readFileSync(new URL("../pesquisa-v280-c.json", import.meta.url), "utf8"));
const pesqJashin = Object.fromEntries(pesquisa.find((i) => i.id === "jashin").efeitos.map((e) => [e.id, e]));
check("Ritual melhorado/Rapido sao do Jashinista Experiente, nao do Ritual (H2 p.45; fonte=pesquisa, gerado=todo regenerar)",
  !/Ritual melhorado/.test(pesqJashin.ritualDeConexao.descricao)
  && pesqJashin.ritualDeConexao.fonte === "H2 p. 44"
  && /Ritual melhorado/.test(pesqJashin.jashinistaExperiente.descricao)
  && /Ritual Rápido/.test(pesqJashin.jashinistaExperiente.descricao)
  && !/nenhum efeito mecânico/.test(pesqJashin.jashinistaExperiente.descricao)
  && P.planoRitualConexaoJashin().sangueResultadoDados === undefined
  && typeof P.planoJashinistaExperiente === "function"
  && P.planoJashinistaExperiente().preRequisitoOcultismo === 16
  && P.planoJashinistaExperiente().sangueResultadoDados === 13
  && P.planoJashinistaExperiente().sangueComMargemCritico13 === 12
  && P.planoJashinistaExperiente().grauDanoSangue === 3
  && P.planoJashinistaExperiente().sangramentoSangue === false
  && P.planoJashinistaExperiente().ritualRapidoAcao === "movimento"
  && P.planoJashinistaExperiente().ritualRapidoRequer === "tecnicaAcelerada"
  && P.planoJashinistaExperiente().ataqueLivreAposRitualRapido === false);
check("Descritor: sangue 13 no Jashinista (H2 p.45), nao no Ritual de Conexao",
  /"jashin:jashinistaExperiente":/.test(srcAutomacao)
  && !srcAutomacao.includes('"jashin:ritualDeConexao": ['));
check("Pacto da nao Cura + lista de aptidoes (H2 p.42)",
  typeof P.planoJashinJuusha === "function"
  && P.planoJashinJuusha().pactoNaoCura === true
  && P.planoJashinJuusha().podeIryouNinpou === false
  && P.planoJashinJuusha().aptidoesRestritas.length === 6
  && P.planoJashinJuusha().aptidoesRestritas.includes("regeneracao")
  && /Pacto da não Cura/.test(det("jashin").mecanica));
check("Container Jashin completo: pre-reqs, mecanica pp.42-48, todo honesto sem 'falta a mecanica'",
  /Ocultismo 16/.test(det("jashin").preRequisitos)
  && /Usar Armas de Jashin/.test(det("jashin").preRequisitos)
  && /Conexão-Corpo/.test(det("jashin").mecanica)
  && /Bastião Insano/.test(det("jashin").mecanica)
  && /Ritual melhorado/.test(det("jashin").mecanica)
  && !/falta a mecânica/.test(det("jashin").todo)
  && det("jashin").todo.length > 0);
check("Usar Armas completado: proficiencia, Especialista p/ todas, tipos, succao sem Ambidestria, foice (H2 pp.43-44)",
  P.planoUsarArmasJashin().proficiencia === true
  && P.planoUsarArmasJashin().especialistaTodasArmasJashin === true
  && P.planoUsarArmasJashin().lanca.tipo === "perfuracao"
  && P.planoUsarArmasJashin().lanca.succaoComAmbidestria === false
  && P.planoUsarArmasJashin().foice.tipo === "perfuracao"
  && P.planoUsarArmasJashin().foice.penalidadeCombateProximo === false
  && P.planoUsarArmasJashin().foice.puxarTeste === "forcaContraForca"
  && P.planoUsarArmasJashin().foice.ambidestriaUmaMaoSoComLanca === true);
check("Imortalidade/Combatente completados: pre-reqs nomeados, sangramento perde Vit, opcoes (H2 pp.44-45)",
  P.planoImortalidadeJashin().preRequisitoRegeneracao === true
  && P.planoImortalidadeJashin().preRequisitoDuroDeMatar === true
  && P.planoImortalidadeJashin().sangramentoPerdeVitalidade === true
  && P.planoImortalidadeJashin().decapitadoIndefesoForaCombate === true
  && P.planoCombatenteSadico().preRequisitoUsarArmasDeJashin === true
  && P.planoCombatenteSadico(2).tecnicas === 2
  && P.planoCombatenteSadico().opcoesTecnicas.includes("bastiaoInsano"));
check("Conexao completada: sustentada, sangue, circulo, decepamento, pausa, boneco quebrado (H2 pp.45-47)",
  P.planoConexaoJashin(8).duracao === "sustentada"
  && P.planoConexaoJashin(8).requerSangueVitima === true
  && P.planoConexaoJashin(8).vitimaPodeSeAfastar === true
  && P.planoConexaoJashin(8).ataqueEmSiAutomatico === true
  && P.planoConexaoJashin(8).golpeMisericordiaEmSi === false
  && P.planoConexaoJashin(8).decepamentoNaoDecepaVitima === true
  && P.planoConexaoJashin(8).sairCirculoPausa === true
  && P.planoConexaoJashin(8, "boneco", 5).bonecoQuebradoReusaMesmoAlvoCena === false
  && P.planoConexaoJashin(8, "boneco", 5).bonecoHengeAnda === false);
check("Pontos/Bastiao/Avanco completados: pre-reqs, alcance/duracao, condicoes (H2 pp.47-48)",
  P.planoPontosVitaisJashin().preRequisitoRitualDeConexao === true
  && P.planoPontosVitaisJashin().somenteEmSi === true
  && P.planoBastiaoInsano().preRequisitoCombatenteSadico === true
  && P.planoBastiaoInsano().bonusPrecisaoDefesa === false
  && P.planoBastiaoInsano().excecoesDefesa.includes("reflexos")
  && P.planoBastiaoInsano().cancelaSemCapacidadeAtacar === true
  && P.planoAvancoOfensivo().preRequisitoAmbidestria === true
  && P.planoAvancoOfensivo().defesaSucessoSemDano === true
  && P.planoAvancoOfensivo().defesaDebilitadaAte === "fimProximoTurnoUsuario");
check("Fonte exata consequencia Conexao-Corpo pp.45-46 (nao 46-47)",
  !/vinculoTipo: "corpo"[^}]*fonte: "H2 p\. 46-47"/.test(srcConseq));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
