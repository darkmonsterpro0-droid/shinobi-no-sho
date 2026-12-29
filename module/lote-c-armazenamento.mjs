/** lote-c-armazenamento.mjs — Lote C (v3.77.358, sem publicar):
 * regra específica de CADA item/aptidão que concede compartimento
 * ou armazenamento. Descrição do item/efeito primeiro; custo geral
 * "nível usado" (LB p. 86) NÃO se aplica aqui — todo custo abaixo
 * consta na descrição; divisão arredonda p/ cima (LB p. 26).
 * Não consta = "assistido" honesto, nunca número inventado.
 *
 * INTERFACE p/ a aba (outro lote monta a UI; aqui só executor):
 *   RECIPIENTES_ARMAZENAMENTO / recipientePorId(id)
 *     inventário item×regra×fonte×estado (fechado|assistido).
 *   conteudoRecipiente(itemRecipiente) -> [{itemId,nome,compartimentos}]
 *   selarItem(ator,{recipienteId,itemId,nivelFuuinjutsu,itensPorComp})
 *   guardarItem(ator,{recipienteId,itemId,tamanhoMarionete,itensPorComp})
 *     recipienteId = id do ITEM recipiente no ator, ou "estomago"
 *     (Possessão da Serpente Branca, sem item).
 *   retirarItem(ator,{recipienteId,itemId})
 *   desfazerArmazenamento(ator,transacao,{devolverChakra=true})
 *   planoSelarJutsu({nivelFuuinjutsu,nivelPoder,custoJutsu,alcance,...})
 *   -> {ok, motivo?, custoChakra, acao, transacao?}; transacao é o
 *      registro p/ desfazer (delta, 1 vez). Item guardado/selado
 *      CONTINUA em ator.items (nunca some/duplica), marcado em
 *      flags["shinobi-no-sho"].guardadoEm; conteúdo vive em
 *      flags["shinobi-no-sho"].armazenamento do recipiente.
 *      resumoCompartimentos (config) exclui o selado e credita a
 *      capacidade física (mochila/coldre) ao limite — sem dobrar.
 * Ator: items[]/Map, system.recursos.chakra.value, update(dotPath);
 * gastarChakra(n) do ator é usado quando existe (fila de recurso).
 */
import { ehItemCompartimento, temTalentoId, idAptidaoItem,
  TALENTOS_ABA_COMPARTIMENTO } from "./config.mjs";
import { serializarPorChave, reivindicarTransacao }
  from "./registro.mjs";
// Decisão 3 (2026-12-28): selar/guardar/retirar/desfazer na fila do mestre.
import { adquirirTravaMestreNoJogo } from "./fila-mestre.mjs";
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const inteiro = (v, min, max, padrao) => {
  // R5: string decimal conta (idem módulos vizinhos) —
  // compartimentos "2" selava grátis e quantidade "10" contava 1.
  const bruto = typeof v === "number" ? v
    : typeof v === "string" && /^[+-]?\d+([.,]\d+)?$/.test(v.trim())
      ? Number(v.trim().replace(",", ".")) : NaN;
  const n = Number.isFinite(bruto) ? Math.floor(bruto) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : padrao;
};
const congelar = (o) => Object.freeze(o);

/** Inventário completo (livros + catálogo/compêndio). */
export const RECIPIENTES_ARMAZENAMENTO = congelar([
  congelar({ id: "mochila", nome: "Mochila", fonte: "LB p. 127, 140",
    estado: "fechado", capacidadeComp: 4, custoChakra: 0,
    regra: "+4 compartimentos (2 Ryos). Guardar/retirar sem custo de chakra; ação de retirar não consta (mesa). Capacidade creditada ao limite em resumoCompartimentos." }),
  congelar({ id: "coldreBolsaCinto", nome: "Coldre/Bolsa com cinto",
    fonte: "LB p. 127, 140", estado: "fechado", capacidadeComp: 1,
    custoChakra: 0,
    regra: "+1 compartimento (1 Ryo); ex.: 10 kunais ou 18 shurikens; mesclar metade de cada projétil simples/explosivo no mesmo compartimento (LB p. 127). Sem custo de chakra." }),
  congelar({ id: "coleteNinja", nome: "Colete Ninja (+1 comp.)",
    fonte: "LB p. 136, 139", estado: "fechado", capacidadeComp: 1,
    custoChakra: 0,
    regra: "Bolsos adicionais: +1 compartimento quando vestido; já entra pelo delta da armadura vestida em resumoCompartimentos (não guardar item nele à parte, p/ não dobrar)." }),
  congelar({ id: "armadurasDelta", nome: "Armaduras −1/−2 comp.",
    fonte: "LB p. 139; H1 p. 42–43, 78", estado: "fechado",
    capacidadeComp: null, custoChakra: 0,
    regra: "Colete Resistente/Batalha −1, Batalha Reforçada −2, a Vapor −2: delta no limite via armadura vestida (já fechado; não é recipiente)." }),
  congelar({ id: "pergaminhoJutsus", nome: "Pergaminho (Jutsus)",
    fonte: "LB p. 114, 140", estado: "fechado", capacidadeComp: 1,
    custoChakra: 0,
    regra: "Suporte do Selo de Armazenamento: 10 Ryos, ocupa 1 compartimento, NÃO reutilizável. Sozinho não guarda nada — quem guarda é o selo (abaixo)." }),
  congelar({ id: "seloArmazenamento", nome: "Selo de Armazenamento (Fuuinjutsu Nv1)",
    fonte: "LB p. 114–115", estado: "fechado", capacidadeComp: 3,
    custoChakra: "1/compartimento",
    regra: "Até 3 compartimentos de itens (ou chakra até 3, ou 1 objeto pequeno−/compartimento; Nv3 do poder: 1 médio ocupando tudo, Nv5: grande). Selar: 1 rodada, toque, 1 chakra/compartimento. Retirar: 1 chakra/compartimento, ação do uso (arma/objeto = parcial, Sacar Arma), 1 compartimento ou 1 jutsu por ação, sem selos de mão p/ objetos, qualquer personagem desfaz (jutsu só NC compatível). Pergaminho dentro de pergaminho: proibido. Jutsu: selar 1+custo, liberar paga o custo de novo, selos de mão sempre; não sela pessoal/toque/sustentada/concentração." }),
  congelar({ id: "seloArmazenamentoMaior", nome: "Selo de Armazenamento Maior (Fuuinjutsu Nv2)",
    fonte: "LB p. 115", estado: "fechado", capacidadeComp: 6,
    custoChakra: "1/compartimento",
    regra: "Como o Selo de Armazenamento, capacidade 6 compartimentos ou chakra até 1+nível do poder. Demais regras inalteradas." }),
  congelar({ id: "areiaSelada", nome: "Areia Selada (Jiton II)",
    fonte: "H2 p. 65–66; LB p. 114–115", estado: "fechado",
    capacidadeComp: "nível do poder", custoChakra: "1/compartimento",
    regra: "JÁ EXISTE (planoAreiaSelada): sela só a Areia Especial no selo da pele, 1 chakra/compartimento selar/liberar, criar 1h, selar 1 rodada, liberar livre. Não duplicado aqui." }),
  congelar({ id: "armazemMarionete", nome: "Armazém (dispositivo Kugutsu)",
    fonte: "H2 p. 92, 95", estado: "fechado",
    capacidadePorTamanho: congelar({ Pequena: 3, Media: 6, Grande: 9 }),
    custoChakra: 0,
    regra: "3/6/9 compartimentos (marionete Pequena/Média/Grande). Adicionar/retirar qualquer quantidade: ação de movimento. Não aloja criaturas, pergaminhos nem outras marionetes." }),
  congelar({ id: "capsulaPergaminho", nome: "Cápsula de Pergaminho (Kugutsu)",
    fonte: "H2 p. 93, 95", estado: "fechado", capacidadeComp: 1,
    capacidadeSlotPadrao: 3, custoChakra: "do selado",
    regra: "1 compartimento de pergaminhos de jutsus (Fuuinjutsu); slot Padrão = 3. Só pergaminho/jutsu selado; usar = ação do que foi selado, chakra do marionetista, parâmetros de quem conjurou." }),
  congelar({ id: "bauMarionete", nome: "Baú / Dama de Ferro (Kugutsu)",
    fonte: "H2 p. 92–93", estado: "assistido", capacidadeComp: null,
    custoChakra: 0,
    regra: "Aloja CRIATURA (1 do tamanho da marionete, 3 por tamanho acima; abrir padrão, fechar livre; manter preso: padrão/turno). Não é compartimento de item — executor de criatura é da mesa/agarrar, assistido aqui." }),
  congelar({ id: "estomago", nome: "Estômago (Possessão da Serpente Branca)",
    fonte: "H2 p. 41", estado: "fechado", capacidadeComp: 1,
    custoChakra: 0,
    regra: "+1 compartimento no estômago (item de até 1 compartimento, preservado sem dano externo) e limite sem penalidade 4 (já em resumoCompartimentos). Retirar custa a mesma ação de outro compartimento; Saque Rápido vale." }),
  congelar({ id: "arsenalCompleto", nome: "Arsenal Completo (aptidão)",
    fonte: "H2 p. 23", estado: "fechado", capacidadeComp: "1 ou 2 (preparo)",
    custoChakra: "1/arma gerada",
    regra: "Preparo no início da aventura: 1 ou 2 compartimentos geram infinitas armas não especiais daquele tamanho, sem gastar o compartimento; gerar = 1 chakra, manobra Sacar Arma (parcial, Saque Rápido). 1 arma única guardada sem custo e sem ocupar compartimento (planoArsenalCompleto já existe; guardar a única via guardarItem tipo arsenal)." }),
  congelar({ id: "kamui", nome: "Dimensão Kamui (Abdução de Objetos)",
    fonte: "H2 (Kamui, curto alcance)", estado: "assistido",
    capacidadeComp: 10, custoChakra: "1/compartimento + 1 visão",
    regra: "Até 10 compartimentos armazenados; abduzir: movimento, 1 chakra/comp + 1 visão, objeto grande−; expelir: padrão, 1 chakra/comp + 1 visão, ataque 18m. Custo de visão não tem executor de item aqui — plano assistido, mesa debita visão." }),
  congelar({ id: "burroDeCarga", nome: "Burro de Carga (aptidão)",
    fonte: "GAS p. 40", estado: "fechado", capacidadeComp: null,
    custoChakra: 0,
    regra: "Não é recipiente: limite sem penalidade 4 (For 8: 5; For 12: 6). Já em resumoCompartimentos." }),
  congelar({ id: "bainhaAljava", nome: "Bainha/Aljava",
    fonte: "LB p. 127–129", estado: "fechado", capacidadeComp: 0,
    custoChakra: 0,
    regra: "Inclusas no preço da arma corpo-a-corpo/disparo; munição divide o compartimento da arma. Não são item comprável nem recipiente à parte — nada a executar." }),
  congelar({ id: "tarjaEspecialSelos", nome: "Tarja especial (selos)",
    fonte: "LB p. 115, 140", estado: "assistido", capacidadeComp: null,
    custoChakra: "nível usado (criar selo avançado)",
    regra: "Suporte consumível dos Selos Avançados (6 itens/1 comp., 10 Ryos): criar custa chakra = nível usado + ação completa; usar consome, só o criador usa. Não guarda item — criação/uso é do executor de Fuuinjutsu, assistido aqui." }),
  congelar({ id: "pergaminhoEscrita", nome: "Pergaminho (escrita)",
    fonte: "LB p. 140", estado: "fechado", capacidadeComp: 0,
    custoChakra: 0,
    regra: "6 itens/1 compartimento, 1 Ryo. Não é armazenamento (não confundir com Pergaminho de Jutsus)." })
]);
export function recipientePorId(id) {
  return RECIPIENTES_ARMAZENAMENTO.find((r) => r.id === id) ?? null;
}

/** Compartimentos que o item ocupa (LB p. 127–128, 140): teto
 * (qtd/itensPorComp) × compartimentos; itensPorComp vem da aba/
 * catálogo quando o item não o guarda. Mínimo 1 p/ selar/guardar
 * item com compartimentos 0 declarado? Não: 0 é 0 (desprezível,
 * LB p. 127 — mesa decide); selar desprezível custa 0 e cabe. */
export function compartimentosDoItem(item, itensPorComp) {
  const sys = obj(item?.system);
  const qtd = inteiro(sys.quantidade, 0, 9999, 1);
  const por = inteiro(itensPorComp ?? sys.itensPorComp, 1, 9999, 1);
  const comp = inteiro(sys.compartimentos, 0, 99, 0);
  return qtd ? Math.ceil(qtd / por) * comp : 0;
}
const idEquip = (item) => String(obj(item?.system).equipamentoId
  || String(obj(item?.system).snsId ?? "").replace(/^sns\.equipamento\./, ""))
  .replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const itensDoAtor = (ator) => {
  const i = ator?.items;
  if (Array.isArray(i)) return i;
  if (i && typeof i.values === "function") return [...i.values()];
  return [];
};
const acharItem = (ator, id) =>
  itensDoAtor(ator).find((i) => i?.id === id) ?? null;
const flagsArm = (item) => obj(obj(item?.flags)["shinobi-no-sho"]);
export function conteudoRecipiente(item) {
  const c = obj(flagsArm(item).armazenamento).conteudo;
  return Array.isArray(c) ? c.map((x) => ({ ...obj(x) })) : [];
}
const chakraAtual = (ator) =>
  inteiro(obj(obj(ator?.system).recursos).chakra?.value, 0, 99999, 0);

async function debitar(ator, custo) {
  if (!custo) return true;
  if (chakraAtual(ator) < custo) return false;
  if (typeof ator.gastarChakra === "function")
    return (await ator.gastarChakra(custo)) === true;
  const antes = chakraAtual(ator);
  await ator.update({ "system.recursos.chakra.value": antes - custo });
  return chakraAtual(ator) === antes - custo;
}
async function devolver(ator, custo) { // delta, nunca snapshot
  if (!custo) return;
  // P1-3: fonte única do ator (fila de recurso + teto no máximo;
  // gasto intermediário sobrevive). Stub sem o método: delta
  // direto relendo o saldo (nunca snapshot absoluto).
  if (typeof ator._devolverRecursoDelta === "function")
    return ator._devolverRecursoDelta({ chakra: custo });
  await ator.update({ "system.recursos.chakra.value":
    chakraAtual(ator) + custo });
}
/** P1-3 — serializa colocar/retirar/desfazer do mesmo
 * ator:recipiente neste cliente (fila: o segundo relê o estado
 * já gravado). Claim persistido cobre o outro cliente. */
const chaveArmazenamento = (ator, recipienteId) =>
  `armazenamento:${ator?.uuid ?? ator?.id ?? "?"}:${recipienteId}`;
const serializarArmazenamento = (ator, recipienteId, fn) =>
  serializarPorChave(chaveArmazenamento(ator, recipienteId), async () => {
    const trava = await adquirirTravaMestreNoJogo({ tipo: "armazenamento",
      grupo: "armazenamento", atorId: ator?.id,
      atorUuid: ator?.uuid ?? `Actor.${ator?.id}` });
    if (!trava.ok) return recusar(trava.motivo);
    try { return await fn(); }
    finally { await trava.liberar?.().catch(() => {}); }
  });
const OPCAO_INTERNA = Object.freeze({ snsArmazenamento: true });
async function gravar(recipiente, dados) {
  if (recipiente?.virtual) {
    const chave = recipiente.id.replace(/[^a-zA-Z0-9]/g, "_");
    const atual = obj(obj(obj(recipiente.ator?.flags)["shinobi-no-sho"])
      .armazenamentoVirtual);
    await recipiente.ator.update(
      { "flags.shinobi-no-sho.armazenamentoVirtual":
        { ...atual, [chave]: dados } }, OPCAO_INTERNA);
    return;
  }
  await recipiente.update(
    { "flags.shinobi-no-sho.armazenamento": dados }, OPCAO_INTERNA);
}
/** Estado registrado do recipiente (item ou virtual no ator). */
function estadoRecipiente(recipiente) {
  if (recipiente?.virtual) {
    const chave = recipiente.id.replace(/[^a-zA-Z0-9]/g, "_");
    const virtual = obj(obj(obj(recipiente.ator?.flags)["shinobi-no-sho"])
      .armazenamentoVirtual)[chave];
    if (virtual) return obj(virtual);
    // Legado v358: estômago gravava direto nas flags do ator.
    if (recipiente.id === "estomago")
      return obj(obj(obj(recipiente.ator?.flags)["shinobi-no-sho"])
        .armazenamento);
    return {};
  }
  return obj(flagsArm(recipiente).armazenamento);
}
const conteudoDe = (recipiente) => {
  const c = estadoRecipiente(recipiente).conteudo;
  return Array.isArray(c) ? c.map((x) => ({ ...obj(x) })) : [];
};
const recipienteVirtual = (ator, id) => ({ id, virtual: true, ator });
// R5: legado v358 sem estado.tipo no pergaminho ainda é selo —
// retirar saía grátis em vez de 1 chakra/comp (LB p. 114).
const ehSelo = (rec, estado) => estado.tipo === "selo"
  || (!estado.tipo && !rec?.virtual
    && idEquip(rec) === "pergaminhoJutsus");
const ehRecipienteVirtual = (id) => id === "estomago"
  || id === "arsenalCompleto"
  || /^dispositivo:(armazem|capsulaPergaminho):\d+$/.test(String(id ?? ""));
async function marcarGuardado(item, valor, tipo = null) {
  // compartimentoId é o campo que a aba (outro lote) lê p/ listar
  // o conteúdo; guardadoTipo diz à conta se ocupa (físico) ou não
  // (selo/arsenal/estômago fora do limite, ver config).
  await item.update({ "flags.shinobi-no-sho.guardadoEm": valor,
    "system.guardadoTipo": valor ? (tipo ?? "") : "",
    "system.compartimentoId": valor ?? "" }, OPCAO_INTERNA);
}
const recusar = (motivo) => ({ ok: false, motivo, custoChakra: 0 });

/** Núcleo comum selar/guardar: valida, debita, grava; falha no
 * meio = rollback (chakra devolvido por delta, flags restauradas). */
async function colocar(ator, { recipiente, item, tipo, capacidade,
  custoChakra, acao, validar }) {
  if (recipiente.id && recipiente.id === item.id)
    return recusar("Recipiente não guarda a si mesmo.");
  // Recipiente físico dentro de recipiente físico = ciclo/órfão na
  // aba (decisão 7); pergaminho na cápsula é a exceção do livro.
  if (tipo !== "capsulaPergaminho" && tipo !== "selo"
    && ["mochila", "coldreBolsaCinto", "armazem", "capsulaPergaminho"]
      .includes(idEquip(item))
    || (tipo !== "capsulaPergaminho" && tipo !== "selo"
      && ["coleteNinja", "armaduraBatalhaSamurai"].includes(idEquip(item))))
    return recusar("Recipiente dentro de recipiente não entra (sem ciclo/órfão).");
  if (obj(item.system).equipada === true
    || obj(item.system).vestida === true)
    return recusar("Item equipado/vestido não guarda — desequipe/desvista antes.");
  // R5: quantidade 0 não existe p/ guardar (recipiente qtd 0 já
  // recusava; o item qtd 0 selava grátis ocupando 0).
  if (inteiro(obj(item.system).quantidade, 0, 9999, 1) <= 0)
    return recusar("Item com quantidade 0 não guarda/sela.");
  const estado = estadoRecipiente(recipiente);
  const conteudo = conteudoDe(recipiente);
  if (conteudo.some((c) => c.itemId === item.id))
    return recusar("Item já está neste recipiente.");
  if (flagsArm(item).guardadoEm)
    return recusar("Item já guardado/selado em outro recipiente.");
  const comp = validar.comp;
  const usado = conteudo.reduce((s, c) => s + inteiro(c.compartimentos, 0, 99, 0), 0);
  if (usado + comp > capacidade)
    return recusar(`Capacidade excedida: ${usado}+${comp} > ${capacidade} compartimento(s).`);
  if (chakraAtual(ator) < custoChakra)
    return recusar(`Chakra insuficiente: precisa ${custoChakra}, tem ${chakraAtual(ator)}.`);
  if (!(await debitar(ator, custoChakra)))
    return recusar("Débito de chakra não aplicado — nada guardado.");
  const novo = { versao: 1, tipo, capacidadeComp: capacidade,
    usado: estado.usado === true || tipo === "selo",
    // Prova da transação no estado protegido (flags que o jogador
    // não edita): o Desfazer confere aqui, nunca no card forjável.
    ultimaTransacao: { tipo: "colocar", itemId: item.id,
      custoChakra, compartimentos: comp, estado: "aplicado" },
    conteudo: [...conteudo, { itemId: item.id, nome: String(item.name ?? ""),
      compartimentos: comp }] };
  try {
    await gravar(recipiente, novo);
    await marcarGuardado(item, recipiente.id ?? tipo, tipo);
  } catch {
    try { await gravar(recipiente, estado.conteudo ? estado : null); } catch { /* rollback */ }
    try { await marcarGuardado(item, null); } catch { /* rollback */ }
    await devolver(ator, custoChakra);
    return recusar("Falha ao gravar — chakra devolvido, nada guardado.");
  }
  return { ok: true, custoChakra, acao, compartimentos: comp,
    transacao: { tipo: "colocar", recipienteId: recipiente.id ?? tipo,
      itemId: item.id, custoChakra, compartimentos: comp,
      itemNome: String(item.name ?? ""),
      recipienteNome: String(recipiente.name ?? recipiente.id ?? tipo) } };
}

/** Selar item em Pergaminho de Jutsus (Fuuinjutsu Nv1/Nv2+). */
export async function selarItem(ator, opcoesBrutas = {}) {
  const opcoes = obj(opcoesBrutas); // R5: null recusa, não lança
  return serializarArmazenamento(ator, opcoes.recipienteId,
    () => selarItemInterno(ator, opcoes));
}
async function selarItemInterno(ator, { recipienteId, itemId,
  nivelFuuinjutsu = 0, itensPorComp } = {}) {
  const perg = acharItem(ator, recipienteId);
  const item = acharItem(ator, itemId);
  if (!perg || !item) return recusar("Pergaminho ou item não encontrado no ator.");
  if (idEquip(perg) !== "pergaminhoJutsus")
    return recusar("Selar exige um Pergaminho (Jutsus) (LB p. 114).");
  if (idEquip(item) === "pergaminhoJutsus")
    return recusar("Não é possível armazenar um pergaminho dentro do outro (LB p. 114).");
  // R5: parâmetro é teto, não fonte — ator que sabe o próprio
  // nível (método/item) não sela acima dele via macro direto.
  const temFonteNivel = typeof ator?.nivelPoderComum === "function"
    || itensDoAtor(ator).some((i) => obj(i.system).poderId === "fuuinjutsu");
  const nivel = temFonteNivel
    ? Math.min(inteiro(nivelFuuinjutsu, 0, 99, 0),
        nivelFuuinjutsuDoAtor(ator))
    : inteiro(nivelFuuinjutsu, 0, 99, 0);
  if (nivel < 1) return recusar("Selar exige Fuuinjutsu 1+ (LB p. 114).");
  const estado = estadoRecipiente(perg);
  if (estado.usado === true && !conteudoDe(perg).length)
    return recusar("Pergaminho de jutsus não pode ser reutilizado (LB p. 114).");
  const capacidade = nivel >= 2 ? 6 : 3; // Maior LB p. 115
  const comp = compartimentosDoItem(item, itensPorComp);
  return colocar(ator, { recipiente: perg, item, tipo: "selo",
    capacidade, custoChakra: comp, acao: "1 rodada",
    validar: { comp } });
}

/** Guardar físico (mochila/coldre/armazém/cápsula/estômago/arsenal). */
export async function guardarItem(ator, opcoesBrutas = {}) {
  const opcoes = obj(opcoesBrutas);
  return serializarArmazenamento(ator, opcoes.recipienteId,
    () => guardarItemInterno(ator, opcoes));
}
async function guardarItemInterno(ator, opcoes = {}) {
  const { recipienteId, itemId, tamanhoMarionete = "Media",
    slotPadrao = false, itensPorComp } = opcoes;
  const item = acharItem(ator, itemId);
  if (!item) return recusar("Item não encontrado no ator.");
  const comp = compartimentosDoItem(item, itensPorComp);
  if (recipienteId === "estomago") { // H2 p. 41: sem item recipiente
    // R5: talento conferido no executor (aba já conferia; macro
    // direto guardava no estômago/arsenal sem a aptidão).
    if (!temTalentoId(itensDoAtor(ator), "possessaoDaSerpenteBranca"))
      return recusar("Estômago exige Possessão da Serpente Branca (H2 p. 41).");
    if (comp > 1)
      return recusar("Estômago: item de mais de 1 compartimento não cabe (H2 p. 41).");
    return colocar(ator, { recipiente: recipienteVirtual(ator, "estomago"),
      item, tipo: "estomago", capacidade: 1, custoChakra: 0,
      acao: "mesma de outro compartimento", validar: { comp } });
  }
  if (recipienteId === "arsenalCompleto") { // H2 p. 23: 1 arma única
    if (!temTalentoId(itensDoAtor(ator), "arsenalCompleto"))
      return recusar("Arsenal Completo exige a aptidão (H2 p. 23).");
    return colocar(ator, {
      recipiente: recipienteVirtual(ator, "arsenalCompleto"), item,
      tipo: "arsenalCompleto", capacidade: 1, custoChakra: 0,
      acao: "não consta (mesa)", validar: { comp: 1 } });
  }
  // Dispositivo instalado na marionete (aba virtual derivada de
  // system.marionete.dispositivos; índice confere com a entrada).
  const disp = /^dispositivo:(armazem|capsulaPergaminho):(\d+)$/
    .exec(String(recipienteId ?? ""));
  if (disp) {
    const marionete = obj(obj(ator?.system).marionete);
    const entrada = (Array.isArray(marionete.dispositivos)
      ? marionete.dispositivos : [])[Number(disp[2])];
    if (!entrada || entrada.id !== disp[1])
      return recusar("Dispositivo não está instalado nesta marionete.");
    const tamanho = { Pequena: "Pequena", "Média": "Media",
      Media: "Media", Grande: "Grande" }[marionete.tamanho] ?? "Media";
    return guardarItemInterno(ator, { recipienteId: disp[1], itemId,
      tamanhoMarionete: tamanho, slotPadrao: entrada.slot === "Padrão",
      itensPorComp, _virtual: recipienteVirtual(ator, recipienteId) });
  }
  const rec = opcoes._virtual ?? acharItem(ator, recipienteId);
  if (!rec) return recusar("Recipiente não encontrado no ator.");
  const id = rec.virtual ? recipienteId : idEquip(rec)
    || String(obj(rec.system).dispositivoId ?? "");
  const qtd = rec.virtual ? 1
    : inteiro(obj(rec.system).quantidade, 0, 9999, 1);
  if (!qtd) return recusar("Recipiente com quantidade 0 não guarda nada.");
  let capacidade, acao = "não consta (mesa)", tipo = id;
  if (id === "mochila") capacidade = 4 * qtd;
  else if (id === "coldreBolsaCinto" || id === "coleteNinja")
    capacidade = 1 * qtd; // bolsos do colete LB p. 136/139
  else if (id === "armaduraBatalhaSamurai") capacidade = 3 * qtd;
  else if (id === "armazem") {
    capacidade = ({ Pequena: 3, Media: 6, Grande: 9 })[tamanhoMarionete] ?? 6;
    acao = "movimento"; tipo = "armazemMarionete";
    if (idEquip(item) === "pergaminhoJutsus")
      return recusar("Armazém não aloja pergaminhos (nem criaturas/marionetes) (H2 p. 92).");
  } else if (id === "capsulaPergaminho") {
    capacidade = (slotPadrao ? 3 : 1) * qtd; tipo = "capsulaPergaminho";
    if (idEquip(item) !== "pergaminhoJutsus")
      return recusar("Cápsula só armazena pergaminhos de jutsus/escritos (H2 p. 93).");
  } else if (id === "arsenalCompleto") {
    capacidade = 1; tipo = "arsenalCompleto"; // 1 arma única (H2 p. 23)
  } else return recusar(`"${rec.name ?? id}" não é recipiente conhecido — regra não consta, mesa decide.`);
  return colocar(ator, { recipiente: rec, item, tipo, capacidade,
    custoChakra: 0, acao, validar: { comp: tipo === "arsenalCompleto" ? 1 : comp } });
}

/** Retirar: selo = 1 chakra/comp, parcial; físico = sem chakra. */
export async function retirarItem(ator, opcoesBrutas = {}) {
  const opcoes = obj(opcoesBrutas);
  return serializarArmazenamento(ator, opcoes.recipienteId,
    () => retirarItemInterno(ator, opcoes));
}
async function retirarItemInterno(ator, { recipienteId, itemId } = {}) {
  const item = acharItem(ator, itemId);
  if (!item) return recusar("Item não encontrado no ator.");
  const rec = ehRecipienteVirtual(recipienteId)
    ? recipienteVirtual(ator, recipienteId)
    : acharItem(ator, recipienteId);
  if (!rec) return recusar("Recipiente não encontrado no ator.");
  const estado = estadoRecipiente(rec);
  const conteudo = conteudoDe(rec);
  let entrada = conteudo.find((c) => c.itemId === itemId);
  if (!entrada
    && String(obj(item.system).compartimentoId ?? "") === recipienteId)
    // Legado v358: aba antiga só gravava o vínculo, sem conteúdo.
    entrada = { itemId, compartimentos: compartimentosDoItem(item),
      legado: true };
  if (!entrada) return recusar("Item não está neste recipiente.");
  const selo = ehSelo(rec, estado);
  const custo = selo ? inteiro(entrada.compartimentos, 0, 99, 0) : 0;
  if (chakraAtual(ator) < custo)
    return recusar(`Chakra insuficiente p/ retirar: precisa ${custo}, tem ${chakraAtual(ator)} (LB p. 114).`);
  if (!(await debitar(ator, custo)))
    return recusar("Débito de chakra não aplicado — nada retirado.");
  try {
    await gravar(rec, { ...estado,
      ultimaTransacao: { tipo: "retirar", itemId,
        custoChakra: custo, estado: "aplicado",
        compartimentos: inteiro(entrada.compartimentos, 0, 99, 0) },
      conteudo: conteudo.filter((c) => c.itemId !== itemId) });
    await marcarGuardado(item, null);
  } catch {
    try { await gravar(rec, estado); } catch { /* rollback */ }
    try { await marcarGuardado(item, rec.id, estado.tipo); } catch { /* rollback */ }
    await devolver(ator, custo);
    return recusar("Falha ao gravar — chakra devolvido, item segue guardado.");
  }
  return { ok: true, custoChakra: custo,
    acao: selo ? "parcial" : estado.tipo === "armazemMarionete"
      ? "movimento" : "não consta (mesa)",
    transacao: { tipo: "retirar", recipienteId: rec.id, itemId,
      custoChakra: custo, compartimentos: entrada.compartimentos,
      itemNome: String(item.name ?? ""),
      recipienteNome: String(rec.name ?? rec.id) } };
}

/** Desfazer por delta, 1 vez: estado atual tem de conferir.
 * v3.77.359 lote C — o card é forjável pelo dono (ChatMessage com
 * flags + clique): tipo/custo/compartimentos NUNCA vêm da
 * transação; a prova é ultimaTransacao gravada pelo executor no
 * estado protegido do recipiente. Legado sem registro: "colocar"
 * prova pela entrada no conteúdo (custo = compartimentos dela se
 * selo); "retirar" sem registro não tem prova — recusa.
 * P1-3: serializado por ator:recipiente + claim persistido
 * (aplicado→processando com token, relê e confere) sobre o
 * ultimaTransacao; falha no meio = rollback espelhando colocar
 * (conteúdo/vínculo restaurados, registro volta a aplicado) e
 * o registro só limpa DEPOIS de devolver o chakra por delta. */
export async function desfazerArmazenamento(ator, transacao, opcoes = {}) {
  return serializarArmazenamento(ator, obj(transacao).recipienteId,
    () => desfazerArmazenamentoInterno(ator, transacao, opcoes));
}
async function desfazerArmazenamentoInterno(ator, transacao,
  opcoesBrutas = {}) {
  const { devolverChakra = true } = obj(opcoesBrutas);
  const t = obj(transacao);
  if (!t.itemId || !t.recipienteId
    || !["colocar", "retirar"].includes(t.tipo))
    return recusar("Transação inválida.");
  const item = acharItem(ator, t.itemId);
  const rec = ehRecipienteVirtual(t.recipienteId)
    ? recipienteVirtual(ator, t.recipienteId)
    : acharItem(ator, t.recipienteId);
  if (!item || !rec) return recusar("Item/recipiente sumiu — mesa resolve.");
  const estado = estadoRecipiente(rec);
  const conteudo = conteudoDe(rec);
  const entrada = conteudo.find((c) => c.itemId === t.itemId);
  const registro = obj(estado.ultimaTransacao);
  const provado = registro.tipo === t.tipo
    && registro.itemId === t.itemId;
  const selo = ehSelo(rec, estado);
  let custo, compartimentos;
  if (t.tipo === "colocar") {
    if (!entrada)
      return recusar("Já desfeito ou item já retirado — nada a desfazer.");
    // R5: entrada obsoleta (item já guardado em outro recipiente)
    // não desfaz aqui — limpava o vínculo alheio e devolvia chakra.
    const vinculo = flagsArm(item).guardadoEm
      || String(obj(item.system).compartimentoId ?? "");
    if (vinculo && String(vinculo) !== String(rec.id))
      return recusar("Item guardado em outro recipiente — nada a desfazer aqui.");
    compartimentos = inteiro(entrada.compartimentos, 0, 99, 0);
    custo = provado ? inteiro(registro.custoChakra, 0, 99, 0)
      : selo ? compartimentos : 0;
  } else {
    if (entrada)
      return recusar("Já desfeito ou item já guardado de novo.");
    if (!provado)
      return recusar("Sem registro do executor p/ desfazer — mesa resolve.");
    if (flagsArm(item).guardadoEm
      || String(obj(item.system).compartimentoId ?? ""))
      return recusar("Item guardado em outro recipiente — nada a desfazer.");
    compartimentos = inteiro(registro.compartimentos, 0, 99, 0);
    const usado = conteudo.reduce(
      (s, c) => s + inteiro(c.compartimentos, 0, 99, 0), 0);
    const capacidade = inteiro(estado.capacidadeComp, 0, 9999, null);
    if (capacidade !== null && usado + compartimentos > capacidade)
      return recusar("Recipiente sem capacidade p/ desfazer — mesa resolve.");
    custo = inteiro(registro.custoChakra, 0, 99, 0);
  }
  // Claim persistido: legado sem estado normaliza p/ aplicado;
  // processando recente de outro cliente barra (expira em 2 min
  // pelo reivindicarTransacao). Sem registro provado (legado
  // "colocar" provado pelo conteúdo) não há onde gravar claim —
  // a serialização local + entrada no conteúdo barram o duplo.
  let claim = null;
  if (provado) {
    const base = { ...registro,
      estado: registro.estado ?? "aplicado" };
    const token = `armazenamento:${Date.now()}:${
      Math.random().toString(36).slice(2, 10)}`;
    const reivindicado = reivindicarTransacao(
      base, "aplicado", "processando", token);
    if (!reivindicado.ok)
      return recusar("Desfazer já em andamento — aguarde.");
    claim = reivindicado.transacao;
    try {
      await gravar(rec, { ...estado, ultimaTransacao: claim });
    } catch {
      return recusar("Não foi possível travar o desfazer — nada foi devolvido.");
    }
    // Relê e confere o token: outro cliente que ganhou a janela
    // residual não desfaz junto.
    const relido = obj(estadoRecipiente(rec).ultimaTransacao);
    if (relido.token !== token || relido.estado !== "processando")
      return recusar("Desfazer já em andamento — aguarde.");
  }
  const novoConteudo = t.tipo === "colocar"
    ? conteudo.filter((c) => c.itemId !== t.itemId)
    : [...conteudo, { itemId: t.itemId, nome: String(item.name ?? ""),
        compartimentos }];
  try {
    await gravar(rec, { ...estado, conteudo: novoConteudo,
      ultimaTransacao: claim ?? estado.ultimaTransacao ?? null,
      // R5: só reabilita o pergaminho se esvaziou — desfazer 1 de
      // 2 selados marcava não-usado e ele era reutilizado (LB p. 114).
      ...(t.tipo === "colocar" && selo
        ? { usado: novoConteudo.length > 0 } : {}) });
    await marcarGuardado(item, t.tipo === "colocar" ? null : rec.id,
      estado.tipo);
    if (devolverChakra && custo) await devolver(ator, custo);
  } catch {
    // Rollback espelhando colocar: conteúdo/vínculo de volta e
    // registro aplicado de novo (retry pode desfazer); chakra
    // só devolve depois de gravar, então nada a re-debitar.
    try { await gravar(rec, estado.conteudo || provado
      ? { ...estado, ultimaTransacao: provado
          ? { ...registro, estado: "aplicado" } : estado.ultimaTransacao }
      : null); } catch { /* rollback */ }
    try { await marcarGuardado(item,
      t.tipo === "colocar" ? rec.id : null, estado.tipo); }
    catch { /* rollback */ }
    return recusar("Falha ao desfazer — estado restaurado, nada devolvido.");
  }
  // Registro só limpa depois de devolver (falha aqui deixa o
  // claim processando expirar; conteúdo já desfeito barra retry).
  try {
    await gravar(rec, { ...estado, conteudo: novoConteudo,
      // Legado sem registro provado não apaga registro alheio.
      ultimaTransacao: provado ? null
        : estado.ultimaTransacao ?? null,
      ...(t.tipo === "colocar" && selo
        ? { usado: novoConteudo.length > 0 } : {}) });
  } catch { /* claim expira; desfazer já valeu */ }
  return { ok: true, custoChakra: devolverChakra ? -custo : 0,
    acao: "desfazer" };
}

/** Plano puro: jutsu/chakra selado (executor de técnica é de
 * outro lote — aqui só a conta fechada do LB p. 114–115). */
export function planoSelarJutsu(opcoesBrutas = {}) {
  const { nivelFuuinjutsu = 0, nivelPoder = 0,
    custoJutsu = 0, alcance = "", sustentada = false,
    concentracao = false } = obj(opcoesBrutas);
  const nivel = inteiro(nivelFuuinjutsu, 0, 99, 0);
  const custo = inteiro(custoJutsu, 0, 9999, 0);
  const proibido = ["pessoal", "toque"].includes(
      typeof alcance === "string" ? alcance.toLowerCase() : "")
    || sustentada === true || concentracao === true;
  return { ok: nivel >= 1 && !proibido,
    motivo: nivel < 1 ? "Exige Fuuinjutsu 1+."
      : proibido ? "Não sela técnica pessoal/toque/sustentada/concentração (LB p. 114)." : "",
    capacidadeComp: nivel >= 2 ? 6 : 3,
    capacidadeChakra: nivel >= 2
      ? 1 + inteiro(nivelPoder, 0, 99, 0) : 3,
    custoSelar: 1 + custo, custoLiberar: custo,
    acaoSelar: "1 rodada", acaoLiberar: "padrao",
    selosDeMaoLiberar: true, fonte: "LB p. 114–115" };
}

/** Item guardado/selado (vínculo do executor): não equipa nem usa
 * sem retirar (e pagar, se selo — LB p. 114). */
export function itemGuardado(item) {
  return !!(String(obj(item?.system).compartimentoId ?? "").trim()
    || flagsArm(item).guardadoEm);
}

/** Nível de Fuuinjutsu do ator (item de poder; legado: efeito). */
export function nivelFuuinjutsuDoAtor(ator) {
  try {
    if (typeof ator?.nivelPoderComum === "function") {
      const n = ator.nivelPoderComum("fuuinjutsu");
      if (Number.isFinite(n)) return inteiro(n, 0, 99, 0);
    }
  } catch { /* cai p/ leitura dos itens */ }
  return itensDoAtor(ator).reduce((max, i) =>
    obj(i.system).poderId === "fuuinjutsu"
      ? Math.max(max, inteiro(obj(i.system).nivelComprado, 0, 99, 0))
      : max, 0);
}

const escapar = (v) => String(v ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;" }[c]));

/** Card de chat da transação (Desfazer 1 vez no botão). Sem
 * ChatMessage (teste puro) devolve false sem falhar a transação. */
export async function postarCardArmazenamento(ator, resultadoBruto,
  opcoesBrutas = {}) {
  if (typeof ChatMessage === "undefined"
    || typeof ChatMessage.create !== "function") return false;
  const resultado = obj(resultadoBruto);
  const { acao } = obj(opcoesBrutas);
  const t = obj(resultado.transacao);
  const verbo = acao === "retirar" ? "retira"
    : typeof t.recipienteNome === "string"
      && /pergaminho/i.test(t.recipienteNome)
      ? "sela" : "guarda";
  // R5: custo interpolado cru era HTML forjável no card.
  const custoNum = inteiro(resultado.custoChakra, 0, 9999, 0);
  const custo = custoNum ? ` Custo: ${custoNum} chakra.` : "";
  const acaoTexto = resultado.acao && resultado.acao !== "não consta (mesa)"
    ? ` Ação: ${escapar(resultado.acao)}.` : "";
  await ChatMessage.create({
    speaker: typeof ChatMessage.getSpeaker === "function"
      ? ChatMessage.getSpeaker({ actor: ator }) : undefined,
    flavor: "Armazenamento",
    content: `<div class="shinobi-no-sho shinobi-card-armazenamento">`
      + `<p><strong>${escapar(ator?.name)}</strong> ${verbo} `
      + `<strong>${escapar(t.itemNome)}</strong> `
      + `${acao === "retirar" ? "de" : "em"} `
      + `<strong>${escapar(t.recipienteNome)}</strong>.${custo}${acaoTexto}</p>`
      + `<button type="button" data-sns-desfazer-armazenamento>Desfazer</button></div>`,
    flags: { "shinobi-no-sho": { tipo: "armazenamento",
      estado: "aplicado", atorId: ator?.id ?? "",
      atorUuid: ator?.uuid ?? "", transacao: t } } });
  return true;
}

/** Desfazer pelo card: estado aplicado→desfeito, delta, 1 vez. */
export async function desfazerArmazenamentoChat(msg, ator) {
  const f = obj(obj(msg?.flags)["shinobi-no-sho"]);
  if (f.tipo !== "armazenamento" || f.estado !== "aplicado")
    return recusar("Card já desfeito ou inválido.");
  const r = await desfazerArmazenamento(ator, f.transacao);
  if (!r.ok) return r;
  try {
    await msg.update({ "flags.shinobi-no-sho.estado": "desfeito",
      content: `${msg.content ?? ""}<p>Transação desfeita — delta revertido.</p>` });
  } catch { /* estado do executor já barra 2º desfazer */ }
  return r;
}

/**
 * Entrada da aba Equipamentos: valida origem provada (talento/
 * dispositivo/Fuuinjutsu), chama o executor real e posta o card.
 * Card que falha desfaz a transação (sem registro, sem efeito).
 */
export async function executarArmazenamentoAba(ator, opcoesBrutas = {}) {
  const { acao, recipienteId, itemId } = obj(opcoesBrutas);
  let r;
  if (acao === "retirar") r = await retirarItem(ator, { recipienteId, itemId });
  else if (acao === "guardar") {
    const itens = itensDoAtor(ator);
    if (recipienteId === "estomago"
      && !temTalentoId(itens, "possessaoDaSerpenteBranca"))
      return recusar("Estômago exige Possessão da Serpente Branca (H2 p. 41).");
    if (recipienteId === "arsenalCompleto"
      && !temTalentoId(itens, "arsenalCompleto"))
      return recusar("Arsenal Completo exige a aptidão (H2 p. 23).");
    const rec = acharItem(ator, recipienteId);
    r = rec && idEquip(rec) === "pergaminhoJutsus"
      ? await selarItem(ator, { recipienteId, itemId,
          nivelFuuinjutsu: nivelFuuinjutsuDoAtor(ator) })
      : await guardarItem(ator, { recipienteId, itemId,
          tamanhoMarionete: { Pequena: "Pequena", "Média": "Media",
            Media: "Media", Grande: "Grande" }[
            obj(obj(ator?.system).marionete).tamanho] ?? "Media" });
  } else return recusar("Ação de armazenamento desconhecida.");
  if (!r.ok) return r;
  try {
    const card = await postarCardArmazenamento(ator, r, { acao });
    return { ...r, card };
  } catch {
    await desfazerArmazenamento(ator, r.transacao).catch(() => null);
    return recusar("Card de chat falhou — transação desfeita.");
  }
}

/**
 * Guarda de edição (preUpdateItem): jogador não desliga a
 * proteção nem forja o vínculo; mestre e executor interno podem.
 * Devolve o motivo ou null. changes aninhado ou com dot-path.
 */
export function mudancaProtegidaArmazenamento(item, changes,
  opcoesBrutas = {}) {
  const { mestre = false, interno = false } = obj(opcoesBrutas);
  if (mestre === true || interno === true || !item) return null;
  const plano = {}, nos = [];
  // R5: deleção "-=chave" e apagar/substituir ancestral
  // (flags/system null) furavam a guarda — só a folha era vista.
  // Ciclo/profundidade forjada também estourava a pilha.
  const achatar = (o, prefixo, vistos, profundidade) => {
    if (!o || typeof o !== "object" || profundidade > 16
      || vistos.has(o)) return;
    vistos.add(o);
    let entradas;
    try { entradas = Object.entries(o); } catch { return; }
    for (const [kBruta, v] of entradas) {
      const partes = kBruta.split(".").map((p) =>
        p.startsWith("-=") ? p.slice(2) : p);
      const delecao = kBruta.split(".").at(-1).startsWith("-=");
      const caminho = (prefixo ? `${prefixo}.` : "") + partes.join(".");
      nos.push({ caminho, valor: v, delecao });
      if (v && typeof v === "object" && !Array.isArray(v) && !delecao)
        achatar(v, caminho, vistos, profundidade + 1);
      else plano[caminho] = v;
    }
  };
  achatar(obj(changes), "", new Set(), 0);
  const objetoSimples = (v) =>
    v && typeof v === "object" && !Array.isArray(v);
  // Apaga o campo protegido: deleção dele ou ancestral
  // apagado/substituído por não-objeto (merge de objeto passa).
  const apaga = (campo) => nos.some((n) =>
    (n.caminho === campo && n.delecao)
    || (campo.startsWith(`${n.caminho}.`)
      && (n.delecao || !objetoSimples(n.valor))));
  // Valor objeto/array em campo folha forjava o vínculo.
  const objetoEm = (campo) => nos.some((n) =>
    n.caminho === campo && n.valor && typeof n.valor === "object");
  const sys = obj(item.system);
  for (const campo of ["system.guardadoTipo", "system.compartimentoId"])
    if (apaga(campo) || objetoEm(campo)
      || (campo in plano
        && String(plano[campo] ?? "") !== String(sys[campo.slice(7)] ?? "")))
      return "vínculo de armazenamento só muda guardando/retirando pela aba";
  for (const campo of ["flags.shinobi-no-sho.guardadoEm",
    "flags.shinobi-no-sho.armazenamento"]) {
    if (apaga(campo)) return "registro de armazenamento é do sistema — peça ao mestre";
    for (const caminho of Object.keys(plano))
      if (caminho === campo || caminho.startsWith(`${campo}.`))
        return "registro de armazenamento é do sistema — peça ao mestre";
  }
  if (itemGuardado(item)
    && (plano["system.equipada"] === true
      || plano["system.vestida"] === true))
    return "item guardado/selado não equipa nem veste — retire antes";
  const protegido = ehItemCompartimento(item)
    || (item.type === "talento"
      && TALENTOS_ABA_COMPARTIMENTO[idAptidaoItem(item)]);
  if (!protegido) return null;
  if (apaga("system.quantidade") || objetoEm("system.quantidade")
    || ("system.quantidade" in plano
      && inteiro(plano["system.quantidade"], -9999, 9999, 1) <= 0))
    return "recipiente não zera a quantidade — peça ao mestre";
  for (const campo of ["system.equipamentoId", "system.snsId",
    "system.dispositivoId", "system.compartimentosConcedidos",
    "system.aptidaoId", "type"])
    if (apaga(campo) || objetoEm(campo)
      || (campo in plano
        && String(plano[campo] ?? "")
          !== String(campo === "type" ? item.type : sys[campo.slice(7)] ?? "")))
      return "identidade do recipiente não muda pela mão do jogador";
  return null;
}
