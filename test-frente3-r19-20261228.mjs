// Frente 3 R19 — UI/a11y/i18n (loop 2026-12-28 rodada 19).
// A superfície dos 6 executores R18 + subações Arma/Bakudan entrou
// pela Frente 1 (acoesEspeciaisR19/executorR19/subAcoesComum);
// esta frente é a camada de apresentação sobre ela, sem duplicar:
// (1) botão executor sem data-custo-acao some da divisão
//     Padrão/Movimento do fichário; absorção sem AE/pool/forma
//     clicável só p/ recusar (sem disabled+motivo focável) e sem
//     estado (pool/forma) no rótulo; detalhe golem/Sopro sem os
//     números que o executor vai cobrar; descanso (irreversível,
//     24h declaradas pela mesa) sem confirmação.
// (2) Rolar genérico ao lado das subações Arma/Bakudan (HUD e
//     ficha): o executor recusa sem subId — botão morto.
// (3) Bakudan Criação sem perguntar nº de tarjas (custo 1/tarja
//     fechava em 1 sem escolha real da mesa).
// (4) Hipnose Sharingan: NÃO é só UI (9 subefeitos com ação/custo
//     próprios, executor sem subId — gancho F1/F2); apresentação
//     honesta = nota visível "subefeito à escolha da mesa" na
//     linha (HUD 2 grades + ficha), sem botão inventado.
// (5) i18n: chaves mortas (MaoInabil/Subacoes/Guardar*Compartimento
//     superadas) e paridade pt=en; CSS da superfície nova fora da
//     escala/foco/forced-colors/reduced-motion.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
const hud = ler("./module/hud/combat-hud.mjs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const tplHud = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
const iniCamada = css.indexOf("Frente 3 R19");
assert.ok(iniCamada >= 0, "camada CSS Frente 3 R19 existe");
const camada = css.slice(iniCamada);
const trecho = (s, a, b) => { const i = s.indexOf(a);
  return i < 0 ? "" : s.slice(i, s.indexOf(b, i) > i
    ? s.indexOf(b, i) : i + 6000); };

// (1) Ações especiais: custo de ação declarado (divisão do
// fichário), disabled+motivo, estado/números no detalhe.
const blocoAcoes = trecho(hud, "acoesEspeciaisR19 = acoes",
  "context.efeitosCombo");
const montaAcoes = trecho(hud, "R19 — botões dos executores R18",
  "acoesEspeciaisR19 = acoes");
assert.ok(montaAcoes.includes("custoAcao"),
  "contexto acoesEspeciaisR19 carrega custoAcao por ação");
assert.ok(montaAcoes.includes("CustoAcaoMovimento")
  && montaAcoes.includes("CustoAcaoPadrao"),
  "golem/restaurar = movimento, Sopro = padrão (livro/catálogo)");
assert.ok(montaAcoes.includes("desabilitado")
  && montaAcoes.includes("motivo"),
  "absorção carrega desabilitado+motivo (sem AE/pool/forma)");
assert.ok(montaAcoes.includes("buffLB"),
  "estado da absorção vem do AE buffLB do Susanoo (mesma fonte do executor)");
assert.ok(P["SHINOBI.Loc.CurarGolemMokutonDetalhe"].includes("{custo}")
  && E["SHINOBI.Loc.CurarGolemMokutonDetalhe"].includes("{custo}"),
  "detalhe do golem mostra o custo numérico que será cobrado");
assert.ok(P["SHINOBI.Loc.SoproSemKatonDetalhe"].includes("{dano}")
  && P["SHINOBI.Loc.SoproSemKatonDetalhe"].includes("{custo}"),
  "detalhe do Sopro mostra dano base e custo numéricos");
const linhaExecutor = tplHud.split("\n")
  .find((l) => l.includes('data-action="executorR19"')) ?? "";
assert.ok(linhaExecutor.includes("data-custo-acao"),
  "botão executorR19 declara data-custo-acao (divisão Padrão/Movimento)");
assert.ok(linhaExecutor.includes("disabled")
  && linhaExecutor.includes("data-motivo"),
  "botão executorR19 desabilitado leva motivo focável (padrão da casa)");
assert.ok(linhaExecutor.includes("executor-r19"),
  "botão executorR19 tem classe própria p/ camada CSS R19");
assert.ok(linhaExecutor.includes("a.motivo"),
  "aria-label do botão desabilitado inclui o motivo");
// Descanso: confirmação declarando as 24h antes de gravar.
const handlerExecutor = trecho(hud, "static async #onExecutorR19",
  "#onImpedirSelos");
assert.ok(handlerExecutor.includes("DialogV2.confirm")
  && handlerExecutor.includes("DescansoSharinganConfirmar"),
  "descanso Sharingan confirma as 24h declaradas pela mesa");

// (2) Sem Rolar genérico ao lado das subações (executor recusa).
assert.ok(tplHud.includes("unless jutsu.subAcoesComum.length")
  || tplHud.includes("if jutsu.subAcoesComum.length"),
  "HUD: Rolar genérico some quando há subação comum");
assert.ok(tplFicha.includes("unless jutsu.subAcoesComumFicha.length")
  || tplFicha.includes("if jutsu.subAcoesComumFicha.length"),
  "ficha: Rolar genérico some quando há subação comum");
// Sub-botão HUD também desabilita sem chakra da subação.
const linhaSubHud = tplHud.split("\n")
  .find((l) => l.includes("jutsu.subAcoesComum")
    && l.includes("data-sub-id")) ?? "";
assert.ok(linhaSubHud.includes("subacao-comum-hud"),
  "sub-botão comum do HUD tem classe p/ camada CSS R19");

// (3) Bakudan Criação pergunta tarjas (HUD + ficha) e repassa.
assert.ok(trecho(hud, "static async #onUsarJutsu",
  "#onUsarAptidaoCombate").includes("tarjas"),
  "HUD: handler usarJutsu pergunta/repassa tarjas da Criação");
assert.ok(trecho(ficha, "static async #onUsarItem",
  "#onUsarEfeitoClaHijutsu").includes("tarjas"),
  "ficha: handler usarItem pergunta/repassa tarjas da Criação");

// (4) Hipnose: nota honesta, sem botão de subefeito inventado.
assert.ok(hud.includes("hipnoseEscolha") && ficha.includes("hipnoseEscolha"),
  "contexto marca hipnoseSharingan (HUD + ficha)");
assert.equal(tplHud.split("hipnoseEscolha").length - 1 >= 2, true,
  "nota da Hipnose nas 2 grades do HUD");
assert.ok(tplFicha.includes("hipnoseEscolha"),
  "nota da Hipnose na ficha Poderes");
assert.ok(!tplHud.includes("hipnoseSharingan\" data-sub-id")
  && !tplFicha.includes("hipnoseSharingan\" data-sub-id"),
  "sem botão de subefeito da Hipnose (executor não registra subId)");

// (5) i18n nova usada nos dois idiomas + zero chave morta nomeada.
for (const chave of ["SHINOBI.Loc.AbsorcaoSemSusanooAtivo",
  "SHINOBI.Loc.AbsorcaoRestaurarMotivo",
  "SHINOBI.Loc.AbsorcaoJaCompleta",
  "SHINOBI.Loc.AbsorcaoJaIncompleta",
  "SHINOBI.Loc.AbsorcaoEstado",
  "SHINOBI.Loc.DescansoSharinganConfirmar",
  "SHINOBI.Loc.BakudanTarjas",
  "SHINOBI.Loc.HipnoseSubefeitoMesa"]) {
  assert.ok(P[chave] && E[chave] && P[chave] !== E[chave],
    `chave nova pt+en distinta: ${chave}`);
  assert.ok(hud.includes(chave) || ficha.includes(chave)
    || tplHud.includes(chave) || tplFicha.includes(chave),
    `chave usada (zero morta): ${chave}`);
}
for (const morta of ["SHINOBI.MaoInabil", "SHINOBI.Loc.Subacoes",
  "SHINOBI.GuardarNoCompartimento", "SHINOBI.ItemGuardavel",
  "SHINOBI.SelarNoCompartimento"])
  assert.ok(!(morta in P) && !(morta in E),
    `chave morta removida dos dois idiomas: ${morta}`);

// CSS superfície nova: alvo 32px, escala 112/125%, quebra entre
// palavras, foco visível, forced-colors, reduced-motion; sem
// tocar Principal/Nome +/−/hover selecionado.
assert.ok(camada.includes("executor-r19")
  && camada.includes("subacao-comum-hud")
  && camada.includes("min-height:32px"),
  "botões novos com alvo de 32px (casa)");
assert.ok(camada.includes("var(--sns-escala-fonte,1)"),
  "fonte dos botões novos na escala 112/125%");
assert.ok(camada.includes("white-space:normal")
  && camada.includes("word-break:normal"),
  "nome longo quebra entre palavras, nunca trunca/parte");
assert.ok(camada.includes(":focus-visible"),
  "foco visível na superfície nova");
assert.ok(camada.includes("forced-colors")
  && camada.includes("CanvasText"),
  "forced-colors na superfície nova");
assert.ok(camada.includes("prefers-reduced-motion"),
  "reduced-motion na superfície nova");
assert.ok(!camada.includes(".principal"),
  "camada R19 não toca a Principal");

console.log("test-frente3-r19: OK");
