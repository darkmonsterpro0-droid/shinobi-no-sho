// Frente 1 R5 2026-12-28 — agarre/sensores/armazenamento/consumo.
// Bugs reproduzidos antes da correção:
// 1. Desfazer 1 de 2 itens selados marcava o pergaminho como não
//    usado; esvaziado, ele era reutilizado (LB p. 114: pergaminho
//    de jutsus não é reutilizável).
// 2. Desfazer "colocar" com entrada obsoleta limpava o vínculo do
//    item guardado em OUTRO recipiente e devolvia o chakra.
// 3. Retirar legado de pergaminho (sem estado.tipo) saía grátis
//    (LB p. 114: retirar = 1 chakra/compartimento).
// 4. Item quantidade 0 selava/guardava de graça ocupando 0.
// 5. compartimentos/quantidade string decimal viravam 0/1
//    (selar grátis / capacidade furada).
// 6. Guarda de edição: deleção "-=" e apagar ancestral
//    (flags/system) furavam a proteção do vínculo/registro.
// 7. Entradas null lançavam (selar/guardar/retirar/executar/
//    desfazer/planoSelarJutsu/postarCard) em vez de recusar.
// 8. Agarre: rodada Symbol lançava; rodada true/hex/negativa/
//    gigante cunhava (imobilizar imediato com rodada negativa).
// 9. Sensores: estado duplicado codificado×cru dependia da ordem
//    (cru legado vencia o codificado vigente); estado cíclico
//    estourava a pilha; consciência "false" string detectava;
//    barra de chakra com Sensor tem:false forjado media quantidade.
// 10. Consumo: número string decimal virava 0 (crédito seletor
//     sumia sem nota, espadas contavam 1).
const AG = await import("./module/agarre.mjs");
const SE = await import("./module/sensores.mjs");
const AR = await import("./module/lote-c-armazenamento.mjs");
const CO = await import("./module/lote-b-consumo.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };

let seq = 0;
function atorFake(chakra, itens) {
  const ator = { id: `ator${++seq}`, uuid: `Actor.ator${seq}`,
    name: "Teste", flags: {},
    system: { recursos: { chakra: { value: chakra, max: 20 } } },
    items: itens,
    async update(u) {
      for (const [k, v] of Object.entries(u)) {
        const p = k.split("."); let o = ator;
        for (const s of p.slice(0, -1)) o = o[s] ??= {};
        o[p.at(-1)] = v;
      } return ator;
    } };
  for (const i of itens) i.update = async (u) => {
    for (const [k, v] of Object.entries(u)) {
      const p = k.split("."); let o = i;
      for (const s of p.slice(0, -1)) o = o[s] ??= {};
      o[p.at(-1)] = v;
    } return i;
  };
  return ator;
}
const item = (id, equip, comp, qtd = 1) => ({ id, name: id,
  type: "equipamento", flags: {},
  system: { equipamentoId: equip, compartimentos: comp, quantidade: qtd } });
const est = (p) => p.flags["shinobi-no-sho"]?.armazenamento;
const chakra = (a) => a.system.recursos.chakra.value;

// 1. Desfazer um de dois selados não reabilita o pergaminho
{
  const perg = item("perg", "pergaminhoJutsus", 1);
  const a = item("a", "espada", 1), b = item("b", "corda", 1);
  const ator = atorFake(10, [perg, a, b]);
  await AR.selarItem(ator, { recipienteId: "perg", itemId: "a", nivelFuuinjutsu: 2 });
  const r2 = await AR.selarItem(ator, { recipienteId: "perg", itemId: "b", nivelFuuinjutsu: 2 });
  const d = await AR.desfazerArmazenamento(ator, r2.transacao);
  t("desfazer 1 de 2: ok e pergaminho segue usado",
    d.ok && est(perg).usado === true && est(perg).conteudo.length === 1);
  await AR.retirarItem(ator, { recipienteId: "perg", itemId: "a" });
  const c = item("c", "kunai", 1); ator.items.push(c);
  c.update = a.update;
  const r3 = await AR.selarItem(ator, { recipienteId: "perg", itemId: "c", nivelFuuinjutsu: 2 });
  t("pergaminho esvaziado não reutiliza (LB p. 114)", !r3.ok);
}
// 1b. Desfazer o único selado reabilita (transação desfeita)
{
  const perg = item("perg", "pergaminhoJutsus", 1);
  const a = item("a", "espada", 1);
  const ator = atorFake(10, [perg, a]);
  const r = await AR.selarItem(ator, { recipienteId: "perg", itemId: "a", nivelFuuinjutsu: 1 });
  const d = await AR.desfazerArmazenamento(ator, r.transacao);
  t("desfazer único: pergaminho volta a não usado, chakra inteiro",
    d.ok && est(perg).usado === false && chakra(ator) === 10);
}
// 2. Entrada obsoleta: desfazer não limpa vínculo de outro recipiente
{
  const perg = item("perg", "pergaminhoJutsus", 1);
  const moch = item("moch", "mochila", 1), a = item("a", "espada", 1);
  const ator = atorFake(10, [perg, moch, a]);
  const r1 = await AR.selarItem(ator, { recipienteId: "perg", itemId: "a", nivelFuuinjutsu: 1 });
  a.flags["shinobi-no-sho"].guardadoEm = "moch";
  a.system.compartimentoId = "moch"; a.system.guardadoTipo = "mochila";
  moch.flags["shinobi-no-sho"] = { armazenamento: { versao: 1,
    tipo: "mochila", capacidadeComp: 4,
    conteudo: [{ itemId: "a", nome: "a", compartimentos: 1 }],
    ultimaTransacao: { tipo: "colocar", itemId: "a", custoChakra: 0,
      compartimentos: 1, estado: "aplicado" } } };
  const d = await AR.desfazerArmazenamento(ator, r1.transacao);
  t("desfazer obsoleto recusa sem limpar vínculo nem devolver",
    !d.ok && a.system.compartimentoId === "moch"
    && a.flags["shinobi-no-sho"].guardadoEm === "moch"
    && chakra(ator) === 9 && est(perg).conteudo.length === 1);
}
// 3. Retirar legado de pergaminho paga 1/comp (LB p. 114)
{
  const perg = item("perg", "pergaminhoJutsus", 1);
  const a = item("a", "espada", 2);
  a.system.compartimentoId = "perg";
  const ator = atorFake(10, [perg, a]);
  const r = await AR.retirarItem(ator, { recipienteId: "perg", itemId: "a" });
  t("retirar legado do pergaminho cobra 2 e é parcial",
    r.ok && r.custoChakra === 2 && r.acao === "parcial" && chakra(ator) === 8);
}
// 4. Quantidade 0 não guarda/sela
{
  const perg = item("perg", "pergaminhoJutsus", 1);
  const moch = item("moch", "mochila", 1);
  const a = item("a", "espada", 2, 0);
  const ator = atorFake(10, [perg, moch, a]);
  const r1 = await AR.selarItem(ator, { recipienteId: "perg", itemId: "a", nivelFuuinjutsu: 1 });
  const r2 = await AR.guardarItem(ator, { recipienteId: "moch", itemId: "a" });
  t("item quantidade 0 não sela nem guarda", !r1.ok && !r2.ok
    && chakra(ator) === 10);
}
// 5. String decimal conta (compartimentos/quantidade)
{
  t("compartimentos string conta",
    AR.compartimentosDoItem({ system: { quantidade: 1, compartimentos: "2" } }) === 2);
  t("quantidade string conta",
    AR.compartimentosDoItem({ system: { quantidade: "10", compartimentos: 1 } }, 10) === 1
    && AR.compartimentosDoItem({ system: { quantidade: "10", compartimentos: 1 } }) === 10);
  t("hex/bool não coagem",
    AR.compartimentosDoItem({ system: { quantidade: true, compartimentos: "0x2" } }) === 0);
  const perg = item("perg", "pergaminhoJutsus", 1);
  const a = item("a", "espada", "2");
  const ator = atorFake(10, [perg, a]);
  const r = await AR.selarItem(ator, { recipienteId: "perg", itemId: "a", nivelFuuinjutsu: 1 });
  t("selar compartimentos string cobra 2", r.ok && r.custoChakra === 2 && chakra(ator) === 8);
}
// 6. Guarda de edição: "-=" e ancestral
{
  const guardado = { type: "equipamento",
    system: { equipamentoId: "espada", compartimentoId: "perg",
      guardadoTipo: "selo", quantidade: 1 },
    flags: { "shinobi-no-sho": { guardadoEm: "perg" } } };
  const pergItem = { type: "equipamento",
    system: { equipamentoId: "pergaminhoJutsus", quantidade: 1,
      compartimentosConcedidos: 3 },
    flags: { "shinobi-no-sho": { armazenamento: { conteudo: [] } } } };
  const casos = [
    ["-=guardadoEm plano", guardado, { "flags.shinobi-no-sho.-=guardadoEm": null }],
    ["-=guardadoEm aninhado", guardado, { flags: { "shinobi-no-sho": { "-=guardadoEm": null } } }],
    ["-=compartimentoId", guardado, { "system.-=compartimentoId": null }],
    ["apagar flags", guardado, { "-=flags": null }],
    ["flags null", guardado, { flags: null }],
    ["flags.shinobi-no-sho null", guardado, { "flags.shinobi-no-sho": null }],
    ["apagar system", guardado, { "-=system": null }],
    ["system null", guardado, { system: null }],
    ["compartimentoId objeto", guardado, { "system.compartimentoId": {} }],
    ["-=armazenamento", pergItem, { "flags.shinobi-no-sho.-=armazenamento": null }],
    ["-=quantidade recipiente", pergItem, { "system.-=quantidade": null }],
    ["quantidade string 0 recipiente", pergItem, { "system.quantidade": "0" }],
    ["quantidade objeto recipiente", pergItem, { "system.quantidade": {} }],
    ["-=equipamentoId recipiente", pergItem, { "system.-=equipamentoId": null }]
  ];
  for (const [nome, it, ch] of casos)
    t(`guarda barra ${nome}`,
      typeof AR.mudancaProtegidaArmazenamento(it, ch) === "string");
  t("guarda deixa edição comum",
    AR.mudancaProtegidaArmazenamento(guardado, { name: "Nova" }) === null
    && AR.mudancaProtegidaArmazenamento(pergItem,
      { "system.quantidade": 2 }) === null
    && AR.mudancaProtegidaArmazenamento(guardado,
      { system: { quantidade: 1 } }) === null);
  const ciclico = { system: {} }; ciclico.system.self = ciclico;
  t("guarda changes cíclico não estoura",
    AR.mudancaProtegidaArmazenamento(guardado, ciclico) === null);
}
// 7. Null recusa, não lança
{
  const ator = atorFake(10, []);
  const tentativas = [
    ["selar null", () => AR.selarItem(ator, null)],
    ["guardar null", () => AR.guardarItem(ator, null)],
    ["retirar null", () => AR.retirarItem(ator, null)],
    ["executar null", () => AR.executarArmazenamentoAba(ator, null)],
    ["desfazer opcoes null", () => AR.desfazerArmazenamento(ator,
      { tipo: "colocar", itemId: "x", recipienteId: "y" }, null)]
  ];
  for (const [nome, f] of tentativas) {
    let r = null, lancou = false;
    try { r = await f(); } catch { lancou = true; }
    t(`${nome} recusa sem lançar`, !lancou && r?.ok === false);
  }
  t("planoSelarJutsu null/Symbol",
    AR.planoSelarJutsu(null).ok === false
    && AR.planoSelarJutsu({ nivelFuuinjutsu: 1, alcance: Symbol("x") }).ok === true);
  t("postarCard null sem ChatMessage devolve false",
    (await AR.postarCardArmazenamento(ator, null)) === false);
}
// 8. Agarre rodada saneada
{
  const rodada = (r) => AG.criarParAgarre({ rodada: r }).agarrador.agarre.rodada;
  t("rodada Symbol não lança e vira null", rodada(Symbol("x")) === null);
  t("rodada true/hex/array vira null",
    rodada(true) === null && rodada("0x10") === null && rodada([]) === null);
  t("rodada válida preserva", rodada(3) === 3 && rodada("4") === 4 && rodada(0) === 0);
  t("rodada negativa/gigante saneada",
    rodada(-5) === null && rodada(1e12) <= 9999);
  const vinc = (r) => AG.vinculosAgarreDeFlags([{ agarre: { id: "a",
    papel: "agarrado", origemManobra: "agarrar", rodada: r } }])[0]?.rodada;
  t("vínculo rodada Symbol/negativa vira null",
    vinc(Symbol("x")) === null && vinc(-5) === null && vinc(true) === null);
  t("vínculo rodada válida preserva", vinc(2) === 2 && vinc("3") === 3);
  t("ehParAgarre getter/id não-string fecha",
    AG.ehParAgarre({ get agarre() { throw new Error("g"); } }, "a") === false
    && AG.ehParAgarre({ agarre: { id: 7 } }, 7) === false
    && AG.ehParAgarre({ agarre: { id: "a" } }, "a") === true);
}
// 9. Sensores
{
  const dup1 = SE.estadoSentidosDoGravado({
    "sns~aptidao~sensor": { ligado: true },
    "sns.aptidao.sensor": { ligado: false } });
  const dup2 = SE.estadoSentidosDoGravado({
    "sns.aptidao.sensor": { ligado: false },
    "sns~aptidao~sensor": { ligado: true } });
  t("estado codificado vence cru legado nas duas ordens",
    dup1["sns.aptidao.sensor"].ligado === true
    && dup2["sns.aptidao.sensor"].ligado === true);
  const ciclico = {}; ciclico.self = ciclico;
  let estadoCiclico = null, lancou = false;
  try { estadoCiclico = SE.estadoSentidosDoGravado(ciclico); }
  catch { lancou = true; }
  t("estado cíclico não estoura", !lancou && typeof estadoCiclico === "object");
  t("consciência 'false' string não detecta mente",
    SE.podeDetectarSentido("sns.efeito-restrito.cla-yamanaka.shindenshin",
      { consciencia: "false" }) === false
    && SE.podeDetectarSentido("sns.efeito-restrito.cla-yamanaka.shindenshin",
      { consciencia: true }) === true);
  t("barra sem Sensor possuído não mede quantidade",
    SE.barraChakraSensor([
      { snsId: "sns.efeito-restrito.hijutsu-jinton.apagarPresenca",
        tem: true, ligado: false, alcance: null },
      { snsId: "sns.aptidao.sensor", tem: false, ligado: true, alcance: 20 }],
      { chakra: 5, chakraMax: 10 }, 5) === null);
  t("barra com Sensor possuído e ligado mede",
    SE.barraChakraSensor([
      { snsId: "sns.efeito-restrito.hijutsu-jinton.apagarPresenca",
        tem: true, ligado: false, alcance: null },
      { snsId: "sns.aptidao.sensor", tem: true, ligado: true, alcance: 20 }],
      { chakra: 5, chakraMax: 10 }, 5)?.atual === 5);
}
// 10. Consumo número string decimal
{
  const p = CO.planoPassivaArmaEspecialAtaque("espadasSuperVibrantes",
    { quantidadeEspadas: "7", energizadaRaiton: true });
  t("espadas quantidade string conta 7", p.danoArmaDelta === 6);
  const c = CO.creditosSeletoresPassivas({ chakra: "5" },
    { efeitoId: "ingestaoDeChakra", vitimaIndefesa: true });
  t("crédito total string credita", c.chakra === 5);
  const d = CO.planoAtaqueDispositivoKugutsu("projeteis",
    { mecanismos: "8", modoChuva: true, slot: "Padrão" });
  t("dispositivo mecanismos string conta", d.areaMetros === 8);
  t("hex/bool seguem fora no consumo",
    CO.planoAtaqueDispositivoKugutsu("projeteis",
      { mecanismos: "0x8", modoChuva: true, slot: "Padrão" }).areaMetros === 0
    && CO.creditosSeletoresPassivas({ chakra: true },
      { efeitoId: "ingestaoDeChakra", vitimaIndefesa: true }).chakra === 0);
}

// 11. Executor direto não forja talento/nível (aba já validava;
// macro chamando guardarItem/selarItem direto furava)
{
  const a = item("a", "espada", 1);
  const ator = atorFake(10, [a]);
  const r1 = await AR.guardarItem(ator, { recipienteId: "estomago", itemId: "a" });
  const r2 = await AR.guardarItem(ator, { recipienteId: "arsenalCompleto", itemId: "a" });
  t("guardar estômago/arsenal sem talento recusa no executor",
    !r1.ok && !r2.ok);
  const talento = { id: "t1", name: "Arsenal Completo", type: "talento",
    flags: {}, system: { aptidaoId: "arsenalCompleto", quantidade: 1 } };
  ator.items.push(talento); talento.update = a.update;
  const r3 = await AR.guardarItem(ator, { recipienteId: "arsenalCompleto", itemId: "a" });
  t("guardar arsenal com talento passa", r3.ok);
  const perg = item("perg", "pergaminhoJutsus", 1);
  const b = item("b", "corda", 4);
  const ator2 = atorFake(10, [perg, b]);
  ator2.nivelPoderComum = () => 1;
  const r4 = await AR.selarItem(ator2,
    { recipienteId: "perg", itemId: "b", nivelFuuinjutsu: 99 });
  t("selar nível forjado 99 não passa do nível real 1 (cap. 3)",
    !r4.ok && chakra(ator2) === 10);
}

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
