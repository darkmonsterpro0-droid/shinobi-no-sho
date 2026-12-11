# Shinobi no Sho — Compêndio (módulo Foundry VTT v14)

Compêndio do sistema **Shinobi no Sho** como pacote Foundry próprio
(v1.0.2). Um repositório, dois pacotes: o sistema vive na raiz do
repositório e o módulo vive em `compendium/` (a raiz do git é
`sistema/`, então uma pasta irmã ficaria fora do repositório).

## O que tem aqui

25 compêndios (321 entradas + 83 linhas de pasta), declarados em
`module.json > packs` e organizados em pastas por `module.json >
packFolders` (os mesmos nomes, pastas e conteúdos que o sistema tinha
até a v2.26.2 — nenhuma entrada mudou de `_id`, nome, tipo ou
conteúdo na separação), com pastas DENTRO dos compêndios (v1.0.2):

- **Poderes Básicos** — `jutsus` (7 jutsus básicos) + 10 packs de
  poderes comuns (`poderes-ninpou`, `poderes-doton`, `poderes-fuuton`,
  `poderes-katon`, `poderes-raiton`, `poderes-suiton`,
  `poderes-fuuinjutsu`, `poderes-iryou`, `poderes-rasengan`,
  `poderes-magen`) — 74 efeitos + 10 itens de poder.
- **Hijutsus** — um pack por livro: `hijutsus-livro-basico` (9),
  `hijutsus-guia-avancado` (5), `hijutsus-hijutsus-4-1b` (6),
  `hijutsus-hijutsus-vol-2` (25) — 45 no total. Cada pack tem a pasta
  "Hijutsus" com uma subpasta por hijutsu, com o item dentro dela.
- **Aptidões** — `aptidoes-combate` (55) em 5 pastas com os nomes do
  Ricardo ("Aptidões de Combate", "Aptidões Gerais", "Aptidões de
  Técnicas", "Aptidões de Manobra", "Aptidões Shinobi"),
  `aptidoes-kugutsu` (6) na pasta "Kugutsu no Jutsu", `saika-ikki`
  (7).
- **Equipamentos** — `armas` (45) em 16 pastas (Simples/Marciais →
  categoria), `armas-fogo` (6) em 2 pastas (Marciais → Fogo),
  `equipamentos` (10), `ferramentas-utilitarias` (10),
  `dispositivos-kugutsu` (20) na pasta "Kugutsu no Jutsu".
- **Invocações e Marionetes** — `kuchiyose` (23 espécies) na pasta
  "Kuchiyose" → "Geral" (10) + exclusivas por clã/hijutsu (Hatake,
  Sarutobi, Hoshigaki, Shimura, Rinnegan, Gorudogumo), `kugutsu` (3
  marionetes de exemplo) na pasta "Kugutsu no Jutsu".

Os packs são distribuídos em **LevelDB** (`packs/<nome>/`, formato do
Foundry v11+) porque o NeDB (`.db`) não suporta pastas: as linhas
Folder escritas no `.db` viravam itens na migração e as pastas não
apareciam. Os `.db` continuam no repositório como fonte legível e
testável (geradores `gerar-*.mjs` escrevem neles); o LevelDB é
compilado por `compilar-packs-leveldb.mjs` (CLI oficial do Foundry) e
verificado chave a chave contra o `.db`. Teste das pastas:
`node ~/workspace/shinobi-no-sho/test-v2290-pastas.mjs` (1071
asserções).

Os 285 ícones vivem em `assets/icones/` e os `img` das entradas
apontam para `modules/shinobi-no-sho-compendium/assets/icones/`. Os
26 atores do compêndio apontam para
`systems/shinobi-no-sho/assets/retrato-padrao.svg` (referência entre
pacotes, válida no Foundry — o retrato continua no sistema). Detalhes
por pack: `packs/README.md`.

## Requisito

O módulo **requer o sistema Shinobi no Sho v2.27.0 ou superior** —
sozinho ele não joga, porque os tipos de documento dos compêndios
(`jutsu`, `equipamento`, `talento`, `hijutsu`, `invocacao`,
`marionete`) vivem no sistema. O sistema declara o módulo como
obrigatório (`system.json > relationships.requires`), então instalar o
sistema já pede o módulo junto. O módulo não declara o sistema como
obrigatório para não criar dependência circular.

## Instalação e atualização

- **Instalar:** pelo manifesto
  `https://github.com/darkmonsterpro0-droid/shinobi-no-sho/releases/latest/download/module.json`
  (o Foundry pede o módulo ao instalar o sistema v2.27.0+).
- **Atualizar:** o manifesto `/latest/` serve sempre a versão atual;
  atualizações do compêndio saem por release do módulo
  (`compendium-vX.Y.Z`), sem reinstalar o sistema.
- **Manifestos (ler antes de publicar qualquer release):** o
  `/latest/` é um só ponteiro por repositório, então **toda release —
  do sistema OU do módulo — precisa anexar os DOIS manifestos**
  (`system.json` e `module.json`, nas versões atuais) mais o seu zip.
  Se uma release do módulo virasse Latest sem o `system.json`
  anexado, o manifesto do sistema daria 404. Os `download` são por
  tag e imutáveis: módulo
  `releases/download/compendium-v1.0.2/shinobi-no-sho-compendium-v1.0.2.zip`.
  Tags do módulo: `compendium-vX.Y.Z` (as do sistema são `vX.Y.Z`).

## Regenerar os packs

Os packs são gerados pelos scripts `gerar-*.mjs` (fora do pacote, em
`~/workspace/shinobi-no-sho/`), que escrevem em
`sistema/compendium/packs/`. Os ícones são otimizados por
`integrar-icones.py` (originais 1600×1600 em `icones/`, otimizados
256×256 em `sistema/compendium/assets/icones/`). Teste:
`node ~/workspace/shinobi-no-sho/test-v2270.mjs` (220 asserções).

## Changelog

### v1.0.2 — correção: pastas dentro dos compêndios (2026-12-11)

- **Causa raiz das pastas não aparecerem: os packs eram distribuídos
  só como NeDB (`.db`), e o NeDB não suporta pastas.** No Foundry
  v11+, pastas de compêndio só existem como documentos `Folder` na
  coleção `!folders` do LevelDB — o CLI oficial
  (`@foundryvtt/foundryvtt-cli`, `compileNedb`) pula documentos
  `!folders` com o comentário "NeDB doesn't support folders". As
  linhas Folder no `.db` (formato certo: `type: "Item"` = tipo
  contido, schema Folder) viravam itens na migração NeDB→LevelDB e a
  lista ficava plana. Correção: os 25 packs passam a ser distribuídos
  em LevelDB (`packs/<nome>/`, compilados com o CLI oficial por
  `compilar-packs-leveldb.mjs` e verificados chave a chave contra o
  `.db`); os `.db` ficam como fonte legível/testável. **Ao atualizar,
  é preciso reinstalar o módulo pelo manifesto** (a pasta do pacote é
  substituída e os packs são re-lidos; só trocar os `.db` não basta,
  porque o Foundry usa o LevelDB já migrado).
- **Pastas de hijutsus por livro:** em cada um dos 4 packs, pasta
  "Hijutsus" → uma subpasta por hijutsu (49 pastas novas), com o item
  do hijutsu dentro da sua pasta.
- **Nomes das 5 pastas de aptidões** passam a ser os do Ricardo:
  "Aptidões de Combate", "Aptidões Gerais", "Aptidões de Técnicas",
  "Aptidões de Manobra", "Aptidões Shinobi" (só o nome da pasta muda;
  `system.categoria` das entradas continua igual).
- **Kuchiyose por exclusividade:** pasta "Kuchiyose" → "Geral" (10) +
  Hatake (Cães), Sarutobi (Macacos), Hoshigaki (Tubarões), Shimura
  (Baku), Rinnegan (8), Gorudogumo (Aranhas) — vínculo do catálogo
  (`ESPECIES_KUCHIYOSE.exclusiva`, citado na biografia da espécie).
- **Kugutsu no Jutsu:** pasta do hijutsu em `aptidoes-kugutsu` (6),
  `dispositivos-kugutsu` (20) e `kugutsu` (3 marionetes).
- **Armas confirmadas:** `armas.db` já tinha as 16 pastas e
  `armas-fogo.db` as 2 — regenerar com os geradores atuais não mudou
  nada (o diagnóstico de "desatualizado" estava defasado).
- **Sincronização gerador × .db:** ao regenerar, 9 textos de
  `system.efeitos` de hijutsus e 3 biografias de Kuchiyose foram
  atualizados para o catálogo atual (com citações de página); os
  geradores de Kuchiyose e Kugutsu passaram a escrever o
  `retrato-padrao.svg` do sistema, como o `.db` commitado já fazia.
- Nenhuma entrada mudou de `_id`, nome, tipo ou pack (nenhum UUID de
  compêndio quebrou); só `folder` e pastas mudaram. Total: 321
  entradas + 83 pastas. Teste: `test-v2290-pastas.mjs` (1071
  asserções).

### v1.0.1 — correção (2026-12-11)

- **Os 25 packs passam a declarar `"system": "shinobi-no-sho"` em
  `module.json`.** O Foundry v14 exige esse campo para packs de Actor
  e Item em módulos — sem ele, o módulo falhava na validação ao
  instalar ("The Compendium pack ... must declare the \"system\" upon
  which it depends") e o sistema não conseguia instalar a dependência
  automaticamente. Nos `system.json` até a v2.26.2 o campo não era
  necessário (os packs pertenciam ao próprio sistema), por isso o erro
  só apareceu depois da separação do compêndio em módulo na v2.27.0.
  Nenhuma entrada mudou de conteúdo; só o manifesto.
