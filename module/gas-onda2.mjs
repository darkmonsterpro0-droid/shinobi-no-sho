/** gas-onda2.mjs — GAS segunda onda (2026-12-26): planos puros das
 * formas/recargas de Senjutsu (p.16-21), trava do Desastre (p.55-56),
 * penalidades estruturadas dos venenos (p.77-86) e validação da
 * Técnica Acelerada no uso (p.38). Sem inventar: número que o livro
 * não fecha vira nota/TODO, nunca débito. Divisões p/ cima (LB p.26).
 * Condição (fatigado/confuso/cego...) continua pelo Token HUD
 * (decisão Ricardo) — aqui só o número/rótulo fechado do livro. */
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const nn = (v, teto = 999) => Math.min(teto, Math.max(0,
  Math.floor(typeof v === "number" && Number.isFinite(v) ? v : 0)));
const sim = (v) => v === true;

/** Chakra Senjutsu máximo: ½ do maior entre Vigor/Espírito (GAS p.16). */
export const chakraSenjutsuMaximo = (vigor, espirito) =>
  Math.ceil(Math.max(nn(vigor, 99), nn(espirito, 99)) / 2);

/** Formas alternativas/recargas do Senjutsu (GAS p.16-21).
 * Excedente Nv2 (pode passar do máximo na cena) e Surto só-entrar
 * (já no modo recusa sem consumir): decisões Ricardo 2026-12-26. */
export function planoRecargaSenjutsu(forma, o = {}) {
  const c = obj(o), max = chakraSenjutsuMaximo(c.vigor, c.espirito);
  const base = { ok: true, forma, fonte: "GAS p. 16–21", maximo: max };
  switch (forma) {
    case "cloneAbsorve": {
      // Kage Bunshin (Clone Verdadeiro): até 2 clones absorvem e ao
      // dissipar a energia vem, entrando instantaneamente (p.17).
      const clones = Math.min(2, Math.max(1, nn(c.clones, 9) || 1));
      return { ...base, clones, pontos: max, acao: "livre",
        entraModoEremita: true,
        linhas: [`Kage Bunshin absorvendo: ${clones} clone(s) (máx. 2) em lugar tranquilo; ao dissipar, a energia vem ao corpo com todos os pontos (${max}) e entra no Modo Eremita instantaneamente (GAS p. 17). Sem redução de dano do Comandar Parceiro p/ esses clones.`] };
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
        linhas: [`Recarga Mokuton: ação ${acao === "padrao" ? "padrão" : acao === "movimento" ? "de movimento (Mokuton 8)" : "livre (Mokuton 9)"} ganha Chakra Senjutsu até o máximo (${max}); 1× a cada 3 turnos, usar recomeça a contagem (GAS p. 17).`] };
    }
    case "concentracaoFurtiva":
      return { ...base, teste: "Furtividade ou Disfarce", contra: "Prontidão",
        entraModoEremita: true,
        linhas: ["Concentração Furtiva: sem rodada de surpresa, Furtividade ou Disfarce contra a Prontidão de todos os adversários; sucesso esconde a concentração e entra no Modo Eremita no início do 1º turno; quebrar a concentração perde o benefício (GAS p. 17)."] };
    case "sensorMaximizado": {
      // Nv3: completa + 2 CS, 50 m/Esp até fim do próximo turno;
      // concentração mantém (p.19).
      if (nn(c.nivel, 3) < 3) return { ok: false, forma, fonte: base.fonte,
        motivo: "Sensor Senjutsu Maximizado é do Senjutsu Nível 3 (GAS p. 19)." };
      const alcanceMetros = 50 * nn(c.espirito, 99);
      return { ...base, acao: "completa", custoSenjutsu: 2, alcanceMetros,
        linhas: [`Sensor Senjutsu Maximizado: ação completa + 2 de Chakra Senjutsu, alcance ${alcanceMetros} m (50 m × Espírito) até o fim do próximo turno; concentração mantém, quebrar volta a durar até o fim do próximo turno (GAS p. 19). Detecção é cena/sensores, sem identidade/quantidade.`] };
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
  morteRubra: { geral: -3, danoFalhaResistencia: 15 },
  venenoDoEscorpiaoVermelho: { condicao: "paralisado" },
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
