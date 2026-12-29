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
  poderId = "", modoInflamavel = "", durezaAdicional = 0 } = {}) {
  const n = nv(nivelUsado);
  const esp = Math.max(0, Math.trunc(num(espirito) ?? 0));
  // durezaAdicional: bonificação escolhida do Hibon (+2,
  // LB p.212) — quem chama passa só se foi a escolha guardada.
  const durezaComum = n + Math.ceil(esp / 2)
    + (poderId === "doton" ? 2 : 0)
    + Math.max(0, Math.trunc(num(durezaAdicional) ?? 0));
  const base = { efeitoId, nivelUsado: n, ativa: true,
    duracaoTipo: "ver-texto", acaoManter: null, difQuebra: null,
    expiraFimTurno: false, danoEsp: false, ignoraDureza: 0,
    margemCriticoDelta: 0, durezaCorpo: 0, bloqueioProjetil: false,
    criaArma: false, combustaoDanoDelta: 0, peritoFurtividade: false,
    visaoMaxM: null, camuflagemAte1m: null, camuflagemAlem1m: null,
    durezaImaginaria: null, bonusDeslocamento: 0, maxAlvos: null,
    vooPrecisao: null, modoInflamavel: null, difConcentracao: null,
    danoComum: null, encerraAposCombustao: false,
    deslocamentoFator: null, terminaAoGuardar: false,
    durezaCorpoSustentada: null };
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
      bloqueioProjetil: true, terminaAoGuardar: true,
      projetilTerminaFimTurnoAposArremessar: true },
      "Energizar sustentada (parcial/turno): Espírito substitui Força/Destreza no dano (opcional — vale o maior); bloqueia projéteis; não acumula com outro suporte corporal; termina ao guardar a arma (projétil: fim do turno após arremessar) (LB p.100; GAS p.52).",
      "LB p. 100");
    case "peleDePedra": {
      // Exclusivo Doton (LB p.104): dureza padrão +2 do elemento.
      // R21: via Hibon não é elemento comum (LB p.212) — sem o
      // +2 Doton; entra só o +2 se Dureza foi a bonificação
      // escolhida (durezaAdicional). Sem poderId = Doton (legado).
      const durezaPele = n + Math.ceil(esp / 2)
        + (poderId === "hibon" ? 0 : 2)
        + Math.max(0, Math.trunc(num(durezaAdicional) ?? 0));
      return P({ duracaoTipo: "instantanea",
        expiraFimTurno: true, durezaCorpo: durezaPele,
        durezaCorpoSustentada: n >= 9 ? 2 : 1 },
        `Pele de Pedra: dureza de corpo ${durezaPele} (${poderId === "hibon" ? "padrão Hibon, sem +2 Doton — LB p.212" : "padrão +2 Doton"}) até o fim do turno; variante sustentada = ${n >= 9 ? 2 : 1} sem bônus do elemento — escolha sustentada fica p/ mesa trocar o AE (LB p.104).`,
        "LB p. 104");
    }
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
      `Névoa sustentada: camuflagem ${n >= 5 ? "parcial até 1 m, total além" : "parcial além de 1 m"}; dureza imaginária ${durezaComum} (área/vento reduz; zero dissipa — cena) (LB p.112).`,
      "LB p. 112");
    case "nuvem": return P({ duracaoTipo: n >= 7 ? "sustentada" : "concentracao",
      durezaImaginaria: durezaComum + (n >= 10 ? 3 : 0) },
      `Nuvem: dureza imaginária ${durezaComum + (n >= 10 ? 3 : 0)} (área explosão/vento reduz; zero dissipa; não protege dano de criatura) (LB p.100).`,
      "LB p. 100");
    case "imergir": return P({ duracaoTipo: "continua",
      peritoFurtividade: true, visaoMaxM: n >= 4 ? null : 10,
      deslocamentoFator: n >= 4 ? 0.5 : null },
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
    deslocamentoFator: null,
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
    if (typeof b.deslocamentoFator === "number")
      r.deslocamentoFator = r.deslocamentoFator === null
        ? b.deslocamentoFator
        : Math.min(r.deslocamentoFator, b.deslocamentoFator);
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
 * Dureza imaginária Névoa/Nuvem (LB p.100,112,274): ataque em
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

/* Suporte simultâneo / toque (LB p.86–87), combate aéreo e
 * montarias (LB p.269–271), objeto (LB p.274) e usos especiais
 * de perícia com Dif fixa (LB p.37–53). Puro: quem barra/aplica
 * é documents.mjs (ganchos no relatório); diálogo de perícia em
 * dialogo-pericia.mjs consome USOS_PERICIA_LB/planoUsoPericia. */
const SUPORTES_CC = ["energizar", "juuken", "bisturi"];
/** LB p.86: suporte que altera o CC não combina (ex. Energizar
 * com Juuken/Bisturi). Vale nos dois sentidos de ativação. */
export function gateSuporteSimultaneo({ ativo = "", novo = "" } = {}) {
  const a = typeof ativo === "string" ? ativo : "";
  const n = typeof novo === "string" ? novo : "";
  if (a && n && a !== n && SUPORTES_CC.includes(a) && SUPORTES_CC.includes(n))
    return { ok: false, fonte: "LB p. 86",
      motivo: `Técnicas de suporte que alteram o ataque corpo-a-corpo não podem ser usadas ao mesmo tempo: ${a} × ${n} (LB p. 86). Encerre uma antes de ativar a outra.` };
  return { ok: true, fonte: "LB p. 86", motivo: "" };
}
/** LB p.87: duas técnicas de toque juntas, ou CC comum junto de
 * técnica de toque ativa (ex. Juuken com Lâmina de Raios), não. */
export function gateTecnicaToque({ toqueAtiva = "", novaToque = "",
  ataqueCC = false } = {}) {
  const a = typeof toqueAtiva === "string" ? toqueAtiva : "";
  const n = typeof novaToque === "string" ? novaToque : "";
  if (a && n && a !== n)
    return { ok: false, fonte: "LB p. 87",
      motivo: `Não pode usar duas técnicas de toque ao mesmo tempo: ${a} × ${n} (LB p. 87).` };
  if (a && ataqueCC === true)
    return { ok: false, fonte: "LB p. 87",
      motivo: `Não pode atacar corpo-a-corpo ao mesmo tempo que realiza uma técnica de toque (${a}) (LB p. 87).` };
  return { ok: true, fonte: "LB p. 87", motivo: "" };
}
/** Perturbação do voo (LB p.271): grau 3 → Acrobacia Dif
 * 4+precisão do ataque; crítico = falha automática; falhar =
 * cai, Caído, dano fixo = Vigor (sem amortecer). Impedido/
 * paralisado/inconsciente/derrubado também derruba (nota). */
export function planoPerturbacaoVoo({ grauDano = 0, precisaoAtaque = 0,
  alado = false, critico = false, sucesso = null, vigor = 0 } = {}) {
  const grau = Math.trunc(num(grauDano) ?? 0);
  const prec = Math.trunc(num(precisaoAtaque) ?? 0);
  const base = { teste: "acrobacia", dif: 4 + prec, fonte: "LB p. 271",
    exigeTeste: false, falhaAutomatica: false, cai: false,
    danoFixoQueda: 0, condicao: null };
  if (alado !== true || grau < 3) return { ...base,
    nota: "Perturbação do voo só com Grau de Dano 3 em criatura alada (LB p. 271)." };
  if (critico === true) return { ...base, exigeTeste: true,
    falhaAutomatica: true, cai: true, condicao: "caido",
    danoFixoQueda: Math.max(0, Math.trunc(num(vigor) ?? 0)),
    nota: "Acerto crítico: Acrobacia é falha automática; cai, fica Caído e sofre dano fixo igual ao Vigor, sem amortecer (LB p. 271)." };
  if (sucesso === false) return { ...base, exigeTeste: true, cai: true,
    condicao: "caido",
    danoFixoQueda: Math.max(0, Math.trunc(num(vigor) ?? 0)),
    nota: `Falhou Acrobacia Dif ${4 + prec}: cai, fica Caído e sofre dano fixo igual ao Vigor, sem amortecer (LB p. 271).` };
  return { ...base, exigeTeste: true,
    nota: `Grau 3 em alado: Acrobacia Dif ${4 + prec} (4+precisão do ataque) ou cai (LB p. 271). Impedido/paralisado/inconsciente ou Derrubar também derruba direto.` };
}
/** Montarias (LB p.269–270): comum exige Lidar com Animais 2,
 * sem teste; susto = Lidar com Animais ou Acrobacia Dif 12,
 * falhar = Caído sem dano. Especial (grande+): grau 3 no
 * cavaleiro = Acrobacia Dif 4+precisão, falhar = Caído sem dano
 * (alada: vale perturbação do voo); crítico = falha automática;
 * se atingir ambos, ambos testam e qualquer falha derruba. */
export function planoMontaria({ grauDano = 0, precisaoAtaque = 0,
  montado = false, susto = false, tipo = "especial",
  critico = false, atingiuAmbos = false } = {}) {
  const grau = Math.trunc(num(grauDano) ?? 0);
  const prec = Math.trunc(num(precisaoAtaque) ?? 0);
  const r = { fonte: "LB p. 269–270", exigeTeste: false, dif: null,
    teste: "acrobacia", danoQueda: 0, difSusto: null, testesSusto: [],
    falhaAutomatica: false, ambosTestam: atingiuAmbos === true,
    requisitoComum: "Lidar com Animais 2 (montaria comum, sem teste)",
    nota: "Subir = movimento; deslocar montado gasta movimento dos dois (montaria sem ações: só do cavaleiro) (LB p. 269)." };
  if (susto === true) { r.difSusto = 12;
    r.testesSusto = ["lidarAnimais", "acrobacia"];
    r.nota = "Montaria assustada: Lidar com Animais ou Acrobacia Dif 12; falhar = perde o controle e fica Caído, sem dano de queda (alada: perturbação do voo) (LB p. 270)."; }
  if (montado === true && grau >= 3) { r.exigeTeste = true;
    r.dif = 4 + prec; r.falhaAutomatica = critico === true;
    r.nota = `Grau 3 montado: Acrobacia Dif ${4 + prec} (4+precisão) ou Caído ao chão, sem dano (montaria alada: perturbação do voo, LB p. 271)${critico ? "; crítico = falha automática" : ""}${atingiuAmbos ? "; atingiu cavaleiro e montaria: ambos testam, qualquer falha derruba" : ""} (LB p. 270).`; }
  if (tipo === "comum") r.nota += " Montaria comum não tem ações nem combate (assusta ao lutar) (LB p. 270).";
  return r;
}
/** Combate à distância chão→alado: alcance pela metade
 * (LB p.271). Alado→chão não reduz; CC exige estar alado ou
 * alcançar (nota, cena). Alcance fracionário p/ cima (LB p.27). */
export function alcanceContraAlado({ alcance = 0, atacanteAlado = false,
  alvoAlado = false } = {}) {
  const a = Math.max(0, num(alcance) ?? 0);
  const metade = atacanteAlado !== true && alvoAlado === true;
  const efetivo = metade ? Math.ceil(a / 2) : a;
  return { alcanceEfetivo: efetivo, metade,
    fonte: "LB p. 271",
    nota: metade
      ? `Atacar criatura alada a partir do chão reduz o alcance pela metade: ${a} m → ${efetivo} m (LB p. 271).`
      : "Sem redução: metade só do chão contra alado, à distância (LB p. 271). Alado contra chão ignora cobertura vertical prévia e bônus de defesa de caído (cena)." };
}
/** Atacar objeto (LB p.274): imóvel Dif 5, em movimento Dif 9,
 * carregado = Desarmar. Dano base >= dureza quebra (antes do
 * grau); danificado sem quebrar perde 2 de dureza. Contra dano
 * fixo a dureza dobra; comum+fixo comparam separados (nota).
 * Excedente = dano − dureza (segue p/ quem estava atrás). */
export function planoAtacarObjeto({ movimento = "imovel", dureza = 0,
  danoBase = null, danoFixo = null, ignoraDureza = 0 } = {}) {
  const dif = movimento === "movel" ? 9 : movimento === "carregado" ? null : 5;
  const dur = Math.max(0, Math.trunc(num(dureza) ?? 0)
    - Math.max(0, Math.trunc(num(ignoraDureza) ?? 0)));
  const comum = danoBase == null ? null : Math.max(0, Math.trunc(num(danoBase) ?? 0));
  const fixo = danoFixo == null ? null : Math.max(0, Math.trunc(num(danoFixo) ?? 0));
  const quebraComum = comum !== null && comum >= dur;
  const quebraFixo = fixo !== null && fixo >= dur * 2;
  const quebra = quebraComum || quebraFixo;
  const danificou = (comum !== null && comum > 0) || (fixo !== null && fixo > 0);
  return { dif, durezaEfetiva: dur, quebra,
    novaDureza: quebra ? 0 : danificou ? Math.max(0, dur - 2) : dur,
    excedente: quebraComum ? comum - dur : quebraFixo ? fixo - dur * 2 : 0,
    fonte: "LB p. 274",
    nota: movimento === "carregado"
      ? "Objeto carregado por criatura: use a manobra Desarmar (LB p. 274)."
      : `Objeto ${movimento === "movel" ? "em movimento Dif 9" : "imóvel Dif 5"}; dureza ${dur} verificada antes do grau${fixo !== null ? " (×2 contra dano fixo; comum e fixo comparam separados)" : ""}; ${quebra ? "quebra" : danificou ? "danificado sem quebrar: dureza −2" : "sem dano: dureza intacta"} (LB p. 274).` };
}
/* Usos especiais com Dif fixa fechada (LB p.37–53). Fora:
 * resistidos (Disfarces/Furtividade/Cambalhota — mesa rola o
 * outro lado), sociais (decisão Ricardo), fabricação de veneno/
 * armadilha e sustento de Arte (fabricação/economia fora),
 * Medicina (já tem executor próprio, LB p.44). */
const U = (pericia, id, nome, dif, fonte, nota = "") =>
  ({ pericia, id, nome, dif, fonte, nota });
export const USOS_PERICIA_LB = [
  U("acrobacia","equilibrioEscorregadio","Equilíbrio: piso escorregadio",8,"LB p. 38","Sucesso: metade do deslocamento; falha por 4+: cai."),
  U("acrobacia","equilibrioMuro","Equilíbrio: alto de muro estreito",12,"LB p. 38","Sucesso: metade do deslocamento; falha por 4+: cai."),
  U("acrobacia","equilibrioCorda","Equilíbrio: corda esticada",16,"LB p. 38","Sucesso: metade do deslocamento; falha por 4+: cai."),
  U("acrobacia","levantarRapido","Levantar-se rapidamente (parcial)",18,"LB p. 38","Falha por 3+: perde movimento e continua caído; não com inimigo adjacente de CC maior que a Esquiva."),
  U("acrobacia","espacoApertado","Passar por espaço apertado (completa)",24,"LB p. 38","Move metade do deslocamento."),
  U("arte","avaliarComum","Avaliar item comum/conhecido",8,"LB p. 38","Falha: estima 10%–150% do valor."),
  U("arte","avaliarRaro","Avaliar item raro/exótico",16,"LB p. 38","Falha: não sabe o valor."),
  U("atletismo","escalarEncosta","Escalar: encosta íngreme",4,"LB p. 39","Falha por 4+: cai da altura alcançada."),
  U("atletismo","escalarMuroCorda","Escalar: muro com corda",8,"LB p. 39","Falha por 4+: cai."),
  U("atletismo","escalarArvore","Escalar: árvore",12,"LB p. 39","Falha por 4+: cai."),
  U("atletismo","escalarReentrancias","Escalar: muro com reentrâncias",16,"LB p. 39","Falha por 4+: cai."),
  U("atletismo","escalarLiso","Escalar: parede lisa, quase sem apoios",20,"LB p. 39","Falha por 4+: cai."),
  U("atletismo","natacaoCalma","Natação: água calma",8,"LB p. 39","Falha: boia sem avançar; por 4+: afunda."),
  U("atletismo","natacaoAgitada","Natação: água agitada",12,"LB p. 39","Falha: boia sem avançar; por 4+: afunda."),
  U("atletismo","natacaoTempestuosa","Natação: água tempestuosa",16,"LB p. 39","Falha: boia sem avançar; por 4+: afunda."),
  U("cultura","decifrarSimples","Decifrar: mensagens/avisos simples",16,"LB p. 40","1 página/minuto; falha por 4+: conclusão falsa."),
  U("cultura","decifrarComum","Decifrar: texto comum",20,"LB p. 40","1 página/minuto; falha por 4+: conclusão falsa."),
  U("cultura","decifrarIntrincado","Decifrar: escrito intrincado/exótico/arcaico",24,"LB p. 40","1 página/minuto; falha por 4+: conclusão falsa."),
  U("ocultismo","decifrarSimples","Decifrar: mensagens/avisos simples",16,"LB p. 40","1 página/minuto; falha por 4+: conclusão falsa."),
  U("ocultismo","decifrarComum","Decifrar: texto comum",20,"LB p. 40","1 página/minuto; falha por 4+: conclusão falsa."),
  U("ocultismo","decifrarIntrincado","Decifrar: escrito intrincado/exótico/arcaico",24,"LB p. 40","1 página/minuto; falha por 4+: conclusão falsa."),
  U("concentracao","distracaoVento","Distração: ventania/tempestade de chuva ou neve",4,"LB p. 40","Falha: a tarefa fracassa e está perdida."),
  U("concentracao","distracaoCiclone","Distração: ciclone/granizo/areia",8,"LB p. 40","Falha: a tarefa fracassa e está perdida."),
  U("concentracao","distracaoMovimento","Distração: movimento violento",12,"LB p. 40","Falha: a tarefa fracassa e está perdida."),
  U("concentracao","distracaoAgarrado","Distração: agarrado (técnica sem gestos)",16,"LB p. 40","Falha: a tarefa fracassa e está perdida."),
  U("escapar","redes","Escapar de redes (completa)",16,"LB p. 41"),
  U("escapar","algemas","Escapar de algemas comuns (completa)",24,"LB p. 41"),
  U("lidarAnimais","manejar","Manejar animal (truque que ele sabe)",8,"LB p. 42","Padrão; pode sem treinamento."),
  U("lidarAnimais","ensinarTruque","Ensinar um truque (1 semana)",12,"LB p. 42"),
  U("lidarAnimais","domesticar","Domesticar animal selvagem",20,"LB p. 42"),
  U("lidarAnimais","forcarAnimal","Forçar animal a truque que não sabe (completa)",20,"LB p. 42"),
  U("mecanismos","operarSimples","Operar: ação simples (emperrar fechadura/arma)",8,"LB p. 43","Leva 2 turnos; falha por 4+: armadilha ativa / sabotagem falsa."),
  U("mecanismos","operarPoucoSimples","Operar: sabotar roda/ponte/balão",12,"LB p. 43","Leva 2 turnos; falha por 4+: consequência do texto."),
  U("mecanismos","operarMedia","Operar: desativar/reativar armadilha",16,"LB p. 43","Leva 2 turnos; falha por 4+: armadilha ativa."),
  U("mecanismos","operarComplexa","Operar: armadilha avançada/sabotagem explosiva",20,"LB p. 43","Leva 2 turnos; falha por 4+: consequência do texto."),
  U("mecanismos","fechaduraSimples","Abrir fechadura simples (completa)",16,"LB p. 43"),
  U("mecanismos","fechaduraMedia","Abrir fechadura média (completa)",20,"LB p. 43"),
  U("mecanismos","fechaduraSuperior","Abrir fechadura superior (completa)",24,"LB p. 43"),
  U("prestidigitacao","truqueObjetos","Truque com objetos (padrão)",16,"LB p. 44","Vítima testa Prontidão contra o seu total."),
  U("procurar","ouvirSussurro","Ouvir pessoas sussurrando",12,"LB p. 45","Do outro lado de porta: Dif +4 (mesa soma)."),
  U("procurar","buscarBau","Item específico em baú cheio",8,"LB p. 45","Examinar 1 m = ação completa, a até 3 m."),
  U("procurar","portaSecreta","Encontrar porta secreta",16,"LB p. 45"),
  U("procurar","portaSecretaEscondida","Porta secreta muito bem escondida",24,"LB p. 45"),
  U("prontidao","ouvirSussurro","Ouvir pessoas sussurrando",12,"LB p. 45","Dormindo: −8 e sucesso acorda (mesa aplica)."),
  U("rastrear","sobrevivenciaPlanicie","Sobrevivência: planícies/costas",12,"LB p. 46","Clima ruim/região hostil: −4 cumulativo (mesa)."),
  U("rastrear","sobrevivenciaFloresta","Sobrevivência: florestas/pântanos",16,"LB p. 46","Clima ruim/região hostil: −4 cumulativo (mesa)."),
  U("rastrear","sobrevivenciaDeserto","Sobrevivência: desertos/montanhas",20,"LB p. 46","Clima ruim/região hostil: −4 cumulativo (mesa)."),
  U("rastrear","rastrosMacio","Seguir rastros: solo macio",8,"LB p. 46","+1/3 criaturas; −1/dia; −4 visibilidade precária (mesa)."),
  U("rastrear","rastrosPadrao","Seguir rastros: solo padrão",12,"LB p. 46","+1/3 criaturas; −1/dia; −4 visibilidade precária (mesa)."),
  U("rastrear","rastrosDuro","Seguir rastros: solo duro",16,"LB p. 46","+1/3 criaturas; −1/dia; −4 visibilidade precária (mesa).")
];
/** Kit exigido por perícia (LB p.38/43/44): sem kit, penalidade. */
export const KIT_PERICIA_LB = {
  arte: { kitId: "kitArtesao", nome: "kit de artesão", penalidade: -5, fonte: "LB p. 38" },
  mecanismos: { kitId: "kitFerramentas", nome: "kit de ferramentas", penalidade: -4, fonte: "LB p. 43" },
  medicina: { kitId: "kitMedicamentos", nome: "kit de medicamentos", penalidade: -4, fonte: "LB p. 44" }
};
export function planoUsoPericia(periciaId, usoId, { temKit = true } = {}) {
  const uso = USOS_PERICIA_LB.find((u) => u.pericia === periciaId && u.id === usoId);
  if (!uso) return { ok: false, fonte: "LB p. 37–53",
    motivo: `Uso especial sem Dif fixa catalogada: ${periciaId}/${usoId} (resistido/social/fabricação ficam com a mesa).` };
  const kit = KIT_PERICIA_LB[periciaId] ?? null;
  const bonus = kit && temKit !== true ? kit.penalidade : 0;
  return { ok: true, ...uso, bonus, kit,
    label: `${uso.nome} (Dif ${uso.dif})`,
    nota: [uso.nota, bonus
      ? `Sem ${kit.nome}: ${bonus} no teste (${kit.fonte}).` : ""]
      .filter(Boolean).join(" ") };
}

/**
 * Disponibilidade dos efeitos comuns restritos por elemento
 * (cabeçalho "Disponível para" de cada efeito + listas
 * "Efeitos Permitidos" dos elementos). Só os efeitos cuja
 * lista NÃO é "Ninpou e todos os elementos básicos":
 * Criar Arma/Restringente/Algemar = Ninpou, Doton, Suiton
 * (LB pp. 95, 97, 102); Barreira/Nuvem = + Fuuton
 * (LB pp. 97, 100; Fuuton p. 105); Meteoros = Katon e
 * Raiton (LB pp. 108-109, "Meteoros (Katon)" no Raiton);
 * Venenoso = Fuuton e Suiton (LB pp. 105, 111,
 * "Venenoso (Fuuton)" no Suiton). Efeito fora da tabela:
 * null = catálogo decide (não restringir por chute).
 * Gancho: config.mjs PODERES_COMUNS gravar `disponivel`
 * destes sete a partir daqui (hoje omitido = todos).
 */
export const DISPONIBILIDADE_EFEITOS_COMUNS_LB = Object.freeze({
  criarArma: Object.freeze(["ninpou", "doton", "suiton"]),
  restringente: Object.freeze(["ninpou", "doton", "suiton"]),
  algemar: Object.freeze(["ninpou", "doton", "suiton"]),
  barreira: Object.freeze(["ninpou", "doton", "fuuton", "suiton"]),
  nuvem: Object.freeze(["ninpou", "doton", "fuuton", "suiton"]),
  meteoros: Object.freeze(["katon", "raiton"]),
  venenoso: Object.freeze(["fuuton", "suiton"])
});
const PODERES_BASICOS_LB = ["ninpou", "doton", "fuuton", "katon",
  "raiton", "suiton"];
export function efeitoComumDisponivelParaPoder(efeitoId, poderId,
  { elementoHibon = "" } = {}) {
  const lista = DISPONIBILIDADE_EFEITOS_COMUNS_LB[efeitoId];
  if (!lista) return null;
  // Hibon (LB p.212): todos os efeitos de Ninpou + exclusivos
  // de um elemento básico à escolha. Meteoros/Venenoso não
  // são Ninpou: só pelo elemento escolhido; sem escolha
  // guardada = null (não consta), nunca false por chute.
  if (poderId === "hibon") {
    if (lista.includes("ninpou")) return true;
    if (!PODERES_BASICOS_LB.includes(elementoHibon)
      || elementoHibon === "ninpou") return null;
    return lista.includes(elementoHibon);
  }
  // Restrito (ex. shouton: herança ninpouUniversal, Dúvida 5
  // Ricardo 2026-12-26) não consta na tabela básica: null =
  // catálogo decide, nunca false por chute.
  if (!PODERES_BASICOS_LB.includes(poderId)) return null;
  return lista.includes(poderId);
}

/**
 * Efeitos exclusivos de cada elemento básico (seção "Efeitos
 * exclusivos" de cada poder): Doton LB pp.103–104, Fuuton
 * pp.105–106, Katon pp.107–108, Raiton pp.109–110, Suiton
 * pp.111–113. Inflamável/Meteoros/Venenoso/Imergir também
 * aparecem na lista de outro elemento (remissão), mas a
 * seção de origem é a daqui.
 */
export const EXCLUSIVOS_ELEMENTO_LB = Object.freeze({
  doton: Object.freeze(["imergir", "tremor", "peleDePedra"]),
  fuuton: Object.freeze(["venenoso", "afiar", "laminaDeVento"]),
  katon: Object.freeze(["inflamavel", "meteoros"]),
  raiton: Object.freeze(["laminaDeRaios", "armaEletrica", "descarga"]),
  suiton: Object.freeze(["nevoa", "prisaoDeAgua", "colisaoDeOndas"])
});
/**
 * Hibon Ninpou (LB p.212): funciona exatamente como Ninpou
 * (parâmetros pp.92–94: custo = nível usado salvo descrição
 * do efeito, dano/dureza = nível+½Esp↑, Dif = 9+nível+½Esp↑,
 * alcance médio 10+2Esp, tamanho 1m/Esp) + 2 bonificações
 * de 3 (só Dano repete) + exclusivos de um elemento básico.
 * Não serve de pré-requisito p/ aptidões do elemento comum
 * nem recebe os benefícios delas; com Tensai, sem
 * Versatilidade. R21: elemento guardado no container
 * (system.elementoHibon), exclusivos somados em
 * efeitosDeHijutsu e totais somados no uso
 * (ajustarUsoHibonLB).
 */
export function planoHibonLB({ elemento = "", escolhas = [],
  nivelUsado = 1, espirito = 0 } = {}) {
  const esc = Array.isArray(escolhas) ? escolhas : [];
  const valida = esc.length === 2
    && esc.every((x) => ["dano", "dureza", "dif"].includes(x))
    && (esc[0] !== esc[1] || esc[0] === "dano");
  if (!Object.hasOwn(EXCLUSIVOS_ELEMENTO_LB, elemento) || !valida)
    return { ok: false, fonte: "LB p. 212",
      motivo: "Hibon Ninpou: escolha um dos cinco elementos básicos (exclusivos) e duas bonificações entre Dano +1, Dureza +2 e Dif +1 — só Dano pode repetir (LB p. 212)." };
  const n = nv(nivelUsado);
  const esp = Math.max(0, Math.trunc(num(espirito) ?? 0));
  const metade = Math.ceil(esp / 2);
  const totais = { danoBase: esc.filter((x) => x === "dano").length,
    dureza: esc.includes("dureza") ? 2 : 0,
    difResistencia: esc.includes("dif") ? 1 : 0 };
  return { ok: true, elemento, escolhas: [...esc], totais,
    exclusivos: [...EXCLUSIVOS_ELEMENTO_LB[elemento]],
    custoChakra: n, danoComum: n + metade + totais.danoBase,
    difResistencia: 9 + n + metade + totais.difResistencia,
    dureza: n + metade + totais.dureza,
    alcanceM: 10 + 2 * esp, tamanhoM: esp, fonte: "LB p. 212",
    nota: "Hibon = Ninpou + exclusivos do elemento escolhido; custo = nível usado salvo descrição do efeito; não conta como elemento comum p/ aptidões (nem recebe os benefícios delas); com Tensai não compra Versatilidade (LB p. 212)." };
}

/**
 * Teste de Domínio do Jinchuuriki (LB p.214): Vitalidade zero
 * usando o poder ou estresse forte (mesa) — 2 dados sem
 * precisão contra Dif 9; falhar = transformação forçada p/
 * Modo Bijuu (1 cauda) e novo teste no início de cada turno
 * seguinte com +1 de Dif, por três turnos; falhar em 2 =
 * perde a consciência (PdM, transformação progride até
 * morrer e libertar a Bijuu — cena/mesa); passar em todos =
 * contém, poder desativa e exausto pelo resto do dia (tentar
 * usar = transformação forçada, falha automática).
 */
export function planoDominioJinchuurikiLB({ turno = 0, falhas = 0,
  passouTodos = false } = {}) {
  const t = Math.max(0, Math.trunc(num(turno) ?? 0));
  const f = Math.max(0, Math.trunc(num(falhas) ?? 0));
  return { dif: 9 + t, falhas: f, perdeuControle: f >= 2,
    exaustoRestoDia: passouTodos === true && f < 2,
    fonte: "LB p. 214",
    nota: "Domínio: 2 dados sem precisão, Dif 9 (+1 por turno seguinte, três turnos); 2 falhas = PdM dominado pela Bijuu; passar = exausto pelo resto do dia, sem reusar até descansar (LB p. 214)." };
}
/**
 * Custo de técnica do Jinchuuriki (LB pp.213–215, 221):
 * chakra ou Vitalidade, no valor da descrição; com Controle
 * Total só chakra (Vitalidade vedada); Cura em Frenesi
 * (Kyuubi sem Controle Total) reduz custos/danos em
 * Vitalidade à metade (p/ cima, LB p.27) e exausta no fim
 * da cena se usou Manto ou superior (mesa aplica o cansaço).
 */
export function custoTecnicaJinchuurikiLB({ custo = 0,
  pagarVitalidade = false, controleTotal = false,
  curaFrenesi = false } = {}) {
  const c = Math.max(0, Math.trunc(num(custo) ?? 0));
  if (pagarVitalidade === true && controleTotal === true)
    return { ok: false, fonte: "LB p. 215",
      motivo: "Com Controle Total não é possível pagar o custo de técnicas do Jinchuuriki usando a Vitalidade (LB p. 215)." };
  const vitalidade = pagarVitalidade === true
    ? (curaFrenesi === true ? Math.ceil(c / 2) : c) : 0;
  return { ok: true, chakra: pagarVitalidade === true ? 0 : c,
    vitalidade, fonte: "LB pp. 213–215",
    nota: curaFrenesi === true && pagarVitalidade === true
      ? "Cura em Frenesi: custo em Vitalidade reduzido à metade; exausto no fim da cena se usou Manto Bijuu ou modo superior (LB p. 221)."
      : "Técnica do Jinchuuriki: custo em chakra ou Vitalidade, conforme a descrição (LB pp. 213–214)." };
}

/**
 * R21 — Elemento dos exclusivos do Hibon (LB p.212): um dos
 * cinco básicos, escolha guardada no container e fixa como as
 * bonificações (Ricardo 2026-12-24) — só o mestre corrige.
 */
export function planoHibonElementoLB(elemento, atual = "",
  { mestre = false } = {}) {
  const el = typeof elemento === "string"
    ? elemento.trim().toLowerCase() : "";
  if (!Object.hasOwn(EXCLUSIVOS_ELEMENTO_LB, el))
    return { ok: false, fonte: "LB p. 212",
      motivo: "Hibon Ninpou: escolha o elemento dos efeitos exclusivos entre Doton, Fuuton, Katon, Raiton e Suiton (LB p. 212)." };
  const guardado = typeof atual === "string"
    ? atual.trim().toLowerCase() : "";
  if (Object.hasOwn(EXCLUSIVOS_ELEMENTO_LB, guardado)
    && guardado !== el && mestre !== true)
    return { ok: false, elemento: guardado, fonte: "LB p. 212",
      motivo: "Hibon Ninpou: o elemento dos exclusivos é escolha fixa — escolheu, não troca (LB p. 212). Só o mestre edita." };
  return { ok: true, elemento: el,
    exclusivos: [...EXCLUSIVOS_ELEMENTO_LB[el]],
    fonte: "LB p. 212" };
}
/**
 * R21 — Bonificações escolhidas somadas no uso do Hibon
 * (LB p.212): todo efeito +1 de dano por Dano escolhido (só
 * esta repete), toda criação +2 de dureza se Dureza escolhida,
 * todo efeito +1 Dif se Dif escolhida. Bônus só se escolhido;
 * dano fixo não recebe (Meteoros: "sem dano base nem bônus",
 * LB p.108). Null preserva null (número não consta).
 */
export function ajustarUsoHibonLB({ totais = {}, danoBase = null,
  danoFixo = null, dif = null, dureza = null } = {}) {
  const t = totais && typeof totais === "object" ? totais : {};
  const faixa = (v, max) => typeof v === "number"
    && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.trunc(v))) : 0;
  const soma = (v, delta) => typeof v === "number"
    && Number.isFinite(v) ? v + delta : null;
  const dano = faixa(t.danoBase, 2);
  return { danoBase: soma(danoBase,
      typeof danoBase === "number" && danoBase > 0 ? dano : 0),
    danoFixo: soma(danoFixo, 0),
    dif: soma(dif, faixa(t.difResistencia, 1)),
    dureza: soma(dureza, faixa(t.dureza, 2)),
    fonte: "LB p. 212" };
}
/**
 * R21 — Transformação Parcial (LB p.216): pré-requisito Forma
 * Bijuu, com Presença ativa e sem outros modos; livre, 5m,
 * sustentada, custo metade do nível só em chakra (LB p.217).
 * Kyuubi não tem Forma na tabela: no Modo Kurama pode usar TP
 * sem restrições (LB pp.221-222) — exceção nomeada.
 */
export function planoTransformacaoParcialLB({ nivel = 1,
  modoAtual = "", formaDisponivel = false,
  kuramaDisponivel = false } = {}) {
  const n = nv(nivel);
  const custoChakra = Math.ceil(n / 2);
  if (modoAtual === "kurama" && kuramaDisponivel === true)
    return { ok: true, custoChakra, alcanceM: 5,
      fonte: "LB pp. 221-222",
      nota: "Transformação Parcial no Modo Kurama, sem restrições (braço/cauda/cabeça); custo metade do nível, só chakra (LB pp.216-217, 221-222)." };
  if (formaDisponivel !== true)
    return { ok: false, fonte: "LB p. 216",
      motivo: "Transformação Parcial exige Forma Bijuu como pré-requisito (LB p. 216) — este Jinchuuriki ainda não desbloqueou a Forma na tabela da Bijuu." };
  if (modoAtual !== "presenca")
    return { ok: false, fonte: "LB p. 216",
      motivo: "Transformação Parcial deve ser usada com a Presença Bijuu ativa e não pode ser usada com os outros modos do poder (LB p. 216)." };
  return { ok: true, custoChakra, alcanceM: 5,
    fonte: "LB p. 216",
    nota: "Transformação Parcial com Presença ativa: braço/cauda pelas regras do Braço de Chakra, alcance 5m, sem Perseguir/Puxar/Aumento de Número/Tamanho; custo metade do nível, só chakra (LB pp.216-217)." };
}
/**
 * Área da Bijuudama (H1 pp.25, 29; LB pp.216, 219-220): esfera
 * 6m/nível; cilindro ~5m de diâmetro, +10m só na Forma Bijuu
 * (H1 p.25, coluna direita = continuação da Forma) = 15m.
 * R32: no Modo Bijuu o cilindro segue 5m.
 */
export function areaBijuudamaLB({ nivel = 1, cilindro = false,
  modoAtual = "" } = {}) {
  if (cilindro !== true) return 6 * nv(nivel);
  return modoAtual === "forma" ? 15 : 5;
}

/**
 * Tamanho comum do poder em metros (diâmetro/comprimento/
 * largura/altura máximos): Ninpou/Doton/Fuuton/Suiton
 * 1m/Espírito (LB pp. 94, 103, 105, 111), Katon 2m/Espírito
 * (LB p. 107), Raiton 0,5m/Espírito arredondado p/ cima
 * (LB p. 109), Kujaku Myoho 2m/Espírito (H2 p. 15).
 * Sem poderId = padrão Ninpou (compat). Dobro/triplo de
 * área (Nuvem/Onda/Desastre) multiplicam ESTE valor.
 * Gancho: automacao.mjs descritorAreaEfeito usar esta base
 * em vez de `esp` cru, com poderId vindo de documents.mjs.
 */
export function tamanhoComumPoderLB(espirito, poderId = "") {
  const esp = Math.max(0, Math.trunc(num(espirito) ?? 0));
  if (poderId === "katon" || poderId === "kujakuMyoho") return 2 * esp;
  if (poderId === "raiton") return Math.ceil(esp / 2);
  return esp;
}

/**
 * Kagura Shingan (LB pp.222–224): aptidão restrita, pré-req
 * Rastrear 1; padrão 20m+4m/Rastrear (ativo), passivo metade
 * (sem ataque surpresa), estendido (Rastrear 4, selos +
 * concentração) dobra o padrão a partir do turno seguinte.
 * Ryoushitsu (Kagura + Rastrear 6): padrão/passivo dobrados,
 * progressivo 100m/Rastrear (imóvel concentrado 2 min),
 * supressão de chakra (sensor testa Rastrear Dif 9+Rastrear;
 * não contra olfato/visão; aliados em contato; usar jutsu
 * cancela) e Ninja de Suporte (2 aptidões de uma de 3 duplas,
 * só sem outro poder/aptidão restrita além do Kagura).
 * Identificar Genjutsu: reação sem teste; no próprio usuário,
 * Percepção contra a Dif de resistência −2 níveis. Custo do
 * ativo/estendido/supressão não consta — null, não inventar.
 * Gancho: sensores.alcancesKagura é o consumidor no canvas;
 * este plano é a fonte dos gates/Dif que ele não fecha.
 */
export function planoKaguraShinganLB({ rastrear = 0,
  ryoushitsu = false, outroRestrito = false,
  difGenjutsu = null } = {}) {
  const r = Math.max(0, Math.trunc(num(rastrear) ?? 0));
  if (r < 1) return { ok: false, fonte: "LB pp. 222–224",
    motivo: "Kagura Shingan exige Rastrear 1 (LB p. 222)." };
  if (ryoushitsu === true && r < 6)
    return { ok: false, fonte: "LB pp. 223–224",
      motivo: "Ryoushitsu Kagura Shingan exige Kagura Shingan e Rastrear 6 (LB p. 223)." };
  const dobra = ryoushitsu === true ? 2 : 1;
  const padrao = (20 + 4 * r) * dobra;
  const dif = num(difGenjutsu);
  return { ok: true, rastrear: r, ryoushitsu: ryoushitsu === true,
    alcancePadraoM: padrao, alcancePassivoM: padrao / 2,
    alcanceEstendidoM: r >= 4 ? padrao * 2 : null,
    alcanceProgressivoM: ryoushitsu === true ? 100 * r : null,
    difSupressaoChakra: ryoushitsu === true ? 9 + r : null,
    difIdentificarProprioGenjutsu: dif === null ? null
      : Math.trunc(dif) - 2,
    semAtaqueSurpresa: true, custoChakra: null,
    ninjaSuporte: ryoushitsu === true && outroRestrito !== true
      ? [["ninjaMedico", "peritoMedicina"],
        ["intuicao", "maestria"], ["fascinar", "miragem"]]
      : null,
    fonte: "LB pp. 222–224",
    nota: "Passivo metade do padrão e sem ataque surpresa; medir poder, analisar emoção, localizar sensor e identificar genjutsu (reação, sem teste; no próprio usuário Percepção Dif do genjutsu −2 níveis) são informação do mestre. Custo do ativo/estendido não consta. Ninja de Suporte: benefício das aptidões só ao atingir os pré-requisitos normais (LB pp. 222–224)." };
}

/**
 * Ficha da criatura do Kuchiyose (LB pp.226–227): NC mínimo 4
 * da ficha (abaixo de 4: sem pontos p/ distribuir nem
 * aptidões, precisões zero, ataques sem dano); 1 Ponto de
 * Poder a cada 2 NC completos; um único poder, dentre as
 * opções da espécie — elemental só com os efeitos listados;
 * 3 aptidões gratuitas (+ compradas da lista da espécie);
 * perícia da espécie = nível do atributo, fora da lista = 0;
 * Vitalidade pela metade e dano corporal Força−3 (mín. 3,
 * +1 arma marcial) já vivem em config (vitalidadeMaxima
 * Invocacao/danoCorpoACorpoInvocacao) — não duplicar aqui.
 */
export function planoFichaInvocacaoLB({ nc = 0 } = {}) {
  const n = Math.max(0, Math.trunc(num(nc) ?? 0));
  const abaixo = n < 4;
  return { nc: n, abaixoDoMinimo: abaixo,
    pontosPoder: Math.floor(n / 2),
    aptidoesGratuitas: abaixo ? 0 : 3,
    poderesMax: 1,
    efeitosElementaisPermitidos: ["canhao", "orbe", "flechas",
      "coluna", "soproDestrutivo", "raio", "missil", "ricochete"],
    precisoesZero: abaixo, danoAtaque: abaixo ? 0 : null,
    fonte: "LB pp. 226–227",
    nota: "NC abaixo de 4: o livro veda pontos de distribuição e aptidões; PP segue a regra geral (1 a cada 2 NC) — se vale abaixo de 4, não consta. Perícias da espécie valem o nível do atributo; fora da lista, zero. Técnicas/efeitos individuais da espécie são gratuitos em vez de poder completo (LB pp. 226–227)." };
}
