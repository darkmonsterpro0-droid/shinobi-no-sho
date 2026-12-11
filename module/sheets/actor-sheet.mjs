/**
 * sheets/actor-sheet.mjs — Ficha de personagem (ActorSheetV2, Foundry v14)
 * ---------------------------------------------------------------------------
 * ApplicationV2 + HandlebarsApplicationMixin. PARTS permite re-render
 * parcial; ações por `data-action` (nada de activateListeners/jQuery).
 * Abas: Identidade, Atributos & Perícias, Poderes & Jutsus, Aptidões,
 * Clã/Hijutsu, Equipamentos, Combate, Kuchiyose (só com o poder),
 * Kugutsu (só com o hijutsu/aptidão ou para a marionete) e
 * Configurações (v1.9.0; v2.17.0 sem Databook, sem Criação &
 * Evolução e sem toggles de regras opcionais — viraram configurações
 * de mundo). Recursos especiais e extras aparecem junto à
 * aptidão/hijutsu/clã que os concede (v2.17.0), sem seção solta.
 *
 * A ficha NÃO decide nada pelo jogador: os botões rolam testes e
 * debitam custos; escolher alvo, defesa e manobra é decisão de quem joga.
 * ---------------------------------------------------------------------------
 */

import {
  ATRIBUTOS, HABILIDADES_COMBATE, PERICIAS, ATRIBUTOS_SOCIAIS, TESTES_SOCIAIS,
  RANKS_JUTSU, ELEMENTOS, CLAS, HIJUTSUS, HIJUTSU_DETALHES,
  CLA_DETALHES, LIVROS_FONTE,
  TENDENCIAS,
  ESPECIES_KUCHIYOSE, especiePorId, ncMaximoKuchiyose,
  custoChakraKuchiyose, quantidadeMaximaKuchiyose, armaFogoPorId, ferramentaPorId, aptidaoPorId, textoPreRequisitos,
  aptidaoPorNome, checarPreRequisito, textoPreRequisito,
  MARIONETES_EXEMPLO, dispositivoKugutsuPorId, dispositivoKugutsuPorNome, aptidaoKugutsuPorId,
  RECURSOS_ESPECIAIS, limitePoderPericia,
  EFEITOS_HIJUTSU, EFEITOS_CLA, efeitosDeHijutsu, efeitosDoItemHijutsu, efeitosDeCla, efeitosAcimaDoNivel, hijutsuIdPorNome, textoEfeito,
  ACOES_SOCIAIS_YIN_YANG,
  OPCOES_RECUPERACAO_ACELERADA, recuperacaoAceleradaValores
} from "../config.mjs";

// v2.24.0 — Botão "HUD de Combate" no cabeçalho da ficha: o HUD
// (module/hud/combat-hud.mjs) só importa config.mjs, então o import
// estático aqui não cria ciclo.
import { CombatHud } from "../hud/combat-hud.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export class ShinobiSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["shinobi-no-sho", "sheet", "actor"],
    position: { width: 920, height: 700 },
    window: { resizable: true },
    actions: {
      setTab: ShinobiSheet.#onSetTab,
      rollAtributo: ShinobiSheet.#onRollAtributo,
      rollPericia: ShinobiSheet.#onRollPericia,
      rollHabilidade: ShinobiSheet.#onRollHabilidade,
      rollSocial: ShinobiSheet.#onRollSocial,
      usarItem: ShinobiSheet.#onUsarItem,
      editarItem: ShinobiSheet.#onEditarItem,
      removerItem: ShinobiSheet.#onRemoverItem,
      editarRetrato: ShinobiSheet.#onEditarRetrato,
      editarToken: ShinobiSheet.#onEditarToken,
      alternarImagem: ShinobiSheet.#onAlternarImagem,
      equiparArma: ShinobiSheet.#onEquiparArma,
      vestirArmadura: ShinobiSheet.#onVestirArmadura,
      abrirCompendio: ShinobiSheet.#onAbrirCompendio,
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
      removerDispositivo: ShinobiSheet.#onRemoverDispositivo,
      atacarDispositivo: ShinobiSheet.#onAtacarDispositivo,
      evoluirNC: ShinobiSheet.#onEvoluirNC,
      evoluirPorExp: ShinobiSheet.#onEvoluirPorExp,
      recuperacaoAcelerada: ShinobiSheet.#onRecuperacaoAcelerada,
      // v2.24.0 — botão "HUD de Combate" no cabeçalho da ficha.
      abrirHud: ShinobiSheet.#onAbrirHud
    },
    form: { handler: ShinobiSheet.#onSubmit, submitOnChange: true }
  };

  static PARTS = {
    header: { template: "systems/shinobi-no-sho/templates/actor-sheet.hbs" }
  };

  /** Aba ativa (padrão: identidade). Guardada na instância, não no banco. */
  _tab = "identidade";

  /** v2.19.0 — Qual imagem o cabeçalho mostra: retrato (false) ou token
   * (true). Estado da sessão, não do banco — o padrão é o retrato. */
  _mostrarToken = false;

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
      clas: CLAS, hijutsus: HIJUTSUS,
      hijutsuDetalhes: HIJUTSU_DETALHES, claDetalhes: CLA_DETALHES,
      livrosFonte: LIVROS_FONTE,
      tendencias: TENDENCIAS, recursosEspeciais: RECURSOS_ESPECIAIS
    };
    // v2.15.0 — Imagem do token (prototypeToken.texture.src); sem
    // token próprio, o Foundry usa o retrato (mesmo fallback dele).
    context.tokenImg = this.actor.prototypeToken?.texture?.src || this.actor.img;
    // v2.19.0 — Qual imagem o cabeçalho exibe (o interruptor alterna).
    context.mostrarToken = this._mostrarToken;
    context.poderes = this.actor.items.filter((i) => i.type === "jutsu");
    // v2.8.0 — Hijutsus do ator com os efeitos catalogados e os efeitos
    // acima do nível do item (só aviso — ver validarHijutsu()).
    context.hijutsus = this.actor.items.filter((i) => i.type === "hijutsu").map((i) => {
      const detalheId = hijutsuIdPorNome(i.name);
      // v2.22.0 — efeitosDoItemHijutsu inclui os poderes de clã
      // ("Baika Ninpou", "Yamata no Jutsu"), que não estão no catálogo.
      const efeitos = efeitosDoItemHijutsu(i.name);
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
    // v2.7.0 — Poderes comuns (LB p. 91–123; GAS p. 48–55): validação
    // de pré-requisitos dos poderes da ficha — só avisa, não bloqueia.
    // (O catálogo de poderes saiu da ficha na v2.15.0: arrasta-se dos
    // compêndios por poder — v2.25.0 separou poderes-comuns em 10 packs.)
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
    // v2.15.0 — Equipamentos enriquecidos com `ehArma` (a caixa
    // "Equipada" só aparece nas armas — ver Golpear).
    // v2.20.0 — Aba dividida como o livro (LB cap. 6; GAS p. 56–60):
    // Armas, Armaduras e Trajes, Itens e Serviços — cada linha exibe
    // inline os dados principais do item (ver resumoEquipamento()).
    // Armas de fogo e ferramentas já tinham seção própria e resumo
    // inline (v1.2.0/v1.3.0). `equipamentos` continua com todos os
    // itens (a conta de compartimentos abaixo usa a lista completa).
    context.equipamentos = this.actor.items.filter((i) => i.type === "equipamento").map((item) => ({
      item, ehArma: this.actor.ehArmaCorpoACorpo(item) || this.actor.ehArmaDistancia(item),
      resumo: this.actor.resumoEquipamento(item)
    }));
    const grupoEquipamento = (secao) => context.equipamentos.filter((e) => e.resumo.secao === secao);
    context.equipamentosArmas = grupoEquipamento("armas");
    context.equipamentosArmaduras = grupoEquipamento("armaduras");
    context.equipamentosItens = grupoEquipamento("itens");
    context.talentos = this.actor.items.filter((i) => i.type === "talento");
    // v1.2.0 — Armas de Fogo (GAS p. 56–58): armas da ficha
    // enriquecidas com o detalhe (alcance efetivo, dano, manuseio,
    // carregada/danificada/modificada) e validação (só avisa, não
    // bloqueia). A munição total entra no aviso de falta de munição.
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
    // LB p. 130, 134–135): ferramentas da ficha enriquecidas
    // com o detalhe (alcance efetivo, ação efetiva) e validação (só
    // avisa, não bloqueia). A quantidade do item é o estoque.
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
    // v1.1.0 — Aptidões de Combate: aptidões da ficha
    // enriquecidas com o detalhe, validação de pré-requisitos (só
    // avisa, não bloqueia) e bônus efetivos. O custo em pontos de
    // poder (3 gratuitas; demais, 2 PP — LB p. 20, 56) entra na conta
    // de pontos restantes (ver pontosPoderes abaixo).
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
    // v2.18.0 — o resumo "Bônus efetivos das aptidões" saiu da ficha
    // por decisão do usuário; os bônus continuam sendo aplicados
    // (bonusAptidoes(), module/documents.mjs) — só a exibição saiu.
    context.custoAptidoes = typeof this.actor.custoAptidoesPP === "function"
      ? this.actor.custoAptidoesPP()
      : { total: 0, gratuitas: 0, pagas: 0, custo: 0 };
    // v1.5.0 — Shinobi (criação e evolução, LB p. 18–32, 53–55, 126):
    // resumo da criação, validação (só avisa, nunca bloqueia) e a
    // prévia dos pontos ganhos ao subir 1 NC. v2.17.0 — a aba Criação
    // & Evolução foi removida: o resumo vive na aba Atributos (linha
    // de pontos restantes) e na Identidade (evolução, EXP, checklist);
    // os 11 passos da criação vivem no livro (LB p. 18–32), não na ficha.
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
    // v2.10.0 — Percentual das barras de recurso (só apresentação: o
    // preenchimento da barra é visual; o valor está no texto ATUAL /
    // MÁXIMO e no aria-label. Vitalidade pode ser negativa — trava em 0).
    const pctRecurso = (valor, max) => (max > 0 ? Math.max(0, Math.min(100, Math.round((valor / max) * 100))) : 0);
    context.pctVitalidade = pctRecurso(sys.recursos?.vitalidade?.value ?? 0, sys.recursos?.vitalidade?.max ?? 0);
    context.pctChakra = pctRecurso(sys.recursos?.chakra?.value ?? 0, sys.recursos?.chakra?.max ?? 0);
    context.pctAbsorcao = pctRecurso(sys.recursos?.absorcao?.value ?? 0, sys.recursos?.absorcao?.max ?? 0);
    context.pctRecursoExtra = pctRecurso(sys.recursos?.recursoExtra?.value ?? 0, sys.recursos?.recursoExtra?.max ?? 0);
    // v2.14.0 — limitePoderPericia saiu do contexto: a única linha que o usava (totais da aba Identidade) foi removida (S5); a função continua usada em pontosPoderes e na validação.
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
    // variáveis manuais do ator e ativações automáticas por posse.
    // v2.17.0 — as regras opcionais NÃO vivem mais aqui: são
    // configurações de MUNDO (game.settings, só o mestre altera) e o
    // código lê de lá (opcaoAtiva); os recursos extras também saíram
    // daqui — cada um aparece junto à sua fonte (ver abaixo).
    // O HUD não duplica nada daqui — só reflete o que já está ativo.
    const cfg = sys.configuracoes ?? {};
    context.configuracoes = cfg;
    context.ativacoesAutomaticas = typeof this.actor.ativacoesAutomaticas === "function"
      ? this.actor.ativacoesAutomaticas()
      : { naoRestritas: [], restritas: [], recursosExtras: [] };
    context.validacaoConfiguracoes = typeof this.actor.validarConfiguracoes === "function"
      ? this.actor.validarConfiguracoes()
      : { ok: true, avisos: [] };
    context.yinYangAtivo = typeof this.actor.opcaoAtiva === "function"
      ? this.actor.opcaoAtiva("yinYang") : !!cfg.yinYang;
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
    context.recuperacaoAtiva = typeof this.actor.opcaoAtiva === "function"
      ? this.actor.opcaoAtiva("recuperacaoAcelerada") : !!cfg.recuperacaoAcelerada;
    // v2.15.0 — Pontos de poder (totais, gastos, restantes, limite):
    // a conta vive no ator (ShinobiActor.pontosPoderes(), LB p. 20,
    // 56, 84) — antes era duplicada aqui. A ficha só exibe.
    context.pontosPoderes = typeof this.actor.pontosPoderes === "function"
      ? this.actor.pontosPoderes()
      : { totais: 4, gastos: 0, gastosAptidoes: 0, restantes: 4, limite: 2 };
    // Compartimentos (LB p. 127): até 3 sem penalidade; acima disso,
    // −3 m no deslocamento e −1 de precisão por compartimento excedente.
    // v2.9.0 — Burro de Carga (GAS p. 41): limite 4 com Força 4, 5 com
    // Força 8, 6 com Força 12.
    const compTotal = context.equipamentos.reduce((s, e) => s + (e.item.system?.compartimentos ?? 0), 0);
    const forca = this.actor?.atributo?.("for") ?? 0;
    const temBurro = typeof this.actor?.temAptidao === "function" ? this.actor.temAptidao("burroDeCarga") : false;
    // v2.26.0 — Armadura vestida (LB p. 136, 139): o delta de
    // compartimentos da tabela soma ao limite (Colete Ninja +1; Colete
    // Resistente e Armadura de Batalha −1; Reforçada −2).
    const deltaArmadura = typeof this.actor?.deltaCompartimentosArmadura === "function" ? this.actor.deltaCompartimentosArmadura() : 0;
    const limiteCompartimentos = (temBurro ? (forca >= 12 ? 6 : forca >= 8 ? 5 : forca >= 4 ? 4 : 3) : 3) + deltaArmadura;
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
    // v1.7.0 — Kugutsu (H2 p. 85–103; planilha, aba KUGUTSU): exemplos
    // do livro, resumo do marionetista, marionetes vinculadas e
    // validação (só avisa, nunca bloqueia). Desde a v2.16.0 o catálogo
    // de dispositivos vive no compêndio (packs/dispositivos-kugutsu.db)
    // — a ficha não expõe mais a lista (o fluxo é arrastar do compêndio).
    context.eMarionete = this.actor.type === "marionete";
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
    // v2.17.0 — Abas condicionais: Kuchiyose só aparece para quem tem
    // o poder (LB p. 224 — temKuchiyose()) ou é uma invocação;
    // Kugutsu só para quem tem o hijutsu ou a aptidão restrita
    // (H2 p. 85–86 — temKugutsu()) ou é uma marionete. Sem acesso,
    // a aba nem aparece (sem aviso "você não tem").
    context.mostrarKuchiyose = context.eInvocacao || !!context.kuchiyose;
    context.mostrarKugutsu = context.eMarionete || !!context.kugutsu;
    // v2.17.0 — Recursos atrelados à fonte (sem seção solta): cada
    // recurso especial e cada recurso extra aparece junto à
    // aptidão/hijutsu/clã que o concede. Fontes (config.mjs,
    // recursosEspeciaisAutomaticos): PS ← talento Suika; PK ← hijutsu
    // Kamijutsu ou talento Shikigami no Mai; Senjutsu ← hijutsu
    // Senjutsu; Kujaku ← clã Hoshigakure ou item Kujaku Myoho;
    // Jiongu ← hijutsu Jiongu. Os extras (RECURSOS_EXTRAS_CONFIG)
    // usam o mesmo sinal da ativação (em + sinal).
    const especiais = typeof this.actor.recursosEspeciaisAtivos === "function"
      ? this.actor.recursosEspeciaisAtivos() : [];
    const especialPorId = new Map(especiais.map((r) => [r.id, {
      ...r, formula: RECURSOS_ESPECIAIS.find((x) => x.id === r.id)?.formula ?? ""
    }]));
    const extrasAtivos = (typeof this.actor.ativacoesAutomaticas === "function"
      ? this.actor.ativacoesAutomaticas().recursosExtras : []).filter((e) => e.ativo);
    const extrasPorFonte = new Map();
    for (const e of extrasAtivos) {
      const chave = `${e.em}:${(e.sinal ?? "").trim().toLowerCase()}`;
      if (!extrasPorFonte.has(chave)) extrasPorFonte.set(chave, []);
      extrasPorFonte.get(chave).push(e);
    }
    const normFonte = (s) => (s ?? "").trim().toLowerCase();
    const especialDeFonte = (em, nome, item = null) => {
      const n = normFonte(nome);
      if (em === "talento") {
        if (n === "suika") return especialPorId.get("ps") ?? null;
        if (n === "shikigami no mai") return especialPorId.get("pk") ?? null;
        return null;
      }
      if (em === "hijutsu") {
        const porRecurso = { pk: "pk", senjutsu: "senjutsu", jiongu: "jiongu" }[item?.system?.recursoEspecial];
        if (porRecurso) return especialPorId.get(porRecurso) ?? null;
        if (n === "kamijutsu") return especialPorId.get("pk") ?? null;
        if (n === "senjutsu") return especialPorId.get("senjutsu") ?? null;
        if (n === "jiongu") return especialPorId.get("jiongu") ?? null;
        if (n === "kujaku myoho") return especialPorId.get("kujaku") ?? null;
        return null;
      }
      return null;
    };
    const extrasDeFonte = (em, nome) => extrasPorFonte.get(`${em}:${normFonte(nome)}`) ?? [];
    for (const a of context.aptidoes) {
      a.recursoEspecial = especialDeFonte("talento", a.item.name, a.item);
      a.recursosExtras = extrasDeFonte("talento", a.item.name);
    }
    for (const h of context.hijutsus) {
      h.recursoEspecial = especialDeFonte("hijutsu", h.name, h);
      h.recursosExtras = extrasDeFonte("hijutsu", h.name);
    }
    // Recurso do clã (Kujaku ← Hoshigakure) + extras do clã.
    const claNome = (sys.identidade?.cla ?? "").trim();
    context.claRecursoEspecial = normFonte(claNome) === "hoshigakure"
      ? (especialPorId.get("kujaku") ?? null) : null;
    context.claRecursosExtras = extrasDeFonte("cla", claNome);
    // v2.17.0 — Aba Databook removida: Biografia e Curiosidades
    // vivem na Identidade; o Mapa de Poder (radar) saiu — duplicava
    // dados que já aparecem nas outras abas. O campo
    // system.databook continua no schema só por migração (dados
    // antigos não se perdem). Aba ativa escondida volta para
    // Identidade (vale para databook, criacao e as condicionais).
    if (this._tab === "databook" || this._tab === "criacao" || this._tab === "combate"
      || (this._tab === "kuchiyose" && !context.mostrarKuchiyose)
      || (this._tab === "kugutsu" && !context.mostrarKugutsu)) {
      this._tab = "identidade";
    }
    context.tab = this._tab;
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
    // v2.26.0 — a perícia efetiva inclui a penalidade de armadura
    // (Acrobacia, Atletismo, Escapar e Furtividade — LB p. 135–136).
    await this.actor.rollTeste(this.actor.periciaEfetiva(id), per?.nome ?? id);
  }

  /** Teste de habilidade de combate: 2d8 + CC/CD/ESQ/LM (LB p. 248). */
  static async #onRollHabilidade(event, target) {
    const id = target.dataset.habilidade;
    const nome = HABILIDADES_COMBATE.find((h) => h.id === id)?.nome ?? id;
    await this.actor.rollTeste(this.actor.habilidade(id), nome);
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

  /**
   * v2.15.0 — Retrato e token separados (ref. D&D 5e: a ficha alterna
   * entre retrato e token). v2.19.0: as duas imagens ocupam o MESMO
   * espaço no cabeçalho — o interruptor (`#onAlternarImagem`) troca
   * qual delas aparece; clicar na imagem exibida abre o FilePicker
   * dela. Retrato = actor.img; token = prototypeToken.texture.src.
   * Atores sem token usam o retrato como textura (comportamento
   * padrão do Foundry).
   */
  /** v2.24.0 — Botão "HUD de Combate" no cabeçalho da ficha: abre o HUD de combate com o ator da ficha (antes, só por macro/console: game.system.shinobi.CombatHud.show(actor)). */
  static #onAbrirHud() {
    if (this.actor) CombatHud.show(this.actor);
  }

  static #onEditarRetrato(event, target) {
    const picker = new foundry.applications.apps.FilePicker({
      type: "image",
      current: this.actor.img,
      callback: (path) => this.actor.update({ img: path })
    });
    picker.browse();
  }

  static #onEditarToken(event, target) {
    const atual = this.actor.prototypeToken?.texture?.src ?? this.actor.img;
    const picker = new foundry.applications.apps.FilePicker({
      type: "image",
      current: atual,
      callback: (path) => this.actor.update({ "prototypeToken.texture.src": path })
    });
    picker.browse();
  }

  /** v2.19.0 — Interruptor retrato/token: troca qual imagem o único
   * espaço do cabeçalho exibe e re-renderiza a ficha. Estado só da
   * sessão (`_mostrarToken`); nada é gravado no ator. */
  static #onAlternarImagem(event, target) {
    this._mostrarToken = !this._mostrarToken;
    this.render();
  }

  /** v2.15.0 — Marca/desmarca "Equipada" numa arma (Golpear). */
  static async #onEquiparArma(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    if (target.checked) await this.actor.equiparArma(item);
    else await item.update({ "system.equipada": false });
  }

  /**
   * v2.26.0 — Marca/desmarca "Vestida" numa armadura (LB p. 135–136):
   * vestir liga a absorção ao recurso e aplica a penalidade; remover
   * zera a absorção junto (ver ShinobiActor.vestirArmadura()).
   */
  static async #onVestirArmadura(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    if (target.checked) await this.actor.vestirArmadura(item);
    else await this.actor.removerArmadura(item);
  }

  /**
   * v2.15.0 — Abre o compêndio do pacote indicado (ref. PF2e: o "+"
   * da lista abre o navegador de compêndio em vez de embutir o
   * catálogo na ficha). data-pack traz o id completo do pacote.
   */
  static #onAbrirCompendio(event, target) {
    const pack = game.packs?.get(target.dataset.pack ?? "");
    if (pack) pack.render(true);
    else ui.notifications.warn(`Compêndio não encontrado: ${target.dataset.pack ?? ""}.`);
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
    // v2.16.0 — Dispositivo Kugutsu (H2 p. 92–96): o item do compêndio
    // é só o catálogo arrastável — ao soltar na ficha da marionete
    // ele vira uma entrada instalada (system.marionete.dispositivos)
    // e NÃO fica como item embutido. Em outro tipo de ator, avisa e
    // não embute (o dispositivo não serve no inventário de um shinobi).
    // Só o campo dispositivoId dispara o fluxo (um equipamento com o
    // mesmo nome de um dispositivo NÃO é instalado por engano).
    if (item?.type === "equipamento" && item.system?.dispositivoId) {
      const det = dispositivoKugutsuPorId(item.system.dispositivoId) ?? dispositivoKugutsuPorNome(item.name ?? "");
      if (this.actor.type !== "marionete") {
        ui.notifications.warn(`Dispositivos Kugutsu só podem ser instalados em marionetes — arraste para a ficha da marionete (${det?.fonte ?? "H2 p. 92–96"}).`);
        return;
      }
      if (typeof this.actor.instalarDispositivo === "function") {
        const res = await this.actor.instalarDispositivo(det?.id ?? item.system.dispositivoId);
        if (res?.ok) {
          ui.notifications.info(`${det?.nome ?? item.name} instalado na marionete.`);
          for (const a of res.avisos ?? []) ui.notifications.warn(a);
        } else {
          for (const a of res?.avisos ?? []) ui.notifications.warn(a);
        }
      }
      return;
    }
    // v2.15.0 — Gasto de pontos ao arrastar (LB p. 20, 56, 84): o
    // custo aparece na hora; aviso quando faltam pontos, nunca
    // bloqueio. Remover o item devolve os pontos na conta, porque
    // os totais são derivados dos itens presentes — não há regra
    // de reembolso nos livros, e nada foi inventado.
    if ((item?.type === "talento" || item?.type === "jutsu") && typeof this.actor.custoAoAdicionar === "function") {
      const custo = this.actor.custoAoAdicionar(item);
      const pp = typeof this.actor.pontosPoderes === "function" ? this.actor.pontosPoderes() : null;
      if (pp && custo > 0) {
        const restantes = pp.restantes - custo;
        if (restantes < 0) ui.notifications.warn(`${item.name}: −${custo} PP, mas só restam ${pp.restantes} PP — o item entrou mesmo assim (confirme com o mestre).`);
        else ui.notifications.info(`${item.name}: −${custo} PP. Restam ${restantes} PP.`);
      } else if (pp && item.type === "talento" && custo === 0) {
        ui.notifications.info(`${item.name}: gratuita (${this.actor.aptidoes().length + 1}ª das 3 aptidões gratuitas).`);
      }
    }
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
