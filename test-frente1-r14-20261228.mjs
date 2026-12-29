// Frente 1 R14 2026-12-28 — ganchos R13 + vizinhos gate/trava.
// Livro conferido no PDF (LB, offset 0):
// 1. Corpulência (p.151): "pagando 2 pontos de Vitalidade para
//    cada 1 ponto de chakra durante a execução de uma técnica".
//    Executor da queima pronto na R13, mas tile tamanho do HUD
//    não passava pagarComVitalidade/nivelUsadoHud, tile clã não
//    passava pagarComVitalidade e o modo Baika (aba Modos) não
//    recebia o toggle — clique cobrava chakra ignorando a caixa
//    (e o nível da caixa, no tamanho). Tile também desabilitava
//    por chakra mesmo com queima ligada e Vitalidade sobrando.
//    Membros de Ferro (1 chakra, H2 p.67-69) e Montaria (5,
//    H2 p.76-80) são técnicas do mesmo tile e ignoravam opts.
// 2. Byakugan Alcance Progressivo (p.159): Rastrear 9, imóvel
//    concentrado 2 min/20 rodadas, 50 m/Rastrear, "custa chakra
//    igual a metade do nível de Rastrear" — ciclo de alcance
//    gravava sem debitar. Arredondamento geral p.27: para cima
//    (Rastrear 9 -> 5). Kagura Ryoushitsu (p.223) e Apagar
//    Presença (H2) não declaram custo: não consta, não cobra.
// 3. Vizinho: executarComboElementos debita os dois custos e
//    rola (LB p.90-91) sem trava anti-duplo-clique — clique
//    duplo durante a rolagem debitava/rolava 2x. Gate já tinha.
import { readFileSync } from "node:fs";
import * as sensores from "./module/sensores.mjs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1. HUD: fonte única do toggle (estado + caixa) e handlers.
t("helper HUD do toggle queimar calorias (estado ou caixa)",
  hud.includes("_pagarComVitalidadeHud()")
  && trecho(hud, "_pagarComVitalidadeHud() {", "\n  }")
    .includes("queimarCalorias"));
const onTamanho = trecho(hud, "static async #onUsarEfeitoTamanho(",
  "static async #onUsarEfeitoClaHijutsu(");
t("tile tamanho passa pagarComVitalidade + nivelUsadoHud",
  onTamanho.includes("pagarComVitalidade: this._pagarComVitalidadeHud()")
  && onTamanho.includes("nivelUsadoHud: this._nivelUsadoPoderHud()"));
const onCla = trecho(hud, "static async #onUsarEfeitoClaHijutsu(",
  "static async #onDividirCachorro(");
t("tile clã passa pagarComVitalidade (nível já passava)",
  onCla.includes("pagarComVitalidade: this._pagarComVitalidadeHud()")
  && onCla.includes("nivelUsadoHud: this._nivelUsadoPoderHud()"));
const onModo = trecho(hud, "static async #onModo(event, target) {",
  "static async #onJuuinkaBonus(");
t("modo (Baika) recebe pagarComVitalidade ao ativar",
  onModo.includes("pagarComVitalidade: this._pagarComVitalidadeHud()"));
t("item comum usa a mesma fonte do toggle",
  hud.includes("const pagarComVitalidade = this._pagarComVitalidadeHud();"));
// Tile desabilita pelo recurso que vai pagar (queima: Vitalidade
// 2x custo + custo de Vitalidade próprio), nos dois listadores.
t("tile efeito/clã semChakra considera queima (2 Vit/chakra)",
  (hud.match(/semChakra: .*queima/g) ?? []).length >= 2
  || hud.includes("const semSaldoQueima")
  || (hud.match(/vitalidadeAtual < 2 \*/g) ?? []).length >= 3);
// Membros/Montaria do tile tamanho cobram pela queima e o
// rollback devolve o pago real (chakra OU Vitalidade).
const tamanho = trecho(doc, "async usarEfeitoTamanho(",
  "async rollCorrida(");
t("usarEfeitoTamanho passa opts a membros/golem/montaria",
  tamanho.includes("rollMembrosDeFerro(opts)")
  && tamanho.includes("criarMontariaArgila(opts)"));
const membros = trecho(doc, "async _rollMembrosDeFerroInterno(",
  "async criarGolemDePedra(");
t("membros de ferro cobra via helper e devolve pago no erro",
  membros.includes("_cobrarCustoTecnica(1, opts")
  && membros.includes("pago.chakra") && membros.includes("pago.vitalidade"));
const montaria = trecho(doc, "async _criarMontariaArgilaInterno(",
  "/** v2.22.0 — Divisão Animal");
t("montaria cobra 5 via helper e devolve pago no erro",
  montaria.includes("_cobrarCustoTecnica(5, opts")
  && montaria.includes("pago.chakra") && montaria.includes("pago.vitalidade"));

// 2. Progressivo Byakugan: custo puro metade p/ cima, só Rastrear 9+.
t("custo progressivo Byakugan = metade do Rastrear p/ cima",
  typeof sensores.custoProgressivoByakugan === "function"
  && sensores.custoProgressivoByakugan(9) === 5
  && sensores.custoProgressivoByakugan(10) === 5
  && sensores.custoProgressivoByakugan(14) === 7
  && sensores.custoProgressivoByakugan(8) === null);
const ciclo = trecho(doc, "async alternarAlcanceSentido(snsId) {",
  "/** LB p. 176/180");
t("ciclo debita progressivo Byakugan e recusa sem saldo/ativo",
  ciclo.includes("custoProgressivoByakugan")
  && ciclo.includes("gastarChakra")
  && ciclo.includes("progressivo"));
t("progressivo exige Byakugan ativo (não cobra desligado)",
  /progressivo[\s\S]{0,600}ligado/.test(ciclo)
  || /ligado[\s\S]{0,600}progressivo/.test(ciclo));
t("falha ao gravar progressivo devolve chakra e restaura estado",
  ciclo.includes("_devolverRecursoDelta")
  && ciclo.includes("estadoAntes"));
t("ciclo devolve custoChakra e avisa o custo (LB p.159)",
  ciclo.includes("custoChakra") && /LB p\. ?159/.test(ciclo));
// Outros progressivos sem custo no livro seguem grátis.
t("kagura/apagar progressivo sem custo inventado",
  !/kaguraShingan[\s\S]{0,300}gastarChakra/.test(ciclo)
  && ciclo.includes("byakugan"));
// Chip anuncia o custo (dado, padrão maximizado custoSenjutsu).
const lista = sensores.sentidosDoAtor({
  rastrear: 9, espirito: 5,
  posse: { byakugan: true }, modos: { byakugan: { ativo: true } },
  estado: {}, statuses: [] });
const bya = lista.find((s) => s.snsId.endsWith("byakugan"));
t("alcanceModos progressivo traz custoChakra 5 (Rastrear 9)",
  bya?.alcanceModos?.find((m) => m.id === "progressivo")
    ?.custoChakra === 5);

// 3. Combo com trava (gate já existia no interno).
const combo = trecho(doc, "async executarComboElementos(",
  "/** Compat: só valida e posta");
t("executarComboElementos com trava anti-duplo-clique",
  combo.includes('_comTravaAtor("combo-elementos"')
  && combo.includes("_executarComboElementosInterno"));
t("combo interno mantém gate dono/mestre e os dois débitos",
  combo.includes("_motivoGateUso(this)")
  && combo.includes("gastarChakra(v.custoPrincipal)")
  && combo.includes("gastarChakra(v.custoSecundario)"));

// Vizinho: equipar/desequipar/vestir/remover gravam item e
// absorção sem gate (trava já tinham); só clique próprio chama.
for (const [nome, fim] of [
  ["equiparArma", "_equiparArmaInterno"],
  ["desequiparArma", "_desequiparArmaInterno"],
  ["vestirArmadura", "_vestirArmaduraInterno"],
  ["removerArmadura", "_removerArmaduraInterno"]]) {
  const corpo = trecho(doc, `async ${nome}(`, `async ${fim}(`);
  t(`${nome} com gate dono/mestre + trava equipamento`,
    corpo.includes("_motivoGateUso") && corpo.includes('"equipamento"'));
}

console.log(`${ok}/${total}`);
if (ok !== total) process.exit(1);
