// Frente 1 R26 2026-12-28 — fechar ganchos R25 no executor:
// (1) simularTeste passar/consumir contraCapanga e tempoAVontade
// (LB p.251: 2 dados exige tempo à vontade; 1 dado contra capanga
// permitido em combate, acerto 8+precisão, grau ainda rola 2d8);
// (2) fluxo ataque×defesa consumir planoAtaqueDefesaAutomaticoLB
// (LB p.250: crítico tira defesa, erro dá defesa sem teste, defesa
// inválida dá sucesso ao atacante) sem duplicar a regra — margem
// real da arma/aptidão (13–17) entra no plano, senão dados 15 sem
// margem cunharia crítico e dados 13 com margem perderia o crítico;
// (3) vizinhos: simularTeste sem trava anti-duplo-clique e precisão
// informada cunhando total com perícia nomeada (anti-forja).
// Antes: simularTeste ignorava contraCapanga/tempoAVontade (capanga
// em combate recusado, 2 dados sem tempo aceito, card sem defesa do
// capanga/grau), sem trava, precisão forjada valia; fluxo decidia
// crítico/erro/inválida cravado em cada sítio, confiando na flag
// critico/erroCritico fotografada.
import { readFileSync } from "node:fs";
globalThis.Actor = class {};
globalThis.Item = class {};
const cards = [];
globalThis.ChatMessage = { getSpeaker: (o) => ({ actor: o?.actor?.id }),
  create: async (d) => { const m = { ...d, id: `msg${cards.length + 1}`,
      author: globalThis.game.user };
    m.update = async () => {}; cards.push(m); return m; } };
globalThis.Roll = class { async evaluate() { this.total = 10;
  this.dice = [{ total: 10 }]; return this; }
  async toMessage() { return {}; } };
const avisos = [];
globalThis.ui = { notifications: { warn: (m) => avisos.push(m),
  info() {} } };
globalThis.game = { user: { isGM: false, id: "jogador", targets: [] },
  i18n: { localize: (s) => s }, messages: cards,
  actors: new Map(), scenes: new Map(), users: new Map(),
  settings: { get: () => false }, combat: null };
globalThis.foundry = { applications: { api: { DialogV2: {} } },
  utils: { deepClone: (o) => JSON.parse(JSON.stringify(o)) } };
globalThis.canvas = { scene: null, tokens: { controlled: [] } };
globalThis.CONFIG = {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const { ShinobiActor } = await import("./module/documents.mjs");
const doc = readFileSync(new URL("./module/documents.mjs",
  import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
let seq = 0;
const atorBase = (extra = {}) => {
  const a = Object.create(ShinobiActor.prototype);
  Object.assign(a, { id: `r26-${++seq}`, name: "Teste",
    type: "shinobi", items: [], effects: new Map(),
    flags: { "shinobi-no-sho": {} },
    ownership: { jogador: 3 },
    system: { nivel: 8,
      atributos: { for: { valor: 6 }, des: { valor: 12 },
        agi: { valor: 5 }, per: { valor: 9 }, int: { valor: 18 },
        vig: { valor: 10 }, esp: { valor: 12 } },
      habilidades: { cc: { base: 3 }, cd: { base: 3 },
        esq: { base: 3 }, lm: { base: 3 } },
      pericias: {},
      recursos: { chakra: { value: 50, max: 50 },
        vitalidade: { value: 40, max: 40 } },
      recursosEspeciais: {} } }, extra);
  a.uuid = `Actor.${a.id}`;
  a.update = async () => {};
  a.setFlag = async (ns, nome, valor) => {
    a.flags[ns] ??= {}; a.flags[ns][nome] = valor; };
  game.actors.set(a.id, a);
  return a;
};

// (1a) Simular 1 dado contra capanga em combate (LB p.251).
{
  const a = atorBase();
  const r = await a.simularTeste({ precisao: 5, modo: "um",
    emCombate: true, contraCapanga: true });
  const card = cards.at(-1);
  t("capanga em combate permitido, acerto 8+5=13 (LB p.251)",
    r?.ok === true && r.total === 13 && r.capangaDefendeContra === 13);
  t("capanga exige rolagem do grau de dano (2d8) (LB p.251)",
    r?.exigeRolagemGrauDano === true);
  t("card nomeia defesa do capanga contra 13 e grau 2d8",
    /capanga se defende contra <strong>13<\/strong>/i.test(card?.content ?? "")
    && /grau de dano.*2d8/i.test(card?.content ?? ""));
  const semCapanga = await a.simularTeste({ precisao: 5, modo: "um",
    emCombate: true });
  t("1 dado em combate sem capanga segue vedado (LB p.250)",
    semCapanga?.ok === false);
  const forjado = await a.simularTeste({ precisao: 5, modo: "um",
    emCombate: true, contraCapanga: "true" });
  t("contraCapanga string não cunha exceção (anti-forja)",
    forjado?.ok === false);
}
// (1b) Simular 2 dados exige tempo à vontade (LB p.251).
{
  const a = atorBase();
  const antes = cards.length;
  const r = await a.simularTeste({ precisao: 5, modo: "dois",
    tempoAVontade: false });
  t("2 dados sem tempo à vontade recusa nomeando LB p.251, sem card",
    r?.ok === false && /tempo à vontade \(LB p\. 251\)/.test(r?.motivo ?? "")
    && cards.length === antes);
  const r2 = await a.simularTeste({ precisao: 5, modo: "dois",
    tempoAVontade: true });
  t("2 dados com tempo à vontade assume 16, 16× tempo (LB p.251)",
    r2?.ok === true && r2.total === 21 && r2.multiplicadorTempo === 16);
  const r3 = await a.simularTeste({ precisao: 5, modo: "dois" });
  t("2 dados sem informar tempo não quebra chamador atual (null)",
    r3?.ok === true && r3.total === 21);
  const r4 = await a.simularTeste({ precisao: 5, modo: "dois",
    tempoAVontade: "false" });
  t("tempoAVontade string não é false explícito (só boolean decide)",
    r4?.ok === true);
}
// (3a) Vizinhos: trava anti-duplo-clique + gate + precisão forjada.
{
  const a = atorBase();
  const antes = cards.length;
  const [r1, r2] = await Promise.all([
    a.simularTeste({ precisao: 5, modo: "um" }),
    a.simularTeste({ precisao: 5, modo: "um" })]);
  t("duplo clique posta 1 card só (trava da casa)",
    cards.length === antes + 1
    && [r1, r2].filter((r) => r?.ok === true).length === 1);
  const alheio = atorBase({ ownership: { outro: 3 } });
  const rg = await alheio.simularTeste({ precisao: 5, modo: "um",
    contraCapanga: true, emCombate: true });
  t("gate dono/mestre segue valendo com capanga",
    rg?.ok === false && cards.length === antes + 1);
  // Perícia nomeada: precisão vem da ficha, não do chamador.
  const b = atorBase();
  b.periciaEfetiva = () => 4;
  const rf = await b.simularTeste({ periciaId: "furtividade",
    precisao: 99, modo: "um" });
  t("precisão informada não cunha total de perícia nomeada (4+8=12)",
    rf?.ok === true && rf.precisao === 4 && rf.total === 12);
}

// (2) Fluxo consome o plano automático (LB p.250), margem real.
const preparo = (criticoMin) => ({ habilidadeId: "cc", precisao: 5,
  base: 2, criticoMin, nomeHab: "Combate Corporal" });
const confronto = async ({ dados, criticoMin, critico = false,
  erroCritico = false, valida = true, difEsquiva = 14 }) => {
  const atacante = atorBase({ name: "Atacante" });
  const defensor = atorBase({ name: "Defensor" });
  let validou = 0, postado = null;
  defensor.validarDefesa = () => { validou++;
    return valida ? { valida: true, bonusPrecisao: 0 }
      : { valida: false, motivo: "sem defesa válida" }; };
  defensor.difDefesaContra = () => difEsquiva;
  defensor._consumirModosDefesa = async () => [];
  defensor._aplicarConsequenciasModosDefesa = async () => [];
  atacante._postarResultadoFluxo = async (args) => {
    postado = args; return { vencedor: args.vencedor }; };
  const r = await atacante._resolverConfronto(defensor,
    preparo(criticoMin), { dados, critico, erroCritico, grau: 2 },
    "esquiva", { fluxo: {} });
  return { r, postado, validou: () => validou };
};
{
  // Dados 15 sem margem (17): NÃO é crítico — defesa acontece.
  const c = await confronto({ dados: 15, criticoMin: 17 });
  t("dados 15 margem 17 não tira defesa (LB p.250 + margem p.129)",
    c.postado?.def !== null && c.validou() >= 1);
  // Dados 13 com margem 13: crítico tira a defesa.
  const c2 = await confronto({ dados: 13, criticoMin: 13,
    critico: true });
  t("dados 13 margem 13 crítico tira defesa sem validar (LB p.250)",
    c2.postado?.def === null && c2.postado?.vencedor === "ataque"
    && c2.validou() === 0);
  // Erro crítico: defesa bem-sucedida sem teste.
  const c3 = await confronto({ dados: 3, criticoMin: 15,
    erroCritico: true });
  t("erro crítico 2–3 dá defesa sem teste (LB p.250)",
    c3.postado?.def === null && c3.postado?.vencedor === "defesa"
    && c3.validou() === 0);
  // Flag critico forjada com dados 10 não cunha sem-defesa.
  const c4 = await confronto({ dados: 10, criticoMin: 15,
    critico: true });
  t("flag critico forjada (dados 10) não tira defesa (anti-forja)",
    c4.postado?.def !== null && c4.validou() >= 1);
  // Defesa inválida na resolução: sucesso automático do atacante.
  const c5 = await confronto({ dados: 9, criticoMin: 15,
    valida: false });
  t("defesa inválida dá sucesso ao atacante (LB p.250)",
    c5.postado?.vencedor === "ataque" && c5.postado?.invalidada === true);
}
// (2b) Ataque sem defesa: erro ainda falha, senão sucesso automático.
{
  const atacante = atorBase({ name: "Atacante" });
  const defensor = atorBase({ name: "Defensor" });
  atacante._consumirModosAtaque = async () => true;
  let postado = null;
  atacante._postarResultadoFluxo = async (args) => {
    postado = args; return { vencedor: args.vencedor }; };
  atacante.rollTeste = async () => ({ dados: 2, critico: false,
    erroCritico: true, grau: 0 });
  await atacante._resolverAtaqueSemDefesa("cc", {}, preparo(15),
    defensor, "Indefeso (LB p. 250).");
  t("sem defesa + erro crítico: defesa vence (LB p.250)",
    postado?.vencedor === "defesa");
  atacante.rollTeste = async () => ({ dados: 9, critico: false,
    erroCritico: false, grau: 2 });
  await atacante._resolverAtaqueSemDefesa("cc", {}, preparo(15),
    defensor, "Indefeso (LB p. 250).");
  t("sem defesa + ataque normal: sucesso automático (LB p.250)",
    postado?.vencedor === "ataque");
  // Dados 15 margem 17 sem defesa: acerta, mas sem cunhar crítico
  // no resultado (criticoEfetivo é do _postarResultadoFluxo/dano).
  atacante.rollTeste = async () => ({ dados: 15, critico: true,
    erroCritico: false, grau: 3 });
  await atacante._resolverAtaqueSemDefesa("cc", {}, preparo(17),
    defensor, "Indefeso (LB p. 250).");
  t("sem defesa dados 15 margem 17: ataque vence sem flag forjada",
    postado?.vencedor === "ataque"
    && postado?.atk?.res?.critico === false);
}
// (2c) Defesa de aliado consome o plano com a margem real.
{
  const atacante = atorBase({ name: "Atacante" });
  const defensor = atorBase({ name: "Defensor" });
  const aliado = atorBase({ name: "Aliado" });
  aliado.validarDefesaAliada = () => ({ valida: true, custoChakra: 0,
    nivelEfeito: 1, bonusPrecisao: 0 });
  atacante._preparoDoFluxo = () => preparo(17);
  atacante._consumirModosAtaque = async () => true;
  aliado._consumirModosDefesa = async () => [];
  atacante.rollTeste = async () => ({ dados: 15, critico: true,
    erroCritico: false, grau: 3 });
  aliado.rollDefesa = async () => ({ dados: 16, critico: true,
    erroCritico: false, grau: 4, precisao: 20 });
  let postado = null, promptNovo = false;
  atacante._postarResultadoFluxoAliado = async (args) => {
    postado = args; return { vencedor: args.vencedor }; };
  atacante._postarPromptDefesaAposAliado = async () => {
    promptNovo = true; return { fluxo: true }; };
  const fluxo = { atacanteId: atacante.id, atacanteUuid: atacante.uuid,
    defensorId: defensor.id, defensorUuid: defensor.uuid,
    habilidadeId: "cc", ataque: {} };
  const r = await aliado._executarFluxoDefesaAliado(fluxo, "barreira",
    {});
  t("aliado: dados 15 margem 17 não tira defesa do aliado (LB p.250)",
    postado?.def !== null && postado?.vencedor === "defesa"
    && r?.vencedor === "defesa" && !promptNovo);
}
// (2d) Fonte única: plano importado e consumido nos sítios que
// decidem (confronto, aliado, sem-defesa, grupo, prompt pós-aliado);
// nenhuma cópia da regra cravada nova.
t("documents importa planoAtaqueDefesaAutomaticoLB de automacao",
  /planoAtaqueDefesaAutomaticoLB[^}]*\} from "\.\/automacao\.mjs"/.test(doc));
const usosPlano = (doc.match(/_automaticoAtaqueDefesaLB\(/g) ?? []).length;
t("plano consumido nos sítios de decisão do fluxo (>=6 chamadas)",
  usosPlano >= 6);
t("simularTeste repassa contraCapanga/tempoAVontade ao plano",
  /simularDados\(\{[^}]*contraCapanga[^}]*tempoAVontade/s.test(doc));

// (3b) Vizinho no caminho: Bloqueio direto do HUD sem gate/trava
// rolava/postava p/ ator alheio e em duplo clique (consome ajuda).
{
  const a = atorBase();
  a.validarDefesa = () => ({ valida: true, bonusPrecisao: 0 });
  let rolou = 0;
  a.rollDefesa = async () => { rolou++; return { dados: 9 }; };
  const [r1, r2] = await Promise.all([a.rollBloqueioDireto(),
    a.rollBloqueioDireto()]);
  t("bloqueio direto duplo clique rola 1× (trava da casa)",
    rolou === 1 && [r1, r2].filter((r) => r?.dados).length === 1);
  const alheio = atorBase({ ownership: { outro: 3 } });
  alheio.validarDefesa = () => ({ valida: true, bonusPrecisao: 0 });
  let rolouAlheio = 0;
  alheio.rollDefesa = async () => { rolouAlheio++; return { dados: 9 }; };
  const rg = await alheio.rollBloqueioDireto();
  t("bloqueio direto de ator alheio recusa sem rolar (gate)",
    !rg && rolouAlheio === 0);
}

console.log(`\n${ok}/${total} checks verdes`);
process.exit(ok === total ? 0 : 1);
