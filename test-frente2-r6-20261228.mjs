// Loop R6 Frente 2 (livros) — ganchos R5 de catálogo/plano +
// bloco Shakuton (H2 p.120-123). Teste reproduzindo antes da
// correção; livros: LB 4.1.b, H2 2026.
import { planoResistenciaEfeitoLB, planoFuuinjutsuAvancado }
  from "./module/lb-resistencia.mjs";
import * as LB2 from "./module/lb-onda2.mjs";
import { planoConsequenciaRestrito }
  from "./module/restritos-consequencia.mjs";
import { EFEITOS_HIJUTSU } from "./module/efeitos-hijutsu.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

// --- Resistência→condição (LB pp.93-102,110) ---
// Restringente Nv6: impedido, não lento (LB p.97); Voo imune;
// libertar livre Escapar OU Força (LB p.97).
const rest6 = planoResistenciaEfeitoLB("restringente", 6);
t("restringente Nv6 impedido", rest6?.condicoes[0]?.id === "impedido");
t("restringente Nv2 lento",
  planoResistenciaEfeitoLB("restringente", 2)?.condicoes[0]?.id === "lento");
t("restringente imune Voo + libertação Escapar/Força livre",
  rest6?.imuneVoo === true
  && rest6?.libertacao?.acao === "livre"
  && rest6?.libertacao?.testes?.includes("escapar")
  && rest6?.libertacao?.testes?.includes("forca"));
// Nuvem Nv10: dano fixo dobrado + dureza+3 (LB p.100); teste no
// início do turno do usuário, usuário imune (LB p.100).
const nuv10 = planoResistenciaEfeitoLB("nuvem", 10);
t("nuvem Nv10 danoFixo dobrado 20", nuv10?.danoFixo === 20);
t("nuvem Nv4 danoFixo 4",
  planoResistenciaEfeitoLB("nuvem", 4)?.danoFixo === 4);
t("nuvem Nv10 durezaBonus 3 + momento/usuário imune",
  nuv10?.durezaBonus === 3
  && nuv10?.momento === "inicioTurnoUsuario"
  && nuv10?.usuarioImune === true);
// Coluna Nv10 Prontidão / Sopro Nv7 Acrobacia: Dif padrão pela
// regra geral "use a dif padrão sempre que a vítima precisa
// realizar um teste de resistência" (LB p.93) — não é não-consta.
const col10 = planoResistenciaEfeitoLB("coluna", 10);
t("coluna Nv10 exige Prontidão Dif padrão",
  col10?.exigeTesteResistencia === true
  && col10?.resistenciaTeste === "prontidao"
  && col10?.resistenciaDif === "padrao");
const sop7 = planoResistenciaEfeitoLB("soproDestrutivo", 7);
t("sopro Nv7 Acrobacia Dif padrão + acelerado automático",
  sop7?.resistenciaDif === "padrao"
  && sop7?.aceleradoSucessoAutomatico === true);
// Correnteza Nv8: atordoado só com colisão; +1 concussão (LB p.101).
const cor8 = planoResistenciaEfeitoLB("correnteza", 8);
t("correnteza Nv8 exigeColisao + concussão 1",
  cor8?.exigeColisao === true && cor8?.danoConcussaoColisao === 1);
// Descarga: atordoado só se causar dano (LB p.110).
t("descarga exigeDano",
  planoResistenciaEfeitoLB("descarga", 6)?.exigeDano === true);
// Algemar Nv10: até 3 alvos, 2× = indefeso (LB p.102).
const alg10 = planoResistenciaEfeitoLB("algemar", 10);
t("algemar Nv10 alvosMax 3 + indefeso 2×",
  alg10?.alvosMax === 3
  && alg10?.indefesoAposDuasAplicacoes === true);
t("algemar Nv6 alvosMax 1",
  planoResistenciaEfeitoLB("algemar", 6)?.alvosMax === 1);

// --- Bakudan/Wana Dif pelo nível do PODER (LB pp.116-117) ---
const bak = planoFuuinjutsuAvancado("bakudan", 3, { nivelPoder: 7 });
t("bakudan Dif ativação 9+2×nível poder (23), não usado (15)",
  bak?.difAtivacao === 23 && /Dif 23/.test(bak?.nota ?? ""));
const wana = planoFuuinjutsuAvancado("ninjutsuNoWana", 3, { nivelPoder: 7 });
t("wana Dif notar 7+2×nível poder (21), não usado (13)",
  wana?.difNotar === 21 && /Dif 21/.test(wana?.nota ?? ""));
t("bakudan sem nivelPoder cai no usado (compat)",
  planoFuuinjutsuAvancado("bakudan", 6)?.difAtivacao === 21);

// --- Disponibilidade por elemento (LB pp.95,97,100,102,105,108-109,112) ---
const disp = LB2.efeitoComumDisponivelParaPoder;
t("disponibilidade: função existe", typeof disp === "function");
if (typeof disp === "function") {
  for (const id of ["criarArma", "restringente", "algemar"]) {
    t(`${id} só Ninpou/Doton/Suiton`,
      disp(id, "ninpou") === true && disp(id, "doton") === true
      && disp(id, "suiton") === true && disp(id, "fuuton") === false
      && disp(id, "katon") === false && disp(id, "raiton") === false);
  }
  for (const id of ["barreira", "nuvem"]) {
    t(`${id} Ninpou/Doton/Fuuton/Suiton, não Katon/Raiton`,
      disp(id, "fuuton") === true && disp(id, "katon") === false
      && disp(id, "raiton") === false);
  }
  t("meteoros Katon+Raiton, não Ninpou",
    disp("meteoros", "katon") === true
    && disp("meteoros", "raiton") === true
    && disp("meteoros", "ninpou") === false);
  t("venenoso Fuuton+Suiton, não Ninpou/Katon",
    disp("venenoso", "fuuton") === true
    && disp("venenoso", "suiton") === true
    && disp("venenoso", "ninpou") === false
    && disp("venenoso", "katon") === false);
  t("efeito fora da tabela = null (catálogo decide)",
    disp("canhao", "katon") === null);
  t("tabela exportada p/ config consumir",
    Array.isArray(LB2.DISPONIBILIDADE_EFEITOS_COMUNS_LB?.criarArma));
}

// --- Tamanho comum por elemento (LB pp.94,105,107,109,111) ---
const tam = LB2.tamanhoComumPoderLB;
t("tamanho: função existe", typeof tam === "function");
if (typeof tam === "function") {
  t("katon 2m/Esp (Esp10=20)", tam(10, "katon") === 20);
  t("raiton 0,5m/Esp cima (Esp9=5, Esp10=5)",
    tam(9, "raiton") === 5 && tam(10, "raiton") === 5);
  t("ninpou/doton/fuuton/suiton 1m/Esp",
    tam(10, "ninpou") === 10 && tam(10, "doton") === 10
    && tam(10, "fuuton") === 10 && tam(10, "suiton") === 10);
  t("sem poderId = padrão Ninpou (compat)", tam(10) === 10);
  t("kujaku 2m/Esp (H2 p.15)", tam(10, "kujakuMyoho") === 20);
}

// --- Bloco Shakuton (H2 pp.120-123) ---
const shak = EFEITOS_HIJUTSU.shakuton ?? [];
const kaj = shak.find((e) => e.id === "kajousatsu");
const mum = shak.find((e) => e.id === "mumificar");
t("kajousatsu catálogo Nv3/Completa (H2 p.122)",
  kaj?.nivel === 3 && kaj?.acao === "Completa");
t("mumificar catálogo aptidão (H2 p.120-121)", mum?.acao === "Aptidão");
// Plano: dano comum +2 dano adicional Shakuton ("Todo Efeito
// Shakuton recebe +2", H2 p.121); Nv6/Esp10: 6+5+2=13.
const planoKaj = planoConsequenciaRestrito("shakuton", "kajousatsu",
  { nivelUsado: 6, espirito: 10 });
t("kajousatsu danoBase com +2 Shakuton (13)", planoKaj?.danoBase === 13);
t("kajousatsu custo = nível usado + duração máx Nv6=5",
  planoKaj?.custoChakra === 6 && planoKaj?.duracaoMaxTurnos === 5);
t("kajousatsu esferas Nv6 = metade nível usado (3)",
  planoKaj?.esferas === 3);
const planoKaj9 = planoConsequenciaRestrito("shakuton", "kajousatsu",
  { nivelUsado: 9, espirito: 10 });
t("kajousatsu Nv9 duração máx 6 + sustentada",
  planoKaj9?.duracaoMaxTurnos === 6
  && planoKaj9?.duracaoTipo === "sustentada");
const planoKaj3 = planoConsequenciaRestrito("shakuton", "kajousatsu",
  { nivelUsado: 3, espirito: 10 });
t("kajousatsu Nv3 duração máx 4, 1 esfera, dano 3+5+2=10",
  planoKaj3?.duracaoMaxTurnos === 4 && planoKaj3?.esferas === 1
  && planoKaj3?.danoBase === 10);

console.log(`frente2-r6: ${ok}/${total}`);
if (ok !== total) process.exit(1);
