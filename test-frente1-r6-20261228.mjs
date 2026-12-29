// Frente 1 R6 2026-12-28 — documents/main (+config chamadores).
// Reproduz antes da correção:
// 1. Bloco GAS (Energizar/Inflamável/Onda/Flutuar) deslocado p/
//    usarCanhaoRestrito: `efeito/actor/nivel/custo` inexistentes lá
//    (ReferenceError em todo Canhão restrito) e ondaMovimento/
//    inflamavelContinuo/notaNinpouGas inexistentes no ShinobiItem.usar
//    (ReferenceError em todo uso de efeito comum).
// 2. alcanceMetaTecnica sem poderId (Doton curto/Raiton longo, R5).
// 3. Inflamável meta: config cobrava 3+1/combustão; livro é
//    3 + chakra da combustão (LB p.108/GAS p.53); documents não
//    passava custoCombustao nem ligava o plano meta.
// 4. Energizar sem flag aposCriarArmaMesmoElemento (ação livre
//    logo após Criar Arma do mesmo elemento, LB p.100/GAS p.52).
// 5. curaIryou em si floor (LB p.120 + divisões p/ cima p.26-27).
// 6. Bakudan/Wana Dif pelo nível usado; livro: nível do poder
//    (LB p.116-117) — documents não passava/corrigia.
// 7. Imergir Nv4 metade do deslocamento (LB p.104): buff expõe
//    deslocamentoFator mas nenhum consumidor em documents lia.
// 8. Cards: botão Desfazer morto quando tipo fora da lista mas com
//    carga acionável (custoPago/transacao); linha "Atacante:" nos
//    cards de fluxo (Ricardo 2026-12-28: só Alvo, speaker é do Foundry).
import { readFileSync } from "node:fs";
const CFG = await import("./module/config.mjs");
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const main = readFileSync(new URL("./module/main.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1. Bloco GAS mora no usar() do item, não no Canhão restrito
const canhao = trecho(doc, "async usarCanhaoRestrito", "async usarEfeitoClaHijutsu");
t("canhão restrito sem variáveis do fluxo de item",
  canhao.length > 0 && !/efeito\?\.id|notaNinpouGas|ondaMovimento|inflamavelContinuo/.test(canhao));
const usarItem = doc.slice(doc.indexOf("class ShinobiItem"));
t("usar() define ondaMovimento/inflamavelContinuo/notaNinpouGas",
  /const ondaMovimento =/.test(usarItem)
  && /const inflamavelContinuo =/.test(usarItem)
  && /let notaNinpouGas =/.test(usarItem)
  && usarItem.indexOf("const ondaMovimento") < usarItem.indexOf("semBeneficioTecnica: ondaMovimento"));

// 2. poderId no alcance da meta
t("alcanceMetaTecnica recebe poderId do dono",
  /alcanceMetaTecnica\(\{[^}]*poderId: poderDonoId/.test(doc));

// 3. Inflamável meta 3 + custo da combustão
const inflamavel = CFG.efeitoComumPorId("inflamavel");
t("custoChakraEfeito inflamável = 3 + custoCombustao informado",
  CFG.custoChakraEfeito(inflamavel, 5, { custoCombustao: 4 }) === 7);
t("custoChakraEfeito inflamável sem contexto = 3 + canhão no nível usado",
  CFG.custoChakraEfeito(inflamavel, 5) === 8);
t("documents passa custoCombustao ao plano meta",
  /planoInflamavelGas\(\{[^}]*custoCombustao/.test(usarItem));

// 4. Energizar após Criar Arma mesmo elemento
t("documents passa aposCriarArmaMesmoElemento ao plano Energizar",
  /planoEnergizarGas\(\{[\s\S]{0,600}aposCriarArmaMesmoElemento/.test(usarItem));
t("rollCriarArma grava a última Criar Arma (poder) p/ o Energizar",
  /ultimaCriarArmaPoder/.test(doc));

// 5. Cura Iryou em si p/ cima: taxa 7 (Nv3+Medicina8/2) -> 4, não 3
t("curaIryou em si arredonda p/ cima",
  CFG.curaIryou(3, 8, { emSiMesmo: true }) === 4
  && CFG.curaIryou(3, 8) === 7
  && CFG.curaIryou(4, 8, { emSiMesmo: true }) === 8);

// 6. Bakudan/Wana Dif pelo nível do poder no card do usar()
// R7: Dif vem do plano com nivelPoder (fonte única); nota da
// Wana não duplica mais aqui. R8: idem Bakudan (esfera/ativação
// no plano) — documents só posta pf.nota.
t("documents corrige Dif Bakudan/Wana pelo nível do poder",
  /nivelPoder: nivelPoderFuuin/.test(usarItem)
  && /escaparHtmlChat\(pf\.nota\)/.test(usarItem));

// 7. Imergir: deslocamento efetivo lê o fator do buff
// R7: fator migrou p/ o derivado em data/actor (gancho R6);
// deslocamentoEfetivo não halva de novo.
t("deslocamentoEfetivo existe (fator no derivado, R7)",
  /deslocamentoEfetivo\(\)/.test(doc));
t("Corrida/Deslocamento/Recuar usam deslocamentoEfetivo",
  (doc.match(/this\.deslocamentoEfetivo\(\)/g) ?? []).length >= 3);

// 8. Cards main/documents
t("main liga Desfazer por carga acionável, não só lista de tipos",
  /flags\.custoPago \|\| flags\.transacao/.test(main));
t("nenhum card especifica Atacante (só Alvo)",
  !doc.includes("Atacante: <strong>"));
t("cartão genérico segue sem Ator e com Alvo",
  !CFG.cartaoAcaoHtml({ acao: "X", alvos: ["Y"] }).includes("Ator")
  && CFG.cartaoAcaoHtml({ acao: "X", alvos: ["Y"] }).includes("Alvo"));

console.log(`frente1-r6: ${ok}/${total}`);
if (ok !== total) process.exit(1);
