/** gas-faltantes.mjs — GAS faltantes (2026-12-27): planos puros das
 * sub-regras que o livro fecha em número e faltavam consumidor.
 * Guia Avançado prevalece. Número que o livro não fecha não entra
 * aqui (Nekozume 7+ = Nv6 e Oiroke/Haremu sustentada, decididos 2026-12-27). */
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const nn = (v, teto = 999) => Math.min(teto, Math.max(0,
  Math.floor(typeof v === "number" && Number.isFinite(v) ? v : 0)));
const metadeCima = (v) => Math.ceil(nn(v, 99) / 2);

/** Kongounyoi no ataque (GAS p. 11–13). Afinar reduz o dano de
 * arma (+2; Hijutsu +3, NC 16+ +4) e Destreza pode substituir
 * Força no dano — delta sobre a base que o chamador montou com
 * ½Força↑ + dano de arma normal. Versão Hijutsu dispensa Usar
 * Arma; Ataque Oculto Hijutsu: teto Força da invocação − 3, sem
 * bônus de Força. Alongar Hijutsu: livre p/ 1 ataque, teto
 * 10 + Vigor, trava até o início do próximo turno. */
export function planoAtaqueKongounyoi(o = {}) {
  const c = obj(o), hijutsu = c.versaoHijutsu === true;
  const afinado = c.afinado === true;
  const danoNormal = nn(c.danoArmaNormal, 9) || 5;
  const danoAfinado = afinado
    ? (nn(c.danoArmaAfinado, 9) || (hijutsu ? 3 : 2)) : danoNormal;
  const forca = nn(c.forca, 99), destreza = nn(c.destreza, 99);
  const atributoDano = afinado ? Math.max(forca, destreza) : forca;
  const deltaBase = afinado
    ? (metadeCima(atributoDano) + danoAfinado)
      - (metadeCima(forca) + danoNormal) : 0;
  return { afinado, versaoHijutsu: hijutsu, danoArmaEfetivo: danoAfinado,
    atributoDano, deltaBase, acuidadeAplicavel: afinado,
    semUsarArma: hijutsu,
    tetoOculto: hijutsu ? Math.max(0, nn(c.forcaMacaco ?? forca, 99) - 3) : null,
    alcanceAlongarHijutsu: 10 + nn(c.vigorMacaco, 99),
    fonte: "GAS p. 11–13" };
}

/** Crítico Aprimorado (GAS p. 25; Banidas p. 88–89): com
 * Especialista na arma/desarmado vale; na variante sem
 * Especialista (aptidão retirada), vale p/ todas as armas e
 * desarmado desde que o CC/CD usado seja 13+. */
export function criticoAprimoradoVale(o = {}) {
  const c = obj(o);
  if (c.temCriticoAprimorado === false) return false;
  if (c.banidas === true) {
    const valor = c.habilidadeId === "cd" ? nn(c.cd, 99) : nn(c.cc, 99);
    return valor >= 13;
  }
  return c.bonusEspecialista > 0;
}

/** Par igual mediano (GAS p. 60–68): Chakram/Lâmina Oculta só
 * Ambidestria com igual — par dano de arma 4. Kusarigama duas
 * mãos + Ambidestria sem manobra: +3. Pá de Monge duas pontas
 * +2/+2 (soma 4 com Ambidestria, como o par). Sem par, null
 * (vale o danoArmaParItem existente). */
export function danoParMedianoIgual(o = {}) {
  const c = obj(o);
  if (c.ambidestria !== true) return null;
  if (c.armaId === "kusarigama")
    return c.duasMaos === true && c.manobra !== true ? 3 : null;
  if (["chakram", "laminaOculta", "paDeMonge"].includes(c.armaId)
    && nn(c.quantidade, 9) >= 2) return 4;
  return null;
}

/** Armas GAS em que "Acuidade se aplica" consta no texto
 * (p. 60–68) além das Leves/Arremesso/Shuang Gou do LB. */
export const ARMAS_ACUIDADE_GAS = Object.freeze([
  "chakram", "kusarigama", "laminaOculta", "lequeGigante",
  "florete", "paDeMonge", "tekkoKagi"]);

/** Florete/Cimitarra (GAS p. 63/61): não atropelam nem com
 * Guerreiro. Lâmina Oculta (p. 64): não pode bloquear. */
export const ARMAS_NAO_ATROPELA_GAS = Object.freeze(["florete", "cimitarra"]);
export const ARMAS_NAO_BLOQUEIA_GAS = Object.freeze(["laminaOculta"]);

/** Kuchiyose espécies (GAS p. 46–48): Águias Agarrar Agressivo
 * sem Lutador e sem penalidade de precisão da manobra (Voadora
 * só com garras); Tubarões Derrubar/Agarrar Agressivo idem. */
export function especieManobraSemLutador(especieId, manobraId) {
  if (especieId === "aguia") return manobraId === "agarrarAgressivo";
  if (especieId === "tubarao")
    return ["agarrarAgressivo", "derrubarAgressivo"].includes(manobraId);
  return false;
}

/** Desastre (GAS p. 55–56): custo/dano 3×Nv, proteger livre +
 * Concentração Dif 2×Nv+9, 1×/cena, sem aptidões de técnica. */
export function planoDesastreTick(o = {}) {
  const n = Math.min(10, Math.max(1, nn(obj(o).nivel, 10) || 1));
  return { nivel: n, custo: 3 * n, dano: 3 * n, difProteger: 2 * n + 9,
    lentos: true, fonte: "GAS p. 55–56" };
}

/** Bolha de Tinta (GAS p. 106): 2ª vez no mesmo inimigo na cena
 * = sucesso automático dele p/ evitar (sem cegueira). */
export function bolhaTintaSegundaVez(vezesAntes) {
  return nn(vezesAntes, 99) >= 1;
}

/** Domínio Mecânico (GAS p. 35–36): 1 bônus à escolha usando
 * mecanismo no Ninpou; armadilha padrão, projéteis = nível de
 * Mecanismos, posicionar até 5 m, raio 5 m. */
export function bonusDominioMecanico(escolha, o = {}) {
  const c = obj(o), mecanismos = nn(c.mecanismos, 99);
  switch (escolha) {
    case "dano": return { danoBaseDelta: 2, fonte: "GAS p. 35–36" };
    case "dureza": return { durezaDelta: 2, fonte: "GAS p. 35–36" };
    case "dif": return { difDelta: 1, fonte: "GAS p. 35–36" };
    case "alcance": return c.jaDistancia === true
      ? { alcanceDelta: 5 + mecanismos, fonte: "GAS p. 35–36" } : null;
    default: return null;
  }
}
