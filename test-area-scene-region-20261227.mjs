// Dano em área lendo Scene Region (Ricardo 2026-12-27, sobre
// v3.77.362 local): sem marcados T, os alvos da área vêm dos
// tokens dentro da Region desenhada/efêmera; T explícito vence.
// Antes: sem T não propunha dano/consequência de área.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
let m = {};
try { m = await import("./module/automacao.mjs"); } catch { /* reproduz */ }
const { regioesAreaSelecionadas, tokensNaRegiaoArea } = m;

const reg = (id, flags, dentro) => ({ id, flags,
  testPoint: (p) => dentro.includes(`${p.x},${p.y}`) });
const tok = (id, actorId, x, y, extra = {}) =>
  ({ id, actorId, x, y, width: 1, height: 1, ...extra });
// centro = x+25,y+25 (grid 50)
const A = tok("tA", "atorA", 0, 0), B = tok("tB", "atorB", 100, 0),
  C = tok("tC", "atorC", 200, 0), EU = tok("tEu", "eu", 0, 100),
  OCULTO = tok("tOc", "atorOc", 100, 100, { hidden: true });
const centro = (t) => `${t.x + 25},${t.y + 25}`;

// seleção de regiões: efêmera própria do efeito > efêmera própria
// > desenhada sem flag do sistema; névoa/Kumo nunca entram
const efemeraEfeito = reg("r1", { "shinobi-no-sho":
  { areaEfemera: { atorId: "eu", efeitoId: "canhao" } } }, [centro(A)]);
const efemeraOutra = reg("r2", { "shinobi-no-sho":
  { areaEfemera: { atorId: "eu", efeitoId: "outro" } } }, [centro(B)]);
const desenhada = reg("r3", {}, [centro(C)]);
const nevoa = reg("r4", { "shinobi-no-sho": { nevoa: { nivel: 2 } } },
  [centro(A), centro(B), centro(C)]);
const kumo = reg("r5", { "shinobi-no-sho":
  { kumoSoukei: { atorId: "eu" } } }, [centro(B)]);
check("efêmera do efeito vence desenhada/névoa/Kumo",
  JSON.stringify(regioesAreaSelecionadas?.(
    [desenhada, nevoa, kumo, efemeraOutra, efemeraEfeito],
    { atorId: "eu", efeitoId: "canhao" })?.map((r) => r.id)) === '["r1"]');
check("sem efêmera do efeito: efêmera própria do ator",
  JSON.stringify(regioesAreaSelecionadas?.(
    [desenhada, efemeraOutra], { atorId: "eu", efeitoId: "canhao" })
    ?.map((r) => r.id)) === '["r2"]');
check("sem efêmera: desenhada entra, névoa/Kumo fora",
  JSON.stringify(regioesAreaSelecionadas?.(
    [nevoa, kumo, desenhada], { atorId: "eu", efeitoId: "canhao" })
    ?.map((r) => r.id)) === '["r3"]');
check("efêmera de outro ator não é lida como minha",
  JSON.stringify(regioesAreaSelecionadas?.(
    [reg("r6", { "shinobi-no-sho":
      { areaEfemera: { atorId: "outro", efeitoId: "canhao" } } },
      [centro(A)])], { atorId: "eu", efeitoId: "canhao" })
    ?.map((r) => r.id)) === "[]");

// tokens dentro: centro na região, sem o atacante, oculto só p/ mestre
const regiaoAB = reg("r7", {}, [centro(A), centro(B), centro(EU),
  centro(OCULTO)]);
const dentro = tokensNaRegiaoArea?.([regiaoAB],
  [A, B, C, EU, OCULTO], { atorId: "eu", gridSize: 50 }) ?? [];
check("dentro pelo centro; fora e atacante excluídos; oculto fora p/ jogador",
  JSON.stringify(dentro.map((t) => t.id)) === '["tA","tB"]');
const dentroGM = tokensNaRegiaoArea?.([regiaoAB],
  [A, OCULTO], { atorId: "eu", gridSize: 50, ehGM: true }) ?? [];
check("mestre enxerga oculto dentro da região",
  JSON.stringify(dentroGM.map((t) => t.id)) === '["tA","tOc"]');
check("dedupe por ator (dois tokens do mesmo ator contam 1)",
  (tokensNaRegiaoArea?.([regiaoAB],
    [A, tok("tA2", "atorA", 0, 0)], { atorId: "eu", gridSize: 50 })
    ?? []).length === 1);
check("região que lança no testPoint não quebra nem inclui",
  (tokensNaRegiaoArea?.([{ id: "rx", flags: {},
    testPoint: () => { throw new Error("x"); } }],
    [A], { atorId: "eu", gridSize: 50 }) ?? []).length === 0);

// fiação: usar() área e Aplicar efeito de área caem p/ Region sem T
check("documents: helper _atoresRegiaoArea existe",
  docs.includes("_atoresRegiaoArea"));
check("usar(): área sem T lê Region; T explícito vence",
  docs.includes("emArea && !defensoresArea.length")
  && docs.includes("_atoresRegiaoArea(efeito?.id"));
check("Aplicar efeito: plano de área sem T lê Region",
  docs.includes("planoConseqBase?.area") || docs.includes("areaSemMarcados"));
console.log(`area-scene-region: ${ok}/${total}`);
if (ok !== total) process.exit(1);
