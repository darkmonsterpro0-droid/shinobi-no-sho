// Hijutsus faltantes 2026-12-27 (v3.77.362 local, sem bump/publicar):
// P1 seletores passiva sem consumidor + P3 débito sem plano (recorte
// que o livro fecha) + P2 gatilhos. Antes: difResistencia/dureza/
// danoFixo/forca/créditos só viravam nota; Mumificar/Congelamento/
// Estroboscópio somavam -2 na Dif alheia (livro: teste novo Vigor
// Dif padrão-2); Kyoumei/Flautista somavam dureza do ITEM (25/20)
// como se fosse do efeito; Nintaijutsu Straight/Guillotine/Reverse
// usavam Dif genérica (livro H1 p.62: 7+nível+½Força); Elbow/Lariat/
// Linger Bomb sem plano de consequência.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const auto = await import("./module/automacao.mjs");
const cons = await import("./module/restritos-consequencia.mjs");
const loteB = await import("./module/lote-b-consumo.mjs");
const lb2 = await import("./module/lb-onda2.mjs");

const ator = (origemId, ids, tipo = "hijutsu") => ({ items: [
  { type: "hijutsu", system: { [tipo === "cla" ? "claId" : "hijutsuId"]: origemId,
    efeitosEscolhidos: ids } }] });
const ctx = { nivelUsado: 6, comprado: 10, espirito: 10, forca: 8,
  inteligencia: 10, vigor: 10, cc: 12 };

// P1.1 difResistencia delta liga na Dif do plano (Peso do Ouro H2 p.63-64)
const peso = auto.planoPassivasH1H2(ator("jiton2", ["pesoDoOuro"]),
  auto.contextoPassivasH1H2(ator("jiton2", ["pesoDoOuro"]),
    { origemId: "jiton2", efeitoId: "ouroReluzente", nivelUsado: 6 }));
check("Peso do Ouro calcula difResistencia +1", peso.totais.difResistencia === 1);
const ouro = cons.planoConsequenciaRestrito("jiton2", "ouroReluzente", ctx);
const ouroAjustado = cons.ajustarPlanoComPassivas?.(ouro, peso, ctx);
check("Peso do Ouro soma +1 na Dif rolada do Ouro Reluzente (20->21)",
  ouroAjustado?.resistencia?.dif === 21);

// P1.1b Mumificar/Congelamento/Estroboscópio: teste NOVO, não delta -2
for (const [origem, id, uso, fonte] of [
  ["shakuton", "mumificar", { origemId: "shakuton", efeitoId: "kajousatsu" }, "H2 p.120-121"],
  ["yuki", "congelamento", { origemId: "yuki", efeitoId: "espelhos", elemento: "hyouton", habilidadeId: "cd" }, "H1 p.19"],
  ["ranton", "efeitoEstroboscopio", { origemId: "ranton", efeitoId: "feixeDeLuz" }, "H2 p.118"]]) {
  const a = ator(origem, [id], origem === "yuki" ? "cla" : "hijutsu");
  const p = auto.planoPassivasH1H2(a, auto.contextoPassivasH1H2(a,
    { ...uso, nivelUsado: 6, espirito: 10 }));
  check(`${id}: não soma -2 na Dif alheia (${fonte})`,
    !p.totais.difResistencia);
  check(`${id}: gatilho resistência Vigor Dif padrão-2 (${fonte})`,
    p.gatilhos?.some((g) => g.tipo === "resistencia" && g.atributo === "vig"
      && g.difDelta === -2));
}
const mum = auto.planoPassivasH1H2(ator("shakuton", ["mumificar"]),
  auto.contextoPassivasH1H2(ator("shakuton", ["mumificar"]),
    { origemId: "shakuton", efeitoId: "kajousatsu", nivelUsado: 6 }));
const kajou = cons.ajustarPlanoComPassivas?.(
  cons.planoConsequenciaRestrito("shakuton", "kajousatsu", ctx), mum, ctx);
check("Mumificar no Kajousatsu: gatilho com Dif calculada 9+6+5-2=18 e sangrando",
  kajou?.gatilhos?.[0]?.dif === 18 && kajou.gatilhos[0].sangrando === 1);

// P1.2 dureza: Ouro Pegajoso +2 criação; Kyoumei 25/Flautista 20 = item, fora
const peg = auto.planoPassivasH1H2(ator("gorudogumo", ["ouroPegajoso"]),
  auto.contextoPassivasH1H2(ator("gorudogumo", ["ouroPegajoso"]),
    { origemId: "gorudogumo", efeitoId: "kumoSoukei", nivelUsado: 6 }));
check("Ouro Pegajoso dureza +2 da criação (H2 p.33-34)", peg.totais.dureza === 2);
const kyo = auto.planoPassivasH1H2(
  { items: [{ type: "hijutsu", system: { hijutsuId: "jingokuon", efeitosEscolhidos: ["kyoumeiSupika"] } },
    { type: "equipamento", system: { equipada: true, equipamentoId: "altoFalanteRessonante" } }] },
  auto.contextoPassivasH1H2(
    { items: [{ type: "equipamento", system: { equipada: true, equipamentoId: "altoFalanteRessonante" } }] },
    { origemId: "jingokuon", efeitoId: "explosaoSonora", nivelUsado: 6 }));
check("Kyoumei: danoBase +2, dureza 25 do item NÃO soma no efeito (H2 p.49-50)",
  kyo.totais.danoBase === 2 && !kyo.totais.dureza);
const flau = auto.planoPassivasH1H2(ator("mateki", ["flautista"]),
  auto.contextoPassivasH1H2(ator("mateki", ["flautista"]),
    { origemId: "mateki", efeitoId: "ilusoesAvancadas", nivelUsado: 6 }));
check("Flautista: dureza 20 da flauta NÃO soma no efeito (H2 p.105-106)",
  !flau.totais.dureza);
const buffPeg = cons.ajustarBuffComPassivas?.(
  cons.planoBuffRestrito("gorudogumo", "kumoSoukei", ctx), peg, ctx);
check("dureza da passiva entra no buff consumido (durezaImaginaria)",
  buffPeg?.durezaImaginaria === 2);
check("resumoBuffsLB expõe durezaImaginaria consumível",
  lb2.resumoBuffsLB([{ flags: { "shinobi-no-sho": { buffLB:
    { ativa: true, durezaImaginaria: 7 } } } }]).durezaImaginaria === 7);

// P1.3 danoFixo Youton = tick contato; forca Rakanken no ataque
const yout = auto.planoPassivasH1H2(ator("mei", ["youtonCorrosivo"]),
  auto.contextoPassivasH1H2(ator("mei", ["youtonCorrosivo"]),
    { origemId: "mei", efeitoId: "cargaDeLava", cena: { contato: true } }));
check("Youton Corrosivo: gatilho tick 2/turno, sem danoFixo solto (H2 p.109)",
  yout.gatilhos?.some((g) => g.tipo === "tick" && g.danoFixo === 2)
  && !yout.totais.danoFixo);
check("documents consome forca/danoFixo das passivas no preparo de ataque",
  /totais\.forca/.test(docs) && /totais\.danoFixo/.test(docs));

// P1.4 créditos onde a ação usada fecha o ganho
check("crédito Ingestão só no uso da própria aptidão c/ vítima indefesa",
  loteB.creditosSeletoresPassivas({ chakra: 3 },
    { efeitoId: "ingestaoDeChakra", vitimaIndefesa: true }).chakra === 3
  && loteB.creditosSeletoresPassivas({ chakra: 3 },
    { efeitoId: "outro", vitimaIndefesa: true }).chakra === 0);
check("crédito Cura Kujaku só no uso da Cura (H2 p.16-17)",
  loteB.creditosSeletoresPassivas({ vitalidadeAliado: 9 },
    { efeitoId: "kujakuMyohoCura" }).vitalidadeAliado === 9);
check("crédito Regeneração Gêmea só com hibernação declarada (H2 p.130-131)",
  loteB.creditosSeletoresPassivas({ vitalidade: 30 },
    { efeitoId: "regeneracaoGemea", hibernacao: true }).vitalidade === 30
  && loteB.creditosSeletoresPassivas({ vitalidade: 30 },
    { efeitoId: "regeneracaoGemea" }).vitalidade === 0);
check("documents credita chakra/vitalidade das passivas (não só argila)",
  /creditosPassivas\.chakra/.test(docs)
  && /creditosPassivas\.vitalidade/.test(docs));

// P1.5 absolutos: Sawarabi plano próprio; Futton gatilho Domínio Fogo
const saw = cons.planoConsequenciaRestrito("kaguya", "sawarabiNoMai",
  { ...ctx, vigor: 18 });
check("Sawarabi: danoBase=Vigor, Dif absoluta 9+Vigor (H1 p.17)",
  saw?.danoBase === 18 && saw?.resistencia?.dif === 27);
const fut = auto.planoPassivasH1H2(ator("mei", ["futtonSufocante"]),
  auto.contextoPassivasH1H2(ator("mei", ["futtonSufocante"]),
    { origemId: "mei", efeitoId: "neblinaAcida", nivelUsado: 6 }));
check("Futton Sufocante: gatilho Vigor Dif 7+2nv debilitado (H2 p.109; LB p.73)",
  fut.gatilhos?.some((g) => g.difAbsoluta === 19
    && g.condicoes?.[0]?.id === "debilitado"));

// P3 Nintaijutsu: Dif do livro + planos Elbow/Lariat/Linger
const straight = cons.planoConsequenciaRestrito("nintaijutsu", "straight", ctx);
check("Straight Dif Nintaijutsu 7+6+4=17, não genérica (H1 p.62-63)",
  straight?.resistencia?.dif === 17);
const elbow = cons.planoConsequenciaRestrito("nintaijutsu", "elbow", ctx);
check("Elbow Vigor Dif padrão+2=19, arremesso sem caído (H1 p.63)",
  elbow?.resistencia?.dif === 19 && elbow.condicoes.length === 0);
check("Lariat dano comum+1 = 6+4+1 (H1 p.63)",
  cons.planoConsequenciaRestrito("nintaijutsu", "lariat", ctx)?.danoBase === 11);
check("Linger Bomb dano nível+Força integral = 14 (H1 p.64)",
  cons.planoConsequenciaRestrito("nintaijutsu", "lingerBomb", ctx)?.danoBase === 14);

// P3 Kibaku volátil + Jiton venenosa (nota estruturada, sem inventar veneno)
check("Nendo Bunshin Volátil: explosão dano padrão Kibaku (H2 p.77-80)",
  cons.planoConsequenciaRestrito("kibakuNendo", "nendoBunshinVolatil", ctx)
    ?.danoBase === 6 + 5);
check("Areia de Ferro Venenosa: plano liga veneno GAS sem cunhar categoria",
  !!cons.planoBuffRestrito("jiton2", "areiaDeFerroVenenosa", ctx)?.nota
    ?.includes("Venefício"));

// P2 armas especiais: gatilhos estruturados
const kab = loteB.planoPassivaArmaEspecialAtaque("kabutowari",
  { ambidestria: true, bloqueioArmaComum: true });
check("Kabutowari destrói arma comum que bloqueia (H1 p.85-86)",
  kab?.destroiArmaBloqueio === true);
const sam = loteB.planoPassivaArmaEspecialAtaque("samehada",
  { espirito: 10, contato: true });
check("Samehada raspar credita chakra do contato (H1 p.90-92)",
  sam?.chakraAbsorvidoContato === 5 && sam?.creditaChakraContato === true);
const kub = loteB.planoPassivaArmaEspecialAtaque("kubikiribocho",
  { grauDano: 3, absorcaoAtual: 30 });
check("Kubikiribōchō grau 3+ regenera 10 de absorção (H1 p.87-88)",
  kub?.regeneraAbsorcao === 10);
check("documents destrói arma do defensor no bloqueio provado",
  /destroiArmaBloqueio/.test(docs));

// contagens a partir do código (sem inflar)
const totalDesc = auto.DESCRITORES.length;
const restr = auto.DESCRITORES.filter((d) => d.classe === "efeito-restrito");
console.log(`descritores ${totalDesc} restritos ${restr.length} `
  + `consequência ${restr.filter((d) => d.fechamento === "consequencia").length} `
  + `débito ${restr.filter((d) => d.fechamento === "debito").length} `
  + `assistido ${restr.filter((d) => d.fechamento === "assistido").length}`);
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
