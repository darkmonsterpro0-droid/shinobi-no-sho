// Dúvida 4 (2026-12-26): Ricardo ligou descanso fracionado como
// opção do mestre — LB p.259 opcional: 1 h = 1/8 do descanso
// completo, arredondando p/ cima (LB p.26), sem passar do completo.
// Antes: só descanso completo recuperava; 1–7 h não recuperava nada
// e não existia a opção de mundo.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const config = ler("./module/config.mjs");
const docs = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");

// Opção de mundo do mestre, padrão desligada (REGRAS_OPCIONAIS).
check("regra opcional descansoFracionado LB p.259",
  /id: "descansoFracionado"[^}]*LB p\. 259/.test(config));
check("sem padrao:true (nasce desligada)",
  !/id: "descansoFracionado"[^}]*padrao: true/.test(config));

// Puro: fração do completo, teto no completo, soma por janela.
let puro = null;
try { puro = (await import("./module/automacao.mjs")).recuperacaoDescansoFracionado; }
catch { /* ainda não existe */ }
check("puro recuperacaoDescansoFracionado existe", typeof puro === "function");
if (puro) {
  // Vig 0/Esp 0: completo Vit 10, Chakra 5. 1 h = ceil(10/8)=2, ceil(5/8)=1.
  const h1 = puro(0, 0, false, 0, 1);
  check("1 h = 1/8 p/ cima (Vit 2, Chakra 1)", h1.vit === 2 && h1.chakra === 1 && !h1.completo);
  // Janela: já creditadas 7 h, +1 h fecha 8 = resto até o completo.
  const fecha = puro(0, 0, false, 7, 1);
  // Chakra 5 já fecha nas 7 h pelo p/ cima (ceil(5×7/8)=5): resto 0.
  check("7+1 h credita só o resto (Vit 1, Chakra 0) e completa",
    fecha.vit === 1 && fecha.chakra === 0 && fecha.completo && fecha.horasTotais === 8);
  // Soma das frações nunca passa do completo.
  let somaVit = 0, somaCha = 0;
  for (let h = 0; h < 8; h++) { const r = puro(3, 2, false, h, 1); somaVit += r.vit; somaCha += r.chakra; }
  check("8×1 h = completo exato (Vit 16, Chakra 9)", somaVit === 16 && somaCha === 9);
  // Metabolismo dobra o completo antes da fração.
  const met = puro(0, 0, true, 0, 4);
  check("metabolismo: 4 h = metade do dobro (Vit 10, Chakra 5)",
    met.vit === 10 && met.chakra === 5);
  // Entrada forjada não cunha: horas negativas/lixo = 0; >8 trava em 8.
  check("horas inválidas não recuperam", puro(0, 0, false, 0, -3).vit === 0
    && puro(0, 0, false, 0, "x").vit === 0);
  const excesso = puro(0, 0, false, 0, 99);
  check("99 h trava no completo (Vit 10, Chakra 5)",
    excesso.vit === 10 && excesso.chakra === 5 && excesso.completo);
}

// Executor: fracionado só com a opção ligada; janela anti-empilhar;
// completo segue como antes (cansaço/Duro de Matar só no completo).
const ini = docs.indexOf("async _descansarInterno(");
const corpo = docs.slice(ini, ini + 5200);
check("descansar aceita horas", /_descansarInterno\(\{[^}]*horas/.test(corpo));
check("fracionado exige opcaoAtiva descansoFracionado",
  corpo.includes('opcaoAtiva("descansoFracionado")'));
check("usa o puro recuperacaoDescansoFracionado",
  corpo.includes("recuperacaoDescansoFracionado("));
check("janela anti-empilhar gravada (descansoFracionadoJanela)",
  corpo.includes("descansoFracionadoJanela"));

// HUD: opção ligada pergunta as horas; desligada, clique direto como antes.
const iniHud = hud.indexOf("static async #onDescansar");
const corpoHud = hud.slice(iniHud, iniHud + 2200);
check("HUD pergunta horas só com a opção ligada",
  /opcaoAtiva\?\.\("descansoFracionado"\)/.test(corpoHud)
  && corpoHud.includes("DialogV2.input")
  && /descansar\(\{ horas/.test(corpoHud));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
