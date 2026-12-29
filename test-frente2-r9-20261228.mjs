// Loop R9 Frente 2 (livros) — Zetsu Seitai (H2 pp.132-135)
// efeito a efeito + gancho R8 Shouton (+2 dureza/+1 Dif nas
// linhas do plano, H2 p.124). Teste reproduzindo antes.
import { planoZetsuSeitai } from "./module/automacao-planos.mjs";
import { planoLote4H1H2, linhasPlanoEfeito, planoPassivasH1H2,
  contextoPassivasH1H2 } from "./module/automacao.mjs";
import { planoConsequenciaRestrito }
  from "./module/restritos-consequencia.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

// Catálogo Zetsu (gerado, só leitura): 5 itens, níveis/custos.
const cat = Object.fromEntries(
  EFEITOS_HIJUTSU.zetsu.map((e) => [e.id, e]));
t("catálogo zetsu 5 itens", EFEITOS_HIJUTSU.zetsu.length === 5);
t("efemeróptero Nv5 custo 5, chuva Nv7 custo null (variável)",
  cat.efemeroptero.nivel === 5 && cat.efemeroptero.custoChakra === 5
  && cat.chuvaDeEsporos.nivel === 7
  && cat.chuvaDeEsporos.custoChakra === null);

// LB p.27: divisão não exata p/ cima.
// Devorar: teto = total + 50% (H2 p.133; ex. 60->90): 61->92.
const z = planoZetsuSeitai({ espirito: 9, chakraTotal: 61,
  nivelMokuton: 10, nivelUsado: 7 });
t("devorar teto ceil 61x1,5=92",
  z.anatomiaZetsu.nivel2.devorarCorpo.tetoChakra === 92);
// Transmitir: taxa = metade do Espírito/rodada (H2 p.133): 9->5.
t("transmitir taxa ceil 9/2=5",
  z.anatomiaZetsu.nivel3.transmitirChakra.taxaPorRodada === 5);
// Chuva: custo = nível do PODER (comprado 10), dreno = metade
// do nível USADO (7->4) (H2 p.135). Chave = id do efeito.
t("chuva chave chuvaDeEsporos", !!z.chuvaDeEsporos);
t("chuva custo nível do poder=10, dreno ceil usado 7/2=4",
  z.chuvaDeEsporos?.custoChakra === 10
  && z.chuvaDeEsporos?.drenaChakraPorTurno === 4);
t("chuva progressão 3/8/10 e Nv10 1/5",
  z.chuvaDeEsporos?.progressao.turnos3 === "impedido"
  && z.chuvaDeEsporos?.evolucaoNv10.impedidoAposTurnos === 1
  && z.chuvaDeEsporos?.evolucaoNv10.indefesoAposTurnos === 5);
// Efemeróptero: 50m/Espírito, custo 5/1 (H2 pp.134-135).
t("efemeróptero 50xEsp=450, custos [5,1]",
  z.efemeroptero.alcanceMetros === 450
  && z.efemeroptero.custoChakra.join() === "5,1");
// Clone Reserva 3 Vit + 5 chakra permanentes (H2 p.134).
t("clone reserva 3/5",
  z.cloneZetsu.cloneReserva.custoVitalidadePermanente === 3
  && z.cloneZetsu.cloneReserva.custoChakraPermanente === 5);

// Linha do card Chuva: custo pelo comprado, não pelo usado.
const linhaChuva = linhasPlanoEfeito("chuvaDeEsporos",
  { nivelUsado: 7, comprado: 10 });
t("linha chuva custo=comprado 10 (usado 7)",
  linhaChuva.custoChakra === 10);
t("linha chuva dreno ceil 7/2=4 anunciado",
  linhaChuva.linhas.join(" ").includes("drena 4 de chakra"));

// Tick Chuva (restritos): Nv<10 para em 10 turnos (clone);
// Nv10 continua drenando até matar por chakra negativo
// (H2 p.135) — sem teto de turnos e drena além do saldo.
const tick7 = planoConsequenciaRestrito("zetsu", "chuvaDeEsporos",
  { nivelUsado: 7, espirito: 10 });
t("tick Nv7: dreno 4, 10 turnos, sem passar do saldo",
  tick7.tick.drenoChakra === 4 && tick7.tick.turnos === 10
  && tick7.tick.drenaAlemDoSaldo !== true);
const tick10 = planoConsequenciaRestrito("zetsu", "chuvaDeEsporos",
  { nivelUsado: 10, espirito: 10 });
t("tick Nv10: sem teto (null), drena além do saldo, 1/5",
  tick10.tick.turnos === null
  && tick10.tick.drenaAlemDoSaldo === true
  && tick10.tick.condicaoApos.turnos === 1
  && tick10.tick.condicaoApos2.turnos === 5);

// Anatomia Zetsu +2 sair de agarramento/algemas exige
// Disfarce 10 (H2 p.132): sem a perícia, não soma.
const atorZetsu = (disfarces) => ({
  system: { pericias: { disfarces: { valor: disfarces } } },
  items: [{ type: "hijutsu", system: { hijutsuId: "zetsu",
    efeitosEscolhidos: ["anatomiaZetsu"] } }] });
const passivas = (a, uso) =>
  planoPassivasH1H2(a, contextoPassivasH1H2(a, uso));
t("anatomia Disfarces 9 não soma +2",
  (passivas(atorZetsu(9), { manobraId: "sairAgarramento" })
    .totais.precisaoDefesa ?? 0) === 0);
t("anatomia Disfarces 10 soma +2",
  passivas(atorZetsu(10), { manobraId: "sairAgarramento" })
    .totais.precisaoDefesa === 2);
t("anatomia sem sair de agarramento não soma",
  (passivas(atorZetsu(12), {}).totais.precisaoDefesa ?? 0) === 0);

// Gancho R8 Shouton (H2 p.124): +2 dureza em toda criação,
// +1 Dif de resistência em todo efeito — nas linhas do plano.
// Nv6/Esp10: dano comum 11, Dif 20+1=21, dureza 11+2=13.
const prisao = planoLote4H1H2("shouton", "prisaoCristalina",
  { nivelUsado: 6, espirito: 10 });
const txtPrisao = prisao.linhas.join(" ");
t("shouton linha comum Dif 21 dureza 13",
  txtPrisao.includes("Dif comum 21")
  && txtPrisao.includes("dureza comum 13"));
t("prisão dureza metade ceil(13/2)=7 + libertação Dif 21/19",
  txtPrisao.includes("dureza da prisão 7")
  && txtPrisao.includes("Força Dif 21")
  && txtPrisao.includes("Vigor Dif 19"));
// Aprimorar Nv8/Esp10: pilares dureza comum Shouton 13+2=15.
const aprimorar = planoLote4H1H2("shouton", "aprimorarTecnica",
  { nivelUsado: 8, espirito: 10 });
t("aprimorar pilares dureza 15",
  aprimorar.linhas.join(" ").includes("dureza comum 15"));
// Labirinto Nv10/Esp10: dureza comum(15+2)+3=20.
const labirinto = planoLote4H1H2("shouton", "labirinto",
  { nivelUsado: 10, espirito: 10 });
t("labirinto dureza 20",
  labirinto.linhas.join(" ").includes("Dureza do labirinto 20"));
// Prisma Nv7/Esp10: dureza Barreira Shouton 12+2=14.
const prisma = planoLote4H1H2("shouton", "prisma",
  { nivelUsado: 7, espirito: 10 });
t("prisma dureza 14",
  prisma.linhas.join(" ").includes("dureza 14"));
// Suishou: Vit clone ceil(23/5)=5 quando informada (H2 p.126-127).
const suishou = planoLote4H1H2("shouton", "suishouBunshin",
  { nivelUsado: 7, espirito: 10, vitalidade: 23 });
t("suishou Vit clone 5 anunciada",
  suishou.linhas.join(" ").includes("Vitalidade do clone 5"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
