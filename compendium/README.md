# Shinobi no Sho — Compêndio (módulo Foundry VTT v14)

Compêndio do sistema **Shinobi no Sho** como pacote Foundry próprio
(v1.8.25, **538 entradas em 31 packs**). Um repositório, dois pacotes: o sistema vive na raiz do
repositório e o módulo vive em `compendium/` (a raiz do git é
`sistema/`, então uma pasta irmã ficaria fora do repositório).

**Estado atual:** identidade estável em toda entrada (`snsId`
explícito ou derivável dos ids de catálogo — efeito restrito inclui
a origem: `sns.efeito-restrito.<tipo>-<origem>.<efeito>`), nenhum
dado cru fora do schema do DataModel e índice do compêndio com os
campos de identidade (`indexFields` via
`CONFIG.Item/Actor.compendiumIndexFields` no
sistema: `system.snsId`, ids de catálogo, `naturezaId`, origem,
espécie/tamanho — picker e validador leem identidade sem carregar
o documento). Natureza de poder comum/restrito vive em
`naturezaId`/catálogo; texto legado `elemento` é recuperado na
migração. As seções de versão abaixo são histórico.


## v1.8.25 — itens de armazenamento (requer sistema v3.77.369+)

Pack Equipamentos só tinha armaduras: entram Coldre/Bolsa com
cinto (+1 compartimento), Mochila (+4), Pergaminho (Jutsus)
(selo 3, 6 com Fuuinjutsu 2+), Pergaminho (escrita) e Tarja
especial (selos), preço/ocupação LB p. 140, ícones próprios.
**538 entradas, 31 packs**, LevelDB recompilado. Download na
tag `v3.77.369`, junto do sistema.

## v1.8.23 — Bijuu soltas H1 p. 23 (local, não publicado)

Pack novo `bijuus-soltas-hijutsus-4-1b`: 9 atores Bijuu solta
(NC 20, Jinchuuriki 10 em Forma permanente, Vit/Chakra
infinitos). **533 entradas, 31 packs**, LevelDB recompilado.

## v1.8.20 — lote 1: itens que faltavam (local, não publicado)

Armas Especiais H1 p.82–92 (9, incl. Samehada), Tesouros
Sagrados H2 p.137–140 (5, incl. Bashousen), armas novas do
Guia p.59–72 + Kongounyoi p.11–13 (11, pack novo) e venenos
GAS p.77–86 (26, pack novo; fabricação fora). Revisões com
`*` do Guia aplicadas na Tabela de Armas. **520 entradas,
30 packs**, LevelDB recompilado.

## v1.8.0 — 55 aptidões transcritas (requer sistema v3.4.0+)

45 aptidões comuns + 10 restritas (incl. Senjutsu por
nível) transcritas dos livros, arrastáveis, com snsId
estável e traits de origem. **468 entradas, 28 packs**
LevelDB recompilados e verificados chave a chave.
Gerador idempotente fora do repo:
`gerar-aptidoes-completas-v3400.mjs` (fonte única: catálogo
do sistema), depois `compilar-packs-leveldb.mjs`.
Download na tag `v3.4.0`, junto do sistema.

## v1.7.0 — sem snapshot de efeitos (requer sistema v2.94.0+)

Itens de poder sem `efeitosCatalogo` embutido e com
`escolhasPoder: []`: o catálogo de efeitos é central no
sistema e a escolha por nível/tier nasce ao editar o poder
arrastado na ficha. 413 entradas, 28 packs LevelDB.
Regeneração: `compactar-poderes-v150.mjs`, depois
`poderes-modelo-antigo-v170.mjs`, depois compilar packs.
Download: zip anexado à release `v2.94.0` (a URL de
`download` aponta p/ a tag da release onde o zip está;
tag `compendium-vX.Y.Z` sem release dá 404 — v2.94.1).

## O que tem aqui

31 compêndios (538 entradas; pastas internas nos packs Hijutsus e Armas), declarados em
`module.json > packs` e organizados na hierarquia **LIVROS** por
`module.json > packFolders` (v1.1.0): uma pasta por livro e, dentro de
cada livro, as categorias que o livro tem — sem pastas vazias, sem
misturar conteúdo entre livros e sem duplicação. Revisões do Guia
Avançado ficam como entrada única atualizada no livro de origem.
Desde a v1.8.12 os packs Hijutsus de cada livro têm uma pasta por hijutsu/clã (ordem de nome, container primeiro, aptidões/poderes restritos daquele hijutsu/clã dentro, sem duplicar entre livros); os demais packs seguem sem pasta interna (v1.2.0).

```text
LIVROS
├── Livro Básico
│   ├── Hijutsus          hijutsus-livro-basico (52)
│   ├── Poderes Comuns    jutsus (7) + 9 packs poderes-* (1 item por poder)
│   ├── Aptidões          aptidoes-combate (124)
│   ├── Equipamentos      armas (43) + equipamentos (11)
│   └── Invocações        kuchiyose-livro-basico (6 espécies)
├── Guia Avançado
│   ├── Hijutsus          hijutsus-guia-avancado (8) + saika-ikki (7, restrita)
│   └── Equipamentos      armas-fogo (6) + ferramentas-utilitarias (10)
│                         + armas-guia-avancado (11) + venenos-guia-avancado (26)
├── Livro de Hijutsus 4.1.b
│   ├── Hijutsus          hijutsus-hijutsus-4-1b (49)
│   ├── Equipamentos      equipamentos-hijutsus-4-1b (12)
│   └── Invocações        kuchiyose (9 espécies)
└── Hijutsus Vol. 2
    ├── Hijutsus          hijutsus-hijutsus-vol-2 (92)
    ├── Kugutsu           aptidoes-kugutsu (6) + dispositivos-kugutsu (20) + kugutsu (3)
    ├── Equipamentos      equipamentos-hijutsus-vol-2 (1)
    └── Invocações        kuchiyose-hijutsus-vol-2 (8 espécies)
```

Fora dos packs Hijutsus os itens ficam soltos (sem pasta interna, v1.2.0): abrir "Aptidões de Combate" mostra as aptidões direto. Nos packs Hijutsus, abrir mostra as pastas de hijutsu/clã daquele livro.
A categoria de cada aptidão é derivada na ficha (aba Aptidões);
o dado cru do pack não carrega chave fora do schema do DataModel
(onda 63 caça-erros; validador na suíte reprova regressão).

**Atenção:** o Foundry aplica `packFolders` **uma vez por mundo**. Em
mundo novo a hierarquia LIVROS aparece sozinha; em mundo existente é
preciso **redefinir a configuração de compêndios do mundo** para ver a
nova organização (o conteúdo não muda — só as pastas da barra
lateral).

Os packs são distribuídos em **LevelDB** (`packs/<nome>/`, formato do
Foundry v11+) porque o NeDB (`.db`) não suporta pastas: as linhas
Folder escritas no `.db` viravam itens na migração e as pastas não
apareciam. Os `.db` continuam no repositório como fonte legível e
testável (geradores `gerar-*.mjs` escrevem neles); o LevelDB é
compilado por `compilar-packs-leveldb.mjs` (CLI oficial do Foundry) e
verificado chave a chave contra o `.db`. Teste da estrutura:
`node ~/workspace/shinobi-no-sho/test-v1100.mjs`.

Os 282 ícones vivem em `assets/icones/` e os `img` das entradas
apontam para `modules/shinobi-no-sho-compendium/assets/icones/`. Os
26 atores do compêndio apontam para
`systems/shinobi-no-sho/assets/retrato-padrao.svg` (referência entre
pacotes, válida no Foundry — o retrato continua no sistema). Detalhes
por pack: `packs/README.md`.

## Requisito

O módulo **requer o sistema Shinobi no Sho** (o sistema declara o
módulo ≥1.8.0 como obrigatório; verificado com o compêndio 1.8.11 local) —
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
  sistema e compêndio saem juntos na mesma release do repositório
  (tag `vX.Y.Z` do sistema, com os dois manifestos e os dois zips),
  sem reinstalar.
- **Manifestos (ler antes de publicar qualquer release):** o
  `/latest/` é um só ponteiro por repositório, então **toda release —
  do sistema OU do módulo — precisa anexar os DOIS manifestos**
  (`system.json` e `module.json`, nas versões atuais) mais o seu zip.
  Se uma release do módulo virasse Latest sem o `system.json`
  anexado, o manifesto do sistema daria 404. Os `download` são por
  tag e imutáveis: o `download` do `module.json` aponta p/ a tag
  da release onde o zip do compêndio foi anexado (ex.:
  `releases/download/v3.77.14/shinobi-no-sho-compendium-v1.8.8.zip`);
  tag sem release anexada dá 404 na instalação.

## Regenerar os packs

Os packs são gerados pelos scripts `gerar-*.mjs` (fora do pacote, em
`~/workspace/shinobi-no-sho/`), que escrevem em
`sistema/compendium/packs/`. Ordem p/ os packs de hijutsus:
`gerar-hijutsus.mjs` → `gerar-aptidoes-restritas.mjs` (127 restritas
arrastáveis, v1.3.0) → `gerar-poderes-restritos.mjs` (19 containers
de clã + 176 técnicas restritas, v1.4.0) → `compactar-poderes-v150.mjs`
(um item por poder, v1.5.0) → `poderes-modelo-antigo-v170.mjs`
(**remove o snapshot `efeitosCatalogo`** que o passo anterior grava;
sem ele a receita reintroduz o snapshot aposentado na v1.7.0 — o
catálogo de efeitos é central no sistema e o item guarda só
`poderId`/`escolhasPoder`) → `gerar-aptidoes-completas-v3400.mjs`
(aptidões transcritas, v1.8.0) → `revisar-compendio-v151.mjs`
(v1.6.0) → `node tools/promover-fonte-v3210.mjs` (promove
`system.fonte` da página já citada na descrição/catálogo — os
geradores não escrevem `fonte`, sem este passo a regeneração
perde a proveniência) → `node tools/identidade-icones-v3180.mjs`
(`snsId` explícito de arma/equipamento/marionete + liga arte
existente onde o gerador pôs `aura.svg` — idem, sem este passo
a regeneração perde identidade/ícone) → `achatar-packs-v120.mjs`
(tira pastas internas; rodar depois de qualquer gerador, que
ainda escreve pastas) → `compilar-packs-leveldb.mjs` (LevelDB + verificação chave a chave
contra o `.db`) e validar com
`node tools/validar-compendio-v3300.mjs --leveldb` (contagens,
`snsId` único/válido, nenhuma chave fora do schema, LevelDB ×
`.db`). Conferir no fim: **469 entradas, 28 packs, nenhum
`efeitosCatalogo` nos `.db`**. Os ícones são otimizados por
`integrar-icones.py` (originais 1600×1600 em `icones/`, otimizados
256×256 em `sistema/compendium/assets/icones/`). Teste:
`node ~/workspace/shinobi-no-sho/test-v2270.mjs` (220 asserções).

## Changelog

### v1.6.0 — 22 aptidões de manobra (413 entradas, sistema v2.89.0)

### v1.5.1 — revisão do compêndio (local, sistema v2.84.3)

- Descrição sem contradição 391×641; `basicoId` nos 7 jutsus
  básicos; `sort` único nos 19 containers de clã; ícone próprio
  do Magen; descrição de espécie/marionete em `system.descricao`
  (antes `biografia`, fora do schema e perdida ao arrastar);
  `efeitosCatalogo` de hijutsu/clã lido pelo sistema; contagens
  dos READMEs conferidas (413 entradas, 28 packs). Sistema exige
  módulo ≥ 1.5.0. Sem publicar.

### v1.5.0 — um item por poder (local, sistema v2.76.0)

- Removidos 74 itens de efeito comum e 176 técnicas restritas;
  poder/container guarda `efeitosCatalogo` (efeitos pegáveis +
  funcionamento) e a edição escolhe dele. Total: **413 entradas
  em 28 packs**. Aptidões restritas seguem arrastáveis.

### v1.4.0 — poderes restritos arrastáveis (local)

- +19 containers de clã e +176 técnicas restritas roláveis nos packs
  de hijutsus do livro de origem, direto no pack (LB 135 · GAS 6 ·
  H1 86 · H2 156); −1 container Magen (um poder só, LB p. 233 —
  compra/PP no poder comum). Total: **641 entradas em 28 packs**.
- Identidade `(origemTipo, origemId, efeitoRestritoId)`, gate e
  traits no item (índice do compêndio). Gerador
  `gerar-poderes-restritos.mjs` (idempotente); sistema v2.55.0
  acompanha. Ícone genérico onde não há emblema — TODO arte.

### v1.3.0 — aptidões restritas de clã/hijutsu arrastáveis (local)

- 127 entradas talento de aptidão restrita nos packs de hijutsus do
  livro de origem (LB 31 em `hijutsus-livro-basico`, H1 37 em
  `hijutsus-hijutsus-4-1b`, H2 59 em `hijutsus-hijutsus-vol-2`),
  direto no pack, sem pasta interna, sem duplicação (Maximizar uma
  vez; Desarme Agressivo já em `aptidoes-combate`). Total do módulo:
  447 entradas em 28 packs. Ícone genérico onde não há emblema de
  clã (Uchiha/Uzumaki têm) — TODO arte.
- Gerador `gerar-aptidoes-restritas.mjs` (idempotente); sistema
  v2.49.0 acompanha (identidade/escolha ao arrastar, aviso de
  duplicada).


### v1.2.0 — sem pastas dentro dos packs; Perito e Perícia Inata (2026-12-13)

- **Organização pedida pelo usuário (prints):** dentro do pack não
  deve haver pasta de categoria — abrindo "Aptidões de Combate"
  aparecem as aptidões direto. Removidas as 85 pastas internas de
  todos os packs; os 318 itens ficaram soltos (`folder: null`),
  com `_id`, conteúdo e referências preservados (nenhum UUID de
  compêndio muda). A organização é só a hierarquia **LIVROS** da
  barra lateral (`packFolders`, inalterada): todos os itens do
  sistema somente nela, cada pack na pasta do seu livro/categoria.
  Nenhum pack foi dividido: a categoria das aptidões já vive no
  item (`system.categoria`) e na ficha, então dividir
  `aptidoes-combate` por categoria só trocaria UUIDs sem ganho.
- **Perito e Perícia Inata** (Aptidões Gerais, LB p. 76) entraram
  no pack `aptidoes-combate`, arrastáveis, com a escolha de perícia
  na ficha do item (automação da v2.41.0). Sem ícone próprio ainda
  (TODO: arte no padrão bege; por enquanto `icons/svg/aura.svg`).
  De quebra, o pré-requisito da Resistência Maior no pack foi
  corrigido para o do catálogo (sem pré-requisito; "Espírito 6" era
  do Clone, LB p. 76).
- **Contagens:** 28 packs; 318 → 320 entradas; 85 → 0 pastas
  internas. Transformação reproduzível por
  `achatar-packs-v120.mjs` (fora do pacote) sobre os `.db`;
  atenção: os geradores `gerar-*.mjs` ainda escrevem pastas
  internas — regenerar um pack exige rodar o achatamento depois.
  Todos os packs recompilados em LevelDB. Teste: `test-v1200.mjs`.

### v1.1.0 — hierarquia LIVROS: um espaço por livro (2026-12-13)

- **Organização pedida pelo usuário:** pasta central `LIVROS`, uma
  pasta por livro (Livro Básico, Guia Avançado, Livro de Hijutsus
  4.1.b, Hijutsus Vol. 2) e, dentro de cada livro, as categorias que
  ele tem (Hijutsus com pasta por hijutsu, Poderes Comuns, Aptidões
  por tipo, Equipamentos, Invocações, Kugutsu) — sem pastas vazias
  artificiais, sem misturar livros e sem duplicação. Desenho e
  análise em `desenho-compendio-livros.md` (fora do pacote); opção B
  aprovada pelo usuário (divisão mínima dos packs mistos; revisão do
  Guia fica no livro de origem, como nos hijutsus).
- **Só 2 packs misturavam livros** e foram divididos por livro,
  movendo só a minoria — **18 entradas mudaram de pack** (UUID de
  compêndio novo; `_id`, nome, tipo e conteúdo byte-idênticos; itens
  já arrastados não são afetados; nenhuma referência no código usa
  UUID de compêndio):
  - `equipamentos` (10) → Livro Básico fica com 6; Armadura de
    Batalha Samurai, Armadura a Vapor e Soprador de Bolhas →
    `equipamentos-hijutsus-4-1b`; Bastão de Yagura →
    `equipamentos-hijutsus-vol-2`.
  - `kuchiyose` (23) → o maior grupo (H1, 9 espécies: Tubarões + 8
    do Rinnegan) fica no pack `kuchiyose`; Águias, Cães (Ninken),
    Cobras (Kyodaija), Lesmas, Macacos e Sapos →
    `kuchiyose-livro-basico`; Baku, Doninhas, Mariscos, Salamandras,
    Tartarugas, Aranhas, Dokis e Desenhos Vivos →
    `kuchiyose-hijutsus-vol-2`. As pastas de exclusividade
    acompanharam as espécies (a pasta-raiz "Kuchiyose" e a "Geral"
    existem em mais de um pack, com o mesmo `_id` — o UUID inclui o
    pack, sem colisão).
- **Contagens:** 24 → 28 packs; 318 entradas (nenhuma perdida,
  duplicada ou alterada — verificado linha a linha contra os `.db`
  anteriores); 82 → 85 pastas (+3 linhas de pasta Kuchiyose/Geral
  repetidas entre os packs divididos). Geradores
  `gerar-kuchiyose.mjs` e `gerar-armadura-samurai.mjs` atualizados
  para gerar os packs por livro (livro = prefixo da `fonte`), então
  regenerar reproduz a divisão. Só os 6 packs alterados/novos foram
  recompilados em LevelDB.
- **Atualização:** basta **atualizar** o módulo pelo manifesto, sem
  reinstalar (formato LevelDB inalterado). Em mundo existente, a
  hierarquia LIVROS só aparece após **redefinir a configuração de
  compêndios do mundo** (`packFolders` é aplicado uma vez por
  mundo). O `system.json` passou a declarar o módulo verificado
  1.1.0, sem bump de versão do sistema. Teste: `test-v1100.mjs`.

### v1.0.3 — reorganização: dedup dos explosivos + Magen na pasta de hijutsus (2026-12-11)

- **Dedup dos explosivos (pedido do usuário: tirar as repetições,
  manter em Ferramentas).** Bomba Luminosa, Bomba de Fumaça e Tarja
  Explosiva existiam 2 vezes cada: em `armas` (Tabela de Armas, LB
  p. 137–139) e em `ferramentas-utilitarias` (regras de uso). Agora
  existe **uma só entrada por item, em `ferramentas-utilitarias`**,
  com a descrição mesclada: regras de uso + linha da Tabela de Armas
  (Simples, Explosivo; dano; alcance da tabela; 6 itens/1 comp.;
  preço 10 Ryos). Nada se perdeu: `_id`, `ferramentaId`, quantidade,
  `danoArma` e `alcance` ("6 m" é o arremesso; "10 m de diâmetro" é
  a área de efeito, já dita na descrição da ferramenta) continuam os
  mesmos. As 3 cópias de `armas` foram removidas e a pasta
  "Explosivo" (que ficou vazia) também: `armas` passa de 45 entradas
  e 16 pastas para 42 e 15. `TABELA_ARMAS` e o catálogo de ferramentas
  continuam intactos no `config.mjs` (o runtime usa os dois); o
  filtro é só nos geradores (`gerar-armas.mjs` e
  `gerar-ferramentas.mjs`), para a regeneração reproduzir o resultado.
- **Magen na pasta de hijutsus (pedido do usuário: na pasta de
  hijutsus, numa pasta chamada Magen como os outros).** O poder Magen
  + 16 efeitos saíram do pack `poderes-magen` e foram para
  `hijutsus-livro-basico`, dentro da pasta "Magen" (que já existia e
  continha só o item do hijutsu). Os 17 documentos são byte-idênticos
  aos antigos, salvo `folder` (pasta Magen) e `sort` (601000–602600,
  logo após o item do hijutsu Magen, antes do Senjutsu): mesmos `_id`,
  nomes, tipos e `img` (que continuam em
  `assets/icones/poderes-comuns/`, válidos). O pack `poderes-magen`
  deixa de existir: removido de `module.json` (packs e packFolders
  "Poderes Básicos") e do repositório (`.db` + pasta LevelDB).
  **Consequência conhecida:** as 17 entradas mudam de pack, então o
  UUID de compêndio delas muda (a coleção muda; o `_id` é mantido).
  Itens já arrastados para atores não são afetados (são cópias).
  `PODERES_COMUNS` continua com o Magen no `config.mjs` (o runtime
  usa `poderId: "magen"`); a mudança é só nos geradores
  (`gerar-poderes-comuns.mjs` pula o Magen e apaga o `.db`;
  `gerar-hijutsus.mjs` gera as 17 entradas no pack do Livro Básico).
- **Contagens:** 25 → 24 packs; 321 → 318 entradas (só os 3
  explosivos removidos; o Magen só mudou de pack); 83 → 82 pastas
  (só a Explosivo removida). Nenhuma outra entrada mudou de `_id`,
  nome, tipo ou pack (verificado por diff contra os `.db` anteriores:
  os 21 `.db` não tocados estão byte-idênticos).
- **Atualização:** basta **atualizar** o módulo pelo manifesto — desta
  vez **não é preciso reinstalar**, porque o formato continua LevelDB
  (a v1.0.2 exigiu reinstalação porque o formato mudou de NeDB para
  LevelDB; aqui só o conteúdo dos packs mudou). Teste:
  `test-v1030.mjs` (1074 asserções).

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

## v1.8.11 — organização (local, não publicado)

Ordem manual das pastas LIVROS, rótulos com categoria/livro,
container primeiro dentro do pack, Rinnegan (Aptidão)
distinguível e sem ícone genérico aura. LevelDB recompilado:
469 entradas em 28 packs, 0 divergência.

## v1.8.12 — pasta por hijutsu (local, não publicado)

69 pastas de hijutsu/clã nos packs Hijutsus dos 4 livros
(+ Saika Ikki e aptidões Kugutsu), 214 itens guardados,
container primeiro para arrastar o poder inteiro. LevelDB
recompilado: 469 entradas + 69 pastas em 28 packs, 0
divergência. Mundo existente pode precisar reinstalar o
módulo/redefinir compêndios para ver as pastas.
