// R16 Frente 2 — LB Sarutobi pp.173-174 + Senju pp.174-180.
// Reproduz antes: Vontade 1/5 p/ baixo, dano Mokuton +1 ausente
// (Selar sem dano, Daijurin/Shin sem +1; Shin dano comum inventado
// no lugar de Flechas), Aikagi criando arma, Mokujoheki expirando,
// Maximizar sem consumidor no resolver, custo Senjutsu do Shin
// debitado como chakra comum, notas/catálogo incompletos.
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const auto = await import("./module/automacao.mjs");
const planos = await import("./module/automacao-planos.mjs");
const R = await import("./module/restritos-consequencia.mjs");
const CFG = await import("./module/config.mjs");
const ctx = { nivelUsado: 6, comprado: 8, espirito: 10, inteligencia: 10,
  vitalidade: 51, quantidadeAlvos: 1 };
const P = (e, c = ctx) => R.planoConsequenciaRestrito("senju", e, c);
const B = (e, c = ctx) => R.planoBuffRestrito("senju", e, c);
const senju = Object.fromEntries(CFG.efeitosDeCla("senju").map((e) => [e.id, e]));

// Sarutobi / Vontade do Fogo (LB pp.173-174; divisão p/ cima p.27)
const vontade = auto.planoPassivasH1H2(
  { items: [{ type: "hijutsu", system: { hijutsuId: "tensai",
    efeitosEscolhidos: ["vontadeDoFogo"] } }] },
  { cloneKageBunshin: true, vitalidadeMax: 51 });
check("Vontade: Vit clone ceil(51/5)=11 (LB p.174+p.27)",
  vontade.totais.vitalidadeClone === 11);
check("Vontade: 2 Kage verdadeiros, nenhum outro clone (LB p.174)",
  auto.planoClone({ tipo: "kage", quantidade: 2, verdadeiro: true,
    vontadeDoFogo: true, chakra: 20, vitalidade: 30 }).ok === true
  && auto.planoClone({ tipo: "generico", quantidade: 1,
    vontadeDoFogo: true, chakra: 20, vitalidade: 30 }).ok === false
  && auto.planoClone({ tipo: "kage", quantidade: 3, verdadeiro: true,
    vontadeDoFogo: true, chakra: 20, vitalidade: 30 }).ok === false);
check("Sarutobi: Vontade no container, Macaco exclusivo (LB p.173)",
  CFG.efeitosDeCla("sarutobi").some((e) => e.id === "vontadeDoFogo")
  && CFG.especiePorId?.("macaco")?.exclusiva === "Sarutobi");

// Maximizar (LB p.175): Potencializar todos os benefícios no poder escolhido
const meta = auto.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "dano" }],
  { custo: 6, poderId: "mokuton", efeitoId: "raio", dano: 12,
    temArea: true, temAlcanceDistancia: true,
    maximizarPoder: "mokuton" });
check("Maximizar Mokuton: dano+1, área x2, alcance x2 (LB p.175)",
  meta.danoBaseDelta === 1 && meta.areaMultiplicador === 2
  && meta.alcanceMultiplicador === 2 && meta.consumir.includes("potencializar"));
const metaSuiton = auto.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "area" }],
  { custo: 6, poderId: "suiton", efeitoId: "raio", dano: 12,
    temArea: false, temAlcanceDistancia: true, maximizarPoder: "suiton" });
check("Maximizar sem área: aplica dano+alcance, não recusa tudo",
  metaSuiton.danoBaseDelta === 1 && metaSuiton.alcanceMultiplicador === 2
  && metaSuiton.areaMultiplicador === 1);
const metaFora = auto.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "dano" }],
  { custo: 6, poderId: "katon", efeitoId: "raio", dano: 12,
    temArea: true, temAlcanceDistancia: true, maximizarPoder: "mokuton" });
check("Maximizar fora do poder escolhido: só o benefício escolhido",
  metaFora.danoBaseDelta === 1 && metaFora.areaMultiplicador === 1
  && metaFora.alcanceMultiplicador === 1);

// Mokuton base (LB pp.175-176)
const mok = planos.planoMokutonSenju?.(10, 8);
check("Mokuton: alcance 10+2Esp, tamanho Esp, +1 dano/+1 Dif",
  mok?.base.alcanceMetros === 30 && mok?.base.tamanhoMetros === 10
  && mok?.base.danoAdicional === 1 && mok?.base.difResistenciaAdicional === 1);
check("Mokuton: Doton/Suiton 1 grátis, Canhão nível Mokuton, restrição",
  mok?.base.basicosGratis.doton === 1 && mok?.base.basicosGratis.suiton === 1
  && mok?.base.canhaoBasicosComNivel === "mokuton"
  && JSON.stringify(mok?.base.elementosPermitidos)
    === JSON.stringify(["mokuton", "suiton", "doton"]));

// Selar Chakra (LB pp.176-177): dano 2/nível do poder +1 Mokuton;
// dreno metade do usado p/ cima; bijuu Dif/nota completas
check("Selar: dano 2x8+1=17, dreno ceil(6/2)=3, CD completa",
  P("selarChakra")?.danoBase === 17 && P("selarChakra")?.drenoChakra === 3
  && P("selarChakra")?.ataque === "cd" && P("selarChakra")?.completa === true);
check("Selar nota: bijuu inferior, preparada, Dif 7+2x, falhar paga de novo, Nv9 igual/Kai",
  /inferior/.test(P("selarChakra")?.nota ?? "")
  && /preparada/.test(P("selarChakra")?.nota ?? "")
  && /7 \+ 2/.test(P("selarChakra")?.nota ?? "")
  && /pagar novamente|paga novamente/.test(P("selarChakra")?.nota ?? "")
  && /Kai/.test(P("selarChakra")?.nota ?? ""));

// Daijurin = Raio (LB p.178 + p.95): 2/usado +1 Mokuton
check("Daijurin: dano 2x6+1=13, linha sem cobertura/sem Bloqueio na nota",
  P("daijurin")?.danoBase === 13
  && /cobertura/.test(P("daijurin")?.nota ?? "")
  && /Bloqueio/.test(P("daijurin")?.nota ?? ""));

// Shin Susenju = Flechas Nv9 (LB p.179 + p.96): 2/projetil +1
// Mokuton +1 Potencializar (Maximizar); 5 Chakra Senjutsu, não comum
check("Shin: danoBase 4/projetil (2+1+1), 9 projeteis na nota",
  P("senpouShinSusenju")?.danoBase === 4
  && /9 proj/.test(P("senpouShinSusenju")?.nota ?? "")
  && /Senjutsu/.test(P("senpouShinSusenju")?.nota ?? ""));
check("Shin: preview não debita 5 de chakra comum (LB p.179)",
  CFG.previewUsoEfeitoRestrito(senju.senpouShinSusenju,
    { nivelUsado: 9, comprado: 10 })?.chakra === null
  && senju.senpouShinSusenju.custoChakra === null);

// Nitten (LB p.179): parcial honesto, nota com Dif/preparada
check("Nitten: inconsciente parcial + Dif 7+2x/preparada na nota",
  P("nittenSuishu")?.condicoes[0]?.id === "inconsciente"
  && P("nittenSuishu")?.completa === false
  && /7 \+ 2/.test(P("nittenSuishu")?.nota ?? "")
  && /Preparar|preparada/.test(P("nittenSuishu")?.nota ?? ""));

// Buffs: Aikagi chave não é arma; Mokujoheki sólida permanente;
// Shichuro/Golem/Moku/Transmissor/Soushinki notas fechadas
check("Aikagi: não cria arma mediana (LB p.178)",
  B("aikagi")?.criaArma === false && /chave/.test(B("aikagi")?.nota ?? ""));
check("Mokujoheki: dureza comum 6+5=11, não expira fim do turno",
  B("mokujoheki")?.durezaImaginaria === 11
  && B("mokujoheki")?.expiraFimTurno === false
  && /permanente|sólida/.test(B("mokujoheki")?.nota ?? ""));
check("Shichuro: dureza comum 11, prisão Barreira Nv6 na nota",
  B("shichuro")?.durezaImaginaria === 11
  && /Barreira/.test(B("shichuro")?.nota ?? ""));
check("Golem nota: sem mente/genjutsu, parceiro direto, técnicas pelo golem, Senjutsu",
  /genjutsu/i.test(B("golem")?.nota ?? "")
  && /parceiro/i.test(B("golem")?.nota ?? "")
  && /Senjutsu/.test(B("golem")?.nota ?? "")
  && /metade/.test(B("golem")?.nota ?? ""));
check("Moku: Vit ceil(51/5)=11, 1/clone, Rinnegan original na nota",
  B("mokuBunshin")?.vitalidadeClone === 11
  && B("mokuBunshin")?.custoChakraPorClone === 1
  && /Rinnegan original/.test(B("mokuBunshin")?.nota ?? ""));
check("Transmissor/Soushinki: só quem carrega a semente",
  /carrega/.test(B("transmissor")?.nota ?? "")
  && /carrega/.test(B("soushinki")?.nota ?? ""));

// Custos regra geral (LB p.86): sem custo detalhado = nível usado;
// fixos do livro preservados
const custo = (id, usado = 6) => CFG.previewUsoEfeitoRestrito(senju[id],
  { nivelUsado: usado, comprado: 8 })?.chakra;
check("Custos: Daijurin/Selar/Golem/Mokujin/Mokujoheki/Nitten/Shichuro/Transmissor = usado",
  ["daijurin", "selarChakra", "mokujin", "mokujoheki",
    "nittenSuishu", "shichuro", "transmissor"].every((id) => custo(id) === 6)
  && custo("golem") === 7); // Golem é efeito Nv7: usado mínimo 7
check("Custos fixos: Aikagi 1, Soushinki 2, Moku 1/clone (catálogo)",
  custo("aikagi") === 1 && custo("soushinki") === 2
  && senju.mokuBunshin.custoChakra === 1);

// Catálogo regenerado: descrições completas
check("Catálogo Mokuton/Selar/Golem/Moku/Soushinki completos",
  /corpo do usuário/.test(senju.mokuton.descricao)
  && /pagar novamente/.test(senju.selarChakra.descricao)
  && /genjutsu/i.test(senju.golem.descricao)
  && /Rinnegan original/.test(senju.mokuBunshin.descricao)
  && /carregando a semente/.test(senju.soushinki.descricao));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
