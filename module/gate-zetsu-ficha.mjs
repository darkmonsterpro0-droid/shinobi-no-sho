/**
 * gate-zetsu-ficha.mjs — gate de compra/criação Zetsu na superfície
 * (Frente 3 R11, gancho R10). H2 p. 132: Anatomia Zetsu é
 * obrigatória na criação do Zetsu e Zetsu nunca pode ter Senjutsu,
 * mesmo com Mokuton. O executor já recusa no uso (R10,
 * documents._ehZetsu/_temAnatomiaZetsu); aqui é só o aviso na
 * compra — padrão da casa p/ gate de aquisição (clã OU hijutsu
 * LB p. 29, pré-requisitos, Boleadeira): AVISA, nunca bloqueia,
 * legado preservado e nada é apagado.
 *
 * Puro e sem Foundry: devolve [{ chave, args }] e a ficha formata
 * com game.i18n (pt+en). Identidade pelos ids do catálogo
 * (hijutsuId/aptidaoId/efeitosEscolhidos), nunca pelo nome exibido
 * — nome só entra como argumento de exibição.
 */
import { idHijutsuItem, idAptidaoItem, efeitosEscolhidosItem }
  from "./config.mjs";
import { EFEITOS_HIJUTSU } from "./efeitos-hijutsu.mjs";

// Aptidões restritas do Zetsu (catálogo é a fonte única): possuir
// qualquer uma prova o Zetsu mesmo sem o container na ficha.
const APTIDOES_ZETSU = new Set((EFEITOS_HIJUTSU.zetsu ?? [])
  .filter((e) => e.acao === "Aptidão").map((e) => e.id));

const ehContainer = (i, id) => i?.type === "hijutsu"
  && idHijutsuItem(i) === id;
const ehTalento = (i, id) => i?.type === "talento"
  && idAptidaoItem(i) === id;
// Senjutsu nas duas fontes da mesa: container LB ou aptidão GAS
// (mesma detecção de config.avisoSenjutsuSeparado).
const temSenjutsu = (lista) => lista.some((i) => ehContainer(i, "senjutsu")
  || (i?.type === "talento"
    && /^senjutsuNivel[123]$/.test(idAptidaoItem(i))));

/** O item entrando toca o gate? (drop de outro item num Zetsu
 * legado não re-avisa — o aviso persistente da aba já cobre.) */
export function itemTocaGateZetsu(item) {
  if (!item || typeof item !== "object") return false;
  return ehContainer(item, "zetsu") || ehContainer(item, "senjutsu")
    || (item.type === "talento" && (APTIDOES_ZETSU.has(idAptidaoItem(item))
      || /^senjutsuNivel[123]$/.test(idAptidaoItem(item))));
}

/**
 * Avisos do gate p/ os itens atuais (+ itemNovo entrando, no drop).
 * @returns {{chave:string, args:object}[]}
 */
export function avisosGateZetsu(itens, itemNovo = null) {
  const lista = [...(Array.isArray(itens) ? itens : []), itemNovo]
    .filter((i) => i && typeof i === "object");
  const container = lista.find((i) => ehContainer(i, "zetsu"));
  const talentoZetsu = lista.find((i) => i.type === "talento"
    && APTIDOES_ZETSU.has(idAptidaoItem(i)));
  if (!container && !talentoZetsu) return [];
  const avisos = [];
  const temAnatomia = lista.some((i) => ehTalento(i, "anatomiaZetsu"))
    || lista.some((i) => ehContainer(i, "zetsu")
      && efeitosEscolhidosItem(i).includes("anatomiaZetsu"));
  if (!temAnatomia) {
    avisos.push({
      chave: "SHINOBI.Loc.NotifZetsuAnatomiaObrigatoria",
      args: { nome: (container ?? talentoZetsu)?.name ?? "Zetsu Seitai" }
    });
  }
  if (temSenjutsu(lista)) {
    avisos.push({ chave: "SHINOBI.Loc.NotifZetsuSemSenjutsu", args: {} });
  }
  return avisos;
}
