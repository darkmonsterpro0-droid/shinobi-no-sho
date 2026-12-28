// Livro Básico — segunda onda (2026-12-26): buffs com estado,
// concentração/sustentada (LB p.88–89), aptidões parciais e regras
// gerais. Puro/testável: quem aplica/consome é documents.mjs.
// Só o que a descrição fecha; escolha de cena fica na nota.
const nv = (n) => Math.min(10, Math.max(1, Math.trunc(Number(n)) || 1));
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/**
 * Estado do buff ao aplicar o AE do efeito (botão Aplicar efeito).
 * durezaComum = nível usado + Esp/2 (cima), LB p.92; Doton +2.
 */
export function planoBuffLB(efeitoId, { nivelUsado = 1, espirito = 0,
  poderId = "", modoInflamavel = "" } = {}) {
  const n = nv(nivelUsado);
  const esp = Math.max(0, Math.trunc(num(espirito) ?? 0));
  const durezaComum = n + Math.ceil(esp / 2)
    + (poderId === "doton" ? 2 : 0);
  const base = { efeitoId, nivelUsado: n, ativa: true,
    duracaoTipo: "ver-texto", acaoManter: null, difQuebra: null,
    expiraFimTurno: false, danoEsp: false, ignoraDureza: 0,
    margemCriticoDelta: 0, durezaCorpo: 0, bloqueioProjetil: false,
    criaArma: false, combustaoDanoDelta: 0, peritoFurtividade: false,
    visaoMaxM: null, camuflagemAte1m: null, camuflagemAlem1m: null,
    durezaImaginaria: null, bonusDeslocamento: 0, maxAlvos: null,
    vooPrecisao: null, modoInflamavel: null, difConcentracao: null,
    danoComum: null, encerraAposCombustao: false };
  const P = (extra, nota, fonte) => ({ ...base, ...extra, nota, fonte,
    ...(extra.duracaoTipo === "concentracao"
      ? { acaoManter: "padrao", difQuebra: 9 + 2 * n }
      : extra.duracaoTipo === "sustentada" ? { acaoManter: "parcial" }
      : {}) });
  switch (efeitoId) {
    case "criarArma": {
      // Especificação Ricardo 2026-12-28: Hibon sólido — arma de
      // Hibon Ninpou (e Doton) é sólida/rígida, permanente; Suiton
      // não-sólida, sustentada; demais, material é da cena.
      const solida = ["hibon", "doton"].includes(poderId);
      return P({ criaArma: true, bloqueioProjetil: true, solida },
        solida
          ? `Criar Arma (${poderId === "hibon" ? "Hibon Ninpou" : "Doton"}): arma sólida e rígida, duração permanente — vira item equipável (1 compartimento) e não desfaz ao deixar a mão (LB p.95).`
          : poderId === "suiton"
            ? "Criar Arma (Suiton): arma não-sólida, duração sustentada — desfaz ao deixar a mão; vira item equipável (1 compartimento) (LB p.95)."
            : "Criar Arma: arma criada vira item equipável (1 compartimento); sólida permanente, não-sólida sustentada e desfaz ao deixar a mão — material é da cena (LB p.95).",
        "LB p. 95");
    }
    case "energizar": return P({ duracaoTipo: "sustentada", danoEsp: true,
      bloqueioProjetil: true },
      "Energizar sustentada (parcial/turno): Espírito substitui Força/Destreza no dano (opcional — vale o maior); bloqueia projéteis; não acumula com outro suporte corporal (LB p.97).",
      "LB p. 97");
    case "peleDePedra": return P({ duracaoTipo: "instantanea",
      expiraFimTurno: true, durezaCorpo: durezaComum },
      `Pele de Pedra: dureza de corpo ${durezaComum} até o fim do turno; variante sustentada = 1 (Nv 9: 2) sem bônus do elemento — escolha sustentada fica p/ mesa trocar o AE (LB p.104).`,
      "LB p. 104");
    case "afiar": return P({ duracaoTipo: "sustentada", danoEsp: true,
      ignoraDureza: 1, margemCriticoDelta: -1, bloqueioProjetil: true },
      "Afiar sustentada: benefícios do Energizar + ignora 1 de dureza + crítico melhorado (+1 margem); arma comum bloqueada/bloqueando destruída salvo Energizar (exceto Raiton) — destruição é da cena (LB p.105–106).",
      "LB p. 105–106");
    case "deslocamentoVacuo": return P({ duracaoTipo: "1 rodada",
      expiraFimTurno: true, bonusDeslocamento: Math.ceil(esp / 2),
      maxAlvos: n >= 7 ? 5 : 1 },
      `Deslocamento a Vácuo: +${Math.ceil(esp / 2)} m de deslocamento (½ do Espírito ${esp}, p/ cima) até o início do próximo turno; ${n >= 7 ? "até 5 alvos, custo 3 único" : "1 alvo, custo 2"} (GAS p.49).`,
      "GAS p. 49");
    case "flutuar": return P({ duracaoTipo: "sustentada",
      vooPrecisao: esp },
      `Flutuar sustentada (parcial/turno): Voo com precisão ${esp} (= Espírito) e condição Alado; Leque Gigante inutilizável enquanto sustentar (GAS p.54–55).`,
      "GAS p. 54–55");
    case "inflamavel": return modoInflamavel === "continuo"
      ? P({ duracaoTipo: "continua", modoInflamavel: "continuo",
          difConcentracao: 9 + n + Math.ceil(esp / 2),
          danoComum: n + Math.ceil(esp / 2),
          encerraAposCombustao: true },
        `Inflamável contínuo: área perigosa; Katon/Raiton dentro = combustão à queima-roupa (dano comum ${n + Math.ceil(esp / 2)}), Concentração Dif ${9 + n + Math.ceil(esp / 2)} ou a técnica falha; após a combustão encerra${n >= 8 ? "; Nv8 qualquer faísca ignora" : ""} (GAS p.53–54).`,
        "GAS p. 53–54")
      : P({ duracaoTipo: "ver-texto", modoInflamavel: "meta",
          combustaoDanoDelta: 2 },
        "Inflamável (meta): área de gás ativa; Canhão Katon/Raiton nela = combustão +2 de dano; sem meta-aptidões (LB p.107; GAS p.53–54).",
        "GAS p. 53–54");
    case "armaEletrica": return P({ duracaoTipo: "sustentada",
      danoEsp: true, ignoraDureza: 1, bloqueioProjetil: true },
      "Arma Elétrica sustentada: Energizar/Lâmina com dano de Espírito e ignora 1 de dureza; projéteis duram até o início do próximo turno (LB p.109–110).",
      "LB p. 109–110");
    case "nevoa": return P({ duracaoTipo: "sustentada",
      camuflagemAte1m: n >= 5 ? "parcial" : null,
      camuflagemAlem1m: n >= 5 ? "total" : "parcial",
      durezaImaginaria: durezaComum },
      `Névoa sustentada: camuflagem ${n >= 5 ? "parcial até 1 m, total além" : "parcial além de 1 m"}; dureza imaginária ${durezaComum} (área/vento reduz; zero dissipa — cena) (LB p.111).`,
      "LB p. 111");
    case "nuvem": return P({ duracaoTipo: n >= 7 ? "sustentada" : "concentracao",
      durezaImaginaria: durezaComum + (n >= 10 ? 3 : 0) },
      `Nuvem: dureza imaginária ${durezaComum + (n >= 10 ? 3 : 0)} (área explosão/vento reduz; zero dissipa; não protege dano de criatura) (LB p.97).`,
      "LB p. 97");
    case "imergir": return P({ duracaoTipo: "continua",
      peritoFurtividade: true, visaoMaxM: n >= 4 ? null : 10 },
      `Imergir contínua: Perito em Furtividade${n >= 4 ? ", sentidos não atrapalhados e move metade do deslocamento (Nv4)" : ", visão até 10 m"}; sair = movimento (LB p.103).`,
      "LB p. 103");
    default: return null;
  }
}

/** Resumo consumível dos buffs LB ativos (AE vigente com flag). */
export function resumoBuffsLB(efeitos = []) {
  const r = { buffs: [], danoEsp: false, ignoraDureza: 0,
    margemCriticoDelta: 0, durezaCorpo: 0, bloqueioProjetil: false,
    combustaoDanoDelta: 0, peritoFurtividade: false, visaoMaxM: null,
    camuflagemAte1m: null, camuflagemAlem1m: null, bonusDeslocamento: 0,
    durezaImaginaria: 0, vinculoDano: null, vinculoBoneco: null,
    vooPrecisao: null, energizarAtivo: false, inflamavelContinuo: null, inflamavelMeta: null, esquivaDelta: 0,
    // Varredura final: consumidor Lutar às Cegas já lia .nevoa.
    nevoa: false };
  for (const e of efeitos ?? []) {
    const b = e?.flags?.["shinobi-no-sho"]?.buffLB;
    if (!b || b.ativa !== true || e.disabled === true) continue;
    r.buffs.push(b);
    // Restritos: bônus maior vence, penalidade (Armadura Pó de
    // Ouro -10m, H2 p.66) soma por cima — nunca some no max.
    r.bonusDeslocamento = Math.max(0, r.bonusDeslocamento,
      b.bonusDeslocamento ?? 0)
      + Math.min(0, r._penDeslocamento ?? 0, b.bonusDeslocamento ?? 0);
    r._penDeslocamento = Math.min(0, r._penDeslocamento ?? 0,
      b.bonusDeslocamento ?? 0);
    r.esquivaDelta = Math.min(r.esquivaDelta, b.esquivaDelta ?? 0);
    if (b.vooPrecisao != null)
      r.vooPrecisao = Math.max(r.vooPrecisao ?? 0, b.vooPrecisao);
    r.energizarAtivo ||= b.efeitoId === "energizar";
    r.nevoa ||= b.efeitoId === "nevoa";
    if (b.modoInflamavel === "continuo") r.inflamavelContinuo = b;
    if (b.modoInflamavel === "meta") r.inflamavelMeta = b;
    r.danoEsp ||= b.danoEsp === true;
    r.ignoraDureza = Math.max(r.ignoraDureza, b.ignoraDureza ?? 0);
    r.margemCriticoDelta = Math.min(r.margemCriticoDelta,
      b.margemCriticoDelta ?? 0);
    r.durezaCorpo = Math.max(r.durezaCorpo, b.durezaCorpo ?? 0);
    r.bloqueioProjetil ||= b.bloqueioProjetil === true;
    r.combustaoDanoDelta = Math.max(r.combustaoDanoDelta,
      b.combustaoDanoDelta ?? 0);
    r.peritoFurtividade ||= b.peritoFurtividade === true;
    if (b.visaoMaxM != null)
      r.visaoMaxM = r.visaoMaxM == null ? b.visaoMaxM
        : Math.min(r.visaoMaxM, b.visaoMaxM);
    if (typeof b.durezaImaginaria === "number")
      r.durezaImaginaria = Math.max(r.durezaImaginaria, b.durezaImaginaria);
    // Jashin: Corpo espelha dano ao usuário; Boneco é estado
    // próprio (dano ao boneco, nunca ao usuário) — H2 p.46-47.
    if (b.vinculoDano === true && b.vinculoTipo === "boneco")
      r.vinculoBoneco = b;
    else if (b.vinculoDano === true) r.vinculoDano = b;
    if (b.camuflagemAte1m) r.camuflagemAte1m = b.camuflagemAte1m;
    if (b.camuflagemAlem1m === "total"
      || (b.camuflagemAlem1m && !r.camuflagemAlem1m))
      r.camuflagemAlem1m = b.camuflagemAlem1m;
  }
  return r;
}

/**
 * Dureza imaginária Névoa/Nuvem (LB p.97,111,274): ataque em
 * área explosão/vento sobre/dentro dela reduz a dureza pelas
 * regras de objeto — dano >= dureza dissipa; danificada sem
 * dissipar perde 2 (zero também dissipa). Não protege dano.
 */
export function transicaoDurezaImaginaria(dureza, dano) {
  const d = Math.max(0, Math.trunc(num(dureza) ?? 0));
  const v = Math.max(0, Math.trunc(num(dano) ?? 0));
  if (d <= 0 || v >= d) return { nova: 0, dissipa: true };
  const nova = d - 2;
  return { nova: Math.max(0, nova), dissipa: nova <= 0 };
}

/** Concentração/sustentada/contínua (LB p.88): quebra e incapaz. */
export function transicaoBuffLB(estado = {}, evento = {}) {
  const e = { ativa: true, ...estado };
  if (e.duracaoTipo === "concentracao")
    e.difQuebra = 9 + 2 * nv(e.nivelUsado);
  if (evento.tipo === "encerrar") e.ativa = false;
  else if (evento.tipo === "incapaz"
    && ["concentracao", "sustentada"].includes(e.duracaoTipo))
    e.ativa = false;
  else if (evento.tipo === "inconsciente"
    && ["concentracao", "sustentada", "continua"].includes(e.duracaoTipo))
    e.ativa = false;
  else if ((evento.tipo === "dano" || evento.tipo === "distracao")
    && e.duracaoTipo === "concentracao" && evento.sucesso !== true)
    e.ativa = false;
  else if (evento.tipo === "manter")
    e.turnosMantidos = (Math.trunc(num(e.turnosMantidos) ?? 0)) + 1;
  return e;
}

/** Cadeia de cansaço (LB p.276): fatigado²→exausto; exausto+→inconsciente. */
export function cadeiaCansaco(id, ativas = [], { naoAcumula = false,
  renovar = false } = {}) {
  if (naoAcumula || renovar) return null;
  const tem = (c) => (ativas ?? []).includes(c);
  if (id === "fatigado" && tem("exausto")) return "inconsciente";
  if (id === "exausto" && tem("exausto")) return "inconsciente";
  if (id === "fatigado" && tem("fatigado")) return "exausto";
  return null;
}

/** Kit (5 usos) LB p.140: 1 uso por utilização; quantidade = kits. */
export function planoKitUsos({ usosRestantes = null, quantidade = 0 } = {}) {
  const qtd = Math.max(0, Math.trunc(num(quantidade) ?? 0));
  const antes = usosRestantes == null ? qtd * 5
    : Math.max(0, Math.trunc(num(usosRestantes) ?? 0));
  if (antes <= 0) return { ok: false, usosRestantes: 0, quantidade: 0,
    fonte: "LB p. 140" };
  const usos = antes - 1;
  return { ok: true, usosRestantes: usos,
    quantidade: Math.ceil(usos / 5), fonte: "LB p. 140" };
}

/** Pílulas (LB p.260): efeito colateral após 1 h de worldTime. */
export function planoPilulaPendente({ efeito = "", agora = null } = {}) {
  const t = num(agora);
  if (!efeito || t === null) return null;
  return { efeito, venceEm: t + 3600, fonte: "LB p. 260" };
}
export function pilulaDevida(pendente, agora) {
  const t = num(agora);
  return !!pendente && t !== null && t >= (num(pendente.venceEm) ?? Infinity);
}

/** Sensor (LB p.83): até início do próximo turno; manter = concentração. */
export function planoSensorLB() {
  return { expiraInicioProximoTurno: true, manter: "concentracao",
    acaoManter: "padrao", fonte: "LB p. 83" };
}

/** Técnica Acelerada (LB p.74): padrão→movimento com vetos do texto. */
export function validarTecnicaAceleradaLB(o = {}) {
  const avisos = [];
  if (o.acao !== "padrao")
    avisos.push("Técnica Acelerada só transforma técnica de ação padrão (LB p.74).");
  if (o.causaDano === true && o.danoZero !== true)
    avisos.push("Técnica que causa dano não acelera, salvo reduzir o dano a zero e aplicar só os outros efeitos (LB p.74).");
  if (o.perdaChakra === true)
    avisos.push("Técnica que causa perda de chakra não acelera (LB p.74).");
  if (o.defensiva === true)
    avisos.push("Técnica Acelerada não afeta técnicas defensivas (LB p.74).");
  if (o.foraDoTurno === true)
    avisos.push("Técnica Acelerada só no próprio turno (LB p.74).");
  return { ok: avisos.length === 0, avisos,
    acaoResultante: avisos.length ? null : "movimento",
    nota: o.toque === true
      ? "Toque: só a preparação acelera; concentração segue padrão nos turnos seguintes (LB p.74)."
      : "Concentração segue padrão nos turnos seguintes (LB p.74).",
    fonte: "LB p. 74" };
}

/** Golpe Caratê (LB p.71): ignora 2 corpo / 10 objeto. */
export function planoGolpeCarate({ alvoObjeto = false } = {}) {
  return { ignoraDureza: alvoObjeto ? 10 : 2, fonte: "LB p. 71" };
}

/** Prestar Ajuda (LB p.37): bônus pendente só no mesmo teste do líder. */
export function consumoPrestarAjuda(pendente, teste = {}) {
  if (!pendente || pendente.tipo !== teste.tipo
    || pendente.id !== teste.id)
    return { bonus: 0, consome: false };
  return { bonus: Math.max(0, Math.trunc(num(pendente.bonus) ?? 0)),
    consome: true };
}
