/**
 * senninka-liberacao-hud.mjs — liberação do Senninka no HUD
 * (Frente 3 R41, gancho R40). O executor liberarSenninka
 * (documents, H1 pp.80–81) já decide percentual, ação, custo,
 * nível mínimo do Segundo Estágio e o bônus contínuo incluso
 * a partir do planoSenninkaH1 — aqui a superfície só localiza
 * e formata o estado em texto (nunca só cor/title), sem
 * copiar número do livro: todo valor vem do plano injetado
 * ou do estado gravado relido pelo plano. Sem poder/nível,
 * null e nenhum tile. Sem página/fonte na UI.
 */
import { rotuloCustoAcaoHud } from "./rotulo-custo-acao-hud.mjs";

const inteiro = (v) => typeof v === "number" && Number.isFinite(v)
  ? Math.floor(v) : null;

/** Estado do bloco de liberação, ou null sem Senninka.
 * `entrada`: { nivel, liberado (flag), chakra } lidos da
 * ficha pelo HUD; `loc(chave, reserva)` localiza;
 * `planoFn` é o planoSenninkaH1 do executor. */
export function estadoSenninkaLiberacaoHud(entrada, loc, planoFn) {
  const nivel = inteiro(entrada?.nivel);
  if (!nivel || nivel < 1 || typeof loc !== "function"
    || typeof planoFn !== "function") return null;
  const chakra = inteiro(entrada?.chakra) ?? 0;
  const fmt = (chave, reserva, valores = {}) =>
    loc(chave, reserva).replace(/\{(\w+)\}/g,
      (_, nome) => String(valores[nome] ?? ""));
  const planoDe = (nivelLiberado) =>
    planoFn({ nivelPoder: nivel, nivelLiberado });
  const base = planoDe(nivel);
  const primeiro = base?.primeiroEstagio;
  const segundoPlano = base?.segundoEstagio;
  if (!primeiro || !segundoPlano) return null;

  // Estado atual: registro gravado relido pelo plano (flag
  // forjada fora de 1..nivel não cunha percentual).
  const reg = entrada?.liberado;
  const regNivel = reg && typeof reg === "object"
    ? inteiro(reg.nivelLiberado) : null;
  const regValido = regNivel !== null && regNivel >= 1
    && regNivel <= nivel;
  const continuoAtualId = regValido && reg.segundoEstagio === true
    && typeof reg.continuoId === "string" ? reg.continuoId : null;
  const continuoAtual = (primeiro.bonus ?? [])
    .find((b) => b.id === continuoAtualId) ?? null;
  const estadoTexto = !regValido
    ? loc("SHINOBI.Loc.SenninkaLiberacaoNada",
      "Nada liberado ainda.")
    : fmt("SHINOBI.Loc.SenninkaLiberacaoEstado",
      "Liberado: {percentual}% (Nv {nivel})",
      { percentual: planoDe(regNivel).primeiroEstagio.percentual,
        nivel: regNivel })
      + (continuoAtual
        ? fmt("SHINOBI.Loc.SenninkaLiberacaoEstadoContinuo",
          " · Segundo Estágio: bônus contínuo {nome}",
          { nome: continuoAtual.nome })
        : "");

  const motivoSemChakra = (custo) =>
    fmt("SHINOBI.Loc.SenninkaLiberacaoSemChakra",
      "Sem chakra: custa {custo}, saldo {saldo}.",
      { custo, saldo: chakra });
  const detalheDe = (acao, custo) =>
    fmt("SHINOBI.Loc.SenninkaLiberacaoDetalhe",
      "{acao} · {custo} chakra",
      { acao: rotuloCustoAcaoHud(acao, loc), custo });

  const opcoes = Array.from({ length: nivel }, (_, i) => {
    const n = i + 1;
    const p = planoDe(n).primeiroEstagio;
    const detalhe = detalheDe(p.acao, p.custoChakra);
    const bloqueada = chakra < p.custoChakra;
    const motivo = bloqueada ? motivoSemChakra(p.custoChakra) : "";
    const rotulo = fmt("SHINOBI.Loc.SenninkaLiberacaoOpcao",
      "Liberar Nv {nivel} — {percentual}%",
      { nivel: n, percentual: p.percentual });
    return { nivelLiberado: n, percentual: p.percentual,
      custoChakra: p.custoChakra, rotulo, detalhe, bloqueada,
      motivo,
      ariaLabel: `${rotulo}, ${detalhe}${motivo ? ` — ${motivo}` : ""}` };
  });

  // Segundo Estágio: só no nível mínimo do plano e com o
  // Primeiro completo — a mesma chamada libera o nível que
  // completa (ou mantém o já liberado maior, sem regredir).
  const nivelSegundo = Math.max(primeiro.cemPorCentoNoNivel,
    regValido ? regNivel : 0);
  const custoSegundo = planoDe(nivelSegundo)
    .primeiroEstagio.custoChakra + segundoPlano.custoChakra;
  const detalheSegundo = detalheDe(segundoPlano.acao, custoSegundo);
  const segundo = nivel < segundoPlano.nivelMinimo
    ? { bloqueada: true, opcoes: [],
        motivo: fmt("SHINOBI.Loc.SenninkaSegundoBloqueado",
          "Segundo Estágio exige Nv{nivelMinimo}+ do poder — "
          + "nível atual {nivel}.",
          { nivelMinimo: segundoPlano.nivelMinimo, nivel }),
        nota: "", rotulo: loc("SHINOBI.Loc.SenninkaSegundo",
          "Segundo Estágio") }
    : { bloqueada: false, motivo: "",
        rotulo: loc("SHINOBI.Loc.SenninkaSegundo",
          "Segundo Estágio"),
        nota: fmt("SHINOBI.Loc.SenninkaSegundoNota",
          "Com o Primeiro completo, inclui um bônus original "
          + "contínuo, fora do limite de {limite} bônus pagos "
          + "por turno. Escolha o bônus contínuo:",
          { limite: segundoPlano.bonusPagosPorTurno }),
        opcoes: (primeiro.bonus ?? []).map((b) => {
          const atual = b.id === continuoAtualId;
          const semChakra = chakra < custoSegundo;
          const bloqueada = atual || semChakra;
          const motivo = atual
            ? loc("SHINOBI.Loc.SenninkaContinuoAtual",
              "Já é o bônus contínuo atual.")
            : semChakra ? motivoSemChakra(custoSegundo) : "";
          const rotulo = fmt("SHINOBI.Loc.SenninkaSegundoOpcao",
            "Segundo Estágio — contínuo {nome}",
            { nome: b.nome });
          return { continuoId: b.id, nome: b.nome,
            nivelLiberado: nivelSegundo,
            custoChakra: custoSegundo, rotulo,
            detalhe: detalheSegundo, atual, bloqueada, motivo,
            ariaLabel: `${rotulo}, ${detalheSegundo}`
              + `${motivo ? ` — ${motivo}` : ""}` };
        }) };

  return { nivel, estadoTexto, opcoes, segundo,
    titulo: loc("SHINOBI.Loc.SenninkaLiberacaoTitulo",
      "Senninka — liberação") };
}
