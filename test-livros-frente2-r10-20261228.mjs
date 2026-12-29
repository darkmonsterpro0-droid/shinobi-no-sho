// Loop R10 Frente 2 (livros) — H2 Cap. III Armas Especiais
// (pp.136-140): Bastão de Yagura + Tesouros Sagrados, efeito a
// efeito. Teste reproduzindo antes da correção.
import { planoArmasEspeciaisH2 } from "./module/automacao-planos.mjs";
import { planoTecnicaTesouroH2, TECNICAS_TESOURO_H2,
  transicaoTecnicaTesouroH2 } from "./module/automacao.mjs";
import { planoPassivaArmaEspecialAtaque }
  from "./module/lote-b-consumo.mjs";
import { TESOUROS_H2 } from "./module/catalogo-equipamentos-livros.mjs";

let ok = 0, total = 0;
const t = (nome, cond) => { total++; if (cond) ok++;
  else console.log("FALHOU:", nome); };

// Tabelas (H2 pp.136-139): dano/alcance/crítico/comp.
const p = planoArmasEspeciaisH2({ espirito: 12, nivelCC: 7,
  vigorVitima: 6, chakraTotal: 61 });
t("bastão +3/2m/15-16/1 item 2 comp longa esmagamento",
  p.bastaoDeYagura.base.danoArma === 3
  && p.bastaoDeYagura.base.alcanceMetros === 2
  && p.bastaoDeYagura.base.critico === "15-16"
  && p.bastaoDeYagura.base.itensPorComp === 1
  && p.bastaoDeYagura.base.compartimentos === 2
  && p.bastaoDeYagura.base.tipo === "longa");
t("bashousen +0/sem alcance/sem crítico/1-1, koukinjou +3/6m/2-1",
  p.tesouros.bashousen.danoArma === 0
  && p.tesouros.bashousen.alcanceMetros === null
  && p.tesouros.bashousen.critico === null
  && p.tesouros.koukinjou.danoArma === 3
  && p.tesouros.koukinjou.alcanceMetros === 6
  && p.tesouros.koukinjou.itensPorComp === 2);
t("shichiseiken +3/corte/15-16, benihisago 0/5+Esp=17",
  p.tesouros.shichiseiken.tipoDano === "corte"
  && p.tesouros.benihisago.danoArma === 0
  && p.tesouros.benihisago.alcanceMetros === 17);
t("catálogo tesouros 5 itens c/ kohaku plot sem usar arma",
  TESOUROS_H2.length === 5
  && p.tesouros.kohakuNoJouhei.usarArma === false
  && p.tesouros.base.quantidade === 5);

// Bastão (H2 p.136): energizável E acurada constam; plano só
// tinha acuidade. Reposicionar Dif 2+CC=9; Suiton +1/+1/+1.
t("bastão energizável + acurada (p.136)",
  p.bastaoDeYagura.base.energizavel === true
  && p.bastaoDeYagura.base.acuidadeAplica === true);
t("reposicionar 1m, Vigor Dif 2+7=9",
  p.bastaoDeYagura.reposicionar.aoAcertarMoveMetros === 1
  && p.bastaoDeYagura.reposicionar.testeEvitar.dif === 9);
t("bastão suiton +1 dano/+1 dureza/+1 Dif sem selos",
  p.bastaoDeYagura.bastaoDeSuiton.bonusDanoBase === 1
  && p.bastaoDeYagura.bastaoDeSuiton.bonusDureza === 1
  && p.bastaoDeYagura.bastaoDeSuiton.bonusDifTestes === 1);
const tec = Object.fromEntries(TECNICAS_TESOURO_H2.map((x) => [x.id, x]));
// Espelho: movimento SÓ se já possui; senão padrão (p.136) —
// rótulo incondicional "Movimento" promete ação errada no card.
t("espelho ação condicional padrão/movimento (p.136)",
  /Padrão/.test(tec.bastaoEspelho.acao)
  && /Movimento/.test(tec.bastaoEspelho.acao));
// Cinco Elementos consome a ação DO EFEITO (p.137), não padrão fixa.
t("cinco elementos ação é a do efeito (p.137)",
  /efeito/i.test(tec.bashousenCincoElementos.acao));

// Consumo 10% (pp.137-140): divisão p/ cima (LB p.27); executor
// config perda = max-floor(0,9max) = ceil(max/10): 61->7, não 6,1.
t("consumo plano ceil 61/10=7 inteiro",
  p.tesouros.base.consumoChakraTemporario === 7);
const linhaConsumo = planoTecnicaTesouroH2("bashousenBloquearChakra",
  { chakraMax: 61 }).linhas.join(" ");
t("linha consumo mostra 7 de 61 (não 6,1)",
  /\(7 de 61\)/.test(linhaConsumo) && !/6,1/.test(linhaConsumo));
t("consumo não acumula; sem pré-req chakra zerado/desmaia",
  p.tesouros.base.consumoAcumulaEntreTesouros === false
  && p.tesouros.base.semPreRequisitos === "chakraZeradoEDesmaia");

// Kotodama (pp.137-138): Def 9, Dureza 0, Abs 5+2xVig=17, 1x/cena.
t("kotodama absorção/dano fixo 5+2x6=17",
  p.tesouros.koukinjou.kotodamaExposto.absorcao === 17
  && p.tesouros.koukinjou.kotodamaExposto.destruidoDanoFixo === 17
  && p.tesouros.koukinjou.kotodamaExposto.defesaFixa === 9);
const k1 = transicaoTecnicaTesouroH2("koukinjouKotodama", {},
  { alvoId: "a", cenaId: "c1" });
const k2 = transicaoTecnicaTesouroH2("koukinjouKotodama", k1.estado,
  { alvoId: "a", cenaId: "c1" });
t("kotodama 1x/cena por pessoa trava repetição", k1.ok && !k2.ok);

// Maldição/dobra (pp.138-139): 1d8 1-2, Ocultismo 23, +2/-2.
t("maldição 1d8 ativa 1-2, indefeso 1 rodada, dif 23",
  p.tesouros.shichiseiken.amaldicoarKotodama.aoFalar.ativaEm.join() === "1,2"
  && p.tesouros.shichiseiken.amaldicoarKotodama.saberCondicoes.dif === 23);
t("dobra +2 prestidigitação, -2 defesa 1ª vez, parcial/livre saque",
  p.tesouros.shichiseiken.dobraDePrata.bonusPrestidigitacaoEsconder === 2
  && p.tesouros.shichiseiken.dobraDePrata
    .penalidadeDefesaPrimeiroAtaqueAposDesdobrar === -2
  && p.tesouros.shichiseiken.dobraDePrata.comSaqueRapidoAcao === "livre");

// Benihisago (pp.139-140): Dif 9+Esp=21, completa, 1 por vez,
// sem limite total; SEM energizável/acurada no texto (não consta).
t("benihisago dif escapar 9+12=21, 1 por vez, total sem limite",
  p.tesouros.benihisago.selarAlvo.testeNoFimProximoTurno.dif === 21
  && p.tesouros.benihisago.selarAlvo.alvosPorVez === 1
  && p.tesouros.benihisago.selarAlvo.limiteTotalSelados === null);
t("benihisago sem energizável/acurada inventados",
  !p.tesouros.benihisago.energizavel
  && !p.tesouros.benihisago.acuidadeAplica);
t("reverter completa, quantos/quais quiser",
  p.tesouros.benihisago.reverterSelamento.acao === "completa");

// Lote B notas conferem números (Dif reposicionar/benihisago).
t("lote-b bastão dif 9 e benihisago 17m/dif 21 nas notas",
  /Dif 9/.test(planoPassivaArmaEspecialAtaque("bastaoDeYagura",
    { cc: 7 }).notas.join(" "))
  && /17 m/.test(planoPassivaArmaEspecialAtaque("benihisago",
    { espirito: 12 }).notas.join(" ")));

console.log(`${ok}/${total}`);
process.exit(ok === total ? 0 : 1);
