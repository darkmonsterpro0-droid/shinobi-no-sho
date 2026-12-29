// R41 Frente 2 — H2 Cap. I Clas pp.7-18 (Shimura/Baku/Juinjutsu,
// Uchiha Izanagi/Izanami, Uzumaki Regeneracao de Vigor,
// Hoshigakure/Kujaku Myoho) + Lariat Nv8 passo/teto (H1 p.63).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const aut = await import("./module/automacao.mjs");
const planos = await import("./module/automacao-planos.mjs");

// Ja correto conferido (numero a numero).
check("Zekka/Jigo/Ura contas: paralisia 1min, remocao 1h/Fuuin8/Dif30; libertar 9+2nv-turno, procurar 9+Prest; esfera 15+3Esp, sair 8+2nv, -2, Ocult25, custo20, ritual1h",
  planos.planoZekkaKonzetsu().difOcultismoRemocao === 30
  && planos.planoJigoJubaku(7, 2, 6).difLibertar === 21
  && planos.planoJigoJubaku(7, 2, 6).difProcurar === 15
  && planos.planoUraShiso(10, 9).esferaMetros === 45
  && planos.planoUraShiso(10, 9).difSair === 26);
check("Izanagi/Izanami/Regeneracao contas: usos piso metade maior, 10 so 1o; Dif 11+Int -1/24h; mordida 3 fixo, custo metade Esp, cura Vit=Esp/Chakra metade, manutencao quarto sem dano",
  aut.planoIzanagi(9, 14).usosPorCena === 7
  && aut.planoIzanagi(9, 14).custoChakraDemaisUsos === 0
  && aut.difIzanami(14, 3) === 22
  && aut.planoRegeneracaoVigor(9).danoFixo === 3
  && aut.planoRegeneracaoVigor(9).custoChakra === 5
  && aut.planoRegeneracaoVigor(9, { manutencao: true }).custoChakra === 3
  && aut.planoRegeneracaoVigor(9, { manutencao: true }).danoFixo === 0);
check("Kujaku contas: alcance 10+2Esp, tamanho 2/Esp, +1 dano, 10 PS, 1PS/efeito, zerar -1 Vigor/-3 Vit; Voo +10m/custo4/+4 2o alvo; Cura nv+metade Med cima +1+1, 2PS, chakra=nv; Saimin Dif 8+nv+metade Int, 1PS+3; Sacrificio +1/+2 Nv8 e +1 Dif; Genei 0/2 turnos/-10 turno",
  planos.planoKujakuMyoho(10).alcanceMetros === 30
  && planos.planoKujakuVoo(10).custoChakraSegundoAlvoNv7 === 4
  && planos.planoKujakuCura(5, 9, { perito: true, inata: true }).vitalidadePorRodada === 12
  && planos.planoKujakuSaimin(5, 9).difResistencia === 18
  && planos.planoKujakuSacrificio(8).danoBaseExtra === 2
  && planos.planoKujakuGenei().chakraPerdidoPorTurno === 10);
check("Akumu executor: custo metade Esp cima +4, cone 10+maior(Esp,Int), Dif 8+Esp, caido 1 turno",
  (() => { const t = aut.planoTecnicasEspecie("baku", { nc: 12, espirito: 9, inteligencia: 12 })
    .tecnicas.find((x) => x.id === "akumuNoKyuin");
    return t.custoChakra === 9 && t.consequencia.coneMetros === 22
      && t.consequencia.difResistencia === 17; })());

// Divergencias R41 (reproduzem antes da correcao).
check("Elemento Natural Fuuton H2 p.8: +2 ADICIONAL sobre o que ja ignora (Afiar 1->3, base0->2, base3->5); excecao Jinchuuriki nao soma",
  aut.ignoraDurezaElementoNaturalFuuton(1) === 3
  && aut.ignoraDurezaElementoNaturalFuuton(0) === 2
  && aut.ignoraDurezaElementoNaturalFuuton(3) === 5
  && aut.ignoraDurezaElementoNaturalFuuton(1, { jinchuuriki: true }) === 1);
check("Lariat Nv8 H1 p.63: plano expoe passo 5m e teto +3 sem cunhar soma com +1 base (null = nao consta)",
  (() => { const l = aut.planoNintaijutsuH1({ nivel: 8, forca: 10 }).efeitos.lariat;
    return l.passoBonusEvolucaoNv8Metros === 5
      && l.tetoBonusEvolucaoNv8 === 3
      && l.somaBonusEvolucaoComBase === null
      && l.bonusEvolucaoNv8 === null; })());
check("Shimura pp.7-8 plano: opcoes 1/2, Tensai so Fuuinjutsu/Fuuton versateis sem Hibon, Baku comum na 2a, selos nas duas, Elemento Natural pre Esp1/Fuuton1 e vedacao outros elementais",
  (() => { const p = planos.planoClaShimuraH2?.();
    return p?.opcoes?.length === 2
      && p.opcoes[1].versateisPermitidos.join() === "fuuinjutsu,fuuton"
      && p.opcoes[1].hibonNinpon === false
      && p.opcoes[1].kuchiyoseBakuComum === true
      && p.selosExclusivosAmbasOpcoes === true
      && p.elementoNaturalFuuton.preRequisitos.espirito === 1
      && p.elementoNaturalFuuton.outrosPoderesElementais === false; })());
check("Akumu H2 p.9 completo: Kuchiyose6, NC12+, invocador excecao, refaz fim turno Baku, Fuuton/Katon mesmo sentido grau min 2, nevoa dureza imaginaria dano=Esp fim turno",
  (() => { const t = aut.planoTecnicasEspecie("baku", { nc: 12, espirito: 9, inteligencia: 12 })
    .tecnicas.find((x) => x.id === "akumuNoKyuin"); const c = t.consequencia;
    return c.preRequisitoKuchiyoseBaku === 6 && c.ncMinimo === 12
      && c.invocadorExcecao === true && c.refazTesteFimTurnoBaku === true
      && c.grauMinimoFuutonKatonMesmoSentido === 2
      && c.danoDurezaImaginariaNevoaFimTurno === 9; })());
check("Selos Shimura planos completos: Zekka pre Fuuin5/Ocult10, completa/toque/permanente-ate-morte, custo5, fora combate/voluntario; Jigo pre 7/14, padrao/toque/sustentada, custo7, disputado+CC, ativar livre, Juuken automatico; Ura pre 9/18 (nivel7), esfera, permanente, doujutsu destruido, selar Bijuu, sem deslocar falha auto",
  (() => { const z = planos.planoZekkaKonzetsu(), j = planos.planoJigoJubaku(7),
      u = planos.planoUraShiso(10, 9);
    return z.preRequisitos.fuuinjutsu === 5 && z.custoChakra === 5
      && z.emCombate === false && z.soVoluntario === true
      && j.preRequisitos.ocultismo === 14 && j.custoChakra === 7
      && j.ativarAcao === "livre" && j.saidaAutomaticaJuuken === true
      && u.preRequisitos.fuuinjutsu === 9 && u.nivel === 7
      && u.doujutsuSeladoDestruido === true && u.selarBijuu === true
      && u.semDeslocamentoFalhaAutomatica === true; })());
check("Izanagi/Izanami planos completos: pre Sandan/Int14/PdM, usos nao misturam Falsa Morte, selamento ofuscado-1/Mangekyou/Susanoo/cego, transplante corpo sem condicao, cura transplante/Hashirama; Izanami padrao x2 turnos seguidos, paralisado, ataque a vida cancela, tendencia 1 nivel",
  (() => { const a = aut.planoIzanagi(9, 14), b = aut.planoIzanami(14);
    return a.preRequisitos.inteligencia === 14 && a.misturaUsosFalsaMorte === false
      && a.selamento.ofuscadoPermanente === -1
      && a.selamento.perdeSusanoo === true
      && a.olhosTransplantadosCorpoSemCondicao === true
      && b.acoesPadrao === 2 && b.turnosSeguidos === true
      && b.vitimaParalisada === true && b.ataqueContraVidaCancela === true
      && b.mudancaTendenciaNiveis === 1; })());
check("Regeneracao Vigor plano completo: pre Vigor1/Esp3, aliado adjacente 1m padrao, forcado via Agarrar, chakra negativo permitido, marcas permanentes",
  (() => { const p = aut.planoRegeneracaoVigor(9);
    return p.preRequisitos.vigor === 1 && p.preRequisitos.espirito === 3
      && p.adjacentMetros === 1 && p.forcadoViaAgarrar === true
      && p.chakraNegativoPermitido === true && p.marcasPermanentes === true; })());
check("Kujaku plano completo: pre Chakra Expandido/Vigor1, versao Ninpou, efeitos permitidos c/ niveis (Canhao1..Meteoros Katon9), PS recupera sono completo ate 9, fatigado/exausto 2x dia, cura Iryou7+abstinencia",
  (() => { const p = planos.planoKujakuMyoho(10);
    return p.preRequisitos.vigor === 1 && p.versaoNinpou === true
      && p.efeitosPermitidos.canhao === 1 && p.efeitosPermitidos.meteoros === 9
      && p.efeitosPermitidos.algemar === 6
      && p.saude.recuperaSonoCompletoAte === 9
      && p.saude.condicaoAoZerar === "fatigado"
      && p.saude.condicaoDuasVezesDia === "exausto"
      && p.saude.curaPermanenteIryouMinimo === 7; })());
check("Kujaku aptidoes/tecnicas completas: Voo nv4/sustentada/Alado/Nv7 toque 2o alvo; Cura pre Ninja Medico/Kujaku5 padrao+concentracao; Saimin pre Int4/Kujaku1, Int10 capanga Controlar Mente, Ilusao Profunda, livre p/ trocar; Sacrificio pre Kujaku5; Genei pre Kujaku10, morrendo, intocavel/genjutsu, chakra completo, afetado via chakra",
  (() => { const v = planos.planoKujakuVoo(10), c = planos.planoKujakuCura(5, 9),
      s = planos.planoKujakuSaimin(5, 10), f = planos.planoKujakuSacrificio(5),
      g = planos.planoKujakuGenei();
    return v.nivel === 4 && v.condicao === "alado" && v.evolucaoNivel === 7
      && c.preRequisitos.kujakuMyoho === 5 && c.acao === "padrao"
      && s.preRequisitos.inteligencia === 4
      && s.controlarMenteCapangaInteligencia === 10
      && s.ilusaoProfunda === true
      && f.preRequisitoKujakuMyoho === 5
      && g.preRequisitoKujakuMyoho === 10 && g.soMorrendo === true
      && g.imuneGenjutsu === true && g.chakraCompleto === true; })());

console.log(`frente2-r41: ${ok}/${total}`);
if (ok !== total) process.exit(1);
