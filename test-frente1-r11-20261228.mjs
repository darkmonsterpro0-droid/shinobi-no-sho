// Frente 1 R11 2026-12-28 — ganchos R10 + vizinhos + token.
// Reproduz antes:
// 1. Espelho D'água (H2 p.136): card sempre "Padrão (Movimento
//    se já possui)" — documents não passa possuiEspelhoDAgua no
//    ctx nem fecha a ação; e sem Suiton/Sanbi5 usa mesmo assim
//    (requer do livro sem gate).
// 2. Kotodama (H2 p.138): 1x/cena POR PESSOA; sem alvo mirado
//    o executor posta o card e não registra pessoa — repetir
//    sem mira fura o limite sem deixar rastro.
// 3. rollTecnicaTesouro: trava existe, gate dono/mestre não —
//    macro estranha grava estado no item / zera chakra alheio.
// Vizinhos mesma família: rollBolhaSufocante (paga chakra,
// grava flag no alvo, sem gate/trava/rollback — vizinha
// Bolha Flutuante tem os três), rollEletrocussaoRaiton (dano
// repetível em marcados, sem gate/trava), rollUsarFerramenta
// (consome estoque, sem gate/trava; duplo clique consome 2x).
// 4. Tamanho na ficha -> token (pedido 2026-12-28 02:09):
//    nenhum hook sincroniza system.tamanho com width/height
//    do prototypeToken/tokens (LB p.272 tabela de tamanhos).
import { readFileSync } from "node:fs";
const ler = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const doc = ler("./module/documents.mjs");
const main = ler("./module/main.mjs");
let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++; else console.log("FALHA:", nome); };
const trecho = (src, ini, fim) => {
  const a = src.indexOf(ini); if (a < 0) return "";
  const b = src.indexOf(fim, a + ini.length);
  return b < 0 ? src.slice(a) : src.slice(a, b);
};

// 1+2+3. Tesouros/Bastão
const tesouro = trecho(doc, "async rollTecnicaTesouro(", "async rollPassoSeguro");
t("rollTecnicaTesouro com gate dono/mestre",
  tesouro.includes("_motivoGateUso"));
t("ctx do card passa possuiEspelhoDAgua",
  tesouro.includes("possuiEspelhoDAgua"));
t("ação do Espelho fecha Movimento x Padrão no card",
  /possuiEspelhoDAgua[\s\S]{0,300}Movimento/.test(tesouro)
  && tesouro.includes('"Padrão"'));
t("Espelho sem Suiton nem Sanbi Suiton 5 recusa (H2 p.136)",
  /bastaoEspelho/.test(tesouro) && /suiton/i.test(tesouro)
  && /requer/i.test(tesouro));
t("Kotodama sem alvo mirado recusa sem registrar (H2 p.138)",
  /koukinjouKotodama/.test(tesouro)
  && /mire|mirado/i.test(tesouro));

// Vizinhos: Bolha Sufocante gate+trava+rollback do card
const bolha = trecho(doc, "async rollBolhaSufocante", "async rollBolhaFlutuante");
t("rollBolhaSufocante com gate dono/mestre",
  bolha.includes("_motivoGateUso"));
t("rollBolhaSufocante com trava anti-duplo-clique",
  bolha.includes("_comTravaAtor"));
t("card que lança devolve o chakra da Bolha",
  bolha.includes("_devolverRecursoDelta"));

// Vizinhos: Eletrocussão gate+trava (dano não repete no clique)
const eletro = trecho(doc, "async rollEletrocussaoRaiton", "async rollOcultarArma");
t("rollEletrocussaoRaiton com gate dono/mestre",
  eletro.includes("_motivoGateUso"));
t("rollEletrocussaoRaiton com trava anti-duplo-clique",
  eletro.includes("_comTravaAtor"));

// Vizinhos: Usar Ferramenta gate+trava (estoque não consome 2x)
const ferr = trecho(doc, "async rollUsarFerramenta", "temLequeGiganteEquipada");
t("rollUsarFerramenta com gate dono/mestre",
  ferr.includes("_motivoGateUso"));
t("rollUsarFerramenta com trava anti-duplo-clique",
  ferr.includes("_comTravaAtor"));

// 4. Tamanho da ficha -> token
t("documents sincroniza tamanho do token (prototype+tokens)",
  doc.includes("sincronizarTamanhoToken")
  && doc.includes("prototypeToken.width"));
t("escala vem da tabela de tamanhos (decisao 15: ladoTokenTamanho)",
  trecho(doc, "sincronizarTamanhoToken", "marcarSementeTransmissora")
    .includes("ladoTokenTamanho"));
t("hook updateActor dispara em system.tamanho/flags (decisao 15)",
  main.includes("sincronizarTamanhoToken")
  && /system\?\.tamanho/.test(main));
t("hook roda no iniciador ou mestre (decisao 15)",
  /userId/.test(trecho(main, "updateActor tamanho token", "updateActor HUD")));

// Vizinhos órfãos que gravam/drenam: gate dono/mestre
t("aplicarEstadoNinpouNovo com gate",
  trecho(doc, "async aplicarEstadoNinpouNovo", "_aplicarEstadoNinpouNovoInterno")
    .includes("_motivoGateUso"));
t("avancarEstadoNinpouNovo com gate (tick drena Vit)",
  trecho(doc, "async avancarEstadoNinpouNovo", "_avancarEstadoNinpouNovoInterno")
    .includes("_motivoGateUso"));
t("marcarSementeTransmissora com gate do conjurador",
  trecho(doc, "async marcarSementeTransmissora", "supressao()")
    .includes("_motivoGateUso"));

console.log(`\n${ok}/${total}`);
if (ok !== total) process.exit(1);
