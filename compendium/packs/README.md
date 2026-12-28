# compendium/packs/ — Compêndios do módulo

Estado atual (módulo v1.8.25): **538 entradas em 31 packs**, sem
`efeitosCatalogo` em nenhum item (catálogo de efeitos central no
sistema desde a v1.7.0; poder guarda `poderId` + `escolhasPoder: []`).
Contagem por pack: aptidoes-combate 124 · hijutsus-livro-basico 52 ·
hijutsus-hijutsus-vol-2 92 · hijutsus-hijutsus-4-1b 49 ·
hijutsus-guia-avancado 8 · saika-ikki 7 · armas 43 · equipamentos 11 ·
equipamentos-hijutsus-4-1b 12 · equipamentos-hijutsus-vol-2 6 ·
armas-guia-avancado 11 · venenos-guia-avancado 26 ·
armas-fogo 6 · ferramentas-utilitarias 10 · dispositivos-kugutsu 20 ·
aptidoes-kugutsu 6 · kugutsu 3 · jutsus 7 · 9× poderes-* 1 ·
kuchiyose-livro-basico 6 · kuchiyose 9 · kuchiyose-hijutsus-vol-2 8.
Nenhuma chave fora do schema do DataModel no dado cru do `.db`
(onda 63 caça-erros: 2.223 chaves legadas removidas após diff
efeitos/todo × catálogo — talento `tipo`/`origem`/`custo`/
`categoria`/`todo`/`gratuita`, hijutsu `efeitos`/`livro`/
`atualizacao`/`todo`, jutsu `elemento`/`nivel`/`nivelUsado`
materializados em `naturezaId`/`nivelComprado`, ator
`identidade.*` legada/`recursoExtra`/`habilidades.*.valor`
derivado; `restrita` materializada nas 13 de Kugutsu/Saika).
Identidade de cada entrada é o `snsId` explícito ou derivável dos
ids de catálogo (efeito restrito inclui a origem); o índice do
compêndio expõe esses campos (`compendiumIndexFields` no sistema).
Efeitos/todo/custo vivem no catálogo em código, não no pack;
`tools/validar-compendio-v3300.mjs` (na suíte) reprova chave
fora do schema e divergência LevelDB × `.db`.

## v2.27.0 — os compêndios saíram do sistema

Desde a v2.27.0 os compêndios vivem no módulo próprio **"Shinobi no
Sho — Compêndio"** (`compendium/`, mesmo repositório do sistema):
`module.json` declara os 28 packs e as pastas; o sistema (v2.27.0+)
declara o módulo como obrigatório (`system.json >
relationships.requires`). Atualizações de sistema e
compêndio saem juntas na mesma release do repositório (dois
manifestos + dois zips), sem reinstalar. Os geradores
(`gerar-*.mjs`, fora do pacote) agora escrevem aqui, e os `img` das
entradas apontam para `modules/shinobi-no-sho-compendium/assets/icones/`.
Nenhuma entrada mudou de `_id`, nome, tipo ou conteúdo na mudança —
só o lugar onde vive e o prefixo do caminho do ícone.

## Organização em pastas — hierarquia LIVROS (módulo v1.1.0)

Na barra de Compendium do Foundry os 28 compêndios aparecem na
hierarquia **LIVROS**, declarada em `module.json > packFolders`
(campo oficial do Foundry v14, aninhado em 3 níveis): uma pasta por
livro e, dentro de cada livro, as categorias que ele tem — sem
pastas vazias, sem misturar conteúdo entre livros e sem duplicação.
Revisões do Guia Avançado ficam como entrada única atualizada no
livro de origem.

- **LIVROS**
  - **Livro Básico**
    - **Hijutsus** — `hijutsus-livro-basico`
    - **Poderes Comuns** — `jutsus`, `poderes-ninpou`, `poderes-doton`, `poderes-fuuton`, `poderes-katon`, `poderes-raiton`, `poderes-suiton`, `poderes-fuuinjutsu`, `poderes-iryou`, `poderes-rasengan`
    - **Aptidões** — `aptidoes-combate`
    - **Equipamentos** — `armas`, `equipamentos`
    - **Invocações** — `kuchiyose-livro-basico`
  - **Guia Avançado**
    - **Hijutsus** — `hijutsus-guia-avancado`, `saika-ikki`
    - **Equipamentos** — `armas-fogo`, `ferramentas-utilitarias`
  - **Livro de Hijutsus 4.1.b**
    - **Hijutsus** — `hijutsus-hijutsus-4-1b`
    - **Equipamentos** — `equipamentos-hijutsus-4-1b`
    - **Invocações** — `kuchiyose`
  - **Hijutsus Vol. 2**
    - **Hijutsus** — `hijutsus-hijutsus-vol-2`
    - **Kugutsu** — `aptidoes-kugutsu`, `dispositivos-kugutsu`, `kugutsu`
    - **Equipamentos** — `equipamentos-hijutsus-vol-2`
    - **Invocações** — `kuchiyose-hijutsus-vol-2`

Os dois packs que misturavam livros foram divididos por livro na
v1.1.0 (`equipamentos` e `kuchiyose`, movendo só a minoria — 18
entradas com UUID de compêndio novo, `_id` e conteúdo preservados;
detalhes no changelog do `compendium/README.md`).

Atenção: o Foundry só aplica o `packFolders` uma vez por mundo.
Em mundos novos a hierarquia aparece sozinha; em mundos existentes,
o mestre precisa **redefinir a configuração de compêndios do mundo**
uma vez para ver a nova organização (o conteúdo não muda — só as
pastas da barra lateral).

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
- `kuchiyose.db`, `kuchiyose-livro-basico.db`,
  `kuchiyose-hijutsus-vol-2.db` — v1.6.0, divididos por livro no
  módulo v1.1.0 (LB 6, H1 9 no pack `kuchiyose`, H2 8). Compêndios
  de Atores do tipo `invocacao`
  (declarados em `module.json > packs`): as 23 espécies de Kuchiyose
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
  (declarado em `module.json > packs`): as 124 aptidões do
  catálogo (`module/config.mjs > APTIDOES_COMBATE`), uma por linha
  (formato JSONL do Foundry). Cada entrada traz nome, tipo Combate,
  custo ("Gratuita (1 das 3)" ou "2 pontos de poder"), `aptidaoId`,
  pré-requisitos, fonte (livro + página) e o campo `todo` com o que
  NÃO CONSTA nos livros para aquela aptidão. O compêndio é gerado a
  partir do catálogo — para regenerar: `node ~/workspace/shinobi-no-sho/gerar-aptidoes.mjs`
  (o script lê `APTIDOES_COMBATE`; guarde-o fora da pasta do sistema).
- `hijutsus-livro-basico.db` (52), `hijutsus-guia-avancado.db` (8),
  `hijutsus-hijutsus-4-1b.db` (49), `hijutsus-hijutsus-vol-2.db` (92)
  — UM PACK POR LIVRO-FONTE, com container + aptidões restritas
  arrastáveis do livro: LB 19 containers `hijutsu` + 32 talentos +
  1 `jutsu` (Magen, poder comum); Guia Avançado 5 + 3; H1 12 + 37;
  H2 27 + 65. Container guarda identidade (`hijutsuId`/`claId`),
  tipo, nível, custos e `efeitosEscolhidos`; efeitos/fonte/todo vivem
  no catálogo em código (`HIJUTSU_DETALHES`/`efeitos-hijutsu.mjs`),
  sem `efeitosCatalogo` no item e sem campos legados
  `efeitos`/`livro`/`atualizacao`/`todo` no `.db` (onda 63).
  Regenerar (fora do pacote, nesta ordem):
  `gerar-hijutsus.mjs` → `gerar-aptidoes-restritas.mjs` →
  `gerar-poderes-restritos.mjs` → `compactar-poderes-v150.mjs` →
  `poderes-modelo-antigo-v170.mjs` (remove `efeitosCatalogo`) →
  `achatar-packs-v120.mjs` → `compilar-packs-leveldb.mjs`.

- `equipamentos.db`, `equipamentos-hijutsus-4-1b.db`,
  `equipamentos-hijutsus-vol-2.db` — declarados em
  `module.json > packs`; divididos por livro no módulo v1.1.0
  (Livro Básico 6, H1 3 incluindo a Armadura de Batalha Samurai,
  H2 1 — o Bastão de Yagura), gerados por
  `gerar-armadura-samurai.mjs` (fora do sistema).
- `jutsus/` — declarado em `module.json > packs`; desde a
  v2.6.0 traz os 7 jutsus básicos gratuitos a todo Genin (LB p.
  123–125), gerado por `gerar-jutsus-basicos.mjs` (fora do sistema).
  Antes o arquivo `packs/jutsus.db` não existia e o compêndio
  aparecia quebrado no Foundry.
- Poderes comuns: 9 packs `poderes-*`, 1 item por poder, **sem
  `efeitosCatalogo`** (v1.7.0): o item guarda `poderId`,
  `nivelComprado` e `escolhasPoder: []`; efeitos e funcionamento vêm
  do catálogo central do sistema. O antigo pack único de efeitos não
  existe mais.

Formato: cada pack tem a fonte legível `<nome>.db` (JSONL, uma
entrada por linha, escrita pelos geradores `gerar-*.mjs` fora do
pacote) e a pasta LevelDB `<nome>/` que o Foundry lê, compilada por
`compilar-packs-leveldb.mjs` (CLI oficial) e verificada chave a chave
contra o `.db`. O Foundry não compila nada na instalação: regenerou
o `.db`, recompila o LevelDB antes de publicar. Receita completa e
ordem dos passos: `../README.md` › Regenerar os packs.
