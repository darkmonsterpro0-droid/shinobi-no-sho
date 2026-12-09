# packs/ — Compêndios do sistema

- `hijutsus.db` — v0.4.0. Compêndio de Itens do tipo `hijutsu` (declarado
  em `system.json > packs`): os 40 hijutsus do catálogo
  (`module/config.mjs > HIJUTSU_DETALHES`), um por linha (formato JSONL
  do Foundry). Cada entrada traz nome, tipo, nível 1, pré-requisitos,
  recurso especial, fonte (livro + página) e o campo `todo` com o que
  NÃO CONSTA nos livros para aquele hijutsu. O compêndio é gerado a
  partir do catálogo — para regenerar: `node ~/workspace/shinobi-no-sho/gerar-hijutsus.mjs`
  (o script lê `HIJUTSU_DETALHES`; guarde-o fora da pasta do sistema).
- `jutsus/` e `equipamentos/` — declarados em `system.json > packs`,
  ainda vazios (TODO futuro).

Formato: pastas com documentos JSON/YAML são mais simples de versionar
em git do que o LevelDB `.db` compilado. O Foundry compila os packs na
instalação; ver a documentação oficial de compêndios antes de criar o
primeiro pack.
