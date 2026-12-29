/** gas-onda2.mjs — GAS segunda onda (2026-12-26): planos puros das
 * formas/recargas de Senjutsu (p.16-21), trava do Desastre (p.55-56),
 * penalidades estruturadas dos venenos (p.77-86) e validação da
 * Técnica Acelerada no uso (p.38). Sem inventar: número que o livro
 * não fecha vira nota/TODO, nunca débito. Divisões p/ cima (LB p.26).
 * Condição nomeada do veneno (fatigado/confuso/cego...) é estado
 * estruturado aplicado pelo executor (condicaoVenenoGas); condição
 * manual continua só pelo Token HUD (decisão Ricardo). */
import { punhoDeFerroDanoArma } from "./config.mjs";
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const nn = (v, teto = 999) => Math.min(teto, Math.max(0,
  Math.floor(typeof v === "number" && Number.isFinite(v) ? v : 0)));
const sim = (v) => v === true;

/** Chakra Senjutsu máximo: ½ do maior entre Vigor/Espírito (GAS p.16). */
export const chakraSenjutsuMaximo = (vigor, espirito) =>
  Math.ceil(Math.max(nn(vigor, 99), nn(espirito, 99)) / 2);

/** Recarga Rápida da Energia da Natureza (LB p.240): 4 formas —
 * Ryousei, Kage Bunshin, células Senninka, Senjutsu 8+Mokuton 8.
 * Concentração Furtiva e Sensor Maximizado são só do Guia. */
function planoRecargaSenjutsuLB(forma, c, base, nivel, max) {
  const recusa = (motivo) => ({ ok: false, forma,
    fonte: base.fonte, motivo });
  if (forma !== "transplanteSenninka" && nivel < 1)
    return recusa("Recarga de Senjutsu exige o poder Senjutsu (LB pp. 239–240).");
  switch (forma) {
    case "cloneAbsorve": {
      const clones = Math.min(2, Math.max(1, nn(c.clones, 9) || 1));
      return { ...base, clones, pontos: max, acao: null,
        entraModoEremita: true,
        linhas: [`Kage Bunshin absorvendo: até 2 clones em lugar tranquilo e seguro; ao dissipar, recarrega todos os pontos (${max} = nível do poder) e entra no Modo Eremita instantaneamente, caso já não esteja (LB p. 240). Sem redução de dano do Comandar Parceiro p/ esses clones.`] };
    }
    case "transplanteSenninka":
      // Células Senninka: recarga total a cada 3 turnos, ação
      // livre (LB p.240) — não é o ¼ Vigor/turno do Guia.
      return { ...base, pontos: max, cooldownTurnos: 3,
        acao: "livre", entraModoEremita: true,
        linhas: [`Células Senninka: absorção passiva recarrega todos os pontos (${max}) a cada 3 turnos como ação livre (LB p. 240). Experiência exige Iryou Ninjutsu 10, Medicina 20 e Ocultismo 20 — cena da mesa.`] };
    case "recargaMokuton": {
      const mok = nn(c.mokuton, 10);
      if (nivel < 8 || mok < 8)
        return recusa("Recarga Mokuton do Livro Básico exige Senjutsu 8 e Mokuton 8 (LB p. 240).");
      const acao = nivel >= 10 && mok >= 10 ? "livre" : "padrao";
      return { ...base, mokuton: mok, acao, pontos: max,
        cooldownTurnos: 3,
        linhas: [`Recarga Mokuton: Senjutsu ${nivel} + Mokuton ${mok} recarrega todos os pontos (${max}) a cada 3 turnos como ação ${acao === "livre" ? "livre (ambos nível 10)" : "padrão"} (LB p. 240).`] };
    }
    case "ryouseiRecarga":
      // Criaturas recarregam totalmente a cada 3 turnos (LB
      // p.241); ação da criatura não consta — não inventar.
      return { ...base, nivel, pontos: max, cooldownTurnos: 3,
        acao: null,
        linhas: [`Ryousei — recarga: as criaturas recarregam totalmente o Chakra Senjutsu (${max} = nível do poder) a cada 3 turnos (LB p. 241). Ação da criatura na recarga não consta no Livro Básico — mesa.`] };
    case "concentracaoFurtiva":
    case "sensorMaximizado":
      return recusa("Concentração Furtiva e Sensor Maximizado são do Guia Avançado — não constam no Senjutsu do Livro Básico (LB pp. 239–241).");
    default:
      return recusa(`Forma/recarga de Senjutsu desconhecida: ${String(forma ?? "")}.`);
  }
}

/** Formas alternativas/recargas do Senjutsu por fonte
 * (decisão 20): GAS pp.16-21 × LB pp.239-241, sem misturar.
 * Excedente Nv2 (pode passar do máximo na cena) e Surto só-entrar
 * (já no modo recusa sem consumir): decisões Ricardo 2026-12-26. */
export function planoRecargaSenjutsu(forma, o = {}) {
  const c = obj(o), lb = c.fonte === "lb";
  const nivel = nn(c.nivel, 10);
  const max = lb ? nivel : chakraSenjutsuMaximo(c.vigor, c.espirito);
  const base = { ok: true, forma,
    fonte: lb ? "LB pp. 239–241" : "GAS p. 16–21", maximo: max };
  if (lb) return planoRecargaSenjutsuLB(forma, c, base, nivel, max);
  if (forma !== "transplanteSenninka" && nn(c.nivel, 3) < 1)
    return { ok: false, forma, fonte: base.fonte,
      motivo: "Forma/recarga de Senjutsu exige Senjutsu Nível 1 (GAS p. 16–21)." };
  switch (forma) {
    case "cloneAbsorve": {
      // Kage Bunshin (Clone Verdadeiro): até 2 clones absorvem e ao
      // dissipar a energia vem, entrando instantaneamente (p.17).
      const clones = Math.min(2, Math.max(1, nn(c.clones, 9) || 1));
      return { ...base, clones, pontos: max, acao: null,
        entraModoEremita: true,
        linhas: [`Kage Bunshin absorvendo: ${clones} clone(s) (máx. 2) em lugar tranquilo e seguro; ao dissipar, a energia vem ao corpo com todos os pontos (${max}) e entra no Modo Eremita instantaneamente, caso já não esteja (GAS p. 17). Ação de dissipar não consta no livro — mesa. Sem redução de dano do Comandar Parceiro p/ esses clones.`] };
    }
    case "transplanteSenninka": {
      // Passivo/permanente no Modo Eremita; recarrega ¼ do Vigor no
      // início do turno (p.17). Cirurgia é cena (lab/hospital).
      const recargaTurno = Math.ceil(nn(c.vigor, 99) / 4);
      return { ...base, recargaTurno, passivo: true, entraModoEremita: true,
        linhas: [`Transplante Senninka: passivo e permanente no Modo Eremita; recarrega ${recargaTurno} de Chakra Senjutsu (¼ do Vigor↑) no início de cada turno, até o máximo ${max} (GAS p. 17). Cirurgia (Iryou 9, Medicina/Ocultismo 18, células 3 comp.) é cena da mesa.`] };
    }
    case "recargaMokuton": {
      // 1× a cada 3 turnos: padrão; Mokuton 8 movimento; 9 livre.
      // Usar recomeça a contagem (p.17).
      const mok = nn(c.mokuton, 10);
      if (mok < 7) return { ok: false, forma, fonte: base.fonte,
        motivo: "Recarga Mokuton exige Mokuton 7 + Regeneração (GAS p. 16–17)." };
      const acao = mok >= 9 ? "livre" : mok >= 8 ? "movimento" : "padrao";
      return { ...base, mokuton: mok, acao, pontos: max, cooldownTurnos: 3,
        linhas: [`Recarga Mokuton (via Mokuton 7 + Regeneração): ação ${acao === "padrao" ? "padrão" : acao === "movimento" ? "de movimento (Mokuton 8)" : "livre (Mokuton 9)"} ganha Chakra Senjutsu igual ao máximo (${max}), respeitado o limite; 1× a cada 3 turnos, usar recomeça a contagem (GAS p. 16–17).`] };
    }
    case "concentracaoFurtiva":
      return { ...base, teste: "Furtividade ou Disfarce", contra: "Prontidão",
        entraModoEremita: true,
        linhas: ["Concentração Furtiva: sem rodada de surpresa, Furtividade ou Disfarce contra a Prontidão de todos os adversários; sucesso esconde a concentração e entra no Modo Eremita no início do 1º turno; quebrar a concentração perde o benefício (GAS p. 17)."] };
    case "sensorMaximizado": {
      // Nv3: completa + 2 CS, 50 m/Esp até fim do próximo turno;
      // concentração mantém (p.19). Fora de combate: até o reset
      // de cena (decisão Ricardo 2026-12-27).
      if (nn(c.nivel, 3) < 3) return { ok: false, forma, fonte: base.fonte,
        motivo: "Sensor Senjutsu Maximizado é do Senjutsu Nível 3 (GAS p. 19)." };
      const alcanceMetros = 50 * nn(c.espirito, 99);
      return { ...base, acao: "completa", custoSenjutsu: 2, alcanceMetros,
        linhas: [`Sensor Senjutsu Maximizado: ação completa + 2 de Chakra Senjutsu, alcance ${alcanceMetros} m (50 m × Espírito) até o fim do próximo turno; concentração mantém, quebrar volta a durar até o fim do próximo turno; fora de combate fica até o reset de cena (GAS p. 19). Detecção é cena/sensores, sem identidade/quantidade.`] };
    }
    case "ryouseiRecarga": {
      // Criatura recarrega total: 4 turnos padrão; Nv2 3/movimento;
      // Nv3 3/livre; usar reinicia a contagem (p.20-21).
      const nivel = nn(c.nivel, 3);
      return { ...base, nivel, pontos: max,
        cooldownTurnos: nivel >= 2 ? 3 : 4,
        acao: nivel >= 3 ? "livre" : nivel >= 2 ? "movimento" : "padrao",
        linhas: [`Ryousei — recarga: a criatura recarrega todo o Chakra Senjutsu (máx. ${max}) como ação ${nivel >= 3 ? "livre" : nivel >= 2 ? "de movimento" : "padrão"} a cada ${nivel >= 2 ? 3 : 4} turnos; usar reinicia a contagem${nivel >= 2 ? "; com 2 criaturas, ambas executam" : ""} (GAS p. 20–21).`] };
    }
    default:
      return { ok: false, forma, fonte: base.fonte,
        motivo: `Forma/recarga de Senjutsu desconhecida: ${String(forma ?? "")}.` };
  }
}

/** Cooldown de recarga (Mokuton/Ryousei): estado puro por forma.
 * turno: decrementa; usar: só pronto, reinicia a contagem. */
export function transicaoRecargaSenjutsu(estado, evento = {}) {
  const e = { ...obj(estado) }, ev = obj(evento);
  const cooldown = Math.max(1, nn(e.cooldownTurnos, 9) || 3);
  if (ev.tipo === "usar") {
    if (nn(e.esperaTurnos, 9) > 0)
      return { ...e, ok: false, esperaTurnos: nn(e.esperaTurnos, 9),
        motivo: `Recarga em espera: ${nn(e.esperaTurnos, 9)} turno(s) (GAS p. 17, 20–21).` };
    return { ...e, ok: true, esperaTurnos: cooldown, cooldownTurnos: cooldown };
  }
  if (ev.tipo === "turno")
    return { ...e, ok: true, cooldownTurnos: cooldown,
      esperaTurnos: Math.max(0, nn(e.esperaTurnos, 9) - 1) };
  return { ...e, ok: true, cooldownTurnos: cooldown,
    esperaTurnos: nn(e.esperaTurnos, 9) };
}

/** Desastre (GAS p.55-56): 1×/cena e sem benefícios de aptidões de
 * técnica (meta). Trava pura; quem grava o uso é o executor. */
export function planoTravaDesastre(o = {}) {
  const c = obj(o);
  if (sim(c.usadoCena))
    return { ok: false, fonte: "GAS p. 55–56",
      motivo: "Desastre já usado nesta cena (1×/cena — GAS p. 55–56)." };
  const meta = Array.isArray(c.metaAtivas) ? c.metaAtivas.filter(Boolean) : [];
  if (meta.length)
    return { ok: false, fonte: "GAS p. 55–56",
      motivo: "Desastre não recebe benefícios de aptidões de técnica — desarme a meta antes (GAS p. 55–56)." };
  return { ok: true, fonte: "GAS p. 55–56", usosPorCena: 1,
    linhas: ["Desastre: 1×/cena, sem aptidões de técnica; Lentos + ataque CD no início dos turnos de quem está na área (cena), proteger com livre + Concentração (GAS p. 55–56)."] };
}

/** Técnica Acelerada* (GAS p.38) no uso real: padrão/criação livre
 * vira movimento; sem dano/perda de chakra (ou dano reduzido a zero
 * p/ aplicar só os outros efeitos), toque só preparação, só no
 * próprio turno, não defensiva/completa+; concentração segue padrão
 * nos turnos seguintes. Ação não é contada (decisão) — validação. */
export function planoTecnicaAceleradaUso(o = {}) {
  const c = obj(o), avisos = [];
  if (!sim(c.temAptidao)) avisos.push("Exige a aptidão Técnica Acelerada (GAS p. 38).");
  if (c.acao !== "padrao" && !sim(c.criacaoLivre))
    avisos.push("Só técnica de ação padrão ou criação livre (GAS p. 38).");
  if (sim(c.causaDano) && !sim(c.danoReduzidoAZero))
    avisos.push("Técnica que causa dano não acelera — reduza o dano a zero p/ aplicar só os outros efeitos (GAS p. 38).");
  if (sim(c.perdaChakra)) avisos.push("Sem perda de chakra do alvo (GAS p. 38).");
  if (sim(c.toque) && !sim(c.soPreparacao))
    avisos.push("Toque: só a preparação acelera, não a execução (GAS p. 38).");
  if (sim(c.defensiva)) avisos.push("Não afeta técnicas defensivas (GAS p. 38).");
  if (sim(c.completaOuMais)) avisos.push("Não afeta completa ou maior (GAS p. 38).");
  if (sim(c.foraDoTurno)) avisos.push("Só no próprio turno (GAS p. 38).");
  if (sim(c.ilusaoMusical)) avisos.push("Nunca com Ilusão Musical (GAS p. 36–37).");
  return { ok: avisos.length === 0, avisos, fonte: "GAS p. 38",
    acaoResultante: avisos.length === 0 ? "movimento" : null,
    danoZero: sim(c.causaDano) && sim(c.danoReduzidoAZero),
    linhas: [avisos.length === 0
      ? "Técnica Acelerada: execução como ação de movimento; concentração continua ação padrão nos turnos seguintes (GAS p. 38). O sistema não conta ações restantes."
      : avisos.join(" ")] };
}

/** Penalidades fechadas de cada veneno (GAS p.77-86), lidas da
 * descrição de cada um: geral/sociais/agilidade/forca/inteligencia/
 * concentracao/percepcao/lm/sufocamento = precisão; forcaDano =
 * Força nos cálculos de dano; condicao = condição do Token HUD
 * (decisão); danoTurno = Vitalidade/turno; falhaAtaquePct = chance
 * de falha em ataques. Penalidade de veneno nunca afeta resistência
 * (GAS p.75) — quem aplica exclui o teste de resistência. */
export const PENALIDADES_VENENO_GAS = Object.freeze({
  venenoDeCoceira: { agilidade: -1 },
  venenoLaxante: { sociais: -1 },
  venenoUrticante: { sociais: -1 },
  venenoDeInflamacaoNasal: { sufocamento: -1 },
  soniferoMenor: { condicao: "inconsciente", falhasParaInconsciente: 6 },
  venenoEnfraquecedorMenor: { forca: -1, forcaDano: -2 },
  sonifero: { lm: -1, percepcao: -1, falhasParaInconsciente: 5 },
  venenoDebilitanteMenor: { geral: -1 },
  venenoDeEmbriagues: { sociaisResistencia: -2 },
  venenoOcularMenor: { percepcao: -2, condicao: "ofuscado" },
  venenoDeTontura: { inteligencia: -1, concentracao: -1 },
  venenoAlucinogenoMenor: { condicao: "confuso" },
  venenoEnfraquecedor: { forca: -2, forcaDano: -4 },
  venenoLetargico: { condicao: "fatigado" },
  venenoDeInterrogatorio: { sociaisResistencia: -3 },
  venenoParalisante: { condicao: "tonto" },
  soniferoSuperior: { lm: -2, percepcao: -2, falhasParaInconsciente: 4 },
  venenoAlucinogeno: { inteligencia: -2, percepcao: -2, condicao: "confuso" },
  venenoDebilitante: { geral: -2 },
  venenoOcular: { percepcao: -4, falhaAtaquePct: 50 },
  venenoDebilitanteSuperior: { condicao: "exausto" },
  venenoEnfraquecedorSuperior: { forca: -3, vigor: -2, forcaDano: -6 },
  venenoOcularSuperior: { condicao: "cego" },
  morteRubra: { geral: -3, danoFalhaResistencia: 15, condicao: "paralisado" },
  venenoDoEscorpiaoVermelho: { geral: -3, danoTurno: 10, condicao: "paralisado" },
  venenoDaSalamandraNegra: { geral: -3, danoTurno: 5, condicao: "paralisado" }
});
export function penalidadesVeneno(venenoId) {
  const id = String(venenoId ?? "").replace(/^sns\.veneno\./, "");
  const p = Object.hasOwn(PENALIDADES_VENENO_GAS, id)
    ? PENALIDADES_VENENO_GAS[id] : null;
  return p ? { venenoId: id, fonte: "GAS p. 77–86", ...p } : null;
}
/** Penalidade de precisão do veneno ativo p/ um contexto fechado:
 * {tipo:"habilidade",id:"cc|cd|esq|lm"} | {tipo:"atributo",id} |
 * {tipo:"pericia",id,atributo} | {tipo:"social"} | {tipo:"sufocamento"}.
 * Resistência a veneno: sempre 0 (GAS p.75). */
export function penalidadeVenenoContexto(venenoId, contexto = {}) {
  const p = penalidadesVeneno(venenoId), c = obj(contexto);
  if (!p || sim(c.resistencia)) return 0;
  let total = p.geral ?? 0;
  if (c.tipo === "habilidade" && c.id === "lm") total += p.lm ?? 0;
  if (c.tipo === "atributo") {
    if (c.id === "agi") total += p.agilidade ?? 0;
    if (c.id === "for") total += p.forca ?? 0;
    if (c.id === "vig") total += p.vigor ?? 0;
    if (c.id === "int") total += p.inteligencia ?? 0;
    if (c.id === "per") total += p.percepcao ?? 0;
  }
  if (c.tipo === "pericia") {
    if (["acrobacia", "escapar", "furtividade"].includes(c.id))
      total += p.agilidade ?? 0;
    if (c.id === "concentracao") total += p.concentracao ?? 0;
    if (c.atributo === "per") total += p.percepcao ?? 0;
    if (c.atributo === "int" && c.id !== "concentracao")
      total += p.inteligencia ?? 0;
    if (c.atributo === "for") total += p.forca ?? 0;
  }
  if (c.tipo === "social") total += p.sociais ?? 0;
  if (c.tipo === "sufocamento") total += p.sufocamento ?? 0;
  return total;
}

/** Condição nomeada do veneno ativo (GAS p.80-86), estruturada:
 * só com efeito ativo (1ª falha) e sem encerrar. Sonífero só no
 * limiar de falhas (6/5/4 antes dos 3 sucessos); Especial
 * (Morte Rubra/Escorpião/Salamandra): Escorpião/Salamandra
 * paralisado no 1º turno de efeito (turnos:1, uma vez — marcador
 * paralisiaPrimeiroTurno no estado), 3 falhas paralisado e, no
 * turno seguinte (progressaoEspecial gravado pelo executor),
 * inconsciente com Vitalidade 0. Duração em horas/até tratado
 * não vira turno inventado: a condição vive com o veneno e sai
 * quando ele encerra (3 sucessos/antídoto). Veneno sem condição
 * nomeada = null (penalidade estruturada já vale; resto é cena). */
const VENENOS_ESPECIAIS_GAS = new Set(["morteRubra",
  "venenoDoEscorpiaoVermelho", "venenoDaSalamandraNegra"]);
export function condicaoVenenoGas(venenoId, estado = {}) {
  const p = penalidadesVeneno(venenoId), e = obj(estado);
  if (!p || sim(e.encerrado) || !sim(e.efeitoAtivo)) return null;
  const falhas = nn(e.falhas, 99);
  const base = { venenoId: p.venenoId, fonte: "GAS p. 80–86" };
  if (VENENOS_ESPECIAIS_GAS.has(p.venenoId)) {
    if (e.progressaoEspecial === "inconsciente")
      return { ...base, condicao: "inconsciente", vitZero: false,
        nota: "Inconsciente, Vitalidade 0; sem tratamento em até 3 dias, morre (GAS p. 84–86) — prazo/tratamento são da cena." };
    if (e.progressaoEspecial === "paralisado")
      return { ...base, condicao: "inconsciente", vitZero: true,
        progressao: "inconsciente",
        nota: "Turno seguinte às 3 falhas: inconsciente e Vitalidade reduzida a 0 (GAS p. 84–86)." };
    if (falhas >= 3)
      return { ...base, condicao: "paralisado", progressao: "paralisado",
        nota: "3 falhas de resistência: paralisado, cai ao chão (GAS p. 84–86)." };
    if (p.venenoId !== "morteRubra" && falhas === 1
      && e.paralisiaPrimeiroTurno !== true)
      return { ...base, condicao: "paralisado", turnos: 1,
        primeiroTurno: true,
        nota: "Paralisado devido à dor no primeiro turno de efeito (GAS p. 85–86)." };
    return null;
  }
  if (p.falhasParaInconsciente)
    return falhas >= p.falhasParaInconsciente
      ? { ...base, condicao: "inconsciente",
        nota: `Inconsciente após ${p.falhasParaInconsciente} falhas antes dos 3 sucessos; sono máx. 2 horas, acordar é cena/ação da mesa (GAS p. 78–82).` }
      : null;
  return p.condicao ? { ...base, condicao: p.condicao,
    nota: "Condição nomeada do veneno enquanto o efeito durar (GAS p. 80–84); sai quando o veneno encerra." } : null;
}

/* Efeitos Ninpou novos/revisados GAS p.48–56 — consequência
 * estruturada (2026-12-26). Posição de token/geometria segue
 * cena: aqui só o número/condição/proibição que o livro fecha. */
const nv10 = (v) => Math.max(1, Math.min(10, nn(v, 10) || 1));

/** Deslocamento a Vácuo (GAS p.49): +½ Espírito (p/ cima, LB
 * p.26) até o início do próximo turno; custo 2; Nv7 até 5 alvos
 * que desejem, custo 3 pago uma única vez. */
export function planoDeslocamentoVacuo(o = {}) {
  const c = obj(o), n = nv10(c.nivelUsado), esp = nn(c.espirito, 99);
  const maxAlvos = n >= 7 ? 5 : 1;
  const alvos = Math.max(1, nn(c.alvos, 99) || 1);
  return { ok: true, nivelUsado: n, bonusDeslocamento: Math.ceil(esp / 2),
    custoChakra: n >= 7 ? 3 : 2, maxAlvos,
    alvosAplicados: Math.min(alvos, maxAlvos),
    expiraInicioProximoTurno: true, fonte: "GAS p. 49",
    linhas: [`Deslocamento a Vácuo Nv ${n}: +${Math.ceil(esp / 2)} m de deslocamento (½ do Espírito ${esp}, p/ cima) até o início do próximo turno; ${n >= 7 ? "até 5 alvos que desejem, custo 3 único" : "1 alvo, custo 2"} (GAS p. 49). Envolto pelo elemento (ar/nado/deslizar) é da cena.`] };
}

/** Projetar (GAS p.49–50): alcance metade do comum do poder;
 * falha no Vigor (Dif comum −2) desloca em linha reta até o
 * grau de dano; Nv7 sem Bloqueio, desloca metade do tamanho
 * comum e falha crítica = Caído. Direção/posição são da cena.
 * Alcance comum: Doton curto 5+Esp (LB p.103), demais
 * disponíveis (Ninpou/Fuuton/Suiton) médio 10+2Esp (LB p.93);
 * metade p/ cima (LB p.27). Sem Espírito informado = null. */
export function consequenciaProjetar(o = {}) {
  const c = obj(o), n = nv10(c.nivelUsado);
  const falhou = !sim(c.sucessoVigor);
  const deslocaMetros = !falhou ? 0
    : n >= 7 ? Math.ceil(nn(c.tamanhoComum, 999) / 2)
    : nn(c.grauDano, 99);
  const alcanceComum = c.espirito == null ? null
    : c.poderId === "doton" ? 5 + nn(c.espirito, 99)
    : 10 + 2 * nn(c.espirito, 99);
  return { nivelUsado: n, falhou, deslocaMetros,
    alcanceMetros: alcanceComum === null ? null
      : Math.ceil(alcanceComum / 2),
    caido: n >= 7 && falhou && sim(c.erroCriticoVigor),
    semBloqueio: n >= 7, fonte: "GAS p. 49–50",
    nota: falhou
      ? `Projetar: deslocado ${deslocaMetros} m em linha reta (direção/posição do token é da cena)${n >= 7 && sim(c.erroCriticoVigor) ? "; falha crítica no Vigor: Caído" : "; não é derrubado pelo deslocamento"} (GAS p. 49–50).`
      : "Projetar: resistiu ao Vigor — sem deslocamento (GAS p. 49–50)." };
}

/** Purificar (GAS p.50): nível usado maior que o do efeito no
 * ambiente anula; empate = Espírito contra a Dif da substância
 * (sem Dif própria: Dif comum do poder que a criou ou do mestre);
 * veneno: nível×2 maior que o Venefício do produtor. Mundano é
 * critério do mestre (sem número inventado). */
export function compararPurificar(o = {}) {
  const c = obj(o), n = nv10(c.nivelUsado);
  const veneno = c.veneficioProdutor != null;
  const meu = veneno ? 2 * n : n;
  const dele = veneno ? nn(c.veneficioProdutor, 99)
    : nn(c.nivelEfeitoAmbiente, 99);
  const resultado = meu > dele ? "anula"
    : meu === dele ? "empate-teste" : "nao-anula";
  return { nivelUsado: n, veneno, meu, dele, resultado,
    fonte: "GAS p. 50",
    nota: resultado === "anula"
      ? `Purificar Nv ${n}: ${veneno ? `${meu} (nível×2) maior que o Venefício ${dele} do produtor — veneno purificado` : `nível maior que o efeito Nv ${dele} no ambiente — anulado`} (GAS p. 50).`
      : resultado === "empate-teste"
      ? `Purificar Nv ${n}: empate (${meu} × ${dele}) — teste de Espírito contra a Dif da substância (sem Dif própria: Dif comum do poder que a criou ou definida pelo mestre) (GAS p. 50).`
      : `Purificar Nv ${n}: ${meu} não supera ${dele} — não anula (GAS p. 50).` };
}

/** Flutuar (GAS p.54–55): Leque Gigante empunhado, sem obstáculo/
 * inimigo adjacente, Maestria + Usar Arma: Leque Gigante; custo
 * 5 (Kinobori incluso), Voo com precisão = Espírito, Alado,
 * sustentada, leque inutilizável; reação a queda (com ação de
 * movimento): ficar alado ou descer suavemente. */
export function planoFlutuar(o = {}) {
  const c = obj(o), esp = nn(c.espirito, 99);
  const motivos = [];
  if (!sim(c.temLeque)) motivos.push("exige o Leque Gigante empunhado");
  if (!sim(c.temMaestria)) motivos.push("exige Maestria (Fuuton ou o poder usado)");
  if (!sim(c.temUsarArmaLeque)) motivos.push("exige Usar Arma: Leque Gigante");
  if (sim(c.adjacente)) motivos.push("sem obstáculo ou inimigo adjacente");
  const descer = sim(c.reacaoQueda) && c.escolhaQueda === "descer";
  return { ok: motivos.length === 0, motivos, custoChakra: 5,
    vooPrecisao: esp, condicao: descer ? null : "alado",
    duracaoTipo: "sustentada", lequeInutilizavel: !descer,
    reacaoQueda: sim(c.reacaoQueda), fonte: "GAS p. 54–55",
    linhas: [motivos.length
      ? `Flutuar recusado: ${motivos.join("; ")} (GAS p. 54–55).`
      : descer
      ? "Flutuar (reação a queda): desce suavemente até o solo, sem ficar alado (GAS p. 54–55)."
      : `Flutuar: custo 5 (Kinobori incluso), Voo com precisão ${esp} (= Espírito), condição Alado, sustentada; o Leque Gigante fica inutilizável enquanto sustentar (GAS p. 54–55).`] };
}

/** Energizar* (GAS p.51–52): custo 3 por arma; Ambidestria
 * energiza as duas com uma ação pagando por arma; não junto de
 * outra técnica de suporte corporal (Juuken/Bisturi de Chakra);
 * arma especial não energiza salvo texto dela; Punho de Ferro
 * Energizado usa Espírito na tabela do dano de arma (sem bônus
 * de Espírito no cálculo). Termina ao guardar; projétil no fim
 * do turno após arremessar (cena/estado sustentado). */
export function planoEnergizarGas(o = {}) {
  const c = obj(o), armas = Math.max(1, Math.min(2, nn(c.armas, 9) || 1));
  const motivos = [];
  if (armas === 2 && !sim(c.ambidestria))
    motivos.push("energizar as duas armas exige Ambidestria (pagando o custo de cada arma)");
  if (["juuken", "bisturi"].includes(c.suporteAtivo))
    motivos.push(`não pode usar junto com ${c.suporteAtivo === "juuken" ? "Juuken" : "Bisturi de Chakra"} (outra técnica de suporte corporal)`);
  if (sim(c.armaEspecial) && !sim(c.armaPermiteEnergizar))
    motivos.push("arma especial não pode ser energizada, salvo se o texto dela permitir");
  const esp = nn(c.espirito, 99);
  // Logo após Criar Arma do mesmo elemento: ação livre
  // (LB p.100; GAS p.52); fora disso, parcial (cabeçalho).
  const acao = sim(c.aposCriarArmaMesmoElemento) ? "livre" : "parcial";
  return { ok: motivos.length === 0, motivos, armas, acao,
    custoChakra: 3 * armas, fonte: "GAS p. 51–52",
    danoArmaPunhoEnergizado: sim(c.punhoDeFerro)
      ? punhoDeFerroDanoArma(esp) : null,
    linhas: [motivos.length
      ? `Energizar recusado: ${motivos.join("; ")} (GAS p. 51–52).`
      : `Energizar: ${armas} arma(s)/membro(s), custo ${3 * armas} (3 por arma), sustentada; Espírito pode substituir Força/Destreza no dano; bloqueia projéteis; termina ao guardar a arma (projétil: fim do turno após arremessar)${sim(c.punhoDeFerro) ? `; Punho de Ferro Energizado: dano de arma ${punhoDeFerroDanoArma(esp)} pela tabela com Espírito ${esp}, sem bônus de Espírito` : ""} (GAS p. 51–52).`] };
}

/** Inflamável* (GAS p.53–54): modo meta (padrão: Canhão Katon/
 * Raiton, dano do Canhão +2, área do Inflamável; Nv8 qualquer
 * efeito Katon/Raiton instantâneo de alcance comum; sem meta-
 * aptidões) e modo contínuo (custo = nível usado; Katon/Raiton
 * dentro = combustão à queima-roupa, dano comum, Concentração
 * Dif comum ou a técnica falha; depois encerra; Nv8 qualquer
 * faísca). Identificar: Ciências Naturais Dif comum, livre. */
export function planoInflamavelGas(o = {}) {
  const c = obj(o), n = nv10(c.nivelUsado), esp = nn(c.espirito, 99);
  const modo = c.modo === "continuo" ? "continuo" : "meta";
  const difComum = 9 + n + Math.ceil(esp / 2);
  const danoComum = n + Math.ceil(esp / 2);
  if (modo === "continuo")
    return { ok: true, modo, nivelUsado: n, custoChakra: n,
      difConcentracao: difComum, danoComum, encerraAposCombustao: true,
      qualquerFaisca: n >= 8, difIdentificar: difComum,
      fonte: "GAS p. 53–54",
      linhas: [`Inflamável contínuo Nv ${n}: custo ${n} (nível usado), área perigosa; Katon/Raiton dentro = combustão à queima-roupa (dano comum ${danoComum}) e Concentração Dif ${difComum} ou a técnica falha; após a combustão o efeito encerra${n >= 8 ? "; Nv8: qualquer faísca ignora" : ""}; identificar: Ciências Naturais Dif ${difComum}, ação livre (GAS p. 53–54).`] };
  const motivos = [];
  const metas = Array.isArray(c.metaAtivas) ? c.metaAtivas : [];
  if (metas.length) motivos.push("não é possível usar meta-aptidões com Inflamável");
  const poderOk = ["katon", "raiton"].includes(c.poderCombustao);
  const efeitoOk = c.efeitoCombustaoId === "canhao"
    || (n >= 8 && sim(c.instantaneoAlcanceComum));
  if (c.efeitoCombustaoId != null && !(poderOk && efeitoOk))
    motivos.push(n >= 8
      ? "combustão só com efeito Katon/Raiton instantâneo de alcance comum"
      : "combustão só com Canhão Katon/Raiton (Nv8 libera outros efeitos)");
  // Custo meta = 3 + chakra do efeito de combustão (LB p.108;
  // GAS p.53): sem o custo da combustão informado, null honesto
  // (nunca 3 fixo). Ação: Inflamável movimento, combustão padrão.
  const custoCombustao = typeof c.custoCombustao === "number"
    && Number.isFinite(c.custoCombustao)
    ? Math.max(0, Math.floor(c.custoCombustao)) : null;
  return { ok: motivos.length === 0, motivos, modo, nivelUsado: n,
    custoChakra: custoCombustao === null ? null : 3 + custoCombustao,
    acaoInflamavel: "movimento", acaoCombustao: "padrao",
    danoDelta: 2, difIdentificar: difComum, fonte: "GAS p. 53–54",
    linhas: [motivos.length
      ? `Inflamável (meta) recusado: ${motivos.join("; ")} (GAS p. 53–54).`
      : `Inflamável (meta) Nv ${n}: movimento cria a área, padrão Canhão Katon/Raiton gera a combustão nela, dano do Canhão +2, tipo fogo; custo 3 + chakra da combustão${custoCombustao === null ? " (informe o custo da combustão)" : ` = ${3 + custoCombustao}`}; sem meta-aptidões${n >= 8 ? "; Nv8: qualquer efeito Katon/Raiton instantâneo de alcance comum" : ""} (GAS p. 53–54).`] };
}

/** Onda Explosiva* (GAS p.55): gastar a ação de movimento evita
 * o −3 em CD com inimigo próximo, mas sem benefício de Aptidões
 * de Técnica; Potencializar nunca; Nv8 falha no Vigor = Caído.
 * Empurrão até o limite da área é posição/cena. */
export function planoOndaExplosivaGas(o = {}) {
  const c = obj(o), n = nv10(c.nivelUsado);
  const metas = Array.isArray(c.metaAtivas) ? c.metaAtivas : [];
  const movimento = sim(c.gastarMovimento);
  // Efeito de Nível 5 (LB p.102; GAS p.55, seção Nv5): abaixo
  // do mínimo não é uso válido do efeito.
  if (n < 5) return { ok: false, nivelUsado: n, nivelMinimoEfeito: 5,
    gastarMovimento: movimento, evitaMenos3: false,
    semBeneficioTecnica: movimento, potencializarProibido: true,
    metaRecusadas: metas, caidoNaFalha: false, fonte: "GAS p. 55",
    linhas: [`Onda Explosiva é efeito de Nível 5 (LB p. 102; GAS p. 55) — Nv usado ${n} abaixo do mínimo.`] };
  return { ok: true, nivelUsado: n, nivelMinimoEfeito: 5,
    gastarMovimento: movimento,
    evitaMenos3: movimento, semBeneficioTecnica: movimento,
    potencializarProibido: true,
    metaRecusadas: metas.filter((m) => m === "potencializar" || movimento),
    caidoNaFalha: n >= 8, fonte: "GAS p. 55",
    linhas: [`Onda Explosiva Nv ${n}: dano comum, Vigor Dif comum −2 ou empurrado até o limite da área (posição é da cena)${n >= 8 ? "; falha no Vigor também fica Caído" : ""}; Potencializar proibido${movimento ? "; ação de movimento gasta: sem −3 em CD por inimigo próximo e sem benefício de Aptidões de Técnica" : "; pode gastar a ação de movimento p/ evitar o −3 em CD (aí sem Aptidões de Técnica)"} (GAS p. 55).`] };
}
