# Shinobi no Sho — Sistema para Foundry VTT v14

**Versão:** 1.0.0 — NOVA LINHA (base v0.4.0 renumerada; quebra total de compatibilidade)
**Foundry:** v14 (compatibilidade mínima e verificada: 14)
**Idioma:** pt-BR
**Repositório:** https://github.com/darkmonsterpro0-droid/shinobi-no-sho
**Manifesto de instalação:** https://github.com/darkmonsterpro0-droid/shinobi-no-sho/releases/latest/download/system.json
**Escopo desta base:** planilha Ficha SnS 2.1e, abas **Principal, Poderes e
Aptidões, Inventário** + incremento **Hijutsu** (todos os hijutsus).
Fora desta base: Databook, Cartel de Missões, Kuchiyose, Kugutsu,
Configurações (TODO futuro — ver abaixo).

> **Nova linha:** a linha antiga 0.5.0–0.9.4 (automações de clãs e combate,
> 515 testes, validação nativa no Foundry 14.370) foi arquivada na branch
> `arquivo/0.9.4` (tag `v0.9.4` preservada) e o resgate do que vale a pena
> está em `../resgate-0.9.4/` (fora do pacote). A v1.0.0 é a base v0.4.0
> renumerada — **não é atualização da 0.9.4**: tipos e campos mudaram
> (`shinobi`/`jutsu`/`@atributos.*` em vez de `character`/`power`/`@sns.*`),
> então mundos e atores da linha antiga **não migram** para esta linha.
> A antiga 0.4.0 já existia com outro conteúdo — por isso a renumeração.

## CHANGELOG — v1.0.0 (nova linha a partir da base v0.4.0)

**O que entrou:** nada de regra nova — é a base v0.4.0 renumerada.
**O que mudou:** `system.json` (versão 1.0.0; `url`/`manifest`/`download`
apontando para o repositório real `darkmonsterpro0-droid/shinobi-no-sho`;
`download` aponta para o ZIP da tag `v1.0.0` — a release ainda precisa ser
criada no GitHub, ver "Pendente" abaixo); este README (esta seção e a
instalação pelo manifesto).
**O que ficou para depois:** o mesmo da v0.4.0 — Aptidões de Combate
(todas), próximo incremento sugerido; Databook, Missões, Kuchiyose,
Kugutsu e Configurações; efeitos por nível da maioria dos hijutsus.

## CHANGELOG — v0.4.0 (incremento Hijutsu — TODOS os hijutsus)

**O que entrou (só o módulo Hijutsu; nada da v0.3.0 foi refeito):**
- Novo tipo de Item `hijutsu` (`system.json`, `module/data/item.mjs`
  `HijutsuData`, `module/main.mjs`): tipo, clã associado, nível 1–10,
  efeitos, custo de chakra, custo em Vitalidade, pré-requisitos, recurso
  especial, modo Bijuu (Jinchuuriki), ação, fonte (livro + página) e
  campo `todo` (“não consta”) — vazio quando a regra não está nos livros.
- Catálogo completo em `module/config.mjs`: `HIJUTSU_DETALHES` (40
  hijutsus) e `CLA_DETALHES` (19 clãs), cada um com fonte e mecânica
  só onde o livro dá valores; o resto é `todo` explícito. Correção de
  contagem: o catálogo da v0.3.0 tinha 39 hijutsus e faltava o Kakuran
  Tensai (H2 p. 69) — agora são 40.
- Regra clã OU hijutsu (LB p. 29) aplicada como AVISO (não bloqueio):
  `derivados.hijutsuRegra` em `actor.mjs`, `validarHijutsu()` em
  `documents.mjs`, aviso na aba Clã/Hijutsu e no drop de item hijutsu.
- Recursos especiais novos: Chakra Senjutsu (GAS p. 16–18, máx. = ½ do
  maior entre Vigor e Espírito), Pontos de Saúde do Kujaku Myoho
  (H2 p. 15–16, 10 pontos) e Corações do Jiongu (H2 p. 53–57, máx.
  manual — o nível do poder vive no Item).
- HUD: hijutsus aparecem na lista de poderes com custo de chakra
  (e de Vitalidade, quando houver) e botão desabilitado sem chakra —
  só o uso em combate, sem duplicar a ficha.
- Compêndio `packs/hijutsus.db`: os 40 hijutsus, gerado do catálogo.
- Regras implementadas com valores do livro: Jinchuuriki (modos,
  dano na Vitalidade = nível, Duração Segura = 1 + nível, Teste de
  Domínio 2d8 Dif 9), Senjutsu Nv 1–3 (GAS), Magen (Dif 9 + nível +
  Int÷2), Dokujutsu (GAS), Jiongu (corações e +10% de chakra por
  coração extra), Kibaku Nendo (Arte, +2 de dano, 30 bombas por
  compartimento), Kugutsu (Absorção = 5 × Mecanismos), Jashin
  (Imortalidade), Rinnegan (chakra −10%, cooldown do Tendō),
  Kamijutsu (PK = 3 × Esp), Hozuki (PS = 3 × Vig), Kaguya, Yuki
  (Hyouton +2 dureza, +1 Dif), Hoshigaki, Fuuma e Yotsuki (Tensai).

**O que mudou:** `system.json` (versão 0.4.0, Item `hijutsu`, pack
`hijutsus`); `lang/pt-BR.json` (chaves de hijutsu); ficha do item
(seção hijutsu); aba Clã/Hijutsu (lista de hijutsus, catálogo,
validação, 3 recursos novos); `ShinobiItem.usar()` aceita hijutsu.

**O que ficou para depois:** Aptidões de Combate (todas) — próximo
incremento sugerido; Databook, Missões, Kuchiyose, Kugutsu e
Configurações; efeitos por nível da maioria dos hijutsus (TODO no
campo `todo` de cada item — conferir no livro, sem chute).

## O que foi mantido da v0.2.0

- `system.json` válido para v14, `documentTypes` (sem `template.json`),
  iniciativa, barras do token (Vitalidade/Chakra), `esmodules`, pt-BR.
- DataModels `shinobi`/`npc` e `jutsu`/`equipamento`/`talento`.
- Fórmulas: Vit = 10 + 3×Vig + 5×NC; Chakra = 10 + 3×Esp; habilidades,
  perícias, deslocamento, iniciativa, testes 2d8, graus, dano, defesas,
  custo de chakra = nível usado.
- Ficha com 8 abas e HUD com 5 partes (turno, recursos, ações, poderes,
  condições). Guia Avançado prevalece em divergência; Yin/Yang e
  3 pontos de poder por NC NÃO são padrão (opcionais do Guia).
- Jiton II (Vol. 2, p. 63) substitui o Jiton do Hijutsus 4.1.b.

## O que mudou na v0.3.0 (corrigido / ajustado)

- **Identidade completa da planilha:** Filiação, Gênero, Idade, Local de
  Nascimento, Sexualidade e Jeito Ninja (antes só Vila/Clã/Patente/Tendência).
- **Atributos:** coluna Precisão (= valor + Outro, LB p. 248–251), campo
  Outro e caixa Resistência Maior (só marca — efeito numérico não consta).
- **Habilidades e perícias:** campo Outro; perícias ganham caixa Perito
  (+2 de precisão, GAS p. 126).
- **Testes sociais da planilha:** Atuação (Car + ½ Arte) e Mudar Atitude
  (Car + ½ Percepção), com botões de rolagem (LB p. 53–55).
- **Recursos:** Absorção (dano reduz primeiro a absorção, LB p. 135–136),
  Dureza de corpo, Recurso Extra (nome livre), Sensor e Tamanho com
  Alcance CC derivado (LB p. 271–272).
- **Pontos:** gastos/restantes de atributos, perícias, sociais e poderes
  (jutsus básicos gratuitos não entram na conta de poderes).
- **Inventário:** Ryos e Ryos Guardados; compartimentos com excedente e
  penalidade exibidos; equipamento ganha Absorção e Penalidade.
- **HUD:** mostra também Absorção e Recurso Extra (só estado de combate).

## Como instalar (Windows, com licença)

**Pelo manifesto (recomendado, atualiza pelo Foundry):** em Sistemas de
Jogo → Instalar Sistema, use
`https://github.com/darkmonsterpro0-droid/shinobi-no-sho/releases/latest/download/system.json`

**Manual:** baixe `shinobi-no-sho-v1.0.0.zip` e extraia.
2. Copie a pasta `shinobi-no-sho` para
   `%LOCALAPPDATA%\FoundryVTT\Data\systems\shinobi-no-sho\`
   — o nome da pasta **deve** ser igual ao `"id"` do `system.json`.
   Substitua a pasta antiga inteira (apague a antiga antes de colar a nova).
3. Abra o Foundry, crie um mundo com o sistema "Shinobi no Sho".

## Como criar um ator de teste (Sasuke, Genin NC 4 — LB p. 21–24)

1. Atores → Criar Ator → tipo **Shinobi**, nome **Sasuke**.
2. Na ficha, aba Identidade: NC **4**, Clã **Uchiha**, Tendência **Neutro**.
3. Aba Atributos & Perícias: For **0**, Des **4**, Agi **3**, Per **0**,
   Int **2**, Vig **1**, Esp **2**; Carisma **2**, Manipulação **0**.
   Bases: CC **3**, CD **4**, ESQ **4**, LM **1**.
   Perícias (8 pontos): Acrobacia 3, Arte 1, Atletismo 0, Ciências 1,
   Concentração 1, Cultura 2, Disfarces 1, Escapar 3, Furtividade 3,
   Prestidigitação 3, Procurar 0, Prontidão 2, Rastrear 0.
4. Valores esperados: **Vitalidade 33** (10 + 3×1 + 5×4), **Chakra 16**
   (10 + 3×2), CC 3, CD 8, ESQ 7, LM 1, Iniciativa +5 (Agi 3 + Prontidão 2),
   Deslocamento 12 m (10 + ⌈3/2⌉; o livro traz 13 com Velocista — bônus da
   aptidão não transcrito na análise, aplique via "Outro" se o mestre souber).
5. Aba Poderes: Adicionar **Kawarimi no Jutsu** (gratuito) e um jutsu de
   teste (ex.: Ninpou Nv 2, custo 2).

## Teste em 5 passos

1. **Ficha salva:** preencha o Sasuke acima, feche e reabra a ficha —
   os valores (Vit 33, Chakra 16, CD 8) devem estar lá.
2. **Ataque:** na aba Combate (ou no HUD), clique em CD — deve rolar
   `2d8 + 8` no chat, com grau de dano e Dano Final = base × grau.
3. **Defesa:** no HUD, clique em Bloqueio (CC) — deve rolar `2d8 + 3`;
   a Dif de Esquiva exibida deve ser **16** (9 + ESQ 7).
4. **Chakra:** use um jutsu de custo 2 no HUD — o Chakra deve cair de
   16 para 14; com chakra insuficiente, o botão fica desabilitado e
   nada é debitado.
5. **HUD:** abra o HUD pelo token, marque Padrão e Movimento, use
   Kawarimi (Chakra −1, 1×/cena) e marque Sangrando — no início do
   turno, o botão Sangrando deve tirar 2 de Vit.

## Teste em 5 passos — incremento Hijutsu (v0.4.0)

1. **Criar o ator:** crie um Shinobi sem clã (deixe o campo Clã vazio),
   NC 4, Espírito 2 (Chakra 16).
2. **Adicionar o Hijutsu:** no compêndio Hijutsus, arraste
   **Jinchuuriki** para a ficha (aba Clã/Hijutsu) — ele deve aparecer
   na lista de hijutsus com Nv 1 e fonte "LB p. 213; H1 p. 22–52".
   Coloque o nível em 2.
3. **Regra clã-ou-hijutsu:** preencha o campo Clã com "Uchiha" — a
   ficha deve mostrar o aviso de conflito (LB p. 29). Apague o clã
   para voltar ao normal.
4. **Usar no HUD:** abra o HUD — o Jinchuuriki deve aparecer na lista
   de poderes com custo 2 de Chakra. Clique em Rolar: o Chakra deve
   cair de 16 para 14. Com chakra insuficiente, o botão fica
   desabilitado.
5. **Dano na Vitalidade (Jinchuuriki):** no item Jinchuuriki, coloque
   Custo em Vitalidade = 2 (nível usado, H1 p. 22–52) e Modo Bijuu =
   "manto". Use de novo no HUD: a Vitalidade deve cair 2 (além do
   chakra). Duração Segura esperada: 1 + 2 = 3 turnos.

## Decisão de canonicidade (fácil de trocar depois)

- **Base: Livro Básico 4.1.b.** Revisões do Guia Avançado (2026): só os
  itens marcados com `*` substituem o original (regra do Guia, p. 7).
  Yin/Yang (GAS p. 90–96) é apêndice opcional — padrão: Carisma/Manipulação.
- **Jiton II (Vol. 2, p. 63)** substitui o Jiton do Hijutsus 4.1.b.
- Para trocar: edite `module/config.mjs` e esta seção.

## TODOs explícitos — o que não consta ou ficou para depois

| Item | Estado |
|---|---|
| Databook (Mapa de Poder, radar 0–5), Cartel de Missões, Kuchiyose, Kugutsu, Configurações (toggles) | Fora desta base — próximo incremento, se o grupo quiser |
| Ciclo exato de vantagens elementais (quem vence quem) | NÃO CONSTA no texto extraído — LB remete ao diagrama da p. 90. Não inferir do anime |
| Lista dos 12 selos de mão por nome | NÃO CONSTA no Livro Básico. Selos tratados genericamente (sim/não) |
| "Período" de Vitalidade/Chakra (planilha) | NÃO CONSTA nos livros — campo não implementado |
| Dif de Testes "9 (ou 7 se Vigor)" (planilha) | NÃO CONSTA como regra geral — o 7 é de Difs específicas (Concentração, Henge etc.) |
| Efeito numérico de Resistência Maior | Aptidão existe (LB p. 56–83), efeito não transcrito — caixa só marca |
| Bônus exato de Velocista (deslocamento) | Não transcrito na análise — aplicar via "Outro" |
| Dureza de corpo no dano | Campo existe; o desconto é manual ao lançar o dano (atua no dano base, antes do grau) |
| Penalidade de armadura automática | Valor no item; aplicar via "Outro" (negativo) — armadura vestida não é ligada |
| Ligar absorção da armadura vestida à ficha | TODO — copiar manualmente por enquanto |
| Chakra Senjutsu (GAS p. 16–18) e Pontos de Saúde do Kujaku Myoho (H2 p. 15–16) | Implementados na v0.4.0 — campo na aba Clã/Hijutsu; Chakra Senjutsu máx. = ½ do maior entre Vigor e Espírito; Kujaku = 10 pontos |
| Mecânicas completas de cada clã/hijutsu | Catálogo completo na v0.4.0 (40 hijutsus, 19 clãs) + compêndio `packs/hijutsus.db`; efeitos por nível da maioria dos hijutsus: TODO no campo `todo` de cada item — conferir no livro, sem chute |
| Corações do Jiongu — ligar o máx. ao nível do Item Jiongu | TODO v0.4.0 — o máx. é manual (o nível do poder vive no Item, não no Actor) |
| Tabelas de benefícios por nível das 9 Bijuu e nível do Controle Total | Não transcritas na análise — TODO (conferir H1 p. 29–52) |
| Fichas de cada espécie invocada (Kuchiyose) e custos por espécie | Não constam na análise — TODO (conferir LB p. 224–232 e GAS p. 46–47) |
| Efeitos por nível de Hachimon (8 portões), Hibon Ninpou, Versatilidade, Tensai e demais hijutsus | Não constam na análise — TODO no campo `todo` de cada item |
| Divergência interna do LB: Jounin NC 12 (p. 28) vs. NC 13 (p. 31); Sannin/Kage NC 20 (p. 28) vs. NC 19 (p. 31) | Confirmar com o mestre. Pontos seguem a p. 31; patentes, 19–20 p/ Sannin/Kage |
| Ryos Guardados: parte dos 100 ou separado? | Planilha mostra 100 nos dois campos; livro dá 100 no total ao Genin — confirmar com o mestre |
| Alcance CC de tamanhos menores que Médio | Livro não dá — usa-se 1 m por padrão |
| Regras opcionais do GAS p. 88–89 (3 PP por NC, banimento de 4 aptidões, Dano Extra automático) e Yin/Yang | Opcionais — NÃO implementadas como padrão |
| `url` / `manifest` / `download` | Apontam para o repositório real `darkmonsterpro0-droid/shinobi-no-sho` desde a v1.0.0. **Pendente:** a release `v1.0.0` no GitHub ainda não foi criada (não há ferramenta de release no conector) — o `download` aponta para `releases/download/v1.0.0/shinobi-no-sho-v1.0.0.zip`, que só passa a existir quando a release for criada manualmente (tag `v1.0.0` + ZIP do pacote). Até lá, instale pelo ZIP local ou pela `main` |
| Ícones próprios das condições | Placeholder `icons/svg/aura.svg` do core |
| Dif do alvo no `usar()` sem token mirado | Sem alvo, a rolagem mostra o resultado sem declarar sucesso — o mestre compara com a defesa (LB p. 249) |

## Verificação (2026-12-09, v0.4.0; renumeração v1.0.0 re-verificada)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK.
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Import de `module/config.mjs` em Node — OK: 7 atributos, 18 perícias,
  28 condições, 7 jutsus básicos, **40 hijutsus, 19 clãs**;
  `pontosPorNC(4)` = 12/8/4/0; `limitePoderPericia(4)` = 2;
  `duracaoSeguraJinchuuriki(3)` = 4; `espacosCoracaoJiongu(6)` = 4;
  `espacosCoracaoJiongu(8)` = 5; `chakraSenjutsuMax(10, 6)` = 5.
- Todas as chaves `localize` usadas nos templates existem no lang — OK.
- `packs/hijutsus.db`: 40 linhas JSON válidas, uma por hijutsu — OK.
- Teste com stubs do Foundry: fórmulas de `prepareDerivedData()` e de
  `documents.mjs` conferidas com o exemplo do Sasuke (LB p. 21–24) —
  Vit 33, Chakra 16, CD 8, ESQ 7, iniciativa +5, deslocamento 12; e
  `validarHijutsu()` (conflito clã+hijutsu, 2 tipos sem clã) e
  `rollTesteDominio()` (2d8 Dif 9, sem precisão).

## O que NÃO foi testado

- **Nada foi testado ao vivo no Foundry.** O teste ao vivo é no PC do
  Ricardo (licença própria, Windows) — ver "Teste em 5 passos" acima.
  Templates `.hbs`, CSS e o comportamento das sheets/HUD só podem ser
  validados dentro do Foundry — incluindo `prepareDerivedData()` com
  dados reais, `getRollData()` na fórmula de iniciativa, `statuses`
  dos ActiveEffects de condição e o `checked`/`selectOptions` dos templates.

## Changelog

- **v1.0.0 (2026-12-09)** — Nova linha: base v0.4.0 renumerada (quebra
  total; linha antiga 0.5.0–0.9.4 arquivada na branch `arquivo/0.9.4`,
  tag `v0.9.4` preservada, resgate em `../resgate-0.9.4/`); `system.json`
  com `url`/`manifest`/`download` reais do repositório
  `darkmonsterpro0-droid/shinobi-no-sho`; instalação pelo manifesto.
- **v0.4.0 (2026-12-09)** — Incremento Hijutsu (todos os hijutsus).
- **v0.3.0 (2026-12-09)** — Etapa 2 + 3: base alinhada à planilha
  (Principal, Poderes e Aptidões, Inventário); Precisão/Outro/Perito/
  Resistência Maior; testes sociais; Absorção/Dureza/Recurso Extra/
  Sensor/Tamanho; Ryos; pontos restantes; `DECISOES-AUTOMACAO.md` e
  `TABELA-REGRAS.md` novos; ZIP pronto para instalar.
- **v0.2.0** — Base preenchida com as regras dos 4 livros.
- **v0.1.0** — Esqueleto provisório (sem regras dos livros).

## Estrutura

```
shinobi-no-sho/
├── system.json
├── README.md
├── DECISOES-AUTOMACAO.md
├── TABELA-REGRAS.md
├── module/
│   ├── main.mjs
│   ├── config.mjs
│   ├── documents.mjs
│   ├── data/
│   │   ├── actor.mjs
│   │   └── item.mjs
│   ├── sheets/
│   │   ├── actor-sheet.mjs
│   │   └── item-sheet.mjs
│   └── hud/
│       └── combat-hud.mjs
├── templates/
│   ├── actor-sheet.hbs
│   ├── item-sheet.hbs
│   └── hud/
│       ├── turno.hbs
│       ├── recursos.hbs
│       ├── acoes.hbs
│       ├── poderes.hbs
│       └── condicoes.hbs
├── styles/
│   └── sistema.css
├── lang/
│   └── pt-BR.json
└── packs/
    └── README.md
```
