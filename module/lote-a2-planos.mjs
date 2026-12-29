/**
 * Lote A2 v3.77.358 — planos puros dos consumidores faltando dos
 * catálogos principais (auditoria executor+consequência). Só número
 * fechado do livro; cena/mesa decide o resto (assistido honesto).
 * Consumidores em documents.mjs / data/actor.mjs / config.mjs.
 */
const obj = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
const inteiro = (v, min, max, padrao = min) => {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : padrao;
  return Math.min(max, Math.max(min, n));
};
const sim = (v) => v === true;

/** Alcance comum do poder (LB): Médio 10 m + 2 m/Espírito
 * (Ninpou p.93, Fuuton p.105, Katon p.108, Suiton p.112);
 * Curto Doton 5 m + 1 m/Espírito (p.103); Longo Raiton
 * 15 m + 3 m/Espírito (p.109). Sem poderId = médio (compat). */
export function alcanceComumPoder(espirito, poderId = "") {
  const esp = inteiro(espirito, 0, 99, 0);
  if (poderId === "doton") return 5 + esp;
  if (poderId === "raiton") return 15 + 3 * esp;
  return 10 + 2 * esp;
}

/** Alcance resultante das meta/Domínios de alcance:
 * Potencializar dobra o alcance comum (LB p. 74); Domínio Simples
 * 15 m + 3 m/Espírito (GAS p. 35); Domínio Mecânico alcance comum
 * + 5 m + 1 m/nível de Mecanismos (GAS p. 35–36).
 * Empilha (decisão Ricardo 2026-12-27): com `tipos`, os bônus de
 * Domínio somam sobre o alcance comum e Potencializar dobra o
 * resultado empilhado. `tipo` único segue como antes. */
export function alcanceMetaTecnica(o = {}) {
  const c = obj(o);
  const esp = inteiro(c.espirito, 0, 99, 0);
  // Potencializar dobra o alcance comum DO PODER DONO (LB p.74):
  // Doton curto/Raiton longo entram via poderId do chamador.
  const comum = alcanceComumPoder(esp,
    typeof c.poderId === "string" ? c.poderId : "");
  const tipos = Array.isArray(c.tipos) ? [...new Set(c.tipos)] : null;
  if (tipos && tipos.length > 1) {
    const mec = inteiro(c.mecanismos, 0, 99, 0);
    let metros = comum;
    const partes = [`alcance comum ${comum} m`];
    if (tipos.includes("dominioSimples")) {
      const bonus = (15 + 3 * esp) - comum;
      metros += bonus;
      partes.push(`Domínio Simples +${bonus} m (15 m + 3 m/Espírito, GAS p. 35)`);
    }
    if (tipos.includes("dominioMecanico")) {
      metros += 5 + mec;
      partes.push(`Domínio Mecânico +${5 + mec} m (GAS p. 35–36)`);
    }
    if (tipos.includes("potencializar")) {
      partes.push(`Potencializar dobra (LB p. 74): ${metros} m → ${metros * 2} m`);
      metros *= 2;
    }
    return { metros, alcanceComum: comum, fonte: "LB p. 74; GAS p. 35–36",
      nota: `Alcance empilhado meta×Domínio: ${partes.join(" + ")} = ${metros} m.` };
  }
  switch (tipos?.[0] ?? c.tipo) {
    case "potencializar":
      return { metros: comum * 2, alcanceComum: comum, fonte: "LB p. 74",
        nota: `Potencializar (LB p. 74): alcance dobrado — ${comum} m → ${comum * 2} m.` };
    case "dominioSimples": {
      const metros = 15 + 3 * esp;
      return { metros, alcanceComum: comum, fonte: "GAS p. 35",
        nota: `Domínio Simples (GAS p. 35): alcance 15 m + 3 m/Espírito = ${metros} m.` };
    }
    case "dominioMecanico": {
      const mec = inteiro(c.mecanismos, 0, 99, 0);
      const metros = comum + 5 + mec;
      return { metros, alcanceComum: comum, fonte: "GAS p. 35–36",
        nota: `Domínio Mecânico (GAS p. 35–36): alcance comum ${comum} m + 5 m + 1 m/Mecanismos (${mec}) = ${metros} m.` };
    }
    default: return null;
  }
}

/** Potencializar área (LB p. 74): diâmetro/largura/comprimento
 * (e altura do cilindro/onda) dobrados sobre o descritor de área
 * já calculado — nunca inventa forma sem descritor. */
export function areaPotencializada(descritor, multiplicador = 2) {
  if (!descritor || typeof descritor !== "object") return null;
  const mult = inteiro(multiplicador, 1, 4, 1);
  const dobra = (v) => (typeof v === "number" && Number.isFinite(v) ? v * mult : v ?? null);
  return { ...descritor, multiplicador: mult,
    tamanho: dobra(descritor.tamanho), diametro: dobra(descritor.diametro),
    comprimento: dobra(descritor.comprimento), largura: dobra(descritor.largura),
    altura: dobra(descritor.altura) };
}

/** Resistência → condição dos três consumidores sem executor:
 * Técnica de Impacto (GAS p. 39): Vigor Dif comum −2 ou Caído;
 * Domínio do Fogo (LB p. 73): Vigor Dif 7 + 2×nível (+2 ambiente
 * fechado) ou Debilitado por 1 turno; Kyoudo Kyouka (LB p. 80–81):
 * Acrobacia Dif 9 + Espírito ou Caído. */
export function planoResistenciaCondicao(o = {}) {
  const c = obj(o);
  switch (c.tipo) {
    case "tecnicaImpacto": {
      const difComum = inteiro(c.difComum, 0, 99, 0);
      return { teste: "vig", dif: Math.max(0, difComum - 2), condicao: "caido",
        fonte: "GAS p. 39",
        nota: `Técnica de Impacto (GAS p. 39): alvo acertado testa Vigor Dif ${Math.max(0, difComum - 2)} (Dif comum ${difComum} −2) ou fica Caído.` };
    }
    case "dominioDoFogo": {
      const nivel = inteiro(c.nivelUsado, 1, 10, 1);
      const dif = 7 + 2 * nivel + (sim(c.ambienteFechado) ? 2 : 0);
      return { teste: "vig", dif, condicao: "debilitado", turnos: 1,
        fonte: "LB p. 73",
        nota: `Domínio do Fogo (LB p. 73): criaturas na área testam Vigor Dif ${dif}${sim(c.ambienteFechado) ? " (ambiente fechado +2)" : ""} ou ficam Debilitadas por 1 turno.` };
    }
    case "kyoudoKyouka": {
      const esp = inteiro(c.espirito, 0, 99, 0);
      return { teste: "acrobacia", dif: 9 + esp, condicao: "caido",
        fonte: "LB p. 80–81",
        nota: `Kyoudo Kyouka (LB p. 80–81): alvo atingido testa Acrobacia Dif ${9 + esp} ou fica Caído.` };
    }
    default: return null;
  }
}

/** Domínio da Terra (LB p. 73): Barreira de Doton, +1 de dureza
 * por chakra extra, teto = nível usado do poder. */
export function planoDominioTerraExtra(o = {}) {
  const c = obj(o);
  const nivel = inteiro(c.nivelUsado, 1, 10, 1);
  const chakraExtra = inteiro(c.chakraExtra, 0, nivel, 0);
  return { chakraExtra, durezaDelta: chakraExtra, teto: nivel, fonte: "LB p. 73",
    nota: chakraExtra
      ? `Domínio da Terra (LB p. 73): +${chakraExtra} de chakra extra, +${chakraExtra} de dureza na Barreira.`
      : `Domínio da Terra (LB p. 73): pode gastar até ${nivel} de chakra extra, +1 de dureza por chakra.` };
}

/** Domínio do Vento (LB p. 73): gastar ação parcial mantém ventos
 * sustentados na área, deslocamento de quem está nela pela metade.
 * Quem está na área é cena/mesa — o estado só guarda o fator. */
export function planoDominioVentoSustentado(o = {}) {
  const aplica = sim(obj(o).gastarParcial);
  return { aplica, deslocamentoFator: aplica ? 0.5 : 1,
    duracao: aplica ? "sustentada" : null, fonte: "LB p. 73",
    nota: aplica
      ? "Domínio do Vento (LB p. 73): ação parcial gasta — ventos sustentados, deslocamento na área pela metade (mesa aplica a quem está na área)."
      : "Domínio do Vento (LB p. 73): pode gastar ação parcial p/ ventos sustentados (deslocamento na área pela metade)." };
}

/** Gun Fu (GAS p. 13–15): Golpear corpo-a-corpo com CD, dano de
 * arma −2 (piso 0); disparar com inimigo adjacente sem penalidade
 * de combate próximo exige Prestidigitação Dif CC +3 do inimigo. */
export function planoGunFuGolpear(o = {}) {
  const danoArma = Math.max(0, inteiro(obj(o).danoArma, 0, 99, 0) - 2);
  return { habilidade: "cd", danoArma, fonte: "GAS p. 13–15",
    nota: `Gun Fu (GAS p. 13–15): Golpear corpo-a-corpo com CD/Destreza, dano da arma de fogo ${danoArma} (−2, sem Força).` };
}
export function planoGunFuPrestidigitacao(o = {}) {
  const dif = inteiro(obj(o).ccInimigo, 0, 99, 0) + 3;
  return { dif, fonte: "GAS p. 13–15",
    nota: `Gun Fu (GAS p. 13–15): Prestidigitação Dif ${dif} (CC +3 do inimigo) p/ disparar sem penalidade de combate próximo; falhar = mira desviada, não acerta ninguém.` };
}

/** Armamento Pesado (GAS p. 13–15): arma modificada só o dono usa
 * com proficiência; outra pessoa dispara a −3. */
export function penalidadeArmamentoPesado(o = {}) {
  const c = obj(o);
  return sim(c.modificada) && !sim(c.dono) ? -3 : 0;
}

/** Shuriken Kage Bunshin (GAS p. 46): após Lançar Projétil, 1 de
 * chakra = +1 de dano bônus; Destreza 8: 3 de chakra = +2. Fora
 * disso não consta — recusa, sem inventar escala. */
export function planoShurikenKageProjetil(o = {}) {
  const c = obj(o);
  const chakra = inteiro(c.chakra, 0, 99, 0);
  const des = inteiro(c.destreza, 0, 99, 0);
  if (chakra === 1) return { ok: true, custoChakra: 1, bonusDano: 1, fonte: "GAS p. 46" };
  if (chakra === 3 && des >= 8) return { ok: true, custoChakra: 3, bonusDano: 2, fonte: "GAS p. 46" };
  return { ok: false, custoChakra: 0, bonusDano: 0, fonte: "GAS p. 46",
    motivo: "Shuriken Kage Bunshin (GAS p. 46): 1 de chakra = +1 de dano; 3 de chakra = +2 só com Destreza 8." };
}

/** Envenenar Arma (GAS p. 40): estado contável da dose preparada
 * (até 3 armas ou 30 projéteis); cada uso consome 1. Qual veneno/
 * dose é item da mesa — o estado não inventa inventário. */
export function transicaoEnvenenarArma(estado, evento) {
  const e = obj(estado);
  let armas = inteiro(e.armas, 0, 3, 0);
  let projeteis = inteiro(e.projeteis, 0, 30, 0);
  if (evento === "usarArma" && armas > 0) armas -= 1;
  if (evento === "usarProjetil" && projeteis > 0) projeteis -= 1;
  // Veneno/meio do preparo (quando informados) viajam com a dose
  // p/ o contágio provado no acerto; sem eles, segue item da mesa.
  const venenoId = typeof e.venenoId === "string" && e.venenoId
    ? e.venenoId.slice(0, 80) : null;
  const meio = ["ingestao", "inalacao", "toque", "correnteSanguinea"]
    .includes(e.meio) ? e.meio : null;
  return { armas, projeteis, esgotado: armas === 0 && projeteis === 0,
    ...(venenoId ? { venenoId } : {}), ...(meio ? { meio } : {}),
    fonte: "GAS p. 40" };
}

/** Mestre dos Selos (LB p. 58–60): selos rápidos = Prestidigitação
 * Dif 9 + 2× nível do poder; falhar gasta movimento extra, falha
 * crítica impede a técnica no turno; à distância pode aceitar
 * −3 em CD em vez do teste. */
export function planoSelosRapidos(o = {}) {
  const c = obj(o);
  const nivel = inteiro(c.nivelPoder, 1, 10, 1);
  return { dif: 9 + 2 * nivel, penalidadeCd: sim(c.aceitarMenos3) ? -3 : 0,
    fonte: "LB p. 58–60",
    nota: sim(c.aceitarMenos3)
      ? "Mestre dos Selos (LB p. 58–60): −3 em CD em vez do teste de selos rápidos."
      : `Mestre dos Selos (LB p. 58–60): selos rápidos, Prestidigitação Dif ${9 + 2 * nivel}; falhar gasta ação de movimento extra, falha crítica impede a técnica no turno.` };
}

/** Expiração no início do próximo turno: Lutar na Defensiva /
 * Defesa Total (LB p. 265) e a bonificação do Trabalho Duro
 * (LB p. 83–84) duram até o início do próximo turno do dono. */
export function planoExpiracaoTurnoA2(o = {}) {
  const c = obj(o);
  const postura = ["defensiva", "defesaTotal"].includes(c.postura) ? c.postura : "nenhuma";
  return { postura: "nenhuma", expirouPostura: postura !== "nenhuma",
    posturaAnterior: postura, expirouTrabalhoDuro: sim(c.trabalhoDuro) };
}
