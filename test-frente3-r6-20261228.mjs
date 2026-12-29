// Frente 3 R6 — UI/a11y/i18n (loop 2026-12-28 rodada 6).
// Reproduz: (1) ganchos R5 sem chave lang/ (Participantes/Creditar/
// Adicionar/Todos/Catálogo/Na ficha/serviço/da vila, avisos
// economia/recompensa/picker, Horas de descanso, Dano ao boneco,
// Queda/Medicina/Simular, títulos fallback HUD) — PT fixo em en;
// (2) dialogo-pericia todo em PT fixo + nota/kit sem describedby;
// (3) dialogo-poder sem foco inicial (nível e 1º checkbox hijutsu)
// e Evoluir desabilitado só com title; (4) dialogo-uso-poder
// fallback "Escolha" fixo; (5) CSS: regra R5 do chat disabled
// (html .chat-message button:disabled, 0-2-2) perdia p/ os
// seletores antigos .55 (0-3-1/0-3-0) e disabled genérico
// ficha/HUD/diálogo seguia .55/.58 (3,83–4,39:1).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const pt = JSON.parse(ler("./lang/pt-BR.json"));
const en = JSON.parse(ler("./lang/en.json"));
const plano = (d, p = "", o = {}) => {
  for (const [k, v] of Object.entries(d)) {
    const chave = p ? `${p}.${k}` : k;
    if (v && typeof v === "object") plano(v, chave, o);
    else o[chave] = v;
  }
  return o;
};
const P = plano(pt), E = plano(en);
assert.deepEqual(Object.keys(P).sort(), Object.keys(E).sort(),
  "paridade pt=en de chaves");
// 1: chaves novas dos ganchos R5, PT exato do texto fixo atual
const novas = {
  Participantes: "Participantes", Creditar: "Creditar",
  Adicionar: "Adicionar", Todos: "Todos", Catalogo: "Catálogo",
  NaFicha: "Na ficha", ServicoParenteses: " (serviço)",
  DaVilaFragmento: ", da vila", ItemRotulo: "Item",
  HorasDescanso: "Horas de descanso",
  DescansoNota: "8 h = descanso completo; menos recupera 1/8 por hora completa.",
  DanoBonecoTitulo: "Dano ao boneco",
  DanoBonecoLabel: "Dano causado ao boneco",
  DanoBonecoNota: "Vai integral à vítima, ignorando Dureza de Corpo.",
  QuantidadeChakraTitulo: "Quantidade de chakra",
  TamanhoAlvoTitulo: "Tamanho do alvo",
  CustoTecnicaDefendidaTitulo: "Custo da técnica defendida",
  QuedaAltura: "Altura da queda (m)",
  QuedaAmortecer: "Amortecer Queda (ação livre)",
  QuedaSemTeste: "Sem teste",
  QuedaMortal: "Queda mortal (precipício — Morrendo a critério do mestre)",
  QuedaNota: "1 de dano fixo por metro, teto 2× Vigor.",
  MedicinaUso: "Uso", Paciente: "Paciente",
  MedicinaMirePaciente: "Medicina: mire no paciente com T primeiro.",
  SimularPericia: "Perícia", SimularModo: "Modo",
  SobPressao: "Sob pressão",
  SimularNota: "Não simula em combate, salvo regra específica.",
  PickerTitulo: "Compêndio filtrado — adicionar à ficha",
  PickerItensLegenda: "Itens do compêndio",
  EscolhaUso: "Escolha"
};
for (const [k, v] of Object.entries(novas)) {
  assert.equal(P[`SHINOBI.Loc.${k}`], v, `pt ${k}`);
  assert.ok(E[`SHINOBI.Loc.${k}`], `en ${k} existe`);
  if (k !== "ItemRotulo") // "Item" é igual em pt/en
    assert.notEqual(E[`SHINOBI.Loc.${k}`], v, `en ${k} traduzido`);
}
// placeholders preservados pt=en nas chaves com formato
for (const k of Object.keys(P).filter((x) => x.startsWith("SHINOBI.Loc."))) {
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `placeholders ${k}`);
}
// 2: dialogo-pericia internacionalizado + describedby
const pericia = ler("./module/dialogo-pericia.mjs");
for (const k of ["PericiaUsoEspecialTitulo", "PericiaUsoDifTabela",
  "PericiaSemKitFragmento", "PericiaKitPresente", "PericiaKitAusente",
  "PericiaAbrirFalha"])
  assert.ok(pericia.includes(`SHINOBI.Loc.${k}`), k);
assert.doesNotMatch(pericia, /— uso especial`|<label>Uso \(Dif|sem kit\)`|: sem penalidade|ok: \{ label: "Rolar" \}/);
assert.match(pericia, /aria-describedby=/);
assert.match(pericia, /data-uso-nota id=/);
// 3: dialogo-poder foco inicial + motivo do Evoluir alcançável
const poder = ler("./module/dialogo-poder.mjs");
assert.match(poder, /name="nivel"[^>]*autofocus/);
assert.match(poder, /autofocus.*name="efeitos"|name="efeitos"[^>]*autofocus|\$\{i === 0 \? " autofocus"/);
assert.match(poder, /data-evoluir-motivo/);
assert.match(poder, /aria-describedby=/);
// 4: uso-poder fallback da escolha via chave
const uso = ler("./module/dialogo-uso-poder.mjs");
assert.ok(uso.includes('SHINOBI.Loc.EscolhaUso'));
assert.doesNotMatch(uso, /escolha\.label \?\? "Escolha"/);
// diálogos: modal + Escape (rejectClose false) em todos, sem
// aria-modal manual (quem põe é o DialogV2 modal do núcleo)
for (const [nome, src] of [["pericia", pericia], ["poder", poder], ["uso", uso]]) {
  assert.ok(!src.includes("aria-modal"), `${nome} sem aria-modal manual`);
  const dialogos = (src.match(/DialogV2\.(input|prompt|confirm)/g) ?? []).length;
  assert.equal((src.match(/modal: true/g) ?? []).length, dialogos, `${nome} modal`);
  assert.equal((src.match(/rejectClose: false/g) ?? []).length, dialogos, `${nome} Escape`);
}
// 5: camada R6 do CSS vence especificidade antiga do disabled
const css = ler("./styles/sistema.css");
const ini = css.indexOf("Frente 3 R6");
assert.ok(ini >= 0, "camada R6 existe");
const r6 = css.slice(ini);
assert.match(r6, /\.chat-message\.sns-mensagem-cartao button:disabled\{opacity:\.72/);
assert.match(r6, /\.shinobi-no-sho :is\(button,input,select\):disabled\{opacity:\.72/);
assert.match(r6, /aria-disabled="true"\]\{opacity:\.72/);
console.log("frente3-r6 ok");
