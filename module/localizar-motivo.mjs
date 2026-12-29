/**
 * localizar-motivo.mjs — motivos do executor na superfície (Frente 3 R10)
 * ---------------------------------------------------------------------------
 * O executor (documents/automação) devolve `motivo`/`avisos` prontos
 * em PT e HUD/fichas avisavam o texto cru: em en, os motivos
 * genéricos mais frequentes vazavam em português. Aqui a superfície
 * mapeia esses textos p/ chaves SHINOBI.Loc.MotivoExecutor* (pt
 * idêntico ao de origem, en traduzido); nome/custo interpolados são
 * conteúdo e ficam. Texto sem padrão cai no PT original — fechar o
 * resto é na origem (executor devolver {motivoChave, motivoArgs}).
 */
import { aptidaoPorId, textoPreRequisitos,
  temAptidaoRestritaId, posseClaHijutsu,
  TECNICA_APTIDAO_REQUERIDA } from "./config.mjs";

const PADROES_MOTIVO_EXECUTOR = [
  [/^Sem permissão sobre o ator\.$/, "MotivoExecutorSemPermissaoAtor"],
  [/^Sem chakra \((\d+)\) para usar (.+)\.$/, "MotivoExecutorSemChakraCustoNome", ["custo", "nome"]],
  [/^Sem chakra\.$/, "MotivoExecutorSemChakra"],
  [/^Sem a aptidão\.$/, "MotivoExecutorSemAptidao"],
  [/^Sem a aptidão (.+)\.$/, "MotivoExecutorSemAptidaoNome", ["nome"]],
  [/^Chakra insuficiente — recupere Chakra ou escolha uma ação de custo menor\.$/,
    "MotivoExecutorChakraInsuficienteRecuperar"],
  [/^Chakra insuficiente\.$/, "MotivoExecutorChakraInsuficiente"],
  [/^Aguarde a ação anterior terminar\.$/, "MotivoExecutorAguardeAcaoAnterior"],
  [/^Sem mestre conectado — esta ação gasta\/aplica e precisa da fila do mestre\. Nada foi gasto nem aplicado\.$/,
    "MotivoExecutorFilaMestreSemMestre"],
  [/^A fila do mestre não liberou a vez a tempo — nada foi gasto nem aplicado\. Tente de novo\.$/,
    "MotivoExecutorFilaMestreTimeout"],
  [/^Item pertence a outro ator\.$/, "MotivoExecutorItemOutroAtor"],
  [/^Invocação não vinculada a este invocador\.$/, "MotivoExecutorInvocacaoNaoVinculada"],
  [/^Item sem preço definido \(0 Ryos\)\.$/, "MotivoExecutorItemSemPreco"],
  [/^Empate após 5 re-rolagens — o mestre decide\.$/, "MotivoExecutorEmpateRerrolagens"],
  [/^O Shikigami no Mai não está ativo\.$/, "MotivoExecutorShikigamiInativo"],
  [/^O Ataque Pesado exige o Hachimon Tonkou ativo\.$/, "MotivoExecutorAtaquePesadoHachimon"],
  [/^Não pode usar Clone enquanto estiver sob efeito do Baika no Jutsu \(LB p\. 151–152\)\.$/,
    "MotivoExecutorCloneBaika"],
  [/^Vitalidade insuficiente: (.+) custa (\d+) de Vitalidade\.$/,
    "MotivoExecutorVitalidadeInsuficienteNome", ["nome", "custo"]],
  [/^Pontos Kami insuficientes: (.+) custa (\d+) PK\.$/,
    "MotivoExecutorPontosKamiInsuficientes", ["nome", "custo"]],
  [/^Modo "(.+)" não existe no catálogo\.$/, "MotivoExecutorModoForaCatalogo", ["nome"]],
  [/^Poder "(.+)" fora do catálogo\.$/, "MotivoExecutorPoderForaCatalogo", ["nome"]]
];

export const localizarMotivoExecutor = (motivo) => {
  if (!motivo) return "";
  const texto = String(motivo);
  // R33 — gate H1 do executor: notificacao localizada mantendo
  // fonte/faltas (chat/tooltip podem citar; tile usa sem fonte).
  const gate = /^Pré-requisito não cumprido \((.+)\): falta (.+) — nada foi gasto\.$/
    .exec(texto);
  if (gate) return locMotivo("MotivoExecutorPreRequisitoH1", texto)
    .replace("{fonte}", gate[1])
    .replace("{faltas}", localizarFaltasH1(gate[2]));
  // R37 consolidacao — gate Kamijutsu/Nintaijutsu (F1):
  // notificacao localizada mantendo nome/fonte/falta.
  const gateKami = [
    [/^(.+) so com Shikigami no Mai( nivel 2)? \(aptidao, H1 pp\. 58-60\) — falta a aptidao na ficha, nada foi gasto\.$/,
      "MotivoExecutorGateShikigami", ["nome", "nivel"]],
    [/^(.+) exige Anjo de Papel \(H1 p\. 59\) — falta o efeito escolhido, nada foi gasto\.$/,
      "MotivoExecutorGateAnjoPapel", ["nome"]],
    [/^(.+) exige Fuuinjutsu (\d+) \(H1 p\. 59\) — nada foi gasto\.$/,
      "MotivoExecutorGateFuuinjutsu", ["nome", "n"]],
    [/^Nintaijutsu exige (.+) \(H1 p\. 61\) — nada foi gasto\.$/,
      "MotivoExecutorGateNintaijutsu", ["faltas"]],
    // R38 consolidacao — gate Nintaijutsu/Rinnegan (F1).
    [/^Hell Stab exige Armadura de Raios \(aptidão, H1 p\. 63\) — falta a aptidão na ficha, nada foi gasto\.$/,
      "MotivoExecutorGateHellStab", []],
    [/^Armadura de Raios Nv (\d+) exige (.+) \(H1 pp\. 64–65\) — nada foi gasto\.$/,
      "MotivoExecutorGateArmaduraRaios", ["n", "faltas"]],
    [/^Defesa Ativa só com a Armadura de Raios ativa \(H1 p\. 65\) — ative o modo antes, nada foi gasto\.$/,
      "MotivoExecutorGateDefesaAtivaSemModo", []],
    [/^Defesa Ativa é da Armadura de Raios ativa no Nv (\d+) \(H1 p\. 65\) — use a sub-ação do nível ativo, nada foi gasto\.$/,
      "MotivoExecutorGateDefesaAtivaNivel", ["n"]],
    [/^Arsenal Humano requer Rinne Ninpou (\d+) \(H1 p\. 67\) — o Rinne Ninpou da ficha está no nível (\d+), nada foi gasto\.$/,
      "MotivoExecutorGateArsenalRequer", ["n", "atual"]],
    [/^Arsenal Humano usa o Rinne Ninpou até o nível (\d+) da ficha \(H1 p\. 67\) — nível usado fora disso, nada foi gasto\.$/,
      "MotivoExecutorGateArsenalUsa", ["n"]],
    [/^Alterar natureza exige o poder Rinne Ninpou anotado na ficha \(H1 pp\. 65–67\) — nada foi gasto\.$/,
      "MotivoExecutorGateAlterarNatureza", []],
    [/^(.+) exige (.+) \((H1 pp?\. [^)]+)\) — nada foi gasto\.$/,
      "MotivoExecutorGateCaminho", ["nome", "faltas", "fonte"]],
    // R39 consolidacao — motivos novos da F1 (Defesa Ativa/
    // Karamatsu no fluxo, descanso Tendo, Invocar do
    // Chikushodo, asas/cauda): nome/fonte preservados.
    [/^Defender com Técnica só vale contra o uso de um poder inimigo \(LB p\. 266–267\) — exceções: Defesa Ativa da Armadura de Raios ativa e Karamatsu no Mai \(H1 p\. 65, pp\. 15–16\)\.$/,
      "MotivoExecutorDefenderTecnicaSoPoder", []],
    [/^(.+): Defender com Técnica só vale contra o uso de um poder inimigo \(LB p\. 266–267\) — contra ataque físico, só Defesa Ativa\/Karamatsu \(H1 p\. 65, pp\. 15–16\)\.$/,
      "MotivoExecutorDefenderTecnicaNome", ["nome"]],
    [/^Defesa Ativa só com a Armadura de Raios ativa \(H1 p\. 65\) — ative o modo antes\.$/,
      "MotivoExecutorDefesaAtivaSemModoFluxo", []],
    [/^Tempo de Descanso do Tendō: faltam (\d+) turno\(s\) para voltar a usar técnica do Caminho Deva \(H1 p\. 71\) — nada foi gasto\.$/,
      "MotivoExecutorDescansoTendoNadaGasto", ["n"]],
    [/^Tempo de Descanso do Tendō: faltam (\d+) turno\(s\) para voltar a usar técnica do Caminho Deva \(H1 p\. 71\)\.$/,
      "MotivoExecutorDescansoTendo", ["n"]],
    [/^Invocar criatura do Caminho Animal usa o Kuchiyose grátis de nível igual ao Rinne Ninpou (\d+) \(H1 p\. 69\) — nível usado fora disso, nada foi gasto\.$/,
      "MotivoExecutorInvocarChikushodo", ["n"]],
    [/^Asas do Selo do Céu não bloqueiam ataques originados ou modificados por poderes \(H1 p\. 57\)\.$/,
      "MotivoExecutorAsasBloqueioPoder", []],
    [/^Asas\/cauda só no Juuinka - Ni ativo com selo do Céu\/Terra guardado \(H1 p\. 57\) — nada foi rolado\.$/,
      "MotivoExecutorArmaNaturalJuuinkaSemNi", []],
    [/^(.+) exige Força (\d+) para ser usada \(H1 p\. 57\) — Força efetiva (\d+), nada foi rolado\.$/,
      "MotivoExecutorArmaNaturalJuuinkaForca", ["nome", "n", "atual"]],
    // R41 — liberacao Senninka (executor R40) e Armas
    // Especiais/Cheiro (plano R40): fonte fica na notificacao.
    [/^Liberar o Senninka exige o poder Senninka \(H1 p\. 79–81\)\.$/,
      "MotivoExecutorSenninkaSemPoder", []],
    [/^Senninka: nível liberado deve ser de 1 a (\d+) \(nível do poder, H1 pp\. 80–81\) — nada foi gasto\.$/,
      "MotivoExecutorSenninkaNivelLiberado", ["n"]],
    [/^Segundo Estágio do Senninka exige Nv(\d+)\+ do poder \(H1 p\. 81\) — nada foi gasto\.$/,
      "MotivoExecutorSenninkaSegundoNivel", ["n"]],
    [/^Segundo Estágio só após a liberação completa do Primeiro \(100%, H1 p\. 81\) — nada foi gasto\.$/,
      "MotivoExecutorSenninkaSegundoPrimeiro", []],
    [/^Segundo Estágio inclui 1 bônus original contínuo — escolha qual \(H1 p\. 81\); nada foi gasto\.$/,
      "MotivoExecutorSenninkaSegundoContinuo", []],
    [/^Técnica de arma especial não encontrada\.$/,
      "MotivoExecutorArmaEspecialNaoEncontrada", []],
    [/^(.+): equipe a arma primeiro \((H1 pp?\. [^)]+)\)\.$/,
      "MotivoExecutorArmaEspecialEquipar", ["nome", "fonte"]],
    [/^Transferir Chakra: limite de (\d+)×\/dia atingido \(H1 p\. 90–92\)\.$/,
      "MotivoExecutorTransferirChakraDia", ["n"]],
    [/^Transferir Chakra: somente (\d+)×\/rodada \(H1 p\. 90–92\)\.$/,
      "MotivoExecutorTransferirChakraRodada", ["n"]],
    [/^Samehada sem chakra armazenado p\/ transferir \(H1 p\. 90–92\)\.$/,
      "MotivoExecutorSamehadaSemArmazenado", []],
    [/^(.+): limite de (\d+)×\/dia atingido — 1 dia p\/ recarregar a reserva \(H1 p\. 84–85\)\.$/,
      "MotivoExecutorArmaEspecialLimiteDia", ["nome", "n"]],
    [/^Espadas Gêmeas: sem uso restante de Arma Gigante\/Extensa hoje \(H1 p\. 84–85\)\.$/,
      "MotivoExecutorEspadasGemeasSemUso", []],
    [/^Replicação: já usada por este portador \(1× por portador, H1 p\. 88–89\)\.$/,
      "MotivoExecutorReplicacaoUsada", []],
    [/^Espada Explosiva recarregando: esperar 1 turno inteiro \(H1 p\. 92\)\.$/,
      "MotivoExecutorEspadaExplosivaRecarga", []],
    // R41 consolidacao — aviso novo da F1 (card fora da
    // transacao da arma especial).
    [/^(.+) aplicado, mas o cartão não pôde ser criado — confira antes de clicar de novo\.$/,
      "MotivoExecutorArmaEspecialCard", ["nome"]],
    // R42 — proficiencia da arma especial (executor F1).
    [/^(.+): sem a aptidão Usar Arma específica para esta arma especial, só ataques básicos e bloqueios com −3 — técnicas impossíveis \(H1 p\. 82\)\.$/,
      "MotivoExecutorArmaEspecialProficiencia", ["nome"]],
    // R43 — Regeneracao de Vigor (executor R42): mirar o
    // aliado e pre-requisito, fonte mantida na notificacao.
    [/^Regeneração de Vigor: mire \(T\) o aliado adjacente que vai morder — nada foi gasto \(H2 p\. 13–14\)\.$/,
      "MotivoExecutorRegeneracaoVigorAlvo", []],
    [/^Regeneração de Vigor: falta (.+) \(H2 p\. 13–14\) — nada foi gasto\.$/,
      "MotivoExecutorRegeneracaoVigorPre", ["faltas"]],
    // R44 — concedido Mokuton/Bakuton (executor R20/R43):
    // origem/poderes/fonte preservados na notificacao.
    [/^Concedido pelo (\S+) é só (.+) \((.+)\) — nada foi gasto\.$/,
      "MotivoExecutorConcedidoSo", ["origem", "poderes", "fonte"]],
    [/^(.+) concedidos exigem (\S+) possuído \((.+)\) — nada foi gasto\.$/,
      "MotivoExecutorConcedidoExige", ["poderes", "origem", "fonte"]],
    [/^(.+) concedido \(Nv 1, (.+)\): efeito além do Canhão exige a escolha do nível gravada — materialize o poder e escolha o efeito, ou evolua (.+) separadamente; nada foi gasto\.$/,
      "MotivoExecutorConcedidoEfeito", ["poder", "fonte", "poder2"]],
    // R45 consolidacao — Daikiga (executor F1, H2 pp.29-32) e
    // gate generico requerAptidaoId (Ouro Pegajoso, H2 p.34).
    [/^(.+): aptidão restrita Daikiga não consta entre as escolhidas na ficha \(H2 pp\. 29–32\) — nada foi gasto\.$/,
      "MotivoExecutorDaikigaNaoEscolhida", ["nome"]],
    [/^Ingestão de Chakra exige Espírito (\d+) \(H2 p\. 30\) — nada foi drenado\.$/,
      "MotivoExecutorIngestaoEspirito", ["n"]],
    [/^Ingestão de Chakra: marque a vítima com T \(padrão\/concentração, vítima Indefeso — H2 pp\. 30–31\)\.$/,
      "MotivoExecutorIngestaoMarqueT", []],
    [/^Rakanken: pré-requisitos não atendidos — falta (.+) \(H2 p\. 31\); nada foi gasto\.$/,
      "MotivoExecutorRakankenPreRequisitos", ["faltas"]],
    [/^Rakanken: chakra insuficiente — custa (\d+) \(H2 p\. 31\); nada foi gasto\.$/,
      "MotivoExecutorRakankenChakra", ["n"]],
    [/^Terra Insaciável: marque com T quem está dentro da redoma da Barreira Doton \(concentração tocando a Barreira com as mãos; dreno no início do turno de cada preso — H2 pp\. 31–32\)\.$/,
      "MotivoExecutorTerraMarqueT", []],
    [/^Prisão Indestrutível: já aplicada nesta barreira \(1×\/barreira — H2 p\. 32\); nada foi gasto\.$/,
      "MotivoExecutorPrisaoJaAplicada", []],
    // R46 — motivos Daikiga restantes alcancaveis pelo bloco
    // HUD/ficha (executor R45): fonte fica na notificacao.
    [/^Ingestão de Chakra: informe quanta Vitalidade recuperar \(parcial, (\d+) de chakra armazenado por 1 de Vitalidade — H2 p\. 31\)\.$/,
      "MotivoExecutorIngestaoCurarQuantidade", ["custo"]],
    [/^Ingestão de Chakra: faltam (\d+) de chakra armazenado — recuperar (\d+) de Vitalidade custa (\d+) do armazenado \(saldo (\d+); H2 p\. 31\); nada foi gasto\.$/,
      "MotivoExecutorIngestaoCurarFaltam",
      ["faltam", "qtd", "custo", "saldo"]],
    [/^Ingestão de Chakra: Vitalidade já está no máximo — nada foi gasto \(H2 p\. 31\)\.$/,
      "MotivoExecutorIngestaoVitMaxima", []],
    [/^Ingestão de Chakra: a vítima precisa estar Indefeso \(H2 p\. 30\) — (.+) não está; nada foi drenado\.$/,
      "MotivoExecutorIngestaoNaoIndefeso", ["nome"]],
    [/^Ingestão de Chakra: (.+) está sem chakra drenável neste turno \(H2 pp\. 30–31\)\.$/,
      "MotivoExecutorIngestaoSemChakraAlvo", ["nome"]],
    [/^Ingestão de Força: faltam (\d+) de chakra armazenado — custa (\d+) do armazenado \(saldo (\d+); chakra comum não paga — H2 p\. 31\); nada foi gasto\.$/,
      "MotivoExecutorIngestaoForcaFaltam",
      ["faltam", "custo", "saldo"]],
    [/^Rakanken: chakra insuficiente — custa (\d+) \(metade da Força (\d+), livre\) por \+(\d+) de Força até o fim do 3º turno \(H2 p\. 31\); nada foi gasto\.$/,
      "MotivoExecutorRakankenChakraDetalhe",
      ["custo", "forca", "bonus"]],
    [/^Terra Insaciável: pré-requisitos não atendidos — falta (.+) \(H2 p\. 31\); nada foi gasto\.$/,
      "MotivoExecutorTerraPreRequisitos", ["faltas"]],
    [/^Prisão Indestrutível: só a partir da rodada seguinte à Barreira Doton Nv (\d+) que enjaula — declare a rodada seguinte p\/ renovar a dureza \(parcial, 1×\/turno, 1×\/barreira; H2 pp\. 31–32\); nada foi gasto\.$/,
      "MotivoExecutorPrisaoRodadaSeguinte", ["nivel"]],
    [/^Prisão Indestrutível: chakra insuficiente — renovar a dureza paga de novo o custo da Barreira Nv (\d+) \((\d+) de chakra; H2 pp\. 31–32\); nada foi gasto\.$/,
      "MotivoExecutorPrisaoChakra", ["nivel", "custo"]],
    [/^(.+): pré-requisitos não atendidos — falta (.+) \(H2 p\. 32\); nada foi gasto\.$/,
      "MotivoExecutorDaikigaDotonPre", ["nome", "faltas"]],
    [/^(.+): sem uso ativo Daikiga aqui \(H2 pp\. 29–32\)\.$/,
      "MotivoExecutorDaikigaSemUso", ["nome"]],
    // R47 — Perito visual do Olho de Aranha (executor
    // R46, H2 p.34): fonte fica na notificacao.
    [/^Olho de Aranha não está ativo: ativar\/manter é ação parcial e consome 1 de chakra \(H2 p\. 34\) — nada foi gasto\.$/,
      "MotivoExecutorOlhoInativo", []],
    [/^Chakra insuficiente: Perito visual do Olho de Aranha custa (\d+) de chakra por teste \(H2 p\. 34\) — nada foi gasto\.$/,
      "MotivoExecutorOlhoSemChakra", ["custo"]],
    [/^Olho de Aranha: Perito visual vale só em teste envolvendo Percepção \(H2 p\. 34\) — nada foi gasto\.$/,
      "MotivoExecutorOlhoSoPercepcao", []],
    [/^Olho de Aranha: Perito visual vale só em teste envolvendo Percepção — (.+) não é perícia de Percepção \(H2 p\. 34\); nada foi gasto\.$/,
      "MotivoExecutorOlhoSoPercepcaoPericia", ["nome"]],
    [/^(.+) só com a aptidão requerida \((.+)\) na ficha — falta a aptidão, nada foi gasto\.$/,
      "MotivoExecutorGateAptidaoRequeridaUso", ["nome", "requerida"]]
  ];
  for (const [padrao, nome, campos] of gateKami) {
    const m = padrao.exec(texto);
    if (!m) continue;
    return campos.reduce((saida, campo, i) =>
      saida.replace(`{${campo}}`, campo === "nivel" && m[i + 1]
        ? locMotivo("MotivoExecutorNivel2", m[i + 1])
        : campo === "faltas" ? localizarExigenciaGate(m[i + 1])
        : m[i + 1] ?? ""),
      locMotivo(nome, texto));
  }
  // R37 — vertente Jiton (executor R36): notificacao
  // localizada mantendo a fonte (chat/tooltip podem citar;
  // o tile usa motivoVertenteJitonTexto, sem pagina).
  const vertente = /^Este efeito é só da vertente (\S+) do Jiton II \((.+)\) e a ficha prova a vertente oposta — uso recusado, nada foi gasto\.$/
    .exec(texto);
  if (vertente) return locMotivo("MotivoExecutorVertenteJiton", texto)
    .replace("{vertente}", vertente[1])
    .replace("{fonte}", vertente[2]);
  // R38 — selo Ceu/Terra do Juuinka (executor R37): a
  // notificacao do seletor vazava PT cru em en; fonte fica
  // (notificacao pode citar; tile/secao usam sem pagina).
  const seloTravado = /^Juuinka: o Selo do (Ceu|Terra) e o tipo do selo recebido e nao troca \(H1 p\. 57\) — so o mestre corrige se a ficha foi montada errada\.$/
    .exec(texto);
  if (seloTravado)
    return locMotivo("MotivoExecutorJuuinkaSeloTravado", texto)
      .replace("{selo}", seloTravado[1] === "Ceu"
        ? locMotivo("JuuinkaSeloCeu", "Selo do Céu")
          .replace(/^Selo do | Seal$/g, "")
        : locMotivo("JuuinkaSeloTerra", "Selo da Terra")
          .replace(/^Selo da | Seal$/g, ""));
  const seloSimples = [
    [/^Juuinka: o selo especial e do Ceu ou da Terra \(H1 p\. 57\) — escolha um dos dois\.$/,
      "MotivoExecutorJuuinkaSeloInvalido"],
    [/^Juuinka: sem Juuinka - Ichi\/Ni na ficha nao ha selo p\/ guardar \(H1 pp\. 54-57\)\.$/,
      "MotivoExecutorJuuinkaSeloSemJuuinka"],
    [/^Juuinka: o selo nao foi gravado — tente de novo\.$/,
      "MotivoExecutorJuuinkaSeloNaoGravado"],
    [/^Juuinka: o selo nao gravou — confira com o mestre \(H1 p\. 57\)\.$/,
      "MotivoExecutorJuuinkaSeloNaoGravou"]
  ].find(([padrao]) => padrao.test(texto));
  if (seloSimples) return locMotivo(seloSimples[1], texto);
  for (const [padrao, nome, campos] of PADROES_MOTIVO_EXECUTOR) {
    const m = padrao.exec(texto);
    if (!m) continue;
    const chave = `SHINOBI.Loc.${nome}`;
    const traduzido = globalThis.game?.i18n?.localize?.(chave);
    if (!traduzido || traduzido === chave) return texto;
    return (campos ?? []).reduce(
      (saida, campo, i) => saida.replace(`{${campo}}`, m[i + 1] ?? ""), traduzido);
  }
  return texto;
};

/** R33 — Estado visivel do gate H1 (ficha/HUD/item): a decisao
 * e do executor (actor._motivoPreRequisitoH1 relido da ficha;
 * _concedidoH1Vale p/ concedidos da Lamina da Lua, H1 p.18) —
 * a superficie so localiza o texto, sem copiar regra/numero:
 * faltas e pre-requisito de compra vem do motivo/catalogo.
 * "" = sem trava conhecida (tile normal). Congelamento: o
 * executor nao expoe motivo/booleano (limiar vive so em
 * _passivasFluxo, documents) — texto condicional honesto em
 * vez de prometer passiva ativa; gancho p/ F1 no relatorio. */
const locMotivo = (nome, reserva) => {
  const chave = `SHINOBI.Loc.${nome}`;
  const v = globalThis.game?.i18n?.localize?.(chave);
  return v && v !== chave ? v : reserva;
};
const FRAGMENTOS_FALTA_H1 = [
  [/^Vigor (\d+)$/, "PreReqH1Vigor"],
  [/^Agilidade (\d+)$/, "PreReqH1Agilidade"],
  [/^Acrobacia (\d+)$/, "PreReqH1Acrobacia"],
  [/^Força ou Destreza (\d+)$/, "PreReqH1ForcaOuDestreza"],
  [/^Destreza (\d+)$/, "PreReqH1Destreza"]
];
const localizarFaltasH1 = (faltas) => String(faltas)
  .split("; ").map((falta) => {
    for (const [padrao, nome] of FRAGMENTOS_FALTA_H1) {
      const m = padrao.exec(falta);
      if (m) return locMotivo(nome, falta).replace("{n}", m[1]);
    }
    // Nome de aptidao/efeito e conteudo (fica, como no tile);
    // so o generico (aptidao)/(efeito) e o Nv localizam.
    return falta
      .replace(/ \(aptidão\)$/, ` (${locMotivo("Aptidao", "Aptidão").toLowerCase()})`)
      .replace(/ \(efeito\)$/, ` (${locMotivo("PreReqH1Efeito", "efeito")})`)
      .replace(/ Nv (\d+)/, (_, n) =>
        ` ${globalThis.game?.i18n?.localize?.("SHINOBI.Hud.NivelUsadoCurto") || "Nv"} ${n}`);
  }).join("; ");

/** R38 — Fragmentos genericos da exigencia do gate de
 * compra Kamijutsu/Nintaijutsu/Rinnegan (helper puro devolve
 * "Forca 2; Velocista"): atributo/nivel localizam, nome de
 * tecnica/aptidao/pericia e conteudo e fica (idem faltas H1). */
export const localizarExigenciaGate = (exigencia) =>
  String(exigencia ?? "").split("; ").map((parte) => parte
    // R43 — faltas da Regeneracao vem "Vigor 1, Espirito 3".
    .replace(/^Vigor (\d+), Espírito (\d+)$/, (_, v, e) =>
      `${locMotivo("PreReqH1Vigor", `Vigor ${v}`).replace("{n}", v)}, `
      + locMotivo("PreReqGateEspirito", `Espírito ${e}`)
        .replace("{n}", e))
    .replace(/^Vigor (\d+)$/, (_, n) =>
      locMotivo("PreReqH1Vigor", parte).replace("{n}", n))
    .replace(/^Arte ou Espírito (\d+)$/, (_, n) =>
      locMotivo("PreReqGateArteOuEspirito", parte).replace("{n}", n))
    .replace(/^Força (\d+)$/, (_, n) =>
      locMotivo("PreReqGateForca", parte).replace("{n}", n))
    .replace(/^Espírito (\d+)$/, (_, n) =>
      locMotivo("PreReqGateEspirito", parte).replace("{n}", n))
    .replace(/^Ocultismo (\d+)$/, (_, n) =>
      locMotivo("PreReqGateOcultismo", parte).replace("{n}", n))
    .replace(/^Mecanismos (\d+)$/, (_, n) =>
      locMotivo("PreReqGateMecanismos", parte).replace("{n}", n))
    .replace(/^Concentração (\d+)$/, (_, n) =>
      locMotivo("PreReqGateConcentracao", parte).replace("{n}", n))
    .replace(/ nível (\d+)$/, (_, n) =>
      ` ${locMotivo("PreReqGateNivel", `nível ${n}`)
        .replace("{n}", n)}`)
    // R46 — faltas Daikiga vem separadas por virgula
    // ("Forca 4, Ingestao de Chakra, Lutador"): fragmento a
    // fragmento, sem vazar PT em en.
    .split(", ").map((frag) => frag
      .replace(/^Força (\d+)$/, (_, n) =>
        locMotivo("PreReqGateForca", frag).replace("{n}", n))
      .replace(/^Doton Nv (\d+)$/, (_, n) =>
        locMotivo("ExigenciaDotonNivel", frag).replace("{n}", n))
      .replace(/^Ingestão de Chakra$/, () =>
        locMotivo("ExigenciaIngestaoChakra", frag))
      .replace(/^Lutador$/, () =>
        locMotivo("ExigenciaLutador", frag))
      .replace(/^Terra Insaciável$/, () =>
        locMotivo("ExigenciaTerraInsaciavel", frag))
      .replace(/^Lutar às Cegas ou habilidade de sensor$/, () =>
        locMotivo("ExigenciaLutarAsCegasSensor", frag))
      .replace(/^efeito Tremor de Doton$/, () =>
        locMotivo("ExigenciaTremorDoton", frag)))
      .join(", ")).join("; ");

export const estadoGateH1 = (actor, efeitoId) => {
  if (!actor || !efeitoId) return "";
  const motivo = typeof actor._motivoPreRequisitoH1 === "function"
    ? actor._motivoPreRequisitoH1(efeitoId) : null;
  if (motivo) {
    const m = /: falta (.+) — nada foi gasto\.$/.exec(String(motivo));
    return locMotivo("PreReqH1Estado", String(motivo))
      .replace("{faltas}", localizarFaltasH1(m?.[1] ?? motivo));
  }
  if (efeitoId === "laminaDaLua"
    && typeof actor._concedidoH1Vale === "function"
    && actor.temTalentoId?.("laminaDaLua")) {
    const inativos = ["acuidade", "dominioDoRaio"]
      .filter((id) => !actor.temAptidao?.(id)
        && !actor._concedidoH1Vale(id))
      .map((id) => {
        const det = aptidaoPorId(id);
        return locMotivo("ConcedidoH1Inativo", "")
          .replace("{nome}", det?.nome ?? id)
          .replace("{req}", localizarFaltasH1(
            textoPreRequisitos(det?.preRequisitos) || ""));
      }).filter(Boolean);
    return inativos.join("; ");
  }
  return "";
};

/** R33 — So o gate de uso bloqueia botao; Congelamento
 * (passiva, H1 p.19) e concedido inativo sao estado, nao
 * trava — o motivo nomeia a falta sem desabilitar. */
export const gateH1Bloqueia = (actor, efeitoId) =>
  efeitoId !== "congelamento"
  && typeof actor?._motivoPreRequisitoH1 === "function"
  && !!actor._motivoPreRequisitoH1(efeitoId);

/** R37 — Gate `requerAptidaoId` na superfície (extras do
 * Shikigami/Kamijutsu H1 pp.58/60 e técnicas ligadas a
 * aptidão): espelha a decisão de efeitoClaHijutsuVisivel
 * (config) — posse por temAptidaoRestritaId sobre
 * posseClaHijutsu, legado não bloqueia — sem copiar regra:
 * quem decide é o mesmo helper do catálogo. Antes, efeito
 * escolhido com o gate fechado sumia da ficha/HUD sem
 * motivo; agora a superfície o mostra desabilitado com
 * este texto (nome da aptidão vem do catálogo da origem,
 * passado por quem chama; reserva é o id). */
export const estadoGateAptidaoRequerida = (actor, efeito,
    nomeRequerida = "") => {
  const livre = { bloqueia: false, texto: "", requeridaId: "" };
  if (!actor || !efeito || (efeito.acao ?? "") === "Aptidão")
    return livre;
  const requeridaId = String(efeito.requerAptidaoId ?? "").trim()
    || (Object.hasOwn(TECNICA_APTIDAO_REQUERIDA, efeito.id ?? "")
      ? TECNICA_APTIDAO_REQUERIDA[efeito.id] : "");
  if (!requeridaId) return livre;
  const nome = String(nomeRequerida ?? "").trim()
    || aptidaoPorId(requeridaId)?.nome || requeridaId;
  if (temAptidaoRestritaId(requeridaId,
      { ...posseClaHijutsu(actor), nome })) return livre;
  return { bloqueia: true, requeridaId,
    texto: locMotivo("GateAptidaoRequerida",
      "requer {nome} — sem essa aptidão, o efeito não usa")
      .replace("{nome}", nome) };
};

/** R37 — Vertente do Jiton II no tile (H1 p.53; H2
 * pp.65/67): a decisão é do executor
 * (actor._motivoVertenteJiton, R36 — só recusa com prova
 * da vertente oposta); a superfície só localiza e tira a
 * página/fonte da UI do jogador. "" = sem trava provada
 * (vertente não guardada segue nota honesta no item). */
export const motivoVertenteJitonTexto = (actor, container,
    efeitoId) => {
  if (typeof actor?._motivoVertenteJiton !== "function") return "";
  const motivo = actor._motivoVertenteJiton(container, efeitoId);
  if (!motivo) return "";
  const vertente = /vertente (\S+) do Jiton/.exec(String(motivo))?.[1]
    ?? "";
  return vertente
    ? locMotivo("GateVertenteJiton",
        "só na vertente {vertente} do Jiton II — a ficha prova a vertente oposta")
        .replace("{vertente}", vertente)
    : locMotivo("GateVertenteJiton",
        "só na vertente {vertente} do Jiton II — a ficha prova a vertente oposta")
        .replace("{vertente} ", "");
};

/** R34 — Uso concedido pela Tsubaki no Mai (H1 p.16) no HUD:
 * espelha o executor (usarAptidaoCombate, documents R32) sem
 * copiar regra/numero — comprada vale sempre; concedida so
 * com os pre-requisitos da danca (decisao de
 * _motivoPreRequisitoH1); danca travada mostra o botao
 * bloqueado com o motivo nomeado, nunca promete o uso. */
export const estadoUsoTsubaki = (actor, aptidaoId) => {
  const naoMostra = { mostra: false, bloqueado: false,
    concedido: false, motivo: "" };
  if (!actor || !["retiradaRapida", "trespassar"].includes(aptidaoId))
    return naoMostra;
  if (actor.temAptidao?.(aptidaoId))
    return { mostra: true, bloqueado: false,
      concedido: false, motivo: "" };
  if (!actor.temTalentoId?.("tsubakiNoMai")) return naoMostra;
  const bloqueado = gateH1Bloqueia(actor, "tsubakiNoMai");
  return { mostra: true, bloqueado, concedido: true,
    motivo: bloqueado ? estadoGateH1(actor, "tsubakiNoMai") : "" };
};

/** R35 — Estado visivel das exclusivas Bijuu (H1 pp.30-52)
 * no HUD: custo/modo lidos do plano planoBijuuExclusivasH1
 * (automacao.mjs, passado pelo HUD — numero nao copiado
 * aqui); espelha os gates do executor (documents):
 * Sangoshou so Modo, Vulcao/Tsunoori/Corrosao/Tornado so
 * Forma, Modo Kurama so com Presenca, Aceleracao/Forca-
 * Vapor com a Restricao de Uso do Gobi (H1 p.42, sem
 * Manto/Modo/Forma). Sem entrada no plano: nao cunha
 * custo nem trava (custo nao consta segue do catalogo). */
const CHAVE_MODO_JIN = { presenca: "JinModoPresenca",
  manto: "JinModoManto", modo: "JinModoModo",
  forma: "JinModoForma", kurama: "JinModoKurama" };
export const nomeModoJinH1 = (modo) =>
  locMotivo(CHAVE_MODO_JIN[modo] ?? "", modo ?? "");
export const estadoExclusivoJinH1 = (plano, efeitoId, modoAtual) => {
  const p = plano && typeof plano === "object" ? plano : {};
  const modo = typeof modoAtual === "string" ? modoAtual : "";
  const entrada = {
    aceleracaoVapor: { custo: p.gobiFutton?.aceleracaoVapor?.custoChakra,
      restricao: p.gobiFutton?.restricaoUso === true },
    forcaVapor: { custo: p.gobiFutton?.forcaVapor?.custoChakra,
      restricao: p.gobiFutton?.restricaoUso === true },
    bolhaFlutuante: { custo: p.rokubi?.bolhaFlutuante?.custoChakra },
    corrosaoLesma: { modos: p.rokubi?.corrosao?.formaExigida
      ? ["forma"] : [] },
    tornadoPolvo: { modos: p.hachibi?.tornado?.formaExigida
      ? ["forma"] : [] },
    sangoshou: { modos: p.sangoshou?.modoExigido
      ? [p.sangoshou.modoExigido] : [] },
    vulcao: { modos: p.vulcao?.formaExigida ? ["forma"] : [] },
    tsunoori: { custo: p.tsunoori?.custoChakra,
      modos: p.tsunoori?.formaExigida ? ["forma"] : [] },
    modoKurama: { custo: p.kyuubi?.modoKurama?.custoChakra,
      modos: ["presenca"] }
  }[efeitoId] ?? {};
  const modosExigidos = entrada.modos ?? [];
  const restricaoUso = entrada.restricao === true;
  const bloqueadoModo = restricaoUso
    ? ["manto", "modo", "forma"].includes(modo)
    : modosExigidos.length > 0 && !modosExigidos.includes(modo);
  const motivo = !bloqueadoModo ? ""
    : restricaoUso
      ? locMotivo("JinRestricaoUsoGobi",
        "Restrição de Uso: só a Ebulição combina com Manto/Modo/Forma Bijuu — desative o modo para usar.")
      : locMotivo("JinExigeModo", "exige {modos}")
        .replace("{modos}", modosExigidos.map(nomeModoJinH1).join(" / "));
  return { custoPlano: Number.isFinite(entrada.custo)
      ? entrada.custo : null,
    modosExigidos, restricaoUso, bloqueadoModo, motivo };
};
