// Card sem especificacao do ator (Ricardo, 2026-12-28): o proprio
// Foundry ja mostra quem fez a acao (speaker da mensagem), entao o
// card nao repete "Ator"/"Atacante". So a especificacao do alvo
// fica, quando houver um ou mais. Acao/arma/conta continuam.
import { readFileSync } from "node:fs";
import { cartaoAcaoHtml, cartaoAtaqueHtml } from "./module/config.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// Card generico: sem linha Ator, com Acao e Alvo.
const acao = cartaoAcaoHtml({ ator: "TESTE", acao: "Hakken",
  alvos: ["Inimigo"] });
t("acao sem rotulo Ator", !acao.includes(">Ator<"));
t("acao sem nome do ator", !acao.includes("TESTE"));
t("acao mantem Acao", acao.includes(">Ação<") && acao.includes("Hakken"));
t("acao mantem Alvo", acao.includes(">Alvo<") && acao.includes("Inimigo"));

// Varios alvos: rotulo plural, todos nomeados.
const varios = cartaoAcaoHtml({ acao: "Magen", alvos: ["A", "B"] });
t("acao mantem Alvos plural",
  varios.includes(">Alvos<") && varios.includes("A, B"));

// Sem alvo: nenhuma especificacao de alvo inventada.
const semAlvo = cartaoAcaoHtml({ ator: "TESTE", acao: "Descansar" });
t("sem alvo sem linha de alvo",
  !semAlvo.includes(">Alvo<") && !semAlvo.includes(">Alvos<"));

// So ator (sem acao/alvo/linhas): card vazio, sem cabecalho oco.
t("so ator nao gera card", cartaoAcaoHtml({ ator: "TESTE" }) === "");

// Card de ataque: sem Atacante, com Arma, Alvo e a conta.
const ataque = cartaoAtaqueHtml({ atacante: "TESTE", arma: "Kunai",
  alvos: ["Inimigo"], danoBase: 5, grau: 2, danoTotal: 10 });
t("ataque sem rotulo Atacante", !ataque.includes(">Atacante<"));
t("ataque sem nome do atacante", !ataque.includes("TESTE"));
t("ataque mantem Arma", ataque.includes(">Arma<") && ataque.includes("Kunai"));
t("ataque mantem Alvo",
  ataque.includes(">Alvo<") && ataque.includes("Inimigo"));
t("ataque mantem conta", ataque.includes("Dano total"));

// Ataque sem alvo marcado continua dizendo isso (alvo e a unica
// especificacao de quem; a ausencia tambem informa).
const ataqueSemAlvo = cartaoAtaqueHtml({ arma: "Kunai", alvos: [],
  danoBase: 5, grau: 2, danoTotal: 10 });
t("ataque sem alvo diz sem alvo marcado",
  ataqueSemAlvo.includes("sem alvo marcado"));

// Chamadores nao passam mais o ator (sem dado morto): cabecalho
// do chat (main) e os tres cards de ataque (documents).
const main = ler("./module/main.mjs");
const docs = ler("./module/documents.mjs");
t("main nao passa ator ao card", !main.includes("ator: atorNome"));
t("documents nao passa atacante ao card",
  !docs.includes("atacante: this.name"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
