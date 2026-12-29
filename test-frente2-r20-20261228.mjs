// Loop R20 Frente 2 (livros) — LB Hibon Ninpou p.212 +
// Jinchuuriki pp.213-222 (Kyuubi/Modo Kurama; Kagura p.222
// fica p/ o próximo bloco). GAS não revisa Hibon/Jinchuuriki
// (sem ocorrência); H1 pp.22-52 detalha Jinchuuriki.
// Teste reproduzindo antes da correção.
import * as lb from "./module/lb-onda2.mjs";
import { EFEITOS_HIJUTSU, EFEITOS_CLA } from
  "./module/efeitos-hijutsu.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

// Hibon = Ninpou (LB p.212 + pp.91-94): custo = nível usado
// (salvo descrição), dano/dif/dureza comuns, alcance/tamanho.
const h = lb.planoHibonLB?.({ elemento: "katon",
  escolhas: ["dano", "dano"], nivelUsado: 4, espirito: 10 });
t("hibon parâmetros Ninpou + dano x2",
  h?.ok === true && h.custoChakra === 4 && h.danoComum === 11
  && h.difResistencia === 18 && h.dureza === 9
  && h.alcanceM === 30 && h.tamanhoM === 10);
t("hibon exclusivos do elemento escolhido (Katon)",
  JSON.stringify(h?.exclusivos) ===
  JSON.stringify(["inflamavel", "meteoros"]));
const h2 = lb.planoHibonLB?.({ elemento: "suiton",
  escolhas: ["dureza", "dif"], nivelUsado: 3, espirito: 9 });
t("hibon dureza+2/dif+1 só se escolhidos (Esp ímpar p/ cima)",
  h2?.danoComum === 8 && h2?.difResistencia === 18
  && h2?.dureza === 10
  && JSON.stringify(h2?.exclusivos) === JSON.stringify(
    ["nevoa", "prisaoDeAgua", "colisaoDeOndas"]));
t("hibon escolha inválida recusa (dureza repetida/elemento)",
  lb.planoHibonLB?.({ elemento: "katon",
    escolhas: ["dureza", "dureza"] })?.ok === false
  && lb.planoHibonLB?.({ elemento: "mokuton",
    escolhas: ["dano", "dif"] })?.ok === false);
t("exclusivos dos 5 elementos (LB pp.103-113)",
  JSON.stringify(lb.EXCLUSIVOS_ELEMENTO_LB?.doton) ===
    JSON.stringify(["imergir", "tremor", "peleDePedra"])
  && JSON.stringify(lb.EXCLUSIVOS_ELEMENTO_LB?.fuuton) ===
    JSON.stringify(["venenoso", "afiar", "laminaDeVento"])
  && JSON.stringify(lb.EXCLUSIVOS_ELEMENTO_LB?.raiton) ===
    JSON.stringify(["laminaDeRaios", "armaEletrica", "descarga"]));
// Disponibilidade: Hibon herda Ninpou inteiro; Meteoros/
// Venenoso só pelo elemento escolhido (LB p.212).
t("disponibilidade hibon via Ninpou",
  lb.efeitoComumDisponivelParaPoder("criarArma", "hibon") === true
  && lb.efeitoComumDisponivelParaPoder("barreira", "hibon") === true
  && lb.efeitoComumDisponivelParaPoder("nuvem", "hibon") === true);
t("disponibilidade hibon meteoros/venenoso por elemento",
  lb.efeitoComumDisponivelParaPoder("meteoros", "hibon",
    { elementoHibon: "katon" }) === true
  && lb.efeitoComumDisponivelParaPoder("meteoros", "hibon",
    { elementoHibon: "suiton" }) === false
  && lb.efeitoComumDisponivelParaPoder("venenoso", "hibon",
    { elementoHibon: "fuuton" }) === true
  && lb.efeitoComumDisponivelParaPoder("meteoros", "hibon") === null);
// Dureza Adicional escolhida soma na criação (Nuvem/Névoa).
t("buff nuvem hibon dureza +2 quando escolhida",
  lb.planoBuffLB("nuvem", { nivelUsado: 4, espirito: 10,
    poderId: "hibon", durezaAdicional: 2 })?.durezaImaginaria === 11
  && lb.planoBuffLB("nuvem", { nivelUsado: 4, espirito: 10,
    poderId: "hibon" })?.durezaImaginaria === 9);
// Jinchuuriki não oferece técnica Akimichi (LB p.152-153);
// a cópia certa mora no clã.
t("jinchuuriki sem nikudanHariSensha; akimichi mantém",
  !(EFEITOS_HIJUTSU.jinchuuriki ?? [])
    .some((e) => e.id === "nikudanHariSensha")
  && (EFEITOS_CLA.akimichi ?? [])
    .some((e) => e.id === "nikudanHariSensha"));
// Teste de Domínio (LB p.214): Dif 9, +1/turno por 3 turnos;
// 2 falhas = PdM; passar = exausto resto do dia.
t("domínio dif/falhas",
  lb.planoDominioJinchuurikiLB?.({ turno: 0, falhas: 0 })?.dif === 9
  && lb.planoDominioJinchuurikiLB?.({ turno: 2, falhas: 1 })?.dif === 11
  && lb.planoDominioJinchuurikiLB?.({ turno: 1, falhas: 2 })
    ?.perdeuControle === true
  && lb.planoDominioJinchuurikiLB?.({ turno: 3, falhas: 1,
    passouTodos: true })?.exaustoRestoDia === true);
// Custo de técnica: chakra ou Vitalidade; Controle Total
// veda Vitalidade (LB pp.214-215); Cura em Frenesi metade
// p/ cima sem Controle Total (LB p.221).
t("custo técnica jinchuuriki",
  lb.custoTecnicaJinchuurikiLB?.({ custo: 5,
    pagarVitalidade: true })?.vitalidade === 5
  && lb.custoTecnicaJinchuurikiLB?.({ custo: 5,
    pagarVitalidade: true, controleTotal: true })?.ok === false
  && lb.custoTecnicaJinchuurikiLB?.({ custo: 5,
    pagarVitalidade: true, curaFrenesi: true })?.vitalidade === 3);
console.log(`frente2-r20: ${ok}/${total}`);
if (ok !== total) process.exit(1);
