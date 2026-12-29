// Frente 3 R41 2026-12-28 — ganchos R40 de UI:
// (1) Liberacao Senninka (H1 pp.80-81): executor liberarSenninka
//     existe desde R40, mas nenhuma superficie chamava —
//     liberar/Secondo Estagio inalcancavel jogando.
// (2) Armas Especiais/Cheiro (H1 pp.82-92): plano R40 expoe
//     tipoEspecial/preRequisito/tabela e a tecnica Cheiro do
//     Chakra, mas o HUD so mostrava nome/acao/custo (nota so
//     no card); sem duplicar chip de sensor existente.
// (3) Motivos PT novos (Senninka/Armas Especiais) localizados.
// (4) A11y vizinha: bloqueado focavel c/ motivo visivel,
//     alvo >=32px fora da Principal, escala, foco,
//     forced-colors, reduced-motion, estado nao so por cor.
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
const tplPoderes = ler("./templates/hud/poderes.hbs");
const tplEquip = ler("./templates/hud/equipamentos.hbs");
const css = ler("./styles/sistema.css");
const docs = ler("./module/documents.mjs");
const loc = (chave, reserva) => reserva;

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

// (1) Helper puro da liberacao, numeros so do plano injetado.
t("executor liberarSenninka existe (so leitura)",
  docs.includes("async liberarSenninka"));
const helperExiste = existsSync(new URL(
  "./module/senninka-liberacao-hud.mjs", import.meta.url));
t("helper senninka-liberacao-hud existe", helperExiste);
const helper = helperExiste
  ? await import("./module/senninka-liberacao-hud.mjs") : {};
const estado = helper.estadoSenninkaLiberacaoHud;
// Plano stub com numeros estranhos: superficie reflete o plano,
// nao copia numero do livro (25%/Nv5/2 chakra nao podem vazar).
const planoStub = ({ nivelPoder, nivelLiberado }) => ({
  primeiroEstagio: {
    percentual: Math.min(100, nivelLiberado * 30),
    cemPorCentoNoNivel: 4,
    acao: nivelLiberado * 2 <= nivelPoder ? "parcial" : "movimento",
    custoChakra: nivelLiberado * 3,
    bonus: [{ id: "forca", nome: "Força +4" },
      { id: "durezaCorpo", nome: "Dureza de Corpo +1" }] },
  segundoEstagio: { nivelMinimo: 7, acao: "parcial",
    custoChakra: 9, bonusPagosPorTurno: 6 } });
const livre = estado?.({ nivel: 8, liberado: null, chakra: 99 },
  loc, planoStub);
t("opcoes 1..nivel com %/acao/custo do plano stub",
  livre?.opcoes?.length === 8
  && livre.opcoes[0].percentual === 30
  && livre.opcoes[0].custoChakra === 3
  && livre.opcoes[7].percentual === 100
  && livre.opcoes[7].custoChakra === 24
  && /Parcial/.test(livre.opcoes[0].detalhe)
  && /Movimento/.test(livre.opcoes[7].detalhe));
t("estado atual em texto (nada liberado)",
  /[Nn]ada liberado/.test(livre?.estadoTexto ?? ""));
t("aria-label completo da opcao (liberar+%+detalhe)",
  /Liberar/.test(livre?.opcoes?.[1]?.ariaLabel ?? "")
  && /60%/.test(livre?.opcoes?.[1]?.ariaLabel ?? "")
  && (livre?.opcoes?.[1]?.ariaLabel ?? "")
    .includes(livre?.opcoes?.[1]?.detalhe ?? "∅"));
const semChakra = estado?.({ nivel: 8, liberado: null, chakra: 5 },
  loc, planoStub);
t("sem chakra: opcao cara bloqueada c/ motivo em texto+aria",
  semChakra?.opcoes?.[1]?.bloqueada === true
  && /chakra/i.test(semChakra?.opcoes?.[1]?.motivo ?? "")
  && (semChakra?.opcoes?.[1]?.ariaLabel ?? "")
    .includes(semChakra?.opcoes?.[1]?.motivo ?? "∅")
  && semChakra?.opcoes?.[0]?.bloqueada === false);
t("segundo estagio: continuo por bonus original do plano, custo somado do plano",
  livre?.segundo?.opcoes?.length === 2
  && livre.segundo.opcoes[0].continuoId === "forca"
  && livre.segundo.opcoes[0].nivelLiberado === 4
  && livre.segundo.opcoes[0].custoChakra === 12 + 9
  && /contínuo/i.test(livre.segundo.opcoes[0].ariaLabel)
  && /6/.test(livre.segundo.nota ?? ""));
const nivelBaixo = estado?.({ nivel: 3, liberado: null, chakra: 99 },
  loc, planoStub);
t("segundo abaixo do nivel minimo do plano: bloqueado c/ motivo visivel (nivel exigido/atual)",
  nivelBaixo?.segundo?.bloqueada === true
  && /7/.test(nivelBaixo?.segundo?.motivo ?? "")
  && /3/.test(nivelBaixo?.segundo?.motivo ?? "")
  && !(nivelBaixo?.segundo?.opcoes?.length));
const jaSegundo = estado?.({ nivel: 8, chakra: 99,
  liberado: { nivelLiberado: 6, segundoEstagio: true,
    continuoId: "forca" } }, loc, planoStub);
t("estado atual relido do plano (100% mesmo c/ registro parcial) + continuo atual marcado e bloqueado",
  /100%/.test(jaSegundo?.estadoTexto ?? "")
  && /Força \+4/.test(jaSegundo?.estadoTexto ?? "")
  && jaSegundo?.segundo?.opcoes?.[0]?.atual === true
  && jaSegundo?.segundo?.opcoes?.[0]?.bloqueada === true
  && /atual/i.test(jaSegundo?.segundo?.opcoes?.[0]?.motivo ?? "")
  && jaSegundo?.segundo?.opcoes?.[0]?.nivelLiberado === 6);
t("sem poder/nivel/plano/loc: null, nada cunhado",
  estado?.({ nivel: 0, liberado: null, chakra: 9 }, loc, planoStub) === null
  && estado?.(null, loc, planoStub) === null
  && estado?.({ nivel: 5 }, null, planoStub) === null
  && estado?.({ nivel: 5 }, loc, null) === null);
t("helper nao copia numero do livro (sem 25/100 literal de regra)",
  helperExiste && !/percentualPorNivel|25\s*\*|\*\s*25|nivelMinimo\s*[:=]\s*\d/
    .test(ler("./module/senninka-liberacao-hud.mjs")));

// Superficie HUD Poderes: bloco + handler delegando ao executor.
t("template Poderes: bloco liberacao c/ estado/opcoes/segundo/motivo visivel",
  tplPoderes.includes("senninkaLiberacao")
  && tplPoderes.includes('data-action="liberarSenninka"')
  && tplPoderes.includes("senninkaLiberacao.estadoTexto")
  && tplPoderes.includes("senninkaLiberacao.segundo"));
t("tile bloqueado: disabled + data-motivo (focavel via tornarMotivoFocavel)",
  /bloqueada[^>]*disabled/.test(tplPoderes)
  && tplPoderes.includes("data-motivo="));
t("HUD: action registrada + contexto lendo item/flag/chakra + plano",
  hud.includes("liberarSenninka: CombatHud.#onLiberarSenninka")
  && hud.includes("estadoSenninkaLiberacaoHud")
  && hud.includes("planoSenninkaH1"));
t("handler delega ao executor sem segundo caminho (sem gastarChakra/setFlag)",
  /#onLiberarSenninka[\s\S]{0,900}actor\?\.liberarSenninka\(/.test(hud)
  && !/#onLiberarSenninka[\s\S]{0,900}(gastarChakra|setFlag|_setFlagAptidao)/
    .test(hud));
t("handler localiza motivo do executor (sem vazar PT cru)",
  /#onLiberarSenninka[\s\S]{0,900}localizarMotivoExecutor/.test(hud));

// (2) Armas Especiais: tipo/pre/tabela + Cheiro, sem chip novo.
t("contexto expoe info por arma (tipoEspecial/preRequisito do plano)",
  hud.includes("armasEspeciaisHud")
  && hud.includes("tipoEspecial") && hud.includes("preRequisito"));
t("template Equipamentos: quadrado de info c/ tipo/pre-requisito em texto",
  tplEquip.includes("armasEspeciaisHud")
  && tplEquip.includes("arma-especial-info"));
t("Cheiro do Chakra: nota do plano visivel no quadrado, sem toggle/chip de sensor novo",
  // R42: a busca da tecnica mora no helper de apresentacao.
  hud.includes("cheiroNotaArmaEspecialHud")
  && ler("./module/arma-especial-hud.mjs").includes("cheiroDoChakra")
  && tplEquip.includes("cheiroNota")
  && !/data-action="[^"]*[Ss]ensor/.test(tplEquip));
t("tecnica de arma especial: aria-label inclui nota do plano",
  /usarTecnicaArmaEspecial[^>]*aria-label="[^"]*\{\{t\.nota\}\}/.test(tplEquip));

// (3) Motivos novos localizados (Senninka + Armas Especiais).
const { localizarMotivoExecutor } = await import(
  "./module/localizar-motivo.mjs");
globalThis.game = { i18n: { localize: (chave) =>
  P[chave] ?? chave } };
const motivos = [
  "Liberar o Senninka exige o poder Senninka (H1 p. 79–81).",
  "Senninka: nível liberado deve ser de 1 a 6 (nível do poder, H1 pp. 80–81) — nada foi gasto.",
  "Segundo Estágio do Senninka exige Nv5+ do poder (H1 p. 81) — nada foi gasto.",
  "Segundo Estágio só após a liberação completa do Primeiro (100%, H1 p. 81) — nada foi gasto.",
  "Segundo Estágio inclui 1 bônus original contínuo — escolha qual (H1 p. 81); nada foi gasto.",
  "Técnica de arma especial não encontrada.",
  "Samehada: equipe a arma primeiro (H1 p. 90–92).",
  "Transferir Chakra: limite de 4×/dia atingido (H1 p. 90–92).",
  "Transferir Chakra: somente 1×/rodada (H1 p. 90–92).",
  "Samehada sem chakra armazenado p/ transferir (H1 p. 90–92)."
];
t("motivos Senninka/Armas Especiais mapeados (pt identico ao executor)",
  motivos.every((m) => localizarMotivoExecutor(m) === m));
globalThis.game = { i18n: { localize: (chave) =>
  E[chave] ?? chave } };
t("motivos traduzem em en (nao vazam PT cru)",
  motivos.every((m) => localizarMotivoExecutor(m) !== m));
delete globalThis.game;

// (4) CSS R41: alvo/escala/foco/forced-colors/reduced-motion.
const cssR41 = css.slice(css.indexOf("Frente 3 rodada 41"));
t("CSS R41 existe (camada nova, sem tocar Principal)",
  cssR41.length > 200 && !/principal/i.test(cssR41));
t("alvo >=32px + escala fonte + palavras inteiras + tabular",
  /senninka-liberacao/.test(cssR41) && /min-height:32px/.test(cssR41)
  && /var\(--sns-escala-fonte/.test(cssR41)
  && /white-space:normal/.test(cssR41)
  && /tabular-nums/.test(cssR41));
t("foco visivel + forced-colors + reduced-motion na camada",
  /:focus-visible/.test(cssR41)
  && /forced-colors:active/.test(cssR41)
  && /prefers-reduced-motion:reduce/.test(cssR41)
  && /arma-especial-info/.test(cssR41));
t("sem pagina/fonte na UI nova (templates tocados)",
  !/senninkaLiberacao[^<]*H1 p/.test(tplPoderes)
  && !/armasEspeciaisHud[^<]*H1 p/.test(tplEquip));

console.log(`\nFrente3 R41: ${ok}/${total}`);
if (ok !== total) process.exit(1);
