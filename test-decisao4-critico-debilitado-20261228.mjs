// Decisão 4 Ricardo 2026-12-28: "Condição de verdade" — reverte
// CF6. Especialização de Crítico (GAS pp.96-97, opcional vigente):
// Esmagamento = Sangrando 1 + Ataque Debilitado −1 até o fim do
// 5º turno da vítima; Perfuração = Sangrando 1 + Defesa
// Debilitada −1 idem; remover gastando ação completa p/ refocar
// (Florete: Defesa Debilitada não removível, GAS p.63). Corte e
// Cimitarra intactos. Antes: debilitado era só nota no card.
import { readFileSync, existsSync } from "node:fs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const tpl = readFileSync(new URL("./templates/hud/recursos.hbs", import.meta.url), "utf8");
const pt = JSON.parse(readFileSync(new URL("./lang/pt-BR.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("./lang/en.json", import.meta.url), "utf8"));

const cfg = await import("./module/config.mjs");
const { CONDICOES, condicaoPorId, efeitoCriticoEspecializado,
  penalidadesCondicaoAtaqueTeste } = cfg;

// Catálogo: condições de verdade com ícone próprio.
t("catálogo tem ataqueDebilitado/defesaDebilitada",
  condicaoPorId("ataqueDebilitado")?.nome === "Ataque Debilitado"
  && condicaoPorId("defesaDebilitada")?.nome === "Defesa Debilitada");
t("ícones das duas condições existem",
  existsSync(new URL("./assets/icones/condicoes/ataqueDebilitado.svg", import.meta.url))
  && existsSync(new URL("./assets/icones/condicoes/defesaDebilitada.svg", import.meta.url)));

// Plano puro: tipo -> debilitado + duração; Corte/Cimitarra sem.
t("Esmagamento: debilitado ataque, 5 turnos",
  efeitoCriticoEspecializado("Esmagamento", 8)?.debilitado === "ataque"
  && efeitoCriticoEspecializado("Esmagamento", 8)?.turnosDebilitado === 5);
t("Perfuração: debilitado defesa, 5 turnos",
  efeitoCriticoEspecializado("Perfuração", 8)?.debilitado === "defesa"
  && efeitoCriticoEspecializado("Perfuração", 8)?.turnosDebilitado === 5);
t("Corte/Cimitarra sem debilitado (intactos)",
  !efeitoCriticoEspecializado("Corte", 20)?.debilitado
  && !efeitoCriticoEspecializado("Corte", 20, { armaId: "cimitarra" })?.debilitado
  && efeitoCriticoEspecializado("Corte", 20)?.sangrando === 5);

// Consumo: −1 só no escopo certo, somando com outras condições
// diferentes no teto de quem chama (LB p.276).
const penAtk = penalidadesCondicaoAtaqueTeste(["sns-ataqueDebilitado"], "ataque-cc");
t("ataque debilitado: −1 no ataque CC e CD",
  penAtk.some((i) => i.valor === -1)
  && penalidadesCondicaoAtaqueTeste(["sns-ataqueDebilitado"], "ataque-cd")
    .some((i) => i.valor === -1));
t("ataque debilitado não penaliza teste genérico",
  penalidadesCondicaoAtaqueTeste(["sns-ataqueDebilitado"], "teste").length === 0);
t("defesa debilitada não penaliza ataque",
  penalidadesCondicaoAtaqueTeste(["sns-defesaDebilitada"], "ataque-cc").length === 0);
t("soma com fatigado (condições diferentes, teto de quem chama)",
  penalidadesCondicaoAtaqueTeste(
    ["sns-ataqueDebilitado", "sns-fatigado"], "ataque-cc")
    .reduce((s, i) => s + i.valor, 0) === -2);

// Executor: proposta carrega, aplicar aplica, desfazer tira só a dele.
t("proposta de dano carrega debilitadoCritico saneado",
  /debilitadoCritico/.test(docs)
  && /_debilitadoCriticoEspecializado/.test(docs));
t("aplicar dano aplica a condição com turnos ancorados na vítima",
  /aplicarCondicao\(condDebilitado, \{ turnos: 5/.test(docs)
  || /aplicarCondicao\(idDebilitado, \{ turnos: 5/.test(docs));
t("não empilha nem renova sobre vigente (manual igual preservada)",
  /debilitadoJaAtivo|jaDebilitado/.test(docs));
t("desfazer remove só a do crítico (marcador na flag)",
  /criticoEspecializado: true/.test(docs)
  && /removerCondicao\(idDebilitadoDesfazer,\s*\{ criticoEspecializado: true \}\)/.test(docs));
t("anti-forja: debilitado da flag confere com a nota do card",
  /debilitadoDivergente/.test(docs));
t("defesa debilitada consumida em _modificadorDefesaCondicoes",
  /_condicaoAtiva\("defesaDebilitada"\)/.test(docs));

// Refocar: ação completa executável, Florete recusa.
t("executor refocarDebilitadoCritico com gate+trava",
  /async refocarDebilitadoCritico/.test(docs)
  && /_comTravaAtor\("refocar-debilitado"/.test(docs));
t("Florete não removível recusa nomeando",
  /naoRemovivel/.test(docs) && /Florete/.test(docs));
t("HUD: botão refocar só com a condição ativa, delegando",
  /refocarDebilitado/.test(hud) && /refocarDebilitado/.test(tpl));
t("i18n refocar pt=en",
  !!pt.SHINOBI?.Hud?.Refocar && !!en.SHINOBI?.Hud?.Refocar
  && pt.SHINOBI.Hud.Refocar !== en.SHINOBI.Hud.Refocar);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
