// Frente 3 R40 2026-12-28 — ganchos R39 de UI:
// (1) Asas/cauda Ceu/Terra (H1 p.57): executor R39 pronto
//     (armaNaturalJuuinka/rollAtaqueArmaNaturalJuuinka), mas
//     nenhuma superficie chamava — ataque inalcançavel no HUD.
// (2) Sonda Lariat / tabela Shikigami: caem quando o plano
//     expuser (condicional honesto, padrao R39).
// (3) Vizinha a11y/i18n: sem-unidades so em title nos tiles
//     de ataque, selo travado sem motivo visivel no HUD,
//     alvo dos chips de ataque, paridade i18n.
import { readFileSync, existsSync, readdirSync } from "node:fs";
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
const hud = ler("./module/hud/combat-hud.mjs");
const tplAtaques = ler("./templates/hud/ataques.hbs");
const tplModos = ler("./templates/hud/modos.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const gateHelper = ler("./module/gate-kami-nintai-ficha.mjs");
const lariatHelper = ler("./module/lariat-distancia-ficha.mjs");

// i18n paridade/placeholders/mortas (metodo das rodadas).
t("paridade pt=en", JSON.stringify(Object.keys(P).sort())
  === JSON.stringify(Object.keys(E).sort()));
const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
  .map((m) => m[1]).sort().join(",");
t("placeholders identicos em todas",
  Object.keys(P).every((k) => ph(P[k]) === ph(E[k])));
const lerArvore = (dir, ext) => readdirSync(
  new URL(dir, import.meta.url), { recursive: true })
  .filter((f) => String(f).endsWith(ext))
  .map((f) => ler(`${dir}/${f}`)).join("\n");
const fontes = lerArvore("./module", ".mjs")
  + lerArvore("./templates", ".hbs");
t("zero chave morta (nome final aparece em module/templates)",
  Object.keys(P).every((k) => fontes.includes(k.split(".").at(-1))
    || ler("./system.json").includes(k)));

// (1) Helper puro do tile, numeros do executor (sem copia).
t("executor R39 existe (so leitura)",
  docs.includes("armaNaturalJuuinka()")
  && docs.includes("rollAtaqueArmaNaturalJuuinka"));
const helperExiste = existsSync(new URL(
  "./module/arma-natural-juuinka-hud.mjs", import.meta.url));
t("helper arma-natural-juuinka-hud existe", helperExiste);
const helper = helperExiste
  ? await import("./module/arma-natural-juuinka-hud.mjs") : {};
const estado = helper.estadoArmaNaturalJuuinkaHud;
const loc = (chave, reserva) => reserva;
const atorStub = (arma, forca = 10) => ({
  armaNaturalJuuinka: () => arma,
  danoBaseCorporal: (d) => 100 + d,
  atributo: (id) => (id === "for" ? forca : 0) });
const asas = estado?.(atorStub({ id: "asasJuuinka",
  nome: "Asas do Selo do Céu", tamanho: "mediana",
  tipoDano: "corte", danoArma: 3,
  bloqueiaArmadoDesarmadoProjetil: true,
  bloqueiaOrigemPoder: false }), loc);
t("asas: nome/detalhe/dano base do executor, sem trava",
  asas?.nome === "Asas do Selo do Céu"
  && /mediana/.test(asas?.detalhe ?? "")
  && /corte/.test(asas?.detalhe ?? "")
  && /3/.test(asas?.detalhe ?? "")
  && asas?.danoBase === 103 && asas?.bloqueada === false);
t("asas: nota de bloqueio em texto (armado/desarmado/projetil, nao poder)",
  /[Bb]loqueiam armado, desarmado e projétil/.test(asas?.nota ?? "")
  && /não bloqueiam/.test(asas?.nota ?? "")
  && /poder/.test(asas?.nota ?? ""));
t("asas: aria-label completo (atacar + dano base + nota)",
  /Atacar com Asas do Selo do Céu \(CC\)/.test(asas?.ariaLabel ?? "")
  && /dano base 103/.test(asas?.ariaLabel ?? "")
  && (asas?.ariaLabel ?? "").includes(asas?.nota ?? "∅"));
const caudaFraca = estado?.(atorStub({ id: "caudaJuuinka",
  nome: "Cauda do Selo da Terra", tamanho: "pesada",
  tipoDano: "esmagamento", danoArma: 5, forcaMinima: 12 }, 9), loc);
t("cauda sem Forca minima: bloqueada com motivo em texto",
  caudaFraca?.bloqueada === true
  && /Força 12/.test(caudaFraca?.motivo ?? "")
  && /efetiva 9/.test(caudaFraca?.motivo ?? "")
  && (caudaFraca?.ariaLabel ?? "").includes(caudaFraca?.motivo ?? "∅"));
const caudaForte = estado?.(atorStub({ id: "caudaJuuinka",
  nome: "Cauda do Selo da Terra", tamanho: "pesada",
  tipoDano: "esmagamento", danoArma: 7, forcaMinima: 12 }, 14), loc);
t("cauda liberada: numero vem do executor (danoArma 7 reflete)",
  caudaForte?.bloqueada === false
  && caudaForte?.danoBase === 107
  && /7/.test(caudaForte?.detalhe ?? ""));
t("sem Ni/selo (executor null) e id forjado: sem tile, nada cunhado",
  estado?.(atorStub(null), loc) === null
  && estado?.({}, loc) === null
  && estado?.(null, loc) === null
  && estado?.(atorStub({ id: "chifreJuuinka", danoArma: 9 }), loc)
    === null);
t("helper nao copia numero do livro (sem dano/forca literais)",
  helperExiste && !/danoArma:\s*\d|forcaMinima\s*[:=]\s*\d|===?\s*12\b/
    .test(ler("./module/arma-natural-juuinka-hud.mjs")));

// Superficie HUD: tile em Ataques + handler + hotbar/previa.
t("template Ataques: tile condicional com nota/motivo visivel",
  tplAtaques.includes("armaNaturalJuuinkaHud")
  && tplAtaques.includes('data-action="atacarArmaNaturalJuuinka"')
  && tplAtaques.includes("armaNaturalJuuinkaHud.nota")
  && tplAtaques.includes("armaNaturalJuuinkaHud.ariaLabel"));
t("tile bloqueado: disabled + data-motivo (nunca so cor/title)",
  /armaNaturalJuuinkaHud\.bloqueada[^>]*disabled/.test(tplAtaques)
  && tplAtaques.includes(
    'data-motivo="{{armaNaturalJuuinkaHud.motivo}}"'));
t("HUD: action registrada + contexto so na parte ataques",
  hud.includes("atacarArmaNaturalJuuinka: CombatHud.#onAtacarArmaNaturalJuuinka")
  && hud.includes("context.armaNaturalJuuinkaHud")
  && hud.includes("estadoArmaNaturalJuuinkaHud"));
t("handler chama executor com dif do alvo e defensor",
  hud.includes("rollAtaqueArmaNaturalJuuinka({")
  && hud.includes("difAlvo")
  && /rollAtaqueArmaNaturalJuuinka\(\{[^}]*defensor/s.test(hud));
t("handler: camuflagem total bloqueia e motivo localiza",
  /#onAtacarArmaNaturalJuuinka[\s\S]{0,1200}_camuflagemParaAtaque/
    .test(hud)
  && /#onAtacarArmaNaturalJuuinka[\s\S]{0,1600}localizarMotivoExecutor/
    .test(hud));
t("hotbar + previa do tile (mesmo fluxo do clique)",
  hud.includes('"atacarArmaNaturalJuuinka"')
  && /acao === "atacarArmaNaturalJuuinka"/.test(hud));
for (const nome of ["ArmaNaturalJuuinkaAsasNome",
    "ArmaNaturalJuuinkaCaudaNome", "ArmaNaturalJuuinkaDetalhe",
    "ArmaNaturalJuuinkaAsasNota", "ArmaNaturalJuuinkaCaudaNota",
    "ArmaNaturalJuuinkaTamanhoMediana",
    "ArmaNaturalJuuinkaTamanhoPesada",
    "ArmaNaturalJuuinkaTipoCorte",
    "ArmaNaturalJuuinkaTipoEsmagamento"]) {
  const k = `SHINOBI.Loc.${nome}`;
  t(`chave ${nome} pt+en distintas, sem pagina, usada`,
    !!P[k] && !!E[k] && P[k] !== E[k]
    && !/H1|p\.\s?\d/.test(P[k] + E[k]) && fontes.includes(nome));
}
t("detalhe/cauda com placeholders do executor",
  ph(P["SHINOBI.Loc.ArmaNaturalJuuinkaDetalhe"] ?? "")
    === "danoArma,tamanho,tipo"
  && ph(P["SHINOBI.Loc.ArmaNaturalJuuinkaCaudaNota"] ?? "")
    === "atual,min");

// (2) Sonda Lariat / tabela Shikigami (condicional).
const { planoNintaijutsuH1, planoKamijutsuH1 } =
  await import("./module/automacao.mjs");
const lariatPlano = planoNintaijutsuH1({ nivel: 10,
  distanciaAntesMetros: 30 }).efeitos?.lariat ?? {};
const planoExpoeLariat = ["passoBonusEvolucaoNv8Metros",
  "tetoBonusEvolucaoNv8", "nivelEvolucaoBonusNv8"] // R41
  .some((k) => k in lariatPlano);
if (planoExpoeLariat) {
  t("plano expoe passo/teto/evolucao: sonda do helper caiu",
    !/bonusEvolucao\(n, 10000\)|for \(let d = 1/.test(lariatHelper));
} else {
  t("plano nao expoe Lariat: sonda mantida com gancho nomeado",
    lariatHelper.includes("sonda")
    && lariatHelper.includes("Gancho p/ F1/F2"));
  const { estadoLariatDistancia } =
    await import("./module/lariat-distancia-ficha.mjs");
  const est = estadoLariatDistancia(10);
  t("sonda segue conferindo com o plano (bonus passo/teto)",
    planoNintaijutsuH1({ nivel: est.nivelEvolucao,
      distanciaAntesMetros: est.passoMetros })
      .efeitos.lariat.bonusEvolucaoNv8 === est.bonusPorPasso
    && planoNintaijutsuH1({ nivel: est.nivelEvolucao,
      distanciaAntesMetros: 10000 })
      .efeitos.lariat.bonusEvolucaoNv8 === est.tetoBonus);
}
const planoKami = planoKamijutsuH1({});
const planoExpoeShikigami =
  /kamiNinpou|arteOuEspirito/.test(JSON.stringify(planoKami));
if (planoExpoeShikigami) {
  t("plano expoe pre Shikigami: tabela do helper caiu",
    !gateHelper.includes("PRE_SHIKIGAMI")
    && gateHelper.includes("planoKamijutsuH1"));
  const gate = await import("./module/gate-kami-nintai-ficha.mjs");
  const avisos = gate.avisosGateKamiNintai(
    [{ type: "hijutsu", name: "kamijutsu",
       system: { hijutsuId: "kamijutsu", nivel: 2,
         efeitosEscolhidos: [] } },
     { type: "talento", name: "shikigamiNoMaiNivel1",
       system: { aptidaoId: "shikigamiNoMaiNivel1" } }],
    { arte: 3, espirito: 5 });
  t("gate Shikigami segue avisando sem pre cumprido (via plano)",
    avisos.some((a) =>
      a.chave === "SHINOBI.Loc.NotifShikigamiPreRequisitos"));
} else {
  t("plano nao expoe Shikigami: tabela minima mantida",
    gateHelper.includes("PRE_SHIKIGAMI"));
}

// (3) Vizinha.
t("ataques sem unidades: motivo no aria-label e em texto visivel",
  (tplAtaques.match(/SemUnidadesArma/g) ?? []).length >= 4
  && /aria-label="\{\{localize[^>]*SemUnidadesArma/.test(tplAtaques)
  && tplAtaques.includes("hud-sem-unidades"));
t("modos: selo travado com motivo visivel no HUD (nao so aria/title)",
  tplModos.includes("JuuinkaSeloFixo")
  && tplModos.includes("juuinkaSeloDefinido"));
const camadaR40 = css.slice(css.indexOf("Frente 3 rodada 40"));
t("CSS R40 existe (camada nova no fim)",
  camadaR40.length > 200 && css.indexOf("Frente 3 rodada 40")
    > css.indexOf("Frente 3 rodada 39"));
t("CSS R40: tile/nota alvo>=32px, chip de ataque 32px",
  camadaR40.includes("arma-natural-juuinka")
  && /min-height:32px/.test(camadaR40)
  && camadaR40.includes("hud-chip-info"));
t("CSS R40: escala 112/125% (var --sns-escala-fonte)",
  /font-size:calc\([^)]*--sns-escala-fonte/.test(camadaR40));
t("CSS R40: foco visivel + forced-colors + reduced-motion",
  camadaR40.includes(":focus-visible")
  && camadaR40.includes("forced-colors:active")
  && camadaR40.includes("CanvasText")
  && camadaR40.includes("Highlight")
  && camadaR40.includes("prefers-reduced-motion:reduce"));
t("CSS R40: palavras inteiras, sem fonte fixa fora da escala",
  camadaR40.includes("word-break:normal")
  && !/font-size:(?!calc|max\()\d/.test(camadaR40));
t("invariantes: sem nuvem/alvo/iniciativa novos no HUD",
  !/nuvem/i.test(tplAtaques + tplModos)
  && !tplAtaques.includes("data-iniciativa")
  && !camadaR40.includes("principal"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
