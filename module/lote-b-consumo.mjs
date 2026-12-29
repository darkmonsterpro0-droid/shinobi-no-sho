/** lote-b-consumo.mjs — Lote B (v3.77.358, sem publicar): consumo
 * dos seletores/planos clã/hijutsu que só viravam nota/card.
 * Puro/testável; documents fia no preparo/ataque/marionete.
 * Passiva não vira botão: número soma silencioso com nota.
 * Cena/mesa decide alvo, contato, empunhadura e área — aqui só
 * o que o livro fecha com o contexto provado. Não consta = nota
 * assistida, nunca número inventado. */
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
// R5: string decimal conta (idem sensores/agarre); true/"0x10"
// seguem fora. Antes total string sumia sem crédito nem nota.
const num = (v, max = 99) => {
  const n = typeof v === "number" ? v
    : typeof v === "string" && /^[+-]?\d+([.,]\d+)?$/.test(v.trim())
      ? Number(v.trim().replace(",", ".")) : NaN;
  return Math.max(0, Math.min(max,
    Math.floor(Number.isFinite(n) ? n : 0)));
};
const metadeCima = (v) => Math.ceil(num(v) / 2);
/** Ignora "toda" dureza: teto do motor (durezaCorpoEfetiva ≤ 99). */
export const IGNORA_TODA_DUREZA = 99;

export const ARMAS_ESPECIAIS_ATAQUE = Object.freeze([
  "gunbai", "hiramekarei", "kabutowari", "kiba", "kubikiribocho",
  "kusanagi", "nuibari", "samehada", "shibuki",
  "lancaRetratil", "foiceDeJashin", "espadasSuperVibrantes",
  "bastaoDeYagura", "bashousen", "koukinjou", "shichiseiken",
  "benihisago"
]);

/**
 * Passiva de arma especial/Tesouro consumida no ataque.
 * ctx: {ambidestria, forca, espirito, cc, elemento, empunhadura,
 * quebrada, tecnicaPoderosa, alvoJinchuuriki, quantidadeEspadas,
 * energizadaRaiton, manobraId, vigorVitima, durezaAlvo}
 * Retorna deltas fechados + notas; null fora da whitelist.
 */
export function planoPassivaArmaEspecialAtaque(armaId, ctx = {}) {
  if (!ARMAS_ESPECIAIS_ATAQUE.includes(armaId)) return null;
  const c = obj(ctx);
  const p = { armaId, danoBaseDelta: 0, danoArmaDelta: 0,
    danoArmaTotal: null, ignoraDureza: 0,
    danoBaseIgualDurezaIgnorada: false, ajusteGrau: 0,
    sangramentoCritico: 0, penalidadeManobra: null,
    chakraAbsorvidoContato: 0, destroiArmaBloqueio: false,
    creditaChakraContato: false, regeneraAbsorcao: 0,
    notas: [], fonte: "" };
  const jin = c.alvoJinchuuriki === true;
  switch (armaId) {
    case "kabutowari": // H1 p. 85–86: machado+martelo c/ Ambidestria
      p.fonte = "H1 p. 85–86";
      if (c.ambidestria !== true) {
        p.notas.push("Kabutowari: benefícios só com machado+martelo juntos via Ambidestria (H1 p. 85–86).");
        break;
      }
      if (!jin) {
        p.ignoraDureza = IGNORA_TODA_DUREZA;
        p.danoBaseIgualDurezaIgnorada = true;
        p.destroiArmaBloqueio = c.bloqueioArmaComum === true;
      }
      p.notas.push(jin
        ? "Kabutowari: dureza de corpo Jinchuuriki não é ignorada (H1 p. 85–86)."
        : "Kabutowari Destruir Dureza: ignora toda dureza e soma a dureza ignorada ao dano base; arma comum em bloqueio é destruída, Sucesso Automático; Destruir Absorção: metade da absorção ignorada vira dano fixo (mesa informa a absorção) (H1 p. 85–86).");
      break;
    case "kubikiribocho": // H1 p. 87–88
      p.fonte = "H1 p. 87–88";
      if (num(c.grauDano) >= 3 || c.capangaAbatido === true)
        p.regeneraAbsorcao = Math.min(10,
          Math.max(0, 50 - num(c.absorcaoAtual, 50)));
      if (c.quebrada === true)
        p.notas.push("Kubikiribōchō quebrada: dano de arma +3 e sem Decapitar até absorção cheia (50) (H1 p. 87–88).");
      else if (c.tecnicaPoderosa === true)
        p.notas.push("Decapitar não acumula com Técnica Poderosa — vale um só (H1 p. 87–88).");
      else {
        p.ajusteGrau = 0.5;
        p.notas.push("Decapitar: +0,5 de Grau de Dano (total decimal p/ cima) (H1 p. 87–88).");
      }
      break;
    case "kusanagi": // H1 p. 88–89
      p.fonte = "H1 p. 88–89";
      if (!jin) { p.ignoraDureza = IGNORA_TODA_DUREZA;
        p.destroiArmaBloqueio = c.bloqueioArmaComum === true; }
      p.notas.push(jin
        ? "Kusanagi: dureza Jinchuuriki não é ignorada (H1 p. 88–89)."
        : "Kusanagi Corte Perfeito: ignora toda dureza, dobro na absorção de objetos/armaduras; arma comum em bloqueio destruída, Sucesso Automático (H1 p. 88–89).");
      break;
    case "nuibari": // H1 p. 89–90, ataque perfurante
      p.fonte = "H1 p. 89–90";
      if (!jin) p.ignoraDureza = IGNORA_TODA_DUREZA;
      p.notas.push(jin
        ? "Nuibari: dureza Jinchuuriki não é ignorada (H1 p. 89–90)."
        : "Nuibari Ponta de Agulha: ataque perfurante ignora toda dureza; bloqueio comum desvia pela lateral (H1 p. 89–90).");
      break;
    case "kiba": // H1 p. 86–87
      p.fonte = "H1 p. 86–87";
      if ((c.elemento === "raiton" || c.energizadaRaiton === true)
        && c.ambidestria === true) {
        p.danoBaseDelta = 1;
        p.notas.push("Kiba Raio Natural: +1 de dano no efeito Raiton pelas espadas (inclusive Energizar) (H1 p. 86–87).");
      } else p.notas.push("Kiba: só juntas têm efeitos; +1 de dano só em efeito Raiton pelas espadas (H1 p. 86–87).");
      break;
    case "hiramekarei": // H1 p. 84–85
      p.fonte = "H1 p. 84–85";
      if (c.empunhadura === "pesada") {
        p.danoArmaTotal = 6;
        p.notas.push("Hiramekarei Empunhadura Pesada: lâminas unidas, dano de arma somado +6, arma pesada a duas mãos (H1 p. 84–85).");
      } else if (c.empunhadura === "dupla")
        p.notas.push("Hiramekarei Empunhadura Dupla: par de armas; somar danos exige Ambidestria (H1 p. 84–85).");
      else p.notas.push("Hiramekarei: empunhadura não informada — pesada soma dano de arma +6, dupla é par (H1 p. 84–85).");
      if (num(c.usosGiganteHoje) >= 3 || num(c.usosExtensaHoje) >= 3)
        p.notas.push("Hiramekarei: Arma Gigante/Extensa até 3x/dia cada; esgotadas, Espadas Gêmeas também param até recarregar 1 dia (H1 p. 84–85).");
      break;
    case "samehada": // H1 p. 90–92
      p.fonte = "H1 p. 90–92";
      p.chakraAbsorvidoContato = metadeCima(c.espirito);
      p.creditaChakraContato = c.contato === true;
      p.notas.push(`Samehada Raspar: contato com fonte externa absorve ${p.chakraAbsorvidoContato} de chakra (metade do Espírito, p/ cima) e armazena até metade do chakra total por 24 h; contato é da cena (H1 p. 90–92).`);
      break;
    case "gunbai": // H1 p. 83–84: defesa, não ataque
      p.fonte = "H1 p. 83–84";
      p.notas.push("Gunbai Escudo do Leque: Bloqueio (CC) contra qualquer técnica, inclusive área/Kyoudo/Raio — defesa da mesa/fluxo (H1 p. 83–84).");
      break;
    case "shibuki": // H1 p. 92
      p.fonte = "H1 p. 92";
      p.notas.push(`Shibuki Espada Explosiva após ataque bem-sucedido/bloqueado: explosão 1–10 m, Agilidade/Prontidão Dif ${7 + num(c.espirito)} (7+Espírito), recarga 1 turno inteiro (H1 p. 92).`);
      break;
    case "lancaRetratil": // H2 p. 43–44
      p.fonte = "H2 p. 43–44";
      if (num(c.forca) >= 8 && c.ambidestria !== true) {
        // Decisão Ricardo (lote A): só ao critar, não grau 3.
        p.sangramentoCritico = 1;
        p.notas.push("Lança Retrátil Sucção de Sangue: acerto crítico causa +1 nível de sangramento (Força 8+, sem Ambidestria; decisão Ricardo — H2 p. 43–44).");
      } else p.notas.push("Lança Retrátil Sucção de Sangue exige Força 8 e não usar com Ambidestria (H2 p. 43–44).");
      break;
    case "foiceDeJashin": // H2 p. 44
      p.fonte = "H2 p. 44";
      if (["derrubar", "agarrar"].includes(c.manobraId)) {
        p.penalidadeManobra = 0;
        p.notas.push("Foice de Jashin Arma Manobrável: Derrubar e Agarrar sem as penalidades comuns; alcance 6 m por corrente com CC (H2 p. 44).");
      } else p.notas.push("Foice de Jashin: alcance 6 m por corrente com CC, sem penalidade de combate próximo; Arma Manobrável p/ Derrubar/Agarrar (H2 p. 44).");
      break;
    case "espadasSuperVibrantes": { // H2 p. 70–71
      p.fonte = "H2 p. 70–71";
      const qtd = Math.max(1, Math.min(7, num(c.quantidadeEspadas) || 1));
      p.danoArmaDelta = Math.min(6, qtd - 1);
      if (c.energizadaRaiton === true) p.ignoraDureza = 2;
      p.notas.push(`Espadas Super-Vibrantes: ${qtd} em uso, dano de arma +${p.danoArmaDelta} (máx. +6 com 7)${p.ignoraDureza ? "; energizadas por Raiton, ignoram 2 de dureza" : ""} (H2 p. 70–71).`);
      break;
    }
    case "bastaoDeYagura": // H2 p. 136
      p.fonte = "H2 p. 136";
      p.notas.push(`Bastão de Yagura Reposicionar: ao acertar, move o inimigo 1 m; Vigor Dif ${2 + num(c.cc)} evita (2 + CC); Bastão de Suiton: Suiton sem selos, +1 dano base/+1 dureza/+1 Dif no efeito Suiton (H2 p. 136).`);
      break;
    case "bashousen": // H2 p. 137
      p.fonte = "H2 p. 137";
      p.notas.push("Bashousen Bloquear Chakra: bloqueia qualquer técnica, inclusive área (indestrutível) — Bloqueio é a defesa do fluxo; Cinco Elementos usa efeito Ninpou em qualquer elemento básico possuído, sem selos (H2 p. 137).");
      break;
    case "koukinjou": { // H2 p. 137–138
      p.fonte = "H2 p. 137–138";
      const vig = c.vigorVitima == null ? null : num(c.vigorVitima);
      p.notas.push(`Koukinjou: acertar Golpear ou bloquear desarmado expõe o Kotodama até o fim do próximo turno do usuário ou ser atacado; Defesa fixa 9, Dureza 0, Absorção ${vig == null ? "5 + 2×Vigor da vítima" : 5 + 2 * vig}; destruído, dano fixo igual à Absorção; 1×/cena por pessoa (H2 p. 137–138).`);
      break;
    }
    case "shichiseiken": // H2 p. 138–139
      p.fonte = "H2 p. 138–139";
      p.notas.push("Shichiseiken: Kotodama acertado grava o nome; palavra mais usada deixa indefeso por 1 rodada p/ Benihisago (1d8: 1–2 ativa ao falar); Dobra de Prata 1ª vez na cena: −2 Defesa no 1º ataque a quem não sabe da espada (H2 p. 138–139).");
      break;
    case "benihisago": // H2 p. 139–140
      p.fonte = "H2 p. 139–140";
      p.notas.push(`Benihisago Selar: alvo indefeso a até ${5 + num(c.espirito)} m (5 + Espírito), completa; no fim do próximo turno do usuário, Força/Escapar Dif ${9 + num(c.espirito)} (9 + Espírito), falha automática se indefeso pela Shichiseiken (H2 p. 139–140).`);
      break;
  }
  return p;
}

/**
 * Dispositivo Kugutsu consumido no ataque/defesa da marionete
 * (H2 p. 92–95). ctx: {mecanismos, slot, slotsPadrao, modoChuva,
 * manobraDistancia, espirito}. danoArma null = não é ataque.
 */
export function planoAtaqueDispositivoKugutsu(dispositivoId, ctx = {}) {
  const c = obj(ctx), mec = num(c.mecanismos);
  const padrao = c.slot === "Padrão";
  const doisPadrao = num(c.slotsPadrao) >= 2;
  const base = { dispositivoId, danoArma: null, ignoraDureza: 0,
    areaMetros: 0, difProntidao: null, penalidadePrecisao: 0,
    defenderTecnica: null, notas: [], fonte: "H2 p. 92–95" };
  switch (dispositivoId) {
    case "chakraCortante":
      base.danoArma = mec >= 8 ? 3 : 2;
      base.ignoraDureza = mec >= 8 ? 1 : 0;
      base.notas.push(`Chakra Cortante energizado: dano de arma ${base.danoArma}${mec >= 8 ? ", ignora 1 de dureza (Mecanismos 8+)" : ""} (H2 p. 93).`);
      return base;
    case "jatoAgua":
      base.danoArma = 3;
      if (mec >= 8 && padrao) base.ignoraDureza = 2;
      if (mec >= 10) base.areaMetros = mec;
      base.notas.push(`Jato D'Água: dano de arma 3, 5 usos${base.ignoraDureza ? ", ignora 2 de dureza (Padrão, Mec 8+)" : ""}${base.areaMetros ? `; linha de ${mec} m (Mec 10+)` : ""} (H2 p. 94).`);
      return base;
    case "lancaChamas":
      base.danoArma = 3;
      if (mec >= 8 && padrao) base.areaMetros = mec;
      base.notas.push(`Lança-Chamas: dano de arma 3, 5 usos${base.areaMetros ? `; cone de ${mec} m (Padrão, Mec 8+)` : ""} (H2 p. 94).`);
      return base;
    case "facasOcultas":
      base.danoArma = mec >= 12 && doisPadrao ? 3 : 2;
      base.difProntidao = 9 + mec;
      base.notas.push(`Facas Ocultas: dano de arma ${base.danoArma} corporal/distância${base.danoArma === 3 ? ", 5 m, sem Divisão do Corpo (Mec 12+, 2 slots Padrão)" : ""}; 1ª vez: Prontidão Dif ${base.difProntidao} ou fintado (H2 p. 94).`);
      return base;
    case "projeteis":
      if (c.modoChuva === true && mec >= 8 && padrao) {
        base.danoArma = 2; base.areaMetros = mec;
        base.notas.push(`Projéteis chuva: área circular de ${mec} m de diâmetro, dano de arma 2 (Padrão, Mec 8+); 10 usos (H2 p. 95).`);
      } else {
        base.danoArma = 1;
        base.notas.push("Projéteis: dano de arma 1, 10 usos; chuva em área só Padrão com Mec 8+ (H2 p. 95).");
      }
      return base;
    case "membroElastico":
      base.danoArma = 2;
      if (c.manobraDistancia === true && doisPadrao)
        base.penalidadePrecisao = mec >= 12 ? -1 : -2;
      base.notas.push(`Membro Elástico: dano de arma 2 corporal à distância; reação CD bloqueia projéteis${doisPadrao ? `; manobras à distância a ${mec >= 12 ? -1 : -2} de precisão (Lutador não altera)` : ""} (H2 p. 95).`);
      return base;
    case "caboAco":
      base.danoArma = 2;
      base.notas.push(`Cabo de Aço: dano de arma 2 à distância, alcance Curto ${5 + num(c.espirito)} m${doisPadrao ? ` + ${mec} m (2 slots Padrão)` : ""}; pode embebir veneno (H2 p. 93).`);
      return base;
    case "kousenDupla":
      base.danoArma = 3;
      base.notas.push(`Kousen Dupla: 2 marionetes a até 3 m, Completa de ambas, linha Curto ${5 + num(c.espirito)} m, dano de arma 3, +1 precisão, Investida nas duas (H2 p. 94).`);
      return base;
    case "escudoChakra":
      base.defenderTecnica = { dureza: mec, custoChakra: 0,
        bonusLM: 0, area: false, acao: "Reação" };
      base.notas.push(`Escudo de Chakra Defender com Técnica (reação): escudo de 2 m, dureza ${mec} (1/Mecanismos); excedente vai à absorção da marionete; sem defender área; mover p/ aliado: Movimento da marionete + 2 de chakra, adjacente (H2 p. 94).`);
      return base;
    case "parede":
      base.defenderTecnica = { dureza: 2 + mec,
        custoChakra: Math.ceil(mec / 2), bonusLM: 2,
        area: true, acao: "Movimento" };
      base.notas.push(`Parede (só Grande) Defender com Técnica contra área: Movimento + LM+2, custo ${Math.ceil(mec / 2)} de chakra (Mecanismos/2 p/ cima), escudo 3 m dureza ${2 + mec}; defende marionete ou até 3 médias atrás; excedente vai à absorção (H2 p. 95).`);
      return base;
    default:
      return null;
  }
}

/**
 * Crédito de seletores calculados (planoPassivasH1H2.totais):
 * só credita onde a ação usada fecha o ganho. Por-turno/alvo/
 * rodada completa seguem assistidos com motivo — creditar no
 * uso alheio dobraria. ctx: {efeitoId}.
 */
export function creditosSeletoresPassivas(totais = {}, ctx = {}) {
  const t = obj(totais), c = obj(ctx);
  const saida = { chakra: 0, vitalidade: 0, vitalidadeAliado: 0,
    pontosAgua: 0, argila: 0, assistidos: [], notas: [] };
  if (num(t.chakra, 999) > 0 && ((["ingestaoDeChakra",
      "extracaoEnergetica"].includes(c.efeitoId)
      && c.vitimaIndefesa === true)
    || (c.efeitoId === "terraInsaciavel" && c.barreiraDoton === true))) {
    saida.chakra = num(t.chakra, 999);
    saida.notas.push(`Dreno creditado: +${saida.chakra} de chakra neste turno (teto 1/2 do chakra total por 24h é do saldo; H2 p.29-32, 114-115).`);
  }
  if (num(t.vitalidadeAliado, 999) > 0
    && c.efeitoId === "kujakuMyohoCura") {
    saida.vitalidadeAliado = num(t.vitalidadeAliado, 999);
    saida.notas.push(`Cura Kujaku: aliado tratado recupera ${saida.vitalidadeAliado} de Vitalidade por rodada completa e sangramento curado (H2 p.16-17).`);
  }
  if (num(t.vitalidade, 999) > 0
    && c.efeitoId === "regeneracaoGemea" && c.hibernacao === true) {
    saida.vitalidade = num(t.vitalidade, 999);
    saida.notas.push(`Regeneração Gêmea: +${saida.vitalidade} de Vitalidade após 2h de hibernação (H2 p.130-131).`);
  }
  if (num(t.pontosAgua, 999) > 0 && c.dominioAguaArea === true) {
    saida.pontosAgua = num(t.pontosAgua, 999);
    saida.notas.push(`Reserva de Água: +${saida.pontosAgua} pontos de água (dobro do Domínio da Água) (H1 p.9).`);
  }
  if (c.efeitoId === "bocaDeMoldagem" && num(t.bombasArgila, 999) > 0) {
    saida.argila = num(t.bombasArgila, 999);
    saida.notas.push(`Boca de Moldagem: +${saida.argila} Bombas de Argila criadas (ação completa, matéria-prima da cena) (H2 p. 79–80).`);
  } else if (num(t.bombasArgila, 999) > 0)
    saida.assistidos.push({ seletor: "bombasArgila",
      motivo: "criar bombas é a ação completa da Boca de Moldagem, não este uso (H2 p. 79–80)" });
  if (num(t.chakra, 999) > 0 && !saida.chakra)
    saida.assistidos.push({ seletor: "chakra", valor: num(t.chakra, 999),
      motivo: "dreno/ingestão por turno e alvo — cena/mesa credita por turno (H2 p. 29–32)" });
  if (num(t.vitalidade, 999) > 0 && !saida.vitalidade)
    saida.assistidos.push({ seletor: "vitalidade", valor: num(t.vitalidade, 999),
      motivo: "recuperação por hibernação/descanso — mesa aplica no fim do período" });
  if (num(t.vitalidadeAliado, 999) > 0 && !saida.vitalidadeAliado)
    saida.assistidos.push({ seletor: "vitalidadeAliado",
      valor: num(t.vitalidadeAliado, 999),
      motivo: "cura do aliado por rodada completa de tratamento — alvo/rodada da cena (H2 p. 16–17)" });
  if (num(t.pontosAgua, 999) > 0 && !saida.pontosAgua)
    saida.assistidos.push({ seletor: "pontosAgua", valor: num(t.pontosAgua, 999),
      motivo: "Pontos de água do dobro só em área de Domínio da Água — cena (H1 p. 9)" });
  return saida;
}

/** Espécies sem Técnicas no catálogo: ausência conferida no livro
 * (só Tipos de Ataque/aptidões), não falta de transcrição. */
const ESPECIES_SEM_TECNICAS = Object.freeze({
  passaro: "Pássaro Bico-de-Broca sem Técnicas no livro — só Garras/Bico e aptidões (H1 p. 69); não consta técnica própria.",
  panda: "Panda sem Técnicas no livro — só Garras/Mordida e aptidões (H1 p. 70); não consta técnica própria.",
  touro: "Touro sem Técnicas no livro — só Chifres e aptidões (H1 p. 70); não consta técnica própria.",
  rinoceronte: "Rinoceronte sem Técnicas no livro — só Chifres e aptidões (H1 p. 70); não consta técnica própria.",
  desenho: "Desenhos Vivos sem Técnicas no livro — só tipo de ataque à escolha na criação (H2 p. 28); não consta técnica própria."
});
export function notaEspecieSemTecnicas(especieId) {
  return Object.hasOwn(ESPECIES_SEM_TECNICAS, especieId)
    ? ESPECIES_SEM_TECNICAS[especieId] : null;
}
