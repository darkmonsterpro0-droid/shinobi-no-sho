// Frente 1 R13 2026-12-28 — ganchos R12 (Akimichi/Aburame).
// Livro conferido no PDF (LB, offset 0):
// 1. Bunbun Baika Nv3 (pp.152-153) sem custo próprio no texto;
//    regra geral p.86: custo = nível usado (descrição pode dizer
//    outro/sem custo — Bunbun não diz). Executor dedicado cobrava
//    0, tile/prévia mostravam nível usado, caminho genérico da
//    ficha cobrava nível usado sem ativar o modo (Nikudan/Choudan
//    idem: genérico cobrava errado, sem rolagem/gates dedicados).
// 2. Corpulência (pp.150-151): queimar 2 Vit -> 1 chakra durante
//    técnica; sem benefícios de Acelerado. Queima só existia no
//    poder comum (item.usar); restrito/tamanho/Baika ignoravam o
//    toggle e o derivado dava Acelerado cheio ao corpulento.
// 3. Kidaichuu x Rinkaichuu (p.142, repetido pp.145/147): compra
//    avisa (R12), uso não recusava — legado com os dois aplicava
//    as duas passivas.
// 4. Baika roliço: Nv1 "aumenta um pouco seu tamanho, ficando
//    roliço" (p.152); Choudan veda "com o aumento de tamanho do
//    Baika" (p.153) e Modo Chou substitui Agi "caso não esteja
//    sob efeito do aumento de tamanho" (p.154) — sem qualificador
//    de categoria (Nv4-6 dizem "subindo para a categoria").
//    Livro fecha: roliço conta; código já fazia (assert trava).
// Vizinho: dividirCachorroQuimera sem gate dono/mestre criava
// atores da quimera alheia via macro.
import { readFileSync } from "node:fs";
import { previewUsoEfeitoRestrito, formulaCustoEfeitoRestrito }
  from "./module/config.mjs";
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import { avisosGateAburame } from "./module/gate-aburame-ficha.mjs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
const ator = ler("./module/data/actor.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1. Fórmula/prévia já fecham nível usado (mín. 3, teto comprado)
const bunbun = EFEITOS_CLA.akimichi.find((e) => e.id === "bunbunBaika");
t("bunbun fórmula nível usado (LB p.86)",
  formulaCustoEfeitoRestrito(bunbun) === "nivelUsado");
t("bunbun prévia Nv3 usado/comprado 10 cobra 3",
  previewUsoEfeitoRestrito(bunbun, { nivelUsado: 3, comprado: 10 })
    .chakra === 3);
t("bunbun prévia sem nível usado cobra comprado (10)",
  previewUsoEfeitoRestrito(bunbun, { comprado: 10 }).chakra === 10);

// Executor dedicado cobra nível usado (clamp 3..comprado), com
// rollback se gravar o modo falhar, e devolve custo/nível.
const bun = trecho(doc, "async ativarBunbunBaika(",
  "async rollNikudanSensha(");
t("ativarBunbunBaika recebe opts e cobra nível usado",
  bun.includes("ativarBunbunBaika(opts")
  && bun.includes("_cobrarCustoTecnica")
  && /resolverNivelUsadoHud|nivelUsadoValido/.test(bun));
t("bunbun sem saldo recusa nomeando custo (não ativa grátis)",
  /Sem chakra|Vitalidade insuficiente/.test(bun)
  && bun.includes("pago.ok"));
t("bunbun gravar falhou devolve o pagamento",
  bun.includes("_devolverRecursoDelta")
  && bun.includes("pago.chakra") && bun.includes("pago.vitalidade"));
t("bunbun não diz mais 'sem custo de chakra'",
  !bun.includes("sem custo de chakra (o livro não declara custo)"));

// Um dono de débito: genérico despacha p/ dedicado (ficha/HUD/
// item materializado), tamanho passa opts (nível/queima).
const generico = trecho(doc, "async _usarEfeitoClaHijutsuInterno(",
  "async usarEfeitoPk(");
t("genérico despacha bunbun/nikudan/choudan p/ dedicado",
  generico.includes('efeitoId === "bunbunBaika"')
  && generico.includes("ativarBunbunBaika(opts)")
  && generico.includes('efeitoId === "nikudanSensha"')
  && generico.includes("rollNikudanSensha(opts)")
  && generico.includes('efeitoId === "choudanBakugeki"')
  && generico.includes("rollChoudanBakugeki(opts)"));
const tamanho = trecho(doc, "async usarEfeitoTamanho(",
  "async rollCorrida(");
t("usarEfeitoTamanho passa opts aos dedicados",
  tamanho.includes("usarEfeitoTamanho(efeitoId, opts")
  && tamanho.includes("ativarBunbunBaika(opts)")
  && tamanho.includes("rollNikudanSensha(opts)")
  && tamanho.includes("rollChoudanBakugeki(opts)"));

// 2. Helper único da queima: 2 Vit por 1 chakra, só Corpulência,
// variantes fila/interno (ativarModo já segura a fila de recurso).
const helper = trecho(doc, "async _cobrarCustoTecnica(",
  "async gastarRecursoEspecial(");
t("helper queima 2 Vit por 1 chakra só com Corpulência",
  helper.includes("pagarComVitalidade === true")
  && helper.includes("temCorpulencia()")
  && helper.includes("2 * n"));
t("helper usa interno dentro da fila e público fora dela",
  helper.includes("_pagarVitalidadeInterno")
  && helper.includes("_gastarChakraInterno")
  && helper.includes("pagarVitalidade(")
  && helper.includes("gastarChakra("));
// Nikudan/Choudan/Baika/restrito genérico cobram pela queima e
// o rollback devolve o que foi pago (chakra OU Vitalidade).
const nik = trecho(doc, "async _rollNikudanSenshaInterno(",
  "async rollChoudanBakugeki(");
const cho = trecho(doc, "async _rollChoudanBakugekiInterno(",
  "async rollMembrosDeFerro(");
t("nikudan cobra via helper e devolve pago no erro",
  nik.includes("_cobrarCustoTecnica(custo, opts")
  && nik.includes("pago.chakra") && nik.includes("pago.vitalidade"));
t("choudan cobra via helper e devolve pago no erro",
  cho.includes("_cobrarCustoTecnica(3, opts")
  && cho.includes("pago.chakra") && cho.includes("pago.vitalidade"));
const baika = trecho(doc, 'if (id === "baika") {',
  'if (id === "monstroDeAgua")');
t("modo Baika cobra via helper interno (fila já segurada)",
  baika.includes("_cobrarCustoTecnica(custo, opts, { interno: true })"));
t("restrito genérico paga custo pela queima e registra no card",
  generico.includes("_cobrarCustoTecnica(custo, opts")
  && generico.includes("custoVitalidadeQueima")
  && generico.includes("queimar calorias"));
// Acelerado negado ao corpulento no derivado (deslocamento dobra,
// iniciativa, Velocista +10) sem apagar bônus de Agi do portão.
t("derivado nega benefício de Acelerado ao corpulento",
  ator.includes("aceleradoBeneficio")
  && /aceleradoBeneficio = !corpulencia/.test(ator));
t("iniciativa sem bônus Acelerado p/ corpulento",
  /bonusIniciativaAcelerado = corpulencia \? 0/.test(ator));

// 3. Recusa no uso Kidaichuu+Rinkaichuu (legado preservado).
const tal = (id) => ({ type: "talento", system: { aptidaoId: id } });
t("gate compra segue avisando os dois (fonte da posse)",
  avisosGateAburame([tal("kidaichuu"), tal("rinkaichuu")], 12)
    .some((a) => a.chave.endsWith("NotifAburameKidaichuuRinkaichuu")));
t("executor recusa uso dos incompatíveis citando LB p.142",
  doc.includes("_motivoUsoKidaichuuRinkaichuu")
  && doc.includes("avisosGateAburame")
  && /Kidaichuu e Rinkaichuu.*LB p\. ?142/.test(doc));
t("recusa vale no usar genérico e no Aplicar (card antigo)",
  generico.includes("_motivoUsoKidaichuuRinkaichuu(efeitoId")
  && trecho(doc, "async _aplicarEfeitoPoderChat(msg)",
    "static async aplicarDanoChat")
    .includes("_motivoUsoKidaichuuRinkaichuu(f.efeitoId"));

// 4. Roliço conta como aumento (livro fecha; trava regressão).
t("choudan bloqueia qualquer Baika ativo <Nv7 (roliço incluso)",
  cho.includes("baikaAtivo && nivel < 7")
  && !cho.includes("tamanhoId"));
t("modo Chou só substitui Agi sem Baika ativo (roliço incluso)",
  ator.includes("(modoChouAtivo && !baikaAtivo)"));

// Vizinho: quimera só divide pelo dono/mestre.
const qui = trecho(doc, "async dividirCachorroQuimera()",
  "async usarEfeitoTamanho(");
t("dividirCachorroQuimera com gate dono/mestre",
  qui.includes("_motivoGateUso"));

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
