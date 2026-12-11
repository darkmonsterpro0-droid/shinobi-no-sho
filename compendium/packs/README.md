# compendium/packs/ — Compêndios do módulo

## v2.27.0 — os compêndios saíram do sistema

Desde a v2.27.0 os compêndios vivem no módulo próprio **"Shinobi no
Sho — Compêndio"** (`compendium/`, mesmo repositório do sistema):
`module.json` declara os 25 packs e as pastas; o sistema (v2.27.0+)
declara o módulo como obrigatório (`system.json >
relationships.requires`). Atualizações do compêndio saem por release
do módulo (`compendium-vX.Y.Z`), sem reinstalar o sistema — e o
sistema continua atualizando pelo manifesto de sempre. Os geradores
(`gerar-*.mjs`, fora do pacote) agora escrevem aqui, e os `img` das
entradas apontam para `modules/shinobi-no-sho-compendium/assets/icones/`.
Nenhuma entrada mudou de `_id`, nome, tipo ou conteúdo na mudança —
só o lugar onde vive e o prefixo do caminho do ícone.

## Organização em pastas (v2.13.0)

Na barra de Compendium do Foundry os 25 compêndios aparecem
organizados em pastas, declaradas em `module.json > packFolders`
(campo oficial do Foundry v14). Nenhum compêndio mudou de nome,
tipo ou conteúdo — só a pasta onde aparece:

- **Livros**
  - **Hijutsus** — `hijutsus-livro-basico`, `hijutsus-guia-avancado`,
    `hijutsus-hijutsus-4-1b`, `hijutsus-hijutsus-vol-2`
  - **Poderes Básicos** — `jutsus`, `poderes-ninpou`, `poderes-doton`, `poderes-fuuton`, `poderes-katon`, `poderes-raiton`, `poderes-suiton`, `poderes-fuuinjutsu`, `poderes-iryou`, `poderes-rasengan`, `poderes-magen`
- **Aptidões**
  - **Aptidões de Combate** — `aptidoes-combate`
  - **Aptidões de Técnica** — `aptidoes-kugutsu`, `saika-ikki`
- **Equipamentos** — `armas`, `armas-fogo`, `equipamentos`,
  `ferramentas-utilitarias`
- **Invocações e Marionetes** — `dispositivos-kugutsu`, `kuchiyose`, `kugutsu`

Atenção: o Foundry só aplica o `packFolders` uma vez por mundo.
Em mundos novos as pastas aparecem sozinhas; em mundos que já
usavam o sistema, o mestre precisa redefinir a configuração de
compêndios uma vez — ver o CHANGELOG da v2.13.0 no README (o
comando do console e a alternativa sem comando).

- `dispositivos-kugutsu.db` — v2.16.0. Compêndio de Itens do tipo
  `equipamento` (declarado em `module.json > packs`): os 20
  dispositivos Kugutsu do catálogo (`module/config.mjs >
  DISPOSITIVOS_KUGUTSU` — H2 p. 92–96; tabela-resumo p. 103), uma
  por linha. Cada entrada traz nome, tipo "Dispositivo Kugutsu",
  dano de arma, `dispositivoId`, o efeito com fonte (livro +
  página) e o campo `todo` com o que NÃO CONSTA nos livros para
  aquele dispositivo. O preço fica 0 porque o livro cobra pelo slot
  (Leve 10 / Padrão 20 / Pesado 30 Ryos — H2 p. 91), e o custo vai
  no texto da descrição. O compêndio é gerado a partir do catálogo
  — para regenerar:
  `node ~/workspace/shinobi-no-sho/gerar-dispositivos-kugutsu.mjs`
  (o script lê `DISPOSITIVOS_KUGUTSU`; guarde-o fora da pasta do
  sistema).
- `kugutsu.db` — v1.7.0. Compêndio de Atores do tipo `marionete`
  (declarado em `module.json > packs`): os 3 exemplos do livro
  (Ofensiva, Equilibrada, Suporte — H2 p. 102) do catálogo
  (`module/config.mjs > MARIONETES_EXEMPLO`), uma por linha (formato
  JSONL do Foundry). Cada entrada traz nome, tamanho Média,
  dispositivos com slot e cargas, aptidões e a descrição com fonte.
  Os valores do marionetista (Mecanismos, Prestidigitação, Espírito)
  NÃO constam nos exemplos do livro — as fichas vêm com 0 e o jogador
  preenche na aba Kugutsu da ficha da marionete (a absorção máxima é
  derivada desses valores). O compêndio é gerado a partir do catálogo
  — para regenerar: `node ~/workspace/shinobi-no-sho/gerar-kugutsu.mjs`
  (o script lê `MARIONETES_EXEMPLO`; guarde-o fora da pasta do
  sistema).
- `aptidoes-kugutsu.db` — v1.7.0. Compêndio de Itens do tipo
  `talento` (declarado em `module.json > packs`): as 6 aptidões
  restritas do Kugutsu (`module/config.mjs > APTIDOES_KUGUTSU`),
  uma por linha. Cada entrada traz nome, tipo "Restrita (Kugutsu)",
  custo ("2 pontos de poder (além das 3 gratuitas — LB p. 20)"),
  `aptidaoId`, pré-requisitos, fonte (livro + página) e o campo
  `todo` com o que NÃO CONSTA nos livros para aquela aptidão.
  Kurohigi traz os 4 níveis cumulativos na descrição; Hitokugutsu
  traz as partes Parcial e Completa. O compêndio é gerado a partir
  do catálogo — para regenerar:
  `node ~/workspace/shinobi-no-sho/gerar-aptidoes-kugutsu.mjs`
  (o script lê `APTIDOES_KUGUTSU`; guarde-o fora da pasta do
  sistema).
- `kuchiyose.db` — v1.6.0. Compêndio de Atores do tipo `invocacao`
  (declarado em `module.json > packs`): as 23 espécies de Kuchiyose
  do catálogo (`module/config.mjs > ESPECIES_KUCHIYOSE`), uma por
  linha (formato JSONL do Foundry). Cada entrada traz nome, espécie
  já escolhida (`system.kuchiyose.especie`), NC 4, tamanho Médio e a
  descrição com fonte, atributos principais, poderes, técnicas,
  ataques e o que NÃO CONSTA nos livros para aquela espécie. O
  jogador ajusta os atributos, o NC (conforme o nível do poder usado)
  e o vínculo com o invocador na ficha criada. O compêndio é gerado
  a partir do catálogo — para regenerar:
  `node ~/workspace/shinobi-no-sho/gerar-kuchiyose.mjs`
  (o script lê `ESPECIES_KUCHIYOSE`; guarde-o fora da pasta do
  sistema).
- `ferramentas-utilitarias.db` — v1.3.0. Compêndio de Itens do tipo
  `equipamento` (declarado em `module.json > packs`): as 9 ferramentas
  da lista GAS p. 59 + Tampões de Ouvido da tabela GAS p. 70
  (do catálogo `module/config.mjs > FERRAMENTAS_UTILITARIAS`), uma por
  linha (formato JSONL do Foundry). Cada entrada traz nome, dano,
  alcance, preço, compartimentos, `ferramentaId`, fonte (livro +
  página) e o campo `todo` com o que NÃO CONSTA nos livros para
  aquela ferramenta. O compêndio é gerado a partir do catálogo — para
  regenerar: `node ~/workspace/shinobi-no-sho/gerar-ferramentas.mjs`
  (o script lê `FERRAMENTAS_UTILITARIAS`; guarde-o fora da pasta do
  sistema).
- `armas-fogo.db` — v1.2.0. Compêndio de Itens do tipo `equipamento`
  (declarado em `module.json > packs`): as 5 armas de fogo + a munição
  do catálogo (`module/config.mjs > ARMAS_DE_FOGO`), uma por linha
  (formato JSONL do Foundry). Cada entrada traz nome, dano, alcance,
  preço, compartimentos, `armaFogoId`, fonte (livro + página) e o campo
  `todo` com o que NÃO CONSTA nos livros para aquela arma. O compêndio
  é gerado a partir do catálogo — para regenerar:
  `node ~/workspace/shinobi-no-sho/gerar-armas-fogo.mjs`
  (o script lê `ARMAS_DE_FOGO` e `APTIDOES_SAIKA_IKKI`; guarde-o fora
  da pasta do sistema).
- `saika-ikki.db` — v1.2.0. Compêndio de Itens do tipo `talento`
  (declarado em `module.json > packs`): as 7 aptidões restritas do
  Saika Ikki (`module/config.mjs > APTIDOES_SAIKA_IKKI`), uma por linha.
  Cada entrada traz nome, tipo "Restrita — Saika Ikki", custo
  ("2 pontos de poder"), `aptidaoId`, pré-requisitos, fonte (livro +
  página) e o campo `todo` com o que NÃO CONSTA nos livros para aquela
  aptidão. Gerado pelo mesmo script acima.
- `aptidoes-combate.db` — v1.1.0. Compêndio de Itens do tipo `talento`
  (declarado em `module.json > packs`): as 45 aptidões de combate do
  catálogo (`module/config.mjs > APTIDOES_COMBATE`), uma por linha
  (formato JSONL do Foundry). Cada entrada traz nome, tipo Combate,
  custo ("Gratuita (1 das 3)" ou "2 pontos de poder"), `aptidaoId`,
  pré-requisitos, fonte (livro + página) e o campo `todo` com o que
  NÃO CONSTA nos livros para aquela aptidão. O compêndio é gerado a
  partir do catálogo — para regenerar: `node ~/workspace/shinobi-no-sho/gerar-aptidoes.mjs`
  (o script lê `APTIDOES_COMBATE`; guarde-o fora da pasta do sistema).
- `hijutsus-livro-basico.db`, `hijutsus-guia-avancado.db`,
  `hijutsus-hijutsus-4-1b.db`, `hijutsus-hijutsus-vol-2.db` — v2.4.0.
  Compêndios de Itens do tipo `hijutsu` (declarados em
  `module.json > packs`), UM POR LIVRO-FONTE: Livro Básico 4.1.b
  (9 hijutsus), Guia Avançado — Edição 10 Anos (5), Livro de
  Hijutsus 4.1.b (6) e Livro de Hijutsus Vol 2 (2026) (25) — total
  45, do catálogo (`module/config.mjs > HIJUTSU_DETALHES`, cada
  entrada com `livro` de origem e `atualizacoes`; quando um
  hijutsu tem atualização num livro posterior, há UMA só entrada,
  com a versão atualizada valendo). Cada entrada traz nome, tipo,
  nível 1, pré-requisitos, recurso especial, fonte (livro +
  página), `livro`, `atualizacao` (texto resumido), o campo
  `todo` com o que NÃO CONSTA nos livros para aquele hijutsu e,
  desde a v2.8.0, o campo `efeitos` com o texto dos efeitos por
  nível catalogados (303 efeitos — `module/efeitos-hijutsu.mjs`). O
  compêndio único `packs/hijutsus.db` (v0.4.0–v2.3.0) foi
  substituído por estes 4 — os `_id` das entradas são os mesmos
  (determinísticos pelo nome). Os compêndios são gerados a partir
  do catálogo — para regenerar: `node
  ~/workspace/shinobi-no-sho/gerar-hijutsus.mjs` (o script lê
  `HIJUTSU_DETALHES` e `efeitos-hijutsu.mjs`; guarde-o fora da pasta do sistema).

- `equipamentos/` — declarado em `module.json > packs`; desde a
  v2.5.0 traz a Armadura de Batalha Samurai (H1 p. 78) — 1 entrada,
  gerada por `gerar-armadura-samurai.mjs` (fora do sistema).
- `jutsus/` — declarado em `module.json > packs`; desde a
  v2.6.0 traz os 7 jutsus básicos gratuitos a todo Genin (LB p.
  123–125), gerado por `gerar-jutsus-basicos.mjs` (fora do sistema).
  Antes o arquivo `packs/jutsus.db` não existia e o compêndio
  aparecia quebrado no Foundry.
- `poderes-comuns.db` — declarado em `module.json > packs`; desde a
  v2.7.0 traz os 74 efeitos comuns do Livro Básico (Ninpou e os 5
  elementos, Fuuinjutsu, Iryou Ninjutsu, Rasengan e Magen — LB p.
  91–123, com revisões e efeitos novos do GAS p. 48–55), gerado
  por `gerar-poderes-comuns.mjs` (fora do sistema). Cada entrada é
  um item jutsu com `efeitoId` — o custo, a Dif e o dano base vêm
  do efeito (ver `documents.mjs`, `usar()`).

Formato: pastas com documentos JSON/YAML são mais simples de versionar
em git do que o LevelDB `.db` compilado. O Foundry compila os packs na
instalação; ver a documentação oficial de compêndios antes de criar o
primeiro pack.
