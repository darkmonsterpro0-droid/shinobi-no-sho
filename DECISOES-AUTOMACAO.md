# Decisões de automação — Shinobi no Sho v0.3.0 (Etapa 2)

Regra do projeto: **automatizar só o básico jogável**. O resto fica manual
— o jogador/mestre decide e o sistema só registra. Guia Avançado prevalece
em divergência. Nada inventado: o que não consta nos livros ou na planilha
está em TODO no README.

## O que é automatizado (básico jogável)

| # | O quê | Por quê automatizar | Onde |
|---|---|---|---|
| A1 | Vitalidade máx. = 10 + 3×Vig + 5×NC; Chakra máx. = 10 + 3×Esp | Fórmula fechada, muda sempre que Vig/Esp/NC mudam; somar na mão a cada nível é erro certo | `module/data/actor.mjs` → `prepareDerivedData()` |
| A2 | Habilidades CC/CD/ESQ/LM = atributo + base + Outro | Derivado direto do atributo; base muda na criação | `actor.mjs` |
| A3 | Perícias = ⌈atributo/2⌉ + pontos + Outro + Perito (+2) | Nível inicial depende do atributo; sem automação o jogador recalcula tudo ao subir atributo | `actor.mjs` |
| A4 | Precisão do atributo = valor + Outro | É o número do teste (LB p. 248–251); o valor puro continua separado para as fórmulas | `actor.mjs` (`precisao`), `documents.mjs` (`precisaoAtributo`) |
| A5 | Testes sociais da planilha: Atuação = Car + ½ Arte; Mudar Atitude = Car + ½ Per | Fórmulas fechadas da planilha e do livro | `actor.mjs` (`derivados.testesSociais`) |
| A6 | Deslocamento = 10 m + ⌈Agi/2⌉; Alcance CC pelo tamanho | Derivados diretos, usados todo turno | `actor.mjs` |
| A7 | Iniciativa = 1d8 + Agi + Prontidão | Rolagem única por combate; a fórmula vive no `system.json` | `system.json`, `documents.mjs` (`rollIniciativa`) |
| A8 | Teste 2d8 + precisão vs. Dif; crítico 15–16, erro crítico 2–3; grau de dano 1–4; Dano Final = base × grau | Núcleo do combate; calcular grau e dano na mão a cada ataque é lento e propenso a erro | `documents.mjs` (`rollTeste`, `rollAtaque`, `grauDeDano`) |
| A9 | Dano base corporal (For÷2 + arma), à distância (Des÷2 + arma), Ninpou (Esp÷2 + nível) | Fórmulas fechadas, dependem do ator | `documents.mjs` (`danoBaseCorporal`, `danoBaseDistancia`, `danoBaseNinpou`) |
| A10 | Dif do alvo = 9 + precisão do alvo; Dif de Esquiva = 9 + ESQ (sem teste do defensor) | Regra fixa; com token mirado o sistema pega a ESQ dele | `documents.mjs`, `ShinobiItem.usar()`, HUD |
| A11 | Custo de chakra = nível usado; débito e bloqueio sem chakra | Sem isso o jogador esquece de pagar; o bloqueio é a validação visível | `documents.mjs` (`gastarChakra`, `ShinobiItem.usar()`), HUD (botão desabilitado) |
| A12 | Absorção: dano reduz primeiro a absorção, depois a Vitalidade | Regra simples e mecânica (LB p. 135–136); esquecer a ordem muda o resultado | `documents.mjs` (`sofrerDano`) |
| A13 | Faixas de Vitalidade (0 fora de combate; −1 a −10 inconsciente; −11 a −20 morrendo; ≤ −21 morto) | Só exibição do estado — o sistema não decide nada, só mostra | `actor.mjs` (`derivados.faixaVitalidade`), ficha e HUD |
| A14 | Sangrando: botão debita 2 Vit por acúmulo no início do turno | O cálculo é trivial, a contagem de acúmulos é do jogador | `documents.mjs` (`sofrerSangramento`), HUD |
| A15 | Indicador de ações do turno (Padrão/Movimento/Parcial/Completa) e reset por rodada; Kawarimi 1×/cena | Marcar o que foi gasto evita esquecimento; a decisão do que gastar continua do jogador | `module/hud/combat-hud.mjs` |
| A16 | Pontos totais/gastos/restantes (atributos, perícias, sociais, poderes) e limite poder/perícia = ⌊NC/2⌋ | Criação exige gastar todos os pontos; sem o contador o jogador erra a conta | `actor.mjs` (`derivados.pontosRestantes`), `actor-sheet.mjs` |
| A17 | Compartimentos: total e excedente (acima de 3: −3 m deslocamento, −1 precisão por comp.) | A penalidade é aritmética; o valor é só exibido — aplicar é do jogador | `actor-sheet.mjs` (contexto), ficha |
| A18 | Ryos e Ryos Guardados como campos numéricos | Só registro; sem conversão automática | `actor.mjs`, ficha (aba Equipamentos) |

## O que fica manual (e por quê)

| # | O quê | Por que NÃO automatizar agora | Como se faz |
|---|---|---|---|
| M1 | Escolha da defesa (Esquiva / Bloqueio / Antecipar / Defender com Técnica) | Decisão tática do jogador a cada ataque; automatizar escolheria por ele | Botões no HUD; Esquiva é só a Dif 9+ESQ, sem teste |
| M2 | Efeitos das condições (penalidades −1/−2/−3, etc.) | Cada condição tem efeito próprio e interage com a situação; o livro não dá uma tabela única aplicável por código | HUD lista e marca/desmarca; o jogador aplica a penalidade no "Outro" da rolagem |
| M3 | Dureza de corpo (reduz o dano BASE) | Atua no dano base, antes do grau — o dano que chega ao sistema já vem com grau aplicado; descontar depois seria errado | O jogador/mestre desconta a dureza ao lançar o dano |
| M4 | Penalidade de armadura (Esquiva, Agi, Acrobacia, Atletismo, Escapar, Furtividade) | Depende da armadura vestida, que não é ligada automaticamente à ficha | Aplique via "Outro" (negativo) nas perícias/habilidade; o valor da penalidade está no item da armadura |
| M5 | Ligar absorção da armadura vestida ao campo Absorção da ficha | Não há "armadura vestida" no modelo — copiar automaticamente adivinharia qual item está vestido | Copie o valor da armadura para o campo Absorção na ficha (TODO) |
| M6 | Manobras (Fintar, Agarrar, Investida, etc.) | Cada uma tem teste, custo e efeito próprios; a maioria é situacional | Lista no HUD com ação e custo; o jogador rola o teste correspondente |
| M7 | Efeitos de poderes por nível (Ninpou, elementos, clãs, hijutsus) | Centenas de efeitos, muitos com texto próprio; compêndio é trabalho futuro | O item guarda nome/nível/custo/dano; o efeito é lido na descrição |
| M8 | Genjutsu (notar, Kai, resistência) | Depende de notar a ilusão (a partir do 2º turno) e de testes resistidos situacionais | Kai está nos jutsus básicos; o resto é narração + testes manuais |
| M9 | Jinchuuriki, Senjutsu, Kuchiyose, Kugutsu | Sistemas próprios, raros, com recursos e durações próprios | Fora desta base (TODO futuro); só os recursos PS/PK condicionais existem |
| M10 | Missões, EXP e evolução de NC | Não há XP por missão/inimigo nos livros (NÃO CONSTA); o mestre dá os pontos | O mestre altera o NC e os pontos na ficha |
| M11 | Mapa de Poder do Databook (radar 0–5) | É avaliação subjetiva do personagem, sem fórmula nos livros | Fora desta base (TODO futuro) |
| M12 | "Período" de Vitalidade/Chakra (planilha) | NÃO CONSTA nos livros — não se sabe o que o campo significa | Não implementado; absorção cobre o papel de pontos extras (TODO: confirmar com o mestre) |
| M13 | Dif de Testes "9 (ou 7 se Vigor)" (planilha) | NÃO CONSTA como regra geral — o 7 aparece em Difs específicas (Concentração 7+dano, Henge 7+Disfarces, etc.), não como alternativa ao 9 | Não implementado; Dif de Ninpou = 9 + nível + Esp÷2 (LB p. 91) |
| M14 | Resistência Maior (efeito numérico) | A aptidão existe (LB p. 56–83), mas o efeito exato não está transcrito na análise | A caixa só marca; sem bônus automático (TODO: conferir no livro) |
| M15 | Ciclo elemental (quem vence quem) | O livro remete ao diagrama da p. 90, ilegível na extração | Não implementado; vantagem/desvantagem manual pelo mestre (TODO) |

## O que o HUD mostra e o que a ficha mostra (sem duplicar)

- **HUD (só estado de combate):** nome, Vitalidade/Chakra/Absorção/Recurso Extra atuais,
  faixa de Vitalidade, iniciativa, ações do turno, ataques CC/CD, defesas,
  poderes com custo, manobras (lista), movimento, condições ativas, Kawarimi.
- **Ficha (tudo o resto):** criação e pontos, atributos, perícias, sociais,
  poderes e aptidões, clã/hijutsu, equipamentos e Ryos, biografia.
- A aba Combate da ficha é só um **resumo** (iniciativa, deslocamento,
  Dif de Esquiva, faixa) — os botões de combate vivem no HUD, não duplicados.

## v0.4.0 — Hijutsu

| ID | Item | Regra | Decisão |
|---|---|---|---|
| H1 | Regra clã OU hijutsu (LB p. 29) | A escolha não custa pontos; clã não compra Hijutsus; sem clã, máx. 1 tipo (salvo Hachimon/Senjutsu); mestre pode permitir mais (opcional) | Só AVISA (ficha, drop, `validarHijutsu()`). Nunca bloqueia — a decisão final é do mestre |
| H2 | Efeitos por nível dos hijutsus | Centenas de efeitos, muitos com texto próprio; a análise não transcreve a maioria | Só entram os valores que ESTÃO nas análises. O resto fica no campo `todo` do item/catálogo, com a fonte do que falta — campo vazio, nunca chute (correção do usuário) |
| H3 | Jinchuuriki — dano na Vitalidade | Dano = nível usado na ativação do Manto/Modo e a cada turno | O jogador preenche `custoVitalidade` no item (= nível); o `usar()` debita automaticamente. Duração Segura e Teste de Domínio são botões/cálculos, não automação de turno |
| H4 | Senjutsu — bônus de 1 ponto | 7 bônus possíveis, ação livre, até o próximo turno | Não automatizados — aplicar via "Outro" no atributo/habilidade. O recurso (Chakra Senjutsu) é automático |
| H5 | Corações do Jiongu — máx. | Espaços nos níveis 1, 2, 4, 6, 8 (máx. 5) | Máx. manual na ficha — o nível do poder vive no Item, não no Actor (TODO ligar os dois) |
| H6 | HUD e hijutsus | Hijutsu é poder de combate como jutsu | Aparece na lista de poderes do HUD com custo e botão desabilitado sem chakra. A mecânica (efeitos, pré-requisitos) vive na ficha/item, não duplicada no HUD |
