// Frente 3 R8 — UI/a11y/i18n (loop 2026-12-28 rodada 8).
// Reproduz: (1) gancho R7: notificações ui.notifications em PT fixo
// em ficha/HUD (en vazava PT; motivos vindos de documents seguem
// gancho — aqui só o literal da ficha/HUD); (2) gancho R7: carta
// minimizada tinha classe .min sem NENHUMA regra CSS — visual igual
// à fechada (só aria-label/title distinguiam); (3) novo: botões
// Senjutsu/Técnica Acelerada com a explicação só no title (foco de
// teclado não mostra title; leitor nem sempre lê) sem aria-label.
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
const ficha = ler("./module/sheets/actor-sheet.mjs");
const item = ler("./module/sheets/item-sheet.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
// R11: helpers de superfície (gate Zetsu) também fiam chaves Notif*.
const escopo = ficha + item + hud + ler("./module/gate-zetsu-ficha.mjs")
  + ler("./module/gate-aburame-ficha.mjs") // R12: gate Aburame
  + ler("./module/gate-kami-nintai-ficha.mjs"); // R38: gate Kami/Nintai
// 1: nenhuma notificação com literal PT (acento ou palavra PT) fora
// de localize/format; passthrough de motivo/aviso/nome não conta.
const vazando = [];
for (const [nome, texto] of [["actor", ficha], ["item", item], ["hud", hud]]) {
  texto.split("\n").forEach((linha, i) => {
    if (!linha.includes("ui.notifications")) return;
    const semLoc = [...linha.matchAll(/"([^"]*)"|`([^`]*)`/g)]
      .map((m) => m[1] ?? m[2]).filter((x) => !x.startsWith("SHINOBI.") && x !== "warn" && x !== "info").join("|");
    if (/[A-Za-zÀ-ú]{3,} [A-Za-zÀ-ú]{2,}|[à-úÀ-Ú]/.test(semLoc)) vazando.push(`${nome}:${i + 1} ${linha.trim().slice(0, 90)}`);
  });
}
assert.deepEqual(vazando, [], `notificações PT fixo:\n${vazando.join("\n")}`);
// chaves Notif* novas: pt != en, placeholders iguais, todas fiadas
const notif = Object.keys(P).filter((k) => k.startsWith("SHINOBI.Loc.Notif"));
assert.ok(notif.length >= 80, `chaves Notif (${notif.length}) >= 80`);
for (const k of notif) {
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  assert.deepEqual(ph(P[k]), ph(E[k]), `placeholders ${k}`);
  assert.notEqual(E[k], P[k], `en traduzido ${k}`);
  assert.ok(escopo.includes(k), `fiação ${k}`);
}
// 2: marca visual da minimizada (não só cor: tracejado + sinal
// sublinhado; forced-colors com outline tracejado; Nome +/− intacto)
const css = ler("./styles/sistema.css");
const ini = css.indexOf("Frente 3 R8");
assert.ok(ini >= 0, "camada R8 existe");
const r8 = css.slice(ini);
assert.match(r8, /hud-fichario-aba\.min\{[^}]*border-style:dashed/);
assert.match(r8, /hud-fichario-aba\.min \.hud-fichario-sinal\{[^}]*text-decoration:underline/);
assert.match(r8, /@media \(forced-colors:active\)\{[^}]*hud-fichario-aba\.min\{[^}]*outline:2px dashed/);
assert.match(hud, /sinal\.textContent = on \? "−" : "\+"/, "Nome +/− intacto");
// 3: Senjutsu/Técnica Acelerada — explicação no nome acessível
const poderes = ler("./templates/hud/poderes.hbs");
for (const chave of ["SenjutsuChakraTitulo", "SenjutsuVitalidadeTitulo",
  "SensorSenjutsuTitulo", "SurtoChakraNaturalTitulo", "SenjutsuCloneTitulo",
  "SenjutsuMokutonTitulo", "SenjutsuRyouseiRecargaTitulo",
  "SenjutsuTransplanteTitulo", "SenjutsuFurtivaTitulo",
  "SensorMaximizadoTitulo", "TecnicaAceleradaTitulo",
  "TecnicaAceleradaDanoZeroTitulo"]) {
  const ocorrencias = poderes.split(`SHINOBI.Loc.${chave}`).length - 1;
  assert.ok(ocorrencias >= 2, `${chave} em title E aria-label (${ocorrencias})`);
}
console.log(`frente3-r8 ok (${notif.length} chaves Notif)`);
