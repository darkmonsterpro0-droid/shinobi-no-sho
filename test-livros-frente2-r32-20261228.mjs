// R32 Frente 2 — H1 pp.21-29: corpo dos Espelhos Demoníacos
// (p.21) + Jinchuuriki geral (pp.22-24), Modos (pp.24-25),
// Transformação Parcial/Chakra Bijuu/Potência (pp.25-26) e
// técnicas gerais Onda/Braço/Disparo/Bijuudama (pp.26-29).
// Parou antes da tabela do Ichibi (p.30). Guia Avançado não
// revisa o bloco (só menciona Jinchuuriki em listas).
// Leitura de colunas p.25: o topo da coluna direita (+2 nas
// técnicas, Técnica Poderosa, cilindro +10m, remanescente grau
// 2, Restrição c/ exceção da Bijuu, Potência da Besta Maior) é
// continuação da FORMA Bijuu (coluna esquerda), não do Modo.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const planos = await import("./module/automacao-planos.mjs");
const lb = await import("./module/lb-onda2.mjs");
const { EFEITOS_CLA } = await import("./module/efeitos-hijutsu.mjs");

// --- Espelhos Demoníacos (H1 pp.20-21): já correto + plano ---
const esp = (EFEITOS_CLA.yuki ?? []).find((e) => e.id === "espelhosDemonicos");
check("Catálogo Espelhos: Nv6 Padrão 3/turno fonte H1 p.20-21, 21 espelhos, reflexo 4-",
  esp.nivel === 6 && esp.acao === "Padrão" && esp.custoChakra === 3
  && esp.fonte === "H1 p. 20-21" && esp.descricao.includes("21 espelhos")
  && esp.descricao.includes("4 ou menos"));
const pe = planos.planoEspelhosDemonicos(6, 6);
const pe8 = planos.planoEspelhosDemonicos(8, 8, true);
check("Plano Espelhos: diâmetro 1m/nível do poder, absorção 8/nível usado, dureza 0->2 Nv8, custo 3->4",
  pe.diametroMetros === 6 && pe.absorcao === 48 && pe.dureza === 0
  && pe.custoChakraTurno === 3 && pe8.dureza === 2 && pe8.custoChakraTurno === 4);
check("Plano Espelhos completo p.21: entrar livre, mover movimento (parcial Nv8), reconstruir movimento, espelho único livre, finta Canhão (+Flechas Nv8)",
  pe.entrarEspelho === "Livre" && pe.moverEntreEspelhos === "Movimento"
  && pe8.moverEntreEspelhos === "Parcial" && pe.reconstruir === "Movimento"
  && pe.espelhoUnico === "Livre" && pe.fintaAcelerada.includes("canhao")
  && !pe.fintaAcelerada.includes("flechas") && pe8.fintaAcelerada.includes("flechas"));
check("Plano Espelhos p.21: fuga gera oportuno (exceto espelho quebrado/Super Acelerado), reflexo não vaza excedente, Kagura/Visão Chakra distinguem",
  pe.fugaGeraOportuno === true && pe.fugaSemOportuno.includes("espelhoDestruido")
  && pe.fugaSemOportuno.includes("superAcelerado")
  && pe.reflexoSemExcedente === true
  && pe.distingueReflexo.includes("kaguraShingan"));

// --- Jinchuuriki geral (H1 pp.22-24) ---
const pj = (ctx) => aut.planoJinchuurikiH1(ctx);
check("Sequência: Presença livre, subir exige anterior (parcial), voltar livre",
  pj({ nivel: 5, modoAtual: "presenca", modoDestino: "modo" }).sequenciaOk === false
  && pj({ nivel: 5, modoAtual: "manto", modoDestino: "modo" }).sequenciaOk === true
  && pj({ nivel: 5, modoAtual: "forma", modoDestino: "presenca" }).sequenciaOk === true);
check("Duração Segura 1+nível; dano Vit = nível Manto/Modo, dobro após; Presença 0 antes e DOBRO após (p.23); Forma 0; CT 0",
  pj({ nivel: 5, modoAtual: "manto", turnosNoModo: 6 }).danoVitalidadeTurno === 5
  && pj({ nivel: 5, modoAtual: "manto", turnosNoModo: 7 }).danoVitalidadeTurno === 10
  && pj({ nivel: 5, modoAtual: "presenca", turnosNoModo: 6 }).danoVitalidadeTurno === 0
  && pj({ nivel: 5, modoAtual: "presenca", turnosNoModo: 7 }).danoVitalidadeTurno === 10
  && pj({ nivel: 5, modoAtual: "forma", turnosNoModo: 9 }).danoVitalidadeTurno === 0
  && pj({ nivel: 5, modoAtual: "modo", turnosNoModo: 9, controleTotal: true }).danoVitalidadeTurno === 0);
check("Controle Total: custo único = nível total; sem pagar técnica com Vitalidade (plano custo)",
  pj({ nivel: 7, modoAtual: "modo", controleTotal: true }).custoControleTotal === 7
  && lb.custoTecnicaJinchuurikiLB({ custo: 5, pagarVitalidade: true, controleTotal: true }).ok === false
  && lb.custoTecnicaJinchuurikiLB({ custo: 5, pagarVitalidade: true }).vitalidade === 5);
check("Teste de Domínio no plano: 2 dados Dif 9, +1 Dif/turno por 3 turnos, 2 falhas perde consciência",
  pj({ nivel: 5 }).testeDominio?.dados === 2
  && pj({ nivel: 5 }).testeDominio?.dificuldade === 9
  && pj({ nivel: 5 }).testeDominio?.turnosSeguintes === 3
  && pj({ nivel: 5 }).testeDominio?.falhasParaPerder === 2);
check("Bijuu solta p.23: NC20, Jinchuuriki 10 Forma permanente, Vit/Chakra infinitos",
  aut.planoBijuuSolta("ichibi").nc === 20
  && aut.planoBijuuSolta("kyuubi").caudas === 9
  && aut.planoBijuuSolta("forjado") === null);

// --- Modos (H1 pp.24-25): plano puro delegando helpers ---
check("Bônus Força Manto por cauda (p.24): Nv2 +1, 3-5 +3, 6 +4, 7 +5, 8 +6, 9 +7, 10 +8",
  [2,3,4,5,6,7,8,9,10].map((n) => cfg.bonusForcaMantoBijuu(n)).join(",") === "1,3,3,3,4,5,6,7,8");
const pm = planos.planoModosBijuu?.(6, "manto");
const pmodo = planos.planoModosBijuu?.(6, "modo");
const pforma = planos.planoModosBijuu?.(8, "forma");
const ppres = planos.planoModosBijuu?.(2, "presenca");
check("Plano Modos: Presença For+1 letal; Manto dureza1 acelerado bloqueia projétil; Modo Agi+2 dureza2 sem selos; Forma dureza3 perde Agi/acelerado, sem Braço, Imenso Nv8",
  ppres?.bonusForca === 1 && ppres?.desarmadoLetal === true
  && pm?.durezaCorpo === 1 && pm?.acelerado === true && pm?.bloqueiaProjetil === true
  && pmodo?.bonusAgilidade === 2 && pmodo?.durezaCorpo === 2 && pmodo?.podeSelos === false
  && pforma?.durezaCorpo === 3 && pforma?.bonusAgilidade === 0
  && pforma?.acelerado === false && pforma?.podeBracoChakra === false
  && pforma?.tamanho === "Imenso"
  && planos.planoModosBijuu(6, "forma").tamanho === "Enorme"
  && planos.planoModosBijuu(10, "forma").tamanho === "Colossal");
check("Plano Modos: +2 técnicas/Técnica Poderosa/Potência Maior são da FORMA (p.25 col. direita), não do Modo",
  pmodo?.bonusDanoTecnicas === 0 && pforma?.bonusDanoTecnicas === 2
  && pforma?.tecnicaPoderosa === true && pmodo?.tecnicaPoderosa === false
  && pmodo?.potenciaMaior === false && pforma?.potenciaMaior === true);
check("Cilindro Bijuudama: 5m base, +10m só na Forma = 15m (p.25); esfera 6m/nível",
  lb.areaBijuudamaLB({ nivel: 7, cilindro: true, modoAtual: "modo" }) === 5
  && lb.areaBijuudamaLB({ nivel: 7, cilindro: true, modoAtual: "forma" }) === 15
  && lb.areaBijuudamaLB({ nivel: 7, cilindro: false }) === 42);
const mec = cfg.HIJUTSU_DETALHES.find((p) => p.id === "jinchuuriki");
check("Texto mecânica Jinchuuriki atribui +2/Potência Maior à Forma (p.25), não ao Modo",
  !!mec && mec.mecanica.includes("Forma Bijuu (H1 p. 25)")
  && mec.mecanica.split("Forma Bijuu (H1 p. 25)")[1].includes("+2 de dano")
  && !mec.mecanica.split("Modo Bijuu (H1 p. 25)")[1].split("Forma Bijuu")[0].includes("+2 de dano"));

// --- Chakra Bijuu / Potência (p.26) + técnicas (pp.26-29) ---
check("Potência: dano arma 1 (4->2, 5->3, 6+->4); Esp/2 p/ cima no executor (helper só arma)",
  cfg.danoArmaPotenciaBesta(2) === 1 && cfg.danoArmaPotenciaBesta(4) === 2
  && cfg.danoArmaPotenciaBesta(5) === 3 && cfg.danoArmaPotenciaBesta(10) === 4);
const pt = planos.planoTecnicasJinchuuriki?.(7, "forma");
const ptModo = planos.planoTecnicasJinchuuriki?.(7, "modo");
check("Plano Técnicas Nv7 Forma: Onda dano 2x+2 Dif 7+2x área 2x; Disparo 2x+2 alcance 15+6x; Bijuudama 3x+2 custo ceil(3x/2) DifAgi 9+2x zona 5m",
  pt?.onda.danoBase === 16 && pt?.onda.difVigor === 21 && pt?.onda.diametroMetros === 14
  && pt?.disparo.danoBase === 16 && pt?.disparo.alcanceMetros === 57
  && pt?.bijuudama.danoBase === 23 && pt?.bijuudama.custo === 11
  && pt?.bijuudama.difAgilidade === 23 && pt?.bijuudama.zonaMinimaMetros === 5);
check("Plano Técnicas no Modo: sem +2 (só Forma); pré-reqs gerais Onda3/Manto, Braço4/Manto, Disparo5/Modo, Bijuudama7/Modo",
  ptModo?.onda.danoBase === 14 && ptModo?.bijuudama.danoBase === 21
  && pt?.onda.nivelMin === 3 && pt?.braco.nivelMin === 4
  && pt?.disparo.nivelMin === 5 && pt?.bijuudama.nivelMin === 7);
check("Plano Braço p.27-28: alcance 10+4x, dureza 3x, precisão testes 2x, apertar fixo 2x, Número custo dobro até nível braços, Tamanho +2 Enorme",
  pt?.braco.alcanceMetros === 38 && pt?.braco.dureza === 21
  && pt?.braco.precisaoTestes === 14 && pt?.braco.apertarDanoFixo === 14
  && pt?.braco.aumentoNumeroCusto === 14 && pt?.braco.aumentoNumeroMax === 7
  && pt?.braco.aumentoTamanhoCustoExtra === 2);
check("Plano Disparo rajada p.28: completa, +3 custo, novo teste a cada 2 níveis, +2 dano/sucesso; Onda Nv8 derruba",
  pt?.disparo.rajadaCustoExtra === 3 && pt?.disparo.rajadaTestesExtras === 3
  && pt?.disparo.rajadaDanoPorSucesso === 2
  && planos.planoTecnicasJinchuuriki(8, "manto").onda.derruba === true
  && planos.planoTecnicasJinchuuriki(7, "manto").onda.derruba === false);
check("Transformação Parcial p.25: Presença, livre, 5m, custo ceil(nível/2) só chakra, sem Perseguir/Puxar/Número/Tamanho",
  lb.planoTransformacaoParcialLB({ nivel: 7, modoAtual: "presenca", formaDisponivel: true }).custoChakra === 4
  && lb.planoTransformacaoParcialLB({ nivel: 7, modoAtual: "manto", formaDisponivel: true }).ok === false);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
