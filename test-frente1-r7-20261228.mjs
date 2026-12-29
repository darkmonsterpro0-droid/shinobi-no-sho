// Frente 1 R7 2026-12-28 — ganchos R6 (config/automacao/
// automacao-planos/documents/data-actor). Reproduz antes:
// 1. config sem `disponivel` nos 7 efeitos (= todos os poderes) e
//    Shakuton sem nuvem/meteoros (H2 p.122; LB pp.95-111, tabela
//    DISPONIBILIDADE_EFEITOS_COMUNS_LB da R6 Frente2).
// 2. descritorAreaEfeito usa Espírito cru: Katon anuncia metade e
//    Raiton o dobro do tamanho comum do livro (LB pp.107,109);
//    documents não passa poderId.
// 3. Fluxo resistência: Coluna Nv10 aplica debilitado sem
//    Prontidão; Correnteza atordoa sem colisão e Nv<8 nem rola
//    empurrão; Descarga atordoa sem dano; Nuvem rola/aplica no
//    acerto (livro: início do turno do usuário, usuário imune);
//    Restringente rola Força prévia (livro: condição automática,
//    libertação livre Escapar/Força, Voo imune); Algemar sem teto
//    3 nem indefeso na 2ª aplicação; Onda Explosiva rola Vigor
//    2× (planoLB + GAS) e pode aplicar caído 2×; Projetar usa
//    Espírito cru como tamanho comum.
// 4. Fuuinjutsu: documents não passa nivelPoder ao plano e
//    duplica a nota da Wana (LB pp.116-117).
// 5. planoKujakuSaimin Dif fracionária com Int ímpar (LB p.27:
//    divisões p/ cima).
// 6. data/actor não lê deslocamentoFator do buff (Imergir Nv4,
//    LB p.104): ficha/HUD mostram o dobro do clique; e
//    deslocamentoEfetivo não pode halvar de novo depois.
// 7. Energizar termina ao guardar (LB p.100/GAS p.52) sem
//    consumidor: AE não registra a(s) arma(s).
import { readFileSync } from "node:fs";
const CFG = await import("./module/config.mjs");
const AUT = await import("./module/automacao.mjs");
const PLANOS = await import("./module/automacao-planos.mjs");
const LB2 = await import("./module/lb-onda2.mjs");
const doc = readFileSync(new URL("./module/documents.mjs", import.meta.url), "utf8");
const actorData = readFileSync(new URL("./module/data/actor.mjs", import.meta.url), "utf8");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1. disponivel dos 7 = tabela LB (fonte única conferida)
for (const [id, lista] of Object.entries(LB2.DISPONIBILIDADE_EFEITOS_COMUNS_LB)) {
  const e = CFG.efeitoComumPorId(id);
  t(`disponivel ${id} = tabela LB`,
    JSON.stringify(e?.disponivel) === JSON.stringify([...lista]));
}
const esc = (p) => CFG.efeitosEscolhiveisPoderComum(p).map((e) => e.id);
t("Katon sem criarArma/restringente/algemar/barreira/nuvem, com meteoros",
  !["criarArma", "restringente", "algemar", "barreira", "nuvem"]
    .some((id) => esc("katon").includes(id)) && esc("katon").includes("meteoros"));
t("Raiton escolhe Meteoros, não Criar Arma",
  esc("raiton").includes("meteoros") && !esc("raiton").includes("criarArma"));
t("Suiton escolhe Venenoso e os 5 de Ninpou/Doton/Suiton",
  ["venenoso", "criarArma", "restringente", "algemar", "barreira", "nuvem"]
    .every((id) => esc("suiton").includes(id)));
t("Fuuton: barreira/nuvem/venenoso sim, algemar/criarArma não",
  ["barreira", "nuvem", "venenoso"].every((id) => esc("fuuton").includes(id))
  && !esc("fuuton").includes("algemar") && !esc("fuuton").includes("criarArma"));
t("Ninpou/Doton com os 5, sem meteoros/venenoso",
  ["ninpou", "doton"].every((p) =>
    ["criarArma", "restringente", "algemar", "barreira", "nuvem"]
      .every((id) => esc(p).includes(id))
    && !esc(p).includes("meteoros") && !esc(p).includes("venenoso")));
const shakuton = CFG.efeitosDeHijutsu("shakuton").map((e) => e.id);
t("Shakuton escolhe nuvem e meteoros (H2 p.122)",
  shakuton.includes("nuvem") && shakuton.includes("meteoros"));
// Decisão 2 Ricardo 2026-12-28: herança = lista do Ninpou,
// inclusive efeito também de outro elemento; sem Ninpou fora.
t("universal = lista Ninpou, sem Inflamável/Meteoros/Venenoso",
  ["criarArma", "restringente", "barreira", "nuvem", "algemar", "lanca", "correnteza"]
    .every((id) => CFG.efeitosNinpouUniversal().some((e) => e.id === id))
  && !["inflamavel", "meteoros", "venenoso"]
    .some((id) => CFG.efeitosNinpouUniversal().some((e) => e.id === id)));

// 2. descritorArea pelo tamanho comum do poder
const area = (id, o) => AUT.descritorAreaEfeito(id, o)?.tamanho;
t("Katon Nuvem Esp10 = dobro de 20 = 40m",
  area("nuvem", { espirito: 10, poderId: "katon" }) === 40);
t("Katon Coluna Esp10 = 20m", area("coluna", { espirito: 10, poderId: "katon" }) === 20);
t("Raiton Coluna Esp9 = 5m (0,5/Esp p/ cima)",
  area("coluna", { espirito: 9, poderId: "raiton" }) === 5);
t("Raiton Onda Esp10 = dobro de 5 = 10m",
  area("ondaExplosiva", { espirito: 10, poderId: "raiton" }) === 10);
t("sem poderId = padrão Ninpou (compat)",
  area("nuvem", { espirito: 10 }) === 20 && area("coluna", { espirito: 10 }) === 10);
t("Tremor Nv4 Katon Esp10 = tamanho comum 20 (fixo2 vira comum)",
  area("tremor", { espirito: 10, poderId: "katon", nivelUsado: 4 }) === 20);
t("Tremor abaixo do Nv4 segue 2m fixos",
  area("tremor", { espirito: 10, poderId: "katon", nivelUsado: 3 }) === 2);
t("Meteoros segue 5m fixos por esfera",
  area("meteoros", { espirito: 10, poderId: "katon" }) === 5);
t("Desastre Katon Esp10 = triplo de 20 = 60m",
  area("desastre", { espirito: 10, poderId: "katon" }) === 60);
t("documents passa poderId aos dois descritores + região",
  (doc.match(/descritorAreaEfeito\([\s\S]{0,220}?poderId/g) ?? []).length >= 2
  && /criarRegiaoAreaEfemera\?\.\(efeito\.id,\s*\{[^}]*poderId/.test(doc));

// 3. Fluxo de resistência
const fluxo = trecho(doc, "async _consequenciasResistenciaFluxo",
  "static usuarioPodeControlarAtor");
t("fluxo existe", fluxo.length > 0);
t("Coluna Nv10 rola Prontidão Dif padrão antes de debilitar",
  /exigeTesteResistencia/.test(fluxo) && /prontidao/.test(fluxo));
t("Correnteza atordoa/+1 só com colisão declarada",
  /colisaoDeclarada/.test(fluxo) && /danoConcussaoColisao/.test(fluxo));
t("Descarga exige dano > 0 (exigeDano + danoFinal)",
  /exigeDano/.test(fluxo) && /danoFinal/.test(fluxo));
t("Nuvem não rola/aplica no acerto: momento início turno usuário + imune",
  /inicioTurnoUsuario/.test(fluxo) && /usuarioImune/.test(fluxo));
t("Restringente sem rolagem prévia, Voo imune, libertação livre",
  /imuneVoo/.test(fluxo) && /libertacao/.test(fluxo));
t("Algemar teto alvosMax + indefeso na 2ª aplicação",
  /alvosMax/.test(fluxo) && /indefesoAposDuasAplicacoes/.test(fluxo)
  && /efeitoOrigemId/.test(doc));
t("Onda Explosiva fora do bloco planoLB (dedup, GAS é dono)",
  /ondaExplosiva/.test(fluxo)
  && !/planoLB\?\.condicoes\?\.length\s*\n?\s*&&/.test(fluxo)
  && /efeitoLB\.id !== "ondaExplosiva"|"ondaExplosiva"\]\.includes\(efeitoLB/.test(fluxo));
t("Projetar tamanho comum pelo poder, não Espírito cru",
  /tamanhoComum: tamanhoComumPoderLB\(/.test(fluxo));
t("ataque saneado carrega colisão/quantidade (card forjado não cunha)",
  /colisaoDeclarada: opts\.colisaoDeclarada === true/.test(doc)
  && /quantidadeAlvosFluxo/.test(doc));

// 4. Fuuinjutsu nivelPoder
t("documents passa nivelPoder ao planoFuuinjutsuAvancado",
  /planoFuuinjutsuAvancado\(efeito\.id, nivel,\s*\{[^}]*nivelPoder/.test(doc));
// R8: Bakudan esfera/ativação pelo poder entrou no plano
// (fonte única); documents não duplica mais a nota corrigida.
t("Wana/Bakudan sem nota duplicada (pf.nota é fonte única)",
  !/ninjutsuNoWana"\s*\n?\s*\? `Ninjutsu no Wana:/.test(doc)
  && /escaparHtmlChat\(pf\.nota\)/.test(doc));

// 5. KujakuSaimin ceil
t("KujakuSaimin Int ímpar arredonda p/ cima (8+3+4=15)",
  PLANOS.planoKujakuSaimin(3, 7).difResistencia === 15);
t("KujakuSaimin Int par intacto (8+3+3=14)",
  PLANOS.planoKujakuSaimin(3, 6).difResistencia === 14);

// 5b. Bug novo no escopo: mesma Dif/dano/dureza fracionária
// (½ atributo ímpar) em planos vizinhos — divisões p/ cima.
t("JiraikenExplosao dano/Dif inteiros (Esp ímpar)",
  PLANOS.planoJiraikenExplosao(5, 7).dano === 11
  && PLANOS.planoJiraikenExplosao(5, 7).dif === 18);
t("Bakushou dureza inteira (Esp ímpar)",
  PLANOS.planoBakushou(5, 7).dureza === 9);
t("OnseiSousa Dif inteira (Arte ímpar)",
  PLANOS.planoOnseiSousa(3, 7).dificuldade === 16);
t("Makyo dano inteiro (Arte ímpar)",
  PLANOS.planoMakyoMei(6, 7).makyo.dano === 10);

// 6. data/actor deslocamentoFator + sem halvar 2×
t("data/actor lê deslocamentoFator 0.5 do buffLB ativo",
  /buffLB\?\.deslocamentoFator === 0\.5/.test(actorData)
  && /fatorBuff/.test(actorData));
const deslocEfetivo = trecho(doc, "deslocamentoEfetivo() {", "_reduzirDurezaImaginaria");
t("deslocamentoEfetivo não halva de novo (derivado é fonte única)",
  deslocEfetivo.length > 0 && !/base \/ 2/.test(deslocEfetivo));

// 7. Energizar termina ao guardar, sem inventar alvo
t("card do usar carrega energizarArmas (1/2 pedidas)",
  /energizarArmas/.test(doc));
t("aplicar grava armasEnergizadasIds só sem ambiguidade",
  /armasEnergizadasIds/.test(doc)
  && /equipadasEnergizar\.length === armasPedidas/.test(doc));
t("soltarArmaDaMao encerra o Energizar daquela arma",
  /_encerrarEnergizarAoGuardar/.test(doc)
  && trecho(doc, "async soltarArmaDaMao()", "_descritorAmbidestria")
    .includes("_encerrarEnergizarAoGuardar"));
t("equipar trocando de arma também guarda (encerra a desmarcada)",
  trecho(doc, "async _equiparArmaInterno", "ehArmadura(item)")
    .includes("_encerrarEnergizarAoGuardar"));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
