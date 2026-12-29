// Loop R15 Frente 2 (livros) — LB Clã Nara pp.168-173
// efeito a efeito (PDF = página do livro, offset 0; Sarutobi
// começa p.173). GAS/H1/H2: nenhum item Nara (grep 0).
// Teste reproduzindo antes da correção.
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import * as config from "./module/config.mjs";
import { MODIFICADORES_RESTRITOS } from "./module/automacao.mjs";
import { planoKageKubishibari } from "./module/automacao-planos.mjs";
import { planoConsequenciaRestrito }
  from "./module/restritos-consequencia.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

const cat = Object.fromEntries(
  EFEITOS_CLA.nara.map((e) => [e.id, e]));
const ctx = { comprado: 8, nivelUsado: 5, inteligencia: 7,
  espirito: 12 };

// Já correto: catálogo 7 técnicas, níveis/ações do livro
// (sem Nv2/Nv7; dois Nv6), custo null = 1/nível varia.
t("catálogo nara 7 técnicas Nv1,3,4,5,6,6,8 (pp.168-173)",
  EFEITOS_CLA.nara.length === 7
  && cat.kageShibari.nivel === 1 && cat.kageShibari.acao === "Padrão"
  && cat.kageMane.nivel === 3 && cat.kageMane.acao === "Padrão"
  && cat.kageManeShuriken.nivel === 4
  && cat.kageManeShuriken.acao === "Parcial"
  && cat.kageKubishibari.nivel === 5
  && cat.kageKubishibari.acao === "Movimento"
  && cat.kageyose.nivel === 6 && cat.kageyose.acao === "Movimento"
  && cat.kageNui.nivel === 6 && cat.kageNui.acao === "Padrão"
  && cat.kagezukami.nivel === 8 && cat.kagezukami.acao === "Padrão"
  && EFEITOS_CLA.nara.every((e) => e.custoChakra === null));

// Custo geral LB p.86: nível usado; descrição "1 por nível do
// poder" igual nas 7 — Shibari não pode cobrar nível comprado.
t("custo fórmula das 7 = nivelUsado (pp.168-173, LB p.86)",
  ["kageShibari", "kageMane", "kageManeShuriken",
    "kageKubishibari", "kageyose", "kageNui", "kagezukami"]
    .every((id) =>
      config.CUSTO_FORMULA_EFEITO_RESTRITO[id] === "nivelUsado"));

// Decisão vigente Kage Mane (não reabrir): impedido+vínculo,
// área, até 1+nível máx.6, concentração do usuário.
const mane = planoConsequenciaRestrito("nara", "kageMane", ctx);
t("kageMane decisão: impedido 6 (1+5), vínculo, área, conc.",
  mane.condicoes[0].id === "impedido"
  && mane.condicoes[0].turnos === 6
  && mane.vinculoUsuario === true && mane.area === true
  && mane.concentracaoUsuario === true && mane.ataque === "cd");
t("kageMane nota: voadora cai, não-humanoide, sem gastar ações",
  /voadora|voando/.test(mane.nota)
  && /humanoide/.test(mane.nota)
  && /não gastam|nao gastam/.test(mane.nota));

// Shibari: silenciosa/lenta/alcance/reuso/capanga/alvo impedido.
const shibari = planoConsequenciaRestrito("nara", "kageShibari", ctx);
t("shibari: indefeso 6, concentração, CD completa (pp.168-169)",
  shibari.condicoes[0].id === "indefeso"
  && shibari.condicoes[0].turnos === 6
  && shibari.concentracaoUsuario === true
  && shibari.completa === true);
t("shibari nota: silenciosa -3, lenta -3 CD, reuso -1, capanga 2x",
  /silenciosa/.test(shibari.nota) && /-3/.test(shibari.nota)
  && /lenta/.test(shibari.nota) && /reutiliz/.test(shibari.nota)
  && /capanga/.test(shibari.nota));
t("shibari nota: sol/luz/objetos no alcance, Esquiva fixa 9",
  /sol|bomba luminosa/.test(shibari.nota)
  && /objeto/.test(shibari.nota) && /fixa igual a 9|fixo.*9/.test(
    shibari.nota));

// Kubishibari (p.171): alvo já capturado (sem novo acerto),
// dano fixo = nível usado + 1/2 Int (p/ cima), 1 alvo/6 Esp.
const kubi = planoConsequenciaRestrito("nara", "kageKubishibari", ctx);
t("kubishibari: sem ataque novo, tick 5+ceil(7/2)=9 (p.171)",
  !kubi.ataque && kubi.tick?.danoFixo === 9
  && kubi.concentracaoUsuario === true);
t("kubishibari nota: 1 alvo/6 Espírito, fatigada, respiração",
  /6 pontos de Espírito|6 de Espírito/.test(kubi.nota)
  && /fatigada/.test(kubi.nota) && /respiração/.test(kubi.nota));
t("planoKageKubishibari(5,12,7): alvos 2, dano 9, custo 5",
  (() => { const p = planoKageKubishibari(5, 12, 7);
    return p.alvosSimultaneos === 2
      && p.danoFixoSufocamento === 9 && p.custoChakra === 5; })());
t("mod kubishibari danoFixo cita +1/2 Inteligência (p.171)",
  /1\/2.*Inteligência|½.*Inteligência/.test(JSON.stringify(
    MODIFICADORES_RESTRITOS["nara:kageKubishibari"])));

// Shuriken/Yose/Nui/Zukami: notas com números fechados.
const shuriken = planoConsequenciaRestrito(
  "nara", "kageManeShuriken", ctx);
t("shuriken nota: arma material especial, -2, máx.2 (pp.170-171)",
  /material especial/.test(shuriken.nota)
  && /-2/.test(shuriken.nota)
  && shuriken.condicoes[0].turnos === 2);
const yose = planoConsequenciaRestrito("nara", "kageyose", ctx);
t("kageyose nota: filamentos 10, dureza 9, projétil CD (pp.171-172)",
  /10 filamentos|máx\.10/.test(yose.nota)
  && /dureza 9/.test(yose.nota) && /projétil/.test(yose.nota));
const nui = planoConsequenciaRestrito("nara", "kageNui", ctx);
t("kageNui nota: agulhas máx.10, 1 dano, sem Escapar, livre tudo",
  nui.danoBase === 1 && /10/.test(nui.nota)
  && /Escapar/.test(nui.nota) && /todas as condições/.test(nui.nota));
const zukami = planoConsequenciaRestrito("nara", "kagezukami", ctx);
t("kagezukami nota: escapar Força Dif 9+nível+½Int, duração (p.173)",
  /Força Dif 9/.test(zukami.nota) && /turnos/.test(zukami.nota)
  && zukami.condicoes[0].id === "impedido");

// Descrições do catálogo completas (livro, sem inventar).
t("cat shibari: silenciosa/lenta/alcance/reuso/capanga (pp.168-169)",
  /silenciosa/.test(cat.kageShibari.descricao)
  && /lenta/.test(cat.kageShibari.descricao)
  && /bomba luminosa/.test(cat.kageShibari.descricao)
  && /reutiliz/.test(cat.kageShibari.descricao)
  && /capanga/.test(cat.kageShibari.descricao));
t("cat mane: voadora cai, gestos/objeto, Guiada 1m (pp.169-170)",
  /voadora/.test(cat.kageMane.descricao)
  && /não gastam/.test(cat.kageMane.descricao)
  && /1m/.test(cat.kageMane.descricao));
t("cat kubishibari: dano +1/2 Int, fatigada, níveis Dif (p.171)",
  /1\/2 da Inteligência/.test(cat.kageKubishibari.descricao)
  && /fatigada/.test(cat.kageKubishibari.descricao)
  && /respectivos níveis/.test(cat.kageKubishibari.descricao));
t("cat kageyose/nui: projétil CD, livre de tudo (pp.171-172)",
  /projétil/.test(cat.kageyose.descricao)
  && /todas as condições/.test(cat.kageNui.descricao));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
