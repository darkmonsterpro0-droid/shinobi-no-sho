// Dúvida 12 (Ricardo, 2026-12-26): Rinbo: Hengoku (H2 p.119-120)
// sombra sem custo, só limite 1x/cena. Antes: custo null/"naoConsta"
// + TODO em config/gate/plano/label.
import * as auto from "./module/automacao.mjs";
import { planoRinboHengoku } from "./module/automacao-planos.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";
import { HIJUTSU_DETALHES } from "./module/config.mjs";
import { readFileSync } from "node:fs";

let ok = 0, total = 0;
const t = (cond, msg) => { total++; if (cond) ok++; else console.log("FALHA:", msg); };

const g1 = auto.gateRinbo({ nivel: 1 });
t(g1.custoChakra === 0, `gate custo 0 (${g1.custoChakra})`);
t(g1.sombrasMax === 1 && g1.alcanceMetros === 2, "Nv1 1 sombra/2m");
t(/sem custo/i.test(g1.aviso) && /1x\/cena/.test(g1.aviso), `aviso sem custo 1x/cena (${g1.aviso})`);
t(!/TODO|nao consta|não consta/i.test(g1.aviso), "aviso sem TODO/não consta");
const g2 = auto.gateRinbo({ nivel: 2, temReanimacao: true });
t(g2.custoChakra === 0 && g2.sombrasMax === 4 && g2.alcanceMetros === 5, "Nv2 4 sombras/5m custo 0");
t(g2.perdeReanimacao === true && /perde a Reanimacao/i.test(g2.aviso), "perde Reanimação avisado");

const p1 = planoRinboHengoku(1), p2 = planoRinboHengoku(2);
t(p1.sombra.custoChakra === 0, `plano custo 0 (${p1.sombra.custoChakra})`);
t(p1.limiteUso.criarSombrasVezesPorCena === 1, "plano limite 1x/cena");
t(p1.sombra.maxSombras === 1 && p2.sombra.maxSombras === 4, "plano máx sombras 1/4");
t(p1.sombra.acaoCriar === "padrao", "criar ação padrão");

const ef = EFEITOS_HIJUTSU.rinbo[0];
t(ef.custoChakra === 0, `efeito custoChakra 0 (${ef.custoChakra})`);
t(/sem custo/i.test(ef.descricao) && /uma vez por cena/i.test(ef.descricao), "descrição sem custo 1x/cena");

const det = HIJUTSU_DETALHES.find((d) => d.id === "rinbo");
t(det && det.todo === "", `config todo vazio (${det?.todo})`);
t(/sem custo/i.test(det.mecanica) && /1×\/cena/.test(det.mecanica), "config mecânica sem custo 1x/cena");

const src = readFileSync(new URL("./module/automacao.mjs", import.meta.url), "utf8");
t(!/Sombras do Rinbo \(1x\/cena; custo não consta\)/.test(src), "label sem 'custo não consta'");
t(/Sombras do Rinbo \(1x\/cena; sem custo\)/.test(src), "label sem custo");

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
