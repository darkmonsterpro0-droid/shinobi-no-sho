// Parciais provar acerto no fluxo ataque×defesa (Ricardo 2026-12-27,
// sobre v3.77.362 local): plano parcial com gate de acerto declara
// a habilidade (cc/cd); Aplicar efeito abre o fluxo em vez de aplicar
// direto; consequência só entra no acerto provado. Antes: plano sem
// campo ataque, mesa declarava o acerto no clique.
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const m = await import("./module/restritos-consequencia.mjs");
const { planoConsequenciaRestrito, CONSEQUENCIA_RESTRITA_COMPLETA,
  CONSEQUENCIA_RESTRITA_PARCIAL } = m;
const ctx = { nivelUsado: 6, comprado: 10, espirito: 10,
  inteligencia: 10, forca: 8, cc: 12, vigor: 10, katon: 8 };
const P = (o, e) => planoConsequenciaRestrito(o, e, ctx);

// gate de acerto declarado no plano (habilidade do livro/nota)
check("Kage Shibari/Mane: gate CD (nota CD bem-sucedido, LB p.168-170)",
  P("nara", "kageShibari")?.ataque === "cd"
  && P("nara", "kageMane")?.ataque === "cd");
check("Hakke: sem gate de fluxo (3 golpes, fluxo prova 1 só — parcial honesto)",
  !P("hyuuga", "hakkeRokujuuyonShou")?.ataque);
check("Amaterasu/Kamui: sem gate cc/cd (teste LM, fluxo só cc/cd)",
  !P("uchiha", "amaterasu")?.ataque && !P("uchiha", "kamui")?.ataque);
check("Sangoshou toque CC; Selar Chakra Raio CD; Nintai CC",
  P("sanbiSuiton", "sangoshou")?.ataque === "cc"
  && P("senju", "selarChakra")?.ataque === "cd"
  && P("nintaijutsu", "straight")?.ataque === "cc");
check("área dano: gate CD + area (Bakuton/Genkai/Feixe)",
  P("bakuton", "jiraiken")?.ataque === "cd"
  && P("bakuton", "jiraiken")?.area === true
  && P("jinton", "genkaiHakuriNoJutsu")?.ataque === "cd"
  && P("ranton", "feixeDeLuz")?.ataque === "cd");
check("contexto sem acerto segue sem gate (Julgamento/Afogar/Juuin/Transferência)",
  !P("kamijutsu", "julgamento")?.ataque
  && !P("hozuki", "afogar")?.ataque
  && !P("juuinka", "juuinJutsu")?.ataque
  && !P("senninka", "transferenciaCelular")?.ataque);
check("completa antiga sem gate segue completa (Ouro/Tsukuyomi resistência)",
  P("jiton2", "ouroReluzente")?.completa === true
  && !P("jiton2", "ouroReluzente")?.ataque);
// promoção só onde o acerto era o único gate da mesa
check("Shibari/Selar/Ichigekishin promovem a completa com gate provado",
  P("nara", "kageShibari")?.completa === true
  && P("senju", "selarChakra")?.completa === true
  && P("hyuuga", "jukenpoIchigekishin")?.completa === true);
check("Mane segue parcial (espelhamento é da mesa, R2)",
  P("nara", "kageMane")?.completa === false
  && CONSEQUENCIA_RESTRITA_PARCIAL.has("nara:kageMane"));
check("descritor: completa nova entra no set, parcial sai",
  CONSEQUENCIA_RESTRITA_COMPLETA.has("nara:kageShibari")
  && !CONSEQUENCIA_RESTRITA_PARCIAL.has("nara:kageShibari"));
// fiação no fluxo
check("documents: flags do fluxo carregam consequenciaRestrita saneada",
  docs.includes("consequenciaRestrita"));
check("documents: Aplicar com gate abre fluxo ataque×defesa",
  docs.includes("planoConseq?.ataque")
  && docs.includes("iniciarFluxoAtaqueDefesa"));
check("documents: consequência restrita só no acerto do fluxo",
  docs.includes("_consequenciaRestritaFluxo"));
console.log(`parciais-fluxo: ${ok}/${total}`);
if (ok !== total) process.exit(1);
