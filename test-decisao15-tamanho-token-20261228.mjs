// Decisao 15 (Ricardo 2026-12-28): escala do token mantida
// acima do Medio, escala nova abaixo, temporario muda o token
// automaticamente e ajuste manual nao e absoluto (fica ate a
// proxima mudanca de categoria efetiva).
// Antes: sincronizarTamanhoToken lia so o tamanho BASE da
// ficha e forcava minimo 1 (abaixo do Medio = 1; Baika/Forma
// Bijuu/Monstro de Agua/Yamata nao mudavam o token).
import { readFileSync } from "node:fs";
globalThis.Actor = class {}; globalThis.Item = class {};
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(String(m)),
  info() {} } };
const gm = { isGM: true, id: "gm", active: true };
globalThis.game = { user: gm, users: new Map([["gm", gm]]),
  i18n: { localize: (s) => s, format: (s, d) =>
    s.replace(/\{(\w+)\}/g, (_, k) => d?.[k] ?? "") },
  messages: [], actors: new Map(), scenes: new Map(),
  combats: new Map(), settings: { get: () => false },
  combat: null, time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {}; globalThis.Hooks = { on() {}, once() {}, callAll() {} };
globalThis.ChatMessage = { getSpeaker: () => ({}), create: async () => ({}) };
globalThis.Roll = class { async evaluate() { this.total = 10; return this; } };
const { ShinobiActor } = await import("./module/documents.mjs");
const cfg = await import("./module/config.mjs");
let ok = 0, total = 0;
const t = (n, c) => { total++; if (c) ok++; else console.log("FALHA:", n); };
const aplicarUpdate = (obj, u) => { for (const [k, v] of Object.entries(u ?? {})) {
  const p = k.split("."); let o = obj;
  for (const x of p.slice(0, -1)) o = o[x] ??= {};
  if (p.at(-1).startsWith("-=")) delete o[p.at(-1).slice(2)];
  else o[p.at(-1)] = v; } };
let seq = 0;
const ator = ({ base = "medio", efetivo = "medio", registrado = undefined,
  proto = 1 } = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `d15-${++seq}`, name: `Ator${seq}`,
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": registrado === undefined ? {}
      : { tamanhoTokenAplicado: registrado } },
    ownership: { gm: 3 }, prototypeToken: { width: proto, height: proto },
    system: { tamanho: "Médio", derivados: { tamanho:
      { baseId: base, efetivoId: efetivo } } } });
  a.uuid = `Actor.${a.id}`;
  a.update = async (u) => aplicarUpdate(a, u);
  a.prepareData = () => {};
  game.actors.set(a.id, a); return a;
};
const token = (a, { lado = 1, link = true, falha = false } = {}) => {
  const tk = { id: `tk${++seq}`, actorId: a.id, actorLink: link,
    actor: link ? { uuid: a.uuid } : { uuid: `${a.uuid}.Token.x${seq}` },
    width: lado, height: lado,
    update: async (u) => { if (falha) throw new Error("sem permissao");
      Object.assign(tk, u); } };
  return tk;
};
const cenaCom = (...tokens) => { game.scenes = [{ tokens }]; };

// 1. Escala completa (desenho; livro nao fecha footprint)
const esperado = { minusculo: 0.25, diminuto: 0.4, miudo: 0.6,
  pequeno: 0.8, medio: 1, grande: 2, enorme: 3, imenso: 4,
  colossal: 5, incrivel: 6 };
t("ladoTokenTamanho existe", typeof cfg.ladoTokenTamanho === "function");
for (const [id, lado] of Object.entries(esperado))
  t(`escala ${id} = ${lado}`, cfg.ladoTokenTamanho?.(id) === lado);
t("id forjado cai p/ medio (1)", cfg.ladoTokenTamanho?.("gigante") === 1
  && cfg.ladoTokenTamanho?.(null) === 1);
t("categorias sao as do livro (10, LB p.271-272)",
  cfg.TAMANHOS.length === 10
  && cfg.TAMANHOS.every((x) => esperado[x.id] !== undefined));

// 2. Temporario muda o token (Baika: base medio, efetivo grande)
{
  const a = ator({ registrado: "medio" });
  const tk = token(a); cenaCom(tk);
  a.system.derivados.tamanho.efetivoId = "grande"; // Baika Nv4 ligou
  const r = await a.sincronizarTamanhoToken();
  t("temporario grande: token e prototipo viram 2",
    tk.width === 2 && tk.height === 2
    && a.prototypeToken.width === 2 && r.ok === true);
  t("registra categoria aplicada",
    a.flags["shinobi-no-sho"].tamanhoTokenAplicado === "grande");
  // Desativar/expirar/desfazer: efetivo volta, token volta.
  a.system.derivados.tamanho.efetivoId = "medio";
  await a.sincronizarTamanhoToken();
  t("temporario desligou: token volta a 1",
    tk.width === 1 && a.prototypeToken.width === 1);
}
// 3. Abaixo do Medio no token
{
  const a = ator({ base: "pequeno", efetivo: "pequeno", registrado: "medio" });
  const tk = token(a); cenaCom(tk);
  await a.sincronizarTamanhoToken();
  t("pequeno: token 0.8", tk.width === 0.8 && a.prototypeToken.width === 0.8);
}
// 4. Manual nao e absoluto: ajuste manual fica ate mudar categoria
{
  const a = ator({ registrado: "medio" });
  const tk = token(a, { lado: 3 }); cenaCom(tk); // mestre pos 3 na mao
  const r = await a.sincronizarTamanhoToken();
  t("sem mudanca de categoria: manual 3 fica",
    tk.width === 3 && r.mudados === 0);
  a.system.derivados.tamanho.efetivoId = "enorme"; // categoria mudou
  await a.sincronizarTamanhoToken();
  t("categoria mudou: automatico escreve 3 (enorme)",
    tk.width === 3
    && a.flags["shinobi-no-sho"].tamanhoTokenAplicado === "enorme");
  tk.width = 1.5; tk.height = 1.5; // manual de novo
  await a.sincronizarTamanhoToken();
  t("manual posterior fica de novo", tk.width === 1.5);
}
// 5. Sem registro (mundo antigo): semear nao mexe no token
{
  const a = ator({}); const tk = token(a, { lado: 3 }); cenaCom(tk);
  t("semearTamanhoToken existe",
    typeof a.semearTamanhoToken === "function");
  await a.semearTamanhoToken?.();
  t("semeadura registra sem sobrescrever manual",
    tk.width === 3
    && a.flags["shinobi-no-sho"].tamanhoTokenAplicado === "medio");
  await a.semearTamanhoToken?.();
  t("semeadura idempotente", tk.width === 3);
}
// 6. Token nao ligado (sintetico) nao recebe do ator base
{
  const a = ator({ registrado: "medio" });
  const ligado = token(a); const solto = token(a, { link: false });
  cenaCom(ligado, solto);
  a.system.derivados.tamanho.efetivoId = "grande";
  await a.sincronizarTamanhoToken();
  t("ligado muda, nao ligado fica", ligado.width === 2 && solto.width === 1);
}
// 7. Falha de permissao num token: aviso nomeando, sem registrar
{
  avisos.length = 0;
  const a = ator({ registrado: "medio" });
  const tk = token(a, { falha: true }); cenaCom(tk);
  a.system.derivados.tamanho.efetivoId = "grande";
  const r = await a.sincronizarTamanhoToken();
  t("falha nomeada (aviso + retorno), categoria nao registrada",
    avisos.length >= 1 && r.falhas >= 1
    && a.flags["shinobi-no-sho"].tamanhoTokenAplicado === "medio");
}
// 8. Sem permissao no ator: aviso, nada escreve
{
  avisos.length = 0;
  const a = ator({ registrado: "medio" });
  const tk = token(a); cenaCom(tk);
  a.system.derivados.tamanho.efetivoId = "grande";
  game.user = { isGM: false, id: "obs", active: true };
  const r = await a.sincronizarTamanhoToken();
  game.user = gm;
  t("observador: recusa com aviso, token intacto",
    r.ok === false && avisos.length >= 1 && tk.width === 1);
}
// 9. Fonte unica do temporario continua a mesma (4 origens)
{
  const f = cfg.tamanhoEfetivoDe;
  t("origens temporarias: formaBijuu/baika/monstro/yamata",
    f({ tamanhoBase: "Médio", formaBijuuNivel: 8 }).efetivoId === "imenso"
    && f({ tamanhoBase: "Médio", baika: { tamanhoId: "grande", nivel: 4 } })
      .efetivoId === "grande"
    && f({ tamanhoBase: "Médio", monstroDeAgua: true }).efetivoId === "enorme"
    && f({ tamanhoBase: "Médio", yamataNivel: 2 }).efetivoId === "imenso");
}
// 10. Hooks: modos/flags e itens disparam; nota na ficha; i18n
{
  const main = readFileSync(new URL("./module/main.mjs", import.meta.url), "utf8");
  const trecho = main.slice(main.indexOf("updateActor tamanho token"),
    main.indexOf("updateActor sentidos"));
  t("hook updateActor cobre tamanho + flags (modos)",
    /system\?\.tamanho/.test(trecho) && /flags/.test(trecho));
  t("hook roda p/ iniciador ou mestre (token sem permissao do jogador)",
    /isGM/.test(trecho));
  t("itens embutidos disparam sync (Forma Bijuu/Yamata nivel)",
    main.includes("sincronizarTamanhoDoItem")
    && /Hooks\.on\("updateItem", \(item, changes, options, userId\)/.test(main)
    && /Hooks\.on\("deleteItem", \(item, options, userId\)/.test(main));
  const header = readFileSync(
    new URL("./templates/actor/header.hbs", import.meta.url), "utf8");
  t("ficha explica automatico x manual no campo Tamanho",
    header.includes("TamanhoTokenNota"));
  const pt = JSON.parse(readFileSync(
    new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
  const en = JSON.parse(readFileSync(
    new URL("./lang/en.json", import.meta.url), "utf8"));
  t("i18n nota/aviso pt+en",
    !!pt.SHINOBI.Loc.TamanhoTokenNota && !!en.SHINOBI.Loc.TamanhoTokenNota
    && !!pt.SHINOBI.Loc.TamanhoTokenSemPermissao
    && !!en.SHINOBI.Loc.TamanhoTokenSemPermissao);
}
console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
