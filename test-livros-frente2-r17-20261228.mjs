// R17 Frente 2 — LB Clã Uchiha pp.180-192 (+ Susanoo p.193 topo).
// Reproduz antes: bônus Katon +2 dobrado (danoAdicional do poder
// + bonusElementoNatural), custo de visão ausente nos descritores
// Amaterasu/Tsukuyomi/Susanoo (proposta não debitava), absorção do
// Susanoo como dureza comum inventada (livro: dureza zero, absorção
// 2x/3x Espírito), modo Sharingan atribuindo benefícios do Nidan ao
// Sandan, descrições/notas incompletas ou erradas (Resistência
// Sharingan do Tsukuyomi, Paralisar da Hipnose sem custo, etc.).
let ok = 0, total = 0;
const check = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHOU:", nome); };
const auto = await import("./module/automacao.mjs");
const planos = await import("./module/automacao-planos.mjs");
const R = await import("./module/restritos-consequencia.mjs");
const CFG = await import("./module/config.mjs");
const ctx = { nivelUsado: 10, comprado: 10, espirito: 10,
  inteligencia: 16, katon: 8, quantidadeAlvos: 1 };
const uchiha = Object.fromEntries(
  CFG.efeitosDeCla("uchiha").map((e) => [e.id, e]));
const descritor = (id) => auto.DESCRITORES.find(
  (d) => d.snsId === `sns.efeito-restrito.cla-uchiha.${id}`);

// Elemento Natural: Katon (LB pp.180-181): +2 é o bônus do
// elemento (LB p.91), já em danoAdicional do Katon — não soma de
// novo; sem o poder, Sopro 4 tem fórmula própria Esp+2 / ½Esp↑.
check("Katon: bonusElementoNatural não dobra o +2 do elemento",
  CFG.bonusElementoNatural("katon", ["elementoNaturalKaton"]) === 0
  && CFG.poderComumPorId("katon").danoAdicional === 2);
const sopro = CFG.efeitoComumPorId("soproDestrutivo");
check("Sopro Katon Nv4 Esp10 com poder: dano 4+5+2=11, custo 4",
  CFG.previewUsoPoderComum(sopro, { nivelUsado: 4, comprado: 4,
    espirito: 10, poderDonoId: "katon",
    bonusElementoNatural: CFG.bonusElementoNatural("katon",
      ["elementoNaturalKaton"]) }).danoBase === 11);
const soproNat = planos.planoUchiha({ espirito: 9 }).elementoNaturalKaton;
check("Sopro via aptidão sem poder: dano Esp+2=11, custo ceil(9/2)=5",
  soproNat.soproSemPoder.danoBase === 11
  && soproNat.soproSemPoder.custoChakra === 5
  && soproNat.soproSemPoder.nivelEfeito === 4
  && soproNat.evoluiAutomaticamente.join(",") === "7,10"
  && soproNat.naoContaAfinidadeElemental === true
  && soproNat.cloneVerdadeiroPodeUsar === true);
check("Catálogo Elemento Natural: compra do Katon/clone/afinidade",
  /adicionalmente ao outro efeito/.test(uchiha.elementoNaturalKaton.descricao)
  && /Clone Verdadeiro/.test(uchiha.elementoNaturalKaton.descricao)
  && /afinidade elemental/.test(uchiha.elementoNaturalKaton.descricao));

// Sharingan estágios (LB pp.181-183): Nidan = Visão Acelerada/
// Foco/Olhar Hipnótico/Fascinar/Resistir/Mímica; Sandan = Maior/
// Previsão Perfeita/Reverter/Hipnose. Modo não troca os estágios.
const modo = CFG.MODOS.find((m) => m.id === "sharingan");
check("Modo Sharingan: estágios Nidan/Sandan nos donos certos",
  /Nidan: Visão Acelerada/.test(modo.estagios)
  && /Sandan: Visão Acelerada Maior/.test(modo.estagios)
  && !modo.beneficios.some((b) => /Fascinar/.test(b)));
check("Catálogo Nidan: contato visual/camuflagem parcial",
  /camuflagem parcial/.test(uchiha.nidanSharingan.descricao)
  && /Lutar às Cegas/.test(uchiha.nidanSharingan.descricao));
const planoU = planos.planoUchiha({ espirito: 10, inteligencia: 16,
  katon: 8 });
check("Plano Uchiha: ativação parcial 1 chakra cena, Dif 9+LM",
  planoU.sharingan.ativacao.custoChakra === 1
  && planoU.sharingan.esquivaPerceptiva.difAtacante === "9+precisaoLM"
  && planoU.nidan.olharHipnotico.alcanceMetros === 9
  && planoU.nidan.resistirIlusaoOcular === 2
  && planoU.sandan.reverterIlusao.alcanceMaximoMetros === 9
  && planoU.mangekyou.pontosVisao === 10
  && planoU.mangekyou.nivelPoderTecnicas === 10);

// Mímica/Hipnose (LB pp.185-187): números e gates na nota/plano.
const mimica = R.planoBuffRestrito("uchiha", "mimicaSharingan", ctx);
check("Mímica: limite floor(16/4)=4, restrições na nota",
  /limite 4/.test(mimica.nota) && /Hijutsu ou de Clã/.test(mimica.nota)
  && /Novo Elemento/.test(mimica.nota) && /2 pontos de poder/.test(mimica.nota));
const hipnose = R.planoConsequenciaRestrito("uchiha",
  "hipnoseSharingan", ctx);
check("Hipnose: Dif 8+Int=24, subefeitos/gates na nota",
  hipnose.resistencia.dif === 24
  && /Paralisar.*custo.*nível do efeito/.test(hipnose.nota)
  && /Falsa Morte.*1 vez por cena/.test(hipnose.nota)
  && /capanga/.test(hipnose.nota));
check("Catálogo Hipnose: Paralisar custa o nível do efeito",
  /custo de chakra correspondente ao nível do efeito/
    .test(uchiha.hipnoseSharingan.descricao));

// Mangekyou: custo de visão estruturado (LB pp.187-192).
for (const [id, visao] of [["amaterasu", 2], ["tsukuyomi", 2],
    ["susanoo", 2]])
  check(`Descritor ${id}: custo visão ${visao} + proposta debita`,
    descritor(id).custo.visao === visao
    && auto.propostaUso(descritor(id), { nivelUsado: 10 })
      .proposta.custoResolvido.visao === visao
    && CFG.previewUsoEfeitoRestrito(uchiha[id], { comprado: 10 })
      .visao === visao);
check("Kamui/Kagutsuchi: visão nas subações (já correto)",
  descritor("kamui").custo.subCustos.every(
    (s) => typeof s.custoVisao === "number")
  && descritor("kagutsuchi").custo.subCustos[0].custoVisao === 1);

// Amaterasu/Tsukuyomi/Kamui planos (LB pp.187-191).
const ama = R.planoConsequenciaRestrito("uchiha", "amaterasu", ctx);
check("Amaterasu: fixo 2xKaton8=16, tick 4 cumulativo, defesas",
  ama.danoFixo === 16 && ama.tick.danoFixo === 4
  && ama.tick.cumulativo === true
  && /vantagem elemental/.test(ama.nota)
  && /Esquiva só/.test(ama.nota) && /concentração/.test(ama.nota));
const tsu = R.planoConsequenciaRestrito("uchiha", "tsukuyomi", ctx);
check("Tsukuyomi: Dif 11+Int=27, −4 Int, Resistência Sharingan",
  tsu.resistencia.dif === 27 && tsu.permanenteIntDelta === -4
  && /Sandan.*Dif −2.*sem penalidade/.test(tsu.nota)
  && /Mensageiro.*1.*visão/.test(tsu.nota));
check("Catálogo Tsukuyomi: sucesso com Sandan = sem penalidade",
  /não recebe qualquer penalidade/.test(uchiha.tsukuyomi.descricao));
const kamui = R.planoConsequenciaRestrito("uchiha", "kamui", ctx);
check("Kamui ofensivo: fixo Espírito=10, sangrando x5, amputa",
  kamui.danoFixo === 10 && kamui.sangrando === 5
  && /3 acertos/.test(kamui.nota));
check("PlanoKamui expelir: metade p/ cima estruturada (Esp 9→5)",
  auto.planoKamui("expelirObjetos", { compartimentos: 2,
    espirito: 9 }).danoBaseNaoArma === 5
  && auto.planoKamui("expelirObjetos", { compartimentos: 2,
    espirito: 9 }).custoChakra === 2);
check("PlanoKagutsuchi enton: custo do efeito, visão 1",
  auto.planoKagutsuchi("enton", { nivelUsado: 6 }).custoVisao === 1
  && /custo próprio do efeito/.test(
    auto.planoKagutsuchi("enton", { nivelUsado: 6 }).linhas[0]));

// Susanoo (LB pp.192-193): dureza zero, absorção 2xEsp incompleto
// (pool inicial), 3x completo; restaura ≤10 com movimento.
const sus = R.planoBuffRestrito("uchiha", "susanoo", ctx);
check("Susanoo: pool = absorção 2xEsp=20 (não dureza comum)",
  sus.durezaImaginaria === 20
  && /dureza zero/.test(sus.nota) && /3x Espírito/.test(sus.nota)
  && /10 ou menos/.test(sus.nota) && /Imenso/.test(sus.nota)
  && /Forma Perfeita/.test(sus.nota));

// Gasto de visão (LB pp.183-184): limiares já corretos, trava.
check("Pontos de Visão: ofuscado 1/2/3 em 7/4/1, zerar 1ª/2ª",
  CFG.planoGastoVisao({ atual: 10, custo: 3 }).ofuscado === 1
  && CFG.planoGastoVisao({ atual: 10, custo: 6 }).ofuscado === 2
  && CFG.planoGastoVisao({ atual: 10, custo: 9 }).ofuscado === 3
  && CFG.planoGastoVisao({ atual: 2, custo: 2 }).zerou === "primeira"
  && CFG.planoGastoVisao({ atual: 2, custo: 2, zerouAntes: true })
    .cego === true
  && CFG.planoGastoVisao({ atual: 2, custo: 2, eterno: true })
    .restante === 2);

console.log(`\n${ok}/${total} checks`);
if (ok !== total) process.exit(1);
