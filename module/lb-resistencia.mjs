// Livro Básico — resistência → condição/duração (lote 2026-12-26).
// Puro/testável: quem rola/aplica é documents.mjs. Só condição que o
// livro nomeia; efeito sem condição fechada devolve condicoes: [] e
// nota assistida (cena/mesa), nunca condição inventada.
const nv = (n) => Math.min(10, Math.max(1, Math.trunc(Number(n)) || 1));
const c = (id, turnos = null) => ({ id, turnos });

/**
 * Magen (LB p.233–238): tipo define duração geral — compulsão
 * contínua até libertar, aflição 2 turnos, fantasma pelo texto.
 * Evoluções pelo nível USADO do efeito.
 */
export function planoMagenEfeito(efeitoId, nivelUsado, sentido = null) {
  const n = nv(nivelUsado);
  const P = (tipo, condicoes, nota, extra = {}) =>
    ({ tipo, condicoes, nota, fonte: "LB p. 233–238", ...extra });
  switch (efeitoId) {
    case "extase": return P("compulsao", [c("fascinado")],
      "Êxtase: fascinado; repetível na cena, 1 turno de imunidade após libertar (LB p. 235).",
      { repetivelNaCena: true });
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
    case "anularSentido": {
      // Lote LB 2026-12-27: escolha do sentido -> condição/vínculo.
      // Sem escolha válida, assistido (não inventa sentido).
      // Sentido especial só na evolução Nv 9 (LB p. 236).
      const s = ["visao", "audicao", "olfato"].includes(sentido)
        || (sentido === "especial" && n >= 9) ? sentido : null;
      if (!s) return P("compulsao", [],
        "Anular Sentido: escolha o sentido (visão/audição/olfato; Nv9 especial) — audição −2 Procurar/Prontidão auditivos (Nv 6 surdo), olfato sem cheiro, visão camuflagem parcial (Nv 6 total, Nv 9 cego) (LB p. 236).",
        { exigeSentido: true });
      const cond = s === "visao" && n >= 9 ? [c("cego")]
        : s === "audicao" && n >= 6 ? [c("surdo")]
        : s === "visao" ? [c("ofuscado")] : [c("debilitado")];
      return P("compulsao", cond,
        `Anular Sentido (${s}): ${s === "visao" ? (n >= 9 ? "cego" : n >= 6 ? "camuflagem total contra ele (ofuscado como estado)" : "camuflagem parcial contra ele (ofuscado como estado)") : s === "audicao" ? (n >= 6 ? "surdo" : "-2 Procurar/Prontidão auditivos (debilitado como estado)") : s === "olfato" ? "sem cheiro (debilitado como estado; sensor olfato desligado pelo vínculo)" : "sentido especial anulado pelo vínculo (debilitado como estado)"} enquanto durar (LB p. 236).`,
        { sentidoAnulado: s });
    }
    case "desequilibrar": return P("aflicao", [c("caido", n >= 6 ? 2 : 1)],
      "Desequilibrar: caído e não se levanta até o fim do próximo turno (Nv 6: dois turnos) (LB p. 236–237).");
    case "desorientar": return P("compulsao", [],
      `Desorientar: fracasso automático em Rastrear, anda em círculos; sensor +2 p/ identificar${n >= 6 ? "; Nv 6 multi-alvo sem penalidade na Dif" : ""}${n >= 9 ? "; Nv 9 pode ser usado como Aflição (escolha da cena)" : ""} (LB p. 237).`,
      { ...(n >= 6 ? { multiAlvoSemPenalidadeDif: true } : {}),
        ...(n >= 9 ? { podeAflicao: true } : {}) });
    case "falsaVelocidade": return P("fantasma", [],
      "Falsa Velocidade: finta (padrão, ou movimento com Ponto Cego), 2 de chakra/uso; ao atacar, alvo testa Notar Genjutsu ou fica fintado contra o ataque; até o fim do turno (LB p. 237).");
    case "falsaPosicao": return P("fantasma", [],
      "Falsa Posição: ao ser atacado, inimigo testa Notar Genjutsu ou você tem camuflagem parcial (Nv 7 total) pelo resto da cena; se acertar através da camuflagem, novo Notar — sucesso encerra p/ esse inimigo no resto da cena; Nv 10 erro pode ser forçado p/ direção à sua escolha; sustentada (LB p. 237).");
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
      "Atordoar: atordoado até o fim do próximo turno (Nv 8 +desprevenido); repetível na cena (LB p. 238).",
      { repetivelNaCena: true });
    default: return null;
  }
}

/**
 * Magen multi-alvo (LB p.234; decisão 18 Ricardo 2026-12-28 segue o livro; todos
 * os marcados com T): com 2+ alvos a Dif cai −(1+n), n = nº de
 * alvos; 1 alvo mantém a Dif base. Dif inválida → null.
 */
export function difMagenMultiAlvo(difBase, quantidadeAlvos) {
  const dif = Number(difBase);
  if (difBase === null || difBase === undefined || !Number.isFinite(dif))
    return null;
  const n = Math.max(0, Math.trunc(Number(quantidadeAlvos)) || 0);
  return n >= 2 ? dif - (1 + n) : dif;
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
    case "restringente": return {
      condicoes: [c(n >= 6 ? "impedido" : "lento")],
      nota: `Restringente: pés presos, ${n >= 6 ? "impedido (Nv6)" : "lento"} (Voo imune); ação livre + Escapar ou Força Dif do poder p/ se livrar até o fim do turno; ataque em área na região retira o efeito (LB p. 97).`,
      fonte: "LB p. 97", imuneVoo: true,
      libertacao: { acao: "livre", testes: ["escapar", "forca"],
        dif: "padrao" } };
    case "nuvem": return { condicoes: [c("lento")],
      nota: `Nuvem: início do turno do usuário, Vigor Dif padrão-2 ou ${n >= 10 ? 2 * n : n} de dano fixo${n >= 10 ? " (Nv10 dobrado, dureza+3)" : " (1/nível usado)"} + lento; usuário imune, sem contato entre turnos sem efeito; dureza imaginária dispersa (LB p. 100).`,
      fonte: "LB p. 100", danoFixo: n >= 10 ? 2 * n : n,
      durezaBonus: n >= 10 ? 3 : 0, momento: "inicioTurnoUsuario",
      usuarioImune: true };
    case "correnteza": return { condicoes: n >= 8 ? [c("atordoado", 1)] : [],
      nota: `Correnteza: Vigor Dif padrão-2 ou empurrado até o fim da onda (+1 concussão se colidir — posição/colisão da cena)${n >= 8 ? "; Nv8 colisão atordoa até fim do próximo turno" : ""} (LB p. 101).`,
      fonte: "LB p. 101", exigeColisao: n >= 8,
      danoConcussaoColisao: 1 };
    case "ondaExplosiva": return { condicoes: n >= 8 ? [c("caido")] : [],
      nota: `Onda Explosiva: Vigor Dif padrão-2 ou empurrado até o limite da área (posição da cena)${n >= 8 ? "; Nv8 falha = caído" : ""} (LB p. 98).`,
      fonte: "LB p. 98" };
    case "coluna": return { condicoes: n >= 10 ? [c("debilitado", 1)] : [],
      nota: `Coluna: dano 2xnível na área${n >= 10 ? "; Nv10 mini-colunas cercam: Prontidão ou defesa debilitada -2 (debilitado 1 turno como estado)" : n >= 7 ? "; Nv7 pode dividir em mini-colunas de 1m" : ""} (LB p. 96–97).`,
      fonte: "LB p. 99-100", resistenciaTeste: n >= 10 ? "prontidao" : null,
      // Dif padrão sempre que a vítima testa resistência (LB p. 93).
      resistenciaDif: n >= 10 ? "padrao" : null,
      exigeTesteResistencia: n >= 10 };
    case "soproDestrutivo": return { condicoes: [],
      nota: `Sopro Destrutivo: dano comum em cone${n >= 7 ? "; Nv7 Esquiva/Antecipar bem-sucedida ainda testa Acrobacia ou dano grau 1" : ""}${n >= 10 ? "; Nv10 grau remanescente 2 se grau do ataque >=2" : ""} — grau é do fluxo de dano (LB p. 100-101).`,
      fonte: "LB p. 100-101", grauRemanescente: n >= 10 ? 2 : n >= 7 ? 1 : 0,
      resistenciaTeste: n >= 7 ? "acrobacia" : null,
      resistenciaDif: n >= 7 ? "padrao" : null,
      aceleradoSucessoAutomatico: n >= 7 };
    case "colisaoDeOndas": {
      const danoBase = n >= 10 ? 18 : n >= 8 ? 14 : 10;
      return { condicoes: [c("impedido"), c("sufocamento")],
        nota: `Colisão de Ondas: falhou na defesa = capturado na onda (impedido), sufocamento dano fixo = dano base ${danoBase}; Atletismo movimento p/ superfície ou padrão sem teste${n >= 10 ? " (Nv10 sem padrão)" : ""}; construções dobro (LB p. 112–113).`,
        fonte: "LB p. 112–113", danoBase,
        sufocamento: { dif: null, danoFixo: danoBase } };
    }
    case "venenoso": return { condicoes: [],
      nota: "Venenoso: névoa com veneno de Venefício até nível II, sem dano, garante injeção e consome o veneno — item veneno escolhido na ficha é o estado (LB p. 105).",
      fonte: "LB p. 105", exigeItemVeneno: true };
    case "tremor": return { condicoes: [c("caido")],
      nota: "Tremor: quem falhar na defesa cai; ação de movimento + Acrobacia imediato p/ ficar de pé (LB p. 103–104).",
      fonte: "LB p. 103–104" };
    case "algemar": return { condicoes: [c("impedido")],
      nota: `Algemar: impedido enquanto concentrar; destrói as algemas (dureza do poder) ou Força/Escapar ação padrão${n >= 10 ? "; Nv10 até 3 alvos a 5m entre si, 2× nos mesmos = indefesos" : ""} (LB p. 102).`,
      fonte: "LB p. 102", alvosMax: n >= 10 ? 3 : 1,
      indefesoAposDuasAplicacoes: n >= 10,
      libertacao: { acao: "padrao", testes: ["forca", "escapar"] } };
    case "prisaoDeAgua": return { condicoes: [c("impedido"), c("indefeso")],
      nota: "Prisão de Água: paralisado (respira e fala) enquanto concentrar mantendo contato; metade da dureza comum; libertação ação padrão Força Dif padrão ou Vigor Dif padrão-2 p/ mobilidade e atacar a prisão por dentro; golpe de misericórdia é absorvido e desfaz a prisão (LB pp.112-113).",
      fonte: "LB p. 112-113", durezaFracao: 0.5, contatoMantido: true,
      libertacao: { acao: "padrao", difForca: "padrao",
        difVigor: "padrao-2" } };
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

/** Êxtase/Fascinar (LB p.233-234, 80): 1 turno de imunidade após
 * libertar; estado com expiração no início do turno da vítima. */
export function planoImunidadeExtase({ libertou = false } = {}) {
  return libertou === true
    ? { turnos: 1, fonte: "LB p. 235",
        nota: "Imune a Êxtase/Fascinar por 1 turno após libertar (LB p. 235)." }
    : null;
}
/** Sobreposição de genjutsu (LB p.235): não acumula Aflição/
 * Compulsão; genjutsu novo sobre vítima já iludida cancela o
 * anterior e sobrepõe — o livro NÃO condiciona à maior Dif
 * (regra antiga inventada, removida R22). Quem remove a
 * condição anterior ao aplicar a nova é o executor. */
export function planoSobreposicaoGenjutsu({ difAtual = null, difNovo = null } = {}) {
  const a = difAtual !== null && Number.isFinite(Number(difAtual)) ? Number(difAtual) : null;
  const n = difNovo !== null && Number.isFinite(Number(difNovo)) ? Number(difNovo) : null;
  if (n === null) return { aplica: false, motivo: "Dif do novo genjutsu não consta." };
  return { aplica: true, difVigente: n, cancelaAnterior: a !== null,
    fonte: "LB p. 235",
    nota: a === null ? "Sem genjutsu vigente: novo aplica (LB p. 235)."
      : "Sobreposição: ilusão anterior cancelada, nova sobrepõe (LB p. 235)." };
}
/** Fuuinjutsu avançado (LB p.115-119): consequência onde o texto
 * fecha número; armadilha/ilusão/ritual seguem cena honesta. */
export function planoFuuinjutsuAvancado(efeitoId, nivelUsado, ctx = {}) {
  const n = nv(nivelUsado);
  const esp = Math.max(0, Math.trunc(Number(ctx?.espirito)) || 0);
  // Dif de ativação/notar é pelo nível do PODER, não o usado
  // (LB pp. 116-117); sem nivelPoder informado, cai no usado.
  const nivelPoder = Math.min(10, Math.max(1,
    Math.trunc(Number(ctx?.nivelPoder)) || n));
  const intel = Math.max(0, Math.trunc(Number(ctx?.inteligencia)) || 0);
  const base = { condicoes: [], danoBase: 0, drenoChakra: 0,
    durezaImaginaria: 0, completa: false, fonte: "LB p. 115-119" };
  switch (efeitoId) {
    case "misshi": return { ...base, fonte: "LB p. 115-116",
      nota: "Misshi: mensagem até 20 palavras, assinatura conhecida ativa e autodestrói; usuário sabe da reprodução (cena) (LB p.115-116)." };
    case "bakudan": return { ...base, area: true, danoBase: 2 * n,
      fonte: "LB p. 116", difAtivacao: 9 + 2 * nivelPoder,
      // R8: esfera e ativação são pelo nível do PODER (LB p.116;
      // catálogo config custo bakudan: metade p/ cima) — só o
      // dano é pelo usado. Fonte única: documents usa esta nota.
      esferaM: 2 * nivelPoder,
      custoAtivacao: Math.ceil(nivelPoder / 2),
      nota: `Bakudan: esfera ${2 * nivelPoder}m (2m/nível do poder ${nivelPoder}), dano ${2 * n} (2/nível usado ${n}) nos marcados que falharam (mesa declara); ativação remota Dif ${9 + 2 * nivelPoder} (9+2×nível do poder), custo 1/tarja + ${Math.ceil(nivelPoder / 2)} na ativação (metade do nível do poder, p/ cima) (LB p.116).` };
    case "gensouNoIn": return { ...base, fonte: "LB p. 116-117",
      nota: `Gensou no In: ilusão até ${intel}m, reconhecer ao interagir, Kai não cancela; remover selo desfaz (cena) (LB p.116-117).` };
    case "ninjutsuNoWana": return { ...base, fonte: "LB p. 117",
      difNotar: 7 + 2 * nivelPoder,
      nota: `Ninjutsu no Wana: armadilha lança ninjutsu pré-selecionado (máx.Nv8), defesas -1, notar Procurar/Prontidão Dif ${7 + 2 * nivelPoder} (7+2×nível do poder) só com Ocultismo/Fuuinjutsu; técnica guardada é da cena (LB p.117).` };
    case "chakraNoSouin": return { ...base, area: true, drenoChakra: 2,
      tick: { drenoChakra: 2, turnos: null }, fonte: "LB p. 117-118",
      nota: "Chakra no Souin: ativação deixa usuário com 1 chakra (exige 15+); criaturas na área perdem 2 chakra/turno, mín.1, mesma assinatura imune (LB p.117-118)." };
    case "kekkaiNoIn": return { ...base, completa: true,
      durezaImaginaria: 99, fonte: "LB p. 118",
      nota: `Kekkai no In: parede invisível indestrutível ${0.5 * intel}m x ${0.5 * intel}m, cobertura sem esconder; tempo-espaço/doujutsu atravessam; mover/remover selo cancela (LB p.118).` };
    case "shishouFuuin": return { ...base, fonte: "LB p. 118-119",
      nota: "Shishou Fuuin: ritual 3 dias mín.10 pessoas sela Bijuu (pote até 10 anos ou Jinchuuriki); cena/ritual da mesa (LB p.118-119)." };
    case "keiyakuFuuin": return { ...base, fonte: "LB p. 119",
      nota: "Keiyaku Fuuin: toque acertou (mesa declara) cancela controle Mangekyou sobre Bijuu (LB p.119)." };
    case "shikiFuujin": return { ...base, condicoes: [c("indefeso")],
      concentracaoUsuario: true, fonte: "LB p. 119",
      nota: "Shiki Fuujin: agarrar da alma sucesso automático, alvo indefeso sem mover/usar técnicas; selamento no início do próximo turno do usuário, ambos morrem (morte da mesa), parcial membros+exaustão permanente (LB p.119)." };
    default: return null;
  }
}
/** Rasengan Elemental (LB p.123): grau mín.2 direto, explosão 10m,
 * colateral grau1 no usuário; Senpou sem colateral (cena). */
export function planoRasenganElemental({ nivelUsado = 9, espirito = 0 } = {}) {
  const n = nv(nivelUsado);
  const esp = Math.max(0, Math.trunc(Number(espirito)) || 0);
  return { danoBase: n + esp, grauMinimo: 2, areaExplosaoM: 10,
    colateralGrau: 1, colateralDanoBase: n + esp, fonte: "LB p. 123",
    nota: `Rasengan Elemental: dano nível+Espírito (${n + esp}), grau mínimo 2 no direto, explosão 10m, usuário sofre dano base grau 1 colateral; elemento sem bônus de dano (LB p.123).` };
}
