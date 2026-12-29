/**
 * sensores.mjs — Onda 11 (v3.20.0): fonte única de sentidos.
 *
 * Um catálogo por snsId com {tem, ligado, alcance} derivados
 * (sentidosDoAtor, função pura) — aposenta a divergência antiga
 * temSensor() por nome × HUD temAptidao("sensor") × schema morto
 * system.recursos.sensor. Quem tem o sentido é o ator; quem detecta
 * é o token (ponte em main.mjs, atrás do setting sensoresCanvas,
 * que nasce desligado).
 *
 * Decisões vigentes (Ricardo, 2026-12-13; estudos sensores-um-a-um.md
 * e estudo-sensores-opcoes.md):
 * - Sensor normal atravessa parede, localização exata, NÃO distingue
 *   identidade e NÃO sabe quantidade de chakra.
 * - Limitado solo: só quem toca o solo (alado não é detectado).
 * - Limitado olfato: teste de Rastrear ao usar, resultado ao mestre.
 * - v3.77.337 (Ricardo): quem mede quantidade (Apagar Presença
 *   H2 p. 71; Kagura/Byakugan medem poder, LB p. 223/158) vê
 *   barra + número exato de chakra ao lado do token na área;
 *   setting desliga só o número. Analisar emoções segue manual.
 * Por isso TODO modo de detecção da base é walls:false, sem
 * identidade (marcador genérico) e sem quantidade — assinatura
 * (Kagura/Kurama/Senjutsu) distingue posição, nunca vira nome.
 * Alcance só onde livro/catálogo consta; sem alcance = TODO
 * assistido, sem canvas e sem número inventado. Token hidden nunca
 * é revelado por padrão (filtro em podeDetectarSentido).
 */

const S = (snsId, nome, fonte, extra = {}) => Object.freeze({
  snsId, nome, fonte,
  categoria: "chakra", canvas: false, modoId: null, cor: null, filtro: "chakra",
  custoChakra: null, acao: "", duracao: "", uso: "assistido",
  ignoraCamuflagem: false, todo: "",
  revelaIdentidade: false, medeQuantidade: false,
  ...extra
});

export const SENTIDOS_SNS = Object.freeze([
  S("sns.aptidao.sensor", "Sensor (chakra)", "LB p. 83, 273", {
    canvas: true, modoId: "snsSensorChakra", cor: "#38bdf8", visao: { padrao: "chama de chakra", obra: "sensor de olhos fechados sente chamas de chakra sobre fundo escuro", adaptacao: "contorno ciano vazado pulsando: presença e posição exata, sem corpo, assinatura nem quantidade", knockout: true, wave: true, espessura: 2, alphaThreshold: 0.35 }, custoChakra: 5,
    acao: "Movimento (uso curto) ou padrão + concentração para manter",
    duracao: "Até o início do próximo turno; maior com concentração",
    uso: "toggle", ignoraCamuflagem: true,
    todo: "Expiração do uso curto/concentração é da mesa (sem âncora de turno confiável); desligar é manual."
  }),
  S("sns.aptidao.sensor.solo", "Sensor Limitado (solo)", "LB p. 83", {
    canvas: true, modoId: "snsSensorSolo", cor: "#d97706", visao: { padrao: "vibração do solo", obra: "Tobirama/Minato com o dedo no chão sentem presença e número", adaptacao: "silhueta âmbar sólida e grossa, estática: peso no solo, só quem toca o chão", knockout: false, wave: false, espessura: 4, alphaThreshold: 0.6 }, filtro: "solo", custoChakra: 3,
    acao: "Movimento (mão no solo) ou padrão + concentração para manter",
    duracao: "Como o Sensor", uso: "toggle", ignoraCamuflagem: true,
    todo: "Só criatura em contato com o solo: elevação > 0 não detecta; flag tocandoSolo do mestre corrige árvore/telhado/voo baixo (não consta no livro)."
  }),
  S("sns.aptidao.sensor.olfato", "Sensor Limitado (olfato)", "LB p. 83", {
    categoria: "olfato", filtro: "criatura", custoChakra: 3,
    acao: "Movimento", duracao: "Instantânea (foto do momento)",
    uso: "acao",
    todo: "Sem canvas: Rastrear Dif 20 (30 com vento/chuva/cheiros fortes) e resultado sussurrado só ao mestre; entrou alguém novo = usar de novo. Olfato natural contínuo: conversão de −3 níveis não consta (mestre ajusta)."
  }),
  S("sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu", "Hakken no Jutsu (olfato)", "LB p. 164–165", {
    categoria: "olfato", filtro: "criatura", canvas: true, modoId: "snsHakken", cor: "#f97316", visao: { padrao: "rastro de cheiro", obra: "Kiba fareja e segue o rastro marcado mesmo sem enxergar", adaptacao: "contorno laranja fino vazado pulsando: cheiro presente, sem forma do corpo", knockout: true, wave: true, espessura: 1, alphaThreshold: 0.25 },
    custoChakra: 2, acao: "Livre", duracao: "Contínua", uso: "toggle",
    todo: "Sem teste salvo vento/chuva/cheiros fortes (Percepção, Dif do mestre — fora do canvas)."
  }),
  S("sns.efeito-restrito.cla-uzumaki.kaguraShingan", "Kagura Shingan", "LB p. 222–224, 273", {
    canvas: true, modoId: "snsKagura", cor: "#e879f9", visao: { padrao: "chama da assinatura", obra: "Karin fecha os olhos e lê chamas quente/frio, força e emoção", adaptacao: "contorno magenta vazado estável, sem pulso: leitura firme da assinatura + barra de chakra", knockout: true, wave: false, espessura: 2, alphaThreshold: 0.45 }, medeQuantidade: true, uso: "passivo-ativo",
    acao: "Passivo contínuo (metade do alcance); ativo = alcance padrão 20 m + 4 m/Rastrear; estendido (Rastrear 4, selos + concentração) dobra o padrão a partir do turno seguinte",
    duracao: "Contínua (passivo)", ignoraCamuflagem: true,
    todo: "Custo do ativo/estendido não consta — alternar não cobra nada. Sem ataque surpresa (passivo), medir poder, analisar emoção, localizar sensor e identificar genjutsu (reação; no próprio usuário, Percepção Dif do genjutsu −2 níveis) são informação do mestre, sem identidade/quantidade no canvas (decisão vigente). Ryoushitsu (Rastrear 6): alcances dobrados, progressivo 100 m/Rastrear imóvel concentrado por 2 min, supressão de chakra Dif 9 + Rastrear (não contra olfato/visão; aliados em contato; usar jutsu cancela)."
  }),
  S("sns.efeito-restrito.cla-hyuuga.byakugan", "Byakugan (detecção)", "LB p. 157–159", {
    categoria: "visao", filtro: "criatura", canvas: true, modoId: "snsByakugan", cor: "#e0e7ff", visao: { padrao: "raio-X lavanda", obra: "único POV desenhado: preto e branco invertido, rede de chakra e tenketsu através de parede/corpo", adaptacao: "miolo claro lavanda fino e estático, sem vazado: ele vê a pessoa, não uma chama + barra de chakra", knockout: false, wave: false, espessura: 1, alphaThreshold: 0.2 }, medeQuantidade: true,
    custoChakra: 1, acao: "Parcial (modo)", duracao: "Contínua por uma cena",
    uso: "modo", ignoraCamuflagem: true,
    todo: "Base sem identidade: presença genérica 360° através de parede dentro do alcance. Medir poder e analisar emoções não automatizados (decisão vigente); cenário/ponto cego/Henge automático fora (não constam/decisão futura)."
  }),
  S("sns.aptidao.senjutsuNivel1", "Sensor de Chakra (Senjutsu Nv 1)", "GAS p. 16–19", {
    canvas: true, modoId: "snsSenjutsu", cor: "#22c55e", visao: { padrao: "energia natural", obra: "Modo Eremita sente energia natural e assinaturas; pigmentação laranja é do usuário", adaptacao: "contorno verde grosso vazado pulsando devagar: respiração do ambiente, não a cor do usuário", knockout: true, wave: true, espessura: 3, alphaThreshold: 0.5 }, uso: "modo",
    acao: "Contínuo no Modo Eremita", duracao: "Enquanto o modo durar",
    ignoraCamuflagem: true
  }),
  S("sns.aptidao.senjutsuNivel2", "Sensor de Chakra (Senjutsu Nv 2)", "GAS p. 16–19", {
    canvas: true, modoId: "snsSenjutsu", cor: "#22c55e", visao: { padrao: "energia natural", obra: "Modo Eremita sente energia natural e assinaturas; pigmentação laranja é do usuário", adaptacao: "contorno verde grosso vazado pulsando devagar: respiração do ambiente, não a cor do usuário", knockout: true, wave: true, espessura: 3, alphaThreshold: 0.5 }, uso: "modo",
    acao: "Contínuo no Modo Eremita", duracao: "Enquanto o modo durar",
    ignoraCamuflagem: true,
    todo: "Maximizado (Nv3, ação completa + 2 Chakra Senjutsu = 50 m/Espírito até o fim do próximo turno; concentração mantém — GAS p. 19) pelo chip de alcance ou botão Senjutsu; fora de combate fica até o reset de cena (decisão Ricardo 2026-12-27; ciclar ao padrão é grátis)."
  }),
  S("sns.modo.jinchuuriki.kurama", "Sensor de Emoções Negativas (Kurama)", "LB p. 221–222; H1 p. 52", {
    canvas: true, modoId: "snsKurama", cor: "#dc2626", visao: { padrao: "ódio sentido", obra: "Kurama sente ódio/intenção assassina mesmo oculto; dourado é a aura do usuário", adaptacao: "contorno vermelho-escuro grosso vazado pulsando: hostilidade do alvo, não aura de quem sente", knockout: true, wave: true, espessura: 4, alphaThreshold: 0.55 }, uso: "modo",
    acao: "Contínuo no Modo Kurama", duracao: "Enquanto o modo durar",
    ignoraCamuflagem: true,
    todo: "Alcance = o do Sensor (texto não altera). Emoção/intenção é informação do mestre, sem leitura automática."
  }),
  S("sns.efeito-restrito.cla-yamanaka.shindenshin", "Sensor de Mentes", "LB p. 199", {
    categoria: "mente", filtro: "consciencia", canvas: true, modoId: "snsMentes", cor: "#a78bfa", visao: { padrao: "consciência", obra: "Ino/Inoichi travam na mente e transmitem o sentido aos aliados", adaptacao: "miolo violeta fino translúcido pulsando: consciência presente, sem corpo nem pensamento", knockout: false, wave: true, espessura: 1, alphaThreshold: 0.3 },
    custoChakra: 2, acao: "Parcial", duracao: "Sustentada", uso: "toggle",
    todo: "Detecta ser com consciência (decisão 2026-12-13): flag consciencia=false do mestre desmarca (golem etc.); marionete não tem mente. Sem nome/pensamento."
  }),
  S("sns.efeito-restrito.cla-senju.transmissor", "Transmissor (semente)", "LB p. 83, 176, 180", {
    filtro: "semente", canvas: true, modoId: "snsTransmissor", cor: "#84cc16", visao: { padrao: "transmissão da semente", obra: "semente de madeira rastreia quem a carrega", adaptacao: "contorno verde-lima vazado pulsando só em quem carrega a semente", knockout: true, wave: true, espessura: 2, alphaThreshold: 0.35 }, custoChakra: 5,
    acao: "Movimento (uso curto) ou padrão + concentração para manter",
    duracao: "Como o Sensor; semente contínua", uso: "toggle", ignoraCamuflagem: true,
    todo: "Mesmas regras/custo/alcance do Sensor (LB p. 83), mas só detecta quem carrega a semente (LB p. 176); sem assinatura nem quantidade. Marcar semente no alvo mirado na carta Sensores."
  }),
  S("sns.efeito-restrito.hijutsu-jingokuon.sensibilidadeAuditiva", "Sensor Limitado (audição)", "H2 p. 48–49", {
    categoria: "audicao", filtro: "criatura", uso: "toggle",
    acao: "Rastrear 8: limitado; Rastrear 12: contínuo sem custo",
    duracao: "Contínua (Rastrear 12)",
    todo: "Alcance não consta — sem canvas e sem número inventado (TODO assistido: mestre informa). Parado/quieto e ambiente barulhento não são detectados (livro); custo antes de Rastrear 12 não consta."
  }),
  S("sns.efeito-restrito.hijutsu-jingokuon.osekkai", "Osekkai (audição)", "H2 p. 52", {
    categoria: "audicao", filtro: "criatura", uso: "toggle",
    acao: "Completa + concentração", duracao: "Concentração",
    todo: "Alcance 10 m consta, mas custo não consta e o filtro (movimento/barulho) não é verificável no canvas — TODO assistido, sem detecção automática."
  }),
  S("sns.efeito-restrito.cla-uchiha.sharinganNv1", "Visão de Chakra (Sharingan)", "LB p. 181–184", {
    categoria: "visao", uso: "modo", acao: "Parcial (modo)",
    duracao: "Contínua por uma cena",
    todo: "Alcance da visão de chakra não consta e o livro veda enxergar através de névoa/cobertura/camuflagem — sem canvas (só na conta), TODO assistido."
  }),
  S("sns.efeito-restrito.hijutsu-rinnegan.rinneganAptidao", "Visão de Chakra (Rinnegan)", "H1 p. 65–66", {
    categoria: "visao", uso: "permanente", acao: "Permanente",
    duracao: "Permanente",
    todo: "Alcance/parede/névoa não constam — sem canvas (só na conta), TODO assistido. Transmissão Visual é desenho próprio, fora da base."
  }),
  S("sns.efeito-restrito.hijutsu-kamijutsu.shikigamiNoMaiNivel2", "Papéis Sensores", "H1 p. 61", {
    categoria: "papel", filtro: "criatura", uso: "modo",
    acao: "Não consta", duracao: "Não consta",
    todo: "Custo/ação/alcance/duração não constam (remete ao Sensor Limitado sem dizer qual) — manual/mestre, sem canvas, TODO assistido."
  }),
  S("sns.item.samehada", "Samehada — Cheiro do Chakra", "H1 p. 90–92", {
    uso: "assistido", acao: "Não consta", duracao: "Não consta",
    todo: "Alcance/custo/assinatura não constam — TODO assistido, sem canvas. Posse por equipamentoId/snsId (sns.item.samehada) ou nome legado."
  }),
  // v3.77.335: Apagar Presença (H2 p. 71–72) é informação, não
  // canvas: diferencia assinatura e mede quantidade p/ o mestre
  // informar; marcador segue genérico (decisão vigente).
  S("sns.efeito-restrito.hijutsu-jinton.apagarPresenca", "Apagar Presença", "H2 p. 71–72", {
    uso: "assistido", medeQuantidade: true,
    acao: "Passivo sobre o Sensor (pré: Sensor, Rastrear 10)",
    duracao: "Contínua",
    todo: "Assinatura/quantidade são informação do mestre (chip/card), nunca identidade no canvas. Progressivo (Rastrear 14): 50 m/Rastrear imóvel concentrado 2 min — botão de alcance no chip do Sensor. Supressão de Forma (Suiton/Jinton 5): botão Supressão."
  }),
  // v3.77.335: Transmissão Visual (H1 p. 74) — vínculo ligado no
  // chip = corpo/invocação vinculado vê a origem (mesa confirma);
  // sem duplicar visão do núcleo.
  S("sns.efeito-restrito.hijutsu-rinnegan.transmissaoVisual", "Transmissão Visual", "H1 p. 74", {
    categoria: "visao", uso: "toggle",
    acao: "Visão compartilhada (corpos/invocações Animal/Naraka)",
    duracao: "Enquanto o vínculo durar",
    todo: "Ligado: sem surpresa/flanqueio/finta (exceto super-acelerada) se um vinculado vê a origem — vínculo e origem são da cena/mesa."
  })
]);

// Onda 202: caixa/espaço do snsId canônico resolve (anulado onda
// 146 e camuflagem onda 172 já normalizavam; aqui sumia o sentido).
export const sentidoPorSnsId = (snsId) => typeof snsId === "string"
  ? SENTIDOS_SNS.find((s) => s.snsId.toLowerCase() === snsId.trim().toLowerCase()) ?? null
  : null;

/** Modos de detecção da base (Foundry v14): walls:false, sem identidade. */
export const MODOS_DETECCAO_SNS = Object.freeze(
  [...new Map(SENTIDOS_SNS.filter((s) => s.canvas && s.modoId)
    .map((s) => [s.modoId, s])).values()]
    .map((s) => Object.freeze({
      // v3.77.337 (projeto visões): type é número DETECTION_TYPES
      // (SIGHT 0, MOVE 2, OTHER 3) e angle é boolean — string/360
      // podiam classificar como visão/respeitar ângulo do token.
      id: s.modoId, label: `Shinobi: ${s.nome}`,
      type: s.modoId === "snsSensorSolo" ? 2
        : s.modoId === "snsByakugan" ? 0 : 3,
      cor: s.cor, visao: Object.freeze({ ...s.visao }),
      walls: false, angle: false, revelaIdentidade: false,
      // Onda 146: congelado — push forjado punha sentido alheio no modo.
      snsIds: Object.freeze(SENTIDOS_SNS.filter((x) => x.modoId === s.modoId)
        .map((x) => x.snsId))
    })));

/**
 * Frente 3 R2 — pulso (wave) do contorno no canvas respeita a leitura
 * de movimento do jogador, como o CSS: "reduzido" sempre para;
 * "completo" explícito mantém; "sistema" (e escolha inválida) segue
 * o SO (prefers-reduced-motion). Sem wave, nunca pulsa — o contorno
 * estático continua mostrando presença/posição (nada de regra muda).
 */
export function pulsoSensorAtivo(wave, escolhaMovimento, soReduzido) {
  if (wave !== true) return false;
  if (escolhaMovimento === "reduzido") return false;
  if (escolhaMovimento === "completo") return true;
  return soReduzido !== true;
}

// Onda 172: opts/posse/modos/estado só objeto (array forjado com
// propriedade cunhava difOlfato/solo; idem ctx/alvo nas ondas 95/125).
// Onda 217: só propriedade própria (spread) — herança de protótipo
// cunhava posse/modos; estado já era own-only (hasOwn/entries).
const objeto = (v) => v && typeof v === "object" && !Array.isArray(v)
  ? { ...v } : {};

/**
 * R14 — Custo do Alcance Progressivo do Byakugan (LB p.159):
 * Rastrear 9+, imóvel concentrado 2 min/20 rodadas, 50 m por
 * Rastrear, "custa chakra igual a metade do nível de Rastrear"
 * (arredondamento geral p.27: para cima). null = sem acesso.
 * Kagura Ryoushitsu (LB p.223) e Apagar Presença (H2) não
 * declaram custo do progressivo — não consta, não cobra.
 */
export function custoProgressivoByakugan(rastrear) {
  const r = num(rastrear);
  return r >= 9 ? Math.ceil(r / 2) : null;
}

/** Dif do teste de Rastrear do Sensor Limitado (olfato), LB p. 83. */
export function difOlfato(opts = {}) {
  // Onda 146: null lançava; "false"/"0" truthy viravam Dif 30.
  // Onda 217: getter que lança fecha em 20, sem vazar.
  try { return objeto(opts).ambienteForte === true ? 30 : 20; }
  catch { return 20; }
}

// Onda 86: Infinity/NaN não viram alcance infinito nem prova de solo.
// Onda 89: boolean também não (true virava rastrear/chakra 1).
// Onda 134: só number|string (Symbol lançava no Number()).
// Onda 146: string só decimal ("0x10"/"1e2" cunhavam Rastrear/chakra).
// Onda 217: vírgula decimal pt-BR prova igual ao ponto ("9,5").
const decimal = (v) => typeof v === "number" ? v
  : typeof v === "string" && /^[+-]?\d+([.,]\d+)?$/.test(v.trim())
    ? Number(v.trim().replace(",", ".")) : NaN;
const num = (v) => Number.isFinite(decimal(v))
  ? Math.min(999, Math.max(0, Math.floor(decimal(v)))) : 0;

/**
 * Alcances do Kagura Shingan (LB p. 222–224): padrão 20 m + 4 m por
 * Rastrear (ativo), passivo = metade, estendido (Rastrear 4, selos +
 * concentração) dobra o padrão. Ryoushitsu (Rastrear 6) dobra padrão
 * e passivo e libera o progressivo (100 m/Rastrear, imóvel e
 * concentrado por 2 minutos) e a supressão de chakra (Dif do teste
 * de Rastrear do sensor = 9 + Rastrear do usuário).
 */
export function alcancesKagura(rastrear, ryoushitsu = false) {
  const r = num(rastrear);
  const dobra = ryoushitsu === true ? 2 : 1;
  const padrao = (20 + 4 * r) * dobra;
  return {
    padrao, passivo: padrao / 2, estendido: padrao * 2,
    progressivo: ryoushitsu === true ? 100 * r : null,
    difSupressaoChakra: ryoushitsu === true ? 9 + r : null
  };
}

/**
 * Estado dos sentidos na flag do ator: a chave é o snsId, que tem
 * pontos — e o update do Foundry expande chave com ponto em objeto
 * aninhado ({sns:{aptidao:{sensor:{ligado}}}}), então gravar a chave
 * crua fazia o sentido nunca ficar ligado (Hakken, teste ao vivo
 * 2026-12-27: gastou 2 chakra e o botão seguiu "desligado").
 * Grava com "."→"~"; lê as três formas (codificada, crua legada e
 * aninhada já expandida pelo Foundry) devolvendo mapa por snsId.
 */
const CHAVES_ESTADO_SENTIDO = ["ligado", "alcanceModo",
  "sensorExpira", "sensorMaximizadoExpira"];
export function estadoSentidosDoGravado(bruto) {
  const out = {}, prioridade = {}, vistos = new Set();
  const andar = (valor, caminho, profundidade = 0) => {
    // R5: ciclo/profundidade forjada estourava a pilha (e o
    // alternarSentido lia o estado depois de debitar).
    if (!valor || typeof valor !== "object" || Array.isArray(valor)
      || profundidade > 16 || vistos.has(valor)) return;
    vistos.add(valor);
    if (caminho && CHAVES_ESTADO_SENTIDO.some((k) => Object.hasOwn(valor, k))) {
      const snsId = caminho.replaceAll("~", ".");
      // R5: forma codificada (~) é a vigente e vence a crua/
      // aninhada legada duplicada, em qualquer ordem de leitura.
      const p = caminho.includes("~") ? 2 : 1;
      if ((prioridade[snsId] ?? 0) <= p) {
        prioridade[snsId] = p;
        out[snsId] = valor;
      }
      return;
    }
    let entradas;
    try { entradas = Object.entries(valor); } catch { return; }
    for (const [k, v] of entradas) {
      if (["__proto__", "constructor", "prototype"].includes(k)) continue;
      andar(v, caminho ? `${caminho}.${k}` : k, profundidade + 1);
    }
  };
  andar(bruto, "");
  return out;
}
export function estadoSentidosParaGravar(estado) {
  const out = {};
  for (const [snsId, valor] of Object.entries(estadoSentidosDoGravado(estado)))
    out[snsId.replaceAll(".", "~")] = valor;
  return out;
}

/**
 * Fonte única: {tem, ligado, alcance} por snsId, derivado do ctx.
 * ctx.posse é calculado pelo adaptador do ator (documents.sentidos)
 * com os helpers de posse existentes; aqui só regra de sentido.
 */
export function sentidosDoAtor(ctxBruto) {
  // Onda 217: getter que lança devolve o catálogo desligado
  // (mesma forma), sem derrubar ficha/HUD; onda 198 era só o chamador.
  try { return sentidosDoAtorInterno(ctxBruto); }
  catch {
    return SENTIDOS_SNS.map((s) => ({ ...s, tem: false, ligado: false,
      ativo: false, alcance: null, desligadoPor: null,
      alternavel: false, usavel: false }));
  }
}

function sentidosDoAtorInterno(ctxBruto) {
  const ctx = objeto(ctxBruto); // onda 217: ctx own-only (idem posse)
  const rastrear = num(ctx.rastrear);
  const espirito = num(ctx.espirito);
  // Imergir (LB p.103): visão limitada a visaoMaxM (10m; Nv4
  // sentidos livres = null) — teto só p/ sentidos de visão.
  const visaoMaxM = typeof ctx.visaoMaxM === "number"
    && Number.isFinite(ctx.visaoMaxM) && ctx.visaoMaxM > 0
    ? ctx.visaoMaxM : null;
  // Onda 125: posse/modos/estado só objeto; "false" string não
  // tem nem liga sentido (idem estado.ligado, onda 92).
  const posse = objeto(ctx.posse);
  const modos = objeto(ctx.modos);
  // Flag gravada codificada/aninhada volta a mapa por snsId.
  const estado = estadoSentidosDoGravado(objeto(ctx.estado));
  // Onda 146: só string entra (Object.create(null) lançava no
  // String()); caixa/acento/espaço normalizam — flag manual do
  // Anular Sentido ("visão"/"audição") e status "SNS-CEGO" casam.
  const norm = (v) => typeof v === "string"
    ? v.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    : null;
  const chave = (v) => norm(v)?.replace(/^sns-/, "") ?? null;
  // Onda 187: statuses é Set nativo no Foundry (config/documents já
  // aceitam Array|Set); só Array deixava cego/inconsciente ligado.
  // Onda 202: string única também é forma de status/anulado —
  // sem ela a condição não desligava (fail-open).
  // Onda 232: string "cego, surdo" idem — lista manual com
  // vírgula/ponto-e-vírgula não desligava nenhum (fail-open).
  const lista = (v) => Array.isArray(v) || v instanceof Set ? [...v]
    : typeof v === "string" && v.trim() ? v.split(/[,;]/) : [];
  const statuses = new Set(lista(ctx.statuses).map(chave).filter(Boolean));
  const anulados = new Set(lista(ctx.sentidosAnulados)
    .map(chave).filter(Boolean));
  // null/undefined = sem aptidão Sensor; "" = item legado sem escolha
  // estruturada (era Sensor normal antes da escolha existir).
  // Onda 187: caixa/espaço do valor canônico não perde o sentido.
  // Onda 232: legado só-espaços é o "" com espaço (idem caixa).
  const varianteNorm = norm(posse.sensorVariante);
  const variante = ["solo", "olfato", "normal"].includes(varianteNorm)
    ? varianteNorm
    : (varianteNorm === "" ? "normal" : null);
  const alcanceSensor = 10 + 2 * rastrear;

  const temDe = (s) => {
    switch (s.snsId) {
      case "sns.aptidao.sensor": return variante === "normal";
      case "sns.aptidao.sensor.solo": return variante === "solo";
      case "sns.aptidao.sensor.olfato": return variante === "olfato";
      case "sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu": return posse.hakken === true;
      case "sns.efeito-restrito.cla-uzumaki.kaguraShingan": return posse.kagura === true;
      case "sns.efeito-restrito.cla-hyuuga.byakugan": return posse.byakugan === true;
      // Decisão 20: LB tem Sensor grátis sem faixa Nv1/Nv2 —
      // um chip só, sem Aprimorado/Maximizado do Guia.
      case "sns.aptidao.senjutsuNivel1": return posse.senjutsuFonte === "lb"
        ? num(posse.senjutsuNivel) >= 1
        : num(posse.senjutsuNivel) === 1; // onda75: só o maior chip (Nv2 subsume Nv1)
      case "sns.aptidao.senjutsuNivel2": return posse.senjutsuFonte !== "lb"
        && num(posse.senjutsuNivel) >= 2;
      case "sns.modo.jinchuuriki.kurama": return posse.kurama === true;
      case "sns.efeito-restrito.cla-yamanaka.shindenshin": return num(posse.mentesNivel) >= 3;
      case "sns.efeito-restrito.cla-senju.transmissor": return posse.transmissor === true;
      case "sns.efeito-restrito.hijutsu-jingokuon.sensibilidadeAuditiva":
        return posse.audicao === true && rastrear >= 8;
      case "sns.efeito-restrito.hijutsu-jingokuon.osekkai": return posse.osekkai === true;
      case "sns.efeito-restrito.cla-uchiha.sharinganNv1": return posse.sharingan === true;
      case "sns.efeito-restrito.hijutsu-rinnegan.rinneganAptidao": return posse.rinnegan === true;
      case "sns.efeito-restrito.hijutsu-kamijutsu.shikigamiNoMaiNivel2":
        return num(posse.papeisNivel) >= 2;
      case "sns.item.samehada": return posse.samehada === true;
      case "sns.efeito-restrito.hijutsu-jinton.apagarPresenca":
        return posse.apagarPresenca === true && variante === "normal" && rastrear >= 10;
      case "sns.efeito-restrito.hijutsu-rinnegan.transmissaoVisual":
        return posse.transmissaoVisual === true;
      default: return false;
    }
  };

  // v3.77.335: alcance Estendido/Progressivo/Maximizado é estado
  // do ator (flags.sentidos[snsId].alcanceModo); canvas só recebe
  // o número. Pré-requisito do livro não cumprido = padrão.
  const modoAlcance = (s) => {
    const m = objeto(estadoDe(s.snsId)).alcanceModo;
    return ["estendido", "progressivo", "maximizado"].includes(m) ? m : "padrao";
  };
  // v3.77.357 (P0#6): modo de alcance gravado só vale com o
  // sentido ligado/ativo — Kagura passivo herdava o Progressivo
  // (100 m/Rastrear) sem ativar, furando o passivo do livro.
  const alcanceDe = (s, ativo, ligadoEfetivo = false) => {
    const modo = ligadoEfetivo ? modoAlcance(s) : "padrao";
    if (modo === "progressivo") {
      if (s.snsId.endsWith("byakugan") && rastrear >= 9) return 50 * rastrear;
      if (s.snsId.endsWith("kaguraShingan") && posse.ryoushitsu === true)
        return 100 * rastrear;
      if (s.snsId === "sns.aptidao.sensor" && posse.apagarPresenca === true
        && rastrear >= 14) return 50 * rastrear;
    }
    if (modo === "estendido") {
      if (s.snsId.endsWith("byakugan") && rastrear >= 5)
        return alcanceSensor * 2;
      if (s.snsId.endsWith("kaguraShingan") && rastrear >= 4)
        return alcancesKagura(rastrear, posse.ryoushitsu === true).estendido;
    }
    // P1-2 (GAS p.19): maximizado é do Senjutsu Nv3 — modo
    // gravado no Nv2 (chip antigo/forjado) não vale.
    if (modo === "maximizado" && s.snsId === "sns.aptidao.senjutsuNivel2"
      && posse.senjutsuFonte !== "lb" && num(posse.senjutsuNivel) >= 3)
      return 50 * espirito;
    switch (s.snsId) {
      case "sns.aptidao.sensor":
      case "sns.aptidao.sensor.solo":
      case "sns.aptidao.sensor.olfato":
      case "sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu":
      case "sns.efeito-restrito.cla-hyuuga.byakugan":
      case "sns.efeito-restrito.cla-yamanaka.shindenshin":
      case "sns.modo.jinchuuriki.kurama":
      case "sns.efeito-restrito.cla-senju.transmissor":
        return alcanceSensor;
      case "sns.efeito-restrito.cla-uzumaki.kaguraShingan": {
        // Ryoushitsu Kagura Shingan dobra padrão e passivo (LB p. 223).
        const padrao = (20 + 4 * rastrear)
          * (posse.ryoushitsu === true ? 2 : 1);
        return ativo ? padrao : padrao / 2;
      }
      // LB p.240: aptidão Sensor grátis, distingue assinaturas;
      // fórmula própria não consta — alcance da aptidão Sensor.
      case "sns.aptidao.senjutsuNivel1": return posse.senjutsuFonte === "lb"
        ? alcanceSensor : 5 + espirito;
      case "sns.aptidao.senjutsuNivel2": return 10 + 2 * espirito;
      case "sns.efeito-restrito.hijutsu-jingokuon.osekkai": return 10;
      default: return null; // não consta — nunca inventar
    }
  };

  // Onda 202: chave de estado caixa/espaço liga (flag manual/macro);
  // chave canônica presente manda sobre duplicada variante.
  const estadoDe = (snsId) => {
    if (Object.hasOwn(estado, snsId)) return estado[snsId];
    const alvo = snsId.toLowerCase();
    for (const [k, v] of Object.entries(estado))
      if (k.trim().toLowerCase() === alvo) return v;
    return undefined;
  };

  return SENTIDOS_SNS.map((s) => {
    const tem = temDe(s);
    // Onda 92: só boolean true liga (flag "false" string ligava).
    // Onda 187: estado aninhado array/função com ligado cunhava
    // (a guarda da onda 172 era só no objeto do topo).
    const ativo = objeto(estadoDe(s.snsId)).ligado === true;
    // Caça-quebras 2026-12-28: executor grava modo {ativo:true};
    // exigir ===true deixava Byakugan/Sharingan/Senjutsu/Papéis
    // sempre "desligado" no Sensors com o modo ativo e pago.
    const modoLigado = (m) => m !== undefined && m !== null
      && m !== false && m !== "false" && m !== 0
      && !(typeof m === "object" && "ativo" in m && m.ativo !== true);
    let ligado = false;
    if (tem) {
      if (s.uso === "toggle") ligado = ativo;
      else if (s.uso === "passivo-ativo") ligado = true; // passivo Kagura
      else if (s.uso === "permanente") ligado = true;
      else if (s.snsId === "sns.efeito-restrito.cla-hyuuga.byakugan") ligado = modoLigado(modos.byakugan);
      else if (s.snsId === "sns.efeito-restrito.cla-uchiha.sharinganNv1") ligado = modoLigado(modos.sharingan);
      else if (s.snsId.startsWith("sns.aptidao.senjutsu")) ligado = modoLigado(modos.modoEremita);
      else if (s.snsId === "sns.modo.jinchuuriki.kurama") ligado = norm(ctx.modoJinchuuriki) === "kurama"; // onda 187: caixa/espaço
      else if (s.snsId === "sns.efeito-restrito.hijutsu-kamijutsu.shikigamiNoMaiNivel2")
        ligado = modoLigado(modos.shikigamiNoMai);
      // uso "acao" (olfato) e "assistido" nunca ficam ligados.
    }
    if (s.snsId === "sns.efeito-restrito.hijutsu-jingokuon.sensibilidadeAuditiva"
      && tem && rastrear >= 12) ligado = true; // contínuo sem custo (H2 p. 48)

    // Desligamento por condição (mapa por sentido, LB p. 236, 277–278).
    // Onda 67: vale também desligado — alternarSentido/usarOlfato
    // consultam desligadoPor ANTES de ligar/usar; só com ligado ele
    // nunca aparecia e dava p/ ligar/usar inconsciente/anulado.
    let desligadoPor = null;
    if (tem) {
      // Onda 89: morto (derivado da Vitalidade, documents.sentidos
      // injeta "morto") não sente — antes o sentido seguia ligado.
      if (statuses.has("morto")) desligadoPor = "Morto";
      else if (statuses.has("inconsciente")) desligadoPor = "Inconsciente";
      else if (statuses.has("cego") && s.categoria === "visao") desligadoPor = "Cego";
      else if (statuses.has("surdo") && s.categoria === "audicao") desligadoPor = "Surdo";
      else if (anulados.has(s.snsId.toLowerCase()) || anulados.has(s.categoria)
        || (anulados.has("sensor") && s.categoria === "chakra")
        || (anulados.has("especial") && s.canvas)) desligadoPor = "Anular Sentido";
      if (desligadoPor) ligado = false;
    }

    return {
      ...s,
      ...(s.snsId === "sns.aptidao.senjutsuNivel1"
        && posse.senjutsuFonte === "lb"
        ? { nome: "Sensor de Chakra (Senjutsu)", fonte: "LB p. 240" }
        : {}),
      tem, ligado,
      // v3.77.267 (Ricardo): custo é só ao ativar (Hakken 2);
      // ligado, o próximo clique desativa grátis — botão sem custo.
      custoChakra: ligado
        && s.snsId === "sns.efeito-restrito.cla-inuzuka.hakkenNoJutsu"
        ? 0 : s.custoChakra,
      // Onda 146: Kagura sem posse/desligado anunciava ativo/"ligado"
      // no chip (flag residual); estado gravado não se perde.
      ativo: tem && !desligadoPor
        && (s.uso === "passivo-ativo" ? ativo : ligado),
      // Onda 67: sem posse não há alcance (não anunciar número de
      // sentido que o ator não tem). Onda 172: desligado, Kagura
      // anuncia o passivo — flag ativo residual não dobra o chip.
      alcance: tem ? (() => {
        const bruto = alcanceDe(s, ativo && !desligadoPor,
          s.uso === "passivo-ativo" ? ativo && !desligadoPor : ligado);
        return bruto != null && visaoMaxM != null && s.categoria === "visao"
          ? Math.min(bruto, visaoMaxM) : bruto;
      })() : null,
      // Kagura/Ryoushitsu (LB p. 222–224): números derivados p/ ficha/HUD.
      ...(s.snsId === "sns.efeito-restrito.cla-uzumaki.kaguraShingan" && tem
        ? (() => { const a = alcancesKagura(rastrear, posse.ryoushitsu === true);
            return { alcancePadrao: a.padrao, alcancePassivo: a.passivo,
              alcanceEstendido: a.estendido,
              alcanceProgressivo: a.progressivo,
              difSupressaoChakra: a.difSupressaoChakra,
              ryoushitsu: posse.ryoushitsu === true }; })()
        : {}),
      alcanceModo: modoAlcance(s),
      // Modos de alcance que o livro libera p/ este ator (chip).
      alcanceModos: !tem ? [] : [
        ...(s.snsId.endsWith("byakugan") && rastrear >= 5
          ? [{ id: "estendido", rotulo: "Estendido" }] : []),
        ...(s.snsId.endsWith("byakugan") && rastrear >= 9
          ? [{ id: "progressivo", rotulo: "Progressivo",
              custoChakra: custoProgressivoByakugan(rastrear) }] : []),
        ...(s.snsId.endsWith("kaguraShingan") && rastrear >= 4
          ? [{ id: "estendido", rotulo: "Estendido" }] : []),
        ...(s.snsId.endsWith("kaguraShingan") && posse.ryoushitsu === true
          ? [{ id: "progressivo", rotulo: "Progressivo" }] : []),
        ...(s.snsId === "sns.aptidao.sensor" && posse.apagarPresenca === true
          && rastrear >= 14 ? [{ id: "progressivo", rotulo: "Progressivo" }] : []),
        ...(s.snsId === "sns.aptidao.senjutsuNivel2"
          && posse.senjutsuFonte !== "lb" && num(posse.senjutsuNivel) >= 3
          ? [{ id: "maximizado", rotulo: "Maximizado", custoSenjutsu: 2 }] : [])
      ],
      desligadoPor,
      alternavel: tem && (s.uso === "toggle" || s.uso === "passivo-ativo")
        && !(s.snsId === "sns.efeito-restrito.hijutsu-jingokuon.sensibilidadeAuditiva"
          && rastrear >= 12),
      usavel: tem && s.uso === "acao"
    };
  });
}

/**
 * Filtro do alvo detectado (puro; main.mjs alimenta do token/ator).
 * Hidden nunca; chakra>0 nos sentidos de chakra; solo só tocando o
 * solo; mente só com consciência. Supressão de Chakra (flag do
 * mestre) bloqueia sentido de chakra, exceto solo/visão/olfato/mente
 * (LB p. 223; H2 p. 71–72).
 */
export function podeDetectarSentido(snsId, alvo = {}) {
  // Onda 217: getter que lança fecha o filtro, sem vazar p/ percepção.
  try { return podeDetectarSentidoInterno(snsId, alvo); }
  catch { return false; }
}

function podeDetectarSentidoInterno(snsId, alvo = {}) {
  if (!alvo || typeof alvo !== "object" || Array.isArray(alvo)) return false; // onda 95/101: null/array não lança nem detecta
  alvo = { ...alvo }; // onda 217: own-only (herdado não cunha/esconde)
  const s = sentidoPorSnsId(snsId);
  if (!s || !s.canvas) return false;
  // Onda 125: só boolean true esconde/suprime ("false" string
  // escondia o token e suprimia o chakra no filtro puro).
  if (alvo.hidden === true) return false;
  if (alvo.suprimidoChakra === true && s.filtro === "chakra") return false;
  // v3.77.335: Supressão de Forma (H2 p. 71–72) bloqueia todos os
  // sensores exceto solo; Visão de Chakra (Byakugan) vê através.
  if (alvo.suprimidoForma === true && s.filtro !== "solo"
    && !s.snsId.endsWith("byakugan")) return false;
  // Onda 232: chakra > 0 é > 0 — o floor do num() apagava
  // fração positiva (<1); hex/bool/Infinity seguem fora (decimal).
  const chakraPositivo = Number.isFinite(decimal(alvo.chakra))
    && decimal(alvo.chakra) > 0;
  switch (s.filtro) {
    case "chakra": return chakraPositivo;
    case "solo":
      if (!chakraPositivo) return false;
      if (alvo.tocandoSolo === true) return true;
      if (alvo.tocandoSolo === false) return false;
      // Onda 89: elevação boolean (false=0) não prova contato com o solo.
      // Onda 202: string decimal prova (idem chakra/distância, onda 146).
      return Number.isFinite(decimal(alvo.elevacao))
        && decimal(alvo.elevacao) <= 0;
    case "consciencia":
      // Onda 187: caixa/espaço não furam "marionete não tem mente".
      if (typeof alvo.tipoAtor === "string"
        && alvo.tipoAtor.trim().toLowerCase() === "marionete") return false;
      // R5: "false" string marcava consciência (idem onda 125).
      if (typeof alvo.consciencia === "string"
        && ["", "false", "0", "nao", "não", "no", "null"]
          .includes(alvo.consciencia.trim().toLowerCase())) return false;
      return alvo.consciencia !== false;
    case "semente": return alvo.sementeTransmissora === true
      || (typeof alvo.sementeTransmissora === "string"
        && !["", "false", "0", "nao", "não", "no", "null"]
          .includes(alvo.sementeTransmissora.trim().toLowerCase()));
    case "criatura": return true;
    default: return false;
  }
}

/**
 * Névoa/camuflagem (LB p. 273): ignora o erro só com sentido de
 * chakra ligado E alvo dentro do alcance (solo exige alvo tocando
 * o solo). Sem distância conhecida, não prova alcance.
 */
export function ignoraCamuflagemSentido(sentidos = [], distanciaM = null,
  opts = {}) {
  // Onda 217: getter que lança (elemento/opts) fecha, sem vazar.
  try { return ignoraCamuflagemSentidoInterno(sentidos, distanciaM, opts); }
  catch { return false; }
}

function ignoraCamuflagemSentidoInterno(sentidos = [], distanciaM = null,
  opts = {}) {
  // Onda 146: " " virava 0 m, [5]/"0x5" convertiam, Symbol lançava,
  // opts null lançava e ignoraCamuflagem "false" ignorava.
  const distancia = decimal(distanciaM);
  if (!Number.isFinite(distancia) || distancia < 0) return false;
  const alvoTocandoSolo = objeto(opts).alvoTocandoSolo;
  // Onda 217: Set também é forma de sentidos (idem statuses, onda 187).
  return (Array.isArray(sentidos) || sentidos instanceof Set
    ? [...sentidos] : []).some((s) => {
    // Onda 187: elemento array/função com props cunhava (idem opts
    // array da onda 172); só objeto simples entra.
    // Onda 202: desligadoPor presente não ignora (elemento forjado/
    // velho ligado:true); alcance string decimal prova (idem distância).
    if (!s || typeof s !== "object" || Array.isArray(s)) return false;
    s = { ...s }; // onda 217: own-only (herdado não cunha sentido)
    if (s.tem !== true || s.ligado !== true || s.desligadoPor)
      return false;
    const alcance = decimal(s.alcance);
    if (!Number.isFinite(alcance) || alcance < 0
      || distancia > alcance) return false;
    // Onda 172: snsId conhecido manda no catálogo — filtro/ignora
    // forjados no objeto não furam solo nem cunham olfato/audição.
    // Sem snsId (duck dos chamadores/testes), vale o campo, com
    // caixa/espaço normalizados ("SOLO" não fura).
    // Onda 187: snsId presente e desconhecido/não-string não cai no
    // duck — identidade que não consta no catálogo não ignora.
    const catalogo = sentidoPorSnsId(s.snsId); // onda 202: fonte única
    if (s.snsId !== undefined && !catalogo) return false;
    const ignora = catalogo ? catalogo.ignoraCamuflagem
      : s.ignoraCamuflagem === true;
    const filtro = catalogo ? catalogo.filtro
      : (typeof s.filtro === "string" ? s.filtro.trim().toLowerCase() : "");
    return ignora && (filtro !== "solo" || alvoTocandoSolo === true);
  });
}

/**
 * v3.77.337 — Barra de chakra ao lado do token (Ricardo): só quem
 * mede quantidade vê. Livro: Apagar Presença diferencia assinatura
 * e mede a quantidade (H2 p. 71, sobre o Sensor ligado); Kagura
 * (LB p. 223) e Byakugan (LB p. 158) medem poder/força aproximada
 * — a barra e o número exato são a tradução pedida por Ricardo.
 * Sensor comum (LB p. 83): localização exata, NÃO mede quantidade
 * nem diferencia assinatura — sem barra. Senjutsu/Kurama só
 * distinguem assinatura (GAS p. 16–19; LB p. 222): sem barra.
 * opts.mostrarNumero=false (setting) some só o número, barra fica.
 */
export function barraChakraSensor(sentidos, alvo, distanciaM, opts = {}) {
  try {
    const lista = Array.isArray(sentidos) ? sentidos : [];
    const distancia = decimal(distanciaM);
    if (!Number.isFinite(distancia) || distancia < 0) return null;
    if (!alvo || typeof alvo !== "object" || Array.isArray(alvo)) return null;
    const atual = decimal(alvo.chakra), max = decimal(alvo.chakraMax);
    if (!Number.isFinite(atual) || !Number.isFinite(max) || max <= 0
      || atual <= 0) return null;
    const sensor = lista.find((s) => s?.snsId === "sns.aptidao.sensor");
    for (const s of lista) {
      if (!s || typeof s !== "object" || Array.isArray(s)) continue;
      const catalogo = sentidoPorSnsId(s.snsId);
      if (!catalogo?.medeQuantidade || s.tem !== true || s.desligadoPor)
        continue;
      // Apagar Presença é passivo sobre o Sensor: vale o Sensor
      // ligado e o alcance dele; os demais, o próprio sentido.
      const base = catalogo.canvas ? s : sensor;
      // R5: base (Sensor do Apagar Presença) também exige posse —
      // lista forjada com tem:false media quantidade sem o sentido.
      if (!base?.ligado || base.tem !== true || base.desligadoPor) continue;
      const alcance = decimal(base.alcance);
      if (!Number.isFinite(alcance) || distancia > alcance) continue;
      if (!podeDetectarSentido(base.snsId, alvo)) continue;
      return {
        snsId: s.snsId, cor: catalogo.cor ?? base.cor ?? "#38bdf8",
        atual: Math.min(atual, max), max,
        fracao: Math.min(1, Math.max(0, atual / max)),
        mostrarNumero: objeto(opts).mostrarNumero !== false
      };
    }
    return null;
  } catch { return null; }
}
