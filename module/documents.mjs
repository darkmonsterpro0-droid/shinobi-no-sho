/**
 * documents.mjs — Classes de documento customizadas (Foundry VTT v14)
 * ---------------------------------------------------------------------------
 * Regras vivem AQUI (métodos do Actor/Item) ou em config.mjs — nunca no
 * template, na sheet ou no HUD. Ficha e HUD apenas chamam estes métodos
 * e exibem o resultado (uma função, uma regra).
 *
 * Regras do Livro Básico implementadas (todas com fonte no README.md):
 * - Teste: 2d8 + precisão ≥ Dif (LB p. 248–251)
 * - Teste contra alvo: Dif = 9 + precisão do alvo (LB p. 249)
 * - Acerto crítico: 15–16 nos dados (sempre sucesso; alvo sem defesa);
 *   erro crítico: 2–3 (sempre fracasso) (LB p. 250)
 * - Grau de dano pelo 2d8: 4–8 → 1; 9–11 → 2; 12–14 → 3; 15–16 → 4
 *   (LB p. 257–258)
 * - Dano Final = Dano Base × Grau (LB p. 257–258)
 * - Dano base corporal: (For÷2) + arma; à distância: (Des÷2) + arma;
 *   Ninpou/elementos: (Esp÷2) + nível usado (LB p. 257–258, p. 91)
 * - Custo de chakra = nível usado; pago 1× ao iniciar, sem reembolso
 *   se a técnica falhar (LB p. 84–86)
 * - Sangrando: 2 Vit no início de cada turno, por acúmulo (LB p. 277)
 * - Faixas de Vitalidade (LB p. 258–259)
 * - Iniciativa: 1d8 + Agilidade + Prontidão (LB p. 253)
 * - Absorção: dano reduz primeiro a absorção, depois a Vitalidade
 *   (LB p. 135–136); Dureza de corpo reduz o dano BASE (LB p. 274–275)
 * - Testes sociais da planilha: Atuação = Car + ½ Arte; Mudar Atitude
 *   = Car + ½ Per (LB p. 53–55)
 *
 * O sistema NÃO decide pelo jogador: estes métodos só calculam e
 * exibem. Escolher alvo, defesa, manobra ou gastar a ação é decisão
 * de quem joga (a ficha/HUD só oferece os botões).
 * ---------------------------------------------------------------------------
 */

import { INITIATIVE_FORMULA, duracaoSeguraJinchuuriki, espacosCoracaoJiongu } from "./config.mjs";

/** Re-exporta os cálculos puros de hijutsu (H1 p. 22–52; H2 p. 53–57). */
export { duracaoSeguraJinchuuriki, espacosCoracaoJiongu };

/** Grau de dano pelo resultado do 2d8 (LB p. 257–258). 0 = falha crítica. */
export function grauDeDano(dados2d8) {
  if (dados2d8 <= 3) return 0;
  if (dados2d8 <= 8) return 1;
  if (dados2d8 <= 11) return 2;
  if (dados2d8 <= 14) return 3;
  return 4;
}

/** Faixa de Vitalidade (LB p. 258–259). */
export function faixaDeVitalidade(vitalidade) {
  if (vitalidade > 0) return "normal";
  if (vitalidade === 0) return "foraDeCombate";
  if (vitalidade >= -10) return "inconsciente";
  if (vitalidade >= -20) return "morrendo";
  return "morto";
}

/** Actor do Shinobi no Sho (shinobi e NPC). */
export class ShinobiActor extends Actor {
  /**
   * Expõe os dados para fórmulas de rolagem: é o que faz
   * `@atributos.agi.valor` funcionar na fórmula de iniciativa.
   */
  getRollData() {
    const data = foundry.utils.deepClone(this.system);
    data.nc = this.system.nivel;
    return data;
  }

  /** Atalhos de leitura (evitam `this.system.atributos.for.valor` espalhado). */
  atributo(id) { return this.system.atributos?.[id]?.valor ?? 0; }
  /** Precisão do atributo = valor + Outro (LB p. 248–251). É o número
   *  usado nos testes de atributo. */
  precisaoAtributo(id) { return this.system.atributos?.[id]?.precisao ?? this.atributo(id); }
  habilidade(id) { return this.system.habilidades?.[id]?.valor ?? 0; }
  pericia(id) { return this.system.pericias?.[id]?.valor ?? 0; }
  /** Testes sociais da planilha (LB p. 53–55), já derivados. */
  testeSocial(id) { return this.system.derivados?.testesSociais?.[id] ?? 0; }
  faixaVitalidade() { return faixaDeVitalidade(this.system.recursos.vitalidade.value ?? 0); }

  /** Alcance corpo-a-corpo pelo tamanho (LB p. 271–272). */
  alcanceCC() { return this.system.derivados?.alcanceCC ?? 1; }

  /** Dano base corporal: (For÷2) + Dano de Arma, arred. p/ cima, mín. 0 (LB p. 257). */
  danoBaseCorporal(danoArma = 0) {
    return Math.max(0, Math.ceil(this.atributo("for") / 2) + danoArma);
  }

  /** Dano base à distância: (Des÷2) + Dano de Arma (LB p. 257). */
  danoBaseDistancia(danoArma = 0) {
    return Math.max(0, Math.ceil(this.atributo("des") / 2) + danoArma);
  }

  /** Dano base Ninpou/elementos: (Esp÷2) + Nível usado (LB p. 91). */
  danoBaseNinpou(nivelUsado = 1) {
    return Math.max(0, Math.ceil(this.atributo("esp") / 2) + nivelUsado);
  }

  /**
   * Teste base do sistema: 2d8 + precisão (LB p. 248–251).
   * @param {number} precisao Precisão do teste (atributo, perícia ou habilidade).
   * @param {string} label Rótulo exibido no chat.
   * @param {number|null} dif Dificuldade (null = teste sem Dif definida).
   * @returns {{roll, dados, critico, erroCritico, sucesso, grau}}
   */
  async rollTeste(precisao, label, dif = null) {
    const roll = new Roll(`2d8 + ${precisao}`, this.getRollData());
    await roll.evaluate();
    // Soma dos dois d8 (sem a precisão): define crítico e grau.
    const dados = roll.dice[0]?.total ?? 0;
    const critico = dados >= 15;
    const erroCritico = dados <= 3;
    const sucesso = critico || (!erroCritico && dif !== null && roll.total >= dif);
    const grau = erroCritico ? 0 : grauDeDano(dados);
    const resultado = critico ? "Acerto Crítico" : erroCritico ? "Erro Crítico" : sucesso ? "Sucesso" : "Fracasso";
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${label} — ${resultado}${dif !== null ? ` (Dif ${dif})` : ""}${grau ? ` — Grau ${grau}` : ""}`,
      messageMode: "public"
    });
    return { roll, dados, critico, erroCritico, sucesso, grau };
  }

  /**
   * Ataque com CC ou CD contra uma defesa.
   * Dif do alvo = 9 + precisão do alvo (LB p. 249); contra Esquiva, o
   * defensor não rola — a Dif é 9 + ESQ (LB p. 255–256).
   * @param {"cc"|"cd"} habilidadeId
   * @param {{difAlvo:number, danoBase:number, label:string}} opts
   */
  async rollAtaque(habilidadeId, { difAlvo, danoBase, label }) {
    const precisao = this.habilidade(habilidadeId);
    const nomeHab = habilidadeId === "cc" ? "Combate Corporal" : "Combate à Distância";
    const res = await this.rollTeste(precisao, `${label || nomeHab}`, difAlvo ?? null);
    // Sem alvo (difAlvo null): não há sucesso/fracasso a declarar — o
    // acerto é comparado com a defesa do alvo pelo mestre/jogador
    // (teste contra teste, LB p. 249). Dano potencial = base × grau.
    const acertou = difAlvo == null ? !res.erroCritico : res.sucesso;
    const danoFinal = acertou ? danoBase * res.grau : 0;
    const defesa = res.critico ? "O alvo não tem direito a teste de defesa (acerto crítico, LB p. 250)." : "";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${label || nomeHab} — Dano`,
      content: `<p>Dano base ${danoBase} × Grau ${res.grau} = <strong>${danoFinal}</strong> de dano.</p>${defesa ? `<p>${defesa}</p>` : ""}`,
      flags: { "shinobi-no-sho": { tipo: "ataque", habilidade: habilidadeId, danoFinal, grau: res.grau, critico: res.critico } },
      messageMode: "public"
    });
    return { ...res, danoFinal };
  }

  /**
   * Defesa resistida (Bloqueio com CC, Antecipar com LM — LB p. 255–256).
   * Rola 2d8 + precisão; quem chama compara com o total do ataque
   * (teste contra teste, LB p. 249). Sem Dif fixa aqui.
   */
  async rollDefesa(habilidadeId, label) {
    const precisao = this.habilidade(habilidadeId);
    return this.rollTeste(precisao, label || "Defesa");
  }

  /** Iniciativa: 1d8 + Agilidade + Prontidão (LB p. 253). */
  async rollIniciativa() {
    const roll = new Roll(INITIATIVE_FORMULA, this.getRollData());
    await roll.evaluate();
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Iniciativa (1d8 + Agilidade + Prontidão)",
      messageMode: "public"
    });
    return roll;
  }

  /** Dif de Esquiva do personagem: 9 + ESQ (LB p. 255–256). */
  difEsquiva() { return 9 + this.habilidade("esq"); }

  podeGastarChakra(custo) {
    return this.system.recursos.chakra.value >= custo;
  }

  /**
   * Debita chakra. Retorna false sem alterar nada se não houver o
   * suficiente. O custo de cada jutsu vive no Item (regra geral:
   * custo = nível usado, LB p. 84–86).
   */
  async gastarChakra(custo) {
    if (!this.podeGastarChakra(custo)) return false;
    await this.update({ "system.recursos.chakra.value": this.system.recursos.chakra.value - custo });
    return true;
  }

  /**
   * Aplica dano à Vitalidade (letal ou não-letal — LB p. 259–260).
   * Absorção primeiro (LB p. 135–136): o dano reduz a absorção da
   * armadura antes da Vitalidade; quando a absorção zera, a armadura
   * fica inutilizada (o sistema zera o contador — o mestre marca a
   * armadura como inutilizada na ficha do equipamento).
   * Dureza de corpo NÃO é descontada aqui: ela reduz o dano BASE
   * (antes do grau, LB p. 274–275) — quem lança o dano já desconta.
   * Não aplica condição automaticamente: o sangramento de um acerto
   * crítico (LB p. 258) é marcado pelo mestre/jogador como condição.
   * @returns {{valor:number, faixa:string, absorvido:number}}
   */
  async sofrerDano(valor) {
    const absorcaoAtual = this.system.recursos.absorcao?.value ?? 0;
    const absorvido = Math.max(0, Math.min(absorcaoAtual, valor));
    const restante = valor - absorvido;
    const updates = {};
    if (absorvido > 0) updates["system.recursos.absorcao.value"] = absorcaoAtual - absorvido;
    const novo = (this.system.recursos.vitalidade.value ?? 0) - restante;
    updates["system.recursos.vitalidade.value"] = novo;
    await this.update(updates);
    return { valor: novo, faixa: faixaDeVitalidade(novo), absorvido };
  }

  /** Teste social da planilha: 2d8 + Atuação ou Mudar Atitude (LB p. 53–55). */
  async rollTesteSocial(id, label) {
    return this.rollTeste(this.testeSocial(id), label || id);
  }

  /**
   * Sangrando: 2 de Vit no início de cada turno, por acúmulo
   * (LB p. 277). Chamado pelo jogador/mestre no início do turno —
   * o sistema não decide sozinho quantos acúmulos o personagem tem.
   */
  async sofrerSangramento(acumulos = 1) {
    return this.sofrerDano(2 * acumulos);
  }

  /** Dano direto na Vitalidade (ex.: modos Jinchuuriki, Hachimon). */
  async gastarVitalidade(valor) {
    return this.sofrerDano(valor);
  }

  /* --- v0.4.0 — Hijutsu (LB p. 29; H1 p. 22–52; H2 p. 53–57) --- */

  /** Itens de hijutsu do personagem. */
  hijutsus() { return [...(this.items ?? [])].filter((i) => i.type === "hijutsu"); }

  /** Tipos distintos de hijutsu (por nome) — a regra do LB p. 29 conta TIPOS. */
  tiposHijutsu() { return [...new Set(this.hijutsus().map((i) => i.name))]; }

  /**
   * Valida a regra de escolha (LB p. 29): 1 clã OU 1 hijutsu; clã não
   * pode comprar Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo
   * se a regra do hijutsu permitir (ex.: Hachimon, Senjutsu). Só AVISA
   * (o mestre pode permitir 2+ hijutsus ou hijutsu + clã — regra
   * opcional, LB p. 29) — nunca bloqueia a entrada do item.
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarHijutsu() {
    const avisos = [];
    const cla = (this.system.identidade?.cla ?? "").trim();
    const tipos = this.tiposHijutsu();
    if (cla && tipos.length > 0) {
      avisos.push(`Clã (${cla}) e Hijutsu (${tipos.join(", ")}) no mesmo personagem: personagem de clã não pode comprar Hijutsus (LB p. 29) — confirme com o mestre.`);
    }
    const permitidos = ["Hachimon Tonkou", "Senjutsu"];
    if (!cla && tipos.length > 1 && !tipos.some((t) => permitidos.includes(t))) {
      avisos.push(`Mais de um tipo de Hijutsu (${tipos.join(", ")}): sem clã, no máximo 1 tipo, salvo se a regra do hijutsu permitir — ex.: Hachimon, Senjutsu (LB p. 29).`);
    }
    return { ok: avisos.length === 0, avisos };
  }

  /**
   * Teste de Domínio do Jinchuuriki (H1 p. 23): 2d8 SEM precisão,
   * Dif 9 — quando a Vitalidade chega a 0 usando o poder, ou sob
   * forte estresse emocional. Falha: transformação forçada para o
   * Modo Bijuu; novo teste a cada turno seguinte com +1 de Dif, por
   * 3 turnos; 2 falhas: perda total de consciência.
   */
  async rollTesteDominio(dificuldade = 9) {
    return this.rollTeste(0, `Teste de Domínio (Jinchuuriki)`, dificuldade);
  }
}

/** Item do Shinobi no Sho (jutsu, equipamento, talento). */
export class ShinobiItem extends Item {
  /**
   * Usar um jutsu: debita o chakra (regra geral: custo = nível usado,
   * LB p. 84–86; custo explícito vence) e, se houver teste de acerto,
   * rola o ataque com o dano base do tipo informado no item.
   * Sem chakra suficiente, nada é debitado nem rolado.
   */
  async usar() {
    const actor = this.actor;
    if (!actor) {
      ui.notifications.warn("Este item não pertence a um personagem.");
      return false;
    }
    if (this.type !== "jutsu" && this.type !== "hijutsu") return true;

    const sys = this.system;
    const nivel = this.type === "hijutsu" ? (sys.nivel ?? 0) : (sys.nivelUsado ?? 0);
    const custo = (sys.custoChakra ?? 0) > 0 ? sys.custoChakra : nivel;
    const ok = await actor.gastarChakra(custo);
    if (!ok) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return false;
    }
    // Custo em Vitalidade (só quando o livro prevê — ex.: Jinchuuriki).
    // Jinchuuriki (H1 p. 22–52): ao ativar Manto ou Modo Bijuu, dano na
    // Vitalidade = nível usado; Presença e Forma não causam dano (salvo
    // transformação forçada). O custoVitalidade do item é o débito.
    if ((sys.custoVitalidade ?? 0) > 0) {
      await actor.gastarVitalidade(sys.custoVitalidade);
    }

    const teste = sys.habilidadeTeste || "nenhum";
    if (teste === "cc" || teste === "cd") {
      // Dif do alvo = 9 + precisão do alvo (LB p. 249). Contra Esquiva,
      // Dif = 9 + ESQ do alvo (LB p. 255–256). Se houver um token
      // mirado, usa a Esquiva dele; sem alvo, não inventa Dif nenhuma.
      const alvoToken = [...(game.user?.targets ?? [])][0];
      const alvo = alvoToken?.actor;
      const difAlvo = alvo && typeof alvo.habilidade === "function"
        ? 9 + alvo.habilidade("esq")
        : null;
      let danoBase;
      if (sys.danoBaseTipo === "corporal") danoBase = actor.danoBaseCorporal(sys.danoArma ?? 0);
      else if (sys.danoBaseTipo === "distancia") danoBase = actor.danoBaseDistancia(sys.danoArma ?? 0);
      else if (sys.danoBaseTipo === "fixo") danoBase = sys.danoFixo ?? 0;
      else danoBase = actor.danoBaseNinpou(nivel);
      await actor.rollAtaque(teste, { difAlvo, danoBase, label: this.name });
    } else {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        flavor: `${this.name} — ${custo} de Chakra`,
        content: sys.descricao || "",
        flags: { "shinobi-no-sho": { itemId: this.id, custoChakra: custo } },
        messageMode: "public"
      });
    }
    return true;
  }
}
