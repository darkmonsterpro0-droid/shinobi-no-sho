// Frente 3 R38 2026-12-28 — ganchos R37 de UI:
// (1) Seletor de selo Ceu/Terra do Juuinka (H1 p.57, so no
//     Ni): executor R37 definirJuuinkaSelo/juuinkaSelo +
//     planoJuuinkaH1 existiam sem superficie — jogador nao
//     guardava o selo nem via beneficio/motivo.
// (2) Gate de compra Kamijutsu/Nintaijutsu (+ visibilidade
//     Rinnegan dos planos): compra/drop/picker/adquirir
//     restrita nao avisava pre-requisito; padrao Zetsu R11/
//     Aburame R12 — AVISA, nunca bloqueia, legado preservado,
//     sem pagina/fonte na UI do jogador.
// (3) Vizinha: motivo do executor do selo vazava PT em en;
//     estado so em texto (nunca so cor/title).
import { readFileSync, existsSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(JSON.parse(ler("./lang/pt-BR.json")));
const E = plano(JSON.parse(ler("./lang/en.json")));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const ficha = ler("./module/sheets/actor-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const loc = ler("./module/localizar-motivo.mjs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const tplModos = ler("./templates/hud/modos.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");

// i18n paridade/placeholders.
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));

// (1) Seletor de selo ligado ao executor existente.
t("executor do selo presente (R37)",
  docs.includes("definirJuuinkaSelo") && docs.includes("juuinkaSelo()"));
t("ficha Poderes: seletor selo aria-pressed+check+motivo",
  tplFicha.includes('data-action="definirJuuinkaSelo"')
  && tplFicha.includes("juuinkaSeloFicha")
  && tplFicha.includes("JuuinkaSeloSemNiMotivo")
  && (tplFicha + ficha).includes("JuuinkaSeloTravadoMotivo")
  && tplFicha.includes("data-motivo"));
t("handler ficha chama executor definirJuuinkaSelo",
  ficha.includes("this.actor.definirJuuinkaSelo(selo)"));
t("beneficios lidos do plano (sem numero copiado na UI)",
  ficha.includes("planoJuuinkaH1") && hud.includes("planoJuuinkaH1")
  && !/Voo 2|vooNivel: 2|precisaoAgilidade: 1/.test(ficha + hud));
t("HUD Modos: estado+seletor selo aria-pressed+motivo",
  tplModos.includes('data-action="juuinkaSelo"')
  && tplModos.includes("juuinkaSeloOpcoes")
  && tplModos.includes("aria-pressed")
  && hud.includes("definirJuuinkaSelo"));
for (const nome of ["JuuinkaSeloTitulo", "JuuinkaSeloAtual",
    "JuuinkaSeloPendente", "JuuinkaSeloCeu", "JuuinkaSeloTerra",
    "JuuinkaSeloBeneficioCeu", "JuuinkaSeloBeneficioTerra",
    "JuuinkaSeloSemNiMotivo", "JuuinkaSeloTravadoMotivo",
    "JuuinkaSeloFixo", "NotifJuuinkaSeloGuardado"]) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas, sem pagina, usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && !/H1|p\.\s?\d/.test(P[k] + E[k])
    && (ficha + hud + tplFicha + tplModos).includes(nome));
}
t("beneficio Ceu/Terra com placeholders do plano",
  ph(P["SHINOBI.Loc.JuuinkaSeloBeneficioCeu"] ?? "")
    === "altura,desloc,voo"
  && ph(P["SHINOBI.Loc.JuuinkaSeloBeneficioTerra"] ?? "")
    === "agi,desloc");

// (2) Gate de compra: helper puro comportamental.
const helperExiste = existsSync(new URL(
  "./module/gate-kami-nintai-ficha.mjs", import.meta.url));
t("helper gate-kami-nintai-ficha existe", helperExiste);
const gate = helperExiste
  ? await import("./module/gate-kami-nintai-ficha.mjs") : {};
const { avisosGateKamiNintai, itemTocaGateKamiNintai } = gate;
const cont = (id, nivel, escolhidos = [], extra = {}) => ({
  type: "hijutsu", name: id,
  system: { hijutsuId: id, nivel, efeitosEscolhidos: escolhidos,
    ...extra } });
const tal = (id) => ({ type: "talento", name: id,
  system: { aptidaoId: id } });
const chaves = (avisos) => (avisos ?? []).map((a) => a.chave);
const ctxOk = { forca: 5, espirito: 15, arte: 10, fuuinjutsu: 10,
  ocultismo: 15, mecanismos: 15, concentracao: 15,
  temVelocista: true, temAtaqueEmMovimento: true };
const ctxFraco = { forca: 1, espirito: 5, arte: 3, fuuinjutsu: 2,
  ocultismo: 5, mecanismos: 5, concentracao: 5,
  temVelocista: false, temAtaqueEmMovimento: false };

t("sem itens do gate: nenhum aviso",
  Array.isArray(avisosGateKamiNintai?.([tal("clone")], ctxFraco))
  && avisosGateKamiNintai([tal("clone")], ctxFraco).length === 0);
t("nintaijutsu sem pre avisa (Forca+aptidoes), nao bloqueia",
  chaves(avisosGateKamiNintai?.([cont("nintaijutsu", 3)], ctxFraco))
    .includes("SHINOBI.Loc.NotifNintaijutsuPreRequisitos"));
t("nintaijutsu com pre cumprido cala",
  avisosGateKamiNintai?.([cont("nintaijutsu", 3)], ctxOk)
    ?.length === 0);
t("ctx desconhecido nao inventa aviso numerico/aptidao",
  avisosGateKamiNintai?.([cont("nintaijutsu", 3)], {})
    ?.length === 0);
t("shikigami Nv1 sem Kami4/Arte-Espirito9 avisa",
  chaves(avisosGateKamiNintai?.(
    [cont("kamijutsu", 2), tal("shikigamiNoMaiNivel1")], ctxFraco))
    .includes("SHINOBI.Loc.NotifShikigamiPreRequisitos"));
t("shikigami Nv1 com Kami4 e Arte9 cala (ou, nao e)",
  avisosGateKamiNintai?.([cont("kamijutsu", 4),
    tal("shikigamiNoMaiNivel1")],
    { ...ctxFraco, arte: 9, espirito: 1 })?.length === 0);
t("shikigami Nv2 sem Nv1/Kami6 avisa evolucao",
  chaves(avisosGateKamiNintai?.(
    [cont("kamijutsu", 6), tal("shikigamiNoMaiNivel2")], ctxOk))
    .includes("SHINOBI.Loc.NotifShikigamiEvolucao"));
t("anjo escolhido sem shikigami avisa",
  chaves(avisosGateKamiNintai?.(
    [cont("kamijutsu", 5, ["anjoDePapel"])], ctxOk))
    .includes("SHINOBI.Loc.NotifKamiEfeitoPreRequisito"));
t("julgamento sem anjo/shikigami Nv2 avisa (escolha definida)",
  chaves(avisosGateKamiNintai?.([cont("kamijutsu", 6,
    ["julgamento"], { escolhaDefinida: true })], ctxOk))
    .filter((c) => c === "SHINOBI.Loc.NotifKamiEfeitoPreRequisito")
    .length >= 1);
t("emissario sem Fuuinjutsu do plano avisa com numero do plano",
  (avisosGateKamiNintai?.([cont("kamijutsu", 10,
    ["anjoDePapel", "emissarioDivino"], { escolhaDefinida: true }),
    tal("shikigamiNoMaiNivel2"), tal("shikigamiNoMaiNivel1")],
    { ...ctxOk, fuuinjutsu: 2 }) ?? [])
    .some((a) => a.chave === "SHINOBI.Loc.NotifKamiEfeitoPreRequisito"
      && String(a.args?.exigencia ?? "").includes("8")));
t("legado sem escolha definida nao cunha aviso de anjo",
  !(avisosGateKamiNintai?.([cont("kamijutsu", 6, ["julgamento"]),
    tal("shikigamiNoMaiNivel2"), tal("shikigamiNoMaiNivel1")], ctxOk)
    ?? []).some((a) => String(a.args?.exigencia ?? "")
      .includes("Anjo")));
t("hell stab sem armadura de raios avisa",
  chaves(avisosGateKamiNintai?.(
    [cont("nintaijutsu", 5, ["hellStab"])], ctxOk))
    .includes("SHINOBI.Loc.NotifKamiEfeitoPreRequisito"));
t("armadura de raios Nv2 sem nintai6/espirito9 avisa (plano)",
  (avisosGateKamiNintai?.([cont("nintaijutsu", 5,
    ["armaduraDeRaiosNivel2"])], { ...ctxOk, espirito: 5 }) ?? [])
    .some((a) => a.chave === "SHINOBI.Loc.NotifKamiEfeitoPreRequisito"));
t("rinnegan: caminho sem rinnegan/ocultismo avisa (plano)",
  chaves(avisosGateKamiNintai?.([tal("shurado")], ctxFraco))
    .includes("SHINOBI.Loc.NotifRinneganCaminhoPreRequisitos"));
t("rinnegan: caminho com pre cumprido cala",
  avisosGateKamiNintai?.([cont("rinnegan", 1), tal("shurado")],
    ctxOk)?.length === 0);
t("itemToca: container/talento do gate sim, alheio nao",
  itemTocaGateKamiNintai?.(cont("kamijutsu", 1)) === true
  && itemTocaGateKamiNintai?.(tal("shikigamiNoMaiNivel1")) === true
  && itemTocaGateKamiNintai?.(tal("velocista")) === true
  && itemTocaGateKamiNintai?.(tal("clone")) === false
  && itemTocaGateKamiNintai?.(null) === false);
t("drop/picker (mesmo _onDropItem) + adquirir + aba avisam",
  ficha.includes("itemTocaGateKamiNintai(item)")
  && ficha.includes("avisosGateKamiNintai")
  && (ficha.match(/avisosGateKamiNintai/g) ?? []).length >= 4);
for (const nome of ["NotifNintaijutsuPreRequisitos",
    "NotifShikigamiPreRequisitos", "NotifShikigamiEvolucao",
    "NotifKamiEfeitoPreRequisito",
    "NotifRinneganCaminhoPreRequisitos"]) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas, sem pagina, usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && !/H1|p\.\s?\d/.test(P[k] + E[k])
    && (ficha + ler("./module/gate-kami-nintai-ficha.mjs")
      ).includes(nome));
}
t("avisos dizem que nao bloqueia / mesa confere",
  /não bloqueia|mesa confere/i.test(
    P["SHINOBI.Loc.NotifNintaijutsuPreRequisitos"] ?? "")
  && /does not block|table checks/i.test(
    E["SHINOBI.Loc.NotifNintaijutsuPreRequisitos"] ?? ""));

// (3) Motivo do selo localizado (PT nao vaza em en).
globalThis.game = { i18n: { localize: (k) => E[k.replace(
  "SHINOBI.", "SHINOBI.")] ?? k } };
const { localizarMotivoExecutor, localizarExigenciaGate } =
  await import("./module/localizar-motivo.mjs");
t("exigencia do gate localiza fragmentos em en",
  localizarExigenciaGate("Força 2; Velocista")
    === "Strength 2; Velocista"
  && localizarExigenciaGate("Arte ou Espírito 9")
    === "Art or Spirit 9"
  && localizarExigenciaGate("Shikigami no Mai nível 2")
    === "Shikigami no Mai level 2");
const motivoTravado = "Juuinka: o Selo do Ceu e o tipo do selo "
  + "recebido e nao troca (H1 p. 57) — so o mestre corrige se a "
  + "ficha foi montada errada.";
t("motivo selo travado localiza em en mantendo fonte",
  /Heaven/.test(localizarMotivoExecutor(motivoTravado))
  && !/nao troca/.test(localizarMotivoExecutor(motivoTravado)));
t("motivo selo sem juuinka localiza em en",
  !/nao ha selo/.test(localizarMotivoExecutor(
    "Juuinka: sem Juuinka - Ichi/Ni na ficha nao ha selo p/ "
    + "guardar (H1 pp. 54-57).")));
delete globalThis.game;

// CSS camada R38.
const camada = css.slice(css.lastIndexOf("rodada 38"));
t("CSS R38: escala/alvo32/foco/forced/reduced/palavra inteira",
  camada.includes("--sns-escala-fonte")
  && camada.includes("min-height:32px")
  && camada.includes("focus-visible")
  && camada.includes("forced-colors")
  && camada.includes("prefers-reduced-motion")
  && camada.includes("word-break:normal")
  && camada.includes("juuinka-selo"));
t("invariantes: sem nuvem/alvo HUD novo, Principal intacta",
  !tplModos.includes("data-alvo") && !camada.includes("principal"));

console.log(`frente3-r38: ${ok}/${total}`);
if (ok !== total) process.exit(1);
