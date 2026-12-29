// R42 Frente 2 — H2 pp.18-22: Bakuton (Cap. II) completo +
// Buki Senmon p.22 (intro + Usar Arma: Arsenal). Guia nao revisa.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const P = await import("./module/automacao-planos.mjs");
const cfg = await import("./module/config.mjs");
const det = (id) => cfg.HIJUTSU_DETALHES.find((d) => d.id === id);

// Ja correto conferido (numero a numero).
check("Explosao Aberta/Controlada: dano/Dif/area/custo com 1/2 Esp p/ cima (H2 p.21, LB p.27)",
  P.planoJiraikenExplosao(5, 7).dano === 11
  && P.planoJiraikenExplosao(5, 7).dif === 18
  && P.planoJiraikenExplosao(5, 7).areaMetros === 7
  && P.planoJiraikenExplosao(5, 7).custoChakra === 5);
check("Bakushou dureza nivel+1/2 Esp cima; Enmaku diametro/altura/duracao/custo (H2 p.20-21)",
  P.planoBakushou(4, 7).dureza === 8
  && P.planoEnmaku(2, 6).diametro === 48
  && P.planoEnmaku(2, 6).altura === 6
  && P.planoEnmaku(2, 6).duracaoTurnos === 2
  && P.planoEnmaku(2, 6).custoChakra === 2);
check("Demolicao 2 (Bakuton 7: 3); corpo so Nv2 comprado c/ Bakuton 8 (H2 p.19)",
  P.planoDemolicao(5).ignoraDureza === 2
  && P.planoDemolicao(7).ignoraDureza === 3
  && P.planoDemolicao(8, 1).ignoraDurezaCorpo === false
  && P.planoDemolicao(8, 2).ignoraDurezaCorpo === true);
check("Custo-formula Bakuton = nivel do Poder nas 5 tecnicas (H2 pp.19-21)",
  ["jiraiken", "enmaku", "bakushou", "jiraikenExplosaoAberta",
    "jiraikenExplosaoControlada"]
    .every((id) => cfg.CUSTO_FORMULA_EFEITO_RESTRITO[id] === "nivelPoder"));
check("Usar Arma: Arsenal zera penalidade de proficiencia marcial (H2 p.22)",
  cfg.penalidadeUsarArma("Katana", [], false, ["usarArmaArsenal"]) === 0
  && cfg.penalidadeUsarArma("Katana", [], false, []) === -3);

// Divergencias R42 (reproduzem antes).
check("BUG Jiraiken: 1/2 Esp e metade do dano p/ cima, sem fracao (H2 pp.19-20, LB p.27)",
  P.planoJiraiken(1, 5).dano === 6
  && P.planoJiraiken(1, 5).danoArea === 3
  && P.planoJiraiken(2, 5, { semCusto: true }).dano === 4
  && P.planoJiraiken(4, 5, { danoIntegralArea: true }).danoArea === 9);
check("Container Bakuton completo: Esp 3, nao-Ninpou, Doton/Raiton gratis 1 + Canhao pelo nivel Bakuton, restricao, fonte 18-22 (H2 pp.18-19)",
  /Espírito 3/.test(det("bakuton").preRequisitos)
  && /não segue.*Ninpou|não segue as regras do poder Ninpou/i.test(det("bakuton").mecanica)
  && /Doton e Raiton/.test(det("bakuton").mecanica)
  && /Canhão/.test(det("bakuton").mecanica)
  && det("bakuton").fonte === "H2 p. 18–22"
  && cfg.RESTRICOES_ELEMENTO.bakuton.fonte === "H2 p. 19"
  && cfg.RESTRICOES_ELEMENTO.bakuton.permitidos.join() === "doton,raiton");
check("planoBakutonH2: tecnicas por nivel 1/2/4/5/6 + Demolicao restrita (H2 pp.18-21)",
  P.planoBakutonH2?.().preRequisitos?.espirito === 3
  && P.planoBakutonH2().segueNinpou === false
  && P.planoBakutonH2().tecnicasPorNivel[1] === "jiraiken"
  && P.planoBakutonH2().tecnicasPorNivel[2] === "enmaku"
  && P.planoBakutonH2().tecnicasPorNivel[4] === "bakushou"
  && P.planoBakutonH2().tecnicasPorNivel[5] === "jiraikenExplosaoAberta"
  && P.planoBakutonH2().tecnicasPorNivel[6] === "jiraikenExplosaoControlada"
  && P.planoBakutonH2().dotonRaitonGratisNivel === 1
  && P.planoBakutonH2().canhaoDotonRaitonNivelParametro === "bakuton"
  && P.planoBakutonH2().elementosPermitidos.join() === "bakuton,doton,raiton");
check("Demolicao completa: excecao Bakuton opcional, Nv2 libera outras aptidoes de tecnica (H2 p.19)",
  P.planoDemolicao(8, 2).excecaoDurezaBakutonOpcional === true
  && P.planoDemolicao(8, 2).outrasAptidoesTecnica === true
  && P.planoDemolicao(5, 1).outrasAptidoesTecnica === false
  && P.planoDemolicao(5, 1).alvos.join() === "objeto,barreira,durezaImaginaria");
check("Jiraiken completo: padrao/toque/instantanea, sem penalidade proximo, usuario imune, manobras c/ nuances, so Demolicao (H2 pp.19-20)",
  P.planoJiraiken(1, 6).acao === "padrao"
  && P.planoJiraiken(1, 6).alcance === "toque"
  && P.planoJiraiken(1, 6).penalidadeCombateProximo === false
  && P.planoJiraiken(1, 6).usuarioAfetado === false
  && P.planoJiraiken(1, 6).manobrasPermitidas.length === 7
  && P.planoJiraiken(1, 6).chuteInversoFintaSoAlvoDireto === true
  && P.planoJiraiken(1, 6).arremessarSoComDerrubarAgressivo === true
  && P.planoJiraiken(2, 6, { semCusto: true }).acumulaBeneficios === false
  && P.planoJiraiken(1, 6, { semCusto: true }).custoChakra === 1);
check("Enmaku completo: Nevoa 2 (5 se usado>=5), sem desvantagem elemental, pre Lutar as Cegas/sensor, padrao/1m/ambiente (H2 p.20)",
  P.planoEnmaku(2, 6).nivelNevoa === 2
  && P.planoEnmaku(5, 6).nivelNevoa === 5
  && P.planoEnmaku(2, 6).desvantagemElemental === false
  && P.planoEnmaku(2, 6).preRequisito === "lutarAsCegasOuSensor"
  && P.planoEnmaku(2, 6).acao === "padrao"
  && P.planoEnmaku(2, 6).alcanceMetros === 1);
check("Bakushou completo: Defender c/ Tecnica CC+Maestria/Especialista, parcial, redirecionar movimento c/ dano<=dureza e dano/grau originais (H2 pp.20-21)",
  P.planoBakushouUso(4, 6, 7).podeRedirecionar === true
  && P.planoBakushouUso(4, 6, 8).podeRedirecionar === false
  && P.planoBakushouUso(4, 6).manobra === "defenderComTecnica"
  && P.planoBakushouUso(4, 6).testeDefesa === "ccComBakuton"
  && P.planoBakushouUso(4, 6).incluiMaestriaEspecialista === true
  && P.planoBakushouUso(4, 6).danoGrauRebatido === "original"
  && P.planoBakushouUso(4, 6).dissipaAposUso === true);
check("Explosao Aberta: como Onda Explosiva, ataque CC, Nv8 vira Onda 8 se usado>=8 (H2 p.21)",
  P.planoJiraikenExplosaoAberta?.(5, 6).comoEfeito === "ondaExplosiva"
  && P.planoJiraikenExplosaoAberta(5, 6).ataque === "cc"
  && P.planoJiraikenExplosaoAberta(5, 6).nivelOndaExplosiva === 5
  && P.planoJiraikenExplosaoAberta(8, 6).nivelOndaExplosiva === 8
  && P.planoJiraikenExplosaoAberta(5, 6).aptidoesTecnicaSoDemolicao === true);
check("Explosao Controlada: Sopro/Missil evoluem c/ Bakuton, CC contra todos, sem proximo/concentracao, so Demolicao (H2 pp.21-22)",
  P.planoJiraikenExplosaoControlada?.(7, 6).efeitosLiberados.join() === "soproDestrutivo,missil"
  && P.planoJiraikenExplosaoControlada(7, 6).nivelEfeitos === 7
  && P.planoJiraikenExplosaoControlada(7, 6).ataque === "ccContraTodosNaArea"
  && P.planoJiraikenExplosaoControlada(7, 6).penalidadeCombateProximo === false
  && P.planoJiraikenExplosaoControlada(7, 6).testeConcentracao === false
  && P.planoJiraikenExplosaoControlada(7, 6).areaForma === "coneOuLinha");
check("Usar Arma: Arsenal completo: Des 8, todas marciais, pre atributo ainda exigido, Especialista/Dano Extra/Critico p/ todas armas (H2 p.22)",
  P.planoUsarArmaArsenal?.().preRequisitos?.destreza === 8
  && P.planoUsarArmaArsenal().proficienciaTodasArmasMarciais === true
  && P.planoUsarArmaArsenal().preRequisitoAtributoArmaAindaExigido === true
  && P.planoUsarArmaArsenal().beneficiosTodasArmas.join()
    === "especialista,danoExtra,criticoAprimorado"
  && /Especialista/.test(det("bukiSenmon").mecanica)
  && /Usar Arma: Arsenal/.test(det("bukiSenmon").mecanica));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
