// Frente 3 R20 — UI/a11y/i18n (loop 2026-12-28 rodada 20).
// (1) Hachimon ativo não tinha botão p/ liberar gradualmente
//     (executor R19 aceita ativarModo subindo, LB p.203) — só
//     Desativar/Ataque Pesado; estado/custo do próximo portão
//     ilegíveis e 8º portão (morte) sem confirmação.
// (2) Tiles Doton/Suiton concedidos (LB p.176) eram chip
//     informativo: Canhão Nv1 (único efeito no nível concedido)
//     sem botão. Contrato registrado p/ Frente 1:
//     actor.usarPoderConcedidoMokuton(poderId, {efeitoId,
//     nivelUsado, ...}) (assinatura real da Frente 1 R20)
//     -> {ok, motivo?}; sem executor, clique avisa sem debitar.
// (3) Hipnose: sub-botões no padrão Kamui/Arma Elétrica atrás de
//     subCustos do descritor (F1/F2); sem subCustos, nota honesta
//     R19 fica e nenhum botão é inventado. Com sub-botões, o
//     Rolar genérico some (HUD+ficha).
// (4) Vizinha: Ataque Pesado sem consequência/custo no rótulo;
//     CSS da superfície nova na escala 112/125%, foco,
//     forced-colors, reduced-motion; i18n paridade pt=en.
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
const tplModos = ler("./templates/hud/modos.hbs");
const tplHud = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const css = ler("./styles/sistema.css");
const trecho = (s, a, b) => { const i = s.indexOf(a);
  return i < 0 ? "" : s.slice(i, s.indexOf(b, i) > i
    ? s.indexOf(b, i) : i + 8000); };
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// (1) Subir portão: contexto, botão, confirmação do 8º.
const listar = trecho(hud, 'if (temHijutsu("hachimon"))',
  'if ((actor.nivelSenjutsu');
ok(listar.includes("portaoHachimon("),
  "próximo portão vem de portaoHachimon (fonte única config)");
ok(listar.includes("proximoPortao") && listar.includes("podeSubirPortao"),
  "contexto carrega proximoPortao/podeSubirPortao");
ok(listar.includes("danoProximoPortao"),
  "contexto carrega dano/turno do próximo portão (custo legível)");
const linhaSubir = tplModos.split("\n")
  .find((l) => l.includes("subir-portao-hud")) ?? "";
ok(linhaSubir.includes('data-action="modo"')
  && linhaSubir.includes('data-modo="hachimon"')
  && linhaSubir.includes('data-acao="ativar"')
  && linhaSubir.includes("data-nivel=\"{{m.proximoPortao}}\""),
  "botão subir reusa #onModo/ativarModo gradual (sem caminho novo)");
ok(linhaSubir.includes("aria-label") && linhaSubir.includes("m.detalheSubirPortao"),
  "aria-label do subir inclui estado/custo (não só title)");
ok(tplModos.includes("PortaoMaximoDominado"),
  "no portão máximo dominado há estado legível, sem botão morto");
const onModo = trecho(hud, "static async #onModo(event, target)",
  "static async #onJuuinkaBonus");
ok(onModo.includes("DialogV2.confirm")
  && onModo.includes("ShimonConfirmar"),
  "abrir/subir p/ o 8º portão confirma antes (morte, LB p.207)");
ok(P["SHINOBI.Loc.SubirPortao"].includes("{portao}")
  && E["SHINOBI.Loc.SubirPortao"].includes("{portao}"),
  "rótulo subir nomeia o portão destino nos dois idiomas");
ok(P["SHINOBI.Loc.SubirPortaoDetalhe"].includes("{dano}")
  && P["SHINOBI.Loc.SubirPortaoDetalhe"].includes("{turnos}"),
  "detalhe subir mostra dano/turno e duração intacta em números");

// (4a) Ataque Pesado: consequência/custo no próprio botão.
ok(listar.includes("ataquePesadoDetalhe"),
  "contexto carrega detalhe numérico do Ataque Pesado");
const linhaPesado = tplModos.split("\n")
  .find((l) => l.includes('data-action="ataquePesado"')) ?? "";
ok(linhaPesado.includes("aria-label")
  && linhaPesado.includes("m.ataquePesadoDetalhe"),
  "Ataque Pesado declara grau/dano/fechar no rótulo, não só nome");

// (2) Tile concedido clicável atrás do contrato F1.
const tile = trecho(hud, "Doton/Suiton concedidos pelo Mokuton",
  "context.gruposPoderesHud");
ok(tile.includes("tilesConcedidosMokutonHud")
  && ler("./module/concedido-bakuton-hud.mjs").includes("efeitosConcedidos"),
  "tile concedido carrega efeitosConcedidos (Canhão Nv1)");
ok(tile.includes("previewUsoPoderComum"),
  "custo/dano do Canhão concedido vêm do preview (preview=executor)");
ok(hud.includes("usarConcedidoMokuton: CombatHud.#onUsarConcedidoMokuton"),
  "ação usarConcedidoMokuton registrada no HUD");
const handler = trecho(hud, "static async #onUsarConcedidoMokuton",
  "static async #onExecutorR19");
ok(handler.includes("actor.usarPoderConcedidoMokuton("),
  "contrato F1: actor.usarPoderConcedidoMokuton(poderId, {efeitoId, nivelUsado})");
ok(handler.includes("efeitoId: target.dataset.efeitoId")
  && handler.includes("nivelUsado: Number(target.dataset.nivelUsado)"),
  "handler passa efeitoId+nivelUsado exibido (preview=executor)");
// R45: sem executor avisa a origem do botao (Mokuton/Bakuton).
ok(handler.includes('typeof executor !== "function"')
  && handler.includes("ConcedidoSemExecutor")
  && handler.includes("ConcedidoBakutonSemExecutor"),
  "sem executor ainda, clique avisa honesto e não debita nem lança");
ok(handler.includes("localizarMotivoExecutor"),
  "motivo do executor concedido é localizado (padrão da casa)");
const linhaConc = tplHud.split("\n")
  .find((l) => l.includes("concedido-mokuton-hud")) ?? "";
ok(linhaConc.includes('data-action="usarConcedidoMokuton"')
  && linhaConc.includes("data-poder-id") && linhaConc.includes("data-efeito-id"),
  "botão do tile passa poderId+efeitoId ao handler");
ok(linhaConc.includes("aria-label") && linhaConc.includes("disabled")
  && linhaConc.includes("data-motivo"),
  "botão concedido: aria-label com custo e disabled+motivo sem saldo");
ok(tplHud.includes("jutsu.rotuloChip"),
  "chip concedido segue visível em texto (não só title)");

// (3) Hipnose por subefeito atrás de subCustos.
ok((hud.match(/"kamui", "kagutsuchi", "hipnoseSharingan"/g) ?? []).length >= 2,
  "HUD (container+clã) lista sub-botões Hipnose via subCustos");
ok(ficha.includes('"kamui", "kagutsuchi", "hipnoseSharingan"'),
  "ficha lista sub-botões Hipnose via subCustos (padrão Kamui)");
ok(hud.includes("hipnoseEscolha: e.id === \"hipnoseSharingan\"\n          && !(apres.subCustos?.length)")
  || hud.includes("!(apres.subCustos?.length)"),
  "nota honesta Hipnose some quando há sub-botões (não duplica)");
ok(ficha.includes("!(apFicha.subCustos?.length)"),
  "ficha: nota Hipnose só sem subCustos");
ok(tplHud.includes("{{#unless e.subAcoesUso.length}}"),
  "HUD suprime Rolar genérico quando há sub-botões (2 grades)");
ok(tplFicha.includes("e.subAcoesFicha.length"),
  "ficha já suprime Rolar genérico com sub-botões (mantido)");

// (4b) CSS R20 + i18n das chaves novas usadas.
const ini = css.indexOf("Frente 3 R20");
ok(ini >= 0, "camada CSS Frente 3 R20 existe");
const camada = css.slice(ini);
for (const sel of [".subir-portao-hud", ".concedido-mokuton-hud",
  ".subacao-uso-hud"])
  ok(camada.includes(sel), `CSS R20 cobre ${sel}`);
ok(camada.includes("--sns-escala-fonte")
  && camada.includes("forced-colors")
  && camada.includes("prefers-reduced-motion")
  && camada.includes("focus-visible")
  && camada.includes("min-height:32px"),
  "CSS R20: escala 112/125%, foco, forced-colors, reduced-motion, alvo 32px");
ok(!camada.includes(".principal"),
  "CSS R20 não toca Principal (densidade/alvo ~20,6px intocados)");
ok(hud.includes("nivelEfeitoParalisar")
  && hud.includes("custoChakraJutsuRoubado")
  && ficha.includes("nivelEfeitoParalisar")
  && ficha.includes("custoChakraJutsuRoubado"),
  "Paralisar/Roubar declaram valor da cena (HUD+ficha, padrão Bakudan)");
for (const chave of ["SubirPortao", "SubirPortaoDetalhe",
  "PortaoMaximoDominado", "ShimonConfirmar", "AtaquePesadoDetalhe",
  "CanhaoConcedido", "ConcedidoSemExecutor", "HipnoseNivelParalisar",
  "HipnoseChakraRoubado", "HipnoseCustoBaseMais", "HipnoseTitulo"]) {
  ok(P[`SHINOBI.Loc.${chave}`] && E[`SHINOBI.Loc.${chave}`]
    && P[`SHINOBI.Loc.${chave}`] !== E[`SHINOBI.Loc.${chave}`],
    `chave ${chave} pt+en distintas (sem PT vazando em en)`);
}
console.log(`test-frente3-r20: ${n} asserções verdes`);
