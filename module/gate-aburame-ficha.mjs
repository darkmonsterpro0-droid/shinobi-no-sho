/**
 * gate-aburame-ficha.mjs — gate de compra Aburame na superfície
 * (Frente 3 R12, gancho R11). Livro Básico, Clã Aburame:
 * p. 142 "não é possível ter Kidaichuu e Rinkaichuu
 * simultaneamente" (Restrição repetida no Kidaichuu, p. 145, e
 * no Rinkaichuu, p. 147); pré-requisitos de Lidar com Animais —
 * Kikaichuu Nível 1: 1 (p. 143), Nível 2: 10 (p. 144);
 * Shōkaichuu: 6 e Kikaichuu (p. 144); Kidaichuu e Rinkaichuu:
 * 12 e Kikaichuu (pp. 145–146). O Guia Avançado não menciona
 * Kidaichuu/Rinkaichuu — sem conflito, LB manda. Antes só a
 * descrição do catálogo dizia isso; a compra não avisava.
 * Padrão da casa p/ gate de aquisição (Zetsu R11, clã OU
 * hijutsu LB p. 29, pré-requisitos): AVISA, nunca bloqueia,
 * legado preservado e nada é apagado.
 *
 * Puro e sem Foundry: devolve [{ chave, args }] e a ficha formata
 * com game.i18n (pt+en). Identidade pelos ids do catálogo
 * (aptidaoId/efeitosEscolhidos), nunca pelo nome exibido — nome
 * vem do catálogo só como argumento de exibição. O nível de
 * Lidar com Animais entra como número (ficha lê
 * actor.pericia("lidarAnimais")); desconhecido (null/lixo) não
 * inventa aviso de perícia.
 */
import { idAptidaoItem, efeitosEscolhidosItem } from "./config.mjs";
import { EFEITOS_CLA } from "./efeitos-hijutsu.mjs";

// Pré-requisitos do livro por id do catálogo (página do LB onde
// o pré-requisito está escrito; nome sai do catálogo).
const PRE = {
  kikaichuuNv1: { lidar: 1, pagina: "143" },
  kikaichuuNv2: { lidar: 10, pagina: "144" },
  shokaichuu: { lidar: 6, kikaichuu: true, pagina: "144" },
  kidaichuu: { lidar: 12, kikaichuu: true, pagina: "145" },
  rinkaichuu: { lidar: 12, kikaichuu: true, pagina: "146" }
};
const nomeCatalogo = (id) =>
  (EFEITOS_CLA.aburame ?? []).find((e) => e.id === id)?.nome ?? id;

// Posses do gate: talento adquirido ou efeito escolhido num
// container (mesmas provas do gate Zetsu).
const idsPossuidos = (lista) => {
  const ids = new Set();
  for (const i of lista) {
    if (i.type === "talento" && PRE[idAptidaoItem(i)])
      ids.add(idAptidaoItem(i));
    for (const id of efeitosEscolhidosItem(i)) if (PRE[id]) ids.add(id);
  }
  return ids;
};

/** O item entrando toca o gate? (drop alheio num Aburame legado
 * não re-avisa — o aviso persistente da aba já cobre.) */
export function itemTocaGateAburame(item) {
  if (!item || typeof item !== "object") return false;
  return (item.type === "talento" && !!PRE[idAptidaoItem(item)])
    || efeitosEscolhidosItem(item).some((id) => PRE[id]);
}

/**
 * Avisos do gate p/ os itens atuais (+ itemNovo entrando, no drop).
 * @param {number|null} lidarAnimais nível atual da perícia
 * @returns {{chave:string, args:object}[]}
 */
export function avisosGateAburame(itens, lidarAnimais = null,
  itemNovo = null) {
  const lista = [...(Array.isArray(itens) ? itens : []), itemNovo]
    .filter((i) => i && typeof i === "object");
  const ids = idsPossuidos(lista);
  if (!ids.size) return [];
  const avisos = [];
  if (ids.has("kidaichuu") && ids.has("rinkaichuu")) {
    avisos.push({
      chave: "SHINOBI.Loc.NotifAburameKidaichuuRinkaichuu", args: {}
    });
  }
  // Kikaichuu possuído em qualquer nível cumpre o pré "Kikaichuu"
  // (o livro não exige nível específico, pp. 144–146).
  const temKikaichuu = ids.has("kikaichuuNv1") || ids.has("kikaichuuNv2");
  const lidar = Number.isFinite(Number(lidarAnimais))
    && lidarAnimais !== null && lidarAnimais !== ""
    ? Number(lidarAnimais) : null;
  for (const id of Object.keys(PRE)) {
    if (!ids.has(id)) continue;
    const pre = PRE[id];
    if (pre.kikaichuu && !temKikaichuu) {
      avisos.push({
        chave: "SHINOBI.Loc.NotifAburamePreKikaichuu",
        args: { nome: nomeCatalogo(id), pagina: pre.pagina }
      });
    }
    if (lidar !== null && lidar < pre.lidar) {
      avisos.push({
        chave: "SHINOBI.Loc.NotifAburamePreLidar",
        args: { nome: nomeCatalogo(id), nivel: pre.lidar,
          atual: lidar, pagina: pre.pagina }
      });
    }
  }
  return avisos;
}
