// Loop R8 Frente 2 (livros) — Souma no Jutsu (H2 pp.127-130)
// efeito a efeito + gancho R7 Shouton (Rastrear/Vitalidade/alvos
// no executor). Teste reproduzindo antes da correção.
import { readFileSync } from "node:fs";
import { planoShouton, planoSoumaNoJutsu }
  from "./module/automacao-planos.mjs";
import { planoConsequenciaRestrito, planoBuffRestrito }
  from "./module/restritos-consequencia.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };
const docs = readFileSync(new URL("./module/documents.mjs",
  import.meta.url), "utf8");
const auto = readFileSync(new URL("./module/automacao.mjs",
  import.meta.url), "utf8");

// Catálogo Souma (gerado, só leitura): 4 aptidões, pré-reqs do
// livro nas descrições (Vigor 2/8/12; Regen Vigor 4+Souma Nv1).
const cat = Object.fromEntries(
  EFEITOS_HIJUTSU.souma.map((e) => [e.id, e]));
t("catálogo souma 4 itens", EFEITOS_HIJUTSU.souma.length === 4);
t("catálogo níveis 1/2/3 + regen sem nível",
  cat.soumaNoKouNv1.nivel === 1 && cat.soumaNoKouNv2.nivel === 2
  && cat.soumaNoKouNv3.nivel === 3
  && cat.regeneracaoGemea.nivel === null);

// LB p.27: divisão arredonda p/ cima. Combate Conjunto dano
// letal = ½ForHospedeiro + ½ForParasita (H2 p.128): 5+4 -> 5.
const souma = planoSoumaNoJutsu({ vigorHospedeiro: 9,
  vigorParasita: 7, forcaHospedeiro: 5, forcaParasita: 4, nc: 6 });
t("combate conjunto ceil (5+4)/2=5",
  souma.nivel1.combateConjunto.danoLetal === 5);
// Destruição Parasita custo = metade do Vigor do Hospedeiro,
// do Parasita, só se acertar (H2 p.129): 9 -> 5.
t("destruição custo ceil 9/2=5",
  souma.nivel3.destruicaoParasita.custoChakra === 5);
t("destruição Dif 9+VigParasita=16, perde Vit=VigParasita",
  souma.nivel3.destruicaoParasita.inicioTurnoParasita.dif === 16
  && souma.nivel3.destruicaoParasita
    .inicioTurnoParasita.seFalharPerdeVitalidade === 7);
t("remoção auto-dano 2xNC=12 ignora dureza",
  souma.nivel3.destruicaoParasita.remocao.autoDanoFixo === 12);
// Regeneração Gêmea: parasita recupera 10+2xVigor (dele) em
// 2h (H2 p.130): VigParasita 7 -> 24 no plano E no executor
// (fórmula da passiva recebe vigor do hospedeiro 9 -> 24).
t("regen plano 10+2x7=24",
  souma.regeneracaoGemea.hibernacao.vitalidadeRecuperada === 24);
t("regen executor usa Vigor do parasita (hospedeiro-2)",
  /regeneracaoGemea: \(c\) => c\.hibernacao === true\s*\n?\s*&& c\.soumaFundido === true\s*\n?\s*\? \{ vitalidade: 10 \+ 2 \* Math\.max\(0, nn\(c\.vigorParasita \?\? \(nn\(c\.vigor\) - 2\)\)\) \}/.test(auto));

// Suishou Bunshin Vit clone = 1/5 da do usuário p/ cima
// (H2 pp.126-127; LB p.27): 23 -> 5 no plano (executor já ceil).
t("suishou plano ceil 23/5=5",
  planoShouton(10, 10, 4, 23).suishouBunshin.vitalidadeClone === 5);
t("esfera plano alcance 50xRastrear=200",
  planoShouton(10, 10, 4, 23).esferaDeCristal.alcanceMetros === 200);

// Prisão Cristalina Nv9: alvos = 1 p/ cada 2 níveis NO PODER
// (H2 p.125), não nível usado: usado 9, comprado 10 -> 5.
const prisao = planoConsequenciaRestrito("shouton",
  "prisaoCristalina", { nivelUsado: 9, comprado: 10, espirito: 10 });
t("prisão Nv9 alvos por nível no poder (10->5)",
  prisao.alvosMax === 5);
const prisao6 = planoConsequenciaRestrito("shouton",
  "prisaoCristalina", { nivelUsado: 6, comprado: 10, espirito: 10 });
t("prisão Nv6 alvo único", prisao6.alvosMax === 1);

// Gancho R7: documents passa rastrear+vitalidade (máx.) no
// ctxRestrito p/ Esfera anunciar alcance e Suishou fechar Vit.
t("documents ctxRestrito rastrear",
  /rastrear: origem\.pericia\?\.\("rastrear"\)/.test(docs));
t("documents ctxRestrito vitalidade máx",
  /vitalidade: inteiroGravado\(origem\.system\?\.recursos\?\.vitalidade\?\.max\)/.test(docs));
// Alvos: plano com alvosMax=1 (alvo único do livro) trunca
// marcados excedentes; Nv9 não trunca (todos os capangas).
t("documents trunca alvosMax=1",
  /planoConseq\?\.alvosMax === 1 && alvosMarcados\.length > 1/.test(docs));
// Planos com ctx completo fecham número (não null).
t("esfera buff alcance com rastrear=4 -> 200",
  planoBuffRestrito("shouton", "esferaDeCristal",
    { nivelUsado: 4, comprado: 10, espirito: 10, rastrear: 4 })
    .alcanceMetros === 200);
t("suishou buff Vit clone com vitalidade=23 -> 5",
  planoBuffRestrito("shouton", "suishouBunshin",
    { nivelUsado: 1, comprado: 10, espirito: 10, vitalidade: 23 })
    .vitalidadeClone === 5);

// Duas Visões (Nv2, fundidos): não pode ser Flanqueado
// (H2 p.128) — executor de flanqueio precisa conhecer.
t("duas visões no naoPodeSerFlanqueado",
  /naoPodeSerFlanqueado\(\) \{[^}]*soumaNoKouNv2/.test(docs));

console.log(`frente2-r8: ${ok}/${total}`);
if (ok !== total) process.exit(1);
