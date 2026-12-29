// R22 Frente 2 — LB Magen pp.233-238 (próximo: Senjutsu p.239).
// Antes da correção: FALHA (Dif +1 duplicado, Falsa Velocidade
// cobrando nível usado, fontes deslocadas, sobreposição por
// maior Dif inventada, Anular Sentido especial sem gate Nv9,
// Notar em Aflição, Ilusão Fluida com gate Int>=12 no uso).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const lb = await import("./module/lb-resistencia.mjs");
const aut = await import("./module/automacao.mjs");
const automacaoTxt = readFileSync(new URL("./module/automacao.mjs", import.meta.url), "utf8");

// Dif (LB p.234 + exemplo p.238): 9+nível+½Int↑, Ilusão Profunda
// JÁ inclusa. Int12/Magen6 = 21 (não 22); Fluida alvo Int16 = 23.
check("Dif exemplo livro Int12 Magen6 = 21 com Ilusão Profunda",
  cfg.difResistenciaMagen(6, 12, { ilusaoProfunda: true }) === 21);
check("Dif sem flag também é a do livro (pré-req inclui a aptidão)",
  cfg.difResistenciaMagen(6, 12) === 21);
check("Dif Int ímpar arredonda p/ cima: Magen1 Int7 = 9+1+4",
  cfg.difResistenciaMagen(1, 7, { ilusaoProfunda: true }) === 14);
check("Ilusão Fluida exemplo livro: alvo Int16 = 23",
  cfg.difMagenIlusaoFluida({ nivelUsado: 6, inteligencia: 12, inteligenciaAlvo: 16 }).dif === 23);
check("Ilusão Fluida uso só exige Int>=2×nível usado (p.238): Int10 usado5 aplica",
  cfg.difMagenIlusaoFluida({ nivelUsado: 5, inteligencia: 10, inteligenciaAlvo: 14 }).aplicavel === true);
check("Ilusão Fluida Int11 usado6 não aplica (11<12)",
  cfg.difMagenIlusaoFluida({ nivelUsado: 6, inteligencia: 11, inteligenciaAlvo: 14 }).aplicavel === false);

// Custo (LB p.233: nível do efeito; p.237 Falsa Velocidade 2 fixo).
const magen = cfg.PODERES_COMUNS.find((p) => p.id === "magen");
const efeito = (id) => magen.efeitos.find((e) => e.id === id);
check("catálogo Magen tem os 16 efeitos pp.235-238", magen.efeitos.length === 16);
check("Falsa Velocidade custo fixo 2 em qualquer nível usado",
  cfg.custoChakraEfeito(efeito("falsaVelocidade"), 3) === 2
  && cfg.custoChakraEfeito(efeito("falsaVelocidade"), 10) === 2);
check("demais efeitos custo = nível usado (ex. Paralisar usado7=7)",
  cfg.custoChakraEfeito(efeito("paralisar"), 7) === 7);
check("preview Magen Dif = livro (Int12 usado6, profunda)",
  cfg.previewUsoPoderComum(efeito("paralisar"),
    { nivelUsado: 6, comprado: 6, inteligencia: 12, poderDonoId: "magen", ilusaoProfunda: true }).difResistencia === 21);

// Fontes/páginas (Magen fecha p.238; Senjutsu começa p.239).
check("fonte do poder Magen pp.233-238", magen.fonte === "LB p. 233–238");
const fontes = { extase: "LB p. 235", amedrontar: "LB p. 235",
  confundir: "LB p. 236", fadigar: "LB p. 236", segurar: "LB p. 236",
  adormecer: "LB p. 236", anularSentido: "LB p. 236",
  desequilibrar: "LB p. 236–237", desorientar: "LB p. 237",
  falsaVelocidade: "LB p. 237", aliviamento: "LB p. 237",
  falsaPosicao: "LB p. 237", petrificar: "LB p. 238",
  paralisar: "LB p. 238", adoecer: "LB p. 238", atordoar: "LB p. 238" };
check("fontes dos 16 efeitos nas páginas certas",
  Object.entries(fontes).every(([id, f]) => efeito(id).fonte === f));
check("tamanho sem 'Escala Grande' inventada: 1m/Int (p.234)",
  !/Escala Grande/.test(magen.tamanho) && /1 m/.test(magen.tamanho));
check("durações do catálogo fechadas (não 'Ver texto')",
  magen.efeitos.every((e) => e.duracao !== "Ver texto"));

// Plano de efeito: gates e flags do livro.
check("Anular Sentido especial só Nv9 (p.236): usado3 exige escolha válida",
  lb.planoMagenEfeito("anularSentido", 3, "especial").exigeSentido === true);
check("Anular Sentido especial usado9 aplica",
  lb.planoMagenEfeito("anularSentido", 9, "especial").sentidoAnulado === "especial");
check("Desorientar Nv6 multi sem penalidade + Nv9 pode Aflição (p.237)",
  lb.planoMagenEfeito("desorientar", 6).multiAlvoSemPenalidadeDif === true
  && lb.planoMagenEfeito("desorientar", 9).podeAflicao === true
  && !lb.planoMagenEfeito("desorientar", 3).multiAlvoSemPenalidadeDif);
check("Êxtase/Atordoar repetíveis na cena (pp.235/238)",
  lb.planoMagenEfeito("extase", 1).repetivelNaCena === true
  && lb.planoMagenEfeito("atordoar", 5).repetivelNaCena === true
  && !lb.planoMagenEfeito("confundir", 2).repetivelNaCena);
check("plano fonte pp.233-238", lb.planoMagenEfeito("extase", 1).fonte === "LB p. 233–238");

// Sobreposição (p.235): nova cancela anterior, sem maior-Dif.
check("sobreposição: novo de Dif menor também sobrepõe",
  lb.planoSobreposicaoGenjutsu({ difAtual: 25, difNovo: 15 }).aplica === true);
check("sobreposição: sem vigente aplica; Dif vigente = a nova",
  lb.planoSobreposicaoGenjutsu({ difAtual: null, difNovo: 15 }).difVigente === 15);

// Notar (p.235): só Fantasma/Compulsão; Aflição não tem Notar.
check("Notar Compulsão Dif-1-tentativas",
  aut.difNotarGenjutsu({ fonte: "magen", tipo: "compulsao", dif: 20, tentativasNotar: 1 }) === 18);
check("Notar Aflição = null (p.235 só fantasma/compulsão)",
  aut.difNotarGenjutsu({ fonte: "magen", tipo: "aflicao", dif: 20 }) === null);
check("Notar Fascinar segue (p.80)",
  aut.difNotarGenjutsu({ fonte: "fascinar", dif: 15 }) === 14);

// Kai (p.124 + Ilusão Profunda p.74): Dif resistência +1 extra.
check("Kai em outro: Dif+1 (profunda +2 vs +1 embutido), custo=custo genjutsu",
  aut.planoKaiGenjutsu({ fonte: "magen", tipo: "compulsao", dif: 21, custo: 4, ilusaoProfunda: true }).dif === 22
  && aut.planoKaiGenjutsu({ fonte: "magen", dif: 21, custo: 4, ilusaoProfunda: true }).custo === 4);
check("quebra por dano só Compulsão >=2×custo (p.235)",
  !!aut.quebraGenjutsuPorDano({ fonte: "magen", tipo: "compulsao", custo: 4 }, 8)
  && !aut.quebraGenjutsuPorDano({ fonte: "magen", tipo: "aflicao", custo: 4 }, 8));

// Multi-alvo: decisão 18 -(1+n) segue o livro (exemplos
// -3/-4 = -(1+n); divergência registrada no relatório R22).
check("multi decisão 18 -(1+n): 2 alvos Dif20->17",
  lb.difMagenMultiAlvo(20, 2) === 17);

// Descritor Magen sem +ilusaoProfunda duplicado na fórmula.
check("descritor fórmula Dif sem +ilusaoProfunda",
  !automacaoTxt.includes("9+nivelUsado+ceil(inteligencia/2)+ilusaoProfunda"));
// Ilusão Musical Magen difBase sem profunda duplicada (GAS p.37:
// 8+nível+½Arte; base 9+nível+½Int já inclui profunda).
const musical = aut.difIlusaoMusical({ poderId: "magen", arte: 11, inteligencia: 12, nivelUsado: 6, ilusaoProfunda: true });
check("Musical Magen Dif 8+6+6=20, difBase 21 (livro)",
  musical.dif === 20 && musical.difBase === 21);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
