// Lote LB 2026-12-26: reproduz bugs/faltas do Livro Básico.
// Antes da correção: FALHA. Depois: passa.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const { efeitosModosAptidaoAtaque } = await import("./module/config.mjs");

// Soco Agarrado (LB p.72): só desarmado/leve comprovado veta Bloqueio.
const soco = (categoriaAlvo) => efeitosModosAptidaoAtaque(
  { socoAgarrado: true }, { habilidadeId: "cc", desarmado: true, categoriaAlvo });
check("Soco Agarrado sem categoria não veta Bloqueio", soco(null).semBloqueio === false);
check("Soco Agarrado vs leve veta", soco("leve").semBloqueio === true);
check("Soco Agarrado vs pesada não veta", soco("pesada").semBloqueio === false);

// De Pé (LB p.58-60): livre no próprio turno ilimitado; reação 1x/cena.
check("De Pé só consome 1x/cena na reação",
  /umaVezCenaSoReacao/.test(docs.slice(docs.indexOf("_usarAptidaoCombateInterno"),
    docs.indexOf("_usarAptidaoCombateInterno") + 9000)));

// Chakra 0 = exausto (LB p.260): flag derivada tem consumidor penalizante.
check("exaustoChakraZero consumido em _condicaoAtiva",
  /_condicaoAtiva\(id\) \{[\s\S]{0,600}exaustoChakraZero/.test(docs));

// Descanso (LB p.259): não limpa cansaço com duração própria.
check("descanso respeita duração própria do cansaço",
  docs.includes("duracaoPropria") || docs.includes("duração própria") && docs.includes("_limparCansacoDescanso"));

// Técnica Eficiente/meta (LB p.72): custo >= 1.
check("re-rolagem confere custo>=1 quando consta",
  /rerolarGrau[\s\S]{0,3000}custoChakra/.test(docs.slice(docs.indexOf("_rerolarGrauChat"))));

// Magen (LB p.233-239): plano efeito->condição/duração + executor.
let planoMagen = null, planoRes = null;
try {
  ({ planoMagenEfeito: planoMagen, planoResistenciaEfeitoLB: planoRes } =
    await import("./module/lb-resistencia.mjs"));
} catch { /* módulo ainda não existe = falta reproduzida */ }
check("planoMagenEfeito existe", typeof planoMagen === "function");
if (planoMagen) {
  check("Amedrontar Nv2 assustado 2 turnos (aflição)",
    planoMagen("amedrontar", 2)?.condicoes?.[0]?.id === "assustado"
    && planoMagen("amedrontar", 2)?.condicoes?.[0]?.turnos === 2);
  check("Amedrontar Nv5 amedrontado, Nv8 aterrorizado",
    planoMagen("amedrontar", 5)?.condicoes?.[0]?.id === "amedrontado"
    && planoMagen("amedrontar", 8)?.condicoes?.[0]?.id === "aterrorizado");
  check("Êxtase fascinado compulsão sem turnos",
    planoMagen("extase", 1)?.condicoes?.[0]?.id === "fascinado"
    && planoMagen("extase", 1)?.condicoes?.[0]?.turnos == null);
  check("Segurar agarrado; Nv10 indefeso; Lutador imune <6",
    planoMagen("segurar", 2)?.condicoes?.[0]?.id === "agarrado"
    && planoMagen("segurar", 10)?.condicoes?.some((c) => c.id === "indefeso")
    && planoMagen("segurar", 2)?.imuneLutador === true
    && planoMagen("segurar", 6)?.imuneLutador === false);
  check("Atordoar atordoado; Nv8 +desprevenido",
    planoMagen("atordoar", 5)?.condicoes?.[0]?.id === "atordoado"
    && planoMagen("atordoar", 8)?.condicoes?.some((c) => c.id === "desprevenido"));
  check("Falsa Posição assistida (fantasma, sem condição inventada)",
    planoMagen("falsaPosicao", 4)?.condicoes?.length === 0);
}
check("planoResistenciaEfeitoLB existe", typeof planoRes === "function");
if (planoRes) {
  check("Descarga atordoado (LB p.110)",
    planoRes("descarga", 5)?.condicoes?.[0]?.id === "atordoado");
  check("Restringente lento (LB p.93)",
    planoRes("restringente", 3)?.condicoes?.[0]?.id === "lento");
  check("Correnteza sem condição inventada (empurrão=cena)",
    planoRes("correnteza", 3)?.condicoes?.length === 0);
}
check("executor Magen ligado no usar poder",
  docs.includes("planoMagenEfeito") && docs.includes("aplicarGenjutsu"));
check("resistência ligada no fluxo de defesa",
  docs.includes("planoResistenciaEfeitoLB"));
// Chute Inverso (LB p.70): finta inclusa tem consumidor (-2 defesa).
check("fintarIncluso consumido na defesa",
  /fintarIncluso[\s\S]{0,200}-2|fintado.*Chute Inverso/.test(docs));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
