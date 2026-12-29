// GAS faltantes 2026-12-27 — teste reproduzindo antes da correção.
// Cada frente: plano puro fecha o número do livro + consumidor em
// produção (grep na fonte). Débito+card/nota/flag sem consumidor
// não conta (critério estrito Ricardo).
import { readFileSync } from "node:fs";
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const cfg = readFileSync(new URL("./module/config.mjs", import.meta.url), "utf8");
const hud = readFileSync(new URL("./module/hud/combat-hud.mjs", import.meta.url), "utf8");
const tplAtaques = readFileSync(new URL("./templates/hud/ataques.hbs", import.meta.url), "utf8");
const G = await import("./module/gas-faltantes.mjs").catch(() => ({}));

// 1 Kongounyoi (GAS p.11-13): afinado reduz dano de arma p/ +2
// (Hijutsu +3/+4), Des pode substituir For no dano, Acuidade vale;
// alongar Hijutsu livre só 1 ataque, teto 10+Vigor, trava até o
// próximo turno; ataque oculto Hijutsu teto For-3; sem Usar Arma.
t("kong afinado comum delta", G.planoAtaqueKongounyoi?.({ afinado: true, danoArmaAfinado: 2, danoArmaNormal: 5, forca: 10, destreza: 10 })?.deltaBase === -3);
t("kong afinado Des maior substitui", G.planoAtaqueKongounyoi?.({ afinado: true, danoArmaAfinado: 3, danoArmaNormal: 5, forca: 8, destreza: 14 })?.deltaBase === (7 + 3) - (4 + 5));
t("kong hijutsu sem usar arma", G.planoAtaqueKongounyoi?.({ versaoHijutsu: true })?.semUsarArma === true);
t("kong oculto teto For-3", G.planoAtaqueKongounyoi?.({ versaoHijutsu: true, forcaMacaco: 16 })?.tetoOculto === 13);
t("kong consumidor preparo", /planoAtaqueKongounyoi/.test(doc));
t("kong alongar livre consome no ataque", /alongarLivreArmado/.test(doc) && /alongarTravado/.test(doc));
t("kong trava limpa no turno", /kong\?\.alongarTravado === true/.test(doc));

// 2 Ferramentas/armas (GAS p.59-68)
t("bomba trovão marcados Vigor Dif18 Surdo10", /Bomba Som de Trovão — Vigor ou Surdo \(Dif 18\)/.test(doc) && /aplicarCondicao\?\.\("surdo", \{ turnos: 10/.test(doc));
t("ocultar +2 prestidigitação consumidor", /rollOcultarArma/.test(doc) && /prestidigitacao/.test(doc));
t("espada longa escolha tipo HUD", /tipoDanoEscolhido/.test(tplAtaques + hud + doc));
t("preparo tipoDanoEfetivo da arma", /tipoDanoEfetivo/.test(doc));
t("acuidade armas GAS por id", /ARMAS_ACUIDADE_GAS|acuidadeGas/.test(cfg + doc));
t("par mediano igual ambidestria", G.danoParMedianoIgual?.({ armaId: "chakram", ambidestria: true, quantidade: 2 }) === 4
  && G.danoParMedianoIgual?.({ armaId: "laminaOculta", ambidestria: true, quantidade: 2 }) === 4);
t("kusarigama par +3 sem manobra", G.danoParMedianoIgual?.({ armaId: "kusarigama", ambidestria: true, quantidade: 1, duasMaos: true }) === 3);
t("florete/cimitarra não atropela", /ARMAS_NAO_ATROPELA_GAS/.test(doc));
t("lâmina oculta não bloqueia", /ARMAS_NAO_BLOQUEIA_GAS/.test(doc));
t("leque fuuton sem selos/dominios", /lequeGigante/.test(doc) && /semSelosLeque|lequeSemSelos/.test(doc + cfg));

// 3 Bijuu (GAS p.99-107)
t("domínio fogo grátis Nv5 aoi", /aoiKaton[\s\S]{0,600}dominioDoFogo|dominioFogoGratisAoi/.test(doc));
t("nekozume crítico aprimorado grátis gate", /nekozume[\s\S]{0,800}criticoAprimorado|criticoGratisNekozume/.test(doc));
t("manto lava bloqueio destrói arma", /mantoLavaAtivo/.test(doc) && /destruirArmaBloqueioManto|manto.*destroi.*arma/i.test(doc));
t("bolha tinta contador cena", /bolhaTintaAlvosCena/.test(doc));
t("bolha sufocante tick", /bolhaSufocanteEstado/.test(doc));
t("força-vapor consumidor dano desarmado", /forcaVaporAtivo/.test(doc));
t("vulcão tremor livre custo debitado no total (decisão 21)", /custoVulcao\(nivel, temTremor\)/.test(doc) && /gastarChakra\(custoVul\.total\)/.test(doc));

// 4 Senjutsu (GAS p.16-21)
t("técnica continuada reset mantém Nv2", /Técnica Continuada \(Senjutsu Nv2/.test(doc) && /splice\(temporarios.indexOf\("modoEremita"\)/.test(doc));
t("pedra dreno eremita kuchiyose", /petrificad|transformadoEmPedra/.test(doc));
t("limite 10min dia estado", /senjutsuMinutosDia/.test(doc));

// 5 Técnica p.35-39
t("kai perfeito parcial/fora turno nota consumidor", /kaiPerfeito[\s\S]{0,400}parcial/.test(doc));
t("mestre criação parâmetros sem metade", /planoCriacaoLivre/.test(doc));
t("domínio mecânico bônus escolha", /bonusDominioMecanico/.test(doc + readFileSync(new URL("./module/automacao.mjs", import.meta.url), "utf8")));

// 6 Raiton Kage Bunshin p.45-46
t("eletrocussão desfazer dano nível", /eletrocut|eletrocussao/.test(doc));
t("eletrocussão executor marcados", /rollEletrocussaoRaiton/.test(doc) && /sofrerDano\(nivel\)/.test(doc));

// 7 Crítico Aprimorado banidas p.25+88-89
t("crítico banidas CC/CD 13+", G.criticoAprimoradoVale?.({ banidas: true, cc: 13, cd: 10, habilidadeId: "cc" }) === true
  && G.criticoAprimoradoVale?.({ banidas: true, cc: 12, cd: 10, habilidadeId: "cc" }) === false);
t("crítico banidas consumidor preparo", /criticoAprimoradoVale/.test(doc));

// 8 Kuchiyose espécies + armas de fogo
t("kuchiyose águia/tubarão manobra sem lutador", /especieManobraSemLutador|aguia[\s\S]{0,300}agarrarAgressivo/i.test(cfg + doc));
t("criar arma fogo Nv6+usar pólvora gate", /armaFogo\) && nivel < 6/.test(cfg) && /temUsarPolvora/.test(cfg));
t("falha pólvora automática gatilhos", /erroCritico\) await this.aplicarFalhaPolvora/.test(doc) && /Arma de fogo usada p\/ Bloquear/.test(doc));
t("especialista fogo x disparo não acumula", /especialista.*disparo|disparo.*especialista/i.test(doc));

// 9 Desastre p.55-56
t("desastre tick marcados", /desastreEstado|desastreVitima/.test(doc));

// 10 descritor fechamento reclassificado nominal
const auto = await import("./module/automacao.mjs");
t("descritor consequência nominal GAS",
  ["ilusaoMusical", "kawarimiPerfeito", "agarrarAgressivo", "imobilizacao"]
    .every((id) => auto.descritorPorSnsId(`sns.aptidao.${id}`)?.fechamento === "consequencia")
  && auto.descritorPorSnsId("sns.aptidao.hengePerfeito")?.fechamento === "debito"
  && auto.validarDescritores().length === 0);

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
