// Loop R14 Frente 2 (livros) — LB Clã Inuzuka pp.163-167
// efeito a efeito (PDF = página do livro, offset 0; Nara
// começa p.168). GAS/H1/H2: nenhum item Inuzuka (grep 0).
// Teste reproduzindo antes da correção.
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import * as config from "./module/config.mjs";
import { MODIFICADORES_RESTRITOS } from "./module/automacao.mjs";
import { planoConsequenciaRestrito, planoBuffRestrito }
  from "./module/restritos-consequencia.mjs";
import { SENTIDOS_SNS } from "./module/sensores.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

const cat = Object.fromEntries(
  EFEITOS_CLA.inuzuka.map((e) => [e.id, e]));
const ctx = { comprado: 8, nivelUsado: 8, forca: 7, cc: 9 };

// Já correto: catálogo 10 itens, níveis/ações/custos do livro.
t("catálogo inuzuka 10 itens (pp.163-167)",
  EFEITOS_CLA.inuzuka.length === 10);
t("aptidões/poder: companheiro null, hakken 2, shikakyu poder",
  cat.companheiroAnimal.acao === "Aptidão"
  && cat.companheiroAnimal.custoChakra === null
  && cat.hakkenNoJutsu.acao === "Aptidão"
  && cat.hakkenNoJutsu.custoChakra === 2
  && cat.shikakyu.acao === "Poder");
t("técnicas Nv1,2,3,5,6,7,8 ação/custo (sem Nv4, pp.165-167)",
  cat.shikakyuNoJutsu.nivel === 1 && cat.shikakyuNoJutsu.acao === "Parcial"
  && cat.shikakyuNoJutsu.custoChakra === 1
  && cat.juujinBunshin.nivel === 2 && cat.juujinBunshin.acao === "Movimento"
  && cat.juujinBunshin.custoChakra === 2
  && cat.tsuuga.nivel === 3 && cat.tsuuga.acao === "Completa"
  && cat.tsuuga.custoChakra === 1
  && cat.sotorou.nivel === 5 && cat.sotorou.acao === "Movimento"
  && cat.sotorou.custoChakra === 3
  && cat.garouga.nivel === 6 && cat.garouga.acao === "Completa"
  && cat.garouga.custoChakra === 2
  && cat.santorou.nivel === 7 && cat.santorou.acao === "Movimento"
  && cat.santorou.custoChakra === 4
  && cat.ooigaGatenga.nivel === 8 && cat.ooigaGatenga.acao === "Completa"
  && cat.ooigaGatenga.custoChakra === 3);
t("sensor Hakken: custo 2, livre, contínua (p.164)",
  SENTIDOS_SNS.some((s) => s.snsId.endsWith("hakkenNoJutsu")
    && s.custoChakra === 2 && s.acao === "Livre"
    && s.duracao === "Contínua"));

// Correções: dano de arma das garras (p.165) fonte única.
t("danoArmaShikakyu 1/2/3/4 máx. Nv4/5/6 (p.165)",
  typeof config.danoArmaShikakyu === "function"
  && [1, 3, 4, 5, 6, 10].map(config.danoArmaShikakyu).join()
    === "1,1,2,3,4,4");
t("shikakyuNoJutsu exige Hakken, juujin exige Companheiro (p.165)",
  config.TECNICA_APTIDAO_REQUERIDA.shikakyuNoJutsu === "hakkenNoJutsu"
  && config.TECNICA_APTIDAO_REQUERIDA.juujinBunshin
    === "companheiroAnimal");

// Planos: dano das garras ½Força (p/ cima, p.26) + dano de arma.
const tsuuga = planoConsequenciaRestrito("inuzuka", "tsuuga", ctx);
t("tsuuga: CC completa, Vigor Dif 2+CC, caído (p.166)",
  tsuuga.ataque === "cc" && tsuuga.completa === true
  && tsuuga.resistencia.dif === 11
  && tsuuga.condicoes[0].id === "caido");
t("tsuuga: dano base garras ceil(7/2)+4=8, dano mesmo resistindo",
  tsuuga.danoBase === 8 && tsuuga.danoMesmoResistindo === true
  && /3 metros|3m/.test(tsuuga.nota) && /Gatsuga/.test(tsuuga.nota));
const garouga = planoConsequenciaRestrito("inuzuka", "garouga", ctx);
t("garouga: garras +6 = 14, forma Sotorou/Enorme na nota (p.167)",
  garouga.danoBase === 14 && garouga.danoMesmoResistindo === true
  && /Sotorou/.test(garouga.nota) && /Enorme/.test(garouga.nota));
const ooiga = planoConsequenciaRestrito("inuzuka", "ooigaGatenga", ctx);
t("ooiga: garras +nível do poder = 16, área linha 5m (p.167)",
  ooiga.danoBase === 16 && ooiga.area === true
  && ooiga.danoMesmoResistindo === true
  && /5m|5 metros/.test(ooiga.nota) && /Imenso/.test(ooiga.nota));
t("tsuuga Nv3 For6: dano 3+1=4 (escala pelo nível do poder)",
  planoConsequenciaRestrito("inuzuka", "tsuuga",
    { comprado: 3, nivelUsado: 3, forca: 6, cc: 5 }).danoBase === 4);

// Buffs: notas completas do livro.
const sotorou = planoBuffRestrito("inuzuka", "sotorou", ctx);
t("sotorou nota: ataque extra ½ dano, única criatura, custo Inuzuka",
  /ataque.*extra/i.test(sotorou.nota) && /metade/.test(sotorou.nota)
  && /única criatura|unica criatura/.test(sotorou.nota)
  && /Inuzuka/.test(sotorou.nota) && /Enorme/.test(sotorou.nota));
const santorou = planoBuffRestrito("inuzuka", "santorou", ctx);
t("santorou nota: idem + matilha no lugar do clone, Imenso (p.167)",
  /ataque.*extra/i.test(santorou.nota) && /metade/.test(santorou.nota)
  && /única criatura|unica criatura/.test(santorou.nota)
  && /matilha/i.test(santorou.nota) && /Imenso/.test(santorou.nota));
const juujin = planoBuffRestrito("inuzuka", "juujinBunshin", ctx);
t("juujin nota: explosivos/itens de chakra não usáveis (p.166)",
  /explosiv/i.test(juujin.nota) && /chakra/.test(juujin.nota));

// Mod Hakken: -1 dificuldade dos testes do usuário, não Dif
// imposta ao alvo (número somaria em ajustarPlanoComPassivas).
const modHakken = MODIFICADORES_RESTRITOS["inuzuka:hakkenNoJutsu"];
t("mod hakken não é número somável de difResistencia (pp.164-165)",
  modHakken?.length === 1
  && typeof modHakken[0].valor !== "number"
  && /Prontidão/.test(JSON.stringify(modHakken)));

// Descrições do catálogo completas (livro, sem inventar).
t("companheiro: perícias fora da lista 0, Vit/Chakra -2, listas (p.164)",
  /fora da lista/.test(cat.companheiroAnimal.descricao)
  && /Vitalidade e Chakra/.test(cat.companheiroAnimal.descricao)
  && /Perícias Permitidas|perícias permitidas/.test(
    cat.companheiroAnimal.descricao)
  && /Aptidões Permitidas|aptidões permitidas/.test(
    cat.companheiroAnimal.descricao));
t("juujin: todos pagando cada, itens copiados, indistinguível (p.166)",
  /cada um/.test(cat.juujinBunshin.descricao)
  && /explosiv/i.test(cat.juujinBunshin.descricao)
  && /indistingu|distingui/.test(cat.juujinBunshin.descricao));
t("sotorou/santorou: única criatura, danos/custos do Inuzuka (p.167)",
  /única criatura/.test(cat.sotorou.descricao)
  && /retirados do Inuzuka/.test(cat.sotorou.descricao)
  && /única criatura/.test(cat.santorou.descricao)
  && /retirados do Inuzuka/.test(cat.santorou.descricao)
  && /matilha/.test(cat.santorou.descricao));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
