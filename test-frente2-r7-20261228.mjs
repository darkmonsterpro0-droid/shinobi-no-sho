// Loop R7 Frente 2 (livros) — bloco Shouton (H2 pp.123-127)
// efeito a efeito + órfãos do escopo. Teste reproduzindo antes
// da correção; livros: LB 4.1.b, H2 2026 (página impressa).
import { planoResistenciaEfeitoLB }
  from "./module/lb-resistencia.mjs";
import { planoBuffLB, efeitoComumDisponivelParaPoder } from "./module/lb-onda2.mjs";
import { planoConsequenciaRestrito, planoBuffRestrito,
  CONSEQUENCIA_RESTRITA_PARCIAL }
  from "./module/restritos-consequencia.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };
const ctx = { nivelUsado: 7, comprado: 10, espirito: 10 };

// Catálogo (gerado, só leitura): 9 itens, níveis do livro.
const cat = Object.fromEntries(
  EFEITOS_HIJUTSU.shouton.map((e) => [e.id, e]));
t("catálogo shouton 9 itens", EFEITOS_HIJUTSU.shouton.length === 9);
t("catálogo níveis 4/6/7/8/10",
  cat.esferaDeCristal.nivel === 4 && cat.prisaoCristalina.nivel === 6
  && cat.prisma.nivel === 7 && cat.aprimorarTecnica.nivel === 8
  && cat.labirinto.nivel === 10);

// Poder (H2 p.124): dureza adicional +2 em TODA criação e
// +1 Dif de resistência em todo efeito — planos do escopo
// precisam carregar os dois (comum = nv + ½Esp↑ + 2).
// Prisma (H2 p.125): concentração, propriedades da Barreira
// (dureza comum), Regenerativa 2×, custo 7+ataques.
const prisma = planoBuffRestrito("shouton", "prisma", ctx);
t("prisma concentração (H2 p.125)",
  prisma?.duracaoTipo === "concentracao"
  && prisma?.acaoManter === "padrao");
t("prisma dureza comum+2 shouton = 7+5+2",
  prisma?.durezaImaginaria === 14);
t("prisma regenerativa 2x + custo base 7",
  prisma?.barreiraRegenerativaVezes === 2
  && prisma?.custoBaseChakra === 7);
// Labirinto (H2 p.126): sustentada, dureza comum+3 (comum já
// com +2 do poder), navegar Rastrear Dif comum+1, Byakugan
// Percepção Dif comum+1 (Dif comum = 9+nv+½Esp↑).
const lab = planoBuffRestrito("shouton", "labirinto",
  { nivelUsado: 10, comprado: 10, espirito: 10 });
t("labirinto sustentada (H2 p.126)",
  lab?.duracaoTipo === "sustentada" && lab?.acaoManter === "parcial");
t("labirinto dureza comum+3 c/ +2 poder = 10+5+2+3",
  lab?.durezaImaginaria === 20);
t("labirinto Dif navegar/byakugan comum+1 = 25",
  lab?.difNavegar === 25 && lab?.difByakugan === 25
  && lab?.sucessosParaSair === 2);
// Esfera de Cristal (H2 p.125): concentração, custo 2,
// alcance 50m/nível de Rastrear, desprevenido.
const esf = planoBuffRestrito("shouton", "esferaDeCristal",
  { ...ctx, rastrear: 6 });
t("esfera concentração+desprevenido+custo2+alcance300",
  esf?.duracaoTipo === "concentracao" && esf?.custoChakra === 2
  && esf?.alcanceMetros === 300
  && esf?.condicoesUsuario?.includes("desprevenido"));
t("esfera sem rastrear: alcance null (não inventa)",
  planoBuffRestrito("shouton", "esferaDeCristal", ctx)
    ?.alcanceMetros === null);
// Aprimorar Técnica (H2 p.125): sem plano no escopo (órfão) —
// sustentada, 5 pilares dureza comum (c/ +2), sem dureza
// imaginária do usuário (pilar não protege o usuário).
const apr = planoBuffRestrito("shouton", "aprimorarTecnica",
  { nivelUsado: 8, comprado: 10, espirito: 10 });
t("aprimorar plano existe, sustentada, parcial",
  apr?.duracaoTipo === "sustentada" && apr?.completa === false);
t("aprimorar 5 pilares dureza 8+5+2, sem dureza do usuário",
  apr?.pilares === 5 && apr?.durezaPilar === 15
  && !apr?.durezaImaginaria);
// Suishou Bunshin (H2 pp.126-127): sem plano (órfão) —
// contínua, 1 chakra/clone, Vit clone 1/5 (p/ cima, LB p.27),
// ator da cena = parcial.
const sui = planoBuffRestrito("shouton", "suishouBunshin",
  { ...ctx, vitalidade: 41 });
t("suishou plano existe, contínua, parcial, custo1/clone",
  sui?.duracaoTipo === "continua" && sui?.completa === false
  && sui?.custoChakraPorClone === 1);
t("suishou Vit clone ceil(41/5)=9; sem Vit = null",
  sui?.vitalidadeClone === 9
  && planoBuffRestrito("shouton", "suishouBunshin", ctx)
    ?.vitalidadeClone === null);
// Prisão Cristalina (H2 p.125 = Prisão de Água Nv3 LB
// pp.112-113 sem contato): metade da dureza comum (c/ +2),
// libertação padrão Força Dif padrão+1 / Vigor Dif padrão-1
// (+1 Shouton), Nv9 alvos 1/2 níveis usados ou capangas.
const pri6 = planoConsequenciaRestrito("shouton",
  "prisaoCristalina", { nivelUsado: 6, comprado: 10, espirito: 10 });
t("prisão cristalina impedido+indefeso concentração",
  pri6?.condicoes?.map((c) => c.id).join() === "impedido,indefeso"
  && pri6?.concentracaoUsuario === true && pri6?.completa === true);
t("prisão dureza metade comum c/ +2 = ceil(13/2)=7",
  pri6?.durezaPrisao === 7);
t("prisão libertação padrão Força+1/Vigor-1 (Dif 21/19)",
  pri6?.libertacao?.acao === "padrao"
  && pri6?.libertacao?.difForca === 21
  && pri6?.libertacao?.difVigor === 19);
// R8: Nv9 alvos = 1 p/ cada 2 níveis NO PODER (H2 p.125):
// comprado 10 -> 5 (antes nível usado 9 -> 4).
t("prisão Nv6 1 alvo alcance1m; Nv9 alvos5 alcance comum",
  pri6?.alvosMax === 1 && pri6?.alcanceMetros === 1
  && planoConsequenciaRestrito("shouton", "prisaoCristalina",
    { nivelUsado: 9, comprado: 10, espirito: 10 })?.alvosMax === 5
  && planoConsequenciaRestrito("shouton", "prisaoCristalina",
    { nivelUsado: 9, comprado: 10, espirito: 10 })
    ?.alcanceMetros === null);
// Cristalização já correta (H2 pp.123-124): +1 grau, completa.
const cri = planoConsequenciaRestrito("shouton", "cristalizacao", ctx);
t("cristalização ajusteGrau1 completa",
  cri?.ajusteGrau === 1 && cri?.completa === true);
// Novos planos entram como parcial honesto no descritor.
t("aprimorar/suishou no conjunto parcial",
  CONSEQUENCIA_RESTRITA_PARCIAL.has("shouton:aprimorarTecnica")
  && CONSEQUENCIA_RESTRITA_PARCIAL.has("shouton:suishouBunshin"));

// --- Fontes impressas corrigidas no escopo ---
// Nuvem é LB p.100 (não 97); Névoa LB p.112 (não 111).
t("buff nuvem fonte LB p.100",
  planoBuffLB("nuvem", { nivelUsado: 4, espirito: 10 })
    ?.fonte === "LB p. 100");
t("buff névoa fonte LB p.112",
  planoBuffLB("nevoa", { nivelUsado: 2, espirito: 10 })
    ?.fonte === "LB p. 112");
// Prisão de Água (LB pp.112-113): metade da dureza, libertação
// padrão Força Dif padrão / Vigor Dif padrão-2.
const pa = planoResistenciaEfeitoLB("prisaoDeAgua", 3);
t("prisão de água dureza metade + libertação fechada",
  pa?.durezaFracao === 0.5 && pa?.libertacao?.acao === "padrao"
  && pa?.libertacao?.difForca === "padrao"
  && pa?.libertacao?.difVigor === "padrao-2"
  && pa?.fonte === "LB p. 112-113");

// Disponibilidade (R6): poder restrito fora da tabela básica
// (ex. shouton, herança ninpouUniversal da Dúvida 5) não é
// "false" — catálogo decide (null), nunca chute.
t("disponibilidade shouton = null (catálogo decide)",
  efeitoComumDisponivelParaPoder("criarArma", "shouton") === null
  && efeitoComumDisponivelParaPoder("criarArma", "katon") === false
  && efeitoComumDisponivelParaPoder("criarArma", "doton") === true);
console.log(`frente2-r7: ${ok}/${total}`);
if (ok !== total) process.exit(1);
