// Meta×Domínio empilha (decisão Ricardo 2026-12-27): bônus de
// meta-aptidão (LB p.72-75) e Domínio (GAS p.35-36) no mesmo
// parâmetro SOMAM. Antes: maior vence + nota TODO (não constava).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const A = await import("./module/automacao.mjs");
const L = await import("./module/lote-a2-planos.mjs");
const automacao = ler("./module/automacao.mjs");
const tabela = ler("./TABELA-REGRAS.md");
const regLb = ler("../REGISTRO-AUTOMACOES-COMPLETAS-LB.md");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const ctx = { custo: 3, poderId: "ninpou", dano: true, dureza: true,
  resistencia: true, temAlcanceDistancia: true, mecanismo: true };

// Dano: Potencializar +1 × Domínio Simples +1 = +2
const dano = A.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "dano" }, { id: "dominioSimples", opcao: "dano" }], ctx);
t("dano meta+Domínio soma (+1+1=2)", dano.danoBaseDelta === 2);
t("sem nota TODO de empilhamento", !dano.notas.some((n) => /TODO empilhamento/.test(n)));
t("nota nomeia o empilhamento somado",
  dano.notas.some((n) => /empilha/i.test(n) && /\+2/.test(n)));

// Dano: Potencializar +1 × Domínio Mecânico +2 = +3
const danoMec = A.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "dano" }, { id: "dominioMecanico", opcao: "dano" }], ctx);
t("dano meta+Mecânico soma (+1+2=3)", danoMec.danoBaseDelta === 3);

// Dif resistência: Simples +1 × Mecânico +1 = +2
const dif = A.resolverMetaTecnica(
  [{ id: "dominioSimples", opcao: "dif" }, { id: "dominioMecanico", opcao: "dif" }], ctx);
t("Dif Domínio+Domínio soma (+1+1=2)", dif.difResistenciaDelta === 2);

// Dureza: Simples +2 × Mecânico +2 = +4
const dur = A.resolverMetaTecnica(
  [{ id: "dominioSimples", opcao: "dureza" }, { id: "dominioMecanico", opcao: "dureza" }], ctx);
t("dureza Domínio+Domínio soma (+2+2=4)", dur.durezaDelta === 4);

// Contrapartida negativa continua somando: Controle −1 com
// Potencializar +1 e Domínio +1 = +1 líquido
const liquido = A.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "dano" }, { id: "dominioSimples", opcao: "dano" },
   { id: "tecnicaControleChakra", opcao: "controle" }], ctx);
t("negativo soma junto (+1+1−1=+1)", liquido.danoBaseDelta === 1);

// Fonte única segue igual (sem inventar soma onde não há duas)
const solo = A.resolverMetaTecnica([{ id: "potencializar", opcao: "dano" }], ctx);
t("fonte única inalterada (+1)", solo.danoBaseDelta === 1
  && !solo.notas.some((n) => /empilha/i.test(n)));

// Alcance empilha: tipos acumulam, não sobrescrevem
const alc = A.resolverMetaTecnica(
  [{ id: "potencializar", opcao: "alcance" }, { id: "dominioSimples", opcao: "alcance" }], ctx);
t("alcance guarda os dois tipos",
  Array.isArray(alc.alcanceMetaTipos)
  && alc.alcanceMetaTipos.includes("potencializar")
  && alc.alcanceMetaTipos.includes("dominioSimples"));
// Espírito 5: comum 20; Simples 15+15=30; Potencializar dobra o
// resultado empilhado = 60
const alcMetros = L.alcanceMetaTecnica(
  { tipos: ["potencializar", "dominioSimples"], espirito: 5 });
t("alcance metros empilhado (30×2=60)", alcMetros?.metros === 60);
// Simples+Mecânico: bônus somam sobre o comum (20 + 10 + 8 = 38)
const alcDom = L.alcanceMetaTecnica(
  { tipos: ["dominioSimples", "dominioMecanico"], espirito: 5, mecanismos: 3 });
t("alcance Domínio+Domínio soma bônus (38)", alcDom?.metros === 38);
// Compat: tipo único segue igual
t("alcance tipo único inalterado",
  L.alcanceMetaTecnica({ tipo: "dominioSimples", espirito: 5 })?.metros === 30
  && L.alcanceMetaTecnica({ tipo: "potencializar", espirito: 5 })?.metros === 40);

t("código sem maior-vence/TODO do empilhamento",
  !/TODO empilhamento meta×Domínio/.test(automacao)
  && !/vale o MAIOR/.test(automacao));
t("TABELA-REGRAS fecha empilha (decisão Ricardo)",
  /Empilhamento meta×Domínio \|[^\n]*empilha/i.test(tabela));
t("registro LB anota decisão para revisar sempre",
  /Meta×Domínio empilha resolvida/.test(regLb));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
