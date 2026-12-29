/**
 * concedido-bakuton-hud.mjs — tiles de poder concedido:
 * Doton/Suiton pelo Mokuton (LB p.176) e Doton/Raiton pelo
 * Bakuton (H2 p.19, planoBakutonH2). Builder unico desde a
 * R45 (Mokuton era inline no HUD; Bakuton nasceu helper na
 * R44) — a origem so declara poderes/id/chaves, a regra do
 * tile e uma so. Os executores (documents
 * usarPoderConcedidoMokuton/Bakuton) decidem posse, teto
 * (nivel da origem relido da ficha), custo e saldo; aqui a
 * superficie so monta o tile: nivel exibido clampado ao
 * teto informado pelo chamador (lido da ficha, nunca
 * digitado), custo/saldo/dano vindos do preview que o
 * chamador injeta (previewUsoPoderComum, a mesma conta do
 * item.usar) — nenhum numero do livro copiado na UI e
 * nenhum segundo caminho de debito. Dono materializado nao
 * duplica tile (o grupo do dono ja rola o Canhao pelo
 * fluxo comum). Id Mokuton legado `concedido-<poder>` e
 * Bakuton `concedido-bakuton-<poder>`: Doton com as duas
 * origens mostra dois tiles sem colidir.
 */
const NOMES = { doton: "Doton", suiton: "Suiton",
  raiton: "Raiton" };
const ORIGENS = {
  mokuton: { poderes: ["doton", "suiton"],
    prefixoId: "concedido-",
    chaveNome: "SHINOBI.Loc.PoderConcedidoMokuton",
    reservaNome: "{poder} — concedido pelo Mokuton",
    chaveChip: "SHINOBI.Loc.PoderConcedidoMokutonChip",
    reservaChip: "Concedido pelo Mokuton · Nv 1 · Canhão usa o nível do Mokuton ({nivel})" },
  bakuton: { poderes: ["doton", "raiton"],
    prefixoId: "concedido-bakuton-",
    chaveNome: "SHINOBI.Loc.PoderConcedidoBakuton",
    reservaNome: "{poder} — concedido pelo Bakuton",
    chaveChip: "SHINOBI.Loc.PoderConcedidoBakutonChip",
    reservaChip: "Concedido pelo Bakuton · Nv 1 · Canhão usa o nível do Bakuton ({nivel})" }
};

/** Tiles concedidos p/ HUD Poder e ficha Poderes.
 * ctx: {origem, nivelOrigem, donos[], nivelUsadoInformado,
 * saldoChakra, acaoCanhao, preview(poderId, nivelUsado,
 * teto), semSaldo(custo)?, loc(chave, reserva)}.
 * Origem desconhecida/sem nivel/preview/loc: []. */
export function tilesConcedidosHud(ctx) {
  const cfg = ORIGENS[ctx?.origem];
  if (!cfg || typeof ctx.preview !== "function"
    || typeof ctx.loc !== "function") return [];
  const nivel = Number.isInteger(ctx.nivelOrigem)
    ? ctx.nivelOrigem : 0;
  if (nivel < 1) return [];
  const teto = Math.min(10, nivel);
  const informado = Number.isFinite(ctx.nivelUsadoInformado)
    && ctx.nivelUsadoInformado >= 1
    ? Math.floor(ctx.nivelUsadoInformado) : null;
  const nivelUsado = informado === null ? teto
    : Math.max(1, Math.min(teto, informado));
  const donos = new Set(Array.isArray(ctx.donos) ? ctx.donos : []);
  const saldo = Number.isFinite(ctx.saldoChakra)
    ? ctx.saldoChakra : 0;
  return cfg.poderes.filter((p) => !donos.has(p))
    .map((poderId) => {
      const nomePoder = NOMES[poderId];
      const pv = ctx.preview(poderId, nivelUsado, teto);
      const custo = pv?.chakra ?? nivelUsado;
      return {
        id: `${cfg.prefixoId}${poderId}`,
        poderId, origemConcedido: ctx.origem,
        // Flag legada do template Poder (tile concedido sem
        // custo proprio na linha); origem vai no botao.
        concedidoMokuton: true,
        name: ctx.loc(cfg.chaveNome, cfg.reservaNome)
          .replace("{poder}", nomePoder),
        origemHud: nomePoder, origemIdHud: `poder:${poderId}`,
        rolavel: false, hijutsu: false, semChakra: false,
        custoChakra: 0, custoVitalidade: 0, nivel: 1,
        efeitoId: "",
        rotuloChip: ctx.loc(cfg.chaveChip, cfg.reservaChip)
          .replace("{nivel}", String(teto)),
        tipoSuperficie: "controle", efeitos: [],
        efeitosGrade: [], tecnicasGrade: [],
        efeitosConcedidos: [{ id: "canhao", poderId,
          origemConcedido: ctx.origem,
          nome: ctx.loc("SHINOBI.Loc.CanhaoConcedido",
            "Canhão ({poder})").replace("{poder}", nomePoder),
          acao: typeof ctx.acaoCanhao === "string"
            && ctx.acaoCanhao ? ctx.acaoCanhao : "Padrão",
          nivelUsadoEfetivo: pv?.nivelUsado ?? nivelUsado,
          custoChakra: custo, saldoChakra: saldo,
          danoBase: pv?.danoBase ?? null,
          desabilitado: typeof ctx.semSaldo === "function"
            ? !!ctx.semSaldo(custo) : custo > saldo }] };
    });
}

/** Mokuton (LB p.176): ctx.nivelMokuton lido da ficha. */
export function tilesConcedidosMokutonHud(ctx) {
  return tilesConcedidosHud({ ...ctx, origem: "mokuton",
    nivelOrigem: ctx?.nivelMokuton });
}

/** Bakuton (H2 p.19): ctx.nivelBakuton lido da ficha. */
export function tilesConcedidosBakutonHud(ctx) {
  return tilesConcedidosHud({ ...ctx, origem: "bakuton",
    nivelOrigem: ctx?.nivelBakuton });
}
