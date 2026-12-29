// Frente 1 R8 2026-12-28 — ganchos R7 + bugs novos.
// Reproduz antes:
// 1. Correnteza: colisaoDeclarada só via opts/macro — HUD/ficha/
//    diálogo de uso não declaram a colisão da cena (LB p.101).
// 2. Nuvem: tick do início do turno do usuário é só nota no
//    acerto; nenhum executor rola Vigor/aplica dano+lento em quem
//    está na área (LB p.100), e o Aplicar não arma o estado no
//    usuário quando os alvos são outros.
// 3. Bakudan: plano usa nível USADO na esfera e no custo de
//    ativação (livro: nível do PODER, LB p.116) e documents
//    duplica a nota corrigida (duas fontes).
// 4. Energizar: desequipar manual (ficha do ator/item/HUD)
//    desmarca equipada direto, sem encerrar; projétil arremessado
//    não termina no fim do turno (LB p.100; GAS p.52).
// 5. Bugs novos: rollFintar confia prontidaoAlvo mesmo com alvo
//    marcado (Dif forjada baixa = Fintado quase automático,
//    LB p.263); sincronizarTecnicas público cria/remove itens
//    sem gate/trava; removerRegioesAreaEfemeras apaga região sem
//    gate; _encerrarEnergizarAoGuardar concorrente (2 armas)
//    perde update e mantém AE com as duas guardadas.
import { readFileSync } from "node:fs";
const LB = await import("./module/lb-resistencia.mjs");
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
const hud = ler("./module/hud/combat-hud.mjs");
const tplHud = ler("./templates/hud/poderes.hbs");
const tplFicha = ler("./templates/actor/poderes.hbs");
const ficha = ler("./module/sheets/actor-sheet.mjs");
const fichaItem = ler("./module/sheets/item-sheet.mjs");
const pt = JSON.parse(ler("./lang/pt-BR.json"));
const en = JSON.parse(ler("./lang/en.json"));
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1. Correnteza declarar colisão (HUD + ficha + diálogo)
t("HUD: contexto marca correnteza e template tem a caixa",
  /correnteza: \(i\.system\?\.efeitoId \?\? ""\) === "correnteza"/.test(hud)
  && /data-correnteza-colisao/.test(tplHud)
  && /jutsu\.correnteza/.test(tplHud));
t("HUD: clique lê a caixa e passa colisaoDeclarada ao usar",
  /data-correnteza-colisao/.test(hud)
  && /colisaoDeclarada/.test(trecho(hud, "static async #onUsarJutsu", "static async #onUsarAptidaoCombate")));
t("ficha: caixa na linha + handler passa colisaoDeclarada",
  /data-correnteza-colisao/.test(tplFicha)
  && /colisaoDeclarada/.test(trecho(ficha, "static async #onUsarItem", "static async #onUsarEfeitoClaHijutsu")));
t("diálogo de uso (Shift): cenaOpcoes colisão p/ Correnteza",
  /cenaOpcoes/.test(trecho(doc, "const escolhido = await abrirDialogoUsoPoder",
    "if (escolhido === null)"))
  && /colisaoDeclarada/.test(trecho(doc, "const escolhido = await abrirDialogoUsoPoder",
    "// Sem custo só com o poder")));
t("lang pt/en da caixa de colisão",
  typeof pt.SHINOBI?.CorrentezaColisao === "string"
  && typeof en.SHINOBI?.CorrentezaColisao === "string");

// 2. Nuvem tick no turno do usuário
const turno = trecho(doc, "async _processarInicioTurnoInterno",
  "async perguntarManutencaoShunjutsu");
t("etapa Nuvem no início do turno do usuário",
  /etapaTurno\("Nuvem"/.test(turno));
t("tick lê plano (dano fixo/lento) e Dif padrão-2 do catálogo",
  /planoResistenciaEfeitoLB\("nuvem"/.test(turno)
  && /difResistenciaEfeito/.test(turno));
t("vítimas só da região efêmera própria da Nuvem; sem região, assistido",
  /areaEfemera/.test(turno) && /_atoresRegiaoArea\("nuvem"\)/.test(turno)
  && /assistido|mesa declara/.test(turno));
t("falha no Vigor = dano fixo + lento; sem permissão não rola",
  /sofrerDano/.test(turno) && /aplicarCondicao\("lento"/.test(turno)
  && /usuarioPodeControlarAtor/.test(turno));
t("subetapa por vítima (retry do turno não cobra 2x)",
  /nuvem-tick-/.test(turno));
t("Aplicar Nuvem arma concentracaoPoder no usuário (origem)",
  /efeitoId === "nuvem"/.test(trecho(doc, "static async _aplicarEfeitoPoderChat",
    "async rolarConfuso"))
  && /origem\._setFlagAptidao\("concentracaoPoder"/.test(
    trecho(doc, "static async _aplicarEfeitoPoderChat", "async rolarConfuso")));

t("Aplicar Nuvem não arma concentração na vítima",
  /planoBuff && f\.efeitoId !== "nuvem"/.test(
    trecho(doc, "static async _aplicarEfeitoPoderChat", "async rolarConfuso")));

t("Nuvem dissipada limpa a concentração (tick não roda sem nuvem)",
  /Nuvem dissipada não ticka/.test(doc));

// 3. Bakudan no plano com nível do poder (fonte única)
const bak = LB.planoFuuinjutsuAvancado("bakudan", 3, { nivelPoder: 7 });
t("Bakudan esfera 2m/nível do poder (14m, não 6m do usado)",
  bak?.esferaM === 14 && /esfera 14m/.test(bak?.nota ?? ""));
t("Bakudan ativação metade do nível do poder p/ cima (4)",
  bak?.custoAtivacao === 4 && /\+ 4/.test(bak?.nota ?? ""));
t("Bakudan dano segue 2/nível usado e Dif 9+2×poder",
  bak?.danoBase === 6 && bak?.difAtivacao === 23);
const bakPar = LB.planoFuuinjutsuAvancado("bakudan", 6, { nivelPoder: 6 });
t("Bakudan nível poder par: esfera 12m, ativação 3",
  bakPar?.esferaM === 12 && bakPar?.custoAtivacao === 3);
t("documents usa pf.nota sem duplicar a nota do Bakudan",
  !/notaFuuin = efeito\.id === "bakudan"/.test(doc)
  && /escaparHtmlChat\(pf\.nota\)/.test(doc));

// 4. Energizar desequipar manual + projétil
t("fonte única desequiparArma encerra Energizar ao guardar",
  /async desequiparArma\(/.test(doc)
  && trecho(doc, "async desequiparArma(", "async equiparArma(")
    .includes("_encerrarEnergizarAoGuardar"));
t("ficha do ator desequipa pela fonte única",
  trecho(ficha, "static async #onEquiparArma", "static async #onVestirArmadura").includes("desequiparArma"));
t("ficha do item desequipa pela fonte única (botão e submit)",
  (fichaItem.match(/desequiparArma/g) ?? []).length >= 2);
t("HUD desequipa pela fonte única",
  trecho(hud, "static async #onEquiparArmaHud", "static async #onAbrirItemHud").includes("desequiparArma"));
t("projétil energizado arremessado marca o AE p/ terminar",
  /projetilArremessado/.test(trecho(doc, "async _consumirProjeteis",
    "Valida as ferramentas")));
t("início do turno seguinte encerra o projétil arremessado",
  /projetilArremessado/.test(trecho(doc, 'etapaTurno("Expirações LB"',
    'etapaTurno("Posturas"')));

// 5. Bugs novos
const fintar = trecho(doc, "async rollFintar(", "_fintaInclusaAtaque");
t("Fintar: alvo marcado manda na Prontidão (opts não forja Dif)",
  /_prontidaoAlvo\(\)/.test(fintar)
  && !/const prontidao = typeof prontidaoAlvo === "number" \? prontidaoAlvo/.test(fintar));
t("Fintar: Prontidão declarada sem alvo presa a faixa sã",
  /Math\.min\(40, Math\.max\(0/.test(fintar));
t("sincronizarTecnicas público com gate+trava, interno p/ chamadores",
  /async sincronizarTecnicas\(/.test(doc)
  && trecho(doc, "async sincronizarTecnicas(", "async migrarPoderes()")
    .includes("_motivoGateUso")
  && trecho(doc, "async sincronizarTecnicas(", "async migrarPoderes()")
    .includes("_comTravaAtor")
  && /_sincronizarTecnicasInterno/.test(doc));
t("removerRegioesAreaEfemeras com gate dono/mestre",
  trecho(doc, "async removerRegioesAreaEfemeras()", "criarRegiaoKumoSoukei")
    .includes("usuarioPodeControlarAtor"));
t("_encerrarEnergizarAoGuardar serializado (2 armas sem lost update)",
  trecho(doc, "async _encerrarEnergizarAoGuardar(", "async soltarArmaDaMao()")
    .includes("serializarPorChave"));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
