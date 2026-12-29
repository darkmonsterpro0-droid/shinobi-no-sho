// Frente 3 R43 2026-12-28 — ganchos R42 de UI/a11y/i18n:
// (1) Regeneracao de Vigor (H2 pp.13-14): executor R42 exige
//     aliado mirado (T) != si e aceita manutencao, mas o HUD
//     so tinha o botao generico (nome+custo): sem instrucao de
//     mirar, sem manutencao alcancavel, sem estado/motivo.
// (2) Nota das demais tecnicas de Armas Especiais no
//     aria-label: PT do plano vazando em en (so Transferir e
//     o quadrado do Cheiro localizados na R42).
// (3) Opcoes de Usar Arma sem as especiais H1 no config: o
//     seletor da ficha nao oferece Samehada etc., embora o
//     executor ja aceite escolha.valor = armaId (R42).
// Auditoria vizinha: title-only, estado so cor, alvo <32px
// fora da Principal, fonte fixa sem escala, forced-colors/
// reduced-motion nas superficies tocadas.
import { readFileSync, readdirSync, existsSync } from "node:fs";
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
const tplApt = ler("./templates/hud/aptidoes.hbs");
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

// (1) Executor existente (so leitura): aliado != si, manutencao.
t("executor exige aliado mirado e aceita manutencao (so leitura)",
  docs.includes('id === "regeneracaoDeVigor"')
  && docs.includes('opts.opcao === "manutencao"')
  && docs.includes("mire (T) o aliado adjacente"));
const { planoRegeneracaoVigor, planoArmaEspecialH1,
  planoArmaEspecialH2 } = await import("./module/automacao.mjs");
const helperRegen = existsSync(new URL(
  "./module/regeneracao-vigor-hud.mjs", import.meta.url))
  ? await import("./module/regeneracao-vigor-hud.mjs") : {};
const estadoRegen = helperRegen.estadoRegeneracaoVigorHud;
const optsRegen = helperRegen.optsRegeneracaoVigorHud;
t("helper puro da Regeneracao existe",
  typeof estadoRegen === "function" && typeof optsRegen === "function");
const ctxRegen = (vig, esp) => ({ tem: true, vigor: vig,
  espirito: esp, planoInicial: planoRegeneracaoVigor(esp),
  planoManutencao: planoRegeneracaoVigor(esp,
    { manutencao: true }) });
const regenOk = estadoRegen?.(ctxRegen(4, 6), locPt);
t("sem a aptidao nao ha tile",
  estadoRegen?.({ ...ctxRegen(4, 6), tem: false }, locPt) === null
  && estadoRegen?.(null, locPt) === null);
t("estado le numeros do plano (custo/dano/cura, sem copiar)",
  regenOk?.bloqueada === false
  && regenOk.estadoTexto.includes("3")
  && regenOk.estadoTexto.includes("6")
  && regenOk.mordidaTexto.includes("3")
  && regenOk.manutencaoTexto.includes("2"));
t("nota manda mirar (T) o aliado adjacente, sem exibir alvo",
  /\(T\)/.test(regenOk?.nota ?? "")
  && /aliado adjacente/.test(regenOk?.nota ?? "")
  && !/H2|p\. 13/.test(regenOk?.nota ?? ""));
t("pre-requisito do plano bloqueia com motivo visivel sem pagina",
  (() => { const r = estadoRegen?.(ctxRegen(0, 2), locPt);
    return r?.bloqueada === true
      && /Vigor 1/.test(r.motivo) && /Espírito 3/.test(r.motivo)
      && !/H2|p\. 13/.test(r.motivo); })());
t("en traduz nota/estado/motivo (sem vazar PT)",
  (() => { const r = estadoRegen?.(ctxRegen(0, 6), locEn);
    return r && r.nota !== regenOk.nota
      && r.motivo !== estadoRegen(ctxRegen(0, 6), locPt).motivo
      && /target/i.test(r.nota); })());
t("opts exatas do executor; forjado cai na mordida inicial",
  JSON.stringify(optsRegen?.("manutencao"))
    === JSON.stringify({ opcao: "manutencao" })
  && JSON.stringify(optsRegen?.("inicial")) === "{}"
  && JSON.stringify(optsRegen?.("forjado")) === "{}"
  && JSON.stringify(optsRegen?.(null)) === "{}");
t("contexto HUD monta o tile e tira o botao generico duplicado",
  hud.includes("regeneracaoVigorHud")
  && hud.includes("estadoRegeneracaoVigorHud")
  && hud.includes('detalhe.id === "regeneracaoDeVigor"'));
t("handler delega ao executor, sem segundo caminho na superficie",
  hud.includes("usarRegeneracaoVigor")
  && /usarTecnicaAptidao\(\s*"regeneracaoDeVigor"/.test(hud)
  && !/static async #onUsarRegeneracaoVigor[\s\S]{0,600}(gastarChakra|_devolverRecursoDelta|setFlag)/.test(hud));
t("template: nota/estado/motivo em texto, 2 modos, disabled focavel",
  tplApt.includes("regeneracaoVigorHud.nota")
  && tplApt.includes("regeneracaoVigorHud.estadoTexto")
  && tplApt.includes("regeneracaoVigorHud.motivo")
  && tplApt.includes('data-modo="inicial"')
  && tplApt.includes('data-modo="manutencao"')
  && /regeneracaoVigorHud\.bloqueada[\s\S]{0,200}disabled data-motivo/.test(tplApt)
  && tplApt.includes("regeneracaoVigorHud.ariaMordida")
  && tplApt.includes("regeneracaoVigorHud.ariaManutencao"));
t("motivos do executor da Regeneracao localizados",
  (() => { const fonte = ler("./module/localizar-motivo.mjs");
    return fonte.includes("MotivoExecutorRegeneracaoVigorAlvo")
      && fonte.includes("MotivoExecutorRegeneracaoVigorPre"); })());

// (2) Notas das tecnicas de armas especiais no aria-label.
const helperArma = await import("./module/arma-especial-hud.mjs");
const notaHud = helperArma.notaTecnicaArmaEspecialHud;
t("helper de nota localizada existe", typeof notaHud === "function");
const armasH1 = ["samehada", "kubikiribocho", "kiba", "nuibari",
  "kabutowari", "shibuki", "hiramekarei", "gunbai", "kusanagi"];
const armasH2 = ["lancaRetratil", "foiceDeJashin",
  "espadasSuperVibrantes"];
const tecnicas = [
  ...armasH1.flatMap((id) => planoArmaEspecialH1(id,
    { forca: 12, espirito: 12, inteligencia: 12,
      chakraTotal: 100 }).tecnicas),
  ...armasH2.flatMap((id) => planoArmaEspecialH2(id,
    { forca: 12, quantidadeEspadas: 7 }).tecnicas)];
t("catalogo enumerado: 44 H1 + 7 H2 tecnicas",
  tecnicas.length === 51);
t("toda nota: pt identico ao plano, en traduzido (sem PT vazando)",
  tecnicas.every((tec) => notaHud?.(tec, locPt) === tec.nota
    && notaHud?.(tec, locEn)
    && notaHud(tec, locEn) !== tec.nota));
t("nota dinamica da Sucao (Forca<8) localizada com o numero",
  (() => { const tec = planoArmaEspecialH2("lancaRetratil",
      { forca: 5 }).tecnicas[0];
    return notaHud?.(tec, locPt) === tec.nota
      && /Strength 8 \(current 5\)/.test(notaHud?.(tec, locEn) ?? ""); })());
t("tecnica desconhecida cai na nota original (sem inventar)",
  notaHud?.({ id: "novaTecnica", nota: "texto novo" }, locEn)
    === "texto novo"
  && notaHud?.(null, locEn) === "");
t("contexto HUD aplica a nota localizada no aria-label",
  hud.includes("notaTecnicaArmaEspecialHud")
  && tplEquip.includes("{{t.nota}}"));

// (3) Usar Arma: especiais H1 nas opcoes (config compartilhado,
// executor intocado — ja aceita escolha.valor = armaId).
const config = await import("./module/config.mjs");
const opcoesUsarArma = config.ESCOLHAS_APTIDAO.usarArma.opcoes;
t("opcoes de Usar Arma incluem as 9 especiais H1 da fonte unica",
  config.ARMAS_ESPECIAIS_H1.every((a) => opcoesUsarArma
    .some((o) => o.valor === a.id && o.nome === a.nome)));
t("sem valor duplicado nas opcoes de Usar Arma",
  new Set(opcoesUsarArma.map((o) => o.valor)).size
    === opcoesUsarArma.length);
t("escolha Samehada resolve (nao pendente) pelo resolver da ficha",
  (() => { const r = config.resolverEscolhaAptidao(
      { type: "talento", name: "Usar Arma",
        system: { aptidaoId: "usarArma",
          escolha: { tipo: "arma", valor: "samehada" } } });
    return r?.valor === "samehada" && r?.nome === "Samehada"
      && r?.pendente === false; })());
t("executor ja aceita escolha.valor = armaId (so leitura)",
  docs.includes("i.system?.escolha?.valor"));

// Auditoria vizinha nas superficies tocadas.
const cssR43 = css.slice(css.indexOf("Frente 3 rodada 43"));
t("CSS R43: alvo 32px, escala 112/125%, palavras inteiras",
  cssR43.includes("regeneracao-vigor")
  && cssR43.includes("min-height:32px")
  && cssR43.includes("var(--sns-escala-fonte")
  && cssR43.includes("overflow-wrap:normal")
  && !/font-size:\d+px[;}]/.test(cssR43));
t("CSS R43: foco visivel, forced-colors e reduced-motion",
  cssR43.includes(":focus-visible")
  && cssR43.includes("forced-colors:active")
  && cssR43.includes("prefers-reduced-motion:reduce"));
t("tile sem estado so por cor/title: texto visivel no template",
  tplApt.includes('class="regeneracao-vigor-estado" role="note"')
  && !/regeneracao-vigor[^>]*title=/.test(tplApt));
t("invariantes: sem alvo/iniciativa/contagem novos no HUD",
  !tplApt.includes("regeneracaoVigorHud.alvo")
  && !hud.includes("regeneracaoVigorHud = { alvo"));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
