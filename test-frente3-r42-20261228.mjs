// Frente 3 R42 2026-12-28 — ganchos R41 de UI:
// (1) Tile asas/cauda Ceu/Terra (H1 p.57): executor R41 aceita
//     investida/camuflagemLB parcial/flanqueando declarados,
//     mas o tile nao declarava nada (padrao Correnteza/Nara).
// (2) Transferir Chakra (Samehada, H1 p.91): executor aceita
//     quantidade/destino, mas o HUD clicava direto (padrao
//     maximo/chakra) sem escolha do jogador.
// (3) regrasGerais Armas Especiais (H1 pp.82-83): so no card.
// Auditoria vizinha: PT vazando em en no quadrado R41
// (tipo/pre-requisito/Cheiro), motivo so em title, estado so
// por cor nas superficies recentes.
import { readFileSync, existsSync, readdirSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const planoJson = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") planoJson(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = planoJson(JSON.parse(ler("./lang/pt-BR.json")));
const E = planoJson(JSON.parse(ler("./lang/en.json")));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const hud = ler("./module/hud/combat-hud.mjs");
const tplAtaques = ler("./templates/hud/ataques.hbs");
const tplEquip = ler("./templates/hud/equipamentos.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const locPt = (chave, reserva) => P[chave] ?? reserva;
const locEn = (chave, reserva) => E[chave] ?? reserva;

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

// (1) Declaracoes do tile: helper puro, opts exatas do executor.
t("executor aceita investida/camuflagemLB/flanqueando (so leitura)",
  /rollAtaqueArmaNaturalJuuinka[\s\S]{0,2600}opts\.investida === true/.test(docs)
  && /rollAtaqueArmaNaturalJuuinka[\s\S]{0,2600}camuflagemLB: opts\.camuflagemLB/.test(docs)
  && /rollAtaqueArmaNaturalJuuinka[\s\S]{0,2600}flanqueando: opts\.flanqueando === true/.test(docs));
const helperNatural = await import(
  "./module/arma-natural-juuinka-hud.mjs");
const optsDecl = helperNatural.optsDeclaradasArmaNaturalJuuinkaHud;
t("helper de declaracoes existe", typeof optsDecl === "function");
t("nada declarado = nenhuma opt cunhada",
  JSON.stringify(optsDecl?.({})) === "{}"
  && JSON.stringify(optsDecl?.(null)) === "{}");
t("declarado vira so as opts exatas do executor",
  JSON.stringify(optsDecl?.({ investida: true,
    camuflagemParcial: true, flanqueando: true }))
    === JSON.stringify({ investida: true, flanqueando: true,
      camuflagemLB: { tipo: "parcial" } }));
t("forjado (string/numero) nao cunha declaracao",
  JSON.stringify(optsDecl?.({ investida: "true",
    camuflagemParcial: 1, flanqueando: "sim" })) === "{}");
t("template Ataques: 3 checkboxes c/ rotulo completo + aria-label c/ nome da arma",
  ["data-arma-natural-investida", "data-arma-natural-camuflagem-parcial",
    "data-arma-natural-flanqueando"].every((d) => tplAtaques.includes(d))
  && tplAtaques.includes("ArmaNaturalInvestida")
  && tplAtaques.includes("ArmaNaturalCamuflagemParcial")
  && tplAtaques.includes("ArmaNaturalFlanqueando")
  && /aria-label="\{\{armaNaturalJuuinkaHud\.nome\}\}: \{\{localize "SHINOBI\.Loc\.ArmaNaturalInvestida"\}\}"/.test(tplAtaques));
t("checkboxes dentro do bloco do tile (so com arma natural)",
  tplAtaques.indexOf("armaNaturalJuuinkaHud")
    < tplAtaques.indexOf("data-arma-natural-investida"));
t("handler le checkboxes e passa opts declaradas ao executor",
  /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}optsDeclaradasArmaNaturalJuuinkaHud/.test(hud)
  && /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}rollAtaqueArmaNaturalJuuinka\(/.test(hud));
t("handler nao perde o que ja existia (modo Investida, deteccao de flanqueio, nevoa, cena declarada)",
  /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}this\.modoInvestida/.test(hud)
  && /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}_detectarFlanqueamento/.test(hud)
  && /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}cam\.camuflagem/.test(hud)
  && /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}_cenaDeclaradaHud/.test(hud));
t("investida aplicada consome modo/penalidade como o Golpear (so com ok)",
  /#onAtacarArmaNaturalJuuinka[\s\S]{0,2400}penalidadeInvestida: true/.test(hud));

// (2)+(3) Helper de apresentacao das Armas Especiais.
const helperExiste = existsSync(new URL(
  "./module/arma-especial-hud.mjs", import.meta.url));
t("helper arma-especial-hud existe", helperExiste);
const helper = helperExiste
  ? await import("./module/arma-especial-hud.mjs") : {};
const { planoArmaEspecialH1 } = await import(
  "./module/arma-especial-h1.mjs");
const armasH1 = ["gunbai", "hiramekarei", "kabutowari", "kiba",
  "kubikiribocho", "kusanagi", "nuibari", "samehada", "shibuki"];
const planos = armasH1.map((id) => planoArmaEspecialH1(id, {}));
t("planos H1 das 9 armas lidos da fonte", planos.every(Boolean));

// (3) regrasGerais: texto do plano sem pagina, pt identico, en traduzido.
const regras = helper.regrasGeraisArmaEspecialHud;
const regrasPt = regras?.(planos[0], locPt) ?? "";
t("regrasGerais visivel: texto do plano sem fonte/pagina na UI",
  regrasPt.length > 100
  && !/H1 p/.test(regrasPt)
  && planos[0].regrasGerais.startsWith(regrasPt.slice(0, 60)));
t("regrasGerais pt identico ao plano (so a fonte sai) e en traduzido",
  P["SHINOBI.Loc.ArmaEspecialRegrasGerais"] === regrasPt
  && (regras?.(planos[0], locEn) ?? "") !== regrasPt
  && !/H1 p/.test(regras?.(planos[0], locEn) ?? ""));
t("sem plano/regras: vazio, nada cunhado",
  regras?.(null, locPt) === "" && regras?.({}, locPt) === ""
  && regras?.(planos[0], null) === "");
t("contexto expoe regrasGerais uma vez + template quadrado em Equipamentos",
  hud.includes("regrasGeraisArmaEspecialHud")
  && tplEquip.includes("regrasGeraisArmaEspecialHud")
  && tplEquip.includes("arma-especial-regras")
  && tplEquip.includes("ArmaEspecialRegrasGeraisTitulo"));
t("sem chip/toggle de sensor novo em Equipamentos",
  !/data-action="[^"]*[Ss]ensor/.test(tplEquip));

// Auditoria PT em en: tipo/pre-requisito/Cheiro do quadrado R41.
const textoPlano = helper.textoPlanoArmaEspecialHud;
t("tipo/pre-requisito de todas as armas H1 localizados (pt identico, en diferente)",
  planos.every((p) => [p.tipoEspecial, p.preRequisito].every((txt) =>
    textoPlano?.(txt, locPt) === txt
    && textoPlano?.(txt, locEn) !== txt)));
t("texto desconhecido do plano cai no original (sem cunhar traducao)",
  textoPlano?.("Texto novo do plano", locEn) === "Texto novo do plano");
const cheiro = helper.cheiroNotaArmaEspecialHud;
const planoSamehada = planos.find((p) => p.armaId === "samehada");
const tecCheiro = planoSamehada.tecnicas
  .find((x) => x.id === "cheiroDoChakra");
t("nota do Cheiro localizada (pt identico sem o parentese interno, en diferente)",
  cheiro?.(planoSamehada, locPt)
    === "Cheiro do Chakra: como a aptidão Sensor, mas só detecta seres com Chakra Expandido"
  && !/sensores\.mjs/.test(cheiro?.(planoSamehada, locPt) ?? "")
  && cheiro?.(planoSamehada, locEn)
    !== cheiro?.(planoSamehada, locPt)
  && cheiro?.(planos[0], locPt) === "");

// (2) Transferir Chakra: estado/nota da fonte, opts do dialogo.
const tecTransferir = planoSamehada.tecnicas
  .find((x) => x.id === "transferirChakra");
const estadoTransf = helper.estadoTransferirChakraHud;
const comSaldo = estadoTransf?.(tecTransferir,
  { chakraArmazenado: 7, transferenciasHoje: 2 }, locPt);
t("estado Transferir: armazenado/hoje do item + nota/limite da fonte em texto",
  comSaldo?.armazenado === 7 && comSaldo?.transferenciasHoje === 2
  && comSaldo?.bloqueada === false
  && comSaldo?.nota === tecTransferir.nota
  && /7/.test(comSaldo?.estadoTexto ?? "")
  && /2/.test(comSaldo?.estadoTexto ?? ""));
t("nota Transferir en traduzida (sem vazar PT do plano)",
  (estadoTransf?.(tecTransferir, { chakraArmazenado: 7 }, locEn)
    ?.nota ?? "") !== tecTransferir.nota);
const semSaldo = estadoTransf?.(tecTransferir,
  { chakraArmazenado: 0, transferenciasHoje: 0 }, locPt);
t("sem armazenado: bloqueada c/ motivo visivel em texto (sem pagina)",
  semSaldo?.bloqueada === true
  && (semSaldo?.motivo ?? "").length > 10
  && !/H1 p/.test(semSaldo?.motivo ?? ""));
t("estado forjado saneado; outra tecnica = null",
  estadoTransf?.(tecTransferir,
    { chakraArmazenado: "9", transferenciasHoje: -3 }, locPt)
    ?.armazenado === 0
  && estadoTransf?.(tecCheiro, {}, locPt) === null
  && estadoTransf?.(null, {}, locPt) === null);
const optsTransf = helper.optsTransferirChakraHud;
t("opts do dialogo: destino/quantidade exatos do executor",
  JSON.stringify(optsTransf?.({ destino: "vitalidade",
    quantidade: "3" }))
    === JSON.stringify({ destino: "vitalidade", quantidade: 3 })
  && JSON.stringify(optsTransf?.({ destino: "chakra",
    quantidade: 5 }))
    === JSON.stringify({ destino: "chakra", quantidade: 5 }));
t("quantidade vazia/invalida omitida (executor usa o maximo); destino forjado cai em chakra",
  JSON.stringify(optsTransf?.({ destino: "alvo", quantidade: "" }))
    === JSON.stringify({ destino: "chakra" })
  && JSON.stringify(optsTransf?.({ destino: "vitalidade",
    quantidade: 0 })) === JSON.stringify({ destino: "vitalidade" })
  && optsTransf?.(null) === null);
t("executor recebe quantidade/destino (so leitura do contrato)",
  /quantidade: opts\.quantidade, destino: opts\.destino/.test(docs));
t("contexto anexa estado Transferir lendo flag do item; template mostra nota/estado/motivo visiveis",
  hud.includes("estadoTransferirChakraHud")
  && /armaEspecial/.test(hud.slice(hud.indexOf("tecnicasArmaEspecial"),
    hud.indexOf("tecnicasArmaEspecial") + 3000))
  && tplEquip.includes("transferir-chakra-estado")
  && tplEquip.includes("t.transferir.nota")
  && tplEquip.includes("t.transferir.estadoTexto"));
t("botao Transferir bloqueado: disabled + data-motivo (focavel) + motivo visivel",
  /t\.bloqueada[^>]*disabled/.test(tplEquip)
  && tplEquip.includes("data-motivo=")
  && tplEquip.includes("t.motivo"));
t("handler abre dialogo quantidade/destino, devolve foco e delega ao executor",
  /#onUsarTecnicaArmaEspecial[\s\S]{0,3600}transferirChakra/.test(hud)
  && /#onUsarTecnicaArmaEspecial[\s\S]{0,3600}DialogV2\.input/.test(hud)
  && /#onUsarTecnicaArmaEspecial[\s\S]{0,3600}_devolverFocoDialogoHud/.test(hud)
  && /#onUsarTecnicaArmaEspecial[\s\S]{0,3600}optsTransferirChakraHud/.test(hud)
  && /#onUsarTecnicaArmaEspecial[\s\S]{0,3600}usarTecnicaArmaEspecial\(/.test(hud));
t("handler sem segundo caminho (sem gastarChakra/setFlag/_devolverRecursoDelta)",
  !/#onUsarTecnicaArmaEspecial[\s\S]{0,3600}(gastarChakra|setFlag|_devolverRecursoDelta)/
    .test(hud));
t("dialogo sem alvo exibido (destino e escolha chakra/Vitalidade, nao alvo do HUD)",
  /#onUsarTecnicaArmaEspecial[\s\S]{0,3600}TransferirChakraDestino/.test(hud)
  && !/#onUsarTecnicaArmaEspecial[\s\S]{0,3600}(_alvoMarcado|user\.targets)/
    .test(hud));

// Motivo novo do executor (proficiencia, F1 R42) localizado.
const { localizarMotivoExecutor } = await import(
  "./module/localizar-motivo.mjs");
const motivoProf = "Samehada: sem a aptidão Usar Arma específica para esta arma especial, só ataques básicos e bloqueios com −3 — técnicas impossíveis (H1 p. 82).";
globalThis.game = { i18n: { localize: (chave) =>
  P[chave] ?? chave } };
const profPt = localizarMotivoExecutor(motivoProf);
globalThis.game = { i18n: { localize: (chave) =>
  E[chave] ?? chave } };
t("motivo proficiencia mapeado (pt identico, en traduzido)",
  profPt === motivoProf
  && localizarMotivoExecutor(motivoProf) !== motivoProf);
delete globalThis.game;

// CSS R42: alvo/escala/foco/forced-colors/reduced-motion.
const cssR42 = css.slice(css.indexOf("Frente 3 rodada 42"));
t("CSS R42 existe (camada nova, sem tocar Principal)",
  cssR42.length > 200 && !/principal/i.test(cssR42));
t("alvo >=32px + escala fonte + palavras inteiras + tabular",
  /arma-natural-declaracao/.test(cssR42)
  && /arma-especial-regras/.test(cssR42)
  && /transferir-chakra-estado/.test(cssR42)
  && /min-height:32px/.test(cssR42)
  && /var\(--sns-escala-fonte/.test(cssR42)
  && /white-space:normal/.test(cssR42)
  && /tabular-nums/.test(cssR42));
t("foco visivel + forced-colors + reduced-motion na camada",
  /:focus-visible/.test(cssR42)
  && /forced-colors:active/.test(cssR42)
  && /prefers-reduced-motion:reduce/.test(cssR42));
t("sem pagina/fonte na UI nova (templates tocados)",
  !/arma-natural-declaracao[^<]*H1 p/.test(tplAtaques)
  && !/regrasGeraisArmaEspecialHud[^<]*H1 p/.test(tplEquip)
  && !/transferir-chakra-estado[^<]*H1 p/.test(tplEquip));

console.log(`\nFrente3 R42: ${ok}/${total}`);
if (ok !== total) process.exit(1);
