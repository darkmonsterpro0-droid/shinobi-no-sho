// Loop R21 Frente 2 (livros) — LB Kagura Shingan pp.222-224 +
// Kuchiyose pp.224-232 (Magen p.233 fica p/ o próximo bloco).
// GAS revisa Macaco (pp.10-13) e listas de aptidões das
// espécies (pp.46-48); Kagura sem revisão no GAS/H1/H2.
// Teste reproduzindo antes da correção.
import * as lb from "./module/lb-onda2.mjs";
import { EFEITOS_CLA } from "./module/efeitos-hijutsu.mjs";
import { ESPECIES_KUCHIYOSE } from "./module/config.mjs";
import { planoTecnicasEspecie } from "./module/automacao.mjs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };
const esp = (id) => ESPECIES_KUCHIYOSE.find((e) => e.id === id);
const tec = (espId, id, ctx = {}) =>
  planoTecnicasEspecie(espId, ctx)?.tecnicas
    .find((x) => x.id === id);

// Kagura no catálogo do clã: descrição/fonte do livro, não
// "remete à p.213 sem regras" (LB pp.222-224).
const kag = (EFEITOS_CLA.uzumaki ?? [])
  .find((e) => e.id === "kaguraShingan");
t("kagura descricao/fonte LB pp.222-224",
  /Rastrear 1/.test(kag?.descricao ?? "")
  && /20m \+ ?4m/.test(kag?.descricao ?? "")
  && kag?.custoChakra === null
  && /222/.test(kag?.fonte ?? ""));
// Ryoushitsu tem entrada própria (antes: sem catálogo, posse
// só por nome manual) — pré-req Kagura + Rastrear 6.
const ryo = (EFEITOS_CLA.uzumaki ?? [])
  .find((e) => e.id === "ryoushitsuKaguraShingan");
t("ryoushitsu no catalogo (LB pp.223-224)",
  /Rastrear 6/.test(ryo?.descricao ?? "")
  && /100m/.test(ryo?.descricao ?? "")
  && /9 \+/.test(ryo?.descricao ?? "")
  && ryo?.custoChakra === null);
// Plano puro Kagura: gates e números fechados pelo livro;
// custo não consta = null, nunca inventado.
const k1 = lb.planoKaguraShinganLB?.({ rastrear: 6,
  ryoushitsu: true, difGenjutsu: 15 });
t("plano kagura ryoushitsu alcances/dif",
  k1?.ok === true && k1.alcancePadraoM === 88
  && k1.alcancePassivoM === 44 && k1.alcanceEstendidoM === 176
  && k1.alcanceProgressivoM === 600
  && k1.difSupressaoChakra === 15
  && k1.difIdentificarProprioGenjutsu === 13
  && k1.custoChakra === null && k1.semAtaqueSurpresa === true);
t("plano kagura gates rastrear 1/4/6",
  lb.planoKaguraShinganLB?.({ rastrear: 0 })?.ok === false
  && lb.planoKaguraShinganLB?.({ rastrear: 3 })
    ?.alcanceEstendidoM === null
  && lb.planoKaguraShinganLB?.({ rastrear: 5,
    ryoushitsu: true })?.ok === false);
t("plano kagura ninja de suporte so sem outro restrito",
  lb.planoKaguraShinganLB?.({ rastrear: 6, ryoushitsu: true })
    ?.ninjaSuporte?.length === 3
  && lb.planoKaguraShinganLB?.({ rastrear: 6, ryoushitsu: true,
    outroRestrito: true })?.ninjaSuporte === null);
// Fontes das espécies LB (página real do bloco pp.227-229).
t("fontes especies LB pp.227-229",
  /^LB pp?\. 227/.test(esp("aguia")?.fonte ?? "")
  && /^LB pp?\. 227/.test(esp("cao")?.fonte ?? "")
  && /^LB pp?\. 228/.test(esp("cobra")?.fonte ?? "")
  && /^LB pp?\. 228/.test(esp("lesma")?.fonte ?? "")
  && /^LB p\. 229/.test(esp("macaco")?.fonte ?? "")
  && /^LB p\. 229/.test(esp("sapo")?.fonte ?? ""));
// Ficha da criatura (LB pp.226-227): PP, aptidões gratuitas,
// poder único + efeitos elementais permitidos, NC<4 regime.
const f = lb.planoFichaInvocacaoLB?.({ nc: 9 });
t("plano ficha invocacao NC9",
  f?.pontosPoder === 4 && f.aptidoesGratuitas === 3
  && f.poderesMax === 1
  && JSON.stringify(f.efeitosElementaisPermitidos) ===
    JSON.stringify(["canhao", "orbe", "flechas", "coluna",
      "soproDestrutivo", "raio", "missil", "ricochete"]));
const f3 = lb.planoFichaInvocacaoLB?.({ nc: 3 });
t("plano ficha NC<4 sem pontos/aptidoes/dano",
  f3?.pontosPoder === 1 && f3.aptidoesGratuitas === 0
  && f3.precisoesZero === true && f3.danoAtaque === 0);
// Técnicas especiais estruturadas (LB pp.227-232).
const ts = tec("cao", "kuchiyoseDotonTsuigaNoJutsu");
t("tsuiga pre-reqs/marca/solo/8 caes",
  ts?.consequencia?.preRequisitos?.kuchiyoseCaes === 6
  && ts?.consequencia?.preRequisitos?.imergirDoton === 4
  && ts?.consequencia?.caesInvocados === 8
  && ts?.consequencia?.exigeAlvoSobreSolo === true
  && ts?.custoChakra === 10);
const ka = tec("lesma", "katsuyuDaibunretsu",
  { nc: 14, tamanho: "enorme" });
t("katsuyu tamanho grande+/mini/reuniao",
  ka?.consequencia?.tamanhoMinimo === "grande"
  && ka?.consequencia?.miniLesmasMax === 24
  && ka?.consequencia?.miniSemAcaoPadrao === true
  && ka?.consequencia?.reunirCustoChakra === 0
  && ka?.custoChakra === 6);
const by = tec("lesma", "byakugouNoIn");
t("byakugou pre-reqs/taxas reserva",
  by?.consequencia?.preRequisitos?.kuchiyoseRestritoLesmas === 6
  && by?.consequencia?.preRequisitos?.iryouNinjutsu === 8
  && by?.consequencia?.preRequisitos?.fuuinjutsu === 5
  && by?.consequencia?.sozouSaiseiVitPorChakraReserva === 3
  && by?.consequencia?.byakugouJutsuVitPorChakraReserva === 2
  && by?.custoChakra === null);
const ba = tec("aguia", "baterDeAsas", { forca: 8 });
t("bater de asas area/kinobori/caido",
  ba?.consequencia?.areaMetros === 16
  && ba?.consequencia?.dano === 0
  && ba?.consequencia?.kinoboriComoReacao === true);
const ac = tec("lesma", "acido", { espirito: 11 });
t("acido sopro nv4 dano=espirito medio+",
  ac?.consequencia?.efeito === "soproDestrutivo"
  && ac?.consequencia?.nivelEfeito === 4
  && ac?.consequencia?.danoBase === 11
  && ac?.consequencia?.tamanhoMinimo === "medio");
console.log(`frente2-r21: ${ok}/${total}`);
if (ok !== total) process.exit(1);
