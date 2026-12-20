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
 *
 * v1.1.0 — Aptidões de Combate (LB p. 56–83; GAS p. 23–30):
 * - Bônus de aptidão aplicados nas rolagens (só os sem ambiguidade):
 *   Acuidade (CC = base + Des), Reflexos (+1 ESQ), Intuição (+1 LM),
 *   Diligente (+3 Iniciativa), Especialista (+1 CC/CD na categoria),
 *   Maestria (+1 CC/CD no poder/técnica), Punho de Ferro (dano de arma
 *   desarmado) e Esquiva de Risco (nova reação defensiva, GAS).
 * - Pré-requisitos validados como AVISO (nunca bloqueio), igual à
 *   regra clã-ou-hijutsu. Custo: 3 aptidões gratuitas; demais, 2 PP.
 * - O resto (Combate Defensivo declarado, Dano Extra por categoria,
 *   Atirador por tipo de arma, etc.) é informação na ficha/HUD — o
 *   jogador aplica na hora, porque depende da arma/situação.
 *
 * v1.2.0 — Armas de Fogo (GAS p. 56–58) e Saika Ikki (GAS p. 13–15):
 * - Disparo: teste de CD vs. Dif 9 + ESQ do alvo; Dano Final = base ×
 *   grau; a arma precisa estar carregada (recarga = ação de movimento
 *   + 1 munição) e o disparo a deixa descarregada.
 * - Falha de Pólvora: falha crítica (2–3) no CD, arma alvejada com
 *   grau ≥ 2, Bloqueio com a arma, ou falha na Recarga Rápida — a arma
 *   fica Danificada (−1 em CD); outra falha a destrói (o item não é
 *   apagado sozinho — o jogador remove da ficha).
 * - Recarga Rápida de Pólvora (Saque Rápido + Usar Pólvora): ação
 *   livre, até 2×/rodada, teste de Prestidigitação vs. Manuseio;
 *   falha recarrega mesmo assim, com Falha de Pólvora. Simular 1 Dado
 *   (LB p. 251) só com Recarga Precisa.
 * - Reparo: teste de Mecanismo vs. Manuseio, com Usar Pólvora e uma
 *   cena de trabalho; falha crítica destrói a arma.
 * - Saika Ikki (7 aptidões restritas): entram no catálogo como
 *   `restrita: true`, validadas como aviso; Alcance Estendido (+10 m),
 *   Armamento Pesado (+1 dano na arma modificada), Mira Vital (+0,5
 *   grau), Gun Fu (Bloqueio com CD) e Recarga Precisa (Simular 1 Dado).
 *
 * v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70;
 * LB p. 130, 134–135):
 * - Uso: Boleadeira e Rede são ataques à distância (CD; Rede com −2)
 *   contra Dif 9 + ESQ do alvo — acertando, o alvo fica Caído
 *   (Boleadeira) ou Impedido (Rede). Bombas, Estrepes e Tarja não
 *   rolam ataque: o uso consome a quantidade do livro e posta o
 *   efeito no chat, com a Dif que os alvos devem testar.
 * - Arremessador de Utilitários (GAS p. 23–30): alcance vira
 *   5 m + 1×Des nas ferramentas com alcance > 1 m.
 * - Utilitarista Rápido (GAS p. 23–30): ação de ferramenta que custe
 *   ação padrão vira ação de movimento; usar o benefício impede o
 *   Dragão de Fogo (LB p. 102) — o HUD marca o uso na rodada.
 * - Arremessador Eficiente (GAS p. 23–30): mínimo de projéteis para
 *   dano cai para 1 (ex.: senbon, que precisa de 3 — LB p. 137).
 * - Tarja Explosiva (LB p. 134–135): dano 4 (só aumenta a partir da
 *   5ª tarja); diâmetro 5 m + 1 m por tarja adicional; escape com
 *   teste de Agi/Prontidão Dif 7 + Int (+1 por tarja adicional).
 *
 * v1.4.0 — Manobras Avaliar/Auxiliar + Criar Arma/Kousen (GAS p. 86;
 *   GAS p. 23–30, 32–33, 57–58; LB p. 37, 95–96, 132, 267–268):
 * - Avaliar: teste de Percepção ou Inteligência Dif 18 (GAS p. 86);
 *   sucesso: o mestre informa o nível de poder do alvo quando o turno
 *   dele terminar (ou na hora, com Avaliador do Perigo + ação padrão);
 *   distração antes do alvo agir pede teste de Concentração (a Dif
 *   não consta no livro — o mestre decide). Avaliador do Perigo:
 *   ação de movimento, +2 de precisão, Perito (+2) e Perícia Inata
 *   (refazer 1×, sem falha crítica) em Concentração.
 * - Auxiliar Aliado (Ajudar Aliado, GAS p. 86–87; LB p. 267): teste
 *   de LM ou Esquiva (2d8 + Esquiva, não a Reação de Esquiva); sem
 *   Dif no livro — o mestre compara/decide. Com Auxiliador
 *   Especialista: ação de movimento. Prestar Ajuda (LB p. 37): o
 *   ajudante faz o mesmo teste do líder contra a mesma Dif −2 (−5 com
 *   Auxiliador Especialista); sucesso dá +1 ao líder, +1 a cada 4
 *   pontos acima da Dif.
 * - Desarme à Distância e Flechada no Joelho (GAS p. 32–33): ataques
 *   de CD contra Dif 9 + ESQ; sem dano (salvo Disparos Sujos: dano em
 *   grau 1; Nível 2: dano normal com −1 no grau, mínimo 1). Desarmar
 *   derruba o item a 3 m + 1 m por 4 de diferença (LB p. 268);
 *   Flechada deixa o alvo Caído. As manobras vêm com Disparos Sujos
 *   (GAS p. 13–15) — ou com o talento avulso, criado à mão na ficha.
 * - Amarrar e Puxar Projétil (Kousen, LB p. 132): Amarrar só contra
 *   alvo desprevenido/indefeso (ou fintado, com Des 12) — sem teste,
 *   o alvo não pode se defender; fica Impedido; escapar é ação padrão
 *   sem teste, ou ação de movimento + Força/Escapar Dif 17. Puxar
 *   Projétil: após errar um arremesso com kousen, segundo ataque de
 *   CD −2 na mesma ação. Com Fuuma Shuriken Kousen, cada manobra usa
 *   uma única Fuuma Shuriken.
 * - Criar Arma (efeito Nv 2 de Ninpou/Doton/Suiton, LB p. 95–96):
 *   ação Parcial, custo 1 de chakra, sem selos; cria arma simples ou
 *   marcial leve/longa/mediana/arremesso (exceto Kage Fushä, Lâmina
 *   Reta, Leque Gigante), com o dano da versão comum (Tabela p. 137
 *   — não está na base: o dano é preenchido manualmente). Nv 6: armas
 *   pesadas e para tamanho acima de médio; armas de fogo só com Nv 6
 *   + Usar Pólvora (GAS p. 57–58). Fuuma Shuriken só com a aptidão
 *   Fuuma Shuriken Criadas (GAS p. 23–30; +1 de chakra para kousens
 *   já preparadas, com Usar Arma: Kousen e Fuuma Shuriken Kousen).
 * v2.1.0 — Completar o Jinchuuriki (H1 p. 29–52):
 * - Tabelas de benefícios por nível das 9 Bijuu e nível do Controle
 *   Total de cada uma (Ichibi 5; Nibi 5; Sanbi 5; Yonbi 5; Gobi 6;
 *   Rokubi 6; Nanabi 7; Hachibi 8; Kyuubi 10). A Bijuu é escolhida no
 *   item Jinchuuriki (campo `bijuu`); a ficha mostra a tabela com os
 *   benefícios desbloqueados e o HUD oferece as técnicas e efeitos
 *   exclusivos em combate. Efeitos exclusivos que já existem na
 *   v2.0.0 (Nekozume, Sangoshō, Espelho d'Água, Manto de Lava,
 *   Vulcão, Ebulição, Aceleração/Força-Vapor, Bolhas) são reusados —
 *   o nível do Jinchuuriki vira o nível do poder.
 * - Técnicas gerais (H1 p. 26–29): Onda de Chakra (Nv 3; dano base
 *   2× nível; Vigor Dif 7 + 2× nível), Braço de Chakra (Nv 4; alcance
 *   10 m + 4 m/nível; dureza 3× nível; precisão do teste 2× nível),
 *   Disparo de Chakra (Nv 5; dano base 2× nível; alcance Longo
 *   15 m + 6 m/nível), Bijuudama (Nv 7; dano base 3× nível; custo
 *   1/2 do dano, arredonda para cima; Agi Dif 9 + 2× nível após
 *   Esquiva/Antecipar).
 * - Controle Total: sem dano na Vitalidade em nenhum modo; custo de
 *   chakra igual ao nível total do poder, pago uma única vez (o
 *   `usar()` não debita o custoVitalidade do item com CT; com Cura
 *   da Raposa e sem CT, o custoVitalidade é reduzido à metade —
 *   H1 p. 23 e p. 51). Pré-requisitos e modos como AVISO, nunca
 *   bloqueio. Decisões BJ11–BJ14 em DECISOES-AUTOMACAO.md.
 * ---------------------------------------------------------------------------
 */

import { lerEstadoCombate, gravarEstadoCombate, resetarRodadaEstado, resetarCenaEstado, chaveTurno, clienteExecutaTurno } from "./hud/estado-combate.mjs";
import { INITIATIVE_FORMULA, PERICIAS, ATRIBUTOS, escolhaAptidaoGenerica, peritoBonusPorPericia, resistenciaMaiorAtributos, avisosAptidoesGenericas, ATRIBUTOS_SOCIAIS, JUTSUS_BASICOS, APTIDOES_COMBATE, APTIDOES_SAIKA_IKKI, ARMAS_DE_FOGO, FERRAMENTAS_UTILITARIAS, ESPECIES_KUCHIYOSE, especiePorId, ncMaximoKuchiyose, custoChakraKuchiyose, usosPorCenaKuchiyose, quantidadeMaximaKuchiyose, pontosPoderInvocacao, vitalidadeMaximaInvocacao, danoCorpoACorpoInvocacao, penalidadeCapangaKuchiyose, validarKuchiyose, validarTamanhoInvocacao, aptidaoPorId, aptidaoPorNome, detalheAptidaoItem, idAptidaoItem, idAptidaoParaMigracao, aptidaoIdConhecido, efeitoRestritoPorNome, nivelEfetivoAptidao, temAptidaoId, temTalentoId as temTalentoIdItens, custoAptidoesPPDeItens, resolverEscolhaAptidao, escolhaParaMigracao, valoresEscolhaAptidao, avisosEscolhasAptidoes, bonusCatalogoAptidao, aptidaoSaikaPorId, armaFogoPorId, armaFogoDoItem, ferramentaPorId, ferramentaDoItem, manobraPorId, manobraPorNome, acaoAvaliar, acaoAuxiliarAliado, difPrestarAjuda, bonusPrestarAjuda, distanciaDesarme, danoManobraDistancia, criarArmaValidar, alcanceArmaFogo, danoArmaFogo, miraVitalDanoFinal, falhaPolvoraDestroi, alcanceFerramenta, acaoFerramenta, minimoProjeteis, danoTarjaExplosiva, diametroTarjaExplosiva, bonusDifTarjaExplosiva, difEscapeTarjaExplosiva, checarPreRequisito, textoPreRequisito, preRequisitoGuerreiro, deslocamentoVelocista, punhoDeFerroDanoArma, danoExtraBonus, danoExtraParaAtaque, dividirDanoBaseAtaqueMultiplo, MODOS_MANOBRA, MODOS_MANOBRA_DETALHES, modoManobraPorId, ataquesOportunos, bonusAtirador, bonusBloqueioAmbidestro, ehArmaDupla, bonusCorpoEsguio, bonusMiraApurada, acaoFintar, duracaoSeguraJinchuuriki, espacosCoracaoJiongu, TABELAS_BIJUU, bijuuPorId, beneficiosBijuuAteNivel, temControleTotal as temControleTotalBijuu, modoBijuuNivelMinimo, danoBaseOndaChakra, difEmpurrarOndaChakra, areaOndaChakra, alcanceBracoChakra, durezaBracoChakra, danoBaseDisparoChakra, alcanceDisparoChakra, danoBaseBijuudama, custoBijuudama, difAgiBijuudama, durezaArmaduraAreia, difPoDePrata, durezaRedeDeFios, durezaCasuloFios, danoCorrosaoLesma, difTsunoori, bonusForcaMantoBijuu, danoArmaPotenciaBesta, danoArmaJuuken, bonusPotenciaBestaMaior, limitePoderPericia, pontosPorNC, pontosSociaisPorNC, pontosEvolucao, ryosIniciaisPorNC, validarBasesCombate, validarAtributoMinimo, patentePorNC, dispositivoKugutsuPorId, aptidaoKugutsuPorId, aptidaoKugutsuPorNome, MARIONETES_EXEMPLO, marioneteExemploPorId, absorcaoMarionete, danoBaseMarionete, bonusDanoDispositivoKurohigi, maxMarionetesControladas, maxMarionetesAgirPorRodada, tamanhoMaximoMarionete, validarDispositivosMarionete, validarKugutsu, custoAkahigi, danoAkahigi, APTIDOES_BANIDAS_OPCIONAL, pontosSociaisYinYang, ACOES_SOCIAIS_YIN_YANG, acaoSocialYinYangPorId, valorAcaoSocialYinYang, efeitoCriticoEspecializado, resultadoFurtividadeGrupo, recuperacaoAceleradaValores, OPCOES_RECUPERACAO_ACELERADA, ATIVACOES_APTIDOES_NAO_RESTRITAS, ATIVACOES_RESTRITAS, RECURSOS_EXTRAS_CONFIG, ativacoesDaTabela, recursosEspeciaisAutomaticos, ppPorNCValido, opcaoMundo, PODERES_BIJUU, GENIALIDADE_APTIDOES, GENIALIDADE_ESPECIAIS, poderBijuuPorId, poderBijuuPorNome, poderBijuuDoItem, limiteAptidoesEspeciaisBijuu, danoArmaNekozume, danoBaseEbulicao, difEbulicao, nivelMinimoEbulicao, bonusForcaVapor, custoForcaVapor, bonusAgiAceleracaoVapor, difEscapeSangoshou, durezaCorais, absorcaoCorais, custoEspelhoAgua, alcanceYouton, tamanhoYouton, deslocamentoBolhaFlutuante, durezaBolhaFlutuante, validarPoderBijuu, ELEMENTOS_BASICOS, VANTAGEM_ELEMENTAL, normalizarElemento, nomeElemento, confrontoElemental, confrontoElementalComExcecao, excecaoConfrontoElemental, excecaoConfrontoPorNome, elementoDoPoderBijuu, valorComConfrontoElemental, NOMES_12_SELOS, SELOS_MAO_REGRA_GERAL, difCombateProximo, difSelosRapidos, podeFazerSelos, APTIDOES_SELOS_SAMURAI, aptidaoSelosSamuraiPorId, APTIDOES_SAMURAI, aptidaoSamuraiPorId, aptidaoSamuraiPorNome, alcanceCorteChakra, custoCorteChakra, danoBaseCorteRapido, danoBaseCorteChakra, danoFinalMeioGrau, ARMADURA_BATALHA_SAMURAI, ajusteManobraEspecial, difFintar, limiteAtrasarIniciativa, distanciaEmpurrar, danoBaseLancarProjetil, penalidadePosturaDefensiva, bonusPosturaEsquiva, bonusPosturaAntecipar, validarAnularTecnica, danoSuperarTecnica, PODERES_COMUNS, poderComumPorId, efeitoComumPorId, efeitoEmArea, rankPorNivel, bonusDanoElemento, danoBaseEfeitoComum, danoFixoEfeitoComum, custoChakraEfeito, previewUsoPoderComum, previewUsoEfeitoRestrito, difResistenciaEfeito, difResistenciaMagen, durezaPoderComum, curaIryou, custoInyuShoumetsu, efeitosDeHijutsu, efeitosDoItemHijutsu, efeitosDeCla, efeitoRestritoPorOrigem, traitsRestrito, tipoContainerCla, dadosEfeitoAplicadoPoder, hijutsuPorId, claPorId, efeitoClaHijutsuVisivel, posseClaHijutsu, basicoIdPorNome, basicoPorId, idBasicoItem, ehJutsuBasicoItem, naturezaPoderComum, naturezaItemPoder, nivelCompradoItem, nivelCompradoValido, nivelUsadoValido, avisosPoderesIdentidadeNivel, efeitosEscolhidosItem, escolhasPoderItem, efeitosAprendidosPoder, estadoEscolhaPoderComum, efeitosEscolhiveisPoderComum, avisoOrigemRestrita, estadoEscolhaHijutsu, avisosEscolhasPoderes, custoPPHijutsu, hijutsuIdPorNome, idHijutsuItem, claIdPorNome, claIdDoAtor, validarComboElementos, BONUS_SENJUTSU, bonusSenjutsuPorId, TABELA_ARMAS, armaTabelaPorId, armaTabelaPorNome, armaTabelaDoItem, danoArmaTabela, penalidadeUsarArma, criticoMinArma, criticoAprimoradoMargem, verificarPreRequisitosArma, alcanceEfetivoArma, penalidadeAlcance, limitarPenalidade, danoComDureza, cartaoAtaqueHtml, escaparHtmlChat, seloResolucaoHtml, resolverTesteOposto, alcanceCCArma, armaPermiteManobra, ehEspadaLeveMediana, categoriaEfetivaArma as categoriaEfetivaArmaConfig, ESPADAS_SAMURAI, ARMADURAS_LB, armaduraLbPorNome, armaduraLbDoItem, penalidadeArmaduraEfetiva, TAMANHOS, tamanhoPorId, indiceTamanho, ajustesTamanho, ajusteAtaquePorTamanho, podeBloquear, podeAtacarTodosImenso, baikaTamanhoPorNivel, baikaTamanhosDisponiveis, tamanhoFormaBijuu, tamanhoYamata, tamanhoEfetivoDe, tamanhoIdPorNome, custoAtrairBansho, CONDICOES_DIRECIONADAS, condicaoDirecionada, condicaoPorId, dadosCondicao, condicaoVigente, penalidadesCondicaoAtaqueTeste, condicoesDerivadas, expiracaoFintado, expiracaoAncoradaPassou, GRUPOS_ACAO, grupoAcaoDeTexto, categoriasAcaoManobra, MUDANCAS_CATEGORIA_ACAO, MANOBRAS_FORA_DO_HUD, manobraNoHud, tipoUsoItem, distanciaPontoSegmento, flanqueadores, camuflagemDoAlvo, HACHIMON_PORTOES, portaoHachimon, MODOS, modoPorId, lerModos, efeitosModosAptidaoAtaque, esquivaCombateDefensivoValida, ATAQUES_INVESTIDA, EXCECOES_INVESTIDA, vetoInvestida } from "./config.mjs";

/** v2.55.0 — Botão do cartão p/ aplicar o AE do poder (alvos T ou
 * o próprio usuário); resolver em aplicarEfeitoPoderChat. */
// v3.50.0 (Onda 41): nome de equipamento especial só legado/manual
// sem nenhum id — id de outra origem não vira o especial pelo nome.
const semIdEquipamento = (i) => !(i?.system?.equipamentoId ?? "").trim()
  && !(i?.system?.snsId ?? "").trim() && !(i?.system?.armaId ?? "").trim();
const botaoAplicarEfeitoPoder = () =>
  `<p><button type="button" data-sns-aplicar-efeito-poder>Aplicar efeito (AE) — alvos marcados ou você</button></p>`;
import { abrirDialogoUsoPoder, abrirDialogoUsoSimples } from "./dialogo-uso-poder.mjs";
import { decidirDialogoUso, decidirDialogoSimples, resolverNivelUsadoHud } from "./hud/fluxo-uso.mjs";
import { PRESETS_CRIACAO_ITEM, presetCriacaoItem } from "./item-subtipo.mjs";
// v3.3.0 frente C — puros de motor/segurança (claim, delta, hijutsu).
import { reivindicarTransacao, desfazerDanoPorDelta, validarTiposHijutsu, novoPayloadChat, registrarEventoChat, conferirAutorCard } from "./registro.mjs";
import { descritorPorSnsId, descritorPorActionId, acoesDisponiveis as acoesDisponiveisPura, propostaUso, transicaoChat, payloadChatV1, META_CONTROLE, metaControlePorId, resolverMetaTecnica, gateNinjaMedico, validarEnvenenarArma, podeRerolarPericiaInata, gatilhoDuroDeMatar, gatilhoReplica, CANHAO_RESTRITO, canhaoRestritoPorId, resolverCanhaoRestrito, vinculoGenjutsu, difNotarGenjutsu, modoMensagemInformativa, apresentacaoPdM, planoKaiGenjutsu, quebraGenjutsuPorDano, ryosTotal, planoCompra, valorVenda, recompensaMissao, planoEstabilizar, estadoMorrendo, planoSufocamento, resultadoConfuso, valorVendaTotal, recuperacaoDescanso, planoClone, estadoKyoudo, planoTecnicaAptidao, descritorAreaEfeito, shapeRegiaoArea } from "./automacao.mjs";
// v3.20.0 — Onda 11: fonte única de sentidos (puro, sensores.mjs).
import { sentidosDoAtor, sentidoPorSnsId, difOlfato, MODOS_DETECCAO_SNS } from "./sensores.mjs";

/** Re-exporta os cálculos puros de hijutsu (H1 p. 22–52; H2 p. 53–57). */
export { duracaoSeguraJinchuuriki, espacosCoracaoJiongu, bijuuPorId, beneficiosBijuuAteNivel, temControleTotalBijuu as temControleTotal, modoBijuuNivelMinimo, danoBaseOndaChakra, difEmpurrarOndaChakra, areaOndaChakra, alcanceBracoChakra, durezaBracoChakra, danoBaseDisparoChakra, alcanceDisparoChakra, danoBaseBijuudama, custoBijuudama, difAgiBijuudama, durezaArmaduraAreia, difPoDePrata, durezaRedeDeFios, durezaCasuloFios, danoCorrosaoLesma, difTsunoori, bonusForcaMantoBijuu, danoArmaPotenciaBesta, bonusPotenciaBestaMaior, NOMES_12_SELOS, SELOS_MAO_REGRA_GERAL, difCombateProximo, difSelosRapidos, podeFazerSelos, APTIDOES_SELOS_SAMURAI, aptidaoSelosSamuraiPorId, APTIDOES_SAMURAI, aptidaoSamuraiPorId, aptidaoSamuraiPorNome, alcanceCorteChakra, custoCorteChakra, danoBaseCorteRapido, danoBaseCorteChakra, danoFinalMeioGrau, ARMADURA_BATALHA_SAMURAI };

/** Re-exporta os cálculos puros dos poderes das Bijuus (GAS p. 99–108). */
export { danoArmaNekozume, danoBaseEbulicao, difEbulicao, nivelMinimoEbulicao, bonusForcaVapor, custoForcaVapor, bonusAgiAceleracaoVapor, difEscapeSangoshou, durezaCorais, absorcaoCorais, custoEspelhoAgua, alcanceYouton, tamanhoYouton, deslocamentoBolhaFlutuante, durezaBolhaFlutuante, validarPoderBijuu, limiteAptidoesEspeciaisBijuu };

/** Re-exporta o ciclo de vantagens elementais (LB p. 90). */
export { ELEMENTOS_BASICOS, VANTAGEM_ELEMENTAL, normalizarElemento, nomeElemento, confrontoElemental, confrontoElementalComExcecao, excecaoConfrontoElemental, excecaoConfrontoPorNome, elementoDoPoderBijuu, valorComConfrontoElemental };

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
   * v2.62.0 — Modificador decisivo de uma lista [{valor, nota}]:
   * o de maior impacto absoluto na conta (empate: o primeiro).
   * Itens sem valor (só informação) nunca são o decisivo.
   */
  static _modificadorDecisivo(itens = []) {
    let decisivo = null;
    for (const item of itens ?? []) {
      if (!item || !Number.isFinite(item.valor) || item.valor === 0) continue;
      if (!decisivo || Math.abs(item.valor) > Math.abs(decisivo.valor)) decisivo = item;
    }
    return decisivo;
  }

  /**
   * v2.62.0 — Nota de modificadores p/ o cartão do chat: mesmo
   * texto de regra, com o modificador de maior |valor| em
   * destaque (negrito/filete + rótulo "maior impacto"). Só a
   * lista estruturada de condições de defesa entra aqui — os
   * demais modificadores do fluxo seguem em texto corrido, sem
   * destaque inventado.
   */
  static _notaModificadoresChat(itens = []) {
    const decisivo = ShinobiActor._modificadorDecisivo(itens);
    return (itens ?? []).map((item) => item === decisivo
      ? `<strong class="sns-modificador-decisivo">${escaparHtmlChat(item.nota)}</strong> <span class="sns-modificador-rotulo">(maior impacto)</span>`
      : escaparHtmlChat(item.nota)).join("; ");
  }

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
   *  usado nos testes de atributo. v2.18.0 — Hachimon Tonkou ativo
   *  (LB p. 203–204): o bônus de Força vale para testes de Força e o
   *  bônus de Agilidade para testes de Agilidade (ex.: Fintar). */
  precisaoAtributo(id) {
    const base = this.system.atributos?.[id]?.precisao ?? this.atributo(id);
    const hach = this.bonusHachimon();
    // v2.24.0 — Corpulência (Akimichi, LB p. 151): +2 de precisão em
    // todos os testes de Vigor (além do +3× Vigor de Vitalidade, que
    // já vivia no actor.mjs). Mesma detecção da Vitalidade: clã
    // Akimichi ou talento "Corpulência" na ficha.
    if (id === "vig" && (this.temCorpulencia() || this.temTalentoId("corpulencia"))) return base + 2;
    // v2.24.0 — Resiliência (Akimichi, LB p. 151): −3 de precisão nos
    // testes de Agilidade (aqui; Acrobacia/Furtividade entram na
    // derivação da perícia, actor.mjs; Esquiva, em habilidadeEfetiva).
    // Some sob o Modo Chou (LB p. 154: "deixa de sofrer as
    // penalidades da Resiliência") — mesmo critério do deslocamento.
    const penalidadeResiliencia = (id === "agi" && this.temResiliencia() && !this.modoAtivo("modoChou")) ? -3 : 0;
    // v2.26.0 — Penalidade de armadura (LB p. 135–136): vale nos testes
    // de Agilidade (Acrobacia, Atletismo, Escapar e Furtividade entram
    // em periciaEfetiva; Esquiva, em habilidadeEfetiva).
    const penalidadeArmadura = id === "agi" ? this.penalidadeArmadura() : 0;
    if (!hach) return base + penalidadeResiliencia + penalidadeArmadura;
    if (id === "for") return base + hach.forca + penalidadeResiliencia;
    if (id === "agi") return base + hach.agi + penalidadeResiliencia + penalidadeArmadura;
    return base + penalidadeResiliencia;
  }
  habilidade(id) { return this.system.habilidades?.[id]?.valor ?? 0; }
  /** NÍVEL da perícia (sem o +2 de precisão do Perito — pré-requisitos e parâmetros usam o nível, LB p. 56–60). */
  pericia(id) { return this.system.pericias?.[id]?.valor ?? 0; }
  /**
   * v2.41.0 bloco 3 — Bônus de Perito (LB p. 76) nesta perícia: 2 se
   * algum item Perito escolheu esta perícia (escolha estruturada ou
   * nome "Perito: X"), senão 0. Não acumula (LB p. 57).
   */
  bonusPerito(id) {
    return this.system.pericias?.[id]?.peritoBonus ?? peritoBonusPorPericia(this.aptidoes())[id] ?? 0;
  }
  /**
   * Perícia efetiva para TESTES (LB p. 248): precisão derivada
   * (nível + Perito +2, LB p. 76) + penalidade de armadura nas
   * perícias com `armadura: true` (Acrobacia, Atletismo, Escapar e
   * Furtividade — LB p. 135–136; v2.26.0). Sem derivado calculado
   * (stub), soma o Perito ao vivo a partir dos itens.
   */
  /** v3.17.0 — PdM simplificado (LB p. 280–281): teste de perícia
   * usa o atributo, sem distribuir perícias. */
  modoPdM() { return this.type === "npc" ? (this.system?.pdm?.modo ?? "completo") : null; }
  apresentacaoPdM() {
    return this.type === "npc" ? apresentacaoPdM({ modo: this.modoPdM(),
      nc: this.system?.nivel ?? 4, estilo: this.system?.pdm?.estilo ?? "" }) : null;
  }
  /** v3.17.0 — privacidade: rolagem informativa respeita o seletor
   * do núcleo (core.messageMode gm/blind/self); card transacional
   * (proposta/botão que outro clica) continua público. */
  _modoMensagemInformativa() {
    try { return modoMensagemInformativa(game.settings.get("core", "messageMode")); }
    catch { return "public"; }
  }
  periciaEfetiva(id) {
    if (this.modoPdM() === "simplificado") {
      const atributo = PERICIAS.find((p) => p.id === id)?.atributo;
      return this.system.atributos?.[atributo]?.valor ?? 0;
    }
    const sofreArmadura = PERICIAS.find((p) => p.id === id)?.armadura ?? false;
    const precisao = this.system.pericias?.[id]?.precisao ?? (this.pericia(id) + this.bonusPerito(id));
    return precisao + (sofreArmadura ? this.penalidadeArmadura() : 0);
  }
  /**
   * v2.41.0 bloco 3 — Atributos com Resistência Maior (LB p. 76)
   * escolhidos nos itens. Compatibilidade: com um item Resistência
   * Maior SEM escolha, a marcação antiga
   * `atributos.<id>.resistenciaMaior` (checkbox removido na
   * v2.40.2) conta como a escolha — sem o item, a marcação sozinha
   * não concede nada (a automação vive na aptidão).
   */
  atributosResistenciaMaior() {
    const escolhidos = resistenciaMaiorAtributos(this.aptidoes());
    const temItemSemEscolha = this.aptidoes().some((i) => {
      const e = escolhaAptidaoGenerica(i);
      return e?.aptidaoId === "resistenciaMaior" && !e.escolhaId;
    });
    if (temItemSemEscolha) {
      for (const a of ATRIBUTOS) {
        if (this.system.atributos?.[a.id]?.resistenciaMaior && !escolhidos.includes(a.id)) escolhidos.push(a.id);
      }
    }
    return escolhidos;
  }
  /** Tem Resistência Maior para este atributo? (LB p. 76) */
  temResistenciaMaior(atributoId) {
    return this.atributosResistenciaMaior().includes(atributoId);
  }
  /** Testes sociais da planilha (LB p. 53–55), já derivados. */
  testeSocial(id) { return this.system.derivados?.testesSociais?.[id] ?? 0; }
  faixaVitalidade() { return faixaDeVitalidade(this.system.recursos.vitalidade.value ?? 0); }

  /**
   * Alcance corpo-a-corpo pelo tamanho (LB p. 271–272) e pela arma
   * equipada (LB p. 128, 131): arma longa dobra o alcance (2/4/6/8 m
   * por tamanho); Chicote e Corrente com Cravos atacam a até 4 m. Vale
   * o maior entre o alcance por tamanho e o da arma.
   */
  alcanceCC() {
    const base = this.system.derivados?.alcanceCC ?? 1;
    const arma = typeof this.armaCorpoACorpoEquipada === "function" ? this.armaCorpoACorpoEquipada() : null;
    const alcanceArma = arma ? alcanceCCArma(armaTabelaDoItem(arma) ?? arma.name, this.tamanhoEfetivoId?.() ?? null) : null;
    return alcanceArma != null ? Math.max(base, alcanceArma) : base;
  }

  /** v2.22.0 — Tamanho efetivo deste ator (id da tabela, LB p. 271–272). */
  tamanhoEfetivoId() { return this.system.derivados?.tamanho?.efetivoId ?? tamanhoIdPorNome(this.system?.tamanho ?? "") ?? "medio"; }
  /** v2.22.0 — Tamanho base da ficha (id da tabela). */
  tamanhoBaseId() { return this.system.derivados?.tamanho?.baseId ?? tamanhoIdPorNome(this.system?.tamanho ?? "") ?? "medio"; }
  /**
   * v2.22.0 — Nível do poder Baika Ninpou (0 sem o poder). O Baika é um
   * efeito do clã Akimichi (EFEITOS_CLA["akimichi"], LB p. 151–152) — não
   * há item hijutsu "Baika Ninpou" no catálogo (HIJUTSU_DETALHES), então
   * o nível vive no item jutsu/hijutsu "Baika Ninpou" criado à mão na
   * ficha, no mesmo padrão do Juuken (item por nome, sistema.nivel ou
   * sistema.nivelUsado).
   */
  nivelBaikaNinpou() {
    const item = this.itemPoderCla("Baika Ninpou", "baikaNinpou");
    return item?.system?.nivel ?? item?.system?.nivelComprado ?? 0;
  }

  /**
   * v2.22.0 — Item de poder/efeito de clã por nome (null sem ele). Os
   * efeitos de clã (Baika Ninpou, Yamata no Jutsu, Controle de Caloria…)
   * não estão em nenhum compêndio — o jogador cria o item à mão na ficha
   * (jutsu ou hijutsu), com o nível do poder/efeito.
   */
  itemPoderCla(nome, efeitoId = null) {
    // v3.40.0 (Onda 31): efeitoRestritoId manda (renomear não perde
    // o poder de clã, LB p. 151/159); nome só legado/manual sem id.
    const n = (nome ?? "").trim().toLowerCase();
    return this.items.find((i) => (i.type === "jutsu" || i.type === "hijutsu")
      && (efeitoId
        ? (i.system?.efeitoRestritoId ?? "") === efeitoId
          || (!(i.system?.efeitoRestritoId ?? "")
            && (i.name ?? "").trim().toLowerCase() === n)
        : (i.name ?? "").trim().toLowerCase() === n)) ?? null;
  }

  /**
   * v2.22.0 — Nível do Yamata no Jutsu (0 sem ele). O Yamata é uma
   * aptidão restrita do Hebinomichi (H2 p. 40–41); o jogador pode tê-la
   * como talento ou como item jutsu/hijutsu criado à mão — aceita os
   * dois e lê o nível de onde estiver.
   */
  nivelYamata() {
    // v3.31.0 (Onda 22): id estável manda (renomear não perde o
    // nível); nome só legado em item sem aptidaoId.
    const t = this.aptidoes().find((i) => idAptidaoItem(i) === "yamataNoJutsu"
      || (!idAptidaoItem(i)
        && (i.name ?? "").trim().toLowerCase() === "yamata no jutsu"));
    const nivelTalento = t?.system?.nivel ?? t?.system?.nivelComprado ?? 0;
    if (nivelTalento) return nivelTalento;
    const item = this.itemPoderCla("Yamata no Jutsu", "yamataNoJutsu");
    return item?.system?.nivel ?? item?.system?.nivelComprado ?? 0;
  }

  /** v2.22.0 — Tem o Yamata no Jutsu (talento ou item de poder de clã)? */
  temYamata() {
    return this.temTalentoId("yamataNoJutsu") || !!this.itemPoderCla("Yamata no Jutsu", "yamataNoJutsu");
  }

  /**
   * v2.22.0 — Maior nível de um poder comum (ex.: "suiton") entre os
   * jutsus do ator. v2.26.2 — prefere o nível do item de poder quando
   * existe; sem ele (atores antigos), o maior nível conhecido do grupo.
   * O Monstro de Água é um "Efeito Suiton de nível 7 (efeitos Suika)"
   * (H1 p. 13) — o nível do Suiton é o que abre o efeito.
   */
  nivelPoderComum(poderId) {
    const poderes = this.jutsus().filter((i) => (i.system?.poderId ?? "") === poderId && !(i.system?.efeitoId ?? ""));
    if (poderes.length) return Math.max(...poderes.map((i) => nivelCompradoValido(i)));
    let max = 0;
    for (const i of this.jutsus()) {
      const e = efeitoComumPorId(i.system?.efeitoId ?? "");
      if (e?.poderId === poderId) max = Math.max(max, i.system?.nivelComprado ?? 0);
    }
    return max;
  }

  /**
   * v2.26.2 — Nível efetivo de um jutsu para limites e avisos: o
   * nível do poder (item de poder) ou o nível usado (efeito/técnica).
   */
  nivelJutsu(item) {
    if (!item) return 0;
    return (item.system?.poderId ?? "") && !(item.system?.efeitoId ?? "") ? nivelCompradoValido(item) : (item.system?.nivelComprado ?? 0);
  }

  /**
   * v2.26.2 — Poderes agrupados por poder para a aba Poderes:
   * [{poderId, poderNome, nivel, poderItemId, efeitos: [items]}].
   * O nível do grupo é o nível do item de poder quando existe; sem
   * item de poder (atores antigos), o maior nível conhecido do grupo
   * (legado — a migração cria o item de poder). Efeitos com efeitoId
   * fora do catálogo não entram nos grupos (ver poderesForaCatalogo).
   */
  gruposPoderes() {
    const poderes = new Map();
    for (const j of this.jutsus()) {
      const poderId = (j.system?.poderId ?? "").trim();
      const efeitoId = (j.system?.efeitoId ?? "").trim();
      if (poderId && !efeitoId) {
        const g = poderes.get(poderId) ?? { poderId, poderNome: "", nivel: 0, poderItemId: null, efeitos: [] };
        if (!g.poderItemId) { g.poderNome = j.name; g.poderItemId = j.id; g.efeitosEscolhidos = efeitosEscolhidosItem(j); g.escolhasPoder = escolhasPoderItem(j); }
        g.nivel = Math.max(g.nivel, nivelCompradoValido(j));
        poderes.set(poderId, g);
      }
    }
    for (const j of this.jutsus()) {
      const efeito = efeitoComumPorId(j.system?.efeitoId ?? "");
      if (!efeito) continue;
      // v2.63.2 — efeito de Ninpou escolhido num elemental (Canhão
      // Katon) pertence ao grupo do elemental: poderId do item manda;
      // legado sem poderId usa a natureza quando o grupo existe e o
      // efeito é escolhível nele.
      const donoDeclarado = (j.system?.poderId ?? "").trim();
      const natureza = naturezaItemPoder(j);
      const dono = donoDeclarado && efeitosEscolhiveisPoderComum(donoDeclarado).some((e) => e.id === efeito.id)
        ? donoDeclarado
        : natureza && poderes.has(natureza)
          && efeitosEscolhiveisPoderComum(natureza).some((e) => e.id === efeito.id)
          ? natureza : efeito.poderId;
      const g = poderes.get(dono) ?? { poderId: dono, poderNome: "", nivel: 0, poderItemId: null, efeitos: [] };
      if (!g.poderNome) g.poderNome = poderComumPorId(dono)?.nome?.replace(/\s*\(.*\)$/, "") ?? dono;
      g.efeitos.push(j);
      if (!g.poderItemId) g.nivel = Math.max(g.nivel, j.system?.nivelComprado ?? 0);
      poderes.set(dono, g);
    }
    for (const g of poderes.values()) {
      g.escolha = estadoEscolhaPoderComum(g.poderId, {
        nivel: g.nivel || 1, escolhidos: g.efeitosEscolhidos ?? [], efeitosItems: g.efeitos,
        escolhas: g.escolhasPoder ?? null });
      g.aprendidos = g.escolha.aprendidos ?? [];
    }
    return [...poderes.values()].sort((a, b) => a.poderNome.localeCompare(b.poderNome, "pt-BR"));
  }

  /** v2.26.2 — Jutsus fora do catálogo (efeitoId e poderId vazios): mantêm a renderização plana de antes. */
  poderesForaCatalogo() {
    return this.jutsus().filter((j) => !(j.system?.efeitoId ?? "").trim()
      && !(j.system?.poderId ?? "").trim() && !(j.system?.efeitoRestritoId ?? "").trim());
  }

  /**
   * v2.26.2 — Agrupamento das armas da ficha por classe e categoria
   * (LB p. 137–139; GAS p. 56–58): {classe: "Simples"|"Marciais",
   * categoria}. A classe vem do campo `classe` do item (Tabela de
   * Armas) ou da tabela por nome; o tipo ("Arma Marcial"/"Arma
   * Simples") é o último recurso. Armas de fogo não têm classe no
   * livro ("não consta") e ficam no grupo "Fogo" sob Marciais.
   * @returns {{classe:string, categoria:string}}
   */
  grupoArmaDe(item) {
    const sys = item?.system ?? {};
    if ((sys.armaFogoId ?? "").trim()) return { classe: "Marciais", categoria: "Fogo" };
    const tabela = armaTabelaDoItem(item);
    const bruta = (sys.classe ?? "").trim() || tabela?.classe || "";
    const classe = bruta === "Marcial" ? "Marciais" : bruta === "Simples" ? "Simples"
      : ((sys.tipo ?? "").trim().toLowerCase().startsWith("arma marcial") ? "Marciais" : "Simples");
    const categoria = (sys.categoria ?? "").trim() || tabela?.categoria || "";
    return { classe, categoria };
  }

  /**
   * v2.26.2 — Dados do item de poder (mesmo formato do gerador
   * gerar-poderes-comuns.mjs): tipo jutsu, efeitoId vazio, poderId e
   * nível do poder. O ícone é o genérico — o gerador usa o mapa de
   * ícones do compêndio; efeitos criados pelo diálogo também usam o
   * genérico (arrastar do compêndio mantém o ícone ilustrado).
   */
  dadosItemPoder(poder, nivel = 1) {
    const nome = (poder?.nome ?? "").replace(/\s*\(.*\)$/, "") || poder?.id || "";
    return {
      name: nome, type: "jutsu", img: "icons/svg/aura.svg",
      system: {
        descricao: poder?.descricao ?? "", rank: rankPorNivel(1),
        acao: "", alcance: poder?.alcance ?? "", duracao: "", custoChakra: 0,
        habilidadeTeste: "nenhum", danoBaseTipo: "ninpou", danoArma: 0, danoFixo: 0,
        selos: false, efeitoId: "", poderId: poder?.id ?? "",
        basicoId: "", naturezaId: naturezaPoderComum(poder?.id ?? ""), nivelComprado: nivel, efeitosEscolhidos: [], escolhasPoder: []
      }
    };
  }

  /** v2.26.2 — Dados do item jutsu de um efeito do catálogo (mesmo formato do gerador). v3.13.0: img é o ícone do efeito (ICONES_EFEITOS_COMUNS), aura só se faltar arte. */
  dadosItemEfeito(poder, ef) {
    const nomePoder = (poder?.nome ?? "").replace(/\s*\(.*\)$/, "");
    return {
      name: `${ef.nome} (${nomePoder})`, type: "jutsu", img: ef.icone ?? "icons/svg/aura.svg",
      system: {
        descricao: ef.descricao ?? "", rank: rankPorNivel(ef.nivel ?? 1),
        acao: ef.acao ?? "", alcance: ef.alcance ?? "", duracao: ef.duracao ?? "",
        custoChakra: typeof ef.custo === "number" ? ef.custo : 0,
        habilidadeTeste: ef.habilidadeTeste ?? "nenhum",
        danoBaseTipo: "ninpou", danoArma: 0, danoFixo: 0, selos: ef.selos !== false,
        efeitoId: ef.id, poderId: poder?.id ?? "",
        basicoId: "", naturezaId: naturezaPoderComum(poder?.id ?? ""),
        nivelComprado: ef.nivel ?? 1
      }
    };
  }

  /**
   * v2.55.0 — Dados do container restrito (hijutsu ou clã) criado ao
   * arrastar uma técnica restrita sem container: nível = nível do
   * efeito (mín. 1), escolha definida com a técnica arrastada —
   * arrastar é a compra explícita; PP conta pelo nível do container
   * (custoPPHijutsu), a técnica materializada custa 0.
   */
  dadosItemContainerRestrito(origemTipo, origemId, nivel = 1, efeitoId = "") {
    const detalhe = origemTipo === "cla" ? claPorId(origemId) : hijutsuPorId(origemId);
    const tipo = origemTipo === "cla" ? tipoContainerCla(origemId) : (detalhe?.tipo ?? "naoConsta");
    return {
      name: origemTipo === "cla" ? `Clã ${detalhe?.nome ?? origemId}` : (detalhe?.nome ?? origemId),
      type: "hijutsu", img: "icons/svg/aura.svg",
      system: {
        descricao: detalhe?.mecanica ?? "", hijutsuId: origemTipo === "hijutsu" ? origemId : "",
        claId: origemTipo === "cla" ? origemId : "", tipo,
        claAssociado: origemTipo === "cla" ? (detalhe?.nome ?? "") : (detalhe?.claAssociado ?? ""),
        nivel: Math.max(1, Math.min(10, nivel || 1)),
        custoChakra: 0, custoVitalidade: 0,
        preRequisitos: detalhe?.preRequisitos ?? "", recursoEspecial: detalhe?.recursoEspecial ?? "",
        modoJinchuuriki: "", bijuu: "", acao: "Padrão",
        efeitosEscolhidos: efeitoId ? [efeitoId] : [], escolhaDefinida: !!efeitoId,
        requerAptidaoId: "",
        traits: traitsRestrito({ origemTipo, origemId, livro: detalhe?.livro ?? "" })
      }
    };
  }
  /** Container que concede esta origem (hijutsu por hijutsuId, clã por claId). */
  containerRestrito(origemTipo, origemId) {
    return (this.items ?? []).find((i) => i.type === "hijutsu" && (origemTipo === "cla"
      ? (i.system?.claId ?? "").trim() === origemId
      : idHijutsuItem(i) === origemId)) ?? null;
  }
  /**
   * v2.55.0 — Arrastar técnica restrita: garante o container da
   * origem e marca a técnica como escolhida (compra explícita).
   * Container existente abaixo do nível NÃO evolui sozinho — avisa;
   * gate de aptidão/par continua valendo no uso. Retorna
   * {container, criado, acima}.
   */
  async garantirAcessoEfeitoRestrito(item) {
    const sys = item?.system ?? {};
    const origemTipo = (sys.origemTipo ?? "").trim();
    const origemId = (sys.origemId ?? "").trim();
    const efeitoId = (sys.efeitoRestritoId ?? "").trim();
    const efeito = efeitoRestritoPorOrigem(origemTipo, origemId, efeitoId);
    if (!efeito) return { container: null, criado: false, acima: false };
    let container = this.containerRestrito(origemTipo, origemId);
    let criado = false;
    if (!container) {
      const dados = this.dadosItemContainerRestrito(origemTipo, origemId,
        typeof efeito.nivel === "number" ? efeito.nivel : 1, efeitoId);
      const docs = await this.createEmbeddedDocuments("Item", [dados]);
      container = docs?.[0] ?? null;
      criado = !!container;
    } else {
      const escolhidos = efeitosEscolhidosItem(container);
      if (!escolhidos.includes(efeitoId) || container.system?.escolhaDefinida !== true) {
        await container.update({
          "system.efeitosEscolhidos": [...new Set([...escolhidos, efeitoId])],
          "system.escolhaDefinida": true
        });
      }
    }
    const acima = typeof efeito.nivel === "number"
      && efeito.nivel > (container?.system?.nivel ?? 1);
    return { container, criado, acima, efeito };
  }

  /**
   * v2.26.2 — Salva o diálogo de editar o poder. Dois modelos
   * (LB p. 85; pesquisa-poderes-efeitos-v2262.md):
   * - "efeitos-escolhidos" (Ninpou, elementais, Magen): nível do poder
   *   + efeitos escolhidos (1 por nível, LB p. 92). Cria os itens
   *   jutsu dos efeitos marcados (nivelUsado = nível mínimo do efeito
   *   no catálogo) e remove os desmarcados. Efeitos acima do nível do
   *   poder não entram (aviso); mais efeitos que o nível também só
   *   avisa (nunca bloqueia — regra do loop).
   * - "tecnicas-ganhas" (Fuuinjutsu, Iryou, Rasengan): só o nível —
   *   as técnicas são ganhas automaticamente ao atingir o nível
   *   (sincronizarTecnicas). O diálogo não oferece escolha.
   * Retorna {ok, criados, removidos, nivel}.
   */
  async atualizarPoder(poderId, { nivel, efeitos = [], escolhas = null } = {}) {
    const poder = poderComumPorId(poderId);
    if (!poder) return { ok: false, motivo: `Poder "${poderId}" fora do catálogo.` };
    const nivelEfetivo = Math.max(1, Math.min(10, nivel ?? 1));
    // v2.51.0 — nível comprado é teto/PP: avisa limite metade do NC
    // e PP que falta, sem bloquear o mestre.
    const limite = limitePoderPericia(this.system?.nivel ?? 4);
    if (nivelEfetivo > limite) {
      ui.notifications.warn(`${poder.nome.replace(/\s*\(.*\)$/, "")} Nv ${nivelEfetivo} acima do Limite de Poder/Perícia (${limite} = metade do NC, LB p. 27) — entrou mesmo assim, confirme com o mestre.`);
    }
    let poderItem = this.jutsus().find((j) => (j.system?.poderId ?? "") === poderId && !(j.system?.efeitoId ?? ""));
    const nivelAnterior = poderItem ? nivelCompradoValido(poderItem) : 0;
    if (nivelEfetivo > nivelAnterior && typeof this.pontosPoderes === "function") {
      const pp = this.pontosPoderes();
      const custo = nivelEfetivo - nivelAnterior;
      if (pp.restantes - custo < 0) {
        ui.notifications.warn(`${poder.nome.replace(/\s*\(.*\)$/, "")}: subir p/ Nv ${nivelEfetivo} custa ${custo} PP, mas só restam ${pp.restantes} PP — entrou mesmo assim, confirme com o mestre.`);
      }
    }
    if (!poderItem) {
      const criados = await this.createEmbeddedDocuments("Item", [this.dadosItemPoder(poder, nivelEfetivo)]);
      poderItem = criados?.[0] ?? null;
    } else if (nivelCompradoItem(poderItem) !== nivelEfetivo) {
      await poderItem.update({ "system.nivelComprado": nivelEfetivo });
    }
    if ((poder.modelo ?? "efeitos-escolhidos") === "tecnicas-ganhas") {
      // Técnicas ganhas são derivadas do nível — escolha não grava.
      if (poderItem && efeitosEscolhidosItem(poderItem).length) {
        await poderItem.update({ "system.efeitosEscolhidos": [] });
      }
      const res = await this.sincronizarTecnicas(poderId, nivelEfetivo);
      return { ok: true, criados: res.criados, removidos: res.removidos, nivel: nivelEfetivo };
    }
    const escolhiveis = efeitosEscolhiveisPoderComum(poderId);
    // v2.94.0 — escolhas por nível/tier mandam; legado efeitos[] vira slots.
    const slots = Array.isArray(escolhas)
      ? escolhas.filter((c) => c?.efeitoId && (c.nivel ?? 0) >= 1 && (c.nivel ?? 0) <= nivelEfetivo)
      : (efeitos ?? []).filter((e) => e?.escolhido).map((e, i) => ({ nivel: i + 1, efeitoId: e.efeitoId, tier: 0 }));
    const marcados = efeitosAprendidosPoder(poderId, slots).map((a) => a.efeitoId);
    const acima = marcados.filter((id) => (escolhiveis.find((e) => e.id === id)?.nivel ?? 1) > nivelEfetivo);
    if (acima.length > 0) {
      const nomes = acima.map((id) => escolhiveis.find((e) => e.id === id)?.nome ?? id);
      ui.notifications.warn(`Efeito(s) acima do nível do poder (${nomes.join(", ")} exigem nível maior que ${nivelEfetivo}) não entraram — suba o nível do poder para escolhê-los (LB p. 92).`);
    }
    const validos = marcados.filter((id) => !acima.includes(id));
    // v2.94.0 — item guarda escolhas por nível/tier (+ ids p/ compat).
    if (poderItem) await poderItem.update({
      "system.escolhasPoder": slots.filter((c) => validos.includes(c.efeitoId)),
      "system.efeitosEscolhidos": validos });
    const criados = [];
    const removidos = [];
    for (const ef of escolhiveis) {
      const marcado = validos.includes(ef.id);
      // v2.63.2 — mesmo efeito em dois poderes (Canhão Ninpou ×
      // Katon) são itens distintos: casa pelo poder dono/natureza.
      const existente = this.jutsus().find((j) => (j.system?.efeitoId ?? "") === ef.id
        && (((j.system?.poderId ?? "").trim() === poderId)
          || (!(j.system?.poderId ?? "").trim() && naturezaItemPoder(j) === naturezaPoderComum(poderId))));
      if (!marcado) {
        if (existente) { removidos.push(existente.name); await existente.delete(); }
        continue;
      }
      if (existente) {
        const nv = nivelUsadoValido(existente.system?.nivelComprado ?? ef.nivel,
          { minimo: ef.nivel ?? 1, comprado: nivelEfetivo });
        if (nv !== (existente.system?.nivelComprado ?? 0)) await existente.update({ "system.nivelComprado": nv });
      } else {
        criados.push(ef.nome);
        await this.createEmbeddedDocuments("Item", [this.dadosItemEfeito(poder, ef)]);
      }
    }
    return { ok: true, criados, removidos, nivel: nivelEfetivo };
  }

  /**
   * v2.26.2 — Sincroniza as técnicas de um poder de "técnicas
   * ganhas" (Fuuinjutsu, Iryou, Rasengan — LB p. 85) com o nível do
   * poder: cria as técnicas com nivel <= nível que faltam e remove as
   * acima dele. Rasengan: as formas são versões sucessivas da mesma
   * técnica (LB p. 121–123) — só a forma vigente (maior nível
   * desbloqueado) fica. Retorna {criados, removidos} (nomes).
   */
  async sincronizarTecnicas(poderId, nivel) {
    const poder = poderComumPorId(poderId);
    if (!poder) return { criados: [], removidos: [] };
    const nivelEfetivo = Math.max(1, Math.min(10, nivel ?? 1));
    const desbloqueadas = poder.efeitos.filter((e) => (e.nivel ?? 1) <= nivelEfetivo);
    const vigentes = poderId === "rasengan" && desbloqueadas.length > 0
      ? [desbloqueadas.reduce((a, b) => ((b.nivel ?? 0) > (a.nivel ?? 0) ? b : a))]
      : desbloqueadas;
    const criados = [];
    const removidos = [];
    for (const ef of vigentes) {
      const existente = this.jutsus().find((j) => (j.system?.efeitoId ?? "") === ef.id);
      if (!existente) {
        criados.push(ef.nome);
        await this.createEmbeddedDocuments("Item", [this.dadosItemEfeito(poder, ef)]);
      }
    }
    for (const j of [...this.jutsus()]) {
      const e = efeitoComumPorId(j.system?.efeitoId ?? "");
      if (!e || e.poderId !== poderId) continue;
      if (!vigentes.some((v) => v.id === e.id)) {
        removidos.push(j.name);
        await j.delete();
      }
    }
    return { criados, removidos };
  }

  /**
   * v2.26.2 — Migração dos atores existentes para o fluxo "arrastar
   * o poder": agrupa os efeitos já arrastados sob seus poderes e cria
   * o item de poder que falta, com nível = maior nível conhecido do grupo.
   * Os efeitos são mantidos; o PP gasto cai para o valor correto do
   * livro (ex.: Katon com dois efeitos Nv 3 passa de 6 PP para 3 PP).
   * Idempotente — só cria o que falta. Retorna os poderes criados.
   */
  async migrarPoderes() {
    const criados = [];
    for (const g of this.gruposPoderes()) {
      if (g.poderItemId) continue;
      const poder = poderComumPorId(g.poderId);
      if (!poder) continue;
      const dados = this.dadosItemPoder(poder, g.nivel || 1);
      dados.system.efeitosEscolhidos = (g.efeitos ?? []).map((e) => e.system?.efeitoId ?? "").filter(Boolean);
      dados.system.escolhasPoder = dados.system.efeitosEscolhidos.map((efeitoId, i) => ({ nivel: i + 1, efeitoId, tier: 0 }));
      const docs = await this.createEmbeddedDocuments("Item", [dados]);
      if (docs?.[0]) criados.push(poder.id);
    }
    // v2.26.2 — poderes de técnicas ganhas: as técnicas passam a ser
    // derivadas do nível (sincronizarTecnicas) — sem duplicar. Efeitos
    // já arrastados acima do nível, ou formas de Rasengan superadas,
    // são removidos (as técnicas desbloqueadas são recriadas).
    for (const g of this.gruposPoderes()) {
      const poder = poderComumPorId(g.poderId);
      if (!poder || (poder.modelo ?? "efeitos-escolhidos") !== "tecnicas-ganhas") continue;
      await this.sincronizarTecnicas(g.poderId, g.nivel || 1);
    }
    return criados;
  }

  /**
   * v2.51.0 — Evoluir o poder como ação (+1 nível comprado, +1 PP):
   * checa teto 10, limite metade do NC e PP — avisa sem bloquear o
   * mestre. Técnicas ganhas sincronizam; efeitos escolhidos ficam
   * (escolha nova é no diálogo, incremento 2 trata pendente).
   */
  async evoluirPoder(poderId) {
    const poder = poderComumPorId(poderId);
    if (!poder) return { ok: false, motivo: `Poder "${poderId}" fora do catálogo.` };
    const atual = this.nivelPoderComum(poderId);
    if (atual >= 10) return { ok: false, motivo: `${poder.nome.replace(/\s*\(.*\)$/, "")} já está no Nv 10 (máximo, LB p. 84).` };
    const grupo = this.gruposPoderes().find((g) => g.poderId === poderId);
    const res = await this.atualizarPoder(poderId, { nivel: atual + 1, escolhas: grupo?.escolhasPoder ?? [] });
    return { ...res, nivelAnterior: atual };
  }

  /**
   * v2.51.0 — Migração de identidade dos poderes (uma vez, idempotente):
   * basicoId/hijutsuId pelo nome, naturezaId estruturada,
   * nivelComprado do nivel legado e claId pelo nome do clã.
   * Posse/nível/escolha intactos; nome desconhecido fica sem id.
   */
  async migrarIdentidadePoderes() {
    const updates = [];
    for (const item of this.items ?? []) {
      if (!item.id) continue;
      const sys = item.system ?? {};
      const update = { _id: item.id };
      if (item.type === "jutsu") {
        if (!(sys.basicoId ?? "").trim() && !(sys.poderId ?? "").trim() && !(sys.efeitoId ?? "").trim()) {
          const id = basicoIdPorNome(item.name);
          if (id) update["system.basicoId"] = id;
        }
        const natureza = naturezaItemPoder(item);
        if (natureza && (sys.naturezaId ?? "").trim() !== natureza) {
          update["system.naturezaId"] = natureza;
        }
        if ((sys.poderId ?? "").trim() && !(sys.efeitoId ?? "").trim() && !sys.nivelComprado) {
          update["system.nivelComprado"] = nivelCompradoValido(item);
        }
        // v2.52.0 — escolha legada: efeitos materializados viram ids
        // gravados no poder (só quando ainda não há escolha gravada).
        if ((sys.poderId ?? "").trim() && !(sys.efeitoId ?? "").trim()
          && !efeitosEscolhidosItem(item).length) {
          const ids = (this.items ?? [])
            .filter((i) => i.type === "jutsu" && (i.system?.efeitoId ?? "").trim()
              && efeitoComumPorId(i.system.efeitoId)?.poderId === sys.poderId.trim())
            .map((i) => i.system.efeitoId.trim());
          if (ids.length) update["system.efeitosEscolhidos"] = [...new Set(ids)];
        }
      }
      if (item.type === "hijutsu" && !(sys.hijutsuId ?? "").trim()) {
        const id = hijutsuIdPorNome(item.name);
        if (id) update["system.hijutsuId"] = id;
      }
      // v2.52.0 — container legado: escolha nasce definida com os
      // efeitos roláveis já desbloqueados pelo nível e visíveis pela
      // posse (gate aptidão/par) — nada que rolava deixa de rolar.
      if (item.type === "hijutsu" && sys.escolhaDefinida !== true) {
        const posse = posseClaHijutsu(this);
        const estado = estadoEscolhaHijutsu(item);
        if (estado.poderRestrito) {
          const ids = efeitosDoItemHijutsu(item)
            .filter((e) => !["Aptidão", "Item"].includes(e.acao ?? "")
              && estado.porNivel.includes(e.id)
              && efeitoClaHijutsuVisivel(e, { ...posse, legado: true }))
            .map((e) => e.id);
          update["system.efeitosEscolhidos"] = ids;
          update["system.escolhaDefinida"] = true;
        }
      }
      if (Object.keys(update).length > 1) updates.push(update);
    }
    if (updates.length && typeof this.updateEmbeddedDocuments === "function") {
      await this.updateEmbeddedDocuments("Item", updates);
    }
    const claIdAtual = (this.system?.identidade?.claId ?? "").trim();
    const claIdNovo = claIdAtual || claIdPorNome(this.system?.identidade?.cla ?? "");
    if (!claIdAtual && claIdNovo && typeof this.update === "function") {
      await this.update({ "system.identidade.claId": claIdNovo });
    }
    return updates.length;
  }

  /** v2.22.0 — Tem o Controle de Caloria (clã Akimichi ou item por nome)? */
  temControleDeCaloria() {
    // v2.63.2 — identidade, não nome exato: técnica arrastada
    // ("Controle de Caloria (Técnica Restrita)") e container Akimichi
    // com a técnica escolhida contam (Modo Chou aparecia sem ela).
    return claIdDoAtor(this) === "akimichi"
      || (this.items ?? []).some((i) => (i.system?.efeitoRestritoId ?? "") === "controleDeCaloria")
      || (this.items ?? []).some((i) => i.type === "hijutsu"
        && (i.system?.claId ?? "") === "akimichi"
        && efeitosEscolhidosItem(i).includes("controleDeCaloria"))
      || !!this.itemPoderCla("Controle de Caloria", "controleDeCaloria");
  }
  /** v2.22.0 — Este ator pode bloquear um ataque vindo de um atacante deste tamanho? Regra nº 7 (LB p. 272): não é possível bloquear ataques de inimigos 2+ categorias maiores. */
  podeBloquearContra(atacanteTamanhoId) { return podeBloquear(atacanteTamanhoId, this.tamanhoEfetivoId()); }
  /** v2.22.0 — Pode atacar todos os inimigos à frente de uma vez (LB p. 272, nº 9)? Só a partir de Imenso — e só se TODOS os inimigos à frente dentro do alcance CC forem 3+ categorias menores (o mestre confirma; o sistema só verifica o tamanho do atacante). */
  podeAtacarTodosImenso() { return podeAtacarTodosImenso(this.tamanhoEfetivoId()); }

  /** Dano base corporal: (For÷2) + Dano de Arma, arred. p/ cima, mín. 0 (LB p. 257). Invocação: Força − 3 (mínimo 3); +1 com arma marcial (LB p. 227) — sem Força÷2 nem dano de arma. O +1 de arma marcial é somado à mão pelo jogador (não há campo "marcial" no equipamento — TODO). v2.18.0 — Hachimon Tonkou ativo (LB p. 203–204): o bônus de Força é DOBRADO no cálculo de dano, ou seja, a Força efetiva para o dano é For + 2×bônus. v2.22.0 — Regra de tamanho (LB p. 272): o bônus de Força do tamanho vale para o dano (o livro exclui explicitamente só o CC, LB p. 251); Bunbun Baika (LB p. 152–153): +1 em Força enquanto o efeito dura; Monstro de Água (H1 p. 13): os ataques corporais usam Espírito no lugar da Força (Braço de Água, H1 p. 12–13), com +3 de bônus em Espírito. */
  danoBaseCorporal(danoArma = 0) {
    if (this.type === "invocacao") return danoCorpoACorpoInvocacao(this.atributo("for") + (this.system.derivados?.tamanho?.forcaVigorPermanente ?? 0), false);
    const hach = this.bonusHachimon();
    let forcaDano;
    if (this.modoAtivo("monstroDeAgua")) {
      // Monstro de Água: Espírito (+3) no lugar da Força (H1 p. 13).
      // O bônus de Força do Hachimon não entra aqui — o ataque não usa
      // mais a Força (interpretação documentada, decisão L5).
      forcaDano = this.atributo("esp") + 3;
    } else {
      forcaDano = this.atributo("for") + (hach ? 2 * hach.forca : 0)
        + (this.system.derivados?.tamanho?.forcaVigorDano ?? 0)
        + (this.modoAtivo("bunbunBaika") ? 1 : 0);
    }
    return Math.max(0, Math.ceil(forcaDano / 2) + danoArma);
  }

  /** Dano base à distância: (Des÷2) + Dano de Arma (LB p. 257). v2.22.0 — Yamata no Jutsu (H2 p. 40–41): o bônus em Destreza da forma entra no cálculo. */
  danoBaseDistancia(danoArma = 0) {
    return Math.max(0, Math.ceil((this.atributo("des") + (this.system.derivados?.tamanho?.bonusDestrezaYamata ?? 0)) / 2) + danoArma);
  }

  /** Dano base Ninpou/elementos: (Esp÷2) + Nível usado (LB p. 91).
   *  Capacidade (Tensai, LB p. 244): +1 no dano base dos efeitos de
   *  Ninpou e elementos — exceto efeitos exclusivos de elementos, que
   *  passam `capacidade = false`. */
  danoBaseNinpou(nivelUsado = 1, capacidade = true) {
    return Math.max(0, Math.ceil(this.atributo("esp") / 2) + nivelUsado + (capacidade && this.temTalentoId("capacidade") ? 1 : 0));
  }

  /**
   * Tem o talento/restrita de nome `nome`? v2.46.0 — identidade manda:
   * item com aptidaoId casa pelo id do efeito/aptidão desse nome
   * (renomear não desliga); nome só legado em item sem id.
   */
  /** v3.12.0 (CON-20) — posse por id (legado sem id pelo nome). */
  temTalentoId(ids, nomeLegado = null) {
    return temTalentoIdItens(this.items ?? [], ids, nomeLegado);
  }

  temTalento(nome) {
    const n = (nome ?? "").trim().toLowerCase();
    if (!n) return false;
    const idEsperado = aptidaoPorNome(nome)?.id ?? efeitoRestritoPorNome(nome)?.id ?? null;
    return this.items.some((i) => {
      if (i.type !== "talento") return false;
      const id = idAptidaoItem(i);
      return id ? id === idEsperado : (i.name ?? "").trim().toLowerCase() === n;
    });
  }

  /**
   * Teste base do sistema: 2d8 + precisão (LB p. 248–251).
   * @param {number} precisao Precisão do teste (atributo, perícia ou habilidade).
   * @param {string} label Rótulo exibido no chat.
   * @param {number|null} dif Dificuldade (null = teste sem Dif definida).
   * @returns {{roll, dados, critico, erroCritico, sucesso, grau}}
   */
  async rollTeste(precisao, label, dif = null, opts = {}) {
    const roll = new Roll(`2d8 + ${precisao}`, this.getRollData());
    await roll.evaluate();
    // Soma dos dois d8 (sem a precisão): define crítico e grau.
    const dados = roll.dice[0]?.total ?? 0;
    // v2.26.0 — Margem de crítico da arma (LB p. 129): o padrão é 15–16,
    // mas algumas armas têm margem maior (ex.: Cimitarra 14–16). O
    // chamador passa `criticoMin`; "—" (sem margem) vira 17 (nunca).
    const criticoMin = Number(opts.criticoMin ?? 15) || 15;
    const critico = dados >= criticoMin;
    const erroCritico = dados <= 3;
    const sucesso = critico || (!erroCritico && dif !== null && roll.total >= dif);
    const grau = erroCritico ? 0 : grauDeDano(dados);
    // v2.29.0 — Teste oposto (LB p. 249): sem Dif fixa, o sucesso só é
    // decidido na comparação com o outro teste — o rótulo não declara
    // "Sucesso"/"Fracasso" (o confronto decide depois).
    // v2.64.1 — sem Dif (ataque sem alvo) não há Fracasso nem grau
    // a declarar: o confronto com a defesa decide depois.
    const resultado = opts.confronto ? "Confronto" : critico ? "Acerto Crítico" : erroCritico ? "Erro Crítico" : dif === null ? "" : sucesso ? "Sucesso" : "Fracasso";
    if (!opts.semMensagem) await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${label}${resultado ? ` — ${resultado}` : ""}${dif !== null ? ` (Dif ${dif})` : ""}${grau && dif !== null ? ` — Grau ${grau}` : ""}`,
      messageMode: this._modoMensagemInformativa()
    });
    return { roll, dados, critico, erroCritico, sucesso, grau };
  }

  /**
   * Teste de atributo: 2d8 + Precisão do atributo (LB p. 248).
   * v2.41.0 bloco 3 — Resistência Maior (LB p. 76): se o atributo é
   * o escolhido na aptidão e o teste não foi falha crítica, uma
   * mensagem com o botão de refazer o teste segue a rolagem. O
   * livro fala em "teste de resistência desse atributo que tenha
   * recém realizado" — o sistema não sabe se esta rolagem genérica
   * foi de resistência (veneno, sufocamento, efeito…), por isso o
   * botão é OFERECIDO e quem decide clicar é o jogador/mestre; o
   * rótulo diz a condição. Sem custo nem limite por dia/cena no
   * texto — nada é cobrado; uma re-rolagem por teste (a segunda
   * rolagem é a que vale, mesmo pior; o botão some depois do uso).
   * Defesas do fluxo ataque-vs-defesa (Esquiva/Bloqueio/Antecipar/
   * Defender com Técnica) são testes de habilidade, não de
   * resistência de atributo — a Resistência Maior não entra nelas.
   * @param {string} id Atributo ("for"|"des"|"agi"|"per"|"int"|"vig"|"esp").
   * @param {{dif?:number|null, label?:string, oferecerResistenciaMaior?:boolean}} opts
   */
  async rollAtributo(id, { dif = null, label = null, oferecerResistenciaMaior = true } = {}) {
    const nome = ATRIBUTOS.find((a) => a.id === id)?.nome ?? id;
    // v3.14.0 — Debilitado/Ofuscado/Amedrontado no teste (LB p. 276–278)
    const condicaoTeste = this._modificadorAtaqueTesteCondicoes("teste");
    const precisao = this.precisaoAtributo(id) + condicaoTeste.valor;
    const rotulo = (label || nome) + (condicaoTeste.nota ? ` (${condicaoTeste.nota})` : "");
    const res = await this.rollTeste(precisao, rotulo, dif);
    if (oferecerResistenciaMaior && !res.erroCritico && this.temResistenciaMaior(id)) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Resistência Maior (${nome})`,
        content: `<p><button type="button" data-sns-rerolar-resistencia data-ator-id="${this.id}">Resistência Maior: refazer o teste de resistência de ${escaparHtmlChat(nome)}</button> — se o teste recém-realizado foi de resistência, você pode refazê-lo e deve aceitar a segunda rolagem, mesmo que seja pior (LB p. 76).</p>`,
        flags: { "shinobi-no-sho": { tipo: "resistencia-maior", atorId: this.id, atributo: id, precisao, dif, label: rotulo, totalOriginal: res.roll?.total ?? null, dadosOriginal: res.dados, usada: false } },
        messageMode: "public"
      });
    }
    return res;
  }

  /**
   * v3.14.0 — Teste de perícia (ficha/HUD chamam aqui, não rollTeste
   * direto): Debilitado/Ofuscado/Amedrontado entram com nota no
   * rótulo, teto −3/−2 igual à defesa. Ofuscado "salvo ações sem
   * visão" (LB p. 278): a marca não prova a ação — vale a penalidade
   * e a nota diz o porquê (TODO: escopo sem visão por perícia).
   */
  async rollPericia(id, { dif = null, label = null, semMensagem = false } = {}) {
    const nome = PERICIAS.find((p) => p.id === id)?.nome ?? id;
    const condicaoTeste = this._modificadorAtaqueTesteCondicoes("teste");
    const rotulo = (label || nome) + (condicaoTeste.nota ? ` (${condicaoTeste.nota})` : "");
    const precisao = this.periciaEfetiva(id) + condicaoTeste.valor;
    const res = await this.rollTeste(precisao, rotulo, dif, { semMensagem });
    // v3.15.0 — Perícia Inata (LB p. 76): oferta no card, sem impor.
    await this._oferecerPericiaInata(id, precisao, rotulo, dif, res);
    return res;
  }

  /** Tem Perícia Inata na perícia `id` (escolha estruturada, LB p. 76)? */
  temPericiaInata(id) {
    return this.aptidoes().some((i) => {
      const e = escolhaAptidaoGenerica(i);
      return e?.aptidaoId === "periciaInata" && e.escolhaId === id;
    });
  }

  /** v3.15.0 — Card de oferta da Perícia Inata (mesmo padrão da
   * Resistência Maior): refazer 1×, segunda rolagem vale, sem falha
   * crítica no primeiro (LB p. 76). Quem clica decide. */
  async _oferecerPericiaInata(periciaId, precisao, rotulo, dif, res, { concedida = false } = {}) {
    const escolhaId = this.temPericiaInata(periciaId) || concedida ? periciaId : "";
    if (!podeRerolarPericiaInata({ escolhaId, periciaId, erroCritico: !!res?.erroCritico }))
      return false;
    const nome = PERICIAS.find((p) => p.id === periciaId)?.nome ?? periciaId;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Perícia Inata (${nome})`,
      content: `<p><button type="button" data-sns-rerolar-pericia-inata data-ator-id="${this.id}">Perícia Inata: refazer o teste de ${escaparHtmlChat(nome)}</button> — refazer uma vez, aceitando a segunda rolagem mesmo que pior (LB p. 76).</p>`,
      flags: { "shinobi-no-sho": { tipo: "pericia-inata", atorId: this.id,
        periciaId, precisao, dif, label: rotulo,
        totalOriginal: res?.roll?.total ?? null, dadosOriginal: res?.dados ?? null,
        concedida: !!concedida, usada: false } },
      messageMode: "public"
    });
    return true;
  }

  /** v3.15.0 — Re-rolagem da Perícia Inata pelo card (claim/uma vez). */
  static async rerolarPericiaInataChat(msg) {
    return ShinobiActor._comTravaChat(msg, "rerolarPericiaInata",
      () => ShinobiActor._rerolarPericiaInataChat(msg));
  }
  static async _rerolarPericiaInataChat(msg) {
    const f = msg?.flags?.["shinobi-no-sho"] ?? null;
    if (!f || f.tipo !== "pericia-inata") return null;
    if (f.usada) { ui.notifications?.warn("Perícia Inata: este teste já foi refeito — vale a segunda rolagem (LB p. 76)."); return null; }
    const ator = ShinobiActor._atorPorReferencia(f.atorUuid, f.atorId);
    if (!ator) { ui.notifications?.warn("Perícia Inata: ator não encontrado."); return null; }
    if (!ShinobiActor._gateBotaoChat(ator, "refazer o teste de perícia dele")) return null;
    if (!f.concedida && !ator.temPericiaInata(f.periciaId)) {
      ui.notifications?.warn(`Perícia Inata: ${ator.name} não tem a aptidão para esta perícia (LB p. 76).`);
      return null;
    }
    if (f.dadosOriginal !== null && f.dadosOriginal !== undefined && Number(f.dadosOriginal) <= 3) {
      ui.notifications?.warn("Perícia Inata: não pode ser usada se o primeiro teste foi falha crítica (LB p. 76).");
      return null;
    }
    const claim = await ShinobiActor._reivindicarChatAtor(ator, msg, "rerolarPericiaInata");
    if (!claim) { ui.notifications?.warn("Perícia Inata já usada neste teste."); return null; }
    try { await msg.update({ "flags.shinobi-no-sho.usada": true }); }
    catch { await ShinobiActor._liberarClaimChatAtor(ator, msg, "rerolarPericiaInata", "aberto", claim); return null; }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].usada = true;
    const precisao = Number(f.precisao) || 0;
    const roll = new Roll(`2d8 + ${precisao}`, ator.getRollData?.() ?? {});
    await roll.evaluate();
    const dados = roll.dice?.[0]?.total ?? 0;
    const critico = dados >= 15, erroCritico = dados <= 3;
    const dif = (f.dif === null || f.dif === undefined) ? null : Number(f.dif);
    const sucesso = critico || (!erroCritico && dif !== null && roll.total >= dif);
    const resultado = critico ? "Acerto Crítico" : erroCritico ? "Erro Crítico"
      : dif === null ? "compare com a Dif" : sucesso ? "Sucesso" : "Fracasso";
    await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: ator }),
      flavor: `${f.label || f.periciaId} — Perícia Inata (teste refeito) — ${resultado}${dif !== null ? ` (Dif ${dif})` : ""}`,
      messageMode: ator._modoMensagemInformativa() });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: ator }),
      flavor: "Perícia Inata — segunda rolagem vale",
      content: `<p>Perícia Inata (LB p. 76): original <strong>${f.totalOriginal ?? "?"}</strong>, refeito <strong>${roll.total}</strong>. Vale a segunda rolagem, mesmo que pior${dif !== null ? ` — ${sucesso ? "sucesso" : "fracasso"} contra a Dif ${dif}` : " (a mesa compara com a Dif)"}.</p>`,
      flags: { "shinobi-no-sho": { tipo: "pericia-inata-resultado", atorId: ator.id,
        periciaId: f.periciaId, total: roll.total, dados, sucesso: dif === null ? null : sucesso, dif } },
      messageMode: "public" });
    await ShinobiActor._concluirClaimChatAtor(ator, msg, "rerolarPericiaInata", "usado", claim);
    return { total: roll.total, dados, sucesso: dif === null ? null : sucesso };
  }

  /**
   * Ataque com CC ou CD contra uma defesa.
   * Dif do alvo = 9 + precisão do alvo (LB p. 249); contra Esquiva, o
   * defensor não rola — a Dif é 9 + ESQ (LB p. 255–256).
   * A precisão é a EFETIVA (habilidadeEfetiva): Acuidade, Especialista
   * (opts.categoria) e Maestria (opts.poder) entram aqui.
   * @param {"cc"|"cd"} habilidadeId
   * @param {{difAlvo:number, danoBase:number, label:string, categoria?:string, poder?:string, bonusPrecisao?:number, tipoDano?:string}} opts
   *   bonusPrecisao: penalidade/bônus direto na precisão (ex.: Puxar
   *   Projétil com Kousen: −2, LB p. 132).
   *   tipoDano: "Corte", "Esmagamento" ou "Perfuração" — só usado
   *   com a Especialização de Crítico ligada (GAS p. 96).
   *   notaConfronto: texto do Confronto de Elementos (LB p. 90) —
   *   v2.2.0, passado por quem chamou (ex.: ShinobiItem.usar()).
   *   camuflagem: { tipo: "parcial"|"total", falhaMax: 2|4, rerolarErro }
   *   — v2.18.0, passado pelo HUD quando o alvo está em névoa
   *   (LB p. 273): após o acerto, 1d8 ≤ falhaMax erra o ataque.
   */
  /** v2.90.0 — Golpes do Ataque Múltiplo ativo (null sem modo/manobra especial/área/investida). */
  _golpesMultiplo(habilidadeId, opts = {}) {
    if (opts._golpeMultiplo || opts.ehManobraEspecial || opts.area || opts.investida) return null;
    const modo = lerModos(this).ataqueMultiplo;
    if (!modo || (habilidadeId !== "cc" && habilidadeId !== "cd")) return null;
    return Number(modo.golpes) === 3 ? 3 : 2;
  }
  async _executarMultiplo(habilidadeId, opts, fn) {
    const golpes = this._golpesMultiplo(habilidadeId, opts);
    if (!golpes) return null;
    const preparo = this._prepararAtaque(habilidadeId, opts);
    if (preparo.vetado) return { erroCritico: false, sucesso: false, grau: 0, danoFinal: 0, critico: false, vetado: true, motivo: preparo.motivo };
    // v2.96.0 — Cada golpe gasta o seu; sem estoque p/ todos, nao rola.
    if (preparo.consumoProjeteis
      && preparo.consumoProjeteis.estoque < preparo.consumoProjeteis.quantidade * golpes) {
      return { erroCritico: false, sucesso: false, grau: 0, danoFinal: 0, critico: false, vetado: true, motivo: "" };
    }
    const bases = dividirDanoBaseAtaqueMultiplo(preparo.base, golpes);
    const resultados = [];
    for (let i = 0; i < golpes; i++) {
      const clone = { ...preparo, base: bases[i], modosConsumidos: i === 0 ? preparo.modosConsumidos : [], consumoProjeteis: preparo.consumoProjeteis ? { ...preparo.consumoProjeteis, consumido: false } : null, notaFinal: [preparo.notaFinal, `Ataque Múltiplo (LB p. 68–69): golpe ${i + 1}/${golpes}, dano base ${preparo.base} dividido ${bases.join("+")}.`].filter(Boolean).join(" ") };
      resultados.push(await fn({ ...opts, danoBase: bases[i], preparo: clone, preparoFixo: clone, _golpeMultiplo: { golpe: i + 1, golpes }, label: `${opts.label || preparo.nomeHab} — golpe ${i + 1}/${golpes}` }));
    }
    return { multiplo: true, golpes, bases, resultados, danoFinal: resultados.reduce((t, r) => t + (Number(r?.danoFinal) || 0), 0) };
  }
  async rollAtaque(habilidadeId, { difAlvo, danoBase, label, categoria, poder, bonusPrecisao = 0, tipoDano = "", notaConfronto = "", ajusteGrau = 0, motivoAjusteGrau = "", nota = "", camuflagem = null, desarmado = null, ehManobraEspecial = false, tamanhoAtacanteId = null, armaNome = null, armaId = null, distancia = null, acaoCompleta = false, danoFixo = 0, letal = true, vitimaId = null, vitimaUuid = null, defensor = null, alvos = null, preparoFixo = null, _golpeMultiplo = null }) {
    if (!_golpeMultiplo) { const m = await this._executarMultiplo(habilidadeId, { difAlvo, danoBase, label, categoria, poder, bonusPrecisao, tipoDano, notaConfronto, ajusteGrau, motivoAjusteGrau, nota, camuflagem, desarmado, ehManobraEspecial, tamanhoAtacanteId, armaNome, armaId, distancia, acaoCompleta, danoFixo, letal, vitimaId, vitimaUuid, defensor, alvos }, (o) => this.rollAtaque(habilidadeId, o)); if (m) return m; }
    // v2.29.0 — O ataque é preparado (sem gravar), os modos são
    // consumidos, o teste é rolado e o dano é calculado — os mesmos
    // passos que o fluxo ataque-vs-defesa usa (ver
    // iniciarFluxoAtaqueDefesa). Sem alvo mirado, o fluxo não entra:
    // o acerto é comparado com a defesa do alvo pelo mestre/jogador
    // (teste contra teste, LB p. 249).
    const preparo = preparoFixo ?? this._prepararAtaque(habilidadeId, { difAlvo, danoBase, label, categoria, poder, bonusPrecisao, tipoDano, notaConfronto, ajusteGrau, motivoAjusteGrau, nota, camuflagem, desarmado, ehManobraEspecial, tamanhoAtacanteId, armaNome, armaId, distancia, acaoCompleta });
    if (preparo.vetado) {
      return { erroCritico: false, sucesso: false, grau: 0, danoFinal: 0, critico: false, vetado: true, motivo: preparo.motivo };
    }
    await this._consumirModosAtaque(preparo);
    const res = await this.rollTeste(preparo.precisao, `${label || preparo.nomeHab}`, difAlvo ?? null, { criticoMin: preparo.criticoMin });
    // v3.14.0 — próximo ataque do beneficiário contra a vítima consome
    // o Fintado (LB p. 263), acertando ou não.
    const vitimaFinta = (vitimaUuid || vitimaId) ? ShinobiActor._atorPorReferencia(vitimaUuid, vitimaId) : (defensor ?? null);
    if (vitimaFinta) await vitimaFinta.consumirFintadoContra?.(this, habilidadeId);
    const dano = this._calcularDanoAtaque(preparo, res, { difAlvo, ajusteGrau, motivoAjusteGrau, poder, danoFixo });
    let danoFinal = dano.danoFinal;
    let notaCamuflagem = "";
    let camuflagemFalhou = false;
    if (camuflagem?.falhaMax) {
      const cam = await this._rolarCamuflagem(camuflagem, dano.acertou, dano.criticoEfetivo);
      notaCamuflagem = cam.nota;
      if (cam.falhou) { danoFinal = 0; camuflagemFalhou = true; }
    }
    const defesa = dano.criticoEfetivo ? (letal ? "O alvo não tem direito a teste de defesa e sempre fica sangrando (acerto crítico, LB p. 250, 258)." : "O alvo não tem direito a teste de defesa (acerto crítico, LB p. 250); dano não-letal não causa Sangrando (LB p. 258).") : "";
    const vitima = (vitimaUuid || vitimaId) ? ShinobiActor._atorPorReferencia(vitimaUuid, vitimaId) : (defensor ?? null);
    const alvosAtaque = Array.isArray(alvos) && alvos.length ? alvos : (vitima?.name ? [vitima.name] : this._nomesAlvosMarcados());
    const propostaDano = ShinobiActor._propostaDano(vitima, danoFinal, { critico: dano.criticoEfetivo, letal });
    const criticoEsp = dano.criticoEfetivo ? this._notaCriticoEspecializado(tipoDano, danoBase) : "";
    // v2.29.0 — Técnica Eficiente (LB p. 74): o botão de re-rolagem
    // do grau vive na mensagem de dano, só quando o ataque foi uma
    // técnica, acertou e o atacante tem a aptidão (Esp/Int 10). O
    // custo (ação de movimento) é manual — o sistema não controla
    // ações restantes; o botão só pode ser usado uma vez por acerto.
    const poderNome = typeof poder === "string" ? poder : (poder?.nome ?? poder?.id ?? "");
    const podeReRolarGrau = dano.acertou && !camuflagemFalhou && poderNome !== "" && this.temTecnicaEficiente();
    const botaoReRolarGrau = podeReRolarGrau ? `<p><button type="button" data-sns-rerolar-grau data-atacante-id="${this.id}">Técnica Eficiente: re-rolar o grau (ação de movimento, LB p. 74)</button></p>` : "";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${this.name} ataca${alvosAtaque.length ? ` ${alvosAtaque.join(", ")}` : ""} — ${label || preparo.nomeHab}`,
      content: `${cartaoAtaqueHtml({ atacante: this.name, arma: this._armaDoAtaque(preparo, label, poderNome), alvos: alvosAtaque, danoBase: dano.danoBaseEfetivo, grau: dano.grauEfetivo, grauTexto: dano.grauTexto, danoFixo: dano.danoFixoEfetivo ?? 0, danoTotal: danoFinal })}${notaConfronto ? `<p>${escaparHtmlChat(notaConfronto)}</p>` : ""}${preparo.notaFinal ? `<p>${escaparHtmlChat(preparo.notaFinal)}</p>` : ""}${dano.notaCriticoAtemi ? `<p>${escaparHtmlChat(dano.notaCriticoAtemi)}</p>` : ""}${notaCamuflagem ? `<p>${escaparHtmlChat(notaCamuflagem)}</p>` : ""}${defesa ? `<p>${escaparHtmlChat(defesa)}</p>` : ""}${criticoEsp}${botaoReRolarGrau}${ShinobiActor._htmlPropostaDano(vitima, danoFinal, { critico: propostaDano?.critico, letal: propostaDano?.letal })}`,
      flags: { "shinobi-no-sho": { tipo: "ataque", habilidade: habilidadeId, danoFinal, grau: dano.grauEfetivo, grauBase: dano.grauBase, critico: dano.criticoEfetivo, danoBaseEfetivo: dano.danoBaseEfetivo, ajusteGrau, motivoAjusteGrau, grauMinimo: dano.grauMinimo, atacanteId: this.id, atacanteUuid: this.uuid ?? "", tecnicaEficienteUsada: false, danoFixoEfetivo: dano.danoFixoEfetivo ?? 0, propostaDano } },
      messageMode: "public"
    });
    return { ...res, sucesso: dano.acertou, critico: dano.criticoEfetivo, danoFinal, grauEfetivo: dano.grauEfetivo };
  }

  /**
   * v2.29.0 — Prepara um ataque SEM gravar nada: vetos (Yamata,
   * alcance), tamanho, postura, modos (só calculados — o consumo vive
   * em _consumirModosAtaque), Usar Arma, crítico, pré-requisitos e
   * penalidade de alcance. Devolve o preparo (precisão, base, notas)
   * ou { vetado: true, motivo }. O teto global de penalidades
   * (LB p. 252: −3 por teste, −2 com Instinto de Batalha Nv 2, LB
   * p. 244) é aplicado aqui, sobre [postura, modos, Usar Arma,
   * alcance, min(0, bonusPrecisao)]; bônus (tamanho, bonusPrecisao
   * positivo) ficam fora do teto. O fluxo ataque-vs-defesa e o
   * rollAtaque usam o mesmo preparo.
   */
  _prepararAtaque(habilidadeId, { difAlvo, danoBase, label, categoria, poder, bonusPrecisao = 0, tipoDano = "", notaConfronto = "", ajusteGrau = 0, motivoAjusteGrau = "", nota = "", camuflagem = null, desarmado = null, ehManobraEspecial = false, tamanhoAtacanteId = null, armaNome = null, armaId = null, distancia = null, acaoCompleta = false }) {
    // v2.22.0 — Yamata no Jutsu (H2 p. 40–41): na forma de serpente,
    // incapaz de usar qualquer arma ou técnica além das do poder Hebi
    // Ninpou (executadas sem selos e sem penalidade por combate
    // próximo). Ataque desarmado é permitido (não é arma nem técnica).
    // O veto devolve um resultado "vetado" (0 de dano) para os
    // chamadores não quebrarem — o aviso explica o motivo.
    if (this.modoAtivo("yamataNoJutsu")) {
      const usaArma = categoria != null && categoria !== "" && categoria !== "desarmado";
      const poderNome = typeof poder === "string" ? poder : (poder?.nome ?? poder?.id ?? "");
      const usaTecnica = poderNome !== "" && !/hebi/i.test(poderNome);
      if (usaArma || usaTecnica) {
        const motivo = usaArma
          ? "Na forma Yamata no Jutsu, o personagem não pode usar armas (H2 p. 40–41)."
          : `Na forma Yamata no Jutsu, o personagem só pode usar técnicas do Hebi Ninpou (H2 p. 40–41) — "${poderNome}" não é uma delas.`;
        try { ui.notifications.warn(motivo); } catch { /* sem ui no teste */ }
        return { vetado: true, motivo };
      }
    }
    // v2.22.0 — Regra de tamanho (LB p. 272): +1 em CC e CD para cada
    // 2 categorias de diferença ao atacar um alvo maior; só vale
    // quando o alvo defende com Esquiva, Bloqueio ou Antecipar (o
    // sistema rola sempre contra a Dif 9 + ESQ — a defesa Defender
    // com Técnica fica para o fluxo de defesa da v2.27.0). Sem alvo
    // mirado, sem bônus. O bônus NÃO se soma à regra de manobra
    // especial (o defensor ganha +1 por categoria maior, LB p. 267–
    // 268) — as duas valem juntas: a de ataque entra na precisão do
    // atacante e a de manobra entra na Dif (ver rollManobraEspecial).
    // Regra nº 7: o alvo não pode bloquear ataques de inimigos 2+
    // categorias maiores — aviso na mensagem. Regra nº 9: a partir
    // de Imenso, se todos os inimigos à frente dentro do alcance CC
    // forem 3+ categorias menores, ataca todos de uma vez (o mestre
    // confirma; o sistema só verifica o alvo mirado).
    let bonusTamanho = 0;
    let notaTamanho = "";
    const alvoTamanhoId = this._alvoMiradoTamanhoId();
    // v2.22.0 — `tamanhoAtacanteId`: o tamanho de quem ataca (por
    // padrão, o do ator; os Membros de Ferro atacam com o tamanho do
    // membro, H2 p. 67–69).
    const tamanhoAtacante = tamanhoAtacanteId ?? this.tamanhoEfetivoId();
    if (alvoTamanhoId) {
      bonusTamanho = ajusteAtaquePorTamanho(tamanhoAtacante, alvoTamanhoId);
      if (bonusTamanho > 0) notaTamanho = `Tamanho (LB p. 272): alvo maior — +${bonusTamanho} de precisão no ataque.`;
      if (!podeBloquear(tamanhoAtacante, alvoTamanhoId)) notaTamanho += `${notaTamanho ? " " : ""}Tamanho (LB p. 272): o alvo não pode bloquear este ataque (atacante 2+ categorias maior).`;
      if (habilidadeId === "cc" && podeAtacarTodosImenso(tamanhoAtacante) && (indiceTamanho(tamanhoAtacante) - indiceTamanho(alvoTamanhoId)) >= 3) notaTamanho += `${notaTamanho ? " " : ""}Tamanho (LB p. 272): Imenso+ contra alvo 3+ categorias menor — se TODOS os inimigos à frente dentro do alcance CC forem 3+ categorias menores, este ataque atinge todos com um só teste de CC (sem aptidões de manobra); o mestre confirma.`;
    }
    // v2.6.0 — Lutar na Defensiva (LB p. 265): −3 de precisão no
    // ataque corporal (−2 com Combate Defensivo, GAS p. 23–30). A
    // penalidade vale para TODO ataque de CC enquanto a postura
    // estiver ativa — inclusive manobras especiais (o −2 da manobra
    // soma com a penalidade da postura).
    let penalidadePostura = 0;
    if (habilidadeId === "cc" && this.postura() === "defensiva") {
      penalidadePostura = penalidadePosturaDefensiva(this.temAptidao("combateDefensivo"));
    }
    // v2.21.0 — Modos de aptidão (LB p. 58–60, 68–69, 70):
    // declarados antes do ataque, consumidos pelo próximo ataque
    // de CC que se qualifica. `desarmado` explícito prevalece;
    // sem ele, desarmado = sem poder e sem arma corpo-a-corpo
    // equipada (a categoria "desarmado" vem do HUD). Ataque à
    // distância não consome os modos. O bônus de dano soma na
    // base (decisão SM4); o +3 de Esquiva do Combate Defensivo
    // passa a valer até o início do próximo turno.
    let base = danoBase;
    let ehDesarmado = false;
    let penalidadeModos = 0;
    let notaModos = "";
    let notaBunbun = "";
    let modosConsumidos = [];
    let esquivaModo = false;
    let bunbunBaika = false;
    if (habilidadeId === "cc" || habilidadeId === "cd") {
      ehDesarmado = desarmado ?? (!poder && (categoria === "desarmado" || (categoria == null && typeof this.armaCorpoACorpoEquipada === "function" && !this.armaCorpoACorpoEquipada())));
      const efeitos = efeitosModosAptidaoAtaque(lerModos(this), { habilidadeId, desarmado: ehDesarmado, ehManobraEspecial });
      penalidadeModos = efeitos.penalidade; bonusPrecisao += efeitos.bonusPrecisao ?? 0;
      base = Math.max(0, (Number(danoBase) || 0) + efeitos.bonusDano);
      notaModos = efeitos.notas.join(" ");
      modosConsumidos = efeitos.consumidos;
      esquivaModo = !!efeitos.esquiva;
      // v2.22.0 — Bunbun Baika (LB p. 152–153): o efeito dura até o
      // próximo ataque corpo-a-corpo ou manobra especial; o +1 em
      // Força já entrou no dano base (danoBaseCorporal) e o +1 de
      // precisão das manobras entra em rollManobraEspecial. Consome
      // aqui; na manobra, a nota de precisão vive em
      // rollManobraEspecial, não aqui.
      bunbunBaika = this.modoAtivo("bunbunBaika");
      if (bunbunBaika && !ehManobraEspecial) notaBunbun = "Bunbun Baika (LB p. 152–153): braço/perna expandido para Grande — +1 em Força no dano, alcance CC 2 m. O efeito se encerra após este ataque.";
    }
    // v2.24.0 — Usar Arma (LB p. 263): −3 de precisão no ataque
    // com arma marcial sem a aptidão Usar Arma correspondente
    // (ou o Espadachim do Samurai, para espadas). Só vale para as
    // armas da Tabela de Armas; armas especiais fora da tabela
    // continuam manuais.
    // v2.26.0 — vale também para o ataque à distância (Arco Composto,
    // Besta Pesada e Fuuma Shuriken são marciais): o livro não restringe
    // a penalidade ao corpo a corpo (LB p. 263).
    // v3.56.0 (Onda 47): armaId manda (renomeada mantém Usar Arma/
    // crítico/pré-req/alcance, LB p. 128–139, 263); nome só legado.
    const entradaArma = armaId ? armaTabelaPorId(armaId)
      : (armaNome ? armaTabelaPorNome(armaNome) : null);
    let penalidadeUsarArma = 0;
    let notaUsarArma = "";
    if (entradaArma) {
      penalidadeUsarArma = this._penalidadeUsarArma(entradaArma);
      if (penalidadeUsarArma) notaUsarArma = `Usar Arma (LB p. 263): ${armaNome} é uma arma marcial e o ator não tem a aptidão Usar Arma correspondente — −3 de precisão.`;
    }
    // v2.26.0 — Margem de crítico da arma (LB p. 129) + Crítico
    // Aprimorado (LB p. 58–60; GAS p. 23–30, revisão: com Especialista
    // na arma — ou no combate desarmado — o crítico sai com 1 ponto a
    // menos; não acumula com outro bônus do mesmo tipo). A Kage Fushä
    // não recebe Crítico Aprimorado nem qualquer outro do mesmo tipo
    // (LB p. 132).
    let criticoMin = 15;
    let notaCritico = "";
    const idArma = entradaArma?.id ?? "";
    if (entradaArma) {
      const margemArma = criticoMinArma(entradaArma);
      if (margemArma != null) criticoMin = margemArma;
    }
    const ehKageFusha = idArma === "fuumaKageFusha";
    if (!ehKageFusha && this.temAptidao("criticoAprimorado") && this._bonusEspecialista(categoria, armaNome) > 0) {
      criticoMin = criticoAprimoradoMargem(criticoMin);
      notaCritico = `Crítico Aprimorado (GAS p. 23–30): margem de crítico ${criticoMin}–16 (arma com Especialista).`;
    }
    // v2.26.0 — Regras da arma no ataque (LB p. 128–134).
    // v2.82.0 — pré-requisito não aparece no cartão de dano (pedido
    // Ricardo, print do Golpear desarmado); só a mecânica fica. Tantō
    // sem o pré-req: dano
    // base −1 (LB p. 134). Florete sem Acuidade: dano base −1 (LB p. 131).
    // Machado Grande com ação completa: +1 dano de arma (LB p. 133).
    // Fuuma Shuriken Gigante: o alvo atingido testa Vigor ou fica Caído.
    let notaArma = "";
    let ajusteDanoArma = 0;
    if (entradaArma) {
      const verif = verificarPreRequisitosArma(entradaArma, this.atributo("for"), this.atributo("des"), (id) => this.temAptidao(id));
      ajusteDanoArma -= verif.danoBasePenalidade;
      if (idArma === "florete" && !this.temAptidao("acuidade")) {
        ajusteDanoArma -= 1;
        notaArma += `${notaArma ? " " : ""}Florete sem Acuidade: −1 de dano base (LB p. 131).`;
      }
      if (idArma === "machadoGrande" && acaoCompleta) {
        ajusteDanoArma += 1;
        notaArma += `${notaArma ? " " : ""}Machado Grande com ação completa: +1 dano de arma; sem aptidões de manobra dessa forma (LB p. 133).`;
      }
      if (idArma === "fuumaGigante") {
        notaArma += `${notaArma ? " " : ""}Fuuma Shuriken Gigante: o alvo atingido testa Vigor (Dif ${7 + (this.atributo("des") ?? 0)}) ou fica Caído (LB p. 131).`;
      }
    }
    if (ajusteDanoArma !== 0) base = Math.max(0, base + ajusteDanoArma);
    // v2.78.0 — Dano Extra (LB p. 58–60) soma na base, na
    // categoria escolhida; poder/manobra especial não recebem
    // (só ataques com dano de arma). Desarmado conta se a
    // categoria escolhida for desarmado.
    let notaDanoExtra = "";
    if (!poder && !ehManobraEspecial) {
      const categoriaDanoExtra = categoria ?? (ehDesarmado ? "desarmado" : null);
      const bonusDanoExtra = this._bonusDanoExtra(habilidadeId, categoriaDanoExtra, armaNome);
      if (bonusDanoExtra) {
        base = Math.max(0, base + bonusDanoExtra);
        notaDanoExtra = `Dano Extra (LB p. 58–60): +${bonusDanoExtra} de dano base.`;
      }
    }
    // v2.26.0 — Penalidade de alcance (LB p. 129): até ×2 do alcance
    // −1; até ×4 −3; além disso não pode atacar (aviso + retorno).
    // No corpo a corpo, só vale para a Lança arremessada (LB p. 132:
    // arremessar a lança usa CC com dano de Força) quando o alvo está
    // além do alcance corpo a corpo — aí é arremesso, não golpe.
    let penalidadeAlcanceValor = 0;
    let notaAlcance = "";
    if (entradaArma && distancia != null) {
      const alcance = alcanceEfetivoArma(entradaArma, this.atributo("des"));
      const ehArremessoCC = habilidadeId === "cc" && idArma === "lanca" && distancia > this.alcanceCC();
      if (alcance > 0 && (habilidadeId === "cd" || ehArremessoCC)) {
        const resAlcance = penalidadeAlcance(distancia, alcance);
        if (!resAlcance.podeAtacar) {
          try { ui.notifications.warn(resAlcance.nota); } catch { /* sem ui no teste */ }
          return { vetado: true, motivo: resAlcance.nota };
        }
        penalidadeAlcanceValor = resAlcance.penalidade;
        notaAlcance = resAlcance.nota;
      }
    }
    // v2.26.0 — Daisho (LB p. 132): benefícios da Katana (ex.:
    // Especialista) valem para a Wakizashi — a nota explica o +1
    // quando ele vem daí (o bônus em si vive em _bonusEspecialista).
    let notaDaisho = "";
    if (idArma === "wakizashi") {
      const temEspKatana = this._categoriasAptidao("especialista").some((c) => (c ?? "").toLowerCase().includes("katana"));
      if (temEspKatana) notaDaisho = "Daisho (LB p. 132): benefícios da Katana (Especialista) valem para a Wakizashi.";
    }
    // v2.29.0 — Teto global de penalidades (LB p. 252): as
    // penalidades de fontes diferentes somam até −3 por teste
    // (−2 com Instinto de Batalha Nv 2, LB p. 244). O bônus de
    // tamanho nunca é negativo e fica fora do teto.
    const tetoPenalidade = this.nivelInstintoBatalha() >= 2 ? -2 : -3;
    // v3.14.0 — penalidades de condição no ataque (LB p. 276–278) no
    // MESMO teto das demais fontes, igual à defesa; nota no cartão.
    const condicaoAtaque = this._modificadorAtaqueTesteCondicoes(habilidadeId === "cc" ? "ataque-cc" : "ataque-cd");
    const penalidades = limitarPenalidade([penalidadePostura, penalidadeModos, penalidadeUsarArma, penalidadeAlcanceValor, Math.min(0, bonusPrecisao), ...condicaoAtaque.valores], tetoPenalidade);
    const precisao = this.habilidadeEfetiva(habilidadeId, { categoria, poder, armaNome }) + bonusTamanho + Math.max(0, bonusPrecisao) + penalidades;
    const notaPostura = penalidadePostura ? `Lutar na Defensiva: ${penalidadePostura} de precisão no ataque corporal (LB p. 265).` : "";
    const notaFinal = [nota, notaPostura, notaModos, notaTamanho, notaBunbun, notaUsarArma, notaCritico, notaArma, notaDanoExtra, notaAlcance, notaDaisho, condicaoAtaque.nota].filter(Boolean).join(" ");
    const nomeHab = habilidadeId === "cc" ? "Combate Corporal" : "Combate à Distância";
    // v2.96.0 — Sem estoque p/ o arremesso, o ataque nao acontece
    // (veto silencioso, sem aviso da mecanica ao jogador).
    const consumoProjeteis = this._consumoProjeteisAtaque(habilidadeId, armaNome);
    if (consumoProjeteis && consumoProjeteis.estoque < consumoProjeteis.quantidade) {
      return { vetado: true, motivo: "", consumoProjeteis };
    }
    return {
      habilidadeId, precisao, criticoMin, base, ehDesarmado, modosConsumidos, esquivaModo, bunbunBaika,
      notaFinal, nomeHab, armaNome: armaNome ?? "", categoria: categoria ?? "", poder: poder ?? null,
      ehManobraEspecial: !!ehManobraEspecial, consumoProjeteis
    };
  }

  /**
   * v2.29.0 — Consome os modos do preparo (grava): modos de aptidão
   * usados no ataque e o Bunbun Baika. Separado do preparo para que
   * um veto de alcance não queime os modos (antes, o consumo
   * acontecia antes do veto) e para que o fluxo ataque-vs-defesa só
   * consuma quando a defesa for escolhida e o ataque for rolado.
   */
  async _consumirModosAtaque(preparo) {
    if (!preparo) return;
    // v2.96.0 — Baixa silenciosa dos projeteis no mesmo ponto em
    // que o ataque realmente rola (direto, fluxo, grupo, sem defesa).
    await this._consumirProjeteis(preparo);
    if (preparo.modosConsumidos?.length) {
      const modos = { ...lerModos(this) };
      for (const id of preparo.modosConsumidos) delete modos[id];
      if (preparo.esquivaModo) modos.esquivaCombateDefensivo = this._registroCombateAtual();
      await this._gravarModos(modos);
    }
    if (preparo.bunbunBaika) {
      const modos = { ...lerModos(this) };
      delete modos.bunbunBaika;
      await this._gravarModos(modos);
    }
  }


    // Sem alvo (difAlvo null): não há sucesso/fracasso a declarar — o
    // acerto é comparado com a defesa do alvo pelo mestre/jogador
    // (teste contra teste, LB p. 249). Dano potencial = base × grau.
    // v2.24.0 — Ataque Pesado do Hachimon (LB p. 204–205, 207): o piso
    // de grau e o sucesso automático do 8º Portão vivem em
    // `modos.ataquePesado` (armado por ativarAtaquePesado, limpo no
    // início do próximo turno do ator). O erro crítico (2–3) continua
    // falhando sempre (LB p. 250).
  /**
   * v2.29.0 — Pós-rolagem do ataque: acerto (automático do Hachimon
   * ou pela Dif), grau efetivo (ajuste + piso do Ataque Pesado),
   * crítico efetivo, Golpe Atemi e dano final. `opts.dureza` é a
   * dureza de corpo do alvo (LB p. 274–275: cada ponto reduz o dano
   * base antes do grau; `opts.ignorarDureza` é o quanto o ataque
   * ignora — Juuken, LB p. 157–158); sem alvo, dureza 0 e o dano é
   * o de antes. `opts.acertou` força o acerto (fluxo: o vencedor do
   * teste oposto; sem ele, vale a regra da Dif do rollAtaque).
   * @returns {{acertou, grauEfetivo, grauBase, criticoEfetivo, danoFinal, danoBaseEfetivo, base, grauTexto, notaCriticoAtemi, pisoAplicado, grauMinimo}}
   */
  _calcularDanoAtaque(preparo, res, opts = {}) {
    const { habilidadeId, ehDesarmado, modosConsumidos, ehManobraEspecial } = preparo;
    let base = preparo.base;
    const { ajusteGrau = 0, motivoAjusteGrau = "", poder = null } = opts;
    const pesado = lerModos(this).ataquePesado ?? null;
    const acertoAutomatico = opts.acertoAutomatico ?? !!pesado?.acertoAutomatico;
    const grauMinimo = opts.grauMinimo ?? pesado?.grauMinimo ?? 0;
    const acertou = opts.acertou !== undefined ? !!opts.acertou : (opts.difAlvo == null ? !res.erroCritico : (acertoAutomatico && !res.erroCritico ? true : res.sucesso));
    // v2.5.0 — ajuste de grau (Yojinbo +0,5; Iaigiri +1): o grau
    // efetivo entra no dano final; com decimal, arredonda para cima
    // (regra do Yojinbo, H1 p. 77 — vale para o ajuste inteiro também,
    // já que base × grau inteiro não tem decimal).
    const grauEfetivoBruto = res.grau + (Number(ajusteGrau) || 0);
    // v2.61.0 — crítico (inclusive margem expandida, ex. 14) = grau 4
    // (LB p. 258); antes 14 crítico ficava grau 3.
    const grauCritico = res.critico ? 4 : 0;
    const grauEfetivo = acertou ? Math.max(grauEfetivoBruto, grauMinimo || 0, grauCritico) : grauEfetivoBruto;
    const pisoAplicado = acertou && grauMinimo && grauEfetivo > grauEfetivoBruto;
    // 8º Portão (LB p. 207): com grau 4 garantido, o ataque pesado é
    // um acerto crítico automático (sem defesa do alvo).
    const criticoEfetivo = res.critico || (acertoAutomatico && !res.erroCritico && grauEfetivo >= 4);
    // v2.21.0 — Golpe Atemi (LB p. 70): +2 de bônus de dano no
    // acerto crítico ao atacar sem qualquer aptidão de manobra.
    // Só desarmado, sem poder, sem manobra especial e sem modo
    // consumido neste ataque. O bônus soma na base (decisão SM4).
    // v2.24.0 — com os portões do Hachimon abertos, o bônus é anulado
    // (LB p. 204, "Restrição de Bônus").
    let notaCriticoAtemi = "";
    if (acertou && res.critico && habilidadeId === "cc" && ehDesarmado && !poder && !ehManobraEspecial && !modosConsumidos.length && this.temAptidao("golpeAtemi")) {
      if (this.modoAtivo("hachimon")) {
        notaCriticoAtemi = "Golpe Atemi (LB p. 70): o +2 de bônus de dano no acerto crítico é anulado com os portões do Hachimon abertos (LB p. 204).";
      } else {
        base = Math.max(0, base + 2);
        notaCriticoAtemi = "Golpe Atemi (LB p. 70): acerto crítico sem aptidão de manobra — +2 de bônus de dano.";
      }
    }
    // v2.29.0 — Dureza (LB p. 274–275): reduz o dano BASE antes
    // de multiplicar pelo grau (dano fixo não há aqui — ver TODO em
    // DECISOES-AUTOMACAO.md). O valor multiplicado é devolvido como
    // danoBaseEfetivo (a re-rolagem da Técnica Eficiente o reutiliza).
    // v2.61.0 — dano fixo fora do grau, dureza em dobro contra ele
    // (LB p. 258, 274–275): Meteoros/Dano Contínuo/técnica fixa.
    const durezaRes = danoComDureza(base, Number(opts.dureza) || 0, { danoFixo: Number(opts.danoFixo) || 0, ignorarDureza: Number(opts.ignorarDureza) || 0 });
    const danoBaseEfetivo = acertou ? durezaRes.base : 0;
    const danoFixoEfetivo = acertou ? durezaRes.fixo : 0;
    let danoFinal = acertou ? Math.ceil(danoBaseEfetivo * grauEfetivo) + danoFixoEfetivo : 0;
    const grauTexto = (ajusteGrau || pisoAplicado) ? `Grau ${res.grau}${ajusteGrau ? ` ${ajusteGrau > 0 ? "+" : ""}${ajusteGrau}` : ""} = ${grauEfetivo}${motivoAjusteGrau ? ` (${motivoAjusteGrau})` : ""}${pisoAplicado ? ` (Ataque Pesado: grau mínimo ${grauMinimo}, LB p. 204–205)` : ""}` : `Grau ${res.grau}`;
    return { acertou, grauEfetivo, grauBase: res.grau, criticoEfetivo, danoFinal, danoBaseEfetivo, danoFixoEfetivo, base, grauTexto, notaCriticoAtemi, pisoAplicado, grauMinimo };
  }

  /**
   * v2.18.0 — Camuflagem (LB p. 273): após o acerto (o crítico
   * sempre é bem-sucedido e dispensa o teste), o atacante rola 1d8:
   * parcial falha com ≤ 2, total com ≤ 4. Com Lutar às Cegas
   * (LB p. 56–83; GAS p. 23–30), ao errar o dado, rola de novo.
   * v2.29.0 — extraído de rollAtaque para o fluxo reutilizar.
   * @returns {{nota:string, falhou:boolean}}
   */
  async _rolarCamuflagem(camuflagem, acertou, criticoEfetivo) {
    let notaCamuflagem = "";
    let falhou = false;
    if (acertou && !criticoEfetivo && camuflagem?.falhaMax) {
      const rolarErro = async () => {
        const r = new Roll("1d8", this.getRollData());
        await r.evaluate();
        return r.dice?.[0]?.total ?? r.total ?? 0;
      };
      let erro = await rolarErro();
      if (erro <= camuflagem.falhaMax && camuflagem.rerolarErro) {
        const segundo = await rolarErro();
        notaCamuflagem = `Camuflagem ${camuflagem.tipo} (LB p. 273): 1d8 = ${erro} — falha; Lutar às Cegas: rola de novo: 1d8 = ${segundo}.`;
        erro = segundo;
      } else {
        notaCamuflagem = `Camuflagem ${camuflagem.tipo} (LB p. 273): 1d8 = ${erro} (falha com ≤ ${camuflagem.falhaMax}).`;
      }
      if (erro <= camuflagem.falhaMax) {
        falhou = true;
      } else {
        notaCamuflagem = `Camuflagem ${camuflagem.tipo} (LB p. 273): 1d8 = ${erro} — o ataque passa pela névoa.`;
      }
    }
    return { nota: notaCamuflagem, falhou };
  }


  /**
   * v1.9.0 — Especialização de Crítico (GAS p. 96, regra opcional):
   * em acerto crítico, o tipo de dano da arma define o efeito
   * (Sangrando e Ataque/Defesa Debilitada). Só texto no chat — as
   * condições são aplicadas pelo jogador/mestre. v2.29.0 — extraído
   * de rollAtaque para o fluxo reutilizar.
   */
  _notaCriticoEspecializado(tipoDano, danoBase) {
    let criticoEsp = "";
    if (this.opcaoAtiva("especializacaoCritico")) {
      const ef = efeitoCriticoEspecializado(tipoDano, danoBase);
      if (ef) {
        criticoEsp = `<p>Especialização de Crítico (${tipoDano} — GAS p. 96): ${ef.sangrando > 0 ? `Sangrando ${ef.sangrando} nível${ef.sangrando === 1 ? "" : "s"}. ` : ""}${ef.efeito} ${ef.sangrando > 0 ? ef.estabilizar : ""}</p>`;
      }
    }
    return criticoEsp;
  }
  /**
   * Defesa resistida (Bloqueio com CC, Antecipar com LM — LB p. 255–256).
   * Rola 2d8 + precisão EFETIVA (Reflexos, Intuição, Especialista);
   * quem chama compara com o total do ataque (teste contra teste,
   * LB p. 249). Sem Dif fixa aqui.
   */
  async rollDefesa(habilidadeId, label, opts = {}) {
    // v2.6.0 — Defesa Total (LB p. 265): +3 de Antecipar (LM) até o
    // início do próximo turno. Vale para a defesa de LM (Antecipar e
    // Defender com Técnica); Bloqueio (CC) não recebe o bônus.
    const bonusPostura = habilidadeId === "lm" ? bonusPosturaAntecipar(this.postura()) : 0;
    // v2.29.0 — `bonusPrecisao` (ex.: Flanquear −1, LB p. 263; arma
    // pesada contra bloqueio leve/mediano −1, LB p. 255–256) e
    // `confronto` (teste oposto, LB p. 249). A precisão é devolvida
    // junto (o desempate do teste oposto compara as precisões).
    const precisao = this.habilidadeEfetiva(habilidadeId, opts) + bonusPostura + (Number(opts.bonusPrecisao) || 0);
    const res = await this.rollTeste(precisao, bonusPostura ? `${label || "Defesa"} (+3 Defesa Total)` : (label || "Defesa"), null, { confronto: !!opts.confronto });
    return { ...res, precisao };
  }

  // ------------------------------------------------------------------
  // v2.29.0 — Fluxo ataque-vs-defesa (LB p. 249–250, 255–258, 263,
  // 266–267, 274–275) + Hiraishin/Desaparecer (LB p. 244–247) +
  // Técnica Eficiente (LB p. 74).
  // ------------------------------------------------------------------

  /** Dureza de corpo efetiva: maior entre a derivada (maior fonte vence, LB p. 274–275) e a manual. */
  durezaCorpoEfetiva() {
    const derivada = Number(this.system?.derivados?.durezaCorpo?.valor) || 0;
    const manual = Number(this.system?.recursos?.dureza) || 0;
    return Math.max(derivada, manual);
  }

  /** Nível do talento Instinto de Batalha (0 sem ele); Nv 2 reduz o teto de penalidade para −2 (LB p. 244). */
  nivelInstintoBatalha() {
    // v3.30.0 (Onda 21): id estável (renomear não desliga o teto
    // −2 do Nv 2, LB p. 244); legado sem id resolve pelo catálogo.
    return nivelEfetivoAptidao(this.aptidoes(), "instintoBatalha");
  }

  /** Tem o talento Deus do Trovão (Fuuinjutsu 8, Int 14 — LB p. 244): pode usar o Hiraishin.
   * v3.34.0 (Onda 25): id estável + nome legado — o nome não consta
   * nos catálogos, então temTalento() nunca casava item com id. */
  temHiraishin() { return this.temTalentoId("deusDoTrovao", "Deus do Trovão"); }

  /** Tem a aptidão Técnica Eficiente (Esp/Int 10 — LB p. 74). */
  temTecnicaEficiente() { return this.temTalentoId("tecnicaEficiente") || this.temAptidao("tecnicaEficiente"); }

  /** Ataque Pesado do Hachimon com acerto automático (8º Portão, LB p. 207): pula o prompt de defesa. */
  temAtaquePesadoAutomatico() {
    return !!lerModos(this).ataquePesado?.acertoAutomatico;
  }

  /**
   * Juuken (LB p. 157–158): ignora metade da dureza de corpo passiva
   * do alvo, com máximo de 2 pontos ignorados. O livro não diz como
   * arredondar a metade — arredonda-se para baixo (decisão de
   * implementação, ver DECISOES-AUTOMACAO.md). Só no ataque desarmado
   * com o Juuken.
   */
  _ignorarDureza(alvo, preparo) {
    if (!alvo || !preparo?.ehDesarmado || !this.juuken()) return 0;
    return Math.min(2, Math.floor(alvo.durezaCorpoEfetiva() / 2));
  }

  /**
   * v2.37.0 — Modificador de precisão da defesa pelas condições
   * marcadas no defensor (status sns-*, LB p. 275–278), dentro e
   * fora de área. Componentes:
   * - Caído (LB p. 277): reações de defesa debilitadas (−3) contra
   *   corpo-a-corpo e área; cobertura parcial (+3 nas defesas)
   *   contra ataques à distância de outros tipos (cobertura parcial
   *   = +3 na precisão de defesa, LB p. 273). Em área não há +3 —
   *   vale o −3, sem dupla contagem com a v2.35.0.
   * - Defesa debilitada genérica (LB p. 276: −1 em todos os testes
   *   de defesa e na Esquiva): Desprevenido −3 e Exausto −3
   *   (LB p. 277); Fatigado, Impedido/Agarrado (agarrado fica
   *   impedido, LB p. 276), Debilitado e Amedrontado (debilitado,
   *   LB p. 276) −1 cada. Condição mais grave substitui a menos
   *   grave (LB p. 276): Fatigado + Exausto conta só o Exausto;
   *   Agarrado + Impedido conta uma vez; Amedrontado +
   *   Aterrorizado conta só o Aterrorizado (sem penalidade de
   *   defesa declarada). Assustado só debilita se não puder se
   *   afastar — a marca sozinha não prova a circunstância, fica
   *   manual (TODO).
   * - Fintado −2 direcionado (LB p. 263, 277), só para o
   *   beneficiário e no tipo certo (`fintadoPara`); o Desaparecer
   *   anula (LB p. 246) — por isso `opts.desaparecer` exclui o
   *   componente na resolução. No prompt ele entra, porque a caixa
   *   do Desaparecer ainda não foi marcada.
   * - Flanqueado −1 contra ataque corporal (LB p. 263), pela flag
   *   do fluxo (`opts.flanqueando`) — a marca sns-flanqueado não é
   *   lida aqui para não duplicar o −1.
   * Penalidades de fontes diferentes somam até −3 no mesmo teste
   * (LB p. 276; teto geral LB p. 252), ou −2 com Instinto de
   * Batalha Nv 2 (LB p. 244). O +3 de cobertura é bônus e fica
   * fora do teto. `opts.componentesExtras` traz penalidades da
   * própria defesa (ex.: arma pesada contra Bloqueio leve/mediano,
   * −1, LB p. 255–256) para entrarem no mesmo teto.
   * @returns {{bonusPrecisao:number, notaCondicao:string, notaArea?:string}}
   */
  /** v2.88.0 — Diligente Nv2: defensor ainda sem turno na rodada 1. */
  _diligenteNv2Fintado(atacante) {
    if (!atacante?.bonusAptidoes?.().diligenteNv2) return false;
    const combate = globalThis.game?.combat;
    if (!combate || combate.round !== 1) return false;
    const lista = [...(combate.combatants ?? [])];
    const turno = combate.turn ?? 0;
    const idxDef = lista.findIndex((c) => c.actorId === this.id || c.actor?.id === this.id);
    const idxAtk = lista.findIndex((c) => c.actorId === atacante.id || c.actor?.id === atacante.id);
    return idxDef > turno && idxAtk >= 0 && idxAtk <= turno;
  }

  _modificadorDefesaCondicoes(atacante, tipo, opts = {}) {
    const habilidadeId = opts.habilidadeId ?? null;
    const penalidades = [];
    // v2.62.0 — cada nota carrega seu valor (null = só informação)
    // p/ o chat destacar o modificador de maior impacto; a conta
    // (penalidades/teto/bônus) não muda.
    const itens = [];
    let bonusPositivo = 0;
    const penalizar = (valor, nota) => { penalidades.push(valor); itens.push({ valor, nota }); };
    if (this._condicaoAtiva("caido")) {
      if (opts.area) {
        penalizar(-3, tipo === "esquiva"
          ? "alvo caído contra área: −3 de precisão em Esquiva (LB p. 86–87, 277)"
          : tipo === "antecipar"
            ? "alvo caído contra área: −3 de precisão no teste de Antecipar (LB p. 86–87, 277)"
            : "alvo caído contra área: −3 de precisão nas reações de defesa (LB p. 277)");
      } else if (habilidadeId === "cc") {
        penalizar(-3, "alvo caído: reações de defesa debilitadas (−3) contra corpo-a-corpo (LB p. 277)");
      } else if (habilidadeId === "cd") {
        // v2.43.0 — Tiro Preciso (LB p. 58–60): arma de disparo ignora
        // cobertura parcial — o +3 do alvo caído não entra.
        if (atacante?.temAptidao?.("tiroPreciso") && (opts.categoria ?? "") === "Disparo") {
          itens.push({ valor: null, nota: "alvo caído: cobertura parcial ignorada pelo Tiro Preciso do atacante (LB p. 58–60, 273)" });
        } else {
          bonusPositivo += 3;
          itens.push({ valor: 3, nota: "alvo caído: cobertura parcial contra ataque à distância, +3 de precisão nas defesas (LB p. 277, 273)" });
        }
      }
    }
    if (this._condicaoAtiva("desprevenido")) {
      // v2.43.0 — Lutar às Cegas (LB p. 58–60; GAS revisão): não fica
      // desprevenido contra inimigo que não vê por camuflagem do
      // ambiente/visão prejudicada — só quando o fluxo declara essa
      // causa (opts.desprevenidoPorVisao); sem a causa, vale o −3.
      if (opts.desprevenidoPorVisao && this.temAptidao("lutarAsCegas")) {
        itens.push({ valor: null, nota: "Lutar às Cegas: não fica desprevenido contra inimigo que não vê (LB p. 58–60)" });
      } else {
        penalizar(-3, "alvo desprevenido: defesa debilitada (−3) (LB p. 277)");
      }
    }
    if (this._condicaoAtiva("exausto")) {
      penalizar(-3, "alvo exausto: defesa debilitada (−3) (LB p. 277)");
    } else if (this._condicaoAtiva("fatigado")) {
      penalizar(-1, "alvo fatigado: defesa debilitada (−1) (LB p. 276–277)");
    }
    if (this._condicaoAtiva("agarrado") || this._condicaoAtiva("impedido")) {
      // Contra área, Esquiva fixa 9 e Antecipar impossível já são
      // tratados em validarDefesa (LB p. 86–87, 278); o −1 genérico
      // vale nas demais defesas (Bloqueio fora de área, Defender
      // com Técnica em área e fora dela).
      penalizar(-1, this._condicaoAtiva("agarrado")
        ? "alvo agarrado (fica impedido): defesa debilitada (−1) (LB p. 276, 278)"
        : "alvo impedido: defesa debilitada (−1) (LB p. 276, 278)");
    }
    if (this._condicaoAtiva("debilitado")) {
      // v3.24.0 — nível do Debilitado (1–3, LB p. 276) vale também
      // na defesa, igual ao ataque/teste (antes fixo −1).
      const nivelDebilitado = Math.min(3, Math.max(1,
        this._statusesCondicoesVigentes().nivelDebilitado || 1));
      penalizar(-nivelDebilitado,
        `alvo debilitado: −${nivelDebilitado} de precisão em todos os testes (LB p. 276)`);
    }
    if (this._condicaoAtiva("amedrontado") && !this._condicaoAtiva("aterrorizado")) {
      penalizar(-1, "alvo amedrontado: debilitado, −1 de precisão (LB p. 276)");
    }
    if (atacante && !opts.desaparecer && habilidadeId && this.fintadoPara(atacante, habilidadeId)) {
      penalizar(-2, "alvo fintado: defesa debilitada (−2) contra este atacante (LB p. 263, 277)");
    } else if (atacante && habilidadeId && this._diligenteNv2Fintado(atacante)) {
      // v2.88.0 — Diligente Nível 2 (GAS p. 23-30): na 1a rodada
      // (nao a de surpresa), quem ainda nao teve turno conta como
      // fintado em relacao ao atacante. Sem duplicar com Fintado.
      penalizar(-2, "Diligente Nível 2: ainda não teve turno na 1ª rodada, conta como fintado (−2) (GAS p. 23–30)");
    }
    if (opts.flanqueando && habilidadeId === "cc") {
      penalizar(-1, "alvo flanqueado: −1 de precisão na defesa contra ataque corporal (LB p. 263)");
    }
    for (const extra of (opts.componentesExtras ?? [])) {
      if (extra?.valor) penalizar(extra.valor, extra.nota);
    }
    const teto = this.nivelInstintoBatalha() >= 2 ? -2 : -3;
    const somaPenalidades = penalidades.reduce((t, v) => t + Math.min(0, v), 0);
    const penalidade = limitarPenalidade(penalidades, teto);
    if (somaPenalidades < penalidade) {
      itens.push({ valor: null, nota: `penalidades limitadas a −${Math.abs(teto)} no mesmo teste (LB p. 276${teto === -2 ? ", 244" : ""})` });
    }
    const notaCondicao = ShinobiActor._notaModificadoresChat(itens);
    return {
      bonusPrecisao: penalidade + bonusPositivo,
      notaCondicao,
      ...(opts.area && notaCondicao ? { notaArea: notaCondicao } : {})
    };
  }

  /**
   * v2.29.0 — Valida uma defesa para este defensor contra um ataque.
   * @param {ShinobiActor} atacante o ator que ataca.
   * @param {"esquiva"|"bloqueio"|"antecipar"|"tecnica"} tipo a defesa.
   * @param {object} opts { habilidadeId: "cc"|"cd", poder: string|null, flanqueando: bool, categoria: string (categoria da arma do atacante), area: bool (v2.31.0 — ataque em área: Bloqueio impossível, LB p. 86), meteorosMirado: bool (v2.36.0 — Meteoros mirado em criaturas específicas: sem Esquiva/Antecipar, LB p. 108), desaparecer: bool (v2.37.0 — anula o −2 de Fintado na resolução, LB p. 246) }
   * @returns {{valida: boolean, motivo?: string, bonusPrecisao?: number, difFixa?: number, notaCondicao?: string, notaArea?: string}}
   * Regras (LB p. 255–256, 263, 266–267): indefeso não pode se
   * defender; Bloqueio exige algo em mãos capaz de bloquear
   * (impossível desarmado, mesmo com manopla), é impossível contra
   * inimigo 2+ categorias de tamanho maior e, contra poder, só com
   * arma capaz (Bastão Adamantino) ou arma sob Energizar; arma pesada
   * do atacante contra arma leve/mediana do defensor: −1 no teste;
   * Defender com Técnica só vale contra o uso de um poder inimigo e
   * com técnica defensiva disponível — e não vale desprevenido:
   * exceto Antecipar, nenhuma Manobra de Previsão pode ser usada
   * desprevenido (LB p. 266). Esquiva e Antecipar são sempre
   * válidas aqui (Esquiva sem teste, Dif 9 + ESQ; Antecipar é reação
   * e vale mesmo desprevenido — LB p. 266–267).
   * v2.35.0 — contra ataque em área (opts.area), as condições do
   * alvo modificam a defesa (LB p. 86–87; condições LB p. 276–278):
   * agarrado/impedido (ou outra condição que limite ou impeça o
   * deslocamento) não pode usar Antecipar e a Esquiva tem valor fixo
   * igual a 9 ("defesa fixa igual a 9"); caído recebe −3 de precisão
   * em Esquiva e no teste de Antecipar — e nas reações de defesa
   * contra área em geral (Defender com Técnica incluído, leitura da
   * condição Caído). As condições são as marcadas no ator (status
   * sns-*).
   * v2.37.0 — penalidades de condição também FORA de área, pelo
   * mesmo `_modificadorDefesaCondicoes` (caído −3 contra
   * corpo-a-corpo e +3 de cobertura parcial contra distância,
   * LB p. 277, 273; defesa debilitada genérica, LB p. 276–278;
   * Fintado −2 direcionado e flanqueio −1 entram no mesmo teto
   * −3/−2). Sem condição, nada muda. A defesa de aliado continua
   * sem o modificador do estado do alvo (quem reage é o aliado);
   * as condições do próprio aliado seguem sem modificador, como
   * registrado em DECISOES F3(c) — confirmar.
   * v2.36.0 — Meteoros mirado (opts.meteorosMirado, LB p. 108): o
   * alvo não pode se defender com Esquiva nem com Antecipar. O
   * texto não proíbe Defender com Técnica (é poder inimigo, LB p.
   * 266–267) nem a defesa de aliado; e o modo mirado continua sendo
   * ataque em área para o Bloqueio (LB p. 86) e para os
   * modificadores de condição da v2.35.0.
   */
  validarDefesa(atacante, tipo, opts = {}) {
    if (this._condicaoAtiva("indefeso")) {
      return { valida: false, motivo: "Indefeso: o personagem não pode se defender — os ataques contra ele são sucessos automáticos (LB p. 250)." };
    }
    // v2.35.0 — modificadores de defesa contra área pelas condições
    // do alvo (LB p. 86–87, 276–278). Agarrado fica impedido (LB p.
    // 276); os dois ids contam, pois o jogador pode marcar só um.
    const semDeslocar = !!opts.area && (this._condicaoAtiva("agarrado") || this._condicaoAtiva("impedido"));
    if (tipo === "esquiva") {
      // v2.36.0 — LB p. 108: mirado em criaturas específicas, o alvo
      // não tem direito a se defender com Esquiva (nem a Dif fixa 9
      // do impedido entra — a proibição do efeito prevalece).
      if (opts.meteorosMirado) return { valida: false, motivo: "Esquiva impossível: Meteoros mirado em criaturas específicas — o alvo não pode se defender com Esquiva (LB p. 108)." };
      // v2.35.0 — o valor fixo 9 prevalece sobre as demais
      // penalidades de condição na Esquiva contra área (LB p.
      // 86–87, 278; leitura F3(b)).
      if (semDeslocar) {
        const nota = "alvo agarrado/impedido contra área: Esquiva com valor fixo 9 (LB p. 86–87, 278)";
        return { valida: true, difFixa: 9, notaCondicao: nota, notaArea: nota };
      }
      return { valida: true, ...this._modificadorDefesaCondicoes(atacante, tipo, opts) };
    }
    // v2.31.0 — LB p. 86: "Não é possível usar a reação de defesa Bloqueio
  // contra um ataque em área." Sem exceção — nem com Bastão Adamantino ou
  // Energizar (a permissão de arma especial, LB p. 87, vale só para poder
  // de ataque que NÃO seja em área). Contra área valem Esquiva e Antecipar
  // (LB p. 86–88). `opts.area` vem da flag do fluxo (ver `usar()`).
  if (tipo === "bloqueio") {
    if (opts.area) {
      return { valida: false, motivo: "Bloqueio é impossível contra um ataque em área (LB p. 86), mesmo com arma especial." };
    }
      const armaDef = this.armaEquipada();
      if (!armaDef) return { valida: false, motivo: "Bloqueio impossível desarmado — é preciso ter em mãos algo capaz de bloquear (LB p. 255–256)." };
      if (!this.podeBloquearContra(atacante?.tamanhoEfetivoId?.() ?? "medio")) {
        return { valida: false, motivo: "Bloqueio impossível contra inimigo 2 ou mais categorias de tamanho maior (LB p. 255–256)." };
      }
      if (opts.poder) {
        const bastao = semIdEquipamento(armaDef) && (armaDef.name ?? "") === "Bastão Adamantino"; // v3.50.0: sem id no catálogo, nome só legado sem id
        if (!bastao && !this.temEfeito("Energizar")) {
          return { valida: false, motivo: "Bloqueio impossível contra técnica/poder sem arma capaz (Bastão Adamantino) ou arma sob Energizar (LB p. 255–256)." };
        }
      }
      const catAtacante = (opts.categoria ?? "").trim();
      const catDef = (armaDef.system?.categoria ?? "").trim();
      const componentesExtras = (catAtacante === "Pesada" && (catDef === "Leve" || catDef === "Mediana"))
        ? [{ valor: -1, nota: "arma pesada contra arma leve/mediana: −1 no teste de Bloqueio (LB p. 255–256)" }]
        : [];
      const resBloqueio = this._modificadorDefesaCondicoes(atacante, tipo, { ...opts, componentesExtras });
      // v2.43.0 — Bloqueio Ambidestro (LB p. 58–60): +1 com duas armas
      // equipadas ou uma arma dupla (danoTexto "+X/+Y" da tabela).
      const equipadas = (this.items ?? []).filter((i) => i.type === "equipamento" && i.system?.equipada && (this.ehArmaCorpoACorpo(i) || this.ehArmaDistancia(i)));
      const bonusAmb = bonusBloqueioAmbidestro(this.temAptidao("bloqueioAmbidestro"), {
        armasEquipadas: equipadas.length,
        armaDupla: ehArmaDupla(armaDef) // v3.58.0: id manda, "(d)" só legado sem id
      });
      if (bonusAmb) {
        resBloqueio.bonusPrecisao = (resBloqueio.bonusPrecisao ?? 0) + bonusAmb;
        resBloqueio.notaCondicao = [resBloqueio.notaCondicao, "Bloqueio Ambidestro: +1 no teste de Bloqueio (LB p. 58–60)"].filter(Boolean).join("; ");
      }
      return { valida: true, ...resBloqueio };
    }
    if (tipo === "evadir") {
      // v2.71.0 — Evadir no cartao de chat (ditado Ricardo): defesa
      // com deslocamento (LB p. 266-267; GAS p. 86), teste de LM.
      if (semDeslocar) return { valida: false, motivo: "Evadir impossível: alvo agarrado/impedido não pode se deslocar contra um ataque em área (LB p. 86–87, 278)." };
      return { valida: true, ...this._modificadorDefesaCondicoes(atacante, tipo, opts) };
    }
    if (tipo === "antecipar") {
      // v2.36.0 — LB p. 108: Meteoros mirado também nega o Antecipar.
      if (opts.meteorosMirado) return { valida: false, motivo: "Antecipar impossível: Meteoros mirado em criaturas específicas — o alvo não pode se defender com a manobra Antecipar (LB p. 108)." };
      // v2.35.0 — LB p. 86–87: alvo agarrado/impedido contra área
      // não pode usar Antecipar (precisa se deslocar); caído: −3.
      if (semDeslocar) return { valida: false, motivo: "Antecipar impossível: alvo agarrado/impedido não pode se deslocar contra um ataque em área (LB p. 86–87, 278)." };
      return { valida: true, ...this._modificadorDefesaCondicoes(atacante, tipo, opts) };
    }
    if (tipo === "tecnica") {
      if (!opts.poder) return { valida: false, motivo: "Defender com Técnica só vale contra o uso de um poder inimigo (LB p. 266–267)." };
      // v2.37.0 — LB p. 266: exceto Antecipar, nenhuma Manobra de
      // Previsão pode ser usada desprevenido (Defender com Técnica
      // incluído). O −3 de desprevenido continua valendo nas
      // defesas que restam (Esquiva/Bloqueio/Antecipar).
      if (this._condicaoAtiva("desprevenido")) return { valida: false, motivo: "Defender com Técnica impossível desprevenido — exceto Antecipar, as Manobras de Previsão não podem ser usadas desprevenido (LB p. 266)." };
      const temTecnica = this.items?.some((i) => (i.type === "jutsu" || i.type === "hijutsu"));
      if (!temTecnica) return { valida: false, motivo: "Defender com Técnica exige uma técnica defensiva disponível (LB p. 266–267)." };
      // v2.35.0/v2.37.0 — as condições debilitam as reações de
      // defesa (caído −3 contra corpo-a-corpo e área, LB p. 277;
      // defesa debilitada genérica, LB p. 276–278). Agarrado/
      // impedido não restringe a técnica defensiva (não consta),
      // só debilita o teste em −1.
      return { valida: true, ...this._modificadorDefesaCondicoes(atacante, tipo, opts) };
    }
    return { valida: false, motivo: "Defesa desconhecida." };
  }

  /**
   * v2.37.0 — Dif de Esquiva que o fluxo usa contra este atacante:
   * 9 + precisão de Esquiva (sem bônus de reação se desprevenido/
   * impedido/agarrado) + bônus de alvo maior + modificador de
   * condições (caído, defesa debilitada, Fintado, flanqueio — já
   * com o teto). O −2 de Fintado entra pelo modificador, por isso
   * `difDefesaContra` é chamado com `ignorarFinta` (sem dupla
   * contagem). Contra área com agarrado/impedido, é a fixa 9.
   */
  _difEsquivaFluxo(atacante, habilidadeId, opts = {}) {
    const v = this.validarDefesa(atacante, "esquiva", { ...opts, habilidadeId });
    if (v.difFixa != null) return v.difFixa;
    const bonusTamanho = Math.max(0, Number(opts.bonusDefesaTamanho) || 0);
    return this.difDefesaContra(atacante, habilidadeId, { ignorarFinta: true }) + bonusTamanho + (Number(v.bonusPrecisao) || 0);
  }

  // ------------------------------------------------------------------
  // v2.30.0 — Defender aliado (Barreira, Repelir, Ajudar Aliado —
  // LB p. 266–267; GAS p. 87). O prompt do fluxo lista os aliados do
  // alvo na cena (mesma disposição) e cada um pode defender o alvo
  // com uma das três ações. A resolução vive em
  // _executarFluxoDefesaAliado (no aliado) e o resultado em
  // _postarResultadoFluxoAliado (no atacante); se a defesa do aliado
  // falhar, o alvo ainda se defende com um novo prompt
  // (_postarPromptDefesaAposAliado), reutilizando o rolamento do
  // ataque já feito.
  // ------------------------------------------------------------------

  /** Token deste ator na cena ativa (null sem canvas/token — sem cena, não há aliados para listar). */
  _tokenNaCena() {
    try {
      const tokens = globalThis.canvas?.tokens?.placeables ?? [];
      return tokens.find((t) => t?.actor?.id === this.id) ?? null;
    } catch { return null; }
  }

  /**
   * Inimigos adjacentes ao token deste ator: atores de tokens com
   * disposição diferente, sem quadrado vazio entre as bordas
   * (distância entre centros − metade dos tamanhos ≤ 0). "Adjacente"
   * aqui é geometria (sem espaço entre os tokens), não o alcance de
   * ataque do flanqueamento (bordas ≤ alcanceCC) — ver
   * DECISOES-AUTOMACAO.md. Sem canvas/token, retorna [].
   * @returns {ShinobiActor[]}
   */
  _inimigosAdjacentes() {
    try {
      const meu = this._tokenNaCena();
      if (!meu) return [];
      const size = globalThis.canvas?.grid?.size || 50;
      const centro = (t) => ({ x: (t.x ?? 0) + ((t.document?.width ?? 1) * size) / 2, y: (t.y ?? 0) + ((t.document?.height ?? 1) * size) / 2 });
      const c = centro(meu);
      const disp = meu.document?.disposition;
      const inimigos = [];
      for (const t of (globalThis.canvas?.tokens?.placeables ?? [])) {
        if (!t?.actor || t === meu || t.document?.disposition === disp) continue;
        const o = centro(t);
        const gap = Math.hypot(o.x - c.x, o.y - c.y) / size - ((meu.document?.width ?? 1) + (t.document?.width ?? 1)) / 2;
        if (gap <= 0) inimigos.push(t.actor);
      }
      return inimigos;
    } catch { return []; }
  }

  /**
   * Aliados deste ator na cena: atores de tokens com a mesma
   * disposição do meu token, excluindo os ids dados (o alvo e o
   * atacante, normalmente). Sem canvas/token, retorna [].
   * @returns {ShinobiActor[]}
   */
  aliadosNaCena(excluirIds = []) {
    try {
      const meu = this._tokenNaCena();
      if (!meu) return [];
      const disp = meu.document?.disposition;
      const fora = new Set(excluirIds);
      const aliados = [];
      for (const t of (globalThis.canvas?.tokens?.placeables ?? [])) {
        if (!t?.actor || t === meu || t.document?.disposition !== disp) continue;
        if (fora.has(t.actor.id)) continue;
        if (aliados.some((a) => a.id === t.actor.id)) continue;
        aliados.push(t.actor);
      }
      return aliados;
    } catch { return []; }
  }

  /**
   * v2.30.0 — Valida a defesa de aliado deste ator (o aliado) contra
   * um ataque do atacante ao alvo (opts.alvo). O nível usado pode vir
   * em opts.nivel (input do prompt); sem ele, usa o nível conhecido do
   * efeito na ficha, limitado a ele (não se usa o efeito acima do
   * nível que se tem).
   * @param {ShinobiActor} atacante
   * @param {"barreira"|"repelir"|"ajudarAliado"} tipo
   * @param {object} opts { alvo: ShinobiActor, nivel: number }
   * @returns {{valida, motivo, bonusPrecisao, custoChakra, nivelEfeito, dureza, precisaConcentracao, ccInimigo}}
   * Regras: desprevenido bloqueia as três (LB p. 266 — "Exceto
   * Antecipar, nenhuma [manobra de previsão] pode ser usada [...]
   * quando se está desprevenido"); indefeso bloqueia tudo (LB p.
   * 250). Barreira exige o efeito Barreira e atacante NÃO adjacente
   * ao aliado (LB p. 97–98: "Deve haver espaço entre você e o
   * inimigo"); Repelir exige o efeito Repelir e, com inimigo
   * adjacente ao aliado, teste de Concentração antes (GAS p. 50–51;
   * LB p. 40). Ajudar Aliado não exige item (LB p. 267; GAS p. 87).
   * Barreira: LM +2 (LB p. 97–98); Repelir: LM +1 (GAS p. 50–51);
   * custo de chakra = nível usado, pago antes do teste (LB p. 266).
   * Dureza = dureza comum do poder (LB p. 91, 103–104); Barreira
   * Nv 9: +2 (LB p. 97–98). O efeito é localizado por `efeitoId`
   * (não pelo nome — os itens de efeito levam o sufixo do poder,
   * ex.: "Barreira (Ninpou)").
   */
  validarDefesaAliada(atacante, tipo, opts = {}) {
    const zeros = { bonusPrecisao: 0, custoChakra: 0, nivelEfeito: 0, dureza: 0, precisaConcentracao: false, ccInimigo: 0 };
    if (this._condicaoAtiva("indefeso")) return { valida: false, motivo: `${this.name} está indefeso e não pode defender ninguém (LB p. 250).`, ...zeros };
    if (this._condicaoAtiva("desprevenido")) return { valida: false, motivo: `${this.name} está desprevenido — as Manobras de Previsão não podem ser usadas (LB p. 266).`, ...zeros };
    if (tipo === "ajudarAliado") return { valida: true, motivo: "", ...zeros };
    const efeitoId = tipo === "barreira" ? "barreira" : "repelir";
    const item = this.jutsus().find((j) => (j.system?.efeitoId ?? "") === efeitoId);
    if (!item) {
      const nome = tipo === "barreira" ? "Barreira" : "Repelir";
      const fonte = tipo === "barreira" ? "LB p. 97–98" : "GAS p. 50–51";
      return { valida: false, motivo: `${this.name} não tem o efeito ${nome} (Ninpou Nv 3, ${fonte}).`, ...zeros };
    }
    const nivelMax = Math.max(1, Number(item.system?.nivelComprado) || 1);
    const nivel = Math.max(1, Math.min(Number(opts.nivel) || nivelMax, nivelMax));
    const bonusPrecisao = tipo === "barreira" ? 2 : 1;
    const efeito = efeitoComumPorId(efeitoId);
    let dureza = durezaPoderComum(efeito?.poderId ?? "ninpou", nivel, Number(this.system?.atributos?.esp?.valor) || 0);
    if (tipo === "barreira" && nivel >= 9) dureza += 2;
    if (tipo === "barreira") {
      const adjacentes = this._inimigosAdjacentes();
      if (adjacentes.some((a) => a.id === atacante?.id)) {
        return { valida: false, motivo: `O atacante está adjacente a ${this.name} — não há espaço para criar a barreira (LB p. 97–98).`, ...zeros, nivelEfeito: nivel };
      }
      return { valida: true, motivo: "", bonusPrecisao, custoChakra: nivel, nivelEfeito: nivel, dureza, precisaConcentracao: false, ccInimigo: 0 };
    }
    // Repelir: com inimigo adjacente ao aliado, teste de Concentração antes (GAS p. 50–51; LB p. 40).
    const adjacentes = this._inimigosAdjacentes();
    let ccInimigo = 0;
    for (const a of adjacentes) ccInimigo = Math.max(ccInimigo, (typeof a.habilidade === "function" ? Number(a.habilidade("cc")) : 0) || 0);
    return { valida: true, motivo: "", bonusPrecisao, custoChakra: nivel, nivelEfeito: nivel, dureza, precisaConcentracao: adjacentes.length > 0, ccInimigo };
  }

  /**
   * v2.30.0 — Linhas de opções de defesa do alvo para o prompt do
   * fluxo (extraído de iniciarFluxoAtaqueDefesa para o segundo
   * prompt — após a defesa de aliado falhar — reutilizar). Devolve
   * as linhas HTML, as opções válidas e se o Desaparecer pode
   * aparecer. O HTML é o mesmo do prompt original.
   */
  _opcoesDefesaPrompt(defensor, habilidadeId, ataque) {
    // v2.32.0 — manobra especial da Investida: alvo maior ganha +1 de
    // precisão na defesa por categoria acima do atacante (LB p.
    // 267–268) — entra na Dif da Esquiva e no teste resistido.
    // v2.37.0 — o −1 de Flanquear (LB p. 263), o −2 de Fintado e as
    // penalidades de condição já vêm no `bonusPrecisao` da
    // validação (com o teto) — o prompt mostra a Dif que a
    // resolução vai usar, sem somar nada de novo.
    const bonusTamanho = Math.max(0, Number(ataque.bonusDefesaTamanho) || 0);
    const opcoes = [];
    for (const tipo of ["esquiva", "bloqueio", "antecipar", "evadir", "tecnica"]) {
      const v = defensor.validarDefesa(this, tipo, { habilidadeId, poder: ataque.poder ?? null, flanqueando: !!ataque.flanqueando, categoria: ataque.categoria ?? "", area: !!ataque.area, meteorosMirado: !!ataque.meteorosMirado });
      opcoes.push({ tipo, ...v });
    }
    const validas = opcoes.filter((o) => o.valida);
    const podeDesaparecer = defensor.temHiraishin() && validas.some((o) => o.tipo === "esquiva" || o.tipo === "antecipar");
    const rotuloDefesa = { esquiva: "Esquiva", bloqueio: "Bloqueio", antecipar: "Antecipar", evadir: "Evadir", tecnica: "Defender com Técnica" };
    const linhas = opcoes.map((o) => {
      const rotulo = rotuloDefesa[o.tipo];
      // v2.35.0/v2.37.0 — a Dif exibida é a que a resolução vai
      // usar: fixa 9 se agarrado/impedido contra área (LB p. 86–87,
      // 278); senão, Dif cheia + alvo maior + modificador de
      // condições (caído −3/+3, defesa debilitada, Fintado,
      // flanqueio). A nota explica o modificador.
      const nota = escaparHtmlChat(o.notaCondicao || o.notaArea || "");
      const detalheEsquiva = o.difFixa != null
        ? `Dif ${o.difFixa} fixa (${nota})`
        : `Dif ${defensor.difDefesaContra(this, habilidadeId, { ignorarFinta: true }) + bonusTamanho + (Number(o.bonusPrecisao) || 0)}${bonusTamanho ? ` (inclui +${bonusTamanho} de alvo maior, LB p. 267–268)` : ""}${nota ? ` (${nota})` : ""}`;
      const detalhe = o.tipo === "esquiva" ? detalheEsquiva : o.tipo === "bloqueio" ? "teste resistido de CC" : o.tipo === "antecipar" ? "teste resistido de LM" : o.tipo === "evadir" ? "teste resistido de LM, deslocando" : "teste resistido de LM + chakra";
      const detalheTamanho = (bonusTamanho && o.tipo !== "esquiva") ? ` (+${bonusTamanho} de alvo maior, LB p. 267–268)` : "";
      const detalheNota = (nota && o.tipo !== "esquiva") ? ` (${nota})` : "";
      if (o.valida) return `<li><button type="button" data-sns-defesa="${o.tipo}">${rotulo}</button> — ${detalhe}${detalheTamanho}${detalheNota}${o.bonusPrecisao && o.tipo !== "esquiva" ? ` (${o.bonusPrecisao > 0 ? "+" : ""}${o.bonusPrecisao} na precisão)` : ""}</li>`;
      return `<li><button type="button" disabled>${rotulo}</button> — inválida: ${escaparHtmlChat(o.motivo)}</li>`;
    }).join("");
    return { linhas, opcoes, validas, podeDesaparecer, temTecnica: validas.some((o) => o.tipo === "tecnica") };
  }

  /**
   * v2.36.0 — Há alguma defesa de aliado válida para este defensor?
   * Importa quando o alvo não tem defesa própria válida (ex.:
   * Meteoros mirado sem Defender com Técnica, LB p. 108): o prompt
   * ainda abre só para Barreira/Repelir/Ajudar Aliado, em vez de
   * resolver como sucesso automático sem dar chance ao aliado.
   */
  _temDefesaAliadoValida(defensor) {
    return defensor.aliadosNaCena([defensor.id, this.id]).some((aliado) =>
      ["barreira", "repelir", "ajudarAliado"].some((tipo) => aliado.validarDefesaAliada(this, tipo, { alvo: defensor }).valida));
  }

  /**
   * v2.30.0 — Seção "Defender este aliado" do prompt: por aliado do
   * alvo na cena, os botões Barreira / Repelir / Ajudar Aliado com
   * o nível usado (Barreira/Repelir) e o seletor LM/Esquiva
   * (Ajudar Aliado). Opções inválidas aparecem desativadas com o
   * motivo. Sem aliados na cena, retorna "" (sem ruído no prompt).
   */
  _secaoDefesaAliado(defensor) {
    const aliados = defensor.aliadosNaCena([defensor.id, this.id]);
    if (!aliados.length) return "";
    const blocos = aliados.map((aliado) => {
      const itens = [];
      for (const tipo of ["barreira", "repelir", "ajudarAliado"]) {
        const v = aliado.validarDefesaAliada(this, tipo, { alvo: defensor });
        if (tipo === "ajudarAliado") {
          if (v.valida) itens.push(`<button type="button" data-sns-defesa-aliado="ajudarAliado" data-aliado-id="${aliado.id}">Ajudar Aliado</button> <select data-ajudar-teste aria-label="Teste do Ajudar Aliado: LM ou Esquiva"><option value="lm">LM</option><option value="esq">Esquiva</option></select> — teste resistido de LM ou Esquiva (2d8 + Esquiva), ação padrão (LB p. 267; GAS p. 87)`);
          else itens.push(`<button type="button" disabled>Ajudar Aliado</button> — inválida: ${escaparHtmlChat(v.motivo)}`);
          continue;
        }
        const rotulo = tipo === "barreira" ? "Barreira" : "Repelir";
        const fonte = tipo === "barreira" ? "LB p. 97–98" : "GAS p. 50–51";
        if (v.valida) {
          itens.push(`<button type="button" data-sns-defesa-aliado="${tipo}" data-aliado-id="${aliado.id}">${rotulo}</button> <input type="number" data-nivel-${tipo} aria-label="Nível usado da defesa de aliado (${rotulo})" value="${v.nivelEfeito}" min="1" max="10" style="width: 3.5em"> nível — teste resistido de LM +${v.bonusPrecisao}, ${v.custoChakra} de chakra (dureza ${v.dureza})${v.precisaConcentracao ? `; com inimigo adjacente, exige teste de Concentração (Dif ${difCombateProximo(v.ccInimigo)})` : ""} (${fonte})`);
        } else {
          itens.push(`<button type="button" disabled>${rotulo}</button> — inválida: ${escaparHtmlChat(v.motivo)}`);
        }
      }
      return `<li><strong>${escaparHtmlChat(aliado.name)}</strong>: ${itens.join(" · ")}</li>`;
    }).join("");
    return `<p><strong>Defender este aliado</strong> — outro personagem pode defender ${escaparHtmlChat(defensor.name)} (LB p. 266–267; as defesas são anunciadas antes de rolar, LB p. 256). O nível é o do efeito na ficha do aliado; o chakra é pago antes do teste e não volta se o teste falhar.</p><ul>${blocos}</ul>`;
  }

  /**
   * v2.29.0 — Entrada do fluxo: o atacante (this) ataca o defensor
   * com um alvo marcado. Posta o prompt de defesa no chat ANTES de
   * rolar; a resolução acontece em _executarFluxoDefesa quando o
   * defensor (ou o mestre) escolhe. Sem defensor, cai no rollAtaque
   * direto. Com Ataque Pesado automático do Hachimon, também direto
   * (LB p. 207 — sem direito a defesa). Indefeso ou sem nenhuma
   * defesa válida: sucesso automático, resolvido direto, sem prompt
   * (LB p. 250).
   * @param {string} habilidadeId "cc" | "cd"
   * @param {object} opts as de rollAtaque + { defensor, flanqueando, area } (v2.31.0 — `area` vem de `usar()` via `efeitoEmArea`; o fluxo também é a entrada dos ataques de técnica/poder com alvo mirado; v2.32.0 — `investida`/`manobraEspecialId`/`bonusDefesaTamanho` vêm da Investida: Golpear e Atropelar/Derrubar/Empurrar com alvo mirado; v2.33.0 — as mesmas flags vêm das manobras especiais sem Investida: Agarrar/Desarmar/Derrubar/Empurrar como ação padrão, mais `manobraDanoArma` e as aptidões agressivas para o efeito)
   */
  /**
   * v2.34.0 — Flags do ataque guardadas no prompt do fluxo (extraído
   * de iniciarFluxoAtaqueDefesa para o prompt multi-alvo reutilizar
   * o mesmo formato em cada alvo).
   */
  _ataqueFlagsFluxo(opts = {}) {
    return { difAlvo: opts.difAlvo ?? null, danoBase: opts.danoBase ?? 0, label: opts.label ?? "", categoria: opts.categoria ?? "", poder: typeof opts.poder === "string" ? opts.poder : (opts.poder?.nome ?? opts.poder?.id ?? null), bonusPrecisao: opts.bonusPrecisao ?? 0, tipoDano: opts.tipoDano ?? "", ajusteGrau: opts.ajusteGrau ?? 0, motivoAjusteGrau: opts.motivoAjusteGrau ?? "", nota: opts.nota ?? "", area: !!opts.area, camuflagem: opts.camuflagem ? { tipo: opts.camuflagem.tipo ?? "", falhaMax: opts.camuflagem.falhaMax ?? 0, rerolarErro: !!opts.camuflagem.rerolarErro } : null, desarmado: opts.desarmado ?? null, ehManobraEspecial: !!opts.ehManobraEspecial, tamanhoAtacanteId: opts.tamanhoAtacanteId ?? null, armaNome: opts.armaNome ?? "", armaId: opts.armaId ?? "", distancia: opts.distancia ?? null, acaoCompleta: !!opts.acaoCompleta, investida: !!opts.investida, manobraEspecialId: opts.manobraEspecialId ?? null, bonusDefesaTamanho: Math.max(0, Number(opts.bonusDefesaTamanho) || 0), manobraDanoArma: Number(opts.manobraDanoArma) || 0, agarrarAgressivo: !!opts.agarrarAgressivo, desarmeAgressivo: !!opts.desarmeAgressivo, meteorosMirado: !!opts.meteorosMirado, danoFixo: Number(opts.danoFixo) || 0, letal: opts.letal !== false, preparo: opts.preparo ?? null };
  }

  /** v2.87.0 — Preparo fotografado no anúncio: resolução reutiliza,
   * nunca recalcula depois de consumir modos (multi-alvo/aliado). */
  _preparoDoFluxo(habilidadeId, ataque = {}) {
    return ataque.preparo ?? this._prepararAtaque(habilidadeId, { ...ataque, poder: ataque.poder ?? null, danoFixo: ataque.danoFixo ?? 0 });
  }

  /** v2.87.0 — Categoria/arma/tipo da arma equipada (ou item dado)
   * p/ ataques diretos: Especialista, Dano Extra e crítico entram. */
  _dadosArmaAtaque(habilidadeId, item = null) {
    const arma = item ?? (habilidadeId === "cd"
      ? (this.armaDistanciaEquipada?.() ?? this.armaEquipada?.())
      : this.armaCorpoACorpoEquipada?.());
    if (!arma) return { categoria: "desarmado", armaNome: "", armaId: "", tipoDano: "", desarmado: habilidadeId === "cc" };
    const tab = armaTabelaDoItem(arma);
    return { categoria: arma.system?.categoria ?? tab?.categoria ?? "", armaNome: arma.name, armaId: tab?.id ?? "", tipoDano: tab?.tipoDano ?? arma.system?.tipoDano ?? "", desarmado: false };
  }

  /**
   * v2.34.0 — Posta o prompt de defesa de um alvo (extraído de
   * iniciarFluxoAtaqueDefesa). Com `grupoArea`, o prompt é um dos
   * alvos de um ataque em área multi-alvo: o clique só ANUNCIA a
   * defesa (LB p. 256 — todos dizem suas defesas antes de se
   * rolarem os dados) e a resolução acontece quando todos
   * anunciarem, com um único teste de acerto (LB p. 89).
   */
  async _postarPromptDefesaFluxo(defensor, habilidadeId, opts, grupoArea = null) {
    const { linhas, podeDesaparecer, temTecnica } = this._opcoesDefesaPrompt(defensor, habilidadeId, { poder: opts.poder ?? null, flanqueando: !!opts.flanqueando, categoria: opts.categoria ?? "", area: !!opts.area, bonusDefesaTamanho: opts.bonusDefesaTamanho ?? 0, meteorosMirado: !!opts.meteorosMirado });
    const secaoAliados = this._secaoDefesaAliado(defensor);
    // v2.33.0 — a anotação da manobra especial vale com ou sem
    // Investida (LB p. 267–268); sem Investida, ela é a ação padrão.
    const anotacaoInvestidaManobra = opts.investida
      ? `; Investida (LB p. 263–264)${opts.manobraEspecialId ? " — manobra especial (CC −2, LB p. 267–268)" : ""}`
      : opts.manobraEspecialId ? "; manobra especial (CC −2, LB p. 267–268), ação padrão" : "";
    const anotacaoMeteoros = opts.meteorosMirado
      ? `; Meteoros mirado em criaturas específicas: −3 de precisão no teste de acerto e o alvo não pode usar Esquiva ou Antecipar (LB p. 108)`
      : "";
    const anotacaoGrupo = grupoArea
      ? `<p><strong>Ataque em área contra ${grupoArea.total} alvos</strong> — cada alvo anuncia sua defesa antes de qualquer dado ser rolado (LB p. 256); o atacante faz um único teste de acerto e cada alvo se defende individualmente contra ele (LB p. 89). Ao clicar, a defesa de ${escaparHtmlChat(defensor.name)} fica anunciada; a resolução acontece quando todos os alvos anunciarem. Defesas que alteram o cenário (Barreira/Repelir de aliado) são resolvidas antes das demais (LB p. 256).</p>`
      : "";
    return ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: defensor }),
      flavor: `${this.name} ataca ${defensor.name} — escolha a defesa`,
      content: `<p>Atacante: <strong>${escaparHtmlChat(this.name)}</strong> · Arma: <strong>${escaparHtmlChat(this._armaDoAtaque({ armaNome: opts.armaNome ?? "", ehDesarmado: !!opts.desarmado || opts.categoria === "desarmado" }, opts.label ?? "", typeof opts.poder === "string" ? opts.poder : (opts.poder?.nome ?? "")))}</strong> · ${grupoArea?.defensorNomes?.length > 1 ? `Alvos: <strong>${grupoArea.defensorNomes.map(escaparHtmlChat).join(", ")}</strong>` : `Alvo: <strong>${escaparHtmlChat(defensor.name)}</strong>`}</p><p><strong>${escaparHtmlChat(this.name)}</strong> ataca <strong>${escaparHtmlChat(defensor.name)}</strong> (${habilidadeId === "cc" ? "corpo a corpo" : "à distância"}${opts.flanqueando && habilidadeId === "cc" ? "; flanqueando: −1 na defesa" : ""}${opts.area ? "; ataque em área — Bloqueio impossível (LB p. 86)" : ""}${anotacaoMeteoros}${anotacaoInvestidaManobra}). O defensor (ou o mestre por ele) escolhe a defesa — só o dono do personagem ou o mestre clica nos botões — e o ataque só é rolado depois (LB p. 256: atacante anuncia o ataque e o alvo anuncia a defesa; só depois ambos decidirem é que os dados são rolados).</p>${anotacaoGrupo}<ul>${linhas}</ul>${podeDesaparecer ? `<p><label><input type="checkbox" data-desaparecer aria-label="Desaparecer (Hiraishin): 2 de chakra"> Desaparecer (Hiraishin, LB p. 246): 2 de chakra — se o ataque acertar (não-crítico), o atacante re-rola e fica com o pior resultado; se a defesa for bem-sucedida, o defensor pode se deslocar para um selo jutsu-shiki.</label></p>` : ""}${temTecnica ? `<p>Defender com Técnica: <input type="text" data-tecnica-nome aria-label="Nome da técnica de defesa" placeholder="Nome da técnica" style="width: 12em"> <input type="number" data-tecnica-custo aria-label="Custo de chakra da técnica de defesa" placeholder="Chakra" min="0" value="0" style="width: 5em"></p>` : ""}${secaoAliados}`,
      flags: { "shinobi-no-sho": { tipo: "fluxo-defesa", fluxo: novoPayloadChat("fluxo-defesa", { atacanteId: this.id, atacanteUuid: this.uuid ?? "", defensorId: defensor.id, defensorUuid: defensor.uuid ?? "", habilidadeId, ataque: this._ataqueFlagsFluxo(opts), flanqueando: !!opts.flanqueando, resolvido: false, ...(grupoArea ? { grupoArea, anuncio: null } : {}) }) } },
      messageMode: "public"
    });
  }

  async iniciarFluxoAtaqueDefesa(habilidadeId, opts = {}) {
    const defensor = opts.defensor ?? null;
    if (!defensor) return this.rollAtaque(habilidadeId, opts);
    if (this.temAtaquePesadoAutomatico()) return this.rollAtaque(habilidadeId, opts);
    if (!opts._golpeMultiplo) { const m = await this._executarMultiplo(habilidadeId, opts, (o) => this.iniciarFluxoAtaqueDefesa(habilidadeId, o)); if (m) return m; }
    const preparo = opts.preparoFixo ?? this._prepararAtaque(habilidadeId, opts);
    if (preparo.vetado) {
      return { erroCritico: false, sucesso: false, grau: 0, danoFinal: 0, critico: false, vetado: true, motivo: preparo.motivo };
    }
    if (defensor._condicaoAtiva("indefeso")) {
      return this._resolverAtaqueSemDefesa(habilidadeId, opts, preparo, defensor, "Indefeso: o alvo não pode se defender (LB p. 250).");
    }
    const { validas } = this._opcoesDefesaPrompt(defensor, habilidadeId, { poder: opts.poder ?? null, flanqueando: !!opts.flanqueando, categoria: opts.categoria ?? "", area: !!opts.area, bonusDefesaTamanho: opts.bonusDefesaTamanho ?? 0, meteorosMirado: !!opts.meteorosMirado });
    if (!validas.length && !this._temDefesaAliadoValida(defensor)) {
      const motivoSemDefesa = opts.meteorosMirado
        ? "Meteoros mirado: sem Esquiva/Antecipar (LB p. 108), sem Defender com Técnica e sem defesa de aliado válida — sucesso automático do atacante (LB p. 250)."
        : "Nenhuma defesa válida para este ataque — sucesso automático do atacante (LB p. 250).";
      return this._resolverAtaqueSemDefesa(habilidadeId, opts, preparo, defensor, motivoSemDefesa);
    }
    const msg = await this._postarPromptDefesaFluxo(defensor, habilidadeId, { ...opts, preparo });
    return { fluxo: true, mensagemId: msg?.id ?? null };
  }

  /**
   * v2.34.0 — Ataque em área contra vários alvos marcados com T
   * (LB p. 89, 256): um prompt de defesa por alvo, todos anunciam
   * antes de rolar, um único teste de acerto do atacante e cada
   * alvo se defende individualmente contra ele. Alvo indefeso ou
   * sem defesa válida não recebe prompt — o sucesso automático
   * (LB p. 250) é resolvido junto com o grupo, depois dos anúncios,
   * para o total do ataque não vazar antes de todos anunciarem.
   * A resolução do grupo vive em _resolverGrupoArea (disparada pelo
   * último anúncio, ver resolverDefesaChat/resolverDefesaAliadoChat).
   * @param {object} opts as de iniciarFluxoAtaqueDefesa + { defensores: ShinobiActor[] }
   */
  async iniciarFluxoAreaMultiAlvo(habilidadeId, opts = {}) {
    const defensores = (opts.defensores ?? []).filter(Boolean);
    if (defensores.length < 2) return this.iniciarFluxoAtaqueDefesa(habilidadeId, { ...opts, defensor: defensores[0] ?? null });
    if (this.temAtaquePesadoAutomatico()) return this.rollAtaque(habilidadeId, { ...opts, alvos: defensores.map((d) => d.name) });
    const preparo = this._prepararAtaque(habilidadeId, opts);
    if (preparo.vetado) {
      return { erroCritico: false, sucesso: false, grau: 0, danoFinal: 0, critico: false, vetado: true, motivo: preparo.motivo };
    }
    opts = { ...opts, preparo };
    const semDefesa = [];
    const comPrompt = [];
    for (const defensor of defensores) {
      if (defensor._condicaoAtiva("indefeso")) {
        semDefesa.push({ defensorId: defensor.id, defensorUuid: defensor.uuid ?? "", motivo: "Indefeso: o alvo não pode se defender (LB p. 250)." });
        continue;
      }
      const { validas } = this._opcoesDefesaPrompt(defensor, habilidadeId, { poder: opts.poder ?? null, flanqueando: !!opts.flanqueando, categoria: opts.categoria ?? "", area: !!opts.area, bonusDefesaTamanho: opts.bonusDefesaTamanho ?? 0, meteorosMirado: !!opts.meteorosMirado });
      if (!validas.length && !this._temDefesaAliadoValida(defensor)) {
        const motivoSemDefesa = opts.meteorosMirado
          ? "Meteoros mirado: sem Esquiva/Antecipar (LB p. 108), sem Defender com Técnica e sem defesa de aliado válida — sucesso automático do atacante (LB p. 250)."
          : "Nenhuma defesa válida para este ataque — sucesso automático do atacante (LB p. 250).";
        semDefesa.push({ defensorId: defensor.id, defensorUuid: defensor.uuid ?? "", motivo: motivoSemDefesa });
      }
      else comPrompt.push(defensor);
    }
    const grupoArea = {
      id: `area-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      total: defensores.length,
      defensorIds: defensores.map((d) => d.id),
      defensorUuids: defensores.map((d) => d.uuid ?? ""),
      defensorNomes: defensores.map((d) => d.name),
      semDefesa
    };
    const mensagemIds = [];
    for (const defensor of comPrompt) {
      const msg = await this._postarPromptDefesaFluxo(defensor, habilidadeId, opts, grupoArea);
      mensagemIds.push(msg?.id ?? null);
    }
    if (!comPrompt.length) {
      // Ninguém pode se defender: resolve já, com um único rolamento.
      const fluxo = { atacanteId: this.id, atacanteUuid: this.uuid ?? "", habilidadeId, ataque: this._ataqueFlagsFluxo(opts), flanqueando: !!opts.flanqueando, grupoArea };
      const resultados = await ShinobiActor._resolverGrupoArea(fluxo, []);
      return { fluxo: true, multiAlvo: true, grupoId: grupoArea.id, mensagemIds, defensores: grupoArea.defensorIds, resultados };
    }
    return { fluxo: true, multiAlvo: true, grupoId: grupoArea.id, mensagemIds, defensores: grupoArea.defensorIds };
  }

  /** v2.34.0 — Mensagens de prompt de um grupo multi-alvo (flags nas mensagens do chat). */
  static _mensagensDoGrupo(grupoId) {
    const msgs = globalThis.game?.messages;
    const lista = msgs?.values ? [...msgs.values()] : [...(msgs ?? [])];
    return lista.filter((m) => {
      const f = m?.flags?.["shinobi-no-sho"];
      return f?.tipo === "fluxo-defesa" && f?.fluxo?.grupoArea?.id === grupoId;
    });
  }

  /**
   * v2.34.0 — Se todos os prompts do grupo já anunciaram a defesa,
   * resolve o grupo (um único rolamento de ataque, LB p. 89);
   * senão, só registra o anúncio e espera os demais (LB p. 256).
   */
  static async _resolverGrupoAreaSeCompleto(msg) {
    const fluxo = msg?.flags?.["shinobi-no-sho"]?.fluxo ?? null;
    const grupoId = fluxo?.grupoArea?.id;
    if (!grupoId) return { anunciado: true, grupoCompleto: false };
    const prompts = ShinobiActor._mensagensDoGrupo(grupoId);
    if (!prompts.length || prompts.some((m) => !m.flags["shinobi-no-sho"].fluxo.anuncio)) {
      return { anunciado: true, grupoCompleto: false };
    }
    const resultados = await ShinobiActor._resolverGrupoArea(fluxo, prompts, msg);
    return { anunciado: true, grupoCompleto: true, resultados };
  }

  /**
   * v2.34.0 — Resolução do grupo multi-alvo: consome os modos uma
   * vez, rola o ataque UMA vez (LB p. 89) e resolve cada defesa
   * contra esse rolamento — primeiro as defesas de aliado, que
   * podem alterar o cenário (LB p. 256), depois as defesas próprias
   * e os alvos sem defesa. Empate e Desaparecer re-rolam só do lado
   * daquele alvo (o rolamento compartilhado não muda para os
   * demais — o livro não cobre o empate multi-alvo; ver
   * DECISOES-AUTOMACAO.md). Um resultado no chat por alvo.
   */
  static async _resolverGrupoArea(fluxoBase, prompts, msgDisparo = null) {
    const atacante = ShinobiActor._atorPorReferencia(fluxoBase.atacanteUuid, fluxoBase.atacanteId);
    if (!atacante) { ui.notifications?.warn("Fluxo ataque-vs-defesa: atacante não encontrado."); return []; }
    const msgGrupo = { id: fluxoBase.grupoArea?.id ?? prompts?.[0]?.id ?? "grupo" };
    return ShinobiActor._comTravaChat(msgGrupo, "grupoArea", async () => {
      // Claim no ator de quem dispara (controlável neste cliente):
      // atacante NPC/de outro jogador travaria a resolução por permissão.
      const fluxoDisparo = msgDisparo?.flags?.["shinobi-no-sho"]?.fluxo ?? fluxoBase;
      const candidatos = [atacante,
        ShinobiActor._atorPorReferencia(fluxoDisparo.defensorUuid, fluxoDisparo.defensorId),
        ShinobiActor._atorPorReferencia(fluxoDisparo.anuncio?.aliadoUuid, fluxoDisparo.anuncio?.aliadoId)];
      const atorClaimGrupo = candidatos.find((a) => a && ShinobiActor.usuarioPodeControlarAtor(a)) ?? atacante;
      const claimGrupo = await ShinobiActor._reivindicarChatAtor(atorClaimGrupo, msgGrupo, "grupoArea");
      if (!claimGrupo) return [];
      try {
        const resultados = await ShinobiActor._resolverGrupoAreaInterno(fluxoBase, prompts, atacante);
        await ShinobiActor._concluirClaimChatAtor(atorClaimGrupo, msgGrupo, "grupoArea", "resolvido", claimGrupo);
        return resultados;
      } catch (erro) {
        await ShinobiActor._liberarClaimChatAtor(atorClaimGrupo, msgGrupo, "grupoArea", "aberto", claimGrupo);
        throw erro;
      }
    }) ?? [];
  }
  static async _resolverGrupoAreaInterno(fluxoBase, prompts, atacante) {
    const habilidadeId = fluxoBase.habilidadeId;
    const ataque = fluxoBase.ataque ?? {};
    const preparo = atacante._preparoDoFluxo(habilidadeId, ataque);
    if (preparo.vetado) { ui.notifications?.warn(preparo.motivo); return [{ vetado: true, motivo: preparo.motivo }]; }
    await atacante._consumirModosAtaque(preparo);
    const resAtaque = await atacante.rollTeste(preparo.precisao, `${ataque.label || preparo.nomeHab}`, null, { criticoMin: preparo.criticoMin, confronto: true });
    const ataqueRolado = { dados: Number(resAtaque.dados) || 0, total: preparo.precisao + (Number(resAtaque.dados) || 0), critico: !!resAtaque.critico, erroCritico: !!resAtaque.erroCritico, grau: resAtaque.grau };
    const anuncios = prompts.map((m) => ({ msg: m, fluxo: m.flags["shinobi-no-sho"].fluxo, anuncio: m.flags["shinobi-no-sho"].fluxo.anuncio }));
    const resultados = [];
    // Defesas de aliado primeiro: podem alterar todo o cenário (LB p. 256).
    for (const { fluxo, anuncio } of anuncios.filter((a) => a.anuncio?.tipo === "aliado")) {
      const aliado = ShinobiActor._atorPorReferencia(anuncio.aliadoUuid, anuncio.aliadoId);
      if (!aliado) continue;
      const fluxoAlvo = { ...fluxo, ataqueRolado, resolvido: true };
      resultados.push(await aliado._executarFluxoDefesaAliado(fluxoAlvo, anuncio.escolha, { aliadoId: anuncio.aliadoId, nivel: anuncio.nivel, ajudarTeste: anuncio.ajudarTeste, custoPago: true }));
    }
    for (const { fluxo, anuncio } of anuncios.filter((a) => a.anuncio?.tipo === "propria")) {
      const defensor = ShinobiActor._atorPorReferencia(fluxo.defensorUuid, fluxo.defensorId);
      if (!defensor) continue;
      const fluxoAlvo = { ...fluxo, ataqueRolado, resolvido: true };
      resultados.push(await defensor._executarFluxoDefesa(fluxoAlvo, anuncio.escolha, { desaparecer: anuncio.desaparecer, tecnica: anuncio.tecnica, custoChakra: anuncio.custoChakra, custoPago: true }));
    }
    const atk = { res: resAtaque, total: ataqueRolado.total };
    for (const { defensorId, defensorUuid, motivo } of (fluxoBase.grupoArea?.semDefesa ?? [])) {
      const defensor = ShinobiActor._atorPorReferencia(defensorUuid, defensorId);
      if (!defensor) continue;
      const fluxoAlvo = { ...fluxoBase, defensorId, defensorUuid, ataqueRolado };
      if (resAtaque.erroCritico) {
        resultados.push(await atacante._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha: "esquiva", fluxo: fluxoAlvo, vencedor: "defesa", motivo: `${motivo} Mas o ataque foi um erro crítico (2–3) — falha sempre (LB p. 250).`, notas: [], desaparecer: false, semDefesa: true }));
      } else {
        resultados.push(await atacante._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha: "esquiva", fluxo: fluxoAlvo, vencedor: "ataque", motivo, notas: [], desaparecer: false, semDefesa: true }));
      }
    }
    return resultados;
  }

  /**
   * v2.29.0 — Resolve o prompt de defesa (chamado por
   * resolverDefesaChat): cobra os custos no anúncio — Desaparecer, 2
   * de chakra (LB p. 246); Defender com Técnica paga o chakra ANTES
   * do teste de LM (LB p. 266–267) — e rola o ataque primeiro e a
   * defesa depois (LB p. 256). Devolve null quando a defesa não pôde
   * ser realizada (chakra insuficiente: o prompt continua aberto).
   * v2.30.0 — segundo prompt (após a defesa de aliado falhar):
   * `fluxo.ataqueRolado` traz o rolamento do ataque já feito — ele
   * é reutilizado em vez de rolar de novo (o ataque só é rolado uma
   * vez, LB p. 256) e os modos do atacante não são consumidos de
   * novo (já foram, quando o ataque rolou).
   * @param {object} fluxo as flags do prompt.
   * @param {string} escolha "esquiva" | "bloqueio" | "antecipar" | "tecnica".
   * @param {object} extras { desaparecer: bool, tecnica: string, custoChakra: number }
   */
  async _executarFluxoDefesa(fluxo, escolha, extras = {}) {
    const atacante = ShinobiActor._atorPorReferencia(fluxo.atacanteUuid, fluxo.atacanteId);
    const defensor = this;
    if (!atacante) { ui.notifications?.warn("Fluxo ataque-vs-defesa: atacante não encontrado."); return null; }
    const ataque = fluxo.ataque ?? {};
    const habilidadeId = fluxo.habilidadeId;
    const preparo = atacante._preparoDoFluxo(habilidadeId, ataque);
    if (preparo.vetado) { ui.notifications?.warn(preparo.motivo); return { vetado: true, motivo: preparo.motivo }; }
    const ataqueRolado = fluxo.ataqueRolado ?? null;
    if (!ataqueRolado) await atacante._consumirModosAtaque(preparo);
    // v2.34.0 — no grupo multi-alvo, os custos já foram pagos no
    // anúncio da defesa (extras.custoPago) — não cobrar de novo.
    let desaparecer = !!extras.desaparecer && defensor.temHiraishin() && (escolha === "esquiva" || escolha === "antecipar");
    if (escolha === "tecnica" && !extras.custoPago) {
      const custoTecnicaTotal = (Number(extras.custoChakra) || 0) + (desaparecer ? 2 : 0);
      if (custoTecnicaTotal > (defensor.system?.recursos?.chakra?.value ?? 0)) {
        ui.notifications?.warn(`Defender com Técnica: chakra insuficiente — técnica${desaparecer ? " + Desaparecer" : ""} custa ${custoTecnicaTotal} de chakra (pago antes do teste de LM, LB p. 266–267). A defesa não foi realizada e nada foi gasto.`);
        return null;
      }
    }
    if (desaparecer && !extras.custoPago) {
      if (!(await defensor.gastarChakra(2))) {
        ui.notifications?.warn("Desaparecer (Hiraishin, LB p. 246): chakra insuficiente para os 2 de chakra — a defesa segue sem Desaparecer.");
        desaparecer = false;
      }
    }
    if (escolha === "tecnica" && !extras.custoPago) {
      const custo = Number(extras.custoChakra) || 0;
      if (custo > 0 && !(await defensor.gastarChakra(custo))) {
        ui.notifications?.warn(`Defender com Técnica: chakra insuficiente — a técnica defensiva custa ${custo} de chakra (pago antes do teste de LM, LB p. 266–267). A defesa não foi realizada.`);
        return null;
      }
    }
    const resAtaque = ataqueRolado
      ? { dados: ataqueRolado.dados ?? 0, grau: ataqueRolado.grau ?? 1, critico: !!ataqueRolado.critico, erroCritico: !!ataqueRolado.erroCritico }
      : await atacante.rollTeste(preparo.precisao, `${ataque.label || preparo.nomeHab}`, null, { criticoMin: preparo.criticoMin, confronto: true });
    return atacante._resolverConfronto(defensor, preparo, resAtaque, escolha, { fluxo, desaparecer, tecnica: extras.tecnica ?? "", multiAlvo: !!fluxo.grupoArea });
  }

  /**
   * v2.30.0 — Resolve a defesa de aliado escolhida no prompt (no
   * aliado — this). Cobra o chakra antes do teste (LB p. 266);
   * Repelir com inimigo adjacente exige o teste de Concentração
   * antes (GAS p. 50–51; LB p. 40) — se falhar, a técnica falha, os
   * custos pagos são perdidos e o alvo ainda se defende com um novo
   * prompt (o ataque ainda não rolou nesse caso). O ataque rola
   * primeiro e a defesa do aliado depois (LB p. 256); crítico 15–16
   * do ataque não dá direito a defesa e erro crítico 2–3 falha
   * sempre (LB p. 250). O rolamento do ataque é guardado em
   * `fluxo.ataqueRolado`: se o teste do aliado falhar, a defesa não
   * é realizada a tempo (LB p. 266) e o alvo se defende com um novo
   * prompt — o ataque só é rolado uma vez. O −1 de Flanquear NÃO
   * vale no teste do aliado (é na defesa do alvo flanqueado, LB p.
   * 263 — ver DECISOES-AUTOMACAO.md).
   * @param {object} fluxo as flags do prompt.
   * @param {"barreira"|"repelir"|"ajudarAliado"} escolha
   * @param {object} dados { aliadoId, nivel, ajudarTeste }
   * @returns {object|null} null = defesa não realizada (chakra insuficiente ou defesa inválida na resolução — o prompt continua aberto).
   */
  async _executarFluxoDefesaAliado(fluxo, escolha, dados = {}) {
    const atacante = ShinobiActor._atorPorReferencia(fluxo.atacanteUuid, fluxo.atacanteId);
    const defensor = ShinobiActor._atorPorReferencia(fluxo.defensorUuid, fluxo.defensorId);
    if (!atacante || !defensor) { ui.notifications?.warn("Fluxo ataque-vs-defesa: atacante ou alvo não encontrado."); return null; }
    const aliado = this;
    const ataque = fluxo.ataque ?? {};
    const habilidadeId = fluxo.habilidadeId;
    const validacao = aliado.validarDefesaAliada(atacante, escolha, { alvo: defensor, nivel: Number(dados.nivel) || 0 });
    if (!validacao.valida) {
      ui.notifications?.warn(`Defesa de aliado inválida: ${validacao.motivo}`);
      return null;
    }
    const nivel = validacao.nivelEfeito;
    const nomeAcao = escolha === "barreira" ? "Barreira" : escolha === "repelir" ? "Repelir" : "Ajudar Aliado";
    const notas = [];
    if (validacao.custoChakra > 0) {
      // v2.34.0 — no grupo multi-alvo, o chakra já foi pago no anúncio.
      if (!dados.custoPago && !(await aliado.gastarChakra(validacao.custoChakra))) {
        ui.notifications?.warn(`${nomeAcao}: chakra insuficiente — a defesa custa ${validacao.custoChakra} de chakra (pago antes do teste de LM, LB p. 266–267). A defesa não foi realizada.`);
        return null;
      }
      notas.push(`${nomeAcao} Nv ${nivel}: ${validacao.custoChakra} de chakra pago antes do teste (LB p. 266).`);
    }
    if (escolha === "ajudarAliado") notas.push("Ajudar Aliado: ação padrão (ação de movimento com Auxiliador Especialista, GAS p. 23–30) — anotada como manual, o sistema não controla ações restantes.");
    // Repelir com inimigo adjacente: teste de Concentração antes (o custo já foi pago — se falhar, é perdido, LB p. 40).
    if (escolha === "repelir" && validacao.precisaConcentracao) {
      const cp = await aliado.rollTesteCombateProximo(validacao.ccInimigo);
      if (!cp.passou) {
        await atacante._postarPromptDefesaAposAliado(fluxo, aliado, `o teste de Concentração falhou (Dif ${difCombateProximo(validacao.ccInimigo)}) — a técnica falha e os ${validacao.custoChakra} de chakra pagos são perdidos (LB p. 40)`, { ataqueJaRolado: !!fluxo.ataqueRolado });
        return { vencedor: "ataque", concentracaoFalhou: true, motivo: "Repelir: teste de Concentração falhou — o alvo se defende com um novo prompt.", danoFinal: 0, grauEfetivo: 0 };
      }
      notas.push(`Repelir: teste de Concentração bem-sucedido (Dif ${difCombateProximo(validacao.ccInimigo)}) com inimigo adjacente (LB p. 40).`);
    }
    const preparo = atacante._preparoDoFluxo(habilidadeId, ataque);
    if (preparo.vetado) { ui.notifications?.warn(preparo.motivo); return { vetado: true, motivo: preparo.motivo }; }
    const labelAtaque = ataque.label || preparo.nomeHab;
    // v2.34.0 — no grupo multi-alvo, o ataque já foi rolado uma vez
    // para todos os alvos (LB p. 89): reutiliza o rolamento e não
    // consome os modos de novo.
    const ataqueRoladoPrevio = fluxo.ataqueRolado ?? null;
    let resAtaque;
    if (ataqueRoladoPrevio) {
      resAtaque = { dados: ataqueRoladoPrevio.dados ?? 0, grau: ataqueRoladoPrevio.grau ?? 1, critico: !!ataqueRoladoPrevio.critico, erroCritico: !!ataqueRoladoPrevio.erroCritico };
    } else {
      await atacante._consumirModosAtaque(preparo);
      resAtaque = await atacante.rollTeste(preparo.precisao, labelAtaque, null, { criticoMin: preparo.criticoMin, confronto: true });
    }
    const atk = { res: resAtaque, total: preparo.precisao + (Number(resAtaque.dados) || 0) };
    fluxo.ataqueRolado = { dados: Number(resAtaque.dados) || 0, total: atk.total, critico: !!resAtaque.critico, erroCritico: !!resAtaque.erroCritico, grau: resAtaque.grau };
    if (resAtaque.erroCritico) {
      return atacante._postarResultadoFluxoAliado({ aliado, defensor, preparo, atk, def: null, escolha, fluxo, vencedor: "defesa", motivo: "Erro crítico do ataque (2–3) — a defesa é bem-sucedida automaticamente, sem testes (LB p. 250).", notas, validacao, nivel });
    }
    if (resAtaque.critico) {
      return atacante._postarResultadoFluxoAliado({ aliado, defensor, preparo, atk, def: null, escolha, fluxo, vencedor: "ataque", motivo: `Acerto crítico (15–16) — o alvo não tem direito a teste de defesa (LB p. 250). A defesa de ${aliado.name} não foi realizada (o chakra pago antes do teste já foi gasto).`, notas, validacao, nivel });
    }
    const rotuloDef = escolha === "barreira" ? `Barreira (LM +2, Nv ${nivel})` : escolha === "repelir" ? `Repelir (LM +1, Nv ${nivel})` : `Ajudar Aliado (${dados.ajudarTeste === "esq" ? "Esquiva" : "LM"})`;
    const rolarDefesaAliado = async () => {
      if (escolha === "ajudarAliado" && dados.ajudarTeste === "esq") {
        const prec = aliado.habilidadeEfetiva("esq");
        const r = await aliado.rollTeste(prec, rotuloDef, null, { confronto: true });
        return { res: r, total: prec + (Number(r.dados) || 0), precisao: prec, rotulo: rotuloDef };
      }
      const r = await aliado.rollDefesa("lm", rotuloDef, { bonusPrecisao: validacao.bonusPrecisao, confronto: true });
      return { res: r, total: r.precisao + (Number(r.dados) || 0), precisao: r.precisao, rotulo: rotuloDef };
    };
    let def = await rolarDefesaAliado();
    const ladoDefesa = (d) => ({ total: d.total, precisao: d.precisao, critico: !!d.res?.critico, erroCritico: !!d.res?.erroCritico });
    const ladoAtaque = () => ({ total: atk.total, precisao: preparo.precisao, critico: !!atk.res.critico, erroCritico: !!atk.res.erroCritico });
    const contador = { n: 0 };
    let resultado = resolverTesteOposto(ladoAtaque(), ladoDefesa(def));
    while (resultado.vencedor === "refazer" && contador.n < 5) {
      contador.n += 1;
      if (fluxo.grupoArea) {
        // v2.34.0 — multi-alvo: o teste de acerto é único (LB p. 89),
        // então o empate re-rola só a defesa deste alvo.
        notas.push(`Empate (${resultado.motivo}) — a defesa é refeita (${contador.n}/5); o rolamento do ataque é o mesmo para todos os alvos (LB p. 89).`);
        def = await rolarDefesaAliado();
        resultado = resolverTesteOposto(ladoAtaque(), ladoDefesa(def));
        continue;
      }
      notas.push(`Empate (${resultado.motivo}) — os testes são refeitos (${contador.n}/5).`);
      const novoAtk = await atacante.rollTeste(preparo.precisao, labelAtaque, null, { criticoMin: preparo.criticoMin, confronto: true });
      atk.res = novoAtk; atk.total = preparo.precisao + (Number(novoAtk.dados) || 0);
      fluxo.ataqueRolado = { dados: Number(novoAtk.dados) || 0, total: atk.total, critico: !!novoAtk.critico, erroCritico: !!novoAtk.erroCritico, grau: novoAtk.grau };
      def = await rolarDefesaAliado();
      resultado = resolverTesteOposto(ladoAtaque(), ladoDefesa(def));
    }
    if (resultado.vencedor === "refazer") {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `${labelAtaque} — empate sem desempate`,
        content: `<p>Atacante: <strong>${escaparHtmlChat(atacante.name)}</strong> · Arma: <strong>${escaparHtmlChat(atacante._armaDoAtaque(preparo, ataque.label ?? "", typeof ataque.poder === "string" ? ataque.poder : ""))}</strong> · Alvo: <strong>${escaparHtmlChat(defensor.name)}</strong></p><p>Após 5 re-rolagens, o confronto segue empatado (ataque ${atk.total} × defesa de ${escaparHtmlChat(aliado.name)} ${def.total}, precisão ${preparo.precisao} × ${def.precisao}). O mestre decide o desfecho (LB p. 249) — ${ataque.manobraEspecialId ? "nenhum efeito da manobra foi aplicado" : "nenhum dano foi aplicado"}.</p>`,
        messageMode: "public"
      });
      return { vencedor: "indeciso", motivo: "Empate após 5 re-rolagens — o mestre decide.", danoFinal: 0, grauEfetivo: 0, efeitoManobraAplicado: false };
    }
    if (resultado.vencedor === "ataque") {
      await atacante._postarPromptDefesaAposAliado(fluxo, aliado, `o teste de ${rotuloDef} (${def.total}) não venceu o ataque (${atk.total})`);
      return { vencedor: "ataque", aliadoFalhou: true, motivo: "A defesa do aliado falhou — o alvo se defende com um novo prompt.", danoFinal: 0, grauEfetivo: 0 };
    }
    return atacante._postarResultadoFluxoAliado({ aliado, defensor, preparo, atk, def, escolha, fluxo, vencedor: "defesa", motivo: resultado.motivo, notas, validacao, nivel });
  }

  /**
   * v2.30.0 — Novo prompt para a defesa própria do alvo, após a
   * defesa do aliado falhar (LB p. 266: a defesa não foi realizada
   * a tempo — o alvo ainda pode se defender). O rolamento do ataque
   * já feito vai nas flags (`ataqueRolado`) e é reutilizado na
   * resolução — o ataque só é rolado uma vez (LB p. 256). Sem a
   * seção de aliados (uma só tentativa de defesa de aliado por
   * ataque — ver DECISOES-AUTOMACAO.md). Sem defesa própria válida,
   * resolve direto como acerto automático com o rolamento guardado.
   */
  async _postarPromptDefesaAposAliado(fluxo, aliado, motivoFalha, { ataqueJaRolado = true } = {}) {
    const defensor = ShinobiActor._atorPorReferencia(fluxo.defensorUuid, fluxo.defensorId);
    if (!defensor) return null;
    const habilidadeId = fluxo.habilidadeId;
    const ataque = fluxo.ataque ?? {};
    const { linhas, validas, podeDesaparecer, temTecnica } = this._opcoesDefesaPrompt(defensor, habilidadeId, { ...ataque, flanqueando: !!fluxo.flanqueando });
    if (!validas.length) {
      const preparo = this._preparoDoFluxo(habilidadeId, ataque);
      const ar = fluxo.ataqueRolado ?? {};
      const atk = { res: { dados: ar.dados ?? 0, grau: ar.grau ?? 1, critico: !!ar.critico, erroCritico: !!ar.erroCritico }, total: ar.total ?? 0 };
      return this._postarResultadoFluxoAliado({ aliado, defensor, preparo, atk, def: null, escolha: "esquiva", fluxo, vencedor: "ataque", motivo: `${motivoFalha} ${defensor.name} não tem nenhuma defesa válida — sucesso automático do atacante (LB p. 250).`, notas: [], validacao: null, nivel: 0 });
    }
    const novoFluxo = { ...fluxo, ataqueRolado: fluxo.ataqueRolado ?? null, resolvido: false };
    // v2.34.0 — o segundo prompt é individual (não é anúncio do grupo).
    delete novoFluxo.grupoArea;
    delete novoFluxo.anuncio;
    const avisoRolagem = ataqueJaRolado ? "O ataque já foi rolado — o total só será revelado no resultado." : "O ataque ainda não foi rolado — ele será rolado depois da escolha (LB p. 256).";
    const msg = await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: defensor }),
      flavor: `${this.name} ataca ${defensor.name} — escolha a defesa`,
      content: `<p><strong>${escaparHtmlChat(aliado.name)}</strong> tentou defender <strong>${escaparHtmlChat(defensor.name)}</strong> e falhou (${escaparHtmlChat(motivoFalha)}). ${avisoRolagem} ${escaparHtmlChat(defensor.name)} ainda pode se defender (LB p. 266–267: a defesa do aliado não foi realizada a tempo).</p><ul>${linhas}</ul>${podeDesaparecer ? `<p><label><input type="checkbox" data-desaparecer aria-label="Desaparecer (Hiraishin): 2 de chakra"> Desaparecer (Hiraishin, LB p. 246): 2 de chakra — se o ataque acertar (não-crítico), o atacante re-rola e fica com o pior resultado; se a defesa for bem-sucedida, o defensor pode se deslocar para um selo jutsu-shiki.</label></p>` : ""}${temTecnica ? `<p>Defender com Técnica: <input type="text" data-tecnica-nome aria-label="Nome da técnica de defesa" placeholder="Nome da técnica" style="width: 12em"> <input type="number" data-tecnica-custo aria-label="Custo de chakra da técnica de defesa" placeholder="Chakra" min="0" value="0" style="width: 5em"></p>` : ""}`,
      flags: { "shinobi-no-sho": { tipo: "fluxo-defesa", fluxo: novoFluxo } },
      messageMode: "public"
    });
    return { fluxo: true, mensagemId: msg?.id ?? null };
  }

  /**
   * v2.32.0/v2.33.0 — Efeito da manobra especial no resultado do
   * fluxo (LB p. 267–268): Atropelar/Derrubar/Empurrar da Investida
   * e Agarrar/Desarmar/Derrubar/Empurrar como ação padrão. A manobra
   * não causa dano por si só — o desfecho é o efeito, conforme quem
   * venceu e qual defesa foi usada. Vitória do ataque: Agarrar deixa
   * a vítima Impedida (com as regras de escapar/manter); Desarmar faz
   * o item cair a 3 m + 1 m por 4 de diferença; Atropelar/Derrubar
   * deixam Caído (Atropelar: o atacante avança); Empurrar empurra
   * 1 m + 1 m por 4 de diferença e o atacante avança junto.
   * Atropelar vencido por Esquiva/Antecipar: o alvo sai da frente;
   * vencido por Bloqueio: continua de pé e detém o avanço; outras
   * defesas (Barreira/Repelir do aliado) aplicam os efeitos descritos
   * nelas. Nas demais manobras, defesa vencedora = nenhum efeito.
   * Ajudar Aliado com sucesso: o aliado se interpõe e sofre o efeito
   * no lugar do alvo (mesma leitura do dano, LB p. 267; GAS p. 87 —
   * decisão registrada em DECISOES-AUTOMACAO.md). Agarrar Agressivo
   * (GAS p. 31) e Desarme Agressivo (LB p. 70) espelham o caminho
   * direto: o dano (base corporal × grau) é anotado no resultado
   * para aplicação manual, sem entrar no danoFinal do fluxo.
   * Camuflagem que falha nega o efeito, como nega o dano (LB p. 273).
   * As condições são marcadas pelo jogador/mestre (o sistema não
   * marca sozinho, como no caminho direto).
   * @returns {{html: string, aplicado: boolean, distancia: number|null, danoAgressivo: number}}
   */
  _efeitoManobraEspecialFluxo({ manobraId, defensor, vitima, escolha, vencedor, diferenca = 0, camuflagemFalhou = false, interposicao = false, grau = 1, danoArma = 0, agarrarAgressivo = false, desarmeAgressivo = false }) {
    if (!manobraId) return { html: "", aplicado: false, distancia: null, danoAgressivo: 0 };
    const nome = { agarrar: "Agarrar", atropelar: "Atropelar", derrubar: "Derrubar", desarmar: "Desarmar", empurrar: "Empurrar" }[manobraId] ?? "Manobra especial";
    if (camuflagemFalhou) {
      return { html: `<p><strong>${escaparHtmlChat(nome)}</strong> — a camuflagem fez o ataque errar na névoa: nenhum efeito (LB p. 273).</p>`, aplicado: false, distancia: null, danoAgressivo: 0 };
    }
    if (vencedor === "ataque" || interposicao) {
      const quem = vitima?.name ?? defensor?.name ?? "o alvo";
      const interposto = interposicao ? ` ${escaparHtmlChat(quem)} se interpôs pelo Ajudar Aliado e sofre o efeito no lugar de ${escaparHtmlChat(defensor.name)} (LB p. 267; GAS p. 87).` : "";
      const grauEfetivo = Math.max(1, Number(grau) || 1);
      if (manobraId === "agarrar") {
        // Ricardo, 2026-12-17: Agarrar fora da automação. Fluxo
        // legado não aplica condição nem guarda vínculo; mesa resolve
        // e marca Agarrado pelo token se for o caso.
        return { html: `<p><strong>Agarrar</strong> — fora da automação: a mesa resolve Agarrar, manter e escapar. Se ficar agarrado, marque a condição <strong>Agarrado</strong> pelo token.</p>`, aplicado: false, distancia: null, danoAgressivo: 0 };
      }
      if (manobraId === "desarmar") {
        const distancia = distanciaDesarme(Math.max(0, Number(diferenca) || 0));
        const danoAgressivo = desarmeAgressivo ? this.danoBaseCorporal(Number(danoArma) || 0) * grauEfetivo : 0;
        const agressivo = desarmeAgressivo
          ? `<p><strong>Desarme Agressivo</strong> (LB p. 70): além de desarmar, causa <strong>${danoAgressivo} de dano</strong> em ${escaparHtmlChat(quem)} (dano base corporal × Grau ${grauEfetivo}).</p>`
          : "";
        return { html: `<p><strong>Desarmar</strong> — o item de ${escaparHtmlChat(quem)} cai a <strong>${distancia} m</strong> do portador (3 m + 1 m por 4 de diferença). Apanhar o item é uma ação parcial (LB p. 268).${interposto}</p>${agressivo}`, aplicado: true, distancia, danoAgressivo };
      }
      if (manobraId === "atropelar") {
        return { html: `<p><strong>Atropelar</strong> — ${escaparHtmlChat(quem)} cai (Caído) e ${escaparHtmlChat(this.name)} avança. Marque a condição Caído em ${escaparHtmlChat(quem)} (LB p. 268).${interposto}</p>`, aplicado: true, distancia: null, danoAgressivo: 0 };
      }
      if (manobraId === "derrubar") {
        return { html: `<p><strong>Derrubar</strong> — ${escaparHtmlChat(quem)} cai (Caído). Marque a condição Caído em ${escaparHtmlChat(quem)}. A queda normalmente não causa dano (LB p. 268).${interposto}</p>`, aplicado: true, distancia: null, danoAgressivo: 0 };
      }
      const distancia = distanciaEmpurrar(Math.max(0, Number(diferenca) || 0));
      return { html: `<p><strong>Empurrar</strong> — ${escaparHtmlChat(quem)} é empurrado <strong>${distancia} m</strong> (1 m + 1 m por 4 de diferença). ${escaparHtmlChat(this.name)} deve avançar junto, até o limite do deslocamento (LB p. 268).${interposto}</p>`, aplicado: true, distancia, danoAgressivo: 0 };
    }
    if (manobraId === "atropelar") {
      if (escolha === "esquiva" || escolha === "antecipar") {
        return { html: `<p><strong>Atropelar</strong> — ${escaparHtmlChat(defensor.name)} saiu da frente com ${escolha === "esquiva" ? "Esquiva" : "Antecipar"} e evita a manobra (LB p. 268).</p>`, aplicado: false, distancia: null, danoAgressivo: 0 };
      }
      if (escolha === "bloqueio") {
        return { html: `<p><strong>Atropelar</strong> — ${escaparHtmlChat(defensor.name)} venceu com Bloqueio: continua de pé e detém o avanço de ${escaparHtmlChat(this.name)} (LB p. 268).</p>`, aplicado: false, distancia: null, danoAgressivo: 0 };
      }
      return { html: `<p><strong>Atropelar</strong> — a defesa venceu; outras defesas aplicam os efeitos descritos nelas (LB p. 268) — confirme com o mestre.</p>`, aplicado: false, distancia: null, danoAgressivo: 0 };
    }
    return { html: `<p><strong>${escaparHtmlChat(nome)}</strong> — a defesa se sustenta: nenhum efeito (LB p. 267–268).</p>`, aplicado: false, distancia: null, danoAgressivo: 0 };
  }

  /**
   * v2.30.0 — Mensagem de resultado da defesa de aliado (no
   * atacante): espelha _postarResultadoFluxo, com o dano da defesa
   * de aliado. Barreira/Repelir com sucesso absorvem a base até a
   * dureza (LB p. 97–98; GAS p. 50–51); o resto sofre a dureza de
   * corpo do alvo antes do grau (LB p. 274–275). Ajudar Aliado com
   * sucesso: o aliado se interpõe e sofre o ataque no lugar do alvo
   * (LB p. 267; GAS p. 87). Repelir absorvendo tudo repele os
   * adjacentes à técnica 1 m (manual — o jogador move os tokens).
   * As flags são as mesmas da mensagem de dano do rollAtaque, para
   * o rerolarGrauChat reutilizar.
   */
  async _postarResultadoFluxoAliado({ aliado, defensor, preparo, atk, def, escolha, fluxo, vencedor, motivo, notas = [], validacao = null, nivel = 0 }) {
    const ataque = fluxo.ataque ?? {};
    const habilidadeId = fluxo.habilidadeId;
    const acertou = vencedor === "ataque" && !atk.res.erroCritico;
    const rotuloDef = escolha === "barreira" ? `Barreira (Nv ${nivel})` : escolha === "repelir" ? `Repelir (Nv ${nivel})` : "Ajudar Aliado";
    let dano = { danoFinal: 0, grauEfetivo: 0, grauBase: atk.res.grau, criticoEfetivo: false, danoBaseEfetivo: 0, base: preparo.base, grauTexto: `Grau ${atk.res.grau}`, notaCriticoAtemi: "", pisoAplicado: false, grauMinimo: 0 };
    let notaCamuflagem = "";
    let linhaAbsorcao = "";
    let linhaInterpor = "";
    // v2.32.0/v2.33.0 — manobra especial (Investida ou ação padrão): sem dano para absorver
    // ou interpor — o desfecho é o efeito (ver _efeitoManobraEspecialFluxo).
    const manobraId = ataque.manobraEspecialId ?? null;
    if (!manobraId && vencedor === "defesa" && !atk.res.erroCritico && (escolha === "barreira" || escolha === "repelir")) {
      const r1 = danoComDureza(preparo.base, validacao?.dureza ?? 0);
      if (r1.base === 0) {
        linhaAbsorcao = `<p>${rotuloDef} de ${escaparHtmlChat(aliado.name)} (dureza ${validacao.dureza}) absorveu todo o dano base ${preparo.base} — nenhum dano passa.${escolha === "repelir" ? " Os adjacentes à técnica são repelidos 1 m para trás (mova os tokens manualmente, GAS p. 50–51)." : ""}</p>`;
      } else {
        dano = this._calcularDanoAtaque({ ...preparo, base: r1.base }, atk.res, { dureza: defensor.durezaCorpoEfetiva(), ignorarDureza: this._ignorarDureza(defensor, preparo), acertou: true, ajusteGrau: ataque.ajusteGrau ?? 0, motivoAjusteGrau: ataque.motivoAjusteGrau ?? "", poder: ataque.poder ?? null, danoFixo: ataque.danoFixo ?? 0 });
        linhaAbsorcao = `<p>${rotuloDef} de ${escaparHtmlChat(aliado.name)} (dureza ${validacao.dureza}) absorveu ${preparo.base - r1.base} do dano base ${preparo.base} — restam ${r1.base} antes da dureza de corpo de ${escaparHtmlChat(defensor.name)} (${defensor.durezaCorpoEfetiva()}).</p>`;
      }
    } else if (!manobraId && vencedor === "defesa" && !atk.res.erroCritico && escolha === "ajudarAliado") {
      dano = this._calcularDanoAtaque(preparo, atk.res, { dureza: aliado.durezaCorpoEfetiva(), ignorarDureza: this._ignorarDureza(aliado, preparo), acertou: true, ajusteGrau: ataque.ajusteGrau ?? 0, motivoAjusteGrau: ataque.motivoAjusteGrau ?? "", poder: ataque.poder ?? null, danoFixo: ataque.danoFixo ?? 0 });
      linhaInterpor = `<p>Ajudar Aliado: ${escaparHtmlChat(aliado.name)} se interpôs e sofre o ataque no lugar de ${escaparHtmlChat(defensor.name)} (LB p. 267; GAS p. 87).</p>`;
    } else if (acertou) {
      dano = this._calcularDanoAtaque(preparo, atk.res, { dureza: defensor.durezaCorpoEfetiva(), ignorarDureza: this._ignorarDureza(defensor, preparo), acertou: true, ajusteGrau: ataque.ajusteGrau ?? 0, motivoAjusteGrau: ataque.motivoAjusteGrau ?? "", poder: ataque.poder ?? null, danoFixo: ataque.danoFixo ?? 0 });
    }
    let camuflagemFalhou = false;
    const interposicao = vencedor === "defesa" && escolha === "ajudarAliado" && !atk.res.erroCritico;
    if ((dano.danoFinal > 0 || (manobraId && (acertou || interposicao))) && ataque.camuflagem?.falhaMax) {
      const cam = await this._rolarCamuflagem(ataque.camuflagem, true, dano.criticoEfetivo || !!atk.res.critico);
      notaCamuflagem = cam.nota;
      if (cam.falhou) { dano.danoFinal = 0; camuflagemFalhou = true; }
    }
    const linhaAtaque = `<p>Ataque: 2d8 + ${preparo.precisao} = <strong>${atk.total}</strong> (dados ${atk.res.dados})${atk.res.critico ? " — acerto crítico" : ""}${atk.res.erroCritico ? " — erro crítico" : ""}.</p>`;
    const linhaDefesa = def ? `<p>Defesa de aliado (${rotuloDef}, ${escaparHtmlChat(aliado.name)}): 2d8 + ${def.precisao} = <strong>${def.total}</strong> (dados ${def.res.dados})${def.res.critico ? " — acerto crítico" : ""}${def.res.erroCritico ? " — erro crítico" : ""}.</p>` : `<p>Defesa de aliado (${rotuloDef}, ${escaparHtmlChat(aliado.name)}): sem teste — ${escaparHtmlChat(motivo)}</p>`;
    const vitima = interposicao ? aliado : defensor;
    // Sem teste de defesa (crítico/sem defesa válida), a diferença do
    // Empurrar usa a Dif de Esquiva do alvo — mesma conta do caminho
    // direto (rollManobraEspecial compara com a Dif do alvo).
    const diferenca = def ? atk.total - def.total : atk.total - defensor._difEsquivaFluxo(this, habilidadeId, { flanqueando: !!fluxo.flanqueando, area: !!ataque.area, poder: ataque.poder ?? null, categoria: ataque.categoria ?? "", bonusDefesaTamanho: ataque.bonusDefesaTamanho ?? 0 });
    const efeito = this._efeitoManobraEspecialFluxo({ manobraId, defensor, vitima, escolha, vencedor, diferenca, camuflagemFalhou, interposicao, grau: atk.res.grau, danoArma: ataque.manobraDanoArma ?? 0, agarrarAgressivo: !!ataque.agarrarAgressivo, desarmeAgressivo: !!ataque.desarmeAgressivo });
    const cartao = cartaoAtaqueHtml({ atacante: this.name, arma: this._armaDoAtaque(preparo, ataque.label ?? "", typeof ataque.poder === "string" ? ataque.poder : ""), alvos: ShinobiActor._alvosDoFluxo(fluxo, defensor), danoBase: dano.danoBaseEfetivo, grau: dano.grauEfetivo || atk.res.grau, grauTexto: dano.grauTexto, danoFixo: dano.danoFixoEfetivo ?? 0, danoTotal: dano.danoFinal, semDano: !!manobraId });
    const linhaDano = manobraId ? `${cartao}${efeito.html}` : dano.danoFinal > 0 ? cartao : `${cartao}<p>A defesa de aliado se sustenta — nenhum dano.</p>`;
    const propostaDano = manobraId ? ShinobiActor._propostaDano(vitima, efeito.danoAgressivo, { critico: false, letal: true }) : ShinobiActor._propostaDano(vitima, dano.danoFinal, { critico: dano.criticoEfetivo, letal: ataque.letal !== false });
    const defesaNota = (dano.criticoEfetivo && !manobraId) ? (ataque.letal === false ? `<p>O alvo não tem direito a teste de defesa (acerto crítico, LB p. 250); dano não-letal não causa Sangrando (LB p. 258).</p>` : `<p>O alvo não tem direito a teste de defesa e sempre fica sangrando (acerto crítico, LB p. 250, 258).</p>`) : "";
    const criticoEsp = (dano.criticoEfetivo && !manobraId) ? this._notaCriticoEspecializado(ataque.tipoDano ?? "", ataque.danoBase ?? 0) : "";
    const poderNome = typeof ataque.poder === "string" ? ataque.poder : "";
    const podeReRolarGrau = !manobraId && !camuflagemFalhou && dano.danoFinal > 0 && poderNome !== "" && this.temTecnicaEficiente();
    const botaoReRolarGrau = podeReRolarGrau ? `<p><button type="button" data-sns-rerolar-grau data-atacante-id="${this.id}">Técnica Eficiente: re-rolar o grau (ação de movimento, LB p. 74)</button></p>` : "";
    // v3.15.0 — Réplica ofertada só no gatilho detectável (LB p. 82).
    const gReplica = (!manobraId && acertou) ? gatilhoReplica({
      tem: defensor.temAptidao("replicaEnganadora") || defensor.temTalentoId("replicaEnganadora"),
      diferenca, habilidadeId, poder: poderNome, escolha,
      usosCena: Number(defensor._flagAptidao("replicaUsosCena")) || 0,
      nivel: defensor.nivelAptidao("replicaEnganadora") || 1 }) : { oferecer: false };
    const botaoReplica = gReplica.oferecer
      ? `<p><button type="button" data-sns-replica>Réplica Enganadora: clone recebe o ataque (4 de chakra, LB p. 82)</button></p>` : "";
    const linhasNotas = notas.map((n) => `<p>${escaparHtmlChat(n)}</p>`).join("");
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${ataque.label || preparo.nomeHab} — ${this.name} × ${defensor.name} (defesa de ${aliado.name})`,
      content: `${seloResolucaoHtml({ vencedor })}${linhaAtaque}${linhaDefesa}<p>${escaparHtmlChat(motivo)}</p>${linhasNotas}${linhaAbsorcao}${linhaInterpor}${linhaDano}${preparo.notaFinal ? `<p>${escaparHtmlChat(preparo.notaFinal)}</p>` : ""}${dano.notaCriticoAtemi ? `<p>${escaparHtmlChat(dano.notaCriticoAtemi)}</p>` : ""}${notaCamuflagem ? `<p>${escaparHtmlChat(notaCamuflagem)}</p>` : ""}${defesaNota}${criticoEsp}${botaoReRolarGrau}${ShinobiActor._htmlPropostaDano(vitima, propostaDano?.danoFinal ?? 0, { critico: propostaDano?.critico, letal: propostaDano?.letal })}`,
      flags: { "shinobi-no-sho": { tipo: "ataque", habilidade: habilidadeId, danoFinal: dano.danoFinal, grau: dano.grauEfetivo, grauBase: dano.grauBase, critico: dano.criticoEfetivo, danoBaseEfetivo: dano.danoBaseEfetivo, ajusteGrau: ataque.ajusteGrau ?? 0, motivoAjusteGrau: ataque.motivoAjusteGrau ?? "", grauMinimo: dano.grauMinimo, atacanteId: this.id, atacanteUuid: this.uuid ?? "", tecnicaEficienteUsada: false, fluxo: true, investida: !!ataque.investida, manobraEspecialId: manobraId, danoFixoEfetivo: dano.danoFixoEfetivo ?? 0, propostaDano } },
      messageMode: "public"
    });
    return { ...atk.res, sucesso: acertou, critico: dano.criticoEfetivo, danoFinal: dano.danoFinal, grauEfetivo: dano.grauEfetivo, vencedor, motivo, manobraEspecialId: manobraId, efeitoManobraAplicado: efeito.aplicado, danoManobraAgressiva: efeito.danoAgressivo ?? 0, diferenca };
  }

  /**
   * v2.29.0 — Confronto ataque-vs-defesa (no atacante): erro crítico
   * e acerto crítico do ataque resolvem sem teste de defesa (LB p.
   * 250); senão rola a defesa e compara com resolverTesteOposto
   * (LB p. 249–250), com loop de empate (teto de 5 re-rolagens
   * compartilhado com o Desaparecer — depois disso, os totais vão
   * para o mestre decidir, sem inventar vencedor e sem dano).
   * Desaparecer (LB p. 246): se o ataque venceu (não-crítico), o
   * atacante re-rola e fica com o pior resultado; se o Antecipar foi
   * falha crítica, o Desaparecer é anulado.
   */
  async _resolverConfronto(defensor, preparo, resAtaque, escolha, ctx) {
    const atacante = this;
    const { fluxo } = ctx;
    const ataque = fluxo.ataque ?? {};
    const habilidadeId = fluxo.habilidadeId;
    let desaparecer = !!ctx.desaparecer;
    const notas = [];
    const contador = { n: 0 };
    const labelAtaque = ataque.label || preparo.nomeHab;
    const rolarAtaque = async () => {
      const r = await atacante.rollTeste(preparo.precisao, labelAtaque, null, { criticoMin: preparo.criticoMin, confronto: true });
      return { res: r, total: preparo.precisao + (Number(r.dados) || 0) };
    };
    let notaCondicaoAnotada = false;
    const rolarDefesa = async () => {
      const validacao = defensor.validarDefesa(atacante, escolha, { habilidadeId, poder: ataque.poder ?? null, flanqueando: !!fluxo.flanqueando, categoria: ataque.categoria ?? "", area: !!ataque.area, meteorosMirado: !!ataque.meteorosMirado, desaparecer });
      if (!validacao.valida) return { invalidada: true, motivo: validacao.motivo };
      // v2.35.0/v2.37.0 — modificador de condições do alvo (LB p.
      // 86–87, 263, 273, 276–278) anotado uma vez no resultado.
      const notaCondicao = validacao.notaCondicao || validacao.notaArea || "";
      if (notaCondicao && !notaCondicaoAnotada) {
        notas.push(ataque.area ? `Defesa contra área: ${notaCondicao}.` : `Condições do alvo: ${notaCondicao}.`);
        notaCondicaoAnotada = true;
      }
      // v2.32.0/v2.33.0 — alvo maior contra manobra especial: +1 na defesa
      // por categoria acima (LB p. 267–268), na Dif e no resistido.
      const bonusTamanho = Math.max(0, Number(ataque.bonusDefesaTamanho) || 0);
      if (escolha === "esquiva") {
        // v2.35.0 — agarrado/impedido contra área: Dif fixa 9, sem
        // somar tamanho/flanqueio (valor fixo, LB p. 86–87, 278) e
        // precisão efetiva 0 no desempate.
        // v2.37.0 — fora disso, o modificador de condições entra na
        // Dif e na precisão de desempate (caído −3/+3, defesa
        // debilitada, Fintado −2 salvo Desaparecer, flanqueio −1 —
        // tudo já com o teto, sem dupla contagem).
        if (validacao.difFixa != null) {
          const dif = validacao.difFixa;
          return { res: null, total: dif, precisao: 0, dif, rotulo: `Esquiva (Dif ${dif} fixa)` };
        }
        const bonusCondicoes = Number(validacao.bonusPrecisao) || 0;
        const dif = defensor.difDefesaContra(atacante, habilidadeId, { ignorarFinta: true }) + bonusTamanho + bonusCondicoes;
        return { res: null, total: dif, precisao: defensor.precisaoEsquivaContra() + bonusCondicoes, dif, rotulo: `Esquiva (Dif ${dif})` };
      }
      const hab = escolha === "bloqueio" ? "cc" : "lm";
      const rotulo = escolha === "bloqueio" ? "Bloqueio (CC)" : escolha === "antecipar" ? "Antecipar (LM)" : escolha === "evadir" ? "Evadir (LM)" : `Defender com Técnica (LM${ctx.tecnica ? ` — ${ctx.tecnica}` : ""})`;
      const bonusPrecisao = (Number(validacao.bonusPrecisao) || 0) + bonusTamanho;
      const r = await defensor.rollDefesa(hab, rotulo, { bonusPrecisao, confronto: true });
      return { res: r, total: r.precisao + (Number(r.dados) || 0), precisao: r.precisao, rotulo };
    };
    const ladoAtaque = (a) => ({ total: a.total, precisao: preparo.precisao, critico: !!a.res.critico, erroCritico: !!a.res.erroCritico });
    const ladoDefesa = (d) => ({ total: d.total, precisao: d.precisao, critico: !!d.res?.critico, erroCritico: !!d.res?.erroCritico });
    const confrontar = async (atkAtual, defAtual) => {
      let r = resolverTesteOposto(ladoAtaque(atkAtual), ladoDefesa(defAtual));
      while (r.vencedor === "refazer" && contador.n < 5) {
        // v2.34.0 — multi-alvo: o teste de acerto é único (LB p. 89).
        // Empate contra Esquiva (Dif fixa, sem rolamento de defesa)
        // não tem o que re-rolar deste lado — fica indeciso para o
        // mestre. Contra defesa resistida, re-rola só a defesa.
        if (ctx.multiAlvo && escolha === "esquiva") break;
        contador.n += 1;
        if (ctx.multiAlvo) {
          notas.push(`Empate (${r.motivo}) — a defesa é refeita (${contador.n}/5); o rolamento do ataque é o mesmo para todos os alvos (LB p. 89).`);
          defAtual = await rolarDefesa();
          if (defAtual.invalidada) return { invalidada: true, motivo: defAtual.motivo, atk: atkAtual, def: defAtual };
          r = resolverTesteOposto(ladoAtaque(atkAtual), ladoDefesa(defAtual));
          continue;
        }
        notas.push(`Empate (${r.motivo}) — os testes são refeitos (${contador.n}/5).`);
        atkAtual = await rolarAtaque();
        if (escolha !== "esquiva") {
          defAtual = await rolarDefesa();
          if (defAtual.invalidada) return { invalidada: true, motivo: defAtual.motivo, atk: atkAtual, def: defAtual };
        }
        r = resolverTesteOposto(ladoAtaque(atkAtual), ladoDefesa(defAtual));
      }
      return { resultado: r, atk: atkAtual, def: defAtual };
    };
    let atk = { res: resAtaque, total: preparo.precisao + (Number(resAtaque.dados) || 0) };
    if (atk.res.erroCritico) {
      return this._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha, fluxo, vencedor: "defesa", motivo: "Erro crítico do ataque (2–3) — a defesa é bem-sucedida automaticamente, sem testes (LB p. 250).", notas, desaparecer: false });
    }
    if (atk.res.critico) {
      return this._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha, fluxo, vencedor: "ataque", motivo: "Acerto crítico (15–16) — o alvo não tem direito a teste de defesa (LB p. 250).", notas, desaparecer: false });
    }
    let def = await rolarDefesa();
    if (def.invalidada) {
      return this._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha, fluxo, vencedor: "ataque", motivo: `Defesa invalidada na resolução: ${def.motivo}`, notas, desaparecer: false, invalidada: true });
    }
    let conf = await confrontar(atk, def);
    if (conf.invalidada) {
      return this._postarResultadoFluxo({ defensor, preparo, atk: conf.atk, def: null, escolha, fluxo, vencedor: "ataque", motivo: `Defesa invalidada na resolução: ${conf.motivo}`, notas, desaparecer: false, invalidada: true });
    }
    atk = conf.atk; def = conf.def;
    let resultado = conf.resultado;
    if (resultado.vencedor === "refazer") {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `${labelAtaque} — empate sem desempate`,
        content: `<p>Atacante: <strong>${escaparHtmlChat(this.name)}</strong> · Arma: <strong>${escaparHtmlChat(this._armaDoAtaque(preparo, ataque.label ?? "", typeof ataque.poder === "string" ? ataque.poder : ""))}</strong> · Alvo: <strong>${escaparHtmlChat(defensor.name)}</strong></p><p>Após 5 re-rolagens, o confronto segue empatado (ataque ${atk.total} × defesa ${def.total}, precisão ${preparo.precisao} × ${def.precisao}). O mestre decide o desfecho (LB p. 249) — ${ataque.manobraEspecialId ? "nenhum efeito da manobra foi aplicado" : "nenhum dano foi aplicado"}.</p>`,
        messageMode: "public"
      });
      return { vencedor: "indeciso", motivo: "Empate após 5 re-rolagens — o mestre decide.", danoFinal: 0, grauEfetivo: 0, efeitoManobraAplicado: false };
    }
    if (resultado.vencedor === "ataque" && desaparecer && !atk.res.critico) {
      if (escolha === "antecipar" && def.res?.erroCritico) {
        notas.push("Desaparecer anulado: o teste de Antecipar foi uma falha crítica (LB p. 246) — vale o rolamento original do ataque.");
        desaparecer = false;
      } else {
        const novo = await rolarAtaque();
        if (novo.total < atk.total) {
          // v2.34.0 — multi-alvo: o pior resultado vale só contra
          // este defensor; os demais seguem contra o rolamento
          // compartilhado (LB p. 89, 246).
          notas.push(`Desaparecer (Hiraishin, LB p. 246): o ataque é re-rolado e vale o pior resultado (total ${atk.total} → ${novo.total})${ctx.multiAlvo ? " — só contra este alvo; o rolamento compartilhado não muda para os demais (LB p. 89)" : ""}.`);
          atk = novo;
          conf = await confrontar(atk, def);
          if (conf.invalidada) {
            return this._postarResultadoFluxo({ defensor, preparo, atk: conf.atk, def: null, escolha, fluxo, vencedor: "ataque", motivo: `Defesa invalidada na resolução: ${conf.motivo}`, notas, desaparecer: false, invalidada: true });
          }
          atk = conf.atk; def = conf.def;
          resultado = conf.resultado;
          if (resultado.vencedor === "refazer") {
            await ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor: this }),
              flavor: `${labelAtaque} — empate sem desempate`,
              content: `<p>Atacante: <strong>${escaparHtmlChat(this.name)}</strong> · Arma: <strong>${escaparHtmlChat(this._armaDoAtaque(preparo, ataque.label ?? "", typeof ataque.poder === "string" ? ataque.poder : ""))}</strong> · Alvo: <strong>${escaparHtmlChat(defensor.name)}</strong></p><p>Após 5 re-rolagens, o confronto segue empatado (ataque ${atk.total} × defesa ${def.total}, precisão ${preparo.precisao} × ${def.precisao}). O mestre decide o desfecho (LB p. 249) — ${ataque.manobraEspecialId ? "nenhum efeito da manobra foi aplicado" : "nenhum dano foi aplicado"}.</p>`,
              messageMode: "public"
            });
            return { vencedor: "indeciso", motivo: "Empate após 5 re-rolagens — o mestre decide.", danoFinal: 0, grauEfetivo: 0, efeitoManobraAplicado: false };
          }
        } else {
          notas.push(`Desaparecer (Hiraishin, LB p. 246): o ataque é re-rolado e vale o pior resultado (novo total ${novo.total} não é pior que ${atk.total} — vale o original).`);
        }
      }
    }
    return this._postarResultadoFluxo({ defensor, preparo, atk, def, escolha, fluxo, vencedor: resultado.vencedor, motivo: resultado.motivo, notas, desaparecer });
  }

  /**
   * v2.29.0 — Ataque sem defesa (indefeso ou nenhuma defesa válida):
   * sucesso automático do atacante (LB p. 250), mas o 2d8 ainda é
   * rolado para o grau, com grau mínimo 1 (LB p. 258); o erro crítico
   * (2–3) continua falhando sempre (LB p. 250).
   */
  async _resolverAtaqueSemDefesa(habilidadeId, opts, preparo, defensor, motivo) {
    await this._consumirModosAtaque(preparo);
    const res = await this.rollTeste(preparo.precisao, `${opts.label || preparo.nomeHab}`, null, { criticoMin: preparo.criticoMin, confronto: true });
    const atk = { res, total: preparo.precisao + (Number(res.dados) || 0) };
    const fluxo = { habilidadeId, ataque: { ...opts, poder: typeof opts.poder === "string" ? opts.poder : (opts.poder?.nome ?? opts.poder?.id ?? null) }, flanqueando: !!opts.flanqueando };
    if (res.erroCritico) {
      return this._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha: "esquiva", fluxo, vencedor: "defesa", motivo: `${motivo} Mas o ataque foi um erro crítico (2–3) — falha sempre (LB p. 250).`, notas: [], desaparecer: false, semDefesa: true });
    }
    return this._postarResultadoFluxo({ defensor, preparo, atk, def: null, escolha: "esquiva", fluxo, vencedor: "ataque", motivo, notas: [], desaparecer: false, semDefesa: true });
  }

  /**
   * v2.29.0 — Mensagem de resultado do fluxo (no atacante): calcula
   * o dano com a dureza do alvo (LB p. 274–275), rola a camuflagem
   * quando há, e posta ataque × defesa, vencedor e dano — com o botão
   * da Técnica Eficiente quando o ataque foi uma técnica e o atacante
   * tem a aptidão (LB p. 74). As flags são as mesmas da mensagem de
   * dano do rollAtaque, para o rerolarGrauChat reutilizar.
   */
  async _postarResultadoFluxo({ defensor, preparo, atk, def, escolha, fluxo, vencedor, motivo, notas = [], desaparecer = false, semDefesa = false, invalidada = false }) {
    const ataque = fluxo.ataque ?? {};
    const habilidadeId = fluxo.habilidadeId;
    const acertou = vencedor === "ataque" && !atk.res.erroCritico;
    let dano = { danoFinal: 0, grauEfetivo: 0, grauBase: atk.res.grau, criticoEfetivo: false, danoBaseEfetivo: 0, base: preparo.base, grauTexto: `Grau ${atk.res.grau}`, notaCriticoAtemi: "", pisoAplicado: false, grauMinimo: 0 };
    let notaCamuflagem = "";
    let camuflagemFalhou = false;
    // v2.32.0/v2.33.0 — manobra especial (Investida ou ação padrão): o desfecho é o efeito
    // (Caído/empurrão/avanço), não dano — ver _efeitoManobraEspecialFluxo.
    const manobraId = ataque.manobraEspecialId ?? null;
    if (acertou) {
      dano = this._calcularDanoAtaque(preparo, atk.res, { dureza: defensor.durezaCorpoEfetiva(), ignorarDureza: this._ignorarDureza(defensor, preparo), acertou: true, ajusteGrau: ataque.ajusteGrau ?? 0, motivoAjusteGrau: ataque.motivoAjusteGrau ?? "", poder: ataque.poder ?? null, danoFixo: ataque.danoFixo ?? 0 });
      if (ataque.camuflagem?.falhaMax) {
        const cam = await this._rolarCamuflagem(ataque.camuflagem, true, dano.criticoEfetivo);
        notaCamuflagem = cam.nota;
        if (cam.falhou) { dano.danoFinal = 0; camuflagemFalhou = true; }
      }
    }
    const rotuloDefesa = { esquiva: "Esquiva", bloqueio: "Bloqueio", antecipar: "Antecipar", evadir: "Evadir", tecnica: "Defender com Técnica" }[escolha] ?? "Defesa";
    const linhaAtaque = `<p>Ataque: 2d8 + ${preparo.precisao} = <strong>${atk.total}</strong> (dados ${atk.res.dados})${atk.res.critico ? " — acerto crítico" : ""}${atk.res.erroCritico ? " — erro crítico" : ""}.</p>`;
    const linhaDefesa = semDefesa ? `<p>Sem defesa — ${escaparHtmlChat(motivo)}</p>` : def ? `<p>Defesa (${rotuloDefesa}): ${def.dif != null ? `Dif ${def.dif}` : `2d8 + ${def.precisao} = <strong>${def.total}</strong> (dados ${def.res.dados})${def.res.critico ? " — acerto crítico" : ""}${def.res.erroCritico ? " — erro crítico" : ""}`}.</p>` : `<p>Defesa (${rotuloDefesa}): sem teste — ${escaparHtmlChat(motivo)}</p>`;
    const diferenca = def ? atk.total - def.total : atk.total - defensor._difEsquivaFluxo(this, habilidadeId, { flanqueando: !!fluxo.flanqueando, area: !!ataque.area, poder: ataque.poder ?? null, categoria: ataque.categoria ?? "", bonusDefesaTamanho: ataque.bonusDefesaTamanho ?? 0 });
    const efeito = this._efeitoManobraEspecialFluxo({ manobraId, defensor, vitima: defensor, escolha, vencedor, diferenca, camuflagemFalhou, grau: atk.res.grau, danoArma: ataque.manobraDanoArma ?? 0, agarrarAgressivo: !!ataque.agarrarAgressivo, desarmeAgressivo: !!ataque.desarmeAgressivo });
    const cartao = cartaoAtaqueHtml({ atacante: this.name, arma: this._armaDoAtaque(preparo, ataque.label ?? "", typeof ataque.poder === "string" ? ataque.poder : ""), alvos: ShinobiActor._alvosDoFluxo(fluxo, defensor), danoBase: dano.danoBaseEfetivo, grau: dano.grauEfetivo || atk.res.grau, grauTexto: dano.grauTexto, danoFixo: dano.danoFixoEfetivo ?? 0, danoTotal: dano.danoFinal, semDano: !!manobraId });
    const linhaDano = manobraId ? `${cartao}${efeito.html}` : acertou ? cartao : `${cartao}<p>A defesa se sustenta — nenhum dano.</p>`;
    const propostaDano = manobraId ? ShinobiActor._propostaDano(defensor, efeito.danoAgressivo, { critico: false, letal: true }) : ShinobiActor._propostaDano(defensor, dano.danoFinal, { critico: dano.criticoEfetivo, letal: ataque.letal !== false });
    const desapareceu = desaparecer && vencedor === "defesa";
    const linhaDesaparecer = desapareceu ? `<p>Desaparecer (Hiraishin, LB p. 246): a defesa foi bem-sucedida — o defensor pode usar sua ação parcial ou de movimento para se deslocar para qualquer ponto com um selo jutsu-shiki (mova o token manualmente).</p>` : "";
    const linhaFinta = desaparecer && defensor.fintadoPara?.(this, habilidadeId) ? `<p>Desaparecer anula o −2 de Fintado na defesa (LB p. 246).</p>` : "";
    // Manobra especial não causa dano letal — sem Sangrando de crítico
    // (LB p. 258: "desde que seja um dano letal").
    const defesaNota = (dano.criticoEfetivo && !manobraId) ? (ataque.letal === false ? `<p>O alvo não tem direito a teste de defesa (acerto crítico, LB p. 250); dano não-letal não causa Sangrando (LB p. 258).</p>` : `<p>O alvo não tem direito a teste de defesa e sempre fica sangrando (acerto crítico, LB p. 250, 258).</p>`) : "";
    const criticoEsp = (dano.criticoEfetivo && !manobraId) ? this._notaCriticoEspecializado(ataque.tipoDano ?? "", ataque.danoBase ?? 0) : "";
    const poderNome = typeof ataque.poder === "string" ? ataque.poder : "";
    const podeReRolarGrau = !manobraId && !camuflagemFalhou && acertou && poderNome !== "" && this.temTecnicaEficiente();
    const botaoReRolarGrau = podeReRolarGrau ? `<p><button type="button" data-sns-rerolar-grau data-atacante-id="${this.id}">Técnica Eficiente: re-rolar o grau (ação de movimento, LB p. 74)</button></p>` : "";
    const linhasNotas = notas.map((n) => `<p>${escaparHtmlChat(n)}</p>`).join("");
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${ataque.label || preparo.nomeHab} — ${this.name} × ${defensor.name}`,
      content: `${linhaAtaque}${linhaDefesa}<p>${escaparHtmlChat(motivo)}</p>${linhasNotas}${linhaDano}${preparo.notaFinal ? `<p>${escaparHtmlChat(preparo.notaFinal)}</p>` : ""}${dano.notaCriticoAtemi ? `<p>${escaparHtmlChat(dano.notaCriticoAtemi)}</p>` : ""}${notaCamuflagem ? `<p>${escaparHtmlChat(notaCamuflagem)}</p>` : ""}${defesaNota}${criticoEsp}${linhaDesaparecer}${linhaFinta}${botaoReRolarGrau}${botaoReplica}${ShinobiActor._htmlPropostaDano(defensor, propostaDano?.danoFinal ?? 0, { critico: propostaDano?.critico, letal: propostaDano?.letal })}`,
      flags: { "shinobi-no-sho": { tipo: "ataque", habilidade: habilidadeId, danoFinal: dano.danoFinal, grau: dano.grauEfetivo, grauBase: dano.grauBase, critico: dano.criticoEfetivo, danoBaseEfetivo: dano.danoBaseEfetivo, ajusteGrau: ataque.ajusteGrau ?? 0, motivoAjusteGrau: ataque.motivoAjusteGrau ?? "", grauMinimo: dano.grauMinimo, atacanteId: this.id, atacanteUuid: this.uuid ?? "", tecnicaEficienteUsada: false, fluxo: true, investida: !!ataque.investida, manobraEspecialId: manobraId, danoFixoEfetivo: dano.danoFixoEfetivo ?? 0, propostaDano,
        ...(gReplica.oferecer ? { replica: { defensorId: defensor.id, defensorUuid: defensor.uuid ?? "", diferenca, habilidadeId, poder: poderNome, escolha, usada: false } } : {}) } },
      messageMode: "public"
    });
    // v3.14.0 — o ataque do beneficiário rolou contra a vítima: o
    // Fintado acaba aqui (LB p. 263), mesmo com Desaparecer anulando
    // o −2 na defesa (o próximo ataque foi este).
    await defensor.consumirFintadoContra?.(this, habilidadeId);
    return { ...atk.res, sucesso: acertou, critico: dano.criticoEfetivo, danoFinal: dano.danoFinal, grauEfetivo: dano.grauEfetivo, vencedor, motivo, manobraEspecialId: manobraId, efeitoManobraAplicado: efeito.aplicado, danoManobraAgressiva: efeito.danoAgressivo ?? 0, diferenca };
  }

  /**
   * v2.38.0 — Gate de permissão dos botões do chat: quem pode clicar
   * por um ator é o DONO dele (ownership OWNER no Foundry) ou o
   * mestre (isGM — inclui o mestre assistente). É o padrão do
   * Foundry: NPC sem dono jogador só o mestre controla; personagem
   * com dono, o dono (ou o mestre por ele, ex.: jogador ausente no
   * meio do anúncio do grupo multi-alvo). `testUserPermission` é a
   * fonte autoritativa no Foundry v14 (considera ownership por
   * usuário, padrão e o mestre); o mapa `ownership` é o fallback.
   * Sem nenhum dado de posse, NÃO libera (v3.10.0): Actor do mundo
   * sempre tem testUserPermission/ownership; ausência é stub/macro
   * fora do documento real e o clique é recusado.
   * @param {object} ator Actor (ou stub com ownership/testUserPermission).
   * @param {object} [usuario] usuário clicante (padrão: game.user).
   * @returns {boolean}
   */
  static usuarioPodeControlarAtor(ator, usuario = globalThis.game?.user ?? null) {
    if (!ator || !usuario) return false;
    if (usuario.isGM) return true;
    if (typeof ator.testUserPermission === "function") {
      try { return !!ator.testUserPermission(usuario, "OWNER"); } catch { return false; }
    }
    const ownership = ator.ownership;
    if (ownership && typeof ownership === "object" && Object.keys(ownership).length) {
      // Níveis do Foundry: 0 nenhum, 1 limitado, 2 observador, 3 dono.
      const nivel = Number(ownership[usuario.id] ?? ownership.default ?? 0) || 0;
      return nivel >= 3;
    }
    return false;
  }

  /**
   * v2.44.1 — Iniciativa rolada fora de combate vale ao entrar
   * (reteste ao vivo: rolou, entrou no rastreador e o combatente
   * nasceu "—"). Ao criar o combatente, se ele ainda não tem
   * iniciativa e o ator tem a última rolagem lembrada (flag
   * ultimaIniciativa, gravada por rollIniciativa), aplica. Só o
   * cliente do mestre grava (hook roda em todos); iniciativa já
   * definida nunca é sobrescrita.
   */
  static async aplicarUltimaIniciativaAoCombatente(combatente, combate = combatente?.parent ?? null) {
    try {
      if (!combatente || combatente.initiative !== null && combatente.initiative !== undefined) return false;
      if (!globalThis.game?.user?.isGM) return false;
      const ator = combatente.actor
        ?? globalThis.game?.actors?.get?.(combatente.actorId) ?? null;
      const lembrada = ator?.getFlag?.("shinobi-no-sho", "ultimaIniciativa")
        ?? ator?.flags?.["shinobi-no-sho"]?.ultimaIniciativa ?? null;
      if (lembrada === null || lembrada === undefined || !Number.isFinite(Number(lembrada))) return false;
      if (combate && typeof combate.setInitiative === "function") {
        await combate.setInitiative(combatente.id, Number(lembrada));
      } else if (typeof combatente.update === "function") {
        await combatente.update({ initiative: Number(lembrada) });
      } else return false;
      return true;
    } catch {
      return false; // nunca quebra a criação do combatente
    }
  }

  /**
   * v2.38.0 — Recusa do gate: avisa o clicante e devolve false sem
   * anunciar nada, sem gastar custo e sem resolver o prompt (ele
   * continua aberto esperando o dono ou o mestre).
   * @param {object} ator dono do botão clicado.
   * @param {string} acao o que o botão faria (ex.: "anunciar a defesa dele").
   */

  /** v2.61.0 — Cartão-proposta de dano (HUD incremento 5): rolar ≠
   * aplicar. Botão + ajuste do mestre; flags guardam vítima/estado. */
  static _htmlPropostaDano(vitima, danoFinal, { critico = false, letal = true } = {}) {
    // v2.63.2 — crítico letal com dano 0 ainda aplica (Sangrando);
    // dano 0 sem crítico letal não gera cartão (nada a aplicar).
    if (!vitima || (!(danoFinal > 0) && !(critico && letal !== false))) return "";
    // v3.15.0 — Duro de Matar ofertado só no gatilho detectável
    // (LB p. 75); clicar marca a proposta, Aplicar respeita o teto.
    let botaoDuro = "";
    try {
      const g = gatilhoDuroDeMatar({
        tem: typeof vitima.temAptidao === "function"
          && (vitima.temAptidao("duroDeMatar") || vitima.temTalentoId?.("duroDeMatar")),
        critico, dano: danoFinal,
        absorcao: vitima.system?.recursos?.absorcao?.value ?? 0,
        vitalidade: vitima.system?.recursos?.vitalidade?.value ?? 0,
        vigor: typeof vitima.atributo === "function" ? vitima.atributo("vig") : 0,
        usadoHoje: !!vitima._flagAptidao?.("duroDeMatarUsado") });
      if (g.oferecer)
        botaoDuro = ` <button type="button" data-sns-duro-de-matar>Duro de Matar: ficar com ${g.vitalidadeRestante} de Vitalidade (1×/dia, LB p. 75)</button>`;
    } catch { /* oferta é opcional; proposta segue */ }
    return `<p><button type="button" data-sns-aplicar-dano>Aplicar ${danoFinal} de dano em ${escaparHtmlChat(vitima.name)}</button>${botaoDuro} <label>Ajuste (mestre): <input type="number" data-sns-ajuste-dano aria-label="Ajuste de dano (mestre)" min="0" value="${danoFinal}" style="width:5em"></label></p>`;
  }
  static _propostaDano(vitima, danoFinal, { critico = false, letal = true, encerrarIndefeso = false } = {}) {
    if (!vitima || (!(danoFinal > 0) && !(critico && letal !== false))) return null;
    // vitimaUuid: token não-vinculado é ator sintético — aplicar no
    // ator base não atualizava o HUD do token (bug 11).
    // v3.18.0 — payload v1 + histórico tipado, sem HTML anexado.
    return novoPayloadChat("dano", { vitimaId: vitima.id, vitimaUuid: vitima.uuid ?? "", vitimaNome: vitima.name, danoFinal, critico: !!critico, letal: letal !== false, encerrarIndefeso: !!encerrarIndefeso, estado: "pendente", snapshot: null, resultado: null });
  }
  /** v2.64.0 — Resolve ator pela referência preservada: uuid do
   * token sintético primeiro (dano/condição caem no token, não no
   * template base — causa-raiz do HUD sem atualizar), id de reserva. */
  static _atorPorReferencia(uuid, id) {
    const porUuid = uuid && typeof globalThis.fromUuidSync === "function"
      ? globalThis.fromUuidSync(uuid) : null;
    return porUuid?.actor ?? porUuid ?? game.actors?.get(id) ?? null;
  }
  static _vitimaProposta(p) {
    return ShinobiActor._atorPorReferencia(p?.vitimaUuid, p?.vitimaId);
  }
  /** v2.83.0 — Nomes dos alvos marcados com T (sem repetir ator). */
  _nomesAlvosMarcados() {
    const vistos = new Set(); const nomes = [];
    for (const t of [...(globalThis.game?.user?.targets ?? [])]) {
      const ator = t?.actor ?? t; const nome = ator?.name ?? t?.name ?? "";
      if (nome && !vistos.has(nome)) { vistos.add(nome); nomes.push(nome); }
    }
    return nomes;
  }
  /** v2.83.0 — Arma exibida no cartão: arma usada; desarmado mostra a
   * forma do rótulo ("Golpear (Juuken…)" → Juuken); técnica/poder sem
   * arma mostra o poder/rótulo — nunca vazio. */
  _armaDoAtaque(preparo, label = "", poderNome = "") {
    if (preparo?.armaNome) return preparo.armaNome;
    if (preparo?.ehDesarmado) {
      const forma = /\(([^)]+)\)/.exec(label ?? "")?.[1]?.trim();
      return forma && !/^desarmado$/i.test(forma) ? forma : "Ataque Desarmado";
    }
    return poderNome || label || preparo?.nomeHab || "—";
  }
  /** v2.83.0 — Alvos do fluxo: grupo multi-alvo lista todos. */
  static _alvosDoFluxo(fluxo, defensor) {
    const nomes = fluxo?.grupoArea?.defensorNomes;
    return Array.isArray(nomes) && nomes.length ? nomes : (defensor?.name ? [defensor.name] : []);
  }
  static _linhaContaDano(dano) {
    const fixo = dano.danoFixoEfetivo ? ` + ${dano.danoFixoEfetivo} fixo` : "";
    return `Dano base ${dano.danoBaseEfetivo} × ${dano.grauTexto}${fixo} = <strong>${dano.danoFinal}</strong> de dano`;
  }

  /** Aplica a proposta do cartão: Absorção→Vitalidade (sofrerDano),
   * Sangrando +1 no crítico letal (LB p. 258), snapshot p/ desfazer.
   * Gate dono da vítima/mestre; idempotente pelo estado nas flags. */
  static _travasChat = new Set();
  /** v2.87.0 — Trava anti clique-duplo por mensagem+ação. */
  static async _comTravaChat(msg, acao, fn) {
    const chave = `${msg?.id ?? msg?.uuid ?? ""}:${acao}`;
    if (ShinobiActor._travasChat.has(chave)) return null;
    ShinobiActor._travasChat.add(chave);
    try { return await fn(); } finally { ShinobiActor._travasChat.delete(chave); }
  }
  /** v3.4.0 — Claim persistido no ATOR dono (quem clica pode gravar
   * no próprio ator; prompt de defesa é autorado pelo atacante, então
   * claim na mensagem falharia por permissão). Antes de gasto/rolagem;
   * update que lança = não executa. Expira em 2 min (reivindicarTransacao). */
  static _chaveClaimChat(msg, acao) {
    return `${msg?.id ?? msg?.uuid ?? "sem-msg"}:${acao}`.replace(/[^A-Za-z0-9_-]/g, "_");
  }
  static _claimChatAtor(ator, msg, acao) {
    return ator?.flags?.["shinobi-no-sho"]?.claimsChat?.[ShinobiActor._chaveClaimChat(msg, acao)] ?? null;
  }
  static async _gravarClaimChatAtor(ator, msg, acao, claim) {
    const chave = ShinobiActor._chaveClaimChat(msg, acao);
    // v3.10.0 — poda: claim com mais de 30 dias sai ao gravar outro
    // (o cartão correspondente já não é clicável na prática; sem
    // claimEm conhecido, mantém — não apaga o que não sabe datar).
    const limitePoda = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const podadas = Object.entries(ator.flags?.["shinobi-no-sho"]?.claimsChat ?? {})
      .filter(([k, c]) => k !== chave && Number.isFinite(c?.claimEm) && c.claimEm < limitePoda)
      .map(([k]) => k);
    if (typeof ator?.update === "function") {
      const update = { [`flags.shinobi-no-sho.claimsChat.${chave}`]: claim };
      for (const k of podadas) update[`flags.shinobi-no-sho.claimsChat.-=${k}`] = null;
      await ator.update(update);
      const tokenRelido = ator.flags?.["shinobi-no-sho"]?.claimsChat?.[chave]?.token ?? null;
      if (claim?.token && tokenRelido && tokenRelido !== claim.token) return false;
    }
    const claims = { ...(ator.flags?.["shinobi-no-sho"]?.claimsChat ?? {}), [chave]: claim };
    for (const k of podadas) delete claims[k];
    ator.flags = { ...(ator.flags ?? {}), "shinobi-no-sho": { ...(ator.flags?.["shinobi-no-sho"] ?? {}),
      claimsChat: claims } };
    return true;
  }
  static async _reivindicarChatAtor(ator, msg, acao, estadoEsperado = "aberto") {
    if (!ator) return null;
    const atual = ShinobiActor._claimChatAtor(ator, msg, acao) ?? { estado: estadoEsperado };
    const token = `${globalThis.game?.user?.id ?? "local"}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
    const claim = reivindicarTransacao(atual, estadoEsperado, "processando", token);
    if (!claim.ok) return null;
    try {
      const gravou = await ShinobiActor._gravarClaimChatAtor(ator, msg, acao, claim.transacao);
      if (gravou === false) return null;
    } catch {
      ui.notifications?.warn("Não foi possível gravar a trava desta ação — nada foi gasto nem rolado. Peça ao mestre para clicar.");
      return null;
    }
    return claim.transacao;
  }
  static async _concluirClaimChatAtor(ator, msg, acao, estadoFinal, claim = null) {
    const final = { ...(claim ?? ShinobiActor._claimChatAtor(ator, msg, acao) ?? {}), estado: estadoFinal, token: null };
    try { await ShinobiActor._gravarClaimChatAtor(ator, msg, acao, final); return true; }
    catch { ui.notifications?.warn("Ação resolvida, mas a trava não pôde ser fechada; confira antes de clicar de novo."); return false; }
  }
  static async _liberarClaimChatAtor(ator, msg, acao, estadoEsperado = "aberto", claim = null) {
    const liberado = { ...(claim ?? {}), estado: estadoEsperado, token: null };
    try { await ShinobiActor._gravarClaimChatAtor(ator, msg, acao, liberado); }
    catch { ui.notifications?.warn("Não foi possível liberar a trava; ela expira em 2 minutos ou o mestre resolve."); }
  }
  /**
   * v3.3.0 — Reivindica a proposta ANTES do efeito (claim persistido
   * nas flags): segundo clique/cliente lê "processando" e barra sem
   * debitar de novo. A trava local (_comTravaChat) cobre o duplo
   * clique neste cliente; o claim cobre quem lê depois. Janela
   * residual: Foundry sem compare-and-swap (dois claims no mesmo
   * instante) — token relido após gravar reduz, não elimina.
   */
  static async _reivindicarPropostaDano(msg, estadoEsperado) {
    const atual = msg?.flags?.["shinobi-no-sho"]?.propostaDano ?? null;
    const token = `${globalThis.game?.user?.id ?? "local"}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
    const claim = reivindicarTransacao(atual, estadoEsperado, "processando", token);
    if (!claim.ok) return null;
    try { await msg.update({ "flags.shinobi-no-sho.propostaDano": claim.transacao }); }
    catch {
      ui.notifications?.warn("Não foi possível gravar a trava deste cartão — nada foi aplicado. Peça ao mestre ou ao autor do cartão para clicar.");
      return null;
    }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].propostaDano = claim.transacao;
    const relida = msg.flags?.["shinobi-no-sho"]?.propostaDano;
    if (relida?.token && relida.token !== token) return null;
    return claim.transacao;
  }
  /** Devolve a proposta ao estado anterior se o efeito falhar. */
  static async _liberarPropostaDano(msg, proposta, estado) {
    const liberada = { ...proposta, estado, token: null };
    try { await msg.update({ "flags.shinobi-no-sho.propostaDano": liberada }); }
    catch { ui.notifications?.warn("Não foi possível liberar a trava deste cartão; ela expira em 2 minutos ou o mestre pode resolver."); }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].propostaDano = liberada;
  }
  /** v3.18.0 — Anti-card-forjado: autor da mensagem × atacante/
   * defensor declarados (registro.conferirAutorCard; exceção
   * mestre/macro do mestre documentada lá e no README). */
  static _conferirAutorCard(msg, atacante, defensor) {
    const autor = msg?.author ?? (msg?.user ? game.users?.get?.(msg.user) : null) ?? null;
    const r = conferirAutorCard({ autor, atacante, defensor });
    if (!r.ok) ui.notifications?.warn("Cartão recusado: o autor da mensagem não controla o atacante nem o defensor declarados (possível card forjado). Peça ao mestre para resolver.");
    return r.ok;
  }
  static async aplicarDanoChat(msg, opts = {}) { return ShinobiActor._comTravaChat(msg, "aplicarDano", () => ShinobiActor._aplicarDanoChat(msg, opts)); }
  static async _aplicarDanoChat(msg, { ajuste = null } = {}) {
    const f = msg?.flags?.["shinobi-no-sho"] ?? null;
    const p = f?.propostaDano ?? null;
    if (!p) return null;
    const expirado = p.estado === "processando" && p.estadoAnterior === "pendente"
      && Number.isFinite(p.claimEm) && Date.now() - p.claimEm > 120000;
    if (p.estado !== "pendente" && !expirado) { ui.notifications?.warn("Este dano já foi aplicado (ou desfeito) — nada debitado de novo."); return null; }
    const vitima = ShinobiActor._vitimaProposta(p);
    if (!vitima) { ui.notifications?.warn("Aplicar dano: vítima não encontrada."); return null; }
    if (!ShinobiActor._gateBotaoChat(vitima, `aplicar o dano em ${vitima.name}`)) return null;
    if (!ShinobiActor._conferirAutorCard(msg, ShinobiActor._atorPorReferencia(f.atacanteUuid, f.atacanteId), vitima)) return null;
    let valor = Number(p.danoFinal) || 0;
    if (ajuste !== null && ajuste !== undefined && Number(ajuste) !== valor) {
      if (!game.user?.isGM) { ui.notifications?.warn("Ajuste do valor do dano é só do mestre — aplicado o valor do cartão."); }
      else valor = Math.max(0, Math.floor(Number(ajuste) || 0));
    }
    if (ShinobiActor._claimChatAtor(vitima, msg, "aplicarDano")?.estado === "aplicado") {
      ui.notifications?.warn("Este dano já foi aplicado — nada debitado de novo."); return null;
    }
    // Claim antes do efeito: outro cliente/clique lê "processando".
    const reivindicada = await ShinobiActor._reivindicarPropostaDano(msg, "pendente");
    if (!reivindicada) { ui.notifications?.warn("Este dano já está sendo aplicado (ou já foi) — nada debitado de novo."); return null; }
    const claimAtor = await ShinobiActor._reivindicarChatAtor(vitima, msg, "aplicarDano", "pendente");
    if (!claimAtor) { await ShinobiActor._liberarPropostaDano(msg, reivindicada, "pendente"); return null; }
    if (p.duroDeMatar) {
      // Teto do Duro de Matar: Absorção cheia + Vitalidade até o restante.
      const teto = (vitima.system.recursos.absorcao?.value ?? 0)
        + Math.max(0, (vitima.system.recursos.vitalidade.value ?? 0)
          - (Number(p.duroRestante) || 1));
      valor = Math.min(valor, teto);
    }
    const snapshot = {
      absorcao: vitima.system.recursos.absorcao?.value ?? 0,
      vitalidade: vitima.system.recursos.vitalidade.value ?? 0,
      acumulosSangrando: vitima.acumulosSangrando?.() ?? 0,
      indefeso: vitima._condicaoAtiva?.("indefeso") ?? false
    };
    let res;
    try {
      res = await vitima.sofrerDano(valor);
    } catch (erro) {
      await ShinobiActor._liberarClaimChatAtor(vitima, msg, "aplicarDano", "pendente", claimAtor);
      await ShinobiActor._liberarPropostaDano(msg, reivindicada, "pendente");
      throw erro;
    }
    let sangrando = 0;
    if (p.critico && p.letal && typeof vitima.aplicarSangrando === "function") {
      const antes = vitima.acumulosSangrando?.() ?? 0;
      try { await vitima.aplicarSangrando(1); } catch { /* delta real abaixo */ }
      sangrando = Math.max(0, (vitima.acumulosSangrando?.() ?? antes) - antes);
    }
    let indefesoEncerrado = 0;
    if (p.encerrarIndefeso && typeof vitima.removerCondicao === "function") {
      try { indefesoEncerrado = await vitima.removerCondicao("indefeso"); } catch { indefesoEncerrado = 0; }
    }
    const resultado = { valor, absorvido: res.absorvido, vitalidade: res.valor, faixa: res.faixa, sangrando, indefesoEncerrado };
    const proposta = registrarEventoChat({ ...p, estado: "aplicado", token: null, snapshot, resultado }, "aplicado", { valor });
    // v3.16.0 — quebra de genjutsu por dano só INFORMA no card
    // (LB p. 80/235); invocação a Vit 0: retorno OFERECIDO (LB p. 225).
    const infoGenjutsu = (vitima.vinculosGenjutsu?.() ?? [])
      .map((v) => quebraGenjutsuPorDano(v.vinculo, valor)).filter(Boolean).join(" ");
    const ofertaRetorno = vitima.type === "invocacao" && res.valor <= 0
      && !vitima._flagAptidao?.("retornadaCena")
      ? ` <button type="button" data-sns-dispensar-invocacao data-ator-id="${vitima.id}" data-motivo="vit0">Retornar invocação (Vit 0)</button>` : "";
    const nota = `<p data-sns-resultado-dano>Aplicado em ${escaparHtmlChat(vitima.name)}: ${valor} de dano (${res.absorvido} na Absorção, ${valor - res.absorvido} na Vitalidade ${snapshot.vitalidade} → ${res.valor}, ${res.faixa})${sangrando ? "; Sangrando +1 (crítico letal, LB p. 258)" : ""}${indefesoEncerrado ? "; Indefeso/Paralisado encerrado (LB p. 263)" : ""}.${infoGenjutsu ? ` ${escaparHtmlChat(infoGenjutsu)}` : ""}${ofertaRetorno} <button type="button" data-sns-desfazer-dano>Desfazer</button></p>`;
    await ShinobiActor._concluirClaimChatAtor(vitima, msg, "aplicarDano", "aplicado", claimAtor);
    try { await msg.update({ "flags.shinobi-no-sho.propostaDano": proposta, content: `${msg.content ?? ""}${nota}` }); } catch { ui.notifications?.warn("Efeito aplicado, mas o cartão não pôde ser atualizado; confira antes de clicar de novo."); }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].propostaDano = proposta;
    return resultado;
  }

  /** Desfaz por DELTA registrado (v3.3.0): devolve só o que a
   * aplicação tirou sobre os valores atuais — cura/dano/gasto
   * intermediário sobrevive. Cartão legado sem resultado cai no
   * snapshot absoluto. Trava local + claim antes do efeito. */
  static async desfazerDanoChat(msg) { return ShinobiActor._comTravaChat(msg, "desfazerDano", () => ShinobiActor._desfazerDanoChat(msg)); }
  static async _desfazerDanoChat(msg) {
    const p = msg?.flags?.["shinobi-no-sho"]?.propostaDano ?? null;
    const expiradoDesfazer = p?.estado === "processando" && p.estadoAnterior === "aplicado"
      && Number.isFinite(p.claimEm) && Date.now() - p.claimEm > 120000;
    if (!p || (p.estado !== "aplicado" && !expiradoDesfazer) || (!p.snapshot && !p.resultado)) { ui.notifications?.warn("Nada para desfazer neste cartão."); return null; }
    const vitima = ShinobiActor._vitimaProposta(p);
    if (!vitima) { ui.notifications?.warn("Desfazer dano: vítima não encontrada."); return null; }
    if (!ShinobiActor._gateBotaoChat(vitima, `desfazer o dano em ${vitima.name}`)) return null;
    const reivindicada = await ShinobiActor._reivindicarPropostaDano(msg, "aplicado");
    if (!reivindicada) { ui.notifications?.warn("Este desfazer já está em andamento (ou já foi feito) — nada restaurado de novo."); return null; }
    const claimAtor = await ShinobiActor._reivindicarChatAtor(vitima, msg, "desfazerDano", "aplicado");
    if (!claimAtor) { await ShinobiActor._liberarPropostaDano(msg, reivindicada, "aplicado"); return null; }
    const reversao = desfazerDanoPorDelta({
      atual: {
        absorcao: vitima.system.recursos.absorcao?.value ?? 0,
        vitalidade: vitima.system.recursos.vitalidade.value ?? 0,
        acumulosSangrando: vitima.acumulosSangrando?.() ?? 0
      },
      resultado: p.resultado ?? null,
      snapshot: p.snapshot ?? null,
      maxVitalidade: vitima.system.recursos.vitalidade.max ?? null,
      maxAbsorcao: vitima.system.recursos.absorcao?.max ?? null
    });
    try {
      await vitima.update({
        "system.recursos.absorcao.value": reversao.absorcao,
        "system.recursos.vitalidade.value": reversao.vitalidade
      });
    } catch (erro) {
      await ShinobiActor._liberarClaimChatAtor(vitima, msg, "desfazerDano", "aplicado", claimAtor);
      await ShinobiActor._liberarPropostaDano(msg, reivindicada, "aplicado");
      throw erro;
    }
    if (typeof vitima._definirAcumulosSangrando === "function") {
      await vitima._definirAcumulosSangrando(reversao.acumulosSangrando ?? 0);
    }
    if (reversao.restaurarIndefeso && !(vitima._condicaoAtiva?.("indefeso")) && typeof vitima.aplicarCondicao === "function") {
      try { await vitima.aplicarCondicao("indefeso"); } catch { /* desfazer não trava */ }
    }
    const proposta = registrarEventoChat({ ...p, estado: "desfeito", token: null }, "desfeito", {});
    await ShinobiActor._concluirClaimChatAtor(vitima, msg, "desfazerDano", "desfeito", claimAtor);
    try { await msg.update({ "flags.shinobi-no-sho.propostaDano": proposta, content: `${msg.content ?? ""}<p data-sns-dano-desfeito>Dano em ${escaparHtmlChat(vitima.name)} desfeito (Absorção/Vitalidade/Sangrando restaurados).</p>` }); } catch { ui.notifications?.warn("Efeito aplicado, mas o cartão não pôde ser atualizado; confira antes de clicar de novo."); }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].propostaDano = proposta;
    return proposta;
  }


  /** v3.15.0 — Clique Duro de Matar: marca a proposta (teto ao
   * aplicar) e consome o 1×/dia. Não aplica dano sozinho. */
  static async duroDeMatarChat(msg) {
    return ShinobiActor._comTravaChat(msg, "duroDeMatar",
      () => ShinobiActor._duroDeMatarChat(msg));
  }
  static async _duroDeMatarChat(msg) {
    const p = msg?.flags?.["shinobi-no-sho"]?.propostaDano ?? null;
    if (!p || p.estado !== "pendente") return null;
    const vitima = ShinobiActor._vitimaProposta(p);
    if (!vitima || !ShinobiActor._gateBotaoChat(vitima, "usar Duro de Matar")) return null;
    const g = gatilhoDuroDeMatar({
      tem: vitima.temAptidao("duroDeMatar") || vitima.temTalentoId("duroDeMatar"),
      critico: p.critico, dano: p.danoFinal,
      absorcao: vitima.system.recursos.absorcao?.value ?? 0,
      vitalidade: vitima.system.recursos.vitalidade.value ?? 0,
      vigor: vitima.atributo("vig"),
      usadoHoje: !!vitima._flagAptidao("duroDeMatarUsado") });
    if (!g.oferecer) { ui.notifications?.warn("Duro de Matar: gatilho não vale mais (crítico, já usado hoje ou dano não zeraria a Vitalidade — LB p. 75)."); return null; }
    const claim = await ShinobiActor._reivindicarChatAtor(vitima, msg, "duroDeMatar");
    if (!claim) return null;
    await vitima._setFlagAptidao("duroDeMatarUsado", true);
    const proposta = { ...p, duroDeMatar: true, duroRestante: g.vitalidadeRestante };
    try { await msg.update({ "flags.shinobi-no-sho.propostaDano": proposta,
      content: `${msg.content ?? ""}<p>Duro de Matar (LB p. 75): ${escaparHtmlChat(vitima.name)} ignora parte do dano e fica com ${g.vitalidadeRestante} de Vitalidade ao aplicar (1×/dia consumido).</p>` }); }
    catch { ui.notifications?.warn("Duro de Matar marcado, mas o cartão não atualizou; confira antes de aplicar."); }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].propostaDano = proposta;
    await ShinobiActor._concluirClaimChatAtor(vitima, msg, "duroDeMatar", "usado", claim);
    return { vitalidadeRestante: g.vitalidadeRestante };
  }

  /** v3.15.0 — Clique Réplica Enganadora: paga 4, clone recebe o
   * ataque (proposta substituída) e o defensor se afasta com a ação
   * de movimento sem oportuno (posição é da mesa). LB p. 82. */
  static async replicaEnganadoraChat(msg) {
    return ShinobiActor._comTravaChat(msg, "replicaEnganadora",
      () => ShinobiActor._replicaEnganadoraChat(msg));
  }
  static async _replicaEnganadoraChat(msg) {
    const f = msg?.flags?.["shinobi-no-sho"] ?? null;
    const rep = f?.replica ?? null;
    if (!rep || rep.usada) return null;
    const defensor = ShinobiActor._atorPorReferencia(rep.defensorUuid, rep.defensorId);
    if (!defensor || !ShinobiActor._gateBotaoChat(defensor, "usar Réplica Enganadora")) return null;
    const g = gatilhoReplica({
      tem: defensor.temAptidao("replicaEnganadora") || defensor.temTalentoId("replicaEnganadora"),
      diferenca: rep.diferenca, habilidadeId: rep.habilidadeId,
      poder: rep.poder ?? "", escolha: rep.escolha,
      usosCena: Number(defensor._flagAptidao("replicaUsosCena")) || 0,
      nivel: defensor.nivelAptidao("replicaEnganadora") || 1 });
    if (!g.oferecer) { ui.notifications?.warn("Réplica Enganadora: limite da cena ou gatilho não vale mais (LB p. 82)."); return null; }
    if (!defensor.podeGastarChakra(g.custoChakra)) {
      ui.notifications?.warn(`Réplica Enganadora custa ${g.custoChakra} de chakra (LB p. 82) — sem saldo, nada gasto.`);
      return null;
    }
    const claim = await ShinobiActor._reivindicarChatAtor(defensor, msg, "replicaEnganadora");
    if (!claim) return null;
    await defensor.gastarChakra(g.custoChakra);
    await defensor._setFlagAptidao("replicaUsosCena",
      (Number(defensor._flagAptidao("replicaUsosCena")) || 0) + 1);
    const proposta = f.propostaDano
      ? { ...f.propostaDano, estado: "substituido" } : f.propostaDano;
    try { await msg.update({
      "flags.shinobi-no-sho.replica": { ...rep, usada: true },
      ...(proposta ? { "flags.shinobi-no-sho.propostaDano": proposta } : {}),
      content: `${msg.content ?? ""}<p>Réplica Enganadora (LB p. 82): ${escaparHtmlChat(defensor.name)} paga ${g.custoChakra} de chakra, o clone recebe o ataque e ele se afasta com a ação de movimento sem ataque oportuno nesse movimento (mova o token; posição é da mesa).</p>` }); }
    catch { ui.notifications?.warn("Réplica paga, mas o cartão não atualizou; não aplique o dano no defensor."); }
    if (msg.flags?.["shinobi-no-sho"]) {
      msg.flags["shinobi-no-sho"].replica = { ...rep, usada: true };
      if (proposta) msg.flags["shinobi-no-sho"].propostaDano = proposta;
    }
    await ShinobiActor._concluirClaimChatAtor(defensor, msg, "replicaEnganadora", "usado", claim);
    return { custoChakra: g.custoChakra };
  }

  static _gateBotaoChat(ator, acao) {
    if (ShinobiActor.usuarioPodeControlarAtor(ator)) return true;
    ui.notifications?.warn(`Só o dono de ${ator.name} (ou o mestre) pode ${acao} — o clique foi recusado, nada foi gasto e o prompt continua aberto.`);
    return false;
  }

  /**
   * v2.29.0 — Resolve um clique num botão de defesa do prompt do fluxo
   * (hook renderChatMessageHTML em main.mjs). `dados` traz o que foi lido
   * do DOM da mensagem (checkbox Desaparecer, nome/custo da técnica).
   * Marca o prompt como resolvido, salvo quando a defesa não pôde ser
   * realizada (chakra insuficiente — o prompt continua aberto).
   * v2.38.0 — gate de permissão: só o dono do defensor (ou o mestre)
   * anuncia a defesa dele, no alvo único, no grupo e no segundo prompt.
   */
  static async resolverDefesaChat(msg, ...args) { return ShinobiActor._comTravaChat(msg, "defesa", () => ShinobiActor._resolverDefesaChat(msg, ...args)); }
  static async _resolverDefesaChat(msg, escolha, dados = {}) {
    const fluxo = msg?.flags?.["shinobi-no-sho"]?.fluxo ?? null;
    if (!fluxo || msg.flags["shinobi-no-sho"].tipo !== "fluxo-defesa") return null;
    if (fluxo.resolvido) { ui.notifications?.warn("Esta defesa já foi resolvida."); return null; }
    const defensor = ShinobiActor._atorPorReferencia(fluxo.defensorUuid, fluxo.defensorId);
    if (!defensor) { ui.notifications?.warn("Fluxo ataque-vs-defesa: defensor não encontrado."); return null; }
    if (!ShinobiActor._gateBotaoChat(defensor, "anunciar a defesa dele")) return null;
    if (!ShinobiActor._conferirAutorCard(msg, ShinobiActor._atorPorReferencia(fluxo.atacanteUuid, fluxo.atacanteId), defensor)) return null;
    const claim = await ShinobiActor._reivindicarChatAtor(defensor, msg, "defesa");
    if (!claim) { ui.notifications?.warn("Esta defesa já está sendo resolvida — nada gasto de novo."); return null; }
    // v2.34.0 — prompt de grupo multi-alvo: o clique só ANUNCIA a
    // defesa (LB p. 256 — todos dizem suas defesas antes de se
    // rolarem os dados). Os custos são pagos no anúncio, como no
    // fluxo de alvo único (Desaparecer 2 de chakra, LB p. 246;
    // Defender com Técnica paga antes do teste, LB p. 266–267);
    // a resolução acontece quando todos anunciarem.
    if (fluxo.grupoArea && !fluxo.anuncio) {
      const custoChakra = Number(dados.custoChakra) || 0;
      let desaparecer = !!dados.desaparecer && defensor.temHiraishin() && (escolha === "esquiva" || escolha === "antecipar");
      const saldo = defensor.system?.recursos?.chakra?.value ?? 0;
      if (escolha === "tecnica" && custoChakra > saldo) {
        ui.notifications?.warn(`Defender com Técnica: chakra insuficiente — a técnica defensiva custa ${custoChakra} de chakra (pago antes do teste de LM, LB p. 266–267). A defesa não foi anunciada.`);
        await ShinobiActor._liberarClaimChatAtor(defensor, msg, "defesa", "aberto", claim);
        return null;
      }
      let gasto = 0;
      if (desaparecer) {
        if (await defensor.gastarChakra(2)) gasto += 2;
        else { ui.notifications?.warn("Desaparecer (Hiraishin, LB p. 246): chakra insuficiente para os 2 de chakra — a defesa segue sem Desaparecer."); desaparecer = false; }
      }
      if (escolha === "tecnica" && custoChakra > 0) {
        if (!(await defensor.gastarChakra(custoChakra))) {
          if (gasto) await defensor.update({ "system.recursos.chakra.value": (defensor.system.recursos.chakra.value ?? 0) + gasto });
          await ShinobiActor._liberarClaimChatAtor(defensor, msg, "defesa", "aberto", claim);
          ui.notifications?.warn(`Defender com Técnica: chakra insuficiente para técnica + Desaparecer — anúncio não feito e chakra devolvido.`);
          return null;
        }
        gasto += custoChakra;
      }
      const anuncio = { tipo: "propria", escolha, desaparecer, tecnica: dados.tecnica ?? "", custoChakra };
      try {
        await msg.update({ "flags.shinobi-no-sho.fluxo.anuncio": anuncio, "flags.shinobi-no-sho.fluxo.resolvido": true });
      } catch {
        if (gasto) await defensor.update({ "system.recursos.chakra.value": (defensor.system.recursos.chakra.value ?? 0) + gasto });
        await ShinobiActor._liberarClaimChatAtor(defensor, msg, "defesa", "aberto", claim);
        ui.notifications?.warn("Não foi possível gravar o anúncio da defesa — chakra devolvido, nada anunciado. Peça ao mestre/autor do prompt.");
        return null;
      }
      if (msg.flags?.["shinobi-no-sho"]?.fluxo && !msg.flags["shinobi-no-sho"].fluxo.anuncio) {
        msg.flags["shinobi-no-sho"].fluxo.anuncio = anuncio;
        msg.flags["shinobi-no-sho"].fluxo.resolvido = true;
      }
      await ShinobiActor._concluirClaimChatAtor(defensor, msg, "defesa", "anunciado", claim);
      return ShinobiActor._resolverGrupoAreaSeCompleto(msg);
    }
    let res;
    try { res = await defensor._executarFluxoDefesa(fluxo, escolha, dados); }
    catch (erro) { await ShinobiActor._liberarClaimChatAtor(defensor, msg, "defesa", "aberto", claim); throw erro; }
    if (res === null) { await ShinobiActor._liberarClaimChatAtor(defensor, msg, "defesa", "aberto", claim); return null; }
    await ShinobiActor._concluirClaimChatAtor(defensor, msg, "defesa", "resolvido", claim);
    try { await msg.update({ "flags.shinobi-no-sho.fluxo.resolvido": true }); } catch { ui.notifications?.warn("Defesa resolvida, mas o cartão não pôde ser atualizado; confira antes de clicar de novo."); }
    return res;
  }

  /**
   * v2.30.0 — Resolve um clique num botão de defesa de aliado do
   * prompt do fluxo (hook renderChatMessageHTML em main.mjs). `dados`
   * traz o que foi lido do DOM da mensagem (aliado, nível usado,
   * teste do Ajudar Aliado). Marca o prompt como resolvido, salvo
   * quando a defesa não pôde ser realizada (chakra insuficiente ou
   * defesa inválida na resolução — o prompt continua aberto).
   * v2.38.0 — gate de permissão: só o dono do ALIADO (ou o mestre)
   * anuncia a defesa de aliado dele — não o dono do alvo nem terceiros.
   */
  static async resolverDefesaAliadoChat(msg, ...args) { return ShinobiActor._comTravaChat(msg, "defesaAliado", () => ShinobiActor._resolverDefesaAliadoChat(msg, ...args)); }
  static async _resolverDefesaAliadoChat(msg, escolha, dados = {}) {
    const fluxo = msg?.flags?.["shinobi-no-sho"]?.fluxo ?? null;
    if (!fluxo || msg.flags["shinobi-no-sho"].tipo !== "fluxo-defesa") return null;
    if (fluxo.resolvido) { ui.notifications?.warn("Esta defesa já foi resolvida."); return null; }
    const aliado = ShinobiActor._atorPorReferencia(dados.aliadoUuid, dados.aliadoId);
    if (!aliado) { ui.notifications?.warn("Fluxo ataque-vs-defesa: aliado não encontrado."); return null; }
    if (!ShinobiActor._gateBotaoChat(aliado, "anunciar a defesa de aliado dele")) return null;
    const claim = await ShinobiActor._reivindicarChatAtor(aliado, msg, "defesaAliado");
    if (!claim) { ui.notifications?.warn("Esta defesa de aliado já está sendo resolvida — nada gasto de novo."); return null; }
    // v2.34.0 — prompt de grupo multi-alvo: o clique só ANUNCIA a
    // defesa de aliado (LB p. 256). Valida e paga o chakra no
    // anúncio (LB p. 266); o teste de Concentração do Repelir fica
    // para a resolução do grupo, junto com os demais dados.
    if (fluxo.grupoArea && !fluxo.anuncio) {
      const atacante = ShinobiActor._atorPorReferencia(fluxo.atacanteUuid, fluxo.atacanteId);
      const defensor = ShinobiActor._atorPorReferencia(fluxo.defensorUuid, fluxo.defensorId);
      if (!atacante || !defensor) { ui.notifications?.warn("Fluxo ataque-vs-defesa: atacante ou alvo não encontrado."); await ShinobiActor._liberarClaimChatAtor(aliado, msg, "defesaAliado", "aberto", claim); return null; }
      const validacao = aliado.validarDefesaAliada(atacante, escolha, { alvo: defensor, nivel: Number(dados.nivel) || 0 });
      if (!validacao.valida) {
        ui.notifications?.warn(`Defesa de aliado inválida: ${validacao.motivo}`);
        await ShinobiActor._liberarClaimChatAtor(aliado, msg, "defesaAliado", "aberto", claim);
        return null;
      }
      const nomeAcao = escolha === "barreira" ? "Barreira" : escolha === "repelir" ? "Repelir" : "Ajudar Aliado";
      if (validacao.custoChakra > 0 && !(await aliado.gastarChakra(validacao.custoChakra))) {
        ui.notifications?.warn(`${nomeAcao}: chakra insuficiente — a defesa custa ${validacao.custoChakra} de chakra (pago antes do teste de LM, LB p. 266–267). A defesa não foi anunciada.`);
        await ShinobiActor._liberarClaimChatAtor(aliado, msg, "defesaAliado", "aberto", claim);
        return null;
      }
      const anuncio = { tipo: "aliado", escolha, aliadoId: aliado.id, aliadoUuid: aliado.uuid ?? "", nivel: validacao.nivelEfeito, ajudarTeste: dados.ajudarTeste ?? "lm" };
      try {
        await msg.update({ "flags.shinobi-no-sho.fluxo.anuncio": anuncio, "flags.shinobi-no-sho.fluxo.resolvido": true });
      } catch {
        if (validacao.custoChakra > 0) await aliado.update({ "system.recursos.chakra.value": (aliado.system.recursos.chakra.value ?? 0) + validacao.custoChakra });
        await ShinobiActor._liberarClaimChatAtor(aliado, msg, "defesaAliado", "aberto", claim);
        ui.notifications?.warn("Não foi possível gravar o anúncio da defesa de aliado — chakra devolvido. Peça ao mestre/autor do prompt.");
        return null;
      }
      if (msg.flags?.["shinobi-no-sho"]?.fluxo && !msg.flags["shinobi-no-sho"].fluxo.anuncio) {
        msg.flags["shinobi-no-sho"].fluxo.anuncio = anuncio;
        msg.flags["shinobi-no-sho"].fluxo.resolvido = true;
      }
      await ShinobiActor._concluirClaimChatAtor(aliado, msg, "defesaAliado", "anunciado", claim);
      return ShinobiActor._resolverGrupoAreaSeCompleto(msg);
    }
    let res;
    try { res = await aliado._executarFluxoDefesaAliado(fluxo, escolha, dados); }
    catch (erro) { await ShinobiActor._liberarClaimChatAtor(aliado, msg, "defesaAliado", "aberto", claim); throw erro; }
    if (res === null) { await ShinobiActor._liberarClaimChatAtor(aliado, msg, "defesaAliado", "aberto", claim); return null; }
    await ShinobiActor._concluirClaimChatAtor(aliado, msg, "defesaAliado", "resolvido", claim);
    try { await msg.update({ "flags.shinobi-no-sho.fluxo.resolvido": true }); } catch { ui.notifications?.warn("Defesa resolvida, mas o cartão não pôde ser atualizado; confira antes de clicar de novo."); }
    return res;
  }

  /**
   * v2.29.0 — Re-rolagem do grau da Técnica Eficiente (LB p. 74):
   * após acertar com uma técnica, o atacante gasta sua ação de
   * movimento e rola os 2d8 do grau de novo, mantendo o MELHOR grau
   * entre o original e o novo. O custo da ação é manual — o sistema
   * não controla ações restantes. Só uma vez por acerto (flag
   * tecnicaEficienteUsada na mensagem de dano).
   * v2.38.0 — gate de permissão: só o dono do atacante (ou o mestre)
   * re-rola o grau dele.
   */
  static async rerolarGrauChat(msg, ...args) { return ShinobiActor._comTravaChat(msg, "rerolarGrau", () => ShinobiActor._rerolarGrauChat(msg, ...args)); }
  static async _rerolarGrauChat(msg) {
    const f = msg?.flags?.["shinobi-no-sho"] ?? null;
    if (!f || f.tipo !== "ataque" || f.tecnicaEficienteUsada) return null;
    if (f.propostaDano?.estado === "aplicado") { ui.notifications?.warn("Técnica Eficiente: desfaça o dano aplicado antes de re-rolar o grau."); return null; }
    const atacante = ShinobiActor._atorPorReferencia(f.atacanteUuid, f.atacanteId);
    if (atacante && !ShinobiActor._gateBotaoChat(atacante, "re-rolar o grau da Técnica Eficiente dele")) return null;
    if (!atacante || !atacante.temTecnicaEficiente()) { ui.notifications?.warn("Técnica Eficiente: só quem tem a aptidão (Esp/Int 10, LB p. 74) pode re-rolar o grau."); return null; }
    const claim = await ShinobiActor._reivindicarChatAtor(atacante, msg, "rerolarGrau");
    if (!claim) { ui.notifications?.warn("Técnica Eficiente já usada neste acerto — nada rolado de novo."); return null; }
    const roll = new Roll("2d8", atacante.getRollData?.() ?? {});
    try { await roll.evaluate(); }
    catch (erro) { await ShinobiActor._liberarClaimChatAtor(atacante, msg, "rerolarGrau", "aberto", claim); throw erro; }
    const novoGrau = grauDeDano(roll.dice?.[0]?.total ?? roll.total ?? 0);
    const melhor = Math.max(Number(f.grauBase) || 0, novoGrau);
    const ajusteGrau = Number(f.ajusteGrau) || 0;
    let grauEfetivo = melhor + ajusteGrau;
    const grauMinimo = Number(f.grauMinimo) || 0;
    if (grauMinimo && grauEfetivo < grauMinimo) grauEfetivo = grauMinimo;
    const danoFinal = Math.ceil((Number(f.danoBaseEfetivo) || 0) * grauEfetivo) + (Number(f.danoFixoEfetivo) || 0);
    const propostaOriginal = f.propostaDano ? { ...f.propostaDano, estado: "substituido" } : null;
    try { await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: atacante }),
      flavor: "Técnica Eficiente — re-rolagem do grau",
      content: `<p>Técnica Eficiente (LB p. 74): o grau é rolado de novo (ação de movimento) e vale o melhor — original Grau ${f.grauBase}, novo 2d8 = Grau ${novoGrau}; melhor Grau ${melhor}${ajusteGrau ? ` ${ajusteGrau > 0 ? "+" : ""}${ajusteGrau} = Grau ${grauEfetivo}` : ""}. ${ShinobiActor._linhaContaDano({ danoBaseEfetivo: f.danoBaseEfetivo, danoFixoEfetivo: f.danoFixoEfetivo ?? 0, grauTexto: `Grau ${grauEfetivo}`, danoFinal })}.</p>${f.propostaDano ? ShinobiActor._htmlPropostaDano(ShinobiActor._vitimaProposta(f.propostaDano) ?? { name: f.propostaDano.vitimaNome }, danoFinal, { critico: f.propostaDano.critico, letal: f.propostaDano.letal }) : ""}`,
      flags: { "shinobi-no-sho": { tipo: "ataque", habilidade: f.habilidade, danoFinal, grau: grauEfetivo, grauBase: melhor, critico: !!f.critico, danoBaseEfetivo: f.danoBaseEfetivo, ajusteGrau, motivoAjusteGrau: f.motivoAjusteGrau ?? "", grauMinimo, atacanteId: f.atacanteId, atacanteUuid: f.atacanteUuid ?? "", tecnicaEficienteUsada: true, danoFixoEfetivo: f.danoFixoEfetivo ?? 0, propostaDano: f.propostaDano ? { ...f.propostaDano, danoFinal, estado: "pendente", snapshot: null, resultado: null } : null } },
      messageMode: "public"
    }); } catch (erro) { await ShinobiActor._liberarClaimChatAtor(atacante, msg, "rerolarGrau", "aberto", claim); throw erro; }
    try { await msg.update({ "flags.shinobi-no-sho.tecnicaEficienteUsada": true, ...(propostaOriginal ? { "flags.shinobi-no-sho.propostaDano": propostaOriginal } : {}) }); } catch { ui.notifications?.warn("Re-rolagem feita, mas o cartão não pôde ser atualizado; confira antes de clicar de novo."); }
    if (msg.flags?.["shinobi-no-sho"]) { msg.flags["shinobi-no-sho"].tecnicaEficienteUsada = true; if (propostaOriginal) msg.flags["shinobi-no-sho"].propostaDano = propostaOriginal; }
    await ShinobiActor._concluirClaimChatAtor(atacante, msg, "rerolarGrau", "usado", claim);
    return { grauEfetivo, danoFinal, novoGrau, melhor };
  }

  /**
   * v2.41.0 bloco 3 — Re-rolagem da Resistência Maior (LB p. 76):
   * refaz o teste de resistência do atributo escolhido com a MESMA
   * precisão do teste original (fotografada nas flags da mensagem
   * do botão — é o mesmo teste refeito) e a segunda rolagem vale,
   * mesmo pior. Uma vez por teste: a flag `usada` consome o botão
   * (o livro não dá limite por dia/cena nem custo — nada é
   * cobrado; refazer a própria re-rolagem não consta). Falha
   * crítica no teste original nem gera botão (rollAtributo), e o
   * resolver confere de novo pelas flags.
   * Gate de permissão (v2.38.0): só o dono do ator (ou o mestre)
   * clica — terceiro é recusado sem gastar nada e o botão continua.
   */
  static async rerolarResistenciaChat(msg) { return ShinobiActor._comTravaChat(msg, "rerolarResistencia", () => ShinobiActor._rerolarResistenciaChat(msg)); }
  static async _rerolarResistenciaChat(msg) {
    const f = msg?.flags?.["shinobi-no-sho"] ?? null;
    if (!f || f.tipo !== "resistencia-maior") return null;
    if (f.usada) { ui.notifications?.warn("Resistência Maior: este teste já foi refeito — vale a segunda rolagem (LB p. 76)."); return null; }
    const ator = game.actors?.get(f.atorId) ?? null;
    if (!ator) { ui.notifications?.warn("Resistência Maior: ator não encontrado."); return null; }
    if (!ShinobiActor._gateBotaoChat(ator, "refazer o teste de resistência dele")) return null;
    const nome = ATRIBUTOS.find((a) => a.id === f.atributo)?.nome ?? f.atributo;
    if (!ator.temResistenciaMaior(f.atributo)) {
      ui.notifications?.warn(`Resistência Maior: ${ator.name} não tem a aptidão para ${nome} (LB p. 76) — a re-rolagem não foi feita.`);
      return null;
    }
    if ((Number(f.dadosOriginal) || 0) <= 3 && f.dadosOriginal !== null && f.dadosOriginal !== undefined) {
      ui.notifications?.warn("Resistência Maior: não pode ser usada se o primeiro teste foi uma falha crítica (LB p. 76).");
      return null;
    }
    const claim = await ShinobiActor._reivindicarChatAtor(ator, msg, "rerolarResistencia");
    if (!claim) { ui.notifications?.warn("Resistência Maior já usada neste teste."); return null; }
    // Claim antes de rolar: segundo cliente lê usada=true e barra.
    try { await msg.update({ "flags.shinobi-no-sho.usada": true }); }
    catch { await ShinobiActor._liberarClaimChatAtor(ator, msg, "rerolarResistencia", "aberto", claim); ui.notifications?.warn("Não foi possível gravar a trava da Resistência Maior — nada foi rolado."); return null; }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].usada = true;
    const precisao = Number(f.precisao) || 0;
    const roll = new Roll(`2d8 + ${precisao}`, ator.getRollData?.() ?? {});
    try { await roll.evaluate(); }
    catch (erro) {
      try { await msg.update({ "flags.shinobi-no-sho.usada": false }); } catch { /* aviso abaixo */ }
      if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].usada = false;
      await ShinobiActor._liberarClaimChatAtor(ator, msg, "rerolarResistencia", "aberto", claim);
      throw erro;
    }
    const dados = roll.dice?.[0]?.total ?? 0;
    const critico = dados >= 15;
    const erroCritico = dados <= 3;
    const dif = (f.dif === null || f.dif === undefined) ? null : Number(f.dif);
    const sucesso = critico || (!erroCritico && dif !== null && roll.total >= dif);
    const resultado = critico ? "Acerto Crítico" : erroCritico ? "Erro Crítico" : dif === null ? "compare com a Dif" : sucesso ? "Sucesso" : "Fracasso";
    try { await msg.update({ "flags.shinobi-no-sho.usada": true }); } catch { /* stub de teste */ }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].usada = true;
    try { await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: ator }),
      flavor: `${f.label || nome} — Resistência Maior (teste refeito) — ${resultado}${dif !== null ? ` (Dif ${dif})` : ""}`,
      messageMode: ator._modoMensagemInformativa()
    }); } catch (erro) {
      try { await msg.update({ "flags.shinobi-no-sho.usada": false }); } catch { /* claim libera abaixo */ }
      if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].usada = false;
      await ShinobiActor._liberarClaimChatAtor(ator, msg, "rerolarResistencia", "aberto", claim);
      throw erro;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: ator }),
      flavor: `Resistência Maior (${nome}) — segunda rolagem vale`,
      content: `<p>Resistência Maior (LB p. 76): o teste de resistência de ${escaparHtmlChat(nome)} foi refeito — original <strong>${f.totalOriginal ?? "?"}</strong>, refeito <strong>${roll.total}</strong>. Vale a segunda rolagem, mesmo que seja pior${dif !== null ? ` — ${sucesso ? "sucesso" : "fracasso"} contra a Dif ${dif}` : " (o mestre compara com a Dif)"}.</p>`,
      flags: { "shinobi-no-sho": { tipo: "resistencia-maior-resultado", atorId: ator.id, atributo: f.atributo, totalOriginal: f.totalOriginal ?? null, total: roll.total, dados, critico, erroCritico, sucesso: dif === null ? null : sucesso, dif } },
      messageMode: "public"
    });
    await ShinobiActor._concluirClaimChatAtor(ator, msg, "rerolarResistencia", "usado", claim);
    return { total: roll.total, dados, critico, erroCritico, sucesso: dif === null ? null : sucesso };
  }

  /**
   * v2.55.0 — Botão "Aplicar efeito (AE)" do cartão de uso de poder:
   * copia o AE marcador aos alvos marcados (T) ou ao próprio usuário
   * (buff/manutenção), com origem + nível usado nas flags. Sem
   * changes/duração inventados. Gate: dono da origem ou mestre;
   * alvo sem permissão é pulado com aviso. Mesma origem+efeito
   * atualiza o AE existente (não duplica).
   */
  // v3.10.0 — claim persistido na origem + estado "consumido":
  // um cartão aplica uma vez (antes re-clique reaplicava p/ novos
  // alvos T; agora usa-se o efeito de novo p/ gerar outro cartão).
  static async aplicarEfeitoPoderChat(msg) { return ShinobiActor._comTravaChat(msg, "aplicarEfeitoPoder", () => ShinobiActor._aplicarEfeitoPoderChat(msg)); }
  static async _aplicarEfeitoPoderChat(msg) {
    const f = msg?.flags?.["shinobi-no-sho"] ?? null;
    if (!f || f.tipo !== "efeito-poder-aplicavel") return null;
    const origem = game.actors?.get(f.atorId) ?? null;
    if (!origem) { ui.notifications?.warn("Aplicar efeito: ator de origem não encontrado."); return null; }
    if (!ShinobiActor._gateBotaoChat(origem, "aplicar o efeito do poder dele")) return null;
    if (f.consumido || ShinobiActor._claimChatAtor(origem, msg, "aplicarEfeitoPoder")?.estado === "consumido") {
      ui.notifications?.warn("Este efeito já foi aplicado a partir deste cartão — use o efeito de novo para aplicar em outros alvos.");
      return null;
    }
    const claim = await ShinobiActor._reivindicarChatAtor(origem, msg, "aplicarEfeitoPoder");
    if (!claim) { ui.notifications?.warn("Este efeito já está sendo aplicado (ou já foi) — nada aplicado de novo."); return null; }
    const alvosMarcados = [...(game.user?.targets ?? [])]
      .map((t) => t?.actor ?? t).filter((a) => a && typeof a.createEmbeddedDocuments === "function");
    const alvos = alvosMarcados.length ? alvosMarcados : [origem];
    const dados = dadosEfeitoAplicadoPoder({
      nome: f.nome, img: f.img, descricao: f.descricao,
      origemActorId: origem.id, origemNome: origem.name,
      origemUuid: origem.uuid ?? "", efeitoId: f.efeitoId ?? "",
      poderId: f.poderId ?? "", origemTipo: f.origemTipo ?? "",
      origemId: f.origemId ?? "", nivelUsado: f.nivelUsado ?? null
    });
    const aplicados = [];
    for (const alvo of alvos) {
      try {
        const existente = [...(alvo.effects?.values() ?? [])].find((e) => {
          const ep = e.flags?.["shinobi-no-sho"]?.efeitoPoder;
          return ep && ep.efeitoId === dados.flags["shinobi-no-sho"].efeitoPoder.efeitoId
            && ep.origem?.actorId === origem.id;
        });
        if (existente) await existente.update(dados);
        else await alvo.createEmbeddedDocuments("ActiveEffect", [dados]);
        aplicados.push(alvo.name);
      } catch {
        ui.notifications?.warn(`Aplicar efeito: sem permissão no ator ${alvo.name} — pulado.`);
      }
    }
    if (!aplicados.length) {
      // Ninguém recebeu (permissão): libera p/ o mestre tentar de novo.
      await ShinobiActor._liberarClaimChatAtor(origem, msg, "aplicarEfeitoPoder", "aberto", claim);
      return { aplicados };
    }
    await ShinobiActor._concluirClaimChatAtor(origem, msg, "aplicarEfeitoPoder", "consumido", claim);
    try { await msg.update({ "flags.shinobi-no-sho.consumido": true }); }
    catch { ui.notifications?.warn("Efeito aplicado, mas o cartão não pôde ser marcado como consumido; confira antes de clicar de novo."); }
    if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].consumido = true;
    ui.notifications?.info(`${f.nome}: efeito aplicado (AE) em ${aplicados.join(", ")} — duração/resolução pelo texto do efeito.`);
    return { aplicados };
  }


  /**
   * v2.59.0 — Efeitos de início de turno sem HUD aberto (antes só
   * com o HUD do ator aberto): penalidade da Investida termina,
   * concentração do Modo Eremita completa, Hachimon perde turno e
   * cobra Vitalidade, bônus temporários expiram. Execução única por
   * turno (chave na flag) e só num cliente (mestre ativo ou dono).
   */
  /** v3.23.0 — Confuso assistido (LB p. 275–278): rola 1d8 e posta
   * o resultado da tabela; a mesa aplica (sem mover/atacar sozinho). */
  async rolarConfuso() {
    const roll = new Roll("1d8", this.getRollData());
    await roll.evaluate();
    const res = resultadoConfuso(roll.total);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Confuso (1d8)",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> está Confuso: `
        + `1d8 = <strong>${res.rolagem}</strong> — ${escaparHtmlChat(res.texto)} `
        + `(${res.fonte}; a mesa aplica a ação.)</p>`,
      rolls: [roll], messageMode: "public" });
    return res;
  }

  async processarInicioTurnoCombate(combat, combatente) {
    if (!combat?.active || combatente?.actor?.id !== this.id) return false;
    if (!clienteExecutaTurno(this)) return false;
    const estado = lerEstadoCombate(this);
    const chave = chaveTurno(combat, combatente);
    if (!chave || estado.ultimoTurnoProcessado === chave) return false;
    estado.ultimoTurnoProcessado = chave;
    if (estado.round !== combat.round || estado.combatId !== combat.id) {
      resetarRodadaEstado(estado, combat.round, combat.id);
      estado.ultimoTurnoProcessado = chave;
    }
    estado.penalidadeInvestida = false;
    // v2.60.0 — tick de Sangrando no início do turno (LB p. 277):
    // 2 Vit por acúmulo, uma vez por turno (chave acima), sem HUD.
    const acumulosSangrando = typeof this.acumulosSangrando === "function" ? this.acumulosSangrando() : 0;
    const concentracao = estado.concentracaoEremita;
    estado.concentracaoEremita = false;
    await gravarEstadoCombate(this, estado);
    const modos = { ...lerModos(this) };
    let modosMudaram = false;
    for (const k of ["ataquePesado", "esquivaCombateDefensivo"]) {
      if (modos[k]) { delete modos[k]; modosMudaram = true; }
    }
    if (modosMudaram) await this._gravarModos(modos);
    if (acumulosSangrando > 0) {
      const res = await this.sofrerSangramento(acumulosSangrando);
      ui.notifications?.info(`Sangrando ×${acumulosSangrando}: −${2 * acumulosSangrando} Vit no início do turno (LB p. 277). Vitalidade: ${res.valor} (${res.faixa}).`);
    }
    // v3.22.0 — Morrendo sem Sangrando marcado: −2 Vit/turno até
    // estabilizar (LB p. 259, 277–278); com Sangrando, o tick acima já
    // é essa perda (livro não separa — sem somar). Estável não perde.
    const vitAtual = this.system.recursos.vitalidade.value ?? 0;
    const morrendo = estadoMorrendo(vitAtual, { estavel: this._condicaoAtiva("estavel"),
      imortal: this.temTalentoId("imortalidade") || this.temAptidao("imortalidade") });
    if (morrendo?.perdaPorTurno && !acumulosSangrando) {
      const res = await this.sofrerDano(morrendo.perdaPorTurno);
      ui.notifications?.info(`Morrendo: −${morrendo.perdaPorTurno} Vit no início do turno (LB p. 259). Vitalidade: ${res.valor} (${res.faixa}).`);
    }
    // v3.22.0 — Sufocamento (LB p. 278): Vigor/turno só com Dif+dano
    // guardados na condição (Dif é do efeito); falha = dano fixo.
    const suf = [...(this.effects?.values() ?? [])]
      .find((e) => condicaoVigente(e) && e.statuses?.has("sns-sufocamento"));
    if (suf) {
      const plano = planoSufocamento({
        ...(suf.flags?.["shinobi-no-sho"]?.condicao?.sufocamento ?? {}),
        nc: this.system.nivel ?? 0 });
      if (plano.dif !== null) {
        const teste = await this.rollAtributo("vig",
          { dif: plano.dif, label: "Sufocamento — prender a respiração (LB p. 278)" });
        if (!teste.sucesso && plano.danoFixo > 0) {
          const res = await this.sofrerDano(plano.danoFixo);
          ui.notifications?.info(`Sufocamento: falha no Vigor (Dif ${plano.dif}) — ${plano.danoFixo} de dano fixo (LB p. 278). Vitalidade: ${res.valor} (${res.faixa}).`);
        }
      }
    }
    if (concentracao) {
      const res = await this.ativarModo("modoEremita");
      if (!res.ok) ui.notifications?.warn(`Modo Eremita: ${res.motivo}`);
    }
    const h = lerModos(this).hachimon;
    if (h && typeof this.bonusHachimon === "function") {
      const portao = this.bonusHachimon();
      const restantes = (h.turnosRestantes ?? portao.duracao) - 1;
      if (restantes <= 0) {
        const turnosFadiga = Math.max(1, 4 - ((h.nivelPoder ?? 0) - (h.nivel ?? 0)));
        await this.fecharPortaoHachimon();
        const e2 = lerEstadoCombate(this);
        e2.hachimonFechadoEm = { round: combat.round, turn: combat.turn };
        await gravarEstadoCombate(this, e2);
        ui.notifications?.info((h.nivel ?? 0) >= 8
          ? `Hachimon Tonkou: o ${portao.nome} se fechou ao fim da duração (LB p. 202–207). 8º portão: exausto e paralisado por 3 turnos — depois o personagem morre (LB p. 207).`
          : `Hachimon Tonkou: o ${portao.nome} se fechou ao fim da duração (LB p. 202–207). Fatigado por ${turnosFadiga} turno${turnosFadiga === 1 ? "" : "s"} (a contagem dos turnos é do jogador/mestre).`);
      } else {
        await this._gravarModos({ ...lerModos(this), hachimon: { ...h, turnosRestantes: restantes } });
        await this.gastarVitalidade(portao.danoPorTurno);
        ui.notifications?.info(`Hachimon Tonkou (${portao.nome}): −${portao.danoPorTurno} de Vitalidade no início do turno (LB p. 203–204). ${restantes} turno${restantes === 1 ? "" : "s"} restantes.`);
      }
    }
    return true;
  }

  /**
   * v2.97.0 — Manutencao do Shunjutsu (pedido Ricardo): no inicio
   * do turno do jogador, pergunta se quer manter; se sim, gasta
   * 1 chakra de novo; se nao (ou sem chakra), desativa. Roda fora
   * de processarInicioTurnoCombate porque quem responde e o DONO
   * do ator (o mestre so responde se nenhum dono estiver ativo),
   * enquanto os demais efeitos de turno executam num cliente so.
   * Uma pergunta por turno (ultimoTurnoManutencao no estado do modo).
   */
  async perguntarManutencaoShunjutsu(combat, combatente) {
    if (!combat?.active || combatente?.actor?.id !== this.id) return false;
    const estadoModo = lerModos(this).shunjutsu;
    if (!estadoModo) return false;
    const chave = chaveTurno(combat, combatente);
    if (!chave || estadoModo.ultimoTurnoManutencao === chave) return false;
    const usuario = globalThis.game?.user;
    if (!usuario) return false;
    const donoAtivo = [...(globalThis.game?.users ?? [])].some((u) =>
      u.active && !u.isGM && this.testUserPermission?.(u, "OWNER"));
    const clientePerguntaManutencao = usuario.isGM
      ? !donoAtivo
      : !!this.testUserPermission?.(usuario, "OWNER");
    if (!clientePerguntaManutencao) return false;
    await this._gravarModos({ ...lerModos(this), shunjutsu: { ...estadoModo, ultimoTurnoManutencao: chave } });
    let manter = false;
    try {
      manter = await foundry.applications.api.DialogV2.confirm({
        window: { title: "Shunjutsu" },
        content: `<p>Manter o Shunjutsu neste turno por <strong>1 de chakra</strong>?</p>`,
        yes: { label: "Manter" },
        no: { label: "Desativar" }
      });
    } catch { manter = false; }
    if (!manter) {
      await this.desativarModo("shunjutsu");
      return true;
    }
    if (!(await this.gastarChakra(1))) {
      ui.notifications?.warn("Sem chakra para manter o Shunjutsu: modo desativado.");
      await this.desativarModo("shunjutsu");
      return true;
    }
    ui.notifications?.info("Shunjutsu mantido: −1 chakra.");
    return true;
  }

  /** v2.59.0 — Rodada nova no estado persistente, sem HUD aberto. */
  async sincronizarEstadoRodada(combat) {
    if (!combat?.active || !clienteExecutaTurno(this)) return false;
    const estado = lerEstadoCombate(this);
    if (estado.combatId === combat.id && estado.round === combat.round) return false;
    resetarRodadaEstado(estado, combat.round, combat.id);
    await gravarEstadoCombate(this, estado);
    return true;
  }

  /** v2.59.0 — Combate encerrado: estado de cena volta, sem HUD. */
  async resetarEstadoCena() {
    if (!clienteExecutaTurno(this)) return false;
    const estado = lerEstadoCombate(this);
    resetarCenaEstado(estado);
    await gravarEstadoCombate(this, estado);
    for (const id of ["sharingan", "byakugan", "hachimon", "juuinka", "shunjutsu"]) {
      if (typeof this.modoAtivo === "function" && this.modoAtivo(id)) {
        await this.desativarModo(id, { silencioso: true });
      }
    }
    this._usosKuchiyoseCena = 0;
    for (const nome of ["diligenteUsado", "dePeUsado", "retiradaRapidaUsado", "usosKuchiyoseCena", "metaAtivas", "dominioSimplesUsadoCena", "replicaUsosCena", "retornadaCena"]) {
      try { await this._setFlagAptidao(nome, null); } catch { /* flag opcional */ }
    }
    return true;
  }

  /** Iniciativa: 1d8 + bônus derivado (LB p. 253; Diligente +3). */
  async rollIniciativa() {
    // v2.59.0 — mesma fórmula do tracker (bônus derivado já inclui
    // Diligente/Hachimon); sem soma paralela.
    this.prepareData?.();
    const c = this.system?.derivados?.iniciativaComposicao;
    const composicao = c ? `Agilidade ${c.agilidade} + Prontidão ${c.prontidao}`
      + (c.acelerado ? ` + Acelerado ${c.acelerado}` : "")
      + (c.diligente ? ` + Diligente ${c.diligente}` : "")
      + (c.surdo ? ` + Surdo ${c.surdo}` : "") : "Agilidade + Prontidão";
    const roll = new Roll(INITIATIVE_FORMULA, this.getRollData());
    await roll.evaluate();
    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Iniciativa (1d8 + ${composicao})`,
      messageMode: this._modoMensagemInformativa()
    });
    // v2.43.2 — A iniciativa rolada vale no combate (teste ao vivo
    // 2026-12-13: rolava no chat e o HUD continuava "Fora de
    // combate"): grava no combatente do rastreador — criando o
    // combatente do token ativo se o combate existe e ele ainda não
    // está nele — e lembra a última rolagem na flag para o HUD
    // mostrar mesmo fora de combate. Sem combate ativo, só chat+flag.
    try {
      await this.setFlag?.("shinobi-no-sho", "ultimaIniciativa", roll.total);
    } catch { /* flag é só exibição no HUD */ }
    const combate = globalThis.game?.combat ?? null;
    if (combate) {
      try {
        const token = this.getActiveTokens?.()?.[0] ?? null;
        let combatente = [...(combate.combatants ?? [])].find((c) =>
          (token && c.tokenId === token.id) || c.actorId === this.id || c.actor?.id === this.id) ?? null;
        if (!combatente && token && typeof combate.createEmbeddedDocuments === "function") {
          const criados = await combate.createEmbeddedDocuments("Combatant", [{
            tokenId: token.id,
            actorId: this.id,
            sceneId: token.scene?.id ?? combate.scene?.id ?? null
          }]);
          combatente = criados?.[0] ?? null;
        }
        if (combatente && typeof combate.setInitiative === "function") {
          await combate.setInitiative(combatente.id, roll.total);
        } else if (combatente && typeof combatente.update === "function") {
          await combatente.update({ initiative: roll.total });
        }
      } catch (erro) {
        console.warn("Shinobi no Sho | Não consegui gravar a iniciativa no combate", erro);
      }
    }
    return roll;
  }

  // ------------------------------------------------------------------
  // v2.43.0 — Aptidões de Combate base (LB p. 58–60; GAS p. 23–30):
  // usos declarados no HUD + Mira Apurada + Diligente. Ação/movimento
  // continua sendo do jogador/mestre (o sistema não move token nem
  // conta ações sozinho) — o uso valida a posse, registra no chat com
  // a regra e aplica o que é mecânico (condição, flag 1×/cena, bônus).
  // ------------------------------------------------------------------

  /** Flag do ator (namespace do sistema), com fallback para stub de teste. */
  _flagAptidao(nome) { return this.flags?.["shinobi-no-sho"]?.[nome] ?? null; }
  async _setFlagAptidao(nome, valor) {
    try { await this.setFlag("shinobi-no-sho", nome, valor); }
    catch { this.flags = { ...(this.flags ?? {}), "shinobi-no-sho": { ...(this.flags?.["shinobi-no-sho"] ?? {}), [nome]: valor } }; }
  }

  /** Mira Apurada (LB p. 58–60): ação de movimento mirando o alvo marcado; +1 CD contra ele na mesma rodada. */
  async mirarApurada() {
    if (!this.temAptidao("miraApurada")) { ui.notifications.warn("Mira Apurada exige a aptidão Mira Apurada (LB p. 58–60)."); return null; }
    const alvo = this._alvoMirado();
    const rodada = globalThis.game?.combat?.round ?? null;
    await this._setFlagAptidao("miraApurada", { alvoId: alvo?.id ?? null, alvoNome: alvo?.name ?? "", rodada });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Mira Apurada",
      content: `<p><strong>Mira Apurada</strong> (LB p. 58–60): ação de movimento mirando${alvo ? ` <strong>${escaparHtmlChat(alvo.name)}</strong>` : " o alvo"} — +1 de precisão em CD contra ele na mesma rodada (aplicado no próximo Disparar/Lançar Projétil).</p>`,
      messageMode: "public"
    });
    return { alvoId: alvo?.id ?? null, rodada };
  }

  /** Consome a Mira Apurada se for a mesma rodada (sem combate, vale no próximo ataque de CD). */
  async _consumirMiraApurada() {
    const f = this._flagAptidao("miraApurada");
    if (!f || !this.temAptidao("miraApurada")) return 0;
    const rodada = globalThis.game?.combat?.round ?? null;
    if (f.rodada !== null && rodada !== null && f.rodada !== rodada) return 0;
    const alvo = this._alvoMirado();
    if (f.alvoId && alvo && alvo.id !== f.alvoId) return 0;
    await this._setFlagAptidao("miraApurada", null);
    return bonusMiraApurada(true, true);
  }

  /** Diligente (LB p. 58–60): 1×/cena refaz a Iniciativa e aceita o segundo resultado. */
  async refazerIniciativaDiligente() {
    if (!this.temAptidao("diligente")) { ui.notifications.warn("Refazer Iniciativa exige a aptidão Diligente (LB p. 58–60)."); return null; }
    if (this._flagAptidao("diligenteUsado")) { ui.notifications.warn("Diligente: a re-rolagem de Iniciativa já foi usada nesta cena (1×/cena — LB p. 58–60)."); return null; }
    await this._setFlagAptidao("diligenteUsado", true);
    const roll = await this.rollIniciativa();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Diligente — Iniciativa refeita",
      content: `<p><strong>Diligente</strong> (LB p. 58–60): Iniciativa refeita (1×/cena) — vale o segundo resultado (<strong>${roll.total}</strong>), mesmo que pior.${this.bonusAptidoes().diligenteNv2 ? " Diligente Nível 2 (GAS p. 23–30): na 1ª rodada (não a de surpresa), quem ainda não teve turno conta como fintado em relação a você; na rodada de surpresa, você tem todas as ações." : ""}</p>`,
      messageMode: "public"
    });
    return roll;
  }

  /** Mobilidade (GAS revisão): Cambalhota com Perito: Acrobacia (+2), sem reduzir o deslocamento pela metade. */
  async rollCambalhota() {
    const bonus = this.temAptidao("mobilidade") ? 2 : 0;
    return this.rollTeste(this.periciaEfetiva("acrobacia") + bonus,
      `Cambalhota (Acrobacia${bonus ? " +2 Mobilidade/Perito, deslocamento inteiro" : ""})`, null);
  }

  /**
   * Uso declarado das Aptidões de Combate de ação/movimento
   * (v2.43.0): valida a posse, registra a regra no chat e aplica o
   * mecânico — De Pé/Rolamento removem Caído; limites 1×/cena e
   * 1×/rodada por flag. Movimento/posição continua do jogador.
   */
  async usarAptidaoCombate(id) {
    const REGRAS = {
      ataqueEmMovimento: { nome: "Ataque em Movimento", texto: "divide o deslocamento em duas partes, antes e depois do ataque, sem passar do máximo; sem ataque oportuno do inimigo atacado ao passar por ele. Não vale com Investida; corpo-a-corpo exige alvo a mais de 1 m. Com Ataque Múltiplo, move-se entre os ataques, no máximo 2 vezes na rodada (LB p. 58–60)." },
      dePe: { nome: "De Pé", texto: "levanta-se com ação livre no próprio turno (em vez de ação de movimento); 1×/cena, como reação logo após ser derrubado (LB p. 58–60).", removeCaido: true, umaVezCena: "dePeUsado" },
      rolamento: { nome: "Rolamento", texto: "após cair ou ser derrubado, fica de pé imediatamente como reação; dano de queda: dobra a redução de altura dos testes de Acrobacia/Atletismo (LB p. 58–60, 275).", removeCaido: true },
      retiradaRapida: { nome: "Retirada Rápida", texto: "no Deslocamento, usa a ação parcial junto com a de movimento para fugir do corpo-a-corpo sem provocar ataques oportunos; 1×/cena, +10 m de deslocamento ao usar (LB p. 58–60; GAS revisão).", umaVezCena: "retiradaRapidaUsado" },
      trespassar: { nome: "Trespassar", texto: "ao abater uma criatura em combate corporal, ataque corporal extra contra criatura ao alcance — 1×/rodada, só no próprio turno (LB p. 58–60). Mire no novo alvo e ataque pelo HUD.", umaVezRodada: "trespassarRodada" },
      oportunistaNv2: { nome: "Oportunista Nível 2", texto: "oponente se move a até 10 m: Ataque Oportuno com arma de disparo/arremesso empunhada (com Saque Rápido, saca durante o oportuno). Não impede a movimentação, sem manobras especiais; não vale contra Passo Seguro, Recuar ou Acelerado. Cambalhota na área exige Acrobacia Dif 2 + CD (GAS p. 23–30)." },
      diligenteNv2: { nome: "Diligente Nível 2", texto: "na 1ª rodada (não a de surpresa), quem ainda não teve turno conta como fintado em relação a você; na rodada de surpresa, todas as ações em vez de só padrão ou movimento (GAS p. 23–30)." }
    };
    const regra = REGRAS[id];
    if (!regra) return null;
    const tem = this.temAptidao(id) || (id === "diligenteNv2" && this.nivelAptidao("diligente") >= 2);
    if (!tem) { ui.notifications.warn(`${regra.nome} exige a aptidão ${regra.nome}.`); return null; }
    if (regra.umaVezCena && this._flagAptidao(regra.umaVezCena)) {
      ui.notifications.warn(`${regra.nome}: já usado nesta cena (1×/cena).`); return null;
    }
    const rodada = globalThis.game?.combat?.round ?? null;
    const trespassarIlimitado = id === "trespassar" && this.nivelAptidao("trespassar") >= 2;
    if (regra.umaVezRodada && !trespassarIlimitado && rodada !== null && this._flagAptidao(regra.umaVezRodada) === rodada) {
      ui.notifications.warn(`${regra.nome}: já usado nesta rodada (1×/rodada).`); return null;
    }
    if (regra.umaVezCena) await this._setFlagAptidao(regra.umaVezCena, true);
    if (regra.umaVezRodada && !trespassarIlimitado && rodada !== null) await this._setFlagAptidao(regra.umaVezRodada, rodada);
    let extra = "";
    if (regra.removeCaido && this._condicaoAtiva("caido")) {
      await this._desmarcarCondicao("caido");
      extra = " Condição <strong>Caído</strong> removida.";
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: regra.nome,
      content: `<p><strong>${regra.nome}</strong>: ${regra.texto}${extra}</p>`,
      messageMode: "public"
    });
    // v2.88.0 — Trespassar executa o ataque corporal extra (alvo
    // mirado com T); Nv 2 sem limite por rodada.
    if (id === "trespassar") {
      const par = this.armasAmbidestria();
      const arma = par[0] ?? this.armaCorpoACorpoEquipada();
      const danoArma = par.length ? par.reduce((s, a) => s + (a.system?.danoArma ?? 0), 0) : (arma?.system?.danoArma ?? this.danoArmaDesarmado());
      const defensor = this._defensorFluxoMirado();
      const dados = { difAlvo: this._difAlvoMirado("cc"), danoBase: this.danoBaseCorporal(danoArma),
        label: `Trespassar (${par.length ? par.map((a) => a.name).join(" + ") : (arma?.name ?? "desarmado")})`,
        categoria: arma ? (arma.system?.categoria ?? "") : "desarmado", armaNome: arma?.name ?? "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "",
        nota: `Trespassar (LB p. 58–60): ataque corporal extra ao abater${trespassarIlimitado ? " (Nv 2: sem limite por rodada)" : ", 1×/rodada"}.` };
      if (defensor) return this.iniciarFluxoAtaqueDefesa("cc", { ...dados, defensor, flanqueando: false });
      return this.rollAtaque("cc", dados);
    }
    return { sucesso: true, id };
  }

  /**
   * v3.4.0 — Executor assistido genérico (automacao.mjs): ação/
   * reação/controle catalogada sem fluxo fechado próprio. Clique
   * direto: valida posse, debita custo numérico conhecido num único
   * update, posta card transacional payload v1 com delta e desfazer.
   * Custo em fórmula/texto não é chutado: card marca contexto de mesa.
   * Passiva sem botão, modo só em Modos, defesa no card de defesa.
   */
  /** v3.12.0 — Ações disponíveis (pura, automacao.mjs): só posse. */
  acoesDisponiveis() { return acoesDisponiveisPura(this); }

  /**
   * v3.12.0 — Executa ação por actionId/snsId delegando o fluxo
   * existente (modo → ativar/desativarModo; efeito/básico →
   * item.usar; aptidão/restrito → usarDescritor). Gate e custo são
   * os do fluxo delegado, sem mudança. Hooks shinobi.preUsarAcao /
   * shinobi.posUsarAcao são só notificação (retorno ignorado, sem
   * veto): macro/módulo observa, não barra nem altera custo.
   */
  async executarAcao(id, opts = {}) {
    const d = descritorPorSnsId(id) ?? descritorPorActionId(id);
    if (!d) return { ok: false, motivo: "Ação não catalogada." };
    const notificar = (nome, extra = {}) => {
      try { globalThis.Hooks?.callAll?.(nome, { ator: this, descritor: d, opts, ...extra }); }
      catch { /* notificação não quebra a ação */ }
    };
    notificar("shinobi.preUsarAcao");
    try {
      let resultado;
      const ultimo = d.snsId.split(".").pop();
      // v3.20.0 — sentido da fonte única executa no fluxo próprio
      // (custo/alcance/desligamento), não no descritor genérico.
      if (sentidoPorSnsId(d.snsId) && this.sentido(d.snsId)?.tem)
        resultado = await this.alternarSentido(d.snsId, opts);
      else if (d.tipoSuperficie === "modo")
        resultado = opts.desativar ? await this.desativarModo(ultimo, opts)
          : await this.ativarModo(ultimo, opts);
      else if (d.tipoSuperficie === "controle" && metaControlePorId(ultimo))
        resultado = await this.alternarMetaControle(ultimo, opts.opcao ?? null);
      else if (["passiva", "controle", "defesa"].includes(d.tipoSuperficie))
        resultado = { ok: false, motivo: d.tipoSuperficie === "defesa"
          ? `${d.nome} é defesa — use no cartão de defesa.`
          : `${d.nome} não é ação executável (${d.tipoSuperficie}).` };
      else if (d.classe === "efeito" || d.classe === "basico") {
        const item = (this.items ?? []).find((i) => d.classe === "basico"
          ? (i.system?.basicoId ?? "") === ultimo
          : (i.system?.efeitoId ?? "") === ultimo
            && (i.system?.poderId ?? "") === d.snsId.split(".")[2]);
        resultado = item ? await item.usar(opts)
          : { ok: false, motivo: `${d.nome}: item do efeito não está na ficha.` };
      } else resultado = await this.usarDescritor(d.snsId, opts);
      notificar("shinobi.posUsarAcao", { resultado });
      return resultado;
    } catch (erro) {
      notificar("shinobi.posUsarAcao", { erro });
      throw erro;
    }
  }

  /**
   * v3.12.0 — Card direto (R05A, sem proposta) com delta real já
   * aplicado e Desfazer pelo claim existente
   * (desfazerUsoAssistidoChat). deltaRecursos é assinado:
   * desfazer subtrai o delta (cura/dano intermediário sobrevive).
   */
  async _cardDeltaRecursos({ flavor, content, deltaRecursos = {},
    usoKuchiyoseDelta = 0, flagsExtra = {} }) {
    const payload = transicaoChat(payloadChatV1({
      descritor: { actionId: "sns.recurso.delta", snsId: "sns.recurso.delta", nome: flavor },
      atorUuid: this.uuid ?? this.id, proposta: { deltaRecursos }
    }), "aplicar").payload;
    return ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor,
      content: `${content}<p><button type="button" data-sns-desfazer-uso>Desfazer</button></p>`,
      flags: { "shinobi-no-sho": { tipo: "uso-assistido", atorId: this.id,
        atorUuid: this.uuid ?? "", transacao: payload, deltaRecursos,
        usoKuchiyoseDelta, ...flagsExtra } },
      messageMode: "public"
    });
  }


  /** v3.15.0 — Meta-aptidões de controle possuídas + estado (HUD/ficha). */
  metaControle() {
    const ativas = this._flagAptidao("metaAtivas") ?? [];
    return META_CONTROLE
      .filter((m) => this.temAptidao(m.id) || this.temTalentoId(m.id))
      .map((m) => ({ ...m,
        ativa: ativas.find((a) => a.id === m.id) ?? null,
        opcoes: m.opcoes.map((o) => ({ ...o,
          ativa: ativas.some((a) => a.id === m.id && a.opcao === o.id) })) }));
  }

  /**
   * v3.15.0 — Toggle da meta de controle: arma p/ a próxima técnica
   * (expira ao usar) ou cancela. Posse exigida; Domínio Simples
   * 1×/cena até o fim da cena (GAS p. 35) e incompatível com o
   * Mecânico (e vice-versa). Técnica Eficiente não arma estado: o
   * gatilho é o card pós-acerto existente (LB p. 74).
   */
  async alternarMetaControle(id, opcaoId = null) {
    const meta = metaControlePorId(id);
    if (!meta) return { ok: false, motivo: "Meta-aptidão não catalogada." };
    if (!this.temAptidao(id) && !this.temTalentoId(id)) {
      ui.notifications?.warn(`${meta.nome} exige a aptidão ${meta.nome} (${meta.fonte}).`);
      return { ok: false, motivo: `Sem a aptidão ${meta.nome}.` };
    }
    if (meta.tipo === "pos-acerto") {
      ui.notifications?.info(`${meta.nome}: ${meta.nota} (${meta.fonte}).`);
      return { ok: true, posAcerto: true };
    }
    const opcao = meta.opcoes.find((o) => o.id === opcaoId) ?? meta.opcoes[0];
    let ativas = [...(this._flagAptidao("metaAtivas") ?? [])];
    const jaAtiva = ativas.some((a) => a.id === id && a.opcao === opcao.id);
    if (jaAtiva) {
      ativas = ativas.filter((a) => a.id !== id);
      await this._setFlagAptidao("metaAtivas", ativas);
      ui.notifications?.info(`${meta.nome} cancelada — não vale para a próxima técnica.`);
      return { ok: true, ativa: false, id, opcao: opcao.id };
    }
    if (id === "dominioSimples" && ativas.some((a) => a.id === "dominioMecanico")) {
      ui.notifications?.warn("Domínio Simples é incompatível com Domínio Mecânico (GAS p. 35) — cancele o Mecânico antes.");
      return { ok: false, motivo: "Incompatível com Domínio Mecânico." };
    }
    if (id === "dominioMecanico" && ativas.some((a) => a.id === "dominioSimples")) {
      ui.notifications?.warn("Domínio Mecânico é incompatível com Domínio Simples (GAS p. 35–36) — cancele o Simples antes.");
      return { ok: false, motivo: "Incompatível com Domínio Simples." };
    }
    if (id === "dominioSimples" && this._flagAptidao("dominioSimplesUsadoCena")
      && !ativas.some((a) => a.id === "dominioSimples")) {
      ui.notifications?.warn("Domínio Simples já foi escolhido nesta cena (1×/cena até o fim da cena — GAS p. 35).");
      return { ok: false, motivo: "Domínio Simples já usado nesta cena." };
    }
    ativas = [...ativas.filter((a) => a.id !== id), { id, opcao: opcao.id }];
    await this._setFlagAptidao("metaAtivas", ativas);
    if (id === "dominioSimples") await this._setFlagAptidao("dominioSimplesUsadoCena", true);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: meta.nome,
      content: `<p><strong>${escaparHtmlChat(meta.nome)}</strong>${meta.opcoes.length > 1 ? ` — ${escaparHtmlChat(opcao.rotulo)}` : ""} ativa${meta.tipo === "cena" ? " até o fim da cena (1×/cena)" : " para a próxima técnica (expira ao usar; clique de novo cancela)"} (${meta.fonte})${meta.meta ? ". Ação de movimento da meta (LB p. 72) — o sistema não conta ações restantes" : ""}.</p>`,
      flags: { "shinobi-no-sho": { tipo: "meta-controle", atorId: this.id, metaId: id, opcao: opcao.id } },
      messageMode: "public" });
    return { ok: true, ativa: true, id, opcao: opcao.id };
  }

  /** v3.15.0 — Resolve meta contra a técnica e consome as expiradas.
   * Chamar só depois do pagamento: técnica que nem começa não expira. */
  async _consumirMetaTecnica(contexto) {
    const ativas = this._flagAptidao("metaAtivas") ?? [];
    if (!ativas.length) return resolverMetaTecnica([], contexto);
    const r = resolverMetaTecnica(ativas, contexto);
    if (r.consumir.length)
      await this._setFlagAptidao("metaAtivas",
        ativas.filter((a) => !r.consumir.includes(a.id)));
    return r;
  }
  /** Prévia sem consumir (custo da Controle entra antes do pagamento). */
  _previaMetaTecnica(contexto) {
    return resolverMetaTecnica(this._flagAptidao("metaAtivas") ?? [], contexto);
  }

  /** v3.15.0 — Envenenar Arma (GAS p. 40): ação padrão, limite
   * fechado 3 armas/30 projéteis por dose; dose é TODO assistido. */
  async prepararEnvenenarArma({ armas = 3, projeteis = 0 } = {}) {
    const v = validarEnvenenarArma({
      tem: this.temAptidao("envenenarArma") || this.temTalentoId("envenenarArma"),
      armas, projeteis });
    if (!v.ok) { ui.notifications?.warn(v.aviso); return { ok: false, motivo: v.aviso }; }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Envenenar Arma",
      content: `<p><strong>Envenenar Arma</strong> (GAS p. 40): ação padrão prepara ${projeteis > 0 ? `${projeteis} projéteis` : `${armas} arma(s)`} com 1 dose (até 3 armas ou 30 projéteis por dose). ${escaparHtmlChat(v.nota)}</p>`,
      flags: { "shinobi-no-sho": { tipo: "envenenar-arma", atorId: this.id, armas, projeteis } },
      messageMode: "public" });
    return { ok: true, armas, projeteis };
  }

  static _travasUsoDescritor = new Set();
  async usarDescritor(snsId, { nivelUsado = null } = {}) {
    const chaveTrava = `${this.uuid ?? this.id}:${snsId}`;
    if (ShinobiActor._travasUsoDescritor.has(chaveTrava)) return null;
    ShinobiActor._travasUsoDescritor.add(chaveTrava);
    try { return await this._usarDescritorInterno(snsId, { nivelUsado }); }
    finally { ShinobiActor._travasUsoDescritor.delete(chaveTrava); }
  }
  async _usarDescritorInterno(snsId, { nivelUsado = null } = {}) {
    const d = descritorPorSnsId(snsId);
    if (!d) { ui.notifications?.warn("Ação não catalogada."); return null; }
    if (d.tipoSuperficie === "passiva") { ui.notifications?.warn(`${d.nome} é passiva — sem botão de uso.`); return null; }
    if (d.tipoSuperficie === "modo") { ui.notifications?.warn(`${d.nome} é modo — use a aba Modos do HUD.`); return null; }
    if (d.tipoSuperficie === "defesa") { ui.notifications?.warn(`${d.nome} é defesa — use no cartão de defesa.`); return null; }
    if (d.classe === "efeito-restrito" && typeof this.usarEfeitoClaHijutsu === "function") {
      return this.usarEfeitoClaHijutsu(d.snsId.split(".").pop());
    }
    if (d.classe !== "aptidao") { ui.notifications?.warn(`${d.nome}: use pelo item/poder na ficha ou no HUD.`); return null; }
    const aptidaoId = d.snsId.replace(/^sns\.aptidao\./, "");
    // v3.15.0 — meta de controle arma/cancela estado; Envenenar valida limite.
    if (metaControlePorId(aptidaoId)) return this.alternarMetaControle(aptidaoId);
    if (aptidaoId === "envenenarArma") return this.prepararEnvenenarArma();
    // v3.19.0 — Clone/Kyoudo/técnicas fechadas têm fluxo próprio.
    if (["clone", "cloneVerdadeiro", "clonePerfeito"].includes(aptidaoId))
      return this.criarClones({ quantidade: 1 }); // até 2/6: quantidade é escolha (macro/HUD opts)
    if (aptidaoId === "kyoudoKyouka") return this.acumularKyoudo();
    if (["fascinar", "oirokeNoJutsu", "encantar", "miragem", "trabalhoDuro"].includes(aptidaoId))
      return this.usarTecnicaAptidao(aptidaoId); // Trabalho Duro: opção é escolha do jogador
    if (!this.temAptidao(aptidaoId)) { ui.notifications?.warn(`${d.nome} exige a aptidão ${d.nome}.`); return null; }
    const detalhe = aptidaoPorId(aptidaoId);
    const { proposta, chat } = propostaUso(d, {
      nivelUsado: nivelUsado ?? d.nivel ?? 1, atorUuid: this.uuid ?? this.id });
    const custo = proposta.custoResolvido;
    const update = {};
    const saldoAntes = {
      chakra: this.system.recursos?.chakra?.value ?? 0,
      vitalidade: this.system.recursos?.vitalidade?.value ?? 0,
      pk: this.system.recursosEspeciais?.pk?.value ?? 0
    };
    if (custo.chakra) {
      if (saldoAntes.chakra < custo.chakra) { ui.notifications?.warn(`${d.nome}: chakra insuficiente (${custo.chakra}).`); return null; }
      update["system.recursos.chakra.value"] = saldoAntes.chakra - custo.chakra;
    }
    if (custo.vitalidade) {
      if (saldoAntes.vitalidade < custo.vitalidade) { ui.notifications?.warn(`${d.nome}: Vitalidade insuficiente (${custo.vitalidade}).`); return null; }
      update["system.recursos.vitalidade.value"] = saldoAntes.vitalidade - custo.vitalidade;
    }
    if (custo.pk) {
      if (saldoAntes.pk < custo.pk) { ui.notifications?.warn(`${d.nome}: PK insuficiente (${custo.pk}).`); return null; }
      update["system.recursosEspeciais.pk.value"] = saldoAntes.pk - custo.pk;
    }
    if (Object.keys(update).length) await this.update(update);
    const payload = transicaoChat(chat, "aplicar").payload;
    const linhas = [
      `<p><strong>${escaparHtmlChat(this.name)}</strong> usa <strong>${escaparHtmlChat(d.nome)}</strong>${d.categoriaAcao ? ` (${escaparHtmlChat(d.categoriaAcao)})` : ""}.</p>`,
      detalhe?.resumo ? `<p>${escaparHtmlChat(detalhe.resumo)}</p>` : "",
      custo.chakra ? `<p>Custo pago: ${custo.chakra} de chakra.</p>`
        : detalhe?.custoChakraTexto ? `<p>Custo de chakra: ${escaparHtmlChat(detalhe.custoChakraTexto)} — conferir com a mesa.</p>` : "",
      d.limite ? `<p>Limite: ${escaparHtmlChat(d.limite)}</p>` : "",
      proposta.contextoMesa ? `<p>Contexto de cena/mesa conforme o texto da aptidão.</p>` : "",
      `<p><button type="button" data-sns-desfazer-uso>Desfazer</button></p>`
    ].filter(Boolean).join("");
    try {
      const msg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }), flavor: d.nome,
        content: linhas,
        flags: { "shinobi-no-sho": { tipo: "uso-assistido", atorId: this.id, atorUuid: this.uuid ?? "",
          transacao: payload, custoPago: { chakra: custo.chakra ?? 0, vitalidade: custo.vitalidade ?? 0, pk: custo.pk ?? 0 } } },
        messageMode: "public"
      });
      return { sucesso: true, snsId: d.snsId, mensagemId: msg?.id ?? null, custo };
    } catch (erro) {
      if (Object.keys(update).length) {
        const devolve = {};
        if (custo.chakra) devolve["system.recursos.chakra.value"] = saldoAntes.chakra;
        if (custo.vitalidade) devolve["system.recursos.vitalidade.value"] = saldoAntes.vitalidade;
        if (custo.pk) devolve["system.recursosEspeciais.pk.value"] = saldoAntes.pk;
        await this.update(devolve);
      }
      throw erro;
    }
  }

  /** Desfaz uso assistido: devolve só o custo pago (delta), uma vez. */
  static async desfazerUsoAssistidoChat(msg) {
    return ShinobiActor._comTravaChat(msg, "desfazerUso", async () => {
      const f = msg?.flags?.["shinobi-no-sho"] ?? null;
      if (!f || f.tipo !== "uso-assistido" || f.transacao?.estado !== "aplicado") return null;
      const ator = ShinobiActor._atorPorReferencia(f.atorUuid, f.atorId);
      if (!ator || !ShinobiActor._gateBotaoChat(ator, "desfazer este uso")) return null;
      const claim = await ShinobiActor._reivindicarChatAtor(ator, msg, "desfazerUso", "aplicado");
      if (!claim) return null;
      const custo = f.custoPago ?? {};
      const delta = f.deltaRecursos ?? null;
      const update = {};
      if (delta) {
        // v3.12.0 — desfaz subtraindo o delta real aplicado.
        if (delta.chakra) update["system.recursos.chakra.value"] = Math.max(0, Math.min(
          ator.system.recursos.chakra.max ?? Infinity, (ator.system.recursos.chakra.value ?? 0) - delta.chakra));
        if (delta.vitalidade) update["system.recursos.vitalidade.value"] = Math.min(
          ator.system.recursos.vitalidade.max ?? Infinity, (ator.system.recursos.vitalidade.value ?? 0) - delta.vitalidade);
        if (delta.pk) update["system.recursosEspeciais.pk.value"] = Math.max(0, Math.min(
          ator.system.recursosEspeciais?.pk?.max ?? Infinity, (ator.system.recursosEspeciais?.pk?.value ?? 0) - delta.pk));
      } else {
        if (custo.chakra) update["system.recursos.chakra.value"] = Math.min(
          ator.system.recursos.chakra.max ?? Infinity, (ator.system.recursos.chakra.value ?? 0) + custo.chakra);
        if (custo.vitalidade) update["system.recursos.vitalidade.value"] = Math.min(
          ator.system.recursos.vitalidade.max ?? Infinity, (ator.system.recursos.vitalidade.value ?? 0) + custo.vitalidade);
        if (custo.pk) update["system.recursosEspeciais.pk.value"] = Math.min(
          ator.system.recursosEspeciais?.pk?.max ?? Infinity, (ator.system.recursosEspeciais?.pk?.value ?? 0) + custo.pk);
      }
      try {
        if (Object.keys(update).length) await ator.update(update);
        if (f.usoKuchiyoseDelta && typeof ator._gravarUsosKuchiyoseCena === "function")
          await ator._gravarUsosKuchiyoseCena(Math.max(0,
            ator.usosKuchiyoseCena() - f.usoKuchiyoseDelta));
      }
      catch (erro) { await ShinobiActor._liberarClaimChatAtor(ator, msg, "desfazerUso", "aplicado", claim); throw erro; }
      const payload = transicaoChat(f.transacao, "desfazer").payload;
      await ShinobiActor._concluirClaimChatAtor(ator, msg, "desfazerUso", "desfeito", claim);
      try { await msg.update({ "flags.shinobi-no-sho.transacao": payload,
        content: `${msg.content ?? ""}<p>Uso desfeito — ${f.deltaRecursos ? "delta revertido" : "custo devolvido"}.</p>` }); } catch { ui.notifications?.warn("Uso desfeito, mas o cartão não pôde ser atualizado; confira antes de clicar de novo."); }
      if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].transacao = payload;
      return { sucesso: true };
    });
  }

  /** Dif de Esquiva do personagem: 9 + precisão da defesa por Esquiva (v2.24.0 — mesma fonte de difDefesaContra; com Sharingan, LM, LB p. 181–183). */
  difEsquiva() { return 9 + this.precisaoDefesaEsquiva(); }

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
   * v2.20.0 — Paga um custo em Vitalidade DIRETO (sem passar pela
   * Absorção): custos não são dano — a Absorção da armadura só absorve
   * dano de ataque (LB p. 135–136). Usado pela Corpulência Akimichi
   * (LB p. 150–151: 2 Vit por 1 chakra). Retorna false sem alterar
   * nada se a Vitalidade não bastar (mesmo padrão de gastarChakra).
   */
  async pagarVitalidade(valor) {
    const atual = this.system.recursos.vitalidade.value ?? 0;
    if (atual < valor) return false;
    await this.update({ "system.recursos.vitalidade.value": atual - valor });
    return true;
  }

  /**
   * v2.20.0 — Debita um recurso especial previsto (ps, pk, senjutsu,
   * kujaku, jiongu), pelo `id`. Retorna false sem alterar nada se o
   * recurso não bastar (o chamador avisa). O HUD usa este método
   * para os custos em PK dos efeitos Kamijutsu (H1 p. 59–61) e para
   * os botões −/+ dos recursos extras. v2.26.2 — o Recurso Extra
   * genérico ("recursoExtra") foi removido; só restam os previstos.
   */
  async gastarRecursoEspecial(id, quantidade) {
    const atual = (this.system.recursosEspeciais?.[id]?.value ?? 0);
    if (atual < quantidade) return false;
    await this.update({ [`system.recursosEspeciais.${id}.value`]: atual - quantidade });
    return true;
  }

  /**
   * v2.20.0 — Ajusta um recurso especial em `delta` (botões −/+ do
   * HUD), travado entre 0 e o máximo. Não devolve nada além do novo
   * valor. v2.26.2 — só recursos previstos (o genérico foi removido).
   */
  async ajustarRecursoEspecial(id, delta) {
    const rec = this.system.recursosEspeciais?.[id];
    if (!rec) return null;
    const novo = Math.max(0, Math.min(rec.max ?? 0, (rec.value ?? 0) + delta));
    await this.update({ [`system.recursosEspeciais.${id}.value`]: novo });
    return novo;
  }

  /**
   * v2.20.0 — Tem a Corpulência (Akimichi, LB p. 150–151)? Mesma
   * convenção das ativações automáticas do sistema (ATIVACOES_
   * RESTRITAS, em: "cla", sinal: "Akimichi"): o clã Akimichi ativa.
   * O jogador opta por usar o pagamento em Vitalidade a cada técnica
   * (toggle no HUD) — nada é debitado sozinho.
   */
  temCorpulencia() {
    return this.ativacoesAutomaticas().restritas.some((a) => a.id === "corpulencia" && a.ativo);
  }

  /**
   * v2.24.0 — Tem a Resiliência (Akimichi, LB p. 151)? Mesma detecção
   * do `actor.mjs` (dureza derivada e −5 m no deslocamento): clã
   * Akimichi ou talento "Resiliência" na ficha. O −3 de precisão em
   * Esquiva, testes de Agilidade, Acrobacia e Furtividade (LB p. 151)
   * vive em precisaoAtributo/habilidadeEfetiva e na derivação das
   * perícias (actor.mjs) — e some sob o Modo Chou (LB p. 154).
   */
  temResiliencia() {
    const cla = (this.system?.identidade?.cla ?? "").trim().toLowerCase();
    return cla === "akimichi" || this.temTalentoId("resiliencia");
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
    // v1.9.0 — com Yin/Yang ligado (GAS p. 90–96), as ações sociais
    // são as 11 do Guia; sem ele, os testes da planilha (LB p. 53–55).
    if (this.opcaoAtiva("yinYang")) {
      const acao = acaoSocialYinYangPorId(id);
      if (acao) return this.rollTeste(this.valorAcaoSocialYinYang(id), label || acao.nome);
    }
    return this.rollTeste(this.testeSocial(id), label || id);
  }

  /** Acúmulos de Sangrando (flag do AE; efeito antigo sem flag = 1). */
  acumulosSangrando() {
    let total = 0;
    for (const e of this.effects?.values() ?? []) {
      if (!e.statuses?.has("sns-sangrando") || !condicaoVigente(e)) continue;
      total += Math.max(1, Number(e.flags?.["shinobi-no-sho"]?.condicao?.acumulos) || 1);
    }
    return total;
  }

  /** Soma acúmulos de Sangrando (crítico, especialização, HUD). */
  async aplicarSangrando(quantidade = 1) {
    const novo = Math.max(0, this.acumulosSangrando() + Math.max(0, Number(quantidade) || 0));
    return this._definirAcumulosSangrando(novo);
  }

  /** Reduz acúmulos (estabilizar/cura); 0 remove a condição. */
  async reduzirSangrando(quantidade = 1) {
    const novo = Math.max(0, this.acumulosSangrando() - Math.max(0, Number(quantidade) || 0));
    return this._definirAcumulosSangrando(novo);
  }

  /** v3.22.0 — Estabilizar (LB p. 259, 277–278): Vigor Dif 18
   * (reação, em si) ou Medicina Dif 16 (padrão, em si ou no alvo);
   * sucesso anula 1 nível de Sangrando. Morrendo sem Sangrando
   * restante vira Estável. Sem permissão no alvo, só rola/informa. */
  async estabilizar(via = "vigor", alvo = null) {
    const paciente = alvo ?? this;
    const plano = planoEstabilizar(via);
    const res = via === "medicina"
      ? await this.rollPericia("medicina", { dif: plano.dif,
          label: "Estabilizar (Medicina, ação padrão — LB p. 277–278)" })
      : await this.rollAtributo("vig", { dif: plano.dif,
          label: "Estabilizar (Vigor, reação — LB p. 277–278)" });
    if (!res.sucesso) return { ok: true, sucesso: false, dif: plano.dif };
    const restantes = await paciente.reduzirSangrando(plano.niveis);
    const vit = paciente.system.recursos.vitalidade.value ?? 0;
    let estavel = false;
    // v3.28.0 — imortal (Jashin, H2 p. 44–45) é imune a Morrendo:
    // sem Morrendo não vira Estável (o {} marcava Estável à toa).
    if (!restantes && estadoMorrendo(vit, { imortal: paciente.temTalentoId("imortalidade") || paciente.temAptidao("imortalidade") })?.id === "morrendo") {
      await paciente.aplicarCondicao("estavel");
      await paciente._desmarcarCondicao("morrendo");
      estavel = paciente._condicaoAtiva("estavel");
    }
    ui.notifications?.info(`Estabilizar: sucesso — Sangrando restante ×${restantes}${estavel ? "; Morrendo → Estável (LB p. 277–278)" : ""}.`);
    return { ok: true, sucesso: true, dif: plano.dif, restantes, estavel };
  }

  async _definirAcumulosSangrando(total) {
    const efeitos = [...(this.effects?.values() ?? [])].filter((e) => e.statuses?.has("sns-sangrando"));
    if (total <= 0) {
      for (const e of efeitos) { try { await e.delete(); } catch { /* sem permissão */ } }
      return 0;
    }
    const flag = { ...(efeitos[0]?.flags?.["shinobi-no-sho"]?.condicao ?? {}), id: "sangrando", acumulos: total };
    const dados = dadosCondicao("sangrando", {
      name: total > 1 ? `Sangrando ×${total}` : "Sangrando",
      flags: { "shinobi-no-sho": { condicao: flag } }
    });
    try {
      if (efeitos.length) {
        await efeitos[0].update(dados);
        for (const extra of efeitos.slice(1)) await extra.delete();
      } else {
        await this.createEmbeddedDocuments("ActiveEffect", [dados]);
      }
    } catch { /* sem permissão: mantém o que havia */ }
    return total;
  }

  /**
   * Sangrando: 2 de Vit no início de cada turno, por acúmulo
   * (LB p. 277). Sem argumento usa os acúmulos marcados; o tick do
   * início do turno chama daqui (processarInicioTurnoCombate).
   */
  async sofrerSangramento(acumulos = null) {
    const n = acumulos === null ? this.acumulosSangrando() : Math.max(0, Number(acumulos) || 0);
    if (!n) return { valor: this.system.recursos.vitalidade.value ?? 0, faixa: faixaDeVitalidade(this.system.recursos.vitalidade.value ?? 0), absorvido: 0, acumulos: 0 };
    const res = await this.sofrerDano(2 * n);
    return { ...res, acumulos: n };
  }

  /** v2.60.0 — AE antigo de condição ganha ícone/showIcon (e Sangrando, acúmulos). */
  async migrarCondicoesToken() {
    let mudados = 0;
    for (const e of [...(this.effects?.values() ?? [])]) {
      const status = [...(e.statuses ?? [])].find((s) => String(s).startsWith("sns-"));
      const condicao = status ? condicaoPorId(String(status).slice(4)) : null;
      if (!condicao) continue;
      const dados = dadosCondicao(condicao.id);
      const update = {};
      if (e.img !== dados.img) update.img = dados.img;
      if (e.showIcon !== dados.showIcon) update.showIcon = dados.showIcon;
      if (condicao.id === "sangrando" && !e.flags?.["shinobi-no-sho"]?.condicao?.acumulos) {
        update["flags.shinobi-no-sho.condicao"] = { ...(e.flags?.["shinobi-no-sho"]?.condicao ?? {}), id: "sangrando", acumulos: 1 };
      }
      if (Object.keys(update).length) { await e.update(update); mudados++; }
    }
    return mudados;
  }

  /** Dano direto na Vitalidade (ex.: modos Jinchuuriki, Hachimon). */
  async gastarVitalidade(valor) {
    return this.sofrerDano(valor);
  }

  /* --- v1.1.0 — Aptidões de Combate (LB p. 56–83; GAS p. 23–30) --- */

  /** Itens de aptidão (tipo `talento`) do personagem. */
  aptidoes() { return [...(this.items ?? [])].filter((i) => i.type === "talento"); }

  /**
   * Aptidões de combate do personagem, enriquecidas com o catálogo.
   * Casa por `aptidaoId` ou pelo nome (p/ itens criados à mão).
   * @returns {{item, detalhe}[]}
   */
  aptidoesCombate() {
    return this.aptidoes().map((item) => {
      const detalhe = detalheAptidaoItem(item);
      return detalhe ? { item, detalhe } : null;
    }).filter(Boolean);
  }

  /** Tem a aptidão `id`? v2.46.0 — só identidade (nome só legado sem id). */
  temAptidao(id) {
    return temAptidaoId(this.aptidoes(), id);
  }

  /**
   * v2.46.0 — Migração de identidade: item talento antigo/criado à mão
   * sem aptidaoId ganha o id pelo nome, uma vez (posse/escolha intactas).
   * Nome desconhecido fica sem id (aptidão livre do mestre). Só grava
   * o que falta; rodar de novo não muda nada.
   */
  async migrarIdentidadeAptidoes() {
    const updates = [];
    for (const item of this.aptidoes()) {
      if (!item.id) continue;
      const update = { _id: item.id };
      const id = idAptidaoParaMigracao(item);
      if (id) update["system.aptidaoId"] = id;
      // v2.47.0 — escolha legada que casa vira estruturada uma vez;
      // texto antigo em categoria fica preservado.
      const escolha = escolhaParaMigracao(id
        ? { ...item, system: { ...item.system, aptidaoId: id } } : item);
      if (escolha) update["system.escolha"] = escolha;
      if (Object.keys(update).length > 1) updates.push(update);
    }
    if (updates.length && typeof this.updateEmbeddedDocuments === "function") {
      await this.updateEmbeddedDocuments("Item", updates);
    }
    return updates.map((u) => u["system.aptidaoId"] ?? u["system.escolha"]?.valor ?? "");
  }

  /* --- v2.18.0 — Modos (aptidões/poderes ativáveis com benefícios temporários) --- */

  /** Modos ativos do ator (flags "shinobi-no-sho".modos). */
  modosAtivos() { return lerModos(this); }
  modoAtivo(id) { return !!lerModos(this)[id]; }

  /** v2.21.0 — Posição atual no combate (para a duração do +3 de Esquiva do Combate Defensivo, LB p. 58–60). */
  _registroCombateAtual() {
    try {
      const c = globalThis.game?.combat;
      if (!c) return { rodada: null, turno: null };
      return { rodada: c.round ?? null, turno: c.turn ?? null };
    } catch { return { rodada: null, turno: null }; }
  }

  /** v2.21.0 — O +3 de Esquiva do Combate Defensivo ainda vale? (LB p. 58–60: até o início do próximo turno.) */
  _esquivaCombateDefensivoAtiva() {
    try {
      const registro = lerModos(this).esquivaCombateDefensivo ?? null;
      if (!registro) return false;
      const c = globalThis.game?.combat;
      const combate = c ? { rodada: c.round ?? 0, turno: c.turn ?? 0, indiceAtor: (c.turns ?? []).findIndex((t) => t?.actor?.id === this.id) } : null;
      return esquivaCombateDefensivoValida(registro, combate);
    } catch { return false; }
  }

  /** Grava as flags de modos (com fallback para o stub de teste). */
  async _gravarModos(modos) {
    try {
      if (typeof this.setFlag === "function") await this.setFlag("shinobi-no-sho", "modos", modos);
      else this.flags = { ...(this.flags ?? {}), "shinobi-no-sho": { ...(this.flags?.["shinobi-no-sho"] ?? {}), modos } };
    } catch { /* o stub de teste não tem setFlag — o fallback acima já gravou */ }
    return modos;
  }

  /** Nível do hijutsu pelo id (0 sem o hijutsu). */
  nivelHijutsu(id) {
    const item = this.hijutsus().find((i) => idHijutsuItem(i) === id); // v3.46.0: id manda
    return item?.system?.nivel ?? 0;
  }
  /** Nível do poder Hachimon Tonkou (0 sem o hijutsu). */
  nivelHachimon() { return this.nivelHijutsu("hachimon"); }
  /** Nível do poder Senjutsu (0 sem o hijutsu). */
  nivelSenjutsu() {
    // GAS p. 16-20: linha de aptidões por nível; container antigo é legado (cap 3).
    const porItem = [3, 2, 1].find((n) => this.temAptidao?.(`senjutsuNivel${n}`)) ?? 0;
    return Math.max(porItem, Math.min(3, this.nivelHijutsu("senjutsu") || 0));
  }

  /** Bônus do portão Hachimon aberto (null sem modo ativo). */
  bonusHachimon() {
    const h = lerModos(this).hachimon;
    if (!h) return null;
    return portaoHachimon(h.nivel, h.nivelPoder ?? this.nivelHachimon());
  }

  /**
   * ESQ efetiva BRUTA para a defesa (sem Reflexos, postura ou
   * Combate Defensivo): com o Sharingan ativo, a Esquiva Perceptiva
   * usa LM no lugar de ESQ (LB p. 181–183). Mantida só como fallback
   * para atores de outros sistemas (ver _difAlvoMirado) — o cálculo
   * real da defesa do Shinobi é precisaoDefesaEsquiva() (v2.24.0).
   */
  esquivaEfetiva() { return this.modoAtivo("sharingan") ? this.habilidade("lm") : this.habilidade("esq"); }

  /** O alvo não pode ser flanqueado: Byakugan ativo (LB p. 156–157) ou Sharingan ativo com Sandan (LB p. 182, Foco Aprimorado). */
  naoPodeSerFlanqueado() {
    return this.modoAtivo("byakugan") || (this.modoAtivo("sharingan") && this.temTalentoId("sandanSharingan"));
  }

  /** Nível de uma aptidão do catálogo (0 sem ela) — ex.: Tiro Preciso Nv 2 (GAS p. 23–30). */
  nivelAptidao(id) {
    return nivelEfetivoAptidao(this.aptidoes(), id);
  }

  /* --- v2.18.0 — Condições direcionadas (CONDICOES_DIRECIONADAS, config.mjs) --- */

  /**
   * Aplica uma condição no ator, guardando origem/beneficiário nas
   * flags do ActiveEffect (flags["shinobi-no-sho"].condicao). Para
   * condições direcionadas, a mesma condição de ORIGENS diferentes
   * vira efeitos separados (um por jogador) — ex.: Fintado por
   * Sasuke e Fintado por Naruto são dois efeitos, não um estado
   * global. Mesma origem + mesma condição = atualiza o efeito
   * existente. Condições gerais não guardam origem (só o status).
   * @param {string} id id da condição (CONDICOES)
   * @param {{origem?:{actorId?:string,nome?:string}, origens?:Array, beneficiario?:{actorId?:string,nome?:string}, nota?:string}} opts
   * @returns {Promise<object|null>} o efeito criado/atualizado, ou null (sem permissão para criar no ator).
   */
  async aplicarCondicao(id, opts = {}) {
    // v3.14.0 — Fatigado repetido evolui p/ Exausto (LB p. 276–278,
    // cadeia de gravidade no estudo de condições): aplicar Fatigado
    // em quem já está Fatigado (vigente) marca Exausto no lugar.
    // Renovação de duração é opts.renovar (não evolui). Além disso,
    // nada inventado: Exausto+Fatigado⇒Inconsciente fica TODO.
    if (id === "fatigado" && !opts.renovar && this._condicaoAtiva("fatigado")
      && !this._condicaoAtiva("exausto")) {
      return this.aplicarCondicao("exausto", { ...opts, nota: [opts.nota, "Fatigado repetido evolui para Exausto (LB p. 276–278)."].filter(Boolean).join(" ") });
    }
    const condicao = condicaoDirecionada(id);
    const dirigida = !!condicao;
    const statusId = `sns-${id}`;
    const efeitos = [...(this.effects?.values() ?? [])].filter((e) => e.statuses?.has(statusId));
    // v3.14.0 — origem/beneficiário/alvo com UUID (condições novas);
    // legado só com actorId continua lido (fintadoPara casa os dois).
    const ref = (r) => r ? { actorId: r.actorId ?? r.id ?? null, uuid: r.uuid ?? null, nome: r.nome ?? r.name ?? "" } : null;
    const origem = ref(opts.origem);
    const origens = (opts.origens ?? (origem ? [origem] : [])).map(ref);
    const beneficiario = ref(opts.beneficiario);
    const flag = {
      id,
      origem,
      origens,
      beneficiario,
      alvo: { actorId: this.id ?? null, uuid: this.uuid ?? null, nome: this.name ?? "" },
      ...(opts.nivel > 0 ? { nivel: Math.min(3, Math.floor(opts.nivel)) } : {}),
      ...(opts.genjutsu ? { genjutsu: vinculoGenjutsu(opts.genjutsu) } : {}),
      ...(opts.sufocamento ? { sufocamento: { dif: opts.sufocamento.dif ?? null,
        danoFixo: opts.sufocamento.danoFixo ?? null } } : {}),
      nota: opts.nota ?? ""
    };
    // v3.14.0 — duração ancorada na vítima (LB p. 253) quando turnos
    // são informados; Fintado expira no fim do próximo turno de quem
    // fintou (LB p. 263), com ou sem turnos informados.
    const combate = globalThis.game?.combat ?? null;
    const expiracao = id === "fintado" && origem?.actorId
      ? expiracaoFintado({ combate, origemActorId: origem.actorId }) : null;
    const dados = (extra = {}) => dadosCondicao(id, {
      turnos: opts.turnos, ancoraActorId: this.id ?? null, expiracao,
      ...(origem?.uuid ? { origin: origem.uuid } : {}),
      flags: { "shinobi-no-sho": { condicao: flag } }, ...extra
    });
    const mesmo = dirigida && (origem?.uuid || origem?.actorId)
      ? efeitos.find((e) => {
          const o = e.flags?.["shinobi-no-sho"]?.condicao?.origem;
          return (origem.uuid && o?.uuid === origem.uuid)
            || (origem.actorId && (o?.actorId ?? null) === origem.actorId);
        })
      : null;
    try {
      if (mesmo) {
        await mesmo.update({ "flags.shinobi-no-sho.condicao": flag, ...(opts.turnos > 0 || expiracao ? dados() : {}) });
        return mesmo;
      }
      if (!dirigida && id === "sangrando") { await this.aplicarSangrando(opts.acumulos ?? 1); return efeitos[0] ?? null; }
      if (!dirigida && efeitos.length) {
        if (opts.turnos > 0 || opts.nivel > 0) await efeitos[0].update(dados());
        return efeitos[0];
      }
      const criados = await this.createEmbeddedDocuments("ActiveEffect", [dados()]);
      return criados?.[0] ?? null;
    } catch {
      return null;
    }
  }

  /**
   * v3.14.0 — Consome o Fintado deste ator (vítima) quando o
   * beneficiário ataca contra ele (LB p. 263: −2 só no próximo
   * ataque). Sem permissão p/ apagar, a expiração ancorada continua
   * valendo na leitura. Devolve quantos efeitos consumiu.
   */
  async consumirFintadoContra(atacante, tipo = "cc") {
    const alvo = this.fintadoPara(atacante, tipo);
    if (!alvo?.effectId) return 0;
    const efeito = [...(this.effects?.values() ?? [])].find((e) => e.id === alvo.effectId);
    if (!efeito) return 0;
    try { await efeito.delete(); return 1; } catch { return 0; }
  }

  /**
   * v3.14.0 — Apaga condições cuja expiração ancorada já passou
   * (Fintado no fim do próximo turno de quem fintou; duração da
   * vítima, LB p. 253). Sem aviso/lembrete: só limpa. A leitura
   * (condicaoVigente) já ignora o expirado mesmo sem apagar.
   */
  async expirarCondicoesAncoradas(combate = globalThis.game?.combat ?? null) {
    let removidas = 0;
    for (const e of [...(this.effects?.values() ?? [])]) {
      const expira = e.flags?.["shinobi-no-sho"]?.condicao?.expiraNoFimDoTurno;
      if (!expiracaoAncoradaPassou(expira, combate)) continue;
      try { await e.delete(); removidas++; } catch { /* sem permissão */ }
    }
    return removidas;
  }

  /** v3.14.0 — Statuses de condição vigentes + nível do Debilitado. */
  _statusesCondicoesVigentes() {
    const statuses = [];
    let nivelDebilitado = 1;
    for (const e of this.effects?.values() ?? []) {
      if (!condicaoVigente(e)) continue;
      for (const st of e.statuses ?? []) statuses.push(st);
      if (e.statuses?.has("sns-debilitado")) {
        const nivel = Number(e.flags?.["shinobi-no-sho"]?.condicao?.nivel);
        if (nivel > nivelDebilitado) nivelDebilitado = nivel;
      }
    }
    return { statuses, nivelDebilitado };
  }

  /**
   * v3.14.0 — Modificador de condição p/ ataque/teste: valores p/
   * entrar no teto de quem chama + nota única. No teste genérico o
   * teto (−3, −2 com Instinto de Batalha Nv 2) é aplicado aqui,
   * igual à defesa; no ataque, `valores` entra no teto do preparo.
   */
  _modificadorAtaqueTesteCondicoes(escopo) {
    const { statuses, nivelDebilitado } = this._statusesCondicoesVigentes();
    const itens = penalidadesCondicaoAtaqueTeste(statuses, escopo, { nivelDebilitado });
    const valores = itens.map((i) => i.valor).filter((v) => v);
    const teto = this.nivelInstintoBatalha() >= 2 ? -2 : -3;
    const valor = limitarPenalidade(valores, teto);
    const soma = valores.reduce((t, v) => t + Math.min(0, v), 0);
    const nota = itens.map((i) => i.nota).join("; ")
      + (soma < valor ? `; penalidades limitadas a −${Math.abs(teto)} no mesmo teste (LB p. 276)` : "");
    return { valor, valores, nota };
  }

  /**
   * Remove uma condição do ator. Sem origemId, remove TODOS os
   * efeitos daquela condição; com origemId, remove só os efeitos
   * daquela origem (ex.: o Fintado de um jogador específico).
   */
  async removerCondicao(id, { origemId = null } = {}) {
    const statusId = `sns-${id}`;
    const efeitos = [...(this.effects?.values() ?? [])].filter((e) => e.statuses?.has(statusId));
    const alvos = origemId
      ? efeitos.filter((e) => (e.flags?.["shinobi-no-sho"]?.condicao?.origem?.actorId ?? null) === origemId)
      : efeitos;
    for (const e of alvos) {
      try { await e.delete(); } catch { /* sem permissão */ }
    }
    return alvos.length;
  }

  /** Condições direcionadas do ator, com origem/beneficiário (para HUD e ficha). */
  condicoesDirecionadas() {
    const lista = [];
    for (const e of this.effects?.values() ?? []) {
      if (!condicaoVigente(e)) continue;
      const flag = e.flags?.["shinobi-no-sho"]?.condicao;
      if (!flag) continue;
      const entrada = condicaoDirecionada(flag.id);
      if (!entrada) continue;
      lista.push({ id: flag.id, nome: entrada.nome, fonte: entrada.fonte, origem: flag.origem ?? null, origens: flag.origens ?? [], beneficiario: flag.beneficiario ?? null, alvo: flag.alvo ?? null, nota: flag.nota ?? "", effectId: e.id ?? null, duracao: entrada.duracao });
    }
    return lista;
  }


  /** v3.16.0 — Destinatários sussurrados: mestres + donos dos atores
   * dados (secrecy menor revelação: vínculo de genjutsu só mestre +
   * conjurador; vítima só após notar). Sem game.users: lista vazia. */
  static _whisperPara(atores = []) {
    const users = [...(globalThis.game?.users?.values?.() ?? globalThis.game?.users ?? [])];
    return users.filter((u) => u.isGM || atores.some((a) =>
      a && typeof a.testUserPermission === "function" && a.testUserPermission(u, "OWNER")))
      .map((u) => u.id);
  }

  /** Vínculos "sob genjutsu" vigentes deste ator (na condição). */
  vinculosGenjutsu() {
    const lista = [];
    for (const e of this.effects?.values() ?? []) {
      if (!condicaoVigente(e)) continue;
      const flag = e.flags?.["shinobi-no-sho"]?.condicao;
      if (flag?.genjutsu) lista.push({ effectId: e.id ?? null, condicaoId: flag.id,
        vinculo: flag.genjutsu, efeito: e });
    }
    return lista;
  }

  /**
   * v3.16.0 — Aplica genjutsu sobre condição direcionada guardando o
   * vínculo (origem/custo/Dif/tentativas) e oferece Notar/Kai em card
   * sussurrado (mestre + conjurador; a vítima não vê até notar).
   * Avaliar Genjutsu geral continua fora (decisão vigente).
   */
  async aplicarGenjutsu(condicaoId, { conjurador = null, fonte = "magen",
    tipo = "", custo = 0, dif = null, ilusaoProfunda = false,
    turnos = null, nota = "" } = {}) {
    const vinculo = vinculoGenjutsu({ origem: conjurador, fonte, tipo, custo, dif, ilusaoProfunda });
    const efeito = await this.aplicarCondicao(condicaoId,
      { origem: conjurador, turnos, nota, genjutsu: vinculo });
    if (!efeito) return { ok: false, motivo: "Sem permissão para aplicar a condição na vítima." };
    const whisper = ShinobiActor._whisperPara([conjurador]);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: conjurador ?? this }),
      flavor: "Genjutsu (sussurrado)",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> sob genjutsu (${escaparHtmlChat(fonte)}${tipo ? `/${escaparHtmlChat(tipo)}` : ""}, custo ${vinculo.custo}, Dif ${vinculo.dif ?? "—"}). Notar do 2º turno, 1× antes de agir (LB p. 235; Fascinar p. 80) — o sistema não conta turnos/ações.</p><p><button type="button" data-sns-notar-genjutsu data-vitima-id="${this.id}" data-effect-id="${efeito.id ?? ""}">Notar Genjutsu (Dif ${difNotarGenjutsu(vinculo) ?? "—"})</button> <button type="button" data-sns-kai-genjutsu data-vitima-id="${this.id}" data-effect-id="${efeito.id ?? ""}">Kai em outro (custo ${vinculo.custo})</button></p>`,
      flags: { "shinobi-no-sho": { tipo: "genjutsu", vitimaId: this.id,
        effectId: efeito.id ?? null, vinculo } },
      ...(whisper.length ? { whisper } : { messageMode: "gm" })
    });
    return { ok: true, efeito, vinculo };
  }

  /** Atualiza o vínculo guardado no efeito (tentativas/notou). */
  async _atualizarVinculoGenjutsu(efeito, vinculo) {
    const flag = { ...(efeito.flags?.["shinobi-no-sho"]?.condicao ?? {}), genjutsu: vinculo };
    try { await efeito.update({ "flags.shinobi-no-sho.condicao": flag }); } catch { /* sem permissão */ }
    if (efeito.flags?.["shinobi-no-sho"]) efeito.flags["shinobi-no-sho"].condicao = flag;
  }

  /**
   * v3.16.0 — Notar Genjutsu oferecido (LB p. 235): Inteligência Dif
   * resistência −1 −1/tentativa; tentativa conta mesmo falhando.
   * Sucesso: Magen = sabe e pode Kai (card sussurrado também à
   * vítima); Fascinar = livre na hora (LB p. 80). Rolagem sussurrada
   * (mestre+conjurador, +vítima só no sucesso) p/ não revelar.
   */
  async notarGenjutsu(effectId = null) {
    const alvo = this.vinculosGenjutsu().find((v) => !effectId || v.effectId === effectId)
      ?? this.vinculosGenjutsu()[0];
    if (!alvo) { ui.notifications?.warn("Sem vínculo de genjutsu guardado neste ator."); return null; }
    const { vinculo, efeito } = alvo;
    const dif = difNotarGenjutsu(vinculo);
    const precisao = this.precisaoAtributo("int")
      + this._modificadorAtaqueTesteCondicoes("teste").valor;
    const res = await this.rollTeste(precisao, "Notar Genjutsu (Inteligência)", dif,
      { semMensagem: true });
    const novo = { ...vinculo, tentativasNotar: (vinculo.tentativasNotar ?? 0) + 1,
      notou: vinculo.notou || res.sucesso };
    await this._atualizarVinculoGenjutsu(efeito, novo);
    const conjurador = vinculo.origem
      ? ShinobiActor._atorPorReferencia(vinculo.origem.uuid, vinculo.origem.actorId) : null;
    const libertou = res.sucesso && vinculo.fonte === "fascinar";
    if (libertou) { try { await efeito.delete(); } catch { /* mesa remove */ } }
    const whisper = ShinobiActor._whisperPara(
      res.sucesso ? [conjurador, this] : [conjurador]);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Notar Genjutsu (sussurrado)",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> Notar Genjutsu: ${res.roll.total} contra Dif ${dif ?? "—"} — <strong>${res.sucesso ? "sucesso" : "fracasso"}</strong> (tentativa ${novo.tentativasNotar}; próxima Dif ${difNotarGenjutsu(novo) ?? "—"}).</p>${libertou ? "<p>Fascinar: sucesso liberta (LB p. 80) — condição removida.</p>" : res.sucesso ? `<p>Você sabe que está sob genjutsu e pode tentar libertar-se (LB p. 235).</p><p><button type="button" data-sns-kai-genjutsu data-em-si="1" data-vitima-id="${this.id}" data-effect-id="${efeito.id ?? ""}">Kai em si (sem teste nem custo)</button></p>` : ""}`,
      flags: { "shinobi-no-sho": { tipo: "genjutsu-notar", vitimaId: this.id,
        effectId: efeito.id ?? null, sucesso: res.sucesso, dif, total: res.roll.total } },
      ...(whisper.length ? { whisper } : { messageMode: "gm" })
    });
    return { sucesso: res.sucesso, dif, total: res.roll.total, vinculo: novo, libertou };
  }

  /**
   * v3.16.0 — Kai sobre o vínculo (LB p. 124). Em si (this = vítima):
   * sem teste/custo, exige já-notou. Em outro (this = quem usa,
   * vitima = alvo): teste Espírito/Inteligência (opts.atributo,
   * padrão o maior) contra a Dif guardada e custo = custo do
   * genjutsu, pago ao tentar; sucesso remove a condição da vítima
   * (sem permissão, card informa p/ mesa remover).
   */
  async rollKai(vitima = null, { atributo = null, effectId = null } = {}) {
    const alvoAtor = vitima ?? this;
    const emSi = alvoAtor === this || alvoAtor.id === this.id;
    const alvo = alvoAtor.vinculosGenjutsu().find((v) => !effectId || v.effectId === effectId)
      ?? alvoAtor.vinculosGenjutsu()[0];
    if (!alvo) { ui.notifications?.warn("Kai: sem vínculo de genjutsu guardado no alvo."); return null; }
    const plano = planoKaiGenjutsu(alvo.vinculo, { emSi });
    if (!plano.ok) { ui.notifications?.warn(`Kai: ${plano.motivo}`); return { ok: false, motivo: plano.motivo }; }
    let sucesso = true, total = null;
    if (plano.custo > 0) {
      if (!this.podeGastarChakra(plano.custo)) {
        ui.notifications?.warn(`Kai: chakra insuficiente (${plano.custo}, custo do genjutsu — LB p. 124).`);
        return { ok: false, motivo: "Chakra insuficiente." };
      }
      await this.gastarChakra(plano.custo);
    }
    if (plano.teste) {
      const atr = atributo ?? (this.precisaoAtributo("esp") >= this.precisaoAtributo("int") ? "esp" : "int");
      const precisao = this.precisaoAtributo(atr)
        + this._modificadorAtaqueTesteCondicoes("teste").valor
        + (this.temAptidao("kaiPerfeito") && atr === "esp" ? 2 : 0);
      const res = await this.rollTeste(precisao,
        `Kai (${atr === "esp" ? "Espírito" : "Inteligência"}${this.temAptidao("kaiPerfeito") && atr === "esp" ? ", Kai Perfeito +2" : ""})`,
        plano.dif, { semMensagem: true });
      sucesso = res.sucesso; total = res.roll.total;
    }
    let removida = false;
    if (sucesso) {
      try { await alvo.efeito.delete(); removida = true; } catch { removida = false; }
    }
    const conjurador = alvo.vinculo.origem
      ? ShinobiActor._atorPorReferencia(alvo.vinculo.origem.uuid, alvo.vinculo.origem.actorId) : null;
    const whisper = ShinobiActor._whisperPara([conjurador, alvoAtor, this]);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Kai (sussurrado)",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> Kai ${emSi ? "em si" : `em ${escaparHtmlChat(alvoAtor.name)}`} (LB p. 124)${plano.teste ? `: ${total} contra Dif ${plano.dif ?? "—"}` : ", sem teste"}${plano.custo ? `, custo ${plano.custo} de chakra` : ", sem custo"} — <strong>${sucesso ? "libertou" : "não libertou"}</strong>.${sucesso && !removida ? " Sem permissão para remover a condição da vítima — a mesa remove." : ""}</p>`,
      flags: { "shinobi-no-sho": { tipo: "genjutsu-kai", vitimaId: alvoAtor.id,
        atorId: this.id, sucesso, custo: plano.custo, dif: plano.dif, total } },
      ...(whisper.length ? { whisper } : { messageMode: "gm" })
    });
    return { ok: true, sucesso, custo: plano.custo, dif: plano.dif, total, removida };
  }

  /** Ryos total derivado (mãos + guardados). */
  ryosTotalDerivado() {
    return ryosTotal({ ryos: this.system.ryos, ryosGuardados: this.system.ryosGuardados });
  }

  /** Card de economia com desfazer por delta (flags guardam o delta). */
  async _cardEconomia({ flavor, content, delta }) {
    return ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor,
      content: `${content}<p><button type="button" data-sns-desfazer-economia>Desfazer</button></p>`,
      flags: { "shinobi-no-sho": { tipo: "economia", atorId: this.id,
        atorUuid: this.uuid ?? "", estado: "aplicado", delta } },
      messageMode: "public"
    });
  }

  /**
   * v3.16.0 — Compra assistida (LB p. 126): item já na ficha (arrastado
   * do compêndio) ou dados de item; preço do item, debita do total
   * derivado (mãos→guardados), marca origem "comprado", card +
   * desfazer por delta. Sem saldo: não debita nem entra quantidade.
   */
  async comprarItem(itemOuDados, { quantidade = 1 } = {}) {
    const qtd = Math.max(1, Math.floor(Number(quantidade) || 1));
    const item = itemOuDados?.id && typeof itemOuDados?.update === "function"
      ? itemOuDados : null;
    const servico = !item && !!itemOuDados?.servico;
    const precoUnit = Math.max(0, Math.floor(Number(
      item?.system?.preco ?? itemOuDados?.system?.preco ?? itemOuDados?.preco) || 0));
    const plano = planoCompra(
      { ryos: this.system.ryos, ryosGuardados: this.system.ryosGuardados }, precoUnit * qtd);
    if (!plano.ok) { ui.notifications?.warn(plano.motivo); return { ok: false, motivo: plano.motivo }; }
    const nome = item?.name ?? itemOuDados?.name ?? "item";
    await this.update({ "system.ryos": (this.system.ryos ?? 0) - plano.debitoRyos,
      "system.ryosGuardados": (this.system.ryosGuardados ?? 0) - plano.debitoGuardados });
    let itemId = item?.id ?? null, qtdAntes = item?.system?.quantidade ?? null;
    try {
      if (item) await item.update({ "system.quantidade": (item.system.quantidade ?? 0) + qtd,
        "system.origemAquisicao": "comprado" });
      else if (servico) { itemId = null; qtdAntes = 0; }
      else {
        const criados = await this.createEmbeddedDocuments("Item",
          [{ ...itemOuDados, system: { ...(itemOuDados.system ?? {}),
            quantidade: qtd, origemAquisicao: "comprado" } }]);
        itemId = criados?.[0]?.id ?? null; qtdAntes = 0;
      }
    } catch (erro) {
      await this.update({ "system.ryos": (this.system.ryos ?? 0) + plano.debitoRyos,
        "system.ryosGuardados": (this.system.ryosGuardados ?? 0) + plano.debitoGuardados });
      throw erro;
    }
    const delta = { atores: [{ atorId: this.id, atorUuid: this.uuid ?? "",
      ryos: -plano.debitoRyos, ryosGuardados: -plano.debitoGuardados }],
      item: { atorId: this.id, itemId, quantidade: qtd } };
    await this._cardEconomia({ flavor: "Compra", delta,
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> ${servico ? "paga" : "compra"} ${qtd}× <strong>${escaparHtmlChat(nome)}</strong> por ${plano.preco} Ryos (${servico ? "LB p. 140" : "LB p. 126"}). Total restante: ${this.ryosTotalDerivado()} Ryos.</p>` });
    return { ok: true, preco: plano.preco, itemId, quantidade: qtd };
  }

  /**
   * v3.16.0 — Venda assistida (LB p. 126): metade do preço do item,
   * credita em mãos, sai a quantidade. Item fornecido pela vila
   * (origemAquisicao "vila", LB p. 126): AVISA, não bloqueia.
   */
  async venderItem(item, { quantidade = 1 } = {}) {
    if (!item?.system) return { ok: false, motivo: "Item não encontrado." };
    const qtd = Math.min(Math.max(1, Math.floor(Number(quantidade) || 1)),
      Math.max(0, item.system.quantidade ?? 0));
    if (qtd <= 0) { ui.notifications?.warn(`Sem quantidade de ${item.name} para vender.`); return { ok: false, motivo: "Sem quantidade." }; }
    const valor = valorVendaTotal(item.system.preco ?? 0, qtd);
    const daVila = (item.system.origemAquisicao ?? "") === "vila";
    await item.update({ "system.quantidade": (item.system.quantidade ?? 0) - qtd });
    await this.update({ "system.ryos": (this.system.ryos ?? 0) + valor });
    const delta = { atores: [{ atorId: this.id, atorUuid: this.uuid ?? "",
      ryos: valor, ryosGuardados: 0 }],
      item: { atorId: this.id, itemId: item.id, quantidade: -qtd } };
    await this._cardEconomia({ flavor: "Venda", delta,
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> vende ${qtd}× <strong>${escaparHtmlChat(item.name)}</strong> por ${valor} Ryos (metade do preço — LB p. 126).${daVila ? " <strong>Aviso:</strong> item fornecido pela vila para a missão (LB p. 126) — venda registrada, a mesa decide a consequência." : ""} Total: ${this.ryosTotalDerivado()} Ryos.</p>` });
    if (daVila) ui.notifications?.warn(`${item.name} é item da vila (LB p. 126) — venda feita, sem bloqueio.`);
    return { ok: true, valor, quantidade: qtd, daVila };
  }

  /**
   * v3.16.0 — Recompensa de missão D–S (LB p. 286–287): calculadora
   * credita os participantes ESCOLHIDOS (valor + bônus/membro a
   * menos que 4), card + desfazer por delta em todos. Sem loja/Bingo.
   */
  async creditarRecompensaMissao(rank, participantes = []) {
    const lista = (participantes ?? []).filter(Boolean);
    const calc = recompensaMissao(rank, Math.max(1, lista.length));
    if (!calc) return { ok: false, motivo: `Rank de missão inválido: ${rank}.` };
    if (!lista.length) return { ok: false, motivo: "Escolha ao menos um participante." };
    const delta = { atores: [] };
    for (const ator of lista) {
      await ator.update({ "system.ryos": (ator.system.ryos ?? 0) + calc.porShinobi });
      delta.atores.push({ atorId: ator.id, atorUuid: ator.uuid ?? "",
        ryos: calc.porShinobi, ryosGuardados: 0 });
    }
    await this._cardEconomia({ flavor: `Recompensa de missão ${calc.rank}`, delta,
      content: `<p>Missão rank <strong>${calc.rank}</strong> (${calc.fonte}): ${calc.valor} Ryos por shinobi${calc.membrosAMenos ? ` + ${calc.bonusPorMembro}×${calc.membrosAMenos} por membro a menos que 4` : ""} = <strong>${calc.porShinobi} Ryos</strong> para ${lista.map((a) => escaparHtmlChat(a.name)).join(", ")}.</p>` });
    return { ok: true, ...calc };
  }

  /** Desfaz economia por delta registrado, uma vez (claim no ator). */
  static async desfazerEconomiaChat(msg) {
    return ShinobiActor._comTravaChat(msg, "desfazerEconomia", async () => {
      const f = msg?.flags?.["shinobi-no-sho"] ?? null;
      if (!f || f.tipo !== "economia" || f.estado !== "aplicado") return null;
      const dono = ShinobiActor._atorPorReferencia(f.atorUuid, f.atorId);
      if (!dono || !ShinobiActor._gateBotaoChat(dono, "desfazer esta transação")) return null;
      const claim = await ShinobiActor._reivindicarChatAtor(dono, msg, "desfazerEconomia", "aplicado");
      if (!claim) return null;
      try {
        for (const d of f.delta?.atores ?? []) {
          const ator = ShinobiActor._atorPorReferencia(d.atorUuid, d.atorId);
          if (!ator) continue;
          await ator.update({
            "system.ryos": Math.max(0, (ator.system.ryos ?? 0) - (d.ryos ?? 0)),
            "system.ryosGuardados": Math.max(0, (ator.system.ryosGuardados ?? 0) - (d.ryosGuardados ?? 0)) });
        }
        const di = f.delta?.item;
        if (di?.itemId) {
          const ator = ShinobiActor._atorPorReferencia(null, di.atorId) ?? dono;
          const item = [...(ator.items?.values?.() ?? ator.items ?? [])]
            .find((i) => i.id === di.itemId);
          if (item) await item.update({ "system.quantidade":
            Math.max(0, (item.system.quantidade ?? 0) - (di.quantidade ?? 0)) });
        }
      } catch (erro) {
        await ShinobiActor._liberarClaimChatAtor(dono, msg, "desfazerEconomia", "aplicado", claim);
        throw erro;
      }
      await ShinobiActor._concluirClaimChatAtor(dono, msg, "desfazerEconomia", "desfeito", claim);
      try { await msg.update({ "flags.shinobi-no-sho.estado": "desfeito",
        content: `${msg.content ?? ""}<p>Transação desfeita — delta revertido.</p>` }); } catch { /* cartão */ }
      if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].estado = "desfeito";
      return { sucesso: true };
    });
  }

  /**
   * v3.16.0 — Dispensa/retorno da invocação SEM token (ficha fica):
   * marca retornada nesta cena, card com desfazer da marca. Ação/
   * custo de dispensar e devolução de uso/chakra: não consta
   * (LB p. 225: cancelada por qualquer motivo, não invoca outra no
   * lugar na mesma cena) — nada é devolvido.
   */
  async dispensarInvocacao({ motivo = "dispensada" } = {}) {
    if (this.type !== "invocacao") return { ok: false, motivo: "Só ator invocação pode ser dispensado assim." };
    await this._setFlagAptidao("retornadaCena", true);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Invocação retorna",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> ${motivo === "vit0" ? "retorna com Vitalidade 0 (instinto de sobrevivência — LB p. 225)" : "é dispensada e retorna (LB p. 225)"}. Sem reposição na mesma cena; uso/chakra não são devolvidos (não consta devolução).</p><p><button type="button" data-sns-desfazer-dispensa data-ator-id="${this.id}">Desfazer dispensa</button></p>`,
      flags: { "shinobi-no-sho": { tipo: "dispensa-invocacao", atorId: this.id,
        atorUuid: this.uuid ?? "", motivo, estado: "aplicado" } },
      messageMode: "public"
    });
    return { ok: true, retornadaCena: true };
  }

  /** Desfaz a dispensa: só limpa a marca retornadaCena (delta). */
  static async desfazerDispensaChat(msg) {
    return ShinobiActor._comTravaChat(msg, "desfazerDispensa", async () => {
      const f = msg?.flags?.["shinobi-no-sho"] ?? null;
      if (!f || f.tipo !== "dispensa-invocacao" || f.estado !== "aplicado") return null;
      const ator = ShinobiActor._atorPorReferencia(f.atorUuid, f.atorId);
      if (!ator || !ShinobiActor._gateBotaoChat(ator, "desfazer a dispensa")) return null;
      await ator._setFlagAptidao("retornadaCena", null);
      try { await msg.update({ "flags.shinobi-no-sho.estado": "desfeito",
        content: `${msg.content ?? ""}<p>Dispensa desfeita.</p>` }); } catch { /* cartão */ }
      if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].estado = "desfeito";
      return { sucesso: true };
    });
  }

  /**
   * O ator está Fintado PARA este atacante? (LB p. 263: o −2 vale só
   * para o beneficiário — quem fintou, ou o aliado a quem a finta foi
   * concedida.) tipo: "cc" (corporal/toque) ou "cd" (distância). Para
   * quem fintou, o −2 só vale em ataque corporal/toque; para o aliado
   * beneficiário, vale também à distância.
   * @returns {object|null} o efeito Fintado correspondente, ou null.
   */
  fintadoPara(atacante, tipo = "cc") {
    if (!atacante) return null;
    const id = atacante.id ?? null;
    const uuid = atacante.uuid ?? null;
    const casa = (r) => !!r && ((uuid && r.uuid === uuid) || (id && (r.actorId ?? null) === id));
    for (const c of this.condicoesDirecionadas()) {
      if (c.id !== "fintado") continue;
      if (!casa(c.beneficiario)) continue;
      const ehOrigem = casa(c.origem);
      if (ehOrigem && tipo !== "cc") continue;
      return c;
    }
    return null;
  }

  /**
   * v2.29.0 — Precisão de Esquiva sem os bônus de reação (LB p. 252:
   * desprevenido ou sem poder se mover perde os bônus de Esquiva —
   * Reflexos e os da postura, base e complemento até +3; as
   * penalidades ficam: Resiliência, armadura, Capanga). Com Sharingan
   * a precisão é LM e não inclui o bônus base da postura (ver
   * precisaoDefesaEsquiva), então só Reflexos e o complemento saem.
   */
  _precisaoEsquivaSemBonusReacao() {
    let valor = this.precisaoDefesaEsquiva() - this.bonusAptidoes().esquiva - this._complementoEsquivaPostura();
    if (!this.modoAtivo("sharingan")) valor -= bonusPosturaEsquiva(this.postura() ?? "nenhuma");
    return valor;
  }

  /**
   * v2.29.0 — Precisão efetiva de Esquiva para o desempate do teste
   * oposto (LB p. 249): desprevenido/impedido usa a precisão sem os
   * bônus de reação (LB p. 252); senão, a precisão cheia.
   */
  precisaoEsquivaContra() {
    // v2.37.0 — agarrado fica impedido (LB p. 276), então perde os
    // bônus de reação como o impedido (antes só a marca Impedido
    // contava — TODO da v2.35.0, F4).
    if (this._condicaoAtiva("desprevenido") || this._condicaoAtiva("impedido") || this._condicaoAtiva("agarrado")) return this._precisaoEsquivaSemBonusReacao();
    return this.precisaoDefesaEsquiva();
  }

  /**
   * Dif de defesa do ator CONTRA um atacante específico (9 + precisão
   * da defesa por Esquiva — v2.24.0, uma só fonte com difEsquiva; com
   * o Sharingan ativo, LM, LB p. 181–183): −2 se o ator estiver
   * Fintado para esse atacante (LB p. 263). Sem atacante, é a Dif
   * genérica (9 + precisão da defesa).
   * v2.29.0 — opts.ignorarFinta (Desaparecer do Hiraishin anula o −2
   * de Fintado, LB p. 246); desprevenido/impedido perde os bônus de
   * Esquiva na Dif (LB p. 252) — ver _precisaoEsquivaSemBonusReacao.
   */
  difDefesaContra(atacante = null, tipo = "cc", opts = {}) {
    // v2.78.0 — Mobilidade (LB p. 58–60): +3 de Esquiva contra
    // ataque oportuno provocado ao se movimentar. Antes o bônus
    // existia em habilidadeEfetiva({oportuno}) sem chamador.
    const bonusMobilidade = opts.oportuno ? this.bonusAptidoes().esquivaOportuno : 0;
    const base = 9 + this.precisaoEsquivaContra() + bonusMobilidade;
    if (atacante && this.fintadoPara(atacante, tipo) && !opts.ignorarFinta) return base - 2;
    return base;
  }

  /** Condição marcada no ator (ActiveEffect com o status do sistema)? */
  _condicaoAtiva(id) {
    try {
      const canonico = condicaoPorId(id)?.id ?? id;
      const { statuses } = this._statusesCondicoesVigentes();
      if (statuses.includes(`sns-${canonico}`)) return true;
      // v3.14.0 — derivada só leitura (Inconsciente⇒Indefeso,
      // Aterrorizado⇒Atordoado, LB p. 276–278): sem AE próprio.
      return condicoesDerivadas(statuses).some((d) => d.id === canonico);
    } catch { return false; }
  }

  /** Marca uma condição (ActiveEffect com o status do sistema). */
  async _marcarCondicao(id) {
    try {
      const statusId = `sns-${condicaoPorId(id)?.id ?? id}`;
      const existente = [...(this.effects?.values() ?? [])].find((e) => e.statuses?.has(statusId));
      if (existente) return;
      await this.createEmbeddedDocuments("ActiveEffect", [dadosCondicao(id)]);
    } catch { /* o stub de teste não tem effects — o modo segue ativo nas flags */ }
  }

  /** Desmarca uma condição (ActiveEffect com o status do sistema). */
  async _desmarcarCondicao(id) {
    try {
      const statusId = `sns-${condicaoPorId(id)?.id ?? id}`;
      const existente = [...(this.effects?.values() ?? [])].find((e) => e.statuses?.has(statusId));
      if (existente) await existente.delete();
    } catch { /* stub de teste */ }
  }

  /**
   * Ativa um modo (MODOS, module/config.mjs). Retorna {ok, motivo} —
   * sem bloqueio de verdade: sem pré-requisito ou sem chakra/Vit o
   * suficiente, retorna {ok: false, motivo} e o HUD mostra o aviso.
   * opts: { nivel (portão Hachimon), estagio (Juuinka 1|2), silencioso }.
   */
  async ativarModo(id, opts = {}) {
    if (["agarrarAgressivo", "imobilizacao"].includes(id)) {
      return { ok: false, motivo: "Agarrar está fora da automação por decisão de Ricardo (2026-12-17); a mesa resolve." };
    }
    const modo = modoPorId(id);
    if (!modo) return { ok: false, motivo: `Modo "${id}" não existe no catálogo.` };
    const modos = { ...lerModos(this) };
    if (modos[id] && !(id === "juuinka" && Number(opts.estagio) === 2 && modos.juuinka?.estagio === 1)) return { ok: false, motivo: `${modo.nome} já está ativo.` };
    const msg = async (texto) => {
      if (opts.silencioso) return;
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: `${modo.nome} — ${modo.ativacao}`, content: `<p>${texto}</p>`, flags: { "shinobi-no-sho": { tipo: "modo", modo: id } }, messageMode: "public" });
    };
    if (id === "sharingan") {
      if (!XXX) return { ok: false, motivo: "O ator não tem a aptidão Sharingan." };
      if (!(await this.gastarChakra(1))) return { ok: false, motivo: "Sem chakra (1) para ativar o Sharingan." };
      modos.sharingan = { ativo: true };
      await this._gravarModos(modos);
      await msg(`Sharingan ativo (LB p. 181–183): −1 chakra. Visão de Chakra, Medir Poder, Distinguir Chakra, Esquiva Perceptiva (LM no lugar de ESQ) e Fascinar pelo Olhar Hipnótico (+1 Dif no Fascinar — o +1 é na dificuldade do Fascinar, não na defesa; a aptidão Fascinar não tem rolagem no sistema, o mestre aplica). Duração: 1 cena.`);
      return { ok: true };
    }
    if (id === "byakugan") {
      if (!this.temTalentoId("byakugan", "Byakugan")) return { ok: false, motivo: "O ator não tem a aptidão Byakugan." };
      if (!(await this.gastarChakra(1))) return { ok: false, motivo: "Sem chakra (1) para ativar o Byakugan." };
      modos.byakugan = { ativo: true };
      await this._gravarModos(modos);
      await msg(`Byakugan ativo (LB p. 156–157): −1 chakra. Visão de Raio-X 360°, imune a camuflagem parcial/total do ambiente, não sofre ataque surpresa nem pode ser flanqueado. Duração: 1 cena.`);
      return { ok: true };
    }
    if (id === "shunjutsu") {
      if (!this.temAptidao("shunjutsu")) return { ok: false, motivo: "O ator não tem a aptidão Shunjutsu." };
      if (!(await this.gastarChakra(1))) return { ok: false, motivo: "Sem chakra (1) para ativar o Shunjutsu." };
      modos.shunjutsu = { ativo: true, custoPorTurno: 1 };
      await this._gravarModos(modos);
      await msg(`Shunjutsu ativo: −1 chakra.`);
      return { ok: true };
    }
    if (id === "hachimon") {
      const nivel = Number(opts.nivel) || 1;
      const nivelPoder = this.nivelHachimon();
      if (!nivelPoder) return { ok: false, motivo: "O ator não tem o poder Hachimon Tonkou." };
      if (nivel > nivelPoder) return { ok: false, motivo: `O ator só domina o Hachimon até o nível ${nivelPoder}.` };
      const portao = portaoHachimon(nivel, nivelPoder);
      const dano = portao.danoPorTurno;
      const vitAtual = this.system.recursos.vitalidade.value ?? 0;
      if (vitAtual <= dano) return { ok: false, motivo: `Abrir o ${portao.nome} custa ${dano} de Vitalidade e o ator só tem ${vitAtual}.` };
      await this.gastarVitalidade(dano);
      // v2.24.0 — Kyūmon (2º portão, LB p. 205–206): "anula as
      // condições fatigado e exausto enquanto estiver ativo" — e o
      // benefício é cumulativo com os portões maiores (LB p. 204).
      // As condições presentes são suprimidas (guardadas em
      // `cansacoSuprimido`) e voltam ao fechar o portão.
      let cansacoSuprimido = [];
      if (nivel >= 2) {
        for (const cond of ["fatigado", "exausto"]) {
          if (this._condicaoAtiva(cond)) {
            cansacoSuprimido.push(cond);
            await this._desmarcarCondicao(cond);
          }
        }
      }
      modos.hachimon = { ativo: true, nivel, nivelPoder, turnosRestantes: portao.duracao, ...(cansacoSuprimido.length ? { cansacoSuprimido } : {}) };
      await this._gravarModos(modos);
      await this._marcarCondicao(portao.condicao);
      await msg(`Hachimon Tonkou — ${portao.nome} aberto (LB p. 203–204): −${dano} de Vitalidade (dano imediato). For +${portao.forca}${portao.agi ? `, Agi +${portao.agi}` : ""}, ${portao.condicao === "superAcelerado" ? "Super Acelerado" : "Acelerado"}. Dano de ${portao.danoPorTurno} de Vitalidade no início de cada turno; duração: ${portao.duracao} turnos.${cansacoSuprimido.length ? ` Recuperação do 2º portão (LB p. 205–206): ${cansacoSuprimido.join(" e ")} suprimido${cansacoSuprimido.length > 1 ? "s" : ""} enquanto os portões estiverem abertos.` : ""}`);
      return { ok: true };
    }
    if (id === "modoEremita") {
      if (!this.nivelSenjutsu()) return { ok: false, motivo: "O ator não tem Senjutsu Nível 1+ (GAS p. 16–20)." };
      const max = this.system.recursosEspeciais?.senjutsu?.max ?? 0;
      if (!max) return { ok: false, motivo: "O Chakra Senjutsu máximo é 0 (½ do maior entre Vigor e Espírito)." };
      modos.modoEremita = { ativo: true };
      await this._gravarModos(modos);
      await this.update({ "system.recursosEspeciais.senjutsu.value": max });
      await msg(`Modo Eremita ativo (LB p. 239; GAS p. 16–20): Chakra Senjutsu ${max}/${max}. Bônus de Senjutsu (1 ponto, ação livre): For +4, Dano Base +2, Precisão de Ataque +1, Precisão de Defesa +1, Acelerado, Dificuldades de Técnicas +1, Dureza de Corpo +1. Sensor de Chakra gratuito. Duração: enquanto houver Chakra Senjutsu (máx. 10 min/dia).`);
      return { ok: true };
    }
    if (id === "juuinka") {
      const estagio = Number(opts.estagio) || 1;
      if (estagio === 1) {
        if (!this.temTalentoId("juuinkaIchi")) return { ok: false, motivo: "O ator não tem o Juuinka - Ichi." };
        const vitAtual = this.system.recursos.vitalidade.value ?? 0;
        if (vitAtual <= 8) return { ok: false, motivo: `Liberar o Juuinka Ichi custa 8 de Vitalidade e o ator só tem ${vitAtual}.` };
        await this.gastarVitalidade(8);
        modos.juuinka = { ativo: true, estagio: 1 };
        await this._gravarModos(modos);
        await msg(`Juuinka - Ichi liberado (H1 p. 54–56): −8 de Vitalidade. Dois bônus à escolha do jogador (For +4, Dano Base +2, Precisão de Ataque +1, Precisão de Defesa +1, Dificuldades de Técnicas +1 ou Dureza de Corpo +1 — a escolha é feita na criação e não pode ser alterada; o sistema não aplica os bônus sozinho porque a escolha não está nos dados do ator — TODO). Duração: contínua.`);
        return { ok: true };
      }
      if (!modos.juuinka) return { ok: false, motivo: "O Juuinka - Ni exige o Ichi liberado antes (H1 p. 54–56)." };
      if (!this.temTalentoId("juuinkaNi")) return { ok: false, motivo: "O ator não tem o Juuinka - Ni." };
      const vitAtual = this.system.recursos.vitalidade.value ?? 0;
      if (vitAtual <= 4) return { ok: false, motivo: `Liberar o Juuinka Ni custa 4 de Vitalidade e o ator só tem ${vitAtual}.` };
      await this.gastarVitalidade(4);
      modos.juuinka = { ativo: true, estagio: 2 };
      await this._gravarModos(modos);
      await msg(`Juuinka - Ni liberado (H1 p. 54–56): −4 de Vitalidade. Todos os benefícios do Ichi + 2: Acelerado, Chakra +20 (1×/cena) — cada um pode ser trocado por um bônus da lista do Ichi. Duração: contínua.`);
      return { ok: true };
    }
    if (id === "shikigamiNoMai") {
      if (!this.temTalentoId(["shikigamiNoMaiNivel1", "shikigamiNoMaiNivel2"], "Shikigami no Mai")) return { ok: false, motivo: "O ator não tem a aptidão Shikigami no Mai." };
      modos.shikigamiNoMai = { ativo: true };
      await this._gravarModos(modos);
      await msg(`Shikigami no Mai ativo (H1 p. 57–61): sempre que sofrer dano, pode retirá-lo dos Pontos Kami em vez da Vitalidade; danos de fogo/Katon dobrados. Duração: permanente, enquanto possuir chakra ou Pontos Kami.`);
      return { ok: true };
    }
    // v2.21.0 — Modos de aptidão (Combate Defensivo, Ataque
    // Poderoso, Golpe Atemi): declarar antes do ataque; o modo é
    // consumido pelo próximo ataque de CC que se qualifica
    // (Golpe Atemi só desarmado) — ver rollAtaque. Sem custo de
    // chakra; a ativação é uma ação livre (o livro diz só
    // "declare", sem gastar ação). O conflito com a Investida
    // (Combate Defensivo não combina — LB p. 58–60) é bloqueado
    // no HUD, que é o único lugar onde a Investida é armada.
    if (id === "combateDefensivo" || modoManobraPorId(id)) {
      if (!this.temAptidao(id)) return { ok: false, motivo: `O ator não tem a aptidão ${modo.nome}.` };
      // v2.78.0 — modos de manobra: só um defensivo e um
      // ofensivo por vez (pedido Ricardo); ativar um desliga o
      // outro da mesma classe.
      const detalhe = modoManobraPorId(id);
      for (const outroId of Object.keys(modos)) {
        const outro = modoManobraPorId(outroId);
        if (!outro || outroId===id) continue;
        const mesmaClasse = detalhe ? outro.classe===detalhe.classe : outro.classe==="defesa";
        const excecao = detalhe && (detalhe.coexisteCom.includes(outroId) || outro.coexisteCom.includes(id));
        if (mesmaClasse && !excecao) delete modos[outroId];
      }
      if (id !== "combateDefensivo" && detalhe?.classe==="defesa") delete modos.combateDefensivo;
      modos[id] = id === "ataqueMultiplo" ? { ativo: true, golpes: Number(opts.golpes) === 3 ? 3 : 2 } : { ativo: true };
      await this._gravarModos(modos);
      const texto = id === "ataqueMultiplo" ? `Ataque Múltiplo declarado (LB p. 68–69): ${modos[id].golpes} ataques na mesma ação padrão, dano base dividido igualmente (resto nos primeiros), teste e defesa por ataque.` : id === "combateDefensivo"
        ? "Combate Defensivo declarado (LB p. 58–60): o próximo ataque corpo-a-corpo ou técnica de alcance toque sofre −2 de precisão; +3 de Esquiva até o início do próximo turno. Não combina com Investida/Rasteira."
        : id === "ataquePoderoso"
          ? "Ataque Poderoso declarado (LB p. 68–69): o próximo ataque corpo-a-corpo sofre −1 de precisão e recebe +1 de bônus de dano."
          : `${modo.nome} declarado como modo de manobra (v2.89.0): vale na próxima ação de ${detalhe?.classe ?? "ataque"}; uma por ação, salvo exceções do livro.`;
      await msg(texto);
      return { ok: true };
    }
    // v2.22.0 — Modos de tamanho (LB p. 271–272): ao ativar, o
    // tamanho efetivo do ator muda e os valores derivados (alcance CC,
    // deslocamento, Furtividade, dano) se recalculam; ao desativar,
    // volta ao tamanho base. O Baika cobra por tamanho escolhido
    // (Nv 1: 1; Nv 4: 3; Nv 5: 4; Nv 6: 5 — LB p. 151–152); o jogador
    // escolhe o tamanho em `opts.tamanho` ("grande" | "enorme" |
    // "imenso") — sem ele, usa o maior que o nível permite.
    if (id === "baika") {
      const nivel = this.nivelBaikaNinpou();
      if (!nivel) return { ok: false, motivo: "O ator não tem o poder Baika Ninpou." };
      const disponiveis = baikaTamanhosDisponiveis(nivel);
      const pedido = (opts.tamanho ?? "").toString().toLowerCase();
      const escolha = disponiveis.find((d) => d.tamanhoId === pedido) ?? disponiveis[disponiveis.length - 1] ?? null;
      const custo = escolha?.custoChakra ?? baikaTamanhoPorNivel(nivel).custoChakra;
      const tamanhoId = escolha?.tamanhoId ?? null;
      if (!(await this.gastarChakra(custo))) return { ok: false, motivo: `Sem chakra (${custo}) para usar o Baika no Jutsu.` };
      modos.baika = { ativo: true, tamanhoId, nivel, custoChakra: custo };
      await this._gravarModos(modos);
      const tamNome = tamanhoId ? (tamanhoPorId(tamanhoId)?.nome ?? tamanhoId) : "roliço";
      await msg(`Baika no Jutsu ativo (LB p. 151–152): −${custo} de chakra. ${tamanhoId ? `Tamanho ${tamNome} — alcance CC ${tamanhoPorId(tamanhoId)?.alcanceCC ?? 1} m, Força/Vigor +${tamanhoPorId(tamanhoId)?.forcaVigor ?? 0} no dano e nos testes (não no CC, LB p. 251).` : "Fica roliço (Nikudan Sensha liberado)."} ${nivel >= 4 ? "Itens e armas crescem junto (os danos das armas não mudam)." : ""} Não pode usar Clone enquanto estiver sob efeito. Duração: contínua — desative para voltar ao tamanho normal.`);
      return { ok: true };
    }
    if (id === "monstroDeAgua") {
      // H1 p. 13 — "Efeito Suiton de nível 7 (efeitos Suika)": o nível é
      // o do poder Suiton (nivelPoderComum), não de um hijutsu "Suika"
      // (que não existe no catálogo). Pré-requisitos: aptidão Suika e
      // efeito Braço de Água — o Braço é o efeito Nv 5 do mesmo poder e
      // está subsumido pelo Suiton 7; o jogador confirma que o tem.
      if (!this.temTalentoId("suika")) return { ok: false, motivo: "O Monstro de Água exige a aptidão Suika (H1 p. 13)." };
      if (this.nivelPoderComum("suiton") < 7) return { ok: false, motivo: "O Monstro de Água exige Suiton Nv 7 (efeito Suiton de nível 7, H1 p. 13)." };
      modos.monstroDeAgua = { ativo: true };
      await this._gravarModos(modos);
      await msg(`Monstro de Água ativo (H1 p. 13): funde-se com a água e vira um monstro esférico — tamanho Enorme (alcance CC 3 m). Ataques corporais com os benefícios do Braço de Água, com +3 de bônus em Espírito no lugar da Força. Duração: sustentada.`);
      return { ok: true };
    }
    if (id === "yamataNoJutsu") {
      const nivel = this.nivelYamata();
      if (!nivel) return { ok: false, motivo: "O ator não tem o Yamata no Jutsu (H2 p. 40–41)." };
      const custo = nivel >= 2 ? 7 : 5;
      if (!(await this.gastarChakra(custo))) return { ok: false, motivo: `Sem chakra (${custo}) para usar o Yamata no Jutsu.` };
      modos.yamataNoJutsu = { ativo: true, nivel };
      await this._gravarModos(modos);
      await msg(`Yamata no Jutsu ativo (H2 p. 40–41): −${custo} de chakra. Forma de serpente ${nivel >= 2 ? "Imensa" : "Enorme"} — bônus em Destreza igual ao de Força e Vigor da forma, +${nivel >= 2 ? 2 : 1} de Dureza de Corpo. Incapaz de usar qualquer arma ou técnica além das do Hebi Ninpou (sem selos, sem penalidade por combate próximo). Duração: contínua.`);
      return { ok: true };
    }
    if (id === "modoChou") {
      // LB p. 154 — Controle de Caloria, do clã Akimichi (efeito de clã;
      // não há hijutsu "akimichi" no catálogo). O jogador tem o poder se
      // for do clã Akimichi ou tiver o item "Controle de Caloria".
      if (!this.temControleDeCaloria()) return { ok: false, motivo: "O Modo Chou exige o Controle de Caloria (clã Akimichi, LB p. 154)." };
      modos.modoChou = { ativo: true };
      await this._gravarModos(modos);
      await msg(`Modo Chou ativo (LB p. 154): o personagem deixa de sofrer as penalidades da Resiliência e pode substituir a Agilidade pelo dobro do nível do Baika Ninpou no deslocamento e em testes de Finta (sem o aumento de tamanho do Baika). O custo em Vitalidade e os bônus de Força/chakra de cada nível (Verde/Amarelo/Vermelho) são aplicados à mão — o modo só marca o estado. Duração: 1 cena.`);
      return { ok: true };
    }
    return { ok: false, motivo: `O modo ${modo.nome} não tem ativação implementada (só referência).` };
  }

  /** Desativa um modo. Juuinka: ao desativar, fica fatigado por 30 min (H1 p. 54–56). Shikigami no Mai: ao desativar, perde todos os Pontos Kami (H1 p. 57–61). Hachimon (v2.24.0, LB p. 203–207): ao fechar, o cansaço suprimido pelo 2º portão volta e o personagem fica fatigado (4 turnos, −1 por nível do poder acima do requerimento do portão, mín. 1 — a duração é contada pelo jogador/mestre); com `pesado` (Ataque Pesado), o cansaço vira exausto; no 8º portão, fica exausto e paralisado por 3 turnos e depois morre (o mestre aplica a morte). */
  async desativarModo(id, opts = {}) {
    const modo = modoPorId(id);
    if (!modo) return { ok: false, motivo: `Modo "${id}" não existe no catálogo.` };
    const modos = { ...lerModos(this) };
    if (!modos[id]) return { ok: false, motivo: `${modo.nome} não está ativo.` };
    // v2.24.0 — dados do Hachimon antes de apagar o modo (fadiga,
    // cansaço suprimido e morte do 8º portão dependem deles).
    const hachimonFechando = id === "hachimon" ? { ...(modos.hachimon ?? {}) } : null;
    delete modos[id];
    await this._gravarModos(modos);
    if (id === "hachimon") await this._desmarcarCondicao("acelerado");
    if (id === "hachimon") await this._desmarcarCondicao("superAcelerado");
    let extraHachimon = "";
    if (id === "hachimon" && hachimonFechando) {
      const nivel = hachimonFechando.nivel ?? 1;
      const nivelPoder = hachimonFechando.nivelPoder ?? this.nivelHachimon();
      // O cansaço suprimido pelo 2º portão volta ao fechar (LB p. 205–206).
      for (const cond of hachimonFechando.cansacoSuprimido ?? []) await this._marcarCondicao(cond);
      const suprimido = (hachimonFechando.cansacoSuprimido ?? []).join(" e ");
      if (nivel >= 8) {
        // Shimon (LB p. 207): exausto e paralisado por 3 turnos; depois morre.
        await this._marcarCondicao("exausto");
        await this._marcarCondicao("paralisado");
        extraHachimon = `${suprimido ? `${suprimido} volta(m). ` : ""}8º portão (LB p. 207): exausto e paralisado por 3 turnos — depois o personagem morre (o mestre aplica).`;
      } else if (opts.pesado) {
        // Ataque Pesado (LB p. 204–205): o cansaço após fechar aumenta para exausto.
        await this._marcarCondicao("exausto");
        extraHachimon = `${suprimido ? `${suprimido} volta(m). ` : ""}Ataque Pesado (LB p. 204–205): o cansaço após fechar aumenta para exausto.`;
      } else {
        // Cansaço (LB p. 203–204): fatigado por 4 turnos, −1 por nível
        // do poder acima do requerimento do portão, mínimo de 1 turno.
        const turnosFadiga = Math.max(1, 4 - (nivelPoder - nivel));
        await this._marcarCondicao("fatigado");
        extraHachimon = `${suprimido ? `${suprimido} volta(m). ` : ""}Fatigado por ${turnosFadiga} turno${turnosFadiga === 1 ? "" : "s"} (LB p. 203–204; a duração é contada pelo jogador/mestre).`;
      }
    }
    if (id === "juuinka") await this._marcarCondicao("fatigado");
    if (id === "shikigamiNoMai") await this.update({ "system.recursosEspeciais.pk.value": 0 });
    if (id === "modoEremita") await this.update({ "system.recursosEspeciais.senjutsu.value": 0 });
    if (!opts.silencioso) {
      const extra = id === "juuinka" ? " Fatigado por 30 min (H1 p. 54–56)." : (id === "shikigamiNoMai" ? " Todos os Pontos Kami foram perdidos (H1 p. 57–61)." : (id === "hachimon" && extraHachimon ? ` ${extraHachimon}` : ""));
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: `${modo.nome} — desativado`, content: `<p>${modo.nome} desativado.${extra}</p>`, flags: { "shinobi-no-sho": { tipo: "modo", modo: id } }, messageMode: "public" });
    }
    return { ok: true };
  }

  /** Fecha o portão Hachimon ao fim da duração (LB p. 202–207): o modo desativa e a fadiga passa a valer — desativarModo marca Fatigado (4 turnos, −1 por nível acima do requerimento, mín. 1; a duração é contada pelo jogador/mestre) e devolve o cansaço suprimido pelo 2º portão; no 8º, marca Exausto + Paralisado. */
  async fecharPortaoHachimon() {
    const h = lerModos(this).hachimon;
    if (!h) return { ok: false };
    return this.desativarModo("hachimon", { silencioso: true });
  }

  /**
   * v2.24.0 — Ataque Pesado do Hachimon Tonkou (LB p. 204–205):
   * a partir do 2º Portão, troca a duração restante por dano massivo.
   * Todos os ataques naquele turno têm, no mínimo, grau de dano igual
   * ao número de turnos futuros de duração que o usuário teria direito
   * (o piso vive em `modos.ataquePesado` e é lido por rollAtaque até o
   * início do próximo turno do ator). Em contrapartida, os portões são
   * fechados imediatamente, o usuário recebe de vez todo o dano que
   * sofreria nos turnos futuros e o cansaço após fechar aumenta para
   * exausto. O alvo atingido testa Acrobacia para não ficar caído
   * (Dif 9 + 2× nível do poder) e não pode usar Bloqueio contra o
   * ataque pesado (tentar bloquear = Sucesso Automático) — os dois são
   * do lado do defensor e ficam no chat para o mestre aplicar (o fluxo
   * ataque-vs-defesa é a v2.27.0). No 8º Portão, o ataque pesado tem
   * sucesso automático e não pode ser defendido por qualquer técnica;
   * com grau 4 garantido, é um acerto crítico automático (LB p. 207).
   * @returns {{ok, motivo?, grauMinimo?, acertoAutomatico?, danoFuturo?, turnosRestantes?}}
   */
  async ativarAtaquePesado() {
    const h = lerModos(this).hachimon;
    if (!h) return { ok: false, motivo: "O Ataque Pesado exige o Hachimon Tonkou ativo." };
    const nivel = h.nivel ?? 1;
    if (nivel < 2) return { ok: false, motivo: "O Ataque Pesado só existe a partir do 2º Portão (LB p. 204–205)." };
    const portao = this.bonusHachimon();
    if (!portao) return { ok: false, motivo: "O Ataque Pesado exige o Hachimon Tonkou ativo." };
    const turnosRestantes = h.turnosRestantes ?? portao.duracao;
    const nivelPoder = h.nivelPoder ?? this.nivelHachimon();
    const grauMinimo = Math.min(4, Math.max(1, turnosRestantes));
    const acertoAutomatico = nivel >= 8;
    const danoFuturo = portao.danoPorTurno * Math.max(0, turnosRestantes);
    const vitAtual = this.system.recursos.vitalidade.value ?? 0;
    if (vitAtual <= danoFuturo) return { ok: false, motivo: `O Ataque Pesado cobra ${danoFuturo} de Vitalidade de uma vez (dano dos ${turnosRestantes} turnos futuros) e o ator só tem ${vitAtual}.` };
    await this.gastarVitalidade(danoFuturo);
    await this.desativarModo("hachimon", { silencioso: true, pesado: true });
    const modos = { ...lerModos(this), ataquePesado: { grauMinimo, acertoAutomatico, nivelPoder } };
    await this._gravarModos(modos);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Ataque Pesado — ${portao.nome} (LB p. 204–205)`,
      content: `<p><strong>Ataque Pesado</strong> (${portao.nome}): −${danoFuturo} de Vitalidade (dano dos ${turnosRestantes} turnos futuros, de uma vez). Os portões se fecharam e o cansaço após fechar é <strong>exausto</strong>. Todos os ataques deste turno têm grau de dano mínimo <strong>${grauMinimo}</strong>${acertoAutomatico ? " — 8º Portão: <strong>sucesso automático</strong>, não pode ser defendido por qualquer técnica; com grau 4 garantido, é um <strong>acerto crítico automático</strong> (LB p. 207)" : ""}. O alvo atingido testa <strong>Acrobacia Dif ${9 + 2 * nivelPoder}</strong> (9 + 2× nível do poder) para não ficar caído. Não é possível usar Bloqueio contra o ataque pesado — se o alvo tentar bloquear, o ataque é um Sucesso Automático.</p>`,
      flags: { "shinobi-no-sho": { tipo: "modo", modo: "ataquePesado" } },
      messageMode: "public"
    });
    return { ok: true, grauMinimo, acertoAutomatico, danoFuturo, turnosRestantes };
  }

  /** Revitalização dos Papéis (H1 p. 57–61): ação padrão, 1 chakra → 3 Pontos Kami. Retorna {ok, motivo}. */
  async revitalizarPapeis() {
    if (!this.modoAtivo("shikigamiNoMai")) return { ok: false, motivo: "O Shikigami no Mai não está ativo." };
    if (!(await this.gastarChakra(1))) return { ok: false, motivo: "Sem chakra (1) para a Revitalização dos Papéis." };
    const pk = this.system.recursosEspeciais?.pk ?? {};
    const max = pk.max ?? 0;
    const novo = Math.min(max, (pk.value ?? 0) + 3);
    await this.update({ "system.recursosEspeciais.pk.value": novo });
    return { ok: true, novo };
  }

  /**
   * v2.20.0 — Estado dos efeitos Kamijutsu com duração ou sequência
   * (flags "shinobi-no-sho"): anjoDePapelVoar (asas criadas, H1
   * p. 59), emissarioDivinoEstagio (0/1/2, H1 p. 59–60) e vooRapido
   * (a próxima Corrida usa Espírito — consumido no uso).
   */
  _flagKami(chave, padrao = null) {
    return this.flags?.["shinobi-no-sho"]?.[chave] ?? padrao;
  }
  async _gravarFlagKami(chave, valor) {
    await this.update({ [`flags.shinobi-no-sho.${chave}`]: valor });
    return valor;
  }

  /**
   * v2.20.0 — Usa um sub-efeito Kami Ninpou com custo em Pontos Kami
   * (H1 p. 59–61). Os custos vivem no catálogo (efeitos-hijutsu.mjs,
   * campo `custosPk`, gerado de pesquisa-v280-b.json).
   * - anjoDePapel / voar (2 PK, ação parcial): cria as asas, com
   *   perícia Voo = Espírito (o livro permite Arte como perícia-chave
   *   do Kami Ninpou — o sistema usa Espírito, padrão; Arte fica a
   *   cargo do mestre). Duração Sustentada: flag anjoDePapelVoar.
   * - anjoDePapel / vooRapido (1 PK): exige as asas criadas; a
   *   próxima Corrida usa Espírito no lugar de Atletismo (flag
   *   vooRapido, consumida em rollCorrida).
   * - shikigamiNoMaiNivel2 / afastarSeguro (4 PK, ação livre).
   * - emissarioDivino / primeiroEstagio (10 PK, ação completa) e
   *   segundoEstagio (12 PK, ação completa), em sequência — o 2º
   *   exige o 1º; explosaoFinal (0 PK, ação padrão) exige o 2º e
   *   encerra a sequência. A interrupção entre estágios (o livro
   *   desfaz a técnica) é tratada pelo mestre.
   * Os demais pré-requisitos (Shikigami no Mai, Fuuinjutsu 8, etc.)
   * vivem no texto do efeito e na ficha — o sistema só verifica o
   * nível do Kamijutsu, como os outros efeitos (só aviso, nunca
   * bloqueio, salvo o custo em PK, que é débito de recurso).
   * @returns {{ok:boolean, motivo?:string, sub?:object}}
   */
  /**
   * v2.26.2 — Usa um efeito de clã/hijutsu do ator (seção "Poderes de
   * Clã/Hijutsu" da aba Poderes): debita o custo de chakra do efeito
   * e posta o uso no chat, no mesmo padrão do caminho "sem teste de
   * acerto" de ShinobiItem.usar() — sem inventar teste: o efeito não
   * traz precisão própria no catálogo; o texto descreve o que o
   * efeito faz e a mesa adjudica o teste, se houver. Efeitos com
   * acao "Aptidão" não são rolados (vão para a aba Aptidões).
   * Custo variável (custoChakra null) debita 0 e avisa no chat.
   */

  /**
   * v3.15.0 — Canhão restrito pelo motor comum (LB p. 95): só efeito
   * já escolhido/conhecido no container ou concedido no Nv 1 pela
   * origem (Senninka/Jiongu). Parâmetros transcritos em
   * CANHAO_RESTRITO (automacao.mjs); ausente = TODO assistido na nota.
   */
  async usarCanhaoRestrito(origemId, opts = {}) {
    const origem = canhaoRestritoPorId(origemId);
    if (!origem) return { ok: false, motivo: `Origem de Canhão restrito não catalogada: ${origemId}.` };
    const hijutsus = (this.items ?? []).filter((i) => i.type === "hijutsu");
    let container = hijutsus.find((h) =>
      idHijutsuItem(h) === origemId
      || efeitosDoItemHijutsu(h).some((e) => e.id === origemId)) ?? null;
    const claId = claIdDoAtor(this);
    if (!container && efeitosDeCla(claId).some((e) => e.id === origemId))
      container = hijutsus.find((h) => (h.system?.claId ?? "") === claId) ?? null;
    if (!container && !efeitosDeCla(claId).some((e) => e.id === origemId))
      return { ok: false, motivo: `${origem.nome}: poder restrito não está na ficha.` };
    const escolhidos = container ? efeitosEscolhidosItem(container) : [];
    const escolhido = escolhidos.includes("canhao") || escolhidos.includes(origemId);
    const comprado = container?.system?.nivel ?? 1;
    const nivelPedido = opts.nivelUsado
      ?? (opts.nivelUsadoHud !== undefined
        ? resolverNivelUsadoHud({ informado: opts.nivelUsadoHud, minimo: 1, comprado }).nivel
        : comprado);
    const r = resolverCanhaoRestrito(origemId, {
      nivelUsado: nivelPedido, comprado, escolhido,
      semCusto: !!opts.canhaoSemCusto });
    if (!r.ok) return { ok: false, motivo: r.motivo };
    const semSelos = ["senninka", "suika", "tubosDeAr"].includes(origemId);
    if (!semSelos) {
      const selos = this.podeFazerSelos();
      if (!selos.pode) return { ok: false, motivo: `Não é possível usar o Canhão: ${selos.motivo}` };
    }
    const contextoMeta = { custo: r.custo, poderId: origemId, efeitoId: "canhao",
      dano: true, resistencia: false, temArea: false, temAlcanceDistancia: true,
      duracao: "Instantânea", modificaDanoCorporal: false,
      mecanismo: !!opts.mecanismo, semBeneficios: r.semCusto,
      difComum: 9 + r.nivelUsado + Math.ceil(this.atributo("esp") / 2) };
    const previaMeta = this._previaMetaTecnica(contextoMeta);
    let custo = r.custo;
    if (previaMeta.custoDelta && custo > 0) custo = Math.max(1, custo + previaMeta.custoDelta);
    if (custo > 0 && !(await this.gastarChakra(custo)))
      return { ok: false, motivo: game.i18n.localize("SHINOBI.SemChakra") };
    const metaRes = await this._consumirMetaTecnica(contextoMeta);
    const danoBase = Math.max(0, r.danoBase + metaRes.danoBaseDelta);
    const nota = [r.nota, `Alcance ${r.alcance}.`, r.todo, ...metaRes.notas]
      .filter(Boolean).join(" ");
    const defensor = this._alvoMirado();
    const dados = { difAlvo: this._difAlvoMirado("cd"), danoBase,
      label: `Canhão (${origem.nome})`, poder: origem.nome, nota,
      ajusteGrau: metaRes.grauDelta,
      motivoAjusteGrau: metaRes.grauDelta ? "Técnica Poderosa" : "" };
    const resultado = defensor
      && typeof defensor.validarDefesa === "function"
      ? await this.iniciarFluxoAtaqueDefesa("cd", { ...dados, defensor })
      : await this.rollAtaque("cd", { ...dados,
          vitimaId: defensor?.id ?? null, vitimaUuid: defensor?.uuid ?? null });
    return { ok: true, custo, nivelUsado: r.nivelUsado, danoBase, resultado };
  }

  async usarEfeitoClaHijutsu(efeitoId, opts = {}) {
    // v3.15.0 — Canhão restrito: efeito comum escolhido no container.
    if (efeitoId === "canhao" && opts.origemCanhao)
      return this.usarCanhaoRestrito(opts.origemCanhao, opts);
    if (canhaoRestritoPorId(efeitoId) && opts.efeitoComumId === "canhao")
      return this.usarCanhaoRestrito(efeitoId, opts);
    const hijutsus = (this.items ?? []).filter((i) => i.type === "hijutsu");
    let efeito = null;
    let container = null;
    for (const h of hijutsus) {
      efeito = efeitosDoItemHijutsu(h).find((e) => e.id === efeitoId) ?? null;
      if (efeito) { container = h; break; }
    }
    if (!efeito) efeito = efeitosDeCla(claIdDoAtor(this)).find((e) => e.id === efeitoId) ?? null;
    if (!efeito) return { ok: false, motivo: "Efeito de clã/hijutsu não encontrado na ficha." };
    if ((efeito.acao ?? "") === "Aptidão") return { ok: false, motivo: `${efeito.nome} é uma aptidão, não um poder — não é rolado aqui.` };
    // v2.26.2 — efeitos com acao "Item" (auditoria do escopo 14) são
    // equipamento, não poder — não são rolados aqui.
    if ((efeito.acao ?? "") === "Item") return { ok: false, motivo: `${efeito.nome} é um item/equipamento, não um poder — não é rolado aqui.` };
    // v2.45.0 — Técnica ligada a aptidão só rola com a aptidão possuída
    // e, no Mangekyou, dentro do par escolhido (LB p. 183); legado sem
    // par mantém o acesso (migração). Mesma regra da ficha/HUD.
    const posse = posseClaHijutsu(this);
    if (!efeitoClaHijutsuVisivel(efeito, { ...posse, container })) {
      if (container && !posse.legado) {
        const estado = estadoEscolhaHijutsu(container);
        if (estado.pendente) return { ok: false, motivo: `${efeito.nome}: escolha pendente no container ${container.name} — escolha os efeitos na ficha do hijutsu antes de rolar.` };
        if (typeof efeito.nivel === "number" && efeito.nivel > estado.nivel) {
          return { ok: false, motivo: `${efeito.nome} é Nv ${efeito.nivel} e o container ${container.name} está no Nv ${estado.nivel} — suba o nível do poder restrito.` };
        }
        if (estado.poderRestrito && !estado.escolhidos.includes(efeito.id)) {
          return { ok: false, motivo: `${efeito.nome} não está entre os efeitos escolhidos de ${container.name} — escolha na ficha do hijutsu.` };
        }
      }
      return { ok: false, motivo: `${efeito.nome} não está entre as técnicas possuídas (aptidão/par do Mangekyou — LB p. 183).` };
    }
    // v2.53.0 — diálogo de uso restrito: nível usado transitório
    // ≤ nível do container (clã sem container: nível do efeito),
    // preview chakra/Vitalidade/execução; selos e pré-requisito não
    // são campo do catálogo restrito — aviso "ver texto", sem
    // inventar bloqueio. Cancelar não gasta nada.
    const compradoRestrito = container ? (container.system?.nivel ?? efeito.nivel ?? 1) : (efeito.nivel ?? 1);
    let nivelUsado = opts?.nivelUsado ?? null;
    // v2.68.0 — fluxo único: clique usa no nível comprado; diálogo
    // só com escolha real de nível ou Shift (opções).
    if (nivelUsado === null && opts?.nivelUsadoHud !== undefined && !opts?.abrirOpcoesUso) {
      // v3.6.0 — caixa do HUD já informou o nível (vazio = máximo):
      // resolve o clamp aqui, sem diálogo e sem popup de ajuste.
      nivelUsado = resolverNivelUsadoHud({ informado: opts.nivelUsadoHud,
        minimo: typeof efeito.nivel === "number" ? efeito.nivel : 1,
        comprado: compradoRestrito }).nivel;
    }
    if (nivelUsado === null && decidirDialogoUso({
      minimo: typeof efeito.nivel === "number" ? efeito.nivel : 1,
      comprado: compradoRestrito, nivelInformado: opts?.nivelUsadoHud,
      abrirOpcoes: !!opts?.abrirOpcoesUso, semDialogoUso: !!opts?.semDialogoUso }).abrir) {
      nivelUsado = await abrirDialogoUsoPoder({
        titulo: efeito.nome, minimo: typeof efeito.nivel === "number" ? efeito.nivel : 1,
        comprado: compradoRestrito, padrao: resolverNivelUsadoHud({ informado: opts?.nivelUsadoHud, minimo: typeof efeito.nivel === "number" ? efeito.nivel : 1, comprado: compradoRestrito }).nivel,
        preview: (n) => {
          const pv = previewUsoEfeitoRestrito(efeito, { nivelUsado: n, comprado: compradoRestrito });
          return [`Nível usado ${pv.nivelUsado} (comprado ${pv.comprado})`,
            pv.chakraVariavel ? "Chakra: variável/não consta — pague o que o texto descreve" : `Chakra: ${pv.chakra}`,
            ...(pv.vitalidade > 0 ? [`Vitalidade: ${pv.vitalidade}`] : []),
            `Execução: ${pv.execucao.acao || "ver texto"} · Selos/pré-requisitos: ver texto do efeito`];
        } });
      if (nivelUsado === null) return { ok: false, motivo: "Uso cancelado — nada foi gasto." };
    }
    const pvRestrito = previewUsoEfeitoRestrito(efeito, { nivelUsado: nivelUsado ?? compradoRestrito, comprado: compradoRestrito });
    nivelUsado = pvRestrito.nivelUsado;
    const custo = pvRestrito.chakra ?? 0;
    const custoVit = pvRestrito.vitalidade;
    // Valida os dois custos antes de debitar qualquer um.
    if (custo > 0 && !this.podeGastarChakra(custo)) return { ok: false, motivo: game.i18n.localize("SHINOBI.SemChakra") };
    if (custoVit > 0 && (this.system.recursos.vitalidade.value ?? 0) < custoVit) {
      return { ok: false, motivo: `Vitalidade insuficiente: ${efeito.nome} custa ${custoVit} de Vitalidade.` };
    }
    if (custo > 0) await this.gastarChakra(custo);
    if (custoVit > 0) await this.pagarVitalidade(custoVit);
    const notaCusto = efeito.custoChakra == null ? `<p>Custo de chakra variável — pague o que o texto do efeito descreve (${efeito.fonte}); o sistema não debitou chakra por este uso.</p>` : "";
    const notaVit = custoVit > 0 ? `<p>Custo: ${custoVit} de Vitalidade.</p>` : "";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${efeito.nome} — Nv usado ${nivelUsado} · ${custo} de Chakra${custoVit > 0 ? ` · ${custoVit} de Vitalidade` : ""}`,
      content: (efeito.descricao || "") + notaCusto + notaVit + botaoAplicarEfeitoPoder(),
      flags: { "shinobi-no-sho": { tipo: "efeito-poder-aplicavel", atorId: this.id,
        nome: efeito.nome, img: efeito.img ?? "", descricao: efeito.descricao ?? "",
        efeitoId, poderId: "", origemTipo: container?.system?.claId ? "cla" : container ? "hijutsu" : "cla",
        origemId: container?.system?.claId || (container ? idHijutsuItem(container) : claIdDoAtor(this)),
        custoChakra: custo, custoVitalidade: custoVit, nivelUsado } },
      messageMode: "public"
    });
    return { ok: true, custo, custoVitalidade: custoVit, nivelUsado };
  }

  async usarEfeitoPk(efeitoId, subId) {
    const efeito = efeitosDeHijutsu("kamijutsu").find((e) => e.id === efeitoId);
    const sub = efeito?.custosPk?.find((s) => s.id === subId);
    if (!efeito || !sub) return { ok: false, motivo: "Efeito Kami Ninpou não encontrado." };
    const kami = this.hijutsus().find((i) => idHijutsuItem(i) === "kamijutsu");
    const nivelKami = kami?.system?.nivel ?? 0;
    if (typeof efeito.nivel === "number" && nivelKami < efeito.nivel) {
      return { ok: false, motivo: `${efeito.nome} exige Kamijutsu Nv ${efeito.nivel} (H1 p. 59–61).` };
    }
    if (subId === "vooRapido" && !this._flagKami("anjoDePapelVoar")) {
      return { ok: false, motivo: "Voo Rápido exige as asas do Anjo de Papel criadas (use Voar antes — H1 p. 59)." };
    }
    if (subId === "segundoEstagio" && this._flagKami("emissarioDivinoEstagio", 0) !== 1) {
      return { ok: false, motivo: "O Segundo Estágio exige o Primeiro Estágio concluído (H1 p. 59–60)." };
    }
    if (subId === "explosaoFinal" && this._flagKami("emissarioDivinoEstagio", 0) !== 2) {
      return { ok: false, motivo: "A Explosão Final exige o Segundo Estágio concluído (H1 p. 59–60)." };
    }
    if (sub.custoPk > 0 && !(await this.gastarRecursoEspecial("pk", sub.custoPk))) {
      return { ok: false, motivo: `Pontos Kami insuficientes: ${sub.nome} custa ${sub.custoPk} PK (H1 p. 59–61).` };
    }
    if (subId === "voar") await this._gravarFlagKami("anjoDePapelVoar", true);
    if (subId === "vooRapido") await this._gravarFlagKami("vooRapido", true);
    if (subId === "primeiroEstagio") await this._gravarFlagKami("emissarioDivinoEstagio", 1);
    if (subId === "segundoEstagio") await this._gravarFlagKami("emissarioDivinoEstagio", 2);
    if (subId === "explosaoFinal") await this._gravarFlagKami("emissarioDivinoEstagio", 0);
    const vooNivel = this.atributo("esp");
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${sub.nome} — ${efeito.nome} (Kami Ninpou)`,
      content: `<p>${sub.descricao}</p><p>Custo: <strong>${sub.custoPk} Pontos Kami</strong> · Ação: ${sub.acao ?? "ver texto"} · Fonte: ${efeito.fonte}.</p>${subId === "voar" ? `<p>Asas criadas — perícia Voo nível ${vooNivel} (Espírito; o livro permite Arte como perícia-chave do Kami Ninpou — o mestre aplica Arte no lugar, se for o caso).</p>` : ""}${subId === "vooRapido" ? `<p>A próxima manobra Corrida usa Espírito (${vooNivel}) no lugar de Atletismo.</p>` : ""}`,
      flags: { "shinobi-no-sho": { tipo: "efeitoPk", efeitoId, subId, custoPk: sub.custoPk } },
      messageMode: "public"
    });
    return { ok: true, sub };
  }

  /**
   * v2.20.0 — Recolhe as asas do Anjo de Papel (encerra o efeito
   * sustentado, sem custo — o livro não define ação nem custo para
   * encerrar um efeito sustentado).
   */
  async recolherAsas() {
    if (!this._flagKami("anjoDePapelVoar")) return { ok: false, motivo: "As asas do Anjo de Papel não estão criadas." };
    await this._gravarFlagKami("anjoDePapelVoar", false);
    return { ok: true };
  }

  /** v2.20.0 — Estado dos efeitos Kamijutsu com duração/sequência, para o HUD. */
  estadoKami() {
    return {
      voar: !!this._flagKami("anjoDePapelVoar"),
      vooRapido: !!this._flagKami("vooRapido"),
      emissarioEstagio: this._flagKami("emissarioDivinoEstagio", 0) ?? 0,
      vooNivel: this.atributo("esp")
    };
  }

  /* =========================================================================
   * v2.22.0 — HIJUTSUS DE TAMANHO (LB p. 151–154, 271–272; H1 p. 13, 25,
   * 69; H2 p. 40–41, 67–69, 73–74, 76–80).
   * ========================================================================= */

  /** v2.22.0 — Pode usar Clone? Não enquanto estiver sob efeito do Baika no Jutsu (LB p. 151–152). Não há rolagem de Clone no sistema — o veto vive aqui para o HUD/mestre consultarem. */
  podeUsarClone() {
    if (this.modoAtivo("baika")) return { ok: false, motivo: "Não pode usar Clone enquanto estiver sob efeito do Baika no Jutsu (LB p. 151–152)." };
    return { ok: true };
  }
  /* =========================================================================
   * v3.19.0 (Onda 10) — Clone ator/token assistido, Kyoudo acumulado,
   * técnicas de aptidão fechadas e região efêmera de área.
   * ========================================================================= */

  /** Clones ativos guardados (flag): [{actorId, tokenId, sceneId, tipo}]. */
  clonesAtivos() { return [...(this._flagAptidao("clonesAtivos") ?? [])]; }

  /**
   * Cria clones como ator vinculado (token actorLink) se a cena
   * permitir; SEM ownership automática (ownership do original NÃO é
   * copiada/concedida — quem controla é decisão do mestre na ficha
   * do clone). Custo/teto do planoClone (LB p. 76–80); card com
   * dispensar/desfazer. Sem Actor.create/cena: só o plano, sem custo.
   */
  async criarClones({ quantidade = 1, tipo = "generico" } = {}) {
    const verdadeiro = this.temTalentoId("cloneVerdadeiro") || this.temAptidao("cloneVerdadeiro");
    const perfeito = this.temTalentoId("clonePerfeito") || this.temAptidao("clonePerfeito");
    if (!perfeito && !verdadeiro && !this.temAptidao("clone") && !this.temTalentoId("clone")) {
      ui.notifications?.warn("Clone exige a aptidão Clone (LB p. 76–79).");
      return { ok: false, motivo: "Sem a aptidão Clone." };
    }
    const plano = planoClone({ nivel: this.nivelAptidao("clone") || 1, tipo,
      quantidade, ativos: this.clonesAtivos().length,
      chakra: this.system.recursos?.chakra?.value ?? 0,
      vitalidade: this.system.recursos?.vitalidade?.value ?? 0,
      vitalidadeMax: this.system.recursos?.vitalidade?.max ?? 0,
      verdadeiro, perfeito, baika: this.modoAtivo("baika") });
    if (!plano.ok) { ui.notifications?.warn(plano.motivo); return plano; }
    const criar = globalThis.Actor?.create;
    if (typeof criar !== "function")
      return { ok: false, motivo: "Actor.create não está disponível; nenhum custo pago.", plano };
    // Pagamento único (Kage: Vitalidade + divisão do chakra).
    const update = {};
    if (plano.custoVitalidade)
      update["system.recursos.vitalidade.value"] =
        (this.system.recursos.vitalidade.value ?? 0) - plano.custoVitalidade;
    if (tipo === "kage")
      update["system.recursos.chakra.value"] = plano.chakraUsuarioDepois;
    else if (plano.custoChakra)
      update["system.recursos.chakra.value"] =
        (this.system.recursos.chakra.value ?? 0) - plano.custoChakra;
    if (Object.keys(update).length) await this.update(update);
    const base = typeof this.toObject === "function" ? this.toObject()
      : { name: this.name, type: this.type, system: this.system ?? {} };
    const cena = globalThis.canvas?.scene ?? null;
    const meuToken = [...(globalThis.canvas?.tokens?.controlled ?? [])]
      .find((tk) => tk.actor?.id === this.id)
      ?? [...(cena?.tokens ?? [])].find((tk) => tk.actorId === this.id) ?? null;
    const criados = [];
    try {
      for (let i = 0; i < plano.quantidade; i++) {
        const dados = JSON.parse(JSON.stringify(base));
        delete dados._id; delete dados.folder; delete dados.effects;
        delete dados.ownership; // sem ownership automática
        dados.name = `${this.name} — Clone${plano.quantidade > 1 ? ` ${i + 1}` : ""}`;
        dados.system = dados.system ?? {};
        dados.system.recursos = dados.system.recursos ?? {};
        dados.system.recursos.vitalidade = { value: plano.clone.vitalidade };
        dados.system.recursos.chakra = { value: plano.clone.chakra };
        dados.prototypeToken = { ...(dados.prototypeToken ?? {}),
          name: dados.name, actorLink: true };
        dados.flags = { "shinobi-no-sho": { cloneDe: {
          actorId: this.id ?? null, uuid: this.uuid ?? null, tipo,
          penalidadeTestes: plano.clone.penalidadeTestes,
          falhaHabilidadeCombate: plano.clone.falhaHabilidadeCombate,
          verdadeiro, perfeito } } };
        const clone = await criar(dados);
        let tokenId = null;
        if (cena && meuToken && typeof cena.createEmbeddedDocuments === "function") {
          try {
            const grade = cena.grid?.size ?? 50;
            const [token] = await cena.createEmbeddedDocuments("Token", [{
              actorId: clone.id, actorLink: true, name: dados.name,
              x: (meuToken.x ?? 0) + grade * (i + 1), y: meuToken.y ?? 0,
              texture: { src: clone.prototypeToken?.texture?.src ?? clone.img ?? "" }
            }]);
            tokenId = token?.id ?? null;
          } catch { /* cena não permite: ator fica, token é da mesa */ }
        }
        criados.push({ actorId: clone.id, tokenId,
          sceneId: tokenId ? (cena?.id ?? null) : null, tipo });
      }
    } catch (erro) {
      // Falha no meio: desfaz o que criou e devolve o pagamento.
      for (const c of criados) {
        try { await globalThis.game?.actors?.get(c.actorId)?.delete(); } catch { /* mesa */ }
      }
      const devolve = {};
      if (plano.custoVitalidade) devolve["system.recursos.vitalidade.value"] =
        this.system.recursos.vitalidade.value ?? 0;
      devolve["system.recursos.chakra.value"] =
        (this.system.recursos.chakra.value ?? 0)
        + (tipo === "kage" ? plano.clone.chakra * plano.quantidade : plano.custoChakra);
      try { await this.update(devolve); } catch { /* mesa confere */ }
      throw erro;
    }
    await this._setFlagAptidao("clonesAtivos", [...this.clonesAtivos(), ...criados]);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Clone",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> cria ${plano.quantidade} clone(s) (${escaparHtmlChat(tipo)}, LB p. 76–80): Vitalidade ${plano.clone.vitalidade}, chakra ${plano.clone.chakra}, ${plano.clone.penalidadeTestes} em todos os testes${plano.clone.falhaHabilidadeCombate ? "; Nível 2 falha em Habilidade de Combate" : ""}. Ator vinculado criado sem ownership automática${criados.some((c) => c.tokenId) ? " e token ao lado" : " (sem token na cena — arraste o ator)"}; posição/ações são da mesa.</p><p><button type="button" data-sns-dispensar-clones data-ator-id="${this.id}">Desfazer clones</button></p>`,
      flags: { "shinobi-no-sho": { tipo: "clones", atorId: this.id,
        atorUuid: this.uuid ?? "", criados, plano: { tipo,
          custoChakra: plano.custoChakra, custoVitalidade: plano.custoVitalidade,
          chakraClone: plano.clone.chakra }, estado: "aplicado" } },
      messageMode: "public" });
    return { ok: true, plano, criados };
  }

  /** Dispensa clones (ação livre, LB p. 76): apaga token+ator; Kage
   * devolve o chakra restante do clone. Sem reembolso do custo. */
  async dispensarClones({ actorIds = null } = {}) {
    const ativos = this.clonesAtivos();
    const alvos = actorIds ? ativos.filter((c) => actorIds.includes(c.actorId)) : ativos;
    let chakraDevolvido = 0;
    for (const c of alvos) {
      const clone = globalThis.game?.actors?.get(c.actorId) ?? null;
      if (c.tipo === "kage" && clone)
        chakraDevolvido += Math.max(0, clone.system?.recursos?.chakra?.value ?? 0);
      if (c.tokenId && c.sceneId) {
        try { await globalThis.game?.scenes?.get(c.sceneId)
          ?.deleteEmbeddedDocuments("Token", [c.tokenId]); } catch { /* sem permissão */ }
      }
      try { await clone?.delete(); } catch { /* sem permissão: mesa apaga */ }
    }
    await this._setFlagAptidao("clonesAtivos",
      ativos.filter((c) => !alvos.includes(c)));
    if (chakraDevolvido > 0)
      await this.update({ "system.recursos.chakra.value":
        Math.min(this.system.recursos.chakra.max ?? Infinity,
          (this.system.recursos.chakra.value ?? 0) + chakraDevolvido) });
    return { ok: true, dispensados: alvos.length, chakraDevolvido };
  }

  /** Desfazer criação pelo card: dispensa + devolve custo pago (delta). */
  static async desfazerClonesChat(msg) {
    return ShinobiActor._comTravaChat(msg, "desfazerClones", async () => {
      const f = msg?.flags?.["shinobi-no-sho"] ?? null;
      if (!f || f.tipo !== "clones" || f.estado !== "aplicado") return null;
      const ator = ShinobiActor._atorPorReferencia(f.atorUuid, f.atorId);
      if (!ator || !ShinobiActor._gateBotaoChat(ator, "desfazer os clones")) return null;
      await ator.dispensarClones({ actorIds: (f.criados ?? []).map((c) => c.actorId) });
      const update = {};
      if (f.plano?.custoChakra) update["system.recursos.chakra.value"] = Math.min(
        ator.system.recursos.chakra.max ?? Infinity,
        (ator.system.recursos.chakra.value ?? 0) + f.plano.custoChakra);
      if (f.plano?.custoVitalidade) update["system.recursos.vitalidade.value"] = Math.min(
        ator.system.recursos.vitalidade.max ?? Infinity,
        (ator.system.recursos.vitalidade.value ?? 0) + f.plano.custoVitalidade);
      if (Object.keys(update).length) await ator.update(update);
      try { await msg.update({ "flags.shinobi-no-sho.estado": "desfeito",
        content: `${msg.content ?? ""}<p>Clones desfeitos — custo devolvido.</p>` }); } catch { /* cartão */ }
      if (msg.flags?.["shinobi-no-sho"]) msg.flags["shinobi-no-sho"].estado = "desfeito";
      return { sucesso: true };
    });
  }

  /** Kyoudo acumulado guardado (flag) ou null. */
  kyoudoAcumulado() { return this._flagAptidao("kyoudoAcumulado"); }

  /** Acumula Kyoudo Kyouka (LB p. 80–81): estado até liberar num
   * ataque desarmado; custo = metade do Espírito, pago ao acumular. */
  async acumularKyoudo() {
    if (!this.temAptidao("kyoudoKyouka") && !this.temTalentoId("kyoudoKyouka")) {
      ui.notifications?.warn("Kyoudo Kyouka exige a aptidão (LB p. 80–81).");
      return { ok: false, motivo: "Sem Kyoudo Kyouka." };
    }
    if (this.kyoudoAcumulado()) {
      ui.notifications?.info("Kyoudo já acumulado — libere num ataque desarmado ou cancele.");
      return { ok: true, jaAcumulado: true, estado: this.kyoudoAcumulado() };
    }
    const estado = estadoKyoudo({ nivel: this.nivelAptidao("kyoudoKyouka") || 1,
      espirito: this.atributo("esp"), iryou: this.nivelPoderComum("iryou") });
    if (!(await this.gastarChakra(estado.custoChakra))) {
      ui.notifications?.warn(`Kyoudo: chakra insuficiente (${estado.custoChakra}).`);
      return { ok: false, motivo: "Chakra insuficiente." };
    }
    await this._setFlagAptidao("kyoudoAcumulado", estado);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Kyoudo Kyouka",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> acumula chakra (ação ${estado.acaoAcumular}, ${estado.custoChakra} de chakra — LB p. 80–81). Próximo ataque desarmado: dano base ${estado.danoBase} (substitui o cálculo padrão); alvo atingido testa Acrobacia Dif ${estado.difAcrobacia} para não cair. Liberação ocorre acertando ou não.</p>`,
      flags: { "shinobi-no-sho": { tipo: "kyoudo", atorId: this.id, estado } },
      messageMode: "public" });
    return { ok: true, estado };
  }

  /** Consome o Kyoudo acumulado (liberação/cancelamento): limpa o estado. */
  async liberarKyoudo() {
    const estado = this.kyoudoAcumulado();
    if (estado) await this._setFlagAptidao("kyoudoAcumulado", null);
    return estado;
  }

  /**
   * Técnicas de aptidão com conta fechada (planoTecnicaAptidao):
   * paga o custo, rola a resistência do alvo mirado quando há alvo
   * (Fascinar/Oiroke aplicam Fascinado via vínculo de genjutsu) e
   * posta o card. Sem alvo: card assistido com a Dif calculada.
   */
  async usarTecnicaAptidao(id, opts = {}) {
    if (!this.temAptidao(id) && !this.temTalentoId(id)) {
      ui.notifications?.warn(`Técnica exige a aptidão correspondente (${id}).`);
      return { ok: false, motivo: "Sem a aptidão." };
    }
    const alvo = opts.alvo ?? this._alvoMirado();
    const plano = planoTecnicaAptidao(id, {
      inteligencia: this.atributo("int"), ncAlvo: alvo?.system?.nivel ?? 0,
      disfarce: this.pericia("disfarce"), emCombate: !!globalThis.game?.combat,
      categoriaTamanho: opts.categoriaTamanho ?? 1, opcao: opts.opcao ?? "" });
    if (!plano.ok) { ui.notifications?.warn(plano.motivo); return plano; }
    if (plano.custoChakra > 0 && !(await this.gastarChakra(plano.custoChakra))) {
      ui.notifications?.warn(`Chakra insuficiente (${plano.custoChakra}).`);
      return { ok: false, motivo: "Chakra insuficiente." };
    }
    if (id === "trabalhoDuro")
      await this._setFlagAptidao("trabalhoDuroAtivo", plano.modificador);
    let resultado = null;
    if (alvo && plano.dif != null && typeof alvo.rollTeste === "function") {
      const res = await alvo.rollTeste(alvo.precisaoAtributo("int"),
        `Resistência (${id}) — Inteligência`, plano.dif);
      resultado = { sucesso: res.sucesso, total: res.roll.total };
      if (!res.sucesso && (id === "fascinar" || id === "oirokeNoJutsu")) {
        await alvo.aplicarGenjutsu("fascinado", { conjurador: this,
          fonte: id === "fascinar" ? "fascinar" : "oiroke",
          custo: plano.custoChakra, dif: plano.dif });
        if (id === "oirokeNoJutsu")
          try { await alvo.aplicarCondicao("fintado", { origem: this, beneficiario: this }); }
          catch { /* sem permissão: mesa aplica */ }
      }
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }), flavor: id,
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> usa <strong>${escaparHtmlChat(id)}</strong> (${plano.fonte})${plano.custoChakra ? ` — ${plano.custoChakra} de chakra` : ""}${plano.dif != null ? `; alvo testa Inteligência Dif ${plano.dif}` : ""}${resultado ? ` — ${resultado.sucesso ? "resistiu" : "não resistiu"} (${resultado.total})` : ""}. ${escaparHtmlChat(plano.nota ?? "")}</p>`,
      flags: { "shinobi-no-sho": { tipo: "tecnica-aptidao", tecnicaId: id,
        atorId: this.id, plano, resultado } },
      messageMode: "public" });
    return { ok: true, plano, resultado };
  }

  /**
   * Região efêmera de área (Scene Region v14) atrás do setting de
   * mundo regioesAreaEfemeras (nasce desligado): só com descritor
   * estruturado (forma do livro) e cena que permite; sem forma,
   * nenhuma região. Efêmera: flag marca p/ remoção ao resolver.
   */
  async criarRegiaoAreaEfemera(efeitoId, { nivelUsado = null, x = null, y = null } = {}) {
    let ligada = false;
    try { ligada = !!globalThis.game?.settings?.get("shinobi-no-sho", "regioesAreaEfemeras"); }
    catch { ligada = false; }
    if (!ligada) return { ok: false, motivo: "Regiões de área desligadas (setting do mestre)." };
    const descritor = descritorAreaEfeito(efeitoId, {
      espirito: this.atributo("esp"), inteligencia: this.atributo("int"), nivelUsado });
    if (!descritor) return { ok: false, motivo: "Sem forma de área no livro/catálogo — nenhuma região." };
    const cena = globalThis.canvas?.scene ?? null;
    if (!cena || typeof cena.createEmbeddedDocuments !== "function")
      return { ok: false, motivo: "Sem cena ativa que permita região." };
    const meuToken = [...(cena.tokens ?? [])].find((tk) => tk.actorId === this.id) ?? null;
    const ppm = (cena.grid?.size ?? 50) / (cena.grid?.distance ?? 1);
    const shape = shapeRegiaoArea(descritor, {
      x: x ?? meuToken?.x ?? 0, y: y ?? meuToken?.y ?? 0, pixelsPorMetro: ppm });
    const { _notaAngulo, ...shapeLimpo } = shape;
    try {
      const [regiao] = await cena.createEmbeddedDocuments("Region", [{
        name: `Área — ${efeitoId} (${this.name})`,
        shapes: [shapeLimpo],
        flags: { "shinobi-no-sho": { areaEfemera: { efeitoId,
          atorId: this.id, descritor } } }
      }]);
      return { ok: true, regiao, descritor };
    } catch (erro) {
      return { ok: false, motivo: `Cena não permitiu criar a região: ${erro?.message ?? erro}` };
    }
  }

  /** Remove regiões efêmeras de área deste ator na cena ativa. */
  async removerRegioesAreaEfemeras() {
    const cena = globalThis.canvas?.scene ?? null;
    if (!cena) return { ok: false, removidas: 0 };
    const ids = [...(cena.regions ?? [])]
      .filter((r) => r.flags?.["shinobi-no-sho"]?.areaEfemera?.atorId === this.id)
      .map((r) => r.id);
    if (ids.length) {
      try { await cena.deleteEmbeddedDocuments("Region", ids); }
      catch { return { ok: false, removidas: 0 }; }
    }
    return { ok: true, removidas: ids.length };
  }


  /** v2.22.0 — Bunbun Baika no Jutsu (LB p. 152–153): ação livre, sem custo de chakra (o livro não declara custo). Expande braço/perna para Grande: alcance CC 2 m e +1 em Força no dano; +1 de precisão em atropelar, empurrar, agarrar e derrubar; não cumulativo com o bônus de outras manobras. O efeito dura até o próximo ataque/manobra (consumido em rollAtaque/rollManobraEspecial). */
  async ativarBunbunBaika() {
    const nivel = this.nivelBaikaNinpou();
    if (nivel < 3) return { ok: false, motivo: "O Bunbun Baika no Jutsu exige Baika Ninpou Nv 3 (LB p. 152–153)." };
    if (!this.temAptidao("lutador")) return { ok: false, motivo: "O Bunbun Baika no Jutsu exige a aptidão Lutador (LB p. 152–153)." };
    if (this.modoAtivo("bunbunBaika")) return { ok: false, motivo: "O Bunbun Baika já está ativo." };
    const modos = { ...lerModos(this) };
    modos.bunbunBaika = { ativo: true };
    await this._gravarModos(modos);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Bunbun Baika no Jutsu — ativado",
      content: `<p>Bunbun Baika no Jutsu (LB p. 152–153): braço/perna expandido para Grande — alcance CC 2 m e +1 em Força no dano; +1 de precisão em atropelar, empurrar, agarrar e derrubar. Use antes do ataque/manobra; o efeito se encerra após o uso.</p>`,
      flags: { "shinobi-no-sho": { tipo: "modo", modo: "bunbunBaika" } },
      messageMode: "public"
    });
    return { ok: true };
  }

  /** v2.22.0 — Nikudan Sensha (LB p. 152): Nv 2 do Baika Ninpou, pré-requisito Lutador; ação completa, instantâneo. Funciona como atropelar com investida, dano de um ataque corporal comum; o alvo tem direito a teste de Vigor para não ser derrubado (Dif 2 + CC). Custo: 1 (Sensha) + custo do Baika (1, se o Baika não estiver ativo — "custo do Sensha 1 + Baika"). */
  async rollNikudanSensha() {
    const nivel = this.nivelBaikaNinpou();
    if (nivel < 2) return { ok: false, motivo: "O Nikudan Sensha exige Baika Ninpou Nv 2 (LB p. 152)." };
    if (!this.temAptidao("lutador")) return { ok: false, motivo: "O Nikudan Sensha exige a aptidão Lutador (LB p. 152)." };
    const baikaAtivo = this.modoAtivo("baika");
    const custo = baikaAtivo ? 1 : 2;
    if (!(await this.gastarChakra(custo))) return { ok: false, motivo: `Sem chakra (${custo}) para o Nikudan Sensha.` };
    if (!baikaAtivo) {
      const modos = { ...lerModos(this) };
      modos.baika = { ativo: true, tamanhoId: null, nivel, custoChakra: 1 };
      await this._gravarModos(modos);
    }
    // Atropelar com investida: CC com +1 (investida, LB p. 263–264);
    // o −2 da manobra especial é removido pelo Lutador (LB p. 267–
    // 268); o defensor ganha +1 por categoria maior (LB p. 267–268)
    // e o bônus geral de ataque por tamanho (LB p. 272) entra em
    // rollAtaque (decisão L2: as duas regras valem juntas).
    const alvoTamanhoId = this._alvoMiradoTamanhoId();
    const difDefesa = alvoTamanhoId ? Math.max(0, indiceTamanho(alvoTamanhoId) - indiceTamanho(this.tamanhoEfetivoId())) : 0;
    const difBase = this._difAlvoMirado();
    const difAlvo = difBase === null ? null : difBase + difDefesa;
    const res = await this.rollAtaque("cc", {
      difAlvo, danoBase: this.danoBaseCorporal(0), label: "Nikudan Sensha",
      bonusPrecisao: 1,
      nota: `Nikudan Sensha (LB p. 152): atropelar com investida — dano de um ataque corporal comum; custo ${custo} de chakra (1 Sensha + ${baikaAtivo ? 0 : 1} Baika${baikaAtivo ? "" : " — o Baika fica ativo até o jogador desativar"}).${difDefesa > 0 ? ` Alvo maior: +${difDefesa} na defesa (LB p. 267–268).` : ""} O alvo tem direito a um teste de Vigor para não ser derrubado (Dif 2 + CC).`
    });
    return { ...res, ok: true };
  }

  /** v2.22.0 — Choudan Bakugeki (LB p. 152–153): Nv 4 do Baika Ninpou, pré-requisitos Corpulência + Resiliência; ação padrão, alcance toque, instantâneo, custo 3 de chakra. Exige estar no Modo Chou (Controle de Caloria, LB p. 154). Dano comum de ataque corpo a corpo +3 de dano base. Não pode ser usada com o aumento de tamanho do Baika no Jutsu (Nv 7: pode usar com o aumento; Nv 8+: +1 de bônus de dano adicional por nível de poder com o aumento — +4 no Nv 8, +5 no Nv 9...). */
  async rollChoudanBakugeki() {
    const nivel = this.nivelBaikaNinpou();
    if (nivel < 4) return { ok: false, motivo: "O Choudan Bakugeki exige Baika Ninpou Nv 4 (LB p. 152–153)." };
    if (!this.temCorpulencia()) return { ok: false, motivo: "O Choudan Bakugeki exige Corpulência (LB p. 152–153)." };
    if (!this.temTalentoId("resiliencia")) return { ok: false, motivo: "O Choudan Bakugeki exige Resiliência (LB p. 152–153)." };
    if (!this.modoAtivo("modoChou")) return { ok: false, motivo: "O Choudan Bakugeki exige estar no Modo Chou (Controle de Caloria, LB p. 154)." };
    const baikaAtivo = this.modoAtivo("baika");
    if (baikaAtivo && nivel < 7) return { ok: false, motivo: "O Choudan Bakugeki não pode ser usado com o aumento de tamanho do Baika no Jutsu antes do Nv 7 (LB p. 152–153) — desative o Baika ou suba para o Nv 7." };
    if (!(await this.gastarChakra(3))) return { ok: false, motivo: "Sem chakra (3) para o Choudan Bakugeki." };
    const bonusDano = 3 + (baikaAtivo ? Math.max(0, nivel - 7) : 0);
    const res = await this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(), danoBase: this.danoBaseCorporal(0) + bonusDano,
      label: "Choudan Bakugeki",
      nota: `Choudan Bakugeki (LB p. 152–153): dano comum de ataque corpo a corpo +${bonusDano} de dano base; custo 3 de chakra; alcance Toque; exige Modo Chou.${baikaAtivo ? " Com o aumento de tamanho do Baika (Nv 7+)." : ""}`
    });
    return { ...res, ok: true };
  }

  /** v2.22.0 — Membros de Ferro (H2 p. 67–69): Nv 4 do Jiton II, pré-requisito Manto de Areia de Ferro. Membros de Areia de Ferro com tamanho Grande; seguem a regra de Tamanho das Criaturas (LB p. 272) para os parâmetros aplicáveis, inclusive alcance corpo a corpo. Atacar com um membro é teste de CD contra a defesa do alvo, com 3 de dano de arma, energizados; no cálculo de dano, soma o bônus de Força por tamanho ao nível de Espírito (decisão L4: dano = (Espírito + bônus de Força por tamanho) ÷ 2 + dano de arma). Não podem ser usados em manobras especiais. Custo 1 de chakra por membro; duração sustentada. Nv 6: viram Asas (Voo = Espírito; armas naturais medianas de corte, dano −1). Nv 8: tamanho Enorme e dano de arma 4. Nv 10: dano de arma 6. */
  async rollMembrosDeFerro() {
    const nivel = this.nivelHijutsu("jiton2");
    if (nivel < 4) return { ok: false, motivo: "Os Membros de Ferro exigem Jiton II Nv 4 (H2 p. 67–69)." };
    // O Manto de Areia de Ferro é pré-requisito do livro; a ativação
    // do Manto não é rastreada pelo sistema (TODO) — o jogador
    // confirma que o Manto está ativo antes de usar.
    if (!(await this.gastarChakra(1))) return { ok: false, motivo: "Sem chakra (1) para criar um Membro de Ferro." };
    const tamanhoMembro = nivel >= 8 ? "enorme" : "grande";
    const bonusForca = tamanhoPorId(tamanhoMembro)?.forcaVigor ?? 1;
    const danoArma = nivel >= 10 ? 6 : nivel >= 8 ? 4 : 3;
    const danoBase = Math.max(0, Math.ceil((this.atributo("esp") + bonusForca) / 2) + danoArma);
    const alcance = tamanhoPorId(tamanhoMembro)?.alcanceCC ?? 2;
    const res = await this.rollAtaque("cd", {
      difAlvo: this._difAlvoMirado("cd"), danoBase, label: "Membros de Ferro (Jiton II)",
      tamanhoAtacanteId: tamanhoMembro,
      nota: `Membros de Ferro (H2 p. 67–69): membro de Areia de Ferro tamanho ${tamanhoMembro === "enorme" ? "Enorme" : "Grande"} (alcance CC ${alcance} m); teste de CD contra a defesa do alvo; dano = (Espírito + bônus de Força por tamanho) ÷ 2 + dano de arma ${danoArma}; custo 1 de chakra por membro; duração sustentada. Não podem ser usados em manobras especiais.${nivel >= 6 ? " Nv 6+: os membros podem virar Asas (Voo = Espírito; armas naturais medianas de corte, dano −1) — o jogador aplica." : ""}`
    });
    return { ...res, ok: true };
  }

  /** v2.22.0 — Golem de Pedra (H2 p. 73–74): efeito Nv 7 do Jinton; ação Movimento, alcance Pessoal, duração Contínua, sem selos; o livro não declara custo de chakra. Golem de tamanho Grande, com o dobro da dureza comum do poder; segue Comandar Parceiro mas é controlado diretamente (sem mente — imune a Genjutsus e técnicas mentais); pode usar qualquer técnica de Doton com suas ações. Precisões dos testes iguais às do personagem, com −3 de precisão, com aplicação dos modificadores de tamanho; ataque corporal causa dano comum do poder −2. Restaurar: uma ação livre renova totalmente a dureza perdida, uma única vez por golem. Nv 10: tamanho Enorme, comandado por ações livres, duração contínua. */
  async criarGolemDePedra() {
    const nivel = this.nivelHijutsu("jinton");
    if (nivel < 7) return { ok: false, motivo: "O Golem de Pedra exige Jinton Nv 7 (H2 p. 73–74)." };
    const esp = this.atributo("esp");
    const tamanhoId = nivel >= 10 ? "enorme" : "grande";
    const tamanhoNome = tamanhoPorId(tamanhoId)?.nome ?? "Grande";
    // Dureza comum do poder (Doton/Ninpou, LB p. 91): nível usado +
    // Espírito ÷ 2; o golem tem o dobro.
    const dureza = 2 * (nivel + Math.floor(esp / 2));
    const criar = globalThis.Actor?.create;
    if (typeof criar !== "function") return { ok: false, motivo: "Actor.create não está disponível." };
    const atributos = {};
    for (const a of ATRIBUTOS) atributos[a.id] = { valor: this.atributo(a.id) ?? 0, outro: 0 };
    const golem = await criar({
      name: `Golem de Pedra — ${this.name}`,
      type: "npc",
      img: "systems/shinobi-no-sho/assets/retrato-padrao.svg",
      system: {
        tamanho: tamanhoNome,
        nivel: this.system.nivel ?? 4,
        atributos,
        recursos: { dureza },
        identidade: { nome: `Golem de Pedra — ${this.name}` }
      }
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Golem de Pedra — criado (Jinton)",
      content: `<p>Golem de Pedra criado (H2 p. 73–74): tamanho ${tamanhoNome}, dureza ${dureza} (dobro da dureza comum do poder). Precisões iguais às do personagem, com −3 de precisão e os modificadores de tamanho; ataque corporal causa o dano comum do poder −2. Sem mente — imune a Genjutsus e técnicas mentais; pode usar qualquer técnica de Doton com suas ações. Restaurar (1×/golem, ação livre): renova totalmente a dureza perdida.${nivel >= 10 ? " Nv 10: tamanho Enorme, comandado por ações livres, duração contínua." : ""}</p>`,
      flags: { "shinobi-no-sho": { tipo: "golemPedra", nivel } },
      messageMode: "public"
    });
    return { ok: true, golem, tamanhoId, dureza };
  }

  /** v2.22.0 — Montaria de Argila (H2 p. 76–80): efeito Nv 2 do Kibaku Nendo, pré-requisitos Lidar com Animais 4, ou Ciências Naturais 6, ou Mecanismo 6; ação Padrão, custo 5 de chakra. Montaria Especial de tamanho Grande, até 2 pessoas; dureza zero e absorção 8 por nível de Arte; deslocamento 10 + metade do nível em Arte + Modificador de Tamanho. Nv 5: tamanho Enorme (até 5 pessoas) e perícia Voo igual ao nível de Arte. */
  async criarMontariaArgila() {
    const nivel = this.nivelHijutsu("kibakuNendo");
    if (nivel < 2) return { ok: false, motivo: "A Montaria exige Kibaku Nendo Nv 2 (H2 p. 76–80)." };
    const arte = this.pericia("arte");
    const okReq = this.pericia("lidarAnimais") >= 4 || this.pericia("ciencias") >= 6 || this.pericia("mecanismos") >= 6;
    if (!okReq) return { ok: false, motivo: "A Montaria exige Lidar com Animais 4, ou Ciências Naturais 6, ou Mecanismo 6 (H2 p. 76–80)." };
    if (!(await this.gastarChakra(5))) return { ok: false, motivo: "Sem chakra (5) para criar a Montaria." };
    const tamanhoId = nivel >= 5 ? "enorme" : "grande";
    const tamanhoNome = tamanhoPorId(tamanhoId)?.nome ?? "Grande";
    const absorcaoMax = 8 * arte;
    const criar = globalThis.Actor?.create;
    if (typeof criar !== "function") return { ok: false, motivo: "Actor.create não está disponível." };
    const montaria = await criar({
      name: `Montaria de Argila — ${this.name}`,
      type: "npc",
      img: "systems/shinobi-no-sho/assets/retrato-padrao.svg",
      system: {
        tamanho: tamanhoNome,
        nivel: this.system.nivel ?? 4,
        recursos: { absorcao: { value: absorcaoMax, max: absorcaoMax }, dureza: 0 },
        identidade: { nome: `Montaria de Argila — ${this.name}` }
      }
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Montaria de Argila — criada (Kibaku Nendo)",
      content: `<p>Montaria de Argila criada (H2 p. 76–80): tamanho ${tamanhoNome}, até ${nivel >= 5 ? 5 : 2} pessoas; dureza zero, absorção ${absorcaoMax} (8 × Arte ${arte}); deslocamento 10 + ${Math.floor(arte / 2)} (½ Arte) + modificador de tamanho.${nivel >= 5 ? " Nv 5: perícia Voo igual ao nível de Arte." : ""}</p>`,
      flags: { "shinobi-no-sho": { tipo: "montariaArgila", nivel } },
      messageMode: "public"
    });
    return { ok: true, montaria, tamanhoId, absorcaoMax };
  }

  /** v2.22.0 — Divisão Animal (H1 p. 69): quando a Vitalidade do Cachorro Quimera chega a zero, em vez de morrer ele se divide em duas criaturas idênticas, porém de tamanho inferior — sem custo de chakra ou ações, diminuindo a categoria de tamanho em 1 nível; repete-se; não pode se dividir abaixo de Médio (se a Vitalidade chegar a zero nesse tamanho, morre). Verificação pura (sem criar nada) — a criação vive em dividirCachorroQuimera(). */
  divisaoAnimal() {
    if (this.type !== "invocacao") return { podeDividir: false, motivo: "A Divisão Animal só vale para invocações (Cachorro Quimera, H1 p. 69)." };
    if ((this.system.kuchiyose?.especie ?? "") !== "cachorroQuimera") return { podeDividir: false, motivo: "Só o Cachorro Quimera se divide (H1 p. 69)." };
    if ((this.system.recursos?.vitalidade?.value ?? 0) > 0) return { podeDividir: false, motivo: "O Cachorro Quimera só se divide quando a Vitalidade chega a zero (H1 p. 69)." };
    const idx = indiceTamanho(this.tamanhoEfetivoId());
    if (idx <= 4) return { podeDividir: false, motivo: "O Cachorro Quimera não pode se dividir abaixo de Médio (H1 p. 69)." };
    const novo = TAMANHOS[idx - 1];
    return { podeDividir: true, novoTamanhoId: novo.id, novoTamanhoNome: novo.nome };
  }

  /** v2.22.0 — Executa a Divisão Animal: cria duas cópias do Cachorro Quimera com o tamanho 1 categoria menor. Decisão L6: as cópias começam com a Vitalidade cheia (o máximo do novo tamanho) — o livro diz que são "idênticas, porém de tamanho inferior" e não declara a Vitalidade das cópias; começar com 0 faria a divisão se repetir na hora até Médio, o que esvazia a regra. */
  async dividirCachorroQuimera() {
    const chk = this.divisaoAnimal();
    if (!chk.podeDividir) return { ok: false, motivo: chk.motivo };
    const criar = globalThis.Actor?.create;
    if (typeof criar !== "function") return { ok: false, motivo: "Actor.create não está disponível." };
    const especie = especiePorId(this.system.kuchiyose?.especie ?? "");
    const nc = this.system.nivel ?? 4;
    const vigNovo = (this.atributo("vig") ?? 0) + (tamanhoPorId(chk.novoTamanhoId)?.forcaVigor ?? 0);
    const novoMax = vitalidadeMaximaInvocacao(vigNovo, nc, especie);
    const base = typeof this.toObject === "function"
      ? this.toObject()
      : { name: this.name, type: this.type, system: (globalThis.foundry?.utils?.deepClone ?? ((o) => JSON.parse(JSON.stringify(o, (k, v) => (k === "parent" ? undefined : v)))))(this.system ?? {}) };
    const copias = [];
    for (let i = 0; i < 2; i++) {
      const dados = JSON.parse(JSON.stringify(base));
      delete dados._id;
      dados.name = `${this.name} (divisão ${i + 1})`;
      dados.system = dados.system ?? {};
      dados.system.tamanho = chk.novoTamanhoNome;
      dados.system.recursos = dados.system.recursos ?? {};
      dados.system.recursos.vitalidade = { ...(dados.system.recursos.vitalidade ?? {}), value: novoMax, max: novoMax };
      copias.push(await criar(dados));
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Divisão Animal — Cachorro Quimera (Rinnegan)",
      content: `<p>O Cachorro Quimera se dividiu em duas criaturas idênticas, de tamanho ${chk.novoTamanhoNome} (H1 p. 69) — Vitalidade ${novoMax}/${novoMax} cada. A divisão se repete se a Vitalidade de uma cópia chegar a zero; abaixo de Médio, morre.</p>`,
      flags: { "shinobi-no-sho": { tipo: "divisaoAnimal", novoTamanhoId: chk.novoTamanhoId } },
      messageMode: "public"
    });
    return { ok: true, novoTamanhoId: chk.novoTamanhoId, novoMax, copias };
  }

  /** v2.22.0 — Despachante dos botões "Usar" dos efeitos de tamanho no HUD (poderes.hbs): Nikudan Sensha, Bunbun Baika, Choudan Bakugeki, Membros de Ferro, Golem de Pedra e Montaria. */
  async usarEfeitoTamanho(efeitoId) {
    switch (efeitoId) {
      case "nikudanSensha": return this.rollNikudanSensha();
      case "bunbunBaika": return this.ativarBunbunBaika();
      case "choudanBakugeki": return this.rollChoudanBakugeki();
      case "membrosDeFerro": return this.rollMembrosDeFerro();
      case "golemDePedra": return this.criarGolemDePedra();
      case "montaria": return this.criarMontariaArgila();
      default: return { ok: false, motivo: `Efeito de tamanho "${efeitoId}" sem uso implementado.` };
    }
  }

  /** Corrida (LB p. 38, perícia Atletismo): com uma ação completa, teste de Atletismo; o deslocamento aumenta em 1 m por ponto do resultado. Retorna {res, resultado, distancia}. */
  /**
   * Corrida (LB p. 38): teste de Atletismo; deslocamento + resultado.
   * v2.20.0 — Voo Rápido (H1 p. 59): com a flag vooRapido (1 PK pago
   * em usarEfeitoPk), a Corrida usa Espírito no lugar de Atletismo;
   * a flag é consumida no uso (vale uma manobra Corrida).
   */
  async rollCorrida({ usarEspirito = false } = {}) {
    const deslocamento = this.system.derivados?.deslocamento ?? 10;
    const vooRapido = usarEspirito || !!this._flagKami("vooRapido");
    if (vooRapido) await this._gravarFlagKami("vooRapido", false);
    const nivelTeste = vooRapido ? this.atributo("esp") : this.periciaEfetiva("atletismo");
    const rotulo = vooRapido ? "Corrida (Espírito — Voo Rápido, H1 p. 59)" : "Corrida (Atletismo)";
    const res = await this.rollTeste(nivelTeste, rotulo, null);
    const resultado = res.roll?.total ?? 0;
    const distancia = deslocamento + resultado;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Corrida — deslocamento (LB p. 38)",
      content: `<p>Deslocamento base ${deslocamento} m + ${resultado} m (resultado do teste) = <strong>${distancia} m</strong> nesta rodada. A Investida exige ao menos 3 m em linha reta (LB p. 263–264).</p>`,
      flags: { "shinobi-no-sho": { tipo: "corrida", resultado, distancia } },
      messageMode: "public"
    });
    return { res, resultado, distancia };
  }

  /**
   * Localizar um alvo oculto (LB p. 41 e p. 273): teste de Procurar resistido pela Furtividade do alvo (Dif 9 + Furtividade). Sem alvo ou sem Furtividade do alvo, o teste usa a Dif informada (opts.dif) — o mestre informa o valor. Retorna {res, sucesso}.
   */
  async rollLocalizar(alvo = null, opts = {}) {
    let dif = opts.dif ?? null;
    let furtividade = null;
    if (alvo && typeof alvo.pericia === "function") {
      furtividade = typeof alvo.periciaEfetiva === "function" ? alvo.periciaEfetiva("furtividade") : alvo.pericia("furtividade");
      dif = 9 + furtividade;
    }
    const res = await this.rollTeste(this.periciaEfetiva("procurar"), "Localizar (Procurar)", dif);
    return { res, sucesso: dif !== null ? (res.roll?.total ?? 0) >= dif : null, dif };
  }

  /* --- v1.9.0 — Configurações (planilha, aba CONFIGURAÇÕES; GAS p. 88–99) --- */

  /** Configurações do ator (variáveis manuais; os toggles de regras opcionais são legados — v2.17.0 lê as regras de game.settings). */
  configuracoes() {
    return this.system.configuracoes ?? {};
  }

  /** PP por NC (2 padrão, LB p. 31; 3 GAS p. 88–89; 4 planilha). v2.17.0 — configuração de MUNDO (game.settings, só o mestre altera); o campo da ficha é só o fallback legado. */
  ppPorNC() { return ppPorNCValido(opcaoMundo("pontosPoderPorNC", this.configuracoes().ppPorNC)); }

  /** Regra opcional ativa? v2.17.0 — lê a configuração de MUNDO (game.settings, só o mestre altera); o toggle da ficha é só o fallback legado. */
  opcaoAtiva(id) { return !!opcaoMundo(id, this.configuracoes()[id]); }

  /** Contexto de posse para as ativações automáticas (nomes normalizados). */
  _contextoAtivacoes() {
    const norm = (s) => (s ?? "").trim();
    return {
      talentos: this.aptidoes().map((i) => norm(i.name)),
      hijutsus: this.hijutsus().map((i) => norm(i.name)),
      cla: norm(this.system.identidade?.cla),
      campos: {
        "kugutsu.receptaculo": (this.system.kugutsu?.receptaculo?.parcial ?? false)
          || (this.system.kugutsu?.receptaculo?.completa ?? false)
      }
    };
  }

  /**
   * Ativações automáticas da aba Configurações, com o estado de cada
   * uma — aptidões não restritas, restritas e recursos extras. A
   * posse ativa sozinha; nenhum toggle manual é necessário.
   */
  ativacoesAutomaticas() {
    const ctx = this._contextoAtivacoes();
    return {
      naoRestritas: ativacoesDaTabela(ATIVACOES_APTIDOES_NAO_RESTRITAS, ctx),
      restritas: ativacoesDaTabela(ATIVACOES_RESTRITAS, ctx),
      recursosExtras: ativacoesDaTabela(RECURSOS_EXTRAS_CONFIG, ctx)
    };
  }

  /** Recursos extras disponíveis (fonte presente na ficha). */
  recursosExtrasDisponiveis() {
    return this.ativacoesAutomaticas().recursosExtras.filter((r) => r.ativo);
  }

  /**
   * Recursos especiais com o estado automático (posse) + manual.
   * O `max` vem dos derivados (prepareDerivedData); aqui só o estado.
   */
  recursosEspeciaisAtivos() {
    const auto = recursosEspeciaisAutomaticos(this.items ?? [], claIdDoAtor(this));
    const re = this.system.recursosEspeciais ?? {};
    const nomes = { ps: "Pontos Suika", pk: "Pontos Kami", senjutsu: "Chakra Senjutsu", kujaku: "Pontos de Saúde (Kujaku)", jiongu: "Corações do Jiongu" };
    return Object.keys(nomes).map((id) => ({
      id, nome: nomes[id],
      ativo: !!(re[id]?.ativo || auto[id]),
      automatico: !!auto[id],
      max: re[id]?.max ?? 0,
      value: re[id]?.value ?? 0
    }));
  }

  /** Sensor ativo: derivado da posse da aptidão/efeito Sensor
   * (LB p. 56–83). v2.40.4 — a caixa manual saiu da ficha (pedido
   * do usuário): quem é sensor fica registrado ao adquirir algum
   * sensor; o campo system.recursos.sensor fica no schema, oculto,
   * para o incremento futuro de visões extras. */
  temSensor() {
    return recursosEspeciaisAutomaticos(this.items ?? [], "").sensor;
  }

  /**
   * v3.20.0 — Onda 11: fonte única de sentidos {tem, ligado,
   * alcance} por snsId (sensores.mjs). Aqui só o adaptador de posse
   * (helpers existentes) + estado manual em flags.sentidos; a regra
   * de alcance/custo/desligamento vive no módulo puro. Sem
   * identidade/quantidade em nenhum sentido (decisões 2026-12-13).
   */
  sentidos() {
    const itens = [...(this.items ?? [])];
    const noContainer = (id) => itens.some((i) =>
      efeitosEscolhidosItem(i).includes(id));
    const tem = (id) => this.temTalentoId(id) || noContainer(id);
    const nivelEfeito = (id, padrao) => Math.max(0, ...itens
      .filter((i) => efeitosEscolhidosItem(i).includes(id)
        || idAptidaoItem(i) === id)
      .map((i) => i.system?.nivelComprado ?? i.system?.nivel ?? padrao));
    const itemSensor = itens.find((i) => i.type === "talento"
      && (idAptidaoItem(i) === "sensor"
        || (!idAptidaoItem(i)
          && (i.name ?? "").trim().toLowerCase() === "sensor"))) ?? null;
    const jin = this.jinchuuriki();
    const sentidosAnulados = [];
    for (const e of this.effects?.values() ?? []) {
      if (!condicaoVigente(e)) continue;
      const flag = e.flags?.["shinobi-no-sho"]?.condicao ?? {};
      const anulado = flag.sentidoAnulado ?? flag.genjutsu?.sentidoAnulado;
      if (anulado) sentidosAnulados.push(String(anulado));
    }
    return sentidosDoAtor({
      rastrear: this.pericia("rastrear"),
      espirito: this.atributo("esp"),
      posse: {
        sensorVariante: itemSensor
          ? (resolverEscolhaAptidao(itemSensor)?.valor ?? "") : null,
        hakken: tem("hakkenNoJutsu"), kagura: tem("kaguraShingan"),
        byakugan: tem("byakugan"), sharingan: tem("sharinganNv1"),
        rinnegan: tem("rinneganAptidao"),
        mentesNivel: nivelEfeito("shindenshin", 3),
        audicao: tem("sensibilidadeAuditiva"), osekkai: tem("osekkai"),
        papeisNivel: tem("shikigamiNoMaiNivel2") ? 2
          : (tem("shikigamiNoMaiNivel1") ? 1 : 0),
        senjutsuNivel: this.nivelSenjutsu(),
        kurama: jin.bijuuId === "kyuubi" && jin.nivel >= 10,
        // v3.39.0 (Onda 30): id estável manda (equipamentoId/snsId
        // sns.item.samehada, H1 p. 90–92); nome só legado/manual.
        samehada: itens.some((i) =>
          i.system?.equipamentoId === "samehada"
          || i.system?.snsId === "sns.item.samehada"
          || (semIdEquipamento(i) && (i.name ?? "").trim().toLowerCase() === "samehada"))
      },
      modos: lerModos(this),
      modoJinchuuriki: jin.item?.system?.modoJinchuuriki ?? "",
      estado: this.flags?.["shinobi-no-sho"]?.sentidos ?? {},
      statuses: this._statusesCondicoesVigentes().statuses,
      sentidosAnulados
    });
  }

  /** Sentido possuído pelo snsId (ou null). */
  sentido(snsId) {
    return this.sentidos().find((s) => s.snsId === snsId) ?? null;
  }

  /**
   * v3.20.0 — Liga/desliga sentido alternável (Sensor/Solo/Hakken/
   * Mentes/Kagura ativo/Audição/Osekkai), cobrando o custo do livro
   * ao ligar (Kagura ativo: custo não consta, não cobra — TODO).
   * Sentido de modo (Byakugan/Senjutsu/Kurama/…) liga pelo modo.
   * Card público só diz ligado/desligado + alcance: nunca quem foi
   * detectado (identidade/quantidade fora, decisão vigente).
   */
  async alternarSentido(snsId, { silencioso = false, ambienteForte = false } = {}) {
    const s = this.sentido(snsId);
    if (!s?.tem) return { ok: false, motivo: "Sentido não possuído." };
    if (s.usavel) return this.usarOlfato({ ambienteForte });
    if (!s.alternavel)
      return { ok: false, motivo: `${s.nome}: liga pelo modo/condição própria, não por este botão.` };
    const ligar = s.uso === "passivo-ativo" ? !s.ativo : !s.ligado;
    if (ligar && s.desligadoPor)
      return { ok: false, motivo: `${s.nome} desligado por condição: ${s.desligadoPor}.` };
    if (ligar && s.custoChakra > 0 && !(await this.gastarChakra(s.custoChakra))) {
      ui.notifications?.warn(`Sem chakra (${s.custoChakra}) para ligar ${s.nome}.`);
      return { ok: false, motivo: "Sem chakra." };
    }
    const estado = { ...(this.flags?.["shinobi-no-sho"]?.sentidos ?? {}) };
    estado[snsId] = { ligado: ligar };
    try { await this.setFlag("shinobi-no-sho", "sentidos", estado); }
    catch { await this.update({ "flags.shinobi-no-sho.sentidos": estado }); }
    await this.sincronizarSentidosToken();
    if (!silencioso) {
      const depois = this.sentido(snsId);
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: s.nome,
        content: `<p><strong>${escaparHtmlChat(s.nome)}</strong> ${ligar ? "ligado" : "desligado"}`
          + `${depois?.alcance != null ? ` — alcance ${depois.alcance} m` : ""}`
          + `${ligar && s.custoChakra > 0 ? ` (${s.custoChakra} de chakra)` : ""} (${s.fonte}).`
          + ` Localização exata sem identidade nem quantidade de chakra.</p>`
          + (s.todo ? `<p><em>TODO assistido: ${escaparHtmlChat(s.todo)}</em></p>` : ""),
        flags: { "shinobi-no-sho": { tipo: "sentido", snsId, ligado: ligar } },
        messageMode: "public"
      });
    }
    return { ok: true, ligado: ligar };
  }

  /**
   * v3.20.0 — Sensor Limitado (olfato), LB p. 83 + decisão vigente:
   * 3 de chakra, Rastrear Dif 20 (30 ambiente forte), resultado
   * sussurrado SÓ ao mestre (sente ou não presença no alcance, sem
   * identidade/quantidade); card público não revela o resultado.
   * Entrou alguém novo no alcance = usar de novo (foto do momento).
   */
  async usarOlfato({ ambienteForte = false } = {}) {
    const s = this.sentido("sns.aptidao.sensor.olfato");
    if (!s?.tem) return { ok: false, motivo: "Sem Sensor Limitado (olfato)." };
    if (s.desligadoPor)
      return { ok: false, motivo: `Olfato desligado por condição: ${s.desligadoPor}.` };
    if (!(await this.gastarChakra(s.custoChakra))) {
      ui.notifications?.warn(`Sem chakra (${s.custoChakra}) para usar o olfato.`);
      return { ok: false, motivo: "Sem chakra." };
    }
    const dif = difOlfato({ ambienteForte });
    const res = await this.rollPericia("rastrear",
      { dif, label: "Sensor Limitado (olfato) — Rastrear", semMensagem: true });
    // Presença no alcance (binário, sem identidade/quantidade;
    // hidden nunca conta — sem revelar hidden por padrão).
    let presenca = null;
    try {
      const meu = (globalThis.canvas?.tokens?.placeables ?? [])
        .find((t) => t.actor?.id === this.id);
      if (meu && s.alcance !== null) {
        const grid = globalThis.canvas?.grid?.size ?? 50;
        presenca = (globalThis.canvas.tokens.placeables ?? []).some((t) =>
          t !== meu && !t.document?.hidden
          && Math.hypot(t.center.x - meu.center.x, t.center.y - meu.center.y)
            / grid <= s.alcance);
      }
    } catch { presenca = null; }
    const resultado = !res.sucesso
      ? "teste falhou — não sente com segurança"
      : presenca === null
        ? "teste passou — presença no alcance é do mestre confirmar (sem token/cena p/ medir)"
        : presenca ? "sente presença no alcance" : "não sente ninguém no alcance";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Sensor Limitado (olfato) — resultado ao mestre",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> farejou (Rastrear ${res.roll?.total ?? "?"} × Dif ${dif}): ${resultado}. Sem identidade/quantidade (LB p. 83; decisão vigente).</p>`,
      whisper: ChatMessage.getWhisperRecipients("GM").map((u) => u.id),
      flags: { "shinobi-no-sho": { tipo: "olfato", snsId: s.snsId } }
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Sensor Limitado (olfato)",
      content: `<p><strong>${escaparHtmlChat(this.name)}</strong> usou o olfato (${s.custoChakra} de chakra, alcance ${s.alcance} m) — resultado ao mestre.</p>`,
      flags: { "shinobi-no-sho": { tipo: "sentido", snsId: s.snsId } },
      messageMode: "public"
    });
    return { ok: true, sucesso: res.sucesso, dif };
  }

  /**
   * v3.20.0 — Ponte ator→token dos sentidos de canvas, atrás do
   * setting de mundo sensoresCanvas (nasce desligado: com ele
   * desligado, nossos modos nascem enabled:false e nada muda no
   * mapa). Escreve só os modos sns* em token.detectionModes
   * (objeto por id, v14), preservando os demais; compara antes de
   * gravar (sem loop de update). Alcance em metros = unidades da
   * cena (grid 1 m do sistema). T em token só detectado: o núcleo
   * decide (verificar ao vivo); o fluxo de ataque já lê o alvo T.
   */
  async sincronizarSentidosToken() {
    let ligadoMundo = false;
    try {
      ligadoMundo = !!globalThis.game?.settings?.get("shinobi-no-sho", "sensoresCanvas");
    } catch { ligadoMundo = false; }
    const desejado = {};
    for (const modo of MODOS_DETECCAO_SNS) {
      const s = this.sentidos().find((x) => x.modoId === modo.id
        && x.tem && x.ligado && x.alcance !== null);
      desejado[modo.id] = {
        enabled: !!(ligadoMundo && s),
        range: s?.alcance ?? 0
      };
    }
    const tokens = (globalThis.canvas?.scene?.tokens ?? [])
      .filter((t) => t.actorId === this.id || t.actor?.id === this.id);
    let mudados = 0;
    for (const token of tokens) {
      const atuais = token.detectionModes ?? {};
      const novos = { ...atuais };
      let mudou = false;
      for (const [id, valor] of Object.entries(desejado)) {
        // Setting desligado e modo já desligado: não toca o token
        // (nada muda no mapa nem no documento).
        if (!ligadoMundo && !atuais[id]?.enabled) continue;
        if (atuais[id]?.enabled !== valor.enabled
          || (atuais[id]?.range ?? 0) !== valor.range) {
          novos[id] = valor; mudou = true;
        }
      }
      if (mudou && typeof token.update === "function") {
        try { await token.update({ detectionModes: novos }); mudados++; }
        catch { /* sem permissão neste cliente — mestre sincroniza */ }
      }
    }
    return { ok: true, ligadoMundo, tokens: tokens.length, mudados };
  }

  /* v2.26.2 — validarConfiguracoes() saiu com a aba Configurações:
   * o aviso de aptidões banidas já vivia em validarAptidoes() (que
   * validarCriacao() inclui) e o de Yin/Yang mudou para
   * validarCriacao(), abaixo. As regras opcionais são configurações
   * de mundo (opcaoAtiva) e continuam valendo. */

  /* --- v2.0.0 — Poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108) --- */

  /** Poderes das Bijuus do personagem: itens de hijutsu cujo nome casa com o catálogo PODERES_BIJUU. */
  poderesBijuu() {
    return this.hijutsus().map((item) => {
      const detalhe = poderBijuuDoItem(item);
      return detalhe ? { item, detalhe, nivel: item.system?.nivel ?? 0 } : null;
    }).filter(Boolean);
  }

  /** Tem o poder das Bijuus `id`? */
  temPoderBijuu(id) { return this.poderesBijuu().some((p) => p.detalhe.id === id); }

  /** Tem o hijutsu Jinchuuriki? (GAS p. 99: os poderes são para não-Jinchuurikis.) */
  temJinchuuriki() {
    // v3.31.0 (Onda 22): hijutsuId gravado manda; nome só legado
    // (idHijutsuItem resolve o legado pelo catálogo).
    return this.hijutsus().some((i) => idHijutsuItem(i) === "jinchuuriki");
  }

  /** O item Jinchuuriki do personagem: {item, nivel, bijuuId} — ou {item: null, nivel: 0, bijuuId: ""}. */
  jinchuuriki() {
    const item = this.hijutsus().find((i) => idHijutsuItem(i) === "jinchuuriki") ?? null;
    return { item, nivel: item?.system?.nivel ?? 0, bijuuId: (item?.system?.bijuu ?? "").trim().toLowerCase() };
  }

  /** Detalhe da tabela da Bijuu do Jinchuuriki (H1 p. 29–52) ou null. */
  bijuuJinchuuriki() {
    const { bijuuId } = this.jinchuuriki();
    return bijuuId ? bijuuPorId(bijuuId) : null;
  }

  /** Aptidões do Tensai (Genialidade, LB p. 243–244) que o personagem tem — por nome do talento. */
  aptidoesGenialidade() {
    return GENIALIDADE_APTIDOES.filter((a) => this.temTalentoId(a.id, a.nome)).map((a) => a.id);
  }

  /** Quantas Aptidões Especiais do Genialidade o personagem comprou (só as 3 da lista contam — ver BJ2). */
  especiaisGenialidade() {
    return this.aptidoesGenialidade().filter((id) => GENIALIDADE_ESPECIAIS.includes(id)).length;
  }

  /** Efeitos de um poder das Bijuus disponíveis no nível atual (do catálogo). */
  efeitosBijuu(poderId) {
    const p = this.poderesBijuu().find((x) => x.detalhe.id === poderId);
    if (!p) return [];
    return p.detalhe.efeitos.filter((e) => p.nivel >= e.nivelMin).map((e) => ({ ...e, poderId: p.detalhe.id, poderNome: p.detalhe.nome, nivelPoder: p.nivel }));
  }

  /** Validação dos poderes das Bijuus — só AVISA, nunca bloqueia. */
  validarPoderesBijuu() {
    const avisos = [];
    for (const { detalhe } of this.poderesBijuu()) {
      const v = validarPoderBijuu({
        poderId: detalhe.id,
        espirito: this.atributo("esp"),
        temJinchuuriki: this.temJinchuuriki(),
        toggleAtivo: this.opcaoAtiva("poderesBijuu"),
        especiaisCompradas: this.especiaisGenialidade()
      });
      avisos.push(...v.avisos);
    }
    return { ok: avisos.length === 0, avisos };
  }

  /** Dano Adicional do Yonbi Youton: +2 em todo efeito (GAS p. 102). Vale também para o Jinchuuriki da Yonbi (H1 p. 38–40) — o Youton é o elemento da Bijuu. */
  bonusDanoYouton() { return (this.temPoderBijuu("yonbiYouton") || this.jinchuuriki().bijuuId === "yonbi") ? 2 : 0; }

  /** Tem a Armadura a Vapor (item de equipamento; GAS p. 104–105)? */
  temArmaduraVapor() {
    // v3.37.0 (Onda 28): id estável manda (equipamentoId/snsId do
    // catálogo H1 p. 42–43); nome só legado/manual.
    return this.items.some((i) => ["equipamento", "arma"].includes(i.type)
      && (i.system?.equipamentoId === "armaduraAVapor"
        || i.system?.snsId === "sns.equipamento.armaduraAVapor"
        || (semIdEquipamento(i) && (i.name ?? "").trim().toLowerCase() === "armadura a vapor")));
  }

  /** Tem o Soprador de Bolhas (item de equipamento; GAS p. 106)? */
  temSopradorBolhas() {
    // v3.37.0 (Onda 28): id estável manda (equipamentoId/snsId do
    // catálogo H1 p. 46); nome só legado/manual.
    return this.items.some((i) => ["equipamento", "arma"].includes(i.type)
      && (i.system?.equipamentoId === "sopradorDeBolhas"
        || i.system?.snsId === "sns.equipamento.sopradorDeBolhas"
        || (semIdEquipamento(i) && (i.name ?? "").trim().toLowerCase() === "soprador de bolhas")));
  }

  /** Tem o jutsu/efeito de nome `nome` (ex.: Energizar, Barreira) com nível >= `nivelMin`? */
  temEfeito(nome, nivelMin = 1) {
    // v3.32.0 (Onda 23): id estável manda — efeito renomeado ou
    // escolhido dentro do poder (container) conta; nome só legado
    // em item sem efeitoId.
    const n = (nome ?? "").trim().toLowerCase();
    const efeitoId = PODERES_COMUNS.flatMap((p) => p.efeitos ?? [])
      .find((e) => e.nome.trim().toLowerCase() === n)?.id ?? "";
    const nivel = (i) => i.system?.nivelComprado ?? i.system?.nivel ?? 0;
    return [...this.jutsus(), ...this.hijutsus()].some((i) =>
      nivel(i) >= nivelMin && (efeitoId
        ? (i.system?.efeitoId ?? "").trim() === efeitoId
          || efeitosEscolhidosItem(i).includes(efeitoId)
          || (!(i.system?.efeitoId ?? "").trim()
            && (i.name ?? "").trim().toLowerCase() === n)
        : (i.name ?? "").trim().toLowerCase() === n));
  }

  /**
   * Dif do alvo mirado (9 + ESQ efetiva) ou null sem alvo — mesmo padrão de usar(). v2.18.0 — uma só fonte: usa _alvoMirado() (o token marcado com T, game.user.targets) e difDefesaContra (com o Sharingan ativo, o alvo usa LM, LB p. 181–183; com Fintado para este atacante, −2, LB p. 263). tipo: "cc" (corporal/toque) ou "cd" (distância) — para quem fintou, o −2 só vale em cc; para o aliado beneficiário, vale também em cd.
   */
  _difAlvoMirado(tipo = "cc") {
    const alvo = this._alvoMirado();
    if (!alvo) return null;
    if (typeof alvo.difDefesaContra === "function") return alvo.difDefesaContra(this, tipo);
    if (typeof alvo.esquivaEfetiva === "function") return 9 + alvo.esquivaEfetiva();
    return typeof alvo.habilidade === "function" ? 9 + alvo.habilidade("esq") : null;
  }

  /** v2.22.0 — Tamanho efetivo do alvo mirado (id da tabela) ou null sem alvo — para o bônus de ataque por tamanho (LB p. 272). */
  _alvoMiradoTamanhoId() {
    const alvo = this._alvoMirado();
    if (!alvo) return null;
    if (typeof alvo.tamanhoEfetivoId === "function") return alvo.tamanhoEfetivoId();
    return tamanhoIdPorNome(alvo.system?.tamanho ?? "") ?? "medio";
  }

  /**
   * v2.1.0 — Fonte de um poder das Bijuus: o Jinchuuriki com a Bijuu
   * correspondente (H1 p. 29–52) OU o poder não-Jinchuuriki da v2.0.0
   * (GAS p. 99–108, toggle ligado). Retorna {nivel, origem} ou null
   * (com aviso). O nível do Jinchuuriki é o nível do item
   * Jinchuuriki; os efeitos exclusivos usam esse nível no lugar do
   * nível do poder não-Jinchuuriki. O caminho Jinchuuriki não
   * depende do toggle de poderes para não-Jinchuurikis.
   */
  _fontePoderBijuu(poderId, { avisar = true } = {}) {
    const j = this.jinchuuriki();
    if (j.item) {
      const b = bijuuPorId(j.bijuuId);
      const comp = b?.efeitosCompartilhados?.find((e) => e.poderId === poderId);
      if (comp) return { nivel: j.nivel, origem: "jinchuuriki", efeitoId: comp.id, item: j.item };
    }
    if (!this.opcaoAtiva("poderesBijuu")) {
      if (avisar) ui.notifications.warn("Poderes das Bijuus para não-Jinchuurikis está desligado nas Configurações (GAS p. 99–108).");
      return null;
    }
    const p = this.poderesBijuu().find((x) => x.detalhe.id === poderId);
    if (!p) {
      if (avisar) ui.notifications.warn("O personagem não tem este poder das Bijuus na ficha.");
      return null;
    }
    return { nivel: p.nivel, origem: "naoJinchuuriki", item: p.item };
  }

  /**
   * Guarda: a regra opcional precisa estar ligada (toggle nas
   * Configurações). v2.40.1 — `avisar: false` para consultas de
   * disponibilidade (montar contexto/lista): só tentar USAR um
   * efeito ausente avisa. Antes, abrir o HUD consultava as formas
   * desarmadas duas vezes e disparava dois avisos indevidos.
   */
  _bijuuAtivo(poderId, opcoes) { return this._fontePoderBijuu(poderId, opcoes); }

  /**
   * v2.1.0 — Guarda de modo do Jinchuuriki: o modo atual do item
   * Jinchuuriki precisa estar entre `modos` (ex.: ["modo","forma"]).
   * Sem modo registrado ou modo insuficiente, avisa e retorna false.
   */
  _modoJinchuurikiAtivo(modos) {
    const j = this.jinchuuriki();
    const modo = j.item?.system?.modoJinchuuriki ?? "";
    const nomes = { presenca: "Presença Bijuu", manto: "Manto Bijuu", modo: "Modo Bijuu", forma: "Forma Bijuu", kurama: "Modo Kurama" };
    if (!modos.includes(modo)) {
      ui.notifications.warn(`Este efeito exige o Jinchuuriki no modo ${modos.map((m) => nomes[m] ?? m).join(" ou ")} — ative o modo na ficha do hijutsu Jinchuuriki (H1 p. 22–52).`);
      return false;
    }
    return true;
  }

  /**
   * Nekozume (Garras de Gato) — Aoi Katon Nv 4 (GAS p. 100). Ação
   * Parcial, Sustentado, custo 4 de chakra, sem selos. Ataque
   * corpo-a-corpo (CC) com a Garra Felina: dano base = Dano de Arma
   * (2/3/4 nos níveis 4/5/6) + ½ Espírito, tipo corte. Efeito
   * exclusivo de elemento: Capacidade não entra (LB p. 244).
   */
  async rollNekozume({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("aoiKaton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 4) {
      ui.notifications.warn("Nekozume exige Aoi Katon Nv 4 (GAS p. 100).");
      return null;
    }
    const danoArma = danoArmaNekozume(nivel);
    if (danoArma === null) {
      ui.notifications.warn("Dano de Arma da Garra Felina para Aoi Katon 7+: não consta no livro (GAS p. 100) — o mestre decide.");
      return null;
    }
    // v2.20.0 — Se as garras já são a forma desarmada em uso (ativadas
    // pelo seletor do HUD, com os 4 de chakra já pagos), o ataque não
    // cobra de novo: o efeito é sustentado (GAS p. 100).
    if (this.ataqueDesarmado().id !== "nekozume") {
      if (!(await this.gastarChakra(4))) {
        ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
        return null;
      }
    }
    const danoBase = danoArma + Math.ceil(this.atributo("esp") / 2);
    const res = await this.rollAtaque("cc", { difAlvo: this._difAlvoMirado(), danoBase, label: "Nekozume (Garras de Gato)", poder: "Aoi Katon", tipoDano: "Corte" });
    return { ...res, danoBase, danoArma };
  }

  /**
   * Sangoshō (Soco do Coral) — Sanbi Suiton Nv 4 (GAS p. 101). Ação
   * Padrão, Toque, sem dano. Ataque corpo-a-corpo desarmado (CC):
   * acertando, o alvo fica lento e debilitado pelo resto da cena;
   * a partir do 2º turno, teste de Força Dif 9 + 2× nível no início
   * de cada turno para se libertar (ou atacar os corais: Absorção 1,
   * dureza 2× nível). Nv 6: impedido. Nv 10: indefeso se não se
   * livrar até o fim do 2º turno. Custo de chakra: não consta no
   * livro — o sistema não debita nada (TODO).
   */
  async rollSangoshou({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("sanbiSuiton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 4) {
      ui.notifications.warn("Sangoshō exige Sanbi Suiton Nv 4 (GAS p. 101).");
      return null;
    }
    // v2.1.0 — Jinchuuriki da Sanbi: Sangoshō exige o Modo Bijuu (H1 p. 37–38).
    if (p.origem === "jinchuuriki" && !this._modoJinchuurikiAtivo(["modo", "forma"])) return null;
    const res = await this.rollTeste(this.habilidadeEfetiva("cc"), "Sangoshō (Soco do Coral)", this._difAlvoMirado());
    const difEscape = difEscapeSangoshou(nivel);
    const dureza = durezaCorais(nivel);
    const extra = nivel >= 10 ? " Nv 10: se não se livrar até o fim do 2º turno, fica indefeso pelo resto da técnica." : nivel >= 6 ? " Nv 6: os corais atingem tronco e pernas — alvo impedido pelo resto da técnica." : "";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Sangoshō (Soco do Coral) — Efeito",
      content: res.sucesso || (this._difAlvoMirado() === null && !res.erroCritico)
        ? `<p>Alvo contaminado com corais: <strong>lento e debilitado pelo resto da cena</strong> (GAS p. 101).${extra} Para se libertar: teste de Força <strong>Dif ${difEscape}</strong> no início de cada turno, a partir do 2º turno — ou atacar os corais (Absorção ${absorcaoCorais()}, dureza ${dureza}).</p>`
        : `<p>O ataque não acertou — nenhum coral se forma (GAS p. 101).</p>`,
      flags: { "shinobi-no-sho": { tipo: "sangoshou", nivel, difEscape, dureza } },
      messageMode: "public"
    });
    return { ...res, difEscape, dureza };
  }

  /**
   * Espelho d'Água — Sanbi Suiton Nv 5 (GAS p. 101–102). Usado na
   * manobra de previsão Anular Técnica: anula ataques corpo-a-corpo,
   * técnicas de toque, projéteis e técnicas de área em formato linha,
   * qualquer nível ou dano. Custo de chakra = o mesmo da técnica
   * anulada, mínimo 3.
   */
  async rollEspelhoAgua({ custoAnulada = 0 } = {}) {
    const p = this._bijuuAtivo("sanbiSuiton");
    if (!p) return null;
    if (p.nivel < 5) {
      ui.notifications.warn("Espelho d'Água exige Sanbi Suiton Nv 5 (GAS p. 101).");
      return null;
    }
    const custo = custoEspelhoAgua(custoAnulada);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Espelho d'Água — Anular Técnica",
      content: `<p>O espelho reflete o ataque e o anula por completo (corpo-a-corpo, toque, projétil ou área em linha — qualquer nível ou dano), depois se dispersa. Custo: <strong>${custo} de chakra</strong> (o mesmo da técnica anulada, mínimo 3 — GAS p. 101–102).</p>`,
      flags: { "shinobi-no-sho": { tipo: "espelhoAgua", custo } },
      messageMode: "public"
    });
    return { custo };
  }

  /**
   * Ebulição — Gobi Futton Nv 2 (GAS p. 104). Ação Padrão;
   * meia-esfera ou círculo de 2 m de diâmetro; sem teste de acerto:
   * quem está na área testa Agilidade ou Prontidão (Dif 8 + 2× nível
   * usado) para evitar — impedido ou sem deslocamento não testa.
   * Atingidos sofrem 2 de dano base por nível do poder (rolar 2
   * dados para o grau). O jogador escolhe o nível usado (mín. 2,
   * máx. = nível do poder). Ebulição 2 (Nv 4): Dif +1, dano base +2,
   * nível mínimo usado 4.
   */
  async rollEbulicao({ nivelUsado = null, ebulicao2 = null } = {}) {
    const p = this._bijuuAtivo("gobiFutton");
    if (!p) return null;
    const nivel = p.nivel;
    if (nivel < 2) {
      ui.notifications.warn("Ebulição exige Gobi Futton Nv 2 (GAS p. 104).");
      return null;
    }
    const evo2 = ebulicao2 ?? nivel >= 4;
    const min = nivelMinimoEbulicao(evo2);
    const usado = Math.max(min, Math.min(nivel, nivelUsado ?? nivel));
    const custo = usado;
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = danoBaseEbulicao(usado, evo2);
    const dif = difEbulicao(usado, evo2);
    const res = await this.rollTeste(0, "Ebulição — Grau de Dano (2d8)", null);
    const danoFinal = danoBase * res.grau;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Ebulição${evo2 ? " 2" : ""} — Dano`,
      content: `<p>Área de 2 m de diâmetro; quem está nela testa Agilidade ou Prontidão <strong>Dif ${dif}</strong> para evitar (impedido ou sem deslocamento não testa — GAS p. 104). Dano base ${danoBase} × Grau ${res.grau} = <strong>${danoFinal}</strong> de dano. Nível usado ${usado} (custo ${custo} de chakra).</p>`,
      flags: { "shinobi-no-sho": { tipo: "ebulicao", nivelUsado: usado, danoFinal, grau: res.grau, dif } },
      messageMode: "public"
    });
    return { ...res, danoBase, danoFinal, dif, nivelUsado: usado };
  }

  /**
   * Manto de Lava — Yonbi Youton Nv 5 (GAS p. 102–103). Pré-requisito:
   * Energizar. Ação Movimento, Pessoal, Sustentado. Queimadura: contato
   * direto sofre o dano comum do poder com grau 1 (não aplicar se o
   * inimigo já sofreu outro dano na mesma ação). Ataque com Lava:
   * ataques corporais como Youton com Energizar ou com o dano comum do
   * poder (à escolha); custa chakra igual ao nível usado. Bloquear com
   * arma comum: falha automática e destruição da arma; com as mãos
   * nuas: falha automática. Dano Indireto: alvo que se defendeu com
   * Esquiva ou Antecipar, mesmo com sucesso, testa Vigor (Dif padrão
   * −2); falhando, sofre a queimadura (com Ataque Múltiplo, só uma
   * vez e só se errar todos os ataques). Endurecimento: atingido por
   * técnica em área de Suiton, o manto é cancelado. Nv 8: Dano
   * Indireto com grau 2. Efeito exclusivo de elemento: Capacidade
   * não entra no dano (LB p. 244); o +2 do Youton entra (GAS p. 102).
   * Custo de chakra da ativação: não consta no livro — o sistema não
   * debita nada (TODO).
   */
  async rollMantoLava({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("yonbiYouton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 5) {
      ui.notifications.warn("Manto de Lava exige Yonbi Youton Nv 5 (GAS p. 102).");
      return null;
    }
    if (!this.temEfeito("Energizar")) {
      ui.notifications.warn("Manto de Lava exige o efeito Energizar na ficha (GAS p. 102) — confirme com o mestre.");
    }
    const danoComum = this.danoBaseNinpou(nivel, false) + this.bonusDanoYouton();
    const grauIndireto = nivel >= 8 ? 2 : 1;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Manto de Lava — Ativo",
      content: `<p>Corpo coberto de lava (Sustentado — GAS p. 102–103). <strong>Queimadura:</strong> contato direto sofre dano comum do poder com grau 1 = <strong>${danoComum}</strong> (não aplicar se o inimigo já sofreu outro dano na mesma ação). <strong>Ataque com Lava:</strong> ataques corporais como Youton com Energizar ou com o dano comum (${danoComum}); custa chakra igual ao nível usado. <strong>Bloqueio:</strong> com arma comum = falha automática e destruição da arma; com as mãos nuas = falha automática. <strong>Dano Indireto (grau ${grauIndireto}):</strong> alvo que se defendeu com Esquiva ou Antecipar, mesmo com sucesso, testa Vigor (Dif padrão −2); falhando, sofre a queimadura. <strong>Endurecimento:</strong> atingido por técnica em área de Suiton, o manto é cancelado.</p>`,
      flags: { "shinobi-no-sho": { tipo: "mantoLava", nivel, danoComum, grauIndireto } },
      messageMode: "public"
    });
    return { nivel, danoComum, grauIndireto };
  }

  /**
   * Vulcão — Yonbi Youton Nv 10 (GAS p. 103). Ação Completa; alcance
   * comum do poder; seis círculos de 10 m de diâmetro; Instantânea.
   * Segue as regras do efeito Meteoros (Katon, LB p. 108) — não
   * transcritas na análise (TODO): o sistema rola o teste de acerto
   * com a habilidade de teste do poder (cc/cd, como em usar()) e o
   * dano comum do poder +2; o mestre aplica o Meteoros. Com Tremor
   * Nv 4, pode usá-lo ao mesmo tempo como ação livre, pagando seu
   * custo de chakra. Um único teste de acerto; o alvo tem direito a
   * duas defesas separadas (uma contra o Vulcão, outra contra o
   * Tremor). Efeito exclusivo de elemento: Capacidade não entra
   * (LB p. 244); o +2 do Youton entra (GAS p. 102).
   */
  async rollVulcao({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("yonbiYouton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 10) {
      ui.notifications.warn("Vulcão exige Yonbi Youton Nv 10 (GAS p. 103).");
      return null;
    }
    // v2.1.0 — Jinchuuriki da Yonbi: Vulcão exige a Forma Bijuu (H1 p. 39–40).
    if (p.origem === "jinchuuriki" && !this._modoJinchuurikiAtivo(["forma"])) return null;
    const custo = nivel;
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = this.danoBaseNinpou(nivel, false) + this.bonusDanoYouton();
    const teste = p.item.system?.habilidadeTeste || "nenhum";
    const temTremor = this.temEfeito("Tremor", 4);
    if (teste === "cc" || teste === "cd") {
      const res = await this.rollAtaque(teste, { difAlvo: this._difAlvoMirado(), danoBase, label: "Vulcão", poder: "Yonbi Youton" });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Vulcão — Efeito",
        content: `<p>Seis círculos de 10 m de diâmetro (GAS p. 103). Segue o efeito Meteoros (Katon, LB p. 108) — o mestre aplica as regras do Meteoros ao dano acima. O alvo tem direito a <strong>duas defesas separadas</strong> (uma contra o Vulcão, outra contra o Tremor).${temTremor ? " Com Tremor Nv 4, pode usá-lo ao mesmo tempo como ação livre, pagando seu custo de chakra." : ""}</p>`,
        flags: { "shinobi-no-sho": { tipo: "vulcao", nivel } },
        messageMode: "public"
      });
      return { ...res, danoBase };
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Vulcão — Efeito",
      content: `<p>Seis círculos de 10 m de diâmetro (GAS p. 103). Dano comum do poder +2 = <strong>${danoBase}</strong> (dano final = base × grau, pelo Meteoros — LB p. 108; o mestre rola o acerto e aplica o Meteoros). O alvo tem direito a <strong>duas defesas separadas</strong> (uma contra o Vulcão, outra contra o Tremor).${temTremor ? " Com Tremor Nv 4, pode usá-lo ao mesmo tempo como ação livre, pagando seu custo de chakra." : ""} Custo: ${custo} de chakra.</p>`,
      flags: { "shinobi-no-sho": { tipo: "vulcão", nivel, danoBase } },
      messageMode: "public"
    });
    return { danoBase };
  }

  /**
   * Aceleração-Vapor — Gobi Futton Nv 5 (GAS p. 104–105). Pré-requisito:
   * Armadura a Vapor (item). Ação Parcial, Pessoal, Sustentado, custo
   * 3 de chakra. Sem penalidades de precisão pela armadura pesada e
   * considerado acelerado. Aceleração-Vapor 2 (Nv 8): também +3 em
   * Agilidade, para testes (ex.: Fintar) e para o deslocamento — o
   * bônus é informado no chat; o jogador aplica no deslocamento e nos
   * testes (não há campo de bônus sustentado na ficha — TODO).
   */
  async rollAceleracaoVapor() {
    const p = this._bijuuAtivo("gobiFutton");
    if (!p) return null;
    if (p.nivel < 5) {
      ui.notifications.warn("Aceleração-Vapor exige Gobi Futton Nv 5 (GAS p. 104).");
      return null;
    }
    if (!this.temArmaduraVapor()) {
      ui.notifications.warn("Aceleração-Vapor exige a Armadura a Vapor na ficha (GAS p. 104) — confirme com o mestre.");
    }
    if (!(await this.gastarChakra(3))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const bonusAgi = bonusAgiAceleracaoVapor(p.nivel);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Aceleração-Vapor — Ativo",
      content: `<p>Vapor de alta pressão pela fornalha da armadura (Sustentado — GAS p. 104–105). Sem penalidades de precisão pela armadura pesada e considerado <strong>acelerado</strong>.${bonusAgi ? ` Aceleração-Vapor 2 (Nv 8): <strong>+${bonusAgi} em Agilidade</strong> para testes (ex.: Fintar) e para o deslocamento — aplique nos testes e some no deslocamento (10 m + Agi÷2).</p>` : "</p>"}`,
      flags: { "shinobi-no-sho": { tipo: "aceleracaoVapor", nivel: p.nivel, bonusAgi } },
      messageMode: "public"
    });
    return { nivel: p.nivel, bonusAgi };
  }

  /**
   * Força-Vapor — Gobi Futton Nv 5 (GAS p. 105). Pré-requisito:
   * Armadura a Vapor (item). Ação Parcial, Pessoal, Sustentado.
   * Força +4 nos testes de atributo e no dano dos ataques desarmados.
   * Com Aceleração-Vapor, pode usá-lo e sustentá-lo ao mesmo tempo
   * como ação livre (custos pagos normalmente). Evoluções: Nv 7:
   * For +5, custo 5; Nv 9: For +6, custo 6; Nv 10: For +8, custo 7.
   * O bônus é informado no chat; o jogador aplica nos testes e no
   * dano desarmado (não há campo de bônus sustentado na ficha — TODO).
   */
  async rollForcaVapor() {
    const p = this._bijuuAtivo("gobiFutton");
    if (!p) return null;
    if (p.nivel < 5) {
      ui.notifications.warn("Força-Vapor exige Gobi Futton Nv 5 (GAS p. 105).");
      return null;
    }
    if (!this.temArmaduraVapor()) {
      ui.notifications.warn("Força-Vapor exige a Armadura a Vapor na ficha (GAS p. 105) — confirme com o mestre.");
    }
    const custo = custoForcaVapor(p.nivel);
    const bonus = bonusForcaVapor(p.nivel);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Força-Vapor — Ativo",
      content: `<p>Força <strong>+${bonus}</strong> nos testes de atributo e no dano dos ataques desarmados (Sustentado — GAS p. 105). Custo: ${custo} de chakra. Com Aceleração-Vapor, pode usá-lo e sustentá-lo ao mesmo tempo como ação livre (custos pagos normalmente).</p>`,
      flags: { "shinobi-no-sho": { tipo: "forcaVapor", nivel: p.nivel, bonus, custo } },
      messageMode: "public"
    });
    return { nivel: p.nivel, bonus, custo };
  }

  /**
   * Bolha de Tinta — Rokubi Suiton Nv 2 (GAS p. 106). Ação Padrão;
   * alcance comum do poder; 1 alvo; dano comum do poder; Instantânea.
   * Bolhas cercam o rosto do alvo e estouram numa nuvem de pó
   * vermelho: alvo cego por 1 turno. Inimigo alvo pela 2ª vez na
   * mesma cena tem sucesso automático para evitar. Nv 5: mais de um
   * alvo, máx. 1 alvo para cada 2 níveis no poder; alvos a no máx.
   * 4 m entre si. Técnica de Bolha: +1 de dano (GAS p. 106) e usa o
   * Soprador de Bolhas (sem selos). Efeito exclusivo de elemento:
   * Capacidade não entra (LB p. 244).
   */
  async rollBolhaTinta({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("rokubiSuiton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 2) {
      ui.notifications.warn("Bolha de Tinta exige Rokubi Suiton Nv 2 (GAS p. 106).");
      return null;
    }
    if (!this.temSopradorBolhas()) {
      ui.notifications.warn("Bolha de Tinta usa o Soprador de Bolhas (GAS p. 106) — confirme com o mestre.");
    }
    const custo = nivel;
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = this.danoBaseNinpou(nivel, false) + 1;
    const teste = p.item.system?.habilidadeTeste || "nenhum";
    const multiplos = nivel >= 5 ? ` Nv 5: mais de um alvo (máx. 1 alvo para cada 2 níveis no poder; alvos a no máx. 4 m entre si).` : "";
    if (teste === "cc" || teste === "cd") {
      const res = await this.rollAtaque(teste, { difAlvo: this._difAlvoMirado(), danoBase, label: "Bolha de Tinta", poder: "Rokubi Suiton" });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Bolha de Tinta — Efeito",
        content: res.sucesso || (this._difAlvoMirado() === null && !res.erroCritico)
          ? `<p>Alvo <strong>cego por 1 turno</strong> (GAS p. 106).${multiplos} Inimigo alvo pela 2ª vez na mesma cena tem sucesso automático para evitar.</p>`
          : `<p>O ataque não acertou — nenhuma bolha se forma (GAS p. 106).</p>`,
        flags: { "shinobi-no-sho": { tipo: "bolhaTinta", nivel } },
        messageMode: "public"
      });
      return { ...res, danoBase };
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Bolha de Tinta — Efeito",
      content: `<p>Dano comum do poder +1 (bolha) = <strong>${danoBase}</strong> (dano final = base × grau). Acertando: alvo <strong>cego por 1 turno</strong> (GAS p. 106).${multiplos} Inimigo alvo pela 2ª vez na mesma cena tem sucesso automático para evitar. Custo: ${custo} de chakra.</p>`,
      flags: { "shinobi-no-sho": { tipo: "bolhaTinta", nivel, danoBase } },
      messageMode: "public"
    });
    return { danoBase };
  }

  /**
   * Sopro Ácido — Rokubi Suiton Nv 4 (GAS p. 106). Ação Padrão;
   * alcance comum do poder; cone; dano comum do poder; Instantânea.
   * Mesmo funcionamento e regras do Sopro Destrutivo de Ninpou, com
   * as mesmas evoluções. Técnica de Bolha: +1 de dano (GAS p. 106)
   * e usa o Soprador de Bolhas (sem selos). Efeito exclusivo de
   * elemento: Capacidade não entra (LB p. 244).
   */
  async rollSoproAcido({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("rokubiSuiton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 4) {
      ui.notifications.warn("Sopro Ácido exige Rokubi Suiton Nv 4 (GAS p. 106).");
      return null;
    }
    if (!this.temSopradorBolhas()) {
      ui.notifications.warn("Sopro Ácido usa o Soprador de Bolhas (GAS p. 106) — confirme com o mestre.");
    }
    const custo = nivel;
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = this.danoBaseNinpou(nivel, false) + 1;
    const teste = p.item.system?.habilidadeTeste || "nenhum";
    if (teste === "cc" || teste === "cd") {
      const res = await this.rollAtaque(teste, { difAlvo: this._difAlvoMirado(), danoBase, label: "Sopro Ácido (cone)", poder: "Rokubi Suiton" });
      return { ...res, danoBase };
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Sopro Ácido (cone) — Efeito",
      content: `<p>Cone; dano comum do poder +1 (bolha) = <strong>${danoBase}</strong> (dano final = base × grau). Mesmo funcionamento e regras do Sopro Destrutivo de Ninpou, com as mesmas evoluções (GAS p. 106). Custo: ${custo} de chakra.</p>`,
      flags: { "shinobi-no-sho": { tipo: "soproAcido", nivel, danoBase } },
      messageMode: "public"
    });
    return { danoBase };
  }

  /**
   * Bolha Sufocante — Rokubi Suiton Nv 5 (GAS p. 107). Ação Padrão;
   * alcance Toque; círculo; Duração Contínua. Captura a cabeça do
   * alvo: sufocamento, dano fixo igual ao dano comum do poder (sem
   * grau — o livro fixa o dano). Para se libertar, o alvo precisa
   * causar qualquer dano à bolha, que tem a dureza comum do poder.
   * Técnica de Bolha: +1 de dano (GAS p. 106) e usa o Soprador de
   * Bolhas (sem selos). Efeito exclusivo de elemento: Capacidade
   * não entra (LB p. 244).
   */
  async rollBolhaSufocante({ nivelUsado = null } = {}) {
    const p = this._bijuuAtivo("rokubiSuiton");
    if (!p) return null;
    const nivel = nivelUsado ?? p.nivel;
    if (nivel < 5) {
      ui.notifications.warn("Bolha Sufocante exige Rokubi Suiton Nv 5 (GAS p. 107).");
      return null;
    }
    if (!this.temSopradorBolhas()) {
      ui.notifications.warn("Bolha Sufocante usa o Soprador de Bolhas (GAS p. 106) — confirme com o mestre.");
    }
    const custo = nivel;
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoComum = this.danoBaseNinpou(nivel, false) + 1;
    const dureza = this.danoBaseNinpou(nivel, false);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Bolha Sufocante — Efeito",
      content: `<p>Bolha na cabeça do alvo: <strong>sufocamento, dano fixo ${danoComum}</strong> por turno (dano comum do poder +1 de bolha — GAS p. 106–107). Para se libertar, o alvo precisa causar qualquer dano à bolha, que tem dureza comum do poder = <strong>${dureza}</strong>. Custo: ${custo} de chakra.</p>`,
      flags: { "shinobi-no-sho": { tipo: "bolhaSufocante", nivel, danoComum, dureza } },
      messageMode: "public"
    });
    return { danoComum, dureza };
  }

  /**
   * Bolha Flutuante — Rokubi Suiton Nv 7 (GAS p. 107). Pré-requisito:
   * Barreira Nv 6. Ação Completa, Pessoal, Duração Concentração,
   * custo 3 de chakra. Bolha de transporte para até 2 pessoas; quem
   * está dentro recebe temporariamente a perícia Voo, com nível igual
   * ao Espírito do usuário; deslocamento 10 m + 1 m por nível do
   * poder; dobro da dureza padrão. Combate Aéreo (LB p. 270) dentro
   * da bolha; atacar de dentro danifica a dureza por completo,
   * destruindo-a. Não cai se ficar impedido; cai se a bolha for
   * destruída.
   */
  async rollBolhaFlutuante() {
    const p = this._bijuuAtivo("rokubiSuiton");
    if (!p) return null;
    if (p.nivel < 7) {
      ui.notifications.warn("Bolha Flutuante exige Rokubi Suiton Nv 7 (GAS p. 107).");
      return null;
    }
    if (!this.temEfeito("Barreira", 6)) {
      ui.notifications.warn("Bolha Flutuante exige o efeito Barreira Nv 6 na ficha (GAS p. 107) — confirme com o mestre.");
    }
    if (!this.temSopradorBolhas()) {
      ui.notifications.warn("Bolha Flutuante usa o Soprador de Bolhas (GAS p. 106) — confirme com o mestre.");
    }
    if (!(await this.gastarChakra(3))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const deslocamento = deslocamentoBolhaFlutuante(p.nivel);
    const dureza = durezaBolhaFlutuante(p.nivel, this.atributo("esp"));
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Bolha Flutuante — Ativo",
      content: `<p>Bolha de transporte para até 2 pessoas (Concentração — GAS p. 107). Quem está dentro recebe temporariamente a perícia <strong>Voo, nível ${this.atributo("esp")}</strong> (seu Espírito); deslocamento <strong>${deslocamento} m</strong>; dureza (dobro da padrão) <strong>${dureza}</strong>. Combate Aéreo (LB p. 270) dentro da bolha; atacar de dentro danifica a dureza por completo, destruindo-a. Não cai se ficar impedido; cai se a bolha for destruída.</p>`,
      flags: { "shinobi-no-sho": { tipo: "bolhaFlutuante", nivel: p.nivel, deslocamento, dureza } },
      messageMode: "public"
    });
    return { nivel: p.nivel, deslocamento, dureza };
  }

  /** Valor de uma ação social Yin/Yang (GAS p. 90–96). */
  valorAcaoSocialYinYang(id) {
    const acao = acaoSocialYinYangPorId(id);
    if (!acao) return 0;
    return valorAcaoSocialYinYang(acao, {
      yin: this.system.sociais?.yin?.valor ?? 0, yang: this.system.sociais?.yang?.valor ?? 0,
      int: this.atributo("int"), esp: this.atributo("esp"), per: this.atributo("per")
    });
  }

  /**
   * Recuperação Acelerada (GAS p. 98): aplica UMA das 3 opções à
   * Vitalidade e ao Chakra (limitado aos máximos). Só funciona com o
   * toggle ligado; o narrador declara a opção a cada troca de cena.
   */
  async aplicarRecuperacaoAcelerada(opcao) {
    if (!this.opcaoAtiva("recuperacaoAcelerada")) {
      ui.notifications.warn("Recuperação Acelerada está desligada nas configurações de mundo (GAS p. 98).");
      return null;
    }
    const valores = recuperacaoAceleradaValores(this.system.nivel ?? 4, this.atributo("vig"), this.atributo("esp"), opcao);
    if (!valores) {
      ui.notifications.warn("Opção de recuperação inválida — use 1, 2 ou 3 (GAS p. 98).");
      return null;
    }
    const vit = this.system.recursos.vitalidade;
    const cha = this.system.recursos.chakra;
    const novaVit = Math.min(vit.max, (vit.value ?? 0) + valores.vitalidade);
    const novoCha = Math.min(cha.max, (cha.value ?? 0) + valores.chakra);
    await this.update({ "system.recursos.vitalidade.value": novaVit, "system.recursos.chakra.value": novoCha });
    await this._cardDeltaRecursos({
      flavor: "Recuperação Acelerada",
      deltaRecursos: { vitalidade: novaVit - (vit.value ?? 0), chakra: novoCha - (cha.value ?? 0) },
      content: `<p>Troca de cena (opção ${opcao} — GAS p. 98): <strong>+${valores.vitalidade} de Vitalidade</strong> e <strong>+${valores.chakra} de Chakra</strong> (limitado aos máximos). Vitalidade ${vit.value ?? 0} → ${novaVit}; Chakra ${cha.value ?? 0} → ${novoCha}.</p>`
    });
    return { vitalidade: novaVit, chakra: novoCha };
  }

  /**
   * Cura do Iryou Ninjutsu (LB p. 120–121) — v2.7.0.
   * Taxa de cura = nível do poder + metade da Medicina (arred. p/
   * cima), +1 Perito: Medicina, +1 Perícia Inata: Medicina; em si
   * mesmo, metade (superado com nível 4+). O paciente é o token
   * alvo (se houver um) ou o próprio usuário. Não cobra chakra aqui:
   * o custo de chakra do Iryou (nível usado) já é cobrado pelo
   * `usar()` do item — este método só aplica a cura do turno.
   * @returns {{valor:number, paciente:string}|null}
   */
  async rollCuraIryou(nivel, { emSiMesmo = null } = {}) {
    const gateMedico = gateNinjaMedico({
      tem: this.temTalentoId("ninjaMedico") || this.temAptidao("ninjaMedico"),
      poderId: "iryou", efeitoId: "iryouCura" });
    if (!gateMedico.ok) { ui.notifications?.warn(gateMedico.aviso); return null; }
    // v2.18.0 — o paciente é o token marcado com T (game.user.targets) ou o próprio usuário.
    const alvo = this._alvoMirado() ?? this;
    const paciente = alvo ?? this;
    const self = paciente === this;
    const emSi = emSiMesmo ?? self;
    // NÍVEL de Medicina (sem o +2 de precisão do Perito): a fórmula
    // já soma o +1 próprio do Perito: Medicina (LB p. 120) — contar
    // o +2 dentro da metade duplicaria o benefício.
    const medicina = this.pericia("medicina");
    // Perito/Perícia Inata em Medicina pela escolha guardada no item
    // (escolha estruturada ou nome "Perito: Medicina" — LB p. 76).
    const temBonus = (id) => this.aptidoes().some((i) => {
      const e = escolhaAptidaoGenerica(i);
      return e?.aptidaoId === id && e.escolhaId === "medicina";
    });
    const perito = temBonus("perito");
    const inata = temBonus("periciaInata");
    if (!ShinobiActor.usuarioPodeControlarAtor(paciente)) {
      ui.notifications?.warn(`Cura: ${paciente.name} é de outro jogador — peça ao dono ou ao mestre para aplicar; nada foi curado.`);
      return null;
    }
    const valor = curaIryou(nivel, medicina, { perito, periciaInata: inata, emSiMesmo: emSi });
    const vit = paciente.system.recursos.vitalidade;
    const novaVit = Math.min(vit.max, (vit.value ?? 0) + valor);
    await paciente.update({ "system.recursos.vitalidade.value": novaVit });
    await paciente._cardDeltaRecursos({
      flavor: "Iryou Ninjutsu — Cura",
      deltaRecursos: { vitalidade: novaVit - (vit.value ?? 0) },
      content: `<p><strong>${escaparHtmlChat(paciente.name)}</strong> recupera <strong>${valor} de Vitalidade</strong> (nível ${nivel} + ½ Medicina ${medicina}${perito ? " +1 Perito" : ""}${inata ? " +1 Perícia Inata" : ""}${emSi ? ", em si mesmo: metade" : ""}). Vitalidade ${vit.value ?? 0} → ${novaVit}. (LB p. 120)</p>`
    });
    return { valor, paciente: paciente.name };
  }

  /**
   * In'yu Shoumetsu (LB p. 121) — v2.7.0.
   * Cura instantânea em si mesmo até o limite do dano de UM ataque
   * (o dano recebido é informado pelo jogador — `danoRecebido`). O
   * argumento, quando informado, prevalece.
   * v2.9.0 — quando nenhum argumento é passado, o dano vem do campo
   * guardado (`recursos.ultimoDanoRecebido`, LB p. 121: o livro não
   * define um campo/valor — é o dano do último ataque, que o jogador
   * precisa lembrar). v2.23.0 — o campo não tem mais lugar visível na
   * ficha (a aba Combate foi removida) nem no HUD: o HUD pergunta o
   * dano na hora do uso (#perguntarDanoInyu) e guarda o valor no
   * campo, que segue existindo como dado guardado e fallback.
   * Custo: 1 de chakra por 2 de Vitalidade curada. Não vale contra
   * acertos críticos nem ataques em área. 1× por dia — o controle é
   * manual (padrão do sistema para limites por cena/dia); o chat
   * lembra o limite a cada uso.
   */
  async rollInyuShoumetsu(danoRecebido = null) {
    const dano = (danoRecebido ?? 0) > 0 ? danoRecebido : (this.system.recursos?.ultimoDanoRecebido ?? 0);
    const vit = this.system.recursos.vitalidade;
    const falta = (vit.max ?? 0) - (vit.value ?? 0);
    const curar = Math.max(0, Math.min(falta, dano));
    if (curar <= 0) {
      ui.notifications.warn("In'yu Shoumetsu: informe o dano recebido do ataque (perguntado na hora do uso no HUD) — não vale contra críticos nem área; nada a curar.");
      return null;
    }
    const custo = custoInyuShoumetsu(curar);
    if (!this.podeGastarChakra(custo)) return null;
    const novaVit = Math.min(vit.max, (vit.value ?? 0) + curar);
    await this.update({ "system.recursos.chakra.value": (this.system.recursos.chakra.value ?? 0) - custo,
      "system.recursos.vitalidade.value": novaVit });
    await this._cardDeltaRecursos({
      flavor: "In'yu Shoumetsu",
      deltaRecursos: { vitalidade: novaVit - (vit.value ?? 0), chakra: -custo },
      content: `<p>Cura instantânea de <strong>${curar} de Vitalidade</strong> (limite do dano do ataque: ${dano}) por <strong>${custo} de chakra</strong>. Vitalidade ${vit.value ?? 0} → ${novaVit}. 1× por dia (LB p. 121) — controle manual.</p>`
    });
    return { valor: curar, custo };
  }

  /**
   * v2.9.0 — Descansar (LB p. 259–260): uma noite de sono de ao menos
   * 8 h recupera Vitalidade 10 + 2× Vigor e Chakra 5 + 2× Espírito.
   * Se o descanso for interrompido, não há recuperação. `interrompido`
   * cancela a recuperação. Chakra 0 = exausto até recuperar ao menos
   * 1 ponto de chakra (a condição aparece na ficha e no HUD).
   * @returns {{vit:number, chakra:number, interrompido:boolean}}
   */
  async descansar({ interrompido = false } = {}) {
    if (interrompido) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Descanso interrompido",
        content: "<p>O descanso foi interrompido antes de completar 8 h: não há recuperação de Vitalidade nem de Chakra (LB p. 259–260).</p>",
        messageMode: "public"
      });
      return { vit: 0, chakra: 0, interrompido: true };
    }
    const vig = this.atributo("vig");
    const esp = this.atributo("esp");
    await this._setFlagAptidao("duroDeMatarUsado", null); // 1×/dia (LB p. 75)
    const { vit: vitRec, chakra: chakraRec, metabolismo } =
      recuperacaoDescanso(vig, esp, this.temAptidao("metabolismoRapido"));
    const vit = this.system.recursos.vitalidade;
    const cha = this.system.recursos.chakra;
    const novaVit = Math.min(vit.max ?? 0, (vit.value ?? 0) + vitRec);
    const novoCha = Math.min(cha.max ?? 0, (cha.value ?? 0) + chakraRec);
    await this.update({
      "system.recursos.vitalidade.value": novaVit,
      "system.recursos.chakra.value": novoCha
    });
    await this._cardDeltaRecursos({
      flavor: "Descanso (LB p. 259–260)",
      deltaRecursos: { vitalidade: novaVit - (vit.value ?? 0), chakra: novoCha - (cha.value ?? 0) },
      content: `<p>Noite de sono (≥ 8 h): recupera <strong>${vitRec} de Vitalidade</strong> (10 + 2× Vigor) e <strong>${chakraRec} de Chakra</strong> (5 + 2× Espírito)${metabolismo ? " — dobrado por Metabolismo Rápido (GAS p. 41)" : ""}. Vitalidade ${vit.value ?? 0} → ${novaVit}; Chakra ${cha.value ?? 0} → ${novoCha}.</p>`
    });
    return { vit: vitRec, chakra: chakraRec, interrompido: false };
  }

  /**
   * Furtividade em Grupo (GAS p. 97): soma das diferenças de cada
   * resultado em relação à Dif; soma ≥ 0 = sucesso do grupo. Só
   * funciona com o toggle ligado; o narrador define a Dif.
   */
  async postarFurtividadeGrupo(dif, resultados = []) {
    if (!this.opcaoAtiva("furtividadeGrupo")) {
      ui.notifications.warn("Furtividade em Grupo está desligada nas Configurações (GAS p. 97).");
      return null;
    }
    const { soma, sucesso } = resultadoFurtividadeGrupo(resultados, dif);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Furtividade em Grupo",
      content: `<p>Resultados: ${resultados.join(", ")} (Dif ${dif}). Soma das diferenças: <strong>${soma}</strong> — ${sucesso ? "sucesso do grupo" : "falha do grupo"} (GAS p. 97).</p>`,
      messageMode: "public"
    });
    return { soma, sucesso };
  }

  /** v2.47.0 — Valores estruturados da escolha da aptidão `id`. */
  _categoriasAptidao(id) {
    return valoresEscolhaAptidao(this.aptidoes(), id);
  }

  /** +1 de Especialista se a categoria do ataque casar com a escolhida (estruturada). */
  _bonusEspecialista(categoria, armaNome = null) {
    if (!categoria && !armaNome) return 0;
    if (this.opcaoAtiva("aptidoesBanidas")) return 0;
    const escolhidas = new Set(this._categoriasAptidao("especialista"));
    if (!escolhidas.size) return 0;
    const norm = (t) => (t ?? "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const cat = norm(categoria);
    const tabela = armaNome ? armaTabelaPorNome(armaNome) : null;
    const catArma = norm(tabela?.categoria ?? categoria);
    const mapa = { leve: "leves", mediana: "medianas", longa: "longas", pesada: "pesadas",
      disparo: "disparo", arremesso: "arremesso", explosivo: "especiais" };
    if (cat === "desarmado" && escolhidas.has("desarmado")) return 1;
    if (mapa[catArma] && escolhidas.has(mapa[catArma])) return 1;
    if (cat.includes("fogo") && escolhidas.has("armasFogo")) return 1;
    if (cat.includes("natural") && escolhidas.has("naturais")) return 1;
    if (cat.includes("especial") && escolhidas.has("especiais")) return 1;
    // Daisho/Espadas vivem em Usar Arma; Especialista é por categoria.
    return 0;
  }

  /**
   * v2.24.0 — Penalidade de Usar Arma (LB p. 263): −3 de precisão no
   * ataque corporal com arma marcial sem a aptidão Usar Arma
   * correspondente (ou o Espadachim do Samurai, para espadas — H1
   * p. 77–78). Armas Simples: 0. A categoria do talento "Usar Arma"
   * é o nome da arma (ex.: "Katana") ou o grupo (ex.: "Espadas").
   */
  _penalidadeUsarArma(armaOuNome) {
    if (!armaOuNome) return 0;
    return penalidadeUsarArma(armaOuNome, this._categoriasAptidao("usarArma"), this.temAptidao("espadachim"));
  }

  /** +1 de Maestria se o poder/técnica casar com o escolhido. */
  _bonusMaestria(poder) {
    if (!poder) return 0;
    // v1.9.0 — com as aptidões banidas (GAS p. 88–89), Maestria não
    // dá bônus.
    if (this.opcaoAtiva("aptidoesBanidas")) return 0;
    const norm = (t) => (t ?? "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const p = norm(poder);
    return this._categoriasAptidao("maestria").some((valor) => {
      const poderCat = PODERES_COMUNS.find((x) => x.id === valor);
      return valor === p || norm(poderCat?.nome.replace(/\s*\(.*?\)\s*$/, "")) === p;
    }) ? 1 : 0;
  }

  /**
   * v2.78.0 — Dano Extra do ataque (LB p. 58–60): +1 de dano
   * base na categoria escolhida, +1 a cada 2 de CC/CD acima de
   * 18; só ataques com dano de arma (sem poder, sem manobra
   * especial — quem chama garante). Cumulativo com Hachimon.
   * Antes bonusAptidoes().danoExtra era calculado sem consumidor.
   */
  _bonusDanoExtra(habilidadeId, categoria, armaNome = null) {
    return danoExtraParaAtaque({
      escolhas: this._categoriasAptidao("danoExtra"),
      categoria, armaNome,
      combate: this.habilidade(habilidadeId),
      automatico: this.opcaoAtiva("danoExtraAutomatico")
    });
  }

  /**
   * Bônus numéricos das aptidões de combate do personagem — só os que
   * o livro dá como número fechado. O resto é texto em `efeito`.
   */
  bonusAptidoes() {
    const agi = this.atributo("agi");
    const forca = this.atributo("for");
    const acuidade = this.temAptidao("acuidade");
    // v1.9.0 — aptidões banidas (GAS p. 88–89): Reflexos e Intuição
    // não dão bônus; Especialista e Maestria voltam sem categorias.
    // Dano Extra Automático (GAS p. 88–89): o bônus vale para todos
    // quando CC ou CD ≥ 18 — o limite 18 já vive em danoExtraBonus.
    // v2.47.0 — aviso de identidade desconhecida vive em
    // validarAptidoes (aqui `avisos` nem existia: ReferenceError).
    const banidas = this.opcaoAtiva("aptidoesBanidas");
    const danoExtraAuto = this.opcaoAtiva("danoExtraAutomatico");
    return {
      acuidade,
      /** CC com Acuidade (base + Des + Outro) — null sem a aptidão. */
      ccAcuidade: acuidade ? (this.habilidade("cc") - forca + this.atributo("des")) : null,
      esquiva: banidas ? 0 : (this.temAptidao("reflexos") ? bonusCatalogoAptidao("reflexos", "esquiva") : 0),
      esquivaOportuno: this.temAptidao("mobilidade") ? bonusCatalogoAptidao("mobilidade", "esquivaOportuno") : 0,
      // v2.18.0 — Sharingan Sandan ativo (LB p. 182): Visão Acelerada
      // concede a Intuição gratuitamente (+1 LM). Só vale com o modo
      // ativo; a aptidão Sandan sozinha, sem o modo, não dá o bônus.
      lm: banidas ? 0 : ((this.temAptidao("intuicao") || (this.modoAtivo("sharingan") && this.temTalentoId("sandanSharingan"))) ? bonusCatalogoAptidao("intuicao", "lm") : 0),
      iniciativa: this.temAptidao("diligente") ? bonusCatalogoAptidao("diligente", "iniciativa") : 0,
      /** Deslocamento com Velocista (10 + Agi) — null sem a aptidão. */
      deslocamentoVelocista: this.temAptidao("velocista") ? deslocamentoVelocista(agi) : null,
      danoArmaDesarmado: this.temAptidao("punhoDeFerro") ? punhoDeFerroDanoArma(forca) : 0,
      ataquesOportunos: ataquesOportunos(agi, this.temAptidao("oportunista")),
      bloqueioAmbidestro: this.temAptidao("bloqueioAmbidestro") ? bonusCatalogoAptidao("bloqueioAmbidestro", "bloqueio") : 0,
      danoExtra: (danoExtraAuto || this._categoriasAptidao("danoExtra").length) ? danoExtraBonus(Math.max(this.habilidade("cc"), this.habilidade("cd"))) : 0,
      danoExtraEscolhas: this._categoriasAptidao("danoExtra"),
      esquivaDeRisco: this.temAptidao("esquivaDeRisco"),
      // v2.43.0 — Aptidões de Combate base: flags/bônus consumidos nos fluxos.
      atiradorEscolhas: this._categoriasAptidao("atirador"),
      corpoEsguio: bonusCorpoEsguio(this.temAptidao("corpoEsguio")),
      miraApurada: this.temAptidao("miraApurada"),
      pontoCego: this.temAptidao("pontoCego"),
      diligenteNv2: this.temAptidao("diligenteNv2") || this.nivelAptidao("diligente") >= 2,
      especialistaCategorias: banidas ? [] : this._categoriasAptidao("especialista"),
      maestriaPoderes: banidas ? [] : this._categoriasAptidao("maestria")
    };
  }

  /**
   * Precisão EFETIVA de uma habilidade, com os bônus de aptidão que
   * não dependem de interpretação: Acuidade (CC = base + Des),
   * Reflexos (+1 ESQ), Mobilidade (+3 ESQ contra oportuno),
   * Intuição (+1 LM), Especialista (+1 na categoria) e Maestria
   * (+1 no poder/técnica). O valor bruto continua em `habilidade()`.
   */
  habilidadeEfetiva(id, opts = {}) {
    let valor = this.habilidade(id);
    const bonus = this.bonusAptidoes();
    if (id === "cc" && bonus.ccAcuidade !== null) valor = bonus.ccAcuidade;
    if (id === "esq") {
      valor += bonus.esquiva;
      if (opts.oportuno) valor += bonus.esquivaOportuno;
      // v2.21.0 — Combate Defensivo (LB p. 58–60, p. 265): Lutar
      // na Defensiva com a aptidão dá +3 de Esquiva (não +2); o
      // modo declarado dá +3 até o início do próximo turno. É o
      // mesmo bônus, da mesma fonte — não acumula: vale o maior.
      // O valor derivado já inclui o bônus da postura (actor.mjs),
      // então aqui entra só o complemento até +3.
      valor += this._complementoEsquivaPostura();
      // v2.24.0 — Resiliência (Akimichi, LB p. 151): −3 de precisão
      // em Esquiva. Some sob o Modo Chou (LB p. 154).
      if (this.temResiliencia() && !this.modoAtivo("modoChou")) valor -= 3;
      // v2.26.0 — Penalidade de armadura (LB p. 135–136): vale em Esquiva.
      valor += this.penalidadeArmadura();
    }
    if (id === "lm") valor += bonus.lm;
    if ((id === "cc" || id === "cd") && (opts.categoria || opts.armaNome)) valor += this._bonusEspecialista(opts.categoria, opts.armaNome);
    if ((id === "cc" || id === "cd") && opts.poder) valor += this._bonusMaestria(opts.poder);
    // v1.6.0 — Capanga (Kuchiyose comum com clã ou outro hijutsu, LB p. 224):
    // −3 nas habilidades de combate (Dokis −1, H2 p. 106).
    valor -= this._penalidadeCapangaHabilidades();
    return valor;
  }

  /**
   * v2.24.0 — Complemento de Esquiva até +3 (LB p. 58–60, p. 265):
   * Lutar na Defensiva com Combate Defensivo dá +3 (não +2) e o modo
   * Combate Defensivo declarado dá +3 até o início do próximo turno.
   * O valor derivado já inclui o bônus da postura (actor.mjs) — aqui
   * entra só o que falta até +3. Extraído de habilidadeEfetiva para
   * ser reutilizado pela Esquiva Perceptiva do Sharingan.
   */
  _complementoEsquivaPostura() {
    const posturaBonus = bonusPosturaEsquiva(this.postura() ?? "nenhuma");
    let melhor = posturaBonus;
    if (this.postura() === "defensiva" && this.temAptidao("combateDefensivo")) melhor = Math.max(melhor, 3);
    if (this._esquivaCombateDefensivoAtiva()) melhor = Math.max(melhor, 3);
    return Math.max(0, melhor - posturaBonus);
  }

  /** v2.24.0 — Penalidade de Capanga nas habilidades de combate (LB p. 224; Dokis −1, H2 p. 106). 0 sem Capanga. */
  _penalidadeCapangaHabilidades() {
    if (this.type === "invocacao" && this.system.kuchiyose?.capanga) {
      return penalidadeCapangaKuchiyose(especiePorId(this.system.kuchiyose?.especie ?? ""), true);
    }
    return 0;
  }

  /**
   * v2.24.0 — Precisão da defesa por Esquiva — UMA só fonte para a
   * ficha e o HUD (antes, `difDefesaContra` usava a ESQ bruta e o HUD
   * mostrava 9 + ESQ efetiva — valores diferentes para a mesma defesa).
   * Sem Sharingan: ESQ efetiva (Reflexos, postura, Combate Defensivo,
   * Resiliência). Com Sharingan: Esquiva Perceptiva (LB p. 181–183) —
   * LM no lugar de ESQ; "todas as regras, benefícios e penalidades de
   * esquiva ainda se aplicam" (Reflexos, postura, Combate Defensivo,
   * Resiliência, Capanga), mas "não pode utilizar bônus de precisão em
   * LM (como da aptidão Intuição)" — por isso LM entra bruto, sem
   * bonus.lm.
   */
  precisaoDefesaEsquiva() {
    if (this.modoAtivo("sharingan")) {
      let valor = this.habilidade("lm") + this.bonusAptidoes().esquiva + this._complementoEsquivaPostura();
      if (this.temResiliencia() && !this.modoAtivo("modoChou")) valor -= 3;
      valor -= this._penalidadeCapangaHabilidades();
      return valor;
    }
    return this.habilidadeEfetiva("esq");
  }

  /** Dano de arma de um ataque desarmado: Punho de Ferro (0 sem a aptidão). */
  danoArmaDesarmado() { return this.bonusAptidoes().danoArmaDesarmado; }

  /**
   * v2.20.0 — O poder Juuken do personagem (Hyuuga, LB p. 157–158),
   * como item de jutsu ou hijutsu criado na ficha (não há item de
   * compêndio para o poder). Devolve { item, nivel } ou null.
   */
  juuken() {
    const item = this.itemPoderCla("Juuken", "juuken");
    if (!item) return null;
    return { item, nivel: item.system?.nivel ?? item.system?.nivelComprado ?? 0 };
  }

  /**
   * v2.20.0 — Formas de ataque desarmado disponíveis para o personagem.
   * O desarmado básico é sempre possível; as outras formas mudam o
   * cálculo de dano conforme o livro e são mutuamente exclusivas — o
   * Punho de Ferro NÃO se soma a elas (LB p. 58–60: "Não vale para
   * ataques desarmados com dano de arma próprio (ex.: Juuken, Potência
   * da Besta do Jinchuuriki)").
   * - basico: (For÷2) + Punho de Ferro; dano não-letal (LB p. 130).
   * - potenciaBesta: Jinchuuriki Nv 2+ — (Esp÷2) + dano de arma
   *   (1; 4→2; 5→3; 6+→4), letal (H1 p. 26); no Modo/Forma Bijuu soma
   *   a Potência da Besta Maior (H1 p. 26).
   * - nekozume: Aoi Katon Nv 4–6 — dano de arma (2/3/4) + ½ Espírito,
   *   tipo corte, sustentado, 4 de chakra para ativar (GAS p. 100).
   *   Aoi Katon 7+: dano não consta no livro — fora da lista (TODO).
   * - juuken: poder Juuken + Byakugan ativo — (Des÷2) + dano de arma
   *   (1; 4→2; 5→3; 6→4 máx.), letal, ignora metade da dureza de
   *   corpo passiva (máx. 2 ignorados) (LB p. 157–158).
   */
  ataquesDesarmadosDisponiveis() {
    const formas = [{
      id: "basico", nome: "Desarmado",
      danoBase: this.danoBaseCorporal(this.danoArmaDesarmado()),
      danoArma: this.danoArmaDesarmado(), tipoDano: "Esmagamento", letal: false,
      fonte: "LB p. 130; Punho de Ferro LB p. 58–60",
      nota: "Dano não-letal (LB p. 130)."
    }];
    const { nivel: nivelJin } = this.jinchuuriki();
    if (nivelJin >= 2) {
      const modoAtual = this.jinchuuriki().item?.system?.modoJinchuuriki ?? "";
      const maior = ["modo", "forma"].includes(modoAtual)
        ? bonusPotenciaBestaMaior(nivelJin, this.bijuuJinchuuriki()?.caudas ?? 0) : 0;
      formas.push({
        id: "potenciaBesta", nome: "Potência da Besta",
        danoBase: this.danoBasePotenciaBesta() + maior,
        danoArma: danoArmaPotenciaBesta(nivelJin), tipoDano: "", letal: true,
        fonte: "H1 p. 26", bonusMaior: maior
      });
    }
    const aoi = this._bijuuAtivo("aoiKaton", { avisar: false });
    if (aoi && aoi.nivel >= 4) {
      const danoArma = danoArmaNekozume(aoi.nivel);
      if (danoArma !== null) {
        formas.push({
          id: "nekozume", nome: "Nekozume (Garras de Gato)",
          danoBase: danoArma + Math.ceil(this.atributo("esp") / 2),
          danoArma, tipoDano: "Corte", letal: true, fonte: "GAS p. 100", custoChakra: 4
        });
      }
    }
    const j = this.juuken();
    if (j && this.modoAtivo("byakugan")) {
      formas.push({
        id: "juuken", nome: "Juuken (Punho Gentil)",
        danoBase: Math.max(0, Math.ceil(this.atributo("des") / 2) + danoArmaJuuken(j.nivel)),
        danoArma: danoArmaJuuken(j.nivel), tipoDano: "", letal: true,
        fonte: "LB p. 157–158",
        nota: "Ignora metade da dureza de corpo passiva (máx. 2 pontos)."
      });
    }
    return formas;
  }

  /**
   * v2.20.0 — A forma desarmada em uso (flag "shinobi-no-sho".
   * ataqueDesarmado; padrão "basico"). Se a forma escolhida deixou
   * de estar disponível (ex.: Byakugan desativado), volta ao básico.
   */
  ataqueDesarmado() {
    const formas = this.ataquesDesarmadosDisponiveis();
    const escolhido = this.flags?.["shinobi-no-sho"]?.ataqueDesarmado ?? "basico";
    return formas.find((f) => f.id === escolhido) ?? formas[0];
  }

  /**
   * v2.20.0 — Escolhe a forma desarmada em uso. Nekozume cobra os 4
   * de chakra da ativação (sustentado — GAS p. 100) uma só vez, ao
   * escolher; trocar para outra forma encerra as garras sem custo
   * (o livro não define ação nem custo para encerrar um efeito
   * sustentado). Retorna false (sem trocar) se a forma não estiver
   * disponível ou se faltar chakra para ativar as garras.
   */
  async selecionarAtaqueDesarmado(id) {
    const formas = this.ataquesDesarmadosDisponiveis();
    const forma = formas.find((f) => f.id === id);
    if (!forma) return false;
    const atual = this.ataqueDesarmado().id;
    if (id === "nekozume" && atual !== "nekozume") {
      if (!(await this.gastarChakra(4))) {
        ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
        return false;
      }
    }
    await this.update({ "flags.shinobi-no-sho.ataqueDesarmado": id });
    return true;
  }

  /**
   * v2.15.0 — Arma equipada para o Golpear (LB p. 257, 263; Tabela de
   * Armas LB p. 138–140). Categorias da tabela: corporal = Leve,
   * Mediana, Longa, Pesada e Arremesso (a tabela diz que Arremesso
   * vale "CC ou CD"); distância = Arremesso e Disparo. "Explosivo"
   * não é arma de Golpear. Armas de fogo ficam fora: o ataque delas
   * é o Tiro (GAS p. 56–58), não o Golpear.
   * v2.26.0 — Armas leves arremessáveis (Aian Nakkuru, Sai — LB p. 130,
   * 133) também contam como armas à distância: têm alcance na tabela e
   * podem ser arremessadas (teste de CD).
   */
  /** v2.43.2 — Categoria efetiva da arma: a do item ou, se o item
   * nasceu sem categoria (feito à mão/importado), a da Tabela de
   * Armas pelo nome (LB p. 137–139) — Kunai equipada sem categoria
   * não aparecia nos Ataques do HUD (teste ao vivo 2026-12-13). */
  categoriaEfetivaArma(item) {
    // v3.60.0 (Onda 51): id manda via categoriaEfetivaArmaConfig —
    // categoria-texto digitada não vence armaId/snsId conhecido.
    return categoriaEfetivaArmaConfig(item);
  }

  ehArmaCorpoACorpo(item) {
    if (!item || item.type !== "equipamento" || item.system?.armaFogoId) return false;
    return ["Leve", "Mediana", "Longa", "Pesada", "Arremesso"].includes(this.categoriaEfetivaArma(item));
  }

  /** v2.15.0 — ver ehArmaCorpoACorpo(): Arremesso e Disparo (+ Leve com alcance, v2.26.0). */
  ehArmaDistancia(item) {
    if (!item || item.type !== "equipamento" || item.system?.armaFogoId) return false;
    const cat = this.categoriaEfetivaArma(item);
    if (["Arremesso", "Disparo"].includes(cat)) return true;
    if (cat === "Leve") return (armaTabelaDoItem(item)?.alcance ?? 0) > 0;
    return false;
  }

  /** v2.15.0 — Arma corporal equipada (ou null). Arremesso vale nos dois grupos. */
  /** v2.88.0 — Par Ambidestria: 2 armas leves equipadas (ou []). */
  armasAmbidestria() {
    if (!this.temAptidao("ambidestria")) return [];
    const leves = this.items.filter((i) => i.type === "equipamento" && i.system?.equipada
      && this.categoriaEfetivaArma(i) === "Leve" && this.ehArmaCorpoACorpo(i));
    return leves.length >= 2 ? leves.slice(0, 2) : [];
  }

  armaCorpoACorpoEquipada() {
    return this.items.find((i) => i.type === "equipamento" && i.system?.equipada && this.ehArmaCorpoACorpo(i)) ?? null;
  }

  /** v2.15.0 — Arma à distância equipada (ou null). */
  armaDistanciaEquipada() {
    return this.items.find((i) => i.type === "equipamento" && i.system?.equipada && this.ehArmaDistancia(i)) ?? null;
  }

  /** v2.15.0 — Qualquer arma equipada (a corporal primeiro) — ou null se desarmado. */
  armaEquipada() {
    return this.armaCorpoACorpoEquipada() ?? this.armaDistanciaEquipada();
  }

  /**
   * v2.15.0 — Dano de arma do Golpear: o da arma equipada; desarmado,
   * o do Punho de Ferro (0 sem a aptidão). É o valor que pré-preenche
   * os campos de dano das manobras no HUD (o jogador pode editar).
   */
  danoArmaGolpear() {
    const arma = this.armaEquipada();
    return arma ? (arma.system?.danoArma ?? 0) : this.danoArmaDesarmado();
  }

  /**
   * v2.20.0 — Seção da aba de Equipamentos a que o item pertence,
   * seguindo a divisão do Livro Básico cap. 6 + Guia Avançado:
   * 6.3 Armas (LB p. 127–134, tabelas p. 137–139); 6.4 Armaduras e
   * Trajes (LB p. 135–136, tabela p. 139); 6.5 Itens e Serviços
   * (tabela LB p. 140); Armas de Fogo (GAS p. 56–58); Ferramentas
   * Shinobi Utilitárias (GAS p. 59–60, p. 70). Armas de fogo e
   * ferramentas têm seção própria (já existiam); "armas" cobre as
   * armas de Golpear (Leve/Mediana/Longa/Pesada/Arremesso/Disparo)
   * mais Explosivo e Arma Especial (tabela LB p. 137–139).
   */
  secaoEquipamento(item) {
    if (!item || item.type !== "equipamento") return "itens";
    if (item.system?.armaFogoId) return "armasFogo";
    if (item.system?.ferramentaId) return "ferramentas";
    if (this.ehArmaCorpoACorpo(item) || this.ehArmaDistancia(item)) return "armas";
    if ((item.system?.categoria ?? "") === "Explosivo") return "armas";
    const tipo = (item.system?.tipo ?? "").trim().toLowerCase();
    // v2.20.0 — Armadura/Traje ANTES do prefixo "arma": "armadura"
    // começa com "arma" e cairia na seção de armas por engano.
    if (tipo.startsWith("armadura") || tipo.startsWith("traje")) return "armaduras";
    if (tipo.startsWith("arma")) return "armas";
    return "itens";
  }

  /**
   * v2.20.0 — Dados principais do item para exibir inline na linha
   * da aba de Equipamentos, sem abrir o item. Só campos que existem
   * no item ou na Tabela de Armas (LB p. 137–139) — nada inventado:
   * - Armas: dano de arma, alcance, tipo de dano e crítico (tipo e
   *   crítico só quando a arma está na tabela; arma feita à mão sem
   *   entrada na tabela mostra só dano e alcance do item).
   * - Armaduras e Trajes: absorção e penalidade (LB p. 135–136).
   * - Itens e Serviços: dano, alcance, absorção, preço e bônus —
   *   só os preenchidos (ex.: utilitário com alcance de área).
   * Armas de fogo e ferramentas já mostravam o resumo inline nas
   * próprias seções (v1.2.0/v1.3.0) e não passam por aqui.
   */
  resumoEquipamento(item) {
    const secao = this.secaoEquipamento(item);
    const sys = item?.system ?? {};
    const resumo = {
      secao,
      danoArma: sys.danoArma ?? 0,
      alcance: null, tipoDano: null, critico: null,
      absorcao: sys.absorcao ?? 0, penalidade: sys.penalidade ?? 0,
      preco: sys.preco ?? 0, bonus: (sys.bonus ?? "").trim() || null
    };
    if (secao === "armas") {
      const tabela = armaTabelaDoItem(item);
      const alcanceItem = (sys.alcance ?? "").trim();
      resumo.alcance = (alcanceItem && alcanceItem !== "—") ? alcanceItem
        : (tabela?.alcanceTexto && tabela.alcanceTexto !== "—" ? tabela.alcanceTexto : null);
      // v2.21.0 — Arma corpo a corpo sem alcance na tabela (ex.:
      // Chokutō, alcance "—"): mostra o alcance corpo a corpo da
      // ficha, derivado do tamanho (derivados.alcanceCC, LB p.
      // 271–272) — o mesmo valor que a aba Combate já usa. Armas
      // com alcance na tabela continuam mostrando o valor da tabela.
      if (!resumo.alcance && this.ehArmaCorpoACorpo(item) && !this.ehArmaDistancia(item)) {
        resumo.alcance = `${this.alcanceCC()} m`;
      }
      resumo.tipoDano = (tabela?.tipo && tabela.tipo !== "—") ? tabela.tipo : null;
      resumo.critico = (tabela?.critico && tabela.critico !== "—") ? tabela.critico : null;
    } else if (secao === "itens") {
      const alcanceItem = (sys.alcance ?? "").trim();
      resumo.alcance = (alcanceItem && alcanceItem !== "—") ? alcanceItem : null;
    }
    return resumo;
  }

  /**
   * v2.15.0 — Equipa uma arma: marca `equipada` nela e desmarca as
   * outras do mesmo grupo (uma corporal e uma à distância por vez;
   * Arremesso ocupa os dois grupos, porque vale CC ou CD). Desequipar
   * é só desmarcar a caixa na ficha — não passa por aqui.
   */
  async equiparArma(item) {
    if (!item) return;
    const corpoACorpo = this.ehArmaCorpoACorpo(item);
    const distancia = this.ehArmaDistancia(item);
    if (!corpoACorpo && !distancia) return;
    const desmarcar = [];
    // v2.88.0 — Ambidestria: segunda arma Leve nao desequipa a
    // primeira Leve (par em cada mao, LB p. 58-60).
    const parAmbidestria = this.temAptidao("ambidestria")
      && this.categoriaEfetivaArma(item) === "Leve"
      && this.items.filter((i) => i.type === "equipamento" && i.system?.equipada && i.id !== item.id
        && this.categoriaEfetivaArma(i) === "Leve").length < 1;
    for (const outro of this.items.filter((i) => i.type === "equipamento" && i.system?.equipada && i.id !== item.id)) {
      if (parAmbidestria && this.categoriaEfetivaArma(outro) === "Leve") continue;
      if ((corpoACorpo && this.ehArmaCorpoACorpo(outro)) || (distancia && this.ehArmaDistancia(outro))) {
        desmarcar.push({ _id: outro.id, "system.equipada": false });
      }
    }
    if (desmarcar.length) await this.updateEmbeddedDocuments("Item", desmarcar);
    await item.update({ "system.equipada": true });
  }

  /**
   * v2.26.0 — Esta peça é uma armadura (tipo "Armadura" ou categoria
   * "Armadura ...", como as do compêndio Equipamentos).
   */
  ehArmadura(item) {
    if (!item || item.type !== "equipamento") return false;
    const tipo = (item.system?.tipo ?? "").toLowerCase();
    const cat = (item.system?.categoria ?? "").toLowerCase();
    return tipo === "armadura" || cat.startsWith("armadura");
  }

  /**
   * v2.26.0 — Armadura vestida (LB p. 135–136): uma só por vez (não se
   * pode vestir uma armadura sobre outra).
   */
  armaduraVestida() {
    return this.items.find((i) => i.type === "equipamento" && i.system?.vestida && this.ehArmadura(i)) ?? null;
  }

  /** v2.26.0 — Absorção da armadura vestida (LB p. 136: pontos extras de Vitalidade). */
  absorcaoArmadura() {
    const a = this.armaduraVestida();
    return a ? (a.system?.absorcao ?? 0) : 0;
  }

  /**
   * v2.26.0 — Penalidade de armadura efetiva (LB p. 135–136): vale em
   * Esquiva e testes de Agilidade, Acrobacia, Atletismo, Escapar e
   * Furtividade. Armaduras pesadas do Livro Básico têm dois valores —
   * fora dos parênteses com Usar Armaduras Pesadas, dentro sem ela.
   * Armadura de Batalha Samurai (H1 p. 78): 0 com Armadura Samurai,
   * −5 sem ela. Demais armaduras: o campo `penalidade` do item.
   */
  penalidadeArmadura() {
    const a = this.armaduraVestida();
    if (!a) return 0;
    const lb = armaduraLbDoItem(a); // v3.41.0 (Onda 32): id manda, nome legado
    if (lb) return penalidadeArmaduraEfetiva(lb, this.temAptidao("usarArmadurasPesadas"));
    // v3.38.0 (Onda 29): id estável manda (equipamentoId/snsId do
    // catálogo H1 p. 78); nome só legado/manual, sem caixa/espaço.
    if (a.system?.equipamentoId === "armaduraBatalhaSamurai"
      || a.system?.snsId === "sns.equipamento.armaduraBatalhaSamurai"
      || (semIdEquipamento(a) && (a.name ?? "").trim().toLowerCase() === "armadura de batalha samurai"))
      return this.temAptidao("armaduraSamurai") ? 0 : -5;
    return a.system?.penalidade ?? 0;
  }

  /**
   * v2.26.0 — Veste uma armadura (desveste as demais; liga a absorção
   * ao recurso `recursos.absorcao`, fechando o TODO do schema). O máximo
   * do recurso passa a ser o da armadura; o valor atual é mantido,
   * limitado ao máximo (não há cura grátis ao vestir). Pré-requisitos
   * (pesada: For 10 ou Vig 15; coletes: Chuunin+) só avisam — o mestre
   * confirma (regra do projeto: aviso, nunca bloqueio).
   */
  async vestirArmadura(item) {
    if (!item || !this.ehArmadura(item)) return;
    const desvestir = [];
    for (const outro of this.items.filter((i) => i.type === "equipamento" && i.system?.vestida && i.id !== item.id)) {
      desvestir.push({ _id: outro.id, "system.vestida": false });
    }
    if (desvestir.length) await this.updateEmbeddedDocuments("Item", desvestir);
    await item.update({ "system.vestida": true });
    const abs = item.system?.absorcao ?? 0;
    const atual = this.system.recursos?.absorcao?.value ?? 0;
    await this.update({ "system.recursos.absorcao.max": abs, "system.recursos.absorcao.value": Math.min(atual, abs) });
    const lb = armaduraLbDoItem(item); // v3.41.0 (Onda 32): id manda, nome legado
    if (lb?.tipo === "Pesada" && (this.atributo("for") ?? 0) < 10 && (this.atributo("vig") ?? 0) < 15) {
      try { ui.notifications.warn(`Armadura pesada: pré-requisito Força 10 ou Vigor 15 (LB p. 135) — o personagem não cumpre; o mestre confirma.`); } catch { /* sem ui no teste */ }
    }
    if (lb?.requisitos === "Chuunin ou superior") {
      const patente = patentePorNC(this.system?.nivel ?? 4);
      if (!/chuunin|jounin|sannin|kage/i.test(patente ?? "")) {
        try { ui.notifications.warn(`Colete Ninja: só pode ser usado por ninjas de patente Chuunin ou superior (LB p. 136) — o mestre confirma.`); } catch { /* sem ui no teste */ }
      }
    }
  }

  /**
   * v2.26.0 — Delta de compartimentos da armadura vestida (LB p. 136,
   * tabela p. 139): Colete Ninja +1 (bolsos adicionais); Colete Ninja
   * Resistente e Armadura de Batalha −1; Armadura de Batalha Reforçada
   * −2. Soma ao limite de compartimentos da ficha (não é ocupação).
   */
  deltaCompartimentosArmadura() {
    const a = this.armaduraVestida();
    if (!a) return 0;
    return armaduraLbDoItem(a)?.compartimentos ?? 0; // v3.41.0 (Onda 32)
  }

  /**
   * v2.26.0 — Remove a armadura vestida (a absorção do recurso zera
   * junto — a absorção é da armadura, não do personagem).
   */
  async removerArmadura(item) {
    if (!item) return;
    await item.update({ "system.vestida": false });
    if (!this.armaduraVestida()) await this.update({ "system.recursos.absorcao.max": 0, "system.recursos.absorcao.value": 0 });
  }

  /**
   * Custo em PP das aptidões (LB p. 20, 56): 3 gratuitas na criação;
   * cada unidade além das 3 custa 2 PP. v2.46.0 — unidade = nível
   * (evolução +2 sempre; entrada "Nv2" separada sem dupla cobrança).
   * Gratuitas pela conta do total (campo `gratuita` não manda; TODO
   * decisão Ricardo: mestre marcar quais são as 3).
   */
  custoAptidoesPP() {
    return custoAptidoesPPDeItens(this.aptidoes());
  }

  /** Contexto para checar pré-requisitos (config.mjs: checarPreRequisito). */
  _contextoPreRequisitos() {
    const atributos = {};
    for (const id of ["for", "des", "agi", "per", "int", "vig", "esp"]) atributos[id] = this.atributo(id);
    const pericias = {};
    for (const [id, p] of Object.entries(this.system.pericias ?? {})) pericias[id] = p?.valor ?? 0;
    const habilidades = {};
    for (const id of ["cc", "cd", "esq", "lm"]) habilidades[id] = this.habilidade(id);
    const aptidoes = this.aptidoes().map((i) => {
      const escolha = resolverEscolhaAptidao(i);
      return {
        id: idAptidaoItem(i) || aptidaoPorNome(i.name)?.id || "",
        categoria: i.system?.categoria ?? "",
        escolhaValor: escolha?.valor ?? "",
        escolhaNome: escolha?.nome ?? ""
      };
    });
    return {
      atributos, pericias, habilidades,
      iniciativa: this.system.derivados?.iniciativaBonus ?? (this.atributo("agi") + (this.system.pericias?.prontidao?.valor ?? 0)),
      aptidoes
    };
  }

  /**
   * Valida os pré-requisitos das aptidões de combate da ficha
   * (LB p. 56–83; GAS p. 23–30). Só AVISA — nunca bloqueia (a
   * decisão final é do mestre, igual à regra clã-ou-hijutsu).
   * Pré-requisitos "manual" (ex.: nível de um poder) não são
   * validáveis sozinhos: o aviso pede confirmação ao jogador/mestre.
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarAptidoes() {
    const avisos = [];
    // v2.63.2 — restrita sem a origem avisa na ficha (Byakugan sem
    // clã entrava calada); nunca bloqueia (mestre administra).
    for (const i of this.items ?? []) {
      if (i.type !== "talento") continue;
      const aviso = avisoOrigemRestrita(this, i);
      if (aviso) avisos.push(aviso);
    }
    const ctx = this._contextoPreRequisitos();
    // v1.9.0 — aptidões banidas (GAS p. 88–89): os pré-requisitos
    // das 4 banidas e os que exigem uma delas são ignorados; a
    // presença de uma banida na ficha vira aviso (não bloqueia).
    const banidas = this.opcaoAtiva("aptidoesBanidas");
    const reqBanido = (req) => {
      if (!banidas || !req) return false;
      if (req.tipo === "aptidao" || req.tipo === "aptidaoCategoria") return APTIDOES_BANIDAS_OPCIONAL.includes(req.id);
      if (req.tipo === "ou") return (req.opcoes ?? []).some(reqBanido);
      return false;
    };
    for (const { item, detalhe } of this.aptidoesCombate()) {
      if (banidas && APTIDOES_BANIDAS_OPCIONAL.includes(detalhe.id)) {
        avisos.push(`${item.name}: aptidão banida pela regra opcional (GAS p. 88–89) — joga-se sem ela; o bônus está zerado.`);
        continue;
      }
      // v2.9.0 — Guerreiro (GAS p. 27): o pré-requisito depende da
      // categoria escolhida no item (campo `categoria` do talento):
      // Leves → For ou Des 8; Medianas, Longas ou Pesadas → For ou
      // Des 10. O "ou" de 8 do catálogo é só o piso; sem categoria
      // no item, o aviso pede para preencher a categoria.
      if (detalhe.id === "guerreiro") {
        const escolhaGuerreiro = resolverEscolhaAptidao(item);
        const exigido = preRequisitoGuerreiro(escolhaGuerreiro?.valor ?? "");
        if (exigido === null) {
          avisos.push(`${item.name}: escolha pendente (categoria de arma: Leves, Medianas, Longas ou Pesadas) — sem bônus até escolher na ficha da aptidão; o pré-requisito é For ou Des 8 (Leves) ou 10 (demais).`);
        } else if (Math.max(ctx.atributos.for ?? 0, ctx.atributos.des ?? 0) < exigido) {
          avisos.push(`${item.name}: pré-requisito não cumprido — For ou Des ${exigido} para a categoria ${escolhaGuerreiro.nome}. Confirme com o mestre; a aptidão entrou mesmo assim.`);
        }
      }
      for (const req of detalhe.preRequisitos ?? []) {
        if (reqBanido(req)) continue;
        const res = checarPreRequisito(req, ctx);
        if (!res.ok) {
          avisos.push(`${item.name}: pré-requisito não cumprido — ${textoPreRequisito(req)} (${detalhe.fonte}). Confirme com o mestre; a aptidão entrou mesmo assim.`);
        } else if (res.manual) {
          avisos.push(`${item.name}: pré-requisito a confirmar manualmente — ${textoPreRequisito(req)} (${detalhe.fonte}).`);
        }
      }
      if ((item.system?.nivel ?? 1) >= 2 && detalhe.nivel2) {
        for (const req of detalhe.nivel2.preRequisitos ?? []) {
          if (reqBanido(req)) continue;
          const res = checarPreRequisito(req, ctx);
          if (!res.ok) {
            avisos.push(`${item.name} (Nível 2): pré-requisito não cumprido — ${textoPreRequisito(req)} (${detalhe.fonte}).`);
          }
        }
      }
    }
    // v2.41.0 bloco 3 — genéricas (Perito/Resistência Maior/Perícia
    // Inata, LB p. 57, 76): escolha faltando ou mesma categoria 2×
    // só avisam. A marcação antiga de Resistência Maior conta como
    // escolha (compatibilidade) e cala o aviso correspondente.
    const atributosLegado = ATRIBUTOS.filter((a) => this.system.atributos?.[a.id]?.resistenciaMaior).map((a) => a.id);
    for (const item of this.aptidoes()) {
      const id = idAptidaoItem(item);
      if (id && !aptidaoIdConhecido(id)) {
        avisos.push(`${item.name}: aptidão com identidade desconhecida ("${id}") — sem automação até o mestre corrigir. Confirme com o mestre.`);
      }
    }
    avisos.push(...avisosAptidoesGenericas(this.aptidoes(), { atributosLegado }));
    avisos.push(...avisosEscolhasAptidoes(this.aptidoes()));
    return { ok: avisos.length === 0, avisos };
  }

  /**
   * Esquiva de Risco (GAS p. 23–30): reação defensiva, teste
   * resistido 2d8 + precisão de Esquiva; sem bônus de precisão
   * além de Reflexos. Exige a aptidão.
   */
  async rollEsquivaDeRisco() {
    if (!this.temAptidao("esquivaDeRisco")) {
      ui.notifications.warn("Esquiva de Risco exige a aptidão Esquiva de Risco (GAS p. 23–30).");
      return null;
    }
    return this.rollTeste(this.habilidadeEfetiva("esq"), "Esquiva de Risco (GAS p. 23–30) — compare com o total do ataque");
  }

  /* --- v1.2.0 — Armas de Fogo (GAS p. 56–58) e Saika Ikki (GAS p. 13–15) --- */

  /** Itens de equipamento que são armas de fogo (catálogo ARMAS_DE_FOGO, tipo "arma"). */
  armasFogo() {
    return [...(this.items ?? [])].filter((i) => i.type === "equipamento"
      && armaFogoPorId(i.system?.armaFogoId ?? "")?.tipo === "arma");
  }

  /** Detalhe do catálogo de uma arma de fogo da ficha (ou null). */
  detalheArmaFogo(item) {
    return armaFogoDoItem(item);
  }

  /** Munição total no inventário (itens "Munição p/ Armas de Fogo", GAS p. 58). */
  municaoTotal() {
    return [...(this.items ?? [])]
      .filter((i) => i.type === "equipamento" && armaFogoPorId(i.system?.armaFogoId ?? "")?.tipo === "municao")
      .reduce((s, i) => s + (i.system?.quantidade ?? 0), 0);
  }

  /** Tem Usar Pólvora (GAS p. 23–30)? Sem ela, a arma de fogo é usada com penalidade (aviso). */
  temUsarPolvora() { return this.temAptidao("usarPolvora"); }

  /** Flags das aptidões ligadas a armas de fogo (combate + Saika Ikki). */
  bonusArmasFogo() {
    return {
      usarPolvora: this.temUsarPolvora(),
      saqueRapido: this.temAptidao("saqueRapido"),
      recargaPrecisa: this.temAptidao("recargaPrecisa"),
      gunFu: this.temAptidao("gunFu"),
      miraVital: this.temAptidao("miraVital"),
      armamentoPesado: this.temAptidao("armamentoPesado"),
      alcanceEstendido: this.temAptidao("alcanceEstendido"),
      atiradorAgil: this.temAptidao("atiradorAgil"),
      tiroLongo: this.temAptidao("tiroLongo"),
      especialistaArmasFogo: this._categoriasAptidao("especialista").some((c) => (c ?? "").toLowerCase().includes("armas de fogo"))
    };
  }

  /** Alcance efetivo de uma arma de fogo da ficha (Alcance Estendido +10 m; senão Tiro Longo dobra). */
  alcanceEfetivoArmaFogo(item) {
    const detalhe = this.detalheArmaFogo(item);
    if (!detalhe) return 0;
    const b = this.bonusArmasFogo();
    return alcanceArmaFogo(detalhe, this.atributo("des"), { tiroLongo: b.tiroLongo, alcanceEstendido: b.alcanceEstendido });
  }

  /** Dano de arma de uma arma de fogo da ficha (Bacamarte por distância; Armamento Pesado +1 se modificada). */
  danoArmaArmaFogo(item, distancia = null) {
    const detalhe = this.detalheArmaFogo(item);
    if (!detalhe) return 0;
    return danoArmaFogo(detalhe, this.atributo("des"), distancia, { modificada: !!item.system?.modificada });
  }

  /** Dano base à distância com arma de fogo: (Des÷2) + dano de arma (LB p. 257). */
  danoBaseDistanciaArmaFogo(item, distancia = null) {
    return Math.max(0, Math.ceil(this.atributo("des") / 2) + this.danoArmaArmaFogo(item, distancia));
  }

  /** CD efetiva ao disparar com uma arma de fogo: −1 se Danificada (GAS p. 57). */
  cdEfetivaArmaFogo(item) {
    return this.habilidadeEfetiva("cd", { categoria: "Armas de Fogo" }) - (item?.system?.danificada ? 1 : 0);
  }

  /**
   * Valida as armas de fogo da ficha (GAS p. 56–58). Só AVISA — nunca
   * bloqueia. O valor da penalidade por usar sem Usar Pólvora NÃO
   * consta no GAS p. 56 (só diz "sem penalidade" com a aptidão) — o
   * aviso não inventa número (TODO).
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarArmasFogo() {
    const avisos = [];
    const b = this.bonusArmasFogo();
    const des = this.atributo("des");
    for (const item of this.armasFogo()) {
      const detalhe = this.detalheArmaFogo(item);
      if (!detalhe) continue;
      if (!b.usarPolvora) avisos.push(`${item.name}: sem a aptidão Usar Pólvora (GAS p. 23–30) — a arma é usada com penalidade; o valor da penalidade não consta no livro (GAS p. 56).`);
      if (des < (detalhe.desMinimo ?? 0)) avisos.push(`${item.name}: Destreza ${des} abaixo do mínimo ${detalhe.desMinimo} (GAS p. 57–58).`);
      if (item.system?.danificada) avisos.push(`${item.name}: Danificada — −1 em CD; repare com teste de Mecanismo (Dif = Manuseio ${detalhe.manuseio}) e Usar Pólvora (GAS p. 57).`);
      if (!item.system?.carregada) avisos.push(`${item.name}: descarregada — recarregue (ação de movimento, 1 munição) antes de disparar (GAS p. 56).`);
    }
    if (this.armasFogo().length > 0 && this.municaoTotal() === 0) {
      avisos.push("Sem munição no inventário — cada recarga consome 1 Munição p/ Armas de Fogo (GAS p. 58).");
    }
    return { ok: avisos.length === 0, avisos };
  }

  /** Consome 1 munição do inventário (GAS p. 58). Retorna o item usado ou null. */
  async _consumirMunicao() {
    const item = [...(this.items ?? [])].find((i) => i.type === "equipamento"
      && armaFogoPorId(i.system?.armaFogoId ?? "")?.tipo === "municao" && (i.system?.quantidade ?? 0) > 0);
    if (!item) return null;
    await item.update({ "system.quantidade": (item.system.quantidade ?? 0) - 1 });
    return item;
  }

  /**
   * Recarga normal (GAS p. 56): ação de movimento, 1 munição. Deixa
   * a arma carregada. A ação gasta é marcada pelo jogador no HUD.
   */
  async recarregarArmaFogo(item) {
    if (!item || !this.detalheArmaFogo(item)) return false;
    if (item.system?.carregada) {
      ui.notifications.info(`${item.name} já está carregada.`);
      return true;
    }
    const municao = await this._consumirMunicao();
    if (!municao) {
      ui.notifications.warn("Sem munição — cada recarga consome 1 Munição p/ Armas de Fogo (GAS p. 58).");
      return false;
    }
    await item.update({ "system.carregada": true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Recarga — ${item.name}`,
      content: "<p>Arma carregada (ação de movimento, 1 munição). Pronta para disparar.</p>",
      messageMode: "public"
    });
    return true;
  }

  /**
   * Recarga Rápida de Pólvora (GAS p. 57): com Saque Rápido + Usar
   * Pólvora, recarrega com ação LIVRE, até 2×/rodada (o limite por
   * rodada é contado pelo HUD). Teste de Prestidigitação contra o
   * Manuseio da arma. Sucesso: recarrega; falha: recarrega mesmo
   * assim, mas causa Falha de Pólvora. Simular 1 Dado (LB p. 251)
   * NÃO é possível — salvo com Recarga Precisa (GAS p. 13–15).
   */
  async rollRecargaRapida(item, { simular = false, segundaArmaId = null } = {}) {
    const detalhe = this.detalheArmaFogo(item);
    if (!detalhe) return null;
    const b = this.bonusArmasFogo();
    if (!b.saqueRapido || !b.usarPolvora) {
      ui.notifications.warn("Recarga Rápida de Pólvora exige Saque Rápido e Usar Pólvora (GAS p. 57).");
      return null;
    }
    if (item.system?.carregada) {
      ui.notifications.info(`${item.name} já está carregada.`);
      return true;
    }
    const municao = await this._consumirMunicao();
    if (!municao) {
      ui.notifications.warn("Sem munição — cada recarga consome 1 Munição p/ Armas de Fogo (GAS p. 58).");
      return false;
    }
    const precisao = this.periciaEfetiva("prestidigitacao");
    let res;
    if (simular && b.recargaPrecisa) {
      // Simular 1 Dado (LB p. 251): assume-se 1d8 = 8; rola só o outro dado.
      const roll = new Roll(`1d8 + 8 + ${precisao}`, this.getRollData());
      await roll.evaluate();
      const dados = (roll.dice[0]?.total ?? 0) + 8;
      const critico = dados >= 15;
      const erroCritico = dados <= 3;
      const sucesso = critico || (!erroCritico && roll.total >= detalhe.manuseio);
      res = { roll, dados, critico, erroCritico, sucesso, grau: erroCritico ? 0 : grauDeDano(dados) };
      await roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Recarga Rápida de Pólvora (Simular 1 Dado — Recarga Precisa) — ${sucesso ? "Sucesso" : "Fracasso"} (Dif ${detalhe.manuseio})`,
        messageMode: this._modoMensagemInformativa()
      });
    } else {
      if (simular) ui.notifications.warn("Simular 1 Dado na Recarga Rápida exige Recarga Precisa (GAS p. 13–15) — rolagem normal.");
      res = await this.rollTeste(precisao, "Recarga Rápida de Pólvora", detalhe.manuseio);
    }
    await item.update({ "system.carregada": true });
    if (!res.sucesso) await this.aplicarFalhaPolvora(item);
    // v2.9.0 — Recarga dupla com Ambidestria (GAS p. 57): com
    // Ambidestria e duas armas de fogo, recarregar ambas com uma
    // única Recarga Rápida de Pólvora (o HUD passa a 2ª arma).
    if (segundaArmaId && this.temAptidao("ambidestria")) {
      const segunda = (this.items ?? []).find((i) => i.id === segundaArmaId && i.type === "equipamento" && (i.system?.armaFogoId ?? ""));
      if (segunda && !segunda.system?.carregada) {
        const municao2 = await this._consumirMunicao();
        if (municao2) {
          await segunda.update({ "system.carregada": true });
          if (!res.sucesso) await this.aplicarFalhaPolvora(segunda);
          await ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this }),
            flavor: "Recarga Rápida de Pólvora — Ambidestria",
            content: `<p>Com Ambidestria, a mesma Recarga Rápida recarregou também <strong>${escaparHtmlChat(segunda.name)}</strong> (GAS p. 57).</p>`,
            messageMode: "public"
          });
        } else {
          ui.notifications.warn(`Sem munição para recarregar ${segunda.name} — cada recarga consome 1 Munição p/ Armas de Fogo (GAS p. 58).`);
        }
      }
    }
    return res;
  }

  /**
   * Disparo com arma de fogo (GAS p. 56–58): teste de CD contra Dif
   * 9 + precisão do alvo (LB p. 249); Dano Final = base × grau (LB p.
   * 257–258). A arma precisa estar carregada; o disparo a deixa
   * descarregada. Falha crítica (2–3) no teste de CD causa Falha de
   * Pólvora (GAS p. 56–57). Mira Vital (GAS p. 13–15): com Mira
   * Apurada e sem Desarme/Flechada, +0,5 Grau de Dano (opts.miraVital).
   */
  async rollDisparo(item, { distancia = null, miraVital = false } = {}) {
    const detalhe = this.detalheArmaFogo(item);
    if (!detalhe) return null;
    if (!item.system?.carregada) {
      ui.notifications.warn(`${item.name} está descarregada — recarregue antes de disparar (GAS p. 56).`);
      return null;
    }
    // v2.14.0 — Dif do alvo mirado numa só fonte (_difAlvoMirado); antes a mesma conta vivia inline aqui.
    // v2.18.0 — "cd": o Fintado para um aliado vale também à distância (LB p. 263).
    const difAlvo = this._difAlvoMirado("cd");
    const precisao = this.cdEfetivaArmaFogo(item);
    const danoBase = this.danoBaseDistanciaArmaFogo(item, distancia);
    // v2.9.0 — penalidade sem Usar Pólvora (GAS p. 56–58): a seção não
    // dá valor próprio; o único valor numérico nos livros é o −3 geral
    // por atacar com arma que não sabe usar (LB p. 128; GAS p. 30,
    // Usar Arma). O sistema NÃO aplica automaticamente — o aviso cita
    // o −3 geral e o jogador/mestre decide; aplicar às armas de fogo
    // seria inferência por analogia (o livro não as classifica como
    // "marcial ou especial").
    if (!this.temUsarPolvora()) {
      ui.notifications.warn(`${item.name}: sem a aptidão Usar Pólvora. A seção de armas de fogo (GAS p. 56–58) não dá valor próprio de penalidade; o −3 geral por atacar com arma que não sabe usar (LB p. 128) é a referência — o jogador/mestre decide se aplica.`);
    }
    const res = await this.rollTeste(precisao, `Disparo — ${item.name} (CD)`, difAlvo);
    const acertou = difAlvo == null ? !res.erroCritico : res.sucesso;
    let danoFinal = acertou ? danoBase * res.grau : 0;
    let grauTexto = `Grau ${res.grau}`;
    if (acertou && miraVital && this.temAptidao("miraVital")) {
      danoFinal = miraVitalDanoFinal(danoBase, res.grau);
      grauTexto = `Grau ${res.grau} + 0,5 (Mira Vital)`;
    }
    await item.update({ "system.carregada": false });
    if (res.erroCritico) await this.aplicarFalhaPolvora(item);
    const alvoDisparo = [...(globalThis.game?.user?.targets ?? [])].map((t) => t?.actor ?? t).find((a) => a && a !== this) ?? null;
    const propostaDano = acertou ? ShinobiActor._propostaDano(alvoDisparo, danoFinal, { critico: res.critico, letal: true }) : null;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${item.name} — Dano`,
      content: `<p>Dano base ${danoBase} × ${grauTexto} = <strong>${danoFinal}</strong> de dano.</p>${ShinobiActor._htmlPropostaDano(alvoDisparo, danoFinal, { critico: res.critico, letal: true })}`,
      flags: { "shinobi-no-sho": { tipo: "disparo", armaFogoId: detalhe.id, danoFinal, grau: res.grau, critico: res.critico, propostaDano } },
      messageMode: "public"
    });
    return { ...res, danoFinal, difAlvo };
  }

  /**
   * v2.9.0 — Tiro barulhento (GAS p. 56): disparos são barulhentos e
   * expõem a posição do atirador; identificar a posição de quem
   * disparou é um teste de Perceber Dif 14 (se ainda estiver escondido
   * após o disparo), salvo se acobertado por som mais alto.
   */
  async rollIdentificarDisparo() {
    return this.rollTeste(this.pericia("perceber"), "Identificar a posição do disparo (Perceber)", 14);
  }

  /**
   * Falha de Pólvora (GAS p. 56–57): a arma fica Danificada; se já
   * estava danificada, é destruída permanentemente. A destruição NÃO
   * apaga o item sozinha — o jogador remove o item da ficha (o sistema
   * não decide pelo jogador). Retorna "danificada" | "destruida".
   */
  async aplicarFalhaPolvora(item) {
    if (!item || !this.detalheArmaFogo(item)) return null;
    if (falhaPolvoraDestroi(item.system?.danificada)) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Falha de Pólvora — ${item.name}`,
        content: "<p>A arma já estava Danificada e sofreu outra Falha de Pólvora: <strong>destruída permanentemente</strong> (GAS p. 56–57). Remova o item da ficha — é preciso obter uma nova.</p>",
        messageMode: "public"
      });
      return "destruida";
    }
    await item.update({ "system.danificada": true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Falha de Pólvora — ${item.name}`,
      content: "<p>A arma fica <strong>Danificada</strong> (−1 em CD). Reparo: teste de Mecanismo (Dif = Manuseio) com Usar Pólvora e uma cena de trabalho (GAS p. 57).</p>",
      messageMode: "public"
    });
    return "danificada";
  }

  /**
   * Reparo de arma Danificada (GAS p. 57): precisa de Usar Pólvora,
   * uma cena de trabalho (a duração é do narrador — o jogador
   * confirma fora do sistema) e um teste de Mecanismo com Dif =
   * Manuseio da arma. Sucesso: perde Danificada. Falha: continua
   * Danificada. Falha crítica: destruída permanentemente (remover o
   * item da ficha). Retorna "reparada" | "danificada" | "destruida".
   */
  async repararArmaFogo(item) {
    const detalhe = this.detalheArmaFogo(item);
    if (!detalhe) return null;
    if (!item.system?.danificada) {
      ui.notifications.info(`${item.name} não está Danificada.`);
      return true;
    }
    if (!this.temUsarPolvora()) {
      ui.notifications.warn("Reparar arma de fogo exige Usar Pólvora (GAS p. 57).");
      return false;
    }
    const res = await this.rollTeste(this.periciaEfetiva("mecanismos"), `Reparo — ${item.name} (Mecanismo)`, detalhe.manuseio);
    if (res.erroCritico) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Reparo — ${item.name}`,
        content: "<p>Falha crítica no reparo: a arma é <strong>destruída permanentemente</strong> (GAS p. 57). Remova o item da ficha.</p>",
        messageMode: "public"
      });
      return "destruida";
    }
    if (res.sucesso) {
      await item.update({ "system.danificada": false });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Reparo — ${item.name}`,
        content: "<p>Reparo concluído: a arma perde a condição Danificada.</p>",
        messageMode: "public"
      });
      return "reparada";
    }
    return "danificada";
  }

  /**
   * Gun Fu (GAS p. 13–15): enquanto empunhar Armas de Fogo, pode
   * bloquear com arma de fogo usando precisão de CD no lugar de CC —
   * e a arma NÃO fica Danificada (o bloqueio normal com arma de fogo
   * causa Falha de Pólvora, GAS p. 56–57). Teste resistido: quem
   * chama compara com o total do ataque.
   */
  async rollBloqueioGunFu() {
    if (!this.temAptidao("gunFu")) {
      ui.notifications.warn("Bloqueio com arma de fogo (CD) exige Gun Fu (GAS p. 13–15).");
      return null;
    }
    if (this.armasFogo().length === 0) {
      ui.notifications.warn("Gun Fu exige empunhar uma Arma de Fogo.");
      return null;
    }
    // CD efetiva da arma empunhada (inclui −1 se Danificada — GAS p. 57);
    // a arma NÃO fica Danificada por bloquear com Gun Fu (GAS p. 13–15).
    return this.rollTeste(this.cdEfetivaArmaFogo(this.armasFogo()[0]), "Bloqueio com arma de fogo (Gun Fu — CD) — compare com o total do ataque");
  }

  /* --- v1.3.0 — Ferramentas Shinobi Utilitárias (GAS p. 59–60; p. 70; LB p. 130, 134–135) --- */

  /** Itens de equipamento que são ferramentas utilitárias (catálogo FERRAMENTAS_UTILITARIAS). */
  ferramentas() {
    return [...(this.items ?? [])].filter((i) => i.type === "equipamento"
      && ferramentaPorId(i.system?.ferramentaId ?? ""));
  }

  /** Detalhe do catálogo de uma ferramenta da ficha (ou null). */
  detalheFerramenta(item) {
    return ferramentaDoItem(item);
  }

  /** Flags das aptidões ligadas às ferramentas utilitárias (GAS p. 23–30). */
  bonusFerramentas() {
    return {
      arremessadorUtilitarios: this.temAptidao("arremessadorUtilitarios"),
      arremessadorEficiente: this.temAptidao("arremessadorEficiente"),
      utilitaristaRapido: this.temAptidao("utilitaristaRapido"),
      saqueRapido: this.temAptidao("saqueRapido")
    };
  }

  /** Alcance efetivo de uma ferramenta da ficha (Arremessador: 5 m + 1×Des, só se alcance > 1 m). */
  alcanceEfetivoFerramenta(item) {
    const detalhe = this.detalheFerramenta(item);
    if (!detalhe) return 0;
    return alcanceFerramenta(detalhe, this.atributo("des"), { arremessador: this.bonusFerramentas().arremessadorUtilitarios });
  }

  /** Ação para usar uma ferramenta da ficha (Utilitarista Rápido: Padrão vira Movimento). */
  acaoEfetivaFerramenta(item) {
    const detalhe = this.detalheFerramenta(item);
    if (!detalhe) return "";
    return acaoFerramenta(detalhe, { utilitaristaRapido: this.bonusFerramentas().utilitaristaRapido });
  }

  /** Mínimo de projéteis para causar dano (Arremessador Eficiente: 1 — GAS p. 23–30). */
  minimoProjeteisParaDano(minimoNormal) {
    return minimoProjeteis(minimoNormal, this.bonusFerramentas().arremessadorEficiente);
  }

  /**
   * v2.96.0 — Baixa de estoque do arremesso (LB p. 137–139):
   * kunai/shuriken/senbon em CD gastam o minimo do catalogo por
   * ataque (3; 1 com Arremessador Eficiente). Silencioso: sem
   * aviso, sem nota no chat — o sistema so faz. CC nao gasta.
   */
  _consumoProjeteisAtaque(habilidadeId, armaNome) {
    if (habilidadeId !== "cd" || !armaNome) return null;
    const tabela = armaTabelaPorNome(armaNome);
    if (!tabela?.minProjeteis) return null;
    const quantidade = minimoProjeteis(tabela.minProjeteis,
      this.bonusFerramentas().arremessadorEficiente);
    const estoque = this._estoqueProjeteis(tabela.id);
    return { armaId: tabela.id, armaNome, quantidade, estoque };
  }

  _itensProjeteis(armaId) {
    return [...(this.items ?? [])]
      .filter((i) => armaTabelaDoItem(i)?.id === armaId)
      .sort((a, b) => Number(!!b.system?.equipada) - Number(!!a.system?.equipada));
  }

  _estoqueProjeteis(armaId) {
    return this._itensProjeteis(armaId)
      .reduce((s, i) => s + Math.max(0, Number(i.system?.quantidade) || 0), 0);
  }

  /** Baixa silenciosa, uma vez por preparo (golpe do multiplo
   * recebe copia propria; prompt refeito nao baixa de novo). */
  async _consumirProjeteis(preparo) {
    const consumo = preparo?.consumoProjeteis;
    if (!consumo || consumo.consumido) return;
    consumo.consumido = true;
    let restante = Math.max(0, Number(consumo.quantidade) || 0);
    for (const item of this._itensProjeteis(consumo.armaId)) {
      if (restante <= 0) break;
      const atual = Math.max(0, Number(item.system?.quantidade) || 0);
      const baixa = Math.min(atual, restante);
      if (baixa > 0) {
        await item.update({ "system.quantidade": atual - baixa });
        restante -= baixa;
      }
    }
  }

  /**
   * Valida as ferramentas da ficha (GAS p. 59–60; p. 70; LB p. 130,
   * 134–135). Só AVISA — nunca bloqueia. Boleadeira exige Destreza 10
   * para empunhar; Kousen só tem a manobra Amarrar (que não está na
   * base — próximo incremento: Manobras).
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarFerramentas() {
    const avisos = [];
    const des = this.atributo("des");
    for (const item of this.ferramentas()) {
      const detalhe = this.detalheFerramenta(item);
      if (!detalhe) continue;
      if (des < (detalhe.desMinimo ?? 0)) avisos.push(`${item.name}: Destreza ${des} abaixo do mínimo ${detalhe.desMinimo} para empunhar (GAS p. 59–60).`);
      if ((item.system?.quantidade ?? 0) <= 0) avisos.push(`${item.name}: sem unidades no inventário — adicione mais pelo catálogo.`);
      if (detalhe.id === "kousen") avisos.push(`${item.name}: as manobras da Kousen (Amarrar e Puxar Projétil, LB p. 132) estão na parte Manobras do HUD (v1.4.0).`);
    }
    return { ok: avisos.length === 0, avisos };
  }

  /** Consome `quantidade` unidades de um item de ferramenta (GAS p. 59–60). Retorna false sem gastar nada se não houver o suficiente. */
  async _consumirFerramenta(item, quantidade = 1) {
    const atual = item.system?.quantidade ?? 0;
    if (atual < quantidade) {
      ui.notifications.warn(`${item.name}: só restam ${atual} unidade(s) — o uso precisa de ${quantidade}.`);
      return false;
    }
    await item.update({ "system.quantidade": atual - quantidade });
    return true;
  }

  /**
   * Usar uma ferramenta (GAS p. 59–60; p. 70; LB p. 130, 134–135).
   * - Boleadeira e Rede: ataque à distância (CD; Rede com −2) contra
   *   Dif 9 + ESQ do alvo (LB p. 249); acertando, o alvo fica Caído
   *   (Boleadeira) ou Impedido (Rede) — o jogador/mestre marca a
   *   condição. A Rede só vale contra alvo desprevenido ou indefeso:
   *   o jogador confirma antes de usar.
   * - Bombas, Estrepes e Tarja: não rolam ataque — o uso consome as
   *   unidades e posta o efeito no chat, com a Dif que os alvos devem
   *   testar (Marcação/Luminosa: Dif 9 + Int; Som de Trovão: Vigor
   *   Dif 18; Tarja: Agi/Prontidão Dif 7 + Int, +1 por tarja adicional).
   *   Bomba de Marcação e Bomba Luminosa: no máximo 2 bombas por uso.
   * - Tarja Explosiva: `quantidade` = nº de tarjas (dano 4 até 4
   *   tarjas; 5+ tarjas = dano igual ao nº de tarjas; diâmetro
   *   5 m + 1 m por tarja adicional — LB p. 134–135).
   * - Kousen: manobras Amarrar e Puxar Projétil (LB p. 132) — o
   *   botão "Usar" da ferramenta chama a manobra Amarrar (sem teste:
   *   só contra alvo desprevenido/indefeso, ou fintado com Des 12).
   * - Tampões de Ouvido: colocar é ação de movimento (o jogador marca
   *   a condição Surdo no HUD enquanto usar — GAS p. 70).
   * @param {object} item Item de ferramenta.
   * @param {{quantidade?:number, comoMovimento?:boolean}} opts
   *   comoMovimento: usar o benefício do Utilitarista Rápido (ação de
   *   movimento em vez de padrão) — impede o Dragão de Fogo (LB p. 102)
   *   neste turno; o HUD marca o uso na rodada.
   */
  async rollUsarFerramenta(item, { quantidade = 1, comoMovimento = false } = {}) {
    const detalhe = this.detalheFerramenta(item);
    if (!detalhe) return null;
    if (detalhe.id === "kousen") {
      // v1.4.0 — Kousen: o botão "Usar" da ferramenta chama a manobra
      // Amarrar (LB p. 132) — sem teste, só contra alvo
      // desprevenido/indefeso (ou fintado, com Des 12).
      return this.rollAmarrar();
    }
    const b = this.bonusFerramentas();
    // Utilitarista Rápido (GAS p. 23–30): só vale para ação que custe
    // ação padrão; usar o benefício impede o Dragão de Fogo (LB p. 102).
    let acaoUsada = detalhe.acao || "—";
    if (comoMovimento) {
      if (!b.utilitaristaRapido) {
        ui.notifications.warn("Usar ferramenta com ação de movimento exige Utilitarista Rápido (GAS p. 23–30) — usando com a ação normal.");
      } else if (detalhe.acao !== "Padrão") {
        ui.notifications.warn(`${item.name} não custa ação padrão — o benefício do Utilitarista Rápido não se aplica aqui.`);
      } else {
        acaoUsada = "Movimento";
      }
    }
    // Bomba de Marcação e Bomba Luminosa: no máximo 2 bombas por uso.
    if ((detalhe.id === "bombaMarcacao" || detalhe.id === "bombaLuminosa") && quantidade > 2) {
      ui.notifications.warn(`${item.name}: no máximo 2 bombas por uso (GAS p. 59–60) — usando 2.`);
      quantidade = 2;
    }
    if (detalhe.id === "tampoesOuvido") {
      // Sem rolagem: colocar os tampões (ação de movimento; livre com
      // Saque Rápido — GAS p. 70). O jogador marca Surdo no HUD.
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Tampões de Ouvido — ${item.name}`,
        content: `<p>Tampões colocados (${b.saqueRapido ? "ação livre com Saque Rápido" : "ação de movimento"}). Protege contra efeitos sonoros (ex.: Bomba Som de Trovão); fica Surdo enquanto estiver usando (GAS p. 70). Marque a condição Surdo no HUD.</p>`,
        messageMode: "public"
      });
      return { acao: acaoUsada, usado: true };
    }
    if (!(await this._consumirFerramenta(item, quantidade))) return null;
    // Ataques à distância: Boleadeira (CD) e Rede (CD −2) — LB p. 249.
    // v2.18.0 — "cd": o Fintado para um aliado vale também à distância (LB p. 263).
    if (detalhe.id === "boleadeira" || detalhe.id === "rede") {
      const difAlvo = this._difAlvoMirado("cd");
      const precisao = this.habilidadeEfetiva("cd") + (detalhe.id === "rede" ? -2 : 0);
      const condicao = detalhe.id === "boleadeira" ? "Caído" : "Impedido";
      const res = await this.rollTeste(precisao, `${detalhe.id === "rede" ? "Rede (CD −2)" : "Boleadeira (CD)"} — ${item.name}`, difAlvo);
      const acertou = difAlvo == null ? !res.erroCritico : res.sucesso;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `${item.name} — Efeito`,
        content: acertou
          ? `<p>Acertou: o alvo fica <strong>${condicao}</strong>${detalhe.id === "boleadeira" ? " (não existe dificuldade em levantar-se — GAS p. 59–60)" : ""}. Marque a condição no HUD.${detalhe.id === "rede" ? " Escapar: ação padrão, ou teste de Força ou Escapar Dif 16 com ação padrão; com arma de corte, escapa com ação padrão sem teste (GAS p. 59–60)." : ""}</p>`
          : `<p>Errou — nenhum efeito. ${detalhe.id === "rede" ? "A Rede só pode ser usada contra alvo desprevenido ou indefeso (GAS p. 59–60) — confirme antes de usar." : ""}</p>`,
        flags: { "shinobi-no-sho": { tipo: "ferramenta", ferramentaId: detalhe.id, acertou } },
        messageMode: "public"
      });
      return { ...res, acertou, condicao, acao: acaoUsada };
    }
    // Demais ferramentas: efeito no chat, com a Dif dos alvos.
    let conteudo = `<p>${detalhe.efeito}</p>`;
    if (detalhe.id === "bombaMarcacao" || detalhe.id === "bombaLuminosa") {
      const dif = 9 + this.atributo("int");
      conteudo += `<p>Todos na área testam Agilidade ou Prontidão — <strong>Dif ${dif}</strong> (9 + Inteligência ${this.atributo("int")})${detalhe.id === "bombaMarcacao" ? " ou ficam Marcados (+3 de precisão para encontrar o marcado; sensor por olfato acerta automaticamente)" : " ou ficam Ofuscados por 3 turnos"} (GAS p. 59–60). Usadas ${quantidade} bomba(s).</p>`;
    } else if (detalhe.id === "bombaSomTrovao") {
      conteudo += `<p>Todos numa esfera de 100 m de diâmetro testam Vigor — <strong>Dif 18</strong> — ou ficam Surdos por 10 turnos. Tampões de ouvido ou cobertura grossa protegem (GAS p. 59–60).</p>`;
    } else if (detalhe.id === "bombaFumaca") {
      conteudo += `<p>Camuflagem parcial em meia-esfera de 10 m de diâmetro, dureza 0, por 3 turnos. Alvos na área podem usar Evadir ou outra defesa para sair, contra teste de CD do usuário (LB p. 130).</p>`;
    } else if (detalhe.id === "estrepes") {
      conteudo += `<p>Área circular de 5 m de diâmetro: quem pisa fica Lento (salvo Saltar com Atletismo); atravessar a pé causa 1 de dano por metro percorrido (GAS p. 59–60).</p>`;
    } else if (detalhe.id === "tarjaExplosiva") {
      const dano = danoTarjaExplosiva(quantidade);
      const diametro = diametroTarjaExplosiva(quantidade);
      const dif = difEscapeTarjaExplosiva(this.atributo("int"), quantidade);
      conteudo += `<p>Explosão com <strong>${quantidade} tarja(s)</strong>: dano base <strong>${dano}</strong>, diâmetro <strong>${diametro} m</strong>. Quem estiver no raio tem direito a reação: teste de Agilidade para escapar ou Prontidão para notar e fugir — <strong>Dif ${dif}</strong> (7 + Inteligência ${this.atributo("int")} + ${bonusDifTarjaExplosiva(quantidade)} por tarja adicional; sem teste se impedido ou sem poder se deslocar — LB p. 134–135).</p>`;
    }
    if (acaoUsada === "Movimento" && b.utilitaristaRapido) {
      conteudo += `<p>Usada com ação de movimento (Utilitarista Rápido) — <strong>não pode usar o Dragão de Fogo (LB p. 102) neste turno</strong>.</p>`;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${item.name} (${acaoUsada === "—" ? "uso" : `ação de ${acaoUsada.toLowerCase()}`})`,
      content: conteudo,
      flags: { "shinobi-no-sho": { tipo: "ferramenta", ferramentaId: detalhe.id, quantidade, acao: acaoUsada } },
      messageMode: "public"
    });
    return { acao: acaoUsada, usado: true, quantidade };
  }

  /* --- v0.4.0 — Hijutsu (LB p. 29; H1 p. 22–52; H2 p. 53–57) --- */

  /** Itens de jutsu do personagem. */
  jutsus() { return [...(this.items ?? [])].filter((i) => i.type === "jutsu"); }

  /** Itens de hijutsu do personagem. */
  hijutsus() { return [...(this.items ?? [])].filter((i) => i.type === "hijutsu"); }

  /** Tipos distintos de hijutsu (por identidade) — LB p. 29 conta TIPOS. */
  tiposHijutsu() {
    const porIdentidade = new Map();
    for (const i of this.hijutsus()) {
      // v2.63.2 — container de clã não é hijutsu (cabeçalho/validação).
      if ((i.system?.claId ?? "").trim()) continue;
      const chave = idHijutsuItem(i) || (i.name ?? "").trim().toLowerCase();
      if (!porIdentidade.has(chave)) porIdentidade.set(chave, i.name);
    }
    return [...porIdentidade.values()];
  }

  /**
   * Valida a regra de escolha (LB p. 29): 1 clã OU 1 hijutsu; clã não
   * pode comprar Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo
   * se a regra do hijutsu permitir (ex.: Hachimon, Senjutsu). Só AVISA
   * (o mestre pode permitir 2+ hijutsus ou hijutsu + clã — regra
   * opcional, LB p. 29) — nunca bloqueia a entrada do item.
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarHijutsu() {
    // v3.3.0 — validador puro (registro.mjs): exceções fechadas
    // (Hachimon/Senjutsu +1, Hibon+Tensai; terceiro volta a avisar)
    // e container de clã conta como clã mesmo sem texto na
    // identidade. Legado >1 só avisa: nada apagado/bloqueado.
    const containerCla = this.hijutsus().find((i) => (i.system?.claId ?? "").trim());
    const cla = (this.system.identidade?.cla ?? "").trim() || containerCla?.name || "";
    const tipos = this.hijutsus()
      .filter((i) => !(i.system?.claId ?? "").trim())
      .map((i) => ({ id: idHijutsuItem(i) ?? "", nome: i.name }));
    const avisos = validarTiposHijutsu({ tipos, cla }).avisos;
    // v2.26.1 — O aviso de nível dos efeitos foi REMOVIDO a pedido do
    // usuário (poluía a ficha: um Hachimon Tonkou Nv 1 gerava 7 avisos
    // repetidos). O nível do efeito vs. o nível do item continua visível
    // em cada linha de efeito (ficha/HUD, marcador `acima`), só não há
    // mais o parágrafo/lista de avisos. Os avisos de conflito acima
    // continuam — são raros e importantes.
    return { ok: avisos.length === 0, avisos };
  }

  // ------------------------------------------------------------------
  // v2.3.0 — Selos de mão (LB p. 86; LB p. 40; H1 p. 77–78).
  // O selo é somente um PRÉ-REQUISITO (a técnica usa selos ou não) —
  // não uma mecânica por si só. A lista dos 12 selos por nome NÃO
  // CONSTA nos livros (NOMES_12_SELOS = null) e não foi inventada.
  // ------------------------------------------------------------------

  /** O ator pode fazer selos de mão? Monta o contexto e usa podeFazerSelos(). */
  podeFazerSelos() {
    const ativos = new Set();
    for (const e of this.effects?.values() ?? []) {
      for (const s of e.statuses ?? []) ativos.add(s);
    }
    const modo = this.jinchuuriki()?.item?.system?.modoJinchuuriki ?? "";
    return podeFazerSelos({
      amputado: ativos.has("sns-amputado"),
      temMestreDosSelos: this.temTalentoId("mestreDosSelos"),
      prestidigitacao: this.pericia("prestidigitacao"),
      modoJinchuuriki: modo
    });
  }

  /** Avisos de selos na ficha: jutsus que exigem selos que o ator não pode fazer. v2.26.2 — itens de poder (poderId) não entram: o poder em si não é uma técnica com selos. */
  validarSelos() {
    const avisos = [];
    const selos = this.podeFazerSelos();
    if (selos.pode) return { ok: true, avisos };
    const comSelos = (this.items ?? []).filter((i) => i.type === "jutsu" && !(i.system?.poderId ?? "") && (i.system?.selos ?? true)).map((i) => i.name);
    if (comSelos.length === 0) return { ok: true, avisos };
    avisos.push(`${selos.motivo} Técnicas com selos na ficha (${comSelos.join(", ")}) não podem ser usadas assim.`);
    return { ok: false, avisos };
  }

  /**
   * Validação dos pré-requisitos dos poderes comuns (LB p. 91–123;
   * GAS p. 48–55) — v2.7.0. Só AVISO, nunca bloqueio (regra do loop).
   * O nível do poder é lido do `nivelComprado` do item jutsu (o item
   * carrega o nível com que a técnica é usada — ver DECISOES-AUTOMACAO
   * PC5). Pré-requisitos que dependem de escolha do jogador ou de
   * dado de outro poder (ex.: "elemento nível 2") não são verificados
   * aqui — estão no texto do efeito.
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarPoderesComuns() {
    const avisos = avisosPoderesIdentidadeNivel({
      items: [...(this.items ?? [])],
      nc: this.system?.nivel ?? 4,
      espirito: typeof this.atributo === "function" ? this.atributo("esp") : 0,
      claId: this.system?.identidade?.claId ?? "",
      claNome: this.system?.identidade?.cla ?? ""
    });
    avisos.push(...avisosEscolhasPoderes({ items: [...(this.items ?? [])] }));
    const jutsus = (this.items ?? []).filter((i) => i.type === "jutsu" && (i.system?.efeitoId ?? ""));
    for (const j of jutsus) {
      const efeito = efeitoComumPorId(j.system.efeitoId);
      if (!efeito) { avisos.push(`"${j.name}": efeito comum desconhecido (${j.system.efeitoId}).`); continue; }
      const poder = poderComumPorId(efeito.poderId);
      const nivel = j.system?.nivelComprado ?? efeito.nivel;
      const nome = `"${j.name}" (${efeito.nome})`;
      // Pré-requisitos do PODER.
      if (efeito.poderId === "fuuinjutsu" && this.atributo("int") < 6)
        avisos.push(`${nome}: Fuuinjutsu exige Inteligência 6 (LB p. 114).`);
      if (efeito.poderId === "iryou" && (!this.temTalentoId("ninjaMedico") || this.atributo("esp") < 6))
        avisos.push(`${nome}: Iryou Ninjutsu exige a aptidão Ninja Médico e Espírito 6 (LB p. 120).`);
      if (efeito.poderId === "rasengan" && this.atributo("esp") < 8)
        avisos.push(`${nome}: Rasengan exige Espírito 8 (LB p. 121).`);
      if (efeito.poderId === "magen" && (this.atributo("int") < 6 || !["fascinar", "miragem", "ilusaoProfunda"].every((a) => this.temTalentoId(a))))
        avisos.push(`${nome}: Magen exige Inteligência 6 e as aptidões Fascinar, Miragem e Ilusão Profunda (LB p. 233).`);
      // Pré-requisitos do EFEITO (só os verificáveis na ficha).
      if (efeito.id === "laminaDeRaios" && this.atributo("esp") < 8)
        avisos.push(`${nome}: Lâmina de Raios exige Espírito 8 (LB p. 109).`);
      if (efeito.id === "armaEletrica" && !jutsus.some((x) => x.system.efeitoId === "laminaDeRaios"))
        avisos.push(`${nome}: Arma Elétrica exige Lâmina de Raios (LB p. 109–110).`);
      if (efeito.id === "nevoa" && !this.temTalentoId("lutarAsCegas") && !this.temSensor())
        avisos.push(`${nome}: Névoa exige Lutar às Cegas ou habilidade de sensor (LB p. 111).`);
      // v3.33.0 (Onda 24): id/categoria estruturada mandam — Maestria
      // renomeada não some e Usar Arma casa pela escolha guardada
      // (nome "Usar Arma: Leque Gigante" nunca casava item com id).
      if (efeito.id === "flutuar" && (!this.temTalentoId("maestria")
        || !this._categoriasAptidao("usarArma").some((c) =>
          (c ?? "").toLowerCase().includes("leque gigante"))))
        avisos.push(`${nome}: Flutuar exige Maestria (Fuuton ou o poder usado) e Usar Arma: Leque Gigante (GAS p. 51).`);
      if (efeito.id === "ninjutsuNoWana" && this.pericia("mecanismos") < 10)
        avisos.push(`${nome}: Ninjutsu no Wana exige Mecanismos 10 (LB p. 117).`);
      if (efeito.id === "chakraNoSouin" && nivel < 7)
        avisos.push(`${nome}: Chakra no Souin exige Fuuinjutsu 7 (LB p. 117–118).`);
      if ((efeito.id === "shishouFuuin" || efeito.id === "keiyakuFuuin") && this.pericia("ocultismo") < 16)
        avisos.push(`${nome}: ${efeito.nome} exige Ocultismo 16 (LB p. 118–119).`);
      if (efeito.id === "shikiFuujin" && this.pericia("ocultismo") < 20)
        avisos.push(`${nome}: Shiki Fuujin exige Ocultismo 20 (LB p. 119).`);
      if (efeito.id === "rasenganCompleto" && !(this.atributo("esp") >= 14 || (this.atributo("esp") >= 12 && this.temTalentoId("chakraExpandido"))))
        avisos.push(`${nome}: Rasengan (Completo) exige Espírito 14 (ou 12 + Chakra Expandido) (LB p. 122).`);
      if (efeito.id === "oodamaRasengan" && (!(this.atributo("esp") >= 16 || (this.atributo("esp") >= 14 && this.temTalentoId("chakraExpandido"))) || !this.temTalentoId("tecnicaPoderosa")))
        avisos.push(`${nome}: Oodama Rasengan exige Espírito 16 (ou 14 + Chakra Expandido) e Técnica Poderosa (LB p. 122–123).`);
      if (efeito.id === "rasenganElemental" && nivel < 9)
        avisos.push(`${nome}: Rasengan Elemental exige Poder Rasengan 9 (LB p. 123).`);
      if (efeito.id === "rasenganElemental") {
        // v2.9.0 — pré-requisito "elemento nível 2" (LB p. 122): Katon,
        // Raiton ou Fuuton ≥ 2. O nível é o maior `nivelComprado` entre os
        // jutsus da ficha cujo efeito pertence a um dos 3 elementos.
        const nivelElemento = jutsus.reduce((m, x) => {
          const e = efeitoComumPorId(x.system.efeitoId);
          if (!e || !["katon", "raiton", "fuuton"].includes(e.poderId)) return m;
          return Math.max(m, x.system?.nivelComprado ?? e.nivel ?? 0);
        }, 0);
        if (nivelElemento < 2)
          avisos.push(`${nome}: Rasengan Elemental exige Katon, Raiton ou Fuuton nível 2 (LB p. 122) — o maior nível entre os jutsus da ficha nesses elementos é ${nivelElemento}.`);
      }
      if (efeito.id === "chakraNoMesu" && nivel < 6)
        avisos.push(`${nome}: Chakra no Mesu exige Iryou Ninjutsu nível 6 (LB p. 120–121).`);
      if (efeito.id === "inyuShoumetsu" && nivel < 6)
        avisos.push(`${nome}: In'yu Shoumetsu exige Iryou Ninjutsu nível 6 (LB p. 121).`);
      if (efeito.id === "shousen" && nivel < 7)
        avisos.push(`${nome}: Shousen exige Iryou Ninjutsu nível 7 (LB p. 121).`);
      if (poder && poder.id === "magen" && nivel < efeito.nivel)
        avisos.push(`${nome}: ${efeito.nome} é efeito de nível ${efeito.nivel} de Magen — o nível usado (${nivel}) está abaixo (LB p. 233–239).`);
    }
    return { ok: avisos.length === 0, avisos };
  }

  /**
   * Teste de Combate Próximo (LB p. 40): técnica de alcance à distância
   * usada dentro do alcance corpo-a-corpo de um inimigo (normalmente
   * 1 m) exige teste de Concentração (Dif 3 + nível de CC do inimigo de
   * maior precisão). Falhando, a técnica falha e os custos pagos são
   * perdidos. Com `aceitarMenos3: true`, em vez do teste, o chamador
   * aplica −3 de precisão no teste de CD (o retorno diz qual usar).
   * @returns {{usarMenos3:boolean, passou:boolean|null}} passou null = sem teste (usar −3).
   */
  async rollTesteCombateProximo(ccInimigo, { aceitarMenos3 = false } = {}) {
    if (aceitarMenos3) return { usarMenos3: true, passou: null };
    const dif = difCombateProximo(ccInimigo);
    const precisaoConc = this.periciaEfetiva("concentracao");
    const res = await this.rollTeste(precisaoConc, "Teste de Combate Próximo (Concentração)", dif);
    // v3.15.0 — Perícia Inata: Concentração ofertada no card; a
    // segunda rolagem vale p/ a mesa (o fluxo já seguiu — TODO).
    await this._oferecerPericiaInata("concentracao", precisaoConc,
      "Teste de Combate Próximo (Concentração)", dif, res);
    if (!res.sucesso) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Combate Próximo — técnica interrompida",
        content: `<p>O inimigo atrapalhou a técnica: o teste de Concentração falhou (Dif ${dif}). A técnica falha e todos os custos pagos para ela são perdidos (LB p. 40).</p>`,
        messageMode: "public"
      });
    }
    return { usarMenos3: false, passou: res.sucesso };
  }

  /**
   * v2.9.0 — Combo de Elementos (LB p. 90–91): valida dois efeitos de
   * poderes comuns (ver `validarComboElementos` em config.mjs) e posta
   * o resultado no chat. Só AVISO, nunca bloqueio: mesmo com avisos,
   * o combo pode ser usado — o mestre decide a compatibilidade final.
   * `principalId`/`secundarioId`: ids dos efeitos no catálogo.
   * `nivelPrincipal`/`nivelSecundario`: níveis usados (padrão: nível
   * do efeito). `comAliado`: com um aliado de elemento diferente.
   */
  async postarComboElementos(principalId, secundarioId, { nivelPrincipal = null, nivelSecundario = null, comAliado = false, diferencaPrecisao = null } = {}) {
    const v = validarComboElementos(principalId, secundarioId, {
      esp: this.atributo("esp"),
      int: this.atributo("int"),
      temTecnicaAcelerada: this.temAptidao("tecnicaAcelerada"),
      comAliado,
      diferencaPrecisao,
      nivelPrincipal,
      nivelSecundario
    });
    const p = v.principal, s = v.secundario;
    const lista = v.avisos.length > 0
      ? `<ul>${v.avisos.map((a) => `<li>${a}</li>`).join("")}</ul>`
      : "<p>Todos os pré-requisitos verificáveis foram cumpridos — a compatibilidade final é do mestre.</p>";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Combo de Elementos — ${p ? p.nome : principalId} + ${s ? s.nome : secundarioId}`,
      content: `<p><strong>Combo de Elementos</strong> (LB p. 90–91): ${p ? p.nome : principalId} (principal) + ${s ? s.nome : secundarioId} (secundário). Ação: <strong>${v.acao ?? "—"}</strong>; custo total de chakra: <strong>${v.custoTotal ?? "—"}</strong> (paga-se os dois custos). Um só teste de acerto (precisão do principal); testes de resistência por efeito.</p>${lista}`,
      messageMode: "public"
    });
    return v;
  }

  /**
   * v2.9.0 — Bônus de 1 ponto de Chakra Senjutsu (GAS p. 18): gastar
   * 1 ponto dá um dos bônus de BONUS_SENJUTSU, até o início do turno
   * seguinte. Usar é ação livre; não se gasta mais de 1 ponto no
   * mesmo bônus. O efeito do bônus é aplicado pelo jogador/mestre —
   * o sistema debita o ponto e registra o uso no chat.
   */
  async usarBonusSenjutsu(bonusId) {
    const bonus = bonusSenjutsuPorId(bonusId);
    if (!bonus) {
      ui.notifications.warn(`Bônus de Senjutsu desconhecido: ${bonusId}.`);
      return null;
    }
    const sen = this.system.recursosEspeciais?.senjutsu;
    if (!sen || (sen.value ?? 0) < 1) {
      ui.notifications.warn("Sem Chakra Senjutsu para gastar (GAS p. 18).");
      return null;
    }
    await this.update({ "system.recursosEspeciais.senjutsu.value": (sen.value ?? 0) - 1 });
    // v2.18.0 — o Modo Eremita dura enquanto houver ao menos 1 ponto
    // de Chakra Senjutsu (GAS p. 18): ao zerar, o modo se desfez.
    if ((sen.value ?? 0) - 1 <= 0 && this.modoAtivo("modoEremita")) {
      await this.desativarModo("modoEremita", { silencioso: true });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Modo Eremita — fim",
        content: `<p>O Chakra Senjutsu zerou: o Modo Eremita se desfez (GAS p. 18).</p>`,
        messageMode: "public"
      });
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Chakra Senjutsu — ${bonus.nome}`,
      content: `<p>Gastou <strong>1 ponto de Chakra Senjutsu</strong> (ação livre) para <strong>${bonus.nome}</strong>: ${bonus.descricao} Até o início do próximo turno (GAS p. 18). Não se pode gastar mais de 1 ponto no mesmo bônus.</p>`,
      messageMode: "public"
    });
    return { bonus: bonus.id, restante: (sen.value ?? 0) - 1 };
  }

  /**
   * Selos rápidos do Mestre dos Selos (LB p. 56–83): teste de
   * Prestidigitação, Dif 9 + 2× nível do poder. Falhando, gasta uma ação
   * de movimento extra; falha crítica impede a técnica no turno.
   * @returns {{ok:boolean, motivo:string}} ok false = técnica impedida no turno.
   */
  async rollSelosRapidos(nivel) {
    if (!this.temTalentoId("mestreDosSelos")) {
      ui.notifications.warn("Selos rápidos exigem a aptidão Mestre dos Selos (LB p. 56–83).");
      return { ok: false, motivo: "Sem Mestre dos Selos." };
    }
    const dif = difSelosRapidos(nivel);
    const res = await this.rollTeste(this.periciaEfetiva("prestidigitacao"), `Selos Rápidos — Mestre dos Selos (Dif ${dif})`, dif);
    if (res.erroCritico) {
      return { ok: false, motivo: "Falha crítica nos selos rápidos: a técnica não pode ser usada neste turno (LB p. 56–83)." };
    }
    if (!res.sucesso) {
      return { ok: true, motivo: "Selos rápidos falharam: gasta uma ação de movimento extra (LB p. 56–83)." };
    }
    return { ok: true, motivo: "" };
  }

  /**
   * Impedir Selos (H1 p. 77–78): ação parcial; quando um inimigo tentar
   * realizar selos de mão dentro do alcance corpo-a-corpo, saca a arma e
   * o ataca imediatamente. O ataque não causa dano e é automaticamente
   * esquivado, mas impede os selos: a técnica é interrompida e o inimigo
   * não pode usar poderes/técnicas dependentes de selos durante o turno
   * (sem perder a ação). Não pode ser usada em resposta a uma técnica
   * defensiva do inimigo que você mesmo atacou.
   */
  async rollImpedirSelos() {
    if (!this.temTalentoId("impedirSelos")) {
      ui.notifications.warn("Impedir Selos exige a aptidão Impedir Selos (Samurai, H1 p. 77–78).");
      return false;
    }
    const alvoSelos = this._alvoMirado();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Impedir Selos — ação parcial (H1 p. 77–78)",
      content: `<p>Você saca a arma e ataca ${alvoSelos ? `<strong>${escaparHtmlChat(alvoSelos.name)}</strong>, o inimigo marcado, que` : "o inimigo que"} tentava realizar selos de mão. O ataque não causa dano e é automaticamente esquivado, <strong>mas impede a realização dos selos</strong>: a técnica ou poder é imediatamente interrompida e o inimigo não poderá utilizar poderes e técnicas dependentes de selos de mão durante esse turno — sem perder a ação, podendo refazê-la como achar melhor.</p>`,
      messageMode: "public"
    });
    return true;
  }

  /**
   * Seguir Passo (H1 p. 78): ação parcial; se o oponente realizou o
   * Passo Seguro (LB p. 265) e tenta atacar com uma técnica ou poder
   * com selos de mão, força −3 de precisão no teste de CD dele (como se
   * ainda estivesse no alcance corpo-a-corpo) ou um teste de combate
   * próximo, à escolha do inimigo (LB p. 40).
   */
  async rollSeguirPasso() {
    if (!this.temTalentoId("seguirPasso")) {
      ui.notifications.warn("Seguir Passo exige a aptidão Seguir Passo (Samurai, H1 p. 78).");
      return false;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Seguir Passo — ação parcial (H1 p. 78)",
      content: `<p>O oponente fez o Passo Seguro (LB p. 265) e tenta atacar com uma técnica com selos de mão: ele recebe <strong>−3 de precisão no teste de CD</strong>, como se ainda estivesse no seu alcance corpo-a-corpo, ou realiza um teste de combate próximo (Concentração, Dif 3 + seu nível de CC — LB p. 40), à escolha dele.</p>`,
      messageMode: "public"
    });
    return true;
  }

  /* --- v2.5.0 — Samurai completo (H1 p. 75–78) ---
   * As 2 aptidões de selos (Impedir Selos e Seguir Passo) já estavam
   * na v2.3.0 — aqui só as 7 restantes do catálogo APTIDOES_SAMURAI.
   * Padrão dos rolls: a aptidão precisa estar na ficha (como Impedir
   * Selos); os pré-requisitos numéricos são validados na ficha por
   * validarAptidoes() (só aviso, nunca bloqueio). A Dif do alvo vem
   * do token mirado (9 + ESQ), como no rollDisparo; sem alvo, o
   * acerto é comparado com a defesa pelo mestre (teste contra teste).
   * O Dano de Arma da espada é informado pelo jogador no HUD — o
   * sistema não sabe sozinho qual espada está empunhada.
   * Lâmina de Chakra: o sistema NÃO guarda estado "lâmina ativa"
   * (não há flags de ator no código); o jogador marca "Lâmina de
   * Chakra ativa" no HUD quando for usar o Corte de Chakra — sem
   * marcar, o Corte não rola (a técnica só existe com a lâmina
   * envolta em chakra, H1 p. 76) e nenhum chakra é gasto. */

  /** Item hijutsu "Samurai" da ficha (ou null). */
  itemSamurai() {
    // v3.50.0: id manda (idHijutsuItem, nome legado sem hijutsuId).
    return (this.items ?? []).find((i) => i.type === "hijutsu" && idHijutsuItem(i) === "samurai") ?? null;
  }

  /** Resumo do Samurai para a ficha e o HUD. */
  resumoSamurai() {
    const item = this.itemSamurai();
    const aptidoes = APTIDOES_SAMURAI.map((a) => ({
      ...a, tem: this.temTalentoId(a.id, a.nome)
    }));
    const tem = !!item || aptidoes.some((a) => a.tem);
    const v = this.validarSamurai();
    const temPorId = (id) => aptidoes.some((a) => a.id === id && a.tem);
    return {
      tem, item,
      aptidoes,
      temEspadachim: temPorId("espadachim"),
      temSabreSamurai: temPorId("sabreSamurai"),
      temIaido: temPorId("iaido"),
      temYojinbo: temPorId("yojinbo"),
      temIssen: temPorId("issen"),
      temIaigiri: temPorId("iaigiri"),
      temArmaduraSamurai: temPorId("armaduraSamurai"),
      temImpedirSelos: this.temTalentoId("impedirSelos"),
      temSeguirPasso: this.temTalentoId("seguirPasso"),
      restricoes: "Restrição de Ninjutsu (H1 p. 75): não pode comprar poder comum nem Aptidão Shinobi; sem Bunshin, Henge ou Shunshin (o mestre pode retirar a restrição opcionalmente).",
      avisos: v.avisos,
      armadura: ARMADURA_BATALHA_SAMURAI
    };
  }

  /**
   * Validação do Samurai — só avisa, nunca bloqueia. O que é
   * verificável: os 3 jutsus básicos proibidos (Bunshin, Henge,
   * Shunshin — H1 p. 75) e aptidões restritas do Samurai sem o
   * hijutsu Samurai na ficha. "Poder comum" e "Aptidão Shinobi" não
   * têm campo que os distinga nos itens — ficam como texto no
   * resumo (decisão SM6).
   * @returns {{ok:boolean, avisos:string[]}}
   */
  validarSamurai() {
    const avisos = [];
    const item = this.itemSamurai();
    const basicos = ["bunshin", "henge", "shunshin"]; // v3.50.0: id manda
    if (item) {
      const presentes = (this.items ?? [])
        .filter((i) => i.type === "jutsu" && basicos.includes(idBasicoItem(i)))
        .map((i) => i.name);
      if (presentes.length > 0) {
        avisos.push(`Samurai não tem direito a usar os jutsus básicos ${presentes.join(", ")} (H1 p. 75) — confirme com o mestre.`);
      }
    }
    const semHijutsu = APTIDOES_SAMURAI
      .filter((a) => this.temTalentoId(a.id, a.nome) && !item)
      .map((a) => a.nome);
    if (semHijutsu.length > 0) {
      avisos.push(`Aptidão(ões) restrita(s) do Samurai sem o hijutsu Samurai na ficha (${semHijutsu.join(", ")}) — confirme com o mestre.`);
    }
    return { ok: avisos.length === 0, avisos };
  }

  /**
   * Bônus de precisão dos ataques com espada do Samurai (H1 p. 76–77):
   * - Iaido dá o benefício da Acuidade com espada leve ou mediana:
   *   CC = base + Des. Se o ator já tem Acuidade, o CC efetivo já é
   *   esse — o ajuste é 0. Senão, soma (Des − For) ao CC efetivo
   *   (base + For).
   * - Sabre Samurai dá o bônus do Especialista com espadas (+1 em
   *   CC): não acumula com o Especialista comprado para Espadas —
   *   vale o maior (1).
   * @returns {{acuidade:number, especialista:number, total:number}}
   */
  _bonusPrecisaoEspada() {
    const acuidade = (this.temTalentoId("iaido") && !this.temAptidao("acuidade"))
      ? this.atributo("des") - this.atributo("for") : 0;
    const especialista = Math.max(
      this.temTalentoId("sabreSamurai") ? 1 : 0,
      this._bonusEspecialista("espadas")
    );
    return { acuidade, especialista, total: acuidade + especialista };
  }

  /**
   * Lâmina de Chakra (Sabre Samurai, H1 p. 76): ação parcial,
   * duração sustentada, 3 de chakra — envolve de chakra a lâmina
   * das espadas empunhadas, como um uso do efeito Energizar.
   * Só debita e posta; o estado "ativa" é declarado pelo jogador
   * no HUD ao usar o Corte de Chakra (ver comentário da seção).
   */
  async rollLaminaChakra() {
    if (!this.temTalentoId("sabreSamurai")) {
      ui.notifications.warn("Lâmina de Chakra exige a aptidão Sabre Samurai (H1 p. 76).");
      return false;
    }
    if (!(await this.gastarChakra(3))) {
      ui.notifications.warn("Lâmina de Chakra: chakra insuficiente (custo 3).");
      return false;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Lâmina de Chakra — ação parcial, sustentada, 3 de chakra (H1 p. 76)",
      content: "<p>Você envolve de chakra a lâmina das espadas que está empunhando, como um uso do efeito Energizar (opcionalmente moldando a lâmina de chakra para outra aparência). Enquanto durar, você pode usar o <strong>Corte de Chakra</strong> — marque \"Lâmina de Chakra ativa\" no HUD.</p>",
      messageMode: "public"
    });
    return true;
  }

  /**
   * Corte de Chakra (Sabre Samurai, H1 p. 76): ação padrão, teste
   * de CC, alcance curto (5 m + 1 m/Esp), dano de um ataque comum
   * com a Lâmina de Chakra, custo de chakra = metade do Espírito.
   * Só com a Lâmina de Chakra ativa (o jogador marca no HUD);
   * sem ela, avisa e não gasta chakra. Com Issen e duas espadas,
   * o Dano de Arma é dobrado (H1 p. 77); com duas espadas sem
   * Issen, avisa e rola sem dobrar.
   */
  async rollCorteChakra({ danoArma = 0, duasEspadas = false, laminaAtiva = false } = {}) {
    if (!this.temTalentoId("sabreSamurai")) {
      ui.notifications.warn("Corte de Chakra exige a aptidão Sabre Samurai (H1 p. 76).");
      return null;
    }
    if (!laminaAtiva) {
      ui.notifications.warn("Corte de Chakra exige a Lâmina de Chakra ativa — use a Lâmina de Chakra primeiro e marque \"Lâmina de Chakra ativa\" no HUD (H1 p. 76).");
      return null;
    }
    const temIssen = this.temTalentoId("issen");
    if (duasEspadas && !temIssen) {
      ui.notifications.warn("Duas espadas no Corte de Chakra exigem Issen (H1 p. 77) — o Dano de Arma não foi dobrado.");
    }
    const esp = this.atributo("esp");
    const custo = custoCorteChakra(esp);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(`Corte de Chakra: chakra insuficiente (custo ${custo}).`);
      return null;
    }
    const danoBase = danoBaseCorteChakra(this.atributo("for"), danoArma, duasEspadas && temIssen);
    const bonus = this._bonusPrecisaoEspada();
    return this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase,
      label: "Corte de Chakra (Sabre Samurai)",
      bonusPrecisao: bonus.total,
      nota: `Alcance curto: ${alcanceCorteChakra(esp)} m (5 m + 1 m/Esp). Custo ${custo} de chakra (metade do Espírito). Não pode ser utilizada com Aptidões de Manobra (H1 p. 76).${duasEspadas && temIssen ? " Duas espadas (Issen): Dano de Arma dobrado." : ""}`
    });
  }

  /**
   * Corte Rápido do Iaido (H1 p. 77): ataque imediatamente após
   * sacar a espada — Destreza no dano em vez de Força; Finta como
   * ação livre. Uma só espada; incompatível com armas duplas.
   * Katana sem Ambidestria: +1 de dano (no dano base, decisão SM4).
   */
  async rollCorteRapido({ danoArma = 0, katana = false } = {}) {
    if (!this.temTalentoId("iaido")) {
      ui.notifications.warn("Corte Rápido exige a aptidão Iaido (H1 p. 77).");
      return null;
    }
    const danoBase = danoBaseCorteRapido(this.atributo("des"), danoArma, { katana, ambidestria: this.temAptidao("ambidestria") });
    const bonus = this._bonusPrecisaoEspada();
    return this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase,
      label: "Corte Rápido (Iaido)",
      bonusPrecisao: bonus.total,
      nota: `Dano com Destreza em vez de Força (H1 p. 77).${katana && !this.temAptidao("ambidestria") ? " Katana: +1 de dano." : ""} Você também pode realizar uma Finta como uma ação livre. Uma só espada; incompatível com armas duplas.`
    });
  }

  /**
   * Yojinbo (H1 p. 77): Investida + sacar a espada + atacar — +0,5
   * no grau de dano (dano final arredondado para cima); sem as
   * penalidades de defesa da Investida; sem outras manobras; uma
   * só espada, guardada na bainha antes do ataque.
   */
  async rollYojinbo({ danoArma = 0 } = {}) {
    if (!this.temTalentoId("yojinbo")) {
      ui.notifications.warn("Yojinbo exige a aptidão Yojinbo (H1 p. 77).");
      return null;
    }
    const bonus = this._bonusPrecisaoEspada();
    return this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase: this.danoBaseCorporal(danoArma),
      label: "Yojinbo (Investida)",
      bonusPrecisao: bonus.total,
      ajusteGrau: 0.5,
      motivoAjusteGrau: "Yojinbo +0,5 no grau de dano (H1 p. 77)",
      nota: "Investida com a espada guardada na bainha; sem as penalidades de defesa da manobra Investida; sem outras manobras; uma só espada; incompatível com armas duplas (H1 p. 77)."
    });
  }

  /**
   * Hadan (Issen, H1 p. 77): ação completa — só quando um inimigo
   * a 10 m ou mais tenta se aproximar (anunciar logo após o inimigo
   * informar a ação). Ataque com o Corte de Chakra; se bem-sucedido,
   * o inimigo tem a movimentação interrompida (perde a ação de
   * movimento, mantém a padrão). Exige a Lâmina de Chakra ativa.
   */
  async rollHadan({ danoArma = 0, duasEspadas = false, laminaAtiva = false } = {}) {
    if (!this.temTalentoId("issen")) {
      ui.notifications.warn("Hadan exige a aptidão Issen (H1 p. 77).");
      return null;
    }
    if (!laminaAtiva) {
      ui.notifications.warn("Hadan é um ataque com o Corte de Chakra e exige a Lâmina de Chakra ativa — use a Lâmina de Chakra primeiro e marque \"Lâmina de Chakra ativa\" no HUD (H1 p. 76–77).");
      return null;
    }
    const esp = this.atributo("esp");
    const custo = custoCorteChakra(esp);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(`Hadan: chakra insuficiente (custo ${custo}, como o Corte de Chakra).`);
      return null;
    }
    const danoBase = danoBaseCorteChakra(this.atributo("for"), danoArma, duasEspadas);
    const bonus = this._bonusPrecisaoEspada();
    return this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase,
      label: "Hadan (Issen — Corte de Chakra)",
      bonusPrecisao: bonus.total,
      nota: `Alcance curto: ${alcanceCorteChakra(esp)} m (5 m + 1 m/Esp). Custo ${custo} de chakra. Se bem-sucedido, o inimigo que tentava se aproximar tem a movimentação interrompida — perde a ação de movimento, mas mantém a ação padrão (mesmo com Investida). Não pode ser utilizada com Aptidões de Manobra (H1 p. 77).${duasEspadas ? " Duas espadas (Issen): Dano de Arma dobrado." : ""}`
    });
  }

  /**
   * Iaigiri (H1 p. 78): só como Golpe de Misericórdia — ataca com
   * o Corte Rápido do Iaido e recebe +1 no grau de dano (total de
   * grau de dano 5 para o Golpe de Misericórdia).
   */
  async rollIaigiri({ danoArma = 0, katana = false } = {}) {
    if (!this.temTalentoId("iaigiri")) {
      ui.notifications.warn("Iaigiri exige a aptidão Iaigiri (H1 p. 78).");
      return null;
    }
    const danoBase = danoBaseCorteRapido(this.atributo("des"), danoArma, { katana, ambidestria: this.temAptidao("ambidestria") });
    const bonus = this._bonusPrecisaoEspada();
    return this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase,
      label: "Iaigiri (Golpe de Misericórdia)",
      bonusPrecisao: bonus.total,
      ajusteGrau: 1,
      motivoAjusteGrau: "Iaigiri +1 no grau de dano (H1 p. 78)",
      nota: `Somente como Golpe de Misericórdia — grau de dano total 5 (H1 p. 78).${katana && !this.temAptidao("ambidestria") ? " Katana: +1 de dano." : ""} Não pode ser utilizada com Aptidões de Manobra.`
    });
  }

  /**
   * Aparar Lâmina (Espadachim, H1 p. 76): reação — quando usa o
   * Bloqueio contra uma arma cortante, desvia o fio da lâmina sem
   * enfrentá-la: a própria espada não é danificada nem destruída
   * por armas que ignoram dureza. Sem teste — só texto no chat.
   * O pré-requisito Destreza 10 é aviso, nunca bloqueio (regra do
   * loop): se não cumprido, a mensagem traz o aviso.
   */
  async rollApararLamina() {
    if (!this.temTalentoId("espadachim")) {
      ui.notifications.warn("Aparar Lâmina exige a aptidão Espadachim (H1 p. 76).");
      return false;
    }
    const avisoDes = this.atributo("des") < 10
      ? "<p><strong>Aviso:</strong> Aparar Lâmina requer Destreza 10 (H1 p. 76) — confirme com o mestre.</p>" : "";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Aparar Lâmina — reação (Bloqueio, H1 p. 76)",
      content: `<p>Ao usar a reação de Bloqueio contra uma arma cortante, você desvia o fio da lâmina do inimigo sem enfrentá-la diretamente — <strong>sua espada não é danificada nem destruída</strong> por armas que ignoram dureza.</p>${avisoDes}`,
      messageMode: "public"
    });
    return true;
  }

  /* --- v1.6.0 — Kuchiyose (LB p. 224–232; GAS p. 46–47; H1; H2) --- */

  /** Espécie da invocação (só faz sentido no ator tipo "invocacao"). */
  especieKuchiyose() {
    return especiePorId(this.system.kuchiyose?.especie ?? "");
  }

  /** Baixo Intelecto (tubarão H1 p. 8; aranha H2 p. 35; doki H2 p. 106; desenho H2 p. 27): Int sempre 0, falha automática em testes de Inteligência. */
  falhaAutomaticaInteligencia() {
    return this.type === "invocacao" && !!this.especieKuchiyose()?.inteligenciaZero;
  }

  /** Posta no chat a falha automática de um teste de Inteligência (Baixo Intelecto). */
  async postarFalhaInteligencia(label) {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${label} — Falha Automática`,
      content: `<p>Baixo Intelecto: Inteligência sempre zero — falha automática em qualquer teste deste atributo (${this.especieKuchiyose()?.fonte ?? "LB p. 224"}).</p>`,
      flags: { "shinobi-no-sho": { tipo: "falhaAutomatica", atributo: "int" } },
      messageMode: "public"
    });
    return null;
  }

  /**
   * O poder Kuchiyose do personagem — como hijutsu (item tipo hijutsu)
   * ou como poder comum (item tipo jutsu chamado "Kuchiyose").
   * @returns {{item, nivel:number, comoHijutsu:boolean, custo:number}|null}
   */
  temKuchiyose() {
    // v3.50.0: id manda (hijutsuId/poderId; nome legado sem id).
    const hij = this.hijutsus().find((i) => idHijutsuItem(i) === "kuchiyose");
    if (hij) return { item: hij, nivel: hij.system?.nivel ?? 0, comoHijutsu: true, custo: custoChakraKuchiyose(hij.system?.nivel ?? 0) };
    const jut = this.jutsus().find((i) => (i.system?.poderId ?? "").trim() === "kuchiyose"
      || (!(i.system?.poderId ?? "").trim() && !(i.system?.efeitoId ?? "").trim()
        && (i.name ?? "").trim().toLowerCase() === "kuchiyose"));
    if (jut) return { item: jut, nivel: jut.system?.nivelComprado ?? 0, comoHijutsu: false, custo: custoChakraKuchiyose(jut.system?.nivelComprado ?? 0) };
    return null;
  }

  /**
   * Valida um uso do poder Kuchiyose com o contexto deste ator — só
   * AVISA, nunca bloqueia (pré-requisitos e limites são do mestre).
   */
  validarKuchiyoseUso({ especieId, quantidade = 1, nc = null, tamanho = null } = {}) {
    const k = this.temKuchiyose();
    const especie = especiePorId(especieId ?? "");
    const ncInv = nc ?? ncMaximoKuchiyose(k?.nivel ?? 0, quantidade, especie);
    return validarKuchiyose({
      especieId, nivelPoder: k?.nivel ?? 0, quantidade, nc: ncInv,
      tamanho: tamanho ?? "Médio",
      espirito: this.atributo("esp"), inteligencia: this.atributo("int"),
      temCla: (this.system.identidade?.cla ?? "").trim() !== "",
      temOutroHijutsu: this.tiposHijutsu().filter((t) => (t ?? "").toLowerCase() !== "kuchiyose").length > 0,
      comoHijutsu: !!k?.comoHijutsu
    });
  }

  /** v3.12.0 — Usos de Kuchiyose nesta cena, persistidos na flag
   * do ator (sobrevive a recarregar; legado em memória é fallback). */
  usosKuchiyoseCena() {
    const flag = this._flagAptidao("usosKuchiyoseCena");
    return flag != null && Number.isFinite(Number(flag))
      ? Math.max(0, Number(flag)) : Math.max(0, this._usosKuchiyoseCena ?? 0);
  }
  async _gravarUsosKuchiyoseCena(n) {
    this._usosKuchiyoseCena = Math.max(0, n);
    await this._setFlagAptidao("usosKuchiyoseCena", this._usosKuchiyoseCena);
  }

  /** Usos do poder Kuchiyose restantes nesta cena (1 comum; 2 como Hijutsu — LB p. 224; H1 p. 22). */
  usosKuchiyoseRestantes() {
    const k = this.temKuchiyose();
    if (!k) return 0;
    return Math.max(0, usosPorCenaKuchiyose(k.comoHijutsu) - this.usosKuchiyoseCena());
  }

  /**
   * Invocar (LB p. 224): debita 2 × nível usado de chakra, marca 1 uso
   * da cena e posta a invocação no chat (espécie, quantidade, NC máx.,
   * Comandar Parceiro). A ficha da criatura é criada pela ação
   * `criarInvocacao()` — aqui só o uso do poder.
   */
  async rollInvocar({ especieId, quantidade = 1, nivelUsado = null, nc = null } = {}) {
    const k = this.temKuchiyose();
    if (!k) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kuchiyose.SemPoder"));
      return null;
    }
    const especie = especiePorId(especieId ?? "");
    if (!especie) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kuchiyose.EscolhaEspecie"));
      return null;
    }
    const nivel = nivelUsado ?? k.nivel;
    const ncInvocacao = nc ?? ncMaximoKuchiyose(nivel, quantidade, especie);
    const custo = custoChakraKuchiyose(nivel);
    if (this.usosKuchiyoseRestantes() <= 0) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kuchiyose.SemUsos"));
      return null;
    }
    const ok = await this.gastarChakra(custo);
    if (!ok) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await this._gravarUsosKuchiyoseCena(this.usosKuchiyoseCena() + 1);
    const avisos = this.validarKuchiyoseUso({ especieId, quantidade, nc: ncInvocacao }).avisos;
    const capanga = !k.comoHijutsu && ((this.system.identidade?.cla ?? "").trim() !== "" || this.tiposHijutsu().filter((t) => (t ?? "").toLowerCase() !== "kuchiyose").length > 0);
    // v3.12.0 — card direto com delta (chakra + uso da cena) e
    // Desfazer; sem token/ownership (fora do escopo aprovado).
    await this._cardDeltaRecursos({
      flavor: `Kuchiyose — ${especie.nome} (LB p. 224)`,
      deltaRecursos: { chakra: -custo }, usoKuchiyoseDelta: 1,
      flagsExtra: { kuchiyose: { especie: especie.id, quantidade, nc: ncInvocacao, custo } },
      content: `<p><strong>${especie.nome}</strong> — ${quantidade} criatura(s), NC ${ncInvocacao} (máx. ${ncMaximoKuchiyose(nivel, quantidade, especie)}), custo ${custo} de chakra.</p><p>Comandar Parceiro (LB p. 269): a invocação não tem iniciativa — age no seu turno; se você e ela usarem a ação padrão na mesma rodada, o dano de cada um é dividido por 2 (por 3 com 2 parceiros).</p>${capanga ? `<p>Capanga: Kuchiyose comum com clã ou outro hijutsu — −3 de precisão em habilidades de combate e dificuldades de efeitos/técnicas (LB p. 224).</p>` : ""}${avisos.length > 0 ? `<p><em>Avisos: ${avisos.join(" ")}</em></p>` : ""}`
    });
    return { especie, quantidade, nc: ncInvocacao, custo, usosRestantes: this.usosKuchiyoseRestantes() };
  }

  /**
   * Cria a ficha da invocação (ator tipo "invocacao") vinculada a este
   * invocador (LB p. 224–227). O NC vem do nível do poder usado; o
   * capanga é calculado do invocador (clã ou outro hijutsu + Kuchiyose
   * comum) e pode ser corrigido à mão na ficha da invocação.
   */
  async criarInvocacao({ especieId, nc, quantidade = 1 } = {}) {
    const especie = especiePorId(especieId ?? "");
    if (!especie) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kuchiyose.EscolhaEspecie"));
      return null;
    }
    const k = this.temKuchiyose();
    const nivel = k?.nivel ?? 0;
    const ncInvocacao = nc ?? ncMaximoKuchiyose(nivel, quantidade, especie);
    const capanga = !k?.comoHijutsu && ((this.system.identidade?.cla ?? "").trim() !== "" || this.tiposHijutsu().filter((t) => (t ?? "").toLowerCase() !== "kuchiyose").length > 0);
    const dados = {
      name: `${especie.nome} — invocação de ${this.name}`,
      type: "invocacao",
      system: {
        nivel: ncInvocacao,
        // v3.17.0 — nasce com Vitalidade cheia (máx. derivado com
        // Vigor 0 da ficha nova; distribuir Vigor não enche sozinho)
        // e Chakra cheio (10 + 3×Espírito 0), como o shinobi novo.
        recursos: {
          vitalidade: { value: vitalidadeMaximaInvocacao(0, ncInvocacao, especie) },
          chakra: { value: especie.semChakra ? 0 : 10 }
        },
        tamanho: "Médio",
        kuchiyose: {
          especie: especie.id,
          invocadorId: this.id ?? "",
          invocadorNome: this.name ?? "",
          nivelPoder: nivel,
          quantidade,
          comoHijutsu: !!k?.comoHijutsu,
          capanga
        }
      }
    };
    return Actor.create(dados);
  }

  /** Invocações vinculadas a este invocador (pelo pacto — LB p. 224). */
  invocacoes() {
    if (typeof game === "undefined" || !game.actors) return [];
    const todos = typeof game.actors.filter === "function"
      ? game.actors.filter((a) => a.type === "invocacao")
      : [...(game.actors.values?.() ?? [])].filter((a) => a.type === "invocacao");
    return todos.filter((a) => a.system?.kuchiyose?.invocadorId === this.id);
  }

  /**
   * Validação da ficha da invocação — só AVISA (LB p. 224–227): espécie
   * escolhida, tamanho dentro do NC, NC dentro do máximo do poder,
   * quantidade dentro do máximo da espécie e no máximo 1 poder.
   */
  validarKuchiyoseFicha() {
    const avisos = [];
    const especie = this.especieKuchiyose();
    const nc = this.system.nivel ?? 4;
    const k = this.system.kuchiyose ?? {};
    if (!especie) avisos.push("Escolha a espécie da invocação na aba Kuchiyose (LB p. 224–232).");
    avisos.push(...(this.system.derivados?.validacaoTamanho?.avisos ?? validarTamanhoInvocacao(nc, this.system.tamanho ?? "Médio", especie).avisos));
    if (especie && (k.nivelPoder ?? 0) > 0) {
      const ncMax = ncMaximoKuchiyose(k.nivelPoder, k.quantidade ?? 1, especie);
      if (nc > ncMax) avisos.push(`NC ${nc} acima do máximo ${ncMax} para Kuchiyose ${k.nivelPoder} com ${k.quantidade ?? 1} criatura(s) (LB p. 224).`);
      if ((k.quantidade ?? 1) > quantidadeMaximaKuchiyose(especie)) avisos.push(`Quantidade máxima por uso: ${quantidadeMaximaKuchiyose(especie)} (${especie.nome} — ${especie.fonte}).`);
    }
    const poderes = this.jutsus().filter((j) => !ehJutsuBasicoItem(j));
    if (poderes.length > 1) avisos.push(`A invocação só pode ter 1 poder (dentre as opções da espécie): há ${poderes.length} na ficha (LB p. 226).`);
    return { ok: avisos.length === 0, avisos };
  }

  /* --- v1.7.0 — Kugutsu (H2 p. 85–103; planilha, aba KUGUTSU) --- */

  /**
   * O Kugutsu do personagem: como hijutsu (item tipo hijutsu
   * "Kugutsu no Jutsu") ou como aptidão restrita (talento
   * "Kugutsu (Marionetes)"). O livro lista o Kugutsu entre as
   * aptidões restritas (H2 p. 85); o hijutsu existe no catálogo
   * desde a v0.4.0 e vale como a mesma técnica.
   * @returns {{viaHijutsu:boolean, viaAptidao:boolean, nivel:number}|null}
   */
  temKugutsu() {
    const norm = (s) => (s ?? "").trim().toLowerCase();
    const hij = this.hijutsus().find((i) => idHijutsuItem(i) === "kugutsu" || (!(i.system?.hijutsuId ?? "").trim() && (norm(i.name) === "kugutsu" || norm(i.name) === "kugutsu no jutsu")));
    const apt = this.aptidoes().find((i) => (idAptidaoItem(i) || aptidaoKugutsuPorNome(i.name)?.id || "") === "kugutsu");
    if (!hij && !apt) return null;
    return { viaHijutsu: !!hij, viaAptidao: !!apt, nivel: hij?.system?.nivel ?? apt?.system?.nivel ?? 0 };
  }

  /** Aptidões restritas de Kugutsu na ficha (talentos do catálogo APTIDOES_KUGUTSU). */
  aptidoesKugutsu() {
    return this.aptidoes().map((item) => {
      const detalhe = idAptidaoItem(item) ? aptidaoKugutsuPorId(idAptidaoItem(item)) : aptidaoKugutsuPorNome(item.name);
      return detalhe ? { item, detalhe } : null;
    }).filter(Boolean);
  }

  /**
   * Nível de Kurohigi (H2 p. 96–97): os níveis são cumulativos e
   * chegam ao cumprir os pré-requisitos — Nv 2: Prestidigitação 10;
   * Nv 3: Prestidigitação 12 e Mecanismos 12; Nv 4: Prestidigitação
   * 14. Shirohigi e Akahigi são aptidões à parte (H2 p. 97–98).
   * @returns {{nivel:number, shirohigi:boolean, akahigi:boolean}}
   */
  nivelKurohigi() {
    const tem = (id) => this.aptidoesKugutsu().some(({ detalhe }) => detalhe.id === id);
    const pres = this.pericia("prestidigitacao");
    const mec = this.pericia("mecanismos");
    let nivel = 0;
    if (tem("kurohigi")) {
      nivel = 1;
      if (pres >= 10) nivel = 2;
      if (pres >= 12 && mec >= 12) nivel = 3;
      if (pres >= 14) nivel = 4;
    }
    return { nivel, shirohigi: tem("shirohigi"), akahigi: tem("akahigi") };
  }

  /** Marionetes vinculadas a este marionetista (pelo vínculo da ficha). */
  marionetes() {
    if (typeof game === "undefined" || !game.actors) return [];
    const todos = typeof game.actors.filter === "function"
      ? game.actors.filter((a) => a.type === "marionete")
      : [...(game.actors.values?.() ?? [])].filter((a) => a.type === "marionete");
    return todos.filter((a) => a.system?.marionete?.marionetistaId === this.id);
  }

  /**
   * Resumo do Kugutsu do marionetista — lido pela aba Kugutsu da
   * ficha e pelo HUD. Nada aqui é editado: os valores vêm das
   * fórmulas do livro (H2 p. 85–91, 96–98).
   */
  resumoKugutsu() {
    const mec = this.pericia("mecanismos");
    const pres = this.pericia("prestidigitacao");
    const esp = this.atributo("esp");
    const { nivel, shirohigi, akahigi } = this.nivelKurohigi();
    const marionetes = this.marionetes();
    return {
      temKugutsu: !!this.temKugutsu(),
      mecanismos: mec,
      prestidigitacao: pres,
      espirito: esp,
      nivelKurohigi: nivel,
      shirohigi,
      akahigi,
      alcanceControle: 10 + 2 * esp,
      alcanceAtaque: 5 + esp,
      deslocamento: 10 + Math.ceil(pres / 2),
      maxControladas: maxMarionetesControladas(nivel, shirohigi, akahigi),
      maxAgir: maxMarionetesAgirPorRodada(nivel, shirohigi, akahigi),
      tamanhoMaximo: tamanhoMaximoMarionete(nivel),
      bonusDanoDispositivo: bonusDanoDispositivoKurohigi(nivel),
      marionetes,
      conectadas: marionetes.filter((m) => m.system?.marionete?.conectada),
      receptaculo: {
        ...(this.system.kugutsu?.receptaculo ?? {}),
        vitalidadeMax: this.system.derivados?.receptaculo?.vitalidadeMax ?? 0,
        ativa: this.system.derivados?.receptaculo?.ativa ?? false
      }
    };
  }

  /**
   * Validação do Kugutsu do marionetista — só AVISA, nunca bloqueia
   * (pré-requisitos e limites são do mestre).
   */
  validarKugutsuFicha() {
    const { nivel, shirohigi, akahigi } = this.nivelKurohigi();
    const temEngenheiro = this.temAptidao("engenheiro"); // v3.26.0: identidade, renomear não desliga
    return validarKugutsu({
      temKugutsu: !!this.temKugutsu(),
      mecanismos: this.pericia("mecanismos"),
      temEngenheiro,
      nivelKurohigi: nivel,
      shirohigi,
      akahigi,
      marionetes: this.marionetes().map((m) => ({ nome: m.name, tamanho: m.system?.marionete?.tamanho ?? "Média" }))
    });
  }

  /**
   * Cria a ficha da marionete (ator tipo "marionete") vinculada a
   * este marionetista (H2 p. 85–91). Os valores do marionetista
   * (Mecanismos, Prestidigitação, Espírito) são fotografados na
   * criação; se ele evoluir, o jogador atualiza a ficha da
   * marionete (a absorção máxima é derivada desses valores).
   * `exemploId`: "ofensiva" | "equilibrada" | "suporte" (H2 p. 102).
   */
  async criarMarionete({ nome, tamanho = "Média", dispositivos = [], exemploId = "" } = {}) {
    const exemplo = exemploId ? marioneteExemploPorId(exemploId) : null;
    const mec = this.pericia("mecanismos");
    const pres = this.pericia("prestidigitacao");
    const esp = this.atributo("esp");
    const tam = exemplo?.tamanho ?? tamanho;
    const disp = exemplo
      ? exemplo.dispositivos.map((d) => ({ id: d.id, slot: d.slot, cargas: d.cargas ?? 0, robusto: false }))
      : dispositivos;
    const avisos = validarDispositivosMarionete(tam, disp).avisos;
    const dados = {
      name: nome || exemplo?.nome || `Marionete de ${this.name}`,
      type: "marionete",
      system: {
        nivel: this.system.nivel ?? 4,
        tamanho: "Médio",
        marionete: {
          marionetistaId: this.id ?? "",
          marionetistaNome: this.name ?? "",
          tamanho: tam,
          mecanismos: mec,
          prestidigitacao: pres,
          espirito: esp,
          absorcaoAtual: absorcaoMarionete(mec, tam, false),
          conectada: false,
          conjuntoAkahigi: false,
          dispositivos: disp,
          parametros: {
            compartimentos: 3,
            armazem: 0,
            armadura: disp.some((d) => d.id === "armadura"),
            durezaEscudoChakra: 0,
            difFacasOcultas: 9 + mec,
            coneLancaChamas: 0,
            durezaParede: 2 + mec,
            difEstrangular: 8 + mec,
            aptidoes: exemplo?.aptidoes?.join(", ") ?? "",
            aptArmada: ""
          },
          poderes: exemplo?.notas ?? ""
        }
      }
    };
    const ator = await Actor.create(dados);
    if (avisos.length > 0) ui.notifications.warn(`Marionete criada com avisos: ${avisos.join(" ")}`);
    return ator;
  }

  /**
   * v2.16.0 — Instala um dispositivo do catálogo na marionete
   * (H2 p. 92–96; tabela p. 103). O dispositivo vira uma entrada
   * em system.marionete.dispositivos — o mesmo formato que o
   * seletor antigo e os exemplos do livro usavam — e NÃO fica como
   * item embutido (o item do compêndio é só o catálogo arrastável).
   * Slot padrão: o slot do catálogo; "Leve/Padrão" entra como Leve
   * (o mais barato — H2 p. 91); "Especial" não ocupa slot normal,
   * então guarda "Padrão" como placeholder (a validação ignora o
   * slot de dispositivos Especiais — ver validarDispositivosMarionete).
   * Cargas começam cheias (usos do catálogo, ou 0 quando ilimitado).
   * Só AVISA, nunca bloqueia: duplicata e Mecanismos abaixo do
   * pré-requisito (Baú e Dispositivo Robusto exigem Mecanismos 10 —
   * H2 p. 92–93) entram mesmo assim, e a validação da ficha continua
   * avisando sobre slots excedidos, 2 Pesados iguais e Parede fora
   * de marionete Grande. O custo do slot em Ryos (Leve 10 / Padrão
   * 20 / Pesado 30 — H2 p. 91) continua manual — não há automação
   * de compra no sistema.
   * @param {string} dispositivoId id do catálogo DISPOSITIVOS_KUGUTSU
   * @returns {{ok:boolean, avisos:string[]}}
   */
  async instalarDispositivo(dispositivoId) {
    const det = dispositivoKugutsuPorId(dispositivoId ?? "");
    if (!det) return { ok: false, avisos: [`Dispositivo desconhecido: ${dispositivoId ?? ""}.`] };
    const lista = [...(this.system.marionete?.dispositivos ?? [])];
    const slot = det.slot === "Leve/Padrão" ? "Leve" : det.slot === "Especial" ? "Padrão" : det.slot;
    lista.push({ id: det.id, slot, cargas: det.usos ?? 0, robusto: false });
    await this.update({ "system.marionete.dispositivos": lista });
    const avisos = [];
    if (lista.filter((d) => d.id === det.id).length > 1) {
      avisos.push(`${det.nome} já estava instalado na marionete — entrou uma segunda cópia (confirme com o mestre).`);
    }
    const mec = this.system.marionete?.mecanismos ?? 0;
    if (mec < (det.requerMecanismos ?? 0)) {
      avisos.push(`${det.nome}: requer Mecanismos ${det.requerMecanismos} (atual ${mec} — ${det.fonte}). Confirme com o mestre.`);
    }
    return { ok: true, avisos };
  }

  /**
   * Cria o conjunto Akahigi (H2 p. 97–98): 100 marionetes sem
   * dispositivos nem aptidões, num único ator (conjunto). Custo 40
   * de chakra; 1× por cena (o controle de "1× por cena" é manual —
   * o mestre verifica). Enquanto controla o conjunto, não controla
   * outras marionetes deste Hijutsu.
   */
  async criarConjuntoAkahigi() {
    const { akahigi } = this.nivelKurohigi();
    if (!akahigi) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemAkahigi"));
      return null;
    }
    const custo = custoAkahigi();
    if (!await this.gastarChakra(custo)) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const mec = this.pericia("mecanismos");
    const dados = {
      name: `Conjunto Akahigi de ${this.name}`,
      type: "marionete",
      system: {
        nivel: this.system.nivel ?? 4,
        tamanho: "Médio",
        marionete: {
          marionetistaId: this.id ?? "",
          marionetistaNome: this.name ?? "",
          tamanho: "Média",
          mecanismos: mec,
          prestidigitacao: this.pericia("prestidigitacao"),
          espirito: this.atributo("esp"),
          absorcaoAtual: absorcaoMarionete(mec, "Média", true),
          conectada: true,
          conjuntoAkahigi: true,
          dispositivos: [],
          parametros: { compartimentos: 0, armazem: 0, armadura: false, durezaEscudoChakra: 0, difFacasOcultas: 9 + mec, coneLancaChamas: 0, durezaParede: 2 + mec, difEstrangular: 8 + mec, aptidoes: "", aptArmada: "" },
          poderes: "Conjunto Akahigi (H2 p. 97–98): 100 marionetes médias, 1 de dureza de corpo, Absorção 10 × Mecanismos. Ataque em área (círculo de raio = alcance de controle) com dano base igual ao nível de Mecanismos; 1× por cena."
        }
      }
    };
    const ator = await Actor.create(dados);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Akahigi — Conjunto das 100 Marionetes (H2 p. 97–98)",
      content: `<p>100 marionetes invocadas a partir de um único pergaminho — custo ${custo} de chakra. Absorção do conjunto: <strong>${absorcaoMarionete(mec, "Média", true)}</strong> (10 × Mecanismos).</p><p>Enquanto controla o conjunto, não é possível controlar outras marionetes deste Hijutsu. O ataque do conjunto é uma ação completa, em área circular de raio igual ao alcance de controle, com dano base igual ao nível de Mecanismos (${danoAkahigi(mec)}).</p>`,
      flags: { "shinobi-no-sho": { tipo: "akahigi", custo } },
      messageMode: "public"
    });
    return ator;
  }

  /**
   * Conectar os fios de chakra (H2 p. 85): ação parcial, 1 de chakra
   * por marionete, duração sustentada. Enquanto controla uma
   * marionete, não pode usar qualquer outra técnica ou poder (exceto
   * Henge, Kawarimi e Imergir). A marionete sem controle é um objeto
   * indefensável.
   */
  async conectarMarionete(marionete) {
    if (!marionete || marionete.type !== "marionete") return null;
    if (!this.temKugutsu()) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemKugutsu"));
      return null;
    }
    const { nivel, shirohigi, akahigi } = this.nivelKurohigi();
    const max = maxMarionetesControladas(nivel, shirohigi, akahigi);
    const conectadas = this.marionetes().filter((m) => m.system?.marionete?.conectada).length;
    if (conectadas >= max) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.MaxControladas").replace("{max}", max));
      return null;
    }
    if (!await this.gastarChakra(1)) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await marionete.update({ "system.marionete.conectada": true });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Kugutsu — Conectar fios de chakra (H2 p. 85)`,
      content: `<p>Fios de chakra conectados a <strong>${escaparHtmlChat(marionete.name)}</strong> — custo 1 de chakra (ação parcial, duração sustentada).</p><p>Enquanto controla a marionete, não pode usar qualquer outra técnica ou poder, exceto Henge, Kawarimi e Imergir.</p>`,
      flags: { "shinobi-no-sho": { tipo: "kugutsuConectar", marionete: marionete.id } },
      messageMode: "public"
    });
    return marionete;
  }

  /** Desconectar os fios de chakra (ação livre — H2 p. 85). */
  async desconectarMarionete(marionete) {
    if (!marionete || marionete.type !== "marionete") return null;
    await marionete.update({ "system.marionete.conectada": false });
    return marionete;
  }

  /**
   * Ataque da marionete com um dispositivo (H2 p. 86, 89–96): usa a
   * CD do marionetista; dano base = (Mecanismos ÷ 2) + dano de arma
   * do dispositivo (+ bônus de Kurohigi; +3 com Dispositivo Robusto,
   * até o limite de Mecanismos + 3 de dano base). Com Kurohigi Nv 2+,
   * ao atacar com mais de uma marionete, o dano de cada uma é
   * dividido pelo número de ações padrões usadas que causam dano
   * (`alvos` = nº de marionetes atacando nesta rodada). Kousen Dupla
   * exige duas marionetes com o dispositivo (ação completa de ambas,
   * +1 de precisão — H2 p. 94). Dispositivos com limite de usos
   * consomem 1 carga por ataque. Maquinário Avançado: 2 de chakra
   * por bônus (+1 dano base ou +15 m de alcance — H2 p. 94).
   */
  async rollAtaqueMarionete({ marionete, dispositivoId, difAlvo = null, bonusPrecisao = 0, alvos = 1, marionete2 = null, maquinario = null } = {}) {
    // v2.18.0 — o alvo é o token marcado com T: sem Dif informada, usa
    // 9 + ESQ do alvo mirado (com o −2 do Fintado para o beneficiário, LB p. 263).
    if (difAlvo === null) difAlvo = this._difAlvoMirado("cd");
    if (!marionete || marionete.type !== "marionete") {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.EscolhaMarionete"));
      return null;
    }
    const det = dispositivoKugutsuPorId(dispositivoId ?? "");
    if (!det) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.EscolhaDispositivo"));
      return null;
    }
    const m = marionete.system?.marionete ?? {};
    const mec = m.mecanismos ?? 0;
    const disp = (m.dispositivos ?? []).find((d) => d.id === dispositivoId);
    if (!disp) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.DispositivoNaoInstalado"));
      return null;
    }
    if ((det.usos ?? 0) > 0 && (disp.cargas ?? 0) <= 0) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemCargas"));
      return null;
    }
    if (!(m.conectada ?? false)) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.MarioneteDesconectada"));
      return null;
    }
    let precisaoBonus = bonusPrecisao;
    let notas = [];
    if (dispositivoId === "kousenDupla") {
      if (!marionete2 || marionete2.type !== "marionete" || !(marionete2.system?.marionete?.dispositivos ?? []).some((d) => d.id === "kousenDupla")) {
        ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.KousenDuplaSemPar"));
        return null;
      }
      precisaoBonus += 1;
      notas.push("Kousen Dupla: ação completa de ambas as marionetes, +1 de precisão (H2 p. 94).");
    }
    const { nivel } = this.nivelKurohigi();
    let danoArma = (det.danoArma ?? 0) + bonusDanoDispositivoKurohigi(nivel);
    let danoBase = danoBaseMarionete(mec, danoArma);
    if (disp.robusto) {
      danoBase = Math.min(danoBase + 3, mec + 3);
      notas.push("Dispositivo Robusto: +3 de dano (limite Mecanismos + 3 de dano base); recarga automática de duas rodadas; não permite controlar outras marionetes na rodada (H2 p. 93).");
    }
    if (maquinario === "dano" || maquinario === "alcance" || maquinario === "ambos") {
      const custoMaquinario = maquinario === "ambos" ? 4 : 2;
      if (!await this.gastarChakra(custoMaquinario)) {
        ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
        return null;
      }
      if (maquinario === "dano" || maquinario === "ambos") {
        danoBase += 1;
        notas.push("Maquinário Avançado: +1 de dano base até o fim da rodada (2 de chakra — H2 p. 94).");
      }
      if (maquinario === "alcance" || maquinario === "ambos") {
        notas.push("Maquinário Avançado: +15 m de alcance até o fim da rodada (2 de chakra — H2 p. 94).");
      }
    }
    const nAlvos = Math.max(1, alvos);
    if (nAlvos > 1) {
      danoBase = Math.max(0, Math.floor(danoBase / nAlvos));
      notas.push(`Kurohigi: dano dividido por ${nAlvos} (mais de uma marionete atacando — H2 p. 96–97).`);
    }
    const res = await this.rollAtaque("cd", {
      difAlvo,
      danoBase,
      label: `Ataque da marionete — ${det.nome}`,
      bonusPrecisao: precisaoBonus
    });
    if ((det.usos ?? 0) > 0) {
      const novos = (m.dispositivos ?? []).map((d) => d.id === dispositivoId ? { ...d, cargas: Math.max(0, (d.cargas ?? 0) - 1) } : d);
      await marionete.update({ "system.marionete.dispositivos": novos });
    }
    if (notas.length > 0) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: `Ataque da marionete — ${det.nome} (notas)`,
        content: `<p>${notas.map(escaparHtmlChat).join("</p><p>")}</p>`,
        flags: { "shinobi-no-sho": { tipo: "kugutsuNotas" } },
        messageMode: "public"
      });
    }
    return { ...res, dispositivo: det, danoBase };
  }

  /**
   * Reparar a marionete (H2 p. 89): o reparo é feito pelo
   * marionetista com um Kit de Ferramentas, com 4 h de concentração
   * por reparo, cada; toda a absorção é restaurada. O reparo também
   * pode remover ou instalar qualquer quantidade de dispositivos.
   * O tempo (4 h) e o kit são manuais — aqui só se restaura a
   * absorção e se avisa se não houver o kit na ficha.
   */
  async repararMarionete(marionete) {
    if (!marionete || marionete.type !== "marionete") return null;
    const m = marionete.system?.marionete ?? {};
    const max = absorcaoMarionete(m.mecanismos ?? 0, m.tamanho ?? "Média", m.conjuntoAkahigi ?? false);
    // v3.35.0 (Onda 26): kit do catálogo LB140 tem snsId estável —
    // renomeado continua reconhecido; nome só legado/manual.
    const temKit = [...(this.items ?? [])].some((i) =>
      i.system?.snsId === "sns.equipamento.kitFerramentas"
      || (semIdEquipamento(i) && (i.name ?? "").trim().toLowerCase().includes("kit de ferramentas"))); // v3.51.0: id manda, nome só legado sem id
    await marionete.update({ "system.marionete.absorcaoAtual": max });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Kugutsu — Reparar marionete (H2 p. 89)`,
      content: `<p><strong>${escaparHtmlChat(marionete.name)}</strong> reparada — absorção restaurada para ${max}.</p><p>Reparo: 4 h de concentração por reparo, com Kit de Ferramentas${temKit ? "" : " — <strong>o kit não foi encontrado na ficha do marionetista</strong> (confirme com o mestre)"}.</p>`,
      flags: { "shinobi-no-sho": { tipo: "kugutsuReparo", marionete: marionete.id } },
      messageMode: "public"
    });
    return marionete;
  }

  /**
   * Dano à marionete (H2 p. 89): reduz a absorção; a 0, a marionete
   * fica inutilizável até ser reparada. A dureza de corpo reduz o
   * dano BASE (antes do grau, LB p. 274–275) — quem lança o dano já
   * desconta. Não toca a Vitalidade do marionetista.
   */
  async sofrerDanoMarionete(marionete, valor) {
    if (!marionete || marionete.type !== "marionete") return null;
    const m = marionete.system?.marionete ?? {};
    const atual = Math.max(0, (m.absorcaoAtual ?? 0) - Math.max(0, valor ?? 0));
    await marionete.update({ "system.marionete.absorcaoAtual": atual });
    if (atual <= 0) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: marionete }),
        flavor: `Marionete inutilizável (H2 p. 89)`,
        content: `<p><strong>${escaparHtmlChat(marionete.name)}</strong> chegou a 0 de absorção e está inutilizável — precisa de reparo (4 h de concentração, Kit de Ferramentas).</p>`,
        flags: { "shinobi-no-sho": { tipo: "kugutsuInutilizavel" } },
        messageMode: "public"
      });
    }
    return { absorcaoAtual: atual, inutilizavel: atual <= 0 };
  }

  /**
   * Ejetar o Receptáculo (Hitokugutsu Completa — H2 p. 99–100):
   * até duas vezes por cena, limitado a uma vez por rodada, pode
   * ejetar o Receptáculo para outra marionete distante até 10 m com
   * uma ação livre; como ação defensiva, consome 1 ponto de chakra
   * e evita completamente o ataque do oponente, sem teste; o
   * adversário acerta a marionete abandonada, destruindo-a por
   * completo. O limite "1× por rodada" é manual.
   */
  async ejetarReceptaculo(marioneteDestino) {
    const rec = this.system.kugutsu?.receptaculo ?? {};
    if (!rec.completa) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemReceptaculo"));
      return null;
    }
    if ((rec.ejeccoesCena ?? 0) >= 2) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.SemEjeccoes"));
      return null;
    }
    if (!marioneteDestino || marioneteDestino.type !== "marionete") {
      ui.notifications.warn(game.i18n.localize("SHINOBI.Kugutsu.EscolhaMarionete"));
      return null;
    }
    if (!await this.gastarChakra(1)) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await this.update({ "system.kugutsu.receptaculo.ejeccoesCena": (rec.ejeccoesCena ?? 0) + 1 });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Hitokugutsu — Ejetar Receptáculo (H2 p. 99–100)",
      content: `<p>Receptáculo ejetado para <strong>${escaparHtmlChat(marioneteDestino.name)}</strong> — custo 1 de chakra (ação livre, defensiva: evita completamente o ataque, sem teste).</p><p>A marionete abandonada é destruída por completo — marque-a como destruída na ficha.</p>`,
      flags: { "shinobi-no-sho": { tipo: "kugutsuEjetar" } },
      messageMode: "public"
    });
    return marioneteDestino;
  }

  /**
   * Validação da ficha da marionete — só AVISA (H2 p. 85–91, 96–98):
   * marionetista vinculado, tamanho dentro do máximo do marionetista,
   * slots de dispositivos e absorção atual dentro do máximo.
   */
  validarMarioneteFicha() {
    const avisos = [];
    const m = this.system.marionete ?? {};
    if (!(m.marionetistaId ?? "").trim()) avisos.push("Vincule a marionete a um marionetista (campo Marionetista, aba Kugutsu).");
    const max = this.system.derivados?.marionete?.absorcaoMax ?? absorcaoMarionete(m.mecanismos ?? 0, m.tamanho ?? "Média", m.conjuntoAkahigi ?? false);
    if ((m.absorcaoAtual ?? 0) > max) avisos.push(`Absorção atual (${m.absorcaoAtual}) acima do máximo ${max} (5 × Mecanismos ± ajuste de tamanho — H2 p. 89).`);
    const val = this.system.derivados?.marionete?.validacaoDispositivos ?? validarDispositivosMarionete(m.tamanho ?? "Média", m.dispositivos ?? []);
    avisos.push(...val.avisos);
    for (const d of m.dispositivos ?? []) {
      const det = dispositivoKugutsuPorId(d.id ?? "");
      if (det && (det.requerMecanismos ?? 0) > (m.mecanismos ?? 0)) {
        avisos.push(`${det.nome}: requer Mecanismos ${det.requerMecanismos} (marionete: ${m.mecanismos ?? 0} — ${det.fonte}).`);
      }
    }
    return { ok: avisos.length === 0, avisos };
  }

  /* --- v1.5.0 — Shinobi: criação e evolução (LB p. 18–32, 53–55, 126) --- */

  /** Pontos de poder gastos: níveis dos jutsus (jutsus básicos gratuitos não entram) + aptidões além das 3 gratuitas (LB p. 20, 56, 84). */
  poderesGastosPP() {
    const jutsus = this.jutsus().filter((j) => !ehJutsuBasicoItem(j));
    // v2.26.2 — paga-se o NÍVEL DO PODER (LB p. 84: 1 nível = 1 PP);
    // os efeitos são escolhidos dentro do poder e custam 0 PP.
    let gastosJutsus = 0;
    const poderesComItem = new Set();
    for (const j of jutsus) {
      if ((j.system?.poderId ?? "") && !(j.system?.efeitoId ?? "")) {
        gastosJutsus += nivelCompradoValido(j);
        poderesComItem.add(j.system.poderId);
      }
    }
    // Legado (atores sem item de poder): o nível do poder derivado
    // (maior nível conhecido do grupo) — a migração cria o item de poder.
    const gruposLegado = new Map();
    for (const j of jutsus) {
      const e = efeitoComumPorId(j.system?.efeitoId ?? "");
      if (!e || poderesComItem.has(e.poderId)) continue;
      gruposLegado.set(e.poderId, Math.max(gruposLegado.get(e.poderId) ?? 0, j.system?.nivelComprado ?? 0));
    }
    for (const nv of gruposLegado.values()) gastosJutsus += nv;
    // Técnica fora do catálogo (efeitoId e poderId vazios, não básica):
    // paga o nível usado, como antes.
    for (const j of jutsus) {
      if (!(j.system?.efeitoId ?? "") && !(j.system?.poderId ?? "")
        && !(j.system?.efeitoRestritoId ?? "")) gastosJutsus += j.system?.nivelComprado ?? 0;
    }
    const gastosAptidoes = this.custoAptidoesPP().custo;
    // v2.52.0 — poder restrito conta PP (1 nível = 1 PP, LB p. 84);
    // container só de aptidões é acesso gratuito (LB p. 29).
    let gastosRestritos = 0;
    for (const h of (this.items ?? []).filter((i) => i.type === "hijutsu")) {
      gastosRestritos += custoPPHijutsu(h);
    }
    return { jutsus: gastosJutsus, aptidoes: gastosAptidoes, restritos: gastosRestritos,
      total: gastosJutsus + gastosAptidoes + gastosRestritos };
  }

  /**
   * v2.15.0 — Pontos de poder do ator (LB p. 20, 56, 84): totais por
   * NC (derivados — que já respeitam a regra opcional de PP/NC — ou
   * Tabela de Evolução), gastos com jutsus e aptidões, e o restante.
   * Fonte única da conta: a ficha e o aviso de gasto ao arrastar
   * usam este método (antes o cálculo vivia duplicado na ficha).
   */
  pontosPoderes() {
    const nc = this.system?.nivel ?? 4;
    const totais = this.system?.derivados?.pontosTotais?.poderes ?? pontosPorNC(nc).poderes;
    const gastos = this.poderesGastosPP();
    return {
      totais, gastos: gastos.jutsus, gastosAptidoes: gastos.aptidoes, gastosRestritos: gastos.restritos ?? 0,
      restantes: totais - gastos.total, limite: this.system?.derivados?.limitePoderPericia ?? limitePoderPericia(nc)
    };
  }

  /**
   * v2.15.0 — Custo em pontos de poder de arrastar um item para a
   * ficha, ANTES de ele entrar (LB p. 20, 56, 84): talento = 0 nas
   * 3 primeiras aptidões, 2 PP nas seguintes; v2.26.2 — poder = nível
   * dele (o poder é comprado em níveis 1–10, 1 nível = 1 PP, LB
   * p. 84), efeito = 0 (escolhido dentro do poder), técnica fora do
   * catálogo = nível usado (jutsus básicos = 0, LB p. 123–125);
   * hijutsu/clã = 0 (LB p. 29); outros tipos = 0. Só informa —
   * nunca bloqueia: o aviso de gasto ao arrastar usa este valor.
   */
  custoAoAdicionar(item) {
    if (!item) return 0;
    if (item.type === "talento") return this.aptidoes().length < 3 ? 0 : 2;
    if (item.type === "jutsu") {
      if (ehJutsuBasicoItem(item)) return 0;
      if ((item.system?.poderId ?? "") && !(item.system?.efeitoId ?? "")) return nivelCompradoValido(item);
      if ((item.system?.efeitoId ?? "") || (item.system?.efeitoRestritoId ?? "")) return 0;
      return item.system?.nivelComprado ?? 0;
    }
    if (item.type === "hijutsu") return custoPPHijutsu(item);
    return 0;
  }

  /**
   * Resumo da criação/evolução do ator — lido pela aba Criação &
   * Evolução da ficha. Nada aqui é editado: os valores vêm dos
   * derivados e da Tabela de Evolução (LB p. 31).
   */
  resumoCriacao() {
    const nc = this.system.nivel ?? 4;
    const pontos = this.system.derivados?.pontosTotais ?? pontosPorNC(nc);
    const gastos = this.system.derivados?.pontosGastos ?? { atributos: 0, pericias: 0, sociais: 0 };
    const restantes = this.system.derivados?.pontosRestantes ?? { atributos: 0, pericias: 0, sociais: 0 };
    const poderes = this.poderesGastosPP();
    const bases = {};
    for (const id of ["cc", "cd", "esq", "lm"]) bases[id] = this.system.habilidades?.[id]?.base ?? 3;
    return {
      nc,
      patente: patentePorNC(nc),
      pontosTotais: pontos,
      pontosGastos: { ...gastos, poderes: poderes.total },
      pontosRestantes: { ...restantes, poderes: (pontos.poderes ?? 0) - poderes.total },
      poderesGastos: poderes,
      bases,
      somaBases: validarBasesCombate(bases).soma,
      atributoMinimo: pontos.atributoMinimo ?? 0,
      limite: limitePoderPericia(nc),
      pontosSociaisTotais: this.type === "invocacao" ? 0 : (this.opcaoAtiva("yinYang") ? pontosSociaisYinYang(nc) : pontosSociaisPorNC(nc)),
      ryosIniciais: ryosIniciaisPorNC(nc),
      ryosAtuais: (this.system.ryos ?? 0) + (this.system.ryosGuardados ?? 0),
      // v3.17.0 — 3 aptidões gratuitas por contagem (LB p. 20, 56):
      // as 3 primeiras não custam PP; além, 2 PP cada.
      aptidoesGratuitas: { usadas: Math.min(3, this.aptidoes().length),
        total: this.aptidoes().length,
        pagas: Math.max(0, this.aptidoes().length - 3) },
      estudanteAcademia: this.system.derivados?.estudanteAcademia ?? (this.system.criacao?.estudanteAcademia ?? false),
      exp: this.system.criacao?.exp ?? 0
    };
  }

  /**
   * v2.26.2 — NC só para o mestre: o campo NC da ficha fica
   * desabilitado para não-mestres, e qualquer atualização do NC por
   * não-mestre é revertida aqui (não dá para burlar fora da ficha).
   * Quando o mestre aumenta o NC digitando o número, os pontos da
   * tabela de evolução são concedidos (o ganho é derivado do NC —
   * ver `pontosPorNC`) e a mensagem com os ganhos sai no chat em
   * `_onUpdate`. O fluxo interno de evolução (`evoluirNC`, chamado
   * por `evoluirPorExp`) passa `options.shinobiEvolucao` e não passa
   * por aqui — ele posta a própria mensagem. (O `_preUpdate` base do
   * Foundry é um gancho vazio; não há `super` a chamar.)
   * v2.40.5 — EXP também só para o mestre (pedido do usuário: "a de
   * xp caso selecionada deve aparecer nos sempre visíveis, e só deve
   * ser modificada pelo mestre"): o campo EXP do cabeçalho fica
   * somente leitura para jogador e qualquer atualização da EXP por
   * não-mestre é revertida aqui, no mesmo padrão do NC. O zerar da
   * EXP em `evoluirPorExp()` é ação do mestre (botão só para ele).
   */
  async _preUpdate(changes, options, user) {
    const chaves = changes ?? {};
    // EXP (system.criacao.exp): só o mestre modifica.
    const expChave = ("system.criacao.exp" in chaves) ? "system.criacao.exp"
      : (chaves.system?.criacao && "exp" in chaves.system.criacao ? "system.criacao" : null);
    if (expChave && !(user?.isGM ?? false)) {
      const expNova = expChave === "system.criacao.exp" ? chaves["system.criacao.exp"] : chaves.system.criacao.exp;
      if (expNova !== (this.system.criacao?.exp ?? 0)) {
        if (expChave === "system.criacao.exp") delete chaves["system.criacao.exp"];
        else delete chaves.system.criacao.exp;
        ui.notifications.warn("Somente o mestre pode alterar o EXP de um personagem.");
      }
    }
    // v3.16.0 — Patente militar: só o mestre (LB p. 28–29), sem
    // promoção automática por NC.
    const patenteChave = ("system.identidade.patente" in chaves) ? "system.identidade.patente"
      : (chaves.system?.identidade && "patente" in chaves.system.identidade ? "system.identidade" : null);
    if (patenteChave && !(user?.isGM ?? false)) {
      const patenteNova = patenteChave === "system.identidade.patente"
        ? chaves["system.identidade.patente"] : chaves.system.identidade.patente;
      if (patenteNova !== (this.system.identidade?.patente ?? "")) {
        if (patenteChave === "system.identidade.patente") delete chaves["system.identidade.patente"];
        else delete chaves.system.identidade.patente;
        ui.notifications.warn("Somente o mestre pode alterar a patente militar (LB p. 28–29).");
      }
    }
    const nivelChave = ("system.nivel" in chaves) ? "system.nivel"
      : (chaves.system && "nivel" in chaves.system ? "system" : null);
    if (!nivelChave) return;
    if (options?.shinobiEvolucao) return;
    const ncNovo = nivelChave === "system.nivel" ? chaves["system.nivel"] : chaves.system.nivel;
    const ncAtual = this.system.nivel ?? 4;
    if (ncNovo === ncAtual) return;
    if (!(user?.isGM ?? false)) {
      if (nivelChave === "system.nivel") delete chaves["system.nivel"];
      else delete chaves.system.nivel;
      ui.notifications.warn("Somente o mestre pode alterar o NC de um personagem.");
      return;
    }
    if (ncNovo > ncAtual) {
      options._shinobiGanhosNC = { antigo: ncAtual, novo: ncNovo, ganhos: this.evolucaoPara(ncNovo) };
    }
  }

  async _onUpdate(changed, options, userId) {
    const g = options?._shinobiGanhosNC;
    if (!g) return;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Evolução (LB p. 31–32)",
      content: `<p>NC ${g.antigo} → ${g.novo}. Pontos da tabela de evolução concedidos (Atributos +${g.ganhos.atributos} · Perícias +${g.ganhos.pericias} · Poderes +${g.ganhos.poderes} · Sociais +${g.ganhos.sociais}) (LB p. 31–32).${this._avisoAtributoMinimoEvolucao(g.novo)}</p>`,
      messageMode: "public"
    });
  }

  /** v3.10.0 — Aviso do gasto mínimo na evolução (LB p. 31–32):
   * ao subir o NC, os primeiros pontos de atributo vão aos mais
   * baixos até o mínimo do novo NC; sem custo de PP. "" se já cumpre. */
  _avisoAtributoMinimoEvolucao(ncNovo) {
    const minimo = pontosPorNC(ncNovo).atributoMinimo ?? 0;
    if (!minimo) return "";
    const valores = {};
    for (const a of ATRIBUTOS) valores[a.id] = this.system.atributos?.[a.id]?.valor ?? 0;
    if (this.type === "invocacao" && this.especieKuchiyose?.()?.inteligenciaZero) valores.int = minimo;
    const v = validarAtributoMinimo(valores, minimo);
    return v.ok ? "" : ` Gasto mínimo de atributos (criação e evolução, LB p. 27, 31–32): ${v.aviso} Sai dos pontos de atributo concedidos, sem custo de PP.`;
  }

  /** Pontos ganhos ao evoluir do NC atual para `ncNovo` (LB p. 31–32). */
  evolucaoPara(ncNovo) {
    const ncAtual = this.system.nivel ?? 4;
    const ganhos = pontosEvolucao(ncAtual, ncNovo, this.ppPorNC());
    // v1.9.0 — com Yin/Yang ligado, os pontos sociais da evolução
    // seguem a regra do Guia (GAS p. 90–96).
    if (this.opcaoAtiva("yinYang")) {
      ganhos.sociais = pontosSociaisYinYang(ncNovo) - pontosSociaisYinYang(ncAtual);
    }
    return ganhos;
  }

  /**
   * Aplica a evolução: sobe o NC para `ncNovo` (o mestre já aumentou
   * o NC antes de conceder os primeiros pontos de EXP do novo nível
   * — LB p. 31–32). Os pontos ganhos viram "restantes" na ficha; o
   * gasto segue as regras da criação. Retorna os pontos ganhos, ou
   * null se o NC não subir. A ficha confirma antes de chamar.
   */
  async evoluirNC(ncNovo) {
    const ganhos = this.evolucaoPara(ncNovo);
    if (!ncNovo || ncNovo <= (this.system.nivel ?? 4)) return null;
    // v2.26.2 — fluxo interno de evolução: o `_preUpdate` não trata
    // (a mensagem com os ganhos é de quem chamou — ver evoluirPorExp).
    await this.update({ "system.nivel": ncNovo }, { shinobiEvolucao: true });
    return ganhos;
  }

  /**
   * v2.9.0 — Regra de Experiência Opcional (LB p. 32): ao completar
   * 100 EXP, o mestre aumenta o NC e concede os pontos da tabela de
   * evolução; depois, os pontos são zerados. Este método aplica a
   * regra: sobe 1 NC e zera a EXP. Só age quando a EXP é ≥ 100;
   * retorna null caso contrário. O aviso de EXP ≥ 100 vive em
   * `validarCriacao` (a ficha mostra o botão quando a EXP chega a 100).
   * @returns {object|null} pontos ganhos, ou null se a EXP < 100.
   */
  async evoluirPorExp() {
    const exp = this.system.criacao?.exp ?? 0;
    if (exp < 100) return null;
    const ncNovo = (this.system.nivel ?? 4) + 1;
    const ganhos = await this.evoluirNC(ncNovo);
    if (!ganhos) return null;
    await this.update({ "system.criacao.exp": 0 });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Evolução por EXP (LB p. 32)",
      content: `<p>EXP chegou a 100: NC ${(this.system.nivel ?? 4)} → ${ncNovo}. Pontos da tabela de evolução concedidos (Atributos +${ganhos.atributos} · Perícias +${ganhos.pericias} · Poderes +${ganhos.poderes} · Sociais +${ganhos.sociais}) e a EXP foi zerada (LB p. 32).${this._avisoAtributoMinimoEvolucao(ncNovo)}</p>`,
      messageMode: "public"
    });
    return ganhos;
  }

  /**
   * Validação da criação (LB p. 18–25, 27, 29, 35): os 11 passos, os
   * pontos gastos/restantes, os limites e as regras já validadas
   * (clã/hijutsu, aptidões). Só AVISA — nunca bloqueia (o mestre
   * decide; na evolução, guardar pontos é permitido, LB p. 31–32).
   * @returns {{ok:boolean, avisos:string[], checklist:{id:string, texto:string, ok:boolean, nota:string}[]}}
   */
  validarCriacao() {
    const sys = this.system;
    const nc = sys.nivel ?? 4;
    const resumo = this.resumoCriacao();
    const avisos = [];
    const checklist = [];
    const item = (id, texto, ok, nota = "") => { checklist.push({ id, texto, ok, nota }); return ok; };

    // Pontos: na criação, todos devem ser gastos (LB p. 18, passo 11).
    // Na evolução, guardar é permitido (LB p. 31–32) — por isso o
    // item é aviso, não bloqueio, e a nota explica a diferença.
    const notaGuardar = "Na criação, todos os pontos devem ser gastos (LB p. 18); na evolução, pode-se guardá-los (LB p. 31–32).";
    item("atributos", `Atributos: ${resumo.pontosGastos.atributos}/${resumo.pontosTotais.atributos} gastos`, resumo.pontosRestantes.atributos === 0, resumo.pontosRestantes.atributos > 0 ? `${resumo.pontosRestantes.atributos} restantes. ${notaGuardar}` : resumo.pontosRestantes.atributos < 0 ? `${-resumo.pontosRestantes.atributos} acima do total (LB p. 27–28).` : "");
    item("pericias", `Perícias: ${resumo.pontosGastos.pericias}/${resumo.pontosTotais.pericias} gastos`, resumo.pontosRestantes.pericias === 0, resumo.pontosRestantes.pericias > 0 ? `${resumo.pontosRestantes.pericias} restantes. ${notaGuardar}` : resumo.pontosRestantes.pericias < 0 ? `${-resumo.pontosRestantes.pericias} acima do total (LB p. 27–28).` : "");
    item("poderes", `Poderes: ${resumo.pontosGastos.poderes}/${resumo.pontosTotais.poderes} gastos`, resumo.pontosRestantes.poderes === 0, resumo.pontosRestantes.poderes > 0 ? `${resumo.pontosRestantes.poderes} restantes. ${notaGuardar}` : resumo.pontosRestantes.poderes < 0 ? `${-resumo.pontosRestantes.poderes} acima do total (LB p. 27–28).` : "");
    item("sociais", `Sociais: ${resumo.pontosGastos.sociais}/${resumo.pontosSociaisTotais} gastos`, resumo.pontosRestantes.sociais === 0, resumo.pontosRestantes.sociais > 0 ? `${resumo.pontosRestantes.sociais} restantes. ${notaGuardar}` : resumo.pontosRestantes.sociais < 0 ? `${-resumo.pontosRestantes.sociais} acima do total (LB p. 53–55).` : "");

    // v2.26.2 — Yin/Yang (GAS p. 90–96): com a opção ligada, Yin +
    // Yang não podem passar do total. Antes vivia em
    // validarConfiguracoes(), que saiu com a aba Configurações.
    if (this.opcaoAtiva("yinYang")) {
      const totalYY = pontosSociaisYinYang(nc);
      const gastosYY = (sys.sociais?.yin?.valor ?? 0) + (sys.sociais?.yang?.valor ?? 0);
      item("yinYang", `Yin/Yang: ${gastosYY}/${totalYY} pontos`, gastosYY <= totalYY, gastosYY > totalYY ? `Yin/Yang: ${gastosYY} pontos distribuídos, total ${totalYY} (GAS p. 90–96).` : "");
      if (gastosYY > totalYY) avisos.push(`Yin/Yang: ${gastosYY} pontos distribuídos, total ${totalYY} (GAS p. 90–96).`);
    }

    // Atributo mínimo (LB p. 27 criação; evolução LB p. 31–32):
    // vale na criação e na evolução — gastar nos mais baixos
    // primeiro, com os pontos de atributo concedidos, sem custo
    // de PP (não custa PP; PP é só poder/aptidão).
    const valoresAtributos = {};
    for (const a of ATRIBUTOS) valoresAtributos[a.id] = sys.atributos?.[a.id]?.valor ?? 0;
    // v1.6.0 — Baixo Intelecto (H1 p. 8; H2 p. 27, 35, 106): a espécie tem
    // Inteligência sempre zero e não precisa preencher o mínimo do NC.
    if (this.type === "invocacao" && this.especieKuchiyose()?.inteligenciaZero) valoresAtributos.int = resumo.atributoMinimo;
    const minimo = validarAtributoMinimo(valoresAtributos, resumo.atributoMinimo);
    item("atributoMinimo", `Atributo mínimo ${resumo.atributoMinimo} (criação e evolução, sem custo de PP): todos os atributos no mínimo`, minimo.ok, minimo.aviso);
    if (!minimo.ok) avisos.push(minimo.aviso);

    // Limite de atributo = NC (LB p. 27).
    const acimaNC = ATRIBUTOS.filter((a) => (sys.atributos?.[a.id]?.valor ?? 0) > nc).map((a) => a.nome);
    item("maxAtributo", `Nenhum atributo acima do NC (${nc})`, acimaNC.length === 0, acimaNC.length > 0 ? `${acimaNC.join(", ")} acima do NC (LB p. 27).` : "");
    if (acimaNC.length > 0) avisos.push(`Atributo(s) acima do NC (${nc}): ${acimaNC.join(", ")} (LB p. 27).`);

    // Limite por perícia = metade do NC (LB p. 27, 35).
    const periciasAcima = PERICIAS.filter((p) => (sys.pericias?.[p.id]?.pontos ?? 0) > resumo.limite).map((p) => p.nome);
    item("limitePericias", `Nenhuma perícia acima do limite ${resumo.limite} (metade do NC)`, periciasAcima.length === 0, periciasAcima.length > 0 ? `${periciasAcima.join(", ")} acima do limite (LB p. 27).` : "");
    if (periciasAcima.length > 0) avisos.push(`Perícia(s) acima do limite ${resumo.limite}: ${periciasAcima.join(", ")} (LB p. 27).`);

    // Perícias treinadas [x] exigem ao menos 1 ponto (LB p. 35);
    // Venefício [x][x] exige a aptidão Químico (LB p. 36; aptidão
    // Químico, LB p. 76 — pré-requisito Inteligência 8; autoriza
    // comprar/evoluir Venefício). Verificação por nome do talento.
    const treinadasSemPonto = PERICIAS.filter((p) => p.treinada && (sys.pericias?.[p.id]?.pontos ?? 0) < 1).map((p) => p.nome);
    const veneficioPontos = sys.pericias?.veneficio?.pontos ?? 0;
    const temQuimico = this.temAptidao("quimico"); // v3.26.0: identidade, renomear não desliga
    if (veneficioPontos > 0 && !temQuimico) {
      avisos.push(`Venefício com ${veneficioPontos} ponto(s) sem a aptidão Químico (requer Inteligência 8): Venefício é [x][x] e não pode ser comprada sem Químico (LB p. 36; LB p. 76).`);
    }
    item("treinadas", "Perícias treinadas [x] com ao menos 1 ponto gasto", treinadasSemPonto.length === 0, treinadasSemPonto.length > 0 ? `Sem ponto gasto (só podem ser usadas com ao menos 1 ponto — LB p. 35): ${treinadasSemPonto.join(", ")}.` : "");

    // Limite por poder = metade do NC (LB p. 27, 84). v2.26.2 — o
    // nível efetivo é o nível do poder (item de poder) ou o nível
    // usado (efeito/técnica), ver nivelJutsu().
    const poderesAcima = this.jutsus()
      .filter((j) => this.nivelJutsu(j) > resumo.limite)
      .map((j) => j.name);
    item("limitePoderes", `Nenhum poder acima do limite ${resumo.limite} (metade do NC)`, poderesAcima.length === 0, poderesAcima.length > 0 ? `${poderesAcima.join(", ")} acima do limite (LB p. 27).` : "");
    if (poderesAcima.length > 0) avisos.push(`Poder(es) acima do limite ${resumo.limite}: ${poderesAcima.join(", ")} (LB p. 27).`);

    // Sociais: cada um ≤ metade do NC (LB p. 27, 53–55).
    const sociaisAcima = ATRIBUTOS_SOCIAIS
      .filter((s) => (sys.sociais?.[s.id]?.valor ?? 0) > resumo.limite)
      .map((s) => s.nome);
    item("limiteSociais", `Nenhum atributo social acima do limite ${resumo.limite}`, sociaisAcima.length === 0, sociaisAcima.length > 0 ? `${sociaisAcima.join(", ")} acima do limite (LB p. 27).` : "");
    if (sociaisAcima.length > 0) avisos.push(`Atributo(s) social(is) acima do limite ${resumo.limite}: ${sociaisAcima.join(", ")} (LB p. 27).`);

    // Bases de combate: soma 12, cada uma em [1, 5] (LB p. 35).
    const bases = validarBasesCombate(resumo.bases);
    item("bases", `Bases de combate somam 12 (cada uma entre 1 e 5)`, bases.ok, bases.avisos.join(" "));
    if (!bases.ok) avisos.push(...bases.avisos);

    // Pontos restantes (criação: todos gastos) entram como aviso.
    for (const [cat, restantes] of Object.entries(resumo.pontosRestantes)) {
      if (restantes > 0) avisos.push(`Pontos de ${cat} restantes: ${restantes} — na criação, todos os pontos devem ser gastos (LB p. 18); na evolução, pode-se guardá-los (LB p. 31–32).`);
      if (restantes < 0) avisos.push(`Pontos de ${cat} acima do total: ${-restantes} (Tabela de Evolução, LB p. 31).`);
    }

    // Regras já validadas em outros métodos entram no resumo.
    const vHijutsu = this.validarHijutsu();
    const vAptidoes = this.validarAptidoes();
    const vSamurai = typeof this.validarSamurai === "function" ? this.validarSamurai() : { ok: true, avisos: [] };
    item("claHijutsu", "Clã OU hijutsu (LB p. 29)", vHijutsu.ok, vHijutsu.avisos.join(" "));
    item("aptidoes", "Pré-requisitos das aptidões", vAptidoes.ok, vAptidoes.avisos.length > 0 ? `${vAptidoes.avisos.length} aviso(s) — ver aba Aptidões.` : "");
    item("samurai", "Restrições do Samurai (H1 p. 75)", vSamurai.ok, vSamurai.avisos.join(" "));
    avisos.push(...vHijutsu.avisos, ...vAptidoes.avisos, ...vSamurai.avisos);

    // v3.17.0 — conferência completa (somente leitura): gratuitas,
    // Ryos iniciais × atuais e selo do Estudante. Nada escreve.
    const grat = resumo.aptidoesGratuitas;
    item("aptidoesGratuitas", `Aptidões gratuitas: ${grat.usadas}/3 usadas (${grat.total} no total, ${grat.pagas} pagas a 2 PP)`, true,
      grat.total < 3 ? "Ainda cabem aptidões gratuitas (LB p. 20)." : "Além das 3 gratuitas, cada aptidão custa 2 PP (LB p. 56).");
    item("ryosIniciais", `Ryos: ${resumo.ryosAtuais} atuais · iniciais do NC ${resumo.ryosIniciais}`, true,
      "Dinheiro inicial por patente (LB p. 126); gasto em equipamento não é rastreado — conferência é fotografia, não ledger.");
    if (resumo.estudanteAcademia) {
      const pago = resumo.pontosGastos.poderes > 0;
      item("estudante", "Estudante da Academia — sem PP (LB p. 27–28)", !pago,
        pago ? `Há ${resumo.pontosGastos.poderes} PP gastos em ficha sem PP — confirmar com o mestre.` : "");
      if (pago) avisos.push("Estudante da Academia com PP gasto: a ficha não tem PP (LB p. 28) — confirmar com o mestre.");
    }
    if (this.type === "npc" && this.modoPdM() !== "completo")
      item("pdm", `PdM ${this.modoPdM()} (LB p. 280–281) — conferência de PJ não se aplica igual`, true,
        this.apresentacaoPdM().ajustes.join(" "));

    // v2.9.0 — Regra de Experiência Opcional (LB p. 32): ao completar
    // 100 EXP, o mestre aumenta o NC e concede os pontos da tabela de
    // evolução; depois, os pontos são zerados (ver `evoluirPorExp`).
    const exp = sys.criacao?.exp ?? 0;
    item("exp100", `EXP ${exp}/100`, exp < 100, exp >= 100 ? "EXP chegou a 100 — o mestre aumenta o NC e concede os pontos da tabela de evolução; depois, a EXP é zerada (LB p. 32)." : "");
    if (exp >= 100) avisos.push("EXP chegou a 100 — o mestre aumenta o NC e concede os pontos da tabela de evolução; depois, a EXP é zerada (LB p. 32).");

    return { ok: avisos.length === 0, avisos, checklist };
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

  /* --- v2.1.0 — Completar o Jinchuuriki: tabelas das 9 Bijuu e Controle Total (H1 p. 22–52) --- */

  /** Benefícios desbloqueados da Bijuu até o nível atual (linhas da tabela com nível <= nível do Jinchuuriki). */
  beneficiosJinchuuriki() {
    const { bijuuId, nivel } = this.jinchuuriki();
    return beneficiosBijuuAteNivel(bijuuId, nivel);
  }

  /** Tem Controle Total? (nível >= nível da tabela da Bijuu — H1 p. 23). */
  temControleTotal() {
    const { bijuuId, nivel } = this.jinchuuriki();
    return temControleTotalBijuu(bijuuId, nivel);
  }

  /** Modo disponível? {disponivel, nivelMin, nota} — pela tabela da Bijuu (H1 p. 29–52). */
  modoJinchuurikiDisponivel(modo) {
    const { bijuuId, nivel } = this.jinchuuriki();
    const r = modoBijuuNivelMinimo(bijuuId, modo);
    if (r.nivelMin === null) return { disponivel: false, nivelMin: null, nota: r.nota ?? "Modo não listado na tabela da Bijuu." };
    return { disponivel: nivel >= r.nivelMin, nivelMin: r.nivelMin, nota: nivel >= r.nivelMin ? "" : `Exige Jinchuuriki Nv ${r.nivelMin} (${this.bijuuJinchuuriki()?.fonte ?? "H1 p. 29–52"}).` };
  }

  /** Validação do Jinchuuriki — só AVISA, nunca bloqueia. */
  validarJinchuuriki() {
    const avisos = [];
    const { item, nivel, bijuuId } = this.jinchuuriki();
    if (!item) return { ok: true, avisos };
    if (!bijuuId || !bijuuPorId(bijuuId)) {
      avisos.push("Jinchuuriki sem Bijuu escolhida — escolha a Bijuu no item Jinchuuriki (campo Bijuu) para usar a tabela de benefícios (H1 p. 29–52).");
      return { ok: false, avisos };
    }
    const b = bijuuPorId(bijuuId);
    const modo = item.system?.modoJinchuuriki ?? "";
    if (modo) {
      const d = this.modoJinchuurikiDisponivel(modo);
      if (!d.disponivel) avisos.push(`Modo atual (${modo}) ainda não desbloqueado: ${d.nota}`);
    }
    // Divergência BJ16: a seção geral (H1 p. 22) pede Controle Total
    // para a Forma Bijuu, mas as tabelas listam a Forma antes do CT
    // (Ichibi/Nibi/Sanbi/Yonbi Nv 4, CT Nv 5) — vale a tabela; o
    // mestre decide se exige o CT.
    if (modo === "forma" && !this.temControleTotal()) {
      avisos.push("Atenção: a seção geral (H1 p. 22) lista o Controle Total como pré-requisito da Forma Bijuu, mas a tabela desta Bijuu libera a Forma antes — confirme com o mestre (decisão BJ16).");
    }
    if (b.todo) avisos.push(`TODO (${b.nome}): ${b.todo}`);
    return { ok: avisos.length === 0, avisos };
  }

  /** Dano base do ataque corporal com a Potência da Besta = (Esp ÷ 2) + Dano de Arma (H1 p. 26). */
  danoBasePotenciaBesta() {
    const { nivel } = this.jinchuuriki();
    return Math.ceil(this.atributo("esp") / 2) + danoArmaPotenciaBesta(nivel);
  }

  /**
   * Resumo do Jinchuuriki para ficha e HUD: Bijuu, nível, Controle
   * Total, benefícios desbloqueados, modos, técnicas gerais, efeitos
   * exclusivos (com botões) e avisos. Nada aqui é duplicado no HUD:
   * a ficha mostra a tabela; o HUD só oferece o uso em combate.
   */
  resumoJinchuuriki() {
    const { item, nivel, bijuuId } = this.jinchuuriki();
    if (!item) return { tem: false };
    const b = bijuuPorId(bijuuId);
    const modos = ["presenca", "manto", "modo", "forma", "kurama"].map((m) => ({ id: m, ...this.modoJinchuurikiDisponivel(m) }));
    const modoAtual = item.system?.modoJinchuuriki ?? "";
    const modoAtivo = ["modo", "forma"].includes(modoAtual);
    const tecnicas = [
      { id: "ondaChakra", nome: "Onda de Chakra", nivelMin: 3, modos: ["manto", "modo", "forma"], disponivel: nivel >= 3, danoBase: danoBaseOndaChakra(nivel) + (modoAtivo ? 2 : 0), custo: nivel, fonte: "H1 p. 26–27" },
      { id: "bracoChakra", nome: "Braço de Chakra", nivelMin: 4, modos: ["manto", "modo"], disponivel: nivel >= 4, danoBase: this.danoBaseCorporal(0), custo: nivel, fonte: "H1 p. 27" },
      { id: "disparoChakra", nome: "Disparo de Chakra", nivelMin: 5, modos: ["modo", "forma"], disponivel: nivel >= 5, danoBase: danoBaseDisparoChakra(nivel) + (modoAtivo ? 2 : 0), custo: nivel, fonte: "H1 p. 27–28" },
      { id: "bijuudama", nome: "Bijuudama", nivelMin: 7, modos: ["modo", "forma"], disponivel: nivel >= 7, danoBase: danoBaseBijuudama(nivel) + (modoAtivo ? 2 : 0), custo: custoBijuudama(nivel), fonte: "H1 p. 28–29" },
      { id: "transformacaoParcial", nome: "Transformação Parcial", nivelMin: 1, modos: ["presenca"], disponivel: nivel >= 1, danoBase: null, custo: Math.ceil(nivel / 2), fonte: "H1 p. 22" },
      { id: "potenciaBesta", nome: "Potência da Besta", nivelMin: 2, modos: ["presenca", "manto", "modo", "forma", "kurama"], disponivel: nivel >= 2, danoBase: this.danoBasePotenciaBesta(), custo: 0, fonte: "H1 p. 26" }
    ];
    const efeitos = [];
    if (b) {
      for (const e of b.efeitos) {
        efeitos.push({ ...e, origem: "jinchuuriki", disponivel: nivel >= e.nivelMin });
      }
      for (const c of b.efeitosCompartilhados ?? []) {
        const det = poderBijuuPorId(c.poderId);
        const ef = det?.efeitos?.find((x) => x.id === c.id);
        if (ef) efeitos.push({ ...ef, origem: "jinchuuriki", disponivel: nivel >= ef.nivelMin, poderId: c.poderId });
      }
    }
    const v = this.validarJinchuuriki();
    return {
      tem: true, item, nivel, bijuuId, bijuu: b ?? null,
      controleTotal: this.temControleTotal(),
      nivelControleTotal: b?.controleTotal ?? null,
      beneficios: this.beneficiosJinchuuriki(),
      modos, modoAtual,
      bonusForcaManto: bonusForcaMantoBijuu(nivel),
      bonusPotenciaMaior: b ? bonusPotenciaBestaMaior(nivel, b.caudas) : 0,
      tecnicas, efeitos,
      duracaoSegura: duracaoSeguraJinchuuriki(nivel),
      avisos: v.avisos
    };
  }

  /**
   * Guarda comum das técnicas gerais e dos efeitos exclusivos:
   * precisa ter o Jinchuuriki com nível >= `nivelMin` (e, quando
   * `modos` é informado, estar num dos modos exigidos). Avisa e
   * retorna {nivel} ou null.
   */
  _tecnicaJinchuuriki(nivelMin, modos = null, nome = "Técnica") {
    const { item, nivel, bijuuId } = this.jinchuuriki();
    if (!item) {
      ui.notifications.warn(`${nome}: precisa do hijutsu Jinchuuriki na ficha (H1 p. 22–52).`);
      return null;
    }
    if (nivel < nivelMin) {
      ui.notifications.warn(`${nome} exige Jinchuuriki Nv ${nivelMin} (H1 p. 26–29).`);
      return null;
    }
    if (modos && !this._modoJinchuurikiAtivo(modos)) return null;
    return { item, nivel, bijuuId };
  }

  /**
   * Onda de Chakra (H1 p. 26–27): Nv 3, requer Manto/Modo/Forma.
   * Ação Padrão; meia-esfera de 2 m de diâmetro por nível; dano base
   * 2× nível; custo = nível. Atingidos testam Vigor (Dif 7 + 2× nível)
   * ou são empurrados até o limite da área; com Nv 8, a vítima também
   * fica caída. No Modo/Forma Bijuu, +2 de dano (H1 p. 22). O livro
   * não descreve teste de ataque do usuário — o efeito é em área e o
   * sistema só debita o custo e posta os números; o mestre aplica o
   * dano e os testes de Vigor dos alvos.
   */
  async rollOndaChakra() {
    const t = this._tecnicaJinchuuriki(3, ["manto", "modo", "forma"], "Onda de Chakra");
    if (!t) return null;
    if (!(await this.gastarChakra(t.nivel))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = danoBaseOndaChakra(t.nivel) + (["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "") ? 2 : 0);
    const dif = difEmpurrarOndaChakra(t.nivel);
    const area = areaOndaChakra(t.nivel);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Onda de Chakra — Jinchuuriki",
      content: `<p>Onda de chakra em meia-esfera de <strong>${area} m de diâmetro</strong> (2 m por nível). Dano base <strong>${danoBase}</strong> (2× nível${danoBase > danoBaseOndaChakra(t.nivel) ? ", +2 do Modo/Forma Bijuu" : ""}). Atingidos testam Vigor <strong>Dif ${dif}</strong> (7 + 2× nível) ou são empurrados até o limite da área${t.nivel >= 8 ? " e ficam <strong>caídos</strong>" : ""}. Custo: <strong>${t.nivel} de chakra</strong> (H1 p. 26–27).</p>`,
      flags: { "shinobi-no-sho": { tipo: "ondaChakra", nivel: t.nivel, danoBase, dif, area } },
      messageMode: "public"
    });
    return { danoBase, dif, area };
  }

  /**
   * Braço de Chakra (H1 p. 27): Nv 4, requer Manto/Modo. Ação
   * Parcial, Sustentado, custo = nível. Estende até 10 m + 4 m/nível;
   * ataque com teste de CC e precisão 2× nível; dano igual ao ataque
   * corporal desarmado (com ou sem Potência da Besta); dureza 3× nível.
   * Aumento de Número: mais braços (até o nível do poder), dobra o
   * custo; cada braço extra ataca separadamente (o jogador rola de
   * novo). Aumento de Tamanho: +2 de chakra, braço Enorme.
   */
  async rollBracoChakra({ bracos = 1, tamanho = false } = {}) {
    const t = this._tecnicaJinchuuriki(4, ["manto", "modo"], "Braço de Chakra");
    if (!t) return null;
    const nBracos = Math.max(1, Math.min(t.nivel, Math.floor(bracos) || 1));
    const custo = (nBracos > 1 ? 2 * t.nivel : t.nivel) + (tamanho ? 2 : 0);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const alcance = alcanceBracoChakra(t.nivel);
    const dureza = durezaBracoChakra(t.nivel);
    const res = await this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase: this.danoBaseCorporal(0),
      label: `Braço de Chakra${nBracos > 1 ? ` (${nBracos} braços)` : ""}`,
      poder: "Jinchuuriki",
      // Precisão do teste = 2× nível (H1 p. 27): o bônus é a diferença
      // para o CC atual, para o teste sair exatamente com 2× nível.
      bonusPrecisao: 2 * t.nivel - this.habilidadeEfetiva("cc")
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Braço de Chakra — Jinchuuriki",
      content: `<p>Braço de chakra estendido até <strong>${alcance} m</strong> (10 m + 4 m/nível), dureza <strong>${dureza}</strong> (3× nível), precisão do teste <strong>${2 * t.nivel}</strong> (2× nível). Custo: <strong>${custo} de chakra</strong>${nBracos > 1 ? ` (${nBracos} braços — custo dobrado; cada braço extra ataca separadamente, role novamente)` : ""}${tamanho ? " (Aumento de Tamanho: braço Enorme)" : ""} (H1 p. 27).</p>`,
      flags: { "shinobi-no-sho": { tipo: "bracoChakra", nivel: t.nivel, alcance, dureza, bracos: nBracos } },
      messageMode: "public"
    });
    return { ...res, alcance, dureza, bracos: nBracos };
  }

  /**
   * Disparo de Chakra (H1 p. 27–28): Nv 5, requer Modo/Forma. Tiro
   * único: ação Padrão; rajada: ação Completa e +3 de chakra. Alcance
   * Longo (15 m + 6 m/nível); explosão em esfera de 2 m de diâmetro
   * por nível; dano base 2× nível. Na rajada, novo teste de acerto
   * para cada 2 níveis de poder e +2 de dano por sucesso (grau do
   * primeiro ataque). No Modo/Forma Bijuu, +2 de dano (H1 p. 22). O
   * livro não descreve a perícia do teste de acerto — o sistema
   * debita o custo e posta os números; o mestre decide o teste.
   */
  async rollDisparoChakra({ rajada = false } = {}) {
    const t = this._tecnicaJinchuuriki(5, ["modo", "forma"], "Disparo de Chakra");
    if (!t) return null;
    const custo = t.nivel + (rajada ? 3 : 0);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = danoBaseDisparoChakra(t.nivel) + (["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "") ? 2 : 0);
    const alcance = alcanceDisparoChakra(t.nivel);
    const area = 2 * t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Disparo de Chakra — Jinchuuriki (${rajada ? "Rajada" : "Tiro Único"})`,
      content: `<p>Esfera de chakra puro que explode em contato. Alcance Longo <strong>${alcance} m</strong> (15 m + 6 m/nível); explosão em esfera de <strong>${area} m de diâmetro</strong> (2 m por nível); dano base <strong>${danoBase}</strong> (2× nível${danoBase > danoBaseDisparoChakra(t.nivel) ? ", +2 do Modo/Forma Bijuu" : ""}). Custo: <strong>${custo} de chakra</strong>${rajada ? ` (rajada: ação Completa, +3 de chakra; novo teste de acerto para cada 2 níveis de poder e +2 de dano por sucesso; grau do primeiro ataque)` : " (tiro único: ação Padrão)"} (H1 p. 27–28).</p>`,
      flags: { "shinobi-no-sho": { tipo: "disparoChakra", nivel: t.nivel, danoBase, alcance, area, rajada } },
      messageMode: "public"
    });
    return { danoBase, alcance, area, rajada };
  }

  /**
   * Bijuudama (H1 p. 28–29): Nv 7, requer Modo/Forma. Ação Completa;
   * alcance Longo (15 m + 6 m/nível); esfera de 6 m de diâmetro por
   * nível; dano base 3× nível; custo = 1/2 do dano. Disparo em
   * Cilindro: rajada de ~5 m de diâmetro (+10 m no Modo Bijuu),
   * danifica obstáculos no caminho. Zona de Disparo: precisa de pelo
   * menos 5 m de distância de qualquer inimigo. Quem se defender com
   * Esquiva ou Antecipar, mesmo bem-sucedido, testa Agilidade (Dif
   * 9 + 2× nível); falhando, sofre o dano com grau 1 (grau 2 no Modo/
   * Forma Bijuu, se o teste de ataque teve grau ≥ 2); acelerados têm
   * sucesso automático. No Modo/Forma Bijuu, +2 de dano (H1 p. 22).
   * O livro não descreve a perícia do teste de acerto — o sistema
   * debita o custo e posta os números; o mestre decide o teste.
   */
  async rollBijuudama({ cilindro = false } = {}) {
    const t = this._tecnicaJinchuuriki(7, ["modo", "forma"], "Bijuudama");
    if (!t) return null;
    const custo = custoBijuudama(t.nivel);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = danoBaseBijuudama(t.nivel) + (["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "") ? 2 : 0);
    const alcance = alcanceDisparoChakra(t.nivel);
    const difAgi = difAgiBijuudama(t.nivel);
    const area = cilindro ? 5 : 6 * t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `Bijuudama — Jinchuuriki (${cilindro ? "Disparo em Cilindro" : "Disparo em Esfera"})`,
      content: `<p>Esfera de chakra negro e branco (8:2). Alcance Longo <strong>${alcance} m</strong> (15 m + 6 m/nível); área: <strong>${cilindro ? `cilindro de ~5 m de diâmetro${["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "") ? " (+10 m no Modo Bijuu)" : ""}` : `esfera de ${area} m de diâmetro (6 m por nível)`}</strong>; dano base <strong>${danoBase}</strong> (3× nível${danoBase > danoBaseBijuudama(t.nivel) ? ", +2 do Modo/Forma Bijuu" : ""}). Custo: <strong>${custo} de chakra</strong> (1/2 do dano). Zona de Disparo: pelo menos 5 m de distância de qualquer inimigo, senão a técnica falha (ação e custos não recuperados). Quem se defender com Esquiva ou Antecipar, mesmo bem-sucedido, testa Agilidade <strong>Dif ${difAgi}</strong> (9 + 2× nível); falhando, sofre o dano com grau 1${["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "") ? " (grau 2 no Modo/Forma Bijuu, se o teste de ataque teve grau 2 ou mais)" : ""}; acelerados têm sucesso automático (H1 p. 28–29).</p>`,
      flags: { "shinobi-no-sho": { tipo: "bijuudama", nivel: t.nivel, danoBase, alcance, area, difAgi, cilindro } },
      messageMode: "public"
    });
    return { danoBase, alcance, area, difAgi, cilindro };
  }

  /**
   * Potência da Besta (H1 p. 26): Nv 2, com algum modo ativo. Em vez
   * de Força, usa o chakra bijuu nos golpes; dano letal; dano base
   * corporal = (Espírito ÷ 2) + Dano de Arma (1; Nv 4 → 2; Nv 5 → 3;
   * Nv 6+ → 4). Pode ser usada com aptidões de manobra e recebe
   * Especialista/Maestria. No Modo Bijuu, Potência da Besta Maior:
   * +1/2 do bônus de Força do Manto por cauda (ver BJ15).
   */
  async rollPotenciaBesta() {
    const t = this._tecnicaJinchuuriki(2, ["presenca", "manto", "modo", "forma", "kurama"], "Potência da Besta");
    if (!t) return null;
    const danoBase = this.danoBasePotenciaBesta();
    const maior = ["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "")
      ? bonusPotenciaBestaMaior(t.nivel, this.bijuuJinchuuriki()?.caudas ?? 0) : 0;
    const res = await this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase: danoBase + maior,
      label: "Potência da Besta",
      poder: "Jinchuuriki",
      tipoDano: "Letal"
    });
    return { ...res, danoBase: danoBase + maior, bonusMaior: maior };
  }

  /**
   * Transformação Parcial (H1 p. 22): com a Presença Bijuu ativa;
   * ação Livre; alcance 5 m; Duração Sustentada; custo = metade do
   * nível do poder. Com Controle Total, faz surgir um único braço ou
   * cauda da Bijuu sem assumir a forma completa. O braço/cauda segue
   * as regras do Braço de Chakra, com diferenças: alcance menor (5 m);
   * custo sempre de chakra, nunca de Vitalidade; não pode usar as
   * manobras Perseguir, Puxar, Aumento de Número e Aumento de Tamanho.
   */
  async rollTransformacaoParcial() {
    const t = this._tecnicaJinchuuriki(1, ["presenca"], "Transformação Parcial");
    if (!t) return null;
    const custo = Math.ceil(t.nivel / 2);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Transformação Parcial — Jinchuuriki",
      content: `<p>Com a Presença Bijuu ativa, faz surgir um único braço ou cauda da Bijuu (sem assumir a forma completa). O braço/cauda segue as regras do Braço de Chakra (ataque de CC, precisão 2× nível, dureza 3× nível), com diferenças: alcance <strong>5 m</strong>; custo sempre de chakra, nunca de Vitalidade; não pode usar Perseguir, Puxar, Aumento de Número nem Aumento de Tamanho. Custo: <strong>${custo} de chakra</strong> (metade do nível do poder — H1 p. 22).</p>`,
      flags: { "shinobi-no-sho": { tipo: "transformacaoParcial", nivel: t.nivel, custo } },
      messageMode: "public"
    });
    return { custo };
  }

  /* --- v2.1.0 — Efeitos exclusivos das Bijuus (H1 p. 29–52) --- */

  /** Guarda comum dos efeitos exclusivos: Bijuu certa + nível mínimo. Retorna {nivel, efeito} ou null. */
  _efeitoJinchuuriki(bijuuId, efeitoId) {
    const { item, nivel } = this.jinchuuriki();
    if (!item) {
      ui.notifications.warn("Este efeito exige o hijutsu Jinchuuriki na ficha (H1 p. 29–52).");
      return null;
    }
    const b = bijuuPorId(this.jinchuuriki().bijuuId);
    if (!b || b.id !== bijuuId) {
      ui.notifications.warn(`Este efeito é da ${bijuuPorId(bijuuId)?.nome ?? "Bijuu"} — o Jinchuuriki desta ficha é outra Bijuu (H1 p. 29–52).`);
      return null;
    }
    const efeito = b.efeitos.find((e) => e.id === efeitoId);
    if (!efeito) return null;
    if (nivel < efeito.nivelMin) {
      ui.notifications.warn(`${efeito.nome} exige Jinchuuriki Nv ${efeito.nivelMin} (${b.fonte}).`);
      return null;
    }
    return { nivel, efeito, bijuu: b };
  }

  /** Pó de Prata — Nanabi Nv 2 (H1 p. 46–47). Área: círculo de 2 m de diâmetro por nível; teste de Vigor Dif 8 + 2× nível ou cego por 1 turno. Nv 2 do efeito (Jinchuuriki 10): cego pelo resto da cena, com novo teste a cada turno a partir do 2º. */
  async rollPoDePrata() {
    const t = this._efeitoJinchuuriki("nanabi", "poDePrata");
    if (!t) return null;
    const dif = difPoDePrata(t.nivel);
    const area = 2 * t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Pó de Prata — Nanabi",
      content: `<p>Pó brilhante disperso pela boca (ou pelas asas, na Forma Bijuu) em círculo de <strong>${area} m de diâmetro</strong> (2 m por nível). Todos na área têm direito a ação defensiva contra teste de CD do usuário (não é possível se defender com Esquiva ou Antecipar). Atingidos testam Vigor <strong>Dif ${dif}</strong> (8 + 2× nível); falhando, ficam <strong>cegos por 1 turno</strong>${t.nivel >= 10 ? " (Nv 2 do efeito: cegos pelo restante da cena; a partir do 2º turno, novo teste a cada turno para se recuperar)" : ""} (H1 p. 46–47).</p>`,
      flags: { "shinobi-no-sho": { tipo: "poDePrata", nivel: t.nivel, dif, area } },
      messageMode: "public"
    });
    return { dif, area };
  }

  /** Rede de Fios — Nanabi Nv 6 (H1 p. 47). Esfera de 1 m de diâmetro por nível; capturados ficam impedidos; dureza 2× nível. Nv 2 (Jinchuuriki 8): Sustentada; duas vezes sobre os mesmos alvos deixa-os indefesos. */
  async rollRedeDeFios() {
    const t = this._efeitoJinchuuriki("nanabi", "redeDeFios");
    if (!t) return null;
    const dureza = durezaRedeDeFios(t.nivel);
    const area = t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Rede de Fios — Nanabi",
      content: `<p>Rede de fios de chakra em esfera de <strong>${area} m de diâmetro</strong> (1 m por nível). Inimigos capturados ficam <strong>impedidos</strong> se falharem nas defesas. Para se libertar: destruir os fios (dureza <strong>${dureza}</strong>, 2× nível) ou teste de Força ou Escapar — qualquer escolha requer ação padrão; também pode se libertar por outro efeito que não necessite mobilidade dos pés. Se a vítima presa for alvo de ataque em área, os fios também sofrem o dano, reduzindo sua dureza${t.nivel >= 8 ? ". Nível 2: duração Sustentada; usá-la duas vezes sobre os mesmos alvos deixa-os <strong>indefesos</strong>" : ""} (H1 p. 47).</p>`,
      flags: { "shinobi-no-sho": { tipo: "redeDeFios", nivel: t.nivel, dureza, area } },
      messageMode: "public"
    });
    return { dureza, area };
  }

  /** Casulo de Fios — Nanabi Nv 9 (H1 p. 47–48). Esfera de 2 m de diâmetro por nível; dureza 6 + 2× nível; drenagem de chakra reduzida à metade dentro do casulo. */
  async rollCasuloFios() {
    const t = this._efeitoJinchuuriki("nanabi", "casuloFios");
    if (!t) return null;
    const dureza = durezaCasuloFios(t.nivel);
    const area = 2 * t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Casulo de Fios — Nanabi",
      content: `<p>Casulo de fios ao redor em esfera de <strong>${area} m de diâmetro</strong> (2 m por nível), dureza <strong>${dureza}</strong> (6 + 2× nível). Se o usuário e qualquer outra pessoa dentro do casulo estiver sob efeito externo de drenagem de chakra, a drenagem é reduzida pela metade (H1 p. 47–48).</p>`,
      flags: { "shinobi-no-sho": { tipo: "casuloFios", nivel: t.nivel, dureza, area } },
      messageMode: "public"
    });
    return { dureza, area };
  }

  /**
   * Corrosão da Lesma — Rokubi Nv 8 (H1 p. 45). O texto do efeito
   * pede Jinchuuriki nível 8, embora a tabela liste a Corrosão na
   * linha Nv 7 — vale o pré-requisito explícito (decisão BJ12).
   * Dano base 2× nível; mínimo grau 2 se o alvo se defendeu com
   * Esquiva/Antecipar e o teste teve grau ≥ 2; névoa por 3 turnos,
   * 2 de dano fixo por nível por turno a quem permanecer na área.
   */
  async rollCorrosaoLesma() {
    const t = this._efeitoJinchuuriki("rokubi", "corrosaoLesma");
    if (!t) return null;
    if (!this._modoJinchuurikiAtivo(["forma"])) return null;
    const danoBase = danoCorrosaoLesma(t.nivel);
    const res = await this.rollAtaque("cd", {
      difAlvo: this._difAlvoMirado(),
      danoBase,
      label: "Corrosão da Lesma",
      poder: "Jinchuuriki",
      tipoDano: "Ácido"
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Corrosão da Lesma — Rokubi",
      content: `<p>Névoa corrosiva dispersa pela boca na Forma Bijuu. Dano base <strong>${danoBase}</strong> (2× nível). Mínimo grau 2 caso o alvo tenha se defendido com Esquiva ou Antecipar, mas somente se o teste de ataque teve grau 2 ou mais. A névoa fica na área por <strong>3 turnos</strong>; no início de cada turno do usuário, quem permanecer na área sofre <strong>${danoBase} de dano fixo</strong> (2× nível). A névoa possui dureza imaginária de valor padrão do poder; ataques em área com explosões (ex.: Katon) ou ventos (ex.: Fuuton) sobre/dentro dela reduzem a dureza; se chegar a zero, a névoa se dissipa (H1 p. 45). (O livro não especifica a perícia do teste de ataque — usado CD, como ataque à distância; o mestre decide.)</p>`,
      flags: { "shinobi-no-sho": { tipo: "corrosaoLesma", nivel: t.nivel, danoBase } },
      messageMode: "public"
    });
    return { ...res, danoBase };
  }

  /** Tsunoori (Investida do Chifre) — Gobi Nv 8 (H1 p. 41–42). Forma Bijuu; Dano de Arma 6; alvo testa Vigor (Dif 2 + CC) para não ser derrubado. Custo 4 de chakra. */
  async rollTsunoori() {
    const t = this._efeitoJinchuuriki("gobi", "tsunoori");
    if (!t) return null;
    if (!this._modoJinchuurikiAtivo(["forma"])) return null;
    if (!(await this.gastarChakra(4))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const dif = difTsunoori(this.habilidadeEfetiva("cc"));
    const res = await this.rollAtaque("cc", {
      difAlvo: this._difAlvoMirado(),
      danoBase: this.danoBaseCorporal(6),
      label: "Tsunoori (Investida do Chifre)",
      poder: "Jinchuuriki"
    });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Tsunoori — Gobi",
      content: `<p>Na Forma Bijuu, avança contra o inimigo e o atinge com os chifres (manobra Atropelar; Dano de Arma 6). O alvo tem direito a teste de Vigor <strong>Dif ${dif}</strong> (2 + CC do personagem) para não ser derrubado. Custo: <strong>4 de chakra</strong> (H1 p. 41–42).</p>`,
      flags: { "shinobi-no-sho": { tipo: "tsunoori", nivel: t.nivel, dif } },
      messageMode: "public"
    });
    return { ...res, dif };
  }

  /** Tornado do Polvo — Hachibi Nv 10 (H1 p. 49–50). Forma Bijuu; mesmas regras da Onda de Chakra, com o dobro da área de efeito. */
  async rollTornadoPolvo() {
    const t = this._efeitoJinchuuriki("hachibi", "tornadoPolvo");
    if (!t) return null;
    if (!this._modoJinchuurikiAtivo(["forma"])) return null;
    if (!(await this.gastarChakra(t.nivel))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const danoBase = danoBaseOndaChakra(t.nivel) + (["modo", "forma"].includes(this.jinchuuriki().item.system?.modoJinchuuriki ?? "") ? 2 : 0);
    const dif = difEmpurrarOndaChakra(t.nivel);
    const area = areaOndaChakra(t.nivel) * 2;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Tornado do Polvo — Hachibi",
      content: `<p>Na Forma Bijuu, enrola-se nas caudas e gira em grande velocidade, criando imenso tornado. Mesmas regras da Onda de Chakra, com o <strong>dobro da área</strong>: meia-esfera de <strong>${area} m de diâmetro</strong>. Dano base <strong>${danoBase}</strong> (2× nível${danoBase > danoBaseOndaChakra(t.nivel) ? ", +2 do Modo/Forma Bijuu" : ""}). Atingidos testam Vigor <strong>Dif ${dif}</strong> (7 + 2× nível) ou são empurrados até o limite da área e ficam <strong>caídos</strong>. Custo: <strong>${t.nivel} de chakra</strong> (H1 p. 49–50).</p>`,
      flags: { "shinobi-no-sho": { tipo: "tornadoPolvo", nivel: t.nivel, danoBase, dif, area } },
      messageMode: "public"
    });
    return { danoBase, dif, area };
  }

  /** Selamento do Polvo — Hachibi Nv 10 (H1 p. 50). Ação Completa; desfaz um Sumi Bunshin agarrando um alvo e o deixa paralisado; na Forma Bijuu, cria o máximo de clones e usa Agarrar (só em capangas). */
  async rollSelamentoPolvo() {
    const t = this._efeitoJinchuuriki("hachibi", "selamentoPolvo");
    if (!t) return null;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Selamento do Polvo — Hachibi",
      content: `<p>Com ação completa, desfaz um Sumi Bunshin que esteja agarrando um alvo, para que a tinta escorra pelo corpo do inimigo e endureça, deixando-o <strong>paralisado</strong>. Na Forma Bijuu, com ação completa, pode criar o máximo de clones possíveis, movê-los e usar Agarrar nos alvos dentro do alcance; os clones realizam testes de ataque normalmente (mesmo que sejam da aptidão Clone nível 2), porém somente em alvos capangas (H1 p. 50).</p>`,
      flags: { "shinobi-no-sho": { tipo: "selamentoPolvo", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /** Cauda Morta — Hachibi Nv 9 (H1 p. 49). Em Transformação Parcial, solta a cauda e a transforma em Clone (imóvel, 1 dia ou até sofrer qualquer dano); uso extra de Kawarimi na cena. */
  async rollCaudaMorta() {
    const t = this._efeitoJinchuuriki("hachibi", "caudaMorta");
    if (!t) return null;
    if (!this.temControleTotal()) {
      ui.notifications.warn("Cauda Morta exige o Controle Total (Hachibi Nv 8 — H1 p. 49).");
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Cauda Morta — Hachibi",
      content: `<p>Em Transformação Parcial, solta a cauda criada e a transforma em Clone, que segue as regras da aptidão, porém é imóvel e tem duração de <strong>1 dia</strong> ou até sofrer qualquer dano. Pode usar como <strong>uso extra de Kawarimi no Jutsu</strong> na cena (H1 p. 49).</p>`,
      flags: { "shinobi-no-sho": { tipo: "caudaMorta", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /**
   * Modo Kurama — Kyuubi Nv 10 (H1 p. 51–52). Ação Completa, custo
   * 10 de chakra; deve ser usado com a Presença Bijuu ativa; depois
   * que ganha acesso, não usa mais o Manto nem o Modo Bijuu. Dureza
   * de corpo +2 (total 3); Agilidade +2, mantém acelerado; imune à
   * finta super acelerada; Potência da Besta Maior +4; Sensor de
   * Emoções Negativas (contínuo no modo); Transformação Parcial
   * permitida no modo; Forma Kurama com ação parcial (regras da
   * Forma Bijuu, mantém Sensor e Transformação Parcial).
   */
  async rollModoKurama() {
    const t = this._efeitoJinchuuriki("kyuubi", "modoKurama");
    if (!t) return null;
    if (!this._modoJinchuurikiAtivo(["presenca"])) return null;
    if (!(await this.gastarChakra(10))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Modo Kurama — Kyuubi",
      content: `<p>Manto de chakra dourado (mesmas regras e benefícios do Manto Bijuu, com diferenças): <strong>dureza de corpo +2</strong> (total 3); <strong>Agilidade +2</strong>, mantém acelerado; imune à finta super acelerada (inimigo Super Acelerado ainda pode realizar finta acelerada); <strong>Potência da Besta Maior +4</strong>; <strong>Sensor de Emoções Negativas</strong> (contínuo enquanto estiver no modo; distingue assinaturas de chakra; sente ódio e intenções assassinas). Depois que ganha acesso ao Modo Kurama, não é mais capaz de usar o Manto Bijuu ou o Modo Bijuu. Pode usar Transformação Parcial enquanto mantém o modo. Com ação parcial, pode expandir o manto e criar a Forma Kurama (regras da Forma Bijuu; mantém Sensor e Transformação Parcial; demais benefícios do modo são perdidos). Custo: <strong>10 de chakra</strong> (H1 p. 51–52).</p>`,
      flags: { "shinobi-no-sho": { tipo: "modoKurama", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /**
   * Cura da Raposa — Kyuubi Nv 2 (H1 p. 50–51). Recuperação de
   * Chakra e Vitalidade dobrada (vale também para Iryou Ninjutsu,
   * não para Pílulas do Soldado); cura 1 nível de sangramento por
   * turno automaticamente (pode testar Vigor para +1); custos e
   * danos na Vitalidade pelo uso do poder reduzidos à metade — em
   * contrapartida, fica exausto no final da cena após usar o Manto
   * Bijuu ou modo superior. Deixa de existir com o Controle Total.
   * Só informação no chat — o jogador aplica na recuperação.
   */
  async rollCuraRaposa() {
    const t = this._efeitoJinchuuriki("kyuubi", "curaRaposa");
    if (!t) return null;
    const ct = this.temControleTotal();
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Cura da Raposa — Kyuubi",
      content: ct
        ? `<p>Com o <strong>Controle Total</strong>, a Cura em Frenesi deixa de existir (H1 p. 51). A recuperação dobrada e a cura de sangramento continuam valendo.</p>`
        : `<p><strong>Recuperação dobrada</strong> de Chakra e Vitalidade (vale também para Iryou Ninjutsu, não para Pílulas do Soldado). <strong>Cura de Sangramento:</strong> cura 1 nível de sangramento a cada turno automaticamente (pode testar Vigor para +1 naquele turno). <strong>Cura em Frenesi:</strong> custos e danos na Vitalidade pelo uso do poder são reduzidos à metade; em contrapartida, fica exausto no final da cena após usar o Manto Bijuu ou modo superior (cansaço cumulativo com as penalidades de falha no Teste de Domínio). Custo: nenhum — o sistema já reduz o custoVitalidade do item à metade enquanto a Cura da Raposa estiver ativa e não houver Controle Total (H1 p. 50–51).</p>`,
      flags: { "shinobi-no-sho": { tipo: "curaRaposa", nivel: t.nivel, controleTotal: ct } },
      messageMode: "public"
    });
    return { nivel: t.nivel, controleTotal: ct };
  }

  /* --- v2.1.0 — Sabaku Hijutsu (Ichibi, H1 p. 31–33) --- */

  /**
   * Areia Especial — Ichibi Nv 2 (H1 p. 31–32). Mantém areia
   * alimentada com chakra (1 compartimento por nível do poder; mais
   * de 3 compartimentos gera penalidades de mobilidade, LB p. 127).
   * Usar Sabaku com a areia especial não gasta ações para converter
   * o solo e permite usar em alto mar (1 compartimento por nível
   * usado); reutilizável. Só informação — o uso em combate é a
   * Defesa Rápida / Barreira Rápida.
   */
  async rollAreiaEspecial() {
    const t = this._efeitoJinchuuriki("ichibi", "areiaEspecial");
    if (!t) return null;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Areia Especial — Ichibi",
      content: `<p>Areia alimentada com chakra, mantida em recipiente próximo (criar requer um dia inteiro; se ficar longe por mais de 24 h, deixa de ser especial). Quantidade máxima: <strong>${t.nivel} compartimento(s)</strong> (1 por nível do poder); carregar mais de 3 compartimentos gera penalidades de mobilidade (LB p. 127). Ao usar Sabaku com a areia especial, não gasta ações para converter o solo e pode usar em alto mar (1 compartimento por nível usado); reutilizável. Uso em combate: <strong>Defesa Rápida</strong> (botão ao lado) e Barreira Rápida (H1 p. 31–32).</p>`,
      flags: { "shinobi-no-sho": { tipo: "areiaEspecial", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /**
   * Defesa Rápida — Areia Especial Nv 2 (H1 p. 31–32). Reação
   * defensiva: bloqueia ataques corporais e projéteis com 1
   * compartimento e teste de LM, sem custo de chakra (pode usar
   * junto com Defesa Total; pode usar mesmo impedido, indefeso ou
   * paralisado, desde que consciente). Não pode usar se estiver
   * fintado ou durante a Forma Bijuu (Nv 8: pode usar mesmo fintado,
   * não contra finta super acelerada, e contra Amaterasu).
   */
  async rollDefesaRapida() {
    const t = this._efeitoJinchuuriki("ichibi", "areiaEspecial");
    if (!t) return null;
    const res = await this.rollTeste(this.habilidadeEfetiva("lm"), "Defesa Rápida (Areia Especial)", null);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Defesa Rápida — Areia Especial (Ichibi)",
      content: `<p>Areia especial bloqueia o ataque com <strong>1 compartimento</strong> e teste de LM, sem custo de chakra (pode usar junto com Defesa Total; pode usar mesmo impedido, indefeso ou paralisado, desde que consciente)${t.nivel >= 8 ? "; Nv 8: pode usar mesmo fintado (não contra finta super acelerada) e contra Amaterasu do Mangekyou Sharingan" : "; não pode usar se estiver fintado ou durante a Forma Bijuu"} (H1 p. 31–32).</p>`,
      flags: { "shinobi-no-sho": { tipo: "defesaRapida", nivel: t.nivel } },
      messageMode: "public"
    });
    return res;
  }

  /** Armadura de Areia — Ichibi Nv 3 (H1 p. 32). Dureza de corpo 1 por nível par do poder (máx. 3); −5 m no deslocamento e −3 de precisão em Esquiva, Agilidade, Acrobacia e Furtividade. */
  async rollArmaduraAreia() {
    const t = this._efeitoJinchuuriki("ichibi", "armaduraAreia");
    if (!t) return null;
    const dureza = durezaArmaduraAreia(t.nivel);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Armadura de Areia — Ichibi",
      content: `<p>Segunda pele de areia: dureza de corpo <strong>${dureza}</strong> (1 por nível par do poder, máximo 3). Se sofrer ataque que ignore a dureza (parte ou toda) ou Acerto Crítico, a armadura se quebra; para consertar, reutilizar o efeito. Enquanto com a armadura: <strong>−5 m</strong> no deslocamento e <strong>−3 de precisão</strong> em Esquiva, Agilidade, Acrobacia e Furtividade (deslocamento não pode ser reduzido a menos de 1 m) (H1 p. 32).</p>`,
      flags: { "shinobi-no-sho": { tipo: "armaduraAreia", nivel: t.nivel, dureza } },
      messageMode: "public"
    });
    return { dureza };
  }

  /** Terceiro Olho — Ichibi Nv 3 (H1 p. 32). Cria olho artificial de areia flutuante (alcance comum do poder; Duração: Concentração); conecta a visão fechando um dos próprios olhos. Notar/encontrar: Prontidão ou Procurar contra Dif comum do poder. */
  async rollTerceiroOlho() {
    const t = this._efeitoJinchuuriki("ichibi", "terceiroOlho");
    if (!t) return null;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Terceiro Olho — Ichibi",
      content: `<p>Cria olho artificial de areia flutuante (alcance comum do poder; Duração: Concentração). Conecta a visão fechando um dos próprios olhos; permite observar/espionar em qualquer ponto do alcance. Pode ser criado/recriado em qualquer ponto do alcance; pode tentar escondê-lo com ação de movimento, sem testes. Notar/encontrar: teste de Prontidão ou Procurar contra Dif comum do poder (regras de Furtividade) (H1 p. 32).</p>`,
      flags: { "shinobi-no-sho": { tipo: "terceiroOlho", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /** Prisão de Areia + Funeral de Areia — Ichibi Nv 5 (H1 p. 32–33). Segue as regras da Prisão de Água (Suiton); Funeral com metade do dano comum do poder (dano comum a partir do Nv 9, quando a prisão fica sufocante). */
  async rollPrisaoAreia() {
    const t = this._efeitoJinchuuriki("ichibi", "prisaoAreia");
    if (!t) return null;
    const danoComum = this.danoBaseNinpou(t.nivel);
    const danoFuneral = t.nivel >= 9 ? danoComum : Math.floor(danoComum / 2);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Prisão de Areia — Ichibi",
      content: `<p>Prisão de areia à distância (um único alvo por vez; segue as regras da Prisão de Água, Suiton). A partir do turno seguinte, pode pagar novamente o custo de chakra para mantê-la sustentada naquela rodada e utilizar o <strong>Funeral de Areia</strong>: golpe de misericórdia à distância, com <strong>${danoFuneral} de dano</strong> (${t.nivel >= 9 ? "dano comum do poder — Nv 9, prisão sufocante (sufocamento, testes Dif padrão −2)" : "metade do dano comum do poder"}), sem custo de chakra; dureza da Prisão desconsiderada (H1 p. 32–33).</p>`,
      flags: { "shinobi-no-sho": { tipo: "prisaoAreia", nivel: t.nivel, danoFuneral } },
      messageMode: "public"
    });
    return { danoFuneral };
  }

  /** Areia Suspensa — Ichibi Nv 5 (H1 p. 33). Nuvem de Transporte (ação de movimento, custo 2): Voo com nível igual ao Espírito; deslocamento da nuvem 10 m + 1 m/nível. Atacar de Cima: finta com Destreza. Barreira Suspensa sem custo adicional. */
  async rollAreiaSuspensa() {
    const t = this._efeitoJinchuuriki("ichibi", "areiaSuspensa");
    if (!t) return null;
    if (!(await this.gastarChakra(2))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const desloc = 10 + t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Areia Suspensa — Ichibi",
      content: `<p>Nuvem de areia sob os pés (ou de aliado no alcance comum): a criatura sobre a nuvem recebe temporariamente <strong>Voo, nível igual ao Espírito</strong>; deslocamento da nuvem <strong>${desloc} m</strong> (10 m + 1 m por nível). <strong>Atacar de Cima:</strong> mover areia para a região acima do alvo antes de atacar é manobra de finta, usa Destreza no teste no lugar de Agilidade. <strong>Barreira Suspensa:</strong> ao usar Barreira, pode criar paredes flutuantes no ar, sem custos adicionais. Luta sobre a nuvem: regras de Combate Aéreo (LB p. 270); não cai se ficar impedido, cai se a nuvem for destruída. Custo: <strong>2 de chakra</strong> (H1 p. 33).</p>`,
      flags: { "shinobi-no-sho": { tipo: "areiaSuspensa", nivel: t.nivel, deslocamento: desloc } },
      messageMode: "public"
    });
    return { deslocamento: desloc };
  }

  /** Pirâmide — Ichibi Nv 9 (H1 p. 33). Reforça a Prisão: dureza 3× nível usado; sufocante (Dif padrão −2); sem Funeral; com Fuuinjutsu 8 ou na Forma Bijuu, selamentos impedem que seja quebrada/desfeita por dentro. */
  async rollPiramide() {
    const t = this._efeitoJinchuuriki("ichibi", "piramide");
    if (!t) return null;
    const dureza = 3 * t.nivel;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Pirâmide — Ichibi",
      content: `<p>Reforça a Prisão de Areia até virar pirâmide de areia com 1 categoria de tamanho acima da vítima. Dureza <strong>${dureza}</strong> (3× nível usado do poder, bônus de elemento incluso); torna-se sufocante (sufocamento, testes Dif padrão −2). Não é possível usar Funeral de Areia com este efeito. Com Fuuinjutsu 8 ou na Forma Bijuu do Shukaku, pode adicionar selamentos nas paredes, impedindo que seja quebrada ou desfeita por dentro (H1 p. 33).</p>`,
      flags: { "shinobi-no-sho": { tipo: "piramide", nivel: t.nivel, dureza } },
      messageMode: "public"
    });
    return { dureza };
  }

  /** Kagenade (Arrancada das Sombras) — Sanbi Nv 5 (H1 p. 38). Forma Bijuu; mesmas regras do Nikudan Hari Sensha (LB p. 152) — regras não transcritas na análise; o mestre aplica. */
  async rollKagenade() {
    const t = this._efeitoJinchuuriki("sanbi", "kagenade");
    if (!t) return null;
    if (!this._modoJinchuurikiAtivo(["forma"])) return null;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Kagenade (Arrancada das Sombras) — Sanbi",
      content: `<p>Na Forma Bijuu, enrola-se e avança como gigantesca bola de espinhos. Mesmas regras do <strong>Nikudan Hari Sensha</strong>, clã Akimichi (LB p. 152) — as regras não estão transcritas na análise; o mestre aplica (TODO — conferir LB p. 152).</p>`,
      flags: { "shinobi-no-sho": { tipo: "kagenade", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /** Tinta do Polvo — Hachibi Nv 2 (H1 p. 48–49). Névoa de Tinta como o efeito Névoa Nv 2 (Suiton); Sumi Bunshin com a aptidão Clone (que ainda precisa ser comprada), como um Mizu Bunshin. */
  async rollTintaPolvo() {
    const t = this._efeitoJinchuuriki("hachibi", "tintaPolvo");
    if (!t) return null;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Tinta do Polvo — Hachibi",
      content: `<p>Produz tinta extremamente escura a partir do chakra bijuu. <strong>Névoa de Tinta:</strong> funciona como o efeito Névoa Nv 2 (Suiton), usando o nível do poder Jinchuuriki nos cálculos de dureza da névoa. <strong>Sumi Bunshin:</strong> pode usar a tinta para criar cópias de si com a aptidão Clone (que ainda precisa ser comprada); o clone de tinta segue as regras de um Mizu Bunshin (H1 p. 48–49).</p>`,
      flags: { "shinobi-no-sho": { tipo: "tintaPolvo", nivel: t.nivel } },
      messageMode: "public"
    });
    return { nivel: t.nivel };
  }

  /* --- v1.4.0 — Manobras Avaliar/Auxiliar + Criar Arma/Kousen (GAS p. 86; GAS p. 23–30, 32–33, 57–58; LB p. 37, 95–96, 132, 267–268) --- */

  /** Tem a aptidão `id`? Atalho p/ as manobras (casa por aptidaoId ou nome). */
  _temAptidaoManobra(id) { return this.temAptidao(id); }

  /** Flags das aptidões ligadas às manobras desta versão. */
  bonusManobras() {
    return {
      avaliadorPerigo: this._temAptidaoManobra("avaliadorPerigo"),
      auxiliadorEspecialista: this._temAptidaoManobra("auxiliadorEspecialista"),
      disparosSujos: this._temAptidaoManobra("disparosSujos"),
      fuumaShurikenCriadas: this._temAptidaoManobra("fuumaShurikenCriadas"),
      fuumaShurikenKousen: this._temAptidaoManobra("fuumaShurikenKousen")
    };
  }

  /** Tem a manobra `id`? Avaliar/Auxiliar/Prestar Ajuda são de todos; Desarme à Distância e Flechada no Joelho vêm com Disparos Sujos (GAS p. 13–15) ou com o talento avulso; Amarrar/Puxar Projétil exigem Kousen na ficha; Criar Arma é efeito de jutsu. */
  temManobra(id) {
    if (id === "avaliar" || id === "auxiliarAliado" || id === "prestarAjuda") return true;
    if (id === "desarmeDistancia" || id === "flechadaJoelho") {
      return this.bonusManobras().disparosSujos
        || this.aptidoes().some((i) => idAptidaoItem(i)
          ? idAptidaoItem(i) === id : manobraPorNome(i.name)?.id === id); // v3.46.0: id manda
    }
    if (id === "amarrar" || id === "puxarProjetil") return this.temKousen();
    return false;
  }

  /** Tem Kousen no inventário (GAS p. 59)? */
  temKousen() {
    return this.ferramentas().some((i) => (i.system?.ferramentaId ?? "") === "kousen");
  }

  /** Tem Fuuma Shuriken no inventário? Arma do catálogo (LB p. 131–132)
   * guarda armaId estável — renomeada continua reconhecida; item
   * manual/legado segue pelo nome. */
  temFuumaShuriken() {
    const ids = ["fuumaGigante", "fuumaLaminaReta", "fuumaKageFusha"];
    return [...(this.items ?? [])].some((i) => i.type === "equipamento"
      && (ids.includes(i.system?.armaId)
        || ids.some((id) => i.system?.snsId === `sns.arma.${id}`)
        || (semIdEquipamento(i) && (i.name ?? "").toLowerCase().includes("fuuma shuriken"))); // v3.51.0: id manda, nome só legado sem id
  }

  /**
   * Manobra Avaliar (GAS p. 86): teste de Percepção ou Inteligência
   * Dif 18. Sucesso: quando o turno do alvo terminar, o mestre informa
   * o nível de poder do alvo. Com Avaliador do Perigo (GAS p. 23–30):
   * ação de movimento e +2 de precisão; se usada como ação padrão,
   * a informação vem imediatamente. O HUD marca a avaliação ativa
   * até o fim da rodada (a regra do dano/distração é verificada pelo
   * mestre — ver rollConcentracaoAvaliar).
   * @param {"per"|"int"} atributoId Atributo usado no teste.
   * @param {{comoPadrao?:boolean}} opts comoPadrao: usar como ação
   *   padrão (só com Avaliador do Perigo) para receber a informação já.
   */
  async rollAvaliar(atributoId = "per", { comoPadrao = false } = {}) {
    const b = this.bonusManobras();
    const id = atributoId === "int" ? "int" : "per";
    const bonus = b.avaliadorPerigo ? 2 : 0;
    const precisao = this.precisaoAtributo(id) + bonus;
    const acao = acaoAvaliar(b.avaliadorPerigo);
    const imediato = comoPadrao && b.avaliadorPerigo;
    const label = `Avaliar (${ATRIBUTOS.find((a) => a.id === id)?.nome ?? id})${b.avaliadorPerigo ? " — Avaliador do Perigo (+2)" : ""}`;
    const resultado = await this.rollTeste(precisao, label, 18);
    if (resultado?.sucesso) {
      const alvo = this._alvoMirado();
      const nomeAlvo = alvo?.name ? ` de ${alvo.name}` : "";
      ui.notifications.info(imediato
        ? `Avaliar: sucesso — o mestre informa o nível de poder do alvo${nomeAlvo} agora (Avaliador do Perigo, ação padrão).`
        : `Avaliar: sucesso — quando o turno do alvo${nomeAlvo} terminar, o mestre informa o nível de poder dele (GAS p. 86).`);
    }
    return { ...resultado, acao, imediato };
  }

  /**
   * Teste de Concentração para não perder a avaliação (GAS p. 86):
   * se o avaliador sofrer dano ou condição que distraia antes do alvo
   * agir. v2.41.0 bloco 3 — Perito em Concentração comprado já entra
   * na precisão efetiva (LB p. 76); o Avaliador do Perigo concede os
   * benefícios de Perito em Concentração contra distração (GAS
   * p. 23–30), então sem o Perito comprado soma +2 aqui — e com ele,
   * não soma duas vezes (benefício gratuito não acumula, LB p. 57).
   * Perícia Inata: refazer o teste uma vez, sem falha crítica — a
   * re-rolagem dela ainda é manual (TODO; o aviso lembra). A Dif não
   * consta no livro — o mestre decide.
   * @param {number|null} dificuldade Dif do teste (null = mestre decide).
   */
  async rollConcentracaoAvaliar(dificuldade = null) {
    const avaliador = this.bonusManobras().avaliadorPerigo;
    const precisao = this.periciaEfetiva("concentracao") + (avaliador && !this.bonusPerito("concentracao") ? 2 : 0);
    const temInata = this.aptidoes().some((i) => {
      const e = escolhaAptidaoGenerica(i);
      return e?.aptidaoId === "periciaInata" && e.escolhaId === "concentracao";
    });
    const label = "Concentração (Avaliar)";
    const resultado = await this.rollTeste(precisao, label, dificuldade);
    // v3.15.0 — re-rolagem no card (Avaliador concede o benefício).
    await this._oferecerPericiaInata("concentracao", precisao, label,
      dificuldade, resultado, { concedida: !!avaliador });
    return resultado;
  }

  /**
   * Manobra Auxiliar Aliado / Ajudar Aliado (GAS p. 86–87; LB p. 267):
   * teste de LM ou Esquiva (2d8 + Esquiva — não a Reação de Esquiva).
   * A Dif não consta no livro — o mestre compara/decide (sem alvo ou
   * sem Dif, a rolagem é feita sem Dif). Com Auxiliador Especialista
   * (GAS p. 23–30): ação de movimento. Vale como Esquiva para a
   * Esquiva de Risco (GAS p. 23–30).
   * @param {"lm"|"esq"} teste Habilidade usada no teste.
   * @param {{dificuldade?:number|null}} opts dificuldade do teste.
   */
  async rollAuxiliarAliado(teste = "lm", { dificuldade = null } = {}) {
    const b = this.bonusManobras();
    const id = teste === "esq" ? "esq" : "lm";
    // Habilidade EFETIVA: Reflexos (+1 ESQ) e Intuição (+1 LM) entram.
    const precisao = this.habilidadeEfetiva(id);
    const acao = acaoAuxiliarAliado(b.auxiliadorEspecialista);
    const label = `Auxiliar Aliado (${id === "lm" ? "LM" : "Esquiva"})${b.auxiliadorEspecialista ? " — Auxiliador Especialista" : ""}`;
    const resultado = await this.rollTeste(precisao, label, dificuldade);
    const aliado = this._alvoMirado();
    if (resultado?.sucesso && aliado) {
      ui.notifications.info(`Auxiliar Aliado: ${aliado.name} recebe a ajuda (GAS p. 86–87).`);
    }
    return { ...resultado, acao };
  }

  /**
   * Prestar Ajuda (LB p. 37): o ajudante faz o mesmo teste do líder
   * contra a mesma Dif −2 (−5 com Auxiliador Especialista). Sucesso:
   * +1 no resultado do líder, +1 adicional a cada 4 pontos acima da
   * Dif do ajudante. O líder soma o bônus no seu próprio teste.
   * @param {"pericia"|"atributo"|"habilidade"} tipo Tipo do teste ajudado.
   * @param {string} id Id da perícia/atributo/habilidade.
   * @param {number} dificuldade Dif do teste do líder.
   * @returns {Promise<{bonus:number, total:number, dados:number, sucesso:boolean}|null>}
   */
  async rollPrestarAjuda(tipo, id, dificuldade) {
    if (typeof dificuldade !== "number" || Number.isNaN(dificuldade)) {
      ui.notifications.warn("Prestar Ajuda: informe a Dif do teste do líder (LB p. 37).");
      return null;
    }
    const b = this.bonusManobras();
    const difAjudante = difPrestarAjuda(dificuldade, b.auxiliadorEspecialista);
    let precisao = 0;
    let label = "";
    if (tipo === "pericia") {
      // Precisão de teste: nível + Perito +2 se comprado (LB p. 76).
      precisao = this.periciaEfetiva(id);
      label = `Prestar Ajuda (${PERICIAS.find((p) => p.id === id)?.nome ?? id})`;
    } else if (tipo === "atributo") {
      precisao = this.precisaoAtributo(id);
      label = `Prestar Ajuda (${ATRIBUTOS.find((a) => a.id === id)?.nome ?? id})`;
    } else {
      precisao = this.habilidade(id);
      label = `Prestar Ajuda (${id.toUpperCase()})`;
    }
    if (b.auxiliadorEspecialista) label += " — Auxiliador Especialista (Dif −5)";
    const resultado = await this.rollTeste(precisao, label, difAjudante);
    if (!resultado) return null;
    const total = resultado.roll?.total ?? 0;
    const bonus = bonusPrestarAjuda(total, resultado.dados, difAjudante);
    if (bonus > 0) {
      ui.notifications.info(`Prestar Ajuda: +${bonus} no resultado do líder (LB p. 37).`);
    } else {
      ui.notifications.warn("Prestar Ajuda: a ajuda não deu certo — nenhum bônus ao líder.");
    }
    return { bonus, total, dados: resultado.dados, sucesso: bonus > 0 };
  }

  /** Dano base de um ataque à distância com arma da ficha: (Des÷2) + dano de arma (LB p. 257; armas de fogo usam danoBaseDistanciaArmaFogo, como no disparo). */
  _danoBaseArmaDistancia(item) {
    if (!item) return 0;
    if (this.detalheArmaFogo(item)) return this.danoBaseDistanciaArmaFogo(item);
    // v2.43.0 — Atirador (LB p. 58–60; GAS revisão): +2 arco / +3
    // arremesso simples, conforme a escolha gravada na aptidão.
    const tab = armaTabelaDoItem(item);
    const bonus = bonusAtirador(this._categoriasAptidao("atirador"), {
      nome: item.name, categoria: tab?.categoria ?? item.system?.categoria ?? "",
      classe: tab?.classe ?? item.system?.classe ?? ""
    });
    return this.danoBaseDistancia((item.system?.danoArma ?? 0) + bonus);
  }

  /** Alvo mirado (primeiro token) — ou null. */
  _alvoMirado() {
    const alvoToken = [...(game.user?.targets ?? [])][0];
    return alvoToken?.actor ?? null;
  }

  /**
   * v2.32.0 — Alvo mirado que pode entrar no fluxo ataque-vs-defesa
   * (ator do sistema, com validarDefesa/difDefesaContra — mesmo
   * critério do `usar()` da v2.31.0). Sem alvo, ou alvo de outro
   * sistema: null e a rolagem direta continua.
   */
  _defensorFluxoMirado() {
    const defensor = this._alvoMirado();
    return (defensor && typeof defensor.validarDefesa === "function" && typeof defensor.difDefesaContra === "function") ? defensor : null;
  }

  /**
   * v2.34.0 — Todos os alvos marcados com T que podem entrar no
   * fluxo (atores do sistema), sem repetir o mesmo ator (dois
   * tokens do mesmo ator contam uma vez). Alvos de outro sistema
   * ficam de fora — defendem na mão, como antes.
   */
  _alvosMiradosFluxo() {
    const vistos = new Set();
    const alvos = [];
    for (const token of (game.user?.targets ?? [])) {
      const ator = token?.actor ?? null;
      if (!ator || vistos.has(ator.id)) continue;
      if (typeof ator.validarDefesa !== "function" || typeof ator.difDefesaContra !== "function") continue;
      vistos.add(ator.id);
      alvos.push(ator);
    }
    return alvos;
  }

  /** Dif do ataque à distância contra o alvo mirado: 9 + ESQ (LB p. 249). Sem alvo, null.
   * v2.14.0 — mesma conta de _difAlvoMirado(): uma só fonte para a Dif do alvo mirado. */
  _difContraAlvo(tipo = "cc") { return this._difAlvoMirado(tipo); }

  /**
   * Desarme à Distância (GAS p. 32): ataque de CD contra Dif 9 + ESQ
   * do alvo. Sem dano por padrão; com Disparos Sujos, o dano do
   * disparo em grau 1; no Nível 2, dano normal com −1 no grau
   * (mínimo 1). Acerto: o item cai a 3 m + 1 m por 4 de diferença
   * (LB p. 268). Pré-requisitos CD 11 e Int 3: só aviso, nunca
   * bloqueio.
   */
  async rollDesarmeDistancia(item) {
    const b = this.bonusManobras();
    const cd = this.habilidade("cd");
    if (cd < 11 || this.atributo("int") < 3) {
      ui.notifications.warn(`Desarme à Distância: pré-requisitos CD 11 e Inteligência 3 (GAS p. 32) — CD ${cd}, Int ${this.atributo("int")}. O mestre decide; a manobra rola mesmo assim.`);
    }
    const difAlvo = this._difContraAlvo();
    const nivel2 = cd >= 17 && this.atributo("int") >= 7;
    const danoBase = this._danoBaseArmaDistancia(item);
    const resultado = await this.rollAtaque("cd", { difAlvo, danoBase, label: "Desarme à Distância", poder: "Desarme à Distância" });
    if (!resultado || !resultado.sucesso) return resultado;
    const diferenca = difAlvo === null ? 0 : Math.max(0, (resultado.roll?.total ?? 0) - difAlvo);
    const distancia = distanciaDesarme(diferenca);
    const danoFinal = danoManobraDistancia(danoBase, resultado.grau ?? 1, { nivel2, disparosSujos: b.disparosSujos });
    const critico = (resultado.dados ?? 0) >= 15;
    // A mensagem do rollAtaque mostra o dano potencial do ataque
    // (base × grau); o dano DA MANOBRA é este — 0 por padrão
    // (GAS p. 32), salvo Disparos Sujos (grau 1) e Nível 2 (−1 no grau).
    let extra = `O item desarmado cai a ${distancia} m do portador (LB p. 268). Dano da manobra: ${danoFinal > 0 ? danoFinal : "0 (a manobra não causa dano — GAS p. 32)"}.`;
    if (critico && nivel2) extra += ` Acerto crítico: a arma é arremessada para longe do portador, na direção oposta do ataque, por ${Math.floor(this.atributo("des") / 2)} m (½ da Destreza — GAS p. 32).`;
    await ChatMessage.create({ content: `<p><strong>Desarme à Distância</strong> — ${extra}</p>`, speaker: ChatMessage.getSpeaker({ actor: this }) });
    return { ...resultado, distancia, danoFinal, nivel2 };
  }

  /**
   * Flechada no Joelho (GAS p. 33): ataque de CD contra Dif 9 + ESQ
   * do alvo. Sem dano por padrão; com Disparos Sujos, o dano do
   * disparo em grau 1; no Nível 2, dano normal com −1 no grau
   * (mínimo 1). Acerto: o alvo fica Caído (o jogador/mestre marca a
   * condição). Pré-requisitos CD 11 e Int 3: só aviso, nunca bloqueio.
   */
  async rollFlechadaJoelho(item) {
    const b = this.bonusManobras();
    const cd = this.habilidade("cd");
    if (cd < 11 || this.atributo("int") < 3) {
      ui.notifications.warn(`Flechada no Joelho: pré-requisitos CD 11 e Inteligência 3 (GAS p. 33) — CD ${cd}, Int ${this.atributo("int")}. O mestre decide; a manobra rola mesmo assim.`);
    }
    const difAlvo = this._difContraAlvo();
    const nivel2 = cd >= 17 && this.atributo("int") >= 7;
    const danoBase = this._danoBaseArmaDistancia(item);
    const resultado = await this.rollAtaque("cd", { difAlvo, danoBase, label: "Flechada no Joelho", poder: "Flechada no Joelho" });
    if (!resultado || !resultado.sucesso) return resultado;
    const danoFinal = danoManobraDistancia(danoBase, resultado.grau ?? 1, { nivel2, disparosSujos: b.disparosSujos });
    // A mensagem do rollAtaque mostra o dano potencial do ataque
    // (base × grau); o dano DA MANOBRA é este — 0 por padrão
    // (GAS p. 33), salvo Disparos Sujos (grau 1) e Nível 2 (−1 no grau).
    let extra = `O alvo fica Caído (marque a condição no HUD — GAS p. 33). Dano da manobra: ${danoFinal > 0 ? danoFinal : "0 (a manobra não causa dano — GAS p. 33)"}.`;
    await ChatMessage.create({ content: `<p><strong>Flechada no Joelho</strong> — ${extra}</p>`, speaker: ChatMessage.getSpeaker({ actor: this }) });
    return { ...resultado, danoFinal, nivel2 };
  }

  /**
   * Amarrar (Kousen, LB p. 132): arremessa 6 projéteis amarrados com
   * kousen (3 em cada mão) e os puxa para que se enrolem no corpo do
   * alvo — que fica Impedido (a condição desprevenido/indefeso é
   * mantida). Só contra alvo desprevenido ou indefeso; também contra
   * alvos fintados, se tiver Des 12. Não há teste na manobra: o alvo
   * não pode se defender. Manter o alvo preso requer concentração e
   * só é possível contra um único alvo. Com Fuuma Shuriken Kousen:
   * uma única Fuuma Shuriken. O jogador retira os projéteis do
   * inventário à mão (a manobra não consome itens sozinha).
   * @param {{usarFuuma?:boolean}} opts
   */
  async rollAmarrar({ usarFuuma = false } = {}) {
    const b = this.bonusManobras();
    if (!this.temKousen()) {
      ui.notifications.warn("Amarrar: precisa de Kousen no inventário (LB p. 132).");
      return null;
    }
    if (usarFuuma && !b.fuumaShurikenKousen) {
      ui.notifications.warn("Amarrar com Fuuma Shuriken exige a aptidão Fuuma Shuriken Kousen (GAS p. 23–30) — usando com 6 projéteis comuns.");
      usarFuuma = false;
    }
    if (usarFuuma && !this.temFuumaShuriken()) {
      ui.notifications.warn("Amarrar com Fuuma Shuriken: nenhuma Fuuma Shuriken no inventário — usando com 6 projéteis comuns.");
      usarFuuma = false;
    }
    const alvo = this._alvoMirado();
    if (alvo) {
      const valido = alvo._condicaoAtiva?.("desprevenido") || alvo._condicaoAtiva?.("indefeso")
        || (alvo._condicaoAtiva?.("fintado") && this.atributo("des") >= 12);
      if (!valido) {
        ui.notifications.warn("Amarrar: o alvo não está desprevenido, indefeso ou fintado (com Des 12) — confirme com o mestre; a manobra foi registrada mesmo assim (LB p. 132).");
      }
    } else {
      ui.notifications.warn("Amarrar: nenhum alvo mirado — mire no alvo antes de usar (a manobra foi registrada mesmo assim).");
    }
    const proj = usarFuuma ? "1 Fuuma Shuriken" : "6 projéteis (3 em cada mão)";
    await ChatMessage.create({
      content: `<p><strong>Amarrar (Kousen)</strong> — ${proj} se enrolam no corpo do alvo, que fica Impedido (a condição desprevenido/indefeso é mantida). Manter o alvo preso requer concentração e só é possível contra um único alvo. Escapar das amarras é uma ação padrão sem testes; ou ação de movimento + teste de Força ou Escapar Dif 17 (LB p. 132).</p>`,
      speaker: ChatMessage.getSpeaker({ actor: this })
    });
    return { sucesso: true, usarFuuma };
  }

  /**
   * Puxar Projétil (Kousen, LB p. 132): ao arremessar uma kunai ou
   * shuriken com kousen amarrado, caso erre o ataque, pode puxar o
   * projétil de volta para si (para apanhar a arma) ou puxá-lo na
   * direção do inimigo, para atacá-lo novamente na mesma ação. O
   * segundo ataque recebe −2 de precisão (CD contra Dif 9 + ESQ).
   * @param {number} danoArma Dano de arma do projétil (Tabela de Armas,
   *   LB p. 137 — a tabela não está na base; o jogador informa).
   */
  async rollPuxarProjetil(danoArma = 0) {
    const difAlvo = this._difContraAlvo();
    const resultado = await this.rollAtaque("cd", { difAlvo, danoBase: this.danoBaseDistancia(danoArma), label: "Puxar Projétil (Kousen)", poder: "Puxar Projétil", bonusPrecisao: -2 });
    return resultado;
  }

  /* =========================================================================
   * v2.6.0 — Manobras de combate restantes (LB p. 261–268; GAS p. 86).
   * -------------------------------------------------------------------------
   * Postura (Lutar na Defensiva / Defesa Total) vive em system.postura
   * (actor.mjs): o bônus de Esquiva entra no ESQ derivado; a penalidade
   * de ataque corporal entra em rollAtaque e o +3 de LM em rollDefesa.
   * O −2 das manobras especiais vale de verdade aqui (ajusteManobraEspecial
   * — Lutador, Guerreiro, Espadachim e arma que permite a manobra).
   * ========================================================================= */

  /** Postura atual ("nenhuma" | "defensiva" | "defesaTotal", LB p. 265). */
  postura() { return this.system?.postura ?? "nenhuma"; }

  /**
   * Define a postura de combate (LB p. 265): "defensiva" (Lutar na
   * Defensiva: −3 no ataque corporal, +2 Esquiva) ou "defesaTotal"
   * (Defesa Total: +3 Esquiva e +3 Antecipar/LM). "nenhuma" encerra a
   * postura. A postura dura até o início do próximo turno do jogador
   * — o jogador a encerra no HUD (o sistema não sabe quando o turno
   * termina sem o combate do Foundry).
   */
  async definirPostura(postura) {
    const valida = ["nenhuma", "defensiva", "defesaTotal"].includes(postura) ? postura : "nenhuma";
    await this.update({ "system.postura": valida });
    const nomes = { nenhuma: "Postura encerrada", defensiva: "Lutar na Defensiva", defesaTotal: "Defesa Total" };
    const efeitos = {
      nenhuma: "Sem bônus de Esquiva e sem penalidade no ataque.",
      defensiva: "−3 de precisão no ataque corporal (−2 com Combate Defensivo) e +2 de Esquiva até o próximo turno (LB p. 265).",
      defesaTotal: "+3 de Esquiva e +3 de Antecipar (LM) até o início do próximo turno. Só técnicas de alcance Pessoal; sem se mover, exceto Passo Seguro (LB p. 265)."
    };
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: nomes[valida],
      content: `<p>${efeitos[valida]}</p>`,
      messageMode: "public"
    });
    return valida;
  }

  /** Prontidão do alvo mirado (para a Finta) — null sem alvo ou sem a perícia. */
  _prontidaoAlvo() {
    const alvo = this._alvoMirado();
    if (!alvo || typeof alvo.pericia !== "function") return null;
    return typeof alvo.periciaEfetiva === "function" ? alvo.periciaEfetiva("prontidao") : alvo.pericia("prontidao");
  }

  /** O alvo mirado está desprevenido ou indefeso (status da ficha)? null sem alvo. */
  _alvoDesprevenidoOuIndefeso() {
    const alvo = this._alvoMirado();
    if (!alvo) return null;
    return !!(alvo._condicaoAtiva?.("desprevenido") || alvo._condicaoAtiva?.("indefeso"));
  }

  /**
   * Ataque Oportuno (LB p. 261): ação livre, 1 por rodada, ataque
   * corporal que interrompe a fuga do inimigo. Sem manobras especiais
   * e sem aptidões de manobra. A defesa do alvo só pode ser Esquiva,
   * Antecipar ou Bloqueio (o mestre decide a defesa).
   */
  async rollAtaqueOportuno(danoArma = 0) {
    const alvo = this._alvoMirado();
    const difAlvo = alvo && typeof alvo.difDefesaContra === "function"
      ? alvo.difDefesaContra(this, "cc", { oportuno: true })
      : this._difContraAlvo();
    return this.rollAtaque("cc", {
      difAlvo,
      danoBase: this.danoBaseCorporal(danoArma),
      ...this._dadosArmaAtaque("cc"),
      label: "Ataque Oportuno",
      nota: `Ataque oportuno (LB p. 261): ${this.bonusAptidoes().ataquesOportunos} por rodada${this.temAptidao("oportunista") ? " (Oportunista: extras contra inimigos diferentes; vale mesmo desprevenido — LB p. 58–60)" : ""}, ação livre. Defesa do alvo: só Esquiva, Antecipar ou Bloqueio; aliados não podem intervir.`
    });
  }

  /**
   * Ataque Furtivo (LB p. 261): ataque comum contra alvo desprevenido
   * (após Furtividade bem-sucedida). O alvo desprevenido tem defesa
   * debilitada −3 e perde qualquer bônus de Esquiva (LB p. 259): a Dif
   * é 9 + ESQ do alvo − 3 (o ESQ usado é o derivado, sem Reflexos —
   * o mesmo critério de _difContraAlvo).
   */
  async rollAtaqueFurtivo({ tipo = "cc", danoArma = 0 } = {}) {
    const hab = tipo === "cd" ? "cd" : "cc";
    const estado = this._alvoDesprevenidoOuIndefeso();
    if (estado === false) {
      ui.notifications.warn("Ataque Furtivo: o alvo mirado não está marcado como Desprevenido ou Indefeso — o ataque precisa de um teste de Furtividade bem-sucedido (LB p. 261); confirme com o mestre.");
    } else if (estado === null) {
      ui.notifications.warn("Ataque Furtivo: nenhum alvo mirado — mire no alvo antes de usar.");
    }
    const difBase = this._difContraAlvo();
    const difAlvo = difBase === null ? null : difBase - (estado ? 3 : 0);
    const danoBase = hab === "cd" ? this.danoBaseDistancia(danoArma) : this.danoBaseCorporal(danoArma);
    return this.rollAtaque(hab, {
      difAlvo,
      danoBase,
      ...this._dadosArmaAtaque(hab),
      label: "Ataque Furtivo",
      nota: "Ataque Furtivo (LB p. 261): alvo desprevenido (defesa debilitada −3, sem bônus de Esquiva). No fim do turno, o inimigo testa Prontidão contra a Furtividade do atacante (reação) para tentar encontrar sua posição."
    });
  }

  /**
   * Atrasar Iniciativa (LB p. 262): ação livre; reduz a iniciativa
   * para qualquer valor até o mínimo de −10 − nível da iniciativa.
   * A iniciativa reduzida vale para o resto do combate.
   */
  async rollAtrasarIniciativa(novaIniciativa) {
    const iniciativa = this.system?.derivados?.iniciativaBonus ?? 0;
    const minimo = limiteAtrasarIniciativa(iniciativa);
    if (typeof novaIniciativa !== "number" || Number.isNaN(novaIniciativa)) {
      ui.notifications.warn("Atrasar Iniciativa: informe o novo valor da iniciativa (LB p. 262).");
      return null;
    }
    if (novaIniciativa < minimo) {
      ui.notifications.warn(`Atrasar Iniciativa: o mínimo é ${minimo} (−10 − iniciativa ${iniciativa}, LB p. 262).`);
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Atrasar Iniciativa",
      content: `<p>Iniciativa reduzida para <strong>${novaIniciativa}</strong> (mínimo ${minimo}). A iniciativa reduzida vale para o resto do combate, ou até nova redução (LB p. 262).</p>`,
      messageMode: "public"
    });
    return { novaIniciativa, minimo };
  }

  /**
   * Deslocamento (LB p. 262): ação de movimento, até 10 m + Agi ÷ 2
   * (arredondado para cima). Nadar e escalar: ¼; rastejar: ½. Máximo
   * de 1 deslocamento por rodada.
   */
  async rollDeslocamento({ terreno = "normal" } = {}) {
    const base = this.system?.derivados?.deslocamento ?? 10 + Math.ceil((this.atributo("agi") ?? 0) / 2);
    const fator = terreno === "nadar" || terreno === "escalar" ? 0.25 : terreno === "rastejar" ? 0.5 : 1;
    const distancia = Math.floor(base * fator);
    const nomeTerreno = { normal: "terreno normal", nadar: "nadando", escalar: "escalando", rastejar: "rastejando" }[terreno] ?? "terreno normal";
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Deslocamento",
      content: `<p>Deslocamento ${nomeTerreno}: até <strong>${distancia} m</strong> por ação de movimento (base ${base} m${fator < 1 ? ` × ${fator}` : ""}). Máximo de 1 deslocamento por rodada; se já se deslocou, não pode dar Passo Seguro no mesmo turno (LB p. 262).</p>`,
      messageMode: "public"
    });
    return { distancia, base };
  }

  /**
   * Disparar (LB p. 262; GAS p. 86 revisão *): ação padrão, ataque à
   * distância com arma de longo alcance (arco, besta) — teste de CD
   * contra Dif 9 + ESQ do alvo. −3 quando há inimigo em combate
   * próximo (1 m). Revisão do Guia: −2 por incremento de 50% do
   * alcance além do padrão. Armas de fogo usam o disparo de Armas de
   * Fogo (v1.2.0) — este botão é para arco/besta.
   */
  async rollDisparar(item, { inimigoProximo = false, incrementosAlcance = 0 } = {}) {
    if (!item) {
      ui.notifications.warn("Disparar: escolha a arma de longo alcance (arco, besta) no HUD (LB p. 262).");
      return null;
    }
    if (typeof this.detalheArmaFogo === "function" && this.detalheArmaFogo(item)) {
      ui.notifications.warn("Disparar: arma de fogo — use o disparo da parte Armas de Fogo (v1.2.0), com recarga e Falha de Pólvora (GAS p. 56–58).");
      return null;
    }
    const penalidade = (inimigoProximo ? -3 : 0) + (-2 * Math.max(0, incrementosAlcance));
    const difAlvo = this._difContraAlvo();
    const bonusMira = await this._consumirMiraApurada();
    return this.rollAtaque("cd", {
      difAlvo,
      danoBase: this._danoBaseArmaDistancia(item),
      ...this._dadosArmaAtaque("cd", item),
      label: "Disparar",
      bonusPrecisao: penalidade + bonusMira,
      nota: `Disparar (LB p. 262${incrementosAlcance > 0 ? "; GAS p. 86" : ""}): ${inimigoProximo ? "−3 por inimigo em combate próximo. " : ""}${incrementosAlcance > 0 ? `−${2 * incrementosAlcance} por ${incrementosAlcance} incremento(s) de 50% do alcance. ` : ""}Recarregar a arma é uma ação parcial.`
    });
  }

  /**
   * Fintar (LB p. 263): ação padrão; teste de Agilidade contra a
   * Prontidão do alvo (teste resistido — Dif 9 + Prontidão). Sucesso:
   * o alvo fica Fintado (−2 na defesa contra o próximo ataque
   * corporal ou técnica de toque, até o fim do próximo turno de quem
   * fintou). Pode conceder a finta a um aliado. Só 1 finta por
   * rodada por jogador, contra 1 inimigo.
   */
  /**
   * Fintar (LB p. 263): teste de Agilidade contra a Prontidão do alvo
   * (Dif 9 + Prontidão). Sucesso: o alvo fica Fintado — −2 de precisão
   * na defesa dele contra o próximo ataque corporal ou técnica de
   * toque DE QUEM FINTOU, até o fim do próximo turno de quem fintou.
   * Concedida a um aliado ("em vez de si mesmo", LB p. 263): o −2
   * vale SÓ para o aliado — não para quem fintou nem para mais ninguém
   * — e o aliado recebe o benefício tanto à distância quanto
   * corporalmente. v2.18.0 — o Fintado guarda as três partes (quem
   * fintou, quem foi fintado, para quem o −2 vale) e é aplicado no
   * alvo quando possível (sem permissão para editar o ator do alvo, o
   * sistema só avisa e o mestre marca à mão).
   * @param {{paraAliado?:boolean, prontidaoAlvo?:number|null, beneficiario?:{actorId?:string|null, nome?:string}|null}} opts
   */
  async rollFintar({ paraAliado = false, prontidaoAlvo = null, beneficiario = null, comTecnica = false } = {}) {
    const prontidao = typeof prontidaoAlvo === "number" ? prontidaoAlvo : this._prontidaoAlvo();
    if (prontidao === null || prontidao === undefined) {
      ui.notifications.warn("Fintar: mire no alvo (ou informe a Prontidão dele) — a Dif é 9 + Prontidão do alvo (LB p. 263).");
      return null;
    }
    const dif = difFintar(prontidao);
    // v2.24.0 — Precisão da Finta (LB p. 263): Agilidade contra
    // Prontidão. Shunjutsu Nv 2 (LB p. 85): pode fintar com Destreza
    // ou Inteligência no lugar da Agilidade. Modo Chou (LB p. 154):
    // pode substituir a Agilidade pelo dobro do nível do Baika Ninpou
    // nos testes de Finta (sem o aumento de tamanho do Baika). O
    // jogador pode escolher — o sistema usa o maior valor aplicável e
    // diz qual foi usado no chat.
    const opcoes = [{ origem: "Agilidade", valor: this.precisaoAtributo("agi") }];
    if (this.nivelAptidao("shunjutsu") >= 2) {
      opcoes.push({ origem: "Destreza (Shunjutsu Nv 2)", valor: this.precisaoAtributo("des") });
      opcoes.push({ origem: "Inteligência (Shunjutsu Nv 2)", valor: this.precisaoAtributo("int") });
    }
    if (this.modoAtivo("modoChou") && !this.modoAtivo("baika")) {
      opcoes.push({ origem: "Modo Chou (2× Baika)", valor: 2 * this.nivelBaikaNinpou() });
    }
    // v2.43.0 — Mestre dos Selos (LB p. 58–60): benefícios de Perito
    // (+2) e Perícia Inata no Prestidigitação para fintar com técnicas.
    if (comTecnica && (this.temAptidao("mestreDosSelos") || this.temTalentoId("mestreDosSelos"))) {
      opcoes.push({ origem: "Prestidigitação +2 (Mestre dos Selos)", valor: this.periciaEfetiva("prestidigitacao") + 2 });
    }
    const melhor = opcoes.reduce((a, b) => (b.valor > a.valor ? b : a));
    const acaoFinta = acaoFintar(this.temAptidao("pontoCego"));
    const res = await this.rollTeste(melhor.valor, `Fintar (${melhor.origem} contra Prontidão — ação de ${acaoFinta.toLowerCase()}${acaoFinta === "Movimento" ? ", Ponto Cego" : ""})`, dif);
    if (res.sucesso) {
      const alvo = this._alvoMirado();
      const ben = paraAliado
        ? (beneficiario
          // v2.18.0 — o beneficiário pode vir como ator (do HUD, via
          // _resolverAtorPorNome) ou já como {actorId, nome}; normaliza
          // para {actorId, nome}, senão fintadoPara nunca casa com ele.
          ? (beneficiario.actorId || beneficiario.uuid ? beneficiario : { actorId: beneficiario.id ?? null, uuid: beneficiario.uuid ?? null, nome: beneficiario.name ?? "" })
          : { actorId: null, uuid: null, nome: "" })
        : { actorId: this.id ?? null, uuid: this.uuid ?? null, nome: this.name ?? "" };
      const benTexto = paraAliado
        ? (ben.nome ? `para ${ben.nome}` : "para um aliado (informe quem — o −2 só vale para ele)")
        : `para ${this.name ?? "quem fintou"}`;
      let aplicado = false;
      if (alvo && typeof alvo.aplicarCondicao === "function") {
        const efeito = await alvo.aplicarCondicao("fintado", {
          origem: { actorId: this.id ?? null, uuid: this.uuid ?? null, nome: this.name ?? "" },
          beneficiario: ben,
          nota: `Fintar (LB p. 263): −2 na defesa contra o próximo ataque ${paraAliado ? "corporal ou à distância" : "corporal ou técnica de toque"} de ${ben.nome || "quem fintou"}, até o fim do próximo turno de ${this.name ?? "quem fintou"}.`
        });
        aplicado = !!efeito;
      }
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Fintar — alvo fintado",
        content: `<p>O alvo fica <strong>Fintado</strong>: −2 de precisão na defesa dele contra o próximo ataque ${paraAliado ? "corporal ou à distância" : "corporal ou técnica de toque"} ${benTexto}, até o fim do próximo turno${paraAliado ? " de quem fintou" : ""}. ${aplicado ? "A condição foi aplicada no alvo (com quem fintou e para quem o −2 vale)." : "Marque a condição Fintado no alvo (LB p. 263) — com quem fintou e para quem o −2 vale."}</p>`,
        messageMode: "public"
      });
    }
    return res;
  }

  /**
   * Golpe de Misericórdia (LB p. 263): ação completa; 1 ataque
   * corporal ou à distância contra alvo indefeso ou paralisado —
   * acerto crítico automático (grau 4). A vítima testa Vigor Dif 10;
   * se falhar, morre ou é nocauteada (à escolha do atacante).
   * Capangas não têm direito ao teste. O efeito que deixava a vítima
   * indefesa acaba imediatamente após o golpe.
   * O teste de ataque ainda é rolado (2d8 + precisão, sem defesa —
   * o alvo indefeso não se defende): erro crítico (2–3) falha, como
   * em qualquer teste (LB p. 250). Sem erro crítico, o acerto é
   * crítico automático, grau 4.
   */
  async rollGolpeMisericordia({ tipo = "cc", danoArma = 0 } = {}) {
    const hab = tipo === "cd" ? "cd" : "cc";
    const alvo = this._alvoMirado();
    const indefeso = !!alvo && (alvo._condicaoAtiva?.("indefeso") ?? false);
    if (!alvo) {
      ui.notifications.warn("Golpe de Misericórdia: nenhum alvo mirado — mire no alvo indefeso/paralisado antes de usar (LB p. 263).");
      return null;
    }
    if (!indefeso) {
      ui.notifications.warn("Golpe de Misericórdia: o alvo mirado não está Indefeso/Paralisado — a manobra só vale contra alvo indefeso ou paralisado (LB p. 263). Nada foi rolado.");
      return null;
    }
    const danoBase = hab === "cd" ? this.danoBaseDistancia(danoArma) : this.danoBaseCorporal(danoArma);
    const dadosArma = this._dadosArmaAtaque(hab);
    const preparoMisericordia = this._prepararAtaque(hab, { difAlvo: null, danoBase, label: "Golpe de Misericórdia", ...dadosArma });
    const danoBaseEfetivo = preparoMisericordia.vetado ? danoBase : preparoMisericordia.base;
    // v2.64.1 — sem cartão genérico: o cartão do Golpe abaixo é o
    // resultado (antes saía um "Fracasso — Grau" espúrio antes).
    const res = await this.rollTeste(preparoMisericordia.vetado ? this.habilidadeEfetiva(hab) : preparoMisericordia.precisao, `Golpe de Misericórdia (${hab === "cd" ? "Combate à Distância" : "Combate Corporal"})`, null, { semMensagem: true });
    if (res.erroCritico) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Golpe de Misericórdia — erro crítico",
        content: "<p>Erro crítico (2–3): o golpe falha, como em qualquer teste (LB p. 250).</p>",
        messageMode: "public"
      });
      return { ...res, danoFinal: 0 };
    }
    const danoFinal = danoBaseEfetivo * 4;
    // v2.64.0 — proposta de dano como nos outros ataques: crítico
    // letal com dano 0 ainda aplica Sangrando ao clicar (LB p. 258).
    const propostaDano = ShinobiActor._propostaDano(alvo, danoFinal, { critico: true, letal: true, encerrarIndefeso: true });
    // v2.87.0 — Indefeso só encerra ao aplicar a proposta
    // (encerrarIndefeso), não antes: erro/cancelamento não apaga.
    const encerrou = 0;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Golpe de Misericórdia — acerto crítico automático",
      content: `<p>Acerto crítico automático: dano base ${danoBaseEfetivo} × grau 4 = <strong>${danoFinal}</strong> de dano.</p><p>A vítima testa Vigor Dif 10: se falhar, morre ou é nocauteada, à escolha do atacante. Capangas não têm direito ao teste. ${encerrou ? "A condição Indefeso/Paralisado foi encerrada." : "O efeito que deixava a vítima indefesa (ou paralisada) acaba imediatamente após o golpe — remova a condição no alvo (sem permissão p/ remover daqui)."} (LB p. 263)</p>${ShinobiActor._htmlPropostaDano(alvo, danoFinal, { critico: true, letal: true })}`,
      flags: { "shinobi-no-sho": { tipo: "ataque", habilidade: hab, danoFinal, grau: 4, critico: true, propostaDano } },
      messageMode: "public"
    });
    return { ...res, danoFinal, grauEfetivo: 4 };
  }

  /**
   * Investida (LB p. 263–264): ação completa; Corrida (Atletismo,
   * mínimo de 3 m em linha reta) + 1 ataque corporal ou manobra
   * especial (Atropelar, Derrubar ou Empurrar). +1 de precisão no
   * ataque; −1 na defesa até o início do próximo turno. Não pode ser
   * usada com técnicas de toque, salvo se a técnica disser o contrário.
   * Combate Defensivo não combina com o +1 da Investida (LB p. 58–60)
   * — com a postura defensiva E Combate Defensivo, o +1 não entra.
   * v2.32.0 — com alvo mirado (ator do sistema), as quatro formas
   * (Golpear, Atropelar, Derrubar, Empurrar) passam pelo fluxo
   * ataque-vs-defesa: prompt de defesa antes de rolar (LB p. 256),
   * defesas do alvo + defesa de aliado (v2.30.0). Sem alvo, a
   * rolagem direta continua. O modo Investida do HUD é consumido e
   * a penalidade de −1 na defesa é ligada no anúncio (o prompt),
   * porque a guarda já abriu na Corrida (LB p. 263–264).
   */
  async rollInvestida({ manobra = "ataque", danoArma = 0, danoBase = null, armaId = "", flanqueando = false, tamanhoAlvo = 0, defesaAlvo = "esquiva", camuflagem = null, label = "Investida — ataque corporal", desarmado = null, categoria = "", armaNome = "", tipoDano = "", acaoCompleta = false, distancia = null } = {}) {
    const semBonusInvestida = this.temAptidao("combateDefensivo") && this.postura() === "defensiva";
    const bonusInvestida = semBonusInvestida ? 0 : 1;
    const notaInvestida = `Investida (LB p. 263–264): Corrida (Atletismo, mín. 3 m em linha reta) + ataque. ${bonusInvestida ? "+1 de precisão no ataque" : "Sem o +1 da Investida — Combate Defensivo não combina com bônus de precisão (LB p. 58–60)"}; −1 na defesa até o início do próximo turno.`;
    if (manobra === "ataque") {
      const difBase = this._difContraAlvo();
      const difAlvo = difBase === null ? null : difBase - (flanqueando ? 1 : 0);
      // v2.20.0 — danoBase explícito (formas desarmadas com cálculo
      // próprio, ex.: Juuken e Potência da Besta) prevalece sobre o
      // cálculo corporal padrão (For÷2 + dano de arma).
      // v2.32.0 — categoria/armaNome/tipoDano/acaoCompleta vêm do HUD
      // (como no Golpear normal): Usar Arma −3, margem de crítico da
      // arma, pré-requisitos e Bloqueio contra arma pesada valem
      // também na Investida. A caixa "ação completa" do Machado
      // Grande continua escolha do jogador — não é automática só
      // porque a Investida é ação completa (LB p. 133).
      const dadosAtaque = {
        difAlvo,
        danoBase: danoBase ?? this.danoBaseCorporal(danoArma),
        label,
        categoria,
        tipoDano,
        bonusPrecisao: bonusInvestida,
        nota: notaInvestida,
        camuflagem,
        // v2.21.0 — Ataque Poderoso/Golpe Atemi combinam com a
        // Investida (o livro só veta o Combate Defensivo, LB p.
        // 58–60 — esse é bloqueado no HUD); o desarmado vem do HUD.
        desarmado,
        armaNome,
        armaId,
        distancia,
        acaoCompleta
      };
      const defensor = this._defensorFluxoMirado();
      if (defensor) {
        return this.iniciarFluxoAtaqueDefesa("cc", { ...dadosAtaque, defensor, flanqueando, investida: true });
      }
      return this.rollAtaque("cc", dadosAtaque);
    }
    if (!["atropelar", "derrubar", "empurrar"].includes(manobra)) {
      ui.notifications.warn("Investida: escolha um ataque corporal ou uma manobra especial (Atropelar, Derrubar ou Empurrar) — LB p. 263–264.");
      return null;
    }
    return this.rollManobraEspecial(manobra, { armaId, investida: true, bonusInvestida, flanqueando, tamanhoAlvo, defesaAlvo, notaExtra: notaInvestida, camuflagem });
  }

  /**
   * Lançar Projétil (LB p. 264): ação padrão; ataque à distância com
   * projétil (teste de CD) — mesmo em combate próximo. −3 contra um
   * alvo que tenha um inimigo adjacente a ele. Com a mesma quantidade
   * de projéteis na outra mão, o Dano de Arma dobra (um só teste).
   */
  async rollLancarProjetil(item, { inimigoAdjacente = false, duasMaos = false } = {}) {
    if (!item) {
      ui.notifications.warn("Lançar Projétil: escolha o projétil (kunai, shuriken) no HUD (LB p. 264).");
      return null;
    }
    const danoArma = item.system?.danoArma ?? 0;
    // v2.43.0 — Atirador (arremesso simples): +3 de dano à distância.
    const tabProj = armaTabelaDoItem(item);
    const bonusAtir = bonusAtirador(this._categoriasAptidao("atirador"), {
      nome: item.name, categoria: tabProj?.categoria ?? item.system?.categoria ?? "",
      classe: tabProj?.classe ?? item.system?.classe ?? ""
    });
    const danoBase = danoBaseLancarProjetil(this.atributo("des"), danoArma + bonusAtir, duasMaos);
    const difAlvo = this._difContraAlvo();
    const bonusMira = await this._consumirMiraApurada();
    return this.rollAtaque("cd", {
      difAlvo,
      danoBase,
      label: "Lançar Projétil",
      bonusPrecisao: (inimigoAdjacente ? -3 : 0) + bonusMira,
      nota: `Lançar Projétil (LB p. 264): ${inimigoAdjacente ? "−3 — o alvo tem um inimigo adjacente a ele. " : ""}${duasMaos ? "Mesma quantidade de projéteis na outra mão: Dano de Arma dobrado. " : ""}A quantidade mínima de projéteis é da tabela da arma; os projéteis podem ser divididos entre alvos.`
    });
  }

  /**
   * Rebater Projétil (LB p. 264): defesa (ação parcial). Ao ser alvo
   * de um ataque com projéteis, rebata com a mesma quantidade de
   * projéteis: teste de CD contra o teste de ataque do oponente.
   * Pré-requisitos: aptidão Saque Rápido; não pode ser usada se o
   * oponente tiver mais Destreza que você.
   */
  async rollRebaterProjetil({ desOponente = null } = {}) {
    if (!this.temAptidao("saqueRapido")) {
      ui.notifications.warn("Rebater Projétil: exige a aptidão Saque Rápido (LB p. 264).");
      return null;
    }
    if (typeof desOponente === "number" && desOponente > this.atributo("des")) {
      ui.notifications.warn("Rebater Projétil: não pode ser usada — o oponente tem mais Destreza que você (LB p. 264).");
      return null;
    }
    return this.rollTeste(this.habilidadeEfetiva("cd"), "Rebater Projétil (CD contra o teste de ataque do oponente)", null);
  }

  /**
   * Evadir (LB p. 266–267; GAS p. 86 revisão *): defesa (ação de
   * movimento). Teste resistido de LM contra o ataque. Sucesso: o
   * personagem se desloca durante a defesa, sem sofrer ataque
   * oportuno do defensor original. Não pode ser usada se o personagem
   * já se deslocou na rodada. Se o teste de LM falhar, além de sofrer
   * o ataque, o deslocamento é interrompido. Revisão do Guia: pode ser
   * feita puramente por reflexos/velocidade, com 2d8 + Esquiva (não a
   * Reação de Esquiva).
   */
  async rollEvadir({ usarEsquiva = false } = {}) {
    const hab = usarEsquiva ? "esq" : "lm";
    const res = await this.rollTeste(this.habilidadeEfetiva(hab), usarEsquiva ? "Evadir (2d8 + Esquiva — GAS p. 86)" : "Evadir (LM contra o ataque)", null);
    // Teste resistido: o mestre compara o total com o teste de ataque
    // do inimigo. Só o erro crítico é fracasso certo (LB p. 250).
    if (res.erroCritico) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        flavor: "Evadir — erro crítico",
        content: "<p>Erro crítico (2–3): além de sofrer o ataque, o deslocamento é interrompido (e não conta no limite de deslocamento — LB p. 266–267).</p>",
        messageMode: "public"
      });
    }
    return res;
  }

  /**
   * Anular Técnica (LB p. 266–267): defesa (ação padrão). Revida a
   * técnica inimiga com um ataque idêntico ou apropriado: só técnicas
   * que causem dano e usem as regras de Ninpou podem ser anuladas. A
   * diferença de nível entre as técnicas não pode passar de 1. A ação
   * e o custo de chakra da defesa são gastos ANTES do teste de LM.
   * Não é possível usar meta-aptidões nesta manobra, nem usá-la contra
   * poderes sob efeito de meta-aptidões.
   * O método debita o chakra da técnica de revide e rola o teste de
   * LM; o revide em si é rolado depois, com o botão do jutsu.
   */
  async rollAnularTecnica(jutsuItem, { nivelInimigo = null } = {}) {
    if (!jutsuItem) {
      ui.notifications.warn("Anular Técnica: escolha a técnica de revide no HUD (LB p. 266–267).");
      return null;
    }
    const tipoDano = (jutsuItem.system?.danoBaseTipo ?? "").toLowerCase();
    if (tipoDano !== "ninpou") {
      ui.notifications.warn("Anular Técnica: só técnicas que usem as regras de Ninpou podem ser anuladas (LB p. 266–267).");
      return null;
    }
    const nivelProprio = jutsuItem.system?.nivelComprado ?? 0;
    if (nivelInimigo === null || nivelInimigo === undefined) {
      ui.notifications.warn("Anular Técnica: informe o nível da técnica inimiga — a diferença de nível não pode passar de 1 (LB p. 266–267).");
      return null;
    }
    const validacao = validarAnularTecnica(nivelProprio, nivelInimigo);
    if (!validacao.ok) {
      ui.notifications.warn(validacao.aviso);
      return null;
    }
    const custo = nivelProprio;
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(`Anular Técnica: chakra insuficiente — a técnica de revide custa ${custo} de chakra (pago antes do teste de LM, LB p. 266–267).`);
      return null;
    }
    const res = await this.rollTeste(this.habilidadeEfetiva("lm"), `Anular Técnica (LM contra a técnica inimiga — revide: ${jutsuItem.name})`, null);
    // Teste resistido: o mestre compara o total do LM com o teste de
    // ataque da técnica inimiga. Se o LM venceu, o revide é rolado.
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Anular Técnica — revide",
      content: `<p>Compare o total do LM com o teste de ataque da técnica inimiga. Se o LM venceu, role o revide com o jutsu <strong>${escaparHtmlChat(jutsuItem.name)}</strong> (Nv ${nivelProprio}). Não é possível usar meta-aptidões nesta manobra (LB p. 266–267).</p>`,
      messageMode: "public"
    });
    return res;
  }

  /**
   * Superar Técnica (LB p. 266–267): defesa (ação de movimento,
   * imediatamente após um Anular bem-sucedido). Mesmo tipo de alcance
   * da técnica anulada. Se o dano base da sua técnica for maior que o
   * da técnica inimiga (aplicando as vantagens elementais), faça um
   * teste de acerto da técnica com −3 de penalidade. Sucesso: causa
   * ao inimigo dano base igual à diferença dos danos das técnicas.
   */
  async rollSuperarTecnica({ teste = "cd", danoBaseProprio = 0, danoBaseInimigo = 0, elemento = "", elementoOponente = "", excecao = null } = {}) {
    const proprio = valorComConfrontoElemental(danoBaseProprio, elemento, elementoOponente, excecao);
    const inimigo = valorComConfrontoElemental(danoBaseInimigo, elementoOponente, elemento, excecao);
    const validacao = danoSuperarTecnica(proprio.valor, inimigo.valor);
    if (!validacao.ok) {
      ui.notifications.warn(`${validacao.aviso} (sua: ${proprio.valor}, inimiga: ${inimigo.valor} — LB p. 266–267).`);
      return null;
    }
    const hab = teste === "cc" ? "cc" : "cd";
    const difAlvo = this._difContraAlvo();
    // O dano base causado é a diferença dos danos das técnicas — o
    // dano de arma da técnica já entra na diferença, não de novo.
    return this.rollAtaque(hab, {
      difAlvo,
      danoBase: validacao.danoBase,
      label: "Superar Técnica",
      bonusPrecisao: -3,
      nota: `Superar Técnica (LB p. 266–267): dano base = diferença dos danos (${proprio.valor} − ${inimigo.valor} = ${validacao.danoBase}).`
    });
  }

  /**
   * Defender com Técnica (LB p. 266–267): defesa. Vence o teste
   * resistido de LM contra o uso de um poder inimigo e bloqueia/
   * defende com qualquer técnica defensiva disponível, conforme
   * descrito no poder/efeito. A ação e o custo de chakra da técnica
   * defensiva são gastos ANTES do teste de LM.
   */
  async rollDefenderComTecnica({ tecnica = "", custoChakra = 0 } = {}) {
    if (custoChakra > 0 && !(await this.gastarChakra(custoChakra))) {
      ui.notifications.warn(`Defender com Técnica: chakra insuficiente — a técnica defensiva custa ${custoChakra} de chakra (pago antes do teste de LM, LB p. 266–267).`);
      return null;
    }
    const res = await this.rollTeste(this.habilidadeEfetiva("lm"), `Defender com Técnica (LM contra o uso do poder inimigo${tecnica ? ` — ${tecnica}` : ""})`, null);
    // Teste resistido: o mestre compara o total do LM com o teste do
    // poder inimigo. Se o LM venceu, a técnica defensiva bloqueia.
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Defender com Técnica — defesa",
      content: `<p>Compare o total do LM com o teste do poder inimigo. Se o LM venceu, a técnica defensiva${tecnica ? ` <strong>${escaparHtmlChat(tecnica)}</strong>` : ""} bloqueia/defende o poder inimigo, conforme descrito no poder/efeito (LB p. 266–267).</p>`,
      messageMode: "public"
    });
    return res;
  }

  /**
   * Manobras especiais automatizadas (LB p. 267–268): Atropelar, Derrubar,
   * Desarmar e Empurrar. Teste de CC −2 contra a defesa do alvo
   * (9 + ESQ do alvo); alvo maior: +1 na defesa por categoria acima
   * da sua; flanqueando: −1 na defesa do alvo. O −2 é removido por
   * Lutador (desarmado), Guerreiro (categoria da arma), Espadachim
   * (espada leve/mediana, exceto Agarrar) ou arma que permita a
   * manobra (ajusteManobraEspecial). Atropelar só existe com Investida.
   * v3.5.0 — Agarrar fora da automação por decisão de Ricardo
   * (2026-12-17): chamada legada é recusada antes de rolar, gastar,
   * aplicar condição, guardar vínculo ou postar card; mesa resolve.
   * v2.32.0 — com Investida E alvo mirado, Atropelar/Derrubar/Empurrar
   * passam pelo fluxo ataque-vs-defesa (prompt antes de rolar, LB p.
   * 256; efeito resolvido em _efeitoManobraEspecialFluxo).
   * v2.33.0 — sem Investida, Desarmar/Derrubar/Empurrar como
   * ação padrão também passam pelo fluxo quando há alvo mirado
   * (defesas do alvo + defesa de aliado; Defender com Técnica segue
   * inválido, pois manobra especial não é poder, LB p. 266–267).
   * Sem alvo — ou alvo de outro sistema — a rolagem direta continua.
   */
  async rollManobraEspecial(id, { armaId = "", investida = false, bonusInvestida = 1, flanqueando = false, tamanhoAlvo = 0, defesaAlvo = "esquiva", notaExtra = "", camuflagem = null } = {}) {
    if (id === "agarrar") {
      ui.notifications.warn("Agarrar está fora da automação por decisão de Ricardo (2026-12-17); a mesa resolve Agarrar, manter e escapar.");
      return null;
    }
    const detalhes = manobraPorId(id);
    if (!detalhes || !["atropelar", "derrubar", "desarmar", "empurrar"].includes(id)) {
      ui.notifications.warn(`Manobra especial desconhecida: ${id}.`);
      return null;
    }
    if (id === "atropelar" && !investida) {
      ui.notifications.warn("Atropelar só pode ser usada com a manobra Investida (LB p. 267–268) — use o botão Investida com a manobra Atropelar.");
      return null;
    }
    const arma = armaId ? ([...(this.items ?? [])].find((i) => i.id === armaId) ?? null) : null;
    if (armaId && !arma) {
      ui.notifications.warn("Manobra especial: a arma escolhida não foi encontrada na ficha — rolando desarmado.");
    }
    const ajuste = ajusteManobraEspecial({
      manobraId: id,
      armado: !!arma,
      categoriaArma: arma?.system?.categoria ?? "",
      // v2.69.0 — deriva tudo da arma escolhida: manobras sem
      // penalidade do dado (LB p. 131–133) e espada leve/mediana
      // do Espadachim (H1 p. 76); nenhuma caixa manual no HUD.
      armaPermite: armaPermiteManobra(arma, id),
      temLutador: this.temAptidao("lutador"),
      temGuerreiro: this.temAptidao("guerreiro"),
      categoriasGuerreiro: this._categoriasAptidao("guerreiro"),
      temEspadachim: this.temAptidao("espadachim"),
      espadaLeveMediana: ehEspadaLeveMediana(arma)
    });
    const difBase = this._difContraAlvo();
    const difAlvo = difBase === null ? null : difBase + Math.max(0, tamanhoAlvo) - (flanqueando ? 1 : 0);
    // v2.22.0 — Bunbun Baika (LB p. 152–153): +1 de precisão em
    // atropelar, empurrar e derrubar; o efeito se encerra
    // após o uso (o consumo vive em rollAtaque, que é chamado abaixo).
    const bunbun = this.modoAtivo("bunbunBaika") && ["atropelar", "empurrar", "derrubar"].includes(id);
    const bonusPrecisao = ajuste.ajuste + (investida ? bonusInvestida : 0) + (bunbun ? 1 : 0);
    const notaManobra = `${ajuste.nota}${investida ? " Investida: +1 de precisão (LB p. 263–264)." : ""}${flanqueando ? " Flanqueando: −1 na defesa do alvo (LB p. 263)." : ""}${tamanhoAlvo > 0 ? ` Alvo maior: +${tamanhoAlvo} na defesa (LB p. 267–268).` : ""}${bunbun ? " Bunbun Baika (LB p. 152–153): +1 de precisão; o efeito se encerra após este uso." : ""}${notaExtra ? ` ${notaExtra}` : ""}`;
    // v2.32.0/v2.33.0 — manobra especial com alvo mirado: fluxo
    // ataque-vs-defesa, com Investida (Atropelar/Derrubar/Empurrar)
    // ou como ação padrão (Desarmar/Derrubar/Empurrar). O
    // bônus de tamanho do alvo entra na defesa dele (Dif/teste), não
    // no teste do aliado que defende por ele (é a defesa do alvo
    // maior, LB p. 267–268 — como o −1 de Flanquear, v2.30.0). As
    // aptidões agressivas e o dano da arma vão nas flags para o
    // efeito no resultado espelhar o caminho direto.
    const defensor = this._defensorFluxoMirado();
    // Ataque Pesado automático (Hachimon, LB p. 207) pula o prompt:
    // fica no caminho direto, que posta o efeito da manobra.
    if (defensor && !this.temAtaquePesadoAutomatico()) {
      return this.iniciarFluxoAtaqueDefesa("cc", {
        difAlvo,
        danoBase: 0,
        label: `${detalhes.nome} (manobra especial)`,
        categoria: arma ? (arma.system?.categoria ?? "") : "desarmado",
        bonusPrecisao,
        camuflagem,
        armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "",
        desarmado: !arma,
        ehManobraEspecial: true,
        nota: notaManobra,
        defensor,
        flanqueando,
        investida: !!investida,
        manobraEspecialId: id,
        bonusDefesaTamanho: Math.max(0, tamanhoAlvo),
        manobraDanoArma: arma?.system?.danoArma ?? 0,
        agarrarAgressivo: false,
        desarmeAgressivo: this.temAptidao("desarmeAgressivo")
      });
    }
    const resultado = await this.rollAtaque("cc", {
      difAlvo,
      danoBase: 0,
      label: `${detalhes.nome} (manobra especial)`,
      categoria: arma ? (arma.system?.categoria ?? "") : "desarmado",
      bonusPrecisao,
      camuflagem,
      // v2.24.0 — Usar Arma −3 (LB p. 263): a manobra é um ataque
      // corporal com a arma escolhida no HUD.
      armaNome: arma ? arma.name : "", armaId: arma ? (armaTabelaDoItem(arma)?.id ?? "") : "",
      // v2.21.0 — a manobra é um ataque corpo-a-corpo (a penalidade
      // dos modos de aptidão vale), mas não causa dano (o bônus de
      // dano dos modos não entra) e não é "ataque sem manobra" para
      // o Golpe Atemi de crítico.
      desarmado: !arma,
      ehManobraEspecial: true,
      nota: notaManobra
    });
    const acertou = difAlvo === null ? !resultado.erroCritico : resultado.sucesso;
    if (!acertou) {
      if (id === "atropelar") {
        const desfecho = defesaAlvo === "esquiva" || defesaAlvo === "antecipar"
          ? "O alvo saiu da frente com Esquiva ou Antecipar e evita a manobra (LB p. 268)."
          : defesaAlvo === "bloqueio"
            ? "O alvo venceu com Bloqueio: continua de pé e detém o avanço (LB p. 268)."
            : "Outras defesas aplicam os efeitos descritos nelas (LB p. 268) — confirme com o mestre.";
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this }),
          flavor: "Atropelar — defesa do alvo venceu",
          content: `<p>${desfecho}</p>`,
          messageMode: "public"
        });
      }
      return resultado;
    }
    const diferenca = difAlvo === null ? null : resultado.roll.total - difAlvo;
    let efeito = "";
    if (id === "atropelar") {
      efeito = "<p><strong>Atropelar</strong> — o alvo cai (Caído) e você avança. Marque a condição Caído no alvo (LB p. 268).</p>";
    } else if (id === "derrubar") {
      efeito = "<p><strong>Derrubar</strong> — o alvo cai (Caído). Marque a condição Caído no alvo. A queda normalmente não causa dano (LB p. 268).</p>";
    } else if (id === "desarmar") {
      const distancia = diferenca === null ? null : distanciaDesarme(diferenca);
      // v2.9.0 — Desarme Agressivo (LB p. 70): ao usar a manobra
      // Desarmar, além de desarmar o alvo, também causa dano (o dano
      // do ataque: dano base corporal × grau).
      const danoDesarme = this.temAptidao("desarmeAgressivo")
        ? this.danoBaseCorporal(arma?.system?.danoArma ?? 0) * resultado.grau
        : 0;
      efeito = `<p><strong>Desarmar</strong> — o item cai${distancia === null ? "" : ` a <strong>${distancia} m</strong> do portador (3 m + 1 m por 4 de diferença)`}. Apanhar o item é uma ação parcial (LB p. 268).</p>${danoDesarme > 0 ? `<p><strong>Desarme Agressivo</strong> (LB p. 70): além de desarmar, causa <strong>${danoDesarme} de dano</strong> (dano base × Grau ${resultado.grau}).</p>` : ""}`;
    } else if (id === "empurrar") {
      const distancia = diferenca === null ? null : distanciaEmpurrar(diferenca);
      efeito = `<p><strong>Empurrar</strong> — o alvo é empurrado <strong>${distancia === null ? "1 m" : `${distancia} m`}</strong> (1 m + 1 m por 4 de diferença). Você deve avançar junto com o alvo, até o limite do seu deslocamento (LB p. 268).</p>`;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: `${detalhes.nome} — efeito`,
      content: efeito,
      messageMode: "public"
    });
    return resultado;
  }


  /** v2.88.0 — Roubar (GAS p. 35-36): apos desarmar, fica com a
   * arma equipada do alvo mirado (move o item; sem permissao,
   * avisa p/ mestre mover). */
  async rollRoubar() {
    if (!this.temAptidao("roubar")) { ui.notifications.warn("Roubar exige a aptidão Roubar (GAS p. 35–36)."); return null; }
    const alvo = this._alvoMirado();
    const arma = alvo?.armaEquipada?.() ?? null;
    if (!alvo || !arma) { ui.notifications.warn("Roubar: mire no oponente desarmado com a arma ainda na ficha dele (GAS p. 35–36)."); return null; }
    try {
      const dados = arma.toObject ? arma.toObject() : { name: arma.name, type: arma.type, system: { ...(arma.system ?? {}) } };
      delete dados._id;
      dados.system = { ...(dados.system ?? {}), equipada: true };
      await this.createEmbeddedDocuments("Item", [dados]);
      await alvo.deleteEmbeddedDocuments("Item", [arma.id]);
    } catch {
      ui.notifications.warn(`Roubar: sem permissão para mover ${arma.name} de ${alvo.name} — o mestre move o item (GAS p. 35–36).`);
      return null;
    }
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Roubar",
      content: `<p><strong>Roubar</strong> (GAS p. 35–36): fica com <strong>${escaparHtmlChat(arma.name)}</strong> de ${escaparHtmlChat(alvo.name)}.</p>`, messageMode: "public" });
    return { sucesso: true, arma: arma.name };
  }

  /** v2.88.0 — Rashoumon (H2 p. 140-141): parede/portoes, custo
   * metade do maior Esp/Int, defesa LM +2 (botao proprio). */
  async rollRashoumon() {
    if (!this.temAptidao("rashoumon")) { ui.notifications.warn("Rashoumon exige a aptidão Rashoumon (H2 p. 140–141)."); return null; }
    const nivel = Math.max(1, this.nivelAptidao("rashoumon"));
    const attr = Math.max(this.atributo("esp"), this.atributo("int"));
    const custo = Math.ceil(attr / 2);
    if (!(await this.gastarChakra(custo))) { ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra")); return null; }
    const dureza = attr + (nivel >= 3 ? 3 : nivel >= 2 ? 2 : 0);
    const portoes = nivel >= 3 ? 5 : nivel >= 2 ? 3 : 1;
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: "Rashoumon",
      content: `<p><strong>Rashoumon</strong> Nv ${nivel} (H2 p. 140–141): ação de movimento, alcance ${5 + attr} m, parede ${attr / 2} m × ${attr / 2} m, dureza <strong>${dureza}</strong>, até ${portoes} portão(ões), duração contínua, custo ${custo} de chakra. Defesa com LM +2 (custo pago antes)${nivel >= 3 ? "; portões não recebem dano na dureza" : ""}.</p>`, messageMode: "public" });
    return { nivel, custo, dureza, portoes };
  }

  async rollRashoumonDefesa() {
    return this.rollTeste(this.habilidadeEfetiva("lm") + 2, "Rashoumon — defesa (LM +2)", null);
  }

  /**
   * Passo Seguro (LB p. 265): ação de movimento; um passo de
   * exatamente 1 m em qualquer direção, sem provocar ataques
   * oportunos. Máximo de 1 por rodada; segue o limite de deslocamento.
   */
  async rollPassoSeguro() {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Passo Seguro",
      content: "<p><strong>Passo Seguro</strong> (LB p. 265): 1 m em qualquer direção, sem provocar ataques oportunos. Máximo de 1 por rodada; se já se deslocou no turno, não pode dar o Passo Seguro.</p>",
      messageMode: "public"
    });
    return { sucesso: true };
  }

  /**
   * Preparar (LB p. 265–266): ação padrão; define uma ação e um
   * gatilho. Quando o gatilho acontece, a ação preparada é executada
   * como reação (os testes ainda são rolados). Se o gatilho não
   * acontecer até o próximo turno, a ação preparada se perde.
   */
  async rollPreparar({ acao = "", gatilho = "" } = {}) {
    if (!acao.trim() || !gatilho.trim()) {
      ui.notifications.warn("Preparar: informe a ação preparada e o gatilho (LB p. 265–266).");
      return null;
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Preparar",
      content: `<p><strong>Preparar</strong> (LB p. 265–266): ação <strong>${escaparHtmlChat(acao)}</strong> quando <strong>${escaparHtmlChat(gatilho)}</strong>. Quando o gatilho acontecer, a ação é executada como reação (os testes ainda são rolados). Se o gatilho não acontecer até o próximo turno, a ação preparada se perde.</p>`,
      messageMode: "public"
    });
    return { sucesso: true, acao, gatilho };
  }

  /**
   * Sacar Arma ou Objeto (LB p. 266): ação parcial. Armas de
   * arremesso: várias de uma vez (normalmente 3 por mão). Duas armas
   * com Ambidestria: 1 ação. Munição: ação parcial — ou ação livre,
   * se sacar a arma de disparo no mesmo turno. Apanhar outro objeto:
   * ação de movimento. Entregar um objeto: ação de movimento + sacar.
   */
  async rollSacarArma({ oQue = "arma ou objeto" } = {}) {
    // v2.43.0 — Saque Rápido (LB p. 58–60; GAS revisão): sacar/guardar
    // arma ou munição como ação livre (inclusive durante Bloqueio).
    const saqueRapido = this.temAptidao("saqueRapido");
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Sacar Arma ou Objeto",
      content: `<p><strong>Sacar Arma ou Objeto</strong> (LB p. 266): ${escaparHtmlChat(oQue)} sacado (${saqueRapido ? "ação livre — Saque Rápido, LB p. 58–60" : "ação parcial"}). Armas de arremesso: várias de uma vez (normalmente 3 por mão). Duas armas com Ambidestria: 1 ação. Munição: ação parcial — ou ação livre, se sacar a arma de disparo no mesmo turno. Apanhar outro objeto: ação de movimento. Entregar um objeto: ação de movimento + sacar.</p>`,
      messageMode: "public"
    });
    return { sucesso: true };
  }

  /**
   * Recuar (LB p. 261–262): ação completa; afasta-se do inimigo
   * usando o deslocamento normal, sem sofrer ataque oportuno.
   */
  async rollRecuar() {
    const base = this.system?.derivados?.deslocamento ?? 10 + Math.ceil((this.atributo("agi") ?? 0) / 2);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      flavor: "Recuar",
      content: `<p><strong>Recuar</strong> (LB p. 261–262): afasta-se do inimigo usando o deslocamento normal (até <strong>${base} m</strong>), sem sofrer ataque oportuno.</p>`,
      messageMode: "public"
    });
    return { sucesso: true, distancia: base };
  }

  /**
   * Jutsus do personagem que dão o efeito Criar Arma: Ninpou, Doton
   * ou Suiton com nível usado ≥ 2 (LB p. 95–96).
   */
  jutsusCriarArma() {
    return this.jutsus().filter((j) => {
      return ["ninpou", "doton", "suiton"].includes(naturezaItemPoder(j)) && (j.system?.nivelComprado ?? 0) >= 2;
    });
  }

  /**
   * Criar Arma (LB p. 95–96): ação Parcial, custo 1 de chakra
   * (+1 se criar kousens já preparadas nas Fuuma Shurikens), sem
   * selos. Cria uma arma simples ou marcial leve/longa/mediana/
   * arremesso (exceto Kage Fushä, Lâmina Reta, Leque Gigante), com o
   * dano da versão comum — v2.9.0: o dano vem da Tabela de Armas
   * (LB p. 137–138, TABELA_ARMAS); `danoArma` informado prevalece
   * como override manual. Um uso cria armas/munições para um
   * compartimento. Disponibilidade (nível do poder, categoria, arma
   * de fogo) é verificada em criarArmaValidar — sem o nível/aptidão,
   * o efeito não existe para aquele uso: avisa e não cria.
   * @param {object} jutsuItem Item de jutsu (Ninpou/Doton/Suiton, Nv ≥ 2).
   * @param {{nomeArma:string, categoria:string, pesada?:boolean, tamanhoAcimaMedio?:boolean, armaFogo?:boolean, comKousen?:boolean, danoArma?:number}} opts
   * @returns {Promise<object|null>} O item de equipamento criado.
   */
  async rollCriarArma(jutsuItem, { nomeArma = null, armaId = "", categoria = "Mediana", pesada = false, tamanhoAcimaMedio = false, armaFogo = false, comKousen = false, danoArma = null } = {}) {
    const b = this.bonusManobras();
    const nivelPoder = jutsuItem?.system?.nivelComprado ?? 0;
    // v3.57.0 (Onda 48): armaId manda (excluídas/Fuuma/dano pelo id,
    // item criado nasce com armaId/snsId); nome digitado só sem id.
    const entradaArma = armaTabelaPorId((armaId ?? "").trim())
      ?? (nomeArma ? armaTabelaPorNome(nomeArma) : null);
    nomeArma = nomeArma ?? entradaArma?.nome ?? "Arma criada";
    const validacao = criarArmaValidar({
      nivelPoder, categoria, pesada, tamanhoAcimaMedio, armaFogo,
      temUsarPolvora: this.temUsarPolvora(),
      nomeArma, armaId: entradaArma?.id ?? "",
      temFuumaCriadas: b.fuumaShurikenCriadas
    });
    if (!validacao.ok) {
      for (const aviso of validacao.avisos) ui.notifications.warn(aviso);
      return null;
    }
    const comKousenReal = comKousen && b.fuumaShurikenCriadas && b.fuumaShurikenKousen
      && (entradaArma
        ? ["fuumaGigante", "fuumaLaminaReta", "fuumaKageFusha"].includes(entradaArma.id)
        : (nomeArma ?? "").toLowerCase().includes("fuuma shuriken"));
    if (comKousen && !comKousenReal) {
      ui.notifications.warn("Kousens preparadas nas Fuuma Shurikens: exige Criar Arma +1 de chakra e as aptidões Fuuma Shuriken Criadas e Fuuma Shuriken Kousen (GAS p. 23–30) — criando sem as kousens.");
    }
    const custo = 1 + (comKousenReal ? 1 : 0);
    if (!(await this.gastarChakra(custo))) {
      ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
      return null;
    }
    const solido = categoria !== "Arremesso" && !armaFogo;
    const duracao = solido ? "Permanente (arma sólida e rígida)" : "Sustentada (arma não-sólida; desfaz-se se sair da mão do usuário)";
    // v2.9.0 — o dano de arma da versão comum vem da Tabela de Armas
    // (LB p. 137–138); o valor informado na chamada prevalece.
    const danoTabela = entradaArma?.danoArma ?? danoArmaTabela(nomeArma);
    const danoFinal = danoArma != null ? Number(danoArma) : (danoTabela ?? 0);
    const criado = await this.createEmbeddedDocuments("Item", [{
      name: nomeArma,
      type: "equipamento",
      img: "icons/svg/sword.svg",
      system: {
        descricao: `Arma criada com o efeito Criar Arma (${jutsuItem?.name ?? "jutsu"} Nv ${nivelPoder}). Duração: ${duracao}. Recebe as vantagens e fraquezas do elemento usado, inclusive a dureza adicional (sem o bônus de dano do elemento). Permite Bloqueio contra técnicas/efeitos do tipo projétil.${comKousenReal ? " Kousens já preparadas (não ocupam compartimentos de kousens)." : ""}${danoTabela != null ? ` Dano de arma da versão comum (Tabela de Armas, LB p. 137–138): ${danoTabela}.` : " Dano de arma não listado na Tabela de Armas — informe à mão."}`,
        tipo: "Arma criada (Criar Arma)",
        armaId: entradaArma?.id ?? "",
        snsId: entradaArma ? `sns.arma.${entradaArma.id}` : "",
        categoria,
        quantidade: 1,
        danoArma: danoFinal,
        alcance: 0,
        compartimentos: 1,
        todo: ""
      }
    }]);
    const item = criado?.[0] ?? null;
    await ChatMessage.create({
      content: `<p><strong>Criar Arma</strong> — ${escaparHtmlChat(nomeArma)} criada (${categoria}${pesada ? ", pesada" : ""}${armaFogo ? ", arma de fogo" : ""}${comKousenReal ? ", com kousens preparadas" : ""}). Custo: ${custo} de chakra. Duração: ${duracao}. Um uso cria armas/munições suficientes para preencher um compartimento (LB p. 95–96).</p>`,
      speaker: ChatMessage.getSpeaker({ actor: this })
    });
    return item;
  }
}

/** Item do Shinobi no Sho (jutsu, equipamento, talento, hijutsu). */
export class ShinobiItem extends Item {
  /**
   * v2.41.0 (bloco 1) — Criação de item à mão com escolha de subtipo
   * (desenho-fichas-item-v2410.md §3): o diálogo pergunta nome +
   * subtipo (arma, armadura, ferramenta/consumível, munição,
   * dispositivo, genérico, aptidão, aptidão restrita, técnica/jutsu
   * básico, hijutsu/clã) e pré-preenche type/tipo/categoria/classe
   * do preset — o item já nasce na ficha certa, sem tipo de documento
   * novo. Poder comum/efeito não têm preset: nascem do catálogo
   * (arrastar do compêndio / diálogo de escolher efeitos). Criação
   * embutida ou em compêndio segue o diálogo do núcleo.
   */
  static async createDialog(data = {}, options = {}) {
    if (options?.parent || options?.pack || !foundry?.applications?.api?.DialogV2) {
      return super.createDialog(data, options);
    }
    const opcoesHtml = PRESETS_CRIACAO_ITEM.map((preset) =>
      `<option value="${preset.id}">${preset.rotulo}</option>`).join("");
    const resultado = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.localize("SHINOBI.Item.CriarItem") },
      content: `<form>
        <p><label>${game.i18n.localize("SHINOBI.Nome")} <input type="text" name="nome" value="${escaparHtmlChat(data.name ?? "")}" autofocus /></label></p>
        <p><label>${game.i18n.localize("SHINOBI.Item.Subtipo")} <select name="subtipo">${opcoesHtml}</select></label></p>
      </form>`,
      modal: true,
      rejectClose: false,
      ok: { label: game.i18n.localize("SHINOBI.Item.Criar") }
    }).catch(() => null);
    if (!resultado) return null;
    const preset = presetCriacaoItem(resultado.subtipo) ?? PRESETS_CRIACAO_ITEM[0];
    const nome = (resultado.nome ?? "").trim() || preset.rotulo;
    const criado = await this.create({
      name: nome,
      type: preset.type,
      img: preset.img,
      system: { ...preset.system },
      ...(options?.folder ? { folder: options.folder } : {})
    }, options);
    criado?.sheet?.render({ force: true });
    return criado;
  }

  /**
   * Usar um jutsu: debita o chakra (regra geral: custo = nível usado,
   * LB p. 84–86; custo explícito vence) e, se houver teste de acerto,
   * rola o ataque com o dano base do tipo informado no item.
   * Sem chakra suficiente, nada é debitado nem rolado.
   */
  /**
   * Usa um jutsu/hijutsu (cobra chakra/Vitalidade e rola o teste).
   * @param {{elementoOponente?:string, meteorosMirado?:boolean}} opts
   *   elementoOponente: elemento da técnica oposta no confronto
   *   (LB p. 90) — escolhido pelo jogador no HUD (o sistema não sabe
   *   sozinho qual técnica o oponente está usando para se
   *   defender/anular). Sem ele, o confronto não se aplica.
   *   meteorosMirado (v2.36.0): só para o efeito Meteoros — mirar em
   *   criaturas específicas (alvos marcados com T) custa −3 de
   *   precisão e nega Esquiva/Antecipar ao alvo (LB p. 108); a
   *   escolha é a caixa no HUD/ficha, ao lado do item.
   */
  async usar(opts = {}) {
    const actor = this.actor;
    if (!actor) {
      ui.notifications.warn("Este item não pertence a um personagem.");
      return false;
    }
    // v1.2.0 — Arma de fogo: usar o equipamento dispara com ele
    // (teste de CD, dano, recarga e Falha de Pólvora em rollDisparo).
    if (this.type === "equipamento" && (this.system?.armaFogoId ?? "")) {
      await actor.rollDisparo(this);
      return true;
    }
    // v1.3.0 — Ferramenta Shinobi Utilitária: usar o equipamento usa
    // a ferramenta (ataque de CD p/ Boleadeira/Rede; efeito no chat
    // p/ bombas, Estrepes e Tarja — ver rollUsarFerramenta).
    if (this.type === "equipamento" && (this.system?.ferramentaId ?? "")) {
      await actor.rollUsarFerramenta(this);
      return true;
    }
    if (this.type !== "jutsu" && this.type !== "hijutsu") return true;
    // v2.55.0 — técnica restrita materializada: uso pelo fluxo do
    // container/clã (gate escolha/nível/aptidão/par), nunca solto.
    if ((this.system?.efeitoRestritoId ?? "").trim()) {
      const res = await actor.usarEfeitoClaHijutsu(this.system.efeitoRestritoId.trim(), opts);
      if (res && !res.ok && res.motivo) ui.notifications.warn(res.motivo);
      return !!res?.ok;
    }

    const sys = this.system;
    // v2.3.0 — Selos de mão (LB p. 86): o selo é um pré-requisito — a
    // técnica usa selos ou não (campo `selos` do jutsu, padrão: sim).
    // Se o ator não pode fazer selos (Amputado sem Mestre dos Selos +
    // Prestidigitação 14; Modo/Forma Bijuu; mãos ocupadas), a técnica
    // nem começa: avisa e retorna antes de gastar chakra. Aplica-se só
    // a itens do tipo jutsu — hijutsus não têm campo `selos` no schema
    // (a regra vive no texto da mecânica, ex.: "sem selos") — TODO.
    if (this.type === "jutsu" && (sys.selos ?? true)) {
      const selos = actor.podeFazerSelos();
      if (!selos.pode) {
        ui.notifications.warn(`Não é possível usar ${this.name}: ${selos.motivo}`);
        return false;
      }
    }
    let nivel = this.type === "hijutsu" ? (sys.nivel ?? 0) : (sys.nivelComprado ?? 0);
    // v2.7.0 — Poderes comuns (LB p. 91–123; GAS p. 48–55): o item jutsu
    // carrega o `efeitoId` do catálogo (PODERES_COMUNS); o custo vem do
    // efeito (nível usado, fixo, 2+nível, 3×nível ou "variavel" — nesse
    // caso o jogador paga o que o texto descreve; o custo debitado aqui
    // é 0 e o aviso sai no chat).
    const efeito = this.type === "jutsu" ? efeitoComumPorId(sys.efeitoId ?? "") : null;
    let poderDonoId = ""; // v2.94.0 — dono p/ dano/dureza do livro
    // v3.10.0 — Canhão sem custo (LB p. 95): escolha nas opções
    // (Shift+clique) ou opts.canhaoSemCusto; vale só com poder Nv 2+.
    let canhaoSemCusto = efeito?.id === "canhao" && !!opts?.canhaoSemCusto;
    // v2.53.0 — diálogo de uso comum: pendente/não escolhido não
    // rola (motivo); nível usado é escolha transitória do diálogo
    // (ou opts.nivelUsado), ≤ comprado, e NÃO grava no item — vai
    // para a nota/cartão. HUD, aba Poderes e ficha do efeito passam
    // por aqui: mesmo fluxo.
    if (efeito) {
      // v2.63.2 — dono do efeito: poderId do item (Canhão Katon) ou
      // natureza elemental com o efeito escolhido; senão o catálogo.
      const donoDeclarado = (sys.poderId ?? "").trim();
      const naturezaEfeito = naturezaItemPoder(this);
      const grupoDono = typeof actor.gruposPoderes === "function"
        ? actor.gruposPoderes().find((g) => g.efeitos?.some((e) => e.id === this.id)) : null;
      poderDonoId = donoDeclarado
        && efeitosEscolhiveisPoderComum(donoDeclarado).some((e) => e.id === efeito.id)
        ? donoDeclarado
        : grupoDono?.poderId
          ?? (naturezaEfeito && efeitosEscolhiveisPoderComum(naturezaEfeito).some((e) => e.id === efeito.id)
            ? naturezaEfeito : efeito.poderId);
      const comprado = typeof actor.nivelPoderComum === "function"
        ? actor.nivelPoderComum(poderDonoId) : 0;
      const grupo = typeof actor.gruposPoderes === "function"
        ? actor.gruposPoderes().find((g) => g.poderId === poderDonoId) : null;
      const estado = estadoEscolhaPoderComum(poderDonoId, {
        nivel: comprado || grupo?.nivel || 1,
        escolhidos: grupo?.efeitosEscolhidos ?? [],
        efeitosItems: grupo?.efeitos ?? [this], escolhas: grupo?.escolhasPoder ?? null });
      const conhecido = estado.modelo === "tecnicas-ganhas"
        ? estado.porNivel.includes(efeito.id) : estado.escolhidos.includes(efeito.id);
      if (!conhecido) {
        ui.notifications.warn(estado.modelo === "tecnicas-ganhas"
          ? `${this.name}: técnica ganha no Nv ${efeito.nivel} do poder — poder comprado no Nv ${comprado || grupo?.nivel || 1}; não rola ainda.`
          : `${this.name}: escolha pendente/não escolhido no poder — escolha os efeitos na ficha do poder antes de rolar.`);
        return false;
      }
      if (opts?.nivelUsado != null) nivel = opts.nivelUsado;
      else if (opts?.nivelUsadoHud !== undefined && !opts?.abrirOpcoesUso) {
        // v3.6.0 — caixa do HUD: clique usa direto no nível
        // informado (vazio = máximo comprado), clamp silencioso.
        nivel = resolverNivelUsadoHud({ informado: opts.nivelUsadoHud,
          minimo: efeito.nivel ?? 1, comprado: comprado || 10 }).nivel;
      }
      else if (decidirDialogoUso({ minimo: efeito.nivel ?? 1,
        comprado: comprado || 10, nivelInformado: opts?.nivelUsadoHud,
        abrirOpcoes: !!opts?.abrirOpcoesUso,
        semDialogoUso: !!opts?.semDialogoUso }).abrir) {
        const escolhido = await abrirDialogoUsoPoder({
          titulo: this.name, minimo: efeito.nivel ?? 1,
          comprado: comprado || 10, padrao: resolverNivelUsadoHud({ informado: opts?.nivelUsadoHud, minimo: efeito.nivel ?? 1, comprado: comprado || 10 }).nivel,
          opcaoSemCusto: efeito.id === "canhao" && (comprado || 0) >= 2,
          preview: (n, semCusto) => {
            const pv = previewUsoPoderComum(efeito, { nivelUsado: n, comprado: comprado || 10,
              espirito: actor.atributo("esp"), inteligencia: actor.atributo("int"), poderDonoId,
              capacidade: actor.temTalentoId("capacidade"), canhaoSemCusto: semCusto });
            const ex = pv.execucao;
            return [`Nível usado ${pv.nivelUsado} (comprado ${pv.comprado})`,
              pv.chakraVariavel ? "Chakra: variável — pague o que o texto descreve" : `Chakra: ${pv.chakra}`,
              ...(pv.danoBase !== null ? [`Dano base: ${pv.danoBase} (bônus da ficha entram na rolagem)`] : []),
              ...(pv.difResistencia !== null ? [`Dif de resistência: ${pv.difResistencia}`] : []),
              `Execução: ${ex.acao || "ver texto"} · alcance ${ex.alcance || "ver texto"} · alvo ${ex.alvo || "ver texto"}${ex.area ? " (área)" : ""} · duração ${ex.duracao || "ver texto"}`,
              ex.selos ? "Selos de mão: exige" : "Selos de mão: não exige"];
          } });
        if (escolhido === null) return false;
        if (typeof escolhido === "object") { nivel = escolhido.nivelUsado; canhaoSemCusto = !!escolhido.semCusto; }
        else nivel = escolhido;
      }
      // Sem custo só com o poder no Nv 2+ (LB p. 95); abaixo, paga normal.
      if (canhaoSemCusto && (comprado || 0) < 2) {
        ui.notifications.warn(`${this.name}: Canhão sem custo exige o poder no Nv 2+ (LB p. 95) — usando com custo normal.`);
        canhaoSemCusto = false;
      }
      const preso = nivelUsadoValido(nivel,
        { minimo: efeito.nivel ?? 1, comprado: comprado || 10 });
      if (preso !== nivel) {
        ui.notifications.warn(`${this.name}: nível usado ${nivel} fora do permitido (${efeito.nivel}–${comprado || 10}) — usando Nv ${preso}.`);
        nivel = preso;
      }
    }
    // v2.36.0 — Meteoros mirado (LB p. 108): a escolha só vale para
    // o efeito Meteoros e exige criaturas específicas marcadas com
    // T. Sem alvo marcado, avisa e retorna ANTES de gastar chakra —
    // mirar em ninguém não é o modo do livro; desmarque a caixa para
    // usar em área comum.
    const meteorosMirado = efeito?.id === "meteoros" && !!opts?.meteorosMirado;
    if (meteorosMirado && !(game.user?.targets?.size > 0)) {
      ui.notifications.warn("Meteoros mirado (LB p. 108): marque as criaturas específicas com T antes de usar — ou desmarque a caixa para usar em área comum.");
      return false;
    }
    // v2.68.0 — jutsu básico/manual usa direto (sem escolha);
    // Shift+clique abre as opções (diálogo de confirmação).
    if (!efeito && this.type === "jutsu" && decidirDialogoSimples({ abrirOpcoes: !!opts?.abrirOpcoesUso, semDialogoUso: !!opts?.semDialogoUso }).abrir) {
      const basico = basicoPorId(idBasicoItem(this));
      const custoPrevio = basico?.custoChakra ?? ((sys.custoChakra ?? 0) > 0 ? sys.custoChakra : nivel);
      const confirmou = await abrirDialogoUsoSimples({
        titulo: this.name,
        linhas: [
          basico ? `Jutsu básico Rank ${basico.rank}` : "Técnica manual",
          `Ação: ${basico?.acao || sys.acao || "ver texto"} · alcance ${basico?.alcance || sys.alcance || "ver texto"} · duração ${basico?.duracao || sys.duracao || "ver texto"}`,
          custoPrevio === null ? "Chakra: variável — pague o que o texto descreve" : `Chakra: ${custoPrevio} (saldo ${actor.system.recursos.chakra.value ?? 0})`,
          basico?.nota ?? sys.descricao ?? ""
        ] });
      if (!confirmou) return false;
    }
    // v3.15.0 — gate Ninja Médico: requisito fechado trava antes do custo.
    if (efeito) {
      const gateMedico = gateNinjaMedico({
        tem: actor.temTalentoId("ninjaMedico") || actor.temAptidao("ninjaMedico"),
        poderId: poderDonoId || efeito.poderId, efeitoId: efeito.id });
      if (!gateMedico.ok) { ui.notifications.warn(gateMedico.aviso); return false; }
    }
    if (efeito && (efeito.id === "iryouCura" || efeito.id === "shousen")) {
      const paciente = actor._alvoMirado?.() ?? actor;
      if (!ShinobiActor.usuarioPodeControlarAtor(paciente)) {
        ui.notifications.warn(`Cura: ${paciente.name} é de outro jogador — nada foi gasto; peça ao dono ou ao mestre.`);
        return false;
      }
    }
    let custo = (sys.custoChakra ?? 0) > 0 ? sys.custoChakra : nivel;
    if (efeito) {
      const custoEfeito = custoChakraEfeito(efeito, nivel);
      custo = custoEfeito === null ? 0 : custoEfeito;
    }
    if (canhaoSemCusto) custo = 0; // LB p. 95
    // v3.15.0 — meta de controle ativa: prévia p/ o custo (Controle
    // −3, mín. 1); consumo só depois do pagamento (técnica que nem
    // começa não expira a meta). Contexto só de parâmetro estruturado.
    const contextoMeta = {
      custo, poderId: poderDonoId || efeito?.poderId || "",
      efeitoId: efeito?.id ?? "", dano: efeito ? efeito.dano !== "nenhum" : (sys.danoBaseTipo ?? "") === "ninpou",
      dureza: ["barreira", "prisaoDeAgua", "nevoa", "nuvem"].includes(efeito?.id ?? ""),
      resistencia: !!efeito?.resistencia,
      temArea: efeito ? efeitoEmArea(efeito) : false,
      temAlcanceDistancia: (sys.habilidadeTeste ?? "") === "cd"
        && !["pessoal", "toque", ""].includes((sys.alcance ?? "").trim().toLowerCase()),
      duracao: efeito?.duracao ?? sys.duracao ?? "",
      modificaDanoCorporal: ["energizar"].includes(efeito?.id ?? ""),
      mecanismo: !!opts?.mecanismo, semBeneficios: canhaoSemCusto,
      difComum: 9 + nivel + Math.ceil(actor.atributo("esp") / 2) };
    const previaMeta = actor._previaMetaTecnica(contextoMeta);
    if (previaMeta.custoDelta && custo > 0)
      custo = Math.max(1, custo + previaMeta.custoDelta);
    // v2.20.0 — Corpulência (Akimichi, LB p. 150–151): com a opção do
    // HUD (opts.pagarComVitalidade), o custo de chakra da técnica é
    // pago em Vitalidade, 2 Vit por 1 chakra, "durante a execução de
    // uma técnica". Só o custo de chakra converte — o custoVitalidade
    // do item (ex.: Jinchuuriki) continua debitado separadamente
    // abaixo. O débito é direto (pagarVitalidade), sem passar pela
    // Absorção: custo não é dano. Sem Vitalidade suficiente, avisa e
    // a técnica nem começa (mesmo padrão do SemChakra).
    let pagoComVitalidade = false;
    if (opts?.pagarComVitalidade && actor.temCorpulencia() && custo > 0) {
      const custoVit = 2 * custo;
      if (!(await actor.pagarVitalidade(custoVit))) {
        ui.notifications.warn(`Vitalidade insuficiente: queimar calorias custa ${custoVit} de Vitalidade para ${custo} de chakra (Corpulência, LB p. 150–151).`);
        return false;
      }
      pagoComVitalidade = true;
    }
    if (!pagoComVitalidade) {
      const ok = await actor.gastarChakra(custo);
      if (!ok) {
        ui.notifications.warn(game.i18n.localize("SHINOBI.SemChakra"));
        return false;
      }
    }
    const metaRes = await actor._consumirMetaTecnica(contextoMeta);
    const notaMeta = metaRes.notas.join(" ");
    // Custo em Vitalidade (só quando o livro prevê — ex.: Jinchuuriki).
    // Jinchuuriki (H1 p. 22–52): ao ativar Manto ou Modo Bijuu, dano na
    // Vitalidade = nível usado; Presença e Forma não causam dano (salvo
    // transformação forçada). O custoVitalidade do item é o débito.
    // v2.1.0 — Controle Total (H1 p. 23): sem dano na Vitalidade em
    // nenhum modo — o custoVitalidade não é debitado. Cura da Raposa
    // sem Controle Total (H1 p. 51): custos e danos na Vitalidade
    // pelo uso do poder são reduzidos à metade.
    if ((sys.custoVitalidade ?? 0) > 0) {
      let custoVit = sys.custoVitalidade;
      if (this.type === "hijutsu" && idHijutsuItem(this) === "jinchuuriki") {
        if (actor.temControleTotal()) {
          custoVit = 0;
        } else if (actor.bijuuJinchuuriki()?.id === "kyuubi" && (actor.jinchuuriki().nivel ?? 0) >= 2) {
          custoVit = Math.ceil(custoVit / 2);
        }
      }
      if (custoVit > 0) await actor.gastarVitalidade(custoVit);
    }

    // v2.7.0 — rotas próprias dos poderes comuns: Iryou (cura por turno)
    // e In'yu Shoumetsu (cura instantânea) não rolam ataque — o custo de
    // chakra do Iryou já foi debitado acima; o In'yu cobra o próprio
    // custo (1 por 2 de Vit) dentro de rollInyuShoumetsu.
    if (efeito) {
      if (efeito.id === "iryouCura" || efeito.id === "shousen") {
        await actor.rollCuraIryou(nivel);
        return true;
      }
      if (efeito.id === "inyuShoumetsu") {
        await actor.rollInyuShoumetsu(opts?.danoRecebido ?? 0);
        return true;
      }
    }

    // v2.2.0 — Confronto de Elementos (LB p. 90): o elemento do poder
    // usado vem da natureza estruturada/catálogo (campo `elemento`
    // aposentado na v2.56.0); poderes das Bijuus usam o elemento do
    // poder (ex.: Yonbi Youton → youton, com a exceção de
    // desvantagem contra Suiton); hijutsus resolvem pela exceção do
    // nome (Jiton II, Sabaku, Névoa).
    const elementoOponente = normalizarElemento(opts?.elementoOponente);
    const bijuuPoder = poderBijuuDoItem(this);
    const elemento = bijuuPoder
      ? (elementoDoPoderBijuu(bijuuPoder.id) ?? naturezaItemPoder(this))
      : naturezaItemPoder(this);
    // v3.46.0 (Onda 37): exceção pelo nome só legado sem id de
    // origem — id de outra origem não vira exceção pelo nome.
    const temIdOrigem = !!(this.system?.hijutsuId || this.system?.claId
      || this.system?.poderId || this.system?.efeitoId);
    const excecaoPorNomeLegado = temIdOrigem ? null : excecaoConfrontoPorNome(this.name);
    const excecaoConfronto = bijuuPoder
      ? (excecaoConfrontoElemental(bijuuPoder.id) ?? excecaoPorNomeLegado)
      : excecaoPorNomeLegado;
    const confronto = elementoOponente
      ? confrontoElementalComExcecao(elemento, elementoOponente, excecaoConfronto)
      : "neutro";
    // Nome exibido no confronto: o elemento, ou o nome do poder quando
    // ele não tem elemento próprio (ex.: Jiton — a exceção vem do nome).
    const nomeConfronto = elemento ? nomeElemento(elemento) : this.name;
    const notaConfronto = (elementoOponente && confronto !== "neutro")
      ? (confronto === "desvantagem"
        ? `Confronto de Elementos (LB p. 90): ${nomeConfronto} em desvantagem contra ${nomeElemento(elementoOponente)} — dureza e dano reduzidos pela metade.`
        : `Confronto de Elementos (LB p. 90): ${nomeConfronto} tem vantagem sobre ${nomeElemento(elementoOponente)} — a dureza e o dano do oponente são reduzidos pela metade (o mestre aplica no lado dele).`)
      : "";

    const teste = sys.habilidadeTeste || "nenhum";
    // v2.3.0 — Teste de Combate Próximo (LB p. 40; LB p. 87): técnica de
    // alcance à distância usada com um inimigo no alcance corpo-a-corpo
    // (normalmente 1 m) exige teste de Concentração (Dif 3 + nível de CC
    // do inimigo de maior precisão) — ou −3 de precisão no teste de CD,
    // à escolha do jogador. O teste vem DEPOIS do gasto de chakra: se
    // falhar, a técnica falha e os custos pagos são perdidos (LB p. 40).
    // Vale para CD e para técnicas sem teste de acerto de alcance à
    // distância (Pessoal/Toque não precisam — o inimigo já está perto).
    // CC (toque/corpo-a-corpo) também não precisa: o corpo-a-corpo é o
    // alcance normal dele. O jogador marca "combate próximo" no HUD.
    let bonusPrecisaoCombateProximo = 0;
    if (opts?.combateProximo) {
      const alcance = (sys.alcance ?? "").trim().toLowerCase();
      const alcanceDistancia = alcance !== "" && alcance !== "pessoal" && alcance !== "toque";
      if (teste === "cd" || (teste === "nenhum" && alcanceDistancia)) {
        const cp = await actor.rollTesteCombateProximo(opts.ccInimigo ?? 0, { aceitarMenos3: !!opts.aceitarMenos3 });
        if (!cp.usarMenos3 && !cp.passou) return false;
        if (cp.usarMenos3) bonusPrecisaoCombateProximo = -3;
      }
    }
    if (teste === "cc" || teste === "cd") {
      // Dif do alvo = 9 + precisão do alvo (LB p. 249). Contra Esquiva,
      // Dif = 9 + ESQ do alvo (LB p. 255–256). Se houver um token
      // mirado, usa a Esquiva dele; sem alvo, não inventa Dif nenhuma.
      // v2.14.0 — mesma conta de _difAlvoMirado() do ator: uma só fonte.
      // v2.31.0 — com o tipo correto: o −2 de Fintado vale só em CC
      // (LB p. 263); antes, o padrão "cc" o aplicava também a técnicas
      // de CD. Sem alvo, segue null (sem Dif inventada).
      // v2.36.0 — no Meteoros mirado a Dif de Esquiva não é a
      // referência (o alvo não pode esquivar, LB p. 108): sem Dif
      // inventada; no fluxo, quem decide é a defesa anunciada
      // (Técnica/aliado) ou o sucesso automático.
      const difAlvo = meteorosMirado ? null : actor._difAlvoMirado(teste);
      let danoBase;
      let danoFixo = 0;
      if (sys.danoBaseTipo === "corporal") danoBase = actor.danoBaseCorporal(sys.danoArma ?? 0);
      else if (sys.danoBaseTipo === "distancia") danoBase = actor.danoBaseDistancia(sys.danoArma ?? 0);
      else if (sys.danoBaseTipo === "fixo") { danoBase = 0; danoFixo = sys.danoFixo ?? 0; }
      else if (efeito) {
        // v2.7.0 — dano do efeito comum (LB p. 91–123): o dano "comum"
        // usa danoBaseNinpou (que já soma Capacidade, salvo efeito
        // exclusivo); os demais códigos usam danoBaseEfeitoComum + o
        // bônus de dano do elemento (Fuuton/Katon +2, Raiton +1),
        // exceto Meteoros, Colisão de Ondas e Rasengan Elemental.
        if (efeito.dano === "comum") {
          danoBase = actor.danoBaseNinpou(nivel, !efeito.exclusivo) + (efeito.exclusivo ? 0 : (poderComumPorId(poderDonoId)?.danoAdicional ?? 0));
        } else {
          danoBase = danoBaseEfeitoComum(efeito.id, nivel, actor.atributo("esp"));
          danoFixo = danoFixoEfeitoComum(efeito.id, nivel);
          if (canhaoSemCusto) {
            // LB p. 95: metade, sem acumular benefícios (elemento,
            // Capacidade, aptidões e poderes ficam fora).
            danoBase = Math.floor(danoBase / 2);
          } else if (!["meteoros", "colisaoDeOndas"].includes(efeito.id) && !efeito.exclusivo) {
            danoBase += bonusDanoElemento(elemento);
            // Capacidade (LB p. 244): +1 também neste ramo (Canhão).
            if (danoBase > 0 && actor.temTalentoId("capacidade")) danoBase += 1;
          }
        }
        // Chakra no Mesu: dano letal 2 por nível usado (LB p. 120–121).
        if (efeito.id === "chakraNoMesu") danoBase = 2 * nivel;
      } else {
        danoBase = actor.danoBaseNinpou(nivel);
        // v2.0.0 — Yonbi Youton (GAS p. 102): todo efeito causa +2 de dano.
        if (bijuuPoder?.id === "yonbiYouton") danoBase += 2;
      }
      if (metaRes.danoBaseDelta) danoBase = Math.max(0, danoBase + metaRes.danoBaseDelta);
      // v2.2.0 — em desvantagem, o dano base cai pela metade
      // (arredonda para cima, regra geral de arredondamento, LB).
      let notaDanoConfronto = notaConfronto;
      if (confronto === "desvantagem") {
        const antes = danoBase;
        danoBase = valorComConfrontoElemental(danoBase, elemento, elementoOponente, excecaoConfronto).valor;
        notaDanoConfronto = `Confronto de Elementos (LB p. 90): ${nomeConfronto} em desvantagem contra ${nomeElemento(elementoOponente)} — dano base reduzido pela metade (${antes} → ${danoBase}).`;
      }
      // v2.7.0 — Rasengan Elemental (LB p. 123): dano colateral — o
      // usuário sofre o dano base com grau 1 (o mestre aplica; Senpou
      // Rasengan evita o colateral).
      const notaEfeito = efeito?.id === "rasenganElemental"
        ? "Rasengan Elemental (LB p. 123): dano colateral — o usuário sofre o dano base com grau 1 (o mestre aplica; Senpou Rasengan evita). Explosão de 10 m ao redor do alvo direto."
        : "";
      // v2.20.0 — mostra o pagamento em Vitalidade no chat da rolagem.
      const notaMeteoros = meteorosMirado
        ? "Meteoros mirado em criaturas específicas (LB p. 108): −3 de precisão no teste de acerto; o alvo não pode se defender com Esquiva ou Antecipar. Continua ataque em área (Bloqueio impossível, LB p. 86). A distribuição dos seis meteoros entre os alvos e a sobreposição de explosões são manuais (cada meteoro: 1 de dano fixo por nível usado)."
        : "";
      const notaNivelUsado = efeito ? `Nível usado ${nivel} (escolha deste uso).${canhaoSemCusto ? " Canhão sem custo de chakra (poder Nv 2+, LB p. 95): dano pela metade, sem acumular benefícios de outros efeitos, aptidões e poderes." : ""}` : "";
      const notaPagamento = pagoComVitalidade
        ? `Queimar calorias (Corpulência, LB p. 150–151): ${2 * custo} de Vitalidade pagos no lugar de ${custo} de chakra.`
        : "";
      // v2.31.0 — o `usar()` retorna o resultado da rolagem direta
  // (rollAtaque) ou do fluxo ({ fluxo: true, mensagemId }), como os
  // demais retornos do método (true/false) — os chamadores (HUD,
  // ficha) ignoram o retorno hoje, mas ele deixa o roteamento
  // testável e o chamador saber se houve prompt.
  // v2.31.0 — com alvo mirado (ator do sistema), a técnica passa
      // pelo fluxo ataque-vs-defesa (LB p. 249–250, 255–256, 266–267):
      // o alvo anuncia a defesa antes de rolar — Esquiva, Antecipar,
      // Bloqueio (só com arma capaz contra poder, LB p. 87; impossível
      // contra área, LB p. 86) e Defender com Técnica (LB p. 266–267),
      // mais a defesa de aliado (Barreira/Repelir/Ajudar Aliado,
      // v2.30.0). O chakra já foi pago acima (LB p. 86: pago 1× ao
      // iniciar, sem devolução se falhar) — o prompt vem depois do
      // pagamento. A nota de confronto é fundida em `nota` porque o
      // fluxo só leva `nota` (via preparo.notaFinal); sem o fluxo, ela
      // continua separada como antes. Sem alvo — ou alvo de outro
      // sistema — a rolagem direta continua (comportamento anterior).
      const defensor = actor._alvoMirado();
      const emArea = efeito ? efeitoEmArea(efeito) : false;
      const podeFluxo = defensor && typeof defensor.validarDefesa === "function" && typeof defensor.difDefesaContra === "function";
      // v2.34.0 — ataque em área com VÁRIOS alvos marcados com T:
      // prompt multi-alvo (LB p. 89, 256) — um prompt por alvo,
      // todos anunciam antes de rolar, um único teste de acerto.
      // Com um alvo só, o fluxo é o da v2.31.0, sem mudança.
      // Técnica que não é de área com vários T continua pelo alvo
      // mirado (projéteis em sequência defendem separado — TODO).
      const defensoresArea = emArea ? actor._alvosMiradosFluxo() : [];
      if (defensoresArea.length >= 2) {
        return await actor.iniciarFluxoAreaMultiAlvo(teste, { difAlvo, danoBase, danoFixo, label: this.name, poder: this.name, bonusPrecisao: bonusPrecisaoCombateProximo + (meteorosMirado ? -3 : 0), nota: [notaNivelUsado, notaMeta, notaDanoConfronto, notaEfeito, notaMeteoros, notaPagamento].filter(Boolean).join(" "), area: true, meteorosMirado, defensores: defensoresArea, ajusteGrau: metaRes.grauDelta, motivoAjusteGrau: metaRes.grauDelta ? "Técnica Poderosa" : "" });
      } else if (podeFluxo) {
        return await actor.iniciarFluxoAtaqueDefesa(teste, { difAlvo, danoBase, danoFixo, label: this.name, poder: this.name, bonusPrecisao: bonusPrecisaoCombateProximo + (meteorosMirado ? -3 : 0), nota: [notaNivelUsado, notaMeta, notaDanoConfronto, notaEfeito, notaMeteoros, notaPagamento].filter(Boolean).join(" "), area: emArea, meteorosMirado, defensor, ajusteGrau: metaRes.grauDelta, motivoAjusteGrau: metaRes.grauDelta ? "Técnica Poderosa" : "" });
      } else {
        return await actor.rollAtaque(teste, { difAlvo, danoBase, danoFixo, vitimaId: defensor?.id ?? null, vitimaUuid: defensor?.uuid ?? null, label: this.name, poder: this.name, notaConfronto: notaDanoConfronto, bonusPrecisao: bonusPrecisaoCombateProximo + (meteorosMirado ? -3 : 0), nota: [notaNivelUsado, notaMeta, notaEfeito, notaMeteoros, notaPagamento].filter(Boolean).join(" "), ajusteGrau: metaRes.grauDelta, motivoAjusteGrau: metaRes.grauDelta ? "Técnica Poderosa" : "" });
      }
    } else {
      // Técnica sem teste de acerto (ex.: defensiva): o confronto
      // vale para a dureza — a dureza padrão do poder é nível usado +
      // Espírito÷2 (LB p. 91–95); em desvantagem, cai pela metade.
      let conteudoExtra = "";
      if (notaConfronto) {
        conteudoExtra = `<p>${escaparHtmlChat(notaConfronto)}</p>`;
        if (confronto === "desvantagem") {
          const durezaPadrao = actor.danoBaseNinpou(nivel, false);
          const durezaEfetiva = valorComConfrontoElemental(durezaPadrao, elemento, elementoOponente, excecaoConfronto).valor;
          conteudoExtra += `<p>Dureza padrão do poder ${durezaPadrao} (nível + Espírito÷2, LB p. 91) → <strong>${durezaEfetiva}</strong> com a desvantagem.</p>`;
        }
      }
      // v2.7.0 — informação do efeito comum: resistência, Dif de Magen,
      // dureza do poder (Doton +2) e custo variável.
      if (efeito) {
        if (efeito.poderId === "magen") {
          const dif = difResistenciaMagen(nivel, actor.atributo("int"));
          conteudoExtra += `<p>Genjutsu (LB p. 233): o alvo testa Inteligência contra Dif <strong>${dif}</strong> (9 + nível + Inteligência ÷ 2; capanga +3). Toque: CC, Dif ${8 + 2 * nivel}. Notar a partir do 2º turno; cancelar com Kai ou dano ≥ dobro do custo de chakra do genjutsu.</p>`;
        } else if (efeito.resistencia) {
          const dif = difResistenciaEfeito(efeito, nivel, actor.atributo("esp"))
            + metaRes.difResistenciaDelta;
          conteudoExtra += `<p>Resistência: teste de ${efeito.resistencia.teste} contra Dif <strong>${dif}</strong> (${efeito.fonte}).</p>`;
        }
        if (efeito.custo === "variavel") {
          conteudoExtra += `<p>Custo de chakra variável — pague o que o texto do efeito descreve (${efeito.fonte}); o sistema não debitou chakra por este uso.</p>`;
        }
        if (!notaConfronto && ["barreira", "prisaoDeAgua", "nevoa", "nuvem"].includes(efeito.id)) {
          const dureza = durezaPoderComum(poderDonoId, nivel, actor.atributo("esp"))
            + metaRes.durezaDelta;
          const extra = poderComumPorId(poderDonoId)?.durezaAdicional ? " + 2 (Doton)" : "";
          conteudoExtra += `<p>Dureza do poder: <strong>${dureza}</strong> (nível + Espírito ÷ 2${extra}, ${efeito.fonte}).</p>`;
        }
      }
      if (notaMeta) conteudoExtra += `<p>${escaparHtmlChat(notaMeta)}</p>`;
      if (metaRes.difPericiaDelta)
        conteudoExtra += `<p>Testes de Perícia para resistir/se livrar: Dif +${metaRes.difPericiaDelta} (Técnica Elevada, LB p. 75).</p>`;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        flavor: pagoComVitalidade
          ? `${this.name} — ${2 * custo} de Vitalidade (queimar calorias, LB p. 150–151)`
          : `${this.name} — ${efeito ? `Nv usado ${nivel} · ` : ""}${custo} de Chakra`,
        content: (sys.descricao || "") + conteudoExtra + (efeito ? botaoAplicarEfeitoPoder() : ""),
        flags: { "shinobi-no-sho": { itemId: this.id, custoChakra: custo,
          ...(efeito ? { tipo: "efeito-poder-aplicavel", atorId: actor.id, nome: efeito.nome,
            img: this.img ?? "", descricao: efeito.descricao ?? "",
            efeitoId: efeito.id, poderId: efeito.poderId, origemTipo: "", origemId: "",
            nivelUsado: nivel } : {}) } },
        messageMode: "public"
      });
    }
    return true;
  }
}
