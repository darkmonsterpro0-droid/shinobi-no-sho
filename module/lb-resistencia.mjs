// Livro Básico — resistência → condição/duração (lote 2026-12-26).
// Puro/testável: quem rola/aplica é documents.mjs. Só condição que o
// livro nomeia; efeito sem condição fechada devolve condicoes: [] e
// nota assistida (cena/mesa), nunca condição inventada.
const nv = (n) => Math.min(10, Math.max(1, Math.trunc(Number(n)) || 1));
const c = (id, turnos = null) => ({ id, turnos });

/**
 * Magen (LB p.233–239): tipo define duração geral — compulsão
 * contínua até libertar, aflição 2 turnos, fantasma pelo texto.
 * Evoluções pelo nível USADO do efeito.
 */
export function planoMagenEfeito(efeitoId, nivelUsado) {
  const n = nv(nivelUsado);
  const P = (tipo, condicoes, nota, extra = {}) =>
    ({ tipo, condicoes, nota, fonte: "LB p. 233–239", ...extra });
  switch (efeitoId) {
    case "extase": return P("compulsao", [c("fascinado")],
      "Êxtase: fascinado; repetível na cena, 1 turno de imunidade após libertar (LB p. 235).");
    case "amedrontar": return P("aflicao",
      [c(n >= 8 ? "aterrorizado" : n >= 5 ? "amedrontado" : "assustado", 2)],
      "Amedrontar: assustado (Nv 5 amedrontado, Nv 8 aterrorizado), aflição 2 turnos (LB p. 235).");
    case "confundir": return P("compulsao", [c("confuso")],
      "Confundir: confuso enquanto durar (LB p. 236).");
    case "fadigar": return P("aflicao",
      [c(n >= 5 ? "exausto" : "fatigado", 2)],
      "Fadigar: fatigado (Nv 5 exausto), não acumula p/ exausto/inconsciente, aflição 2 turnos (LB p. 236).");
    case "segurar": return P("compulsao",
      n >= 10 ? [c("agarrado"), c("indefeso")] : [c("agarrado")],
      "Segurar: efeitos de Agarrado (Nv 10 indefeso); Lutador imune até Nv 5 (LB p. 236).",
      { imuneLutador: n < 6 });
    case "adormecer": {
      const turnos = n >= 9 ? 3 : n >= 6 ? 4 : 5;
      return P("compulsao", [c("fatigado", turnos)],
        `Adormecer: fatigado por ${turnos} turnos e inconsciente no fim do ${turnos}º turno, permanecendo enquanto o efeito durar (LB p. 236).`,
        { transicao: { efeito: "adormecer", para: "inconsciente",
            momento: "fimTurnoVitima" } });
    }
    case "anularSentido": return P("compulsao", [],
      "Anular Sentido: sentido escolhido na cena — audição −2 Procurar/Prontidão auditivos (Nv 6 surdo), olfato sem cheiro, visão camuflagem parcial (Nv 6 total, Nv 9 cego) (LB p. 236).");
    case "desequilibrar": return P("aflicao", [c("caido", n >= 6 ? 2 : 1)],
      "Desequilibrar: caído e não se levanta até o fim do próximo turno (Nv 6: dois turnos) (LB p. 236–237).");
    case "desorientar": return P("compulsao", [],
      "Desorientar: fracasso automático em Rastrear, anda em círculos; sensor +2 p/ identificar (LB p. 237).");
    case "falsaVelocidade": return P("fantasma", [],
      "Falsa Velocidade: finta (padrão, ou movimento com Ponto Cego), 2 de chakra/uso; ao atacar, alvo testa Notar Genjutsu ou fica fintado contra o ataque; até o fim do turno (LB p. 237).");
    case "falsaPosicao": return P("fantasma", [],
      "Falsa Posição: ao ser atacado, inimigo testa Notar Genjutsu ou você tem camuflagem parcial (Nv 7 total) pelo resto da cena; sustentada (LB p. 237).");
    case "aliviamento": return P("aflicao",
      [c("desprevenido", n >= 7 ? 3 : 2)],
      "Aliviamento: desprevenido pelo efeito (Nv 7: 3 turnos; Nv 10 não pode ser resistido); ao ser atacada percebe, penalidades ficam (LB p. 237).",
      { irresistivel: n >= 10 });
    case "petrificar": return P("compulsao",
      n >= 10 ? [c("impedido"), c("indefeso")]
        : n >= 7 ? [c("impedido")] : [c("lento")],
      "Petrificar: lento e, do início do 2º turno sob o efeito, impedido (Nv 7 impedido imediato; Nv 10 paralisado = impedido+indefeso) (LB p. 238).",
      n < 7 ? { transicao: { efeito: "petrificar", para: "impedido",
        momento: "inicioTurnoVitima" } } : {});
    case "paralisar": return P("compulsao", [c("impedido"), c("indefeso")],
      "Paralisar: imóvel (só fala) e indefeso; golpe de misericórdia quebra a ilusão (Nv 9 não quebra) (LB p. 238).");
    case "adoecer": return P("compulsao",
      [c("tonto"), ...(n >= 10 ? [c("exausto")] : n >= 8 ? [c("fatigado")] : [])],
      "Adoecer: tonto (Nv 8 +fatigado, Nv 10 +exausto) enquanto durar (LB p. 238).");
    case "atordoar": return P("aflicao",
      [c("atordoado", 1), ...(n >= 8 ? [c("desprevenido", 1)] : [])],
      "Atordoar: atordoado até o fim do próximo turno (Nv 8 +desprevenido); repetível na cena (LB p. 238).");
    default: return null;
  }
}

/**
 * Magen multi-alvo (LB p.234; decisão Ricardo 2026-12-26: todos
 * os marcados com T): com 2+ alvos a Dif cai −(2+n), n = nº de
 * alvos; 1 alvo mantém a Dif base. Dif inválida → null.
 */
export function difMagenMultiAlvo(difBase, quantidadeAlvos) {
  const dif = Number(difBase);
  if (difBase === null || difBase === undefined || !Number.isFinite(dif))
    return null;
  const n = Math.max(0, Math.trunc(Number(quantidadeAlvos)) || 0);
  return n >= 2 ? dif - (2 + n) : dif;
}

/**
 * Dúvida 2 (Ricardo 2026-12-26) — transição automática guardada
 * na flag da condição inicial do Magen: Adormecer fatigado/exausto
 * → inconsciente no fim do último turno (LB p. 236); Petrificar
 * lento → impedido no início do 2º turno sob o efeito (LB p. 238).
 * Só os pares do livro valem; resto (forjado) devolve null. A
 * contagem mora na própria condição: Kai/dano removendo ela mata
 * a transição junto do vínculo.
 */
const TRANSICOES_MAGEN = {
  adormecer: { de: ["fatigado", "exausto"], para: "inconsciente",
    momento: "fimTurnoVitima" },
  petrificar: { de: ["lento"], para: "impedido",
    momento: "inicioTurnoVitima" }
};
export function normalizarTransicaoMagen(bruto, condicaoId) {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto))
    return null;
  const regra = TRANSICOES_MAGEN[bruto.efeito];
  if (!regra || bruto.para !== regra.para
    || !regra.de.includes(condicaoId)) return null;
  const sob = typeof bruto.turnosSobEfeito === "number"
    && Number.isFinite(bruto.turnosSobEfeito)
    ? Math.min(99, Math.max(0, Math.floor(bruto.turnosSobEfeito))) : 0;
  return { efeito: bruto.efeito, para: regra.para,
    momento: regra.momento, turnosSobEfeito: sob };
}

/**
 * Início de turno da vítima (Petrificar): conta 1 turno sob o
 * efeito e aplica impedido ao chegar no 2º. Aplicado durante o
 * turno dela, a flag já nasce com turnosSobEfeito 1 (aquele turno
 * é o 1º), então o próximo início transiciona.
 */
export function transicaoMagenTurno(bruto) {
  const t = normalizarTransicaoMagen(bruto, "lento");
  if (!t || t.momento !== "inicioTurnoVitima")
    return { aplicar: false, turnosSobEfeito: 0 };
  const sob = t.turnosSobEfeito + 1;
  return { aplicar: sob >= 2, turnosSobEfeito: sob };
}

/**
 * Efeitos comuns LB com resistência e condição nomeada no texto.
 * Empurrão/posição (Correnteza/Onda) é cena: sem condição.
 */
export function planoResistenciaEfeitoLB(efeitoId, nivelUsado) {
  const n = nv(nivelUsado);
  switch (efeitoId) {
    case "descarga": return { condicoes: [c("atordoado", 1)],
      nota: "Descarga: se causar dano, Vigor Dif do poder −3 ou atordoado até o fim do próximo turno (LB p. 110).",
      fonte: "LB p. 110", exigeDano: true };
    case "restringente": return { condicoes: [c("lento")],
      nota: "Restringente: pés presos, lento; ação livre + Força Dif do poder p/ se livrar até o fim do turno (LB p. 93, 95).",
      fonte: "LB p. 93, 95" };
    case "nuvem": return { condicoes: [c("lento")],
      nota: `Nuvem: ${n} de dano fixo (1/nível usado) + lento; dureza imaginária dispersa (LB p. 97).`,
      fonte: "LB p. 97", danoFixo: n };
    case "correnteza": return { condicoes: [],
      nota: "Correnteza: empurra até o fim da onda; +1 concussão se colidir — posição é da cena (LB p. 97–98).",
      fonte: "LB p. 97–98" };
    case "ondaExplosiva": return { condicoes: [],
      nota: "Onda Explosiva: vítimas empurradas até o limite da área — posição é da cena (LB p. 98).",
      fonte: "LB p. 98" };
    case "tremor": return { condicoes: [c("caido")],
      nota: "Tremor: quem falhar na defesa cai; ação de movimento + Acrobacia imediato p/ ficar de pé (LB p. 103–104).",
      fonte: "LB p. 103–104" };
    case "algemar": return { condicoes: [c("impedido")],
      nota: "Algemar: impedido enquanto concentrar; destrói as algemas (dureza do poder) ou Força/Escapar ação padrão (LB p. 98).",
      fonte: "LB p. 98" };
    case "prisaoDeAgua": return { condicoes: [c("impedido"), c("indefeso")],
      nota: "Prisão de Água: paralisado (respira e fala) enquanto concentrar; Força Dif do poder ou Vigor Dif −2 p/ mobilidade (LB p. 112).",
      fonte: "LB p. 112" };
    default: return null;
  }
}

/**
 * Sangrando do crítico letal (Ricardo 2026-12-26, do zero):
 * 1 nível por cada 4 de dano base, mín. 1 (LB p.258/278), e
 * acumula de todas as formas — outro crítico ou outra fonte
 * soma no total vigente (quem soma é aplicarSangrando).
 * Regra opcional GAS p.96-97 ligada: a quantidade é pelo tipo
 * de dano da arma — Corte 1/4 (Cimitarra 1/3, GAS p.61),
 * Esmagamento/Perfuração 1 (+ Debilitado, na nota); outro tipo
 * ou sem tipo segue o padrão 1/4. Mesmo crítico não conta duas
 * vezes; Sucção soma fora daqui. Entrada forjada não cunha.
 */
export function niveisSangrandoCritico({ critico, letal, danoBase,
  tipoDano, armaId, especializacaoAtiva } = {}) {
  if (critico !== true || letal !== true) return 0;
  const base = typeof danoBase === "number" && Number.isFinite(danoBase)
    ? Math.min(999, Math.max(0, Math.trunc(danoBase))) : 0;
  if (especializacaoAtiva === true && typeof tipoDano === "string") {
    const tipo = tipoDano.trim().toLowerCase().split("/")[0].trim();
    if (tipo === "esmagamento" || tipo === "perfuração"
      || tipo === "perfuracao") return 1;
    if (tipo === "corte" && armaId === "cimitarra")
      return Math.max(1, Math.floor(base / 3));
  }
  return Math.max(1, Math.floor(base / 4));
}
