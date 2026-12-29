// P1-3 Desfazer armazenamento sem trava/claim/rollback (lote-c):
// colocar/retirar/desfazer serializados por ator:recipiente, claim
// persistido sobre ultimaTransacao, custo do registro (nunca do
// card), rollback espelhando colocar, devolver por delta.
// Antes: duplo clique devolvia 2x, guardar concorrente perdia
// conteúdo, falha no meio apagava o registro sem devolver.
const A = await import("./../sistema/module/lote-c-armazenamento.mjs")
  .catch(() => import("./module/lote-c-armazenamento.mjs"));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let seq = 0;
function atorFake(chakra, itens, { atraso = 5, delta = false } = {}) {
  const ator = { id: `ator${++seq}`, uuid: `Actor.ator${seq}`,
    name: "Teste", flags: {},
    system: { recursos: { chakra: { value: chakra, max: 20 } } },
    items: itens,
    async update(u) { await sleep(atraso);
      for (const [k, v] of Object.entries(u)) {
        const p = k.split("."); let o = ator;
        for (const s of p.slice(0, -1)) o = o[s] ??= {};
        o[p.at(-1)] = v; } return ator; } };
  if (delta) ator._devolverRecursoDelta = async ({ chakra: c }) => {
    ator.devolucoes = [...(ator.devolucoes ?? []), c];
    await ator.update({ "system.recursos.chakra.value":
      Math.min(20, ator.system.recursos.chakra.value + c) }); };
  for (const i of itens) i.update = async (u) => { await sleep(atraso);
    for (const [k, v] of Object.entries(u)) {
      const p = k.split("."); let o = i;
      for (const s of p.slice(0, -1)) o = o[s] ??= {};
      o[p.at(-1)] = v; } return i; };
  return ator;
}
const item = (id, equip, comp) => ({ id, name: id, type: "equipamento",
  flags: {}, system: { equipamentoId: equip, compartimentos: comp,
    quantidade: 1 } });
const chakra = (a) => a.system.recursos.chakra.value;
const registro = (perg) =>
  perg.flags?.["shinobi-no-sho"]?.armazenamento?.ultimaTransacao;

// Duplo guardar o mesmo item (concorrente): 1 entra, 1 recusa, 1 débito
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const esp = item("esp1", "espada", 1);
  const ator = atorFake(10, [perg, esp]);
  const rs = await Promise.all([
    A.selarItem(ator, { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 }),
    A.selarItem(ator, { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 })]);
  t("duplo guardar: só um ok", rs.filter((r) => r.ok).length === 1);
  t("duplo guardar: conteúdo 1, chakra -1",
    A.conteudoRecipiente(perg).length === 1 && chakra(ator) === 9);
  t("registro nasce aplicado", registro(perg)?.estado === "aplicado");
}
// Guardar 2 itens diferentes concorrente: nenhum conteúdo se perde
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("a1", "espada", 1), item("b1", "corda15m", 1)]);
  const rs = await Promise.all([
    A.selarItem(ator, { recipienteId: "perg1", itemId: "a1", nivelFuuinjutsu: 2 }),
    A.selarItem(ator, { recipienteId: "perg1", itemId: "b1", nivelFuuinjutsu: 2 })]);
  t("guardar concorrente: ambos ok, conteúdo 2",
    rs.every((r) => r.ok) && A.conteudoRecipiente(perg).length === 2
    && chakra(ator) === 8);
}
// Desfazer concorrente: devolve 1x só
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("esp1", "espada", 2)]);
  const selo = await A.selarItem(ator,
    { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  const rs = await Promise.all([
    A.desfazerArmazenamento(ator, selo.transacao),
    A.desfazerArmazenamento(ator, selo.transacao)]);
  t("desfazer concorrente: só um ok", rs.filter((r) => r.ok).length === 1);
  t("desfazer concorrente: chakra devolvido 1x, conteúdo vazio",
    chakra(ator) === 10 && A.conteudoRecipiente(perg).length === 0);
  t("registro limpo depois de devolver", !registro(perg));
}
// Claim processando recente barra outro desfazer (outro cliente)
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("esp1", "espada", 1)], { atraso: 0 });
  const selo = await A.selarItem(ator,
    { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  const est = perg.flags["shinobi-no-sho"].armazenamento;
  est.ultimaTransacao = { ...est.ultimaTransacao, estado: "processando",
    estadoAnterior: "aplicado", claimEm: Date.now(), token: "outro" };
  const r = await A.desfazerArmazenamento(ator, selo.transacao);
  t("claim processando recusa sem devolver",
    !r.ok && chakra(ator) === 9 && A.conteudoRecipiente(perg).length === 1);
}
// Legado sem estado normaliza aplicado; custo forjado no card não cunha
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("esp1", "espada", 1)], { atraso: 0 });
  const selo = await A.selarItem(ator,
    { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  delete perg.flags["shinobi-no-sho"].armazenamento.ultimaTransacao.estado;
  const r = await A.desfazerArmazenamento(ator,
    { ...selo.transacao, custoChakra: 99, compartimentos: 99 });
  t("legado desfaz devolvendo só o custo do registro",
    r.ok && chakra(ator) === 10);
}
// Rollback: falha ao desmarcar item restaura conteúdo+registro,
// não devolve; retry depois funciona
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const esp = item("esp1", "espada", 2);
  const ator = atorFake(10, [perg, esp], { atraso: 0 });
  const selo = await A.selarItem(ator,
    { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  const updateReal = esp.update;
  let falhar = true;
  esp.update = async (u) => {
    if (falhar && u["flags.shinobi-no-sho.guardadoEm"] === null)
      throw new Error("sem permissão");
    return updateReal(u); };
  const r1 = await A.desfazerArmazenamento(ator, selo.transacao);
  t("rollback: desfazer que falha recusa sem devolver",
    !r1.ok && chakra(ator) === 8);
  t("rollback: conteúdo e registro restaurados",
    A.conteudoRecipiente(perg).length === 1
    && registro(perg)?.estado === "aplicado");
  falhar = false;
  const r2 = await A.desfazerArmazenamento(ator, selo.transacao);
  t("retry após rollback desfaz e devolve",
    r2.ok && chakra(ator) === 10 && A.conteudoRecipiente(perg).length === 0);
}
// Devolver por delta (_devolverRecursoDelta): gasto intermediário sobrevive
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("esp1", "espada", 2)],
    { atraso: 0, delta: true });
  const selo = await A.selarItem(ator,
    { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  await ator.update({ "system.recursos.chakra.value": 5 }); // gasto no meio
  const r = await A.desfazerArmazenamento(ator, selo.transacao);
  t("devolver via _devolverRecursoDelta, delta sobre o atual",
    r.ok && ator.devolucoes?.join() === "2" && chakra(ator) === 7);
}
// Retirar concorrente duplo: 1 ok, 1 débito
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("esp1", "espada", 1)]);
  await A.selarItem(ator, { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  const rs = await Promise.all([
    A.retirarItem(ator, { recipienteId: "perg1", itemId: "esp1" }),
    A.retirarItem(ator, { recipienteId: "perg1", itemId: "esp1" })]);
  t("retirar concorrente: só um ok, chakra -1 no retirar",
    rs.filter((r) => r.ok).length === 1 && chakra(ator) === 8);
}
// Card: desfazerArmazenamentoChat concorrente devolve 1x
{
  const perg = item("perg1", "pergaminhoJutsus", 1);
  const ator = atorFake(10, [perg, item("esp1", "espada", 1)]);
  const selo = await A.selarItem(ator,
    { recipienteId: "perg1", itemId: "esp1", nivelFuuinjutsu: 1 });
  const msg = { content: "card", flags: { "shinobi-no-sho":
    { tipo: "armazenamento", estado: "aplicado", transacao: selo.transacao } },
    async update(u) { await sleep(5);
      if (u["flags.shinobi-no-sho.estado"])
        msg.flags["shinobi-no-sho"].estado = u["flags.shinobi-no-sho.estado"]; } };
  const rs = await Promise.all([
    A.desfazerArmazenamentoChat(msg, ator),
    A.desfazerArmazenamentoChat(msg, ator)]);
  t("card desfazer concorrente: só um ok, devolve 1x",
    rs.filter((r) => r.ok).length === 1 && chakra(ator) === 10);
}
console.log(`armazenamento desfazer/trava: ${ok}/${total}`);
if (ok !== total) process.exit(1);
