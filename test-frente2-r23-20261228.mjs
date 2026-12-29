// R23 Frente 2 — LB Senjutsu pp.239-241 × GAS pp.16-21 +
// exclusivos Bijuu custo 0/null × H1 pp.31-52.
// Antes da correção: FALHA (bônus Nv2 sem custo 1 CS no plano,
// clone com ação livre inventada, Ryousei recarga sem gate Nv1,
// Gyaku clone custo fixo p/ vários clones, catálogo Senjutsu
// sem Regeneração Nv2/3 e fontes curtas, TODOs vencidos,
// exclusivos ativos com custoChakra 0 = grátis contra LB p.86).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const cfg = await import("./module/config.mjs");
const aut = await import("./module/automacao.mjs");
const gas2 = await import("./module/gas-onda2.mjs");
const apt = await import("./module/catalogo-aptidoes-completo.mjs");
const efh = await import("./module/efeitos-hijutsu.mjs");

// --- GAS: bônus de energia é da lista de Bônus (1 CS, livre) ---
for (const op of ["chakra", "vitalidade"]) {
  const p = aut.planoSenjutsuNivel({ nivel: 2, opcao: op });
  check(`Nv2 ${op}: custo 1 Chakra Senjutsu, ação livre (GAS p.18-19)`,
    p.ok && p.custoSenjutsu === 1 && p.acao === "livre");
}
check("Nv1 não tem bônus energia (GAS p.19)",
  !aut.planoSenjutsuNivel({ nivel: 1, opcao: "chakra" }).ok);
const surto = aut.planoSenjutsuNivel({ nivel: 3, opcao: "surto", vigor: 11, espirito: 10 });
check("Surto: padrão não acelerável, CS = ½ maior↑ = 6 (GAS p.19; LB p.26)",
  surto.ok && surto.acao === "padrao" && surto.naoAceleravel === true
  && surto.pontos === 6);
check("Surto já no modo recusa sem consumir (decisão Ricardo)",
  !aut.planoSenjutsuNivel({ nivel: 3, opcao: "surto", modoEremitaAtivo: true }).ok);
const sensor = aut.planoSenjutsuNivel({ nivel: 3, opcao: "sensor", espirito: 10 });
check("Sensor maximizado no plano: completa + 2 CS, 50m/Esp (GAS p.19)",
  sensor.ok && sensor.acao === "completa" && sensor.custoSenjutsu === 2
  && sensor.alcanceMetros === 500);

// --- Recargas GAS pp.17-21 ---
const clone = gas2.planoRecargaSenjutsu("cloneAbsorve", { nivel: 1, clones: 2, vigor: 10, espirito: 12 });
check("Clone absorve: máx 2, todos os pontos (6), ação não consta (GAS p.17)",
  clone.ok && clone.clones === 2 && clone.pontos === 6 && clone.acao === null);
check("Clone absorve sem Senjutsu recusa (GAS p.16-17)",
  !gas2.planoRecargaSenjutsu("cloneAbsorve", { nivel: 0, vigor: 10, espirito: 10 }).ok);
const mok = gas2.planoRecargaSenjutsu("recargaMokuton", { nivel: 1, mokuton: 8, vigor: 10, espirito: 10 });
check("Recarga Mokuton 8: movimento, cooldown 3 (GAS p.17)",
  mok.ok && mok.acao === "movimento" && mok.cooldownTurnos === 3);
check("Recarga Mokuton 6 recusa (via exige Mokuton 7, GAS p.16-17)",
  !gas2.planoRecargaSenjutsu("recargaMokuton", { nivel: 1, mokuton: 6 }).ok);
const transp = gas2.planoRecargaSenjutsu("transplanteSenninka", { vigor: 11, espirito: 10 });
check("Transplante: ¼ Vigor↑ = 3/turno, passivo (GAS p.17; LB p.26)",
  transp.ok && transp.recargaTurno === 3 && transp.passivo === true);
check("Ryousei recarga sem Senjutsu recusa (GAS p.20-21)",
  !gas2.planoRecargaSenjutsu("ryouseiRecarga", { nivel: 0, vigor: 10, espirito: 10 }).ok);
const ryRec = gas2.planoRecargaSenjutsu("ryouseiRecarga", { nivel: 2, vigor: 10, espirito: 10 });
check("Ryousei recarga Nv2: movimento a cada 3 (GAS p.21)",
  ryRec.ok && ryRec.acao === "movimento" && ryRec.cooldownTurnos === 3);

// --- Técnicas restritas GAS pp.19-21 ---
const gyClone = aut.planoSenjutsuRestrito("gyakuKuchiyose",
  { nivelKuchiyose: 7, nivelSenjutsu: 1, modo: "clone", clones: 3 });
check("Gyaku clone: parcial, 1 chakra POR clone (3 clones = 3, GAS p.20)",
  gyClone.ok && gyClone.acao === "Parcial" && gyClone.custoChakra === 3);
const gyPerg = aut.planoSenjutsuRestrito("gyakuKuchiyose",
  { nivelKuchiyose: 7, nivelSenjutsu: 3, modo: "pergaminho", ncs: [10, 14, 8] });
check("Gyaku pergaminho Nv3: custo maior NC, completa+parcial (GAS p.20)",
  gyPerg.ok && gyPerg.custoChakra === 14 && gyPerg.pessoas === 3);
const ry = aut.planoSenjutsuRestrito("senpouRyouseiNoJutsu",
  { nivelKuchiyose: 7, nivelSenjutsu: 1, vigor: 11, espirito: 10,
    criaturas: [{ nc: 14 }] });
check("Ryousei Nv1: 1 criatura, CS máx 6, recarga 4/padrão, custo da invocação 14 (decisão 6)",
  ry.ok && ry.custoChakra === 14 && ry.chakraSenjutsuMax === 6
  && ry.recargaTurnos === 4 && ry.recargaAcao === "Padrão");
check("Ryousei linhas citam Concentração LB p.40 e deslocar/defender (GAS p.20)",
  ry.linhas.join(" ").includes("p. 40") && /deslocar|defender/.test(ry.linhas.join(" ")));

// --- Catálogo Senjutsu (config) ---
const sen = cfg.hijutsuPorId("senjutsu");
check("Fonte Senjutsu: LB pp.239-241; GAS pp.16-21",
  sen.fonte.includes("239") && sen.fonte.includes("241")
  && sen.fonte.includes("16") && sen.fonte.includes("21"));
check("Pré-req Nv2/Nv3 com Regeneração na via Mokuton (GAS p.18-19)",
  /Nv 2:[^.]*Mokuton 8 e Regeneração/.test(sen.preRequisitos)
  && /Nv 3:[^.]*Mokuton 9 e Regeneração/.test(sen.preRequisitos));
check("Mecânica GAS completa: sensor, pedra, continuada, maximizado, Gyaku/Ryousei",
  /Sensor/.test(sen.mecanica) && /pedra/.test(sen.mecanica)
  && /Continuada/.test(sen.mecanica) && /Maximizado/.test(sen.mecanica)
  && /Gyaku/.test(sen.mecanica) && /Ryousei/.test(sen.mecanica));
check("Mecânica separa LB: Vigor 14, CS = nível do poder, 2 turnos imóvel (LB pp.239-240)",
  /Vigor 14/.test(sen.mecanica) && /nível do poder/.test(sen.mecanica)
  && /2 turnos/.test(sen.mecanica));
const bonusForca = cfg.bonusSenjutsuPorId("forca");
const bonusDano = cfg.bonusSenjutsuPorId("danoBase");
check("Bônus Força +4 não cumulativo c/ Dano Base; Dano Base 1 ataque incl. Energizar",
  /não cumulativo/.test(bonusForca.descricao)
  && /um ataque/.test(bonusDano.descricao) && /Energizar/.test(bonusDano.descricao));

// --- Aptidões Senjutsu: TODOs vencidos ---
const listaApt = apt.APTIDOES_COMPLETAS ?? [];
const sen1 = listaApt.find((a) => a.id === "senjutsuNivel1");
const sen2 = listaApt.find((a) => a.id === "senjutsuNivel2");
check("TODO Nv1: arredondamento resolvido LB p.26 (p/ cima), não 'não consta'",
  !!sen1 && !/Arredondamento de ½[^.]*não consta/.test(sen1.todo)
  && /p\. 26|para cima/.test(sen1.todo));
check("TODO Nv2: excedente decidido (passa do máximo, some no fim da cena)",
  !!sen2 && !/não consta no GAS/.test(sen2.todo)
  && /excedente/.test(sen2.todo));

// --- Efeitos restritos Gyaku/Ryousei (efeitos-hijutsu) ---
const efeitosSen = (efh.EFEITOS_HIJUTSU ?? efh.default ?? {}).senjutsu ?? [];
const gy = efeitosSen.find((e) => e.id === "gyakuKuchiyose");
const ryE = efeitosSen.find((e) => e.id === "senpouRyouseiNoJutsu");
check("Gyaku ação Completa ou Parcial (GAS p.19-20)",
  !!gy && /Parcial/.test(gy.acao));
check("Ryousei descrição: 1 criatura Nv1 (2 só Nv2), Concentração LB p.40",
  !!ryE && !/^Técnica restrita[^.]*Invoca até duas/.test(ryE.descricao)
  && /p\. 40/.test(ryE.descricao));

// --- Exclusivos Bijuu: custo (H1 pp.31-52 × LB p.86) ---
const exclusivos = new Map();
for (const b of cfg.TABELAS_BIJUU)
  for (const e of b.efeitos ?? []) exclusivos.set(e.id, e);
const custo = (id) => exclusivos.get(id)?.custoChakra;
check("Areia Especial 0 explícito (H1 p.32)", custo("areiaEspecial") === 0);
check("Areia Suspensa 2 (H1 p.34)", custo("areiaSuspensa") === 2);
check("Tsunoori 4 (H1 p.41-42)", custo("tsunoori") === 4);
check("Modo Kurama 10 (H1 p.52)", custo("modoKurama") === 10);
check("Cura da Raposa 0 passiva permanente (H1 pp.50-51)", custo("curaRaposa") === 0);
// Sem custo próprio no cabeçalho = regra geral nível usado
// (LB p.86): null no catálogo + nota na descrição.
for (const [id, pag] of [["armaduraAreia", "32"], ["terceiroOlho", "33"],
  ["prisaoAreia", "33"], ["piramide", "34"], ["corrosaoLesma", "44"],
  ["poDePrata", "47"], ["redeDeFios", "47"], ["casuloFios", "48"],
  ["selamentoPolvo", "50"]]) {
  const e = exclusivos.get(id);
  check(`${id}: custo null (nível usado, LB p.86; H1 p.${pag}) + nota`,
    !!e && e.custoChakra === null && /nível usado/.test(e.descricao));
}
const tornado = exclusivos.get("tornadoPolvo");
check("Tornado: custo null = nível do poder via Onda (H1 p.50), nota na descrição",
  !!tornado && tornado.custoChakra === null && /nível do poder/.test(tornado.descricao));
for (const id of ["tintaPolvo", "caudaMorta", "kagenade"]) {
  const e = exclusivos.get(id);
  check(`${id}: custo null, não consta/segue técnica filha (sem cunhar nível usado)`,
    !!e && e.custoChakra === null && /não consta|segue|mesmas regras/i.test(e.descricao));
}

console.log(`\n${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
