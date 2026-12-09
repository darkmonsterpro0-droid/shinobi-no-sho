# Tabela de regras — Shinobi no Sho v1.0.0 (regras da base v0.4.0, renumerada)

Formato: campo | fórmula/regra | livro + página | onde está no código.
Fontes: LB = Livro Básico 4.1.b; GAS = Guia Avançado 10 Anos (2026);
H1 = Livro de Hijutsus 4.1.b; H2 = Hijutsus Vol. 2 (2026).
Guia Avançado prevalece em divergência. "Não consta" = sem regra nos
livros ou na planilha — ver TODO no README.

## Recursos — Vida e Chakra

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Vida (Vitalidade) atual/máx. | Máx. = 10 + 3×Vigor + 5×NC. Ex.: Sasuke NC 4, Vig 1 → 33 | LB p. 20, 258–259 | `module/data/actor.mjs` → `prepareDerivedData()` (`recursos.vitalidade.max`); ficha (barra) e token (`system.json` → `primaryTokenAttribute`) |
| Chakra atual/máx. | Máx. = 10 + 3×Espírito. NC não entra. Ex.: Sasuke Esp 2 → 16 | LB p. 20, 260 | `actor.mjs` (`recursos.chakra.max`); ficha (barra) e token (`secondaryTokenAttribute`) |
| Faixa de Vitalidade | 0 = fora de combate; −1 a −10 inconsciente; −11 a −20 morrendo; ≤ −21 morto | LB p. 258–259 | `actor.mjs` (`derivados.faixaVitalidade`); `documents.mjs` (`faixaDeVitalidade`); ficha e HUD |
| Cura natural | Noite ≥ 8 h: Vit 10 + 2×Vig; Chakra 5 + 2×Esp; interrupção impede | LB p. 259–260 | Não automatizada — manual pelo mestre (TODO) |
| Chakra 0 | Exausto até recuperar ≥ 1 | LB p. 260 | Não automatizada — manual (TODO) |
| Absorção (armadura) | Pontos extras de Vitalidade; o dano reduz primeiro a absorção, depois a Vitalidade; ao zerar, a armadura fica inutilizada | LB p. 135–136 | `actor.mjs` (`recursos.absorcao`); `documents.mjs` (`sofrerDano`); ficha e HUD |
| Dureza (de corpo) | Cada ponto reduz 1 do dano BASE; não diminui nem se perde; não acumula (só o maior) | LB p. 274–275 | `actor.mjs` (`recursos.dureza`, campo); desconto manual ao lançar o dano (ver DECISOES M3) |
| Recurso Extra | Campo da planilha (só 1 por personagem); sem fórmula — máx. depende do recurso escolhido | Planilha, abas PRINCIPAL e CONFIGURAÇÕES | `actor.mjs` (`recursos.recursoExtra`); ficha e HUD (só exibe) |
| Período (Vit/Chakra) | Não consta | Não consta nos livros — TODO | Não implementado |
| Stamina / Ki / Energia | Não consta | Não consta (LB §7.5) | Não implementado (removido na v0.1.0) |

## Atributos (7) — todos começam em 0; 1 nível = 1 ponto; máx. = NC

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Força (FOR) | Valor 0–NC; carga 10 kg/nível | LB p. 33–34 | `module/config.mjs` (`ATRIBUTOS`); `actor.mjs` |
| Destreza (DES) | Valor 0–NC | LB p. 33–34 | `config.mjs`; `actor.mjs` |
| Agilidade (AGI) | Valor 0–NC | LB p. 33–34 | `config.mjs`; `actor.mjs` |
| Percepção (PER) | Valor 0–NC | LB p. 33–34 | `config.mjs`; `actor.mjs` |
| Inteligência (INT) | Valor 0–NC | LB p. 33–34 | `config.mjs`; `actor.mjs` |
| Vigor (VIG) | Valor 0–NC | LB p. 33–34 | `config.mjs`; `actor.mjs` |
| Espírito (ESP) | Valor 0–NC | LB p. 33–34 | `config.mjs`; `actor.mjs` |
| Precisão (por atributo) | Precisão = valor do atributo + Outro (bônus/penalidades). É o número usado nos testes de atributo | LB p. 248–251 | `actor.mjs` (`atributos[].precisao`, derivado); `documents.mjs` (`precisaoAtributo`) |
| Outro (por atributo) | Bônus/penalidade manual (aptidões, condições) | Planilha, coluna Outro | `actor.mjs` (`atributos[].outro`) |
| Resistência Maior (por atributo) | Aptidão genérica; efeito numérico não consta na análise — a caixa só marca, sem bônus automático | LB p. 56–83 (aptidão); efeito: TODO | `actor.mjs` (`atributos[].resistenciaMaior`); ficha |
| Pontos de atributos | NC 4: 12 totais; +6 por NC (NC 20: 108); atributo mínimo: 0 no NC 4, +1 a cada NC ímpar | LB p. 27–28, 31 | `config.mjs` (`NIVEL_CAMPANHA`, `pontosPorNC`); `actor.mjs` (`derivados.pontosRestantes`) |

## Habilidades de combate (4) — base 3; pode-se mover até 2 pontos entre as bases

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| CC — Combate Corporal | CC = Força + base + Outro | LB p. 19, 35 | `actor.mjs`; `config.mjs` (`HABILIDADES_COMBATE`) |
| CD — Combate à Distância | CD = Destreza + base + Outro | LB p. 19, 35 | `actor.mjs`; `config.mjs` |
| ESQ — Esquiva | ESQ = Agilidade + base + Outro | LB p. 19, 35 | `actor.mjs`; `config.mjs` |
| LM — Ler Movimento | LM = Percepção + base + Outro | LB p. 19, 35 | `actor.mjs`; `config.mjs` |

## Perícias (18) — nível inicial = ⌈atributo/2⌉; 1 nível = 1 ponto; limite = ⌊NC/2⌋

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Acrobacia (Agi) | ⌈Agi/2⌉ + pontos + Outro + Perito (+2); penalidade de armadura | LB p. 35–53 | `actor.mjs`; `config.mjs` (`PERICIAS`) |
| Arte (Int) | ⌈Int/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Atletismo (For) | ⌈For/2⌉ + pontos + Outro + Perito (+2); penalidade de armadura | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Ciências Naturais (Int) | ⌈Int/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Concentração (Int) | ⌈Int/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Cultura (Int) | ⌈Int/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Disfarces (Per) | ⌈Per/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Escapar (Des) | ⌈Des/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Furtividade (Agi) | ⌈Agi/2⌉ + pontos + Outro + Perito (+2); penalidade de armadura | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Lidar com Animais (Per) [x] | Treinada: precisa de ≥ 1 ponto para ser usada | LB p. 35–53 | `actor.mjs`; `config.mjs`; ficha bloqueia o teste sem ponto |
| Mecanismos (Int) [x] | Treinada: precisa de ≥ 1 ponto para ser usada | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Medicina (Int) [x] | Treinada: precisa de ≥ 1 ponto para ser usada | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Ocultismo (Int) [x] | Treinada: precisa de ≥ 1 ponto para ser usada | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Prestidigitação (Des) | ⌈Des/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Procurar (Per) | ⌈Per/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Prontidão (Per) | ⌈Per/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Rastrear (Per) | ⌈Per/2⌉ + pontos + Outro + Perito (+2) | LB p. 35–53 | `actor.mjs`; `config.mjs` |
| Venefício (Int) [x][x] | Treinada dupla: só com a aptidão Químico (pré-req. Int 8) | LB p. 35–53 | `actor.mjs`; `config.mjs` (`treinadaDupla`) |
| Perito (por perícia) | +2 de precisão na perícia marcada | GAS p. 126 ("Perito: Acrobacia (+2 de Precisão)"); aptidão Perito: LB p. 56–83 | `config.mjs` (`PERITO_BONUS`); `actor.mjs` |
| Pontos de perícias | NC 4: 8 totais; +4 por NC (NC 20: 72) | LB p. 27–28, 31 | `config.mjs`; `actor.mjs` |

## Atributos sociais e testes sociais

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Carisma | Começa em 0; 2 pontos no NC 4 (divididos com Manipulação) | LB p. 21, 53–55 | `actor.mjs` (`sociais.carisma`) |
| Manipulação | Começa em 0; 2 pontos no NC 4 | LB p. 21, 53–55 | `actor.mjs` (`sociais.manipulacao`) |
| Atuação | Carisma + ½ Arte. Dif 12 / 20 / 28 | LB p. 53–55 | `config.mjs` (`TESTES_SOCIAIS`); `actor.mjs` (`derivados.testesSociais`); ficha (botão de rolagem) |
| Mudar Atitude | Carisma + ½ Percepção. Atitudes: Hostil → Inamistoso → Indiferente → Amistoso → Prestativo; 1×/dia por alvo | LB p. 53–55 | `config.mjs`; `actor.mjs`; ficha (botão de rolagem) |
| Yin / Yang | Apêndice opcional do Guia — NÃO é o padrão desta base | GAS p. 90–96 | Não implementado (ver README) |

## Combate — testes, iniciativa, movimento

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Teste | 2d8 + precisão ≥ Dif; contra alvo, Dif = 9 + precisão do alvo; testes de habilidade recebem +3 no cálculo da Dif | LB p. 248–251 | `documents.mjs` (`rollTeste`) |
| Crítico / erro crítico | 15–16 = sempre sucesso, alvo sem defesa; 2–3 = sempre fracasso; todo crítico deixa sangrando | LB p. 250, 258 | `documents.mjs` (`rollTeste`) |
| Iniciativa | 1d8 + Agilidade + Prontidão (1 dado, vale todas as rodadas) | LB p. 253 | `system.json` (`initiative`); `documents.mjs` (`rollIniciativa`); `actor.mjs` (`derivados.iniciativaBonus`) |
| Acelerado | +2 na Iniciativa (citado na p. 253); descrição completa não consta em p. 275–278 | LB p. 253 | `config.mjs` (`CONDICOES` — efeito resumido); HUD (condição) |
| Deslocamento | 10 m + ⌈Agi/2⌉ por ação de movimento; 1 deslocamento/rodada; Passo Seguro 1 m, máx. 1/rodada, sem ataque oportuno | LB p. 252, 262, 265 | `actor.mjs` (`derivados.deslocamento`); HUD |
| Alcance CC | Médio 1 m; Grande 2 m; Enorme 3 m; Imenso 4 m; Colossal 5 m; Incrível 6 m; armas longas dobram | LB p. 271–272 | `config.mjs` (`TAMANHOS`); `actor.mjs` (`derivados.alcanceCC`) |
| Tamanho | Categoria do personagem; padrão Médio | LB p. 271–272 | `actor.mjs` (`tamanho`); ficha (Identidade) |
| Ações por turno | 1 Padrão + 1 Movimento + 1 Parcial + Livres/Reações, OU 1 Completa (Padrão+Movimento) + 1 Parcial | LB p. 254–255 | `config.mjs` (`ACOES_TURNO`); HUD (indicador + reset por rodada) |
| Penalidade de fontes diferentes | Somam até −3 num mesmo teste | LB p. 251 | Não automatizada — manual (ver DECISOES M2) |

## Dano

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Dano corporal | (For÷2) + Dano de Arma | LB p. 257–258 | `documents.mjs` (`danoBaseCorporal`) |
| Dano à distância | (Des÷2) + Dano de Arma | LB p. 257–258 | `documents.mjs` (`danoBaseDistancia`) |
| Dano Ninpou / elementos | (Esp÷2) + Nível usado | LB p. 91 | `documents.mjs` (`danoBaseNinpou`) |
| Grau de dano (2d8) | 2–3 falha crítica; 4–8 grau 1; 9–11 grau 2; 12–14 grau 3; 15–16 grau 4 | LB p. 257–258 | `documents.mjs` (`grauDeDano`) |
| Dano Final | Dano Base × Grau; dano base mínimo 0 | LB p. 257–258 | `documents.mjs` (`rollAtaque`) |
| Dano não-letal | Vit 0 ou menos → inconsciente, sem morte; converter letal↔não-letal custa −3 na precisão | LB p. 259–260 | Não automatizado — manual |
| Sangrando | 2 Vit no início de cada turno, por acúmulo; estabilizar: Vigor Dif 18 (reação) ou Medicina Dif 16 (padrão) | LB p. 277 | `documents.mjs` (`sofrerSangramento`); HUD (botão) |
| Dureza (Ninpou) | Nível usado + Esp÷2 | LB p. 91–95 | Não automatizada — ver cálculo na ficha do poder (TODO compêndio) |
| Dif de Testes (Ninpou) | 9 + Nível usado + Esp÷2 | LB p. 91–95 | `module/data/item.mjs` (parâmetros); cálculo no uso do poder (TODO) |
| Dif de Testes "9 (ou 7 se Vigor)" | Não consta como regra geral | Não consta — TODO | Não implementado (ver DECISOES M13) |

## Defesas

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Esquiva | Reação, sem teste; Dif do atacante = 9 + ESQ | LB p. 255–256 | `documents.mjs` (`difEsquiva`); HUD (texto, sem botão de rolagem) |
| Bloqueio | Reação, teste resistido de CC; exige arma/escudo | LB p. 255–256 | `documents.mjs` (`rollDefesa`); HUD |
| Antecipar | Reação, teste resistido de LM | LB p. 255–256 | `documents.mjs` (`rollDefesa`); HUD |
| Defender com Técnica | Ação parcial/movimento/padrão + teste de LM; consome chakra | LB p. 255–256 | HUD (teste de LM; pagar o chakra é manual — ver DECISOES) |
| Kawarimi | 1×/cena, ação defensiva, 1 de chakra, evita completamente o ataque, sem teste | LB p. 123–125 | HUD (`usarKawarimi`); `config.mjs` (`JUTSUS_BASICOS`) |

## Poderes, chakra e custos

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Custo de chakra | Regra geral: custo = nível usado; pago 1× ao iniciar; falha/interrupção não devolve | LB p. 84–86 | `documents.mjs` (`gastarChakra`, `ShinobiItem.usar()`); `module/data/item.mjs` (`custoChakra`, `nivelUsado`) |
| Poderes (nível 1–10) | 1 nível = 1 ponto de poder; limite = metade do NC | LB p. 84–90 | `config.mjs` (`limitePoderPericia`); ficha (aba Poderes) |
| Pontos de poder | NC 4: 4 totais; +2 por NC (NC 20: 40) | LB p. 27–28, 31 | `config.mjs`; `actor-sheet.mjs` (`pontosPoderes`) |
| Selos de mão | Todo poder/técnica exige selos, salvo se a descrição disser o contrário; lista dos 12 selos: não consta | LB p. 84–86 | `item.mjs` (`selos`, booleano); lista: TODO |
| Elementos | 5 elementos como poderes + Ninpou; só 1 poder elemental; 2º com Espírito 10; elemento em desvantagem: dureza e dano reduzidos pela metade | LB p. 89–90 | `config.mjs` (`ELEMENTOS`); ciclo exato: TODO (diagrama p. 90) |
| Rank E/D/C/B/A/S | Tabela de REFERÊNCIA, não pré-requisito | LB p. 30 | `config.mjs` (`RANKS_JUTSU`); ficha (só avisa) |
| Jutsus Básicos (7) | Gratuitos a todo Genin: Bunshin, Henge, Kai, Kawarimi, Kinobori, Shunshin, Tadayou | LB p. 123–125 | `config.mjs` (`JUTSUS_BASICOS`); ficha (botão Adicionar) |
| Aptidões | 3 gratuitas na criação; adicionais custam 2 pontos de poder cada | LB p. 20, 56–83 | `module/data/item.mjs` (`TalentoData`); ficha (aba Aptidões) |

## Identificação, equipamentos e Ryos

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Nome, Vila, Clã, Hijutsu, Patente, Tendência | Texto livre; clã OU hijutsu (a escolha não custa pontos); tendência: 9 opções (Bem/Mal × Lei/Caos) | LB p. 18–25, 29, 282–284 | `actor.mjs` (`identidade`); `config.mjs` (`TENDENCIAS`, `CLAS`, `HIJUTSUS`) |
| Filiação, Gênero, Idade, Local de Nascimento, Sexualidade, Jeito Ninja | Campos da planilha; sem regra nos livros — só texto | Planilha, aba PRINCIPAL | `actor.mjs` (`identidade`); ficha (Identidade) |
| NC (Nível de Campanha) | Genin iniciante = NC 4; patentes: Estudante/Genin 4, Chuunin 8, Jounin Especial 10, Jounin 13*, Jounin Elite 16, Sannin/Kage 19–20* (*divergência interna do livro — ver README) | LB p. 27–28, 31 | `actor.mjs` (`nivel`); `config.mjs` (`PATENTES`) |
| Ryos / Ryos Guardados | Genin começa com 100 Ryos; venda = metade do valor | LB p. 126–140 | `actor.mjs` (`ryos`, `ryosGuardados`); ficha (Equipamentos) |
| Compartimentos | Até 3 sem penalidade; excedente: −3 m deslocamento e −1 precisão por comp. | LB p. 127 | `actor-sheet.mjs` (`compartimentos`); ficha |
| Armadura (absorção/penalidade) | Absorção: ver Recursos; penalidade em Esquiva e testes de Agi/Acrobacia/Atletismo/Escapar/Furtividade | LB p. 135–136, tabela p. 139 | `item.mjs` (`EquipamentoData.absorcao`, `.penalidade`); ficha do item |
| Sensor | Aptidão Sensor: localização exata, ignora camuflagem | LB p. 56–83, 273 | `actor.mjs` (`recursos.sensor`); ficha (Identidade) |

## Hijutsu — v0.4.0 (todos os hijutsus)

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Escolha clã OU hijutsu | Escolher 1 clã OU 1 hijutsu; a escolha não custa pontos — só permite comprar os poderes/aptidões restritos (pagos com pontos). Personagem de clã não pode comprar Hijutsus; sem clã, no máximo 1 tipo de hijutsu, salvo se a regra do hijutsu permitir (ex.: Hachimon, Senjutsu). Regra opcional: o mestre pode permitir 2+ hijutsus ou hijutsu + clã | LB p. 29 | `actor.mjs` (`derivados.hijutsuRegra` — aviso); `documents.mjs` (`validarHijutsu()`); ficha (aba Clã/Hijutsu, aviso); `actor-sheet.mjs` (`_onDropItem` — aviso) |
| Item hijutsu | Tipo, clã associado, nível 1–10, efeitos, custo de chakra, custo em Vitalidade, pré-requisitos, recurso especial, modo Bijuu, ação, fonte, campo `todo` | LB p. 29, 84–86 | `module/data/item.mjs` (`HijutsuData`); `system.json` (Item `hijutsu`); ficha do item |
| Catálogo (40 hijutsus, 19 clãs) | Nome, fonte, tipo, pré-requisitos e mecânica só onde o livro dá valores; o resto é `todo` explícito | LB p. 142–247; H1; H2; GAS | `config.mjs` (`HIJUTSU_DETALHES`, `CLA_DETALHES`); compêndio `packs/hijutsus.db` |
| Jinchuuriki — modos | Presença Bijuu: ação livre. Manto e Modo Bijuu: ação parcial, exigem o modo anterior ativo. Voltar a modo inferior: ação livre. Benefícios de cada modo não são cumulativos | H1 p. 22–52 | `config.mjs` (catálogo); `item.mjs` (`modoJinchuuriki`); ficha do item |
| Jinchuuriki — dano na Vitalidade | Dano = nível usado, na ativação do Manto/Modo e no início de cada turno seguinte. Presença e Forma não causam dano (salvo transformação forçada) | H1 p. 22–52 | `documents.mjs` (`ShinobiItem.usar()` — `custoVitalidade`); `item.mjs` (`custoVitalidade`) |
| Jinchuuriki — Duração Segura | 1 turno + 1 por nível do poder. Depois dela, o dano na Vitalidade dobra e até a Presença causa dano | H1 p. 22–52 | `config.mjs` (`duracaoSeguraJinchuuriki`); `documents.mjs` (re-export) |
| Jinchuuriki — Teste de Domínio | 2d8 sem precisão, Dif 9 — quando a Vitalidade chega a 0 usando o poder ou sob forte estresse. Falha: transformação forçada para o Modo Bijuu | H1 p. 23 | `documents.mjs` (`rollTesteDominio()`) |
| Senjutsu — Chakra Senjutsu | Máx. = ½ do maior entre Vigor e Espírito; limite de 10 minutos no Modo Eremita por dia. Entrar no Modo: 1 ação padrão de concentração | GAS p. 16–18 | `actor.mjs` (`recursosEspeciais.senjutsu`); `config.mjs` (`chakraSenjutsuMax`) |
| Senjutsu — bônus (1 ponto, ação livre) | Força +4; Dano Base +2 para um ataque; Precisão de Ataque +1; Precisão de Defesa +1; Acelerado; Dificuldades de Técnicas +1; Dureza de Corpo +1 — até o início do próximo turno | GAS p. 16–18 | Não automatizados — aplicar via "Outro" (TODO) |
| Magen | Pré-req.: Int 6 + Fascinar, Miragem, Ilusão Profunda. Custo = nível do efeito. Alvo testa Int, Dif = 9 + nível + Int÷2; alcance 5 m + 1 m por Int | LB p. 233 | `config.mjs` (catálogo) |
| Dokujutsu | Pré-req.: Venefício 4; aptidão Químico. Atributo-chave: Venefício. Alcance Médio (10 m + 2 m/Venefício). Resistência: Dif 8 + Venefício | GAS p. 8 (revisão) | `config.mjs` (catálogo) |
| Jiongu — corações | Espaços nos níveis 1, 2, 4, 6, 8 — máx. 5. Chakra Expandido Jiongu: +10% de chakra máx. por coração além do primeiro (máx. +40%) | H2 p. 53–57 | `config.mjs` (`espacosCoracaoJiongu`); `actor.mjs` (`recursosEspeciais.jiongu` — máx. manual, TODO ligar ao nível do Item) |
| Kujaku Myoho — Pontos de Saúde | 10 pontos ao comprar o 1º ponto do poder; cada efeito custa 1 ponto, além do chakra normal | H2 p. 15–16 | `actor.mjs` (`recursosEspeciais.kujaku`) |
| Kibaku Nendo | Perícia-chave: Arte (no lugar do Espírito). Todo efeito: +2 de dano. Bombas: quantidade = nível usado; 1 compartimento = 30 bombas | H2 p. 76–80 | `config.mjs` (catálogo) |
| Kugutsu | Absorção da marionete = 5 × Mecanismos; dano = Mecanismos ÷ 2 + Dano de Arma | H2 p. 85–103 | `config.mjs` (catálogo) |
| Jashin — Imortalidade | Pré-req.: Regeneração, Duro de Matar, Vigor 10. Imune à condição Morrendo; combate com Vit 0 a −20; Vit −21: decapitado, indefeso, fora de combate, mas vivo | H2 p. 42–48 | `config.mjs` (catálogo) |
| Rinnegan | 6 Caminhos + Gedō. Chakra total −10%. Tendō: cooldown de 1 turno por cada 5 de chakra gasto | H1 p. 65–75 | `config.mjs` (catálogo) |
| Kamijutsu — PK | Pontos Kami = 3 × Espírito (variante opcional: 3 × Arte) | H1 p. 57–61 | `actor.mjs` (`recursosEspeciais.pk`) |
| Hozuki — PS | Pontos Suika = 3 × Vigor; dano pode sair dos PS; 1 PS = 1 chakra de técnica Suiton | H1 p. 10–13 | `actor.mjs` (`recursosEspeciais.ps`) |
| Hyouton (Yuki) | +2 de dureza em toda criação; +1 na dificuldade de resistência; 1 nível grátis em Fuuton e Suiton | H1 p. 18–21 | `config.mjs` (catálogo) |
| Efeitos por nível da maioria dos hijutsus | Não constam na análise — TODO | Ver campo `todo` de cada hijutsu | `config.mjs` (`HIJUTSU_DETALHES[].todo`); `packs/hijutsus.db` (campo `todo`); ficha do item |
