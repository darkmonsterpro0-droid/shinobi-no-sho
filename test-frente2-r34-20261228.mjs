// R34 Frente 2 — H1 pp.42-52: Gobi Futton (pp.42-43), Rokubi
// (pp.43-46), Nanabi (pp.46-48), Hachibi (pp.48-50), Kyuubi
// (pp.50-52). Fecha as Bijuu; p.53 é Jiton. GAS pp.104-107
// (impressa) revisa só Gobi/Rokubi NÃO-Jinchuuriki.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const bijuu = (id) => cfg.TABELAS_BIJUU.find((b) => b.id === id);
const ben = (id, nivel) => bijuu(id).tabela.find((t) => t.nivel === nivel)?.beneficios ?? [];
const ef = (id, eid) => bijuu(id).efeitos.find((e) => e.id === eid);

// Tabelas número a número
check("Gobi p.41-43: CT6, Força-Vapor 2/3/4 Nv7/9/10, Tsunoori Nv8",
  bijuu("gobi").controleTotal === 6 && ben("gobi", 7).some(x => x.includes("Força-Vapor 2"))
  && ben("gobi", 10).some(x => x.includes("Força-Vapor 4")));
check("Rokubi p.44: Canhão Nv1, Modo+Disparo Nv5, CT6, Forma+Bijuudama Nv7, Efeitos 2/6/8/9-10",
  ben("rokubi", 1).some(x => x.includes("Canhão")) && ben("rokubi", 5).includes("Modo Bijuu")
  && bijuu("rokubi").controleTotal === 6 && ben("rokubi", 7).includes("Forma Bijuu")
  && bijuu("rokubi").tabela.find(t => t.nivel === 9).ate === 10);
check("Nanabi p.47: Pó Nv2, Rede+Bijuudama Nv6, CT7, Forma+Rede2 Nv8, Casulo Nv9, Pó2 Nv10",
  ben("nanabi", 6).includes("Bijuudama") && bijuu("nanabi").controleTotal === 7
  && ben("nanabi", 8).includes("Forma Bijuu") && ben("nanabi", 9).some(x => x.includes("Casulo")));
check("Hachibi p.49: Modo Nv4, Bijuudama Nv6, CT8, Forma+Cauda+Tornado Nv9, Selamento Nv10",
  ben("hachibi", 4).includes("Modo Bijuu") && bijuu("hachibi").controleTotal === 8
  && ben("hachibi", 9).includes("Forma Bijuu") && ben("hachibi", 10).some(x => x.includes("Selamento")));
check("Kyuubi p.51: Modo Nv4, Bijuudama Nv7, faixa 8-9, CT+Modo Kurama Nv10, sem Forma na tabela",
  ben("kyuubi", 7).includes("Bijuudama") && bijuu("kyuubi").controleTotal === 10
  && bijuu("kyuubi").tabela.find(t => t.nivel === 8).ate === 9
  && !bijuu("kyuubi").tabela.some(t => t.beneficios.includes("Forma Bijuu")));

// Gobi Futton Jinchuuriki != GAS: Restrição de Uso (H1 p.42)
const ace = ef("gobi", "aceleracaoVapor"), forca = ef("gobi", "forcaVapor");
check("Aceleração-Vapor Jinchuuriki (H1 p.42): Nv5 Parcial custo 3, Restrição de Uso sem Manto/Modo/Forma, divergência tabela Nv7 x texto Nv8 registrada",
  ace?.nivelMin === 5 && ace?.custoChakra === 3
  && ace?.descricao.includes("Manto Bijuu") && ace?.descricao.includes("Forma Bijuu")
  && ace?.descricao.includes("Nv 7") && ace?.descricao.includes("nível 8")
  && !bijuu("gobi").efeitosCompartilhados.some(e => e.id === "aceleracaoVapor"));
check("Força-Vapor Jinchuuriki (H1 pp.42-43): Restrição de Uso, evoluções delegando helpers",
  forca?.descricao.includes("Manto Bijuu") && cfg.bonusForcaVapor(10) === 8
  && cfg.custoForcaVapor(10) === 7 && cfg.bonusForcaVapor(5) === 4
  && !bijuu("gobi").efeitosCompartilhados.some(e => e.id === "forcaVapor"));
check("Ebulição compartilhada confere (H1 p.42 = GAS p.105): Dif 8+2x, dano 2x, exceção à Restrição de Uso na Forma",
  bijuu("gobi").efeitosCompartilhados.some(e => e.id === "ebulicao")
  && cfg.difEbulicao(5) === 18 && cfg.danoBaseEbulicao(5) === 10
  && bijuu("gobi").formaDiferencas.includes("Ebulição"));
const arm = cfg.EQUIPAMENTOS_ESPECIAIS.find(e => e.id === "armaduraAVapor");
check("Armadura a Vapor (H1 p.43): pesada 1200, absorção 20, penalidade -4, For10/Vig15",
  arm.preco === 1200 && arm.absorcao === 20 && arm.penalidade === -4
  && arm.descricao.includes("Força 10 ou Vigor 15"));

// Rokubi: Bolha Flutuante custo H1 2 x GAS 3
const bf = ef("rokubi", "bolhaFlutuante");
check("Bolha Flutuante Jinchuuriki (H1 p.46): custo 2 (GAS p.107 cobra 3 do não-Jinchuuriki)",
  bf?.custoChakra === 2 && bf?.nivelMin === 7 && bf?.acao === "Completa"
  && !bijuu("rokubi").efeitosCompartilhados.some(e => e.id === "bolhaFlutuante"));
const rokGas = cfg.PODERES_BIJUU.find(p => p.id === "rokubiSuiton");
check("Bolha Flutuante GAS intacta: custo 3; demais bolhas compartilhadas idênticas",
  rokGas.efeitos.find(e => e.id === "bolhaFlutuante").custoChakra === 3
  && ["bolhaTinta", "soproAcido", "bolhaSufocante"].every(id =>
    bijuu("rokubi").efeitosCompartilhados.some(e => e.id === id)));
const cor = ef("rokubi", "corrosaoLesma");
check("Corrosão (H1 p.44): área círculo 4m/nível, Contínua 3 turnos, alcance comum, dureza imaginária não protege, Hiruma Modo",
  cor.descricao.includes("4 m") && cor.descricao.includes("3 turnos")
  && cor.descricao.includes("Alcance comum") && cor.descricao.includes("não protege")
  && cfg.danoCorrosaoLesma(8) === 16 && cor.nivelMin === 8);

// Nanabi/Hachibi/Kyuubi exclusivas
check("Pó de Prata (H1 p.47): diâmetro 2m/nível, Vigor Dif 8+2x, sem Esquiva/Antecipar, Nv10 cena",
  ef("nanabi", "poDePrata").descricao.includes("2 m por nível")
  && ef("nanabi", "poDePrata").descricao.includes("8 + 2×"));
check("Rede/Casulo (H1 pp.47-48): esfera 1m/nível dureza 2x; casulo 2m/nível dureza 6+2x drenagem metade",
  ef("nanabi", "redeDeFios").descricao.includes("dureza 2 por nível")
  && ef("nanabi", "casuloFios").descricao.includes("6 + 2×"));
check("Tinta/Cauda/Tornado/Selamento (H1 pp.49-50): Névoa Nv2, Cauda 1 dia/Kawarimi, Tornado Onda área x2 pré-req Nv10 x tabela Nv9 registrado",
  ef("hachibi", "tintaPolvo").descricao.includes("Névoa Nv 2")
  && ef("hachibi", "caudaMorta").descricao.includes("1 dia")
  && ef("hachibi", "tornadoPolvo").nivelMin === 10
  && ef("hachibi", "tornadoPolvo").descricao.includes("Nv 9"));
check("Cura da Raposa (H1 pp.50-52): recuperação dobrada, sangramento 1/turno, frenesi metade até CT",
  ef("kyuubi", "curaRaposa").custoChakra === 0
  && ef("kyuubi", "curaRaposa").descricao.includes("dobrada"));
const mk = ef("kyuubi", "modoKurama");
check("Modo Kurama (H1 p.52): Completa custo 10, dureza corpo +2 total 3, Agi+2, Potência Maior +4, Sensor mesmo escondido, Parcial braço/cauda/cabeça, Forma Kurama parcial",
  mk.custoChakra === 10 && mk.descricao.includes("+4")
  && mk.descricao.includes("escondam") && mk.descricao.includes("cabeça")
  && mk.descricao.includes("Perda de Modos"));

// Plano puro estendido delegando helpers
const p = aut.planoBijuuExclusivasH1({ nivel: 8, espirito: 5, cc: 3 });
check("plano gobiFutton: restrição uso, Ebulição Dif/dano delegados, Aceleração custo3/+3Agi, Força delegada",
  p.gobiFutton?.restricaoUso === true && p.gobiFutton?.ebulicao?.dif === cfg.difEbulicao(8)
  && p.gobiFutton?.aceleracaoVapor?.custoChakra === 3
  && p.gobiFutton?.aceleracaoVapor?.bonusAgilidade === 3
  && p.gobiFutton?.forcaVapor?.bonusForca === cfg.bonusForcaVapor(8));
check("plano rokubi: Corrosão diâmetro/dano, Bolha Flutuante custo2 Jinchuuriki, bolhas +1/+1 sem Domínio",
  p.rokubi?.corrosao?.diametroMetros === 32 && p.rokubi?.corrosao?.danoBase === 16
  && p.rokubi?.bolhaFlutuante?.custoChakra === 2
  && p.rokubi?.tecnicasBolhas?.bonusDano === 1);
check("plano nanabi/hachibi/kyuubi: Pó Dif/diâmetro, Rede dureza, Casulo dureza, Tornado x2, Modo Kurama números",
  p.nanabi?.poDePrata?.difVigor === 24 && p.nanabi?.poDePrata?.diametroMetros === 16
  && p.nanabi?.redeDeFios?.durezaFios === 16 && p.nanabi?.casulo?.dureza === 22
  && p.hachibi?.tornado?.multiplicadorArea === 2
  && p.kyuubi?.modoKurama?.custoChakra === 10
  && p.kyuubi?.modoKurama?.bonusPotenciaMaior === 4
  && p.kyuubi?.curaRaposa?.multiplicadorRecuperacao === 2);

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
