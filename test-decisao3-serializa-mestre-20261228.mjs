// Decisão 3 Ricardo 2026-12-28: "Serializa no mestre".
// Dois clientes clicando ao mesmo tempo na mesma ação que
// gasta/aplica não duplicam: a fila no mestre concede a trava a
// um de cada vez, na ordem de chegada; sem mestre, recusa com
// motivo e nada aplica. Rolagem simples continua local.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

let FM = null;
try { FM = await import("./module/fila-mestre.mjs"); } catch { /* antes da correção */ }
t("módulo fila-mestre existe", !!FM?.FilaMestre && !!FM?.adquirirTravaMestre);

if (FM) {
  const { FilaMestre, adquirirTravaMestre } = FM;
  const gm = { id: "gm1", isGM: true, active: true };
  const ana = { id: "ana", isGM: false, active: true };
  const bob = { id: "bob", isGM: false, active: true };
  const usuarios = new Map([[gm.id, gm], [ana.id, ana], [bob.id, bob]]);
  const atores = new Map([["ator1", { id: "ator1", uuid: "Actor.ator1", type: "shinobi" }]]);
  const mensagens = new Map([["msg1", { id: "msg1" }]]);
  const fila = new FilaMestre({ usuarios, atores, mensagens, leaseMs: 400 });
  const transporte = (user) => async (dados) => fila.executar(dados, { user });
  const pedido = { tipo: "ator", atorUuid: "Actor.ator1", atorId: "ator1", grupo: "modos" };

  // Dois clientes ao mesmo tempo: um aplica, o outro espera a vez.
  const ordem = [];
  let saldo = 10;
  const gastar = async (user, nome) => {
    const trava = await adquirirTravaMestre(pedido,
      { user, enviar: transporte(user), esperaMaxMs: 2000, intervaloMs: 5 });
    if (!trava.ok) return trava;
    ordem.push(nome);
    const lido = saldo; await dormir(30); saldo = lido - 7; // lê→grava
    await trava.liberar();
    return { ok: true };
  };
  const [ra, rb] = await Promise.all([gastar(ana, "ana"), gastar(bob, "bob")]);
  t("dois clientes: os dois concluem, um de cada vez", ra.ok && rb.ok && ordem.length === 2);
  t("sem lost update: saldo 10-7-7 = -4 (segundo leu o já debitado)", saldo === -4);

  // Idempotência: mesmo pedidoId repetido não entra 2× na fila.
  const p1 = fila.executar({ operacao: "adquirir", ...pedido, pedidoId: "ana:pedido-1" }, { user: ana });
  const p2 = fila.executar({ operacao: "adquirir", ...pedido, pedidoId: "ana:pedido-1" }, { user: ana });
  t("retry com mesmo pedidoId devolve a mesma trava",
    p1.estado === "concedida" && p2.estado === "concedida" && p1.token === p2.token);
  // Forjado: outro usuário não libera a trava alheia nem com o token.
  const forjado = fila.executar({ operacao: "liberar", ...pedido,
    pedidoId: "ana:pedido-1", token: p1.token }, { user: bob });
  t("liberar forjado (outro usuário) recusa", forjado.ok === false);
  const ainda = fila.executar({ operacao: "adquirir", ...pedido, pedidoId: "bob:pedido-9" }, { user: bob });
  t("trava segue com a dona após liberar forjado", ainda.estado === "esperando");
  fila.executar({ operacao: "cancelar", ...pedido, pedidoId: "bob:pedido-9" }, { user: bob });
  t("dona libera com o token",
    fila.executar({ operacao: "liberar", ...pedido, pedidoId: "ana:pedido-1", token: p1.token },
      { user: ana }).ok === true);

  // Validação anti-forja no mestre.
  t("ator inexistente recusa",
    fila.executar({ operacao: "adquirir", tipo: "ator", atorUuid: "Actor.x",
      atorId: "x", grupo: "modos", pedidoId: "ana:p2" }, { user: ana }).ok === false);
  t("grupo fora do formato recusa",
    fila.executar({ operacao: "adquirir", ...pedido, grupo: "../../etc",
      pedidoId: "ana:p3" }, { user: ana }).ok === false);
  t("usuário não registrado recusa",
    fila.executar({ operacao: "adquirir", ...pedido, pedidoId: "eve:p1" },
      { user: { id: "eve", active: true } }).ok === false);
  t("chat: mensagem inexistente recusa",
    fila.executar({ operacao: "adquirir", tipo: "chat", msgId: "nada",
      grupo: "aplicarDano", pedidoId: "ana:p4" }, { user: ana }).ok === false);

  // Timeout honesto: fila ocupada além da espera = recusa, sem aplicar.
  const segura = await adquirirTravaMestre(pedido,
    { user: ana, enviar: transporte(ana), esperaMaxMs: 500, intervaloMs: 5 });
  const estourou = await adquirirTravaMestre(pedido,
    { user: bob, enviar: transporte(bob), esperaMaxMs: 60, intervaloMs: 5 });
  t("espera estourada recusa nomeando o motivo",
    estourou.ok === false && /mestre|vez|aguard/i.test(estourou.motivo ?? ""));
  await segura.liberar();
  const depois = await adquirirTravaMestre(pedido,
    { user: bob, enviar: transporte(bob), esperaMaxMs: 500, intervaloMs: 5 });
  t("cancelado no timeout não fura a fila depois", depois.ok === true);
  await depois.liberar();

  // Lease: dono some (desconecta) sem liberar — trava expira e a
  // fila anda; retry do dono velho não cunha de novo.
  const some = fila.executar({ operacao: "adquirir", ...pedido, pedidoId: "ana:sumiu" }, { user: ana });
  t("lease concedida antes de sumir", some.estado === "concedida");
  await dormir(450);
  const proximo = fila.executar({ operacao: "adquirir", ...pedido, pedidoId: "bob:depois" }, { user: bob });
  t("lease expirada libera a fila", proximo.estado === "concedida");
  fila.executar({ operacao: "liberar", ...pedido, pedidoId: "bob:depois", token: proximo.token }, { user: bob });

  // Sem mestre conectado: recusa visível, nada aplica local.
  const semMestre = await adquirirTravaMestre(pedido,
    { user: ana, enviar: null, esperaMaxMs: 100, intervaloMs: 5 });
  t("sem mestre recusa com motivo em linguagem simples",
    semMestre.ok === false && /mestre/i.test(semMestre.motivo ?? ""));
}

// Integração: pontos únicos de trava passam pela fila do mestre.
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const main = readFileSync(new URL("./module/main.mjs", import.meta.url), "utf8");
const armaz = readFileSync(new URL("./module/lote-c-armazenamento.mjs", import.meta.url), "utf8");
t("query shinobi-fila-mestre registrada no init", main.includes('"shinobi-fila-mestre"'));
t("_comTravaAtor/_comTravaChat/_serializarRecurso usam a fila",
  (docs.match(/_travaMestre\(/g) ?? []).length >= 3);
t("armazenamento usa a fila", armaz.includes("fila-mestre"));
t("rolagem pura de card fora da fila (passo-seguro etc.)",
  docs.includes("passo-seguro") && /GRUPOS_SEM_FILA|gruposSemFila|SEM_FILA_MESTRE/.test(docs));
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));
const chave = (d) => d?.SHINOBI?.FilaMestreSemMestre;
t("i18n pt=en da recusa sem mestre", !!chave(pt) && !!chave(en) && chave(pt) !== chave(en));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
