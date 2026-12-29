/** arma-especial-h1.mjs — Armas Especiais H1 p. 82–92 + Jinchuuriki
 * H1 p. 22–26 (sequência/duração/controle). Puro/testável.
 * Custo null = não consta no bloco — nunca inventar (auditoria
 * 2026-12-23: 38 técnicas só na descrição dos itens). Fechado só
 * onde o livro fecha custo (Gunbai 4; Shibuki 0 explícito) ou
 * estado/limite (usos Hiramekarei, chakra Samehada, absorção
 * Kubikiribōchō, réplica Kusanagi); alvo/cena seguem da mesa. */
import { ARMAS_ESPECIAIS_H1 } from "./catalogo-equipamentos-livros.mjs";
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const num = (v) => Math.max(0, Math.min(999,
  Math.floor(typeof v === "number" && Number.isFinite(v) ? v : 0)));
const metadeCima = (v) => Math.ceil(num(v) / 2);

/** [id, nome, ação, custoChakra|null, nota curta] por arma (H1). */
const CATALOGO = {
  gunbai: { tipoEspecial: "Longa", preRequisito: "Força ou Destreza 10", nome: "Gunbai", fonte: "H1 p. 83–84", tecnicas: [
    ["lequeMangual", "Leque-Mangual", "Padrão", null, "até 4 m, CC ou CD à escolha; com CD sem manobras CC nem adjacente, dano base por Força"],
    ["escudoDoLeque", "Escudo do Leque", "Reação", null, "Bloqueio (CC) contra qualquer técnica, inclusive área/Kyoudo/Raio; área prossegue pelos lados; efeitos secundários dependentes do acerto anulados contra você se o bloqueio for bem-sucedido"],
    ["rebatidaDoLeque", "Rebatida do Leque", "Padrão", 4, "após Bloqueio bem-sucedido contra ataque com chakra: Sopro Destrutivo Fuuton Nv 4, dano base = o do ataque bloqueado (mesa informa), sem −3 de combate próximo, sem Impedir Selos; bônus de precisão só Maestria (Fuuton)"],
    ["propriedadesGunbai", "Arma Energizável/Acurada", "Passiva", null, "Energizar se aplica; Acuidade se aplica"]] },
  hiramekarei: { tipoEspecial: "Par de armas especiais Pesada", preRequisito: "Força ou Destreza 12; Espírito 9", nome: "Hiramekarei", fonte: "H1 p. 84–85", tecnicas: [
    ["empunhaduraPesada", "Empunhadura Pesada", "Passiva", null, "lâminas unidas: arma pesada, duas mãos, dano de arma somado +6; aptidões/efeitos de armas pesadas se aplicam"],
    ["empunhaduraDupla", "Empunhadura Dupla", "Passiva", null, "lâminas separadas: par de armas; somar danos exige Ambidestria"],
    ["trocaDeEmpunhadura", "Troca de Empunhadura", "Sacar arma", null, "unir/separar é ação de sacar arma (Saque Rápido afeta)"],
    ["reservaDeChakra", "Reserva de Chakra", "Passiva", null, "após 1 dia em contato direto, expelir o chakra armazenado nas técnicas; recarga de 1 dia ao esgotar"],
    ["armaGigante", "Arma Gigante", "Parcial", null, "empunhadura pesada; até 3×/dia; sem bônus de dano"],
    ["armaExtensa", "Arma Extensa", "Parcial", null, "empunhadura pesada; varre todos ao redor num ataque; até 3×/dia; sem bônus de dano"],
    ["espadasGemeas", "Espadas Gêmeas", "Parcial", null, "empunhadura dupla + Ambidestria: 2 ataques na ação padrão (Ataque Múltiplo sem possuí-la); ilimitado/dia se restar uso de Gigante/Extensa; sem bônus de dano"]] },
  kabutowari: { tipoEspecial: "Par de armas especiais Pesada", preRequisito: "Força 12; Ambidestria", nome: "Kabutowari", fonte: "H1 p. 85–86", tecnicas: [
    ["ondaDeChoque", "Onda de Choque", "ver texto", null, "martelo no chão: todos ao redor, ação defensiva contra o CC; Vigor ou empurrado até o limite e caído"],
    ["destruirDureza", "Destruir Dureza", "Passiva", null, "machado+martelo com Ambidestria: ignora dureza (exceto corpo Jinchuuriki); arma comum que bloqueia é destruída, Sucesso Automático; dureza que reduziria soma ao dano base"],
    ["destruirAbsorcao", "Destruir Absorção", "Passiva", null, "Cortar e Esmagar (machado+martelo juntos via Ambidestria): ignora absorção de objetos/armaduras/poderes (exceto Parceiros); metade da ignorada soma ao dano total como dano fixo (mesa informa a absorção)"],
    ["destruirDefesa", "Destruir Defesa", "Passiva", null, "Cortar e Esmagar (Ambidestria): bloquear com arma comum: falha automática e arma destruída"]] },
  kiba: { tipoEspecial: "Par de armas especiais Mediana", preRequisito: "Ambidestria; Raiton 5", nome: "Kiba", fonte: "H1 p. 86–87", tecnicas: [
    ["dependenciaGemea", "Dependência Gêmea + Fluxo Elétrico", "Passiva", null, "só juntas têm efeitos; Raiton pelas espadas sem selos e sem Concentração (combate próximo) p/ distância"],
    ["espadaDeRaios", "Espada de Raios", "Passiva", null, "Energizar (Ninpou)/Descarga (Raiton)/Meteoros (Katon) p/ o Raiton sem comprar; nível de poder do efeito ainda exigido (Meteoros exige Raiton 9)"],
    ["raioNatural", "Raio Natural + Energizável/Acurada", "Passiva", null, "+1 de dano em efeito Raiton pelas espadas (inclusive Energizar); Energizar e Acuidade se aplicam"]] },
  kubikiribocho: { tipoEspecial: "Pesada", preRequisito: "Força 12", nome: "Kubikiribōchō", fonte: "H1 p. 87–88", tecnicas: [
    ["decapitar", "Decapitar", "Passiva", null, "+0,5 de Grau de Dano (total decimal p/ cima); não acumula com Técnica Poderosa; some se quebrada"],
    ["armaRustica", "Arma Rústica", "Passiva", null, "Usar Arma: Kubikiribōchō também vale p/ Espada Grande"],
    ["fragilidade", "Fragilidade", "Passiva", null, "exceção à dureza infinita: dureza 15 (não é diminuída a cada ataque), absorção 50; no bloqueio, dano acima da dureza vai p/ a absorção; zerada, quebra ao meio (dano de arma +3, sem Decapitar)"],
    ["absorcaoDeSangue", "Absorção de Sangue", "Passiva", null, "ataque Grau 3+ ou capanga abatido regenera 10 de absorção; Decapitar volta só com absorção cheia (50)"]] },
  kusanagi: { tipoEspecial: "Formato de espada leve/mediana da Tabela de Armas (escolhido na aquisição)", preRequisito: "Força ou Destreza 10", nome: "Kusanagi", fonte: "H1 p. 88–89", tecnicas: [
    ["laminaPerfeita", "Lâmina Perfeita", "Passiva", null, "formato de espada leve/mediana escolhido uma única vez na aquisição (mesa guarda o modelo); dano = o do modelo, ou Força−2/Espírito−2 (Energizar) sem bônus de dano/Força nem aptidões que modifiquem o dano (ex.: Ambidestria); como arma comum (com passivas) exige Usar Arma do modelo, ativas exigem Usar Arma: Kusanagi"],
    ["cortePerfeito", "Corte Perfeito", "Passiva", null, "ignora dureza (exceto Jinchuuriki), dobro na absorção de objetos/armaduras; arma comum bloqueada por você ou que bloqueie seu ataque é destruída, Sucesso Automático"],
    ["ligacaoTelecinética", "Ligação Telecinética — retorno", "Livre", null, "após 1 dia portando (perde com 1 semana sem portar): volta à mão; inimigo no caminho pode virar ataque padrão com CD"],
    ["expansaoDeLamina", "Expansão de Lâmina", "Padrão", null, "teste de CD perfurando à frente; retrair é livre; exige tamanho normal inicial"],
    ["replicacao", "Replicação", "ver texto", null, "1 dia, 1× por portador: cópia com propriedades passivas, novo formato possível; novo portador apaga a cópia antiga"],
    ["propriedadesKusanagi", "Arma Energizável/Acurada", "Passiva", null, "Energizar se aplica; Acuidade se aplica"]] },
  nuibari: { tipoEspecial: "Mediana", preRequisito: "Destreza 12; Ataque em Movimento", nome: "Nuibari", fonte: "H1 p. 89–90", tecnicas: [
    ["pontaDeAgulha", "Ponta de Agulha", "Passiva", null, "ataque perfurante ignora dureza (exceto Jinchuuriki); bloqueio comum desvia pela lateral"],
    ["lancarAgulha", "Lançar Agulha", "Padrão", null, "15 m, CD ou CC à escolha (dano por Força); puxar de volta é livre; Trespassar 1 atinge capangas em linha"],
    ["fioInfinitoResistente", "Fio Infinito/Resistente", "Passiva", null, "fio infinito até 15 m; só corta a própria Nuibari ou ataque que ignore dureza"],
    ["fatiouPassou", "Fatiou, Passou", "ver texto", null, "com Velocista/Acelerado: Lançar Agulha + Ataque em Movimento, apanhando do outro lado"],
    ["costuraDeFios", "Costura de Fios", "Livre", null, "após Fatiou, Passou: nó no fio, inimigo impedido (capanga médio−: indefeso); enrolar em ponto fixo e cortar com a Nuibari, ou segurar o fio (limita a 15 m do oponente)"],
    ["lutaComFios", "Luta com Fios + Acurada", "Passiva", null, "fios como Kousen; Acuidade se aplica; Energizar não (regra geral)"]] },
  samehada: { tipoEspecial: "Pesada", preRequisito: "Espírito 12; Chakra Expandido", nome: "Samehada", fonte: "H1 p. 90–92", tecnicas: [
    ["gostoFomeDeChakra", "Gosto/Fome de Chakra", "Passiva", null, "sem pré-requisitos (Espírito 12 + Chakra Expandido): 6 de Vitalidade e solta; portando, perde os benefícios do Chakra Expandido"],
    ["rasparOChakra", "Raspar o Chakra", "Passiva", null, "contato com fonte externa (jutsu/aura, ex.: Manto/Modo Bijuu, Armadura de Raios): aura desaparece, jutsu apagado/dividido ou enfraquecido; absorve por contato/turno e armazena"],
    ["rasparTecnica", "Raspar Técnica", "Reação", null, "Bloqueio contra jutsu (inclusive área/Kyoudo/Raio): dano da técnica cai (excedente sofrido normalmente); área prossegue pelos lados; secundários anulados se bloqueio bem-sucedido sem excedente; não contra técnica sem custo (exceto Canhão)"],
    ["morderOChakra", "Morder o Chakra", "Padrão", null, "Agarrar CC−2 com a precisão da Samehada, ou arremessando até 5 m (arremessada: vítima não fica impedida, só debilitada p/ ataque/defesa, sem manter a manobra nem dividir espaço); Raspa no fim de cada turno do usuário; libertar: padrão sem teste ou movimento + Força (outra pessoa pode libertar gastando ações/testes)"],
    ["armazenarChakra", "Armazenar Chakra", "Passiva", null, "chakra raspado guardado por 24 h até o teto"],
    ["transferirChakra", "Transferir Chakra", "Livre", null, "até 4×/dia, 1×/rodada: até 10 de chakra restaurado ou 10 de Vitalidade curada por ação (2 chakra = 1 Vitalidade)"],
    ["cheiroDoChakra", "Cheiro do Chakra", "Passiva", null, "como a aptidão Sensor, mas só detecta seres com Chakra Expandido (canvas/alcance: sensores.mjs, assistido)"],
    ["fusaoDoCorpo", "Fusão do Corpo", "Movimento", null, "exige Predador Aquático (Hoshigaki): funde à Samehada (acelerado na água, garras/espinhos com dano de arma da Samehada, Cheiro p/ todos com chakra, sem técnicas de selos); esconder-se na espada é completa e apaga a presença de qualquer sensor de chakra"]] },
  shibuki: { tipoEspecial: "Mediana", preRequisito: "Espírito 10", nome: "Shibuki", fonte: "H1 p. 92", tecnicas: [
    ["espadaExplosiva", "Espada Explosiva", "Movimento", 0, "após ataque bem-sucedido/bloqueado: explosão de 1–10 m de diâmetro à escolha, usuário não afetado; recarga de 1 turno inteiro, sem limite/cena"],
    ["pergaminhoDaEspada", "Pergaminho da Espada", "Padrão", null, "estende o pergaminho até 15 m e ativa a Espada Explosiva como livre; recolher é livre"]] }
};
// Auditoria contava 38; R40 soma Cheiro do Chakra (H1 p.91, ausente) = 39: Hiramekarei 5 (empunhaduras+troca/reserva = 2
// grupos), Kusanagi 5 (propriedades dentro da Lâmina), Nuibari 6,
// Samehada 6 (armazenar/transferir = 1). Agrupa p/ bater a conta
// sem perder botão: mantém ids, marca grupo da auditoria.
const GRUPO_AUDITORIA = { empunhaduraPesada: "empunhaduras", empunhaduraDupla: "empunhaduras",
  trocaDeEmpunhadura: "empunhaduras", reservaDeChakra: "reserva",
  propriedadesKusanagi: "laminaPerfeita", armazenarChakra: "armazenarTransferir",
  transferirChakra: "armazenarTransferir",
  fragilidade: "fragilidadeSangue", absorcaoDeSangue: "fragilidadeSangue" };

function linhasTecnica(armaId, id, c) {
  const forca = num(c.forca), esp = num(c.espirito), int = num(c.inteligencia);
  const linhas = [];
  if (armaId === "hiramekarei" && id === "armaGigante")
    linhas.push(`Dano base ${esp + metadeCima(forca)} (Espírito ${esp} + metade da Força ${forca}, p/ cima).`);
  if (armaId === "hiramekarei" && id === "armaExtensa")
    linhas.push(`Alcance corpo-a-corpo ${2 + metadeCima(forca)} m (2 + metade da Força); dano base ${metadeCima(esp + forca)} (metade de Espírito+Força, p/ cima).`);
  if (armaId === "hiramekarei" && id === "espadasGemeas")
    linhas.push(`Ataque 1: dano base ${metadeCima(esp)} (metade do Espírito); ataque 2: dano base ${metadeCima(forca)} (metade da Força).`);
  if (armaId === "kabutowari" && id === "ondaDeChoque")
    linhas.push(`Raio ${forca} m (1 m/Força ${forca}); dano base = ataque corporal com o martelo; Vigor Dif ${7 + forca} (7+Força) ou empurrado/caído.`);
  if (armaId === "kusanagi" && (id === "ligacaoTelecinética" || id === "expansaoDeLamina"))
    linhas.push(`Alcance ${5 + int} m (5 + Inteligência ${int}).`);
  if (armaId === "kusanagi" && id === "laminaPerfeita")
    linhas.push(`Alternativa sem bônus: dano base ${Math.max(0, forca - 2)} (Força−2) ou ${Math.max(0, esp - 2)} (Espírito−2, com Energizar).`);
  if (armaId === "samehada" && (id === "rasparOChakra" || id === "rasparTecnica"))
    linhas.push(`Absorve ${metadeCima(esp)} de chakra (metade do Espírito ${esp}, p/ cima)${id === "rasparTecnica" ? `; dano da técnica −${esp} (Espírito)` : ""}.`);
  if (armaId === "samehada" && id === "armazenarChakra")
    linhas.push(`Teto ${Math.floor(num(c.chakraTotal) / 2)} (metade do chakra total ${num(c.chakraTotal)}), por 24 h.`);
  if (armaId === "samehada" && id === "morderOChakra")
    linhas.push(`Libertar com movimento: Força Dif ${7 + esp} (7 + Espírito da vítima — mesa usa o dela; aqui o do usuário como referência).`);
  if (armaId === "shibuki" && id === "espadaExplosiva")
    linhas.push(`Escapar/notar: Agilidade/Prontidão Dif ${7 + esp} (7+Espírito ${esp}); dano base = ataque corporal com Espírito no lugar da Força.`);
  return linhas;
}

export function planoArmaEspecialH1(armaId, ctx = {}) {
  const arma = Object.hasOwn(CATALOGO, armaId) ? CATALOGO[armaId] : null;
  if (!arma) return null;
  const c = obj(ctx);
  const tabela = ARMAS_ESPECIAIS_H1.find((a) => a.id === armaId) ?? null;
  return { armaId, nome: arma.nome, fonte: arma.fonte,
    tipoEspecial: arma.tipoEspecial, preRequisito: arma.preRequisito,
    tabela: tabela && { danoArma: tabela.danoArma, alcance: tabela.alcance,
      critico: tabela.critico, compartimentos: tabela.compartimentos },
    regrasGerais: "Não é Hijutsu: aquisição livre p/ qualquer personagem, mas possuir desde a criação requer aprovação do Mestre; é única no mundo (perdida/roubada, precisa recuperar — Usar Arma fica inutilizada; colecionadores a perseguem). Proficiência: Usar Arma específica p/ técnicas (sem ela, só ataques básicos e bloqueios com −3, sem técnicas). Dureza infinita que não pode ser ignorada e absorção infinita, salvo exceção na descrição. Energizar (ou técnicas semelhantes) só onde consta. Preço não estipulado: vende-se pelo valor que quiserem. Tipo adicional e demais características (dano/alcance/crítico/tamanho) na descrição de cada arma (H1 p. 82–83).",
    tecnicas: arma.tecnicas.map(([id, nome, acao, custoChakra, nota]) => ({
      id, nome, acao, custoChakra,
      executor: typeof custoChakra === "number" ? "fechado" : "assistido",
      grupoAuditoria: GRUPO_AUDITORIA[id] ?? id, nota,
      linhas: linhasTecnica(armaId, id, c) })) };
}

/** Estado guardado no item (flags): limites que o livro fecha.
 * Devolve {ok, motivo, estado, ...efeitos} sem mutar a entrada. */
export function transicaoArmaEspecialH1(armaId, tecnicaId, estado = {}, ctx = {}) {
  const plano = planoArmaEspecialH1(armaId, ctx);
  const tec = plano?.tecnicas.find((t) => t.id === tecnicaId) ?? null;
  if (!tec) return { ok: false, motivo: "Técnica de arma especial não encontrada." };
  const e = { ...obj(estado) }, c = obj(ctx);
  const tetoSamehada = Math.floor(num(c.chakraTotal) / 2);
  if (armaId === "hiramekarei" && tecnicaId === "armaGigante") {
    if (num(e.usosGigante) >= 3) return { ok: false, motivo: "Arma Gigante: limite de 3×/dia atingido — 1 dia p/ recarregar a reserva (H1 p. 84–85)." };
    e.usosGigante = num(e.usosGigante) + 1;
  }
  if (armaId === "hiramekarei" && tecnicaId === "armaExtensa") {
    if (num(e.usosExtensa) >= 3) return { ok: false, motivo: "Arma Extensa: limite de 3×/dia atingido — 1 dia p/ recarregar a reserva (H1 p. 84–85)." };
    e.usosExtensa = num(e.usosExtensa) + 1;
  }
  if (armaId === "hiramekarei" && tecnicaId === "espadasGemeas"
    && num(e.usosGigante) >= 3 && num(e.usosExtensa) >= 3)
    return { ok: false, motivo: "Espadas Gêmeas: sem uso restante de Arma Gigante/Extensa hoje (H1 p. 84–85)." };
  if (armaId === "hiramekarei" && ["empunhaduraPesada", "empunhaduraDupla"].includes(tecnicaId))
    e.empunhadura = tecnicaId === "empunhaduraPesada" ? "pesada" : "dupla";
  if (armaId === "samehada" && ["rasparOChakra", "rasparTecnica"].includes(tecnicaId)) {
    const ganho = metadeCima(c.espirito);
    e.chakraArmazenado = Math.min(tetoSamehada, num(e.chakraArmazenado) + ganho);
    return { ok: true, estado: e, chakraAbsorvido: ganho };
  }
  if (armaId === "samehada" && tecnicaId === "transferirChakra") {
    if (num(e.transferenciasHoje) >= 4)
      return { ok: false, motivo: "Transferir Chakra: limite de 4×/dia atingido (H1 p. 90–92)." };
    if (num(c.rodada) > 0 && num(e.ultimaTransferenciaRodada) === num(c.rodada))
      return { ok: false, motivo: "Transferir Chakra: somente 1×/rodada (H1 p. 90–92)." };
    const destino = c.destino === "vitalidade" ? "vitalidade" : "chakra";
    const pedido = Math.max(1, num(c.quantidade) || 10);
    // Teto da ação: 10 de chakra restaurado OU 10 de Vitalidade
    // curada (custa 20 armazenados). Sem saldo, transfere o que há.
    const tetoGasto = destino === "vitalidade" ? 20 : 10;
    const gasto = Math.min(num(e.chakraArmazenado), tetoGasto,
      destino === "vitalidade" ? pedido * 2 : pedido);
    if (gasto <= 0) return { ok: false, motivo: "Samehada sem chakra armazenado p/ transferir (H1 p. 90–92)." };
    e.chakraArmazenado = num(e.chakraArmazenado) - gasto;
    e.transferenciasHoje = num(e.transferenciasHoje) + 1;
    if (num(c.rodada) > 0) e.ultimaTransferenciaRodada = num(c.rodada);
    return { ok: true, estado: e, chakraGasto: gasto,
      ...(destino === "vitalidade"
        ? { curaVitalidade: Math.floor(gasto / 2) }
        : { chakraRestaurado: gasto }) };
  }
  if (armaId === "samehada" && tecnicaId === "fusaoDoCorpo")
    e.fusao = e.fusao !== true;
  if (armaId === "kubikiribocho" && tecnicaId === "fragilidade") {
    const atual = e.absorcao === undefined ? 50 : num(e.absorcao);
    e.absorcao = Math.max(0, atual - num(c.danoAbsorcao));
    e.quebrada = e.absorcao <= 0;
  }
  if (armaId === "kubikiribocho" && tecnicaId === "absorcaoDeSangue") {
    // Sem estado = absorção cheia (mesmo padrão da Fragilidade).
    e.absorcao = Math.min(50, (e.absorcao === undefined ? 50 : num(e.absorcao)) + 10);
    e.quebrada = e.absorcao < 50 ? e.quebrada === true : false;
  }
  if (armaId === "kusanagi" && tecnicaId === "replicacao") {
    if (e.replicacaoUsada === true)
      return { ok: false, motivo: "Replicação: já usada por este portador (1× por portador, H1 p. 88–89)." };
    e.replicacaoUsada = true;
  }
  if (armaId === "shibuki" && tecnicaId === "espadaExplosiva") {
    const rodada = num(c.rodada);
    if (rodada > 0 && num(e.ultimaExplosaoRodada) > 0
      && rodada - num(e.ultimaExplosaoRodada) < 2)
      return { ok: false, motivo: "Espada Explosiva recarregando: esperar 1 turno inteiro (H1 p. 92)." };
    if (rodada > 0) e.ultimaExplosaoRodada = rodada;
  }
  return { ok: true, estado: e };
}

/** Jinchuuriki H1 p. 22–26: sequência de modos (parcial exige o
 * modo anterior, voltar é livre), Duração Segura 1+nível com dano
 * em Vitalidade = nível/turno (dobro após a segura; Presença só
 * após), Controle Total custa o nível total enquanto ativo.
 * Kurama é forma própria da Kyuubi (p. 50–52): sequência da mesa. */
const ORDEM_MODOS_JIN = ["", "presenca", "manto", "modo", "forma"];
/** Decisão Ricardo 2026-12-24: a Duração Segura conta o turno de
 * ativação — ativar já é o turno 1 (o início seguinte é o 2).
 * Trocar de modo não zera (duração é na cena); desativar zera. */
export function contadorJinchuurikiNaAtivacao(modoNovo, turnosAtuais) {
  if (typeof modoNovo !== "string" || !modoNovo) return 0;
  return Math.max(1, Math.floor(num(turnosAtuais)) || 0);
}
export function planoJinchuurikiH1(ctx = {}) {
  const c = obj(ctx), nivel = Math.max(1, Math.min(10, num(c.nivel) || 1));
  const atual = typeof c.modoAtual === "string" ? c.modoAtual : "";
  const destino = typeof c.modoDestino === "string" ? c.modoDestino : atual;
  const iAtual = ORDEM_MODOS_JIN.indexOf(atual), iDest = ORDEM_MODOS_JIN.indexOf(destino);
  const sequenciaOk = iAtual < 0 || iDest < 0 || iDest <= iAtual || iDest === iAtual + 1;
  const duracaoSegura = 1 + nivel, turnos = num(c.turnosNoModo);
  const controleTotal = c.controleTotal === true;
  const aposSegura = turnos > duracaoSegura;
  // Lote 4 (bug): Forma não sofre dano (só Manto/Modo; Presença só
  // após a segura) — H1 p. 23. Kurama: texto próprio, mesa.
  const danoVitalidadeTurno = controleTotal || !atual
    || atual === "forma" || atual === "kurama" ? 0
    : atual === "presenca" ? (aposSegura ? nivel * 2 : 0)
    : aposSegura ? nivel * 2 : nivel;
  return { nivel, modoAtual: atual, modoDestino: destino, sequenciaOk,
    motivoSequencia: sequenciaOk ? ""
      : `Ativar é ação parcial exigindo o modo anterior (${ORDEM_MODOS_JIN[iDest - 1] || "sem modo"} antes de ${destino}); voltar é livre (H1 p. 22–25).`,
    duracaoSegura, turnosNoModo: turnos, aposDuracaoSegura: aposSegura,
    // Teste de Domínio (H1 p. 23): Vitalidade 0 usando o poder ou
    // estresse forte (mesa); 2 dados sem precisão Dif 9; novo teste
    // no início de cada turno seguinte, +1 Dif, por 3 turnos; 2
    // falhas = perde a consciência (PdM). Passar: regride, poder
    // desativa, exausto o resto do dia.
    testeDominio: { dados: 2, dificuldade: 9, bonusDifPorTurno: 1,
      turnosSeguintes: 3, falhasParaPerder: 2 },
    danoVitalidadeTurno, custoControleTotal: nivel,
    linhas: [
      `Duração Segura ${duracaoSegura} turnos (1+nível ${nivel}); dano em Vitalidade ${nivel}/turno no Manto/Modo, dobro após a segura — inclusive a Presença, que só causa após a segura (também dobrado); Forma não causa; Controle Total isenta (H1 p. 23).`,
      `Controle Total: custo único de ${nivel} de chakra enquanto ativo (nível total); sem pagar técnica com Vitalidade; Kai automático no início do 2º turno sob ilusão (H1 p. 23–24) — aplicação é da mesa.`,
      "Chakra Bijuu: Chakra Expandido grátis e reserva separada (não drenável/selável no corpo; drenar fora causa dano fixo = nível) (H1 p. 26) — reserva é da mesa."] };
}

/** Lote 2 H1 (v3.77.340) — fecháveis sem inventar custo/regra. */
/** Kujaku Myoho mora no H2 p. 15–18 (clã Hoshigakure), não no H1:
 * qualquer efeito custa 1 Ponto de Saúde além do chakra, salvo
 * texto diverso (Cura 2, H2 p. 16–17). Fora da origem: 0. */
export function custoPontosSaudeKujaku(efeitoId, origemId) {
  if (origemId !== "hoshigakure" || efeitoId === "chakraExpandido") return 0;
  return efeitoId === "kujakuMyohoCura" ? 2 : 1;
}
/** Tendō (H1 p. 71): 1 turno de espera por cada 5 de chakra
 * consumidos em técnica do Caminho Deva. Divisão arredonda
 * para cima (LB p. 26): 12 de chakra = 3 turnos. */
export function planoDescansoTendo(custoChakra) {
  return Math.ceil(num(custoChakra) / 5);
}
const BIJUUS_SOLTAS = {
  ichibi: ["Ichibi — Shukaku", 1], nibi: ["Nibi — Matatabi", 2],
  sanbi: ["Sanbi — Isobu", 3], yonbi: ["Yonbi — Son Goku", 4],
  gobi: ["Gobi — Kokuō", 5], rokubi: ["Rokubi — Saiken", 6],
  nanabi: ["Nanabi — Chōmei", 7], hachibi: ["Hachibi — Gyūki", 8],
  kyuubi: ["Kyuubi — Kurama", 9]
};
/** Ficha da Bijuu solta (H1 p. 23): NC 20, atributos pelas regras
 * normais + modificadores de tamanho (valores por Bijuu não
 * constam — mestre distribui), sem perícias (teste usa o nível
 * integral do atributo), sem aptidões, único poder Jinchuuriki
 * 10 usando só a Forma Bijuu permanente e suas técnicas,
 * Vitalidade/Chakra infinitos; só derrota selando. */
export function planoBijuuSolta(bijuuId) {
  const b = BIJUUS_SOLTAS[bijuuId];
  if (!b) return null;
  return { bijuuId, nome: b[0], caudas: b[1], nc: 20,
    nivelJinchuuriki: 10, modo: "forma", tamanho: "Colossal",
    vitalidadeInfinita: true, chakraInfinito: true,
    periciaUsaAtributoIntegral: true, aptidoes: 0,
    linhas: [`${b[0]} solta (H1 p. 23): NC 20; Jinchuuriki 10, só Forma Bijuu permanente e técnicas da forma; Vitalidade e Chakra infinitos; sem perícias (atributo integral) e sem aptidões; só é derrotada selando-a. Atributos: distribuir pelas regras normais + tamanho — valores por Bijuu não constam.`] };
}
