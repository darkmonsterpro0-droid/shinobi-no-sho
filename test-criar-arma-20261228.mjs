// Teste Criar Arma (LB p.95-96; GAS p.26,57-58; H2 p.34) —
// bugs achados testando em 2026-12-28:
// 1. Validação confiava nas flags do chamador: arma Pesada/Disparo/
//    Explosivo da tabela passava no Nv2 com pesada=false (id manda).
// 2. Item criado perdia alcance/crítico/tipo e quantidade do
//    compartimento (kunai: 1 unidade alcance 0, tabela: 10/comp, 15m).
// 3. Sem gate/trava e sem rollback: falha ao criar item depois de
//    debitar chakra perdia o chakra; clique duplo duplicava.
import { readFileSync } from "node:fs";
import { criarArmaValidar, armaTabelaPorId, efeitoComumPorId,
  previewUsoPoderComum } from "./module/config.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const trecho = doc.slice(doc.indexOf("async rollCriarArma"),
  doc.indexOf("async rollCriarArma") + 5200);

// Base que já funcionava
t("efeito Nv2 custo 1 parcial sem selos",
  efeitoComumPorId("criarArma")?.nivel === 2
  && previewUsoPoderComum(efeitoComumPorId("criarArma"),
    { nivelUsado: 6, comprado: 6 })?.chakra === 1);
t("katana Nv2 ok, leque excluído, fogo Nv6+Usar Pólvora",
  criarArmaValidar({ nivelPoder: 2, armaId: "katana" }).ok
  && !criarArmaValidar({ nivelPoder: 10, armaId: "lequeGigante" }).ok
  && !criarArmaValidar({ nivelPoder: 6, armaFogo: true }).ok
  && criarArmaValidar({ nivelPoder: 6, armaFogo: true, temUsarPolvora: true }).ok);
t("Fuuma exige aptidão", !criarArmaValidar({ nivelPoder: 6, armaId: "fuumaGigante" }).ok
  && criarArmaValidar({ nivelPoder: 2, armaId: "fuumaGigante", temFuumaCriadas: true }).ok);

// 1 — tabela manda, não a flag do chamador
t("pesada da tabela exige Nv6 mesmo com pesada=false",
  !criarArmaValidar({ nivelPoder: 2, armaId: "espadaGrande", pesada: false }).ok
  && criarArmaValidar({ nivelPoder: 6, armaId: "espadaGrande" }).ok);
t("disparo/explosivo da tabela fora das categorias do efeito",
  !criarArmaValidar({ nivelPoder: 6, armaId: "bestaLeve" }).ok
  && !criarArmaValidar({ nivelPoder: 6, armaId: "tarjaExplosivaTabela" }).ok);
t("arco longo/composto só com Ouro Pegajoso (H2 p.34)",
  !criarArmaValidar({ nivelPoder: 6, armaId: "arcoLongoGas" }).ok
  && criarArmaValidar({ nivelPoder: 2, armaId: "arcoLongoGas", temOuroPegajoso: true }).ok
  && criarArmaValidar({ nivelPoder: 2, armaId: "arcoComposto", temOuroPegajoso: true }).ok);
t("munição preenche compartimento (flechas ok)",
  criarArmaValidar({ nivelPoder: 2, armaId: "flechas" }).ok);

// 2 — item criado herda a versão comum da tabela
const kunai = armaTabelaPorId("kunai");
t("kunai tabela: 10/comp, alcance 15, crítico/tipo",
  kunai.itensPorComp === 10 && kunai.alcance === 15
  && kunai.critico === "15-16" && kunai.tipo === "Perfuração");
t("executor grava quantidade/alcance/crítico/tipo da tabela",
  /quantidade: entradaArma\?\.itensPorComp/.test(trecho)
  && /alcance: entradaArma\?\.alcance/.test(trecho)
  && /critico: entradaArma\?\.critico/.test(trecho)
  && /tipoDano: entradaArma\?\.tipo/.test(trecho));

// 3 — gate, trava e rollback do débito
t("executor com gate de uso e trava do ator",
  /_motivoGateUso/.test(trecho) && /_comTravaAtor/.test(trecho));
t("falha ao criar item devolve o chakra",
  /catch[\s\S]{0,300}_devolverRecursoDelta\(\{ chakra: custo \}\)/.test(trecho));

// Especificação Ricardo 2026-12-28: Hibon sólido — arma criada
// por Hibon Ninpou é sólida/rígida, duração permanente (LB p.95).
import { planoBuffLB } from "./module/lb-onda2.mjs";
const hibon = planoBuffLB("criarArma", { nivelUsado: 2, poderId: "hibon" });
t("Hibon sólido: plano marca sólida permanente",
  hibon?.criaArma === true && hibon?.solida === true
  && /sólida.*permanente/i.test(hibon?.nota ?? ""));
t("Suiton não-sólida segue sustentada na nota",
  planoBuffLB("criarArma", { nivelUsado: 2, poderId: "suiton" })?.solida !== true);
t("executor rollCriarArma: hibon/doton sólido",
  /"hibon", "doton"/.test(trecho) && /solido/.test(trecho));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
