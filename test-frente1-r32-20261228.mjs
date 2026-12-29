// Frente 1 R32 2026-12-28 — ganchos R31 lado executor (H1):
// (1) pre-requisitos H1 com gate estruturado no executor, relidos
// da ficha (anti-forja): Prisao do Tubarao (H1 p.9), Espelhos
// Demonicos (H1 p.20), dancas Kaguya (H1 pp.15-17), Clone de
// Oleo sem Clone (H1 pp.13-14, vizinho), Congelamento sem
// Hyouton 6 nao gera gatilho (H1 p.19);
// (2) concedidos Demonio do Vento (H1 p.7) / Lamina da Lua
// (H1 p.18) so valem ao atingir pre-requisitos de compra normal
// (Acuidade Des 3, Dominio do Raio Raiton 5 — catalogo LB);
// Usar Arma/Especialista sem pre-requisito numerico seguem.
// Antes: tudo usava/concedia so pela posse, sem conferir.
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id,
    alias: o?.alias }),
  create: async (d) => { const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { constructor(f) { this.formula = f; }
  async evaluate() { this.total = 10; this.dice = [{ total: 10 }];
    return this; }
  async toMessage(d) { cards.push({ ...d }); return {}; } };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const gm = { isGM: true, id: "gm", active: true, targets: new Set() };
globalThis.game = { user: gm, users: new Map([[gm.id, gm]]),
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), combats: new Map(),
  settings: { get: () => false }, combat: null,
  time: { worldTime: 0 } };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const aplicarUpdate = (a) => async (u) => {
  for (const [k, v] of Object.entries(u ?? {})) {
    const p = k.split("."); let o = a;
    for (const x of p.slice(0, -1)) o = o[x] ??= {};
    o[p.at(-1)] = v; } };
const ator = (items = [], attrs = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r32-${++seq}`, name: "Teste",
    type: "shinobi", items, effects: new Map(),
    flags: { "shinobi-no-sho": {} }, ownership: { gm: 3 },
    system: { nivel: 10, derivados: {},
      claHijutsu: { legado: false },
      atributos: { for: { valor: 6 }, des: { valor: 6 },
        agi: { valor: 6 }, per: { valor: 6 }, int: { valor: 6 },
        vig: { valor: 10 }, esp: { valor: 10 }, ...attrs },
      habilidades: { cc: { base: 3, outro: 0 },
        cd: { base: 3, outro: 0 }, esq: { base: 3, outro: 0 },
        lm: { base: 3, outro: 0 } },
      pericias: { acrobacia: { valor: 8, pontos: 5, outro: 0 } },
      recursos: { chakra: { value: 60, max: 60 },
        vitalidade: { value: 60, max: 60 } },
      recursosEspeciais: {} } });
  a.uuid = `Actor.${a.id}`;
  a.update = aplicarUpdate(a);
  a.setFlag = async (ns, n, v) => { a.flags[ns] ??= {};
    a.flags[ns][n] = v; };
  a.getFlag = (ns, n) => a.flags?.[ns]?.[n];
  game.actors.set(a.id, a);
  return a;
};
const talento = (aptidaoId, nome = aptidaoId) => ({ id: `t${++seq}`,
  type: "talento", name: nome, system: { aptidaoId } });
const containerCla = (claId, nivel, efeitosEscolhidos = []) =>
  ({ id: `c${++seq}`, type: "hijutsu", name: claId,
    system: { claId, nivel, efeitosEscolhidos,
      escolhaDefinida: true } });
const poderComum = (poderId, nivelComprado, efeitosEscolhidos = []) =>
  ({ id: `p${++seq}`, type: "jutsu", name: poderId,
    system: { poderId, nivelComprado, efeitosEscolhidos } });
const chakra = (a) => a.system.recursos.chakra.value;
const uso = { semDialogoUso: true, nivelUsadoHud: 6 };

// (1a) Prisao do Tubarao sem pre-requisitos: recusa nomeando,
// sem debitar nem postar card (H1 p.9).
{
  const a = ator([containerCla("hoshigaki", 10, ["prisaoDoTubarao"])]);
  const antes = cards.length;
  const r = await a.usarEfeitoClaHijutsu("prisaoDoTubarao", uso);
  t("Prisao sem pre-req recusa nomeando (H1 p.9)",
    r?.ok === false && /Prisão de Água Nv 9/.test(r.motivo)
    && /Reserva de Água/.test(r.motivo));
  t("Prisao recusada nao debita nem posta card",
    chakra(a) === 60 && cards.length === antes);
  // Forjado: opts afirmando pre-requisito nao cunha.
  const rf = await a.usarEfeitoClaHijutsu("prisaoDoTubarao",
    { ...uso, preRequisitosOk: true, suiton: 10 });
  t("Prisao: opts forjadas nao liberam", rf?.ok === false
    && chakra(a) === 60);
}
// (1b) Prisao com tudo (Suiton 9 + efeitos + 3 aptidoes): usa.
{
  const a = ator([containerCla("hoshigaki", 10, ["prisaoDoTubarao"]),
    poderComum("suiton", 9, ["prisaoDeAgua", "colisaoDeOndas"]),
    talento("elementoNaturalSuiton"), talento("predadorAquatico"),
    talento("reservaDeAgua")]);
  const r = await a.usarEfeitoClaHijutsu("prisaoDoTubarao",
    { semDialogoUso: true, nivelUsadoHud: 10 });
  t("Prisao com pre-req usa e debita", r?.ok === true
    && chakra(a) < 60);
  // Suiton 8: Colisao ok, Prisao de Agua Nv9 nao.
  const b = ator([containerCla("hoshigaki", 10, ["prisaoDoTubarao"]),
    poderComum("suiton", 8, ["prisaoDeAgua", "colisaoDeOndas"]),
    talento("elementoNaturalSuiton"), talento("predadorAquatico"),
    talento("reservaDeAgua")]);
  const rb = await b.usarEfeitoClaHijutsu("prisaoDoTubarao", uso);
  t("Prisao Suiton 8 recusa so Prisao de Agua Nv 9",
    rb?.ok === false && /Prisão de Água Nv 9/.test(rb.motivo)
    && !/Colisão/.test(rb.motivo) && chakra(b) === 60);
}
// (1c) Espelhos sem Ataque em Movimento/Imergir recusa (H1 p.20);
// com os dois usa. Imergir escolhido no container Yuki conta.
{
  const a = ator([containerCla("yuki", 6, ["espelhosDemonicos",
    "hyouton"])]);
  const r = await a.usarEfeitoClaHijutsu("espelhosDemonicos", uso);
  t("Espelhos sem pre-req recusa nomeando (H1 p.20)",
    r?.ok === false && /Ataque em Movimento/.test(r.motivo)
    && /Imergir/.test(r.motivo) && chakra(a) === 60);
  const b = ator([containerCla("yuki", 6, ["espelhosDemonicos",
      "hyouton", "imergir"]),
    talento("ataqueEmMovimento", "Ataque em Movimento")]);
  const rb = await b.usarEfeitoClaHijutsu("espelhosDemonicos", uso);
  t("Espelhos com pre-req usa", rb?.ok === true && chakra(b) < 60);
}
// (1d) Dancas Kaguya via sub-acao: gate antes do debito.
{
  const sem = ator([containerCla("kaguya", 5, ["sawarabiNoMai"]),
    talento("sawarabiNoMai")], { vig: { valor: 10 } });
  const r = await sem.usarSubAcaoLote4("kaguya", "sawarabiNoMai",
    "uso", {});
  t("Sawarabi Vigor 10/sem Tessenka recusa (H1 p.17)",
    r?.ok === false && /Vigor 16/.test(r.motivo)
    && /Tessenka/.test(r.motivo) && chakra(sem) === 60);
  const com = ator([containerCla("kaguya", 5, ["sawarabiNoMai"]),
    talento("sawarabiNoMai"), talento("tessenkaNoMai")],
    { vig: { valor: 16 } });
  const rc = await com.usarSubAcaoLote4("kaguya", "sawarabiNoMai",
    "uso", {});
  t("Sawarabi com pre-req usa (custo metade Vigor)",
    rc?.ok === true && chakra(com) === 52);
  const kar = ator([containerCla("kaguya", 5, ["karamatsuNoMai"]),
    talento("karamatsuNoMai")], { vig: { valor: 5 } });
  const rk = await kar.usarSubAcaoLote4("kaguya", "karamatsuNoMai",
    "defender", {});
  t("Karamatsu Vigor 5/sem Artesao+Armadura recusa (H1 p.16)",
    rk?.ok === false && /Vigor 6/.test(rk.motivo)
    && /Artesão de Ossos/.test(rk.motivo) && chakra(kar) === 60);
  const tes = ator([containerCla("kaguya", 5, ["tessenkaNoMai"]),
    talento("tessenkaNoMai"), talento("artesaoDeOssos")],
    { vig: { valor: 12 }, for: { valor: 4 }, des: { valor: 4 } });
  const rt = await tes.usarSubAcaoLote4("kaguya", "tessenkaNoMai",
    "criarTsuru", {});
  t("Tessenka For/Des 4 sem Ambidestria recusa (H1 p.17)",
    rt?.ok === false && /Força ou Destreza 10/.test(rt.motivo)
    && /Ambidestria/.test(rt.motivo));
}
// (1e) Clone de Oleo sem aptidao Clone recusa (vizinho H1 pp.13-14);
// Suika ja tinha gate, Clone nao.
{
  const a = ator([containerCla("hozuki", 8, ["cloneDeOleo"]),
    talento("suika")]);
  const r = await a.usarEfeitoClaHijutsu("cloneDeOleo",
    { semDialogoUso: true, nivelUsadoHud: 8 });
  t("Clone de Oleo sem Clone recusa (H1 pp.13-14)",
    r?.ok === false && /Clone/.test(r.motivo) && chakra(a) === 60);
  const b = ator([containerCla("hozuki", 8, ["cloneDeOleo"]),
    talento("suika"), talento("clone", "Clone")]);
  const rb = await b.usarEfeitoClaHijutsu("cloneDeOleo",
    { semDialogoUso: true, nivelUsadoHud: 8 });
  t("Clone de Oleo com Clone usa", rb?.ok === true);
}
// (1f) Congelamento: gatilho so com Hyouton 6 (H1 p.19).
{
  const usoH = { origemId: "yuki", efeitoId: "canhao",
    elemento: "hyouton", habilidadeId: "cd", danoDistancia: true };
  const sem = ator([containerCla("yuki", 5, ["congelamento",
    "hyouton"]), talento("congelamento")]);
  const pSem = sem._passivasFluxo(usoH);
  t("Congelamento Hyouton 5 nao gera gatilho",
    !(pSem.gatilhos ?? []).some((g) => g.id === "congelamento"));
  const com = ator([containerCla("yuki", 6, ["congelamento",
    "hyouton"]), talento("congelamento")]);
  const pCom = com._passivasFluxo(usoH);
  t("Congelamento Hyouton 6 gera gatilho",
    (pCom.gatilhos ?? []).some((g) => g.id === "congelamento"));
}
// (2) Concedidos Demonio/Lamina x pre-requisito de compra.
{
  // Lamina sem Des 3: Acuidade concedida nao vale; Usar Arma
  // (sem pre-req numerico) segue cobrindo espada marcial.
  const a = ator([talento("laminaDaLua")], { des: { valor: 2 } });
  t("Lamina Des 2: Acuidade concedida nao vale (H1 p.18)",
    a.bonusAptidoes().acuidade === false);
  const b = ator([talento("laminaDaLua")], { des: { valor: 3 } });
  t("Lamina Des 3: Acuidade concedida vale",
    b.bonusAptidoes().acuidade === true);
  // Dominio do Raio concedido exige Raiton 5: critico aprimorado
  // de arma Raiton? consumidor: _bonusEspecialista nao; checa via
  // metodo de concessao se existir, senao comportamento no dano.
  t("concessao Dominio do Raio tem gate estruturado",
    typeof a._concedidoH1Vale === "function"
    && a._concedidoH1Vale("dominioDoRaio") === false);
  const c = ator([talento("laminaDaLua"), poderComum("raiton", 5)],
    { des: { valor: 3 } });
  t("Lamina Raiton 5: Dominio do Raio concedido vale",
    c._concedidoH1Vale?.("dominioDoRaio") === true);
  // Demonio: Especialista/Usar Arma sem pre-req numerico valem ja.
  const d = ator([talento("demonioDoVento")], { des: { valor: 1 } });
  t("Demonio: Especialista Arremesso vale sem pre-req numerico",
    d._bonusEspecialista("arremesso") === 1);
  t("Demonio: Usar Arma Fuuma vale (sem -3)",
    d._penalidadeUsarArma("Fuuma Shuriken") === 0);
  const e = ator([talento("laminaDaLua")], { des: { valor: 1 } });
  t("Lamina: Usar Arma espadas vale (sem -3)",
    e._penalidadeUsarArma("Katana") === 0);
}
// (3) Vizinho: Tsubaki concede Retirada Rapida + Trespassar Nv2
// (H1 p.16) — consumidor usarAptidaoCombate, so com pre-req da danca.
{
  const base = [containerCla("kaguya", 5, ["tsubakiNoMai"]),
    talento("tsubakiNoMai"), talento("artesaoDeOssos"),
    talento("ataqueEmMovimento", "Ataque em Movimento"),
    talento("ataqueMultiplo", "Ataque Múltiplo")];
  const a = ator(base, { agi: { valor: 8 } });
  const r = await a.usarAptidaoCombate("retiradaRapida", {});
  t("Tsubaki concede Retirada Rapida utilizavel", r?.sucesso === true);
  const r2 = await a.usarAptidaoCombate("trespassar", {});
  const r3 = await a.usarAptidaoCombate("trespassar", {});
  t("Tsubaki concede Trespassar Nv2 (sem limite 1x/rodada)",
    !!r2 && !!r3 && !a._flagAptidao("trespassarRodada"));
  const sem = ator(base, { agi: { valor: 5 } });
  const rs = await sem.usarAptidaoCombate("retiradaRapida", {});
  t("Tsubaki sem Agilidade 8 nao concede Retirada",
    rs === null || rs?.ok === false);
}
console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
