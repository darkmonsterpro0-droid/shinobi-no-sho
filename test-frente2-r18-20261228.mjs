// Loop R18 Frente 2 (livros) — LB Clã Uzumaki pp.193-196 +
// Clã Yamanaka pp.196-201, efeito a efeito (PDF = página do
// livro, offset 0; Hijutsus começa p.201). Teste reproduzindo
// antes da correção.
import { readFileSync } from "node:fs";
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import * as automacao from "./module/automacao.mjs";
import { planoShinranshin } from "./module/automacao-planos.mjs";
import { planoConsequenciaRestrito }
  from "./module/restritos-consequencia.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

const uzu = Object.fromEntries(
  EFEITOS_CLA.uzumaki.map((e) => [e.id, e]));
const yam = Object.fromEntries(
  EFEITOS_CLA.yamanaka.map((e) => [e.id, e]));
// Int 10, Esp 4: Dif Yamanaka = 9+nível+5 (LB p.196), não
// 9+nível+2 do Espírito (difPadrao genérico).
const ctx = { comprado: 10, nivelUsado: 6, inteligencia: 10,
  espirito: 4 };

// Já correto: catálogo/níveis/custos fixos do livro.
t("uzumaki 6 aptidões (R21: +Ryoushitsu LB pp.223-224); milClones Vit 6; kongou chakra 7 (pp.193-195)",
  EFEITOS_CLA.uzumaki.length === 6
  && uzu.milClones.custoVitalidade === 6
  && uzu.kongouFuusa.custoChakra === 7
  && uzu.regeneracao.descricao.includes("+2")
  && uzu.chakraExpandido.descricao.includes("50%"));
t("yamanaka Nv1/3/5/6/7, padrão (kugutsu completa), bunshin 4",
  EFEITOS_CLA.yamanaka.map((e) => e.nivel).join() === "1,3,5,6,7"
  && yam.shintenKugutsuJuin.acao === "Completa"
  && yam.shintenBunshin.custoChakra === 4);
t("planoShintenshin alcance/duração/custo/distância (p.196-198)",
  (() => { const p = automacao.planoShintenshin(6, 10);
    return p.alcance === 15 && p.duracaoDias === 6
      && p.custoChakra === 6 && p.distanciaMaximaCorpo === 1500; })());
t("planoShindenshin alcance/alvos/sensor (p.199)",
  (() => { const p = automacao.planoShindenshin(6, 10, 8);
    return p.alcance === 30 && p.alvosSimultaneos === 6
      && p.alcanceSensorMentes === 26 && p.custoSensorMentes === 2; })());

// BUG 1: Dif Yamanaka usa Inteligência (p.196), não Espírito.
t("shinranshin resistência Int Dif 20 (9+6+5), não 17 (p.196/200)",
  planoConsequenciaRestrito("yamanaka", "shinranshin", ctx)
    ?.resistencia?.dif === 20);
t("shindenshin resistência Int Dif 20 (p.196/199)",
  planoConsequenciaRestrito("yamanaka", "shindenshin", ctx)
    ?.resistencia?.dif === 20);
t("shintenshin nota: reação Agi/Prontidão Dif 17 = padrão-3; "
  + "2º turno Int Dif 20; sem 'não consta' (pp.196-197)",
  (() => { const n = planoConsequenciaRestrito(
      "yamanaka", "shintenshin", ctx)?.nota ?? "";
    return n.includes("Dif 17") && n.includes("Dif 20")
      && !n.includes("não consta"); })());
t("planoShintenshin difPadrao 20/reação 17/cancelamento 18 (pp.196-197)",
  (() => { const p = automacao.planoShintenshin(6, 10);
    return p.difPadrao === 20 && p.difReacaoAlvoLivre === 17
      && p.difCancelamento === 18; })());
t("planoShinranshin dif 20, alvos 1 (Nv8: 3), dano metade 2+ (p.200)",
  (() => { const p = planoShinranshin(6, 10);
    const p8 = planoShinranshin(8, 10);
    return p.difResistencia === 20 && p.alvosMax === 1
      && p8.alvosMax === 3 && p8.danoMetadeComDoisOuMais === true; })());
t("planoShindenshin dif 24 Nv10, máx. 1 cena, amplificador 100x (p.199)",
  (() => { const p = automacao.planoShindenshin(10, 10, 0);
    return p.difResistencia === 24 && p.duracaoMaxCenas === 1
      && p.amplificadorNv10?.alvos === 1000
      && p.amplificadorNv10?.alcance === 3000; })());

// BUG 2: planos fechados que faltavam (Kongou/Mil Clones/
// Bunshin/Kugutsu) e linhas de card.
t("planoKongouFuusa Esp14: alcance 38, dano 14, Dif 23, "
  + "absorção 56, diâmetro 10-42, custo 7 (pp.195-196)",
  (() => { const p = automacao.planoKongouFuusa?.(14);
    return p?.alcance === 38 && p.danoAtaque === 14
      && p.difCapturar === 23 && p.absorcaoBarreira === 56
      && p.diametroMin === 10 && p.diametroMax === 42
      && p.custoChakra === 7 && p.capturarMaxTurnos === 5; })());
t("planoMilClones chakra 30: 29 clones, Vit 6, grupo mín.8/+3, "
  + "furtividade 20+, treino -2/-1 (pp.194-195)",
  (() => { const p = automacao.planoMilClones?.(30);
    return p?.clonesMax === 29 && p.custoVitalidade === 6
      && p.ataqueGrupoMinClones === 8 && p.ataqueGrupoBonusDano === 3
      && p.furtividadeMinClones === 20
      && p.treinamentoReducaoRequisito === 2
      && p.treinamentoReducaoNivelPoder === 1; })());
t("planoShintenBunshin Nv5: 2 corpos, 50min, custo 4 (p.199)",
  (() => { const p = automacao.planoShintenBunshin?.(5);
    return p?.corpos === 2 && p.duracaoMinutos === 50
      && p.custoChakra === 4 && p.alcance === 10; })());
t("planoShintenKugutsuJuin Nv7 Int10: alcance 30, custo 7, "
  + "boneco -3/dureza 0/absorção 35 (pp.200-201)",
  (() => { const p = automacao.planoShintenKugutsuJuin?.(7, 10);
    return p?.alcance === 30 && p.custoChakra === 7
      && p.bonecoPenalidadePrecisao === -3
      && p.bonecoDureza === 0 && p.bonecoAbsorcao === 35; })());
t("linhasPlanoEfeito shinranshin/bunshin/kugutsu/kongou com custo",
  automacao.linhasPlanoEfeito("shinranshin",
    { nivelUsado: 6, inteligencia: 10 })?.custoChakra === 6
  && automacao.linhasPlanoEfeito("shintenBunshin",
    { nivelUsado: 5 })?.custoChakra === 4
  && automacao.linhasPlanoEfeito("shintenKugutsuJuin",
    { nivelUsado: 7, inteligencia: 10 })?.custoChakra === 7
  && automacao.linhasPlanoEfeito("kongouFuusa",
    { espirito: 14 })?.custoChakra === 7);

// BUG 3: descrições do catálogo sem números fechados do livro.
t("catálogo shintenshin: Dif padrão, -2/3 testes, capanga, "
  + "sem Clone Verdadeiro (pp.196-198)",
  yam.shintenshin.descricao.includes("9 + nível do poder")
  && yam.shintenshin.descricao.includes("-3")
  && yam.shintenshin.descricao.includes("três testes")
  && yam.shintenshin.descricao.includes("Capangas")
  && yam.shintenshin.descricao.includes("Clone Verdadeiro"));
t("catálogo shindenshin: máx. 1 cena (p.199); shinranshin: "
  + "cancelamento do Shintenshin (p.200)",
  yam.shindenshin.descricao.includes("mais de uma cena")
  && yam.shinranshin.descricao.includes("cancelamento"));
t("catálogo bunshin: dano reflete/sem técnica do cadáver (p.199)",
  yam.shintenBunshin.descricao.includes("refletidos")
  && yam.shintenBunshin.descricao.includes("cadáver possuía"));
t("fontes: milClones pp.194-195, kongou pp.195-196",
  uzu.milClones.fonte.includes("194-195")
  && uzu.kongouFuusa.fonte.includes("195-196"));

// BUG 4: +50% chakra arredonda p/ cima (LB p.27): base 13 -> 20.
t("chakra expandido ceil na criação e no derivado (p.193+p.27)",
  (() => { const cfg = readFileSync(
        new URL("./module/config.mjs", import.meta.url), "utf8");
      const act = readFileSync(
        new URL("./module/data/actor.mjs", import.meta.url), "utf8");
      return cfg.includes("Math.ceil(chakra * 1.5)")
        && act.includes("Math.ceil(chakraMax * 1.5)"); })());

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
