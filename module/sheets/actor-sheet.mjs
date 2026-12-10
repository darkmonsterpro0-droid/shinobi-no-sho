/**
 * sheets/actor-sheet.mjs — Ficha de personagem (ActorSheetV2, Foundry v14)
 * ---------------------------------------------------------------------------
 * ApplicationV2 + HandlebarsApplicationMixin. PARTS permite re-render
 * parcial; ações por `data-action` (nada de activateListeners/jQuery).
 * Abas: Identidade, Atributos & Perícias, Poderes & Jutsus, Aptidões,
 * Clã/Hijutsu, Equipamentos, Combate, Notas, Criação & Evolução,
 * Kuchiyose, Kugutsu, Databook e Configurações (v1.9.0).
 *
 * A ficha NÃO decide nada pelo jogador: os botões rolam testes e
 * debitam custos; escolher alvo, defesa e manobra é decisão de quem joga.
 * ---------------------------------------------------------------------------
 */

import {
  ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS,
  RANKS_JUTSU, ELEMENTOS, JUTSUS_BASICOS, PASSOS_CRIACAO, CLAS, HIJUTSUS, HIJUTSU_DETALHES,
  CLA_DETALHES, LIVROS_FONTE, gruposHijutsusPorLivro, gruposClasPorLivro,
  textoAtualizacoes,
  TENDENCIAS, APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, ARMAS_DE_FOGO,
  FERRAMENTAS_UTILITARIAS, ESPECIES_KUCHIYOSE, especiePorId, ncMaximoKuchiyose,
  custoChakraKuchiyose, quantidadeMaximaKuchiyose, armaFogoPorId, ferramentaPorId, aptidaoPorId, textoPreRequisitos,
  aptidaoPorNome, checarPreRequisito, textoPreRequisito,
  DISPOSITIVOS_KUGUTSU, MARIONETES_EXEMPLO, dispositivoKugutsuPorId, aptidaoKugutsuPorId,
  RECURSOS_ESPECIAIS, limitePoderPericia, EIXOS_MAPA_PODER, pontosRadarMapaPoder,
  valorEixoMapaPoder, validarMapaPoder,
  EFEITOS_HIJUTSU, EFEITOS_CLA, efeitosDeHijutsu, efeitosDeCla, efeitosAcimaDoNivel, hijutsuIdPorNome, textoEfeito,
  REGRAS_OPCIONAIS, PONTOS_PODER_POR_NC_OPCOES, ACOES_SOCIAIS_YIN_YANG,
  OPCOES_RECUPERACAO_ACELERADA, recuperacaoAceleradaValores, MANOBRAS_DETALHES, PODERES_COMUNS
} from "../config.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export class ShinobiSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "actor"],
    position: { width: 780, height: 680 },
    window: { resizable: true },
    actions: {
      setTab: ShinobiSheet.#onSetTab,
      rollAtributo: ShinobiSheet.#onRollAtributo,
      rollPericia: ShinobiSheet.#onRollPericia,
      rollHabilidade: ShinobiSheet.#onRollHabilidade,
      rollSocial: ShinobiSheet.#onRollSocial,
      rollIniciativa: ShinobiSheet.#onRollIniciativa,
      usarItem: ShinobiSheet.#onUsarItem,
      editarItem: ShinobiSheet.#onEditarItem,
      removerItem: ShinobiSheet.#onRemoverItem,
      adicionarJutsuBasico: ShinobiSheet.#onAdicionarJutsuBasico,
      adicionarAptidao: ShinobiSheet.#onAdicionarAptidao,
      adicionarArmaFogo: ShinobiSheet.#onAdicionarArmaFogo,
      adicionarFerramenta: ShinobiSheet.#onAdicionarFerramenta,
      invocar: ShinobiSheet.#onInvocar,
      criarInvocacao: ShinobiSheet.#onCriarInvocacao,
      abrirInvocacao: ShinobiSheet.#onAbrirInvocacao,
      criarMarionete: ShinobiSheet.#onCriarMarionete,
      criarConjuntoAkahigi: ShinobiSheet.#onCriarConjuntoAkahigi,
      abrirMarionete: ShinobiSheet.#onAbrirMarionete,
      conectarMarionete: ShinobiSheet.#onConectarMarionete,
      desconectarMarionete: ShinobiSheet.#onDesconectarMarionete,
      repararMarionete: ShinobiSheet.#onRepararMarionete,
      ejetarReceptaculo: ShinobiSheet.#onEjetarReceptaculo,
      adicionarDispositivo: ShinobiSheet.#onAdicionarDispositivo,
      removerDispositivo: ShinobiSheet.#onRemoverDispositivo,
      atacarDispositivo: ShinobiSheet.#onAtacarDispositivo,
      evoluirNC: ShinobiSheet.#onEvoluirNC,
      evoluirPorExp: ShinobiSheet.#onEvoluirPorExp,
      recuperacaoAcelerada: ShinobiSheet.#onRecuperacaoAcelerada
    },
    form: { handler: ShinobiSheet.#onSubmit, submitOnChange: true }
  };

  static PARTS = {
    header: { template: "systems/shinobi-no-sho/templates/actor-sheet.hbs" }
  };

  /** Aba ativa (padrão: identidade). Guardada na instância, não no banco. */
  _tab = "identidade";

  /** Escolha transitória da aba Kuchiyose (espécie/quantidade a invocar) — não é dado da ficha, só da sessão. */
  _kuchiyoseEspecie = "";
  _kuchiyoseQuantidade = 1;

  /** Escolha transitória da aba Kugutsu (exemplo/nome da marionete a criar) — não é dado da ficha, só da sessão. */
  _kugutsuExemplo = "";
  _kugutsuNome = "";
  _kugutsuTamanho = "Média";

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const sys = this.actor.system;
    context.system = sys;
    context.tab = this._tab;
    context.config = {
      atributos: ATRIBUTOS, habilidades: HABILIDADES_COMBATE, pericias: PERICIAS,
      sociais: ATRIBUTOS_SOCIAIS, ranks: RANKS_JUTSU, elementos: ELEMENTOS,
      jutsusBasicos: JUTSUS_BASICOS, clas: CLAS, hijutsus: HIJUTSUS,
      hijutsuDetalhes: HIJUTSU_DETALHES, claDetalhes: CLA_DETALHES,
      livrosFonte: LIVROS_FONTE,
      tendencias: TENDENCIAS, recursosEspeciais: RECURSOS_ESPECIAIS
    };
    // v2.4.0 — Hijutsus e clãs divididos por livro: grupos prontos para a
    // aba Clã/Hijutsu (cada entrada traz `livro` e `atualizacoes`; o texto
    // da atualização já vem calculado em `atualizacaoTexto`).
    const comTexto = (lista) => lista.map((e) => ({ ...e, atualizacaoTexto: textoAtualizacoes(e.atualizacoes) }));
    // v2.8.0 — Efeitos por nível dos hijutsus/clãs: contagem por entrada
    // do catálogo (o texto completo vive em module/efeitos-hijutsu.mjs).
    context.hijutsusPorLivro = gruposHijutsusPorLivro()
      .map((g) => ({ ...g, hijutsus: comTexto(g.hijutsus).map((d) => ({ ...d, totalEfeitos: efeitosDeHijutsu(d.id).length })) }));
    context.clasPorLivro = gruposClasPorLivro()
      .map((g) => ({ ...g, clas: comTexto(g.clas).map((c) => ({ ...c, totalEfeitos: efeitosDeCla(c.nome).length })) }));
    context.poderes = this.actor.items.filter((i) => i.type === "jutsu");
    // v2.8.0 — Hijutsus do ator com os efeitos catalogados e os efeitos
    // acima do nível do item (só aviso — ver validarHijutsu()).
    context.hijutsus = this.actor.items.filter((i) => i.type === "hijutsu").map((i) => {
      const detalheId = hijutsuIdPorNome(i.name);
      const efeitos = efeitosDeHijutsu(detalheId);
      return {
        id: i.id, name: i.name, system: i.system, efeitos,
        efeitosAcima: efeitosAcimaDoNivel(detalheId, i.system?.nivel ?? 1)
      };
    });
    // v0.4.0 — Hijutsu: detalhe do clã escolhido e validação da regra
    // clã OU hijutsu (LB p. 29) — só avisa, não bloqueia.
    context.claDetalhe = CLA_DETALHES.find((c) => c.nome === (sys.identidade?.cla ?? "").trim()) ?? null;
    // v2.8.0 — Efeitos catalogados do clã escolhido (LB p. 142–195; H1; H2).
    context.claEfeitos = efeitosDeCla(sys.identidade?.cla ?? "");
    context.validacaoHijutsu = typeof this.actor.validarHijutsu === "function"
      ? this.actor.validarHijutsu()
      : { ok: true, avisos: [] };
    // v2.0.0 — Poderes das Bijuus (GAS p. 99–108): validação (Esp 4,
    // toggle, Jinchuuriki, limite de Especiais) — só avisa, não bloqueia.
    context.validacaoBijuu = typeof this.actor.validarPoderesBijuu === "function"
      ? this.actor.validarPoderesBijuu()
      : { ok: true, avisos: [] };
    // v2.3.0 — Selos de mão (LB p. 86): avisa quando há jutsus com
    // selos na ficha e o ator não pode fazê-los (Amputado, Modo/Forma
    // Bijuu, mãos ocupadas).
    context.validacaoSelos = typeof this.actor.validarSelos === "function"
      ? this.actor.validarSelos()
      : { ok: true, avisos: [] };
    // v2.7.0 — Poderes comuns (LB p. 91–123; GAS p. 48–55): catálogo
    // por poder (com nº de efeitos) e validação de pré-requisitos —
    // só avisa, não bloqueia.
    context.poderesComuns = PODERES_COMUNS.map((p) => ({
      ...p, totalEfeitos: p.efeitos.length,
      naFicha: context.poderes.filter((j) => (j.system?.efeitoId ?? "") && PODERES_COMUNS.some((q) => q.id === p.id && q.efeitos.some((e) => e.id === j.system.efeitoId))).length
    }));
    context.validacaoPoderesComuns = typeof this.actor.validarPoderesComuns === "function"
      ? this.actor.validarPoderesComuns()
      : { ok: true, avisos: [] };
    // v2.1.0 — Jinchuuriki completo (H1 p. 29–52): resumo da Bijuu
    // escolhida (tabela, Controle Total, modos, técnicas, efeitos).
    context.jinchuuriki = typeof this.actor.resumoJinchuuriki === "function"
      ? this.actor.resumoJinchuuriki()
      : { tem: false };
    // v2.5.0 — Samurai completo (H1 p. 75–78): resumo das 9 aptidões
    // restritas (7 da v2.5.0 + 2 de selos da v2.3.0) e restrições.
    context.samurai = typeof this.actor.resumoSamurai === "function"
      ? this.actor.resumoSamurai()
      : { tem: false };
    context.equipamentos = this.actor.items.filter((i) => i.type === "equipamento");
    context.talentos = this.actor.items.filter((i) => i.type === "talento");
    // v1.2.0 — Armas de Fogo (GAS p. 56–58): catálogo, armas da ficha
    // enriquecidas com o detalhe (alcance efetivo, dano, manuseio,
    // carregada/danificada/modificada) e validação (só avisa, não
    // bloqueia). A munição total entra no aviso de falta de munição.
    context.armasFogoCatalogo = ARMAS_DE_FOGO;
    const bonusArmas = typeof this.actor.bonusArmasFogo === "function" ? this.actor.bonusArmasFogo() : {};
    context.bonusArmasFogo = bonusArmas;
    context.municaoTotal = typeof this.actor.municaoTotal === "function" ? this.actor.municaoTotal() : 0;
    context.armasFogo = typeof this.actor.armasFogo === "function" ? this.actor.armasFogo().map((item) => {
      const detalhe = typeof this.actor.detalheArmaFogo === "function" ? this.actor.detalheArmaFogo(item) : null;
      return {
        item, detalhe,
        alcanceEfetivo: typeof this.actor.alcanceEfetivoArmaFogo === "function" ? this.actor.alcanceEfetivoArmaFogo(item) : 0,
        danoArma: typeof this.actor.danoArmaArmaFogo === "function" ? this.actor.danoArmaArmaFogo(item) : 0,
        danoBase: typeof this.actor.danoBaseDistanciaArmaFogo === "function" ? this.actor.danoBaseDistanciaArmaFogo(item) : 0,
        cdEfetiva: typeof this.actor.cdEfetivaArmaFogo === "function" ? this.actor.cdEfetivaArmaFogo(item) : 0
      };
    }) : [];
    context.validacaoArmasFogo = typeof this.actor.validarArmasFogo === "function"
      ? this.actor.validarArmasFogo()
      : { ok: true, avisos: [] };
    // v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
    // LB p. 130, 134–135): catálogo, ferramentas da ficha enriquecidas
    // com o detalhe (alcance efetivo, ação efetiva) e validação (só
    // avisa, não bloqueia). A quantidade do item é o estoque.
    context.ferramentasCatalogo = FERRAMENTAS_UTILITARIAS;
    const bonusFerramentas = typeof this.actor.bonusFerramentas === "function" ? this.actor.bonusFerramentas() : {};
    context.bonusFerramentas = bonusFerramentas;
    context.ferramentas = typeof this.actor.ferramentas === "function" ? this.actor.ferramentas().map((item) => {
      const detalhe = typeof this.actor.detalheFerramenta === "function" ? this.actor.detalheFerramenta(item) : null;
      return {
        item, detalhe,
        alcanceEfetivo: typeof this.actor.alcanceEfetivoFerramenta === "function" ? this.actor.alcanceEfetivoFerramenta(item) : 0,
        acaoEfetiva: typeof this.actor.acaoEfetivaFerramenta === "function" ? this.actor.acaoEfetivaFerramenta(item) : (detalhe?.acao ?? "")
      };
    }) : [];
    context.validacaoFerramentas = typeof this.actor.validarFerramentas === "function"
      ? this.actor.validarFerramentas()
      : { ok: true, avisos: [] };
    // v1.2.0 — Saika Ikki (GAS p. 13–15): catálogo de aptidões restritas.
    context.aptidoesSaika = APTIDOES_SAIKA_IKKI;
    // v1.1.0 — Aptidões de Combate: catálogo, aptidões da ficha
    // enriquecidas com o detalhe, validação de pré-requisitos (só
    // avisa, não bloqueia) e bônus efetivos. O custo em pontos de
    // poder (3 gratuitas; demais, 2 PP — LB p. 20, 56) entra na conta
    // de pontos restantes (ver pontosPoderes abaixo).
    context.aptidoesCatalogo = APTIDOES_COMBATE;
    const aptidoesCombate = typeof this.actor.aptidoesCombate === "function"
      ? this.actor.aptidoesCombate()
      : [];
    const detalhePorItem = new Map(aptidoesCombate.map(({ item, detalhe }) => [item.id, detalhe]));
    context.aptidoes = context.talentos.map((item) => {
      const detalhe = detalhePorItem.get(item.id) ?? null;
      return {
        item, detalhe,
        preRequisitosTexto: detalhe ? textoPreRequisitos(detalhe.preRequisitos) : (item.system?.preRequisitos ?? ""),
        nivel2Texto: detalhe?.nivel2 ? textoPreRequisitos(detalhe.nivel2.preRequisitos) : ""
      };
    });
    context.validacaoAptidoes = typeof this.actor.validarAptidoes === "function"
      ? this.actor.validarAptidoes()
      : { ok: true, avisos: [] };
    context.bonusAptidoes = typeof this.actor.bonusAptidoes === "function"
      ? this.actor.bonusAptidoes()
      : {};
    context.custoAptidoes = typeof this.actor.custoAptidoesPP === "function"
      ? this.actor.custoAptidoesPP()
      : { total: 0, gratuitas: 0, pagas: 0, custo: 0 };
    // v1.5.0 — Shinobi (criação e evolução, LB p. 18–32, 53–55, 126):
    // resumo da criação, validação (só avisa, nunca bloqueia), os 11
    // passos e a prévia dos pontos ganhos ao subir 1 NC.
    context.passosCriacao = PASSOS_CRIACAO;
    context.resumoCriacao = typeof this.actor.resumoCriacao === "function"
      ? this.actor.resumoCriacao()
      : null;
    context.validacaoCriacao = typeof this.actor.validarCriacao === "function"
      ? this.actor.validarCriacao()
      : { ok: true, avisos: [], checklist: [] };
    const ncAtual = sys.nivel ?? 4;
    context.evolucaoProximoNC = typeof this.actor.evolucaoPara === "function"
      ? this.actor.evolucaoPara(ncAtual + 1)
      : null;
    context.condicoesAtivas = [...(this.actor.effects?.values() ?? [])];
    // v2.6.0 — Catálogo de manobras (LB p. 261–268; GAS p. 86): o
    // catálogo vive na ficha (aba Combate) — o HUD só usa as manobras
    // em combate e não o duplica.
    context.manobrasDetalhes = MANOBRAS_DETALHES;
    context.faixaVitalidade = this.actor.faixaVitalidade?.() ?? "normal";
    context.difEsquiva = this.actor.difEsquiva?.() ?? 9;
    // v2.10.0 — Percentual das barras de recurso (só apresentação: o
    // preenchimento da barra é visual; o valor está no texto ATUAL /
    // MÁXIMO e no aria-label. Vitalidade pode ser negativa — trava em 0).
    const pctRecurso = (valor, max) => (max > 0 ? Math.max(0, Math.min(100, Math.round((valor / max) * 100))) : 0);
    context.pctVitalidade = pctRecurso(sys.recursos?.vitalidade?.value ?? 0, sys.recursos?.vitalidade?.max ?? 0);
    context.pctChakra = pctRecurso(sys.recursos?.chakra?.value ?? 0, sys.recursos?.chakra?.max ?? 0);
    context.pctAbsorcao = pctRecurso(sys.recursos?.absorcao?.value ?? 0, sys.recursos?.absorcao?.max ?? 0);
    context.pctRecursoExtra = pctRecurso(sys.recursos?.recursoExtra?.value ?? 0, sys.recursos?.recursoExtra?.max ?? 0);
    // v2.14.0 — limitePoderPericia saiu do contexto: a única linha que o usava (totais da aba Identidade) foi removida (S5); a função continua usada em pontosPoderes e na validação.
    context.jutsusBasicosNaFicha = new Set(context.poderes.map((p) => p.name));
    context.jutsusBasicos = JUTSUS_BASICOS.map((j) => ({
      ...j, naFicha: context.jutsusBasicosNaFicha.has(j.nome)
    }));
    // Listas enriquecidas com os valores do Actor — o template itera
    // direto sobre elas, sem `lookup` com caminho (que o Handlebars
    // não resolve).
    context.atributos = ATRIBUTOS.map((a) => ({
      ...a, valor: sys.atributos?.[a.id]?.valor ?? 0, limite: sys.atributos?.[a.id]?.limite ?? sys.nivel ?? 4,
      outro: sys.atributos?.[a.id]?.outro ?? 0, precisao: sys.atributos?.[a.id]?.precisao ?? sys.atributos?.[a.id]?.valor ?? 0,
      resistenciaMaior: sys.atributos?.[a.id]?.resistenciaMaior ?? false
    }));
    context.habilidades = HABILIDADES_COMBATE.map((h) => ({
      ...h, base: sys.habilidades?.[h.id]?.base ?? 3, valor: sys.habilidades?.[h.id]?.valor ?? 3,
      outro: sys.habilidades?.[h.id]?.outro ?? 0
    }));
    context.pericias = PERICIAS.filter((p) => this.actor.type === "invocacao" || !p.somenteInvocacao).map((p) => ({
      ...p, pontos: sys.pericias?.[p.id]?.pontos ?? 0, valor: sys.pericias?.[p.id]?.valor ?? 0,
      outro: sys.pericias?.[p.id]?.outro ?? 0, perito: sys.pericias?.[p.id]?.perito ?? false
    }));
    context.sociais = ATRIBUTOS_SOCIAIS.map((s) => ({
      ...s, valor: sys.sociais?.[s.id]?.valor ?? 0
    }));
    // Testes sociais da planilha (LB p. 53–55).
    context.testesSociais = TESTES_SOCIAIS.map((t) => ({
      ...t, valor: sys.derivados?.testesSociais?.[t.id] ?? 0
    }));
    // v1.9.0 — Configurações (planilha, aba CONFIGURAÇÕES; GAS p. 88–99):
    // toggles de regras opcionais, variáveis manuais, ativações
    // automáticas por posse e recursos extras disponíveis. O HUD não
    // duplica nada daqui — só reflete o que já está ativo.
    const cfg = sys.configuracoes ?? {};
    context.configuracoes = cfg;
    context.regrasOpcionais = REGRAS_OPCIONAIS.map((r) => ({
      ...r, ativo: !!cfg[r.id]
    }));
    context.ppPorNCOpcoes = PONTOS_PODER_POR_NC_OPCOES;
    context.ativacoesAutomaticas = typeof this.actor.ativacoesAutomaticas === "function"
      ? this.actor.ativacoesAutomaticas()
      : { naoRestritas: [], restritas: [], recursosExtras: [] };
    context.recursosEspeciaisAtivos = typeof this.actor.recursosEspeciaisAtivos === "function"
      ? this.actor.recursosEspeciaisAtivos()
      : [];
    context.validacaoConfiguracoes = typeof this.actor.validarConfiguracoes === "function"
      ? this.actor.validarConfiguracoes()
      : { ok: true, avisos: [] };
    context.yinYangAtivo = !!cfg.yinYang;
    context.sociaisYinYang = [
      { id: "yin", nome: "Yin", valor: sys.sociais?.yin?.valor ?? 0 },
      { id: "yang", nome: "Yang", valor: sys.sociais?.yang?.valor ?? 0 }
    ];
    context.acoesSociaisYinYang = ACOES_SOCIAIS_YIN_YANG.map((a) => ({
      ...a, valor: sys.derivados?.acoesSociais?.[a.id] ?? 0
    }));
    context.opcoesRecuperacao = OPCOES_RECUPERACAO_ACELERADA.map((o) => {
      const v = recuperacaoAceleradaValores(sys.nivel ?? 4, sys.atributos?.vig?.valor ?? 0, sys.atributos?.esp?.valor ?? 0, o.opcao);
      return { ...o, vitalidade: v?.vitalidade ?? 0, chakra: v?.chakra ?? 0 };
    });
    context.recuperacaoAtiva = !!cfg.recuperacaoAcelerada;
    // Pontos de Poder gastos: soma dos níveis usados dos jutsus
    // (1 nível = 1 ponto, LB p. 84). Jutsus básicos gratuitos
    // (LB p. 123–125) NÃO entram na conta. v1.1.0: as aptidões além
    // das 3 gratuitas custam 2 PP cada (LB p. 20, 56) e também saem
    // dos pontos restantes — ver custoAptidoes acima.
    const nomesBasicos = new Set(JUTSUS_BASICOS.map((j) => j.nome));
    const gastosPoderes = context.poderes
      .filter((j) => !nomesBasicos.has(j.name))
      .reduce((s, j) => s + (j.system?.nivelUsado ?? 0), 0);
    const totaisPoderes = sys.derivados?.pontosTotais?.poderes ?? 4;
    context.pontosPoderes = {
      totais: totaisPoderes,
      gastos: gastosPoderes,
      gastosAptidoes: context.custoAptidoes.custo,
      restantes: totaisPoderes - gastosPoderes - context.custoAptidoes.custo,
      limite: sys.derivados?.limitePoderPericia ?? 2
    };
    // Compartimentos (LB p. 127): até 3 sem penalidade; acima disso,
    // −3 m no deslocamento e −1 de precisão por compartimento excedente.
    // v2.9.0 — Burro de Carga (GAS p. 41): limite 4 com Força 4, 5 com
    // Força 8, 6 com Força 12.
    const compTotal = context.equipamentos.reduce((s, i) => s + (i.system?.compartimentos ?? 0), 0);
    const forca = this.actor?.atributo?.("for") ?? 0;
    const temBurro = typeof this.actor?.temAptidao === "function" ? this.actor.temAptidao("burroDeCarga") : false;
    const limiteCompartimentos = temBurro ? (forca >= 12 ? 6 : forca >= 8 ? 5 : forca >= 4 ? 4 : 3) : 3;
    context.compartimentos = {
      total: compTotal,
      limite: limiteCompartimentos,
      excedente: Math.max(0, compTotal - limiteCompartimentos),
      penalidadeDeslocamento: Math.max(0, compTotal - limiteCompartimentos) * 3,
      penalidadePrecisao: Math.max(0, compTotal - limiteCompartimentos)
    };
    // v1.6.0 — Kuchiyose (LB p. 224–232; GAS p. 46–47; H1; H2): catálogo
    // de espécies, poder do invocador, invocações vinculadas e
    // validação da ficha da invocação (só avisa, nunca bloqueia).
    context.eInvocacao = this.actor.type === "invocacao";
    context.especiesKuchiyose = ESPECIES_KUCHIYOSE;
    context.kuchiyose = typeof this.actor.temKuchiyose === "function" ? this.actor.temKuchiyose() : null;
    context.especieKuchiyose = typeof this.actor.especieKuchiyose === "function" ? this.actor.especieKuchiyose() : null;
    context.invocacoes = (typeof this.actor.invocacoes === "function" ? this.actor.invocacoes() : []).map((a) => ({
      id: a.id, name: a.name, nc: a.system?.nivel ?? 4,
      especieNome: especiePorId(a.system?.kuchiyose?.especie ?? "")?.nome ?? ""
    }));
    context.validacaoKuchiyoseFicha = typeof this.actor.validarKuchiyoseFicha === "function"
      ? this.actor.validarKuchiyoseFicha()
      : { ok: true, avisos: [] };
    context.usosKuchiyoseRestantes = typeof this.actor.usosKuchiyoseRestantes === "function"
      ? this.actor.usosKuchiyoseRestantes()
      : 0;
    context.danoCorpoACorpo = this.actor.type === "invocacao" ? (sys.derivados?.danoCorpoACorpo ?? 0) : null;
    // NC máx. e custo da invocação escolhida na aba (só no invocador).
    if (context.kuchiyose) {
      const especieSel = especiePorId(this._kuchiyoseEspecie ?? "");
      context.kuchiyoseEspecieId = this._kuchiyoseEspecie ?? "";
      context.kuchiyoseQuantidade = this._kuchiyoseQuantidade ?? 1;
      context.kuchiyoseEspecieSel = especieSel;
      context.kuchiyoseNcMaximo = especieSel ? ncMaximoKuchiyose(context.kuchiyose.nivel, this._kuchiyoseQuantidade ?? 1, especieSel) : null;
      context.kuchiyoseCusto = custoChakraKuchiyose(context.kuchiyose.nivel);
      context.kuchiyoseQtdMaxima = especieSel ? quantidadeMaximaKuchiyose(especieSel) : 2;
    }
    // Detalhe da espécie com nomes de perícias/atributos resolvidos.
    const especieDetalhe = (esp) => esp ? {
      ...esp,
      periciasNomes: esp.pericias.map((id) => PERICIAS.find((p) => p.id === id)?.nome ?? id),
      atributosNomes: esp.atributosPrincipais.map((id) => ATRIBUTOS.find((a) => a.id === id)?.nome ?? id)
    } : null;
    context.especieKuchiyoseDetalhe = context.eInvocacao
      ? especieDetalhe(context.especieKuchiyose)
      : especieDetalhe(context.kuchiyoseEspecieSel);
    // v2.9.0 — Voo da invocação (LB p. 53; p. 270–271): altura = Agilidade,
    // fora de combate +10 m (derivados.voo de InvocacaoData).
    context.vooInvocacao = context.eInvocacao ? (this.actor.system?.derivados?.voo ?? null) : null;
    // v1.7.0 — Kugutsu (H2 p. 85–103; planilha, aba KUGUTSU): catálogo
    // de dispositivos, exemplos do livro, resumo do marionetista,
    // marionetes vinculadas e validação (só avisa, nunca bloqueia).
    context.eMarionete = this.actor.type === "marionete";
    context.dispositivosKugutsu = DISPOSITIVOS_KUGUTSU;
    context.marionetesExemplo = MARIONETES_EXEMPLO;
    context.kugutsu = typeof this.actor.temKugutsu === "function" ? this.actor.temKugutsu() : null;
    context.resumoKugutsu = typeof this.actor.resumoKugutsu === "function" ? this.actor.resumoKugutsu() : null;
    context.aptidoesKugutsu = typeof this.actor.aptidoesKugutsu === "function" ? this.actor.aptidoesKugutsu() : [];
    context.validacaoKugutsuFicha = typeof this.actor.validarKugutsuFicha === "function"
      ? this.actor.validarKugutsuFicha()
      : { ok: true, avisos: [] };
    context.validacaoMarioneteFicha = typeof this.actor.validarMarioneteFicha === "function"
      ? this.actor.validarMarioneteFicha()
      : { ok: true, avisos: [] };
    context.kugutsuExemploId = this._kugutsuExemplo ?? "";
    context.kugutsuNome = this._kugutsuNome ?? "";
    context.kugutsuTamanho = this._kugutsuTamanho ?? "Média";
    context.marionetes = (context.resumoKugutsu?.marionetes ?? []).map((a) => ({
      id: a.id, name: a.name,
      tamanho: a.system?.marionete?.tamanho ?? "Média",
      absorcaoAtual: a.system?.marionete?.absorcaoAtual ?? 0,
      absorcaoMax: a.system?.derivados?.marionete?.absorcaoMax ?? 0,
      conectada: a.system?.marionete?.conectada ?? false,
      conjuntoAkahigi: a.system?.marionete?.conjuntoAkahigi ?? false
    }));
    context.dispositivosMarionete = (sys.marionete?.dispositivos ?? []).map((d) => ({
      ...d, detalhe: dispositivoKugutsuPorId(d.id ?? "")
    }));
    context.derivadosMarionete = sys.derivados?.marionete ?? null;
    // v1.8.0 — Databook (Planilha Ficha SnS 2.1e, aba DATABOOK): Mapa de
    // Poder (8 eixos, 0–5, só apresentação — nenhum valor é derivado
    // nem afeta testes) e Curiosidades. Nome, Clã/Hijutsu, Patente e
    // Jeito Ninja JÁ existem na ficha — o Databook os exibe, sem
    // copiar para outro campo. A Biografia continua na aba Notas.
    const valoresMapa = sys.databook?.mapaPoder ?? {};
    context.eixosMapaPoder = EIXOS_MAPA_PODER.map((e) => ({
      ...e, valor: valorEixoMapaPoder(valoresMapa, e.id)
    }));
    context.radarMapaPoder = pontosRadarMapaPoder(valoresMapa);
    context.validacaoMapaPoder = validarMapaPoder(valoresMapa);
    context.resumoMapaPoder = context.eixosMapaPoder.map((e) => `${e.nome} ${e.valor}`).join(", ");
    return context;
  }

  static #onSetTab(event, target) {
    this._tab = target.dataset.tab;
    this.render();
  }

  /** Teste de atributo: 2d8 + Precisão do atributo (LB p. 248). */
  static async #onRollAtributo(event, target) {
    const id = target.dataset.atributo;
    const nome = ATRIBUTOS.find((a) => a.id === id)?.nome ?? id;
    // v1.6.0 — Baixo Intelecto (H1 p. 8; H2 p. 27, 35, 106): a invocação
    // falha automaticamente em qualquer teste de Inteligência.
    if (id === "int" && this.actor.falhaAutomaticaInteligencia?.()) {
      await this.actor.postarFalhaInteligencia(nome);
      return;
    }
    await this.actor.rollTeste(this.actor.precisaoAtributo(id), nome);
  }

  /** Teste social da planilha: 2d8 + Atuação / Mudar Atitude (LB p. 53–55). */
  static async #onRollSocial(event, target) {
    const id = target.dataset.social;
    const teste = TESTES_SOCIAIS.find((t) => t.id === id);
    await this.actor.rollTesteSocial(id, teste?.nome ?? id);
  }

  /**
   * Teste de perícia: 2d8 + nível da perícia (LB p. 248).
   * Perícia treinada [x] só pode ser usada com pelo menos 1 ponto gasto
   * (LB p. 35) — o botão bloqueia e avisa, em vez de rolar errado.
   */
  static async #onRollPericia(event, target) {
    const id = target.dataset.pericia;
    const per = PERICIAS.find((p) => p.id === id);
    // v1.6.0 — Baixo Intelecto: falha automática em perícias de
    // Inteligência (tubarão, aranha, doki, desenho).
    if (per?.atributo === "int" && this.actor.falhaAutomaticaInteligencia?.()) {
      await this.actor.postarFalhaInteligencia(per.nome);
      return;
    }
    const pontos = this.actor.system.pericias?.[id]?.pontos ?? 0;
    // v1.6.0 — a invocação NÃO distribui pontos de perícia (LB p. 226):
    // a exigência de 1 ponto em perícia treinada não vale para ela.
    if (per?.treinada && pontos < 1 && this.actor.type !== "invocacao") {
      ui.notifications.warn(`${per.nome} é uma perícia treinada — precisa de ao menos 1 ponto gasto para ser usada (LB p. 35).`);
      return;
    }
    await this.actor.rollTeste(this.actor.pericia(id), per?.nome ?? id);
  }

  /** Teste de habilidade de combate: 2d8 + CC/CD/ESQ/LM (LB p. 248). */
  static async #onRollHabilidade(event, target) {
    const id = target.dataset.habilidade;
    const nome = HABILIDADES_COMBATE.find((h) => h.id === id)?.nome ?? id;
    await this.actor.rollTeste(this.actor.habilidade(id), nome);
  }

  static async #onRollIniciativa() {
    await this.actor.rollIniciativa();
  }

  static async #onUsarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (item) await item.usar();
  }

  static #onEditarItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (item) item.sheet.render(true);
  }

  static async #onRemoverItem(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: item.name },
      content: `<p>${game.i18n.localize("SHINOBI.Remover")} <strong>${item.name}</strong>?</p>`
    });
    if (confirmar) await item.delete();
  }

  /** Adiciona um dos 7 jutsus básicos gratuitos (LB p. 123–125) como Item. */
  static async #onAdicionarJutsuBasico(event, target) {
    const basico = JUTSUS_BASICOS.find((j) => j.id === target.dataset.jutsuId);
    if (!basico) return;
    if (this.actor.items.some((i) => i.name === basico.nome)) {
      ui.notifications.warn(`${basico.nome} já está na ficha.`);
      return;
    }
    await this.actor.createEmbeddedDocuments("Item", [{
      name: basico.nome,
      type: "jutsu",
      system: {
        rank: basico.rank,
        acao: basico.acao,
        alcance: basico.alcance,
        duracao: basico.duracao,
        custoChakra: basico.custoChakra ?? 0,
        nivelUsado: 1,
        habilidadeTeste: "nenhum",
        danoBaseTipo: "ninpou",
        descricao: basico.nota ?? ""
      }
    }]);
  }

  /** Adiciona uma aptidão de combate do catálogo como Item talento (v1.1.0; v1.2.0: também as restritas Saika Ikki). */
  static async #onAdicionarAptidao(event, target) {
    const aptidao = APTIDOES_COMBATE.find((a) => a.id === target.dataset.aptidaoId)
      ?? APTIDOES_SAIKA_IKKI.find((a) => a.id === target.dataset.aptidaoId);
    if (!aptidao) return;
    if (this.actor.items.some((i) => i.type === "talento" && ((i.system?.aptidaoId ?? "") === aptidao.id || i.name === aptidao.nome))) {
      ui.notifications.warn(`${aptidao.nome} já está na ficha.`);
      return;
    }
    const totalAptidoes = this.actor.items.filter((i) => i.type === "talento").length;
    await this.actor.createEmbeddedDocuments("Item", [{
      name: aptidao.nome,
      type: "talento",
      system: {
        tipo: aptidao.restrita ? "Restrita — Saika Ikki" : "Combate",
        origem: aptidao.restrita ? "Saika Ikki (restrita)" : (aptidao.revisao ? "Guia Avançado (revisão)" : "Livro Básico"),
        custo: aptidao.gratuita && totalAptidoes < 3 ? "Gratuita (1 das 3)" : "2 pontos de poder",
        aptidaoId: aptidao.id,
        categoria: "",
        nivel: 1,
        preRequisitos: textoPreRequisitos(aptidao.preRequisitos),
        fonte: aptidao.fonte,
        todo: aptidao.todo ?? "",
        gratuita: aptidao.gratuita && totalAptidoes < 3,
        descricao: aptidao.efeito
      }
    }]);
  }

  /** Adiciona uma arma de fogo (ou a munição) do catálogo como Item equipamento (v1.2.0). */
  static async #onAdicionarArmaFogo(event, target) {
    const arma = ARMAS_DE_FOGO.find((a) => a.id === target.dataset.armaId);
    if (!arma) return;
    if (arma.tipo === "arma" && this.actor.items.some((i) => i.type === "equipamento" && (i.system?.armaFogoId ?? "") === arma.id)) {
      ui.notifications.warn(`${arma.nome} já está na ficha.`);
      return;
    }
    const alcanceTexto = arma.tipo === "arma"
      ? (arma.alcancePorDes > 0 ? `${arma.alcanceBase} m + ${arma.alcancePorDes}×Des` : `${arma.alcanceBase} m`)
      : "—";
    await this.actor.createEmbeddedDocuments("Item", [{
      name: arma.nome,
      type: "equipamento",
      system: {
        tipo: arma.tipo === "municao" ? "Munição" : "Arma de Fogo",
        categoria: arma.tipo === "municao" ? "Munição" : "Armas de Fogo",
        quantidade: arma.tipo === "municao" ? 20 : 1,
        bonus: "",
        danoArma: arma.danoArma,
        alcance: alcanceTexto,
        preco: arma.preco,
        compartimentos: arma.compartimentos,
        absorcao: 0,
        penalidade: 0,
        armaFogoId: arma.id,
        danificada: false,
        carregada: false,
        modificada: false,
        descricao: `${arma.efeito} Manuseio ${arma.manuseio}${arma.desMinimo > 0 ? `; Destreza mínima ${arma.desMinimo}` : ""}. Fonte: ${arma.fonte}.`
      }
    }]);
  }

  /** Adiciona uma ferramenta utilitária do catálogo como Item equipamento (v1.3.0). */
  static async #onAdicionarFerramenta(event, target) {
    const ferramenta = FERRAMENTAS_UTILITARIAS.find((f) => f.id === target.dataset.ferramentaId);
    if (!ferramenta) return;
    if (this.actor.items.some((i) => i.type === "equipamento" && (i.system?.ferramentaId ?? "") === ferramenta.id)) {
      ui.notifications.warn(`${ferramenta.nome} já está na ficha — aumente a quantidade no item.`);
      return;
    }
    const alcanceTexto = ferramenta.alcance > 0 ? `${ferramenta.alcance} m` : "—";
    await this.actor.createEmbeddedDocuments("Item", [{
      name: ferramenta.nome,
      type: "equipamento",
      system: {
        tipo: "Ferramenta Shinobi Utilitária",
        categoria: "Ferramentas Utilitárias",
        quantidade: ferramenta.itensPorComp,
        bonus: "",
        danoArma: ferramenta.danoArma,
        alcance: alcanceTexto,
        preco: ferramenta.preco,
        compartimentos: ferramenta.compartimentos,
        absorcao: 0,
        penalidade: 0,
        ferramentaId: ferramenta.id,
        descricao: `${ferramenta.efeito} Fonte: ${ferramenta.fonte}.`
      }
    }]);
  }

  /** v1.5.0 — Subir o NC em 1 (evolução, LB p. 31–32): o mestre já
   *  aumentou o NC antes de conceder os pontos; confirma mostrando
   *  os pontos ganhos, que viram "restantes" na ficha. */
  /**
   * v1.6.0 — Invocar (LB p. 224): usa o poder Kuchiyose com a espécie e
   * a quantidade escolhidas na aba Kuchiyose (o chakra e os usos da
   * cena são validados em ShinobiActor.rollInvocar()).
   */
  static async #onInvocar(event, target) {
    const especieId = this._kuchiyoseEspecie ?? "";
    const quantidade = this._kuchiyoseQuantidade ?? 1;
    await this.actor.rollInvocar({ especieId, quantidade });
  }

  /**
   * v1.6.0 — Criar a ficha da invocação (ator tipo "invocacao") com o
   * NC máximo do poder usado (LB p. 224–227). O jogador ajusta os
   * atributos na ficha criada.
   */
  static async #onCriarInvocacao(event, target) {
    const especieId = this._kuchiyoseEspecie ?? "";
    const quantidade = this._kuchiyoseQuantidade ?? 1;
    const criado = await this.actor.criarInvocacao({ especieId, quantidade });
    if (criado) ui.notifications.info(`${criado.name} — ficha criada. Ajuste os atributos e o NC na ficha da invocação.`);
  }

  /** v1.6.0 — Abre a ficha de uma invocação vinculada ao invocador. */
  static async #onAbrirInvocacao(event, target) {
    const id = target.dataset.invocacaoId;
    const invocacao = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (invocacao?.sheet) invocacao.sheet.render(true);
  }

  /**
   * v1.7.0 — Criar a ficha da marionete (ator tipo "marionete") com
   * os valores do marionetista (H2 p. 85–91). Com exemplo do livro
   * (H2 p. 102), usa os dispositivos e as aptidões do exemplo.
   */
  static async #onCriarMarionete(event, target) {
    const exemploId = this._kugutsuExemplo ?? "";
    const nome = (this._kugutsuNome ?? "").trim();
    const tamanho = this._kugutsuTamanho ?? "Média";
    const criado = await this.actor.criarMarionete({ nome, exemploId, tamanho });
    if (criado) ui.notifications.info(`${criado.name} — ficha criada. Ajuste os dispositivos e os parâmetros na ficha da marionete.`);
  }

  /** v1.7.0 — Criar o conjunto Akahigi (H2 p. 97–98): 100 marionetes, 40 de chakra, 1× por cena. */
  static async #onCriarConjuntoAkahigi(event, target) {
    const criado = await this.actor.criarConjuntoAkahigi();
    if (criado) ui.notifications.info(`${criado.name} — conjunto criado.`);
  }

  /** v1.7.0 — Abre a ficha de uma marionete vinculada ao marionetista. */
  static async #onAbrirMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete?.sheet) marionete.sheet.render(true);
  }

  /** v1.7.0 — Conectar os fios de chakra (ação parcial + 1 chakra — H2 p. 85). */
  static async #onConectarMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.conectarMarionete(marionete);
  }

  /** v1.7.0 — Desconectar os fios de chakra (ação livre — H2 p. 85). */
  static async #onDesconectarMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.desconectarMarionete(marionete);
  }

  /** v1.7.0 — Reparar a marionete (restaura a absorção — H2 p. 89). */
  static async #onRepararMarionete(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.repararMarionete(marionete);
  }

  /** v1.7.0 — Ejetar o Receptáculo para outra marionete (Hitokugutsu Completa — H2 p. 99–100). */
  static async #onEjetarReceptaculo(event, target) {
    const id = target.dataset.marioneteId;
    const marionete = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(id) : null;
    if (marionete) await this.actor.ejetarReceptaculo(marionete);
  }

  /** v1.7.0 — Adicionar um slot de dispositivo vazio na ficha da marionete. */
  static async #onAdicionarDispositivo(event, target) {
    const lista = [...(this.actor.system.marionete?.dispositivos ?? [])];
    lista.push({ id: "projeteis", slot: "Leve", cargas: 10, robusto: false });
    await this.actor.update({ "system.marionete.dispositivos": lista });
  }

  /** v1.7.0 — Remover um dispositivo instalado na ficha da marionete. */
  static async #onRemoverDispositivo(event, target) {
    const idx = parseInt(target.dataset.index ?? "-1", 10);
    if (idx < 0) return;
    const lista = [...(this.actor.system.marionete?.dispositivos ?? [])];
    lista.splice(idx, 1);
    await this.actor.update({ "system.marionete.dispositivos": lista });
  }

  /**
   * v1.7.0 — Atacar com um dispositivo da marionete (H2 p. 86, 89):
   * usa a CD do marionetista. A Dif do alvo é deixada em branco
   * (o acerto é comparado com a defesa do alvo pelo mestre).
   */
  static async #onAtacarDispositivo(event, target) {
    const dispositivoId = target.dataset.dispositivoId ?? "";
    const marionetistaId = this.actor.system.marionete?.marionetistaId ?? "";
    const marionetista = (typeof game !== "undefined" && game.actors?.get) ? game.actors.get(marionetistaId) : null;
    if (!marionetista) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemMarionetista"));
      return;
    }
    await marionetista.rollAtaqueMarionete({ marionete: this.actor, dispositivoId });
  }

  static async #onEvoluirNC(event, target) {
    const ncAtual = this.actor.system.nivel ?? 4;
    const ncNovo = ncAtual + 1;
    const ganhos = typeof this.actor.evolucaoPara === "function"
      ? this.actor.evolucaoPara(ncNovo)
      : null;
    if (!ganhos) return;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("SHINOBI.Criacao.Evoluir") },
      content: `<p>${game.i18n.localize("SHINOBI.Criacao.EvoluirConfirmar")} NC ${ncAtual} → NC ${ncNovo}?</p><p>${game.i18n.localize("SHINOBI.Atributos")} +${ganhos.atributos} · ${game.i18n.localize("SHINOBI.Pericias")} +${ganhos.pericias} · ${game.i18n.localize("SHINOBI.Poderes")} +${ganhos.poderes} · ${game.i18n.localize("SHINOBI.Sociais")} +${ganhos.sociais}</p><p>${game.i18n.localize("SHINOBI.Criacao.EvoluirNota")}</p>`
    });
    if (confirmar) await this.actor.evoluirNC(ncNovo);
  }

  /** v2.9.0 — Evolução por EXP (LB p. 32): ao completar 100 EXP, o
   * mestre aumenta o NC e concede os pontos da tabela de evolução;
   * depois, os pontos são zerados. Confirma antes de aplicar. */
  static async #onEvoluirPorExp(event, target) {
    const exp = this.actor.system.criacao?.exp ?? 0;
    if (exp < 100) return;
    const ncAtual = this.actor.system.nivel ?? 4;
    const confirmar = await foundry.applications.api.DialogV2.confirm({
      window: { title: game.i18n.localize("SHINOBI.Criacao.EvoluirPorExp") },
      content: `<p>${game.i18n.localize("SHINOBI.Criacao.EvoluirPorExpConfirmar")} NC ${ncAtual} → NC ${ncAtual + 1}? ${game.i18n.localize("SHINOBI.Criacao.EvoluirPorExpNota")}</p>`
    });
    if (confirmar) await this.actor.evoluirPorExp();
  }

  /** v1.9.0 — Recuperação Acelerada (GAS p. 98): aplica a opção
   * escolhida (1, 2 ou 3) — o narrador declara a opção a cada troca
   * de cena. O método do Actor avisa se o toggle estiver desligado. */
  static async #onRecuperacaoAcelerada(event, target) {
    const opcao = parseInt(target.dataset.opcao, 10) || 0;
    if (typeof this.actor.aplicarRecuperacaoAcelerada === "function") {
      await this.actor.aplicarRecuperacaoAcelerada(opcao);
    }
  }

  static async #onSubmit(event, form, formData) {
    const dados = { ...formData.object };
    // v1.6.0 — a escolha da aba Kuchiyose é transitória (não é dado da
    // ficha): guarda na instância para a aba não perder a seleção no
    // re-render, e NÃO envia ao Actor.
    if (dados.kuchiyoseEspecie !== undefined) this._kuchiyoseEspecie = dados.kuchiyoseEspecie;
    if (dados.kuchiyoseQuantidade !== undefined) this._kuchiyoseQuantidade = parseInt(dados.kuchiyoseQuantidade, 10) || 1;
    delete dados.kuchiyoseEspecie;
    delete dados.kuchiyoseQuantidade;
    // v1.7.0 — a escolha da aba Kugutsu é transitória (não é dado da
    // ficha): guarda na instância para a aba não perder a seleção no
    // re-render, e NÃO envia ao Actor.
    if (dados.kugutsuExemplo !== undefined) this._kugutsuExemplo = dados.kugutsuExemplo;
    if (dados.kugutsuNome !== undefined) this._kugutsuNome = dados.kugutsuNome;
    if (dados.kugutsuTamanho !== undefined) this._kugutsuTamanho = dados.kugutsuTamanho;
    delete dados.kugutsuExemplo;
    delete dados.kugutsuNome;
    delete dados.kugutsuTamanho;
    await this.actor.update(dados);
  }

  /**
   * Drag-and-drop: a sheet V2 já cria o Item solto como embedded.
   * Rank de jutsu é tabela de REFERÊNCIA, não pré-requisito (LB p. 30)
   * — por isso NÃO bloqueia a entrada. Só avisa quando o nível usado
   * do poder passa do Limite de Poder (metade do NC, LB p. 27).
   */
  async _onDropItem(event, item) {
    if (item?.type === "jutsu") {
      const nivelUsado = item.system?.nivelUsado ?? item.system?.custoChakra ?? 0;
      const limite = limitePoderPericia(this.actor.system.nivel ?? 4);
      if (nivelUsado > limite) {
        ui.notifications.warn(`Nível usado (${nivelUsado}) acima do Limite de Poder/Perícia (${limite} = metade do NC, LB p. 27). O item entrou mesmo assim — confirme com o mestre.`);
      }
    }
    if (item?.type === "hijutsu") {
      // Regra clã OU hijutsu (LB p. 29): só avisa, não bloqueia — o
      // mestre pode permitir 2+ hijutsus ou hijutsu + clã (opcional).
      const cla = (this.actor.system.identidade?.cla ?? "").trim();
      const tipos = [...new Set([...this.actor.items.filter((i) => i.type === "hijutsu").map((i) => i.name), item.name])];
      if (cla) {
        ui.notifications.warn(`Clã (${cla}) e Hijutsu (${item.name}) no mesmo personagem: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre.`);
      } else if (tipos.length > 1 && !tipos.some((t) => ["Hachimon Tonkou", "Senjutsu"].includes(t))) {
        ui.notifications.warn(`Mais de um tipo de Hijutsu (${tipos.join(", ")}): sem clã, no máximo 1 tipo, salvo se a regra do hijutsu permitir — ex.: Hachimon, Senjutsu (LB p. 29).`);
      }
    }
    if (item?.type === "equipamento") {
      // v1.2.0 — Armas de Fogo: Usar Pólvora e Destreza mínima só
      // avisam, nunca bloqueiam — a decisão final é do mestre
      // (GAS p. 56–58). O valor da penalidade sem Usar Pólvora não
      // consta no livro, então o aviso não inventa número.
      const detalhe = armaFogoPorId(item.system?.armaFogoId ?? "");
      if (detalhe && typeof this.actor.temUsarPolvora === "function") {
        if (!this.actor.temUsarPolvora()) ui.notifications.warn(`${item.name}: sem a aptidão Usar Pólvora (GAS p. 23–30) — a arma é usada com penalidade (valor não consta no livro, GAS p. 56).`);
        const des = this.actor.atributo?.("des") ?? 0;
        if (des < (detalhe.desMinimo ?? 0)) ui.notifications.warn(`${item.name}: Destreza ${des} abaixo do mínimo ${detalhe.desMinimo} (GAS p. 57–58).`);
      }
      // v1.3.0 — Ferramentas Shinobi Utilitárias: Destreza mínima da
      // Boleadeira (Des 10) só avisa, nunca bloqueia (GAS p. 59–60).
      const detalheFerramenta = ferramentaPorId(item.system?.ferramentaId ?? "");
      if (detalheFerramenta) {
        const des = this.actor.atributo?.("des") ?? 0;
        if (des < (detalheFerramenta.desMinimo ?? 0)) ui.notifications.warn(`${item.name}: Destreza ${des} abaixo do mínimo ${detalheFerramenta.desMinimo} para empunhar (GAS p. 59–60).`);
        if (detalheFerramenta.id === "kousen") ui.notifications.warn("Kousen: as manobras Amarrar e Puxar Projétil (LB p. 132) estão na parte Manobras do HUD (v1.4.0).");
      }
    }
    if (item?.type === "talento") {
      // v1.1.0 — Aptidões de Combate: pré-requisitos só avisam, nunca
      // bloqueiam — a decisão final é do mestre (LB p. 56–83). O item
      // solto ainda não está no ator, por isso a checagem é direta
      // nele (não via validarAptidoes(), que só vê a ficha).
      const detalhe = aptidaoPorId(item.system?.aptidaoId ?? "") ?? aptidaoPorNome(item.name);
      if (detalhe && typeof this.actor._contextoPreRequisitos === "function") {
        const ctx = this.actor._contextoPreRequisitos();
        for (const req of detalhe.preRequisitos ?? []) {
          const res = checarPreRequisito(req, ctx);
          if (!res.ok) ui.notifications.warn(`${item.name}: pré-requisito não cumprido — ${textoPreRequisito(req)} (${detalhe.fonte}). Confirme com o mestre.`);
          else if (res.manual) ui.notifications.warn(`${item.name}: pré-requisito a confirmar manualmente — ${textoPreRequisito(req)} (${detalhe.fonte}).`);
        }
      }
    }
    return super._onDropItem(event, item);
  }
}
