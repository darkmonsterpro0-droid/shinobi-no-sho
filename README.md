# Shinobi no Sho — Sistema para Foundry VTT v14

## Ajuda rápida (atual)

**Instalação.** Instale o sistema **e** o módulo
**Shinobi no Sho — Compêndio** (obrigatório, declarado em
`relationships.requires`): sem o módulo não há compêndios
(28 packs) para arrastar poderes, aptidões, armas e hijutsus —
o sistema avisa o mestre ao abrir o mundo. Atualize os dois
juntos, pela mesma release.

**Idioma.** pt-BR é o idioma do sistema. O en é **parcial**
(decisão C3): os rótulos localizados (`lang/en.json`) estão
traduzidos, mas textos de regra, chat e diálogos continuam em
pt-BR — não é uma tradução completa.

**Ficha (abas reais).** Principal, Poderes, Aptidões e
Equipamentos; Kuchiyose e Kugutsu só aparecem para quem tem
acesso. Modo Jogar/Editar alterna no cabeçalho.

**HUD de combate (fichário, 7 cartas).** Personagem, Padrão,
Movimento, Parcial, Completa, Equipamentos e Modos — só a
carta mais recente aberta, minimizar/restaurar pela aba
("Nome +"/"Nome −"). Abre pelo botão na barra lateral de
controles da cena (token selecionado) ou por macro
(`game.shinobi.CombatHud.show(actor)`). Condições só pelo
token; Agarrar/Escapar ficam com a mesa.

**Teste de 5 passos (atual).** (1) Mundo novo com sistema +
compêndio ativos: sem aviso de compêndio ausente e os packs
aparecem nas pastas. (2) Criar shinobi, arrastar um poder do
compêndio e abrir o diálogo de editar poder (efeitos por
nível). (3) Selecionar o token, abrir o HUD pela barra
lateral e trocar entre as 7 cartas. (4) Usar um efeito pelo
HUD: nível usado, custo de chakra e cartão de chat com
desfazer. (5) Entrar em combate e passar o turno: ticks
(Sangrando/morrendo/manutenção) e condições expiram sem
cobrar duas vezes ao voltar o turno.

**API para macros/módulos (`game.shinobi`, congelada).**
`CombatHud` (abrir o HUD), `compendioDisponivel()`,
`acoes`/`acaoPorId`/`acaoPorHandler`/`validarRegistroAcoes`
(registro canônico), `acoesDisponiveis(ator)` e
`executarAcao(ator, id, opts)` (hooks `shinobi.pre/posUsarAcao`),
`validarCriacao(ator)`/`resumoCriacao(ator)` (só leitura),
`breakdownPassivas`/`breakdownRestritos`, `planoClone`,
`carregarPlanos()` (183 plano* só-macro, dynamic, onda 83),
`estadoKyoudo`, `sentidos(ator)`, `escaparHtml`,
`validarItensCompendio`, `migracoes`/`versaoSchema`,
`descartesMigracao()` e `legadoMigracao(documento)` (só
mestre). `game.system.shinobi` é o mesmo objeto
(compatibilidade). Fonte: `module/main.mjs` (setup).

## v3.77.19 — caça contínua a erros, ondas 80–82 (local, não publicado)

- Ataque: margem "—" não critica, Técnica Eficiente não piora
  crítico, camuflagem/modos CC/projétil/Sharingan corrigidos.
- Ficha: capanga por claId, pré-requisito permanente, poder
  dono manda no nível, PdM exibição igual rolagem.
- Diálogos/docs: en parcial honesto, ajuda atual no topo,
  picker sem perder trabalho, Esc Shunjutsu mantém modo.
- Compêndio 1.8.8 inalterado. Pacote `release-v37719/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas indefeso aliado/clã/sociais/Eremita/Hakken.

## v3.77.20 — caça contínua a erros, ondas 83–85 (local, não publicado)

- Performance: plano* só-teste fora da carga (−43% automacao),
  CSS sombra idêntica removida com cascata provada igual.
- Catálogo: Bijuu/PK custo certo, fórmula fonte única,
  fechado 354 (98/256/288), categoria alternativa guardada.
- Ficha a11y: numérico vazio não derruba submit, picker nas
  abas, drop só Editar, motivos focáveis, alvos 32px.
- Compêndio 1.8.8 inalterado. Pacote `release-v37720/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas indefeso/clã/sociais/Eremita/Hakken/página ficha.

## v3.77.21 — caça contínua a erros, ondas 86–88 (local, não publicado)

- Motor/segurança: flags/dataset forjados saneados por tipo,
  sensores sem TypeError/Infinity, deleção não apaga protegido.
- UI/a11y: part Rolagens que não compilava removida, motivos
  focáveis, foco estável, disabled com motivo no HUD.
- Catálogo: compra LB140 ocupa compartimento (LB p. 140),
  container hijutsu/clã sem ação própria; LevelDB 0 divergência.
- Compêndio 1.8.9. Pacote `release-v37721/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas indefeso/clã/sociais/Eremita/Hakken/página ficha/
  mochila-coldre capacidade/preço null armas.

## v3.77.22 — caça contínua a erros, ondas 89–91 (local, não publicado)

- Turno: morto não rola/cobra no mesmo turno, condição alias/
  duração presa, escrita parcial anti lost-update, reset resiliente.
- HUD/diálogos: subaba vazia alcançável, foco estável, diálogo
  sem perder escolhas em silêncio, chat nome longo sem estouro.
- Dados: migração não lança em legado forjado (trim/nível/circular/
  profundidade), preset congelado, tamanhos femininos completos.
- Compêndio 1.8.9 inalterado. Pacote `release-v37722/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas indefeso/clã/sociais/Eremita/Hakken/página ficha/
  mochila-coldre/preço null/Hachimon de morto.

## v3.77.23 — caça contínua a erros, ondas 92–94 (local, não publicado)

- Ataque: forjados saneados, projétil serializado sem recobrar,
  Ataque Múltiplo consome modo, Investida/adjacência/defesa aliada.
- Ficha: submit stale não sobrescreve outro cliente, Jogar sem
  construção vazando, drop duplicada antes do aviso, foco/details.
- Config/API: ~130 trim guardados, delta sem poluir protótipo,
  validadores acusam sem lançar, i18n 442/442.
- Compêndio 1.8.9 inalterado. Pacote `release-v37723/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.24 — caça contínua a erros, ondas 95–97 (local, não publicado)

- Poderes/modos: débito atômico na fila, gate+trava+rollback,
  nível/custo forjados presos, bônus Senjutsu sem duplicar.
- Performance: listener HUD não vaza, ficha sem varredura DOM,
  parte não pedida não prepara, CSS −8,6% provado igual.
- Compêndio: receita README idempotente (fonte/ícone não revertem),
  validador snsId fonte única, sort determinístico.
- Compêndio 1.8.10. Pacote `release-v37724/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.25 — caça contínua a erros, ondas 98–100 (local, não publicado)

- Economia/clones: item solto não cunha, recompensa dedupe/gate,
  invocação trava+preparo preso, clone sem ryos duplicado.
- A11y: role=img focável fora, combobox clã seleção≠destaque,
  aria-live repete, busca debounce, ✓ com sr-only.
- Criação: NC/container crus não cunham PP nem furam gate,
  atributo mínimo confere os 7, pré-requisito desconhecido manual.
- Compêndio 1.8.10 inalterado. Pacote `release-v37725/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.26 — caça contínua a erros, ondas 101–103 (local, não publicado)

- Chat: claim sem id não colide, relida honesta, desfazer delta
  atravessa zero, proposta concluída não reabre, inputmode.
- Design: role=img residual fora, hover não acende disabled,
  tabular/cantos concêntricos, retrato/olho sem corte.
- Derivados: NC cru fechado, Yin/Yang exposto (era sempre 0),
  Velocista/marionete/invocação saneados.
- Compêndio 1.8.10 inalterado. Pacote `release-v37726/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.27 — caça contínua a erros, ondas 104–106 (local, não publicado)

- i18n: {max} literal fora, comentário visível fora, plural nos
  diálogos, SemChakra com próximo passo, localize onde já havia chave.
- Itens: migração/subtipo/ficha saneados, compêndio travado,
  vínculo forjado não inventa preço/dano.
- Hooks: registro idempotente, erro isolado por passo, trava
  Nova cena em módulo, canvasReady por uuid.
- Compêndio 1.8.10 inalterado. Pacote `release-v37727/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.28 — caça contínua a erros, ondas 107–109 (local, não publicado)

- Combate: dano/crítico forjado saneado, Sangrando teto 99,
  Fatigado×Exausto substitui, morto não defende/estabiliza.
- Ficha: submit stale só campo-alvo, picker pelo drop, guard
  Editar, delete confirma, item sem nome rotulado.
- Automação: nível preso à faixa do efeito, PP não é custo de
  uso (desconhecido 394), 642/354 fechados mantidos.
- Compêndio 1.8.10 inalterado. Pacote `release-v37728/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.29 — caça contínua a erros, ondas 110–112 (local, não publicado)

- HUD: disabled com motivo, tile nível efetivo, ator/nível
  capturados no clique, caixa nível não rouba clique.
- Dados: escolha.valor preservado, inválido volta ao inicial
  (não mínimo), tipos saneados em todo schema.
- Performance: índices 642 descritores, catálogo indexado,
  memória por ator limpa no delete, timer cancelado.
- Compêndio 1.8.10 inalterado. Pacote `release-v37729/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.30 — caça contínua a erros, ondas 113–115 (local, não publicado)

- Segurança: EXP/patente qualquer forma, uuid×id coerente,
  proposta flag×conteúdo, XSS nomes/ids.
- A11y: total perícia nomeado, label-in-name, headings,
  picker destaque, placeholder contraste, aria-controls.
- Compêndio: validador não reescreve pack, snsId flags,
  zip sem ocultos/duplicado. 469/28, aura 38.
- Compêndio 1.8.10 inalterado. Pacote `release-v37730/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.31 — caça contínua a erros, ondas 116–118 (local, não publicado)

- Turno: chave por ator, rodada reiniciada limpa, cena nova
  sincroniza, iniciativa token ativo/executor único.
- Design: @container Principal/identidade vivo, select teto,
  :active guarda, tile cresce nome longo.
- Economia: item apagado não cunha, retry relida, invocação
  preparo/cartão, clone dispensa só cloneDe.
- Compêndio 1.8.10 inalterado. Pacote `release-v37731/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.32 — caça contínua a erros, ondas 119–121 (local, não publicado)

- Poderes: meta dedupe, Hachimon/PK trava+rollback, Senjutsu
  exige Modo Eremita, Item.usar rollback técnico.
- Chat: claim expirado expira, botão stale dispatcher,
  sintético uuid, desfazer confere nota.
- Criação: clã tipo catálogo, nível 0 não libera, NC string
  não concatena, PP inteiro, pré-requisito inteiro.
- Compêndio 1.8.10 inalterado. Pacote `release-v37732/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.33 — caça contínua a erros, ondas 122–124 (local, não publicado)

- Ataque: múltiplo golpe certo, Hachimon restrição bônus,
  token hidden fora, projétil relida, camuflagem saneada.
- Item: submit allowlist/campo-alvo, guard construir,
  picker dedupe/sem acento/Enter.
- Derivados: outro inválido 0, boolean estrito, forjado não
  derruba prepare, breakdown invocação/marionete.
- Compêndio 1.8.10 inalterado. Pacote `release-v37733/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.34 — caça contínua a erros, ondas 125–127 (local, não publicado)

- Sensores: Kai não lança, sintético uuid, genjutsu saneado,
  hidden estrito, alcance resincroniza.
- HUD: toggle chave estável, carta corrida geração,
  Desequipar nomeado, modo nome no erro.
- Automação: Senjutsu nivelMax=nivel, pré-req texto no
  descritor, custo fonte única, validador furos. 642/354.
- Compêndio 1.8.10 inalterado. Pacote `release-v37734/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.35 — caça contínua a erros, ondas 128–130 (local, não publicado)

- Meta: restrito/aptidão consome, rollback delta, âncora uuid.
- Ficha: faixa schema no submit, construção só Editar,
  aba marionete, title nome longo.
- i18n: plural sem (s), localize chave existente, erro
  próximo passo, Chakra termo. 443/443.
- Compêndio 1.8.10 inalterado. Pacote `release-v37735/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.36 — caça contínua a erros, ondas 131–133 (local, não publicado)

- Combate: crítico exige acerto, defesa boolean estrito,
  Sangrando serializado, morto não estabiliza/ticka.
- Performance: arma indexada, filas liberam ator, picker cache.
- Segurança: hasOwn lookup (constructor não ativa Hachimon),
  payload strip profundo, XSS notificação.
- Compêndio 1.8.10 inalterado. Pacote `release-v37736/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.37 — caça contínua a erros, ondas 134–136 (local, não publicado)

- Hooks: renderChat fila pré-ready, ready isolado, canvas/delete.
- A11y: halo foco, alvo 32, identidade empilha estreito,
  prévia rolável, aria-controls/labelledby HUD.
- Dados: constructor/__proto__ não derruba migrate, DAG linear,
  id gigante limpa.
- Compêndio 1.8.10 inalterado. Pacote `release-v37737/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.38 — caça contínua a erros, ondas 137–139 (local, não publicado)

- Economia: catch relê pousado, cartão transacaoId.
- Compêndio: manifesto/pack/zip-slip, build gated LevelDB.
  469/28 aura 38.
- Turno: Shunjutsu repergunta, rodada teto, cena reset login,
  combatente apagado não ticka.
- Compêndio 1.8.10 inalterado. Pacote `release-v37738/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.39 — caça contínua a erros, ondas 140–142 (local, não publicado)

- Poderes: PK estado, Hachimon espera/nível clamp, meta fila.
- Chat: claim futuro anterior, grupo sintético uuid.
- Criação: efeito desconhecido paga PP, EXP/NC estrito,
  pré-req manual, resumo fallback tabela.
- Compêndio 1.8.10 inalterado. Pacote `release-v37739/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.40 — caça contínua a erros, ondas 143–145 (local, não publicado)

- Ataque/defesa 2: erro crítico dos dois refaz, teste oposto
  estrito, margem de crítico forjada saneada (13–17), modo
  desligado não bonifica nem consome, projétil/camuflagem/
  adjacência/defesa aliada saneados contra forja.
- Itens/equipamentos 2: subtipo e categoria efetiva por id
  (LB p. 137–139), tipoUsoItem sem inventar uso, ficha de arma
  canonizada, submit por subtipo, número forjado não coage,
  crítico legado limpo no migrate (2d8 = 2–16, LB p. 129).
- Derivados 2: container/campo forjado não derruba
  prepareDerivedData, booleano cru não vira 1, tamanho
  marionete/invocação canônico, NC piso 1, condições saneadas.
- Compêndio 1.8.10 inalterado. Pacote `release-v37740/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.75 — alinhamento das abas e palavras (local, não publicado)

- Medido com CSS real (Chrome headless): subaba do HUD com a
  palavra -9px do centro (reserva do ✓ só à direita) — agora
  centrada, ✓ absoluto à direita, respiro simétrico;
  "Consumíveis" inteira a 440px (fonte/respiro menores).
- Placa do fichário: "Equipamentos +" quebrava a 880px
  (placa de 100px) — fonte/respiro calibrados, nome inteiro
  em 1 linha, grupo Nome +/− centrado.
- Abas da ficha: "Poderes & Jutsus"/"Equipamentos" em 2
  linhas até 1100px — fonte/ícone calibrados, rótulo em span
  centrado, 1 linha e mesma altura (500–1100px medido).
- Diálogo de poder: vagas "Nível N" em coluna fixa, selects
  na mesma vertical; summary do item centrado na vertical.
- Valores v3.77.74/75 movidos p/ regras base (sem declaração
  sombreada, onda96) e asserts de versão superados
  atualizados com comentário (suíte estava 200/252 desde a
  v3.77.74). Teste test-v37775-abas-alinhamento.mjs 0/7 → 7/7;
  compêndio 1.8.10 inalterado. Pacote `release-v37775/`.
  TODO: teste ao vivo no Foundry.

## v3.77.74 — UI dos prints de Ricardo (local, não publicado)

- Cartas do fichário: título enorme da ação removido do topo
  (a aba embaixo já nomeia), conteúdo encosta no topo, aviso
  de vazio sem respiro gigante.
- Personagem menor: retrato 72→52, recursos/atributos/sociais/
  deslocamento mais baixos; indicador de ataques de
  oportunidade (olho + número) removido.
- Hover das placas sem borda branca: placa levanta, miolo
  doura, nome vira lacre; foco de teclado intacto.
- Ficha Principal em grade nome|total|Pts|Outros (Outros não
  cai mais sob o nome); tabela de atributos alinhada.
- Teste test-v37774-ui-prints.mjs 0/7 → 7/7; compêndio
  1.8.10 inalterado. Pacote `release-v37774/`.
  TODO: teste ao vivo no Foundry.

## v3.77.73 — caça contínua a erros, ondas 243–244 finais (local, não publicado)

- Ricardo mandou parar em 2026-12-20: item em curso fechado,
  última checagem completa, nada novo iniciado.
- Onda 242 chat: interrompida por alerta de segurança na
  chamada, sem edição — registrada como não feita.
- Hooks 8: token novo sem sentidos (sem createToken), grupo
  de botões do chat matando os seguintes. 4/9 → 9/9.
- Criação 7: fronteiras lendo campo cru/repetido lançando
  ou cunhando benefício. 0/11 → 11/11.
- Integração snapshot
  snapshots-caca/sistema-v37772-antes-integracao243-244-final.tgz;
  suíte pré-bump 250/250, asserts 3.77.73, parse 21/21,
  descritores 642/354/288, lang 443/443, automacao 209.988,
  compêndio 469/28 0 divergência, 1.8.10 só URL v3.77.73.
  Suíte final 250/250. Pacote `release-v37773/`.
  TODO ao vivo/dois clientes, anti-forja, aura 38, perguntas
  abertas e onda 242 no REGISTRO-CACA-ERROS.md.

## v3.77.72 — caça contínua a erros, ondas 239–241 (local, não publicado)

- Ataque 8: múltiplo/preparo/dano/projéteis forjados,
  Yamata/postura/tamanho por nome, ajuste grau 0,5.
  1/38 → 39/39.
- Automação 7: texto descritor forjado cru, validador cego,
  fórmula custo bilionária. automacao 209.988 bytes.
  3/8 → 8/8.
- Diálogos 7: prévia×salvar cadeia evolução divergindo em
  ciclo, DialogV2 lançando escapando. 5/12 → 12/12.
- Integração snapshot
  snapshots-caca/sistema-v37771-antes-integracao239-241.tgz;
  pré-bump 246/248, asserts superados 227/64 (onda 239).
  Asserts 3.77.72, parse 21/21, descritores 642/354/288,
  lang 443/443, compêndio 469/28 0 divergência, 1.8.10 só
  URL v3.77.72. Suíte 248/248. Pacote `release-v37772/`.
  TODO ao vivo/dois clientes, anti-forja, aura 38, perguntas.

## v3.77.71 — caça contínua a erros, ondas 236–238 (local, não publicado)

- Turno/combate 8: Diligente/Esquiva casando irmão sintético,
  sufocamento sem faixa, Fintado bloqueando ancoragem,
  iniciativa em token de irmão/outra cena. 8/19 → 19/19.
- Item 6: selects fechados restantes afirmando forjado,
  custo cru, nível NaN/fracionário, abrir invocação alheia,
  nivelComprado sem faixa, templates/CSS texto longo.
  12/66 → 66/66, prévia onda237.
- Config/registro 6: migração carimbando sem aplicar,
  desfazer cunhando absorção, condições/payload/listeners/
  getters hostis. 0/21 → 21/21.
- Integração: snapshot
  snapshots-caca/sistema-v37770-antes-integracao236-238.tgz;
  suíte pré-bump 241/245 → asserts superados 237/238 +
  CSS sombreado removido. Asserts 3.77.71, parse 21/21,
  descritores 642/354/288, lang 443/443, compêndio 469/28
  0 divergência, 1.8.10 só URL tag v3.77.71.
  Suíte 245/245. Pacote `release-v37771/`.
  TODO: ao vivo/dois clientes, anti-forja, aura 38, perguntas.

## v3.77.70 — caça contínua a erros, ondas 233–235 (local, não publicado)

- Poderes/modos 7: escrita que resolve sem aplicar cobrava
  sem entregar/entregava sem cobrar/consumia 1×/cena sem
  benefício; custo/saldo via `Number()` coagiam. Relida com
  rollback nos pontos centrais. 7/37 → 37/37.
- Ficha 7: equipamento órfão invisível, meter Infinity,
  submit vazio gravando, EXP/NC/picker forjados, economia
  sem teto/preço negativo, vínculo stale, combobox de clã
  apagando clã no Enter, habilidade string concatenando.
  Sem mudança visual. 3/26 → 27/27.
- Dados/migração 7: containers não-planos restantes,
  resumo/legado gigante sem teto, categoria legada só
  espaços, natureza por trait com caixa/espaço, `todo` de
  jutsu manual sumindo. 14/32 → 32/32.
- Integração: snapshot
  snapshots-caca/sistema-v37769-antes-integracao233-235.tgz;
  isolados na suíte; mock da onda 81 atualizado p/ relida
  da onda 230. Suíte pré-bump 242/242; asserts 3.77.70.
  automacao.mjs 209.766 bytes; parse 21/21; descritores
  642/354/288; lang 443/443; compêndio 469/28, 0
  divergência, 1.8.10 inalterado (só URL tag v3.77.70).
  Suíte 242/242. Pacote `release-v37770/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas no REGISTRO-CACA-ERROS.md.

## v3.77.69 — caça contínua a erros, ondas 230–232 (local, não publicado)

- Economia/clones/invocação 6: gravação/cartão que resolve
  sem aplicar era sucesso — olfato vazava/cobrava sem
  entregar, invocação paga sem ficha ou duplicada, clone
  grátis por pagamento parcial, compra/venda/recompensa sem
  registro, rollback cunhando ryos sobre saldo negativo.
  `documents.mjs`. 0/18 → 18/18.
- HUD/fluxo 7: poderes agrupados por nome exibido fundiam
  homônimos; flag de apresentação sem teto; padrões/dataset/
  macro hostis; estado/DOM desconhecido e getters hostis
  degradavam o fichário. Sem mudança visual/CSS.
  6/53 → 53/53.
- Sensores/genjutsu/Kai 5: variante legada/chakra fracionário/
  anulados em string; genjutsu com `Number()` cunhando custo/
  dif, Kai com atributo forjado, card afirmando remoção sem
  remover, vínculo fantasma. 2/16 → 16/16.
- Integração: snapshot
  snapshots-caca/sistema-v37768-antes-integracao230-232.tgz;
  isolados 18/18, 53/53, 16/16 na suíte; 1 assert superado
  em test-onda216-hud (data-origem por id, onda 231).
  Suíte pré-bump 239/239; pós-bump asserts de versão
  3.77.69. automacao.mjs 209.766 bytes; parse 21/21;
  descritores 642/354/288; lang 443/443; compêndio 469
  entradas/28 packs, 0 divergência LevelDB × .db, 1.8.10
  inalterado (só URL tag v3.77.69). Suíte 239/239. Pacote
  `release-v37769/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas no REGISTRO-CACA-ERROS.md.

## v3.77.68 — caça contínua a erros, ondas 227–229 (local, não publicado)

- Chat/transações 7: desfazer uso assistido com atual/max
  forjado concatenava/overhealava/NaN; Réplica nunca ofertava
  com usos de cena ausentes; dispensar invocação, re-rolagens
  e grau fracionário saneados; completude do grupo com irmão
  sintético. `documents.mjs`. 7/29 → 30/30.
- Hooks/main 7: leituras fora do isolamento derrubavam evento
  ou perdiam passo seguinte em init/setup/preCreate/legado/
  migração/combate/chat. Só `main.mjs`. 4/19 → 19/19.
- Criação/evolução 6: getter que lança nos puros de criação/
  evolução/PP derrubava a conta e o item bom ao lado; leitura
  segura uma vez na fronteira. Só trechos de `config.mjs`.
  1/15 → 15/15.
- Integração autorizada por Ricardo em 2026-12-20: snapshot
  snapshots-caca/sistema-v37767-antes-integracao227-229.tgz;
  isolados 30/30, 19/19, 15/15 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 235/236: 1 assert
  superado em test-onda92-ataque (fonte do teto de grau,
  onda 227) atualizado — nada mascarado. Pós-bump asserts de
  versão atualizados para 3.77.68. automacao.mjs 209.766
  bytes; parse 21/21; descritores 642/354/288; lang 443/443;
  validador compêndio 469 entradas/28 packs, 0 divergência
  LevelDB × .db. Compêndio 1.8.10 inalterado (só URL de
  download tag v3.77.68). Suíte 236/236. Pacote
  `release-v37768/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.67 — caça contínua a erros, ondas 224–226 (local, não publicado)

- Ataque/defesa 7: manobra especial desconhecida virava
  Empurrar; preparo/atk/def forjados nos resultados do fluxo
  quebravam ou viravam `[object Object]`/NaN; dados de
  confronto em string cunhavam crítico; grupo com
  prompts/comp/fluxoBase sem forma quebrava/consumia; defesa
  de aliado desconhecida e Usar Arma via `armaId` sem nome
  imprimiam lixo/`"null"`; Réplica com `acertou` `"false"`
  ofertava. `documents.mjs`. 2/15 → 15/15. Adjacentes
  179/194/209/212 verdes.
- Automação/descritores 6: catálogos de `automacao.mjs` só
  congelavam raso — 2832 nós mutáveis e Maps de índice
  exportados envenenavam `descritorPor*` na sessão; id objeto
  cunhava por coerção de chave ou lançava. Só
  `automacao.mjs` (209.841 → 209.766 bytes). 3/12 → 12/12.
  Adjacentes 175/195/210 verdes. Residual:
  `Map.prototype.set.call` ainda contorna — registrado, não
  decidido.
- Diálogos de poder/uso 6: elegibilidade/opções mudando com o
  diálogo aberto descartavam em silêncio ao salvar; agora
  salvar aborta sem gravar e avisa para reabrir (padrão
  157/181). `dialogo-poder.mjs`; `dialogo-uso-poder.mjs`
  intocado. 6/10 → 10/10. Adjacentes 196/204/211 verdes.
- Integração: snapshot
  snapshots-caca/sistema-v37766-antes-integracao224-226.tgz
  (árvore de trabalho + tools/testar-tudo.mjs, sem .git);
  isolados 15/15, 12/12, 10/10 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 232/233: 1 assert
  superado em test-onda181-dialogos (elegível recalculado
  salvando o resto → aborta + avisa, onda 226) atualizado com
  comentário "Superado onda 226" — nada mascarado, nenhum
  achado real novo surgiu na integração. Pós-bump só asserts
  superseded de versão (47 arquivos, comentário "superado
  ondas 224-226") + esta seção do README. Timing onda 132:
  99,8 ms/2000 (teto 150); automacao.mjs 209.766 bytes
  (ratchet 210.000, margem 234). Parse 21/21, descritores
  642/354/288, lang 443/443, validador compêndio 469
  entradas/28 packs, aura 38, 0 divergência LevelDB × .db,
  packs intactos. Compêndio 1.8.10 inalterado (só URL de
  download tag v3.77.67). Suíte 233/233. Pacote
  `release-v37767/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.66 — caça contínua a erros, ondas 221–223 (local, não publicado)

- Turno 7: Shunjutsu com `manutencoes` não-array lançava e
  turno grátis; removido/morto dentro da etapa de efeito;
  ancorar pendentes de removido; `aplicarCondicao` com nota
  nova; `gravarEstado` fingia sucesso em campo inválido.
  `documents.mjs` + estado. 3/15 → 15/15. Adjacentes
  173/191/206 verdes.
- Item 6: enum com caixa/acento deixava select vazio; arma
  especial sem alcance; referência de catálogo ausente/
  desconhecida; ferramenta sem fonte; catálogo calculado
  nunca exibido (notas/destreza/alcance); `system` não-objeto
  quebrava; CSS 320px cortava rótulos. `item-sheet`/
  `arma.hbs`/CSS, screenshot
  previa-onda222-item-estreito-20261220-131154.png.
  6/31 → 31/31. Adjacentes 192/207 + 105/123/144/162 verdes.
- Config/registro 5: penalidade de alcance via `Number`;
  dificuldade de selos/samurai com flag `false` ligando;
  cartões de chat com `String` cru; `item.name` Symbol via
  `nomeSeguro`; `coletarAtoresMigracao` com getter via
  `ler()`; getters puros no registro. `config.mjs` +
  `registro.mjs`. 1/17 → 17/17. Adjacentes 193/199/208/214
  verdes. Residual: `penalidadesCondicaoAtaqueTeste` com
  opts null/Symbol — registrado, não decidido.
- Integração: snapshot
  snapshots-caca/sistema-v37765-antes-integracao221-223.tgz
  (árvore de trabalho + tools/testar-tudo.mjs, sem .git);
  isolados 15/15, 31/31, 17/17 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 230/230 — nenhum
  assert superado e nenhum achado real novo surgiu na
  integração. Pós-bump só asserts superseded de versão
  (47 arquivos, comentário "superado ondas 221-223") +
  esta seção do README. Timing onda 132: 90,7 ms/2000 (teto
  150); automacao.mjs 209.841 bytes (ratchet 210.000, margem
  159). Parse 21/21, descritores 642/354/288, lang 443/443,
  validador compêndio 469 entradas/28 packs, aura 38,
  0 divergência LevelDB × .db, packs intactos. Compêndio
  1.8.10 inalterado (só URL de download tag v3.77.66).
  Suíte 230/230. Pacote `release-v37766/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.65 — caça contínua a erros, ondas 218–220 (local, não publicado)

- Poderes/modos 6: Hachimon desligado por flag (`ativo` ≠ true)
  ainda valia em bônus/Pesado/fechar/reabrir; `Number` cunhava
  portão/turnos de bool/array/hex; meta lixo armada; Ataque
  Múltiplo com golpes forjado; PK com saldo forjado voava grátis
  (NaN); Senninka acima de 100%. `documents.mjs` + planos.
  12/51 → 51/51. Adjacentes 188/203 + 119/140/167/179 verdes.
  Residual: meta sem aptidão (flag) — registrado, não decidido.
- Ficha 6: combobox de clã com id duplicado e filtro `hidden`;
  barra NaN%; kuchiyose com quantidade acima do teto; string
  concatenando ryos/comp; dado importado derrubando aba; busca
  escondendo botão Jogar. `actor-sheet`/header/CSS, sem
  screenshot (sem Chromium). 5/17 → 17/17. Adjacentes 189/204
  verdes. Residuais: título das restritas, hijutsu com nome `|`.
- Dados/migração 6: vírgula decimal apagava valor; sociais e
  absorção não-planos; `escolhasPoder` aceitando classe/Date/Map;
  array esparso gigante travava o resumo. `data/actor`, enums,
  `data/item`. 11/21 → 21/21. Adjacentes 180/190/205 verdes.
  Residual: getter que lança em `migrateData`.
- Integração: snapshot
  snapshots-caca/sistema-v37764-antes-integracao218-220.tgz;
  isolados 51/51, 17/17, 21/21 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 226/227: 2 asserts
  superados em test-caca-erros (dispositivos via
  `dispositivosSeguros`, onda 219; turnos do Hachimon via
  `inteiroGravado`, onda 218) — atualizados com comentário
  "Superado onda 218/219", nada mascarado, nenhum achado real
  novo surgiu na integração. Pós-bump só asserts superseded de
  versão (47 arquivos, comentário "superado ondas 218-220") +
  esta seção do README. Timing onda 132: 89,6 ms/2000 (teto
  150); automacao.mjs 209.841 bytes (ratchet 210.000, margem
  159). Parse 21/21, descritores 642/354/288, lang 443/443,
  validador compêndio 469 entradas/28 packs, aura 38,
  0 divergência LevelDB × .db, packs intactos. Compêndio
  1.8.10 inalterado (só URL de download tag v3.77.65).
  Suíte 227/227. Pacote `release-v37765/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.64 — caça contínua a erros, ondas 215–217 (local, não publicado)

- Economia/clones 5: desfazer clones com trava ocupada
  reembolsava com clones vivos; alvos não-array lançava e
  self pendente eterno; clone retomado fora do registro e
  token retry p/ vítima; compra/item/token que pousou e
  lançou duplicava ou saía grátis; claim desfeito não
  fechava o cartão no retry. Só `documents.mjs`.
  0/15 → 16/16. Adjacentes 176/185/200 verdes.
- HUD 6: `details` identificados pelo texto com contagem
  fechavam/transferiam ao mudar a contagem ou remover
  poder anterior — agora `data-origem`/`data-poder-id`
  emitidos e lidos; `hudPadroes` não re-renderizava
  Manobras (select stale). `combat-hud.mjs`, `fluxo-uso.mjs`,
  `poderes.hbs`. 4/10 → 10/10. Adjacentes 174/186/201/76
  verdes; onda 73 superada (hudPadroes 3 → 4 partes).
- Sensores 5: vírgula decimal pt-BR rejeitada; herança de
  protótipo cunhava posse/modos/ctx/alvo/elemento/opts
  (own-only); getter que lança agora fail-closed; sentidos
  em `Set` aceitos na camuflagem. Só `sensores.mjs`.
  1/12 → 12/12. Adjacentes 172/187/202 verdes.
- Integração: snapshot
  snapshots-caca/sistema-v37763-antes-integracao215-217.tgz;
  isolados 16/16, 10/10, 12/12 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 222/224: 2 asserts
  superados pela onda 215 (janela de texto do claim de
  dispensa em test-caca-erros; mock de dispensa sem
  `ok:true` em test-onda101-chat) + onda 73 (hudPadroes
  3 → 4, onda 216) — atualizados com comentário
  "Superado onda 215/216", nada mascarado, nenhum achado
  real novo surgiu na integração. Pós-bump só asserts
  superseded de versão (47 arquivos, comentário
  "superado ondas 215-217") + esta seção do README.
  Timing onda 132: 115,1 ms/2000 (teto 150);
  automacao.mjs 209.841 bytes (ratchet 210.000, margem 159).
  Parse 21/21, descritores 642/354/288, lang 443/443,
  validador compêndio 469 entradas/28 packs, aura 38,
  0 divergência LevelDB × .db, packs intactos. Compêndio
  1.8.10 inalterado (só URL de download tag v3.77.64).
  Suíte 224/224. Pacote `release-v37764/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.63 — caça contínua a erros, ondas 212–214 (local, não publicado)

- Chat/transações 6: query de fechar anunciado divergente da
  relação não fecha; snapshot bruto float/string não quebra a
  nota; Duro de Matar com teto de recurso forjado saneado;
  desfazer com atual/max forjados não zera nem overheal; poda
  de claim com chave com ponto sem deleção aninhada. Só
  `documents.mjs`. 6/17 → 17/17. Adjacentes 161/182/197/209
  verdes.
- Hooks/main 6: `CONFIG` congelado no init, dataset que lança,
  getters de setup/API e de preCreate, `CombatHud.instance`,
  `combats` que lança e legado/migração sem rejeição solta não
  derrubam o hook. `main.mjs`; lang inalterada (443/443).
  3/24 → 24/24. Adjacentes 148/184/198 verdes. Residual:
  `coletarAtoresMigracao` com `name` que lança — registrado,
  não mexido sozinho.
- Criação 5: evoluir com tier antes do limiar não vira tier 2
  sem pendência de slot; `evolucoesInvalidas` avisa (LB p. 94).
  Só `config.mjs`. 4/8 → 8/8. Adjacentes 183/199/208 verdes.
- Integração: snapshot
  snapshots-caca/sistema-v37762-antes-integracao212-214.tgz;
  isolados 17/17, 24/24, 8/8 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 219/221: 2 asserts
  superados pela onda 213 (delegação validar/resumoCriacao
  ganhou try/catch em test-v3130-onda4; nome da duplicata via
  `lerSeguro`/`escaparHtml(nomeItem)` em test-onda113) —
  atualizados com comentário "Superado onda 213", nada
  mascarado, nenhum achado real novo surgiu na integração.
  Pós-bump só asserts superseded de versão (47 arquivos,
  comentário "superado ondas 212-214") + esta seção do README.
  Timing onda 132: 91,0 ms/2000 (teto 150);
  automacao.mjs 209.841 bytes (ratchet 210.000, margem 159).
  Parse 21/21, descritores 642/354/288, lang 443/443,
  validador compêndio 469 entradas/28 packs, aura 38,
  0 divergência LevelDB × .db, packs intactos. Compêndio
  1.8.10 inalterado (só URL de download tag v3.77.63).
  Suíte 221/221. Pacote `release-v37763/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.62 — caça contínua a erros, ondas 209–211 (local, não publicado)

- Ataque 5: dificuldade/distância lixo não vira Dif 0 nem erro
  automático; prompt de grupo forjado não quebra; escolha de
  defesa desconhecida não dá dano ao atacante; defensor sem
  forma não quebra; Barreira Esp 9999/dureza 5003 com teto
  99; usos da Réplica forjados não resetam o limite
  (`usosCenaSeguro`); Duro de Matar com `usadoHoje` "false"/
  absorção array saneado; `critico`/`erroCritico` "false" não
  cunham. Só `documents.mjs`. 6/20 → 20/20. Adjacentes
  160/179/194/197 verdes.
- Automação 5: `desfazerDelta` com efeito real e
  `_deltasEfeito` pré-existente/clamp; payload Symbol no
  clonar com fallback; `matrizCobertura` proto/Symbol;
  `classificarHud` Symbol. Só `automacao.mjs`
  (209.852 → 209.841 bytes). 6/16 → 17/17. Adjacentes
  163/175/195 verdes.
- Diálogos 5: hijutsu Nv 0 não grava efeito; padrão inválido
  cai no mínimo, não no máximo; falha síncrona de escrita sem
  rejeição solta. `dialogo-poder`/`dialogo-uso-poder`.
  10/20 → 20/20. Adjacentes 181/196/204 verdes. Concern:
  regex decimal duplicada em 3 lugares — registrado, não
  mexido sozinho.
- Integração: snapshot
  snapshots-caca/sistema-v37761-antes-integracao209-211.tgz;
  isolados 20/20, 17/17, 20/20 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 216/218: 2 asserts
  superados pela onda 209 (piso inline da Réplica →
  `usosCenaSeguro`, em test-onda79-seguranca e
  test-caca-erros) atualizados com comentário "Superado onda
  209" — nada mascarado, nenhum achado real novo surgiu na
  integração. Pós-bump só asserts superseded de versão
  (47 arquivos, comentário "superado ondas 209-211").
  Timing onda 132: 103,9 ms/2000 (teto 150);
  automacao.mjs 209.841 bytes (ratchet 210.000, margem 159).
  Parse 21/21, descritores 642/354/288, lang 443/443,
  validador compêndio 469 entradas/28 packs, aura 38,
  0 divergência LevelDB × .db, packs intactos. Compêndio
  1.8.10 inalterado (só URL de download tag v3.77.62).
  Suíte 218/218. Pacote `release-v37762/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.61 — caça contínua a erros, ondas 206–208 (local, não publicado)

- Turno/combate 6: subetapa forjada por tipo cunhava/travava;
  Hachimon sem bônus lançava; `marcarCondicao` ressuscitava flag
  expirada; Shunjutsu trocado cobrava de novo; combatente
  removido do tracker durante as etapas ainda tickava;
  removido/morto durante a cobrança ainda pagava. Só
  `documents.mjs` + `estado-combate`. 0/10 → 10/10.
  Adjacentes 155/173/191 verdes.
- Item/equipamentos 5: arma manual especial/classe de catálogo;
  dano fórmula/especial/negativo saneado; crítico invertido;
  preço 0 não afirma grátis; armadura categoria/requisitos
  nunca exibidos agora exibem; "1 itens" do compêndio sem
  ruído; catálogo desconhecido duplicado; inputs com max e
  aria; CSS overflow. `item-sheet`/templates/css, screenshot
  previa-onda207-item-20261220-123042.png. 10/40 → 41/41.
  Adjacentes 162/192 + 105/123/144 verdes. Residual: inputs
  preço/comp/absorção sem fallback de catálogo — decisão de
  desenho, não decidida sozinho.
- Config/registro 4: dificuldade concatenava; flag false
  ligava; Bijuu nível cru; flanqueadores lançava; registro
  handler duplicado fantasma, `tetoAura` Symbol/ratchet,
  `planoMigracoes` método Symbol, `reivindicarTransacao`
  forjado, `ligarUmaVez` lançava pós-ligar,
  `conferirAutorCard` primitivo dono, payload Symbol/BigInt.
  Só `config.mjs` + `registro.mjs`. 0/19 → 19/19. Adjacentes
  164/193/199 + 169/113/133 verdes. Residuais 198/199 não
  mexidos.
- Integração: snapshot
  snapshots-caca/sistema-v37760-antes-integracao206-208.tgz;
  isolados 10/10, 41/41, 19/19 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 213/215: achado real
  novo — CSS da onda 207 duplicava `overflow-wrap:anywhere`
  em `.item-subtitulo` (sombra idêntica, ondas 96/132);
  declaração removida (regra agrupada já cobre) e assert da
  207 atualizado com comentário "Superado integração 206-208"
  — nada mascarado. Pós-bump só asserts superseded de versão
  (47 arquivos, comentário "superado ondas 206-208").
  Timing onda 132: ~90–103 ms/2000 (teto 150);
  automacao.mjs 209.852 bytes (ratchet 210.000). Parse 21/21,
  descritores 642/354/288, lang 443/443, validador compêndio
  469 entradas/28 packs, aura 38, 0 divergência LevelDB × .db,
  packs intactos. Compêndio 1.8.10 inalterado (só URL de
  download tag v3.77.61). Suíte 215/215. Pacote
  `release-v37761/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.60 — caça contínua a erros, ondas 203–205 (local, não publicado)

- Poderes/modos 5: pedido presente inválido não cai p/ padrão
  pago — Chou inválido cobrava verde, Hachimon nível inválido
  abria portão, Juuinka estágio inválido; bônus Senjutsu com
  saldo acima do max saneado no gasto; meta Domínios
  incompatíveis ambos na flag via `_metaAtivasValidas`. Só
  `documents.mjs` (planos inalterado). 7/24 → 24/24.
  Adjacentes 167/188 verdes.
- Ficha 5: botões Yin/Yang mortos (regressão da guarda da onda
  189); PdM legado mostra opção atual; transitórios stale
  kuchiyose/kugutsu saneados; busca no Jogar não conta seção
  escondida; meter aria max<min corrigido; setas nas abas com
  roving tabindex. Só `actor-sheet.mjs` + `header.hbs`.
  2/16 → 16/16. Adjacentes 177/189 verdes.
- Dados/migração 5: derivado não aceita container
  Map/Date/Set/classe (Vitalidade em Map lia "morto");
  truncamento não parte par surrogate (`cortarTexto`); legado
  não preserva `identidade.constructor.prototype`. Só
  `data/actor.mjs` + `data/enums.mjs` (item intacto).
  8/19 → 20/20. Adjacentes 170/180/190 verdes.
- Integração: snapshot
  snapshots-caca/sistema-v37759-antes-integracao203-205.tgz;
  isolados 24/24, 16/16, 20/20 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 211/212: 1 assert
  superado pela onda 203 (test-caca-erros Hachimon clamp →
  recusa sem cobrar) atualizado com comentário "Superado onda
  203" — nada mascarado. Pós-bump só asserts superseded de
  versão (47 arquivos, comentário "superado ondas 203-205").
  Timing onda 132: 99,6 ms/2000 (teto 150); automacao.mjs
  209.852 bytes (ratchet 210.000). Parse 21/21, descritores
  642/354/288, lang 443/443, validador compêndio 469
  entradas/28 packs, aura 38, 0 divergência LevelDB × .db,
  packs intactos. Compêndio 1.8.10 inalterado (só URL de
  download tag v3.77.60). Suíte 212/212. Pacote
  `release-v37760/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.59 — caça contínua a erros, ondas 200–202 (local, não publicado)

- Economia/clones 4: órfão de clone não apaga ator/token
  alheios; dispensa com token forjado não apaga token alheio
  nem credita kage; pendente pago "false" não clona grátis,
  sem id/duplicados saneados; dispensa com update final
  pousado que lança não quebra; desfazer não marca cartão
  com claim não fechado; motivo Symbol saneado. Só
  `documents.mjs`. 0/9 → 9/9. Adjacentes 150/176/185 verdes.
  Residuais: pendente legado sem id recusado; token sem
  actorId pendente.
- HUD 5: seletor de transitórios `input[data-]` (atributo
  exato) não capturava campos de contexto `data-*` — resetavam
  a cada render; agora `input, select, textarea` (hidden e
  nível usado fora). Macro Modo Chou captura `data-modo-chou`
  (nível escolhido não cai no padrão). Só `combat-hud.mjs`.
  8/10 → 10/10. Adjacentes 168/174/186 verdes.
- Sensores 4: identidade caixa/espaço consistente
  (sentido/estado); `desligadoPor` bloqueia e ignora
  camuflagem; elevação/alcance string decimal provam;
  statuses/sentidosAnulados string única desligam (sem
  fail-open). Só `sensores.mjs`. 1/9 → 9/9. Adjacentes
  146/172/187 verdes.
- Integração: snapshot
  snapshots-caca/sistema-v37758-antes-integracao200-202.tgz;
  isolados 9/9, 10/10, 9/9 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 207/209: 2 asserts
  superados pela onda 202 (onda86 sentidosAnulados string
  desliga; onda125 elevação string prova) atualizados com
  comentário "Superado onda 202" — nada mascarado.
  Pós-bump só asserts superseded de versão (47 arquivos).
  Timing onda 132: 93,0 ms/2000 (teto 150); automacao.mjs
  209.852 bytes (ratchet 210.000). Parse 21/21, descritores
  642/354/288, lang 443/443, validador compêndio 469
  entradas/28 packs, aura 38, 0 divergência LevelDB × .db,
  packs intactos. Compêndio 1.8.10 inalterado (só URL de
  download tag v3.77.59). Suíte 209/209. Pacote
  `release-v37759/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas registradas no REGISTRO-CACA-ERROS.md.

## v3.77.58 — caça contínua a erros, ondas 197–199 (local, não publicado)

- Chat 5: Query fechar não grava `claimEm`/`estadoAnterior`
  forjados do requisitante; progresso do grupo via Query só
  aceita dados inteiro (string "16" não cunha crítico);
  cartão de resultado de autor terceiro não marca alvo
  resolvido e prompt novo carrega `grupoAreaId`/chave p/
  retry não repostar; completude com `defensorUuids`
  parcial/vazio não prende o grupo; desfazer confere nota
  com nome com quebra de linha e snapshot com Absorção
  impossível p/ a nota recusa. 21/21.
- Hooks/main 5: getter que lança em leitura escalar/fora do
  passo não derruba o evento nem perde a limpeza
  (`lerSeguro`: snapshotCombate, combats.get, actor/id/uuid,
  changes de updateActor, coleções preCreate, `_canDetect`,
  atalho/hotbarDrop, aviso Nova cena/migração). Só
  `main.mjs` + paridade lang. 32/32. Residual:
  `coletarAtoresMigracao`.
- Criação 4: `avisosEscolhasPoderes` honra `escolhasPoder`
  por nível/tier (evolução consome slot; sem falso
  pendente, excedente/desconhecido avisa); nome/id/valor
  Symbol não lança; pré-requisito "ou" autorreferente/
  profundo não estoura a pilha; tabelas de evolução/PP
  exportadas congeladas. Só `config.mjs`. 8/8. Residual:
  `item.name` cru em avisos.
- Integração: snapshot
  snapshots-caca/sistema-v37757-antes-integracao197-199.tgz;
  isolados 21/21, 32/32, 8/8 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 206/206; pós-bump
  só asserts superseded de versão (47 arquivos). Timing
  80,5 ms; automacao.mjs 209.852 bytes. Parse 21/21,
  descritores 642/354/288, lang 443/443, validador
  compêndio 469 entradas/28 packs, aura 38, 0 divergência
  LevelDB × .db, packs intactos. Compêndio 1.8.10
  inalterado (packs não tocados; só URL de download tag
  v3.77.58). Suíte 206/206. Pacote `release-v37758/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas (coletarAtoresMigracao; item.name cru;
  demais registradas no REGISTRO-CACA-ERROS.md).

## v3.77.57 — caça contínua a erros, ondas 194–196 (local, não publicado)

- Ataque 4: dano base forjado não concatena nem cunha (teto
  999); habilidade lm/esq/array não cunha precisão; preparo
  categoria/poder/arma/nota só string, opts null saneado;
  letal "false", ajusteGrau "3" e preparoFixo fora da
  whitelist não cunham; grupo sem id não prende o anúncio,
  semDefesa fantasma e aliado por uuid saneados;
  ataqueRolado sem forma não pula consumo nem cunha crítico;
  card HTML/flags escapados, re-rolagem sem teto 200
  indevido. `documents.mjs`. 40/40. Adjacentes
  143/160/179/182 verdes. Residual: preparoFixo precisão
  ≤60 na whitelist.
- Automação 4: lookup por protótipo
  (transicaoChat/descritorArea/trabalhoDuro) não cunha;
  validarUmHijutsu função recusado; classificarHud não
  polui Object.prototype; Symbol não lança em
  validadores/payload/proposta; aplicarDelta não forja
  _deltasAplicados. Só `automacao.mjs` (209.874 → 209.852
  bytes). 3/18 → 18/18. Adjacentes 149/163/175 + 94/109
  verdes. Residuais: desfazerDelta adicionar/remover
  pré-existente, payload de proposta com Symbol no
  structuredClone.
- Diálogos 4: nível exibido = salvo (.5/1e1/2.9, leitura
  única); res.nivel cru (undefined/HTML) não vaza; hijutsu
  de 1 efeito com checkbox bool não limpa; prévia 2× não
  diverge, aria-live. `dialogo-poder`/`dialogo-uso-poder`.
  8/18 → 18/18. Adjacentes 157/181/189 verdes. Ressalva:
  checkbox bool não verificado ao vivo. Abertos: meta/
  autofoco vazios.
- Integração: snapshot
  snapshots-caca/sistema-v37756-antes-integracao194-196.tgz;
  isolados 40/40, 18/18, 18/18 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 202/203: 1 assert de
  texto superado pela onda 194 (ataqueRolado faixa 2–16 via
  ataqueRoladoSeguro/inteiroCombate) atualizado com
  comentário em test-caca-erros.mjs — nada mascarado,
  nenhum achado real novo. Pós-bump só asserts superseded
  de versão (47 arquivos, comentário "superado ondas
  194-196"). Timing onda 132 isolado: 95,2 ms/2000 (teto
  150 intacto; 195 ms sob carga da suíte não repetiu);
  automacao.mjs 209.852/210.000 bytes (margem 148). Parse
  de todos os módulos 21/21, descritores 642/354/288, lang
  443/443 e validador compêndio 469 entradas/28 packs,
  aura 38, 0 divergência LevelDB × .db, packs intactos.
  Compêndio 1.8.10 inalterado (packs não tocados; só URL
  de download tag v3.77.57). Suíte 203/203. Pacote
  `release-v37757/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas (preparoFixo precisão ≤60; desfazerDelta
  pré-existente e Symbol no structuredClone; meta/autofoco
  vazios; demais registradas no REGISTRO-CACA-ERROS.md).

## v3.77.56 — caça contínua a erros, ondas 191–193 (local, não publicado)

- Turno/combate 4: `fintadoPara` irmão sintético não manda —
  `actorId`/`uuid` mandam; Sangrando vigente ancorado eterno
  preserva `expira`/`duration`; reaplicar vigente sem dado não
  apaga beneficiário/origens/nível/genjutsu (`preservarFlag`);
  sufocamento com AE expirado duplicado usa a fonte vigente;
  Shunjutsu removido do tracker durante o diálogo não paga
  (recheck). `documents.mjs`, `estado-combate` inalterado.
  7/16 → 16/16. Adjacentes 139/155/158/173 verdes. Abertos:
  Hachimon morto, fintado fora, sufocamento legado, restart.
- Item 3: `equipada` "false" não é truthy; enum forjado de
  categoria/tipoDano vira opção, categoria vazia não finge
  Leve (opção vazia); arma de fogo: id de munição não herda,
  catalogada usa crítico/tipo do catálogo, manual editável;
  `itensPorComp` agora exibido; CSS sem overflow, flex-wrap.
  `item-sheet.mjs` + `arma-fogo.hbs`/`ferramenta.hbs` + CSS.
  Screenshot previa-onda192-item-20261220-115251.png.
  5/22 → 22/22. Adjacentes 144/162/177 + 105/123 verdes.
  Abertos: mochila, preço null, quantidade 0, container.
- Config/registro 3: escolha array/objeto não cunha Perito/
  Guerreiro/katana/proficiência/DanoExtra/espécie/origem/
  ação; lançamentos com Symbol/123/opts null saneados; flag
  "false" não liga falhaPolvora/automatico/Bloqueio/Corpo/
  Mira/Fintar; combate [20]/0x14 via Number saneado.
  `config.mjs` + `registro.mjs`. 0/16 → 16/16. Adjacentes
  154/164/183 verdes. Abertos: pontosPoderPorNC, outro
  Yin/Yang, ordem Expandido, clã 0 PP.
- Integração: snapshot
  snapshots-caca/sistema-v37755-antes-integracao191-193.tgz;
  isolados 16/16, 22/22, 16/16 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 200/200; pós-bump só
  asserts superseded de versão (46 arquivos, comentário
  "superado ondas 191-193", nada mascarado, nenhum achado
  real novo). Timing onda 132 isolado: 91,6 ms/2000
  (teto 150 intacto); automacao.mjs 209.874/210.000 bytes
  (margem 126, sem crescer). Parse de todos os módulos
  21/21, descritores 642/354/288, lang 443/443 e validador
  compêndio 469 entradas/28 packs, aura 38, 0 divergência
  LevelDB × .db, packs intactos. Compêndio 1.8.10 inalterado
  (packs não tocados; só URL de download tag v3.77.56).
  Suíte 200/200. Pacote `release-v37756/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas (Hachimon/fintado/sufocamento/restart,
  mochila/preço null/quantidade 0/container,
  pontosPoderPorNC/Yin-Yang/Expandido/clã 0 PP).

## v3.77.55 — caça contínua a erros, ondas 188–190 (local, não publicado)

- Poderes/modos 4: Modo Chou com caixa/espaço diverso ou
  `usadosCena` "false"/string não cobra menos nem cunha uso;
  Modo Eremita com max bool/negativo/string, `carregado`
  "false" e saldo bool/float saneados; Baika com tamanho com
  espaço/indisponível não cobra o maior; meta Domínio, asas/
  voo PK com "false" não ligam; Revitalização com PK/chakra
  `true` não cunha recurso; bônus Senninka 99 limitado ao
  `bonusMax`. `documents.mjs` + `automacao-planos.mjs`.
  3/23 → 23/23. Adjacentes 140/167/179 + 75/95/119/128/35
  verdes. Abertos: gate concentração Eremita, Hakken 2,
  meta genérico, Emissário, expiração Senjutsu.
- Ficha 5: Total de Ryos não fica branco ao trocar de aba;
  busca não esconde meta/sentidos/seção sem linha, grupo nem
  linha órfã; espécie de invocação legada ganha opção atual
  (não apagável por submit); select forjado descarta só o
  campo, não a edição inteira; dispatch stale de rolagem/
  drop/marionete/meta e aba ativa sem painel com guardas.
  `actor-sheet.mjs` + `aptidoes.hbs`/`kuchiyose.hbs`, CSS
  intacto. 3/21 → 21/21. Adjacentes 151/162/177/181 verdes.
  Abertos: densidade Principal, página, vazios, tri-state.
- Dados/migração 4: campo array do schema em `Set` não some
  no migrate (traits/efeitos/escolhas/dispositivos
  convertidos); container Map/Date/classe não passa como
  objeto plano (`ehObjetoPlano` por protótipo, descarte
  registrado, `sistemaAtorVazio`/legado único); derivado
  sobre array não some no JSON. Vitalidade inicial revertida
  (onda 145 decide). `data/actor.mjs`/`enums.mjs`/`item.mjs`.
  6/27 → 23/23. Adjacentes 136/145/170/180 + 68/77/91/111/
  156/103/124 verdes. Abertos: id com espaço, congelado,
  quantidade 0, container aninhado.
- Integração: snapshot
  snapshots-caca/sistema-v37754-antes-integracao188-190.tgz;
  isolados 23/23, 21/21, 23/23 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 197/197, nenhum
  superseded quebrado (nada mascarado, nenhum achado real
  novo na integração). Timing onda 132 isolado: 108,4 ms/2000
  (teto 150 intacto); automacao.mjs 209.874/210.000 bytes
  (margem 126, sem crescer). Parse de todos os módulos
  21/21, descritores 642/354/288, lang 443/443 e validador
  compêndio 469 entradas/28 packs, aura 38, 0 divergência
  LevelDB × .db, packs intactos. Compêndio 1.8.10 inalterado
  (packs não tocados; só URL de download tag v3.77.55).
  Suíte 197/197. Pacote `release-v37755/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas (Eremita/Hakken/meta/Emissário/Senjutsu,
  densidade Principal/página/vazios/tri-state, id com
  espaço/congelado/quantidade 0/container aninhado).

## v3.77.54 — caça contínua a erros, ondas 185–187 (local, não publicado)

- Economia/clones 3: venda acima do teto 999 desfaz só o
  parcial creditado; compra com estoque negativo saneia p/ 0;
  desfazer com delta float trunca. Dispensa de invocação cujo
  cartão pousado lança não duplica (`transacaoId` +
  `cardPousado`); dispensa/desfazer de clones com chakra/vit
  string ("10"+5) não concatena mais (`inteiroGravado`);
  pendência forjada tipo kage em clone genérico cai p/
  `cloneDe.tipo`. `documents.mjs`. 0/9 → 9/9. Adjacentes
  98/137/150/176 verdes.
- HUD 5: título/aria da carta e aria/title da aba usam
  `nomeCartaHud` localizado (antes nome cru em pt, divergindo
  da placa em en); `aria-labelledby` do painel não fica stale
  ao abrir Personagem › rolagens; prévia sem lixo de
  subabas/+−/Descansar nem dica de hotbar no resumo; Recarga
  Rápida (simular) espelha os guardas Saque Rápido/Usar
  Pólvora do botão normal, com o mesmo motivo.
  `combat-hud.mjs` + `armas-fogo.hbs`, CSS inalterado.
  2/11 → 11/11. Adjacentes 152/168/173/174 verdes.
- Sensores 3: camuflagem com `snsId` presente desconhecido/
  não-string não cunha mais via duck (duck só sem `snsId`,
  elemento objeto simples); `estado[id]` array/função não
  liga sentido; Mente detecta marionete com caixa/espaço
  diversa; variante/modo Kurama caixa/espaço não perdem o
  sentido legítimo e `statuses`/`sentidosAnulados` em `Set`
  desligam (Byakugan cego). Só `sensores.mjs`. 2/10 → 10/10.
  Adjacentes 172/146/125 verdes.
- Integração: snapshot
  snapshots-caca/sistema-v37753-antes-integracao185-187.tgz;
  isolados 9/9, 11/11, 10/10 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 194/194, nenhum
  superseded quebrado (nada mascarado, nenhum achado real
  novo na integração). Timing onda 132 isolado: 89,7 ms/2000
  (teto 150 intacto); automacao.mjs 209.874/210.000 bytes
  (margem 126, sem crescer). Parse de todos os módulos
  21/21, descritores 642/354/288, lang 443/443 e validador
  compêndio 469 entradas/28 packs, aura 38, 0 divergência
  LevelDB × .db, packs intactos. Compêndio 1.8.10 inalterado
  (packs não tocados; só URL de download tag v3.77.54).
  Suíte 194/194. Pacote `release-v37754/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas (faixa ±10000, clone copia
  itens/recursos, trava multi-cliente, itens ocultos vs
  motivo, memória sem teto, anulado especial/sensor,
  marionete em Byakugan/Hakken).

## v3.77.53 — caça contínua a erros, ondas 182–184 (local, não publicado)

- Chat/transações 4: grupo com claim `processando` recente de
  outro cliente aguarda (`aguardandoAnuncio`) sem desfazer,
  repostar nem pagar de novo; expirado/futuro absurdo não
  espera, futuro dentro da tolerância aguarda. Proposta com
  vítima trocada, crítico/letal divergente ou
  `encerrarIndefeso` fora do Golpe de Misericórdia recusa
  antes do claim (renomear a vítima mantém o snapshot).
  Desfazer com vítima trocada ou delta divergente da nota
  (absorvido→Absorção, Sangrando/Indefeso inventados, snapshot
  de Vitalidade divergente) recusa; legítimo restaura.
  9/22 → 22/22.
- Criação 3: string decimal gigante virando Infinity fora de
  `finitoOu` (NC, pré-requisito, bases, gate Espírito, nível
  comprado); container de clã por caixa/nome legado 0 PP sem
  pendência via `claPorId`/`chaveCla` (Sarutobi 0 PP
  `naoConsta`, inventado desconhecido); slot fantasma fora de
  1–10 não aprende efeito. 0/10 → 10/10.
- Hooks/main 4: `deleteCombat` relê `outroCombateAtivo` dentro
  da fila e não reseta ator já em outro combate existente
  (residual 158); coleções forjadas não-iteráveis (42) não
  derrubam o evento (`listaSegura`/`listaSeguraDe`/`atorDe`,
  `.contents`); getter que lança isolado por ator/passo;
  dedupe sem id/uuid usa o próprio ator como chave;
  `versaoSchema` fracionário/Infinity/string gigante não pula
  migração nem carimba 3 — só inteiro migra, resto preservado
  com aviso. Lang inalterada (443/443). 7/25 → 26/26.
- Integração: snapshot
  snapshots-caca/sistema-v37752-antes-integracao182-184.tgz;
  isolados 22/22, 10/10, 26/26 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 189/191: superseded
  atualizados com comentário, sem mascarar ratchet —
  test-onda106-hooks 27/28→28/28 (onda 184: dedupe via
  `chaveAtorDedupe`, comportamento provado na 184);
  test-onda89-turno 32/35→35/35 (onda 184:
  `listaSeguraDe`/`atorDe`/`chaveAtorDedupe`) — e a integração
  achou regressão real aí: `listaSegura` devolvia
  array/`.contents` por referência e o snapshot perdia a
  cópia de `turns` da onda 89; corrigido copiando nos dois
  ramos (chamadores só leem), adjacentes 101/120/141/161/169
  e 134/148/155/158 verdes. Timing onda 132 isolado:
  93,2 ms/2000 (teto 150 intacto); automacao.mjs
  209.874/210.000 bytes (margem 126, sem crescer). Parse de
  todos os módulos 21/21, descritores 642/354/288, lang
  443/443 e validador compêndio 469 entradas/28 packs, aura
  38, 0 divergência LevelDB × .db, packs intactos. Compêndio
  1.8.10 inalterado (packs não tocados; só URL de download
  tag v3.77.53). Suíte 191/191. Pacote `release-v37753/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas (grupo apagado, Kai concorrente,
  msg.update, dono do card, fila sem teto, en completa).

## v3.77.52 — caça contínua a erros, ondas 179–181 (local, não publicado)

- Ataque/defesa 4: fluxo relido re-saneado (letal/manobra
  forjados fora), modo com ativo desligado (≠ true) não liga,
  preparo "false" não liga, projétil fora da whitelist não
  baixa e quantidade presa ao mínimo, efeito de manobra preso
  à faixa, desfazer anúncio do grupo reembolsa só o gasto
  esperado. 12/41 → 41/41.
- Dados/migração 3: traits/efeitosEscolhidos não-array registra
  o descarte, migrateData válido congelado não lança, objeto
  DAG compartilhado saneado nos dois caminhos (bounds).
  10/19 → 19/19.
- Diálogos poder/uso 3: opção duplicada/fora/forjada não
  entra, contador só conta válida, nível decimal estrito,
  diálogo stale não sobrescreve, grava no item atual, Escape
  não salva, nome/motivo escapados na notificação.
  7/21 → 22/22.
- Integração: snapshot
  snapshots-caca/sistema-v37751-antes-integracao179-181.tgz;
  isolados 41/41, 19/19, 22/22 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 184/188: superseded
  atualizados com comentário, sem mascarar ratchet —
  test-v3560-onda47 6/7→7/7 (onda 179: armaId via texto());
  test-caca-erros 445/447→447/447 (onda 179: preparo de
  saneado.preparo; onda 180: descarte registrado antes de
  []); test-onda120-chat 38/39→39/39 (onda 179: fixture com
  custoChakra, reembolso 1× mantido). Timing onda 132
  reconferido isolado: 99,1 ms/2000 (teto 150 intacto;
  falha na suíte foi carga, isolado verde);
  automacao.mjs 209.874/210.000 bytes (margem 126, sem
  crescer). Parse de todos os módulos 21/21 e validador
  compêndio 469 entradas/28 packs, 0 divergência LevelDB ×
  .db, packs intactos. Compêndio 1.8.10 inalterado (packs
  não tocados; só URL de download tag v3.77.52). Suíte
  188/188. Pacote `release-v37752/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas.

## v3.77.51 — caça contínua a erros, ondas 176–178 (local, não publicado)

- Economia: ryos/quantidade array não concatena, forjado sem
  update, resolve real, rank Symbol, invocação clone pendente
  determinístico, token retry com rollback. 0/18 → 18/18.
- Ficha: submit stale sem name, nome sr-only, foco, clã
  disabled com motivo, construção/Jogar, picker pack com
  falha restrita stale, CSS do nome. 5/19 → 19/19. Prévia
  previa-onda177-ficha-20261220-111624.png.
- Tools: escrita-segura com preflight/symlink, geradores com
  receita e cópia idempotente (469), aura 38, compilar
  build-seco, validador completas, backup. 5/50 → 63/63.
  Packs com hash idêntico.
- Integração: snapshot
  snapshots-caca/sistema-v37750-antes-integracao176-178.tgz;
  isolados 18/18, 19/19, 63/63 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 185/185, sem
  superseded a atualizar. Timing onda 132: 109,4 ms/2000
  (teto 150 intacto); automacao.mjs 209.874/210.000 bytes
  (margem 126). Parse de todos os módulos 21/21 e validador
  compêndio 469 entradas/28 packs, 0 divergência LevelDB ×
  .db, packs intactos. Compêndio 1.8.10 inalterado (packs
  não tocados; só URL de download tag v3.77.51). Suíte
  185/185. Pacote `release-v37751/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas.

## v3.77.50 — caça contínua a erros, ondas 173–175 (local, não publicado)

- Turno/combate 3: reaplicar condição limpa flag de expiração/
  pendência velha do AE expirado (Sangrando idem, sem ancorar
  p/ expirar); subetapa forjada booleana/incompleta fora;
  combatente/combate apagado entre hook e fila não ancora,
  sincroniza, ticka nem cobra (_aindaNoCombate). 5/13 → 13/13.
- HUD 4: gate do observador compõe title com o motivo
  específico; prévia hover×foco não some com o outro ativo nem
  timer de outro botão a troca; nome longo truncado ganha
  title inteiro. 3/10 → 10/10.
- Automação puros 3: planoHaremu/Bijuu com decimal estrito
  (hex/array/Infinity/BigInt/Symbol fora), propostaUso null/
  Symbol não lança, reroll inata só id string, clone tipo
  não-string fora, id Symbol não lança. 3/15 → 15/15.
  Descritores 642/354/288 intactos. Residuais registrados
  (NÃO corrigidos): payloadChat Symbol; validarDescritores
  outros campos; validarUmHijutsu eco.
- Integração: snapshot
  snapshots-caca/sistema-v37749-antes-integracao173-175.tgz;
  isolados 13/13, 10/10, 15/15 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 181/182: superseded com
  comentário, sem mascarar — test-onda86-motor 37/38→38/38
  (onda 173: subetapa legítima é objeto {valor}, não booleano).
  Timing onda 132: 120,7 ms/2000 (teto 150 intacto);
  automacao.mjs 209.874/210.000 bytes (margem 126). Parse de
  todos os módulos 21/21 e validador compêndio 469 entradas/28
  packs, 0 divergência LevelDB × .db. Compêndio 1.8.10
  inalterado (packs não tocados; só URL de download tag
  v3.77.50). Suíte 182/182. Pacote `release-v37750/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas.

## v3.77.49 — caça contínua a erros, ondas 170–172 (local, não publicado)

- Derivados: container frozen não lança, editável/subclasses,
  dureza marionete/selo estudante, dispositivos Set/trim/robusto,
  condições NaN, duração decimal, gate estudante 0. 7/27 → 27/27.
- i18n: motivos kuchiyose/kugutsu/manobras via localize (chave
  existente), próximo passo plural 1, lang erro próximo passo,
  paridade 443. 6/17 → 17/17. Residuais registrados: module
  hardcoded, estados vazios.
- Sensores: Kagura alcance desligada, camuflagem snsId, catálogo
  manda, opts array/objeto único. 2/10 → 10/10. Perguntas
  registradas (NÃO decididas): anulado especial/sensor.
- Integração: snapshot
  snapshots-caca/sistema-v37748-antes-integracao170-172.tgz;
  isolados 27/27, 17/17, 10/10 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 177/179: superseded com
  comentário, sem mascarar — test-caca-erros 446/447→447/447
  (onda 172: alcance com ativo && !desligadoPor);
  test-onda87-ui 22/24→24/24 (onda 171: motivos via chaves
  localize). Timing onda 132: 107,1 ms/2000 (teto 150 intacto);
  automacao.mjs 209.986/210.000 bytes (margem 14, sem crescer).
  Parse de todos os módulos 21/21 e validador compêndio 469
  entradas/28 packs, 0 divergência LevelDB × .db. Compêndio
  1.8.10 inalterado (packs não tocados; só URL de download
  tag v3.77.49). Suíte 179/179. Pacote `release-v37749/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas.

## v3.77.48 — caça contínua a erros, ondas 167–169 (local, não publicado)

- Poderes/documents: fila de recurso com débito/rollback
  escopado; gate Mira/Diligente; nível forjado recusado; opts
  resetCena/pesado fora do caminho público; card pousa-lança;
  bônus Senjutsu. 2/24 → 24/24. Residuais registrados (NÃO
  corrigidos): bônus 1×/turno sem tracking; Trespassar lança
  consome; _custoValido coage.
- Performance: busca da ficha com cache WeakMap (188→~4 ms);
  picker 474→6 listeners; contexto HUD com gate por parte;
  classificação 1× por vista com cache; fechar limpa marcas/
  timer. 11/27 → 27/27. Timing onda 132 com teto intacto;
  automacao.mjs 209.986/210.000 bytes (margem 14, sem crescer).
- Segurança: registro com strip recursivo de payload
  (profundidade/ciclo/DAG), escaparHtml, ligarUmaVez, hex,
  coletar atores conferindo autor; fluxo-uso com decimal,
  podeControlar estrito, categoria whitelist, EXP parts, chave
  com trava sem corte. 4/25 → 25/25. Residual registrado (NÃO
  corrigido): histórico gigante sem cap.
- Integração: snapshot
  snapshots-caca/sistema-v37747-antes-integracao167-169.tgz;
  isolados 24/24, 27/27, 25/25 adicionados a
  tools/testar-tudo.mjs. Suíte pré-bump 172/176: superseded
  com comentário, sem mascarar — test-v3310-onda22 6/7→7/7
  (onda 167: nível Kamijutsu via nivelHijutsu por id);
  test-onda82 33/34→34/34 (onda 168: botaoOkPicker);
  test-onda89 34/35→35/35 e test-onda116 24/25→25/25
  (onda 167: reset chama _desativarModoComTrava, stub no
  caminho real, falha segue retornando false/avisando).
  Parse de todos os módulos e validador compêndio 469
  entradas/28 packs, 0 divergência LevelDB × .db. Compêndio
  1.8.10 inalterado (packs não tocados; só URL de download
  tag v3.77.48). Suíte 176/176. Pacote `release-v37748/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas.

## v3.77.47 — caça contínua a erros, ondas 164–166 (local, não publicado)

- Config: lookup por id não coage mais chave não-string
  (array/objeto com toString resolviam catálogo em 14 sites;
  guard textoOu); residual da onda 163 fechado. 1/13 → 13/13.
- Tools: gerador de efeitos emite protótipo nulo/congelamento
  (regeneração é cópia idempotente exata); pesquisa ausente/id
  duplicado aborta sem gravar; geradores não degradam
  fonte/ícone/snsId publicados (snsId = slug publicado);
  symlink/traversal recusado; preflight evita escrita parcial;
  validador relata sem quebrar. 3/19 → 28/28. Packs com hash
  idêntico (469 entradas/28 packs).
- Documents: numeroGravado decimal generalizado — hex fora da
  faixa de economia/olfato/criação/NC/EXP (fecha o residual
  global das ondas 159/161). 18/26 → 26/26.
- Integração: snapshot
  snapshots-caca/sistema-v37746-antes-integracao164-166.tgz;
  isolados 13/13, 28/28, 26/26 adicionados a
  tools/testar-tudo.mjs. Superseded com comentário, sem
  mascarar: test-onda97 17/18→18/18 (onda 165: regenerar não
  perde mais o bloco da onda 163, igualdade exata);
  test-v3370-onda28/test-v3380-onda29 6/7→7/7 (onda 165:
  snsId slug publicado, não ${id}). Timing onda 132
  reconferido isolado (85,9 ms/2000, teto 150 intacto);
  automacao.mjs sem crescer (209.986/210.000 bytes, margem
  14). Parse de todos os módulos 21/21. Compêndio 1.8.10
  inalterado (packs não tocados; só URL de download tag
  v3.77.47), validador 469 entradas/28 packs, 0 divergência
  LevelDB × .db. Suíte 173/173. Pacote `release-v37747/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas abertas.

## v3.77.46 — caça contínua a erros, ondas 161–163 (local, não publicado)

- Chat 3: numeroDecimalChat fecha o residual da onda 159 só no
  chat (hex/científico/binário não cunha; string decimal legítima
  fica); nome-armadilha com "Aplicar N de dano em"/": N de dano"
  não confunde a conferência flag×conteúdo (regex ancorada no
  botão/nota reais); desfazer com delta zero forjado cai no
  snapshot e sem resultado/snapshot válido recusa antes do
  claim; identidade de mensagem só id/uuid string não-vazia.
  Residual registrado: numeroGravado segue com 13 menções fora
  do chat em documents.mjs (helper global, onda própria).
- Item 2: submit com allowlist por subtipo/catálogo (campo de
  outro subtipo, de template catalogado e efeito-restrito só
  leitura fora); no Jogar só estado vivo grava; picker sem
  duplicado; Enter em campo não submete o form inteiro;
  disabled com motivo legível e focável (readonly); nome longo
  quebra sem estourar; texto forjado não-string não vira
  "[object Object]" e texto livre com trim. Screenshot
  previa-onda162-item-20261220-104223.png (prévia, não live).
- Catálogos: EFEITOS_HIJUTSU/EFEITOS_CLA e catálogos de
  hijutsu/clã/aptidões com protótipo nulo e congelamento
  profundo (constructor/__proto__ é ausência; referência
  compartilhada não altera custo/nível); item-subtipo por
  palavra (substring "irrestrita" não vira restrita) e
  "sns.arma." vazio é genérico. Descritores 642/354/288
  intactos. Residuais registrados (não corrigidos): config
  efeitosDeHijutsu — array coage como chave, falta guard de
  string (onda config); gerar-efeitos-hijutsu.mjs precisa
  emitir protótipo nulo/congelamento ao regenerar.
- Integração: snapshot
  snapshots-caca/sistema-v37745-antes-integracao161-163.tgz;
  isolados 26/26, 37/37, 13/13 adicionados a
  tools/testar-tudo.mjs. Superseded com comentário, sem
  mascarar: test-onda123 16/19→19/19 (onda 162: poder/aptidão
  catalogados não gravam campo de construção); test-onda113
  fixture com markup real do botão (onda 161); test-onda97
  prova que regenerar só perde o bloco da onda 163 (residual
  acima), nenhum dado reverte; CSS da onda 162 sem sombra
  idêntica da regra agrupada da onda 93. Timing onda 132
  reconferido isolado (86,7–90,4 ms/2000, teto 150 intacto);
  automacao.mjs sem crescer (209.986/210.000 bytes, margem
  14). Parse de todos os módulos 21/21. Compêndio 1.8.10
  inalterado (packs não tocados; só URL de download tag
  v3.77.46), validador 469 entradas/28 packs, 0 divergência
  LevelDB × .db. Pacote `release-v37746/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas; residuais das ondas 161/163 acima.

## v3.77.45 — caça contínua a erros, ondas 158–160 (local, não publicado)

- Hooks/main 3: fecha a pendência da onda 155 — combate
  reiniciado com combatente ausente recebe a limpeza por
  varredura do mundo + sintéticos, só com combatId igual e
  forma de restart; outro combate fica intacto e volta manual
  não refila; canvasReady com estado de combate apagado/ausente
  reseta; sincronizarRodada isolado (falha não derruba o
  resto); deleteCombatant confere reentrada dentro da fila.
  Residuais registrados: legado restart já iniciado ausente
  não ticka (época maior rejeitada); deleteCombat com outro
  combate ativo — snapshot/reset pode apagar o modo do combate
  novo (onda própria).
- Ataque 3: booleanos "false"/Number forjado saneados em
  preparo/modos/consumo (whitelist); crítico com erro anula;
  bônus de defesa em faixa; dureza/camuflagem/defesa aliada
  com custoPago estrito; grupo com gasto em array não
  reembolsa; projétil com baixa parcial registra; desfazer
  indefeso estrito. Residual registrado: numeroGravado aceita
  hex dentro da faixa (helper global, 67 usos, fora de escopo).
- Criação 2: nível comprado hex fora; gate de Espírito cru
  saneado; pré-requisito desconhecido vira manual; exigido
  fracionário faz ceil; id em array não cunha; slot fantasma
  duplicado — o primeiro vence e desconhecido é pendência;
  container com id lixo avisa sem PP inventado; ppPorNC
  fracionário só exato 2/3/4 ("3" preservado); listas lixo com
  guards. Decisões de Ricardo preservadas: mínimo na criação
  e na evolução, Shuang Gou remove o −2, sem override.
- Integração: asserts superseded atualizados com comentário
  (test-v3690-onda60: categoria vazia é manual ok+manual,
  onda 160; test-caca-erros: f.critico === true, onda 159).
  Nenhum bug real novo na integração; timing onda 132
  reconferido isolado (108,1 ms/2000, teto 150 intacto) e
  automacao.mjs sem crescer (209.986/210.000 bytes, margem
  14). Compêndio 1.8.10 inalterado (packs não tocados; só URL
  de download tag v3.77.45). Pacote `release-v37745/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas; residuais das ondas 158/159 acima.

## v3.77.44 — caça contínua a erros, ondas 155–157 (local, não publicado)

- Turno/combate 2: Shunjutsu morto durante o diálogo não paga
  manutenção (relê pós-diálogo); desativado/reativado durante o
  diálogo não age com resposta velha na ativação nova
  (ativacaoId); reaplicar condição sem duração nova não perde a
  pendência (não vira eterna) nos 3 caminhos; reset de combate
  apagado confere dentro da fila (não apaga cena nova); condição
  concorrente não duplica Active Effect (fila
  _serializarCondicao por ator, carimbo do Shunjutsu fora p/
  evitar deadlock); Hachimon forjado (restantes 99999/nível
  99/cansaço array) saneado pelo portão clampado; estado forjado
  hex/científico, feitas só etapas conhecidas e subetapas em
  faixas sãs; Sangrando removido durante a limpeza não ticka
  (relê acúmulos); ancorar não ressuscita condição expirada.
- Dados/migração 2: parâmetros de marionete inválidos voltam
  aos iniciais 9/2/8; string hex/científica/binária não cunha
  migração (numeroDecimalLegado único); dispositivo
  pré-conversão não cunha carga nem apaga o descarte removida;
  dedupe de escolhasPoder na forma saneada; registro de
  descartes com NaN via Object.is; legado único divergente
  preservado; recursos.recursoExtra (caminho real legado
  v0.4–v2.26) preservado só em flags.
- Diálogos poder/uso 2: nível forjado reusa nivelUsadoValido
  (fracionário/>10/NaN/injeção de atributo fora); prévia
  quebrada não derruba o uso; duplo abrir não empilha modais
  cobrando 2× (trava umaVez por chave); escolha removida avisa
  em poder e hijutsu (contador aria-live plural, ids sem
  duplicar); item apagado com diálogo aberto não ressuscita
  (revalida existência/isEditable); nível atual/tier forjados
  normalizados. Sem layout novo/sem screenshot.
- Integração: asserts superseded atualizados com comentário
  (test-caca-erros: migração sem pré-conversão de cargas e
  nivel só decimal, arrays string com filtro por tamanho,
  dedupe na forma saneada, Hachimon restantes preso à duração
  do portão — Kaimon 2 turnos, LB p. 205; test-onda86: feitas
  com nome real "Sangrando"). Nenhum bug real novo na
  integração; timing onda 132 reconferido isolado
  (94,5 ms/2000, teto 150 intacto) e automacao.mjs sem crescer
  (209.986/210.000 bytes). Compêndio 1.8.10 inalterado (packs
  não tocados; só URL de download tag v3.77.44).
  Pacote `release-v37744/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas; pendência: combate reiniciado com combatente
  ausente não recebe limparChavesCombateReiniciado (main só
  alcança combat.combatants) — reentrar na rodada 1 nova não
  ticka; correção no main em onda própria hooks/main.

## v3.77.43 — caça contínua a erros, ondas 152–154 (local, não publicado)

- HUD 3: chip de sentido do HUD mostra desligadoPor espelhado
  da ficha (rótulo/aria/title nos 3 ramos, sem span solto,
  clique intacto — fecha pendência 146/151); utilitário ×0
  com title=motivo; corrida show() não deixa instância órfã
  (geração antes de instance/render); troca de ator no meio
  do clique grava estado de combate na flag do dono do
  clique (_marcarEstadoHud), não no ator novo; atacar arma
  não relê this.actor pós-equipar (trocou, não ataca).
  Varredura de atributo duplicado nos 16 templates do HUD
  limpa.
- Compêndio/tools 2: compilar-packs-leveldb.mjs faz preflight
  de todos os packs antes de apagar/escrever (nome slug,
  duplicado recusado, tipo conhecido, _id de 16 alfanuméricos
  único pasta+conteúdo, folder órfão), diretório temporário
  via mkdtempSync, --raiz p/ fixture (fecha pendência 138).
  Packs reais não tocados; tool fora do pacote.
- Config/API/registro 2: escolhaNome não-string não lança
  (fecha pendência 146); finitoOu rejeita hex/científico
  (string só decimal); lookup em mapa com id forjado
  constructor/__proto__ via Object.hasOwn; exceção de
  confronto por array, não substring; penalidadeUsarArma,
  opções e nível de aptidão com guards; validadores saneiam
  null/Symbol/"false"/hex sem lançar; registro:
  desfazerDanoPorDelta não concatena string, conferirAutorCard
  rejeita ownership "0x3" e exige isGM===true,
  migracoesPendentes/ligarUmaVez saneiam forjado/Symbol.
- Integração: timing da onda 132 (filtrarIndiceCompendio)
  estourava o teto de 0,075 ms/tecla de forma intermitente
  isolado (140–158 ms/2000, teto 150) — causa: renormalizava
  trim/lower de cada campo mesmo p/ entrada pré-normalizada
  do picker; fast-path por igualdade direta levou a
  90–114 ms/2000 sem afrouxar o teto e sem crescer
  automacao.mjs além do ratchet (209.986/210.000 bytes).
  Compêndio 1.8.10 inalterado (packs não tocados; só URL de
  download tag v3.77.43). Pacote `release-v37743/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.42 — caça contínua a erros, ondas 149–151 (local, não publicado)

- Automação puros 2: pendência da onda 146 fechada
  (vinculoGenjutsu/difNotarGenjutsu/planoKaiGenjutsu saneiam
  Infinity/"false", tetos espelham documents, null não lança);
  gates/gatilhos/canhão/meta/economia/morte/contas de
  aptidão/clone/índice/hijutsu/kawarimi/shape/proposta com
  forjado Infinity/hex/bool/"false" não cunham nem lançam;
  planos: Number(x)||0 virou dec(x) (string só decimal),
  flags "false" saneadas. Descritores 642/354/288 inalterado.
- Economia/clones/invocação/olfato (documents): usarOlfato
  fecha pendência da onda 146 (token sem ator, hidden "false",
  sem center, grid negativo, rollback de chakra, sussurro
  pousa-e-lança via transacaoId); objeto forjado com id real
  não cunha ryos em compra/venda/recompensa (resolve o
  item/documento real da coleção); bool/array saneados,
  servico só ===true; desfazer economia com >100 entradas
  barra em vez de truncar declarando sucesso; rollInvocar
  gate dono/mestre, preparo só ===true, dispensa relê o
  pousado; clones: chakraKage NaN e pend pago vit/chakra
  forjados presos ao máximo.
- Ficha ator 2: chip de sentido mostra desligadoPor
  (rótulo/aria/title nos 3 ramos); ids de aba/painel únicos
  por janela (sufixoIdFicha); editarPoder/Retrato/Token
  guardam modo Editar no handler; submit com allowlist (só
  campo do form); Jogar não constrói Kuchiyose/Kugutsu,
  cargas no teto do schema (999); numéricos no max do schema
  (ryos 999999999, marionete 99, cargas/ejeções 999);
  campo não-string não derruba (.trim() → textoSeguro);
  HTML de diálogo escapado; nome longo quebra no CSS.
- Pendência registrada, NÃO corrigida neste lote: chip de
  sentido do HUD com o mesmo defeito (rotulo sem
  desligadoPor). Compêndio 1.8.10 inalterado.
  Pacote `release-v37742/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## v3.77.41 — caça contínua a erros, ondas 146–148 (local, não publicado)

- Sensores/genjutsu/Kai 2: difOlfato(null) não lança,
  ambienteForte só boolean true (LB p. 83), distância/flag
  forjadas saneadas, num() só decimal, statuses/sentidos
  normalizados (caixa/acento), Kagura sem posse/desligado não
  anuncia ativo, MODOS_DETECCAO_SNS congelado, pré-requisito
  Névoa por id exato "sensor" (LB p. 111).
- HUD/fluxo 2: disabled/title/data-motivo únicos em
  poderes/ferramentas (veto vence, aria-label = aviso),
  anúncio aria-live não vaza na troca de ator, Escape cancela
  prévia agendada. Sem mudança visual.
- Hooks/main/settings 2: Nova cena isola ator que rejeita,
  versaoSchema forjado preservado sem migrar/carimbar
  ("999" downgrade sem carimbo), sussurro de migração isolado,
  combatente nulo não derruba combate, preCreate forjado não
  derruba criação, fonteLeitura só número/string de dígitos.
- Compêndio 1.8.10 inalterado. Pacote `release-v37741/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38, perguntas.

## Histórico de versões

O que segue é o changelog (mais recente primeiro); trechos
antigos descrevem o estado da época, não necessariamente o
atual — para o uso de hoje vale a ajuda rápida acima.

## v3.77.18 — caça contínua a erros, ondas 77–79 (local, não publicado)

- Dados: legado capturado antes da limpeza e preservado pós-
  ready, bounds por caminho, importação não apaga estado,
  Sarutobi "não consta", Aprendizagem Rápida repetível.
- Turno: tick interno na Vitalidade, voltar turno não recobra,
  desativar combate não reseta cena, dono único sem mestre,
  Shunjutsu sem cobrança dupla, botão Nova cena do mestre.
- Segurança: tier de efeito não some, flag de evolução só com
  mestre, card sem duplicar/forjar, tipoDano escapado, gates.
- Compêndio 1.8.8 (Sarutobi). Pacote `release-v37718/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas clã/sociais/NC<4/Eremita/Hakken/indisponível.

## v3.77.17 — caça contínua a erros, ondas 74–76 (local, não publicado)

- Chat: anúncio de grupo forjado não resolve (prova no claim),
  progresso só com token, Réplica/Duro debitam antes do cartão,
  Kai em outro alcançável, grupo incompleto não fecha.
- Motor: Sensor um dono, Canhão restrito com botão, Baika/
  Hachimon um débito, Izanagi/Izanami com estado, Eremita sem
  refill, métrica 98/241/303 honesta.
- HUD: part fora da vista marca suja (sem stale), mapa de
  render completo, motivo focável só explícito.
- Compêndio 1.8.7 inalterado. Pacote `release-v37717/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas clã/sociais/NC<4/Eremita/Hakken/indisponível.

## v3.77.16 — caça contínua a erros, ondas 70–73 (local, não publicado)

- Combate: P0 Réplica (resultado próprio quebrava), grupo com
  retry sem repagar, aliado validado, condição expirada reativa,
  expiração ancorada vence, rodada 0 não processa turno.
- Criação/evolução: evoluir só mestre, gate de nível em qualquer
  container, 3 gratuitas por unidades, avisos limite/PP.
- Performance: catálogo sem duplicar texto (−44,6 KB), imagens
  com dimensões/lazy, dead code fora, HUD render por changes.
- Compêndio 1.8.7 inalterado. Pacote `release-v37716/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas clã cabeçalho/sociais Yin-Yang/NC<4, Eremita/Hakken.

## v3.77.15 — caça contínua a erros, ondas 67–69 (local, não publicado)

- Automação: sensores alcance maior, invocação/economia/Kai/
  restrito com trava e rollback, descritores sem duplicar.
- Dados: legado preservado na criação/importação, bounds,
  snsId com origem, nasce cheio, i18n en traduzido.
- HUD/fichas: token/Mira/Jinchuuriki, identidade uuid/token,
  foco, trava em execução, IDs únicos.
- Compêndio 1.8.7 inalterado. Pacote `release-v37715/`.
  TODO: ao vivo/dois clientes, anti-forja dono, aura 38,
  perguntas Eremita/Hakken.

## v3.77.14 — caça contínua a erros, ondas 64–66 (local, não publicado)

- Segurança: Query claim validada no mestre, mutex de claim,
  fila de gasto por ator, projéteis baixam no fluxo, API
  congelada com gate, modo privado respeitado.
- Motor: nível manual mínimo, grauMinimo em faixa, modos
  ofensivos dedup no leitor, guardas de finito.
- UI/a11y: habilidade sem corte, alvo 24px, foco das fichas,
  motivo de disabled focável, microtexto legível.
- Compêndio 1.8.7 inalterado. Pacote `release-v37714/`.
  TODO: teste ao vivo/dois clientes, anti-forja dono, aura 38.

## v3.77.13 — caça contínua a erros, ondas 61–63 (local, não publicado)

- Clones: criação/dispensa com progresso e rollback, retry sem
  duplicar nem repagar, token órfão retomável.
- Turno: subetapas atômicas, retry não repete dano/decremento.
- Compêndio 1.8.7: 2.223 chaves legadas fora do schema removidas
  sem perder texto único, validador de schema na suíte, LevelDB
  recompilado (469/28, ids iguais).
- Pacote `release-v37713/`. TODO: teste ao vivo/dois clientes,
  anti-forja dono, aura 38.

## v3.77.12 — caça contínua a erros, ondas 54–60 (local, não publicado)

- P1 dois clientes: claim canônico de defesa/grupo serializado
  pelo mestre via Query; Duro/Réplica/Rerolar gravam cartão antes
  de consumir e aplicar recusa proposta substituída.
- Retry parcial: desfazer uso/clones sem reembolso duplo/perdido.
- Turno serializado, save HUD mescla campos sujos, etapa falha
  retoma sem repetir feitas.
- Enums fechados com saneamento, descartes/legado no relatório
  do mestre, READMEs de packs corrigidos.
- HUD listeners no escopo, aria-labels, role status/note,
  fonte de leitura escala fichário, placas ≤440 inteiras.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.12).
  Pacote `release-v37712/`. TODO: teste ao vivo/dois clientes,
  transação registrada anti-forja, aura 38.

## v3.77.11 — caça contínua a erros, ondas 49–53 (local, não publicado)

- UI/a11y: setas nas sub-abas Modos/Equipamentos, scroll respeita
  movimento reduzido, foco antigo removido, select com teto,
  picker/descrição sem rolagem horizontal, disabled .72,
  scroll-padding sob cabeçalho sticky.
- Dados: slug do pack resolve equipamento especial (Armadura a
  Vapor, Soprador, Samurai, Bastão de Yagura), kit de ferramentas
  por id, arrays legados saneados, campo morto removido.
- Concorrência/segurança: economia e clones sob trava por ator,
  estado do HUD com geração, clique de chat async com aviso,
  diálogos sem listener acumulado, Infinity rejeitado, rollback
  da Perícia Inata, handlers mortos vetados removidos, migração
  desconhecida não carimba e downgrade avisa.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.11).
  Pacote `release-v37711/`. TODO: claim de defesa em ator
  variável e ressurreição de proposta (P1 dois clientes),
  transação registrada anti-forja, teste ao vivo/dois clientes.

## v3.77.10 — caça contínua a erros, ondas 46–48 (local, não publicado)

- Segurança chat: economia com gate por ator; ajusteGrau/danoFixo
  em faixa e crítico derivado dos dados; duro/réplica/rerolar
  reivindicam a proposta; fechar claim confere token; grupo só
  aceita prompts do mesmo autor.
- Design/a11y: focos dourados fracos fora (foco duplo governa),
  forced-colors em checkbox/selos, Principal 24px sem sobrepor
  linhas, inputs Dureza/EXP 24px, rótulo checkbox HUD 32px,
  grayscale residual fora, contraste padrão vence o SO.
- Dados: pdm.modo inválido e arrays de string saneados no migrate.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.10).
  Pacote `release-v37710/`. TODO: transação registrada anti-forja,
  limpeza fonte compêndio/aura 38, teste ao vivo/dois clientes.

## v3.77.9 — caça contínua a erros, ondas 39–45 (local, não publicado)

- Trava concorrente por ator: ativar/desativar modo, Kawarimi e
  alternar sentido não cobram 2× no clique duplo nem se
  sobrescrevem (snapshot da flag inteira).
- Custo de Vitalidade é direto: absorção da armadura não paga
  Hachimon/Juuinka/clone. `lerModos` devolve snapshot, não a
  referência viva da flag.
- Postura com enum fechado e saneamento na migração (legado não
  trava a ficha); settings de leitura validados contra as choices.
- Roving tabindex no fichário do HUD e nas abas da ficha (uma
  parada de Tab; setas/Home/End movem, sem carta aberta a
  primeira continua alcançável).
- Dispositivos e escolhasPoder com schema de elemento fechado;
  migração saneia cargas/nível/tier fora de faixa.
- Microtexto em em (escala com a fonte de leitura); movimento
  "completo" escolhido vence o reduced-motion do SO em todos os
  blocos. Migração em massa roda uma vez por abertura, não uma
  por versão pendente (carimbo snsId preservado).
- Compêndio 1.8.6 inalterado (só download na tag v3.77.9).
  Pacote `release-v3779/`. TODO: transação registrada anti-forja,
  teste ao vivo/dois clientes.

## v3.77.8 — caça contínua a erros, ondas 37–38 (local, não publicado)

- HUD: render parcial só monta partes da carta aberta;
  contexto transitório (checkbox/select/número) sobrevive a
  re-render do mesmo ator; foco captura campo/chip e limpa após
  restaurar; details com chave estável; scroll por carta+divisão;
  trava de duplo clique isenta ajuste incremental; observador
  não arrasta macro nem abre item por clique-direito.
- Todos os DialogV2 com classe `shinobi-dialogo` (foco/alvo/
  fonte/forced-colors/lista com teto); macro de modo guarda
  nível/estágio/tamanho/golpes escolhidos.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.8).
  Pacote `release-v3778/`. TODO: transação registrada anti-forja,
  teste ao vivo/dois clientes.

## v3.77.7 — caça contínua a erros, ondas 35–36 (local, não publicado)

- Falha ao gravar flag não vira mais sucesso silencioso (fallback
  local só sem setFlag); início de turno isola cada etapa
  (Sangrando/Morrendo/Sufocamento/Eremita/Hachimon); Sangrando
  retorna acúmulos reais; reset de cena desliga Modo Chou;
  Revitalização não cobra com PK cheio; metaAtivas malformada filtrada.
- Cura/descanso/recuperação nunca baixam quem está acima do
  máximo; nível de cura saneado, em-si derivado do paciente;
  genjutsu exige Dif finita e Fascinar é 1×/cena/alvo; economia
  recusa item de outro ator e quantidade fracionária; olfato usa
  grid.distance e sentidos sincronizam em todas as cenas.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.7).
  Pacote `release-v3777/`. TODO: transação registrada anti-forja,
  teste ao vivo/dois clientes.

## v3.77.6 — caça contínua a erros, ondas 31–34 (local, não publicado)

Auditorias paralelas (documents/motor, dados/compêndio, HUD,
CSS/a11y) incorporadas nos achados verificados:
- Dados: snsId camelCase relido como identidade (241 entradas),
  `fonte` no schema das bases (arrastar não perde proveniência),
  índice sem `requerAptidaoId` morto, zip sem LOCK/LOG do LevelDB.
- HUD: CC/CD/ESQ/LM visíveis; Aparar/Bloqueio Gun Fu/Rashoumon
  defesa na carta Parcial (eram botões mortos); Lâmina de Chakra
  Parcial, Hadan/Ejetar Completa.
- Motor: recompensa sem duplicado 2×, rollback de clones devolve
  Vitalidade, dispensar clones só credita quem apagou, Kuchiyose
  com quantidade/nível/NC saneados e poder exigido, Hachimon
  nível inteiro 1–8/turnos saneados, recurso especial só id do schema.
- CSS/a11y: janela baixa rola em vez de cortar, faixa estreita,
  combobox de clã APG, chat foco/alvo por escopo, selo herda tema,
  esmaecido sem opacity, alvos 32px, forced-colors de barra/estados,
  prévia do HUD com teto, descrição rolável focável.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.6).
  Pacote `release-v3776/`. TODO: transação registrada anti-forja,
  teste ao vivo/dois clientes.

## v3.77.5 — caça contínua a erros, onda 30 (local, não publicado)

- Removidos handlers HUD mortos sem botão (Disparar/Lançar
  Projétil/Evadir/Defender com Técnica genéricos, fora do HUD
  por ditado; defesa segue no cartão de chat) e contexto morto
  (tecnicasDefensivas/atoresCena/testesAjuda): −88 linhas.
  Métodos do ator preservados para chat/API.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.5).
  Pacote `release-v3775/`. TODO: transação registrada
  anti-forja, teste ao vivo/dois clientes.

## v3.77.4 — caça contínua a erros, ondas 28–29 (local, não publicado)

- Defesa própria × defesa de aliado disputam o mesmo claim
  `defesaPrompt` (no defensor quando controlável).
- Custo negativo/Infinity não cunha recurso: gastar chakra,
  pagar Vitalidade e gastar recurso especial validam na raiz;
  sofrerDano com Infinity não grava −Infinity.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.4).
  Pacote `release-v3774/`. TODO: transação registrada
  anti-forja, teste ao vivo/dois clientes.

## v3.77.3 — caça contínua a erros, ondas 25–27 (local, não publicado)

- Notar/Kai genjutsu e retornar invocação pelo padrão resolver:
  alvo/efeito das flags, autor conferido, trava + claim contra
  clique duplo/dois clientes; card velho não re-dispensa.
- Desfazer dispensa ligado à instância; desfazer clones
  reembolsa só a fração ainda ativa; desfazer economia registra
  progresso por entrada (retry não reverte duas vezes).
- Anúncio de defesa própria validado antes de pagar/marcar:
  escolha nas opções válidas do prompt, técnica com nome e
  custo em faixa.
- Renders de ficha/HUD coalescidos por ator no mesmo tick
  (parts do HUD unidas).
- Compêndio 1.8.6 inalterado (só download na tag v3.77.3).
  Pacote `release-v3773/`. TODO: claim em atores diferentes,
  transação registrada anti-forja, teste ao vivo.

## v3.77.2 — caça contínua a erros, ondas 22–24 (local, não publicado)

- Docs de regras/decisões alinhadas ao estado atual (sensor sem
  caixa manual, Shuang Gou na tabela GAS p. 67 removendo o −2,
  gasto mínimo em criação e evolução, TODOs históricos fechados).
- Chat: desfazer economia sem duplicar ator/item alheio,
  Réplica/rerolar não ressuscitam proposta resolvida, defesa
  aliada com whitelist, manutenção Shunjutsu cobrada uma vez.
- Fichas: controle transitório (Meteoros mirado, adquirir
  restrita, equipar/vestir, busca de clã, Kuchiyose/Kugutsu,
  par Mangekyou) não submete o form inteiro; dispositivos da
  marionete gravam o array inteiro preservando id/campos;
  listeners reiniciam por render; ficha de efeito separa
  ator/origem e sai do mapa ao fechar; handlers mortos fora;
  select preserva valor atual fora da lista; picker desmarca
  item escondido pelo filtro.
- Diálogos: vagas do poder preservam escolhas acima do nível
  e o foco; hijutsu sem efeitos elegíveis mantém a escolha e
  usa checkboxes (sem Ctrl+clique).
- Compêndio 1.8.6 inalterado (só download na tag v3.77.2).
  Pacote `release-v3772/`. TODO: caixa manual de recurso
  especial não desliga automático (decisão de desenho),
  transação registrada anti-forja, teste ao vivo.

## v3.77.1 — caça contínua a erros, ondas 20–21 (local, não publicado)

- resetarCena do HUD sequencial (modos não ressuscitam),
  genjutsu com effectId inexistente não age em outro vínculo,
  dispensar invocação já retornada não duplica card.
- Preparo e rolamento fotografados nas flags do fluxo em
  faixa sã (precisão/base/crítico/dados/grau).
- Compêndio 1.8.6 inalterado (só download na tag v3.77.1).
  Pacote `release-v3771/`.

## v3.77.0 — caça contínua a erros, ondas 16–19 (local, não publicado)

- Segurança chat: danoFinal em faixa 0–9999, sofrerDano nunca
  cura com negativo, snapshot de desfazer respeita tetos e
  desfazer/Duro de Matar/Réplica/defesa de aliado conferem o
  autor do cartão.
- HUD: Anular Técnica ganha campo de nível da técnica inimiga
  (antes nunca executava), seletor de forma desarmada e botão
  Defesa Rápida (Areia Especial) renderizados.
- Ficha: Absorção da marionete sem campo duplicado, ids do
  cabeçalho prefixados por ator, role=img com nome acessível.
- Dados: tipo de dano da tabela chega ao ataque
  (Especialização de Crítico), fonte da Shuang Gou GAS p. 67,
  docs do compêndio 469 entradas.
- A11y: forced-colors sinaliza interruptor/chip/modo, raiz da
  ficha não transborda janela baixa, nome longo com title.
- Compêndio 1.8.6 inalterado (só download na tag v3.77.0).
  Pacote `release-v3770/`. TODO: transação registrada
  anti-forja, ícone Shuang Gou, handlers legados, alvos
  pequenos da Principal (densidade), teste ao vivo.

## v3.76.9 — caça contínua a erros, onda 15 (local, não publicado)

- Fechar o HUD limpa o timer do anúncio aria-live (não
  escreve em elemento já fechado).
- Compêndio 1.8.6 inalterado (só download na tag v3.76.9).
  Pacote `release-v3769/`. TODO: transação registrada
  anti-forja, ícone Shuang Gou, handlers legados (confirmar
  intenção), teste ao vivo.

## v3.76.8 — caça contínua a erros, onda 14 (local, não publicado)

- Linha do picker de compêndio com alvo de 32px (altura
  mínima, padding e cursor), antes só o texto clicável.
- Rótulo de checkbox da ficha com altura mínima de 32px
  (o alvo é o rótulo inteiro, não só o quadrado de 20px).
- Compêndio 1.8.6 inalterado (só download na tag v3.76.8).
  Pacote `release-v3768/`. TODO: transação registrada
  anti-forja, ícone Shuang Gou, handlers legados (confirmar
  intenção), teste ao vivo.

## v3.76.7 — caça contínua a erros, ondas 12–13 (local, não publicado)

- Nome do personagem no HUD com `title` (nome longo cortado
  por ellipsis continua legível no hover).
- Botão desabilitado sem sumir: opacidade 0,72 e sem
  grayscale (antes 0,48 + grayscale 0,8).
- Recolher seção/grupo do fichário em 32px (a regra do
  fichário, mais específica, vencia a regra geral de 32px
  com 24px).
- Compêndio 1.8.6 inalterado (só download na tag v3.76.7).
  Pacote `release-v3767/`. TODO: transação registrada
  anti-forja, ícone Shuang Gou, handlers legados (confirmar
  intenção), teste ao vivo.

## v3.76.6 — caça contínua a erros, ondas 10–11 (local, não publicado)

- Descrição de Kuchiyose/Kugutsu escapada (sem `{{{ }}}`:
  HTML de compêndio/importação não executa na ficha).
- 7 imports mortos removidos (diálogo de poder, fichas,
  HUD); parse de todos os `.mjs` conferido.
- Região de área efêmera: `grid.distance` 0/ausente não
  gera `Infinity` no tamanho da forma.
- Auditoria: todo `data-action` de template tem handler;
  `innerHTML` restantes escapam o conteúdo.
- Compêndio 1.8.6 inalterado (só download na tag v3.76.6).
  Pacote `release-v3766/`. TODO: transação registrada
  anti-forja, ícone Shuang Gou, handlers legados (confirmar
  intenção), teste ao vivo.

## v3.76.5 — caça contínua a erros, ondas 6–9 (local, não publicado)

- **Iniciativa fórmula única**: manifesto declara
  `1d8 + @derivados.iniciativaBonus`, igual ao código
  (antes divergia: Agi + Prontidão crus).
- **Schema**: `armaId`/`equipamentoId` declarados no item
  (config lia, Foundry descartava ao salvar).
- **Docs sem contradição**: P6/flanqueio sem override manual
  (decisão Ricardo 2026-12-19); tabela de armas 46 entradas/
  pack 43.
- **CSS morto removido**: `.hud-aba`, `.ataques/.defesas`,
  `.condicao-icone`, `.hud-condicao-tile` (nenhum template
  usa; aba real é `.hud-fichario-aba`).
- **Performance**: `canvasReady` sincroniza sentidos só dos
  atores com token na cena (deduplicado); `updateCombat` uma
  varredura de combatentes.
- Compêndio 1.8.6 inalterado (só download na tag v3.76.5).
  Pacote `release-v3765/`. TODO: transação registrada
  anti-forja, ícone Shuang Gou, handlers legados/inalcançáveis
  (confirmar intenção), teste ao vivo.

## v3.76.4 — caça contínua a erros, ondas 3–5 (local, não publicado)

- **Acessibilidade**: pré-requisito anunciado ao leitor de tela
  (cumprido/não cumprido/conferir na mesa); nenhum `tabindex`
  sem papel (chips informativos `role="img"`, campo de leitura
  e chip Dureza sem parada muda); diálogos de poder/picker
  dentro do escopo `.shinobi-no-sho`; raiz do fichário sem
  `width` herdado das camadas compactas.
- **Kai/Kawarimi fluxo único**: `ator.usarKawarimi()` (1×/cena
  na flag de estado, condições, chakra) usado por HUD, item e
  `executarAcao`; item Kai delega `rollKai` (custo do genjutsu,
  em si sem custo) em vez de cobrar nível 1.
- **Card forjado**: autor conferido em todos os resolvers de
  chat (economia, uso, dispensa, clones, efeito, re-rolagens)
  e valores das flags em faixa sã (`_numeroFaixaChat`): Ryos
  ±10000, quantidade ±999, custo/delta de recurso, precisão
  −20..40, Dif finita 0..60, grau/dano limitados. Ressalva:
  forjador dono do próprio ator passa no autor; a faixa limita
  a cunhagem, transação registrada fica TODO.
- **Shuang Gou no compêndio** (GAS p. 67, `sns.arma.shuang-gou`,
  ícone provisório do Sai par): 469 entradas/28 packs,
  compêndio 1.8.6. Pacote `release-v3764/`.
- TODO: transação registrada anti-forja, ícone próprio da
  Shuang Gou, docs de regras defasadas, classes CSS mortas,
  handlers inalcançáveis, teste ao vivo no Foundry.

## v3.76.3 — caça contínua a erros, ondas 1–2 (local, não publicado)

- **ReferenceError**: placeholder `XXX` ao ativar Sharingan;
  linha espúria de clones nos desfazer de economia/dispensa
  (dispensa ganhou claim); `painthis` no scroll do HUD.
- **Segurança**: XSS em `postarComboElementos` escapado;
  botões Notar/Kai/Dispensar só no card do tipo certo.
- **Regra/conta**: prévia do HUD usa `danoBaseCorporal/
  Distancia` e `forma.danoBase` (mesma conta da execução);
  evolução por EXP mostra NC anterior → novo.
- **Performance**: `sentidos()` uma vez; expiração ancorada
  só no cliente dono; `updateActor` só sincroniza sentidos
  quando flags mudam.
- **Design/a11y**: foco da placa em forced-colors vencendo a
  cascata; typo `.recurso-valores`; compêndio sem vazar para
  outros sistemas; 9 botões de chat com foco/alvo mínimo.
- **Teste novo** `test-caca-erros.mjs` (29 asserts) e suíte
  única incluindo v3761/v3762/caça (73 arquivos).
- Compêndio 1.8.5 inalterado (só download na tag v3.76.3).
  Pacote `release-v3763/`. TODO: card forjado (autor/faixa
  nos resolvers), Kai/Kawarimi pelo item, Shuang Gou no
  compêndio, teste ao vivo no Foundry.

## v3.76.2 — revisão com as 8 skills (local, não publicado)

- **Segurança**: `totalOriginal`/`grauBase` das flags do chat
  coagidos a número (card forjado não injeta HTML); desfazer
  clones com claim persistido (sem farm de custo); botões de
  Notar/Kai genjutsu com gate dono/mestre no clique.
- **Performance**: índice por nome (Map) em `aptidaoPorNome` e
  `efeitoRestritoPorNome`, sem varrer catálogo a cada item.
- **Limpeza**: imports mortos removidos de `documents.mjs`.
- **Design/a11y**: alvo mínimo 28px na Principal, números
  tabulares, foco do fichário em forced-colors, transição
  respeitando `prefers-reduced-motion`.
- **Teste novo** `test-v3762-revisao.mjs` (0/15 antes → 15/15).
- Compêndio 1.8.5 inalterado (só download na tag v3.76.2).
  Pacote `release-v3762/`. TODO: teste ao vivo no Foundry
  (ficha abre, HUD, chat, dois clientes); próximo: S1
  (revalidar valores das flags) e lista de venenos GAS.

## v3.76.1 — ficha não abria (local, não publicado)

- **Bug**: parêntese faltando em `temFuumaShuriken`
  (`module/documents.mjs`) gerava SyntaxError e derrubava o
  carregamento do sistema inteiro — nenhuma ficha registrava,
  clicar no ator não abria nada. Corrigido.
- **Teste novo** `test-v3761-ficha.mjs`: sintaxe de todos os
  módulos, tipos de ficha ⊆ documentTypes e templates citados
  existem (35/36 antes → 36/36). A suíte antiga lia os arquivos
  como texto e não parseava `documents.mjs`.
- Compêndio 1.8.5 inalterado (só download na tag v3.76.1).
  Pacote `release-v3761/`.

## v3.76.0 — Ondas 1–67 (publicado)

- **Assistidos lote 57**: contas fechadas novas no motor (leitura) —
  plano Venefício GAS p. 73–76: pré Químico, reconhecer padrão/
  parcial −3/laboratório 2 dados, fabricar 10min/15 doses/Dif da
  categoria/adverso +4, antídoto parcial/1 rodada/fatigado,
  contágio ingestão 10min/inalação 4 turnos/toque 3 turnos/
  corrente sanguínea Grau 3+, resistência Vigor Dif base+½Ven/
  3 sucessos (não cat. 7), bomba só inalação, arma 1 dose/1min/
  1 mês, tabela cat. 0–6+Especial e mistura sem efeito/maior
  categoria vence. Dose/veneno específico segue item da mesa;
  executor segue como está; fechado segue 342/642; restritos
  sem modificador 3.
- **Mecânica/bug**: `_normArmaHud` removia qualquer parêntese
  ("Katana (falsa)" virava katana) — agora só sufixo legado
  (par)/(D)/medida.
- **Design/a11y/responsivo**: nome do chip de combate da ficha
  com largura fixa cortava texto longo — agora quebra. Abas
  intactas (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3760-onda67.mjs`. Pacote `release-v3760/`
  (downloads na tag v3.76.0).

## v3.75.0 — Onda 66 lote 56 (local, não publicado)

- **Assistidos lote 56**: contas fechadas novas no motor (leitura) —
  plano Poderes das Bijuus GAS p. 100–107: base não-Jinchuuriki
  pré Esp 4/Genialidade/Especiais Aoi 2 demais 1, Aoi Katon sem
  desvantagem Suiton/Domínio do Fogo Nv5 e Nekozume dano arma
  4→2/5→3/6→4 +½Esp, Sanbi Sangoshō Dif 9+2Nv/corais Abs 1
  dureza 2Nv/Nv6 impedido/Nv10 indefeso e Espelho custo mín. 3,
  Yonbi alcance 15+3Esp/tamanho 2Esp/+2 dano/Manto queimadura/
  indireto Dif−2/Vulcão 6×10m, Gobi Ebulição Dif 8+2nv/dano
  2nv/Aceleração +3 Agi Nv8/Força-Vapor +4–+8, Rokubi bolhas
  +1/+1/Tinta alvos 1/2 níveis/Sufocante/Flutuante 10+nivel.
  Executor segue como está; fechado segue 342/642; restritos
  sem modificador 3.
- **Mecânica/bug**: `armaTabelaDoItem` aceitava prefixo de slug
  ("sns.arma.katana-falsa" virava katana) — agora só sufixo
  legado (par)/(d)/medida.
- **Design/a11y/responsivo**: mini da lista de habilidades com
  `nowrap` cortava texto longo — agora quebra. Abas intactas
  (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3750-onda66.mjs`. Pacote `release-v3750/`
  (downloads na futura tag v3.75.0). Publicar só com a palavra
  expressa de Ricardo para a v3.75.0.

## v3.74.0 — Onda 65 lote 55 (local, não publicado)

- **Assistidos lote 55**: contas fechadas novas no motor (leitura) —
  plano Armas Especiais H2 Bastão de Yagura (Espelho D'água
  movimento se já possui, Reposicionar 1m/Vigor Dif 2+CC, Suiton
  sem selos +1/+1/+1) e Tesouros dos Seis Caminhos (proficiência
  1 compra, consumo 10% não acumulável, sem pré chakra zerado),
  Bashousen 5 elementos/sem selos/Potencializar, Koukinjou
  Kotodama Defesa 9/Absorção 5+2Vig 1×cena, Shichiseiken 1d8
  25%/Ocultismo Dif 23/dobra +2/−2 Defesa, Benihisago alcance
  5+Esp/Dif 9+Esp/concentração e Kohaku plot do Narrador
  (H2 p. 136–140) e plano Rashoumon Nv1–3 alcance 5+atr, parede
  ½atr, dureza atr/+2/+3 não acumula, custo ½atr, LM +2, até
  1/3/5 portões c/ dureza dividida (H2 p. 140–142). Executor
  segue como está; fechado segue 342/642; restritos sem
  modificador 3.
- **Mecânica/bug**: `armaTabelaPorNome` removia qualquer
  parêntese em qualquer posição ("Kunai (falsa)" virava Kunai)
  — agora só sufixo legado (par)/(D)/medida.
- **Design/a11y/responsivo**: mini da ficha principal com
  `nowrap`/altura fixa cortava texto longo — agora quebra.
  Abas intactas (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3740-onda65.mjs`. Pacote `release-v3740/`
  (downloads na futura tag v3.74.0). Publicar só com a palavra
  expressa de Ricardo para a v3.74.0.

## v3.73.0 — Onda 64 lote 54 (local, não publicado)

- **Assistidos lote 54**: contas fechadas novas no motor (leitura) —
  plano Tessenjutsu Mestre dos Leques (recebe Usar Arma Marcial/
  Especialista/Maestria sem pré, Amortecer Queda livre/1, Refletor/
  Voador Fuuton 4), Brisa de Navalha Lâmina de Vento 7 dano 3,
  lâminas Esp/2 baixo custo Esp/2 cima e Capacidade dos Ventos
  meta-aptidões parcial/Leque Afiado +4→+5/Maximizar sem
  Potencializar parcial (H2 p. 130–132) e plano Zetsu Seitai
  Anatomia Nv1–3 (imune sangramento, devorar teto 150%,
  transmitir Esp/2, transplante só PdM), Clone/Reserva 3 Vit+5,
  Elementos Irrestritos grátis 1 nos 5/Canhão nível Mokuton,
  Efeméróptero Nv5 50m/Esp e Chuva de Esporos Nv7 drena metade
  do nível/progressão 1-3-8-10/Nv10 (H2 p. 132–135). Executor
  segue como está; fechado segue 342/642; restritos sem
  modificador 3.
- **Mecânica/bug**: `ehArmaDupla` aceitava "(d)" em qualquer
  posição do nome legado — agora só como sufixo.
- **Design/a11y/responsivo**: estado social da ficha e rótulo de
  modificador do chat com `nowrap` cortavam texto longo — agora
  quebram. Abas intactas (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3730-onda64.mjs`. Pacote `release-v3730/`
  (downloads na futura tag v3.73.0). Publicar só com a palavra
  expressa de Ricardo para a v3.73.0.

## v3.72.0 — Onda 63 lote 53 (local, não publicado)

- **Assistidos lote 53**: contas fechadas novas no motor (leitura) —
  plano Shouton alcance 10+2Esp/+2 dureza/+1 Dif/vantagem
  Doton-Fuuton-Suiton + aptidões Barreira Regenerativa/
  Cristalização/Cristal Guiado/Congelamento (remissão H1 Yuki
  p. 18) e exclusivos Esfera Nv4/Prisão Nv6–9/Prisma Nv7/
  Aprimorar Nv8/Labirinto Nv10/clone Vit 1/5, custos não consta
  onde o livro silencia (H2 p. 123–127) e plano Souma no Jutsu
  parasita −2/Combate Conjunto ½For+½For/Anatomia Gêmea, Nv2
  Vida Partilhada grau+1 divide/Combo +2 Dif +3 dano, Nv3
  Ataque Oculto/Destruição Dif 9+VigorParasita 1×/cena e
  Regeneração Gêmea hibernação 2h (H2 p. 127–130). Executor
  segue como está; fechado segue 342/642; restritos sem
  modificador 3.
- **Mecânica/bug**: sufixo legado de escolha aceitava nome colado
  sem separador ("PeritoFurtividade" resolvia a perícia) — agora
  exige separador nos dois resolvedores de escolha.
- **Design/a11y/responsivo**: marca de aptidão e rótulo mini de
  perícia da ficha com `nowrap` cortavam texto longo — agora
  quebram. Abas intactas (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3720-onda63.mjs`. Pacote `release-v3720/`
  (downloads na futura tag v3.72.0). Publicar só com a palavra
  expressa de Ricardo para a v3.72.0.

## v3.71.0 — Onda 62 lote 52 (local, não publicado)

- **Assistidos lote 52**: contas fechadas novas no motor (leitura) —
  plano Rinbo: Hengoku pré Rinnegan/Gedou/Clone Verdadeiro/Esp 20/
  Ocultismo 20, perde Reanimação, sombra máx 2m (Nv2 até 4 a 5m),
  Desprevenidos/camuflagem total 50%, fuga reação auto/inerte
  3 turnos, criar 1×/cena, custo não consta (H2 p. 119–120) e
  plano Shakuton alcance 10+2Esp/+2 dano/fraqueza Suiton +
  Mumificar Vigor Dif padrão−2/Sangramento e Kajousatsu
  Nv3/6/9 esferas/concentração/defensiva (H2 p. 120–123).
  Executor segue como está; fechado segue 342/642; restritos sem
  modificador 3.
- **Mecânica/bug**: `grupoAcaoDeTexto` aceitava prefixo qualquer
  ("Padrãozinho" virava padrão) — agora palavra inteira com sufixo
  do catálogo ("Padrão (…)", "Parcial / …" preservados).
- **Design/a11y/responsivo**: summary de origem/contexto do poder
  no HUD com `nowrap`+ellipsis cortava texto longo — agora
  quebra. Abas intactas (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3710-onda62.mjs`. Pacote `release-v3710/`
  (downloads na futura tag v3.71.0). Publicar só com a palavra
  expressa de Ricardo para a v3.71.0.

## v3.70.0 — Onda 61 lote 51 (local, não publicado)

- **Assistidos lote 51**: contas fechadas novas no motor (leitura) —
  plano Nan no Kaizou compra até 2/Tensai sem clã, Extração
  Esp/4 turno (evoluída Esp/3)/extra metade do total 24h/Juinjutsu
  +20 e Manipulação contorcionista +1/−1, Vigor Dif 4+CC, chaves
  For 12 (H2 p. 113–115) e plano Ranton alcance 15+3Esp/+1 dano/
  gesto das duas mãos + exclusivos Feixe de Luz Nv5, Nuvem
  Tempestuosa Nv6/8/10, Circo de Laser Nv7/9, Estroboscópico
  (H2 p. 115–118). Executor segue como está; fechado segue
  342/642; restritos sem modificador 3.
- **Mecânica/bug**: `preRequisitoEfeitoAtendido` aceitava prefixo
  "maestria" qualquer ("Maestria Falsa" cumpria) — agora nome
  inteiro com sufixo do catálogo ("Maestria (Fuuton…)" preservado).
- **Design/a11y/responsivo**: subtítulo e nome da carta do
  fichário com `nowrap` de especificidade maior cortavam texto
  longo — agora quebram. Abas intactas (Nome +/Nome −), sem
  foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3700-onda61.mjs`. Pacote `release-v3700/`
  (downloads na futura tag v3.70.0). Publicar só com a palavra
  expressa de Ricardo para a v3.70.0.

## v3.69.0 — Onda 60 lote 50 (local, não publicado)

- **Assistidos lote 50**: contas fechadas novas no motor (leitura) —
  plano Youton alcance 15+3Esp/+1 dano/desvantagem Suiton +
  exclusivos Carga de Lava Nv2/7, Onda Queimante Nv3/6,
  Petrificação Nv6/9 (H2 p. 109–111) e plano Futton alcance
  10+2Esp/+2 dano/+1 Dif + exclusivos Sopro Concentrado Nv2/7,
  Neblina Ácida Nv6/8/10 (H2 p. 111–113). Executor segue como
  está; fechado segue 342/642; restritos sem modificador 3.
- **Mecânica/bug**: `checarPreRequisito` aptidaoCategoria aceitava
  substring ("Não Armas de Fogo") e alvo vazio — agora valor
  inteiro (prefixo "Especialista: X" preservado).
- **Design/a11y/responsivo**: nome de item e chip de info do HUD
  compacto com `nowrap` cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3690-onda60.mjs`. Pacote `release-v3690/`
  (downloads na futura tag v3.69.0). Publicar só com a palavra
  expressa de Ricardo para a v3.69.0.

## v3.68.0 — Onda 59 lote 49 (local, não publicado)

- **Assistidos lote 49**: contas fechadas novas no motor (leitura) —
  plano Ilusões Avançadas Dif 9+Arte/Fascinar multi-alvo −(1+alvos)/
  novos usos 5 chakra (H2 p. 105–106), plano Doki Int 0/controle por
  melodia/combate −1/tripla 2×nível (H2 p. 106–107) e plano Makyo
  verme 6m dano Kuchiyose+Arte/2 + Mei escolha Futton/Youton/
  corrosivo 2 fixo/Dupla Linhagem (H2 p. 107–109). Executor segue
  como está; fechado segue 342/642; restritos sem modificador 3.
- **Mecânica/bug**: `excecaoConfrontoPorNome` aceitava substring
  ("Não Aoi Katon"/"Não Névoa") — agora nome inicial (variantes do
  livro preservadas; id segue mandando onde existe).
- **Design/a11y/responsivo**: subtítulo e número de recurso do HUD
  com `nowrap` cortavam texto longo — agora quebram. Fichário
  intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3680-onda59.mjs`. Pacote `release-v3680/`
  (downloads na futura tag v3.68.0). Publicar só com a palavra
  expressa de Ricardo para a v3.68.0.

## v3.67.0 — Onda 58 lote 48 (local, não publicado)

- **Assistidos lote 48**: contas fechadas novas no motor (leitura) —
  plano Marionete Morta mantém poderes/aptidões sem sentidos/
  alterar corpo 1/cena (H2 p. 100), plano guia rápido sacar livre/
  conectar parcial 1 chakra/controle 10+2Esp/dano Mec/2+arma +
  exemplos médias (H2 p. 101–102) e plano lista 20 dispositivos
  (H2 p. 103) + Kuroi Kaminari crítico −2/+2 chakra e Mateki
  flauta dureza 20/ilusão 10+2Arte (H2 p. 104–105). Executor segue
  como está; fechado segue 342/642; restritos sem modificador 3.
- **Mecânica/bug**: `criarArmaValidar` aceitava substring
  ("Não Leque Gigante"/"Não Fuuma Shuriken") — agora nome inteiro
  (id segue mandando).
- **Design/a11y/responsivo**: custo e chip de atributo do HUD com
  `nowrap` cortavam texto longo — agora quebram. Fichário intacto
  (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3670-onda58.mjs`. Pacote `release-v3670/`
  (downloads na futura tag v3.67.0). Publicar só com a palavra
  expressa de Ricardo para a v3.67.0.

## v3.66.0 — Onda 57 lote 47 (local, não publicado)

- **Assistidos lote 47**: contas fechadas novas no motor (leitura) —
  plano Estrangular Dif 8+Mec/dano fixo Mec + Kurohigi Nv1–4
  controla 1-2-3-4/age 1-1-2-3/dispositivos +0/+1/+2/+3
  (H2 p. 96–97), plano Shirohigi 10 médias/3 aptidões grátis/
  2 grupos + Akahigi 100/40 chakra/raio 10+2×Esp/absorção 10×Mec
  (H2 p. 97–98) e plano Hitokugutsu parcial 2 slots/completa
  Cirurgia Dif 26/viva Vit 2×Mec/ejetar 2× cena (H2 p. 98–100).
  Executor segue como está; fechado segue 342/642; restritos sem
  modificador seguem 3.
- **Mecânica/bug**: `bonusAtirador` aceitava substring "arco"
  ("Barco"/"Não arco") — agora arco é palavra inicial (tabela segue).
- **Design/a11y/responsivo**: nome do HUD e summary de contexto do
  poder com `nowrap` cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3660-onda57.mjs`. Pacote `release-v3660/`
  (downloads na futura tag v3.66.0). Publicar só com a palavra
  expressa de Ricardo para a v3.66.0.

## v3.65.0 — Onda 56 lote 46 (local, não publicado)

- **Assistidos lote 46**: contas fechadas novas no motor (leitura) —
  plano dispositivos defesa/armazenamento Armadura/Armazém 3-6-9/
  Baú Dif 9+Mec/Dama dano Mec/Divisão/Escudo dureza Mec/Parede
  2+Mec chakra Mec/2 (H2 p. 92–95), plano dispositivos de ataque
  Bombas/Cabo/Cápsula/Chakra Cortante/Facas Dif 9+Mec/Jato/Kousen/
  Lança-chamas/Membro Elástico/Projéteis (H2 p. 93–95) e plano
  especiais Robusto +3 teto Mec+3/Maquinário 2 chakra por bônus/
  Armada dispensa slots (H2 p. 93–95). Executor segue como está;
  fechado segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: `danoExtraParaAtaque` aceitava substring de
  categoria ("Não fogo"/"Não natural"/"Não especial") — agora nome
  inteiro (nomes do livro seguem).
- **Design/a11y/responsivo**: dt da prévia do HUD e rótulo de
  modificador do chat com `nowrap` cortavam texto longo — agora
  quebram. Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3650-onda56.mjs`. Pacote `release-v3650/`
  (downloads na futura tag v3.65.0). Publicar só com a palavra
  expressa de Ricardo para a v3.65.0.

## v3.64.0 — Onda 55 lote 45 (local, não publicado)

- **Assistidos lote 45**: contas fechadas novas no motor (leitura) —
  plano Kugutsu controle sacar livre/selar Fuuinjutsu 3-5/conectar
  parcial 1 sustentada/alcances 10+2/Esp e 5+1/Esp (H2 p. 85–86),
  plano combate ações transferidas/perícias via Prestidigitação/
  CD/oportuno 1/alado metade/manobras exceto 5 (H2 p. 86–88),
  plano possessão capacidade adicional/objeto/corpo/aliado Dif.
  Int ≤ 4/inimigo CD −2 (H2 p. 88–89), plano linhas de chakra
  (H2 p. 89) e plano construção peso/absorção 5×Mec/reparo 4h/
  dano ceil(Mec/2)+arma/slots/custos 300-600-900 (H2 p. 89–92).
  Executor segue como está; fechado segue 342/642; restritos sem
  modificador seguem 3.
- **Mecânica/bug**: `preRequisitoEfeitoAtendido` aceitava prefixo
  de perícia ("M 10") e substring de escolha ("Não Leque Gigante"/
  "Não Medicina") — agora nome inteiro (catálogo grava exato).
- **Design/a11y/responsivo**: rótulo Nível usado e número de
  recurso do HUD compacto com `nowrap` cortavam texto longo —
  agora quebram. Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3640-onda55.mjs`. Pacote `release-v3640/`
  (downloads na futura tag v3.64.0). Publicar só com a palavra
  expressa de Ricardo para a v3.64.0.

## v3.63.0 — Onda 54 lote 44 (local, não publicado)

- **Assistidos lote 44**: contas fechadas novas no motor (leitura) —
  plano Doninha até Médio/Fuuton/foices e plano Kirikiri Mai NC 12+
  Médio/mesmo limite/3 bônus Potencializar + 0,5 grau/1× por cena
  (H2 p. 80–82), plano Marisco unitário/Hozuki só comum e plano
  Magen Kijou NC 10+/Névoa Nv 5/Miragem livre/Kai não desfaz
  (H2 p. 82–83), plano Salamandra unitária até Enorme/veneno
  1 comp. por categoria acima de Médio NC 12+/Cat. VII NC 20,
  plano Dokugiri cone 1m/Inteligência/5 e plano Engolimento
  Escapar Dif 9+Força/dano fixo Venefício (H2 p. 82–85), plano
  Tartaruga casco dureza 1/2/3 NC 12/16 não acumulável c/ Pele de
  Pedra (H2 p. 85). Executor segue como está; fechado segue
  342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: `preRequisitoGuerreiro` aceitava substring da
  categoria digitada ("Não leve" baixava p/ 8, GAS p. 27) — agora
  categoria é nome inteiro (singular/plural).
- **Design/a11y/responsivo**: nome do recurso e subtítulo do
  cabeçalho da ficha com `nowrap` cortavam texto longo — agora
  quebram. Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3630-onda54.mjs`. Pacote `release-v3630/`
  (downloads na futura tag v3.63.0). Publicar só com a palavra
  expressa de Ricardo para a v3.63.0.

## v3.62.0 — Onda 53 lote 43 (local, não publicado)

- **Assistidos lote 43**: contas fechadas novas no motor (leitura) —
  plano Kibaku Nendo Arte 4/chave Arte/longo 15+3/Arte/tamanho
  2m/Arte/+2 dano/fraqueza Raiton/Bombas nível usado 30 por comp./
  efeitos permitidos/Doton grátis 1 e plano Montaria absorção
  8/Arte/deslocamento 10+½Arte+tam./viagem metade permanente/Nv 5
  Enorme Voo=Arte (H2 p. 76–78), plano Mina Explosiva argila nível
  usado/ativação 2m/Nv 6 múltiplas 15m 1 remota por rodada e plano
  Boca de Moldagem 2×Arte+4+4/1 comp. 10 usos (H2 p. 78–80), plano
  Nendo Bunshin 1 chakra/clone/material exceto Algemar e plano
  Volátil nível+3/Inflamável 8 contínuo/faísca CD/técnica metade
  (H2 p. 80). Executor segue como está; fechado segue 342/642;
  restritos sem modificador seguem 3.
- **Mecânica/bug**: `ehArmaduraPesada` aceitava substring da
  categoria digitada ("Não pesada" virava pesada e anulava o
  Velocista, LB p. 58–60, 135–136) — agora categoria manual é nome
  inteiro ("Pesada"/"Armadura Pesada"), id segue mandando.
- **Design/a11y/responsivo**: contagem da busca e máximo do recurso
  da ficha com `nowrap` cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3620-onda53.mjs`. Pacote `release-v3620/`
  (downloads na futura tag v3.62.0). Publicar só com a palavra
  expressa de Ricardo para a v3.62.0.

## v3.61.0 — Onda 52 lote 42 (local, não publicado)

- **Assistidos lote 42**: contas fechadas novas no motor (leitura) —
  plano Kakuran Taijutsu For/Des 12/Acrobacia 12/Ponto Cego/finta
  livre/anula Visão Acelerada (Nv 2 Maior+Akurobatto) e plano
  Espadas Super-Vibrantes +0..+6/10m/crít 15/7 itens 2 comp./20-100
  Ryos/Raiton ignora 2 dureza e plano Akurobatto padrão/custo 0/
  até 7/3+ sem bônus exceto Dano Extra (H2 p. 69–71), plano Jinton
  Esp 12/opções Maximizar-Elemento Natural ou Fissão-Apagar/grátis
  1 nos três e plano Elemento Natural Terra Doton 1/+1 dano e plano
  Apagar Presença Dif 9+Esp/50m por Rastrear (H2 p. 71–72), plano
  Fissão movimento/12 Vit/metade/−2 Vig-For-Atletismo (H2 p. 72–73),
  plano Redução de Peso 5/alvo/Voo Espírito/+10m/Nv 8 objetos 8 e
  plano Adição de Peso custo não consta null/dureza 2→3/Sobrepeso
  −3m −1 (H2 p. 73–74), plano Golem Grande dobro dureza/−3/dano
  comum−2/custo não consta null e plano Genkai Hakuri 5+1/Esp/
  esfera 0,5/Esp/dano nível+Esp/custo nível usado/Nv 10 meta
  (H2 p. 74–76). Executor segue como está; fechado segue 342/642;
  restritos sem modificador seguem 3.
- **Mecânica/bug**: `penalidadeUsarArma` aceitava substring qualquer
  da categoria digitada ("Kat" cobria Katana, LB p. 263) — agora
  id/nome inteiro manda, prefixo "Usar Arma: X" segue valendo,
  Espadas/Daisho preservados.
- **Design/a11y/responsivo**: chip de combate e estado social da
  ficha com `nowrap` cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3610-onda52.mjs`. Pacote `release-v3610/`
  (downloads na futura tag v3.61.0). Publicar só com a palavra
  expressa de Ricardo para a v3.61.0.

## v3.60.0 — Onda 51 lote 41 (local, não publicado)

- **Assistidos lote 41**: contas fechadas novas no motor (leitura) —
  plano Jiton II substitui Jiton H1/escolha Sakin-Satetsu/
  Genialidade 5 aptidões 1 Especial e plano Peso do Ouro Sakin 5/
  +1 Dif/limiares 3-6-9/identificar 18-20/livrar padrão ou
  movimento + Escapar 18 (H2 p. 63–64), plano Aplicar Pó 1/grau
  (sem chakra 1/2)/Prisão 4/dedicado 3 comp.+custo 3/barreira 1-2/
  armadura 4−grau e plano Marca de Ferro Satetsu 5/+1 dano/marca
  grau 3+ (Espírito 16 grau 2+)/finta livre Prestidigitação
  (H2 p. 63–64), plano Sakin alcance 10m + 2m/Espírito/dureza +2/
  vantagem Katon-Sabaku e plano Areia Selada Int 6/selar 1 rodada
  (1ª vez 1 hora)/liberar livre/custo não consta null (H2 p. 65–66),
  plano Armadura de Pó padrão/custo 3/dureza 2→4 máx./−10m
  deslocamento/Esquiva −3 e plano Ouro Reluzente completa/1 Bomba
  Luminosa/ofuscado 3 turnos (Nv 10 cego 1º)/custo não consta null
  (H2 p. 66–67), plano Satetsu dano +1/vantagem Katon e plano Manto
  1 chakra/turno/dureza 1 sem quebrar/3 compartimentos
  (H2 p. 67–68), plano Membros de Ferro 1 chakra + 1 comp./membro/
  Grande dano 3 (Nv 8 Enorme 4, Nv 10 dano 6)/Nv 6 asas e plano
  Areia Venenosa Venefício 12/2 doses + 2 min/compartimento/1 mês
  (H2 p. 68–69). Executor segue como está; fechado segue 342/642;
  restritos sem modificador seguem 3.
- **Mecânica/bug**: categoria-texto digitada vencia armaId em
  `categoriaEfetivaArma` (kunai "Pesada" perdia Arremesso, LB
  p. 137–139) — agora o helper em config segue o id conhecido,
  categoria/nome só legado/manual sem id.
- **Design/a11y/responsivo**: caixa Equipada e interruptor de
  imagem da ficha com `nowrap` cortavam texto longo — agora
  quebram. Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3600-onda51.mjs`. Pacote `release-v3600/`
  (downloads na futura tag v3.60.0). Publicar só com a palavra
  expressa de Ricardo para a v3.60.0.

## v3.59.0 — Onda 50 lote 40 (local, não publicado)

- **Assistidos lote 40**: contas fechadas novas no motor (leitura) —
  plano Jiongu Ocultismo/Medicina 10 (alternativo 3 só com
  permissão do mestre)/espaços 1-2-4-6-8 até 5 e plano Extração
  janela 10 rodadas/Dif 9 + rodadas + falhas/crítico 15–16/
  Medicina 10+ automático (H2 p. 53–56), plano Perda crítico 1/
  Vit 0 = grau ou 2/volta a 1 Vit e planos Corpo de Fios e Chakra
  Expandido Jiongu +10%/coração teto 40% (H2 p. 56–58), plano
  Membros Esticáveis parcial/custo 2/10m + 1m/Ocultismo/metade e
  plano Costura parcial+3/cena+10 (H2 p. 58–59), plano Tentáculo
  custo ½ Ocultismo p/ cima/+3 esmagamento/dureza 2 + Ocultismo/
  apertar dano fixo = Força e plano Hasukonsutoraku 1 chakra +
  ≥1 coração/Vit ⅕/chakra ÷ (criaturas+1) (H2 p. 60–62).
  Executor segue como está; fechado segue 342/642; restritos sem
  modificador seguem 3.
- **Mecânica/bug**: categoria-texto "pesada" vencia id de armadura
  leve no Velocista (LB p. 58–60, 135–136) — agora
  `ehArmaduraPesada` segue o id (Samurai H1 p. 78, a Vapor
  H1 p. 42–43), categoria/nome só legado/manual sem id conhecido.
- **Design/a11y/responsivo**: chip de info do painel e custo do
  HUD com `nowrap` cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3590-onda50.mjs`. Pacote `release-v3590/`
  (downloads na futura tag v3.59.0). Publicar só com a palavra
  expressa de Ricardo para a v3.59.0.

## v3.58.0 — Onda 49 lote 39 (local, não publicado)

- **Assistidos lote 39**: contas fechadas novas no motor (leitura) —
  plano Sensibilidade Auditiva Percepção 4/Rastrear 8/12 e plano
  Tubos de Ar alcance 10m + 2m/Espírito/+2 dano/duplo metade p/
  cima/entupido grau 4, plano Kyoumei Supika +2/crít 15/dureza
  25/margem ≤2 e plano Reverberação área diâm. máx. 6m (H2
  p. 48–50), plano Ototon Curto 5m + 1m/Espírito/Dif +1/Tom
  Dominante e plano Sons de Guizo 25%/50%/fintado→desprevenido/
  6 projéteis Dif 13 (H2 p. 50–51), plano Explosão Sonora custo/
  dano 4→nível/grau mín. 2/3× surdo permanente e planos Badalar
  do Sino impedido→paralisado 2 turnos, Osekkai 10m/concentração
  (custos não constam, null) e Onsei Sousa Dif 9 + Ototon + ½
  Arte/pergaminho 18s (H2 p. 51–53). Executor segue como está;
  fechado segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: Bloqueio Ambidestro (LB p. 58–60) tratava
  qualquer arma renomeada "(d)" como dupla mesmo com armaId de
  arma simples — agora `ehArmaDupla` segue o id/danoTexto da
  tabela, "(d)" só legado/manual sem id.
- **Design/a11y/responsivo**: chip de atributo e nome de item do
  painel do HUD com `nowrap`+ellipsis cortavam texto longo —
  agora quebram. Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3580-onda49.mjs`. Pacote `release-v3580/`
  (downloads na futura tag v3.58.0). Publicar só com a palavra
  expressa de Ricardo para a v3.58.0.

## v3.57.0 — Onda 48 lote 38 (local, não publicado)

- **Assistidos lote 38**: contas fechadas novas no motor (leitura) —
  plano Usar Armas de Jashin lança +1/dureza 20/Sucção grau 3 e
  foice +2/6m/dureza 30/Puxar movimento (H2 p. 43–44), plano Ritual
  de Conexão sangue 13/12/grau 3 e plano Imortalidade Vit −20/−21/
  cura 1 dia Iryou 8, plano Combatente Sádico 1 de 2/2ª Ocultismo
  16 (H2 p. 44–45), plano Conexão alcance 10m + 2m/Ocultismo/
  círculo 1m/boneco absorção Mecanismos×3 (H2 p. 45–47), planos
  Pontos Vitais grau mín. 2, Bastião Insano −2 e Avanço Ofensivo
  +1/+0,5 (H2 p. 47–48). Jashinista Experiente segue sem mecânica
  no livro (não inventada). Executor segue como está; fechado segue
  342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: Criar Arma (LB p. 95–96) resolvia excluídas,
  Fuuma/kousen e dano só pelo nome digitado e o item criado nascia
  sem id — agora o armaId manda e o item nasce com armaId/snsId,
  nome só legado/digitado sem id.
- **Design/a11y/responsivo**: nome do personagem e recurso do HUD
  com `nowrap`+ellipsis cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3570-onda48.mjs`. Pacote `release-v3570/`
  (downloads na futura tag v3.57.0). Publicar só com a palavra
  expressa de Ricardo para a v3.57.0.

## v3.56.0 — Onda 47 lote 37 (local, não publicado)

- **Assistidos lote 37**: contas fechadas novas no motor (leitura) —
  plano Infligir Medo Dif −2/−3/−4 por alvos/Assustado→
  Amedrontado/Aterrorizado e plano Braços de Serpente alcance 6m/
  dano 3/sem selos (H2 p. 39–40), plano Possessão da Serpente
  Branca +1 compartimento/sem penalidade 4/Kawarimi parcial e
  plano Yamata Enorme/Imenso/Dureza 1/2/custo 5/7 (H2 p. 41–42),
  plano Sōjasōsai custo 10/CC vs Defesa/2 rodadas (H2 p. 42).
  Executor segue como está; fechado segue 342/642; restritos sem
  modificador seguem 3.
- **Mecânica/bug**: Usar Arma −3, crítico, pré-requisitos e alcance
  da arma no fluxo de ataque (LB p. 128–139, 263) resolviam só
  pelo nome exibido — katana renomeada perdia o −3 e kunai chamada
  "Katana" ganhava; agora o armaId (HUD/documents) manda, nome só
  legado/manual sem id.
- **Design/a11y/responsivo**: abas da ficha com `nowrap`+ellipsis
  cortavam nome longo — agora quebram. Fichário intacto
  (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3560-onda47.mjs`. Pacote `release-v3560/`
  (downloads na futura tag v3.56.0). Publicar só com a palavra
  expressa de Ricardo para a v3.56.0.

## v3.55.0 — Onda 46 lote 36 (local, não publicado)

- **Assistidos lote 36**: contas fechadas novas no motor (leitura) —
  plano Seis Braços 4 extras/3 por lado/combate 2/Kinobori 0 e
  plano Ouro Pegajoso Criar Arma Nv 2 grátis/+1 dano/+2 Dureza
  (H2 p. 33–34), plano Olho de Aranha parcial 1 chakra/Perito
  visual 1 por teste/Grau mínimo 2 (H2 p. 34), plano Kumo Soukei
  círculo 30m + 3m/Espírito e plano Kumo Sausei custo 0/permanente
  (H2 p. 37–38), plano Kyodaigumo Chuva 4 grupos de 10/1 Vit/
  dano NC −3/flanqueado (H2 p. 36–37). Uso segue assistido/mesa;
  fechado segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: manobras sem penalidade da arma (LB p. 131–133)
  resolviam só pelo nome exibido — chicote renomeado perdia
  Desarmar/Derrubar e katana chamada "Chicote" ganhava; agora o
  armaId/snsId manda, nome só legado/manual sem id.
- **Design/a11y/responsivo**: sub-abas genéricas e subtítulo do
  HUD com `nowrap`+ellipsis cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3550-onda46.mjs`. Pacote `release-v3550/`
  (downloads na futura tag v3.55.0). Publicar só com a palavra
  expressa de Ricardo para a v3.55.0.

## v3.54.0 — Onda 45 lote 35 (local, não publicado)

- **Assistidos lote 35**: contas fechadas novas no motor (leitura) —
  plano Resistência Insaciável dureza 1/2/3 por Vigor e plano
  Ingestão de Chakra drena 1/4 Espírito (cima)/teto 1/2/24h/
  2 chakra = 1 Vit (H2 p. 30–31), plano Rakanken Punho de Ferro
  grátis/custo 1/2 Força/+4 por 3 turnos/Grande 250kg–2t e plano
  Terra Insaciável Barreira Nv 6 grátis/drena 1/4/Prisão
  Indestrutível (H2 p. 31–32), plano Cortina de Poeira custo 1/2
  Tremor/turnos = nível e plano Golem de Terra Insaciável drena
  1/4 disperso/Nv 10 Enorme (H2 p. 32). Uso segue assistido/mesa;
  fechado segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: macro da hotbar deduplicava por nome+comando —
  renomear a macro duplicava; agora o comando (ids do payload)
  manda, nome é só exibição.
- **Design/a11y/responsivo**: subtítulo do cabeçalho
  (clã·patente·vila) e nome do recurso da ficha com
  `nowrap`+ellipsis cortavam texto longo — agora quebram.
  Fichário intacto (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3540-onda45.mjs`. Pacote `release-v3540/`
  (downloads na futura tag v3.54.0). Publicar só com a palavra
  expressa de Ricardo para a v3.54.0.

## v3.53.0 — Onda 44 lote 34 (local, não publicado)

- **Assistidos lote 34**: contas fechadas novas no motor (leitura) —
  plano Arte de Combate Arte 2/gratuitas/dobro de Ryos (H2 p. 24),
  plano Desenhos Rastreadores 1 até Arte/20m/5 turnos/custo 2
  (Nv 7: 50m/custo 7) e plano Névoa de Tinta completa/custo 5/
  Furtividade livre (H2 p. 25–26), plano Selamento de Tinta
  Dif 21/custo 2× nível (Nv 10 movimento), plano Pergaminho da
  Super Besta 1×/cena/1–2 desenhos Vit 1/custo 2× nível
  (H2 p. 26–28) e plano Sumi Bushin 1 chakra/clone, 1 clone sem
  penalidade (H2 p. 29). Uso segue assistido/mesa; fechado segue
  342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: cabeçalho do clã mostrava o texto salvo antes
  do claId — texto velho divergente selecionava o clã errado
  enquanto a mecânica usava o claId; agora o id manda também ali
  (texto só legado sem id).
- **Design/a11y/responsivo**: sub-abas de modos/equipamentos e
  divisões de ação do HUD com `nowrap`+ellipsis+altura fixa
  cortavam nome longo — agora quebram. Fichário intacto
  (Nome +/Nome −), sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3530-onda44.mjs`. Pacote `release-v3530/`
  (downloads na futura tag v3.53.0). Publicar só com a palavra
  expressa de Ricardo para a v3.53.0.

## v3.52.0 — Onda 43 lote 33 (local, não publicado)

- **Assistidos lote 33**: contas fechadas novas no motor (leitura) —
  plano Demolição ignora 2 de dureza (Bakuton 7: 3; Nv 2 corpo)
  e plano Jiraiken esfera/dano/custo/área/sem custo (H2 p. 19–20),
  plano Bakushou uso custo/ações/redirecionar (H2 p. 20–21),
  plano Arsenal Completo 1–2 compartimentos/1 chakra/Destreza 12
  +1, plano Mestre de Manobras 2/compra até 3 e plano Acuidade
  Perfeita Destreza no dano (H2 p. 22–23). Uso segue
  assistido/mesa; fechado segue 342/642; restritos sem
  modificador seguem 3.
- **Mecânica/bug**: Armadura de Batalha Samurai identificada só
  pelo snsId (renomeada) não contava pesada no deslocamento
  (Velocista) — agora o snsId manda como nos demais leitores.
- **Design/a11y/responsivo**: chip-info do HUD com
  `nowrap`+ellipsis cortava texto longo — agora quebra.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3520-onda43.mjs`. Pacote `release-v3520/`
  (downloads na futura tag v3.52.0). Publicar só com a palavra
  expressa de Ricardo para a v3.52.0.

## v3.51.0 — Onda 42 lote 32 (local, não publicado)

- **Assistidos lote 32**: contas fechadas novas no motor (leitura) —
  plano Kujaku Myoho alcance 10+2/Espírito, tamanho 2m/Espírito,
  +1 dano, 10 Pontos de Saúde/1 PS por efeito, zerar perde 1 Vigor
  (H2 p. 15–16), plano Voo +10m/custo 4 (H2 p. 16), plano Cura
  nível+1/2 Medicina (cima)/2 PS (H2 p. 16–17), plano Saimin Dif
  8+nível+1/2 Inteligência (H2 p. 17), plano Sacrifício +1 dano
  (+2 Nv 8)/+1 Dif por 1 PS (H2 p. 17) e plano Gen'ei volta após
  2 turnos, −10 chakra/turno (H2 p. 17–18); Regeneração de Vigor
  (H2 p. 13–14) já tinha conta desde a Onda 20. Uso segue
  assistido/mesa; fechado segue 342/642; restritos sem
  modificador seguem 3.
- **Mecânica/bug**: Kit de Ferramentas e Fuuma Shuriken ainda
  resolviam pelo nome mesmo com id de outra origem — nome trocado
  aplicava o errado; agora id manda (`semIdEquipamento`), nome
  legado/manual sem id.
- **Design/a11y/responsivo**: botão de manobra especial no HUD
  com `nowrap`+ellipsis cortava nome longo — agora quebra.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3510-onda42.mjs`. Pacote `release-v3510/`
  (downloads na futura tag v3.51.0). Publicar só com a palavra
  expressa de Ricardo para a v3.51.0.

## v3.50.0 — Onda 41 lote 31 (local, não publicado)

- **Assistidos lote 31**: contas fechadas novas no motor (leitura) —
  plano Selos Especiais 1 mão/sem −3 (H1 p. 18), plano Congelamento
  Dif Padrão −2/impedido (H1 p. 19), plano Hyouton alcance
  10+2/Espírito, dureza +2, Dif +1, derrete 1h/nível (H1
  p. 19–20), plano Espelhos Demoníacos 21, absorção 8/nível,
  dureza/custo Nv 8 (H1 p. 20–21), plano Zekka paralisia 1 min/
  remoção Dif 30 (H2 p. 9), plano Jigō Jubaku Dif 9+2×nível
  −1/turno (H2 p. 10) e plano Ura Shisō esfera 15+3/Espírito,
  Dif 8+2×nível (H2 p. 10–11). Uso segue assistido/mesa; fechado
  segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: Machado Grande, Bastão Adamantino, Samehada,
  Armadura a Vapor, Soprador de Bolhas, Armadura Samurai, item
  Samurai, jutsus básicos e Kuchiyose ainda resolviam pelo nome
  mesmo com id de outra origem — renomeado perdia, nome trocado
  aplicava o errado; agora id manda (`armaTabelaDoItem`,
  `semIdEquipamento`, `idHijutsuItem`, `idBasicoItem`), nome
  legado/manual sem id.
- **Design/a11y/responsivo**: nome do modo no HUD com
  `nowrap`+ellipsis cortava nome longo — agora quebra. Fichário
  intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3500-onda41.mjs`. Pacote `release-v3500/`
  (downloads na futura tag v3.50.0). Publicar só com a palavra
  expressa de Ricardo para a v3.50.0.

## v3.49.0 — Onda 40 lote 30 (local, não publicado)

- **Assistidos lote 30**: contas fechadas novas no motor (leitura) —
  plano Predador Aquático dureza 1/2/3 e deslocamento na água
  dobrado (H1 p. 8), plano Prisão do Tubarão absorção 6/nível,
  área 2×, Dif Padrão/−2 (H1 p. 9), plano Cardume até 8 tubarões,
  1 teste de CC maior precisão sem dano (H1 p. 9–10), plano Suika
  PS 3× Vigor, Hidratar 5+2× Vigor, Katon metade/Raiton dobro,
  1 PS = 1 chakra Suiton/+2 pago só com PS (H1 p. 10–12), plano
  Braço/Monstro de Água Espírito no lugar da Força (+3/Enorme no
  Monstro, H1 p. 12–13), plano Afogar absorção 1/dano fixo = dano
  base comum (H1 p. 12–13) e plano Clone de Óleo Vit 3× Espírito,
  explosão +2, machado +5 (H1 p. 13–14). Uso segue assistido/mesa;
  fechado segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: clã no actor só pelo texto (claId ignorado em
  Akimichi/Uzumaki/Kaguya/Hoshigaki), Baika Ninpou só pelo nome e
  recursos especiais (PS/PK/Senjutsu/Kujaku/Jiongu/Sensor) só pelo
  nome — renomeado perdia, nome trocado aplicava o errado; agora
  id manda (`claIdDoAtor`, `efeitoRestritoId`, `temTalentoId`/
  `idHijutsuItem`), nome legado/manual sem id.
- **Design/a11y/responsivo**: summary de contexto/origem do poder
  no HUD com `nowrap`+ellipsis cortava nome longo — agora quebra.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3490-onda40.mjs`. Pacote `release-v3490/`
  (downloads na futura tag v3.49.0). Publicar só com a palavra
  expressa de Ricardo para a v3.49.0.

## v3.48.0 — Onda 39 lote 29 (local, não publicado)

- **Assistidos lote 29**: contas fechadas novas no motor (leitura) —
  plano Hell Stab = Lâmina de Raios Nv 5/7/9 com Força (H1
  p. 63–64; LB p. 109), plano Yanagi pré-req. Acrobacia 6/Ataque
  Giratório/Destreza em arma de osso leve (H1 p. 16) e plano
  Artesão de Ossos custo por categoria, dureza +2/dano +1, Teshi
  Sendan 20m/Destreza (H1 p. 14–15). Elbow/Straight já tinham
  plano (Onda 27) — reusado. Uso segue assistido/mesa; fechado
  segue 342/642; restritos sem modificador seguem 3.
- **Mecânica/bug**: Yamata/Rinnegan no actor e item Desarmado no
  HUD só pelo nome (renomeado perdia, nome trocado aplicava o
  errado); agora id manda (`idAptidaoItem`/`efeitoRestritoId`,
  `idHijutsuItem`, `ehItemAtaqueDesarmado`), nome legado sem id.
- **Design/a11y/responsivo**: `.hud-nome` seguia `nowrap` da regra
  antiga, anulando a quebra da Onda 37 — corrigido. Fichário
  intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3480-onda39.mjs`. Pacote `release-v3480/`
  (downloads na futura tag v3.48.0). Publicar só com a palavra
  expressa de Ricardo para a v3.48.0.

## v3.47.0 — Onda 38 lote 28 (local, não publicado)

- **Assistidos lote 28**: contas fechadas novas no motor (leitura) —
  plano Lariat dano comum +1, continuar ≥5m, evolução Nv 8 +1/5m
  máx. +3 separado (H1 p. 63), plano Linger Bomb Força integral sem
  bônus (H1 p. 64), plano Guillotine Drop/Reverse Chop dano comum,
  atordoado/caído 1 turno, grau mínimo 3 no Reverse (H1 p. 64),
  plano Karamatsu custo 1/4 Vigor, dureza/dano = Vigor (H1
  p. 15–16), plano Tsubaki 3 ataques, defesa −1/−2 (H1 p. 16) e
  plano Tessenka Tsuru +4/4m, Hana +6/2m (H1 p. 17). Uso segue
  assistido/mesa; fechado segue 342/642; restritos sem modificador
  seguem 3 (sem número fechado).
- **Mecânica/bug**: `ehKatana`/`ehEspadaLeveMediana` só pelo nome
  (renomeada perdia Iaido/Espadachim, nome trocado aplicava a
  errada) e origem de restrita nas fichas casava pelo nome antes
  do id; agora armaId/snsId e `origemRestritaDoItem` (id primeiro),
  nome legado/manual mantido sem id.
- **Design/a11y/responsivo**: chips de combate da ficha quebram
  sem cortar no estreito. Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3470-onda38.mjs`. Pacote `release-v3470/`
  (downloads na futura tag v3.47.0). Publicar só com a palavra
  expressa de Ricardo para a v3.47.0.

## v3.46.0 — Onda 37 lote 27 (local, não publicado)

- **Assistidos lote 27**: contas fechadas novas no motor (leitura) —
  plano Armadura de Raios dureza = nível, desloc. +5m/nível, dano
  +1/+2, custo Nv2 6/Nv3 8 (Nv1 não consta: null) (H1 p. 64–65),
  plano Bakushou dureza = nível + 1/2 Espírito (H2 p. 20–21), plano
  Enmaku círculo 30+3/Espírito, altura 1/Espírito, duração/custo =
  nível (H2 p. 20), plano Sawarabi dureza 2/Vigor, dano 1/Vigor,
  Dif 9+Vigor (H1 p. 17) e plano Armadura Óssea dureza 1 (Vigor
  10: 2; 14: 3) (H1 p. 15). Uso segue assistido/mesa; fechado segue
  342/642; restritos sem modificador seguem 3 (sem número fechado).
- **Mecânica/bug**: resíduos da classe Ondas 32–36 ainda resolviam
  só pelo nome — jinchuuriki e armadura pesada no actor, equipamento
  especial na ficha de item (`equipamentoEspecialDoItem`),
  `nivelHijutsu`/`temManobra`/exceção de confronto nos documents e
  `_idTalentoItem` no motor; agora o id manda, nome legado/manual
  mantido sem id.
- **Design/a11y/responsivo**: nome do personagem no HUD quebra sem
  cortar no estreito. Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3460-onda37.mjs`. Pacote `release-v3460/`
  (downloads na futura tag v3.46.0). Publicar só com a palavra
  expressa de Ricardo para a v3.46.0.

## v3.45.0 — Onda 36 lote 26 (local, não publicado)

- **Assistidos lote 26**: contas fechadas novas no motor (leitura) —
  plano Nintaijutsu dano/Dif = nível usado + 1/2 Força (cima; Dif
  soma 7), avanço rápido mínimo 10m (H1 p. 61–62) e plano Ebulição
  custo = nível usado (mín. 2; Ebulição 2 mín. 4), Dif 8+2x nível
  (+1), dano base 2x nível (+2), reusando config (GAS p. 103–105).
  Uso segue assistido/mesa; fechado segue 342/642.
- **Restritos lote 26**: Maximizar (Tensai e Senju), Nintaijutsu,
  Força Bruta, Usar Arma: Arsenal, Kumo Sausei, Futton Sufocante,
  Mushi Kame, Mushidama, Transmissor, Aikagi, Daijurin, Mokujin,
  Soushinki, Kagura Shingan, Lâmina da Lua, Vulcão, Ebulição,
  Aceleração-Vapor, Força-Vapor, Sopro Ácido, Bolha Sufocante e
  Bolha Flutuante — número fechado, breakdown leitura, nenhum total
  muda, sem seletor novo. Restritos sem modificador (medido):
  26 → 3 (só Desarme Agressivo = remissão, Instinto de Batalha =
  não consta, Jashinista Experiente = sem mecânica no livro).
- **Mecânica/bug**: poder Bijuu ainda resolvia só pelo nome em
  `poderesBijuu()` e no elemento do roll (resíduo da classe das
  Ondas 32–35); agora `poderBijuuDoItem` (hijutsuId manda, nome
  legado/manual mantido sem id).
- **Design/a11y/responsivo**: título da carta do fichário quebra
  sem cortar no estreito. Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3450-onda36.mjs`. Pacote `release-v3450/`
  (downloads na futura tag v3.45.0). Publicar só com a palavra
  expressa de Ricardo para a v3.45.0.

## v3.44.0 — Onda 35 lote 25 (local, não publicado)

- **Assistidos lote 25**: contas fechadas novas no motor (leitura) —
  plano Senninka Nv 1 1 chakra/nível liberado + 1/bônus, 25%/nível,
  bônus máx. 1/nível até 4, parcial até metade/movimento acima
  (H1 p. 79–81) e plano Espelho d'Água custo = técnica anulada,
  mín. 3 (GAS p. 101–102). Uso segue assistido/mesa; fechado
  segue 342/642.
- **Restritos lote 25**: Senninka Nv 1, Usar Armas de Jashin,
  Combatente Sádico, Baika Ninpou, Shikakyu, Senpou Shin Susenju,
  Mímica Sharingan, Jigō Jubaku, Sangoshō, Espelho d'Água, Manto
  de Lava e Bolha de Tinta — número fechado, breakdown leitura,
  nenhum total muda, sem seletor novo. Restritos sem modificador
  (medido): 38 → 26. Descritores Bijuu agora ligam os
  modificadores ao breakdown (antes nunca apareciam).
- **Mecânica/bug**: arma de fogo/ferramenta/dispositivo Kugutsu
  ainda caíam p/ o nome mesmo com id de outra origem (resíduo da
  classe das Ondas 32–34); agora `armaFogoDoItem`/
  `ferramentaDoItem`/`dispositivoKugutsuDoItem` (id manda, nome
  legado/manual mantido sem id).
- **Design/a11y/responsivo**: chip de recurso extra da carta
  Personagem quebra sem cortar no estreito. Fichário intacto, sem
  foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3440-onda35.mjs`. Pacote `release-v3440/`
  (downloads na futura tag v3.44.0). Publicar só com a palavra
  expressa de Ricardo para a v3.44.0.

## v3.43.0 — Onda 34 lote 24 (local, não publicado)

- **Assistidos lote 24**: contas fechadas novas no motor (leitura) —
  plano Chibaku Tensei 10 chakra, 75m/100m, Dif 11+CD, absorção
  5x/10x Espírito, queda Dif 27/40 fixo (H1 p. 74–75) e plano
  Tentáculo de Fios alcance 10+Ocultismo, custo ½Ocultismo p/ cima,
  dureza 2+Ocultismo, dano arma +3 (H2 p. 59–61). Uso segue
  assistido/mesa; fechado segue 342/642.
- **Restritos lote 24**: Presa de Prata, Chikushōdō, Gedō Caminhos
  Maiores, Kyodaigumo, Ritual de Conexão, Osekkai, Tentáculo de
  Fios, Souma no Kou Nv 3, Mokujōheki, Eien no Mangekyou, Kuchiyose
  Tubarão e Zekka Konzetsu — número fechado, breakdown leitura,
  nenhum total muda, sem seletor novo. Restritos sem modificador:
  39 → 27.
- **Mecânica/bug**: HUD e ficha de item ainda resolviam arma da
  Tabela/armadura LB só pelo nome (resíduo das Ondas 32–33) —
  renomear perdia a regra e nome trocado aplicava a errada; agora
  usam `armaTabelaDoItem`/`armaduraLbDoItem` (id manda, nome
  legado/manual mantido sem id).
- **Design/a11y/responsivo**: Oportunos da carta Personagem
  focável com `aria-label`; quebra sem cortar no estreito.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3430-onda34.mjs`. Pacote `release-v3430/`
  (downloads na futura tag v3.43.0). Publicar só com a palavra
  expressa de Ricardo para a v3.43.0.

## v3.42.0 — Onda 33 lote 23 (local, não publicado)

- **Assistidos lote 23**: contas fechadas novas no motor (leitura) —
  plano Jiraiken Explosão Controlada área 1m/Espírito, dano
  nível+½Espírito+2, Dif nível+½Espírito+9, custo nível (H2 p. 21)
  e plano Gedō Naraka Maior 1 chakra → 3 Vit, máx. Espírito
  (H1 p. 75). Uso segue assistido/mesa; fechado segue 342/642.
- **Restritos lote 23**: Gedō Naraka Maior, Gedō Caminho da Vida,
  Jiraiken Explosão Controlada, Mestre de Manobras, Terra
  Insaciável, Costura de Membros, Boca de Moldagem, Nendo Bunshin,
  Elementos Irrestritos, Monstro de Água, Ura Shisō Fuuinjutsu e
  Kujaku Myoho Gen'ei — número fechado, breakdown leitura, nenhum
  total muda, sem seletor novo. Restritos sem modificador: 51 → 39.
- **Mecânica/bug**: arma da Tabela de Armas era resolvida só pelo
  nome — renomear perdia dano/categoria/alcance e nome trocado
  aplicava a arma errada (LB p. 137–139); agora `armaId`/`snsId`
  manda (`armaTabelaDoItem`, 45/45 slugs do compêndio), nome
  legado/manual mantido sem id.
- **Design/a11y/responsivo**: Deslocamento da carta Personagem vira
  focável com `aria-label`; quebra sem cortar no estreito.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3420-onda33.mjs`. Pacote `release-v3420/`
  (downloads na futura tag v3.42.0). Publicar só com a palavra
  expressa de Ricardo para a v3.42.0.

## v3.41.0 — Onda 32 lote 22 (local, não publicado)

- **Assistidos lote 22**: contas fechadas novas no motor (leitura) —
  plano Tenketsu Byakugan Vigor Dif 7+2x nível de Juuken, alvo
  perde 2 de chakra selados (LB p. 158–159) e plano Mangekyou
  10 Pontos de Visão, ofuscado 1/2/3 com 7/4/1 pontos (LB p. 183).
  Uso segue assistido/mesa; fechado segue 342/642.
- **Restritos lote 22**: Kikaichuu Nv 2, Sanshoku no Gan'yaku,
  Tenketsu Byakugan, Companheiro Animal, Golem, Sandan Sharingan,
  Mangekyou Sharingan, Kagutsuchi, Kamui, Ataque do Cardume,
  Clone de Óleo e Tessenka no Mai — número fechado, breakdown
  leitura, nenhum total muda, sem seletor novo. Restritos sem
  modificador: 63 → 51.
- **Mecânica/bug**: armadura do Livro Básico (penalidade,
  compartimentos, vestir) era só pelo nome exato — renomear perdia
  a regra e nome trocado aplicava a armadura errada (LB
  p. 135–136/139); agora `snsId`/`equipamentoId` manda
  (`armaduraLbDoItem`), nome legado/manual mantido sem id.
- **Design/a11y/responsivo**: ABS da carta Personagem vira focável
  com `aria-label` (VIT/CHAKRA na Onda 31, ABS tinha ficado);
  quebra sem cortar no estreito. Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3410-onda32.mjs`. Pacote `release-v3410/`
  (downloads na futura tag v3.41.0). Publicar só com a palavra
  expressa de Ricardo para a v3.41.0.

## v3.40.0 — Onda 31 lote 21 (local, não publicado)

- **Assistidos lote 21**: contas fechadas novas no motor (leitura) —
  plano Shōkaichuu 1 grupo de 100/Lidar com Animais, raio 20m,
  retorno no 5º turno, sem chakra (LB p. 144–145) e plano
  Rinkaichuu 1 grupo/Lidar, dano fixo/turno = grupos que
  infectaram, Vigor Dif 7+Lidar (LB p. 146–147). Uso segue
  assistido/mesa; fechado segue 342/642.
- **Restritos lote 21**: Shikigami no Mai Nv 2, Senninka Nv 5,
  Shōkaichuu, Rinkaichuu, Kikai Ninpou, Juuken, Sharingan,
  Nitten Suishu, Afogar, Selos Especiais, Nidan Sharingan e
  Susanoo — número fechado, breakdown leitura, nenhum total muda,
  sem seletor novo. Restritos sem modificador: 75 → 63.
- **Mecânica/bug**: poder de clã (`itemPoderCla`: Juuken, Baika
  Ninpou, Yamata, Controle de Caloria) era só pelo nome exato do
  item — renomeado perdia o poder (LB p. 151/159); agora
  `efeitoRestritoId` manda, nome legado/manual mantido sem id.
- **Design/a11y/responsivo**: VIT/CHAKRA da carta Personagem viram
  focáveis (`tabindex="0"`) p/ o `aria-label` ser anunciado no
  teclado; quebram sem cortar no estreito. Fichário intacto, sem
  foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3400-onda31.mjs`. Pacote `release-v3400-onda31/`
  (downloads na futura tag v3.40.0). Publicar só com a palavra
  expressa de Ricardo para a v3.40.0.

## v3.39.0 — Onda 30 lote 20 (local, não publicado)

- **Assistidos lote 20**: contas fechadas novas no motor (leitura) —
  plano Kage Mane alcance 5+2/nível, chakra 1/nível, concentração
  (Nv 9 sustentada) (LB p. 169–170) e plano Kageyose alcance
  5+2/nível, chakra 1/nível, máx. 2 filamentos/nível, Algemar
  1 alvo/2 filamentos, dureza nível+1/2 Int (LB p. 171–172). Uso
  segue assistido/mesa; fechado segue 342/642.
- **Restritos lote 20**: Kage Mane, Kageyose, Kagezukami, Shinten
  Bunshin, Shinten Kugutsu Juin, Selar Chakra, Shichūrō, Kikaichuu
  Nv 1, Kidaichuu, Juujin Bunshin, Amaterasu e Tsukuyomi — número
  fechado, breakdown leitura, nenhum total muda, sem seletor novo.
- **Mecânica/bug**: posse da Samehada (sentido Cheiro do Chakra)
  era só pelo nome exato do item — renomeada perdia o sentido
  (H1 p. 90–92; TODO explícito em sensores); agora id estável
  manda (equipamentoId "samehada"/snsId sns.item.samehada), nome
  legado/manual mantido sem caixa/espaço.
- **Design/a11y/responsivo**: nome de modo no HUD vira focável
  (`tabindex="0"`, 2 linhas) p/ o `aria-label` de benefícios ser
  anunciado no teclado; quebra sem cortar no estreito. Fichário
  intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3390-onda30.mjs`. Pacote `release-v3390/`
  (downloads na futura tag v3.39.0). Publicar só com a palavra
  expressa de Ricardo para a v3.39.0.

## v3.38.0 — Onda 29 lote 19 (local, não publicado)

- **Assistidos lote 19**: contas fechadas novas no motor (leitura) —
  plano Kage Kubishibari alvos 1/6 Espírito, chakra 1/nível, dano
  fixo de sufocamento = nível usado (LB p. 171) e plano Shinranshin
  alcance 10+2/Int, chakra = nível, concentração (LB p. 200). Uso
  segue assistido/mesa; fechado segue 342/642.
- **Restritos lote 19**: Onsei Sousa, Regeneração Gêmea,
  Interferência, Nikudan Sensha, Juuho Soushiken, Kage Kubishibari,
  Shinranshin, Arte de Combate, Braço de Água, Kakuran Taijutsu,
  Acuidade Perfeita e Yanagi no Mai — número fechado, breakdown
  leitura, nenhum total muda, sem seletor novo.
- **Mecânica/bug**: `penalidadeArmadura()` reconhecia a Armadura de
  Batalha Samurai só pelo nome exato e o catálogo não tinha id —
  item renomeado perdia o −5 sem a aptidão (H1 p. 78); agora id
  estável no catálogo/gerador (armaduraBatalhaSamurai) +
  equipamentoId/snsId no detector, nome legado/manual mantido
  (pack atual inalterado).
- **Design/a11y/responsivo**: carimbo NC da ficha vira focável
  (`tabindex="0"`) p/ o `aria-label` ser anunciado no teclado;
  cabeçalho quebra sem cortar no estreito. Fichário intacto, sem
  foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3380-onda29.mjs`. Pacote `release-v3380/`
  (downloads na futura tag v3.38.0). Publicar só com a palavra
  expressa de Ricardo para a v3.38.0.

## v3.37.0 — Onda 28 lote 18 (local, não publicado)

- **Assistidos lote 18**: contas fechadas novas no motor (leitura) —
  plano Kage Mane Shuriken alcance 5+2/nível/chakra 1/nível/máx.
  2 turnos/−2 Esquiva-Antecipar (LB p. 170–171) e plano Shindenshin
  alcance 10+2/Int/alvos = nível/Sensor de Mentes 10+2/Rastrear
  (LB p. 199). Uso segue assistido/mesa; fechado segue 342/642.
- **Restritos lote 18**: Tendō Levitar/Acelerar, Gedō Receptor,
  Névoa de Tinta, Cortina de Poeira, Sensibilidade Auditiva,
  Apagar Presença, Fissão, Barreira Regenerativa, Aprimorar
  Técnica, Mestre dos Leques, Kage Mane Shuriken e Shindenshin —
  número fechado, breakdown leitura, nenhum total muda, sem
  seletor novo.
- **Mecânica/bug**: `temArmaduraVapor()`/`temSopradorBolhas()`
  buscavam só por nome e `EQUIPAMENTOS_ESPECIAIS` não tinha id —
  item renomeado perdia o reconhecimento; agora id estável no
  catálogo/gerador (armaduraAVapor/sopradorDeBolhas/bastaoDeYagura)
  + equipamentoId/snsId no detector e na ficha do item, nome
  legado/manual mantido (pack atual inalterado).
- **Design/a11y/responsivo**: sentido passivo da ficha vira
  focável (`tabindex="0"`) p/ o `title`/`aria-label` ser
  anunciado no teclado; linha quebra sem cortar no estreito.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3370-onda28.mjs`. Pacote `release-v3370/`
  (downloads na futura tag v3.37.0). Publicar só com a palavra
  expressa de Ricardo para a v3.37.0.

## v3.36.0 — Onda 27 lote 17 (local, não publicado)

- **Assistidos lote 17**: contas fechadas novas no motor (leitura) —
  plano Elbow Dif Vigor 9+nível+½Força↑/arremesso 5+Força/Nv 5
  metade (H1 p. 61–63) e plano Straight avanço mín. 10m/arremesso
  10+2×Força caído/Nv 6 +2 Agilidade finta (H1 p. 61–63). Uso segue
  assistido/mesa; fechado segue 342/642.
- **Restritos lote 17**: Sumi Bushin, Pontos Vitais, Efemeróptero,
  Mushi Bunshin, Senro, Juuken Nv 1, Jūkenpō Ichigekishin, Sotorou,
  Santorou, Moku Bunshin, Hipnose Sharingan e Voo — número fechado,
  breakdown leitura, nenhum total muda, sem seletor novo.
- **Mecânica/bug**: `temFuumaShuriken()` buscava só por nome — arma
  do catálogo (LB p. 131–132) tem `armaId` estável e renomeada
  perdia o reconhecimento; agora armaId/snsId + nome legado/manual.
- **Design/a11y/responsivo**: total das habilidades de combate da
  ficha inclui o `title` no `aria-label` focável (antes não
  anunciado); linha quebra sem cortar nome no estreito. Fichário
  intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3360-onda27.mjs`. Pacote `release-v3360/`
  (downloads na futura tag v3.36.0). Publicar só com a palavra
  expressa de Ricardo para a v3.36.0.

## v3.35.0 — Onda 26 lote 16 (local, não publicado)

- **Assistidos lote 16**: contas fechadas novas no motor (leitura) —
  plano Genkai Hakuri alcance 5+Esp/esfera 0,5×Esp/dano nível+Esp/
  defesa −2 (H2 p. 75–76) e plano Shintenshin alcance 5+Int/
  1 dia por nível/corpo até 100× alcance (LB p. 196–198). Uso segue
  assistido/mesa; fechado segue 342/642.
- **Restritos lote 16**: Transferência Celular, Sōjasōsai, Genkai
  Hakuri, Rinbo Hengoku, Prisão Cristalina, Suishō Bunshin, Clone
  Zetsu, Senpou Ryousei, Hakke Kuushou, Tsuuga, Kage Nui e
  Shintenshin — número fechado, breakdown leitura, nenhum total
  muda, sem seletor novo.
- **Mecânica/bug**: reparo de marionete (H2 p. 89) buscava o Kit de
  Ferramentas só por nome — kit comprado pelo catálogo LB140 tem
  snsId estável e renomeado perdia o reconhecimento; agora snsId +
  nome legado/manual.
- **Design/a11y/responsivo**: chips de combate do cabeçalho (4)
  incluem o `title` no `aria-label` focável (antes não anunciado);
  resumo quebra de linha sem cortar no estreito. Fichário intacto,
  sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3350-onda26.mjs`. Pacote `release-v3350/`
  (downloads na futura tag v3.35.0). Publicar só com a palavra
  expressa de Ricardo para a v3.35.0.

## v3.34.0 — Onda 25 lote 15 (local, não publicado)

- **Assistidos lote 15**: contas fechadas novas no motor (leitura) —
  plano Circo de Laser 1 laser/nível, dano base 2, refazer metade
  (Nv 9 integral; H2 p. 117–118) e plano Nendo Bunshin Volátil
  chakra nível+3/argila nível/Inflamável 8 (H2 p. 80). Uso segue
  assistido/mesa; fechado segue 342/642.
- **Restritos lote 15**: Nikudan Hari Sensha, Juuin Jutsu, Anjo de
  Papel, Gedō Reanimação, Seis Braços, Akurobatto, Nendo Bunshin
  Volátil, Circo de Laser, Kajousatsu, Cristalização, Prisma e
  Dupla Linhagem — número fechado, breakdown leitura, nenhum total
  muda, sem seletor novo.
- **Mecânica/bug**: `temHiraishin()` buscava "Deus do Trovão" por
  nome fora dos catálogos (LB p. 244) — item com id nunca casava;
  agora id estável `deusDoTrovao` + nome legado.
- **Design/a11y/responsivo**: chip pós-acerto do HUD e sentidos da
  ficha incluem o `title` no `aria-label` (antes não anunciado);
  nome quebra sem cortar no estreito. Fichário intacto, sem foto
  nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3340-onda25.mjs`. Pacote `release-v3340/`
  (downloads na futura tag v3.34.0). Publicar só com a palavra
  expressa de Ricardo para a v3.34.0.

## v3.33.0 — Onda 24 lote 14 (local, não publicado)

- **Assistidos lote 14**: contas fechadas novas no motor (leitura) —
  plano Agarrar Agressivo Dif Vigor 2+CC/dano do ataque (GAS p. 31)
  e plano Imobilização Dif 7+Força/−1 por manutenção/dano fixo
  (GAS p. 34). Grappling segue mesa; fechado segue 342/642.
- **Restritos lote 14**: Energizar Venenoso, Hachimon Tonkou,
  Estilo da Lótus, Vontade do Fogo, Versatilidade, Areia Selada,
  Hell Stab, Linger Bomb, Reverse Chop, Jigokudō, Ningendō e
  Gyaku Kuchiyose — número fechado, breakdown leitura, nenhum
  total muda (2 seletores novos com fonte).
- **Mecânica/bug**: pré-requisito do Flutuar (GAS p. 51) buscava
  Maestria pelo nome e "Usar Arma: Leque Gigante" nunca casava item
  com id; agora id estável + categoria estruturada da escolha.
- **Design/a11y/responsivo**: chips de aptidão, nomes de modo e de
  poder incluem o `title` no `aria-label` (antes não anunciado);
  nome quebra sem cortar no HUD estreito. Fichário intacto, sem
  foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3330-onda24.mjs`. Pacote `release-v3330/`
  (downloads na futura tag v3.33.0). Publicar só com a palavra
  expressa de Ricardo para a v3.33.0.

## v3.32.0 — Onda 23 lote 13 (local, não publicado)

- **Assistidos lote 13**: contas fechadas novas no motor (leitura) —
  plano Estrangular Dif/dano de sufocamento (H2 p. 96; grappling
  segue mesa), plano Talento Natural (LB p. 243), plano Técnica
  Avançada (LB p. 243) e plano Aprendizagem Rápida (LB p. 243).
  Escolha/compra/grappling seguem assistidos; fechado segue 342/642.
- **Restritos lote 13**: Julgamento, Emissário Divino, Guillotine
  Drop, Shuradō, Gakidō, efeitos Senninka, Selamento de Tinta,
  Golem de Terra Insaciável, Yamata, Bastião Insano, Flautista e
  Feixe de Luz — número fechado, breakdown leitura, nenhum total
  muda, sem seletor novo.
- **Mecânica/bug**: `temEfeito()` buscava por nome exato; efeito
  renomeado ou escolhido dentro do poder (container) perdia
  Energizar/Tremor/Barreira. Agora id estável (`efeitoId`/
  `efeitosEscolhidosItem`, nome só legado sem id).
- **Design/a11y/responsivo**: defesa Esquiva, Estabilizar, sentidos,
  subaba Manobra e summaries de Poderes incluem o `title` no
  `aria-label` (antes não anunciado); linhas quebram sem cortar
  nome no HUD estreito. Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3320-onda23.mjs`. Pacote `release-v3320/`
  (downloads na futura tag v3.32.0). Publicar só com a palavra
  expressa de Ricardo para a v3.32.0.

## v3.31.0 — Onda 22 lote 12 (local, não publicado)

- **Assistidos lote 12**: contas fechadas novas no motor (leitura) —
  plano Izanagi usos/custo/Dif transplante (H2 p. 12–13), plano/Dif
  Izanami (H2 p. 13) e plano Corpo de Fios tempo do Espaço de
  Coração (H2 p. 57–58). Izanagi/Izanami são só PdM e Corpo de Fios
  é gate: executor segue assistido (mesa/gate), sem fluxo inventado;
  fechado segue 342/642. Grappling/escolha/cena seguem assistidos.
- **Restritos lote 12**: Pergaminho da Super Besta, Kumo Soukei,
  Conexão-Boneco, Hasukonsutoraku, Redução de Peso, Esfera de
  Cristal, Labirinto, Chuva de Esporos, Nekozume, Tendō Repelir,
  Jiraiken Explosão Aberta e Chakras Famintos (Mateki) — número
  fechado, breakdown leitura, nenhum total muda, sem seletor novo.
- **Mecânica/bug**: `nivelYamata()`, `jinchuuriki()`/
  `temJinchuuriki()` e o gate Kamijutsu do PK buscavam por nome
  exato; item renomeado perdia nível/gate. Agora id estável
  (`idAptidaoItem`/`idHijutsuItem`, legado sem id pelo catálogo).
- **Design/a11y/responsivo**: botões de poder, ferramenta,
  marionete, arma de fogo e perícia bloqueada incluem o motivo do
  veto no `aria-label` (antes só no `title`, não anunciado); linhas
  quebram sem cortar nome no HUD estreito. Fichário intacto, sem
  foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3310-onda22.mjs`. Pacote `release-v3310/`
  (downloads na futura tag v3.31.0). Publicar só com a palavra
  expressa de Ricardo para a v3.31.0.

## v3.30.0 — Onda 21 lote 11 (local, não publicado)

- **Assistidos lote 11**: contas fechadas novas no motor — Dif/plano
  Haremu (GAS p. 43–44), dano Raiton Kage Bunshin (GAS p. 45–46),
  parâmetro Mestre da Criação sem metade (GAS p. 38), teto/bônus
  Instinto de Batalha (LB p. 244) e plano Hitokugutsu
  (H2 p. 98–100). Escolha/cena/mesa/gate (Talento Natural, Técnica
  Avançada, Corpo de Fios, Aprendizagem Rápida, Izanagi/Izanami)
  segue assistido.
- **Restritos lote 11**: Enmaku, Braços de Serpente, Conexão-Corpo,
  Membros Esticáveis, Membros/Areia de Ferro Venenosa, Corrente,
  Gedō Mazō, Olho de Aranha, Desenhos Rastreadores, Ingestão de
  Chakra e Reverberação — número fechado, breakdown leitura,
  nenhum total muda, sem seletor novo.
- **Mecânica/bug**: `nivelInstintoBatalha()` buscava por nome exato
  em talento; item renomeado perdia o teto −2 do Nv 2 (LB p. 244).
  Agora usa `nivelEfetivoAptidao` por id estável (legado sem id
  resolve pelo catálogo).
- **Design/a11y/responsivo**: botões de efeito bijuu, técnicas
  samurai, posturas, Invocar e Fintar incluem o motivo do veto no
  `aria-label` (antes só no `title`, não anunciado); linhas
  bijuu/samurai/kuchiyose quebram sem cortar nome no HUD estreito.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3300-onda21.mjs`. Pacote `release-v3300-onda21/`
  (downloads na futura tag v3.30.0; a pasta antiga `release-v3300/`
  é da v3.3.0 e fica intacta). Publicar só com a palavra expressa
  de Ricardo para a v3.30.0.

## v3.29.0 — Onda 20 lote 10 (local, não publicado)

- **Assistidos lote 10**: contas fechadas novas no motor — categoria
  da finta Flechas do Domínio Ninpou (LB p. 74), plano Kawarimi/
  Perfeito contra área (LB p. 124–125; GAS p. 38), parâmetro do
  Controle Perfeito Int×Esp (LB p. 244), plano Regeneração de Vigor
  dano/custo/cura (H2 p. 13–14) e percentual Chakra Expandido
  Jiongu +10%/coração teto 40% (H2 p. 58). Escolha/cena/mesa/gate
  (Talento Natural, Técnica Avançada, Corpo de Fios, Instinto de
  Batalha, Izanagi/Izanami/Haremu, clone Raiton) segue assistido.
- **Restritos lote 10**: Controle de Caloria, Kage Shibari,
  Byakugan, Jiraiken, Kongou Fuusa, Extração Energética, Hakkeshou
  Kaiten, Montaria, Baika no Jutsu, Tendō Atrair, Espadas
  Super-Vibrantes e Kyoumei Supika — número fechado, breakdown
  leitura, nenhum total muda.
- **Mecânica/bug**: handler do Kawarimi ignorava o Kawarimi
  Perfeito; agora usa `planoKawarimi` do motor e detecta o Perfeito
  por id estável (`temTalentoId`/`temAptidao`), com flavor próprio
  no card. Área segue confirmada pelo jogador/mesa.
- **Design/a11y/responsivo**: botões de manobra especial/distância/
  rebater/anular e de técnica/efeito jinchuuriki incluem o motivo
  do veto no `aria-label` (antes só no `title`, não anunciado);
  linhas quebram sem cortar nome no HUD estreito. Fichário
  intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3290-onda20.mjs`. Pacote `release-v3290/`
  (downloads na futura tag v3.29.0). Publicar só com a palavra
  expressa de Ricardo para a v3.29.0.

## v3.28.0 — Onda 19 lote 9 (local, não publicado)

- **Assistidos lote 9**: contas fechadas novas no motor — Domínio
  da Água pontos/bônus (LB p. 72–73), Dif Domínio do Fogo 7+2×nível
  (LB p. 73), dureza extra Domínio da Terra com teto (LB p. 73),
  deslocamento Domínio do Vento pela metade (LB p. 73), raio/Dif
  Ilusão Musical (GAS p. 36–37), socos/Dif/alcance Raigou
  (GAS p. 44–45), multiplicador Técnica de Cura Arriscada
  (GAS p. 39) e ignora dureza Elemento Natural: Fuuton +2
  (H2 p. 8). Escolha/cena/mesa (Instinto de Batalha, Mestre da
  Criação, Aprendizagem Rápida, Izanagi/Izanami/Haremu, clone
  Raiton) segue assistido.
- **Restritos lote 9**: Youton Corrosivo, Carga de Lava,
  Capacidade dos Ventos, Tsubaki/Sawarabi no Mai, Kujaku Myoho
  Cura/Saimin, Regeneração/Chakra Expandido Uzumaki, Espada de
  Chakra Branco, Demônio do Vento e Reserva de Água — número
  fechado, breakdown leitura (seletor novo `danoFixo`).
- **Mecânica/bug**: `estabilizar()` marcava Estável em imortal
  Jashin (imune a Morrendo, H2 p. 44–45) porque chamava
  `estadoMorrendo(vit, {})`; agora passa `imortal` do paciente
  por id estável, como o tick do turno.
- **Design/a11y/responsivo**: botões repetidos de arma de fogo
  (disparar/mira vital/recarregar/recarga rápida/simular/reparar/
  falha de pólvora) e de região de névoa nomeiam arma/região no
  `aria-label`; linhas quebram sem cortar nome no HUD estreito.
  Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3280-onda19.mjs`. Pacote `release-v3280/`
  (downloads na futura tag v3.28.0). Publicar só com a palavra
  expressa de Ricardo para a v3.28.0.

## v3.27.0 — Onda 18 lote 8 (local, não publicado)

- **Assistidos lote 8**: Senjutsu Níveis 1–3 marcados `fechado`
  (Modo Eremita/recurso/bônus já existiam) e contas fechadas novas
  no motor — Dif Henge Perfeito 9+Disfarce (GAS p. 36), Dif Kawarimi
  Explosivo 9+Prestidigitação (GAS p. 37–38), penalidade
  Furtividade Ágil 0/−1 (GAS p. 40), margem Domínio do Raio −1
  (LB p. 73), dano Shuriken Kage Bunshin +1/+2 (GAS p. 46).
  Domínios elementais/Ilusão Musical/Aprendizagem Rápida/Izanagi/
  Izanami/Haremu seguem assistidos (cena/escolha/mesa).
- **Restritos lote 8**: Demolição, Bakushou, Rakanken, Possessão
  da Serpente Branca, Imortalidade, Manto de Areia de Ferro, Golem
  de Pedra, Straight, Ouro Reluzente e Mina Explosiva — número
  fechado, breakdown leitura (seletores novos no vocabulário).
- **Mecânica/bug**: `estadoMorrendo` ignorava a Imortalidade do
  Jashin (H2 p. 44–45) — imune a Morrendo, combate com Vit 0..−20,
  −21 decapitado/indefeso/vivo; tick do turno passa `imortal` por
  id estável. Sangramento segue gerando perda, como manda o livro.
- **Design/a11y/responsivo**: botões repetidos ativar/desativar
  modo e +/− de recurso nomeiam modo/recurso no `aria-label`;
  linha de modo quebra sem cortar nome no HUD estreito. Fichário
  intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchets
  conferidos no medido (aura 38, todo 21, órfãos 0, descriptions
  303/227) — nenhum defasado seguro p/ apertar nesta onda.
- Teste `test-v3270-onda18.mjs`. Pacote `release-v3270/`
  (downloads na futura tag v3.27.0). Publicar só com a palavra
  expressa de Ricardo para a v3.27.0.

## v3.26.0 — Onda 17 lote 7 (local, não publicado)

- **Assistidos lote 7**: Kugutsu, Kurohigi, Shirohigi, Akahigi,
  Capacidade, Químico e Engenheiro marcados `fechado` (fluxo já
  existia: conectar/limites de marionetes, conjunto Akahigi, +1 de
  dano base Ninpou, gates de Venefício/Kugutsu). Estrangular/
  Hitokugutsu/Talento Natural/Técnica Avançada/Controle Perfeito/
  Instinto de Batalha/Domínios seguem assistidos (mesa/escolha).
- **Restritos lote 7**: Juuinka Ichi/Ni, Rinnegan (−10% chakra
  total), Ilusões Avançadas, Sopro Concentrado, Brisa de Navalha,
  Choudan Bakugeki, Ooiga Gatenga, Elemento Natural: Katon, Mil
  Clones, Prisão do Tubarão e Nuvem Tempestuosa — número fechado,
  breakdown leitura.
- **Mecânica/refino**: Químico/Engenheiro detectados por
  `aptidaoId` (`temAptidao`), não pelo nome exibido — renomear o
  item não desliga o gate nem nome parecido liga errado.
- **Design/a11y/responsivo**: botões repetidos de marionete
  (conectar/desconectar/reparar/ejetar/atacar) nomeiam marionete
  (e dispositivo) no `aria-label`; linha de dispositivo quebra sem
  cortar nome no HUD estreito. Fichário intacto, sem foto nova.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchet
  `descriptionModulo` apertado ao medido (300→227); fonte 0,
  aura 38, todo 21, órfãos 0 mantidos.
- Teste `test-v3260-onda17.mjs`. Pacote `release-v3260/`
  (downloads na futura tag v3.26.0). Publicar só com a palavra
  expressa de Ricardo para a v3.26.0.

## v3.25.0 — Onda 16 lote 6 (local, não publicado)

- **Assistidos lote 6**: Usar Arma, Arremessador de Utilitários/
  Eficiente, Auxiliador Especialista, Avaliador do Perigo, Fuuma
  Shuriken Criadas/Kousen, Tiro Preciso Nv2, Usar Pólvora,
  Utilitarista Rápido, Resistência Maior, Disparos Sujos, Recarga
  Precisa, Gun Fu, Mira Vital, Armamento Pesado, Alcance
  Estendido, Atirador Ágil, Burro de Carga e Metabolismo Rápido
  marcados `fechado` (fluxo já existia; Metabolismo ganhou fluxo).
- **Restritos lote 6**: Sons de Guizo, Explosão Sonora, Badalar do
  Sino, Neblina Ácida (Dif −2), Bunbun Baika, Hakke 128 Pontos,
  Karamatsu no Mai e Espelhos Demoníacos — número fechado,
  breakdown leitura (seletor `absorcao` no vocabulário).
- **Descanso**: Metabolismo Rápido dobra Vitalidade e Chakra do
  descanso completo (GAS p. 41; base LB p. 259–260) — antes era
  ignorado; conta pura `recuperacaoDescanso`, card informa.
- **Design/a11y**: botões repetidos do HUD (usar ferramenta,
  equipar, abrir consumível, atacar) nomeiam o item no
  `aria-label`; alvo de toque mínimo de 32px; HUD estreito
  (≤420px) quebra rótulo sem cortar nome. Fichário intacto.
- **Compêndio 1.8.5 (conteúdo inalterado)/refino**: ratchet
  `descriptionSistema` apertado ao medido (37707→303); fonte 0,
  aura 38, todo 21, órfãos 0 mantidos.
- Teste `test-v3250-onda16.mjs`. Pacote `release-v3250/`
  (downloads na futura tag v3.25.0). Publicar só com a palavra
  expressa de Ricardo para a v3.25.0.

## v3.24.0 — Onda 15 lote 5 (local, não publicado)

- **Assistidos lote 5**: Ambidestria/Guerreiro/Lutador/Lutar às
  Cegas/Mestre dos Selos/Ponto Cego/Saque Rápido/Tiro Longo/Tiro
  Preciso/Corpo Esguio/Usar Armaduras Pesadas/Armadura Samurai/
  Diligente Nv2/Técnica Acelerada/Ninja Médico/Rashoumon marcados
  `fechado` (fluxo já existia); sem fluxo comprovado segue assistido.
- **Restritos lote 5**: Hibon Ninpou, Armadura de Raios Nv1, Lariat,
  Elbow, Congelamento, Hyouton, Efeito Estroboscópio, Onda
  Queimante, Garouga e Hakke 32/64 — número fechado, breakdown leitura.
- **Condições/invocação/economia**: nível do Debilitado (1–3,
  LB p. 276) vale também na defesa (antes fixo −1); Comandar
  Parceiro com divisor de dano fechado assistido (LB p. 269:
  ÷2 com 1 parceiro, ÷3 com 2; mesa declara a ação padrão);
  `valorVenda` delega p/ `valorVendaTotal` (conta única).
- **Design/a11y**: chips passivos do HUD focáveis por teclado (não
  só `title`); ficha estreita (≤420px) quebra linha de item sem
  cortar nome; chip nunca passa da carta. Fichário intacto.
- **Compêndio 1.8.5/código**: 3 ícones órfãos duplicados removidos
  (armas/bomba-de-fumaca, bomba-luminosa, tarja-explosiva — as
  cópias usadas em ferramentas-utilitarias ficam; órfãos 3→0);
  exports mortos `COMPENDIUM_MIN_VERSION`/`aptidaoCompletaPorId` fora.
- Teste `test-v3240-onda15.mjs`. Pacote `release-v3240/`
  (downloads na futura tag v3.24.0). Publicar só com a palavra
  expressa de Ricardo para a v3.24.0.

## v3.23.0 — Onda 14 design/lote 4 (local, não publicado)

- **Design dinâmico sem foto/repetir**: settings de leitura
  existentes (fonte/densidade) alcançam HUD e chat; transição de
  estado (aria-pressed/expanded, carta aberta) só sem movimento
  reduzido; chat como container (≤340px botões empilham); foco
  dentro da carta/seção acende a borda (`forced-colors` cobre).
  Fichário intacto (placas Nome +/Nome −, sem nuvens).
- **Assistidos lote 4**: Espadachim/Sabre Samurai/Iaido/Issen,
  Kai Perfeito e Ilusão Profunda marcados `fechado` (fluxo já
  existia); sem fluxo comprovado segue assistido.
- **Restritos lote 4**: Armadura de Raios Nv2/3, Tubos de Ar,
  Armadura de Pó de Ouro, Adição de Peso, Petrificação,
  Mumificar e Infligir Medo — número fechado, breakdown leitura.
- **Condições/economia**: Confuso assistido 1d8 (tabela LB
  p. 275–278, card; mesa aplica); venda = metade do total
  (LB p. 126; 2×1 Ryos = 1, antes 0).
- **Compêndio 1.8.4**: todo defasado 23→21 (Perícia Inata e
  Rashoumon já têm fluxo); fonte 0; aura 38 (sem arte exata do
  clã/natureza no acervo — não forçar arte errada).
- **Acessibilidade/performance**: aria-label com nome do
  efeito/atributo nos botões Rolar/Usar e chips do HUD; selo de
  resolução `role="status"`; ficha de item com render parcial
  nos handlers (submit segue completo).
- Teste `test-v3230-onda14.mjs`. Pacote `release-v3230/`
  (downloads na futura tag v3.23.0). Publicar só com a palavra
  expressa de Ricardo para a v3.23.0.

## v3.22.0 — Onda 13 fechamento seguro (local, não publicado)

- **Descritores fecháveis restantes**: De Pé/Rolamento/Perícia
  Inata/Duro de Matar/Réplica Enganadora/Envenenar/Oiroke/Trabalho
  Duro/Impedir Selos/Seguir Passo/Yojinbo/Iaigiri + metas de
  controle (Potencializar/Elevada/Poderosa/Controle de Chakra/
  Impacto/Domínios) e Kai marcados `fechado` (fluxo já existia);
  sem fluxo comprovado (Izanagi, Haremu, Domínio da Terra…) segue
  assistido.
- **Restritos lote 3**: Shikigami Nv1, Avanço Ofensivo, Cristal
  Guiado, Souma Nv1, Artesão de Ossos, Hakken, Shikakyu e
  Relâmpago Negro — número fechado do texto, breakdown somente
  leitura, nenhum total muda.
- **Condições**: Estabilizar com teste (Vigor Dif 18 reação /
  Medicina Dif 16 padrão, 1 nível por teste — LB p. 259, 277–278;
  botão no HUD, Shift = Medicina; Morrendo sem Sangrando vira
  Estável); Morrendo derivado no HUD (Vit −11..−20) e tick −2/turno
  sem somar com Sangrando; Sufocamento com tick Vigor/turno quando
  Dif+dano fixo estão guardados na condição (sem valor = NC,
  LB p. 278; Dif é do efeito).
- **Economia**: catálogo comprável LB p. 140 (30 itens/serviços,
  preço/compartimentos da tabela) no diálogo Comprar da ficha —
  item entra na ficha, serviço só debita, card + desfazer;
  `comprarItem` aceita dados sem id.
- **Compêndio 1.8.3**: aura 46→38 ligando arte existente
  (Suiton p/ Hoshigaki/Hozuki, Fuuma Shuriken p/ Fuuma); restam
  clãs sem emblema/natureza exata no acervo.
- **Acessibilidade/performance**: condições e oportunos do HUD
  focáveis por teclado (não só `title`); lista de condições com
  mapas únicos (sem `find` por condição).
- Teste `test-v3220-onda13.mjs`. Pacote `release-v3220/`
  (downloads na futura tag v3.22.0). Publicar só com a palavra
  expressa de Ricardo para a v3.22.0.

## v3.21.0 — Onda 12 design/qualidade (local, não publicado)

- **Ficha dinâmica sem foto**: selo de NC muda de estado com a
  Vitalidade (anel + rótulo em texto — cheia/reduzida/crítica/
  zerada, nunca só cor), microinterações curtas só sem
  `prefers-reduced-motion` (pulso só no crítico), container query
  do cabeçalho ≤640px e densidade (setting existente) alcançando
  cabeçalho/chips. `forced-colors` cobre selo e chat.
- **Chat**: selo de resolução acessível (✓ Acerto / ✕ Defesa se
  sustenta, símbolo decorativo, texto manda) no resultado do fluxo.
- **Restritos lote 2**: modificadores transcritos só de número
  fechado no texto (Mokuton, Kami Ninpou, Peso do Ouro, Ouro
  Pegajoso, Arsenal Completo, Manipulação Física, Anatomia Zetsu,
  Souma Nv2) — breakdown somente leitura, nenhum total muda.
- **Assistidos fecháveis**: clones/Kyoudo/Fascinar/Miragem/
  Encantar/Sensor/Técnica Eficiente marcados `fechado` (fluxo já
  existia das Ondas 10–11); sem fluxo comprovado, segue assistido.
- **Compêndio**: `system.fonte` promovida nas 78 entradas que
  faltavam — página já constava na descrição (armas LB p. 137–139,
  invocações, marionetes) ou no catálogo (poderes comuns/Magen);
  fonte ausente 78→0. `todo` separado em lacuna do livro (15) ×
  nota de automação/mesa (8) no validador e no rótulo da ficha.
  Container/clã sem descrição mostra "não consta" visível.
- **i18n**: poda provada de 317 chaves sem referência em código/
  templates/styles/packs/manifestos (765→448; restam só `TYPES.*`,
  convenção do Foundry); validador agora prova também nos packs.
- **Testes**: suíte única `tools/testar-tudo.mjs` (core/motor/
  build/ondas, sem CI); asserts de versão das ondas antigas
  atualizados (não prendem mais a versão da época).
- Teste `test-v3210-onda12.mjs`. Pacote `release-v3210/`
  (downloads na futura tag v3.21.0). Publicar só com a palavra
  expressa de Ricardo para a v3.21.0.

## v3.20.0 — Onda 11 sensores base (local, não publicado)

- **Fonte única de sentidos** (`module/sensores.mjs`, puro):
  catálogo por `snsId` com `{tem, ligado, alcance}` derivados —
  Sensor/Solo/Olfato (variante é escolha estruturada na ficha da
  aptidão; item legado sem escolha = Sensor normal), Hakken,
  Kagura (passivo metade do alcance, ativo dobra), Byakugan,
  Senjutsu Nv 1/2, Kurama, Sensor de Mentes, audição/Osekkai,
  Sharingan/Rinnegan, Papéis Sensores e Samehada. Aposenta a
  divergência posse×HUD×schema morto. **Sem identidade e sem
  quantidade em nenhum sentido** (decisões de Ricardo,
  2026-12-13); Byakugan/Kagura não medem poder nem analisam
  emoções. Alcance só onde livro/catálogo consta — audição,
  Sharingan, Rinnegan, Papéis e Samehada ficam **TODO assistido**
  (sem canvas, sem número inventado); custo do Kagura ativo não
  consta e não é cobrado.
- **Ligar/usar com custo do livro** na ficha e no HUD
  (`alternarSentido`): Sensor 5, Limitado 3, Hakken 2, Mentes 2
  de chakra; sentido de modo liga pelo modo. **Olfato**: 3 de
  chakra, Rastrear Dif 20 (Shift = ambiente forte, Dif 30),
  resultado sussurrado **só ao mestre** (sente ou não presença,
  sem identidade/quantidade); card público não revela resultado.
- **Canvas atrás de setting de mundo** `sensoresCanvas`, que
  **nasce desligado**: ligado, `DetectionMode` `walls:false`
  (atravessa parede, localização exata, marcador genérico sem
  identidade) p/ Sensor/Solo/Hakken/Kagura/Byakugan/Senjutsu/
  Kurama/Mentes, ponte ator→token (`token.detectionModes` por
  id) sincronizada em ligar/desligar, modo, condição e cena.
  **Token hidden nunca é revelado por padrão**; solo só quem toca
  o solo (elevação/flag `tocandoSolo` do mestre), mente só com
  consciência (flag `consciencia=false` desmarca; marionete não
  tem mente), chakra zerado some do sensor de chakra.
- **Desligamento por condição**: Cego desliga visão
  (Byakugan/Sharingan/Rinnegan), Surdo desliga audição,
  Inconsciente desliga todos, Anular Sentido desliga o sentido/
  categoria nomeado (flag `sentidoAnulado`); sensor de chakra
  funciona cego. **Névoa** agora confere sentido ligado + alvo
  dentro do alcance (antes posse ignorava a qualquer distância).
  Alvo só detectado marcado com **T** entra no fluxo de ataque
  como o visível (o núcleo decide se aceita o T — verificar ao
  vivo como jogador).
- Testes: test-v3200-onda11 0/12 antes → 12/12 (ver registro);
  core/motor/build/ondas no registro. Pacote local
  release-v3200/ (downloads na futura tag v3.20.0; compêndio
  1.8.2 inalterado). Nada publicado; não verificado ao vivo no
  Foundry. Publicar só com a palavra expressa de Ricardo para a
  v3.20.0.

## v3.19.0 — Onda 10 clones/Kyoudo/restritos/áreas/listeners (local, não publicado)

- **Clones ator/token assistido** (LB p. 76–80): `criarClones()` cria
  ator vinculado (token `actorLink` ao lado, se a cena permitir) com
  teto/custo do livro (Nv1 até 2, Nv2 até 6 e falha em Habilidade de
  Combate; 1 chakra/clone; Kage 0 chakra + 3 Vitalidade/cópia +
  divisão do chakra; Iwa Vitalidade 1/5; Vit 1/chakra 0, −3 em todos
  os testes; Verdadeiro 1 único; Perfeito PdM até 6 sem penalidade;
  Baika veta). **Sem ownership automática**: ownership do original
  não é copiada/concedida — quem controla o clone é decisão do
  mestre. Card com **Desfazer clones** (dispensa token/ator e devolve
  o custo por delta; Kage devolve o chakra restante ao dispensar).
  Posição/ações do clone são da mesa; não reutilizar no turno do
  desfazer é TODO assistido (sem âncora de turno confiável).
- **Kyoudo Kyouka acumulado** (LB p. 80–81): `acumularKyoudo()` paga
  metade do Espírito uma vez e guarda o estado (dano base Nv1
  1/2 Espírito + Iryou, Nv2 Espírito + Iryou; Acrobacia Dif
  9 + Espírito); `liberarKyoudo()` consome ao liberar no ataque
  desarmado (acertando ou não). Segundo clique não cobra de novo.
- **Restritos estruturados (lote)**: 19 efeitos cujo texto do
  catálogo já traz número fechado ganharam `modificadores`
  transcritos (8 portões Hachimon, Dokujutsu, Resistência
  Insaciável, Marca de Ferro, Elemento Natural Terra/Suiton,
  Corpulência, Resiliência, Predador Aquático, Suika, Armadura
  Óssea, Kujaku Myoho Sacrifício) + `breakdownRestritos()` somente
  leitura no tooltip da ficha. **Nenhum número muda**: onde já
  somava (Hachimon etc.), continua somando uma vez só.
- **Técnicas de aptidão fechadas**: Fascinar (LB p. 80, Dif
  6 + Inteligência, Fascinado via vínculo de genjutsu), Oiroke
  (GAS p. 43, Dif 7 + 1/2 NC alvo + 1/2 Disfarce, Fascinado +
  Fintado), Encantar (GAS p. 41–43, Dif 6 + Int; em combate −6;
  atitude é da mesa), Miragem (LB p. 82, 1 chakra/categoria com
  teto por Inteligência) e Trabalho Duro (LB p. 83–84, bonificação
  escolhida guardada em estado). Sem alvo mirado: card assistido
  com a Dif calculada. Atração/atitude/conteúdo da ilusão: mesa.
- **Áreas → Scene Region efêmera** (LB p. 86–88, 94): descritor
  estruturado por efeito (Cone/Círculo/Cilindro/Linha/Onda; tamanho
  padrão 1 m/Espírito; diâmetro no círculo) e
  `criarRegiaoAreaEfemera()` atrás do setting de mundo
  `regioesAreaEfemeras`, que **nasce desligado**. Sem forma no
  livro/catálogo: nenhuma região. Ângulo do cone não consta no
  livro (derivado da largura final, marcado na nota); região só
  mostra a área, nunca aplica dano.
- **AbortController/listeners idempotentes**: escopo por janela
  (`criarEscopoListeners`) no HUD e nas fichas de ator/item —
  idempotente por elemento+evento+chave, abortado ao fechar.
  **DOM**: `tools/medir-dom-v3190.mjs` (harness estático, teto
  600 nós/template; maior template 140) + `game.shinobi.medirDom()`
  para o DOM vivo no Foundry.
- Testes: test-v3190-onda10 0/10 antes → 10/10 (ver registro);
  core/motor/build/ondas no registro. Pacote local release-v3190/
  (downloads na futura tag v3.19.0; compêndio 1.8.2 inalterado).
  Nada publicado; não verificado ao vivo no Foundry. Publicar só
  com a palavra expressa de Ricardo para a v3.19.0.

## v3.18.0 — Onda 9 identidade/qualidade (local, NÃO publicado)

- **snsId explícito no schema** de item e ator (`system.snsId`,
  formato `sns.*`): as 55 entradas do compêndio sem identidade
  (armas 42, equipamentos 10, marionetes de exemplo 3) ganharam id
  estável do slug do ícone/exemplo — nunca do nome exibido.
  Geradores (armas/kugutsu) e a fonte (`tools/identidade-icones-v3180.mjs`,
  idempotente) mantêm; compêndio **1.8.2** recompilado em LevelDB e
  validado (468 entradas/28 packs, 0 sem snsId).
- **Ícones aura 166 → 46**: ligados a arte já existente por origem
  (arte do hijutsu/clã pai), categoria (aptidões Gerais/Manobra) e
  poder (efeito da natureza). Sem arte nova inventada: os 46
  restantes são clãs sem emblema no acervo (só Uchiha/Uzumaki têm).
  Ratchet novo: aura 46, semSnsId 0.
- **en.json é fallback honesto**: marcado no `system.json` (nome do
  idioma + descrição) — o texto continua em português, sem tradução
  fingida. `lang/en.json` não foi traduzido nesta onda.
- **Migração nº 3** (`identidade-snsid-explicita`): aviso prévio ao
  mestre antes de migrar + relatório por ator sussurrado só ao
  mestre ao final; carimba `system.snsId` onde já derivável.
  Sem reorganização de packs/ids nesta onda — `uuidRedirects`
  desnecessário (nenhum pack renomeado/movido, nenhum `_id` mudou).
- **Chat dano/fluxo payload v1**: flags tipadas com histórico de
  eventos (`criado`/`aplicado`/`desfeito`), sem HTML anexado;
  cartões legados sem `v`/`historico` continuam funcionando.
- **Anti-card-forjado**: aplicar dano e resolver defesa conferem o
  autor da mensagem × atacante/defensor declarados — autor precisa
  controlar um dos dois ou ser o mestre. Exceção documentada:
  macro executada pelo mestre autora como mestre (permitida);
  macro de jogador só vale para atacante que ele controla.

## v3.17.0 — Onda 8 atores/criação/privacidade (local, NÃO publicado)

- **PdM por ator** (LB p. 280–281): modo completo/simplificado/
  capanga + estilo no NPC. Simplificado sem distribuir perícias
  (teste e exibição usam o atributo; Vitalidade/Chakra ajustáveis).
  Capanga só marca e exibe os ajustes do livro (precisão 3+NC, dano
  NC−3, 1 Vitalidade, sem crítico/oportuno contra não-capanga,
  falha automática com exceção Parceiros) — motor não impõe.
- **Invocação NC<4** sem pontos (LB p. 225–226) e nasce com
  Vitalidade/Chakra cheios; **marionete abre na aba Kugutsu**.
- **Conferência de criação somente leitura** no modo Editar
  (checklist `validarCriacao()` + resumo): gasto mínimo criação e
  evolução (LB p. 27, 31–32, sem PP), 3 aptidões gratuitas por
  contagem, Ryos iniciais × atuais (LB p. 126), selo "Estudante da
  Academia — sem PP" no cabeçalho com aviso se houver PP gasto.
- **Privacidade**: rolagem informativa respeita o seletor do núcleo
  (`core.messageMode` gm/blind/self); card transacional (proposta/
  botão que outro clica) continua público.
- **Leitura do jogador** (client): fonte 100/112/125%, densidade,
  contraste e movimento com padrão do SO (`prefers-contrast`/
  `prefers-reduced-motion`). Sem personalização de HUD tema/abas.
- **Picker de compêndio filtrado** por livro/categoria/clã/NC,
  reusando o índice dos packs; adicionar = mesmo caminho do arrastar.
- Testes: test-v3170-onda8 8/8 (0/8 antes); core 9/9, motor 15/15,
  build 9/9; Ondas 1–7/HUD só versão superada.
- Pacote local release-v3170/ (build-seco; downloads na futura tag
  v3.17.0). Prévia previa-ficha-v3170-pdm-conferencia-20261220-013713.html
  (PNG não gerado: sem Chromium nesta sessão). Nada publicado; não
  verificado ao vivo no Foundry. Publicar só com a palavra expressa
  de Ricardo para a v3.17.0.

## v3.16.0 — Onda 7 genjutsu/economia/invocação (local, NÃO publicado)

- **Genjutsu**: vínculo "sob genjutsu" guardado na condição
  direcionada da vítima (origem/conjurador, fonte/tipo, custo, Dif
  de resistência, tentativas de Notar, já-notou). Card sussurrado só
  para mestre + conjurador (menor revelação); vítima só entra no
  sussurro após notar. **Notar** oferecido no card: Inteligência Dif
  resistência −1, −1 acumulativo por tentativa (LB p. 235; Fascinar
  p. 80 — sucesso liberta o Fascinar). **Kai** sobre o vínculo
  (LB p. 124): em si sem teste/custo após notar; em outro, teste
  Espírito/Inteligência contra a Dif guardada (sem reduções de
  Notar; Ilusão Profunda +1 extra, LB p. 74) e custo = custo do
  genjutsu. Quebra por dano só **informa** no card de resultado
  (Compulsão Magen ≥ 2× custo, LB p. 235; Fascinar qualquer dano,
  LB p. 80) — nunca liberta automático. Avaliar Genjutsu geral
  continua fora. Sem contar turnos/ações (2º turno é da mesa).
- **Economia assistida** (sem loja/Bingo): total de Ryos derivado
  (mãos + guardados) na aba Equipamentos; comprar pelo preço do
  item debitando do total e vender por metade (LB p. 126), card +
  desfazer por delta (Ryos e quantidade); item da vila
  (`origemAquisicao: "vila"`) avisa ao vender, sem bloquear.
  **Recompensa de missão D–S** (LB p. 286–287): calculadora credita
  participantes escolhidos (valor + bônus/membro a menos que 4),
  card + desfazer em todos; divergência "≈20% do custo" registrada,
  não resolvida. **Patente militar** é campo do mestre, separada do
  nível shinobi derivado do NC só leitura (LB p. 28); sem promoção
  automática.
- **Invocação**: retorno a Vitalidade 0 oferecido no card de dano e
  dispensa sem token (ficha fica, marca retornada na cena) com
  desfazer da marca; uso/chakra não são devolvidos (não consta
  devolução; cancelada não repõe na cena, LB p. 225).
- Testes: test-v3160-onda7 10/10 (0/10 antes); core 9/9, motor
  15/15, build 9/9; Ondas 1–6 só versão superada.
- Pacote local release-v3160/ (build-seco; downloads na futura tag
  v3.16.0). Nada publicado; não verificado ao vivo no Foundry.
  Publicar só com a palavra expressa de Ricardo para a v3.16.0.

## v3.15.0 — Onda 6 meta/gates (local, NÃO publicado)

- **Meta de controle** (LB p. 72): Potencializar (LB p. 74:
  área/alcance ×2 ou dano base +1), Técnica Elevada (+2 Dif de
  Perícia, LB p. 75), Técnica Poderosa (grau +0,5, LB p. 75),
  Técnica de Controle de Chakra (−3 custo mín. 1; −1 dano/dureza/
  Dif, GAS p. 38–39), Técnica de Impacto (instantânea; Vigor Dif
  comum −2 ou Caído, GAS p. 39) e Domínios Simples/Mecânico
  (GAS p. 35–36). Botão no HUD e na ficha onde há posse, estado
  ativa → próxima técnica, expira ao usar, clicar de novo cancela;
  só parâmetro estruturado/conhecido. Meta × Domínio no mesmo
  parâmetro: vale o maior, não soma (empilhamento não consta —
  TODO). Domínio Simples dura a cena (1 escolha/cena); Mecânico só
  com mecanismo confirmado no uso. Técnica Eficiente continua só
  no card de dano pós-acerto (LB p. 74), sem estado duplicado.
- **Gates**: Ninja Médico trava Iryou sem a aptidão antes do custo
  (requisito fechado, LB p. 75/120); Envenenar Arma valida posse e
  o limite 3 armas/30 projéteis por dose (GAS p. 40; dose = TODO
  assistido); Perícia Inata oferece re-rolagem no card de
  perícia/Concentração/Combate Próximo/Avaliar, sem impor e sem
  falha crítica (LB p. 76; Avaliador concede em Concentração).
- **Duro de Matar** (LB p. 75) ofertado no card de dano quando o
  dano zeraria a Vitalidade (não em crítico, 1×/dia, teto ao
  aplicar) e **Réplica Enganadora** (LB p. 82) ao falhar a defesa
  simples por ≤2 em CC/projétil (4 de chakra, clone recebe o
  ataque, limite/cena por nível; token é da mesa). Sem impor,
  sem lembrete de regra.
- **Canhão restrito pelo motor comum** (LB p. 95): 13 origens
  transcritas dos textos locais/catálogo (Dokujutsu, Hibon/Kami/
  Kikai Ninpou, Senninka, Mokuton, Hyouton, Yonbi Youton, Jiongu,
  Kibaku Nendo, Tubos de Ar/Ototon, Elementos Irrestritos/Zetsu,
  Suika) com dano adicional/alcance onde constam e TODO onde não
  constam; só roteia efeito já escolhido/conhecido ou concedido
  no Nv 1 (Senninka/Jiongu), com meta/Técnica Eficiente do motor.
- Testes: test-v3150-onda6 19/19 (0/19 antes); core 9/9, motor
  15/15, build 9/9; Ondas 1–5 só versão superada.
- Pacote local release-v3150/ (build-seco; downloads na futura tag
  v3.15.0). Nada publicado; não verificado ao vivo no Foundry.
  Publicar só com a palavra expressa de Ricardo para a v3.15.0.

## v3.14.0 — Onda 5 condições (local, NÃO publicado)

- **Fintado expira e consome** (LB p. 263, 277): expira no fim do
  próximo turno de quem fintou (expiração ancorada nas flags +
  duração nativa até esse fim de turno; leitura ignora o expirado e
  o hook de combate apaga, sem lembrete) e é consumido no próximo
  ataque do beneficiário contra a vítima (fluxo e ataque direto,
  acertando ou não, mesmo com Desaparecer anulando o −2).
- **Duração âncora na vítima** (LB p. 253): turnos informados contam
  pelos turnos de quem sofre — 1º turno é o da vítima em curso ou o
  próximo dela; duração nativa/`start.combatant` até o fim daquele
  turno e badge do HUD conta turnos da vítima.
- **Penalidades de condição no ataque/teste** (catálogo LB
  p. 276–278; defesa já tinha): Caído CC −3 (só corpo-a-corpo),
  Fatigado −1/Exausto −3 (mais grave substitui), Impedido/Agarrado
  −1 uma vez, Ofuscado −1 ataque+perícia/atributo, Debilitado
  −nível (1–3 quando o dado existe na flag `nivel`), Amedrontado
  −1 + nota "não pode atacar" (sem veto). Nota no cartão/rótulo e
  mesmo teto −3/−2 da defesa, sem duplicar. Teste genérico via
  `rollAtributo`/`rollPericia` (ficha/HUD).
- **Deslocamento derivado**: Lento metade, Impedido/Agarrado 0
  (informação derivada + nota; token continua manual).
- **Derivados só leitura**: Inconsciente⇒Indefeso e
  Aterrorizado⇒Atordoado (catálogo) — sem AE próprio; HUD mostra
  como informação derivada.
- **Fatigado 2×⇒Exausto** (cadeia LB p. 276–278 no estudo de
  condições): aplicar Fatigado em quem já está Fatigado marca
  Exausto (renovação de duração não evolui). Exausto+Fatigado⇒
  Inconsciente: TODO, não implementado nesta onda.
- **Origem UUID**: condições novas guardam uuid de origem/
  beneficiário/alvo e `origin` nativo do AE; legado só com
  `actorId` continua casando.
- Testes: test-v3140-onda5 14/14 (1/14 antes); core 9/9, motor
  15/15, build 9/9; Ondas 1–4/HUD só versão superada.
- Pacote local release-v3140/ (build-seco; downloads na futura tag
  v3.14.0). Nada publicado; não verificado ao vivo no Foundry.
  Publicar só com a palavra expressa de Ricardo para a v3.14.0.

## v3.13.0 — Onda 4 qualidade/compêndio (local, NÃO publicado)

- Validador do compêndio: `compararLevelDb` compara VALORES do
  LevelDB compilado × `.db` fonte documento a documento (CLI
  `--leveldb`; só normaliza os defaults `effects: []`/`items: []`
  que o compilePack materializa) — 468 entradas/28 packs, 0
  divergências. Contagem de fonte estrita (só `system.fonte`) ao
  lado da frouxa histórica (`Fonte:` na descrição conta): antes
  131 estrita × 78 frouxa. Ratchets novos: órfãos de ícone,
  retrato padrão, fonte estrita e description do módulo.
- 53 `Fonte:` que só viviam na descrição promovidos mecanicamente
  para `system.fonte` nos `.db` fonte (cópia do que a descrição já
  dizia, nenhuma página inventada; descrição intacta) e LevelDB
  recompilado: estrita 131→78, frouxa segue 78, 468/28. Dado do
  compêndio mudou ⇒ compêndio v1.8.1.
- Validador i18n novo (`tools/validar-i18n-v3130.mjs`, só
  relatório + ratchet, nunca falha): paridade pt-BR 765 × en 765,
  736 valores idênticos (96,2% — traduzir en fora do escopo), 440
  referenciadas, 0 inexistentes, 325 sem referência, prefixos
  dinâmicos detectados (`SHINOBI.X.${...}` cobre as chaves sob ele;
  hoje nenhum no código).
- API: `game.shinobi.validarCriacao(ator)` e
  `game.shinobi.resumoCriacao(ator)` delegam aos métodos do ator
  que a ficha já usa (só leitura).
- Description do `module.json` do compêndio encurtada:
  1246→227 caracteres (changelog fica no README; ratchet 300).
- Settings de mundo (regras opcionais + Pontos de Poder por NC)
  ganham `onChange` que re-prepara e re-renderiza só o que está
  aberto (fichas de ator renderizadas + HUD); `versaoSchema` não.
- Ícones: os 52 órfãos de `icones/poderes-comuns/` ligados como
  ícone do efeito — mapa explícito `ICONES_EFEITOS_COMUNS`
  (74 efeitos, arte existente, sem arte nova) anexado ao catálogo;
  item de efeito criado pelo diálogo/HUD nasce com o ícone do
  efeito em vez da aura genérica. Órfãos 55→3 (restam 3 duplicatas
  em `icones/armas/`, TODO). Retrato padrão medido: 26.
- Fora do escopo (não feito): snsId no schema, economia, traduzir
  en, CI do repo, conteúdo dos clãs vazios.
- Testes: test-v3130-onda4 10/10 (1/10 antes); core 9/9, motor
  15/15, build 9/9; Ondas 1–3 e HUD v3.9.2 só falham asserts de
  versão superada. Validador compêndio sem erros + `--leveldb`
  0 divergências; validador i18n relatório acima.
- Pacote local release-v3130/ (build-seco; sistema 3.13.0, 135
  arquivos; compêndio 1.8.1, 482 arquivos/468 entradas/28 packs;
  downloads na futura tag v3.13.0). Nada publicado.
- TODO: teste ao vivo no Foundry (onChange das settings com ficha/
  HUD abertos, ícone do efeito criado, API de criação em macro).
  Publicar só com a palavra expressa de Ricardo para a v3.13.0.

## v3.12.0 — Onda 3 automação (local, NÃO publicado)

- Ações disponíveis/execução: `acoesDisponiveis(ator)` pura
  (automacao.mjs — posse por identidade do item/escolha do
  container, sem passiva/controle/fora-do-HUD, sem avaliar
  gate/custo) e `ator.executarAcao(actionId|snsId, opts)`
  delegando os fluxos existentes (modo → ativar/desativarModo,
  efeito/básico → item.usar, aptidão/restrito → usarDescritor),
  sem mudar gate nem custo. Hooks `shinobi.preUsarAcao` /
  `shinobi.posUsarAcao` só notificam (retorno ignorado, sem
  veto). Expostos em `game.shinobi` (API que já existia) junto
  de `breakdownPassivas`/`validarModificadores`.
- CON-20 identidade: `temTalentoId(ids, nomeLegado)` (config.mjs,
  puro) substitui a busca por nome onde o catálogo tem id
  (documents/HUD/ficha/derivados); item com id casa só pelo id,
  nome só é fallback legado de item sem id. Juuinka unificado:
  "Juuinka Ichi" e "Juuinka - Ichi" resolvem o mesmo id
  (normalização de hífen). Restam por nome só Deus do Trovão e
  Usar Arma: Leque Gigante, sem id no catálogo.
- Modificador lite somente leitura: vocabulário fechado de
  seletor (105)/predicado/empilhamento validado nos descritores
  existentes (`validarModificadores`, integrado a
  `validarDescritores`) — erro só estrutural, dado atual passa
  inteiro, sem motor de meta-empilhamento. Breakdown visível
  das passivas que já somam (Reflexos/Intuição/Mobilidade/
  Bloqueio Ambidestro) no tooltip existente da ficha, só quando
  o bônus atual é exatamente o valor do modificador; nenhum
  número muda.
- Escolhas restritas: aviso somente leitura na ficha do
  container (Poderes) a partir de `resolverEscolhasRestrito`
  (órfã/acima do nível aparece; nada grava, apaga ou bloqueia).
- Invocação: usos/cena de Kuchiyose persistidos na flag do ator
  `usosKuchiyoseCena` (sobrevive a recarregar; reset de cena
  limpa), card direto com delta (chakra + uso) e Desfazer pelo
  claim existente. Sem token/ownership.
- Cura/descanso direto (R05A, sem proposta): Iryou, In'yu
  Shoumetsu, Descanso e Recuperação Acelerada postam card com
  delta real aplicado (limitado aos máximos) e Desfazer que
  subtrai o delta — cura/dano intermediário sobrevive.
- Sem genjutsu, meta-empilhamento, sensores nem economia.
- Testes: test-v3120-onda3 11/11 (0/11 antes); core 9/9,
  motor 15/15, build 9/9; Onda 1 15/16, Onda 2 18/19 e HUD
  v3.9.2 16/18 (só asserts de versão superados). Screenshot
  previa-ficha-v3120-onda3-20261220-012215.png conferido (breakdown +
  aviso do container, sem corte).
- Pacote local release-v3120/ (build-seco; manifestos apontando
  a futura tag v3.12.0, compêndio v1.8.0). Nada publicado.
- TODO: teste ao vivo no Foundry (hooks, Desfazer dos cards
  novos, flag de usos após recarregar, tooltip com breakdown).
  Publicar só com a palavra expressa de Ricardo para a v3.12.0.

## v3.11.0 — Onda 2 design/acessibilidade (local, NÃO publicado)

- Selo vivo vetorial no lugar da foto dos Hokages (proibida por
  Ricardo em projetos futuros): espiral/anéis/losangos em SVG
  inline repetido sobre gradiente marinho→vinho no título da
  ficha (mesmos 48px/layout), nos h2 de seção e no cabeçalho de
  item. Regras mortas do HUD apagadas e assets
  faixa-cabecalho/faixa-secao/faixa-rodape/faixa-topo/
  nuvem-ornamento/rodape removidos (−196 KB; zip do sistema
  141→135 arquivos). HUD fichário aprovado intacto (sem nuvens,
  placas vetoriais Nome +/Nome −).
- Acessibilidade: foco duplo escuro+claro (tokens
  --sns-foco-escuro/--sns-foco-claro) em ficha/HUD e em todos os
  botões de chat do sistema; forced-colors na ficha/chat e
  prefers-contrast; VIT/Chakra do fichário escurecidos para
  ≥ 4,5:1 sobre o pior fundo do gradiente; alvos
  recolher/+-/Jogar-Editar ≥ 32px sem crescer a faixa de 48px
  (janela baixa da ficha não piora).
- Teclado/ARIA: placas do fichário sem roving tabindex (todas
  Tab, disclosure; setas continuam movendo o foco); abas da
  ficha com ids únicos por ator + aria-controls/aria-labelledby
  e setas/Home/End (ativação manual); nome do item vira botão
  real; campos de defesa do chat com aria-label; Esc fecha a
  prévia do HUD; chip de atributo só aria-expanded (sem
  aria-pressed redundante); aria-live polite discreto p/ troca
  de carta e mudança de VIT/Chakra, coalescido em 500ms.
- Responsivo: container ≤ 760px sem zoom ilegível — fichário na
  largura real, placas refluem 4+3 com nome inteiro; carta com
  max-height min(346px, 100cqh − 92px); pista de rolagem com
  fade e scrollbar no hover/focus-within.
- Sem mecânica nova. Testes: test-v3110-onda2 19/19 (1/19
  antes); core 9/9, motor 15/15, build 9/9; HUD v3.9.2 16/18 e
  Onda 1 15/16 (só asserts de versão superados). Screenshots
  novos de ficha/HUD estreito (700px)/chat conferidos.
- Pacote local release-v3110/ (build-seco; manifestos apontando
  a futura tag v3.11.0, compêndio v1.8.0). Nada publicado.
- TODO: teste ao vivo no Foundry (container-type:size do
  fichário, reflow 4+3 na janela real, foco/forced-colors no
  cliente, aria-live com leitor de tela). Próximo sugerido:
  Onda 3 do registro de melhorias contínuas.

## v3.10.0 — Onda 1 de melhorias contínuas (local, NÃO publicado)

- Segurança/XSS: `htmlFields: ["descricao"]` nos 4 tipos de Item
  (equipamento, hijutsu, jutsu, talento); descrição do item sem
  triple-stache (escape do Handlebars, quebras via pre-wrap);
  diálogo de poder e motivo/nota do prompt de defesa escapados.
- Condição vigente: helper único `condicaoVigente`
  (!disabled && !isExpired && !isSuppressed, fallback duração
  restante > 0) em _condicaoAtiva, direcionadas, Sangrando,
  derivados, HUD e leituras diretas de status — condição expirada/
  suprimida não conta mais como ativa.
- Chat: gate sem dado de posse não libera mais (fallback false);
  "Aplicar efeito (AE)" com claim persistido + estado consumido
  (um cartão aplica uma vez; botão trava); catch de msg.update
  avisa em vez de silenciar; poda de claimsChat com +30 dias ao
  gravar claim novo.
- Decisões de Ricardo (2026-12-19): sem override manual de
  manobra (vale só a derivação pela arma/tabela; campo antigo do
  item não libera); Shuang Gou remove o −2 em Desarmar/Agarrar/
  Derrubar (GAS p. 67, entra na Tabela de Armas; preço não
  consta); gasto mínimo de atributos vale na criação e na
  evolução (LB p. 27, 31–32) — conferência na ficha e aviso no
  chat de evolução, saindo dos pontos de atributo, sem custo
  de PP.
- Canhão comum (LB p. 95): versão sem custo nas opções
  (Shift+clique) com o poder no Nv 2+ — custo 0, dano pela
  metade, sem acumular benefícios (sem bônus elemental nem
  Capacidade); Capacidade +1 (LB p. 244) agora entra no ramo
  do Canhão e no preview (diálogo/HUD).
- Testes: test-v3100-onda1 16/16 (0/16 antes); core 9/9,
  motor 15/15, build 9/9, sintaxe de todos os módulos ok;
  HUD v3.9.2 16/18 (só asserts de versão superados) e
  test-v3300-hud já quebrava antes (export removido depois).
  Screenshot novo do HUD conferido, sem checkbox.
- Pacote local release-v3100/ (build-seco: sistema 141
  arquivos, compêndio v1.8.0 482 arquivos/468 entradas/28
  packs, manifestos apontando a futura tag v3.10.0). Nada
  publicado; publicar só com a palavra de Ricardo.
- TODO: teste ao vivo no Foundry (condição expirada no token,
  cartão de efeito consumido, Canhão sem custo pelo Shift).
  Próximo sugerido: Onda 2 do registro de melhorias contínuas.

## v3.9.3 — refino de código (publicado)

- Ponytail full, sem mudar comportamento/regra/UI: auditoria de
  duplicação, código morto e CSS legado.
- CSS: 62 blocos mortos fora (227 linhas) — gaveta de condições,
  chips/listas de condição antigos, barras/seletor do HUD antigo,
  modo hud-compacto, recursos texto/linha/ajuste, acoes-turno e
  poder-efeito-* do diálogo antigo; nenhum seletor vivo removido
  (conferido classe a classe contra o backup). Classes dinâmicas
  (pre-ok/pre-falta, carimbo-nc-digito-*, icones/condicoes/<id>.svg)
  e do núcleo do Foundry mantidas.
- JS: 3 funções órfãs fora (clampPosicaoJanela,
  nivelKurohigiEfetivo, regraOpcionalPorId — sem chamador no
  sistema, testes ou docs); escape HTML unificado em
  registro.mjs (config.escaparHtmlChat e o diálogo de uso de
  poder reusam; o diálogo ganha o escape de apóstrofo, render
  igual); classList.remove("hud-compacto") morto fora do HUD.
- Mantidos de propósito: exports documentados/testados sem uso
  interno (RECURSOS, ACTOR_TYPES, ITEM_TYPES, SUBTIPOS_ITEM,
  ORCAMENTO_HUD etc. — superfície pública/macro) e assets
  nuvem-ornamento/rodape/hachimon-tonkou (histórico/compêndio).
- Testes antes/depois: core 9/9, motor 15/15, build 9/9,
  test-v3920-hud 29/29, sintaxe de todos os módulos ok;
  test-v3930-refino 4/4 (falhava antes). Screenshot novo da
  prévia conferido, visual igual.
- TODO: reteste ao vivo no Foundry. Próximo sugerido: teste
  ao vivo das 7 cartas.

## v3.9.2 — correções do print v3.9.1 (publicado)

- Carta Padrão: 2º item cortado na horizontal — causa eram as
  grades legadas com coluna de 32px da estrela de favorito
  removida, sem reset no fichário. Ataques/básicas em 2 colunas
  e rolagens em 3, todas minmax(0,1fr); corpo da carta com
  overflow-x hidden: conteúdo cabe ou rola na vertical.
- Nuvens retiradas (Ricardo 13:26): carta pergaminho com
  moldura vermelha contínua em CSS puro, sem foto de nuvem/
  canto nem camada sobre camada; asset da moldura deletado.
  Barra e rolo mantidos.
- Rolo ligado à barra: faixa estende o clip até 46px por
  baixo do rolo, sem cobrir a placa Personagem.
- Um check só na subaba ativa: a prévia trazia "Ataque ✓" no
  texto somado ao ✓ do CSS ::after; rótulo volta a "Ataque".
- Aba "Equipamentos" inteira e sem pontinho depois do +/-:
  o nome media 69px num espaço de 63px e o "s" cortava
  (placa border 10px + fonte 14px); o pontinho era resto do
  texto original da placa fora da área apagada do asset
  9-slice (centro apagado até 20px, asset regenerado).
- Barra (print ampliado 13:32): sinal +/- fino na fonte da
  placa (grosso lia losango); placa com alfa fora do chanfro
  (RGB quadrada costurava os vãos); faixa limpa de 1 losango
  por placa, centrado (recorte trazia 2 desalinhados + resto
  de texto); fragmentos da placa vizinha apagados do rolo
  (pontinhos à esquerda de Personagem) e da seta; padding
  direito 52px, seta livre da placa Modos.
- Brechas dos cantos das placas (prints 13:34/13:37): o
  fundo pergaminho em gradiente vazava quadrado além do
  chanfro e a faixa bege atrás das placas costurava os vãos.
  Asset da placa refeito opaco só dentro do chanfro (miolo
  pergaminho + moldura, alfa geométrico fora), CSS sem fundo
  e faixa toda oliva: vão entre placas mostra o oliva, canto
  sem triângulo bege/verde nem quadrado bege.
- Botões das abas reformulados (Ricardo 13:39, qualidade
  feia): placa raster 9-slice deletada; placa vetorial em
  CSS (clip-path chanfrado, borda marrom fina + fio dourado,
  miolo pergaminho), faixa oliva/bege com losangos e seta em
  SVG. Sem pixelado/manchas em qualquer zoom; assets
  hud-placa-9slice/hud-barra-faixa/hud-barra-seta deletados.
- Testes: test-v3920-hud (print replicado em
  previa-hud-v3920.html/png, zoom dos cantos conferido).
- TODO: reteste ao vivo.
- Próximo sugerido: teste ao vivo das 7 cartas carregadas.

## v3.9.1 — protótipo HUD aprovado implementado (publicado)

- Protótipo Handlebars aprovado por Ricardo (2026-12-19,
  prototipo-hud-handlebars/REFINO.md ciclos 9-12) portado para o
  sistema substituindo as camadas legadas v3.8.x/v3.9.0 do CSS
  (507 linhas fora, bloco único), sem empilhar.
- Barra pergaminho 880: rolo foto com corda/borlas fora do clip,
  faixa real com losangos pintados, seta foto, 7 placas iguais
  9-slice recorte real, fechada Nome +, aberta Nome −, sem
  símbolo antes/sem encolher, Equipamentos inteiro.
- Carta 700 bege quente, borda vermelha, nuvens foto inteiras
  majoritariamente para fora dos 4 cantos (só a cauda cruza a
  moldura), atrás do conteúdo.
- Personagem real preservada: nome/NC, VIT verde/Chakra azul com
  ícones foto, 7 atributos + Carisma/Manipulação clicáveis
  (perícias/defesas nas vistas existentes), Deslocamento +
  olho/AdO, recursos extras, condições só ícone, descanso.
- Janela 880×438 centrada na área útil sem sidebar, escala
  inteira pela largura (100cqw) em área menor, sem fundo atrás,
  clique passa fora de carta/barra, hotbar livre (reserva 76px).
- Testes: test-v3910-hud 52/52 (reprodução 25/52 antes), core
  9/9, motor 15/15, build 9/9; prévia previa-hud-v3910.html/png.
- TODO: reteste ao vivo no Foundry (janela real, sidebar,
  personagem carregado nas 7 cartas).
- Próximo sugerido: teste ao vivo das 7 cartas e corrigir o
  que aparecer.

## v3.9.0 — novo design do HUD (publicado)

- Barra de abas pergaminho igual à imagem de Ricardo: rolo
  com corda vermelha à esquerda (foto derivada), faixa
  verde-oliva com losangos e ponta, botões-placa bege
  Personagem/Padrão/Movimento/Parcial/Completa/
  Equipamentos/Modos; minimizada nome ＋, aberta nome −.
- Carta pergaminho bege de bordas vermelhas com nuvens
  vermelhas nos cantos (fotos derivadas das imagens, sem
  texto baked) em todas as cartas; sem fundo atrás, carta
  justa ao conteúdo, hotbar livre.
- Personagem igual à imagem: NC, VIT verde, Chakra azul,
  FOR/DES/AGI/PER/INT/VIG/ESP, Carisma/Manipulação,
  Deslocamento e olho/AdO, sem perder recursos extras,
  condições, defesas e perícias existentes.

## v3.8.6 — correções do teste ao vivo v3.8.5 (publicado)

- Sem fundo atrás do fichário (só carta + abas, igual ao
  protótipo): fundos bege herdados do layout compacto
  desligados; carta translúcida e justa ao conteúdo, conteúdo
  no topo, sem área vazia acima das seções.
- Primeira ativação com HUD renderizado sem carta aberta abre
  o painel (não alterna para fechar); abrir garante carta
  aberta mesmo com minimizada lembrada.
- Posição reserva a hotbar do núcleo (não sobrepõe).
- Aba minimizada mostra nome + ＋ sem truncar em todas as
  cartas (print Ricardo); aberta segue nome −.
- Modos: texto de vazio não contradiz os botões básicos
  visíveis; subabas sem ícone engolindo o rótulo.
- Paleta de condições do Token HUD (ícones pequenos, sem
  rótulo) é do núcleo: registramos nome/ícone por condição,
  sem seletor nosso sobre a paleta.

## v3.8.5 — correções do teste ao vivo v3.8.4 (publicado)

- Recolher/expandir a sidebar recentraliza de verdade: o rAF
  imediato media a sidebar ainda na animação de largura;
  agora espera a transição terminar (400 ms).
- Estado vazio diz o motivo: nenhum poder comprado, grupo de
  Equipamentos vazio (visível, não só tooltip) e personagem
  sem itens comprados. Ação em seção recolhida (Manobras)
  não conta mais como vista vazia.
- Ícones dos tiles voltam: o shorthand `background` do tile
  apagava o `background-image` do glifo (quadrado escuro vazio
  em Modos); virou `background-color`.
- Conferido sem mudança: desselecionar fecha o HUD (decisão
  v2.26.2); sidebar Chat sem fundo e ícone de condição no
  token são do núcleo (nenhum seletor nosso; SVG da condição
  já é quadro cheio).

## v3.8.4 — correções do teste ao vivo v3.8.3 (publicado)

- Token órfão não-vinculado não abre mais o HUD: o ActorDelta
  mantinha `token.actor` completo com o ator base apagado; a
  guarda agora confere `document.actorId` em `game.actors`,
  vinculado ou não (sintético válido continua abrindo).
- Minimizado sem fantasma borrado (`backdrop-filter` do núcleo
  desligado na janela transparente) e aba minimizada estreita,
  só ícone.
- Tooltip nativo preso (condição/Close) desativa ao trocar de
  carta/fechar; recolher/expandir a sidebar recentraliza o
  fichário; abrir o HUD abre carta, não só a faixa de abas.
- Subaba vazia de Modos/Equipamentos continua visível
  desabilitada (decisão v3.5.1), agora com o motivo no
  title/aria-label; subabas sem quadrado de ícone vazio e
  selos da condição dentro do tile, sem corte.

## v3.8.3 — correções do teste ao vivo v3.8.2 (publicado)

- Causa do HUD no fluxo empurrando a sidebar: `frame:false`
  (v3.8.1) removia a estrutura de janela do núcleo
  (`.application` absoluta + `.window-content`); a raiz caía no
  flex da interface. Frame de volta (núcleo posiciona fora do
  fluxo, 780×340 embaixo centrado na área útil), header
  escondido por CSS e raiz/conteúdo transparentes — visual sem
  fundo/faixa igual ao protótipo, clique só em carta/abas.
- Classes do Fichário desde o `DEFAULT_OPTIONS` (primeiro paint).
- Prévia/tooltip some ao trocar/minimizar carta e ao fechar.
- Token órfão (vinculado a ator apagado) não abre o HUD.

## v3.8.2 — correções do teste ao vivo v3.8.1 (publicado)

- Janela do Fichário fora do fluxo da página: `frame:false` com
  `positioned:true` (ApplicationV2 v14), posição fixa embaixo e
  centrada na área útil sem a sidebar, 780×340 igual ao
  protótipo; não empurra mais a sidebar nem cobre as abas.
- Janela transparente não bloqueia a cena (`pointer-events:none`
  na raiz/conteúdo; só carta e abas clicáveis), sem fundo.
- Carta/abas 760px centradas, sem esticar à direita; rolagem
  interna no corpo/painel (Manobras não cortam mais).
- Personagem mostra recursos/atributos; carta vazia mostra
  estado vazio visível e a caixa Nível usado aparece nas vistas
  de poder mesmo sem poder comprado.
- Recolher seção volta a recolher (regra que desfazia o
  `display:none` deletada); tooltip/prévia com texto escuro
  legível no pergaminho.
- Movimento mantém Ataque/Manobras/Poder (decisão v2.94, subabas
  por custo de ação — não é resíduo da Padrão).

## v3.8.1 — correções do teste ao vivo do Fichário (publicado)

- Sem fundo/moldura: só carta + abas sobre a cena, igual ao
  protótipo; janela justa 780×340, conteúdo transparente.
- Grade antiga 366px não prende mais o fichário na coluna direita:
  carta/abas ocupam a janela, sem metade vazia nem truncamento.
- Minimizar carta mantém as abas embaixo; minimizada só ícone.
- Movimento não abre forçado em Ataque vazio; vista sem ação
  mostra estado vazio. Subabas por custo mantidas (decisão v2.94).
- Recolher seção pequeno, sem pílula preta; reabrir HUD em 1 clique
  (toggle pelo estado real, não pelo ativo velho do controle).


## v3.8.0 — HUD Fichário (publicado)

Escolha de Ricardo em 2026-12-18 (protótipo
`prototipo-hud-fichario.html`), com Ponytail full. Compêndio
continua **v1.8.0**. Latest segue v3.5.0; v3.5.1 push sem
release; v3.6.0/v3.7.0 locais absorvidos. Sem publicar/push.

- **Fichário**: cartas Personagem/Padrão/Movimento/Parcial/
  Completa/Equipamentos/Modos com abas escalonadas embaixo e só a
  mais recente aberta acima; fechadas mostram só a aba, sem corpo
  vazio nem container/fundo fantasma. Abrir fecha a anterior;
  clicar na aba aberta minimiza; clicar na minimizada (＋, borda
  tracejada) restaura e abre; várias minimizadas coexistem,
  lembradas por ator (`hudApresentacao.cartasMinimizadas`). Sem
  minimizar o HUD total. Setas/Home/End só movem o foco.
- **Sem faixa superior, sem busca e sem favoritos no HUD**:
  handlers/estado/templates/CSS/chaves de idioma mortos deletados
  (combat-hud 6050→~5000 linhas, fluxo-uso 538→~380). A flag
  legada de favoritos do ator não é lida nem apagada; arrastar
  ação p/ hotbar continua.
- **Personagem**: Vida/Chakra/Absorção/PK e extras só números
  (sem barras), condição só ícone informativo (ativação pelo
  token), atributos/sociais clicáveis, deslocamento e oportunos.
- **Subabas**: Padrão/Movimento Ataque/Manobras/Poder;
  Parcial/Completa só **Ações** (mesmas partes de sempre, nenhuma
  ação existente some — poder por origem volta a aparecer nelas);
  Modos Manobra/Poder/Aptidão e Equipamentos
  Armas/Utilitários/Consumíveis como antes.
- **Nível usado** só nas vistas de poder existentes (subaba Poder
  e Parcial/Completa com poder visível), caixa única,
  estado único por ator, clique direto e Shift+clique = opções.
- **Revisão v3.8.0 corrigida**: carta minimizada do novo ator não
  reabre ao trocar de token; estado secundário da sessão não
  atravessa atores; origem de poder vazia some; decisões sem
  busca/favoritos/indicador de ações superados.
- **Achados v3.7.0 corrigidos** (teste reproduzindo → causa →
  correção, `test-v3800-hud.mjs` 14/51 antes): nível herdando o
  ator anterior (caixa sem carimbo + chave por nome/id; agora
  carimbo por uuid e chave uuid primeiro); setas restaurando
  minimizada (seta clicava; agora só foco); minimizar durante
  busca/atributo invertendo o estado (mínimo suspenso; busca saiu
  e atributo é sub-estado da carta aberta); docs contraditórios
  (v3.5.1 não é publicado; ID A12 duplicado virou A12c).
- **Visual**: fotos reais `assets/design/faixa-cabecalho.webp`
  (cabeçalho da carta) e `faixa-secao.webp` (abas); CSS só
  estrutura/legibilidade. Janela 800×360, teto 96vw.
- **Regras**: separações por custo de ação LB p. 254–255; nível
  usado/custo de chakra LB p. 84–86; condição só pelo token e
  Agarrar com a mesa (decisão 2026-12-17). Sem alvo/ações
  contadas/iniciativa no HUD.
- **Teste em 5 passos**: 1) abrir o HUD e conferir carta Padrão
  aberta + 7 abas embaixo, sem faixa/busca/favoritos; 2) abrir
  Modos (Padrão fecha), minimizar Modos pela aba, minimizar
  outra carta e restaurar uma; 3) Padrão › Poder: digitar nível
  3, clicar Canhão sem diálogo, Shift+clique abre opções;
  4) Personagem: números/condição/atributos, clicar atributo e
  rolar; Parcial › Ações com as ações de sempre; 5) trocar de
  token e conferir nível/minimizadas do outro ator, sem herdar.
- **TODO/próximo**: reteste ao vivo no PC (personagem carregado,
  nomes longos, janela estreita, minimizar/restaurar, troca de
  ator) e só então publicar com liberação de Ricardo.

## v3.7.0 — HUD Deck de Cartas + minimizar cada carta (local, superado pela v3.8.0)

Escolha de Ricardo em 2026-12-18: organização **3 Deck de Cartas**
da prévia de 5 organizações, com opção de minimizar/restaurar cada
carta. Compêndio continua **v1.8.0**. Publicação e reteste ao vivo
aguardam liberação dele. Implementação com a skill **Ponytail
(full)** — regra permanente de Ricardo a partir de 2026-12-18:
usar Ponytail sempre que mexer no sistema.

- **Mão de cartas na base**: Personagem + Padrão, Movimento,
  Parcial, Completa, Equipamentos e Modos (separações reais de
  sempre, LB p. 254–255). Carta aberta expande com divisões
  Ataque/Manobras/Poder ou subabas de Modos/Equipamentos e o
  painel; as outras viram lombadas com ícone + título vertical.
  Sem organização paralela nem opção/config de layout: barra de
  abas e favoritos do topo do painel foram removidos.
- **Minimizar cada carta**: botão −/+ próprio por carta
  (`aria-expanded`, foco volta ao controle), lembrado por ator na
  flag `hudApresentacao.cartasMinimizadas` existente. Minimizada
  vira lombada estreita (36px) com ícone/título e restaurar;
  clicar na lombada de carta-aba minimizada restaura e abre.
  Busca/atributo expandem a carta host sem apagar o estado
  lembrado.
- **Faixa fixa fora das cartas**: busca, caixa única **Nível
  usado** (v3.6.0, vazio = máximo, Shift+clique = opções) e
  favoritos (teto 4) sempre visíveis — minimizar nenhuma carta
  os esconde. Favorito a 1 clique de qualquer carta; o original
  no painel some p/ não duplicar.
- **Cliques** (arma na carta Padrão/Ataque aberta / Canhão
  favorito ou Poder / modo / equipar): **1/1/1/2** — equipar é
  carta Equipamentos → botão; modo é carta Modos → toggle
  (2º clique desliga). Clique direto e diálogo só p/ escolha
  real, como antes; handlers/mecânicas intactos.
- **Medidas**: janela 980×320 (prévia 940×~260 + faixa fixa e
  cabeçalhos reais), teto 96vw — não ocupa a base inteira em
  tela larga; personagem 300px, carta aberta flexível, lombada
  46px, minimizada 36px. Sem rotação das cartas da prévia
  (transform cortava foco/ellipsis no Foundry); forma de carta
  por raio/sombra/lacre Pergaminho de Missão. Janela estreita:
  ≤760px painel 1 coluna e favoritos em linha própria; ≤560px
  mão rola na horizontal. VIT/CHAKRA só números, condição só
  ícone informativo (ativação pelo token), sem
  Agarrar/Escapar/alvo/contagem de ações/iniciativa/barras.
- **Teste em 5 passos**: 1) abrir o HUD com personagem carregado
  e conferir a mão (Personagem + Padrão aberta + 5 lombadas) e
  a faixa busca/nível/favoritos; 2) clicar numa arma e num
  favorito Canhão (1 clique cada, sem diálogo de nível);
  3) minimizar Personagem e Padrão, conferir lombadas e que
  busca/nível/favoritos seguem visíveis, restaurar pelos +;
  4) abrir Modos (toggle liga/desliga) e Equipamentos → equipar;
  5) fechar/reabrir o HUD e conferir cartas minimizadas
  lembradas; buscar um poder e limpar (volta à carta anterior).
- **Validação local**: `test-v3700-hud.mjs` 50/50 (antes 15/33);
  v3.5.0 71/71, v3.5.1 36/36, v3.6.0 33/33, v3.4.0 15/15,
  v3.3.0 HUD/core/motor/build ok; sintaxe de todos os módulos
  ok. Pacote local em `../release-v3700/`. Sem teste ao vivo.
- **TODO/próximo**: reteste ao vivo no PC (personagem carregado,
  nomes longos, janela estreita, minimizar/restaurar cada carta)
  e só então publicar v3.7.0 com liberação de Ricardo; medir
  DOM/performance reais do Deck nesse reteste.

## v3.6.0 — caixa de nível usado no HUD (local, não publicado)

Pedido de Ricardo em 2026-12-18. Compêndio continua **v1.8.0**.
Publicação e reteste ao vivo aguardam liberação dele.

- Caixa única **Nível usado** na linha da busca do HUD: digite uma
  vez e clique no poder — sem diálogo de nível a cada uso. Vazio =
  máximo comprado de cada poder. Vale p/ Poder, busca, favoritos e
  efeitos restritos; lembrado por ator (`hudPadroes`).
- Nível preso a [mínimo do efeito, comprado] sem popup; tile,
  favorito e prévia já mostram Nv/custo (e dano base no comum).
  Shift+clique continua abrindo opções, já no nível da caixa.
- Sequência Canhão/poder: antes clicar → diálogo → confirmar →
  defesa/card; agora (nível já na caixa) clicar → defesa/card.
- Teste em 5 passos: 1) digitar 3 na caixa; 2) clicar Canhão e
  conferir custo/dano Nv 3 sem diálogo; 3) limpar a caixa e clicar
  de novo (máximo); 4) favoritar/buscar o poder e usar pelo topo;
  5) Shift+clique abre opções no nível da caixa.

## v3.5.1 — correções do teste ao vivo v3.5.0 (push sem release)

Correção a partir do teste ao vivo no Foundry v14.370. O código
entrou em main, mas **não há release**: Latest segue v3.5.0 e o
Foundry não vê a v3.5.1 (Ricardo segurou em 2026-12-18).
Compêndio continua **v1.8.0**. Cada bug seguiu teste reproduzindo
(`test-v3510-hud.mjs`, 8/36 antes) → causa confirmada → correção.

- Banner `Part "condicoes"`: hooks ainda pediam a parte removida;
  removido dos renders e render parcial agora filtra parte legada.
- Esquerda: VIT/CHAKRA em `minmax(0,1fr)`, atributos em grade
  regular de 4 colunas, sem vazamento na borda.
- Subabas Modos/Equipamentos sempre em 3 terços iguais; vazia fica
  visível desabilitada, sem abrir painel vazio; rótulos em português.
- Busca/favoritos: equipamento favorável; caminho no favorito e no
  chip passivo; identidade do favorito ignora caminho transitório
  (persistência/estrela); × alinhado; teto só quando estoura.
- Contador recalculado depois de aba/divisão/subaba; limpar busca
  restaura aba+divisão anteriores. Desarmado visível conta, oculto não.
- Acelerado/Super Acelerado conforme LB p. 205 (+2/+4 iniciativa,
  Agilidade dobrada no deslocamento, finta acelerada/super); tooltip
  sem texto interno/página; condição sozinha dobra o deslocamento.
- Sem quadrado de ícone vazio em subaba/estrela/×; contador alinhado.
  Abas principais na base, abaixo da busca, são o desenho vigente.
- Teste em 5 passos: 1) abrir HUD 2× sem banner; 2) conferir
  CHAKRA/atributos e subabas em terços; 3) buscar kunai/acuidade,
  favoritar e reabrir; 4) Manobras contador = botões visíveis;
  5) limpar busca volta à vista anterior e Acelerado pelo token
  mostra tooltip limpo.

## v3.5.0 — organização/formatação do HUD (publicado)

Incremento pedido por Ricardo em 2026-12-17 e publicado como Latest
na mesma data.
Compêndio continua **v1.8.0** (468 entradas, 28 packs), sem mudança.
Estudo: `../estudos/estudo-organizacao-layouts-hud.md`; auditoria:
`../estudos/auditoria-layout-hud-v340.md`; prévia:
`../previa-hud-layout-v350.html`.

- **Layout/formatação**: tokens fechados de fonte/gap/altura/foco sobre
  o material Pergaminho de Missão / tinta e lacre; números tabulares;
  tile 36px, navegação 32px; hover sem deslocar; foco em dois tons;
  container nomeado `hud` em 700/560px; esquerda sem corte silencioso.
- **Subabas unificadas**: Ataque/Manobras/Poder,
  Manobra/Poder/Aptidão e Armas/Utilitários/Consumíveis usam o mesmo
  componente claro, ativa em lacre com ✓. Modos/Equipamentos ocupam
  largura inteira com grade interna de 2 colunas; subaba vazia some e
  Modos lembra a última subaba na sessão.
- **Condições só pelo token**: botão/gaveta e clique manual de
  condição removidos do HUD. Condição ativa é só ícone informativo com
  `title`/`aria-label`, contador e turnos; ativar/desativar manualmente
  somente pelo Token HUD / Status Effects `sns-*`. Aplicação
  automática, duração, contador e expiração continuam.
- **Agarrar fora da automação**: Agarrar, manter, escapar, acerto no
  agarrador e Imobilizar automatizado ficam com a mesa, sem botão,
  select ou fluxo em HUD/busca/favoritos/ficha/chat/macro. Condição
  Agarrado e textos de livro/catálogo permanecem; Agarrar Agressivo e
  Imobilização continuam no compêndio, fora do HUD. Atropelar,
  Derrubar, Desarmar e Empurrar seguem automatizados.
- **Busca/favoritos/Poder**: caminho `aba › divisão/grupo`, teto
  explicado “mostrando N de M”, status sem salto, favorito do topo sem
  duplicar no resultado, chip passivo achável como informação,
  `atacarArma`/`fintar`/`manobraEspecial`/`modo` favoráveis, Poder em
  uma linha por efeito e Contexto só com controle real.
- **Antes/depois estimado** em 880×340: orçamento honesto de 8 tiles
  visíveis com divisões (não 10); Modos/Equipamentos de meia largura
  para largura inteira; gaveta de condições removida economiza cerca
  de 97 nós DOM por vista. Medição real de DOM/performance e teste ao
  vivo no PC seguem pendentes.
- **Validação final local (2026-12-17, autorizada por Ricardo)**:
  `test-v3500-hud.mjs` 71/71; `test-v3300-hud.mjs` ok;
  `test-v3400.mjs` 15/15; `test-v3300-core.mjs` 9/9;
  `test-v3300-motor.mjs` 15/15; `test-v3300-build.mjs` 9/9;
  sintaxe de todos os módulos ok. Pacote local em `../release-v3500/`:
  `system.json` 3.5.0 + `module.json` 1.8.0 + os dois zips
  (sistema 136 arquivos; compêndio 482, 468 entradas/28 packs),
  downloads apontando p/ a tag futura `v3.5.0`. Nada publicado.
  Matriz atual: 642 descritores; executor fechado 238, assistido 404;
  superfície passiva 192, ação 291, modo 41, reação 8, defesa 8,
  controle 102 (dois modos de Agarrar saíram do HUD).
- **Teste em 5 passos**: 1) Abrir HUD com personagem carregado e
  conferir esquerda sem botão Condições. 2) Alternar
  Ataque/Manobras/Poder, Modos e Equipamentos: subabas iguais, ativa
  lacre com ✓, grupos em largura inteira. 3) Buscar “kunai” e um chip
  passivo: caminho visível, sem duplicar favorito. 4) Em Manobras,
  confirmar ausência de Agarrar/Escapar/Imobilizar e presença de
  Derrubar/Desarmar/Empurrar. 5) No token, ativar/desativar uma
  condição `sns-*` e conferir só o ícone informativo no HUD.

## v3.4.0 — fechamento: 55 aptidões arrastáveis, executor e claim

Publicado e verificado como Latest em 2026-12-17:
`https://github.com/darkmonsterpro0-droid/shinobi-no-sho/releases/tag/v3.4.0`
com `system.json`, `module.json`, zip do sistema v3.4.0 e zip do
compêndio v1.8.0; manifestos de atualização em
`releases/latest/download/`.

- **55 aptidões transcritas dos livros** (45 comuns +
  10 restritas; Guia Avançado prevalece) com texto,
  pré-requisitos, custo 2 PP, categoria, nível, traits/
  origem e ícone coerente: arrastáveis do compêndio
  v1.8.0 — **468 entradas em 28 packs** LevelDB
  recompilados (aptidoes-combate 124, hijutsus-livro-
  basico 52, hijutsus-guia-avancado 8, hijutsus-vol-2 92).
  Catálogo único em `module/catalogo-aptidoes-completo.mjs`,
  ligado ao `config` (ficha/HUD/migração reconhecem as 55).
- **Senjutsu** (GAS p. 16–19): três itens restritos de
  compra por nível (2 PP cada), sem poder novo e sem
  segundo modo; o uso segue o Modo Eremita único, liberado
  pelo item. Não consome a vaga de um hijutsu.
- **Executor assistido ligado**: ficha do item e HUD
  ganham Usar para ação/reação/controle pelo descritor
  (`usarDescritor`); custo numérico conhecido debita uma
  vez, custo em fórmula/texto não é chutado, card com
  payload v1 e desfazer por delta devolvendo só o pago.
  Passiva sem botão, modo só em Modos, defesa no card.
- **Claim persistido no ator dono** antes do efeito em
  defesa própria, defesa de aliado, grupo multi-alvo,
  re-rolar grau e Resistência Maior; dano aplicar/desfazer
  com claim no ator + mensagem e Sangrando por delta real.
  Falha ao gravar o claim não gasta nem rola.
- **Cura**: Medicina/Perito/Inata do curandeiro; paciente
  sem permissão não debita chakra. Escape HTML no diálogo
  de remover item; validador nome+tipo (Rinnegan homônimo
  legítimo) e alias de hijutsu na fonte única.
- Cobertura: 642 descritores (aptidão 161, poder 15,
  efeito 74, básico 7, hijutsu 44, efeito-restrito 314,
  clã 19, modo 8); executor fechado 240, assistido 402
  (cena/mesa/não consta explícito, sem inventar).
- Exceções registradas: Técnica de Cura Arriscada sem
  categoria de ação no trecho (não consta); Oiroke/Haremu
  com duração Contínua e Sustentada no GAS (confirmar);
  migração de poder Senjutsu antigo sem equivalência nos
  livros (compatibilidade legada limitada, sem conversão
  inventada).
- Testes: repro v3.4.0 4/4, `test-v3400.mjs` 15/15,
  v3.3.0 core 9/9, motor 15/15, HUD ok, build 9/9,
  v3.0.0–v3.2.0 ok (assert de versão aposentado),
  validador 468/28 sem erros, build seco com os dois
  zips. Teste ao vivo no PC e medição DOM seguem pendentes.
- Teste em 5 passos: 1) Atualizar sistema+compêndio juntos
  e abrir o mundo. 2) Arrastar Clone e Senjutsu Nível 1 do
  compêndio para uma ficha de teste. 3) HUD: Clone em
  Padrão/Aptidões, Modo Eremita em Modos. 4) Usar Clone,
  conferir card e desfazer devolvendo o custo pago.
  5) Atacar/defender de aliado/re-rolar grau com duplo
  clique: efeito uma vez só.

## v3.3.0 — 50 refinos, automação genérica e HUD compacto (local)

Lote grande autorizado por Ricardo em 2026-12-16, local e
sem publicar; GitHub fica para o dia seguinte. Plano e
matriz: `../PLANO-50-REFINOS-AUTOMACAO.md`; inventários em
`../auditoria-50/`. Um hijutsu por personagem; regra
opcional de dois hijutsus ignorada.

- **Motor genérico** (`module/automacao.mjs`): 642
  descritores de aptidões, poderes comuns/restritos,
  hijutsus, clãs, efeitos, básicos e modos, com
  `snsId`/`actionId`, superfície modo/ação/passiva/
  defesa/reação/controle, custo, nível/tier, predicados,
  modificadores estruturados e executor fechado ou
  assistido. Parte de cena/mesa/não consta fica explícita,
  sem inventar mecânica. `game.shinobi.automacao` e
  `game.shinobi.matrizCobertura()` expõem a cobertura.
- **Catálogo completo de aptidões**
  (`module/catalogo-aptidoes-completo.mjs`): 45 não
  restritas e 10 restritas ausentes dos packs entram no
  motor com livro+página. Gerador idempotente com
  `--dry-run` padrão fica fora do repo; packs só regeneram
  após transcrição do texto fino e decisão Senjutsu;
  nesta versão as 55 estão catalogadas no motor, ainda
  não arrastáveis do compêndio.
- **HUD reformulado**: uma janela, vista aberta só,
  busca por índice com teto, favoritos no topo até 4,
  Poder por origem recolhida e contexto recolhido,
  Equipamentos Armas|Utilitários|Consumíveis, Modos sem
  bloco duplicado, passiva sem botão, defesa no card,
  gate dono/mestre, trava de duplo clique, foco/teclado
  e orçamento de 8–10 visíveis sem rolar.
- **Motor/segurança**: migração com portão real e
  ActorDelta, hook `renderChatMessageHTML`, escape HTML,
  claim/idempotência de chat, desfazer por delta,
  validador de um hijutsu com exceções e legado sem
  apagar, `snsId` de efeito e duplicado no pack.
- **Build/validação**: ferramentas fora do repo geram
  relatório e zips secos por lista branca, sem `.md`,
  `.db` fonte ou `.gitattributes`; descrição do manifesto
  encurtada. Módulo de compêndio segue 1.7.0 nesta etapa.
- Testes: `test-v3300-core.mjs` 9/9,
  `test-v3300-hud.mjs` 124 verificações,
  `test-v3300-motor.mjs` 15/15, `test-v3300-build.mjs`
  9/9. `test-v3200.mjs` histórico só falha no assert
  de versão 3.2.0, superado pela 3.3.0. Teste ao vivo no PC segue
  pendente antes de publicar.
- Teste em 5 passos: 1) Abrir mundo como mestre e
  conferir migração sem erro. 2) Console:
  `game.shinobi.matrizCobertura()` mostra 642
  descritores. 3) HUD carregado: Padrão/Ataque sem rolar
  muito, Poder recolhido por origem, Modos sem duplicar.
  4) Buscar “kunai” e um modo; resultado curto, Esc volta.
  5) Atacar/defender/aplicar/desfazer e duplo clique:
  aplica uma vez e desfaz sem apagar cura intermediária.

## v3.2.0 — Fundações do estudo dos 10 sistemas (local)

Teste primeiro (`test-v3200.mjs`: 8 falhas antes, 8/8
depois). Pesquisa/causa: estudo dos 10 sistemas
(`estudo-10-sistemas-foundry.md` §4) — handler sem
identidade canônica, identidade por nome em legado
(classe do bug Shikigami), listener acumulando em
re-render, migração sem versão e API só interna.
Ricardo aprovou implementar o necessário.

- **Registro canônico de ações** (`module/registro.mjs`,
  puro/testável): 28 ações com `actionId` estável
  (`sns.ataque.arma`…), custo, divisão e handler;
  `acaoCanonicaPorId/PorHandler` e
  `validarRegistroAcoes` (duplicado/incompleta falha).
  Nova ação = dado novo + handler, não botão novo.
- **`snsIdDeItem`**: identidade estável derivada dos
  ids já guardados (poderId/aptidaoId/hijutsuId…),
  nunca do nome exibido — renomear/traduzir não
  desliga mecânica. `validarItensCompendio` aponta
  duplicado, ícone genérico/ausente e sem snsId.
- **Migrações numeradas**: setting de mundo
  `versaoSchema`; históricas viram a nº 1
  (idempotentes), pendentes rodam no ready só pelo
  mestre e carimbam a versão.
- **API pública `game.shinobi`** (padrão
  game.dnd5e/game.swade): ações, validadores,
  snsId, migrações; `game.system.shinobi` mantido.
- **Listeners idempotentes** (`ligarUmaVez`): botões
  do chat e selects do HUD não acumulam handler em
  re-render parcial. Mecânicas intactas; módulo 1.7.0.
- Fora deste incremento (próximos do estudo):
  Rule Elements lite, picker filtrado, pipeline
  nomeada com breakdown e release determinística.

- Teste em 5 passos: 1) Abrir mundo como mestre:
  console mostra migração nº 1 e `versaoSchema`
  grava 1. 2) Console: `game.shinobi.acoes.length`
  = 28 e `validarRegistroAcoes()` = []. 3) Atacar/
  defender pelo card: clique único resolve, sem
  disparo duplo. 4) Re-renderizar HUD/trocar aba:
  select desarmado/calorias responde uma vez.
  5) Reabrir mundo: nenhuma migração pendente.

## v3.1.0 — Cartões de chat de todas as ações (local)

Teste primeiro (`test-v3100.mjs`: 8 falhas antes, 9/9
depois). Pesquisa/causa: só o ataque tinha cartão
rotulado (v2.83.0, `cartaoAtaqueHtml`); as outras
~120 mensagens do sistema (rolagens, poderes, modos,
manobras, cura, descanso, ferramentas, iniciativa…)
eram texto solto com flavor. Ricardo aprovou fazer
todas agora no mesmo padrão.

- Toda mensagem do sistema (speaker de ator ou flags
  `shinobi-no-sho`) ganha cartão no chat: cabeçalho
  **Ator**/**Ação** rotulado (ação = flavor) + conteúdo
  original preservado dentro do cartão — botões de
  defesa/dano/re-rolagem, rolagens e propostas intactos
  (hook `renderChatMessage` envolve antes de ligar os
  listeners; re-render não duplica).
- Ataque mantém a conta **Dano base × Grau de dano =
  Dano total** e Atacante/Arma/Alvo(s) sem duplicar;
  prompt de defesa e empate também entram no cartão.
- Helper puro `cartaoAcaoHtml({ator, acao, alvos,
  linhas})` em `config.mjs` p/ linhas rotuladas
  (teste/custo/resultado) quando a ação passar valores.
- Chat comum do jogador (sem ator/flags do sistema)
  não muda. Mecânicas intactas; módulo segue 1.7.0.

- Teste em 5 passos: 1) Rolar atributo/perícia:
  cartão Ator/Ação + rolagem. 2) Usar poder/modo:
  cartão com custo/efeito e botões funcionando.
  3) Atacar: cabeçalho + conta base × grau = total,
  sem duplicar. 4) Prompt de defesa: cartão e botões
  clicáveis só p/ dono/mestre. 5) Mensagem comum no
  chat: sem cartão.

## v3.0.0 — Prévia rica da ação no HUD (local)

Teste primeiro (`test-v3000.mjs`: 9 falhas antes, 9/9
depois). Pesquisa/causa: comparando com Argon/Token
Action HUD, o que faltava era a prévia da ação — o HUD
só tinha o `title` nativo com a dica de acesso rápido, e
alcance/área/dano base viviam no catálogo central sem
chegar ao botão. Ricardo aprovou só a prévia rica (sem
conjuntos de armas nem personalização).

- Passar o mouse (ou focar pelo teclado) num botão de
  ação mostra um cartão flutuante ao lado dele, sem
  abrir janela: título, subtítulo (poder/modo/tipo),
  linhas Ação/Custo/Alcance/Alvo ou Área/Dano base ou
  fixo/Duração/Selos e resumo curto do efeito.
- Dados resolvidos na hora do item/catálogo/ator:
  poder comum pelo `previewUsoPoderComum` (dano base
  já com bônus do poder dono), restrito pelo preview
  restrito, arma pela tabela + atributo÷2, desarmado,
  arma de fogo, ferramenta, modo (benefícios), manobra
  especial, condição e genérico (custo do dataset +
  title de veto/fórmula). Sem dado no livro, sem linha
  — nada inventado; prévia vazia não aparece.
- Cartão vira de lado perto da borda e fica preso à
  tela (`posicaoPreviaHud`); `pointer-events: none`
  (não bloqueia clique), some ao sair/clicar/fechar/
  re-renderizar, e o `title` nativo é guardado e
  restaurado p/ não duplicar tooltip. Mecânicas
  intactas; módulo segue 1.7.0.

- Teste em 5 passos: 1) Abrir o HUD, aba Padrão >
  Poder, passar o mouse num efeito (ex. Canhão):
  cartão ao lado com alcance, alvo, dano base, custo,
  selos e resumo. 2) Subaba Ataque: Katana (CC) e
  Kunai (CD) mostram dano base e alcance certos.
  3) Aba Modos: Ativar de um modo mostra custo,
  duração e benefícios. 4) Botão perto da borda
  direita: cartão abre p/ a esquerda, sem sair da
  tela; tirar o mouse/clicar some. 5) Tab até um
  botão: prévia aparece no foco e some ao sair.

## v2.99.0 — Fichas de poder (prévia aprovada, local)

Teste primeiro (`test-v2990.mjs`: 9 falhas antes, 9/9
depois; adendo restritos 4 falhas antes, 4/4 depois;
regressão v2.98.0 só falha na versão antiga). Pesquisa/
causa: a ficha de poder comum tinha chips genéricos,
subtítulo "Poder comum" e lista agrupada de efeitos —
sem selos com modelo, vagas por nível nem −/+ de nível
da prévia `previa-fichas-poderes.html` aprovada por
Ricardo (efeito escolhido × técnica ganha por nível).

- Dois modelos, mesmo desenho da arma/aptidão: selos de
  Propriedades (natureza, tipo, modelo em vermelho,
  Nível), subtítulo "Poder comum · tipo", resumo em
  destaque, pré-requisitos ✓/✗, descrição completa e
  Editar recolhidos como antes. Sem PP, sem página.
- Efeito escolhido: vaga por nível (aprendido/evolução
  N/pendente destacada em vermelho); botão Escolher
  efeitos só neste modelo.
- Técnica ganha por nível: técnicas com ganha por
  nível/substituída/acima do nível (esmaecida); sem
  botão de escolher.
- Nível −/+ na ficha pelo `atualizarPoder` do ator
  (escolhas/técnicas sincronizam; avisos sem bloquear).
- Restritos também (adendo): container hijutsu/clã com
  selos/modelo vermelho, nível −/+ (mesmo campo do
  Editar), slots com pendente destacada e Abrir;
  efeito restrito com selos de Propriedades.

- Teste em 5 passos: 1) Abrir Doton: selos Doton/
  Ninjutsu/Efeitos escolhidos (vermelho)/Nível, vagas
  por nível. 2) Vaga vazia destacada; Escolher efeitos
  preenche e vira aprendido/evolução. 3) −/+ muda o
  nível e as vagas acompanham. 4) Abrir Iryou: selo
  Técnicas ganhas, técnicas ganha/acima, sem Escolher.
  5) Abrir hijutsu/clã restrito: selos/modelo, −/+,
  slots com Abrir; efeito restrito com selos.

## v2.98.0 — Fichas de aptidão comum (prévia aprovada, local)

Teste primeiro (`test-v2980.mjs`: 11 falhas antes, 11/11
depois; regressão v2.97.1 só falha na versão antiga e no
chip de nível, que virou selo "Nível X de Y"). Pesquisa/
causa: a ficha de aptidão só tinha chips de categoria/
nível e subtítulo genérico "Aptidão" — sem selos por
categoria e sem botão de modo fora do HUD. Ricardo pediu
estilo separado por tipo (Gerais, Shinobi, Técnica,
Manobra, Combate) e aprovou a prévia
`previa-fichas-aptidoes.html`: uma ficha só, a categoria
muda o selo e o uso.

- Subtítulo por categoria: Aptidão Geral / Shinobi ·
  Modo Shinobi / de Técnica / de Manobra / de Combate.
- Selos de Propriedades (mesmo material da ficha de
  arma): categoria, Passiva ou Uso direto, Genérica
  (pode repetir p/ outra escolha); modo em selo
  vermelho — Shunjutsu (Modo Shinobi, 1 chakra/turno,
  pergunta no início do turno) e manobras/Combate
  Defensivo (Modo de ataque/defesa, 1 de ataque + 1 de
  defesa).
- Nível só em multinível, como selo "Nível X de Y"
  (regra da v2.97.1 mantida).
- Botão Ativar/Desativar modo na ficha, pelo mesmo
  `ativarModo`/`desativarModo` do HUD, com estado
  ligado/desligado; passiva sem botão, uso direto com
  Usar como antes. Escolha, pré-requisitos ✓/✗,
  evoluir e descrição completa intactos; Editar da
  aptidão livre recolhido. Sem página, sem custo.
  Aptidão restrita não muda.

- Teste em 5 passos: 1) Abrir Perito: "Aptidão Geral",
  selos Geral/Passiva/Genérica, sem nível nem botão de
  modo. 2) Abrir Shunjutsu: selos Nível 1 de 3/Shinobi/
  Modo Shinobi/1 chakra/turno/pergunta; Ativar modo
  gasta 1 chakra e vira Desativar/ligado. 3) Abrir
  Técnica Acelerada e Acuidade: selos Técnica|Combate +
  Passiva, sem botão. 4) Abrir Ataque Poderoso: selo
  Modo de ataque vermelho; ativar na ficha reflete no
  HUD (e vice-versa). 5) Diligente: selo Uso direto e
  botão Usar; descrição completa por último.

## v2.97.1 — Nível só em aptidão multinível (local, sem publicar)

Teste primeiro (`test-v2971.mjs`: 6 falhas antes, 7/7
depois). Pesquisa/causa: a prévia das fichas de aptidão
mostrava o campo Nível para todas e a lista de Aptidões
da ficha mostrava "(Nv X)" sempre que o valor era ≠ 1,
sem checar o catálogo. No catálogo, Shunjutsu tem nível
2 e 3; Perito, Técnica Acelerada, Ataque Poderoso e
Acuidade são nível único (`nivel2: null`). Ricardo:
"Níveis são somente para Aptidões que tem mais de um
nivel".

- Prévia: selo "Nível 1 de 3" e campo Nível no Editar
  só no Shunjutsu; nas demais, nenhum dos dois.
- Lista de Aptidões da ficha: "(Nv X)" só quando a
  aptidão é multinível no catálogo (`nivel2`/`nivel3`),
  inclusive no Nv 1; nível único nunca mostra, mesmo
  com valor legado ≠ 1.
- Ficha da aptidão já estava certa: chip de nível só
  em aptidão evolutiva — mantido e coberto pelo teste.

- Teste em 5 passos: 1) Prévia > Geral/Técnica/Manobra/
  Combate: sem selo de nível e Editar sem campo Nível.
  2) Prévia > Shinobi: selo "Nível 1 de 3" e Editar com
  Nível (máx. 3). 3) Ficha com Acuidade/Perito: linha
  sem "(Nv …)". 4) Ficha com Shunjutsu: linha com
  "(Nv 1)", e "(Nv 2)" após evoluir. 5) Abrir a ficha
  do Shunjutsu: chip Nível presente; abrir a da
  Acuidade: sem chip.

## v2.97.0 — Shunjutsu como modo Shinobi (local, sem publicar)

Teste primeiro (`test-v2970.mjs`: 10 falhas antes, 10/10
depois). Pesquisa/causa: o Shunjutsu só existia como
aptidão/texto (e finta com Des/Int no Nv 2) — não estava em
`MODOS`, no HUD de modos nem no início de turno. Ricardo:
"Shunjutsu será um modo shinobi que consome um de chakra
por turno e que pergunta ao iniciar o turno do jogador se
ele quer manter o uso dele e depois ele gasta o chakra
novamente."

- Modos > Aptidão: **Shunjutsu** (só para quem tem a
  aptidão), toggle liga/desliga como os demais modos.
  Ativar gasta **1 chakra**.
- No **início do turno** do jogador, diálogo "Manter o
  Shunjutsu neste turno por 1 de chakra?" — **Manter**
  gasta 1 chakra de novo; **Desativar** (ou fechar) desliga
  o modo. Sem chakra para manter, desativa com aviso.
- Quem responde é o dono do ator (o mestre só responde se
  nenhum dono estiver ativo); uma pergunta por turno.
- Fim do combate/cena desliga o modo, como Sharingan/
  Byakugan/Juuinka.
- Prévia das fichas de aptidão atualizada: Shinobi mostra
  o Shunjutsu como modo (selos Modo Shinobi, 1 chakra/turno,
  pergunta no início do turno).

- Teste em 5 passos: 1) Ator com Shunjutsu e chakra:
  Modos > Aptidão > ativar Shunjutsu: −1 chakra, modo ✓.
  2) Passar o turno até voltar ao ator: diálogo de
  manutenção aparece para o jogador. 3) Manter: −1 chakra
  e o modo continua. 4) No turno seguinte, Desativar: modo
  some, sem gasto. 5) Com 0 chakra e modo ativo, Manter
  desativa com aviso; encerrar o combate também desliga.

## v2.96.0 — Ficha de arma (prévia aprovada), consumo silencioso, +/− nos Equipamentos

Teste primeiro (`test-v2960.mjs`: 18 falhas antes, 21/21
depois). Pesquisa/causa: a ficha de arma era grade de campos
sem destaque/selos; `minProjeteis` existia no catálogo
(LB p. 137–139) mas nenhum ataque consumia estoque; a aba
Equipamentos só mostrava "× N". Ricardo aprovou a prévia
(inspiração D&D, regras do livro), sem dano total na ficha
da arma, quantidade rápida na aba Equipamentos (não na
ficha da arma) e consumo sem informar a mecânica ao
jogador: "só faz o sistema fazer isso".

- Ficha de arma: dano em destaque + fórmula só do dano
  base (CC Força÷2, CD Destreza÷2), propriedades como
  selos (categoria, CC/CD, alcance, por compartimento;
  manobra sem penalidade = selo vermelho), linha de
  números (crítico/alcance/preço/compartimentos/
  quantidade/bônus), botão Equipada/Equipar, descrição
  por último e campos de edição recolhidos sem perder
  nenhum.
- Arremesso em CD com kunai/shuriken/senbon baixa o
  mínimo do livro do estoque em silêncio (3 por ataque;
  1 com Arremessador Eficiente, GAS p. 23–30), no ponto
  em que o ataque realmente rola (direto, fluxo, grupo,
  sem defesa; Ataque Múltiplo gasta por golpe e exige
  estoque para todos). Sem estoque, o ataque não acontece,
  sem aviso. CC não gasta. Nenhum texto da mecânica no
  chat, no HUD ou na ficha.
- Aba Equipamentos: −/+ de quantidade em cada linha
  (armas, armaduras, consumíveis, utilitários, munições),
  piso 0.

- Teste em 5 passos: 1) Abrir a ficha de uma Katana, Kunai
  e Chicote: dano grande, selos (Chicote com Desarmar/
  Derrubar em vermelho), números e Editar recolhido.
  2) Equipar/desequipar pelo botão da ficha. 3) Nos
  Equipamentos, −/+ muda a quantidade na hora. 4) Com 10
  kunais, arremessar em CD: quantidade cai para 7 sem
  nenhum aviso. 5) Com 2 kunais, o ataque em CD não rola;
  em CC rola normal e não gasta.

## v2.95.0 — Agarrar só teste + condição + vínculo; subaba Ataque

Teste primeiro (`test-v2950.mjs`: 12 falhas antes, 16/16
depois; regressão v2.94.3 só falha na versão antiga).
Pesquisa/causa: acertar Agarrar só imprimia "Marque a
condição Impedido" (fluxo e direto) — não aplicava a
condição Agarrado nem guardava quem agarra quem; ataques
viviam dentro da divisão Manobras. Ricardo (prints do
livro, dividir espaço/50% no agarrador): "o agarre também
não será automatizado, mas estará no HUD somente rolando
o teste e colocando a condição de agarrado caso acerte, e
ficará guardado quem está agarrando e quem está sendo
agarrado dentro do sistema para mecânicas futuras".

- Acertar Agarrar (fluxo ataque-vs-defesa ou direto com
  alvo marcado) aplica a condição **Agarrado** no alvo e
  guarda o vínculo nos dois lados: origem=agarrador na
  condição direcionada + flag `agarrando` no agarrador
  (`registrarAgarrar`, leitura `agarrando()`/`agarradoPor()`).
- Remover a condição Agarrado limpa o vínculo do agarrador.
- Sem automação além disso: manter, escapar, 50% de acertar
  o agarrador e área nos dois seguem a cargo da mesa
  (botões Escapar/Imobilizar continuam como estavam).
- Adendo: Padrão/Movimento ganham subaba **Ataque** além de
  Manobras/Poder (ataques de arma/desarmado/disparo),
  abrindo em Ataque; busca varre as três.
- Adendo pesquisa: ficha de arma D&D como inspiração p/
  ficha de arma do livro em
  `pesquisa-ficha-arma-dnd-v2950.md` (proposta de selos de
  propriedade; nada implementado sem aprovação).

- Teste em 5 passos: 1) Atualizar p/ v2.95.0, marcar alvo
  com T e usar Agarrar acertando. 2) Alvo ganha condição
  Agarrado (ícone no HUD/token). 3) Card diz quem está
  agarrando quem, sem pedir marcar nada. 4) Remover a
  condição do alvo: vínculo some. 5) Aba Padrão abre em
  Ataque; Manobras e Poder ao lado, busca acha os três.

## v2.94.3 — Avaliar/Auxiliar Aliado fora do HUD

Teste primeiro (`test-v2943.mjs`: 8 falhas antes, 14/14
depois; regressão v2.94.2 só falha na versão antiga).
Pesquisa/causa: os botões entraram na v2.88.0 porque os
handlers existiam mortos, mas o ditado de 2026-12-14 já
deixava Avaliar/Auxiliar fora do HUD — Ricardo confirmou
(print): "nós não vamos automatizar o avaliar e nem o
auxiliar aliado, isso ficará a cargo da mesa".

- Botões Avaliar e Auxiliar Aliado removidos da aba
  Padrão/Manobras; ações, handlers (incl. Concentração/
  encerrar avaliação), contexto e estado `avaliacaoAtiva`
  removidos do HUD.
- Escapar do Agarrar e Imobilizar (mesma linha) ficam.
- Catálogo das manobras e aptidões (Avaliador do Perigo/
  Auxiliador Especialista) continuam como fato do livro;
  a mesa resolve a rolagem.

- Teste em 5 passos: 1) Atualizar p/ v2.94.3 e abrir o
  HUD. 2) Aba Padrão > Manobras: sem Avaliar nem Auxiliar
  Aliado. 3) Escapar do Agarrar continua na linha.
  4) Personagem com Imobilização: Imobilizar continua.
  5) Console (F12): nenhum erro ao abrir/trocar de aba.

## v2.94.2 — chip de oportunos simplificado

Teste primeiro (`test-v2942.mjs`: 8 falhas antes, 12/12
depois; regressão v2.94.1 só falha na versão antiga).
Pesquisa/causa: o chip "Oportunos N/rodada" (v2.88.0) caía
sozinho para uma 2ª linha na grade de 2 colunas da esquerda
(Deslocamento + Condições ocupam a linha 1), gastando
32px + gap de altura por uma informação simples (print do
Ricardo).

- Chip vira só **ícone (espadas cruzadas) + número**
  (~40px), na mesma linha: Deslocamento | oportunos |
  Condições — sem linha extra. Significado no `title`/`aria`
  ("Ataques de oportunidade por rodada: N"), mesmo padrão
  das condições só-ícone (v2.91.0).
- Cálculo intacto (1 normal; Oportunista 1 + metade da
  Agilidade); nenhuma mecânica muda.

- Teste em 5 passos: 1) Atualizar p/ v2.94.2 e abrir o HUD.
  2) Linha do Deslocamento: chip pequeno de espadas + número
  entre Deslocamento e Condições, sem linha extra abaixo.
  3) Passar o mouse: "Ataques de oportunidade por rodada: N".
  4) Personagem com Oportunista e Agi 5: número 3.
  5) Condições continua abrindo a gaveta normalmente.

## v2.94.1 — correção: URL de download do compêndio

Teste primeiro (`test-v2941.mjs`: 4 falhas antes, 10/10
depois). Pesquisa/causa: a instalação do módulo dava 404
porque `compendium/module.json > download` apontava p/
`releases/download/compendium-v1.7.0/...`, tag sem release;
o zip do compêndio v1.7.0 foi anexado à release **v2.94.0**,
e URL de asset do GitHub é
`releases/download/<tag da release>/<arquivo>`.

- `download` do módulo corrigido p/
  `releases/download/v2.94.0/shinobi-no-sho-compendium-v1.7.0.zip`
  (asset que já existe; módulo continua v1.7.0).
- Sistema v2.94.1 só p/ republicar os dois manifestos como
  Latest com a URL certa; nenhuma mecânica muda.
- Regra daqui p/ frente: `download` de cada pacote aponta
  p/ a tag da release onde o zip dele foi anexado.

- Teste em 5 passos: 1) Atualizar o sistema p/ v2.94.1 pelo
  manifesto. 2) Instalar/atualizar o módulo quando o Foundry
  pedir — sem erro 404. 3) Abrir o mundo: 28 compêndios na
  barra. 4) Arrastar um poder do compêndio p/ a ficha.
  5) Console (F12): nenhum erro de download.

## v2.94.0 — poderes no modelo antigo adaptado + divisões do HUD (local, sem publicar)

Teste primeiro (`test-v2940.mjs`: 16 falhas + 4 do adendo
antes, 21/21 depois; regressões v2.93.0/v2.92.0 só falham
na versão antiga). Pesquisa/causa: o catálogo central já
existia, mas cada item carregava snapshot `efeitosCatalogo`
e a escolha era lista solta de ids, sem nível nem tier; o
HUD excluía efeito com `poderId` (efeito aprendido sumia) e
dureza/dano usavam o poder de origem, não o dono. Livro:
uma escolha por nível do poder (LB p. 92) e evoluir efeito
custa uma escolha (LB p. 94).

- Fluxo mantido: **arrastar do compêndio** e editar na
  ficha (sem botão de adicionar). Item guarda nível +
  `escolhasPoder` [{nivel, efeitoId, tier}]; catálogo é
  central (config.mjs), sem snapshot no item/pack.
- Diálogo: uma vaga por nível, opções **Aprender/Evoluir**
  válidas naquele slot (nível mínimo, pré-requisito, limiar
  de evolução); técnicas ganhas derivam do nível.
- HUD mostra efeitos usáveis aprendidos (Canhão, Raio,
  Barreira…), com selo de evolução; uso aplica o poder
  dono: Doton Barreira dureza +2, Katon Canhão dano +2.
- Adendo: abas **Padrão** e **Movimento** divididas em
  **Manobras | Poder** (mesma lógica das subabas de Modos;
  abrir cai em Manobras, busca varre as duas) p/ pouco scroll.
- Limite: restritos/clã perderam o snapshot e resolvem pelo
  catálogo central, mas não ganharam escolha por nível/tier.

- Teste em 5 passos: 1) Arrastar Doton do compêndio, editar
  p/ Nv 3 e aprender Barreira na vaga do Nv 3. 2) Subir p/
  Nv 6: vaga do Nv 6 oferece Evoluir Barreira. 3) HUD >
  Movimento > Poder: Barreira aparece; Manobras não a mostra.
  4) Usar Barreira: dureza com +2 do Doton. 5) Buscar
  "barreira": aparece sem trocar divisão.

## v2.93.0 — aba Modos dividida (local, sem publicar)

Teste primeiro (`test-v2930.mjs`: 12 falhas antes, 13/13
depois; regressão v2.92.0 só falha na versão antiga).
Causa: aba Modos era lista única Poder × Combate e, com
28 modos de manobra + modos de poder/aptidão, virou
rolagem longa sem separação por origem.

- Subabas **Manobra / Poder / Aptidão** dentro de Modos;
  abrir Modos mostra **Manobra primeiro** (aptidões de
  manobra, Combate Defensivo, postura, Mira, Investida).
- **Poder**: Jinchuuriki, Modo Eremita (Sennin),
  Hachimon, Baika, Monstro de Água, Modo Chou.
- **Aptidão**: Juuinka, Sharingan, Byakugan,
  Shikigami no Mai, Yamata.
- Classificação única `grupoDoModo` (config.mjs):
  manobra vence o tipo aptidão do catálogo.
- Busca varre os três grupos; grupo vazio avisa.
  Mecânicas/toggles intactos.

- Teste em 5 passos: 1) Abrir Modos: cai em Manobra.
  2) Clicar Poder: Jinchuuriki/Eremita. 3) Clicar
  Aptidão: Juuinka. 4) Buscar "juuinka": aparece sem
  trocar subaba. 5) Fechar e reabrir Modos: Manobra.

## v2.92.0 — dano em um clique + duração das condições (local, sem publicar)

Teste primeiro (`test-v2920.mjs`: 11 falhas antes, 12/12
depois; regressão v2.91.0 só falha na versão antiga).
Pesquisa/causa: Foundry v14 guarda duração de
ActiveEffect em `duration.value/units` + `start`
(round/turn) e expira no evento; o sistema criava
condição sem duração e o HUD não mostrava restantes.
Dano já tinha aplicar/desfazer no card principal, mas
disparo de arma de fogo e dano agressivo de manobra
(Agarrar/Desarme Agressivo) nasciam sem proposta.

- Card: botão **Aplicar N de dano em Alvo** em um
  clique (ajuste do mestre continua), Desfazer por
  snapshot como antes; proposta também no disparo
  (alvo marcado com T) e no dano agressivo de manobra.
- Condições: campo **Duração (turnos)** na gaveta
  (0 = sem duração); com turnos, grava duração nativa
  v14 e expira no fim do turno.
- HUD: faixa só-ícone ganha selo **Nt** com turnos
  restantes e title com a contagem; sem duração, nada.

- Teste em 5 passos: 1) Atacar alvo marcado e clicar
  Aplicar N de dano. 2) Desfazer restaura. 3) Disparar
  arma de fogo: card com aplicar. 4) Gaveta: duração
  3, marcar Atordoado: selo 3t. 5) Avançar turnos:
  selo cai e expira no fim.

## v2.91.0 — ícones de condição expressivos (local, sem publicar)

Teste primeiro (`test-v2910.mjs`: 6 falhas antes, 11/11
depois). Pesquisa: `pesquisa-icones-condicoes-v2910.md`
(referências de status de desenho/jogo 16-32px + ícone
pequeno: uma metáfora, silhueta, traço único).
Causa: faixa do jogador gastava largura com nome escrito
e ícones abstratos (raios/triângulo/círculos parecidos)
não se sustentavam sem o nome.

- Faixa do jogador no HUD: só ícone, tile quadrado
  32px, ícone 26px, sem nome escrito; nome/efeito no
  title + aria-label; contador ×N em selo no canto;
  × sobreposto; clique remove (como antes).
- 29 ícones individuais redesenhados, metáfora de
  desenho por condição: atordoado = estrelinhas em
  círculo, inconsciente = Zzz, fatigado = lua+Z,
  lento = tartaruga, sangrando = gota vermelha,
  morrendo = coração rachado, aterrorizado = caveira,
  amedrontado = rosto fugindo, assustado = olho
  arregalado, fascinado = coração-hipnose, confuso =
  ? em órbita, tonto = espiral, cego/surdo = olho/
  orelha cortados, ofuscado = sol+olho, sufocamento =
  bolhas, impedido = armadilha, agarrado = garra,
  flanqueado = cercado, caído = deitado, exausto =
  bateria vazia, acelerado = vento, super = >>>.
- Gaveta de condições mantém nome (escolher precisa);
  token usa os mesmos ícones novos. Mecânica intacta.
- Gerador: `gerar-icones-condicoes-v2910.mjs`.

- Teste em 5 passos: 1) Marcar Atordoado: faixa mostra
  só estrelinhas. 2) Hover: nome+efeito no title.
  3) Sangrando ×3: gota com selo ×3. 4) Clicar no
  ícone remove. 5) Gaveta lista nomes p/ adicionar.

## v2.90.0 — card de ataque + Ataque Múltiplo rápido (local, sem publicar)

Teste primeiro (`test-v2900.mjs`: 8 falhas antes, 11/11
depois; regressão v2.89.0 só falha na versão antiga).
Causa: cartão/defesas já existiam (v2.83.0), mas o modo
Ataque Múltiplo só declarava — sem escolha 2/3, sem
divisão executada; Técnica Eficiente só via talento.

- Card do chat: Atacante, Arma, Alvo(s), Dano base ×
  Grau de dano = Dano total (+fixo fora do grau).
- Prompt do defensor com as defesas possíveis dele
  (Esquiva/Antecipar/Bloqueio/Técnica/aliado) antes
  de rolar (LB p.256).
- Mecânica do atacante no card: Técnica Eficiente
  (talento ou aptidão, comprada ou gratuita) re-rola
  o grau em técnica que acertou (LB p.74), 1×/acerto.
- Ataque Múltiplo (LB p.68-69): escolha rápida 2/3
  golpes na linha do modo no HUD (sem aba nova),
  guardada no modo; dano base total dividido
  igualmente, resto nos primeiros (10=5+5 ou 4+3+3);
  teste, defesa e cartão por golpe (fluxo e direto);
  modos consumidos uma vez (outra manobra vale no
  conjunto); fora de área/Investida/manobra especial.

- Teste em 5 passos: 1) Ativar Ataque Múltiplo 3
  golpes no HUD. 2) Atacar alvo marcado: 3 prompts
  de defesa, bases divididas. 3) Defensor escolhe
  defesa em cada. 4) Cards mostram base×grau=total
  por golpe. 5) Técnica com Técnica Eficiente:
  botão re-rolar grau no card.

## v2.89.0 — 28 aptidões de manobra como modos (local, sem publicar)

Teste primeiro (`test-v2890.mjs`: 31 falhas antes). Causa:
só 6 aptidões de manobra no catálogo/compêndio e trio de
modos hardcoded. Pesquisa: `pesquisa-manobras-v2890.md`
(LB p.59,67-72; GAS p.31-35 — regra é uma por ação
ofensiva/defensiva, salvo exceções; Ricardo: 1 ataque +
1 defesa).

- Catálogo completo das 28 + compêndio v1.6.0 (+22,
  413 entradas, aptidoes-combate 79).
- Registro `MODOS_MANOBRA_DETALHES` ataque/defesa com
  `coexisteCom` (Ataque Múltiplo, Ataque Poderoso,
  Derrubar Agressivo+Arremessar/Rasteira, Roubar, etc.);
  ativar desliga mesma classe sem exceção.
- HUD aba Modos lista modos de manobra possuídos;
  preparo consome modo de ataque (CD só Desarme à
  Distância/Flechada), números simples aplicados
  (Rasteira/Soco em Gancho +1 precisão, Chute
  Giratório/Voadora +2 dano) e resto notado no fluxo.

- Teste em 5 passos: 1) Arrastar Rasteira/Voadora do
  compêndio. 2) Ativar Rasteira+Derrubar Agressivo
  coexistem; outro ataque desliga. 3) Defesa
  Bloquear Arma + ataque coexistem. 4) Atacar CC
  consome e soma. 5) CD com Flechada consome.

## v2.88.0 — combate restante (local, sem publicar)

Teste primeiro (`test-v2880.mjs`: 16 falhas antes). Causas:
CD atual do HUD calculava dano direto (sem Atirador/Mira);
handlers Avaliar/Auxiliar/Escapar/Imobilizar sem botão no
template; Trespassar/Diligente Nv2 só texto; equipar arma
desequipava a outra leve; Roubar/Rashoumon sem uso.

- Atirador (+2 arco/+3 arremesso) e Mira Apurada (+1 CD,
  consumida) no ataque CD do HUD, fluxo e direto.
- Botões Avaliar, Auxiliar Aliado, Escapar do Agarrar
  (método/base) e Imobilizar (com a aptidão) nas Manobras.
- Diligente Nv2: na 1ª rodada, defensor que ainda não teve
  turno conta como fintado (−2) contra o atacante, sem
  duplicar com Fintado.
- Trespassar executa o ataque corporal extra no alvo
  mirado (fluxo); Nv 2 sem limite por rodada.
- Ambidestria: equipa segunda arma Leve sem desequipar a
  primeira; CC soma o dano das duas.
- Roubar move a arma equipada do alvo mirado para a ficha
  (sem permissão, avisa p/ o mestre mover).
- Rashoumon: custo metade do maior Esp/Int, alcance,
  parede, dureza e portões por nível; defesa LM +2.
- Oportunista: chip "Oportunos X/rodada" na info do HUD.
- Fora por pedido: Ataque em Movimento e Retirada Rápida.

- Teste em 5 passos: 1) Arco + Atirador + Mira — CD soma
  dano e +1. 2) Avaliar/Auxiliar/Escapar/Imobilizar clicam.
  3) Rodada 1 Diligente Nv2 — defensor sem turno −2.
  4) Trespassar ataca; duas kunais equipadas somam dano.
  5) Roubar/Rashoumon usam; chip Oportunos confere.

## v2.87.0 — essencial do combate fechado (local, sem publicar)

Teste primeiro (`test-v2870.mjs`: 14 falhas antes). Causas:
preparo recalculado na resolução depois de consumir modos;
proposta original da Técnica Eficiente seguia pendente;
handlers async do chat sem trava; identidade do favorito
incluía a aba (`hudAba`); ataques diretos chamavam
`rollAtaque` sem categoria/arma.

- Preparo fotografado no anúncio do fluxo e reutilizado na
  resolução (alvo único, multi-alvo e defesa de aliado) —
  precisão/dano não mudam no meio; modos consomem uma vez.
- Técnica Eficiente: proposta original vira `substituido`
  (não aplica duas vezes) e camuflagem que negou o ataque
  não oferece re-rolagem do grau.
- Trava anti clique-duplo por mensagem+ação em aplicar
  dano, defesa, defesa de aliado e re-rolagem do grau.
- Favorito: `hudAba`/`hudAbaBotao` fora da identidade —
  favoritar em outra aba não duplica.
- Oportuno/Furtivo/Disparar/Misericórdia com categoria/arma
  da equipada (Especialista, Dano Extra e crítico entram);
  Misericórdia só encerra Indefeso ao aplicar a proposta.

- Teste em 5 passos: 1) Ataque Poderoso + fluxo multi-alvo —
  bônus vale em todos, modo some uma vez. 2) Técnica
  Eficiente re-rola — cartão original não aplica mais.
  3) Clique duplo em Aplicar dano/defesa — uma vez só.
  4) Favoritar mesma ação em duas abas — um favorito só.
  5) Oportuno com katana equipada — Especialista/crítico da
  arma entram; Misericórdia sem aplicar mantém Indefeso.

## v2.86.0 — responsividade das abas (local, sem publicar)

Estudo em `pesquisa-responsividade-abas.md` (fora do repo):
container query (janela, não viewport), layout intrínseco,
`clamp()`+`cqi`, aba em linha única sem quebrar palavra.
Teste primeiro (`test-v2860.mjs`: 11 falhas antes). Causas:
aba da ficha `nowrap` 1.12rem sem reticências vazava em janela
~700px (breakpoints 560/479 brigando); grades
`minmax(340px,1fr)` sem `min(...,100%)` cortavam em aba
estreita; painel do HUD `1fr 1fr` estourava pelo mínimo do
conteúdo; aba do HUD com fonte fixa truncava cedo e a esquerda
`clamp(240px,...)` não cedia.

- Ficha: fonte/ícone da aba fluidos, reticências + `title` com
  nome inteiro; ≤720px linhas iguais 3/linha, ≤420px 2/linha
  sem ícone; altura mínima 32px e foco visível.
- Conteúdo: perícias/habilidades/sociais/recursos/condições em
  `minmax(min(Xpx,100%),1fr)` — nunca maior que a aba.
- HUD: painel `minmax(0,1fr)` ×2; 6 abas numa linha, fonte
  fluida + `title`; esquerda cede ≤700/560px, painel 1 coluna
  no bem estreito. Mecânicas/ordem/cliques intactos.

- Teste em 5 passos: 1) Ficha larga — abas como antes.
  2) Estreitar p/ ~700px — rótulos truncam com reticências,
  hover mostra nome inteiro. 3) ~500px — abas em linhas iguais,
  Principal sem corte lateral. 4) HUD estreito — 6 abas numa
  linha, "Equipamentos" legível ou com title. 5) HUD bem
  estreito — painel 1 coluna, esquerda sem espremer as abas.

## v2.85.1 — Desarmado duplicado fora do HUD (local, sem publicar)

Teste primeiro (`test-v2851.mjs`: 3 falhas antes). Causa: item
"Ataque Desarmado" no inventário entrava nos ataques por arma e
somava ao botão fixo Desarmado (CC). Item desarmado fora de
`ataquesArmas`; botão fixo e mecânica intactos.

- Teste em 5 passos: 1) Ator com item Ataque Desarmado — HUD
  Padrão mostra um Desarmado só. 2) Clicar — ataque CC normal.
  3) Arma no inventário continua aparecendo. 4) Equipamentos sem
  duplicar. 5) Favoritar Desarmado — estrela sem duplicar tile.

## v2.85.0 — HUD padronizado, ícones e condições do jogador (local, sem publicar)

Teste primeiro (`test-v2850.mjs`: 11 falhas antes). Causa
confirmada: camadas visuais de versões diferentes convivendo
(esquerda clara v2.65, pergaminho v2.73, tile tinta/lacre v2.77,
chips antigos de condição), ícone genérico ✦ em toda ação,
ícones de condição provisórios com glifo de texto e condições
ativas movidas no DOM da gaveta para a esquerda.

- Padrão único: tokens `--hud-tile-altura:36px`, `--hud-icone:24px`,
  `--hud-gap:6px`, raio assimétrico; um componente para ação, aba,
  atributo, busca e condição (info clara × ação escura = dois tons
  do mesmo material tinta/lacre/pergaminho).
- Ícones pequenos expressivos: grade 24, área viva 20, traço único
  2, pontas redondas, uma metáfora por ícone, legível a 16–24px.
  Ações ganham ícone por categoria (ataque/manobra/poder/
  equipamento/modo/rolagem/recurso/aptidão); as 29 condições foram
  redesenhadas no mesmo sistema (Super Acelerado com ícone próprio,
  gerador `gerar-icones-condicoes-v2850.mjs` fora do repo).
- Condições do jogador refeitas: faixa de mini-tiles na info
  (ícone + nome + ×, clique remove, contador no botão Condições,
  controle de Sangrando junto quando há acúmulos); a gaveta só
  adiciona, no mesmo tile, sem duplicar ativas nem mover nós.
- Mecânicas intactas: sem separações, modos toggle, sem contar
  ações, sem lembretes, Ataque Furtivo fora, base 880×240.

- Teste em 5 passos: 1) HUD — ações com ícones diferentes por
  categoria, mesmo tamanho/raio. 2) Marcar Caído na gaveta —
  mini-tile aparece na esquerda com ícone novo. 3) Clicar no
  mini-tile — condição sai. 4) Sangrando ×2 — controle +/−/tick
  na faixa. 5) Token — ícone da condição no padrão novo.

## v2.84.3 — revisão do compêndio (local, sem publicar)

Teste primeiro (`test-v2843.mjs`: 14 falhas antes). Causas
confirmadas por 3 auditorias (dados, manifesto, schema): texto
da v1.4.0 prefixado sem atualizar (391×641); `relationships`
congelado em 1.0.0/1.1.0; geradores sem `basicoId`/`sort`;
`biografia` fora do schema desde a v2.40.3; snapshot
`efeitosCatalogo` de hijutsu/clã sem leitor; READMEs por
acréscimo sem revisar contagens.

- Módulo 1.5.1: descrição corrigida, download por tag nova,
  sistema exige módulo ≥ 1.5.0 (formato compacto).
- `basicoId` nos 7 jutsus básicos (renomear não quebra o grátis);
  `sort` único nos 19 containers de clã; ícone do Magen.
- Espécie/marionete: `system.descricao` no schema + aba
  Kuchiyose/Kugutsu; `htmlFields` só onde o campo existe.
- `efeitosDoItemHijutsu` lê o `efeitosCatalogo` embutido
  (gate e emblema Tensai preservados); sem snapshot, código.
- READMEs com contagens reais (391/28). Estrutura íntegra:
  28 packs = LevelDB = `.db`, sem órfãos/duplicados de `_id`.
- Não corrigido (decisão/próxima rodada): 145 ícones genéricos
  `aura.svg`, 78 assets órfãos (74 de efeitos removidos),
  container Sarutobi vazio, nome Rinnegan ×2 (hijutsu+talento),
  drift de campos legados nos packs, 9 packs de 1 item.

- Teste em 5 passos: 1) Módulos — descrição diz só 391.
  2) Arrastar Kai, renomear — continua grátis. 3) Arrastar
  espécie — descrição aparece na aba Kuchiyose. 4) Container
  de clã — efeitos escolhem pelo catálogo embutido.
  5) Magen no compêndio com ícone próprio.

## v2.84.2 — caça-bugs (local, sem publicar)

Teste primeiro (`test-v2842.mjs`: 9 falhas antes, 11/11 depois).
Causas confirmadas por auditoria estática em 3 frentes (HUD,
mecânica, ficha/compêndio): navegação da busca incluía a info
esquerda; `abaDoBotaoHud` orfanava Névoa/Reação; guarda
"já ativo" bloqueava Juuinka Ni; `_condicaoAtiva` ignorava
`disabled`; reset de cena não limpava flags 1×/cena; dropdown
de restrita resolvia container por nome; categoria desconhecida
era descartada; cache de ficha de efeito preservava ator antigo;
`superAcelerado` fora do catálogo de condições.

- Busca: Enter/setas só no painel de ações (nunca Descansar).
- Névoa do mestre e custo só-Reação caem na aba Padrão.
- Juuinka Ni ativa a partir do Ichi; condição desativada não
  conta; Diligente/De Pé/Retirada Rápida resetam na cena.
- Adquirir restrita resolve container de clã/renomeado pelo
  item; aptidão manual aparece em "Outras"; ficha de efeito
  sem ator não debita ator anterior; Super Acelerado catalogado.
- Módulo 1.5.0. Restante da caça (não corrigido): ver relatório.

- Teste em 5 passos: 1) Busca + Enter sem termo — nada dispara.
  2) GM: Névoa visível na Padrão. 3) Juuinka Ichi → Ni ativa.
  4) Desativar Desprevenido — defesa volta ao normal.
  5) Container Clã Uchiha — adquirir Sharingan pelo dropdown.

## v2.84.1 — alinhamento do HUD

Teste primeiro (`test-v2841.mjs`: 16 falhas antes, 20/20 depois;
regressão v2.84.0 só falha na versão antiga esperada).
Causa confirmada: a estrela de favorito, injetada como irmã do
botão, virava célula própria da grade achatada do painel (vão
ao lado do Desarmado no print); o `.item` dos modos também em
`display:contents` separava nome e Ativar em células (Modos em
coluna única); e `.hud-status-info` em flex sem `min-width:0`,
com o destino das condições ativas inline, espremia/cortava o
botão Condições na esquerda estreita (240–280px da v2.84.0).

- Botão + estrela num grupo flex (`hud-acao-grupo`): uma célula
  só, estrela estreita de 28px colada; grupo some quando o
  botão está oculto (aba/busca/favorito no topo).
- Aba Modos lado a lado: cada linha nome + Ativar/Desativar é
  uma célula flex, nome com ellipsis, botão sem esticar.
- Esquerda: status em grade de 2 colunas (Deslocamento |
  Condições na mesma linha, sem corte); condições ativas e
  Sangrando em largura inteira abaixo, quebrando linha.
- Mecânicas, design e tamanho 880×240 intactos. Módulo 1.5.0.

- Teste em 5 passos: 1) Aba Padrão — Desarmado com a estrela
  colada, sem vão na grade. 2) Favoritar o Desarmado — sobe ao
  topo sem duplicar nem deixar buraco. 3) Aba Modos — modos
  lado a lado, nome + Ativar na mesma célula. 4) Esquerda com
  condição ativa — Condições inteiro ao lado do Deslocamento,
  ativa e Sangrando abaixo sem corte. 5) Buscar uma ação —
  resultados alinhados, sem células vazias.

## v2.84.0 — HUD menor e compacto

Teste primeiro (`test-v2840.mjs`: 11 falhas antes, 17/17 depois;
regressão v2.83.0 só falha na versão antiga esperada).
Causa confirmada: base 1100×240 expandindo até 440
(v2.72.2/v2.70.0), coluna esquerda `clamp(300px,40%,340px)` e
tiles `min-height:52px` fonte 14px ícone 38px (v2.73.0), mais
busca 38px, abas 40px e paddings de 10px — o print aprovado no
design, grande demais na tela.

- Base **880×240** (antes 1100×240), expandido até **340** de
  altura (antes 440), expandindo para cima como antes.
- Esquerda estreita (240–280px): retrato 40px, nome 15px,
  VIT/CHAKRA, atributos/sociais e Condições em 32px, sem barras
  e sem rolar, lados alinhados.
- Tiles de ação **36px**, fonte 12px, ícone 26px, lado a lado;
  busca 30px, abas 32px, gaps/paddings menores.
- Design pergaminho + botão Tinta e lacre, sem separações,
  Equipamentos em grupos e mecânicas intactos. Módulo 1.5.0.

- Teste em 5 passos: 1) Abrir o HUD — janela visivelmente menor
  (880 de largura). 2) Aba Padrão — expande para cima até ~340,
  tiles pequenos lado a lado. 3) Esquerda completa sem rolar
  (retrato, VIT/CHAKRA, atributos, sociais, Condições).
  4) Trocar de aba e buscar — busca/abas compactas embaixo.
  5) Fechar a aba — volta a 240 de altura, base inferior fixa.

## v2.83.0 — mensagens de ataque refeitas

Teste primeiro (`test-v2830.mjs`: 15 falhas antes, 17/17 depois;
regressão v2.82.0 só falha na versão antiga esperada).
Causa confirmada: o cartão direto era só "rótulo — Dano" + conta;
`armaNome` vivia no preparo/flags sem ser impresso e os alvos não
entravam na mensagem (vítima opcional só aparecia no botão
Aplicar); no fluxo, o defensor só aparecia no título.

- Cartão de ataque no chat sempre rotulado: **Atacante**, **Arma**,
  **Alvo(s)**, **Dano base** × **Grau de dano** = **Dano total**
  (fixo fora do grau quando houver; ajuste/piso do grau preservados
  no texto, ex.: "2 +1 = 3 (Iaigiri)").
- Vale no ataque direto, no resultado do fluxo ataque-vs-defesa,
  na defesa de aliado e no prompt de defesa (atacante/arma/alvos
  antes de rolar); empate sem desempate idem.
- Multi-alvo lista todos os alvos do grupo em cada resultado;
  ataque direto lê os alvos marcados com T (sem alvo marcado, o
  cartão diz isso).
- Desarmado mostra a forma (Juuken, Potência da Besta…); técnica/
  poder sem arma mostra o poder. Manobra especial mostra
  atacante/arma/alvos sem conta de dano (o desfecho é o efeito).
- Mecânica intacta: conta LB p. 257–258, proposta Aplicar dano,
  Técnica Eficiente e gates como estavam. Módulo 1.5.0.
  **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Golpear com Kunai sem alvo — cartão com
  atacante, Kunai, "sem alvo marcado", base/grau/total. 2) Marcar
  alvo com T e atacar — prompt com arma/alvo; resultado com o
  cartão completo. 3) Desarmado (Juuken) — Arma: Juuken. 4) Área
  contra 2 alvos — cada resultado lista os dois alvos. 5) Defesa
  vence — cartão com total 0 e "a defesa se sustenta".

## v2.82.0 — pré-requisito fora do cartão de dano

Teste primeiro (`test-v2820.mjs`: 3 falhas antes, 6/6 depois;
regressão v2.81.0 só falha na versão antiga esperada).
Causa confirmada: Ataque Desarmado está na Tabela de Armas como
categoria Leve, então `preRequisitosArma` devolvia For/Des 8 e o
aviso fluía `notaArma` → `notaFinal` → cartão de dano (print do
Golpear desarmado).

- Ataque Desarmado sem pré-requisito (não é arma leve).
- Aviso de pré-requisito de arma não entra mais na nota do
  cartão de dano, para arma nenhuma.
- Mecânica intacta: Tantō sem o pré-req continua dano base −1;
  notas mecânicas da arma (Florete, Machado Grande, Fuuma
  Gigante) continuam no cartão. Módulo 1.5.0.
  **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Golpear desarmado com For/Des abaixo
  de 8 — cartão sem pré-requisito. 2) Atacar com Espada Curta
  sem For/Des 8 — cartão sem pré-requisito. 3) Tantō sem
  For/Des 8 — dano base −1 aplicado, sem aviso. 4) Florete
  sem Acuidade — nota de −1 continua. 5) Fluxo com alvo
  mirado — cartão de resultado também sem pré-requisito.

## v2.81.0 — carimbo de NC em imagens separadas

Teste primeiro (`test-v2810.mjs`: 10 falhas antes, 10/10 depois;
regressão v2.80.0 só falha na versão antiga esperada).
Causa confirmada: o círculo era só `border: 3px double` no CSS
e o NC/número eram texto HTML dentro dele.

- Círculo novo como imagem SVG própria
  (`assets/design/carimbo-nc-circulo.svg`): fundo pergaminho,
  anel externo forte, anel pontilhado, anel interno, marcas
  radiais e losangos nos pontos cardeais.
- **NC separado como imagem** (`carimbo-nc-rotulo.svg`) e
  **cada dígito 0–9 como imagem separada**
  (`carimbo-nc-digito-0.svg` … `carimbo-nc-digito-9.svg`),
  empilhados sobre o círculo; o contexto separa os dígitos
  do NC (`ncDigitos`), então NC de dois dígitos compõe as
  imagens lado a lado.
- Acessibilidade mantida (`role="img"`, `aria-label="NC N"`).
  Módulo 1.5.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir ficha — carimbo com círculo
  ornamentado, NC e número em imagens. 2) NC 6 — um dígito
  centrado. 3) Mestre muda p/ NC 13 — dois dígitos lado a
  lado dentro do círculo. 4) Trocar aba/voltar — carimbo
  intacto, sem sobrepor nome/subtítulo. 5) Ficha de
  Estudante — mesmo carimbo.

## v2.80.0 — Estudante da Academia como tipo de ficha diferente

Teste primeiro (`test-v2800.mjs`: 8 falhas antes, 10/10 depois;
regressão v2.79.0 só falha na versão antiga esperada).
Causa confirmada: só existia um `registerSheet` de ator
("Ficha de Shinobi") — o dropdown do Sheet Configuration do
print não tinha outro tipo p/ escolher.

- Segunda ficha registrada p/ o tipo `shinobi`: **Ficha de
  Estudante da Academia** (`EstudanteAcademiaSheet`, mesma ficha,
  `makeDefault: false`; Ficha de Shinobi continua padrão).
- Escolher esse tipo no Sheet Configuration liga a regra do
  Estudante (LB p. 28: pontuação de Genin, sem pontos de poder):
  o derivado lê `flags.core.sheetClass` gravado pelo núcleo, sem
  checkbox (faixa fora na v2.79.0). Voltar p/ Ficha de Shinobi
  desliga, salvo marcação legada antiga.
- Marcação legada `criacao.estudanteAcademia` e a regra de mundo
  (gate) intactas; `resumoCriacao` reflete o derivado.
  Módulo 1.5.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir Sheet Configuration de um shinobi
  — dropdown tem Ficha de Shinobi e Ficha de Estudante da
  Academia. 2) Escolher Estudante e salvar — PP totais zeram.
  3) Voltar p/ Ficha de Shinobi — PP voltam (sem legado).
  4) Ator com marcação antiga — continua Estudante.
  5) Desligar a regra de mundo — efeito some nas duas fichas.

## v2.79.0 — faixa Estudante/Recuperação fora da ficha

Teste primeiro (`test-v2790.mjs`: 6 falhas antes, 9/9 depois;
regressão v2.78.0 só falha na versão antiga esperada).
Causa confirmada: a faixa do print era o rodapé deliberado da
Principal desde a v2.40.4 (`.principal-criacao`/`.rodape-faixa`
em `principal.hbs`, alimentado por `_prepararCriacao`).

- Rodapé removido inteiro: checkbox **Estudante da Academia**,
  texto de **recuperação natural** e botões de **Recuperação
  Acelerada** (quando a regra opcional estava ligada).
- Contexto, ação/handler e CSS mortos da faixa fora.
- Regra/dado do Estudante, `descansar()` e o método de
  recuperação do ator intactos — só a faixa sai da ficha.
  Módulo 1.5.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir ficha, aba Principal — sem faixa
  no rodapé. 2) Ligar Recuperação Acelerada nas regras — faixa
  não volta. 3) Ator marcado Estudante — derivados iguais.
  4) Descansar pelo HUD — recupera como antes. 5) Trocar de
  aba e voltar — Principal sem buraco/erro.

## v2.78.0 — Velocista/Dano Extra/Mobilidade aplicados + modos de manobra 1+1

Teste primeiro (`test-v2780.mjs`: 9 falhas antes, 10/10 depois).
Causa confirmada (auditoria de passivas): Velocista, Dano Extra e
Mobilidade +3 eram calculados em `bonusAptidoes()`/
`habilidadeEfetiva({oportuno})` sem nenhum consumidor — o número
exibido/aplicado não mudava; e os modos de manobra podiam ficar
todos ativos ao mesmo tempo.

- **Velocista** (LB p. 58–60) no deslocamento derivado: sem
  armadura ou armadura leve dobra a Agilidade (Agi 3 → 13 m);
  acelerado/super acelerado, +10 m em vez de dobrar; armadura
  pesada vestida anula. Tamanho/Resiliência somam como antes.
- **Dano Extra** (LB p. 58–60) soma na base do ataque na
  categoria escolhida (ou desarmado): +1, +1 a cada 2 de CC/CD
  acima de 18; só ataques com dano de arma (sem poder, sem
  manobra especial); cumulativo com Hachimon. Dano Extra
  Automático vale p/ qualquer categoria.
- **Mobilidade** (LB p. 58–60): +3 de Esquiva contra ataque
  oportuno entra na Dif de defesa do alvo do oportuno.
- **Modos de manobra** (pedido Ricardo): só **um defensivo**
  (Combate Defensivo) e **um ofensivo** (Ataque Poderoso ou
  Golpe Atemi) por vez — ativar um desliga o outro da classe;
  estado legado com os dois ofensivos aplica um só e consome
  os dois. Módulo 1.5.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Ator com Velocista Agi 3 sem armadura —
  deslocamento 13 m; vestir pesada — volta a 12 m. 2) Marcar
  Acelerado — 22 m. 3) Dano Extra categoria leves, CC 20, atacar
  com arma leve — base +2 e nota no chat; arma pesada — sem
  bônus. 4) Alvo com Mobilidade sofrendo oportuno — Dif +3.
  5) Ativar Ataque Poderoso e depois Golpe Atemi — só o Atemi
  fica ativo; Combate Defensivo pode coexistir com ele.

## v2.77.0 — botão variante B · Tinta e lacre

Teste primeiro (`test-v2770.mjs`: 0/10 antes, 10/10 depois).
Causa: bloco v2.73.0 mantinha tile claro pergaminho de canto
uniforme; a prévia B aprovada (`previa-botao-padrao.html`)
nunca tinha entrado no sistema.

- Tiles de ação do HUD escuros (tinta), canto assimétrico
  `3px 16px`, filete de lacre vermelho no topo, hover sobe
  com lacre claro, ativo vermelho cheio com filete dourado,
  estrela/custo no mesmo material, abas idem.
- Foco visível dourado, desabilitado cinza, reduced-motion e
  forced-colors da prévia. Só visual — grade, custo, modos
  toggle e mecânicas intactos. Módulo 1.5.0.
  **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir HUD — tiles escuros lado a
  lado. 2) Hover — sobe, filete clareia. 3) Ativar modo —
  vermelho cheio; apertar de novo desativa. 4) Tab pelo
  teclado — foco dourado visível. 5) Trocar de aba — aba
  ativa vermelha, resto tinta.

## v2.76.0 — compêndio compacto: um item por poder (módulo v1.5.0)

Teste primeiro (`test-v2760.mjs`: 28 falhas antes, 38/38 depois).
Causa pesquisada: os geradores emitiam um documento por efeito
(74 efeitos comuns + 176 técnicas restritas) além do item do
poder/container, embora a escolha já vivesse no item
(`efeitosEscolhidos`, dropdown v2.64.2).

- **Um item por poder/container** no compêndio: packs
  `poderes-*` com 1 item cada (Doton só Doton), Magen 1 item,
  containers de clã/hijutsu sem técnicas soltas. Total
  **641 → 391 entradas** em 28 packs.
- O item guarda **`system.efeitosCatalogo`**: efeitos que podem
  ser pegos e o funcionamento deles (nível, ação, alcance,
  duração, custo, descrição, evoluções, pré-requisito,
  resistência, fonte). Elementais guardam também os efeitos de
  Ninpou disponíveis (LB p. 91–92).
- Edição escolhe do catálogo embutido pelas regras do livro:
  1 efeito por nível (LB p. 92), dropdown exclui já pego e
  pré-requisito não atendido; técnicas ganhas por nível
  (Rasengan) derivadas. Item legado sem catálogo cai p/ o
  catálogo em código; efeitos já no ator intactos.
- Regenerar: ordem do compêndio + `compactar-poderes-v150.mjs`
  depois de achatar, antes de compilar LevelDB (idempotente).
  **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir pack Doton — só o item Doton.
  2) Arrastar Doton p/ o ator e editar — dropdown de efeitos
  por nível, sem repetir nem acima do nível. 3) Subir nível —
  nova vaga de efeito. 4) Abrir pack de hijutsus — containers
  e aptidões, sem técnica solta; editar container escolhe
  efeitos. 5) HUD — efeitos escolhidos rolam como antes.

## v2.75.1 — paleta de condições só do sistema

Teste primeiro (`test-v2751.mjs`: 5 falhas antes, depois OK).
Causa pesquisada: o sistema só **adicionava** as condições
`sns-*` em `CONFIG.statusEffects` e mantinha a paleta do
núcleo ("paleta do núcleo fica") — por isso o Token HUD do
print vinha cheio de ícones que não são do sistema. Foundry
v14: `statusEffects` é Proxy indexado por id e remover é
`delete` por id (atribuir array inteiro é deprecado);
`specialStatusEffects` apontaria para id removido.

- Paleta do Token HUD só com as **28 condições do sistema**
  (`sns-*`, LB p. 275–278): remove núcleo e módulo que
  registrou condição própria (limpeza no `init`, antes de
  registrar as `sns-*`, e de novo no `ready`).
- `DEFEATED` (botão de derrotado do combat tracker, "dead"
  do núcleo) reaponta para **Morrendo** (`sns-morrendo`), a
  condição do sistema mais próxima; `INVISIBLE` e qualquer
  outro especial sem equivalente no sistema saem (esconder
  token é visibilidade do núcleo, separada da paleta).
- Condição já aplicada em ator não é apagada — só some da
  paleta para aplicar de novo. HUD/ficha de condições,
  Sangrando e mecânicas intactos. Módulo 1.4.0.
  **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Recarregar o mundo (F5) e abrir o
  Token HUD > condições — só ícones do sistema, sem os do
  núcleo do print. 2) Alternar Caído/Sangrando pelo Token
  HUD — aplica/remove e ícone aparece no token. 3) HUD de
  combate > Condições — lista e toggle como antes.
  4) Combat tracker — marcar derrotado aplica Morrendo.
  5) Token escondido (olho do Token HUD) — segue escondendo.

## v2.75.0 — aba Livre fora do HUD

Teste primeiro (`test-v2750.mjs`: 7 falhas antes, 13/13 depois).
Causa pesquisada: a aba nascia de `ABAS_HUD` e a grade CSS
`.hud-abas` era `repeat(7)`. Só tirar do `ABAS_HUD` orfanaria
botões de custo só livre (Diligente refazer iniciativa,
Recarga Rápida, desconectar fios): a classificação devolvia
"livre", nenhuma aba casava e eles sumiam do painel.

- Aba **Livre** fora: 6 abas (Padrão / Movimento / Parcial /
  Completa / Equipamentos / Modos), grade de abas em 6
  colunas. Técnicas livres eram Kinobori/Tadayou (já fora do
  HUD) e aptidões de uso livre vivem em Modos.
- Botão de custo só livre cai na aba **Padrão**, sem sumir;
  custo/selo "Livre" e mecânica intactos.
- Mantidos: base 1100x240 expande p/ cima, esquerda sem
  barras/sem rolar, lados alinhados, modos toggle, sem
  contar ações, sem lembretes, Ataque Furtivo fora.
  Módulo 1.4.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir HUD — 6 abas, sem Livre.
  2) Padrão — Diligente/Recarga Rápida (se tiver) aparecem.
  3) Busca "recarga" — acha normalmente. 4) Modos —
  Combate Defensivo/Ataque Poderoso/Golpe Atemi seguem lá.
  5) Trocar de aba — grade alinhada, sem buraco da Livre.

## v2.74.0 — aba Equipamentos separada: Armas / Utilitários / Consumíveis

Teste primeiro (`test-v2740.mjs`: 12 falhas antes, 15/15 depois).
Causa pesquisada: o contexto da aba só tinha `armasEquipaveis`
(= ataques por arma) e o template era uma lista única;
utilitários (`ferramentaId`) só viviam na parte ferramentas
(aba de ação) e consumíveis (seção "itens" da ficha) não
entravam no HUD. Título de grupo novo ainda nasceria
invisível pela regra v2.72.0 (sem separações, h2/h3 ocultos).

- Aba **Equipamentos** em 3 grupos rotulados, mesma
  classificação da ficha: **Armas** (equipa/desequipa,
  toggle), **Utilitários** (ferramentas shinobi, usa pelo
  fluxo existente com quantidade/ação; quantidade 0
  desabilita) e **Consumíveis** (itens genéricos, clique
  abre a ficha do item — sem automação inventada).
- Grupo vazio some; título visível só nesta aba, itens
  lado a lado na grade do painel. Armaduras/munições fora
  (só os 3 grupos pedidos).
- Mantidos: base 1100x240 expande p/ cima, esquerda sem
  barras/sem rolar, lados alinhados, modos toggle, sem
  contar ações, sem lembretes, Ataque Furtivo fora.
  Módulo 1.4.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir HUD > Equipamentos — grupos
  Armas/Utilitários/Consumíveis rotulados. 2) Arma —
  clicar equipa (✓), clicar de novo desequipa. 3) Utilitário
  (ex.: Bomba de Fumaça) — usar consome quantidade e a aba
  atualiza. 4) Consumível — clique abre a ficha do item.
  5) Personagem sem um grupo — grupo some, sem título órfão.

## v2.73.0 — design do HUD como na imagem de referência

Teste primeiro (`test-v2730.mjs`: 15 falhas antes, 17/17 depois).
Referência: `HUD_de_Combate_Shinobi_no_Sho.png` (Ricardo).
Causa pesquisada: visual vigente era o bloco v2.65.0 (botões
brancos retos, bege chapado) e o painel era grade de seções
(ataques largura inteira, manobras em meia largura) — ações de
seções diferentes nunca ficavam lado a lado.

- Pergaminho quente, cabeçalho marrom escuro, esquerda em
  cartões (retrato/nome/NC, VIT/CHAKRA com ícone, atributos e
  sociais em cartões, deslocamento, Condições vermelhas).
- Ações **lado a lado** em tiles com ícone na grade única
  achatada (`display:contents`; Desarmado/Agarrar/Atropelar…),
  custo em selo vermelho, busca + abas embaixo, aba ativa
  vermelha. Sem Flanqueando no HUD.
- Mantidos: base 1100x240 expande p/ cima, esquerda sem
  barras/sem rolar, lados alinhados, sem separações, modos
  toggle, sem contar ações, sem lembretes, Ataque Furtivo
  fora. Módulo 1.4.0. **Local, sem publicar** (pedido Ricardo).

- Teste em 5 passos: 1) Abrir HUD — pergaminho/cabeçalho
  marrom como na imagem. 2) Padrão — Desarmado, Fintar,
  Agarrar, Atropelar lado a lado em tiles. 3) Esquerda —
  cartões VIT/CHAKRA/atributos/sociais. 4) Busca/aba —
  filtrar e trocar de aba sem quebrar a grade. 5) Favoritar
  e modo toggle — estrela colada, 2ª vez desliga.

## v2.72.2 — largura do HUD como no print

Teste primeiro (`test-v2722.mjs`: 6+2 falhas antes, 10/10 depois).
Print medido: 1107x296 px, esquerda ~33% / direita ~67%.
Causa pesquisada: largura base fixa em 840 em dois lugares —
`DEFAULT_OPTIONS.position.width` (estilo inline do Foundry) e
CSS `.hud-layout-compacto{width:840px}` — fechar/abrir voltava
a 840, mais estreito que o print.

- **Flanqueando fora do HUD** (caixa manual removida;
  detecção automática pela posição dos tokens fica).
- Base agora **1100x240** nos dois lugares (concordando);
  teto `96vw` mantido p/ tela menor não estourar.
- Mantidos: expande p/ cima, esquerda sem barras/sem rolar,
  lados alinhados, sem separações, modos toggle, sem contar
  ações, sem lembretes, Ataque Furtivo fora. Módulo 1.4.0.

- Teste em 5 passos: 1) Abrir HUD — largura ~1100 como no
  print. 2) Fechar e reabrir — volta em 1100, não 840.
  3) Abrir aba — expande p/ cima mantendo a largura.
  4) Manobras especiais — lado a lado. 5) Estreitar a tela/
  janela — não estoura (96vw).

## v2.72.1 — manobras especiais lado a lado

Teste primeiro (`test-v2721.mjs`: 4 falhas antes, 6/6 depois).
Causa pesquisada: os 5 botões viviam num `.item` genérico sem
flex/grid; na meia largura do painel compacto (2 colunas)
quebravam um por linha (print do Ricardo).

- Agarrar/Atropelar/Derrubar/Desarmar/Empurrar em grade
  `auto-fit` lado a lado, quebrando só quando não cabe.
- Mantidos: sem separações, base 840x240 expande p/ cima,
  esquerda sem barras/sem rolar, lados alinhados, modos toggle,
  sem contar ações, sem lembretes, Ataque Furtivo fora.
  Módulo 1.4.0.

- Teste em 5 passos: 1) Padrão — manobras especiais lado a
  lado, não empilhadas. 2) Clicar Agarrar — sequência normal.
  3) Estreitar janela — grade quebra sem sobrepor. 4) Buscar
  "derrubar" — acha e usa. 5) Modos — toggle 2ª vez desliga.

## v2.72.0 — HUD sem separações

Teste primeiro (`test-v2720.mjs`: 9 falhas antes, 15/15 depois).
Causa pesquisada: separações visíveis vinham de h2/h3/h4/summary
dos templates, do JS renomeando seções da Padrão para
Ataques/Poderes/Outros, criando seção Fintas e h2 Favoritos, e
do h2 sticky no painel.

- Fora toda separação visual do painel: sem Ações/Fintas/Outros/
  Ataques/Poderes/Favoritos etc., sem caixa/borda/margem de seção;
  lista contínua nas abas por tipo de ação.
- Favoritos continuam subindo ao topo, sem rótulo; Fintar fica
  junto das demais manobras, sem seção própria.
- Cabeçalhos ficam no DOM invisíveis: grupo interno segue fonte
  do custo das manobras e aria-labels seguem p/ leitor de tela.
  Summary de Efeitos do poder continua (é controle, não separação).
- Mantidos: base 840x240 expande p/ cima, esquerda sem barras/sem
  rolar, lados alinhados, modos toggle, sem contar ações, sem
  lembretes, Ataque Furtivo fora. Módulo 1.4.0.

- Teste em 5 passos: 1) Padrão — nenhum rótulo Ataques/Fintas/
  Outros, lista contínua. 2) Favoritar ataque — sobe ao topo sem
  título Favoritos e sem duplicar. 3) Modos/Equipamentos — sem
  cabeçalho de seção. 4) Atributo à esquerda — rolagens sem
  separação Atributos/Perícias/Sociais. 5) Buscar "fintar" —
  acha Fintar; limpar restaura a aba.

## v2.71.0 — ditado HUD (resumido por arma, aba Equipamentos)

Teste primeiro (`test-v2710.mjs`: 29 falhas antes, depois ver
relatorio). Causa: blocos genericos com selects (Disparar/Lancar/
manobra) e aba Reacao fixa no template/codigo.

- Ataques por arma do inventario: Arco (CD), Kunai (CC) e Kunai
  (CD) conforme as manobras possiveis com a arma; clique equipa se
  preciso e segue a sequencia do sistema (fluxo ataque-vs-defesa,
  cartao de chat). Poderes do arsenal na secao Poderes.
- Manobras especiais resumidas: botao por manobra (Agarrar,
  Atropelar, Derrubar, Desarmar, Empurrar), arma equipada e defesa
  escolhida no cartao; Escape sem automacao.
- Evadir e Antecipar sao defesas no cartao de chat (Evadir = LM
  deslocando); defesas de reacao fora do HUD.
- Aba Equipamentos no lugar de Reacao: equipar/desequipar so armas
  (o que o sistema precisa saber p/ dano etc.); Sacar vira equipar.
- Fora do HUD por enquanto: Avaliar, Auxiliar, finta p/ aliado,
  Preparar, Prestar Ajuda (testes ajudados), Golpe de Misericordia,
  Recuar, Ataque Oportuno, Atrasar Iniciativa.
- Mantidos: base 840x240 expande p/ cima, esquerda sem barras/sem
  rolar, lados alinhados, modos toggle, sem contar acoes, sem
  lembretes, Ataque Furtivo fora. Modulo 1.4.0.

- Teste em 5 passos: 1) Padrão — botoes por arma (CC/CD possiveis)
  + desarmado; clicar Kunai (CD) equipa e ataca. 2) Manobras —
  so Fintar/Anular/especiais em botoes, sem selects. 3) Aba
  Equipamentos no lugar de Reacao — toggle equipar arma. 4) Atacar
  alvo marcado — cartao lista Esquiva/Bloqueio/Antecipar/Evadir/
  Tecnica. 5) Buscar Avaliar/Preparar/Recuar — nada no HUD.

## v2.70.1 — correção HUD (teste vivo da v2.70.0)

Teste primeiro (`test-v2701.mjs`: 9 falhas antes, 14/14 depois).
Causas confirmadas dos 4 sintomas:

- Não expandia para cima: `_onRender` roda com `rendered=false` e
  antes de o núcleo posicionar a janela; o guard `!rendered`
  descartava a expansão na abertura e na 1ª aba (que renderiza
  partes novas). Correção: intenção registrada e `setPosition`
  adiado para o próximo frame (`requestAnimationFrame`), base
  inferior fixa (840×240 → até 440; fechar volta a 240).
- Abas quebravam no meio da palavra: a regra genérica
  `.window-content button` (especificidade 0-4-1, `white-space:
  normal` + `overflow-wrap: anywhere`) vencia `.hud-aba` (0-3-0,
  `nowrap`). Seletor reforçado: 7 abas numa linha, sem quebra.
- Estrela órfã abaixo de Modos: a estrela é item de grade próprio;
  `auto-fill minmax(132px)` em seção de meia largura (painel em 2
  colunas) virava 1 coluna e a estrela caía sozinha abaixo do
  botão. Grades de pares botão+32px em ações/modos/rolagens
  (rolagens em largura inteira, 2 pares) e linha `.item` com
  estrela sem quebrar (`flex-wrap: nowrap` via `:has`).
- "Nenhuma ação encontrada." duplicado: status `aria-live` da
  busca e parágrafo do template diziam o mesmo; fica só o status.

Mantidos: dock embaixo, Padrão em 2 colunas com Favoritos no topo
sem duplicar, esquerda sem barras/sem rolar, lados alinhados,
modos toggle 2ª vez, sem contar ações, sem lembretes de regra,
Ataque Furtivo fora. Arquivos: `module/hud/combat-hud.mjs`,
`styles/sistema.css`, `templates/hud/recursos.hbs`, `system.json`,
`README.md`.

- Teste em 5 passos: 1) Abrir o HUD — janela cresce para cima com
  a base inferior fixa e abas embaixo numa linha só, sem palavra
  quebrada. 2) Clicar Modos — estrela colada ao lado de Lutar
  Defensiva/Defesa Total, nenhuma órfã abaixo. 3) Clicar num
  atributo à esquerda — rolagens em largura inteira, estrela ao
  lado de cada botão. 4) Buscar termo inexistente — "Nenhuma ação
  encontrada." uma vez só. 5) Clicar na aba aberta de novo —
  encolhe de volta a 840×240 com a base fixa.

## v2.70.0 — aba Padrão reorganizada, expande para cima

Referência (internet): Argon Combat HUD — barra de ações embaixo,
painéis abrem como bandeja para cima; estilo compacto com tiles
pequenos agrupados por tipo de ação. Teste primeiro
(`test-v2700.mjs`: 9 falhas antes, 10/10 depois). Causa confirmada
do print: barra de abas na linha 1 e painel embaixo (expandia para
baixo) + grade `auto-fill` orfanando estrela e checkbox Flanqueando.

- Dock embaixo: busca + abas na linha inferior; painel acima delas.
  Abrir aba cresce a janela para cima com a base inferior fixa
  (840×240 minimizado, até 440 aberto); fechar volta a 240.
- Padrão em grade de 2 colunas: Favoritos e Ataques em largura
  inteira no topo; Poderes, Fintas e Outros lado a lado — menor
  scroll. Ataques CC/CD com estrela colada (1fr 32px 1fr 32px) e
  Flanqueando em linha própria, sem órfãos.
- Mantidos: esquerda sem barras/sem rolar, lados alinhados, modos
  toggle 2ª vez, sem contar ações, sem lembretes, Ataque Furtivo fora.
- Arquivos: `module/hud/combat-hud.mjs`, `styles/sistema.css`,
  `system.json`, `README.md`.
- Teste em 5 passos: 1) Abrir HUD — barra de abas embaixo, painel
  acima. 2) Clicar Padrão — janela cresce para cima, base fixa.
  3) Ataques CC/CD lado a lado com estrela colada, Flanqueando em
  linha própria. 4) Poderes/Fintas/Outros em 2 colunas, scroll menor.
  5) Clicar Padrão de novo — encolhe de volta a 840×240.

## v2.69.1 — HUD enorme

Teste reproduziu altura automática com teto de viewport; causa confirmada: conteúdo mandava na altura. Base fixa 840×240, esquerda sem rolar, direita com scroll interno, lados alinhados. Teste em 5 passos: atualizar; abrir HUD; conferir tamanho; trocar abas; rolar painel direito.

**Versão:** 2.69.1 — guardar × informar no HUD (módulo v1.4.0)

### v2.69.0 — guardar × informar: HUD não pergunta o que já sabe
- Pesquisa `pesquisa-guardar-vs-informar.md`; teste primeiro
  (`test-v2690.mjs`: 6/32 antes, 32/32 depois). Causa confirmada:
  handlers liam campos digitados e o alvo/equipada só valia como
  fallback com campo vazio — pergunta derivável com override sem trava.
- Derivado, não perguntado: checkbox "espada leve/mediana" e a leitura
  morta "arma permite" fora — `ehEspadaLeveMediana(arma)` +
  `manobrasSemPenalidade` derivam da arma escolhida em
  `rollManobraEspecial`/`rollInvestida` (sem parâmetros manuais);
  dano/katana do Samurai e dano de Misericórdia/Oportuno derivam da
  arma equipada (`ehKatana`); Prontidão (Fintar), CC/Força do
  agarrador (Escapar, ou origem do Agarrado), Des (Rebater), tamanho
  do alvo (manobras especiais) e CC do inimigo (Combate Próximo)
  derivam do alvo marcado — sem alvo, `null`/0, não inventa.
- Defender com Técnica: texto livre + custo digitado fora; vira
  select das técnicas conhecidas (sem técnica, bloco some) com nome
  e custo derivados do item. Aliado da Fintar e origem da condição:
  select dos atores da cena. Sacar sem campo de texto.
- **Excluídos (duplicação/morto/sem função):** Investida só em Modos
  (cópias em Manobras/Ataques fora); Encerrar Postura (toggle da
  postura basta); botões Deslocamento/Passo Seguro + terreno
  (movimento não automatizado; deslocamento segue como informação à
  esquerda; estado `passoSeguroUsado` fora da flag); handlers
  fora-do-HUD (Ataque Furtivo, Amarrar, Puxar Projétil, Criar Arma,
  Superar Técnica, iniciativa — métodos do ator/catálogo ficam);
  hotbar/favoritos sem essas ações (macro antiga avisa inválida);
  contexto morto (percentuais de barra, iniciativa, Criar Arma,
  categorias/grupos de manobra, favoritos, flags sem uso), imports
  mortos, blocos vazios (Armadura Samurai, Arremessador Eficiente) e
  chaves de idioma dos controles removidos.
- Padrões lembrados: contexto de cena não lembra (confronto de
  elemento, defesa do alvo, aliado da finta, origem da condição) e
  arma equipada vence select lembrado (`data-equipada`).
- Mantidos: contexto de cena legítimo (Preparar ação/gatilho, nível
  da técnica inimiga, Dif do Prestar Ajuda, confronto, combate
  próximo/−3, defesa usada, escolhas de arma/técnica/nível), sem
  contar ações, sem lembretes de regra, modos toggle 2ª vez, Ataque
  Furtivo fora, esquerda sem barras/sem rolar, direita menor scroll
  e lados alinhados. Mira Apurada segue surgindo em Movimento
  (Aptidões) e Modos pelo custo — uma ação, duas abas.
- Arquivos: `lang/en.json`, `lang/pt-BR.json`, `module/config.mjs`,
  `module/documents.mjs`, `module/hud/combat-hud.mjs`,
  `module/hud/estado-combate.mjs`, `templates/hud/{acoes,ataques,
  condicoes,ferramentas,manobras,modos,poderes,samurai}.hbs`,
  `system.json`, `README.md`.
- Teste em 5 passos: 1) Espadachim + Katana na manobra especial —
  Desarmar sem −2 sem marcar nada; Chicote — Desarmar/Derrubar sem
  −2. 2) Marcar alvo (T) e Fintar/Escapar/Rebater/técnica em combate
  próximo — valores do alvo, nenhum campo para digitar. 3) Samurai
  com Katana equipada — Corte Rápido com dano dela +1; Defender com
  Técnica — escolher técnica conhecida, chakra debitado pelo custo
  dela. 4) Modos — Investida liga/desliga só ali, postura desliga no
  2º clique, sem botão de movimento/Encerrar Postura. 5) Trocar arma
  equipada e reabrir — select segue a equipada; confronto de elemento
  não volta lembrado na próxima abertura.
- TODO: reteste ao vivo completo; `armaId` + catálogo GAS/H1/H2 de
  manobras sem penalidade e memória de preferência (último nível
  usado) seguem como próximos incrementos da pesquisa.

### v2.68.0 — simplifica mecânicas do HUD
- Pesquisa aprovada `pesquisa-simplificar-mecanicas-hud.md`; teste
  primeiro (`test-v2680.mjs`: 6/33 antes, 36/36 depois).
- P0: fluxo único — clique usa com padrão sensato, diálogo só com
  escolha real de nível, Shift+clique abre opções (HUD e ficha);
  selects lembram a última escolha por ator (flag `hudPadroes` +
  memória; equipada/principal primeiro sem escolha anterior; forma
  desarmada não é padrão lembrado); manobra aparece uma vez com
  custo alternativo no botão e surge nas abas correspondentes
  (Avaliar/Auxiliar/Fintar; postura só em Modos); indisponível some
  em vez de desabilitar (exceções: modo ativo p/ desligar, favorito,
  condição ativa); faixa turno/alvo/iniciativa e chip de oportunos
  fora (parte `turno` removida).
- P1: só a aba aberta monta (busca monta/varre tudo; troca de ator
  remonta tudo p/ não vazar dado do anterior); seções vazias somem
  (Poderes sem jutsu sem controles órfãos); custo/saldo no botão
  (selo genérico + favoritos/kuchiyose/bijuu/jinchuuriki/modos);
  condições ativas como informação à esquerda + gaveta única com
  busca p/ aplicar/remover.
- Lembretes de regra fora da UI (HUD/ficha/diálogos): textos/notas
  de regra exibidos removidos, sem remover mecânica/automação,
  estado, custo/saldo, descrições nem avisos sem bloquear.
  **Nunca mais colocar lembretes desse tipo.**
- Arma guarda se faz manobra sem penalidade: dado estruturado
  `manobrasSemPenalidade` no catálogo (`TABELA_ARMAS`, só onde
  LB p. 131–133 indica: Chicote/Corrente com Cravos →
  Desarmar+Derrubar; Nunchaku → Agarrar; Sai → Desarmar) e no item
  (`system.manobrasSemPenalidade`); HUD/mecânica usam o dado
  (`armaPermiteManobra`), caixa manual fora; sem dado = não consta,
  não afirmar nem automatizar. Ficha da arma mostra quando consta.
- Mantidos: sem faixas foto no HUD, esquerda sem barras/sem rolar,
  direita menor scroll, lados alinhados, modos toggle 2ª vez, sem
  contar ações, Ataque Furtivo fora, movimento não automatizado,
  dano clique+desfazer, aviso sem bloquear.
- Arquivos: `lang/en.json`, `lang/pt-BR.json`, `module/config.mjs`, `module/data/item.mjs`, `module/dialogo-poder.mjs`, `module/dialogo-uso-poder.mjs`, `module/documents.mjs`, `module/hud/combat-hud.mjs`, `module/hud/fluxo-uso.mjs`, `module/main.mjs`, `module/sheets/actor-sheet.mjs`, `module/sheets/item-sheet.mjs`, `styles/sistema.css`, `templates/actor/*.hbs`, `templates/hud/*.hbs`, `(turno.hbs`, `removido)`, `templates/item/*.hbs`, `system.json`, `README.md`.
- Teste em 5 passos: 1) clicar poder nível único — usa direto;
  Shift+clique — opções; poder com faixa de nível — diálogo.
  2) trocar select de arma, fechar/reabrir HUD e trocar de ator —
  escolha lembrada por ator. 3) com Ponto Cego/Iaido, Fintar uma vez
  surgindo em Padrão/Movimento/Livre com custo no botão; sem
  chakra o botão some (favorito/modo ativo ficam). 4) sem faixa
  turno/alvo nem chip oportunos; gaveta Condições à esquerda abre
  lista com busca, aplicar/remover funciona. 5) Chicote equipado +
  Desarmar/Derrubar sem −2 e ficha do Chicote mostra as manobras;
  nenhum lembrete de regra na UI.
- TODO: reteste ao vivo completo (sem teste ao vivo nesta entrega).

### v2.67.0 — 10 refinos do HUD de combate
- Pesquisa especializada por refino salva em
  `pesquisa-10-refinos-hud.md`; teste primeiro
  (`test-v2670.mjs`, 10 falhas antes, 12/12 depois).
- 1) Esquerda sem barras Vit/Chakra: números compactos.
  2) Esquerda sem rolar (overflow visible, blocos compactos).
  3) Lados sempre alinhados (grid único, stretch, mesma altura).
  4) Direita densa: tiles 32px, grade min 132px, menor scroll.
  5) Cabeçalhos de seção sticky no painel.
  6) Busca/abas compactas 28px fora do scroll.
  7) Texto longo clamp 2 linhas, custo nunca corta.
  8) Foco visível interno, toggle com ✓ (não só cor), forced-colors,
     setas/Home/End nas abas.
  9) Altura adaptativa `height:auto` com teto no conteúdo.
  10) Scroll do painel preservado entre renders + contain nas seções.
- Mantidos: sem faixas foto no HUD, modos toggle 2ª vez, sem contar
  ações, Ataque Furtivo fora.
- Arquivos: `module/hud/combat-hud.mjs`, `styles/sistema.css`,
  `templates/hud/recursos.hbs`, `system.json`, `README.md`.
- Teste em 5 passos: 1) abrir HUD — esquerda números sem barras, sem
  rolar; 2) lados mesma altura/alinhados; 3) aba com muitos itens —
  tiles densos, cabeçalho sticky, scroll mínimo; 4) teclado nas abas
  e modo liga/desliga com ✓; 5) rolar painel, trocar aba e voltar —
  scroll preservado.
- TODO: reteste ao vivo completo.

### v2.66.1 — sem contagem de ações + alinhamento do HUD
- Teste primeiro (`test-v2661.mjs`, 11 falhas antes) e causa
  confirmada por bug, depois correção (regra do Ricardo).
- Sem contagem de ações (decisão do Ricardo: regra básica lembrada
  pelo jogador, como na maioria dos sistemas Foundry): botões
  Padrão/Movimento/Parcial/Completa gastos, desfazer e resetar fora;
  marcação automática (Avaliar/Auxiliar/Prestar Ajuda/Fintar/
  Investida/Eremita/ativação de modo) e vetos/avisos por ação gasta
  fora; `acoesGastas`/`historicoAcoes` fora do estado (legado some
  na normalização). Abas por tipo de ação continuam só organizando.
  Limites próprios de manobra/modo (Fintar 1/rodada, Kawarimi
  1/cena etc.) ficam — não são contagem de ações do turno.
- Alinhamento — causas: sociais com nome inteiro em 1 de 9 colunas
  (~36px) e `overflow-wrap:anywhere` quebravam/sobrepunham;
  `@container 700px` trocava as abas p/ 4 colunas (2 linhas);
  seções no painel com margem dupla deslocavam cabeçalhos; tiles
  sem altura fixa variavam com o texto; `_abaHud=null` abria painel
  vazio; postura nas Manobras sem aria-pressed/✓ dessincronizava
  do toggle em Modos.
- Correções: atributos 7 colunas + sociais em linha própria de 2,
  chip 32px nowrap centrado; abas sempre 7 numa linha; painel com
  margem uniforme e h2 flex; tiles/favoritos/rolagens 38px fixos;
  HUD abre na aba Padrão; postura com aria-pressed+✓ nas Manobras.
- Arquivos: `module/hud/combat-hud.mjs`,
  `module/hud/estado-combate.mjs`, `styles/sistema.css`,
  `templates/hud/acoes.hbs`, `templates/hud/recursos.hbs`,
  `templates/hud/manobras.hbs`, `system.json`, `README.md`.
- Teste em 5 passos: 1) abrir HUD — Padrão já aberta, sem contador
  de ações; 2) esquerda — atributos/sociais alinhados, sem quebra;
  3) abas numa linha só, cabeçalhos alinhados, tiles mesma altura;
  4) Modos/Manobras — postura liga e 2ª vez desliga, ✓ sincronizado;
  5) Investida/modo ativam sem aviso de ação gasta.
- TODO: reteste ao vivo completo.

### v2.66.0 — proposta de melhoria do HUD (aprovada)
- Teste primeiro (`test-v2660.mjs`, 12 falhas antes) e causa confirmada
  por bug do teste vivo v2.65.4, depois correção (regra do Ricardo):
  faixas foto da ficha reaproveitadas no HUD sobrepunham favorito e
  cortavam texto; scroll era da janela inteira; nowrap nos chips
  sociais; aba ativa sem contraste/sinal; limpar busca sem aba
  anterior deixava vazio; `context.equipamentos` aceitava qualquer
  equipamento (Colete como arma); postura não era toggle.
- Correções: faixas foto fora do HUD (só na ficha), cabeçalho de
  seção em texto simples, info fixa + scroll só no painel com teto,
  estrela 32×32, aba ativa contraste+negrito+borda, chips sem corte,
  grade densa, limpar busca restaura aba (padrão Padrão), selects de
  ataque só com armas, todos os modos toggle na 2ª vez (posturas
  inclusas; modos de poder já alternavam com aria-pressed).
- Ataque Furtivo fora do HUD (decisão do Ricardo): mestre marca
  Desprevenido manualmente + turno extra de iniciativa.
- Arquivos: `module/hud/combat-hud.mjs`, `styles/sistema.css`,
  `templates/hud/manobras.hbs`, `system.json`, `README.md`.
- Teste em 5 passos: 1) token — HUD sem foto, info+abas; 2) Padrão —
  favoritos clicáveis, sem Colete em Disparar; 3) buscar e limpar —
  volta à aba; 4) Modos — ativar e apertar de novo desativa (postura
  idem); 5) rolar painel — info fixa, sem Ataque Furtivo.
- TODO: reteste ao vivo completo; teto de favoritos a decidir.

### v2.65.4 — Prestidigitação ilegível no hover
- Teste primeiro reproduziu pela cascata real do CSS: no hover, fundo
  `#f8efdb` (claro) com texto creme — luminâncias iguais.
- Pesquisa de especificidade confirmou a causa: `.window-content
  button:hover` (0-4-1) vencia o fundo do `.botao-rolar:hover` (0-4-0),
  mas a cor creme deste vencia a cor genérica — par quebrado.
- Correção: seletor reforçado `.window-content .botao-rolar:hover`
  mantém fundo marrom escuro + texto creme. Vale p/ toda perícia,
  habilidade e atributo (mesmo botão), não só Prestidigitação.
- Teste em 5 passos: 1) abrir Principal; 2) passar o mouse em
  Prestidigitação — nome legível; 3) idem outra perícia/atributo;
  4) clicar — rola igual; 5) Principal sem rolar.

### v2.65.3 — rodapé desconexo
- Teste primeiro reproduziu (arte fora da linha de texto), pesquisa na cascata CSS confirmou a causa: arte no fundo do contêiner + padding-bottom de 30px + véu só no texto criava duas faixas separadas.
- Correção: arte e texto na mesma faixa (`.rodape-faixa` com véu sobre a foto), sem faixa vazia embaixo.
- Teste em 5 passos: 1) abrir Principal; 2) rodapé Estudante/Recuperação sobre a arte; 3) sem faixa separada; 4) texto legível; 5) Principal sem rolar.

### v2.65.2 — HUD em branco: causa era o contêiner escondido
- Teste hostil primeiro (pipeline fiel ApplicationV2: frame +
  18 parts de raiz única + contexto/templates reais + parcial),
  pesquisa depois (docs v14: `window.contentTag` padrão é
  `"section"`), correção por último — regra do Ricardo.
- Causa confirmada: o `.window-content` do Foundry v14 é um
  `<section>`; o layout compacto escondia toda `section` exceto
  a info com o painel fechado, inclusive o próprio contêiner —
  janela bege vazia, sem erro (por isso o fallback da v2.65.1,
  que só age em exceção, não salvava).
- Correção: os três loops de `section` (layout, busca/filtro e
  apresentação) pulam o `.window-content`, o contêiner é
  desocultado explicitamente e há guarda CSS
  (`.window-content[hidden]` nunca some; grade compacta com
  `!important` p/ continuar grade). Teste confere a cadeia de
  ancestrais visível, não só o nó (o teste anterior olhava o nó
  e passava com o pai escondido). Bônus da auditoria: import
  faltante de `grupoAcaoDeTexto` (desde a v2.18.0) derrubava o
  `_prepareContext` de quem tinha ferramenta — reproduzido no
  mesmo teste e importado.
- Teste em 5 passos: 1) selecionar token — HUD abre com info e
  abas; 2) aba Padrão — Ataques/Poderes/Fintas/Outros; 3) clicar
  de novo na aba — volta ao minimizado visível; 4) atributo —
  resistência/perícias; 5) buscar, Esc, aplicar dano — sem
  branco nem duplicar busca.

### v2.65.1 — HUD não abre mais em branco
- Correção urgente: ao vivo, o HUD da v2.65.0 abria janela bege
  em branco. A camada de apresentação compacta agora tem
  fallback visível em erro (degrada p/ layout anterior, nunca
  janela vazia), esconder-tudo só vale com o layout aplicado e
  nunca esconde controles da info (descansar/recursos extras),
  grid explícito sem `span 99`, nós movidos (busca, condições
  ativas, Fintas) deduplicados no render parcial e info/barra
  de abas nunca ocultas. Design e automação da v2.65.0 intactos.
- Teste em 5 passos: 1) selecionar token — HUD abre com info e
  abas visíveis; 2) aba Padrão — seções e favoritos no topo;
  3) clicar atributo — resistência/perícias; 4) buscar e Esc;
  5) aplicar dano/condição — HUD atualiza sem duplicar busca.

### v2.65.0 — HUD compacto (prévia aprovada, design da ficha)
- Bloco único no Pergaminho/foto dos Hokages: info à esquerda
  (mesma altura da direita minimizada) com retrato, Vitalidade/
  Chakra, atributos e sociais clicáveis (resistência + perícias/
  testes ligados), deslocamento e condições ativas como
  informação; busca + abas Padrão · Movimento · Parcial ·
  Completa · Reação · Livre · Modos à direita, painel só expande
  ao clicar.
- Padrão separado em Ataques/Poderes/Fintas/Outros; estrela
  favorita sobe o item p/ ★ Favoritos no topo da aba (sem
  duplicar). Sem movimento automatizado (Shunshin/Kinobori/
  Tadayou fora), sem iniciativa/turno/alvo e sem abas Favoritos/
  Rolagens/Condições/Aptidões — aptidão entra pelo custo dela.
- Botões pequenos, estado único por id, busca sem duplicados
  restaurando a aba anterior, Esc limpa/fecha, aria-expanded/
  pressed/selected. Automação e fluxos existentes preservados;
  ApplicationV2 sem `position` na raiz.
- Teste em 5 passos: 1) abrir HUD — bloco minimizado, mapa
  visível; 2) aba Padrão — Ataques/Poderes/Fintas/Outros e
  favoritar sobe p/ o topo; 3) clicar INT/Carisma — resistência
  e perícias/testes roláveis; 4) buscar "katon", Esc — volta p/
  aba anterior; 5) Reação — Esquiva/Bloqueio/Antecipar/Kawarimi.

### v2.64.2 — efeitos por dropdown
- Editar poder: sem caixa selecionável/checkbox; seleção em
  dropdown (`select`, igual Tamanho), uma vaga por nível.
- Opções excluem efeito já pego (outra vaga) e efeito com
  pré-requisito não atendido (nível, aptidão, atributo/perícia/
  poder/efeito exigido). Contador, escolha estruturada e salvar
  preservados; container restrito em dropdown múltiplo só com
  elegíveis.
- Teste em 5 passos: 1) Editar Doton Nv2 com Canhão pego;
  2) vaga nova não lista Canhão; 3) escolher Criar Arma e salvar;
  4) Raiton sem Espírito 8 não lista Lâmina de Raios;
  5) reabrir e conferir contador/escolhas.

### v2.64.1 — correções funcionais (visual do HUD aguarda referências)
- Busca do HUD: casa também o poder dono do efeito ("katon" acha o
  Canhão) e recursos/turno nunca somem — buscar sem resultado
  apagava a janela.
- i18n: fallback quando `localize` devolve a própria chave (saía
  `SHINOBI.Hud.*` cru); chaves Hud novas traduzidas no en;
  `ChakraSenjutsu` e `Kugutsu.AptidoesRestritas` criadas nos dois
  idiomas.
- Layout quebrado mínimo (sem redesenho): banner compacto não
  sobrepõe o descansar, estrela de favorito não vira célula larga
  da grade, Mudar Atitude quebra na grade social; favoritar não
  recolhe Perícias (details mantêm estado entre renders).
- Chat: ataque sem alvo não declara Fracasso/grau; Golpe de
  Misericórdia não posta cartão genérico antes do próprio.
- Cabeçalho sem campo HIJUTSU vazio p/ clã sem hijutsu (Akimichi).
- Duplicata: mesma aptidão duas vezes no mesmo ator é bloqueada na
  criação (arrastar/criar); repetíveis p/ outra escolha livres.
- Teste em 5 passos: (1) buscar "katon"/"canhao" no HUD — acha o
  Canhão e o topo fica; (2) favoritar uma perícia com Perícias
  aberta — continua aberta; (3) atacar sem alvo — sem Fracasso/grau;
  (4) Golpe de Misericórdia — um cartão só; (5) arrastar Diligente
  de novo — bloqueia com aviso.

### v2.64.0 — HUD de combate reorganizado + correções do reteste v2.63.2
- Ricardo (print do HUD): "ele nem parece um hud de combate, me
  parece somente um amontoado de informação, o hud deve agilizar o
  combate, com as ações básicas de combate que não dependam de RP
  e que sejam resolvidas de forma rápida, e rolagens de atributos
  (normais e sociais), perícias (normais e sociais), além dos modos
  de poder, como Jinchuuriki, Juuinka, Senninka etc. e os modos de
  combate, Combate Defensivo, Mira Apurada etc."
- Pesquisa antes de construir
  (`pesquisa-pericias-hud-outros-sistemas.md`): Argon põe
  Saves/Skills/Tools numa gaveta acima do retrato; Token Action HUD
  separa Attributes/Saves/Skills em categorias; Dragonbane promove
  perícia de combate p/ o grupo Combat e mantém o catálogo em
  Skills; social não ganha área própria em nenhum HUD; favoritos/
  busca alcançam testes; fora de combate o HUD troca o conteúdo
  contextual. Layouts: dock inferior (Argon/Beaver), barra de
  categorias (Token Action HUD), menu lateral com abas (Stylish),
  radial só p/ controles/macros. Recomendação aplicada: janela
  atual estreita (mapa visível), caminho principal só combate,
  gavetas recolhidas, nome+valor no botão.
- Antes → depois: topo (nome/barras/notas/filtro) vira faixa
  compacta nome/Vit/Chakra/alvo/turno/iniciativa/busca/favoritos;
  Ações+Defesas+Movimento viram **Ações básicas** de um clique
  (economia, Esquiva anunciando a Dif, Bloqueio, Antecipar,
  Kawarimi, Mover/Passo Seguro) e Ataques em grade CC/CD; Modos
  separam **Modos de Poder** (só possuídos, toggle com estado,
  benefício no tooltip) de **Modos de Combate** (Combate Defensivo,
  Ataque Poderoso, Golpe Atemi, posturas, Mira Apurada, Investida);
  nova gaveta **Rolagens** recolhida (Atributos+CC/CD/ESQ/LM,
  Perícias, Sociais) rolando pelo mesmo fluxo da ficha Principal,
  favorável p/ faixa do topo e achável pela busca; Poderes,
  Aptidões, Manobras e partes condicionais nascem recolhidos
  (escolha persiste por ator; busca/filtro suspendem o colapso).
  Sem texto explicativo no caminho principal; fluxos/automação
  existentes preservados.
- Correções do reteste v2.63.2: diálogos de formulário usam
  `DialogV2.input` — `DialogV2.prompt` sem callback devolve só a
  ação, não os campos (Katon Nv1 marcar Canhão salvava "0
  adicionados" e ficava pendente; idem nível usado, criar item,
  escolher efeitos do container e dano do In'yu). Iniciativa:
  re-preparação com `prepareData()` (não `reset()`) sempre que
  condição/item muda — cabeçalho mostra Diligente +3/Acelerado +2
  sem reabrir, e o chat lista a composição completa. Golpe de
  Misericórdia: só executa contra alvo mirado Indefeso/Paralisado,
  encerra a condição após o golpe e gera cartão de dano (crítico
  letal com dano 0 aplica Sangrando ao aplicar). HUD adota a
  instância atualizada do ator (base × sintético do token) —
  Vitalidade atualiza ao aplicar dano. Técnica restrita diz a
  origem no cabeçalho (ex.: "Clã Akimichi · Técnica restrita") e o
  cabeçalho da ficha nomeia o clã do container possuído sem gravar
  identidade. Ator novo nasce com Vit/Chakra cheios: os três
  `preCreate` usam `updateSource()` (mutar `data` não chegava ao
  documento — era a causa do 10/30). Dano preserva o uuid do token
  em toda a cadeia (fluxo/grupo/aliado/técnica): aplicar debita o
  ator do token, não o template base.
- Teste em 5 passos: (1) selecionar token — HUD abre enxuto
  (topo/ações básicas/ataques/modos/condições; Rolagens e
  catálogos recolhidos), mapa visível; (2) Esquiva anuncia Dif,
  Bloqueio/Antecipar rolam, Mover/Passo Seguro e CC/CD de um
  clique; (3) abrir Rolagens — atributo, perícia (treinada sem
  ponto bloqueada) e social rolam; favoritar uma perícia e rolar
  pela faixa; buscar "furtividade" acha e executa; (4) Katon Nv1
  marcar Canhão e salvar — 1 adicionado, sem pendente; Diligente/
  Acelerado sobem cabeçalho e chat de iniciativa; (5) Golpe de
  Misericórdia sem Indefeso recusa, com Indefeso encerra a
  condição e o cartão aplica dano/Sangrando; aplicar dano muda a
  Vitalidade no HUD na hora.

### v2.63.3 — sem seção Restritas; só Poderes
- Ricardo (prints RESTRITAS e PODERES COMUNS): "retire isto tbm, e
  deixe so poderes no outro". Grupo/seção "Restritas" fora da aba
  Aptidões — aptidão/efeito restrito possuído não é listado, sem
  apagar nada: posse, benefício e HUD intactos, gerenciável pelo
  item/HUD. Especiais do Tensai seguem listadas.
- "Poderes Comuns" vira só "Poderes" na aba Poderes & Jutsus.
- Descrição completa só aparece se acrescentar informação ao
  resumo (igual/subconjunto/quase igual some — print Diligente),
  em aptidão/poder/item.
- Ficha de edição do poder própria (print Doton Editar): material
  claro do item, nome + nível comprado editável + Evoluir +1 no
  topo, contador X/N, efeitos escolhíveis agora em cartões claros
  (Nv · Chakra) e acima do nível recolhível/esmaecido — sem lista
  escura enorme; salvar/cancelar e escolha estruturada intactos.
- Teste em 5 passos: (1) Uchiha com Sharingan — aba Aptidões sem
  seção Restritas; (2) benefício/HUD do Sharingan intactos;
  (3) aba Poderes & Jutsus — título "Poderes"; (4) arrastar aptidão
  restrita do compêndio — entra sem aparecer na lista; (5) Tensai —
  Especiais continuam visíveis.

### v2.63.2 — correções do teste ao vivo da v2.63.0 (local, sem publicar)
- Rodapé Principal/HUD: arte só na faixa inferior/rolando com o
  conteúdo, texto sobre véu e sem `nowrap` truncando.
- Iniciativa: invocação/marionete sem Prontidão fantasma (+3);
  Acelerado/Super Acelerado e Surdo da condição entram no número
  (sem dobrar o Hachimon); Diligente pela identidade completa.
- Restritas: aviso ao arrastar/na ficha sem a origem (Byakugan sem
  clã), grupo próprio "Restritas" (catálogo continua fora), ícone
  branco visível sobre fundo escuro; título já resolvido na v2.63.1.
- Técnica restrita possuída (Controle de Caloria) aparece em
  Poderes p/ usar/remover; container de clã diz o clã no cabeçalho
  (sem "Sem clã × Hijutsu Clã Akimichi"); ator novo nasce cheio
  (sem Vitalidade 10/30).
- Katon/elementais escolhem efeitos de Ninpou usáveis com o
  elemento (LB p. 103–113) — sem escolha pendente impossível.
- Bunshin/jutsu básico/manual abre diálogo de uso (ficha e
  favorito; Shift+clique continua direto).
- Busca do HUD casa só nome da ação/item ("bunshin" sem manobras
  genéricas); alvo T em chip escuro com retículo; condições e
  favoritos sem rótulo cortado/sobreposto.
- Aplicar dano resolve a vítima por uuid (token não-vinculado) e o
  HUD atualiza a Vitalidade; crítico desarmado básico é não-letal
  (sem promessa de Sangrando) e crítico letal com dano 0 aplica
  Sangrando pelo cartão.
- Teste em 5 passos: (1) ator novo NC 4 — Vitalidade 30/30, rodapé
  legível; (2) arrastar Byakugan sem clã — aviso + grupo Restritas,
  e Controle de Caloria em Poderes com clã Akimichi no cabeçalho;
  (3) Katon Nv 1 escolher Canhão e rolar; Bunshin pela ficha e pelo
  favorito abre diálogo; (4) HUD: buscar "bunshin", alvo T visível,
  Acelerado sobe a iniciativa, favorito longo sem sobrepor;
  (5) aplicar dano no alvo e ver a Vitalidade do HUD mudar;
  crítico desarmado sem Sangrando prometido.

### v2.63.1 — ficha de item com design próprio
- Ricardo (print Diligente): "voce nao precisa usar o mesmo design da
  aba principal". Fichas de item simples/limpas: sem faixa foto dos
  Hokages, sem rodapé foto, sem faixa de seção em foto — cabeçalho
  claro legível (ícone + nome + categoria), resumo em cartão, chips
  discretos, h2 simples. Ficha do ator e HUD mantêm o design da foto.
- Janela de item nasce no tamanho do conteúdo (460 × auto), sem
  vazio enorme. Campo morto "Categoria escolhida: Combate" fora da
  aptidão catalogada sem escolha (só aptidão livre mostra).
- Teste em 5 passos: (1) abrir Diligente — cabeçalho claro, resumo,
  chip Combate, Refazer Iniciativa, sem categoria escolhida, janela
  justa; (2) abrir poder/arma — mesma linguagem limpa; (3) Editar
  aptidão com escolha (Perito) — seletor presente; (4) descrição
  completa recolhível abre; (5) ficha do ator/HUD com foto intactos.

### v2.63.0 — HUD, incremento 7: limpeza final (local)
- **Lista única de partes:** `PARTES_HUD` (id + template, na ordem de
  apresentação) deriva `PARTS` e `TODAS_PARTES_HUD`; o render completo
  (trocar de ator) usa a lista única — nenhuma outra lista de nomes.
- **Contexto por parte de verdade:** render parcial só prepara os
  blocos das partes pedidas (`options.parts`); abertura/render completo
  prepara tudo, como antes. Padrões vazios mantêm o bloco de veto da
  Investida seguro em qualquer parcial.
- **Código morto/duplicação fora:** espelho legado em memória dos
  grupos de Manobras (a flag `hudApresentacao` já é a fonte, chaves
  `manobras:<grupo>`), `iniciativaBonus` atribuído duas vezes e
  `temSaqueRapido` sobrescrito (agora cada parte lê a sua fonte).
- **Estado legado saneado:** `normalizarEstadoCombate` só mantém
  chaves conhecidas — campo morto de flag antiga não volta ao gravar;
  valores válidos preservados. Favoritos/apresentação já saneavam.
- **Comentários obsoletos fora** (condições/Sangrando pré-v2.60.0, aba
  Clã/Hijutsu removida). Leituras de DOM restantes são entradas de
  formulário (caixas/seletores), busca/filtro e apresentação — não
  estado de regra escondido no DOM.
- Nenhuma mecânica muda. Teste em 5 passos: (1) abrir o HUD e conferir
  todas as seções; (2) gastar ação e desfazer; (3) buscar técnica e
  favoritar/desfavoritar; (4) marcar condição e Sangrando +/−;
  (5) recolher seção/grupo de Manobras, fechar/reabrir e conferir.

### v2.62.0 — HUD, incremento 6: refino visual (local)
- **Seções colapsáveis persistentes:** toda seção do HUD (exceto
  recursos/nome e turno) ganha ícone + botão recolher/expandir
  (`aria-expanded`); estado por ator na flag `hudApresentacao`
  (fallback em memória sem permissão de escrita), grupos h3 de
  Manobras na mesma persistência. Busca e filtro suspendem o
  colapso (acham dentro de seção recolhida) e limpar restaura.
  Ícone reusa `assets/design/icone-*.svg` da ficha onde existe e
  genérico onde não (TODO arte dedicada).
- **Filtro por custo de ação:** chips Todas/Padrão/Movimento/
  Parcial/Completa/Livre/Reação (LB p. 254–255) no topo, combinando
  com a busca (AND), chip ativo com `aria-pressed` + ✓. Custo vem
  do que já é exibido (`data-custo-acao`, grupo de Manobras, selo,
  rótulo) e de custos já declarados no código (defesas = reação
  etc.); **sem custo declarado o botão fica visível e marcado**
  "sem custo declarado" — esconder o desconhecido fingiria o custo
  e travaria o uso. Controles que não são ação (marcadores de ação
  gasta, condições, recursos, iniciativa, névoa do mestre) não são
  filtrados. Filtro é apresentação: não gasta nem trava nada.
- **Condições:** ativas em destaque no topo da seção (chip grande
  com ícone, × p/ remover, origem dirigida preservada, Sangrando
  ×N com +/− mantido) e lista completa das 28 sob demanda em
  `<details>`; a busca abre a lista se houver resultado dentro.
- **Recurso extra ±5:** Shift+clique nos botões Gastar/Recuperar
  ajusta 5 (title/aria ensinam; clamp 0/máx. no ator).
- **Modo compacto:** botão no topo (`aria-pressed`, persiste na
  mesma flag) densifica seções/botões com alvo ≥ 24px (28px no
  padrão); janela estreitada (< 340px) entra na mesma densidade
  por container query. Janela segue 380px — compacto nunca alarga
  e nenhuma regra nova declara `position` na raiz (bug v2.44.3).
- **Chat:** o modificador de maior impacto absoluto da lista de
  condições de defesa ganha destaque no cartão (negrito/filete +
  "maior impacto"), sem mudar conta nem texto de regra. Demais
  modificadores do fluxo seguem em texto corrido (sem lista
  estruturada, sem destaque inventado).
- **Botão "Fechar HUD" removido** de Condições (redundante): fechar
  é X/minimizar da janela, toggle lateral ou Alt+H.
- Teste em 5 passos: (1) recolher Jutsus e um grupo de Manobras,
  fechar/reabrir o HUD e conferir recolhidos; buscar uma técnica
  da seção recolhida e ver ela aparecer, limpar e voltar recolhida;
  (2) chip Padrão: Movimento conhecido some, botão sem custo fica
  marcado, clicar de novo volta p/ Todas; (3) marcar Caído: chip
  grande no topo de Condições com ×, lista completa fechada em
  "Todas as condições (28)"; (4) Shift+clique em Gastar de um
  recurso extra: −5 (sem passar de 0); (5) ligar Compacto, fechar/
  reabrir e conferir denso e salvo; atacar alvo caído+fatigado e
  ver o −3 do caído destacado no chat.

### v2.61.0 — HUD, incremento 5: dano aplicar (local)
- **Cartão-proposta:** resultado do fluxo (alvo único, área por alvo,
  defesa de aliado/interposição, Técnica Eficiente e rolagem direta
  com vítima) guarda vítima/estado nas flags e mostra
  **"Aplicar dano em [vítima]"** + ajuste do mestre. Rolar ≠ aplicar.
- **Aplicar:** gate dono da vítima ou mestre; debita Absorção →
  Vitalidade (`sofrerDano`), crítico letal soma Sangrando +1
  (LB p. 258; não-letal não), idempotente pelo estado do cartão.
  Cartão mostra absorvido e Vitalidade antes → depois (faixa).
- **Desfazer:** snapshot de Absorção/Vitalidade/acúmulos de
  Sangrando restaurado pelo botão no cartão (mesmo gate).
- **Conta conferida no livro antes de aplicar:** dano fixo fora do
  grau com dureza em dobro (LB p. 258, 274–275) — Meteoros
  1/nível/meteoro (LB p. 108) e Dano Contínuo = nível
  (GAS p. 48–49) não multiplicam mais pelo grau; crítico de margem
  expandida (ex. 14) é grau 4 (LB p. 258); conta do chat fecha
  (base efetiva × grau + fixo); Especialização de Crítico não
  anuncia mais "Sangrando 0".
- Teste em 5 passos: (1) acertar com alvo T e ver botão no cartão;
  (2) dono/mestre aplica: Absorção cai antes da Vitalidade;
  (3) clicar de novo: nada debita; (4) Desfazer restaura tudo;
  (5) crítico letal aplicado marca Sangrando +1 no token.

### v2.60.0 — HUD, incremento 4: condições no token (local)
- **Ícone no token:** as 28 condições têm ícone distinto
  (`assets/icones/condicoes/`, simples provisório — TODO arte) e
  `showIcon` ALWAYS (v14); marcar no HUD, no Token HUD ou por
  macro mostra no token mesmo sem duração. Registro por id em
  `CONFIG.statusEffects` (paleta do núcleo preservada) e
  `preCreateActiveEffect` normaliza qualquer caminho.
- **Sangrando com acúmulos:** flag no efeito, +/− no HUD (0 remove
  condição e ícone), nome "Sangrando ×N", tick automático de
  2 Vit/acúmulo no início do turno (LB p. 277, uma vez por turno,
  sem HUD aberto) e botão de tick manual fora de combate.
- **Migração/sincronia:** efeitos antigos ganham ícone/showIcon
  (Sangrando antigo = 1 acúmulo) ao abrir o mundo como mestre;
  hooks de ActiveEffect sincronizam HUD e ficha do mesmo ator.
- Teste em 5 passos: (1) marcar Caído no HUD e ver ícone no token;
  (2) alternar pelo Token HUD e ver chip do HUD acompanhar;
  (3) Sangrando + duas vezes: chip ×2 e nome do efeito ×2;
  (4) avançar p/ turno dele: −4 Vit uma vez só; (5) − até 0:
  condição e ícone somem.

### v2.59.0 — HUD, incremento 3: alvo/turno/estado (local)
- **Alvo T visível:** faixa com retrato/nome do alvo marcado (+N
  extras, área usa todos) ou aviso sem alvo; hook `targetToken`
  re-renderiza turno/ataques/manobras/poderes. Sem picker — alvo
  continua o nativo do Foundry.
- **Estado persistente:** ações gastas, Kawarimi, limites 1×/rodada,
  Investida armada/penalidade, concentração do Eremita, Hachimon
  (usos/fechamento), avaliação e alvos localizados vivem em flag do
  ator (`hudEstadoCombate`) — fechar o HUD não apaga, mestre vê,
  outro cliente sincroniza. Rodada nova/cena nova resetam mesmo sem
  HUD aberto. Botão **Desfazer gasto** desfaz a última ação marcada.
- **Efeitos de turno sem HUD aberto:** início do turno processa no
  ator (Investida/Eremita/Hachimon/bônus temporários), execução
  única por turno e só num cliente (mestre ativo ou dono).
- **Iniciativa numa via só:** fórmula do tracker =
  `1d8 + @derivados.iniciativaBonus` (Agi + Prontidão + Diligente +
  Hachimon); HUD/ficha/tracker leem o mesmo número.
- Teste em 5 passos: (1) marcar alvo T e ver a faixa; (2) gastar
  ação, fechar/reabrir HUD e conferir marcada; (3) Desfazer gasto;
  (4) avançar turno sem HUD do ator aberto (Hachimon cobra);
  (5) rolar iniciativa pelo tracker com Diligente (+3 incluso).

### v2.58.0 — HUD, incremento 2: busca + favoritos (local)
- **Busca no topo do HUD:** filtra todas as ações/seções sem acento
  nem caixa (vários termos = todos precisam casar; casa nome da
  linha, botão, grupo e seção), esconde linha/seção vazia, abre o
  `<details>` de efeitos com resultado e suspende o colapso de
  Manobras enquanto busca (volta ao limpar). **↓/↑** navega entre
  os resultados, **Enter** usa (Shift+Enter = uso rápido do
  incremento 1), **Esc** limpa; contagem em região `aria-live` e
  aviso quando nada casa. Recursos/turno (status) nunca somem.
- **Favoritos do verbo:** estrela (☆/★, `aria-pressed`) ao lado de
  cada ação favorável (mesma lista da hotbar) ou arrastar a ação/
  item possuído para a **faixa curta no topo**; teto de **8** com
  aviso (não adiciona o 9º, nada mais é bloqueado), × remove da
  faixa. Persistem em flag do ator (seguem o personagem entre
  clientes/sessões, identidade sem custo/saldo — mudar custo não
  duplica).
- **Usar favorito = usar o botão original:** clicar na faixa
  dispara o botão da lista (mesmo `usar()`, alvo T, defesa,
  diálogo, caixa da linha, veto e custo/saldo do botão); Shift+
  clique rápido, clique-direito abre o item e arrastar p/ hotbar
  continuam valendo na faixa. Favorito órfão (item apagado) some
  da faixa com aviso e é podado da flag, sem quebrar o HUD.
- Teste (5 passos): 1) buscar "canhao" sem acento: só a técnica e
  sua seção ficam, Esc restaura tudo; 2) ↓/↑ + Enter usa o
  resultado com alvo T, Shift+Enter sem diálogo; 3) ☆ em 2 ações
  (e arrastar outra p/ faixa): faixa no topo, fechar/reabrir o HUD
  mantém; 4) clicar favorito (e Shift+clique) = mesmo fluxo do
  botão, clique-direito abre o item; 5) favoritar até 8: o 9º
  avisa e não entra; apagar item favoritado: some da faixa com
  aviso.

### v2.57.0 — HUD, incremento 1: acesso rápido (local)
- **Alt+H registrável** (Configurar Controles) abre/fecha o HUD do
  token selecionado, pelo mesmo toggle da barra lateral.
- **Hotbar:** arrastar ação do HUD (ataque, poder/técnica, aptidão,
  arma de fogo, ferramenta, defesa, Kawarimi, iniciativa) ou item
  possuído para a hotbar cria macro que executa o mesmo fluxo
  (alvo T, defesa e diálogo inclusos), sem duplicar a hotbar nativa.
  Macro de item removido/personagem ausente avisa, não falha calada.
- **Gestos:** Shift+clique em poder comum/restrito usa sem o diálogo
  de nível (nível comprado); clique-direito abre a ficha do item/
  técnica. Botões seguem focáveis por teclado, com dica no título.
- **Custo/saldo no botão:** ataques e Mira/Cambalhota mostram a ação;
  poderes mostram ação + chakra custo/saldo (e Vitalidade quando há);
  ferramentas/arma de fogo levam custo de ação nos dados do botão.
- Teste (5 passos): 1) Alt+H abre/fecha e pode ser trocado em
  Configurar Controles; 2) arrastar Golpear e um poder p/ hotbar e
  executar com alvo T; 3) Shift+clique num poder: sem diálogo, chakra
  debitado; 4) clique-direito abre o item; 5) custo/saldo conferem
  antes e depois do uso.

### v2.56.0 — poderes, incremento 6: limpeza final (local)
- **Campos mortos/duplicados fora dos schemas** (auditoria campo a
  campo: leitura em module/templates, geradores e packs):
  `JutsuData.elemento` (natureza estruturada/catálogo manda),
  `JutsuData.nivel` (duplicava `nivelComprado` no poder) e
  `JutsuData.nivelUsado` (nível usado é escolha transitória do
  diálogo de uso, v2.53.0 — não é estado do item);
  `HijutsuData.efeitos` (texto gigante duplicando o catálogo,
  nunca lido), `fonte`, `livro`, `atualizacao` e `todo` (só
  catálogo em código). Cópias fora do schema da técnica restrita
  do pack (`fonte`/`livro`/`natureza`/`custoVitalidade`) também
  saem na migração.
- **Migração segura e idempotente** (`migrateData`, padrão
  v2.50.0): texto `elemento`/`natureza` → `naturezaId`; nível
  conhecido (`nivel` do poder/manual, senão o antigo
  `nivelUsado` do efeito/técnica) → `nivelComprado` quando vazio.
  Posse, escolha, PP, HUD, uso e AE intactos; item de pack antigo
  migra ao arrastar/abrir — packs e módulo **não** regenerados
  (módulo segue v1.4.0).
- **Preservados com função:** `rank`/`acao`/`alcance`/`duracao`/
  `custoChakra`/`habilidadeTeste`/`dano*`/`selos` (técnica manual
  do mestre + fallback), container livre `tipo`/`claAssociado`/
  `acao`/`custos`/`preRequisitos`/`recursoEspecial`/
  `modoJinchuuriki`/`bijuu` e o `nivel` do container (é o nível
  comprado dele, sem duplicado). Geradores nascem no schema limpo.
- Teste (5 passos): 1) abrir ator antigo: poder/efeito/container
  com mesmo nível, escolha e PP; 2) arrastar poder+efeito do
  compêndio: natureza e nível conhecidos certos, sem campo morto
  na ficha; 3) usar efeito: diálogo de nível usado transitório,
  chakra/cartão/AE como antes; 4) arrastar container hijutsu e
  técnica restrita: escolha/gate/PP intactos; 5) técnica manual:
  rank/ação/custo editáveis e nível conhecido no Editar.

### v2.55.0 — poderes, incremento 5: restritos arrastáveis + AE (local)
- Compêndio (módulo v1.4.0): **641 entradas** em 28 packs (era 447) —
  +19 containers de clã e +176 técnicas restritas roláveis direto
  nos packs de hijutsus do livro de origem (LIVROS, sem pasta
  interna: LB 135 · GAS 6 · H1 86 · H2 156), −1 container Magen.
  Aptidões/itens/definições do poder não duplicam (talento, fluxo de
  equipamento e container já existem).
- **Magen é um poder só** (LB p. 233: poder restrito, Int 6 +
  Fascinar/Miragem/Ilusão Profunda): compra/efeitos/PP no item de
  poder comum `magen` (16 efeitos escolhidos); container duplicado
  saiu do compêndio e o legado no ator não cobra PP (aviso p/
  remover). Dois itens compráveis duplicavam acesso e PP.
- Identidade estruturada `(origemTipo, origemId, efeitoRestritoId)`,
  gate (`requerAptidaoId`, par do Mangekyou) e **traits** no item +
  `CONFIG.Item.compendiumIndexFields` (filtro por origem/livro/
  ação/gate no índice). Arrastar técnica garante o container da
  origem e marca a escolhida (compra explícita; PP no container,
  técnica custa 0); container abaixo do nível avisa sem evoluir
  sozinho; gate de aptidão/par continua no uso. Container de clã
  manda em nível/escolha/PP; sem container, legado por clã intacto.
- **AE aplicado/manutenção:** cartão de uso (restrito e comum sem
  teste) traz "Aplicar efeito (AE)" — copia AE marcador aos alvos
  marcados (T) ou ao próprio usuário, com origem + nível usado nas
  flags, gate dono/mestre, sem duplicar a mesma origem+efeito.
  Sem changes/duração inventados: texto do efeito manda.
- Correção: `efeitosEscolhidos`/`escolhaDefinida` do container
  viviam no schema de equipamento; agora no `HijutsuData`.
- Teste (5 passos): 1) arrastar Amaterasu sem container Uchiha:
  container criado, técnica escolhida, PP conta 1×; 2) usar sem
  Mangekyou/par: gate recusa; com: rola e cartão traz botão AE;
  3) marcar alvo (T) e aplicar AE: marcador com origem/nível,
  clicar de novo atualiza sem duplicar; 4) arrastar Clã Hyuuga e
  escolher efeitos: HUD lista 1×, sem duplicar grupo do clã;
  5) Magen: só poder comum no compêndio; container legado avisa e
  não cobra PP.

### v2.54.0 — poderes, incremento 4: ficha refinada (local)
- Ficha de poder comum/restrito no padrão da aptidão: resumo em
  destaque (curado nos 10 poderes + 74 efeitos comuns; restrito por
  truncamento fiel da descrição), chips natureza/nível/tipo/origem,
  linha de execução (ação · selos · alcance/alvo · duração · chakra
  de uso visível), gate/pré-requisito ✓/✗/? sem bloquear, efeitos
  agrupados por estado com próximo desbloqueio esmaecido, Usar e
  descrição completa recolhível. Jogar = leitura limpa; Editar = só
  o necessário (catalogado não editável).
- **PP e página fora da ficha** (subtítulo, campos, referência e
  linhas de efeito); conta interna de PP intacta. Chakra de uso
  continua visível — é custo de mesa.
- Teste (5 passos): 1) Katon: resumo/chips/grupos, próximo
  desbloqueio esmaecido; 2) Magen sem Int/aptidões: gate ✗, com:
  ✓; 3) efeito Canhão: execução + chakra, Usar abre diálogo;
  4) container hijutsu: resumo, pré-requisito ?, grupos com Abrir;
  5) Amaterasu: gate aptidão/par ✓/✗, sem PP/página em nenhuma.

### v2.53.0 — poderes, incremento 3: diálogo de uso (local)
- Usar poder comum (HUD, aba Poderes ou ficha do efeito — mesmo
  fluxo `usar()`) abre diálogo: nível usado transitório ≤ comprado
  (padrão = comprado), preview ao vivo de chakra derivado, dano
  base do catálogo, Dif de resistência, execução
  (ação/alcance/alvo/área/duração) e selos. Cancelar não gasta.
  Nível usado **não grava no item** — vai para a nota da rolagem /
  cartão e flags (`nivelUsado`, `efeitoId`, `poderId`).
- Pendente não rola: efeito não escolhido (escolha pendente) ou
  técnica ganha acima do nível comprado recusa com motivo, antes
  de gastar chakra. Selos continuam gate antes do gasto.
- Restrito (`usarEfeitoClaHijutsu`, HUD/ficha do efeito): mesmo
  diálogo, nível ≤ container (clã sem container: nível do
  efeito), preview chakra/Vitalidade/ação; selos e pré-requisito
  não são campo do catálogo restrito — aviso "ver texto", sem
  bloqueio inventado. **Custo de Vitalidade do catálogo agora
  debita** (direto, sem Absorção), validado junto com o chakra
  antes de debitar qualquer um; insuficiente recusa sem gastar.
  Cartão/flags levam nível usado e custos.
- Uso programático: `opts.nivelUsado` / `opts.semDialogoUso`
  pulam o diálogo (nível continua transitório e preso ao teto).
- Teste (5 passos): 1) Katon Nv 4 usar Canhão: diálogo padrão 4,
  baixar p/ 2 muda chakra/dano no preview, cancelar não gasta;
  2) confirmar: cartão/rolagem mostra nível usado, item intacto;
  3) poder pendente: efeito não escolhido recusa com motivo;
  4) restrito com custo de Vitalidade: preview mostra, debita os
  dois ou nenhum; 5) Mangekyou/par e legado rolam como antes.

### v2.52.0 — poderes, incremento 2: escolha estruturada + pendente (local)
- Comum de efeitos escolhidos: escolha na compra gravada no item de
  poder (`efeitosEscolhidos: [ids]`, 1 por nível, LB p. 92); itens
  dos efeitos seguem materializados p/ uso/HUD. Arrastar poder sem
  efeitos nasce **pendente** (aviso ao arrastar, na aba Poderes, na
  ficha do poder e na validação), sem bloquear e sem efeito até
  escolher. Faltante/excedente/acima do nível/desconhecido avisam e
  persistem. Diálogo com contador "X de N" reagindo ao nível
  digitado (acima desabilita; técnicas ganhas atualizam ✓/·).
- Técnicas ganhas (Fuuinjutsu/Iryou/Rasengan) são efeito **por
  nível derivado** do nível comprado (LB p. 85), separadas da
  escolha na compra — não gravam `efeitosEscolhidos`.
- Restrito (hijutsu-container): container guarda
  `efeitosEscolhidos` + `escolhaDefinida`; diálogo na ficha do
  hijutsu marca os efeitos conhecidos (acima do nível desabilitado,
  sem cota inventada — livro não dá 1/nível p/ restrito). Sem
  escolha definida, pendente e nenhum efeito restrito rola; efeito
  acima do nível do container ou não escolhido não rola (motivo no
  uso/HUD). Gate de aptidão/par do Mangekyou preservado; clã sem
  container segue como antes. Legado migra definido com os efeitos
  já desbloqueados/visíveis — nada que rolava deixa de rolar.
- **PP conta restrito**: container poder restrito/poder+aptidões
  soma o nível na conta de PP (1 nível = 1 PP, LB p. 84), inclusive
  aviso ao arrastar; container só de aptidões é acesso gratuito
  (LB p. 29, aptidão paga 2 PP cada); tipo não consta = 0 (não
  inventa). Atenção: PP restante de ator com poder restrito cai
  pelo nível do container (antes fora da conta). Magen comum +
  container Magen contam os dois — duplicidade é o incremento 5.
- Migração: escolha comum legada (itens de efeito) vira ids
  gravados; container legado define escolha (acima). Packs atuais
  migram ao arrastar/abrir; módulo segue v1.3.0.
- Teste (5 passos): 1) arrastar Katon: pendente, sem efeito;
  escolher no diálogo com contador reagindo ao nível; 2) evoluir
  poder: faltante novo aparece pendente; 3) Fuuinjutsu: técnicas
  por nível sem escolha; 4) arrastar Kamijutsu: pendente, PP conta
  o nível, escolher efeitos e rolar no HUD, acima do nível não
  rola; 5) ator legado/Uchiha: técnicas e par do Mangekyou iguais.

### v2.51.0 — poderes, incremento 1: identidade + nível (local)
- Identidade consistente: poder/efeito já eram `poderId`/`efeitoId`;
  jutsu básico ganha `basicoId` (grátis pelo id — renomear não faz
  pagar PP), container ganha `hijutsuId` e o ator `identidade.claId`
  (nome vira exibição/legado). Renomear container/clã não quebra
  lista, HUD nem recurso. Migração uma vez pelo nome (mestre, no
  `ready`; criação também preenche), posse/nível intactos.
- ID desconhecido (poder/efeito/básico/hijutsu/clã/natureza) e
  duplicado (poder/efeito/básico/hijutsu) avisam na validação da
  aba Poderes, na ficha do item e ao arrastar — sem bloquear.
- Natureza estruturada `naturezaId` (5 elementos + Ninpou): a
  automação lê dela/catálogo, não do texto `elemento` (legado).
  2º poder elemental sem Espírito 10 avisa (LB p. 89–90); texto
  divergente da natureza avisa e não manda.
- `nivelComprado` é o teto conhecido (PP = nível, LB p. 84):
  Evoluir como ação na ficha do poder (+1 nível/+1 PP), diálogo e
  evolução avisam limite metade do NC (LB p. 27) e PP que falta,
  sem bloquear o mestre. Nível usado fica preso a
  [mínimo do efeito, comprado] no uso, na ficha e ao salvar o
  diálogo. Ficha do poder: nível/natureza somente leitura.
- Restrito: gate no dado do catálogo (`requerAptidaoId` nas 19
  técnicas ligadas a aptidão + Mangekyou/par), nunca registro
  externo. Escolha estruturada/pendente é o incremento 2.
- Geradores do compêndio já nascem com os ids (packs atuais migram
  ao arrastar; módulo segue v1.3.0).
- Teste (5 passos): 1) ator antigo abre: poderes/efeitos/básicos,
  container e clã com posse e PP iguais; 2) renomear Bunshin,
  container e poder: grátis/efeitos/automação intactos; 3) arrastar
  poder/efeito já possuído: aviso de duplicado; 4) Evoluir poder
  acima do limite/sem PP: aviso, entra mesmo assim; 5) efeito com
  nível usado acima do comprado: uso preso ao teto com aviso.

### v2.50.0 — aptidões, incremento 5: limpeza final (local)
- Campos mortos do item talento aposentados do schema: `tipo`,
  `origem`, `custo`, `fonte`, `todo`, `gratuita` e `categoria`
  (dois sentidos). O que tinha função migrou no `migrateData`:
  tipo "Restrita…" → booleano `restrita`; texto de `categoria` →
  `categoriaLegada` (escolha antiga preservada p/ migração da
  escolha estruturada e exibição). Categoria do livro, fonte e
  resumo vêm do catálogo; gratuitas contam pelo total (3
  primeiras unidades). Item antigo/pack antigo migra ao abrir;
  posse, escolha e automação intactas.
- Bônus numérico fechado lido do catálogo num lugar só
  (`bonusCatalogoAptidao`): Reflexos, Mobilidade, Intuição,
  Diligente e Bloqueio Ambidestro não duplicam o número em
  documents.mjs. Fluxos especiais continuam código por id.
- Presets de criação, aquisição de restrita e geradores do
  compêndio já nascem no schema limpo (packs atuais migram ao
  arrastar; módulo segue v1.3.0).
- Teste (5 passos): 1) ator antigo abre: aptidões possuídas com
  bônus e escolha intactos; 2) restrita antiga abre na ficha
  restrita; 3) Especialista antiga sem escolha estruturada:
  texto antigo à vista, pendente sem bônus; 4) criar aptidão e
  aptidão restrita à mão: fichas certas; 5) Diligente/Reflexos:
  iniciativa/ESQ iguais aos de antes.

### v2.49.0 — aptidões, incremento 4: restritas no compêndio (local)
- Aptidões restritas de clã/hijutsu arrastáveis do compêndio (módulo
  v1.3.0): 127 entradas talento nos packs de hijutsus do livro de
  origem sob LIVROS (LB 31, H1 37, H2 59), itens direto no pack sem
  pasta interna, sem catálogo na ficha. Cobertura: efeitos "Aptidão"
  de clã/hijutsu (Maximizar uma vez só; Desarme Agressivo já estava em
  Aptidões de Combate) + Samurai (9) + Tensai/Genialidade (5). Saika
  Ikki e Kugutsu já tinham pack próprio.
- Ao arrastar: identidade por `aptidaoId`, escolha estruturada vazia
  (par do Mangekyou pendente na ficha da aptidão), benefício concedido
  pela posse (gate da v2.45.0). Arrastar já possuída avisa sem
  bloquear (evoluir é na ficha da aptidão). Ícone genérico nas
  restritas sem emblema de clã — TODO arte.
- Teste (5 passos): 1) compêndio LB > Hijutsus: arrastar Mangekyou,
  escolher o par na ficha; 2) H1: arrastar Suika, recurso/benefício
  ativos; 3) arrastar a mesma de novo: aviso de duplicada; 4) Samurai
  Espadachim do pack H1; 5) ficha sem catálogo de clã/hijutsu.

### v2.48.0 — aptidões, incremento 3: ficha refinada (local)
- Resumo curado do que a aptidão faz nas 45 de Combate (campo
  `resumo` do catálogo, 1–3 frases fiéis ao livro; Diligente no
  exemplo do Ricardo). Demais categorias seguem no truncamento do
  efeito até serem curadas.
- Pré-requisitos com estado por item na ficha: ✓ cumprido / ✗
  faltando / ? manual (contexto do ator dono; sem ator, só texto),
  sem bloquear. Sem pré-requisito, a linha some. Guerreiro checa
  For ou Des pela categoria escolhida.
- Botão Usar + estado na ficha (mesmo fluxo do HUD): usos
  declarados de Combate e Refazer Iniciativa do Diligente, com
  "1×/cena — disponível/já usada" e "1×/rodada" do Trespassar.
- Hierarquia limpa: categoria só no chip (subtítulo não duplica),
  escolha em largura cheia, par do Mangekyou sem repetir o
  escolhido, restrita sem chip "não consta" e estado em linguagem
  do jogador ("Disponível").
- Editar enxuto: escolha (seletor), Evoluir como ação (só
  evolutiva, em vez de número livre) e campos só de aptidão livre;
  categoria/pré-requisitos/descrição de aptidão catalogada não são
  editáveis. Sem página, sem custo na ficha.
- Teste (5 passos): 1) Diligente: resumo curado, Refazer
  Iniciativa disponível → usada desabilita; 2) Mira Apurada sem
  Des 12/Tiro Longo: ✗ nos dois; 3) Especialista: escolha em
  largura cheia, Editar sem campos mortos; 4) Lutar às Cegas:
  Evoluir para o Nível 2 no Editar; 5) Mangekyou: par no seletor,
  sem linha repetindo o escolhido.

### v2.47.0 — aptidões, incremento 2: escolha estruturada (local)
- Escolha da aptidão gravada estruturada no item
  (`system.escolha = {tipo, valor}`, valor = id de opção do catálogo
  `ESCOLHAS_APTIDAO`): Especialista/Guerreiro/Dano Extra (categoria
  de arma), Atirador (arcos × arremesso), Maestria (poder), Usar Arma
  (arma marcial/especial ou Espadas), Perito/Perícia Inata (perícia),
  Resistência Maior (atributo) e par do Mangekyou (mesma definição;
  fonte continua o par gravado no ator). Seletor na ficha da aptidão
  (Editar) com opções do catálogo; Jogar mostra a escolha ou
  "escolha pendente". Sem página/custo na ficha.
- Pendente avisa sem bloquear: ficha, lista de Aptidões, HUD e
  validação; sem bônus até escolher (Dano Extra incluído).
- Migração: texto legado em `categoria`/sufixo do nome que casa com
  opção conhecida vira estruturada uma vez (abrir mundo como mestre
  ou criar o item); texto antigo preservado. Não casando (ex.:
  Especialista "Katana", Maestria "Canhão"), fica pendente com o
  texto à vista — nada inventado, nada apagado.
- Automação lê só a escolha estruturada (Especialista, Maestria,
  Usar Arma, Atirador, Guerreiro, genéricas, pré-requisitos por
  categoria). Correção: `bonusAptidoes` referenciava `avisos`
  inexistente (identidade desconhecida) — aviso movido p/ validação.
- Teste (5 passos): 1) Especialista novo: pendente, escolher
  categoria no Editar, +1 só nela; 2) Atirador arcos: +2 arco, 0
  arremesso; 3) item antigo "Armas de Disparo": migra sozinho;
  4) texto que não casa: pendente com texto preservado; 5) Mangekyou
  sem par: aviso na ficha, par escolhido filtra técnicas.

### v2.46.0 — aptidões, incremento 1: identidade + custo (local)
- Pesquisa aprovada pelo Ricardo (pesquisa-aptidoes-itens-foundry.md):
  identidade da aptidão é só o `aptidaoId` — renomear o item não
  desliga automação, nome igual com outro id não liga. Nome só na
  migração/criação (preenche o id uma vez em item antigo/à mão,
  posse e escolha intactas) e legado transitório sem id. Id
  presente e desconhecido avisa na ficha/validação, sem casar pelo
  nome e sem apagar nada. Restrita de clã/hijutsu idem.
- Custo interno conta níveis: evolução cobra +2 sempre (subir
  `nivel` incluído); base + entrada separada "Nível 2" (Diligente/
  Oportunista/Tiro Preciso) é a evolução uma vez só, sem dupla
  cobrança se as duas representações coexistirem. Sem página/custo
  na ficha, como decidido.
- Gratuitas: conta pelo total (3 primeiras unidades) — decisão
  padrão da pesquisa. TODO decisão Ricardo: mestre marcar quais são
  as 3 no Editar da aba Aptidões, sem mostrar custo na ficha.
- Aviso: quem já evoluiu pelo campo `nivel` passa a pagar os +2 que
  a conta antiga não cobrava (regra do Ricardo; conferir PP).
- Teste (5 passos): 1) renomear Diligente: bônus segue; 2) item
  antigo sem id: ganha id ao abrir o mundo (mestre); 3) evoluir
  aptidão: PP +2; 4) base + Nível 2 separado: sem dupla; 5) id
  desconhecido: aviso na ficha, sem automação.

### v2.45.3 — resumo da aptidão, sem custo (local)
- Ricardo: custo de aptidão é sempre 2 (evolução +2) — fora da
  ficha da aptidão (chip, subtítulo, campo gratuita e selo na lista);
  conta interna de PP preservada (3 gratuitas da criação).
- Resumo do que ela faz em destaque no topo do corpo, derivado do
  efeito catalogado (1–3 frases, nada inventado; ex.: Diligente +3
  de Iniciativa e re-rolagem 1×/cena aceitando a segunda). Depois
  categoria/nível, escolha, pré-requisitos; descrição completa só
  recolhível quando passa do resumo. Jogar leitura, Editar campos.
- Teste (5 passos): 1) Diligente: resumo, sem custo; 2) aptidão de
  texto longo: completa recolhível; 3) Perito escolhe perícia;
  4) Mangekyou par; 5) lista/HUD sem custo de aptidão.

### v2.45.2 — revisão da ficha de aptidão
- Pedido do Ricardo (2026-12-13, prints do Diligente): aptidão não
  cita página na UI do jogador — lista, HUD, subtítulo, referência
  e tooltips sem "LB p. …" (dado interno preservado; outros itens
  mantêm a referência).
- Ficha enxuta: cabeçalho legível sobre a foto (nome creme com véu
  escuro), descrição/efeito em destaque logo abaixo, chips de
  categoria/custo/nível, pré-requisitos e escolha da aptidão
  (perícia/atributo do Perito e cia., categoria escolhida, par do
  Mangekyou). Saíram TIPO × CATEGORIA (LIVRO) × CATEGORIA ESCOLHIDA
  duplicados, ORIGEM, FONTE e notas longas de sistema.
- Jogar = leitura limpa; Editar = campos de construção (escolha,
  nível, gratuita, pré-requisitos sem catálogo). Rodapé em foto com
  respiro, sem cobrir o texto. Posse/automação intactas.
- Teste (5 passos): 1) lista/HUD sem página; 2) abrir Diligente no
  Jogar: nome legível, descrição, chips, sem campos; 3) Editar:
  campos aparecem; 4) Perito escolhe perícia; 5) Mangekyou escolhe
  par e HUD rola só o par + Susanoo.

### v2.45.1 — "retire esse dois": seções clã/hijutsu fora da ficha
- Decisão do Ricardo (2026-12-13, com prints): seção PODERES DE
  CLÃ/HIJUTSU (aba Poderes) e seção CLÃ/HIJUTSU + MANGEKYOU
  SHARINGAN — PAR DE TÉCNICAS + HIJUTSUS (aba Aptidões) removidas
  da ficha do ator.
- Posse/benefício preservados: aptidão restrita possuída (item
  talento) aparece no grupo normal Gerais de Aptidões, sem seção
  separada; efeitos possuídos/legado idem. Aquisição só-Editar,
  Jinchuuriki/Samurai e recurso do clã continuam.
- Par do Mangekyou só na configuração/ficha da aptidão possuída
  (LB p. 183). Técnicas/poderes de clã/hijutsu possuídos rolam no
  HUD (gate de posse/par inalterado); hijutsu possuído gerenciável
  pelo item/HUD, recurso preservado. Atores legados intactos.
- Teste (5 passos): 1) Poderes sem seção de clã; 2) Aptidões sem
  grupo Clã/Hijutsu/par/Hijutsus, restrita possuída em Gerais;
  3) abrir Mangekyou possuído e escolher par; 4) HUD rola par +
  Susanoo, fora do par não; 5) legado abre sem perder acesso.

### v2.45.0 — sem aba Clã/Hijutsu; Mangekyou pelo par; faixa em foto
- Decisão do Ricardo (2026-12-13, com prints da aba Uchiha): a aba
  Clã/Hijutsu saiu — ela não agregava e mostrava ao jogador o
  catálogo do que ele pode pegar pelo clã. Aba lembrada "cla" cai
  para a Principal; nenhum dado de ator é apagado.
- Regras: escolher clã/hijutsu só dá acesso de compra às aptidões e
  poderes exclusivos, sem custo pela escolha (LB p. 29); aptidão
  restrita pode ser uma das 3 gratuitas se os pré-requisitos forem
  alcançáveis por Genin NC 4, senão 2 PP (LB p. 55–56).
- Aptidão restrita POSSUÍDA = item talento na ficha (comprada/grátis,
  arrastada ou adquirida no modo Editar da aba Aptidões — seletor só
  no Editar, PP pela conta de sempre). Possuídas aparecem no grupo
  Clã/Hijutsu da aba Aptidões e concedem os benefícios como hoje;
  não possuídas não aparecem no Jogar.
- Técnicas ligadas a aptidão ficam na configuração da aptidão:
  Mangekyou escolhe um par — Tsukuyomi e Amaterasu, Kagutsuchi e
  Amaterasu ou Kamui (curto e longo) — e o Susanoo é a terceira
  técnica, fixa (LB p. 183; Susanoo p. 192; todas nível 10). Par
  escolhido na aba Aptidões ou na ficha da aptidão Mangekyou,
  gravado em system.claHijutsu.parMangekyou; só o par + Susanoo
  aparecem roláveis em Poderes e no HUD. Generalizado pelo
  pré-requisito do livro: Mímica ← Nidan (LB p. 181–182), Hipnose ←
  Sandan (LB p. 182), Hakke ← Tenketsu Byakugan, Suika, Corpulência,
  Companheiro Animal, Elemento Natural: Terra, Sensibilidade
  Auditiva, Ritual de Conexão. Poder sem esse gate continua rolável
  em Poderes de Clã/Hijutsu como hoje — nada possuído some.
- Migração: ator existente é legado (system.claHijutsu.legado) e
  mantém tudo que já aparecia, inclusive técnicas do Mangekyou sem
  par escolhido; ao escolher o par, filtra. Ator novo nasce
  não-legado e só vê o que possui.
- O que vivia na aba e continua necessário foi para Aptidões: avisos
  clã OU hijutsu/Bijuu/Jinchuuriki/Samurai, itens hijutsu possuídos
  com recurso atrelado, resumos Jinchuuriki/Samurai e recurso do clã.
  HUD coerente: efeitos filtrados pela posse e técnicas do clã
  possuídas roláveis no HUD.
- Faixa superior em FOTO panorâmica gerada/aprovada pelo Ricardo
  (assets/design/faixa-cabecalho.webp, 2240×280, ~101 KB; sakura,
  nuvens douradas, emblema, montanha com rostos de pedra e torre,
  centro livre p/ título) no lugar do desenho SVG — ficha, item e
  HUD, mesma altura (48px), Principal sem rolar, sem position na
  raiz da janela (lição v2.44.3).
- Mesmo tratamento nos outros fundos (pedido do Ricardo com prints):
  cabeçalhos de seção em foto madeira vermelho-marrom com nuvens e
  losangos dourados (assets/design/faixa-secao.webp, 2240×187,
  ~27 KB) e rodapé em foto pergaminho com rolo, bandana, sakura,
  kunais, shuriken e selo de cera (assets/design/faixa-rodape.webp,
  2240×187, ~53 KB), no lugar do desenho CSS/SVG — ficha, item e
  HUD, alturas preservadas, texto legível por cima.
- TODO: entradas de aptidão restrita no compêndio (módulo) para
  arrastar — hoje a aquisição é pelo seletor do modo Editar ou item
  talento criado pelo mestre.
- Teste (5 passos): 1) ficha abre sem aba Clã/Hijutsu, Principal sem
  rolar, faixa em foto legível com Jogar/Editar; 2) Uchiha novo sem
  itens: Aptidões/Poderes sem catálogo do clã; 3) Editar → adquirir
  Sharingan/Nidan/Mangekyou: aparecem em Aptidões, Mímica rolável,
  Hipnose não; 4) escolher par Tsukuyomi/Amaterasu na configuração:
  Poderes/HUD só com Tsukuyomi, Amaterasu e Susanoo; 5) ator antigo
  (legado): tudo como antes até escolher o par.

### v2.44.3 — janela fora da tela / barra lateral empurrada (causa-raiz)
- A regra do rolo inferior do pergaminho (v2.42.0) declarava
  `position: relative` em `.shinobi-no-sho.sheet`, que é o elemento
  raiz da janela ApplicationV2. Isso vencia o `absolute` do núcleo:
  a janela entrava no fluxo da interface, empurrava a barra lateral
  (~1155px) e o `left/top` virava deslocamento da posição estática
  (ficha nascia em 765+80=845; item em 1600+200=1800).
- Correção: removido o `position` da raiz (sombra mantida); o rolo
  `::after` ancora na janela absoluta do núcleo. Clamp/abertura da
  v2.44.2 permanecem, agora com efeito real.
- Teste (5 passos): 1) criar ator — ficha nasce inteira, barra no
  lugar; 2) item do compêndio — visível na frente, fechar alcançável;
  3) duplo clique em item da ficha — idem; 4) arrastar ficha/item
  para a direita — clamp sem cobrir a barra; 5) rolo inferior do
  pergaminho visível na base.
**Foundry:** v14 (compatibilidade mínima e verificada: 14)
**Idioma:** pt-BR
**Repositório:** https://github.com/darkmonsterpro0-droid/shinobi-no-sho
**Manifesto de instalação:** https://github.com/darkmonsterpro0-droid/shinobi-no-sho/releases/latest/download/system.json
**Escopo desta base:** planilha Ficha SnS 2.1e, abas **Principal, Poderes e
Aptidões, Inventário** + incremento **Hijutsu** (todos os hijutsus) +
incremento **Aptidões de Combate** (todas as aptidões de combate) +
incremento **Armas de Fogo** (5 armas de fogo + munição e as 7 aptidões
restritas Saika Ikki) + incremento **Ferramentas Shinobi Utilitárias**
(9 ferramentas da lista GAS p. 59 + Tampões de Ouvido da tabela GAS
p. 70; Bomba de Fumaça e Tarja Explosiva do Livro Básico) +
incremento **Manobras Avaliar/Auxiliar + Criar Arma/Kousen**
(manobras Avaliar e Auxiliar Aliado, GAS p. 86; Prestar Ajuda, LB
p. 37; Desarme à Distância e Flechada no Joelho, GAS p. 32–33;
efeito Criar Arma, LB p. 95–96; manobras da Kousen, LB p. 132) +
incremento **Shinobi** (o ator shinobi — criação guiada pelos 11
passos, validação de pontos e limites como aviso, evolução por NC
com prévia dos pontos ganhos e botão "Subir NC", LB p. 18–32, 53–55, 126) +
incremento **Kuchiyose** (o poder Kuchiyose e a ficha da invocação —
23 espécies, LB p. 224–232; GAS p. 46–47; H1; H2) +
incremento **Kugutsu** (a marionete como ator — 20 dispositivos, 6
aptidões restritas, Kurohigi/Shirohigi/Akahigi/Hitokugutsu, H2
p. 85–103; planilha, aba KUGUTSU) +
incremento **Databook** (a página do Databook — Mapa de Poder com
radar de 8 eixos, escala 0–5, Biografia e Curiosidades; planilha,
aba DATABOOK; aba removida na v2.17.0 — Biografia e Curiosidades
foram para a Identidade e o radar saiu) +
incremento **Configurações** (a aba Configurações — regras opcionais
do GAS p. 88–99 como toggles, padrão desligado, e ativações
automáticas por posse de hijutsu/aptidão/clã; planilha, aba
CONFIGURAÇÕES; v2.17.0: as regras opcionais viraram configurações
de mundo, só o mestre altera) +
incremento **Poderes das Bijuus para não-Jinchuurikis** (regra
opcional, toggle padrão desligado — 5 poderes: Aoi Katon, Sanbi
Suiton, Yonbi Youton, Gobi Futton, Rokubi Suiton, com acesso às
aptidões do Tensai/Genialidade; GAS p. 99–108; LB p. 241–244) +
incremento **Jinchuuriki completo** (tabelas de benefícios por
nível das 9 Bijuu e nível do Controle Total de cada uma, técnicas
gerais e efeitos exclusivos; H1 p. 22–52) +
incremento **Ciclo de vantagens elementais** (tabela Suiton >
Katon > Fuuton > Raiton > Doton > Suiton, com dureza e dano pela
metade em desvantagem, exceções descritas nos livros e confronto
escolhido no HUD; LB p. 90) +
incremento **Selos de mão** (selos como pré-requisito — a técnica
usa selos ou não; Impedir Selos e Seguir Passo do Samurai, Teste de
Combate Próximo e Selos Rápidos do Mestre dos Selos; a lista dos 12
selos por nome NÃO CONSTA nos livros; LB p. 86, 40; H1 p. 77–78) +
incremento **Hijutsus e clãs divididos por livro** (os 45 hijutsus e
19 clãs organizados por livro-fonte — Livro Básico 4.1.b, Guia
Avançado (10 Anos), Livro de Hijutsus 4.1.b e Livro de Hijutsus Vol
2 (2026) — em 4 compêndios; atualizações posteriores, como o
Tensai, como UMA só entrada, com a versão atualizada valendo) +
incremento **Samurai completo** (as 7 aptidões restritas restantes
do hijutsu Samurai — Espadachim, Sabre Samurai, Iaido, Yojinbo,
Issen, Iaigiri e Armadura Samurai — com Lâmina/Corte de Chakra,
Corte Rápido, Yojinbo, Hadan, Iaigiri, Aparar Lâmina e a Armadura
de Batalha Samurai; H1 p. 75–78) +
incremento **Manobras de combate restantes** (o catálogo completo
das manobras do Livro Básico p. 261–268 — comuns, previsões e
especiais — com posturas (Lutar na Defensiva / Defesa Total),
Flanquear, Fintar, Agarrar, Derrubar, Desarmar, Empurrar,
Investida, Disparar e Lançar Projétil com rolagens, e o −2 das
manobras especiais valendo de verdade (Lutador, Guerreiro,
Espadachim e arma que permite a manobra); LB p. 261–268; GAS p. 86) +
incremento **Poderes comuns do Livro Básico** (10 poderes, 74
efeitos — Ninpou, 5 elementos, Fuuinjutsu, Iryou Ninjutsu, Rasengan
e Magen — com dano/Dif/dureza comuns e pré-requisitos como aviso;
LB p. 91–123; GAS p. 48–55) +
incremento **Fechar os TODOs dos hijutsus** (303 efeitos por nível
catalogados dos 45 hijutsus e 19 clãs, com fonte livro+página,
mostrados na ficha e no HUD, e validação de nível como aviso;
35 dos 63 TODOs fechados, 28 permanecem porque a regra não
consta — LB, GAS, H1, H2) +
incremento **Pastas de compêndio** (os 15 compêndios organizados em
4 pastas na barra lateral do Foundry — Livros, Aptidões,
Equipamentos e Invocações e Marionetes; nenhum compêndio foi
renomeado, removido ou duplicado; nenhuma regra muda).
incremento **Pastas de compêndio** (os 15 compêndios organizados em
4 pastas na barra lateral do Foundry — Livros, Aptidões,
Equipamentos e Invocações e Marionetes; nenhum compêndio foi
renomeado, removido ou duplicado; nenhuma regra muda) +
incremento **Compêndio de dispositivos Kugutsu** (os 20 dispositivos
do livro como itens arrastáveis do compêndio; a aba Kugutsu perde o
seletor e o fluxo passa a ser arrastar do compêndio, como nas outras
abas; H2 p. 92–96, tabela p. 103).
Fora desta base: Cartel de Missões (o usuário disse que não precisa).

## CHANGELOG — v2.44.2 (janela pelo caminho oficial v14, pesquisa 2026-12-13)

A ficha ainda nascia cortada e a de item atrás na v2.44.1.
Pesquisa na documentação oficial v14 (`pesquisa-janela-v14.md`)
mostrou o porquê: clamp em `_onRender`/`setPosition` luta com o
núcleo, e a detecção de abertura não cobria `render({force:true})`
em instância existente. Correção exata da pesquisa:

- **Clamp em `_updatePosition`** (ator, item, efeito, HUD): toda
  posição pedida — nascimento cascade, arrastar, redimensionar,
  parcial do núcleo, posição salva — passa pelo ponto oficial e o
  núcleo aplica o retorno. Removidos override de `setPosition`,
  clamp de `_onRender` e o passe em `requestAnimationFrame`.
  `width/height: "auto"` preservados; minimizada/destacada sem
  clamp; posição válida do usuário intacta; área útil sem a barra
  lateral direita.
- **Nascimento declarado**: `left/top` seguros em
  `DEFAULT_OPTIONS.position` (ator 80/40, item/efeito 200/80).
- **Abertura oficial**: chamadores usam `render({force:true})`;
  abertura cobre instância existente atrás/minimizada —
  `maximize()` se minimizada + resgate de posição + `bringToFront()`
  depois do `await`; assinatura `render(options, _options)`
  completa repassada ao núcleo.

Teste de 5 passos: (1) criar ator — ficha nasce inteira na tela,
sem cobrir a barra lateral; (2) arrastar para a direita sobre a
barra e soltar — volta para dentro; (3) duplo clique num item,
fechar, reabrir o mesmo item e clicar num item do compêndio com a
ficha aberta — item visível na frente; (4) minimizar a ficha do
item e reabrir pelo duplo clique — volta restaurada na frente;
(5) redimensionar o navegador menor que a ficha e reabrir —
dentro da tela.

## CHANGELOG — v2.44.1 (correções do reteste ao vivo 2026-12-13)

Reteste da v2.44.0/módulo 1.2.0 passou design, compêndio plano,
Perito +2 e HUD (drop/ataques/iniciativa/fechar). Restaram 4 bugs:

- **Ficha de ator nascia cortada à direita** (criar ator): o clamp
  no `_onRender` era sobrescrito pela posição de nascimento que o
  núcleo aplica no fim do primeiro render. Agora a abertura espera
  o render do núcleo terminar e só então garante posição (dentro da
  área útil, sem cobrir a barra lateral, centralizada se fora;
  tamanho real do elemento conta) + frente, com segundo passe no
  frame seguinte. Posição salva inválida é resgatada; posição
  válida do usuário não é mexida; re-render interno não rouba foco.
- **Ficha de item invisível/atrás** (duplo clique no Jogar, clique
  no compêndio): `bringToFront` logo após `render(true)` caía antes
  de o elemento existir/ter z-index (no-op). Mesmo caminho novo:
  visível e na frente ao abrir por qualquer caminho (item e efeito
  de clã/hijutsu).
- **Selo "É O SEU TURNO!"** do HUD quebrava em 2 linhas: 1 linha
  (`nowrap` + `inline-block`).
- **Iniciativa rolada fora de combate** não era aproveitada ao
  entrar: combatente novo sem iniciativa recebe a última rolagem
  lembrada (flag); só o cliente do mestre grava; iniciativa já
  definida nunca é sobrescrita.

Teste de 5 passos: (1) criar ator — ficha nasce inteira na tela,
sem cobrir a barra lateral; (2) fechar/reabrir e abrir ator
existente — dentro da tela, posição válida preservada; (3) duplo
clique num item no modo Jogar e clique num item do compêndio —
ficha do item visível na frente; (4) combate com turno do ator —
selo "É O SEU TURNO!" em 1 linha; (5) rolar iniciativa fora de
combate, entrar no rastreador — combatente já com o valor rolado.

## CHANGELOG — v2.44.0 (design da foto de referência do Ricardo)

Pedido do Ricardo (2026-12-13): "utilize esse design para melhorar a
aparencia da ficha, utilize todos os elementos presentes na foto."
Arte própria desenhada em SVG (`assets/design/`), sem copiar a imagem
de referência. Só visual — organização, abas, mecânicas e
comportamentos intactos; Principal sem rolar em 1360×820 preservado
(faixa e rodapé compensados nos respiros).

Elementos da foto aplicados:
- **Faixa superior ilustrada** compacta (48px): sakura nos cantos,
  nuvens espirais douradas, emblema espiral vermelho, montanha dos
  Hokages com rostos + torre de telhado vermelho, pergaminho aberto
  na base da faixa; título "SHINOBI NO SHO" em pincelada com
  subtítulo "FICHA DE SHINOBI"; **Jogar laranja / Editar
  azul-marinho**.
- **Cabeçalho**: nome pesado em caixa alta, rótulos itálicos em caixa
  alta (Vila/Clã/Hijutsu/Patente/Tamanho/Nível/PP), Retrato/Token em
  placas escuras, Vitalidade/Chakra em pincelada verde/azul.
- **Abas com os ícones da foto**: espiral (Principal), pergaminho
  (Poderes & Jutsus), shuriken (Aptidões), leque (Clã/Hijutsu),
  mochila (Equipamentos); Kuchiyose (pata) e Kugutsu (marionete) no
  mesmo traço. Aba ativa vermelho-escura, inativas em pergaminho.
- **Seções** em faixa vermelho-escura com nuvens espirais nos cantos
  e losangos dourados; **molduras decoradas** nos blocos da Principal
  (borda marrom, cantos vermelhos); linhas creme/bege alternadas;
  bordas laterais vermelhas.
- **Rodapé ilustrado**: pergaminho, bandana com placa de metal e
  espiral, sakura, kunai, shuriken e selo vermelho 忍.
- **Ficha de item e HUD** no mesmo material: faixa ilustrada no topo
  e rodapé ilustrado embaixo.

Teste de 5 passos: (1) abrir a ficha — faixa com sakura/nuvens/
montanha/pergaminho, título pincelada, Jogar laranja e Editar
azul-marinho clicáveis; (2) Principal inteira sem rolar em 1360×820,
seções vermelho-escuras com nuvens nos cantos, rodapé com bandana/
kunai/shuriken/selo visível sem cobrir a recuperação; (3) trocar de
aba — ícones espiral/pergaminho/shuriken/leque/mochila, ativa
vermelho-escura; (4) abrir ficha de item — faixa no topo, rodapé
embaixo, texto legível; (5) selecionar token — HUD com faixa no nome
e rodapé ilustrado, botões respondendo.

## CHANGELOG — v2.43.2 (correções do teste ao vivo 2026-12-13)

Caça a bugs pedida pelo Ricardo após o teste ao vivo da v2.43.0.
Nenhuma mecânica nova; só correções:

1. **Ficha nasce dentro da tela** — a ficha do ator abria cortada à
   direita, cobrindo a barra lateral. Agora nasce centralizada no
   espaço útil (viewport sem a barra lateral direita) e posição/
   tamanho são limitados a essa área ao abrir, arrastar,
   redimensionar e restaurar posição salva fora da tela
   (`module/janela.mjs`, fonte única).
2. **Ficha de item visível** — abria fora da tela/invisível; mesma
   regra de posição (item e efeito de clã/hijutsu).
3. **Abrir item da lista** — duplo clique na linha ou clique no
   nome/ícone abre a ficha do item (antes só o Editar do modo
   Editar; no Jogar não havia caminho).
4. **Soltar item no HUD** — arrastar do compêndio/mundo para o HUD
   adiciona ao personagem, como na ficha; soltar outra coisa avisa.
5. **Arma equipada nos Ataques** — Kunai equipada não aparecia (o
   botão ficava "Desarmado" e o chat resolvia "Golpear (Kunai)"):
   item criado/alterado/removido agora re-renderiza o HUD, e arma
   sem categoria no item usa a categoria da Tabela de Armas pelo
   nome (LB p. 137–139).
6. **Iniciativa no combate** — rolar iniciativa grava no combatente
   do rastreador (criando o combatente do token ativo se o combate
   existe); o HUD reflete rodada/turno/combatente atual/iniciativa
   e, fora de combate, a última iniciativa rolada.
7. **HUD órfão** — apagar o ator ou o token dele fecha o HUD.
8. **Nome longo/Patente** — nome em 1 linha com ellipsis (completo
   no title), subtítulo com ellipsis, coluna da Patente mais larga
   e fonte menor ("Estudante da Academia / Genin" legível).

Teste de 5 passos: (1) abrir a ficha — centralizada, sem cobrir a
barra lateral, aba Equipamentos visível; (2) duplo clique numa
aptidão e clique no nome de uma arma — ficha do item abre visível;
(3) arrastar um item do compêndio para o HUD — entra no personagem
com aviso; (4) equipar a Kunai na ficha com o HUD aberto — Ataques
mostra "Kunai (CC/CD)"; (5) com combate ativo, rolar iniciativa no
HUD — combatente entra/atualiza no rastreador e o HUD mostra
rodada/turno/iniciativa; apagar o ator de teste fecha o HUD.

## CHANGELOG — v2.43.1 (correção: carimbo sobre o subtítulo)

Print do Ricardo: o subtítulo "clã · patente · vila" ficava no canto superior direito, cortado e sobreposto pelo carimbo circular de NC. Causa: nome, subtítulo e carimbo disputavam a mesma linha (flex), com o carimbo em overlay absoluto.

- Nome e subtítulo empilhados à esquerda; carimbo em coluna própria, no fluxo do layout — nunca cobre texto, com subtítulo ou nome longos (ellipsis só no limite).
- Varredura da mesma classe: ponta do rolo superior atrás do Jogar/Editar, selo de cera só sobre o canto do retrato, rolo inferior mais fino com respiro no corpo para a última linha não ficar sob ele.
- Organização, alturas e Principal sem rolar preservados (respiros do cabeçalho compensam a linha do subtítulo).

**Teste de 5 passos:** (1) abrir ficha com clã e patente longos: subtítulo legível sob o nome, sem carimbo por cima; (2) nome longo: não encosta no carimbo; (3) Jogar/Editar clicáveis sem overlay; (4) Principal inteira sem rolar em 1360×820, rodapé visível; (5) retrato com selo de cera no canto, Retrato/Token legíveis.

## CHANGELOG — v2.43.0 (automação das Aptidões de Combate base)

Pedido do Ricardo: automatizar por partes as aptidões base (sem clã/hijutsu), começando pelas de Combate. Auditoria completa das 45 em `auditoria-aptidoes-combate.md` (fora do sistema): antes 25 automatizadas, 10 parciais, 10 só descrição.

- **Numéricas de verdade:** Atirador (+2 arco / +3 arremesso simples no dano base, conforme escolha gravada; sem escolha, sem bônus), Bloqueio Ambidestro (+1 no Bloqueio com duas armas/arma dupla), Corpo Esguio (+2 para escapar do Agarrar, ação parcial), Mira Apurada (botão Mirar no HUD; +1 CD consumido no próximo disparo/arremesso), Diligente (refazer iniciativa 1×/cena, segundo resultado vale), Mobilidade (Cambalhota Acrobacia +2 no HUD), Ponto Cego (Fintar como ação de movimento) + Mestre dos Selos (fintar com técnica usa Prestidigitação +2), Tiro Preciso ignora também cobertura parcial do alvo caído, Lutar às Cegas anula desprevenido por visão quando o fluxo declara a causa, Saque Rápido declara sacar/guardar como ação livre.
- **Usos declarados no HUD (parte Aptidões):** Ataque em Movimento, De Pé (remove Caído, 1×/cena como reação), Rolamento (remove Caído), Retirada Rápida (1×/cena, +10 m), Trespassar (1×/rodada), Oportunista Nível 2, Diligente Nível 2 — o sistema valida posse/limite e registra a regra no chat; movimento, gatilho e contagem de ações continuam do jogador/mestre (não move token).
- **Continua parcial:** Ambidestria (soma de dano das duas armas no campo do HUD). Sem resumo visual de bônus na ficha (decisão antiga).

**Teste de 5 passos:** (1) personagem com Atirador (escolha Arcos) e arco equipado: dano base do arco +2 no HUD/chat; (2) Bloqueio Ambidestro com duas armas equipadas: defender com Bloqueio mostra +1 na nota; (3) Mira Apurada: clicar Mirar no HUD e disparar — CD +1 uma vez só; (4) Diligente: Refazer Iniciativa uma vez; segunda tentativa recusada; (5) De Pé caído: botão no HUD remove Caído; repetir na cena é recusado.

## CHANGELOG — v2.42.0 (visual Pergaminho de Missão)

**Contexto:** a ficha estava bem organizada mas "sem sal" (Ricardo); direção B — Pergaminho de Missão — escolhida entre três direções ousadas no estilo dos livros (estudo em `estudos/design-ficha-ousado.md`). Só pele/material/presença: organização, alturas, passo de 26px e Principal sem rolar em 1360×820 intactos; rolos/bordas do pergaminho são moldura interna (gradiente/sombra dentro da janela), sem roubar largura das colunas. Nenhuma mecânica muda.

- **Pergaminho:** fundo tostado texturizado por gradientes (sem imagem pesada), vinheta/bordas enroladas nas laterais, faixa de título como rolo superior com pontas de cilindro e rolo inferior em overlay na borda da janela.
- **Cabeçalho de relatório de missão:** retrato com moldura dupla e selo de cera (❖ dos livros) sobreposto, nome protagonista em display pincelada, subtítulo clã · patente · vila (só leitura) e carimbo circular de NC girado; a linha do subtítulo é compensada nos respiros do cabeçalho para a altura do chrome não mudar.
- **Chips e barras:** chips de combate como placas escuras com número creme, rótulo dourado e filete chama; Vitalidade/Chakra com gradiente, segmentação e estado crítico (preenchimento avermelhado + pulso, respeita `prefers-reduced-motion`) abaixo de 25%.
- **Abas-etiqueta:** etiquetas de pergaminho com furo/cordão, ativa em vermelho-escuro com filete chama e ícone clareado; ícones sem caixa-dentro-de-caixa.
- **Seções e linhas:** h2 em faixa marrom de capítulo com display pincelada e filete chama, h3 vermelho-escuro entre réguas duplas (livros), linhas com alternância quente, hover com filete vermelho e total da perícia em selo escuro.
- **Ficha de item e HUD** no mesmo material (título display, subtítulo vermelho, campos alternados; HUD com nome display, seções e barras iguais).
- **Tipografia de verdade:** Titillium Web 400/600/700/900 e Caveat Brush embutidas (`assets/fontes/`, SIL OFL 1.1 com licenças ao lado), `@font-face` no CSS e registro em `system.json` (`fonts`) — antes a Titillium era só declarada e podia cair para Signika em silêncio. Kristen ITC/Forte dos livros não foram embutidas (licença não verificada).

**Teste de 5 passos:** 1) atualizar sistema para 2.42.0 (módulo compêndio continua 1.1.0) e abrir a ficha em 1360×820 — Principal inteira sem rolar, pergaminho com rolos e selo de cera no retrato; 2) cabeçalho — nome em pincelada, subtítulo clã·patente·vila, carimbo de NC legível sem cobrir campos, chips escuros com número claro; 3) baixar a Vitalidade para menos de 25% — barra avermelha/pulsa, voltar ao normal desfaz; 4) trocar de aba — etiquetas legíveis, ativa vermelha com ícone claro, listas com hover e total em selo; 5) abrir uma ficha de item e o HUD (selecionar token) — mesmo pergaminho, títulos legíveis, console sem erro de fonte.

**TODOs novos da v2.42.0:** (1) verificação ao vivo do teste de 5 passos, com atenção a nome longo × carimbo, Principal sem rolar com o subtítulo e carregamento das fontes; (2) os TODOs das versões anteriores continuam valendo (Perito/Perícia Inata no compêndio etc.).

## CHANGELOG — v2.41.1 (correções do reteste ao vivo da v2.41.0)

**Contexto:** reteste ao vivo da v2.41.0 aprovou HUD, abas, chips, Principal sem rolar, busca de clã, fichas de item, listas, Resistência Maior e Jogar/Editar; restaram dois defeitos, corrigidos aqui sem mudar organização nem alturas.

- **Texto branco sobre fundo claro:** o tema do núcleo do Foundry colore h1/h3/h4 com cor clara própria, vencendo a herança do contêiner; onde a regra nossa não declarava cor (h4 de grupo de poder na aba Poderes, título h1 da ficha de item, h3/h4 do HUD), o título sumia sobre o bege. Cor explícita `--ficha-texto`/`--hud-texto` em todos os títulos sobre fundo claro (h2 segue branco sobre a barra preta).
- **Patente no modo Jogar:** o campo era `readonly` com `datalist`, e a lista de patentes continuava abrindo/selecionável; virou `disabled` como Tamanho/NC/Clã.

**Teste de 5 passos:** 1) atualizar sistema para 2.41.1 (módulo compêndio continua 1.1.0); 2) abrir a ficha, aba Poderes — cabeçalho do grupo de poder legível sobre o bege; 3) abrir uma arma do compêndio — título da ficha de item legível; 4) modo Jogar — Patente desabilitada, sem abrir a lista; 5) modo Editar — Patente editável com a lista normalmente.

## CHANGELOG — v2.41.0 (grande atualização)

**Contexto:** atualização grande autorizada pelo usuário ("teste tudo, pesquise e faça uma atualização Grande de uma vez só"), em 4 blocos, sobre a v2.40.5 publicada e o módulo do compêndio v1.1.0 (hierarquia LIVROS, publicado à parte). Sem migração de mundo; compêndio não regenerado nesta versão.

**Bloco 1 — Fichas próprias por tipo de item:** arma, arma de fogo, armadura, ferramenta/consumível, munição, dispositivo kugutsu, genérico, aptidão (incl. restrita de clã/hijutsu, Sharingan em cadeia), poder comum, efeito/jutsu básico, poder de hijutsu/clã e hijutsu/clã container somente leitura — uma sheet com PARTS por subtipo, ícone/nome corrigidos, criação com subtipo. Detalhes na seção do bloco 1 abaixo.

**Bloco 2 — Correções do reteste + listas usáveis + Pts/Outros:** a causa-raiz do HUD que não abria ("texto is not defined"), das abas Poderes/Aptidões/Clã fechando a ficha e dos chips CC/CD/ESQ/LM em 0 era a mesma classe de bug — seis funções lendo a variável inexistente `texto`, quebrando os derivados de todo ator; corrigidas com testes executando os caminhos reais. Busca de clã casa "hyuga" com Hyuuga (vogal longa dobrada). Listas das 6 abas com busca/filtro, seções colapsáveis, ícone em toda linha e PP/avisos no topo. "Pts [ ] Outros [ ]" em linha. Detalhes na seção do bloco 2.

**Bloco 3 — Perito e Resistência Maior automatizados** (LB p. 76, regras relidas nos livros; o "Espírito 6" era do Clone e foi corrigido): Perito com escolha de perícia e +2 na precisão derivada (sem inflar o nível); Resistência Maior com botão de refazer no chat, gate dono/mestre. Perito e Perícia Inata entraram no catálogo (o pack ganha na próxima regeneração do compêndio — TODO). Detalhes na seção do bloco 3.

**Bloco 4 — Modo Jogar/Editar + refinamentos:** alternância no cabeçalho, padrão Jogar, lembrado por ator na sessão; grupos de Manobras colapsáveis no HUD; código morto removido. Detalhes na seção do bloco 4.

**Fora desta atualização (como combinado):** hijutsu-container completo com migração, cobertura de ambiente, prévia do celular. **TODOs:** regenerar o compêndio para Perito/Perícia Inata arrastáveis; bloquear drop do compêndio no modo Jogar; ícones das seções do HUD; PP de derivadas de clã/hijutsu não somado; re-rolagem da Perícia Inata.

## CHANGELOG — v2.41.0 bloco 4 ( modo Jogar/Editar + refinamentos seguros)

**Contexto:** bloco 4 da grande atualização v2.41.0 (incremento 4 do plano de UX, `pesquisa-ux-ficha-foundry-v14.md`: Play/Edit do dnd5e). **Sem bump de versão** (continua 2.40.5), **sem tocar no compêndio** (`compendium/` e `module.json` intocados) e **sem mecânica nova** — só apresentação/permissão de edição na ficha.

**Modo Jogar/Editar:** alternância **Jogar | Editar** na faixa de título do cabeçalho. **Jogar** (padrão ao abrir) é a mesa: rolagens, Vitalidade/Chakra/Absorção atuais, recursos especiais, equipar/vestir, invocar, busca e listas limpas — somem os botões **Editar/Remover/Editar poder/Criar ficha/Remover dispositivo** e as **linhas de pontos** (Principal/Poderes/Aptidões), e os campos de construção nascem travados (atributos/habilidades/perícias/sociais Pts/Outro/Base, Estudante, nome/Vila/Clã/Patente/Tamanho/NC, dureza manual, máx. de absorção e do Jiongu, parâmetros da marionete/invocação, trocar retrato/token). **Editar** é a construção: tudo como antes do bloco. O modo é **lembrado por ator na sessão** (nada gravado no documento — não é dado de jogo); alternar re-renderiza header/abas/aba ativa sem trocar de aba, sem fechar a ficha e sem mudar a altura (1360×820 nos dois modos; Principal sem rolar). Quem **não é dono nem mestre** nem vê a alternância e fica em Jogar — a trava real de escrita continua sendo a permissão do documento no Foundry, sem duplicar. **Limite da versão segura (TODO):** arrastar item do compêndio continua possível em Jogar (o drop é do núcleo; bloquear exigiria interceptar o `_onDrop`).

**Refinamentos seguros:** (1) **HUD — grupos de Manobras colapsáveis**: cada grupo por tipo de ação (Padrão/Movimento/Parcial/Completa/Livre/Reação/Postura, a parte mais longa do HUD) ganha botão ▾/▸; recolher é só DOM (controles escondidos continuam no DOM, handlers que leem inputs não mudam), estado lembrado por ator na sessão e reaplicado a cada render, inclusive parcial. (2) **Código morto removido** (imports comprovadamente sem uso, única ocorrência era o import): ficha `aptidaoKugutsuPorId`/`efeitosDeHijutsu`/`textoEfeito`; HUD `APTIDOES_COMBATE`/`PODERES_BIJUU`/`tipoUsoItem`/`ATAQUES_INVESTIDA`. **Adiados como TODO (risco/inconsistência):** ícones nas seções do HUD (só há arte para 7 das 17 seções — parcial recriaria a inconsistência da auditoria; entra quando houver arte para todas); alinhamentos restantes da auditoria de 2026-12-13 já foram tratados nas v2.40.4/v2.40.5 e nos blocos 1–2 (restam os ícones do compêndio, fora do escopo deste bloco); bloquear drop do compêndio no Jogar (acima).

**Como testar no Foundry (5 passos):** 1. Abra a ficha: ela abre em **Jogar** — sem Editar/Remover nas listas, sem linhas de pontos, Pts/Outro/Base travados, mas rolar perícia/atributo e editar Vitalidade/Chakra funcionam. 2. Clique **Editar**: botões e pontos voltam, campos destravam; edite um Pts e confira o total derivado; volte a **Jogar** e confira que o valor ficou. 3. Troque de aba, feche e reabra a ficha: aba e modo lembrados, janela sem mudar de tamanho, Principal sem rolar nos dois modos. 4. Como outro jogador (sem ser dono nem mestre) abra a ficha: sem alternância, só Jogar; como mestre, alterna em qualquer ator. 5. No HUD, recolha o grupo **Padrão** das Manobras, gaste uma ação (re-render) e confira que continua recolhido; expanda de volta. Console (F12) sem erros.

**Testes:** `test-v2410-bloco4.mjs` novo **118/118** (alternância: padrão Jogar, memória por ator, mesmo modo = no-op, modo inválido ignorado, não-dono forçado/recusado, mestre pode; contexto das abas carregando o modo sem trocar de aba; controles por modo — construção `.so-editar`, mesa visível, pontos só no Editar, campos de construção travados e vitais livres, NC só-mestre preservado; colapso de Manobras com DOM fake — só os irmãos do grupo, aria/seta, memória por ator no re-render; imports mortos fora; raiz única; data-action × actions; lang; sem bump). `test-v2410-bloco1.mjs` **125/125**, `test-v2410-bloco2.mjs` **123/123**, `test-v2410-bloco3.mjs` **54/54**, `test-v2405.mjs` **83/83**. O clique e o visual reais só o teste ao vivo prova.

## CHANGELOG — v2.41.0 bloco 3 ( Perito e Resistência Maior automatizados)

**Contexto:** bloco 3 da grande atualização v2.41.0: a automação das aptidões genéricas **Perito** e **Resistência Maior**, relidas no Livro Básico (LB p. 76, Aptidões Gerais; genéricas na p. 57). **Sem bump de versão** (continua 2.40.5) e **sem tocar no compêndio** (`compendium/` e `module.json` intocados).

**Regra (LB p. 76):** Perito — escolha uma perícia, **+2 de precisão nos testes dela**; Resistência Maior — escolha um atributo, **refazer um teste de resistência dele recém-realizado**, aceitando a segunda rolagem mesmo pior, sem falha crítica no primeiro. Nenhuma das duas tem pré-requisito, custo ou limite no texto — o "Espírito 6" que o catálogo atribuía à Resistência Maior é do **Clone**, na mesma página, e foi corrigido. Como genéricas (LB p. 57), podem ser compradas de novo só para categoria diferente, sem acumular. **Perito e Perícia Inata faltavam no catálogo** (e no compêndio gerado dele): entraram agora; o pack só ganha as entradas na próxima regeneração do compêndio (TODO de bloco futuro — até lá, criar à mão pelo preset Aptidão com o nome exato).

**O que entrou:** a **escolha vive no item** (`system.categoria`, o mesmo campo da categoria escolhida de Especialista/Usar Arma), com **seletor de perícia/atributo e estado do benefício na ficha da aptidão** (bloco 1), escolha visível na lista de aptidões ("Perito — Acrobacia"), aviso ao arrastar sem escolha ou duplicado, e nome legado ("Perito: Medicina") reconhecido. **Perito**: o +2 entra na **precisão derivada** da perícia — total da Principal com marca "+2" e origem no tooltip, e em todas as rolagens de perícia — **sem inflar o nível** (pré-requisitos, ½ Medicina da cura do Iryou com seu +1 próprio, parâmetros continuam pelo nível). **Resistência Maior**: após rolar o atributo escolhido na ficha (ou Escapar do Agarrar por Força), um **botão no chat** oferece refazer o teste com a mesma precisão; a segunda rolagem vale mesmo pior, falha crítica no primeiro não gera botão, uma vez por teste, com o **gate de permissão da v2.38.0** (só dono do ator ou mestre; terceiro recusado sem gastar nada). Defesas do fluxo ataque-vs-defesa são testes de habilidade, não de resistência de atributo — a aptidão não entra nelas e o fluxo não mudou. A marcação antiga do checkbox de Resistência Maior (removido na v2.40.2) conta como escolha quando há o item sem escolha. HUD sem mudança. **TODO:** re-rolagem da Perícia Inata (mesmo mecanismo, incremento futuro); regenerar o compêndio com Perito/Perícia Inata.

**Como testar no Foundry (5 passos):** 1. Crie um item Aptidão chamado **Perito** (ou arraste a Resistência Maior do compêndio), abra a ficha dele e escolha a perícia/atributo no seletor; confira o estado do benefício e a escolha na lista da aba Aptidões. 2. Na Principal, a perícia escolhida mostra o total **+2** com a marca e a origem no tooltip; role a perícia e confira o +2 na fórmula do chat; outra perícia não muda. 3. Com Resistência Maior: Vigor, role **Vigor** na Principal: o botão de refazer aparece no chat; clique e confira que a segunda rolagem vale (mesmo pior) e o botão não funciona de novo; role um atributo não escolhido e confira que não há botão. 4. Como outro jogador (sem ser dono nem mestre), o botão nasce travado e o clique é recusado sem gastar nada; como mestre, clica por qualquer um. 5. Arraste um segundo Perito para a mesma perícia: aviso de duplicidade e o total continua +2 (não +4). Console (F12) sem erros.

**Testes:** `test-v2410-bloco3.mjs` novo **54/54** (catálogo corrigido; resolução da escolha por categoria/nome legado/sem escolha; +2 no total derivado e na rolagem com nível intacto p/ pré-requisito e cura; múltiplos sem acumular; sem aptidão = comportamento atual; botão da Resistência Maior — oferta, falha crítica sem botão, segunda vale mesmo pior, uma vez por teste; gate dono/mestre × terceiro; marcação antiga; seletor/estado na ficha da aptidão; Principal/lista; invocação; hook/lang/sem bump). `test-v2410-bloco1.mjs` **125/125**, `test-v2410-bloco2.mjs` **123/123**, `test-v2405.mjs` **83/83**. O clique e o visual reais só o teste ao vivo prova.

## CHANGELOG — v2.41.0 bloco 2 ( correções do reteste + listas usáveis + Pts/Outros em linha)

**Contexto:** bloco 2 da grande atualização v2.41.0 (incremento 3 do plano de UX, `pesquisa-ux-ficha-foundry-v14.md`: busca/filtro, seções colapsáveis, ícone na linha, PP/avisos no topo) + as correções restantes do reteste da v2.40.5 + o pedido "Pts [ ] Outros [ ]" em linha. **Sem bump de versão** (continua 2.40.5), **sem tocar no compêndio** (`compendium/` e `module.json` intocados) e **sem mecânica nova** — só apresentação, busca e as correções abaixo.

**Correções (causas-raiz):** (1) **Busca de clã**: "hyuga" não achava "Hyuuga" porque a normalização só tirava acento/caixa e `"hyuuga".includes("hyuga")` é falso. `normalizarBusca` agora dobra vogal longa dos dois lados (letra repetida vira uma: Hyuuga→hyuga, Fuuma→fuma, Juuinka→juinka, Senninka→seninka, Futton→futon; "ou"→"o": Youton→yoton, Shouton→shoton, Souma→soma) e pontuação vira espaço (Chouju-Giga, Rinbo: Hengoku, "— Sem clã —"); novo `correspondeBusca(termo, texto)` é a comparação única do combobox de clã e do filtro das listas. Sem colisão entre os 64 clãs/hijutsus reais. (2) **Chips CC/CD/ESQ/LM em 0 com a Principal em 3**: restavam **cinco** funções da mesma classe do `chaveCla` do bloco 1 lendo a variável inexistente `texto` — `tamanhoIdPorNome`, `penalidadeUsarArma`, `normalizarElemento`, `excecaoConfrontoPorNome` e `especiePorNome`. A primeira é chamada por `tamanhoEfetivoDe()` no `prepareDerivedData` de **todo** ator: o método inteiro lançava `ReferenceError` e nenhum derivado era calculado; a Principal mascarava com o fallback 3 e o cabeçalho com o fallback 0. As cinco foram restauradas e cabeçalho/Principal passaram a usar o mesmo helper (`_valorHabilidade`: derivado, ou atributo+base+outro recalculado — nunca número inventado). O caminho de abertura do HUD e o contexto das abas Poderes/Aptidões/Clã (e das demais) executam sem exceção no teste novo.

**Listas usáveis:** nas abas **Poderes, Aptidões, Clã/Hijutsu, Equipamentos, Kuchiyose e Kugutsu**, busca/filtro por texto no topo (depois de PP/avisos, que ficam no topo em todas — os avisos de armas de fogo/ferramentas, Jinchuuriki/Samurai e das fichas de invocação/marionete subiram para lá), com contagem de resultados e a mesma normalização da busca de clã (sem acento/caixa, vogal longa dobrada). Cada grupo é uma **seção colapsável** (grupo de poder/origem, categoria de aptidão, Jinchuuriki/Clã/Samurai/Hijutsus, os 5 grupos de equipamentos, invocações/poderes/aptidões/técnicas/ataques da espécie, dispositivos/marionetes/aptidões kugutsu); o `<details>` dos efeitos do clã virou a própria seção. **Estado lembrado por ator e por aba** na sessão (termo + seções recolhidas): trocar de aba, editar um campo (re-render) ou fechar/reabrir mantém o filtro; buscar expande as seções com resultado e limpar restaura o recolhimento. Filtrar/recolher é **só DOM** (campo sem `name`, Enter não submete, `change` não dispara o `submitOnChange`): sem re-render, sem fechar a ficha, altura da janela estável (1360×820). **Ícone em toda linha** (reserva por aba quando item/efeito não tem imagem — some a linha sem ícone da auditoria). Formulários (parâmetros/receptáculo, campos da invocação) ficam fora do filtro. Editar/Remover continuam na linha (sair da linha é o modo Jogar/Editar, próximo bloco).

**Pts/Outros em linha:** nas linhas de perícia e habilidade da Principal, o rótulo saiu de cima da caixinha e fica **ao lado** dela — "Pts [ ] Outros [ ]" (e "Base [ ] Outros [ ]" nas habilidades) — mesma altura de linha (24px, ritmo de 26px), Principal continua sem rolar em 1360×820, total/caixas com largura fixa e borda direita alinhada.

**Como testar no Foundry (5 passos):** 1. No campo **Clã**, digite "hyuga": **Hyuuga** aparece; teste "fuma" (Fuuma) e "sem" (— Sem clã —); Esc cancela sem mudar o salvo. 2. Confira os chips **CC/CD/ESQ/LM** no cabeçalho: iguais aos totais das Habilidades de Combate na Principal (não mais 0) em qualquer aba. 3. Nas abas Poderes/Aptidões/Equipamentos, digite parte de um nome (sem acento, ex.: "nevoa", "katana"): a lista filtra com contagem, seções sem resultado somem, Esc limpa; recolha uma seção, troque de aba e volte, edite um campo: filtro e recolhimento continuam; a janela não muda de altura e a ficha não fecha. 4. Na Principal, confira "Pts [ ] Outros [ ]" em linha nas perícias e "Base [ ] Outros [ ]" nas habilidades, tudo visível sem rolar em 1360×820. 5. Selecione um token (HUD abre), abra as abas Poderes/Aptidões/Clã (não fecham), ataque com uma arma marcial sem a aptidão Usar Arma (−3 de precisão anotado) e use uma técnica elemental contra elemento oposto (confronto aplicado). Console (F12) sem erros.

**Testes:** `test-v2410-bloco2.mjs` novo **123/123** (busca com nomes reais e sem colisão; as 5 funções restauradas; chips = totais com/sem derivado e `prepareDerivedData` inteiro; filtro/colapso com DOM fake — estado por ator/aba, busca expande, limpar/re-render restaura, sem re-render; contexto de todas as abas e abertura do HUD sem exceção; estrutura dos templates; raiz única de todas as parts; cruzado `data-action` × actions; lang; sem bump). `test-v2410-bloco1.mjs` **125/125**. `test-v2405.mjs` **83/83** (asserções de normalização atualizadas para a vogal longa dobrada e a do módulo verificado para 1.1.0, que já era a realidade desde o commit do compêndio). O visual e o clique reais só o teste ao vivo prova.

## CHANGELOG — v2.41.0 bloco 1 ( fichas próprias por tipo de item)

**Contexto:** bloco 1 da grande atualização v2.41.0 autorizada pelo usuário (fichas de item por tipo → listas usáveis → modo Jogar/Editar → hijutsu-container → limpeza), conforme `desenho-fichas-item-v2410.md`. **Sem bump de versão** (o bump v2.41.0 é no bloco final; continua 2.40.5) e **sem tocar no compêndio** (módulo v1.1.0 intocado, packs não regenerados, sem migração de mundo).

**O que entrou:** a ficha única de item virou **uma sheet com PARTS por subtipo** resolvido dos campos existentes (`module/item-subtipo.mjs`): arma, arma de fogo, armadura, ferramenta/consumível, munição, dispositivo kugutsu, genérico, aptidão, aptidão restrita (incl. efeito escolhido de clã/hijutsu, Sharingan em cadeia com anterior/próximo), poder comum (nível, efeitos com estado escolhido/ganho/disponível/acima do nível, botão Escolher efeitos no mesmo diálogo da ficha do ator), efeito/jutsu básico (custo efetivo derivado), poder de hijutsu/clã (somente leitura, botão Usar no fluxo de sempre) e hijutsu/clã container somente leitura (listas Aptidões/Poderes/Equipamentos derivadas com estado por nível, invocações exclusivas e vinculadas, bloco Bijuu no Jinchuuriki, **descrição de volta**). Moldura comum na identidade da ficha do ator (bege `#E8E1D1`, barras pretas, Titillium Web), janela 520×640 redimensionável, cabeçalho com ícone clicável 64×64 + nome largo + subtítulo tipo/categoria/fonte/custo, seções Campos/Descrição/Referência; campo de catálogo somente leitura com fonte no tooltip; IDs de catálogo fora da vista principal (só na Referência). **Ícone quebrado e nome vazio da ficha antiga sumiram**: contexto sempre traz nome e ícone (reserva por subtipo quando vazio/genérico), nome vazio nunca vai no submit e `preCreateItem` dá o ícone de reserva do subtipo. **Criação de item com subtipo**: o diálogo de criar pergunta nome + subtipo e pré-preenche type/tipo/categoria/classe (poder/efeito nascem do catálogo). Schema: adições compatíveis `critico`/`tipoDano` em equipamento (initial vazio = vem do catálogo). Equipada/vestida marcadas na ficha do item embutido passam pela automação do ator (uma arma equipada, uma armadura vestida). Nas abas do ator, só entrou o botão **Abrir** nas linhas de efeito derivado (Poderes/Aptidões/Clã) para abrir a ficha do efeito.

**Correção encontrada no caminho (causa-raiz das abas fechando):** `chaveCla()` em `module/config.mjs` lia a variável inexistente `texto` — todo `efeitosDeCla()` lançava `ReferenceError: texto is not defined`, que é o erro que fechava em silêncio as abas Poderes/Aptidões/Clã (o contexto chama `_efeitosClaHijutsu`) e quebrava o HUD. Correção de uma palavra (`nome`), com regressão no teste novo. Chips CC/CD/ESQ/LM mostrando 0 não foram investigados neste bloco.

**Como testar no Foundry (5 passos):** 1. Abra itens de cada tipo do compêndio (Katana, Mosquete, uma armadura pesada, Tarja Explosiva, Flechas, um dispositivo, Acuidade, Katon, um efeito, Kawarimi, Jinchuuriki): cada um abre na ficha do seu subtipo, 520×640, com ícone, nome largo, subtítulo e seções Campos/Descrição/Referência; crítico da Katana somente leitura (15-16), Jinchuuriki com bloco Bijuu e listas, descrição visível. 2. Crie um item novo pela barra lateral: o diálogo pede nome + subtipo; crie uma armadura e confira que nasce na ficha de armadura com ícone; crie um genérico e preencha Tipo "Arma Marcial" — a ficha troca para arma. 3. Na ficha de um personagem Uchiha, aba Aptidões: clique **Abrir** no Sharingan (ficha somente leitura, cadeia com próximo Nidan) e na aba Clã/Hijutsu abra um poder (ex.: Amaterasu) e use pelo botão **Usar**. 4. Arraste Katon para um personagem, abra a ficha do poder e clique **Escolher efeitos**: o diálogo é o mesmo da ficha do ator e o estado dos efeitos atualiza; marque uma arma como equipada e uma armadura como vestida pela ficha do item e confira a automação na ficha do ator. 5. Percorra as abas Poderes/Aptidões/Clã: **não fecham mais**; selecione um token e confira o HUD abrindo. Console (F12) sem erros.

**Testes:** `test-v2410-bloco1.mjs` novo **125/125** (resolver varrendo os 318 itens do compêndio — arma 42, arma-fogo 5, armadura 8, ferramenta 10, munição 3, dispositivo 20, aptidão 55, aptidão-restrita 13, poder 10, efeito 74, jutsu-básico 7, hijutsu 45, genérico só as 26 invocações/marionetes; nenhum item dos 4 tipos em genérico; presets; raiz única das 17 parts; cruzado `data-action` × actions; campos por subtipo; contexto de cada ficha; Sharingan em cadeia; regressão das abas; criação com subtipo; schema; lang; sem bump). `test-v2405.mjs` **82/83** — a única falha é pré-existente (espera módulo verificado 1.0.3, o `system.json` já diz 1.1.0 desde o commit do compêndio). `test-v1030.mjs` 1123/1137 — as 14 falhas são da reorganização do compêndio v1.1.0 (packs 24→28), anteriores a este bloco. O visual e o clique reais só o teste ao vivo prova.

## CHANGELOG — v2.40.5 (correção de alinhamento + pedidos do usuário)

**Contexto:** o usuário pediu uma revisão completa de desalinhamento/descentralização pelo link (auditoria visual da v2.40.3, 36 achados) e, em seguida, três pedidos: **pesquisar o nome do clã** ao selecionar, e as regras de **Estudante da Academia** e de **EXP selecionadas pelo mestre em configurações de jogo** — o EXP, quando selecionado, no **sempre visível** e **só modificável pelo mestre**. Correção +0.0.1, **nenhuma mecânica nova de regra**; a v2.40.5 empilha sobre a v2.40.4 publicada (o reteste ao vivo cobre as duas de uma vez). O módulo do compêndio não foi tocado (continua v1.0.3, verificado). Fora do escopo, como combinado: a **ficha de item** (incremento v2.41.0, fichas próprias por tipo como no D&D — arma, armadura, ferramenta/consumível, aptidão, poder/jutsu, hijutsu/clã) e a barra lateral de compêndios do núcleo.

**Alinhamento corrigido (ficha do ator):** (1) **Altura da janela estável entre abas** — o auto-fit de altura por aba (v2.29.0) fazia a ficha "pular" de tamanho ao trocar de aba; saiu. Abre em 1360×820 (limitado ao viewport) e só muda se o usuário redimensionar. (2) **Abas com larguras iguais**, mesma altura, ícone e respiro ícone↔texto consistentes. (3) **Margem das abas de lista coincidiendo com o cabeçalho** (12px) e recuos internos consistentes (título, caixa de pontos, frase de vazio e listas na mesma vertical). (4) **Cabeçalho**: retrato com a mesma linha de topo do nome; Retrato/Token em metades iguais com o mesmo peso de texto; linha Vila/Clã/Hijutsu/Patente/Tamanho/NC/PP com tratamento interno único (mesma altura/fonte/respiro, NC e PP/NC centrados, placeholder da Patente sem fonte menor). (5) **Recursos e chips**: barras, caixas de valor e "/máx" na mesma altura e centro; chips com respiros consistentes e valores no mesmo tamanho; respiros laterais iguais. (6) **Principal**: barra de pontos com os três blocos distribuídos na largura; **ritmo de linhas igual entre colunas** (passo de 26px nas listas e na tabela de atributos, divisórias alinhando); colunas Precisão/Máximo proporcionais, números com tamanho/peso e linha de base comuns, botão do atributo ocupando a célula e listra por linha sem xadrez; mini-colunas Pts/Outro sem encostar nas divisórias; nome social em maiúsculas como os botões. O retângulo do nome das listas continua em ~60% da linha, como o usuário pediu na v2.40.2 (o vão até o total é consistente porque total/minis são fixos à direita). (7) **Poderes/Aptidões/Clã**: caixa de pontos **no topo nas duas abas irmãs** (antes abaixo em Poderes e acima em Aptidões); linhas de item com **ícone quadrado**, detalhe centrado na linha e **botões Editar/Remover/Rolar com a mesma largura** e respiros iguais; Clã/Hijutsu com hierarquia de títulos (um título da aba, seções em subtítulo). As categorias de aptidão vazias continuam omitidas (só grupos com item) — diferente dos 5 grupos fixos de Equipamentos, de propósito, para não poluir a aba com 7 títulos vazios. (8) **Equipamentos**: linha Ryos/Ryos Guardados/Compartimentos em grade, com Compartimentos como caixa de leitura alinhada à direita; **total de munição só quando há munição** (não duplica mais a frase de vazio); textos de vazio corrigidos para a realidade ("arraste do compêndio para cá" — não há catálogo abaixo). (9) **Ícones do compêndio** normalizados por CSS (`object-fit: contain` + respiro igual + fundo bege) — a arte em si não foi regenerada; se ainda "dançarem", o TODO é normalizar os PNGs na fonte.

**Pedidos do usuário:** (10) **Clã pesquisável** — o select de clã do cabeçalho virou campo com busca: digitar filtra a lista (sem acento/caixa — "hyuga" acha Hyuuga), setas movem o destaque, Enter escolhe, Esc cancela sem mudar o valor; as opções mantêm nome + referência de página e "— Sem clã —", e o valor salvo é idêntico ao de antes (`system.identidade.cla`). (11) **Estudante da Academia como regra de mundo** — nova opção "Estudante da Academia" em Configure Settings (LB p. 28), **ligada por padrão**: até a v2.40.4 o checkbox funcionava sem opção, então mundos existentes não mudam de comportamento sem o mestre desligar. Desligada: o checkbox some da ficha e a marcação guardada no ator deixa de ter efeito nos pontos (não é apagada). Ligada: a marcação por ator continua editável, compacta, no rodapé da Principal. (12) **EXP no sempre visível, só o mestre modifica** — com a "Regra de Experiência Opcional (EXP)" ligada, o EXP vira chip no cabeçalho junto dos chips de combate (saiu do rodapé da Principal); o jogador só lê (campo desabilitado) e qualquer alteração por não-mestre é revertida em `_preUpdate`, no mesmo padrão do NC. O botão **Evoluir por EXP** mora no mesmo chip e continua só do mestre. Desligada, nada aparece.

**Como testar no Foundry (5 passos):** 1. Atualize pelo manifesto para a v2.40.5 (módulo v1.0.3 continua), abra a ficha em 1360×820 e **troque de aba**: a janela **não muda de altura**, as abas têm larguras iguais e as margens das listas coincidem com o cabeçalho; confira cabeçalho (retrato/nome, Retrato/Token, linha de identidade), barras/chips e a Principal inteira sem rolar, com as linhas das colunas no mesmo ritmo. 2. No campo **Clã**, digite parte de um nome (ex.: "hyuga"): a lista filtra; setas + Enter escolhem, Esc cancela sem mudar; confira que o clã salvo é o escolhido e que "— Sem clã —" continua opção. 3. Em **Configure Settings**, desligue "Estudante da Academia" e reabra a ficha: o checkbox some do rodapé da Principal e um ator marcado volta a ter pontos de poder; religue e confira que volta. 4. Ligue a "Regra de Experiência Opcional (EXP)": o chip **EXP** aparece no cabeçalho em qualquer aba; como mestre, edite o valor; entre como jogador e confira que o campo está somente leitura (e o botão Evoluir por EXP só aparece para o mestre com 100). 5. Percorra Poderes/Aptidões/Clã/Equipamentos: caixa de pontos no topo nas duas primeiras, linhas com ícone e botões uniformes, Compartimentos alinhado e sem "Munição: 0" duplicado; selecione um token e confira o HUD abrindo (v2.40.4). Console (F12) sem erros.

**Testes:** `test-v2405.mjs` novo **67/67** (altura estável sem auto-fit, combobox de clã e filtro, regras de mundo estudante/EXP com padrões e gates — incluindo `_preUpdate` revertendo EXP de jogador —, caixa de pontos consistente, verificação cruzada `data-action` × `actions` e raiz única de parts intactas); `test-v2404.mjs` 74/76 (2 falhas esperadas: EXP saiu do rodapé para o cabeçalho, de propósito, e versão antiga) e `test-v1030.mjs` **1074/1074**. O visual e o clique reais só o teste ao vivo prova.

## CHANGELOG — v2.40.4 (correção do reteste ao vivo da v2.40.3)

**Contexto:** o reteste ao vivo da v2.40.3 confirmou sem aba Identidade, chip DUREZA, perícias em duas listas alfabéticas compactas sem grupos, título Poderes Comuns legível e aviso sem token em português — mas **o HUD continuava não abrindo** (erro novo, de template part) e a **Principal não cabia sem rolar** em 1360×820 (faltavam ~120px; com o rodapé, transbordo de ~500px). Correção +0.0.1, **nenhuma mecânica nova, sem antecipar o incremento 3**. O módulo do compêndio não foi tocado (continua v1.0.3, verificado).

**Corrigidos:** (1) **HUD abre** — 10 parts do HUD tinham a seção raiz dentro de `{{#if}}` (condição falsa = zero elementos) e a part kuchiyose tinha duas seções condicionais; o ApplicationV2 exige exatamente um elemento-raiz por part ("Template part \"modos\" must render a single HTML element"). As 10 parts ganharam invólucro sempre renderizado com `display: contents` (layout idêntico); as parts da ficha e da ficha de item já tinham raiz única. Selecionar token abre e acende o botão lateral; o botão alterna abrir/fechar; minimizar/fechar e reabrir sem erro. (2) **Principal sem rolar em 1360×820** — as linhas mediam ~44px apesar do `min-height` de 24px (a altura vinha dos filhos); agora botão/inputs/mini-coluna têm altura explícita (linha ~23–24px), tabela de atributos e títulos menores, linha de pontos mais fina e o rodapé virou faixa horizontal compacta e mínima. Estimativa: Principal ~420–450px dentro do corpo útil — a confirmação visual é do reteste. (3) **Recuperação visível** — a Recuperação Acelerada (GAS p. 98) é opcional e só aparece com a opção do mundo ligada (era assim também na antiga aba Identidade; não se perdeu nada); a faixa do rodapé agora mostra sempre a recuperação natural derivada (noite ≥ 8 h: Vitalidade 10 + 2× Vigor, Chakra 5 + 2× Espírito — LB p. 259–260) e, com a opção ligada, os 3 botões da Acelerada compactos na mesma faixa. (4) **Rodapé mínimo + sempre visível** (pedidos do usuário sobre o print do rodapé) — a **validação da criação e o texto de evolução saíram da ficha** ("as condições para a ficha estar certa não precisam estar 100% na ficha"; a lógica de `validarCriacao()` continua no ator e os avisos de arrastar/pré-requisito continuam nos seus momentos, assim como a linha de pontos restantes); **Tamanho** virou select compacto no cabeçalho e a **dureza manual** virou campo pequeno editável no chip DUREZA; o **checkbox Sensor saiu** — sensor deriva da posse da aptidão/efeito Sensor (o campo fica no schema, oculto, para o incremento futuro de visões extras tipo visão às cegas); **Estudante da Academia** continua compacto no rodapé e a **EXP só aparece com a nova opção de mundo "Regra de Experiência Opcional (EXP)" ligada** (LB p. 32, desligada por padrão — quem usa EXP precisa ligá-la em Configure Settings). (5) **Alinhamento** — Atributos Sociais e Testes Sociais na mesma grade de 3 colunas (nome | valor | fórmula/caixa, títulos na mesma linha, valores/fórmulas alinhados à direita) e centralização vertical das linhas de perícia/habilidade/social (respiro igual em cima e embaixo do retângulo do nome, sem aumentar a altura).

**Como testar no Foundry (5 passos):** 1. Atualize pelo manifesto para a v2.40.4 (módulo v1.0.3 continua), selecione um token: o **HUD abre** e o botão lateral (ninja) acende; clique para fechar, de novo para reabrir, minimize e restaure — sem erro. 2. Abra a ficha em 1360×820: a **Principal inteira visível sem rolar** (atributos, habilidades com Ler Movimento, perícias, sociais, testes sociais e o rodapé em faixa). 3. Confira o cabeçalho: **Tamanho** editável na linha de identidade e **dureza manual** editável no chip DUREZA; no rodapé mínimo, a **recuperação natural** (+Vitalidade/+Chakra da noite), sem checklist, sem evolução e sem checkbox Sensor. 4. Ligue a Recuperação Acelerada e a Regra de Experiência Opcional nas configurações do mundo e reabra a ficha: os 3 botões da Acelerada e o campo EXP aparecem na faixa do rodapé. 5. Troque de aba e volte à Principal; estreite a janela e confira o reflow. Console (F12) sem erros.

**Testes:** `test-v2404.mjs` novo **76/76** (raiz única em todos os templates de part da ficha, do HUD e da ficha de item; HUD abrindo no ciclo simulado com a validação de part do núcleo; estrutura compacta da Principal/rodapé mínimo com recuperação natural, sem checklist/sensor, Tamanho e dureza manual no cabeçalho, EXP condicional e grade dos sociais; verificação cruzada `data-action` × `actions` intacta); `test-v2403.mjs` 51/52 (1 falha esperada: versão antiga) e `test-v1030.mjs` **1074/1074**. O clique e o visual reais só o teste ao vivo prova.

## CHANGELOG — v2.40.3 (correção do reteste ao vivo da v2.40.2 + pedidos do usuário)

**Contexto:** o reteste ao vivo da v2.40.2 confirmou abas trocando e lembradas, tamanho 1360×820, sem coluna Resistência Maior, sem botão do HUD na ficha, alinhamento e retrato×token separados — mas **o HUD não abria** (erro explícito ao clicar no botão lateral). O usuário pediu ainda: tirar a Identidade do sistema, Dureza na parte sempre visível e perícias sem divisão por atributo, em duas listas bem compactas. Correção +0.0.1, **nenhuma mecânica nova, sem antecipar o incremento 3**. O módulo do compêndio não foi tocado (continua v1.0.3, verificado).

**Corrigidos:** (1) **HUD abre** — a causa era `setPosition` numa janela ainda sem elemento (antes do `render`), e o núcleo lia `style` de undefined; agora renderiza primeiro e posiciona depois. Selecionar token abre e acende o botão lateral; o botão alterna abrir/fechar com estado refletido. (2) **Mensagens do HUD em português** — as strings do controle lateral no idioma inglês viraram português, como o resto do sistema. (3) **Título "PODERES COMUNS" legível** — subtítulos de seção com o mesmo contraste dos títulos de grupo. (4) **Janela redimensionável (verificado)** — `resizable: true`, sem largura mínima travada; abre em 1360×820 e estreita/alarga livremente (a automação do reteste não conseguiu arrastar a borda).

**Pedidos do usuário:** (5) **Identidade fora do sistema** — aba, template e campos de biografia/curiosidades/idade/etc. removidos do schema e das línguas ("não iremos precisar dessas informações"); atores antigos com esses dados têm os campos descartados pelo Foundry ao salvar, e a aba lembrada "identidade" cai na Principal. O bloco funcional que vivia lá (tamanho, sensor, dureza manual, recuperação acelerada, evolução/EXP, checklist de criação) desceu compacto para o rodapé da Principal. Nova ordem: Principal · Poderes · Aptidões · Clã/Hijutsu · Equipamentos (+ Kuchiyose/Kugutsu condicionais por último). (6) **Dureza no cabeçalho** — chip "DUREZA n" sempre visível junto de CC/CD/ESQ/LM, valor efetivo (maior entre derivada e manual, conta no tooltip; campo manual no rodapé da Principal; marionete mostra a dureza dela). (7) **Perícias sem grupos, bem compactas** — duas listas em ordem alfabética nas colunas 2–3 (metade em cada uma, só para equilibrar), sem títulos de atributo; linhas de 30px para 24px, mesmo padrão em habilidades e sociais; Sociais na coluna 2 e Testes Sociais na 3 — meta: Principal inteira visível sem rolar em 1360×820 para shinobi comum.

**Como testar no Foundry (5 passos):** 1. Atualize pelo manifesto para a v2.40.3 (módulo v1.0.3 continua) e abra a ficha: **sem aba Identidade**, chip **DUREZA** no cabeçalho junto de CC/CD/ESQ/LM, perícias em **duas listas alfabéticas sem grupos**, bem compactas, e a **Principal inteira visível sem rolar** em 1360×820. 2. Selecione um token: o **HUD abre** e o botão lateral (ninja) acende; clique nele para fechar e de novo para reabrir — sem erro e em português; sem token, o aviso pede para selecionar um token. 3. Na aba Poderes, confira o título **PODERES COMUNS** legível. 4. Estreite e alargue a janela da ficha: redimensiona livremente e as colunas refluem. 5. No rodapé da Principal, confira tamanho/sensor/dureza manual/recuperação/EXP/checklist; mude a dureza manual e veja o chip do cabeçalho acompanhar. Console (F12) sem erros.

**Testes:** `test-v2403.mjs` novo **52/52** (abertura do HUD com o núcleo simulado lendo `style` de elemento inexistente, toggle lateral, mensagens em português nos dois idiomas, Identidade removida com fallback de aba legada, chip de Dureza, perícias em duas listas alfabéticas sem grupos e verificação cruzada `data-action` × `actions` intacta); `test-v2402.mjs` 55/57 (2 falhas esperadas: versão antiga e a asserção da aba Identidade, removida de propósito) e `test-v1030.mjs` **1074/1074**. O clique e o visual reais só o teste ao vivo prova.

## CHANGELOG — v2.40.2 (correção do reteste ao vivo da v2.40.1 + pedidos do usuário)

**Contexto:** o reteste ao vivo da v2.40.1 (mundo "sns teste", Foundry 14 Build 370, 2026-12-12) confirmou nome, derivados ao vivo, cabeçalho fixo, reflow estreito, criação em Shinobi, arrastar do compêndio, Absorção da marionete e nota da invocação — mas **as abas continuavam não trocando** e o **botão COMBAT HUD não abria o HUD** (sem aviso). O usuário aprovou a organização da ficha ("ficou muito bonita") e pediu tamanho padrão como o print dele, uma passada de alinhamento (incluindo linhas de perícia um pouco menores), a remoção da coluna de checkbox Resistência Maior e o liga/desliga do HUD na barra de controles da esquerda, no estilo Argon, em vez de botão na ficha. Correção +0.0.1, **nenhuma mecânica nova, sem antecipar o incremento 3**. O módulo do compêndio não foi tocado (continua v1.0.3, verificado).

**Corrigidos:** (1) **Abas trocam** — a troca virou autossuficiente: grava `tabGroups.primary` diretamente (sem depender do `changeTab` do núcleo, que não trocava nesta ficha), reflete no DOM na hora e re-renderiza com parts explícitas `["tabs", aba]` (o caminho de render parcial já provado ao vivo); o clique chega por dois caminhos idempotentes (`data-action="trocarAba"` + listener direto nos botões do nav) e o nav ganhou a convenção do núcleo (classe `tabs` + `data-group`). Aba lembrada, condicionais Kuchiyose/Kugutsu e fallback de aba legada continuam. (2) **COMBAT HUD abre** — instância presa não renderizada é descartada e uma nova abre; instância minimizada é restaurada (`maximize`) antes de vir para frente; posição fora da tela volta para dentro do viewport; falha ao abrir vira **aviso visível** (antes era erro silencioso no console) e o liga/desliga manual saiu da ficha para a barra lateral (item 8). (3) **Interruptor Retrato/Token legível** — coluna de 96px, imagem de 80px e rótulos numa linha só (antes "RETRATO" quebrava em "RAT/TOR/EN").

**Pedidos do usuário:** (4) **Tamanho padrão 1360×820** (o print dele; a organização não muda) — é só o padrão de abertura, redimensionar continua livre, em tela menor a janela é limitada ao viewport uma vez e o auto-fit de altura agora tem teto 820. (5) **Passada de alinhamento**: títulos de grupo das perícias legíveis (fundo taupe, texto preto), linhas das colunas um pouco menores (30px, pedido do usuário: "fica mais bonito, diminua um pouco") e retângulo do nome um pouco mais estreito (60% da linha, pedido do usuário: "dá diminuir isso um pouco também, na largura") com altura consistente e mini-colunas Pts/Outro alinhadas — mesmo padrão em perícias, habilidades e sociais, título de continuação da 3ª coluna alinhado ao h2 da 2ª, identidade do cabeçalho sem altura fixa e com linha de base comum, rótulos Vitalidade/Chakra com a mesma largura (barras começam no mesmo x), chips centrados e ícone+rótulo das abas centrados. (6) **Coluna de checkbox "Resistência Maior" removida** da tabela de Atributos — a automação viverá na aptidão Resistência Maior, oferecendo a re-rolagem no teste certo (incremento futuro, não implementado agora); o campo continua no schema por compatibilidade, sem exibição. (7) **Retrato × token são imagens diferentes de propósito** (verificado no código e documentado): retrato grava só em `actor.img`, token grava só em `prototypeToken.texture.src` — a textura que o Foundry usa ao arrastar o ator para a cena/grid; o interruptor alterna qual imagem aparece/é editada, clicar abre o seletor daquela imagem, e o fallback (retrato padrão) não sobrescreve a outra. Tokens já colocados na cena mantêm a textura deles (comportamento do núcleo); arrastar de novo usa a imagem nova. (8) **HUD na barra lateral (estilo Argon)**: botão toggle nas ferramentas de Token da barra de controles da esquerda (`getSceneControlButtons`, ícone de ninja, tooltip "HUD de Combate") liga/desliga o HUD do token selecionado e reflete o estado (inclusive quando o HUD abre pela seleção do token, comportamento que continua); sem token selecionado, avisa e o toggle desliga. O botão "HUD DE COMBATE" saiu do cabeçalho da ficha (template, ação e CSS removidos, sem órfãos).

**Como testar no Foundry (5 passos):** 1. Atualize pelo manifesto para a v2.40.2 (módulo v1.0.3 continua) e abra a ficha: ela abre em **1360×820** (ou limitada à sua tela), na Principal, **sem a coluna Resistência Maior** na tabela de Atributos e **sem botão do HUD** no cabeçalho; confira as linhas de perícia um pouco menores e o retângulo do nome mais estreito nas Habilidades de Combate. 2. Clique em **todas as abas** (Poderes, Aptidões, Clã/Hijutsu, Equipamentos, Identidade): cada uma troca na hora; feche numa aba e reabra — volta nela; confira o alinhamento (títulos de grupo legíveis, linhas alinhadas, barras começando no mesmo x). 3. Selecione um token (o HUD abre) e use o **botão do HUD na barra da esquerda** (ferramentas de Token, ícone de ninja): ele reflete o HUD aberto; clique para fechar e de novo para reabrir visível, na tela, sem aviso; sem token selecionado, clicar avisa para selecionar um token. 4. No interruptor **Retrato/Token** (rótulos inteiros, sem corte), alterne para Token, clique na imagem e escolha uma imagem **diferente** da do retrato; arraste o ator para a cena e confira que o **token no grid usa a imagem nova**, com o retrato intacto ao voltar o interruptor. 5. Estreite a janela: colunas refluem sem colapsar e o interruptor continua legível. Console (F12) sem erros.

**Testes:** `test-v2402.mjs` novo **57/57** (inclui a **verificação cruzada** `data-action` × `actions` da ficha e do HUD e `data-tab` × TABS/PARTS — a que faltava quando as abas quebraram duas vezes —, a troca de aba com o `changeTab` do núcleo simulado quebrando e o toggle do HUD na barra lateral: registro, abrir/fechar, sem token avisa, ficha sem botão); `test-v2401.mjs` 40/43 — 3 falhas esperadas (versão/download antigos, a asserção de que `show()` renderizava a instância presa — agora ela é descartada — e a do botão do HUD na ficha, removido de propósito); `test-v1030.mjs` **1074/1074**. O clique e o visual reais só o teste ao vivo prova.

## CHANGELOG — v2.40.1 (correção da auditoria ao vivo da v2.40.0)

**Contexto:** a auditoria ao vivo da v2.40.0 (mundo "sns teste", Foundry 14 Build 370, 2026-12-12) encontrou erros que os testes estáticos não pegaram; o usuário autorizou corrigir tudo numa versão de correção (+0.0.1). **Nenhuma mecânica nova e sem antecipar o incremento 3 (listas usáveis).** O módulo do compêndio não foi tocado (continua v1.0.3, verificado).

**Quebravam o uso — corrigidos:** (1) **Abas não trocavam ao clicar** — `data-action="tab"` não era tratado pelo núcleo nesta ficha; agora o clique tem handler próprio (`trocarAba` → `changeTab`), mantendo aba lembrada, condicionais e fallback para a Principal. (2) **Nome sempre em branco e salvamentos descartados** — o contexto não tinha `actor` (o DocumentSheetV2 fornece `document`), o template lia `{{actor.name}}` vazio e o submit mandava `name` vazio/undefined; agora o contexto traz `actor`/`nomeAtor`, o submit nunca manda nome vazio, o título da janela acompanha o renomear e o alt do retrato/token traz o nome. (3) **Derivados velhos até fechar/reabrir** — salvar na ficha e mudar o ator/item fora dela agora re-renderiza explicitamente header + tabs + aba ativa, preservando aba e rolagem; os meters acessíveis de Vitalidade/Chakra acompanham o valor. (4) **Principal sobreposta em 920px e cabeçalho rolando junto** — a cadeia flex agora termina no corpo da aba (só ele rola; cabeçalho, chips e abas fixos), as colunas usam `minmax(0, ...)` e a tabela de atributos tem layout fixo. (5) **Botão COMBAT HUD avisava 2× "não tem este poder das Bijuus"** — montar o contexto do HUD consultava as formas desarmadas, e a consulta usava a validação com aviso; consulta de disponibilidade agora é silenciosa (aviso só ao tentar usar), e `CombatHud.show()` renderiza instância existente não renderizada. (6) **Ficha estreita colapsando** — reflow 3→2→1 colunas com trilhas `minmax(0, ...)` e altura correta do contêiner rolável.

**Visuais — corrigidos:** retrato/token e interruptor contidos na coluna (sem sobrepor Vila, sem corte); textos longos (perícias, "Ler Movimento (LM)", "Mudar Atitude") quebram dentro da caixa e a Patente não trunca por estouro da grade; primeira aba **"Principal"** também no idioma inglês (era "Main"); **Clã virou select** com seta e opção "— Sem clã —" (clã é escolha, não somente leitura — o input com datalist parecia caixa vazia) e **Hijutsu somente leitura** ganhou caixa de leitura visível; checkbox de Resistência Maior desmarcado é quadrado branco vazio e marcado mostra o ✓; pontos agora leem **"restam X de Y"**.

**Verificado, está correto (sem mudança):** "Aptidões Gerais" tem só **Resistência Maior** porque é a única aptidão do catálogo nessa categoria (LB p. 76). Os dois itens "Magen" na pasta Magen são o **hijutsu/poder restrito** e o **poder comum** homônimos (LB p. 233; duplicidade conhecida do desenho atual, a revisar no incremento do hijutsu-container — renomear mexeria no módulo, que versiona separado).

**Tipos de ator:** `shinobi` passou a ser o primeiro tipo declarado em `documentTypes`, então a criação de ator abre em **Shinobi** (antes abria em NPC). **Marionete** não tem Vitalidade/Chakra próprios (H2 p. 89) — o cabeçalho agora mostra a **Absorção derivada** com nota, em vez de barras zeradas; pontos 0 são o desenho (aptidões compradas com PP do marionetista, H2 p. 90) e a Principal explica. **Invocação** com Perícias sem pontos é o desenho (LB p. 226: perícias da espécie valem o nível do atributo, demais 0) — a Principal agora explica em vez de mostrar 0/0.

**Como testar no Foundry (5 passos):** 1. Atualize pelo manifesto para a v2.40.1 (módulo v1.0.3 continua) e abra a ficha: ela abre na Principal, o **Nome aparece preenchido** e a primeira aba chama-se **Principal**. 2. Clique em **todas as abas** (Poderes, Aptidões, Clã/Hijutsu, Equipamentos, Identidade): cada uma troca; feche e reabra — volta na última aba. 3. Na Principal, mude **Força** e **Vitalidade atual**: precisão, pontos ("restam X de Y"), chip CC e barra/meter atualizam **na hora**, sem fechar; role o conteúdo — cabeçalho, chips e abas ficam fixos; renomeie o personagem e confira o título da janela. 4. Clique em **COMBAT HUD**: o HUD abre uma vez, **sem** aviso de Bijuu; confira retrato/token sem sobrepor Vila, Clã como select com seta, Hijutsu em caixa de leitura e checkbox desmarcado branco. 5. Estreite a janela para ~465px: as colunas refluem 3→2→1 sem colapsar; crie um ator novo (abre em **Shinobi**), uma marionete (cabeçalho mostra Absorção) e uma invocação (nota das perícias). Console (F12) sem erros.

**Testes:** `test-v2401.mjs` novo **43/43**; `test-v2400.mjs` 159/162 — 3 falhas esperadas (versão, download e a asserção do antigo `data-action="tab"`, substituído de propósito); `test-v1030.mjs` **1074/1074**. O visual real em 920×700 e ~465px só o teste ao vivo prova.

## CHANGELOG — v2.40.0 (navegação nova da ficha: cabeçalho compacto, Principal em colunas)

**Contexto:** incremento 2 do plano de UX de 2026-12-12 (o usuário delegou as decisões: navegação A — abas enxutas + Principal em colunas, Identidade por último). A queixa era a ficha dividida em abas de coluna única, sem ver o conteúdo sem rolar, abrindo em Identidade (biografia) em vez do que se usa em jogo. **Só layout e ordem: nenhuma mecânica, campo, cálculo ou ação mudou** — mesmos `name`s, mesmos `data-action`s, arrastar do compêndio e gate de permissão intactos. Busca/filtro/colapsáveis (incremento 3) e modo Jogar/Editar (incremento 4) NÃO entraram.

**Cabeçalho compacto (vitais sempre visíveis):** o chrome fixo cai de ~300px para ~200px dos 700px da janela. Retrato/token 64px com o interruptor embaixo; nome + botão "Abrir HUD" numa linha (o botão saiu de baixo da imagem); Vila, Clã, Hijutsu (só leitura), Patente, NC e PP/NC numa linha só; Vitalidade, Chakra (e Absorção, quando existe) em linha única — nome, barra, atual editável e máximo; e um resumo de combate só leitura sempre visível em qualquer aba: **CC, CD, ESQ, LM + iniciativa (bônus) e deslocamento** (a marionete mostra o deslocamento dela). Os chips duplicam os valores da Principal de propósito — é o número à vista sem trocar de aba, como as barras de Vitalidade/Chakra já faziam; rolar/editar continua na Principal e no HUD.

**Aba Principal em 3 colunas (a que abre):** a antiga aba "Atributos & Perícias" virou **Principal** — Atributos + Habilidades de Combate | Perícias (Força→Percepção) | Perícias (Inteligência) + Sociais/Testes Sociais, tudo visível de uma vez em 920×700, sem rolar (a invocação mostra Judô na coluna do meio; Yin/Yang opcional pode passar um pouco e rola). Os grupos de perícias são repartidos por equilíbrio de linhas, na ordem dos atributos. Janela redimensionada: 2 colunas abaixo de 820px, 1 coluna abaixo de 560px (container queries).

**Ordem das abas:** **Principal · Poderes · Aptidões · Clã/Hijutsu · Equipamentos · Kuchiyose · Kugutsu · Identidade** (Kuchiyose/Kugutsu condicionais, antes da Identidade para ela ser sempre a última; shinobi comum vê 6). A aba lembrada continua valendo; aba salva que não existe mais (`atributos`, `databook`, `criacao`, `combate`, `configuracoes`) ou condicional sem acesso cai na Principal. O template `templates/actor/atributos.hbs` virou `templates/actor/principal.hbs`; `SHINOBI.Tabs.AtributosPericias` virou `SHINOBI.Tabs.Principal`.

## CHANGELOG — v2.39.0 (fundação da ficha: PARTS, abas oficiais, rolagem persistente)

**Contexto:** em 2026-12-12 o usuário pediu pesquisa para melhorar a navegação da ficha ("está dividida, não dá para ver o que tem nela direito sem scrollar para baixo") e delegou as decisões ("faça o que achar melhor"). O estudo (`pesquisa-ux-ficha-foundry-v14.md`, fora do repo) gerou um plano em incrementos; este é o **incremento 1 — fundação invisível**: só estrutura, sem mudança visual nem de mecânica. A navegação nova (aba Principal em colunas, Identidade por último) é o incremento 2 e NÃO entrou aqui — a ficha continua abrindo em Identidade, com as mesmas 8 abas (6 para shinobi comum), na mesma ordem e com o mesmo conteúdo.

**O que mudou — a ficha virou PARTS de verdade (padrão oficial do Foundry v14):** o template único `templates/actor-sheet.hbs` (1045 linhas, uma PART só) foi dividido em `templates/actor/` — `header.hbs`, `tabs.hbs` e um template por aba (`identidade`, `atributos`, `poderes`, `aptidoes`, `cla`, `equipamentos`, `kuchiyose`, `kugutsu`), com o conteúdo movido sem alteração. Só o cabeçalho, a barra de abas e a **aba ativa** renderizam; `_preparePartContext` prepara só a part visível (antes, `_prepareContext` preparava as 8 abas a cada render — editar um campo recalculava a ficha inteira). As abas caseiras (`_tab` + ação `setTab`) viraram as **abas oficiais** do ApplicationV2 (`static TABS` + `tabGroups` + `data-action="tab"`): a aba ativa é **lembrada entre fechar e reabrir** a ficha. Cada aba declara `scrollable`, então a **rolagem persiste no re-render** — editar um campo no fim da aba não joga mais para o topo; trocar de aba e voltar também restaura a posição lembrada de cada aba. O interruptor retrato/token virou render parcial (`render({parts: ["header"]})`), sem tocar a aba nem a rolagem. Kuchiyose/Kugutsu continuam condicionais (sem acesso, a aba nem aparece; aba ativa que perde o acesso volta para Identidade, como antes).

**O que continua igual:** tudo o que o jogador vê — mesmas abas, ordem, campos, botões, ícones, cores (bege `#E8E1D1`, barras pretas, Titillium Web) e o auto-fit de altura da janela. Nenhuma regra, custo ou rolagem muda; arrastar do compêndio, edição de campos, retrato/token e HUD funcionam como antes. Única diferença estrutural visível possível: o preenchimento (padding) da seção da aba agora fica no próprio contêiner rolável, o que pode mudar minimamente o respiro no fim da rolagem — sem mudança de conteúdo.

**Decisões registradas** (`DECISOES-AUTOMACAO.md` J1–J5): só a aba ativa no DOM (render parcial não remove part antiga sozinho — o `_onRender` remove e o CSS esconde aba inativa residual); barra de abas customizada sobre o TABS oficial porque os ícones são PNG (o `icon` oficial é classe FontAwesome); rolagem lembrada por aba na instância além do `scrollable` oficial; `TABELA-REGRAS.md` não foi tocada (nenhuma regra mudou — os ponteiros históricos para `templates/actor-sheet.hbs` nela e nos changelogs antigos descrevem onde as coisas estavam).

**O que NÃO entrou (fica para depois):** navegação nova (incremento 2: cabeçalho compacto com vitais, aba Principal em colunas, Identidade por último); listas usáveis (busca/filtro/colapsáveis); modo Jogar/Editar; hijutsu como container com efeitos escolhidos; limpeza dos monólitos. Cobertura do ambiente continua adiada (decisão de 2026-12-12).

| Campo | Regra | Onde está no código |
|---|---|---|
| Parts da ficha | header/tabs/uma part por aba; só header+tabs+aba ativa renderizam | `actor-sheet.mjs` (`PARTS`, `_configureRenderOptions`); `templates/actor/*.hbs` |
| Abas oficiais | `static TABS` + `tabGroups`; aba lembrada entre aberturas; inicial Identidade | `actor-sheet.mjs` (`TABS`, `changeTab`, `_abaAtiva`); `templates/actor/tabs.hbs` |
| Rolagem persistente | `scrollable` nas abas + posição lembrada por aba na troca/fechar | `actor-sheet.mjs` (`PARTS`, `_scrollAba`, `_onRender`, `_onClose`) |
| Contexto por part | `_preparePartContext` prepara só a aba visível | `actor-sheet.mjs` (`_prepareContext` base, `_preparar*`) |
| Render parcial | retrato/token re-renderiza só o cabeçalho | `actor-sheet.mjs` (`#onAlternarImagem`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos):** 1. Instale a v2.39.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar) e abra a ficha de um shinobi: ela abre em Identidade, igual a antes. 2. Troque de aba algumas vezes (Atributos, Poderes, Equipamentos): conteúdo e visual idênticos aos de antes; feche a ficha e reabra — ela volta na **última aba** em que estava. 3. Numa aba longa (Equipamentos ou Aptidões), role até o fim, edite um campo (ex.: quantidade de um item): a rolagem **fica onde estava**, sem voltar ao topo; troque de aba e volte — a posição é restaurada. 4. Clique no interruptor retrato/token no cabeçalho: só a imagem alterna, sem mexer na aba nem na rolagem; arraste um item do compêndio para a ficha e confira que ele entra e a aba atualiza. 5. Abra a ficha de um personagem sem Kuchiyose/Kugutsu (abas não aparecem) e de uma invocação/marionete (a aba condicional aparece); selecione o token e confira o HUD abrindo como antes. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.39.0, `download` por tag); `module/sheets/actor-sheet.mjs` (PARTS/TABS oficiais, contexto por part, rolagem lembrada, render parcial do cabeçalho); `templates/actor/` novos (`header`, `tabs` e 8 abas) e `templates/actor-sheet.hbs` removido; `styles/sistema.css` (fundo bege no form raiz, área fixa do cabeçalho, proteção de aba inativa); `README.md` e `DECISOES-AUTOMACAO.md` (esta versão); `test-v2390.mjs` novo (fora do repo).

**Testes:** `test-v2390.mjs` **136/136** (estrutura PARTS/TABS/scrollable, render só da aba ativa, contexto por part, troca de aba com rolagem lembrada, render parcial, regressão v2.29.0–v2.38.0); `test-v2380.mjs` re-rodado 86/88 — 2 falhas esperadas: versão 2.39.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

## CHANGELOG — v2.38.0 (gate de permissão nos botões do chat do fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proximo"): até a v2.37.0, qualquer jogador podia clicar nos botões do prompt de defesa de outro personagem (o gate era TODO desde a v2.29.0). Um incremento por versão, sem quebrar o que existe. Este incremento é de interface/permissão, não de regra de jogo — nenhuma mecânica muda.

**O que mudou — só o dono do personagem (ou o mestre) clica nos botões dele:** os três tipos de botão que o sistema posta no chat ganharam gate. **Defesa própria** (Esquiva/Bloqueio/Antecipar/Defender com Técnica, incluindo o anúncio no grupo multi-alvo e o segundo prompt após a defesa de aliado falhar): só o dono do defensor ou o mestre. **Defesa de aliado** (Barreira/Repelir/Ajudar Aliado): só o dono daquele aliado ou o mestre — nem o dono do alvo anuncia pelo aliado. **Técnica Eficiente** (re-rolar o grau): só o dono do atacante ou o mestre. A posse é a do Foundry: `testUserPermission(usuario, "OWNER")` (ownership OWNER; observador/limitado não clica pelo personagem), com o mapa `ownership` como fallback. NPC sem dono jogador continua sendo só do mestre, como é o padrão do Foundry. Clique de terceiro é **recusado com aviso** ("Só o dono de X (ou o mestre) pode…"), sem anunciar nada, sem gastar chakra/custo, sem rolar dado e sem fechar o prompt — ele continua aberto esperando o dono ou o mestre. No cliente de quem não pode clicar, os botões (e os campos daquela defesa: Desaparecer, nome/custo da técnica, nível do aliado, teste do Ajudar Aliado) já nascem **desativados**, com o motivo no title; a trava visual é só conforto — quem barra de verdade é o resolver, então clique forçado também é recusado.

**O que continua igual:** o mestre clica por qualquer um (é a saída quando um jogador some no meio do anúncio do grupo multi-alvo); dono e mestre clicam exatamente como antes, com os mesmos custos, anúncios e resoluções das v2.29.0–v2.37.0. Nenhuma regra de defesa, dano ou condição muda.

**Decisões registradas** (`DECISOES-AUTOMACAO.md` I1–I5): dono = ownership OWNER (não basta ser observador nem ter o personagem atribuído sem posse); mestre assistente conta como mestre (`isGM`); sem dados de posse no ator (não acontece num Actor do mundo no Foundry v14, que sempre tem `testUserPermission`/`ownership` — é stub/macro fora do documento real) o gate não bloqueia, para não quebrar chamadas programáticas antigas.

**O que NÃO entrou (fica para depois):** cobertura parcial/total do ambiente (adiada pelo usuário em 2026-12-12 para depois que o sistema estiver finalizado — regra muito complexa de automatizar); condições do próprio aliado na defesa de aliado (F3(c)); técnica que não é de área com vários T; camuflagem/névoa e flanqueio em técnicas; os TODOs das versões anteriores continuam valendo.

| Campo | Regra | Onde está no código |
|---|---|---|
| Defesa própria (alvo único, grupo, segundo prompt) | Só o dono do defensor (OWNER) ou o mestre anuncia; terceiro recusado sem custo/anúncio, prompt aberto | `documents.mjs` (`usuarioPodeControlarAtor`, `_gateBotaoChat`, `resolverDefesaChat`); `main.mjs` (botões/campos desativados) |
| Defesa de aliado | Só o dono daquele aliado ou o mestre anuncia Barreira/Repelir/Ajudar Aliado | `documents.mjs` (`resolverDefesaAliadoChat`); `main.mjs` (botão/campos por aliado) |
| Técnica Eficiente (re-rolar grau) | Só o dono do atacante ou o mestre re-rola (LB p. 74) | `documents.mjs` (`rerolarGrauChat`); `main.mjs` |
| Posse | `testUserPermission(usuario, "OWNER")`; fallback mapa `ownership` (nível 3 = dono); mestre (`isGM`) sempre pode; NPC sem dono jogador = só mestre | `documents.mjs` (`usuarioPodeControlarAtor`) |
| Recusa | Aviso ao clicante, nenhum custo gasto, nenhum dado rolado, prompt continua aberto | `documents.mjs` (`_gateBotaoChat`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com dois jogadores e o mestre):** 1. Instale a v2.38.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar); confira que cada personagem de jogador tem o dono certo em Configure Ownership. 2. Ataque o personagem do jogador A com alvo marcado: no cliente do jogador B, confira os botões de defesa desativados (title explicando); no cliente do A, anuncie a defesa normalmente e confira a resolução igual à de antes. 3. Repita com um aliado do jogador B na cena: o A não consegue clicar na Barreira do B (botão desativado para ele), o B anuncia a defesa de aliado dele e o chakra é pago uma vez só. 4. Ataque em área com dois alvos de donos diferentes: cada dono anuncia o seu prompt; o mestre anuncia por um alvo cujo jogador "sumiu" e o grupo resolve com um único rolamento. 5. Acerte uma técnica com Técnica Eficiente: só o dono do atacante (ou o mestre) re-rola o grau; NPC sem dono jogador só o mestre defende/re-rola. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.38.0, `download` por tag); `module/documents.mjs` (`usuarioPodeControlarAtor`/`_gateBotaoChat` novos, gate nos três resolvers do chat, nota no prompt); `module/main.mjs` (botões/campos desativados para quem não pode clicar); `README.md`, `TABELA-REGRAS.md` e `DECISOES-AUTOMACAO.md` (esta versão); `test-v2380.mjs` novo (fora do repo).

**Testes:** `test-v2380.mjs` **88/88**; `test-v2370.mjs` re-rodado 112/114 — 2 falhas esperadas: versão 2.38.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

## CHANGELOG — v2.37.0 (penalidades de condição fora de área no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proximo"): até a v2.36.0, as condições do alvo só modificavam a defesa contra área (v2.35.0); fora de área, caído, desprevenido, exausto etc. defendiam como se estivessem livres e de pé. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO. O Guia Avançado não revisa as condições nem a cobertura (conferido) — vale o Livro Básico.

**O que mudou — a condição do alvo modifica a defesa também fora de área:** o prompt e a resolução leem as condições marcadas no alvo (status `sns-*`, o mesmo canal da v2.35.0) e aplicam o modificador na Dif da Esquiva, na precisão de desempate e nos testes resistidos (Bloqueio, Antecipar, Defender com Técnica), com a nota do modificador no prompt e no resultado. **Caído** (LB p. 277: "reações de defesa debilitadas (-3) contra ataques corpo-a-corpo e ataques em área. Em contrapartida, recebe cobertura parcial contra ataques à distância de outros tipos (+3 de precisão nas defesas)"; cobertura parcial = "+3 na precisão de defesa", LB p. 273): contra corpo-a-corpo (Golpear, Investida, manobra especial, técnica de toque), **−3** em todas as defesas; contra ataque à distância fora de área (projétil, disparo ou técnica de CD), **+3** de cobertura parcial em todas as defesas; contra área continua o −3 da v2.35.0, sem o +3 e sem dupla contagem. **Defesa debilitada genérica** (LB p. 276: "−1 de precisão em todos os testes de defesa e na Esquiva"): **Desprevenido −3** e **Exausto −3** (LB p. 277); **Fatigado, Impedido/Agarrado, Debilitado e Amedrontado −1** cada (LB p. 276–278; agarrado fica impedido). **Fintado −2** direcionado (LB p. 263, 277) agora vale também nos testes resistidos, não só na Dif da Esquiva — e o Desaparecer continua anulando (LB p. 246). O **−1 de flanqueio** (LB p. 263) e o **−1 de arma pesada contra Bloqueio leve/mediano** (LB p. 255–256) entram na mesma conta: penalidades de fontes diferentes somam até **−3** no mesmo teste (LB p. 276), ou **−2** com Instinto de Batalha Nv 2 (LB p. 244); o +3 de cobertura é bônus e fica fora do teto. Condição mais grave substitui a menos grave (LB p. 276): Fatigado + Exausto conta só o Exausto; Agarrado + Impedido conta uma vez. Sem condição, nada muda.

**Correções dobradas:** Defender com Técnica agora é **impossível desprevenido** (LB p. 266: exceto Antecipar, nenhuma Manobra de Previsão pode ser usada desprevenido — o sistema deixava passar); alvo **agarrado** perde os bônus de reação da Esquiva como o impedido (agarrado fica impedido, LB p. 276 — TODO registrado na v2.35.0). A precisão de desempate da Esquiva agora inclui o −2 de Fintado e o −1 de flanqueio, como a Dif já incluía.

**O que continua igual:** os modificadores de área da v2.35.0 (agarrado/impedido sem Antecipar e Esquiva fixa 9 — o valor fixo prevalece sobre as demais penalidades na Esquiva; caído −3) e o Meteoros mirado da v2.36.0. A **defesa de aliado** (Barreira/Repelir/Ajudar Aliado) continua sem o modificador do estado do alvo, porque quem reage é o aliado; as condições do próprio aliado seguem sem modificador (leitura registrada em `DECISOES-AUTOMACAO.md` F3(c), para confirmação). Vale no alvo único, no grupo multi-alvo e no segundo prompt depois que a defesa de aliado falha.

**Leituras onde o livro é silente** (registradas em `DECISOES-AUTOMACAO.md` H1–H7, para confirmação): o +3 do caído vale para todo ataque à distância fora de área, inclusive técnica de CD (o livro diz "ataques à distância de outros tipos", LB p. 277 — não só projéteis); a **cobertura parcial do ambiente** (atrás de árvore/pilastra, LB p. 273) **não entrou**: não há marca de cobertura no sistema e ela depende da direção do ataque — como marcar é decisão do usuário/mestre, fica manual (TODO); **Assustado** só debilita se não puder se afastar (LB p. 276) — a marca sozinha não prova a circunstância, fica manual; a marca **Debilitado** vale −1 (níveis maiores de defesa debilitada específica, ex. −2 de um efeito, não têm onde guardar o nível — manual).

**O que NÃO entrou (fica para depois):** cobertura parcial/total do ambiente como marca/interface (LB p. 273–274 — decisão de interface); condições do próprio aliado na defesa de aliado (F3(c)); Assustado condicional e níveis de Debilitado acima de −1; técnica que não é de área com vários T; camuflagem/névoa e flanqueio em técnicas; gate de permissão nos botões do chat; os TODOs das versões anteriores continuam valendo.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Caído contra corpo-a-corpo | Reações de defesa debilitadas (−3): Dif da Esquiva −3, Bloqueio/Antecipar/Defender com Técnica com −3, precisão de desempate −3 | LB p. 277 | `documents.mjs` (`_modificadorDefesaCondicoes`, `validarDefesa`, `_opcoesDefesaPrompt`, `_resolverConfronto`) |
| Caído contra distância (cobertura parcial) | Cobertura parcial contra ataques à distância de outros tipos: +3 de precisão nas defesas (Dif da Esquiva +3, testes resistidos +3); fora de área — em área vale o −3, sem +3 | LB p. 277, 273 | `documents.mjs` (`_modificadorDefesaCondicoes` com `habilidadeId`/`area`) |
| Defesa debilitada genérica | −1 em todos os testes de defesa e na Esquiva; Desprevenido −3, Exausto −3, Fatigado/Impedido/Agarrado/Debilitado/Amedrontado −1; mais grave substitui a menos grave | LB p. 276–278 | `documents.mjs` (`_modificadorDefesaCondicoes`, marcas `sns-*` via `_condicaoAtiva`) |
| Fintado / flanqueio na conta | Fintado −2 só para o beneficiário e no tipo certo, agora também nos testes resistidos e no desempate; Desaparecer anula; flanqueio −1 contra ataque corporal — sem dupla contagem com a Dif | LB p. 263, 277, 246 | `documents.mjs` (`fintadoPara`, `_modificadorDefesaCondicoes`, `difDefesaContra` com `ignorarFinta`) |
| Teto de penalidades | Fontes diferentes somam até −3 no mesmo teste; −2 com Instinto de Batalha Nv 2; bônus (+3 cobertura, alvo maior) fora do teto; arma pesada vs Bloqueio leve/mediano −1 entra no teto | LB p. 276, 252, 244, 255–256 | `config.mjs` (`limitarPenalidade`); `documents.mjs` (`_modificadorDefesaCondicoes`) |
| Defender com Técnica desprevenido | Impossível: exceto Antecipar, nenhuma Manobra de Previsão desprevenido; Esquiva/Bloqueio/Antecipar seguem com −3 e sem bônus de reação na Esquiva | LB p. 266, 277 | `documents.mjs` (`validarDefesa`, `precisaoEsquivaContra`) |
| Cobertura do ambiente / Assustado | Cobertura parcial do ambiente (+3) e Assustado condicional NÃO automatizados — sem marca/direção no sistema e circunstância não provada pela marca; manual, TODO | LB p. 273–274, 276 | Não implementado (TODO — decisão de interface) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.37.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, marque a condição **Caído** no inimigo, marque-o com T e ataque corpo a corpo (Golpear): confira que o prompt mostra a Dif da Esquiva 3 menor com a nota do caído e o −3 anotado em Bloqueio/Antecipar; defenda com Antecipar e confira o −3 no total da defesa. 3. Com o mesmo inimigo caído, ataque à distância (projétil ou técnica de CD fora de área): confira a Dif da Esquiva 3 **maior** com a nota de cobertura parcial (+3) e o +3 nos testes resistidos. 4. Tire o Caído e marque **Desprevenido** (depois **Fatigado**): confira o −3 (depois −1) na Dif e nos testes, o Defender com Técnica desativado desprevenido contra uma técnica, e a nota das condições no resultado. 5. Sem condição nenhuma, repita o Golpear e o ataque à distância: confira que nada mudou (Dif cheia, sem notas); e um Míssil (área) num alvo caído continua com −3, sem o +3 de cobertura. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.37.0, `download` por tag); `module/documents.mjs` (`_modificadorDefesaCondicoes` e `_difEsquivaFluxo` novos, `validarDefesa` com o modificador em todas as defesas e Defender com Técnica barrado desprevenido, Dif real e nota no `_opcoesDefesaPrompt`, modificador e nota no `_resolverConfronto`, agarrado sem bônus de reação em `precisaoEsquivaContra`); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens H1+); `test-v2370.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Testes:** `test-v2370.mjs` **114/114**; `test-v2360.mjs` re-rodado 81/83 — 2 falhas esperadas: versão 2.37.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

## CHANGELOG — v2.36.0 (Meteoros mirado no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proximo") para fechar o capítulo de defesa contra área: até a v2.35.0, o Meteoros (Katon Nv 9, seis esferas de 5 m) entrava no fluxo sempre como área comum, sem o modo de mirar em criaturas específicas. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO. O Guia Avançado não revisa o Meteoros (só cita o efeito para o Vulcão do Yonbi Youton, GAS p. 102–103) — vale o Livro Básico.

**O que mudou — caixa "mirado" no item Meteoros:** no HUD de combate e na aba Poderes da ficha, a linha do item Meteoros ganhou a caixa **"mirado nas criaturas marcadas (−3 de precisão; sem Esquiva/Antecipar — LB p. 108)"**. Sem marcar, nada muda: área comum, com Esquiva/Antecipar e os modificadores de condição da v2.35.0. Marcando, com as criaturas específicas marcadas com **T** (LB p. 108: "Você pode mirar os meteoros em uma ou mais criaturas específicas ao custo de -3 de precisão em seu teste de acerto. Se fizer isso, o alvo não terá direito a se defender com Esquiva ou com a manobra Antecipar"): o teste de acerto rola com **−3 de precisão** (anotado no prompt e no resultado) e, no prompt de cada alvo, **Esquiva e Antecipar aparecem desativados com o motivo**. Vale no alvo único e no grupo multi-alvo da v2.34.0 (um prompt por alvo, todos anunciam antes de rolar, um único teste de acerto já com o −3). Mirado sem nenhum alvo marcado: o sistema avisa e **não gasta chakra** — mirar em ninguém não é o modo do livro; desmarque a caixa para área comum. Alvo de outro sistema marcado: rolagem direta com o −3 e a nota (defende na mão, como antes).

**O que continua valendo no modo mirado:** é o mesmo efeito em área (seis esferas que explodem), então **Bloqueio continua impossível** (LB p. 86) e os modificadores de condição da v2.35.0 continuam (caído com −3 nas reações de defesa contra área). **Defender com Técnica continua válido** — o livro só nega Esquiva e Antecipar, e é uso de poder inimigo (LB p. 266–267). A **defesa de aliado** (Barreira/Repelir/Ajudar Aliado, LB p. 266–267; GAS p. 87) também continua — inclusive o Ajudar Aliado com o teste de Esquiva **do aliado** (a proibição é sobre o alvo se defender, não sobre quem se interpõe). Se o alvo não tiver Técnica nem aliado válido, o prompt nem abre: sucesso automático do atacante (LB p. 250), ainda rolando o grau — e o erro crítico 2–3 continua falhando. Se tiver aliado mas não Técnica, o prompt abre só para a defesa de aliado; se ela falhar, resolve como sucesso automático com o rolamento já feito. O Desaparecer (Hiraishin) não é oferecido no mirado, porque ele depende de Esquiva/Antecipar (LB p. 246). O −3 do mirado entra no teto global de penalidades (LB p. 252: até −3 por teste, −2 com Instinto de Batalha Nv 2) junto com as demais fontes (ex.: combate próximo aceitando −3 não soma −6).

**Leituras onde o livro é silente** (registradas em `DECISOES-AUTOMACAO.md` G3, para confirmação): Defender com Técnica e defesa de aliado não proibidos (o texto nega só Esquiva/Antecipar do alvo); o modo mirado continua área para Bloqueio e condições; a distribuição dos seis meteoros entre os alvos e a sobreposição de explosões (criatura ao alcance de mais de um meteoro sofre o dano de todos, LB p. 108) são **manuais** — o sistema resolve um resultado por alvo marcado com a base atual do efeito (1 fixo por nível usado) e anota isso no resultado, sem inventar alocação de esferas.

**O que NÃO entrou (fica para depois):** Vulcão (Yonbi Youton, GAS p. 102–103 — segue as regras do Meteoros, mas é outro uso, fora do `usar()` do efeito; mecanismo próprio); alocação automática das seis esferas/sobreposição por alvo; penalidades de condição fora de área (LB p. 277–278); técnica que não é de área com vários T; camuflagem/névoa e flanqueio em técnicas; gate de permissão nos botões do chat; os TODOs das versões anteriores continuam valendo.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Meteoros mirado — escolha | Caixa na linha do item Meteoros (HUD e ficha); exige criaturas marcadas com T; sem alvo, avisa sem gastar chakra; sem marcar, área comum | LB p. 108 | `templates/hud/poderes.hbs`, `templates/actor-sheet.hbs`, `combat-hud.mjs` (`#onUsarJutsu`), `actor-sheet.mjs` (`#onUsarItem`), `documents.mjs` (`ShinobiItem.usar()`) |
| Meteoros mirado — precisão | −3 de precisão no teste de acerto, uma vez (alvo único e grupo); entra no teto global de penalidades | LB p. 108, 252 | `documents.mjs` (`usar()` soma −3 ao `bonusPrecisao`; `_prepararAtaque` aplica o teto) |
| Meteoros mirado — defesas negadas | Alvo sem Esquiva e sem Antecipar (desativados com o motivo); Desaparecer não oferecido; sem Técnica/aliado válido = sucesso automático, grau ainda rolado, erro crítico falha | LB p. 108, 246, 250 | `documents.mjs` (`validarDefesa` com `opts.meteorosMirado`, `_opcoesDefesaPrompt`, `iniciarFluxoAtaqueDefesa`, `iniciarFluxoAreaMultiAlvo`) |
| Meteoros mirado — o que continua | Continua área: Bloqueio impossível e modificadores de condição da v2.35.0; Defender com Técnica e defesa de aliado (incl. Ajudar com Esquiva do aliado) válidos; prompt abre só para aliado quando o alvo não tem Técnica | LB p. 86–87, 108, 266–267; GAS p. 87 | `documents.mjs` (`validarDefesa`, `validarDefesaAliada`, `_temDefesaAliadoValida`, `_secaoDefesaAliado`) |
| Meteoros — dano/esferas | Seis meteoros, cada um 1 de dano fixo por nível usado, sem dano base nem bônus; sobreposição soma — distribuição entre alvos manual, anotada no resultado | LB p. 108 | `config.mjs` (efeito `meteoros`, `danoBaseEfeitoComum`); `documents.mjs` (nota do mirado em `usar()`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.36.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque um atacante com Meteoros Nv 9 e um inimigo com uma técnica defensiva na ficha; marque o inimigo com T, marque a caixa **"mirado nas criaturas marcadas"** na linha do Meteoros no HUD e clique Rolar: confira que o prompt anota o modo mirado, com Esquiva/Antecipar/Bloqueio desativados e Defender com Técnica disponível; defenda com Técnica e confira o ataque com −3 de precisão no resultado. 3. Repita mirado num inimigo **sem** técnica defensiva e sem aliado na cena: confira que nenhum prompt aparece e o resultado é sucesso automático com o grau rolado. 4. Coloque dois inimigos com técnica defensiva, marque os dois com T e use o Meteoros mirado: confira dois prompts (Esquiva/Antecipar desativados nos dois), anuncie as duas Técnicas e confira um único rolamento do ataque, já com o −3, e um resultado por alvo. 5. Desmarque a caixa e repita com um alvo só: confira o comportamento de antes (Esquiva/Antecipar disponíveis, precisão cheia); e marque a caixa **sem** nenhum alvo com T: confira o aviso e que nenhum chakra foi gasto. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.36.0, `download` por tag); `module/documents.mjs` (flag `meteorosMirado` em `validarDefesa`/prompt/flags/resolução, prompt só de aliado, escolha e −3 no `usar()`); `module/hud/combat-hud.mjs` e `templates/hud/poderes.hbs` (caixa do mirado no HUD); `module/sheets/actor-sheet.mjs` e `templates/actor-sheet.hbs` (caixa do mirado na ficha); `lang/pt-BR.json` e `lang/en.json` (rótulo `MeteorosMirado`); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens G1+); `test-v2360.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Testes:** `test-v2360.mjs` **83/83**; `test-v2350.mjs` re-rodado 94/96 — 2 falhas esperadas: versão 2.36.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

## CHANGELOG — v2.35.0 (modificadores de defesa contra área no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proxima") para fechar o capítulo de defesa contra área: até a v2.34.0, um alvo agarrado/impedido ou caído defendia contra área como se estivesse livre e de pé. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO. O Guia Avançado não revisa a defesa contra área nem as condições (conferido) — vale o Livro Básico.

**O que mudou — a condição do alvo modifica a defesa contra área:** quando o ataque é em área (a mesma flag da v2.31.0, vinda de `efeitoEmArea`), o prompt e a resolução leem as condições marcadas no alvo. **Agarrado ou impedido** (LB p. 86–87: "Alvo agarrado, impedido ou em outra condição que limite ou impeça o deslocamento: não pode usar Antecipar; poderá usar Esquiva, que terá valor fixo igual a 9"; condição Impedido, LB p. 278: "não pode utilizar Esquiva ou Antecipar contra ataques em área, ficando com defesa fixa igual a 9"): o Antecipar aparece desativado com o motivo e a Esquiva mostra **Dif 9 fixa**, que é a Dif usada na resolução. **Caído** (LB p. 86–87: "Alvo caído: receberá -3 de precisão em Esquiva e no teste de Antecipar"; condição Caído, LB p. 277: reações de defesa debilitadas −3 contra corpo-a-corpo e área): a Dif da Esquiva cai 3 e os testes de Antecipar e Defender com Técnica rolam com **−3**, anotado no prompt e no resultado. Vale no alvo único, no grupo multi-alvo da v2.34.0 e no segundo prompt depois que a defesa de aliado falha. Sem a condição — ou fora de área — nada muda: o −3 de caído contra corpo-a-corpo e as penalidades genéricas de condição continuam manuais (outro capítulo, TODO). A defesa de aliado (Barreira/Repelir/Ajudar Aliado) não recebe o modificador do estado do alvo, porque quem reage é o aliado.

**Leituras onde o livro é silente** (registradas em `DECISOES-AUTOMACAO.md` F3, para confirmação): o −3 de caído vale também para Defender com Técnica contra área (a condição fala em reações de defesa em geral, LB p. 277); agarrado/impedido + caído ao mesmo tempo mantém a Esquiva fixa 9, sem −3 adicional; "outra condição que limite o deslocamento" não foi estendida além de Agarrado/Impedido (Lento não entra — o mestre marca Impedido se for o caso).

**Correção dobrada:** as descrições do Impedido e do Agarrar diziam "sem Esquiva/Antecipar contra área (defesa fixa 9)", o que sugeria Esquiva proibida; o livro permite a Esquiva com valor fixo 9 e proíbe só o Antecipar. Textos corrigidos no catálogo, nas postagens do Agarrar e na nota de idioma.

**O que NÃO entrou (fica para depois):** Meteoros mirado em criaturas sem Esquiva/Antecipar e −3 de precisão (LB p. 108 — a proibição vem do efeito, não da condição do alvo; mecanismo próprio); penalidades de condição fora de área (−3 de caído contra corpo-a-corpo, cobertura parcial +3 contra projéteis, defesa debilitada genérica — LB p. 277–278); técnica que não é de área com vários T; camuflagem/névoa e flanqueio em técnicas; gate de permissão nos botões do chat; os TODOs das versões anteriores continuam valendo.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Agarrado/impedido contra área | Sem Antecipar; Esquiva com valor fixo 9 ("defesa fixa igual a 9"); agarrado fica impedido; condições lidas das marcas no ator | LB p. 86–87, 276, 278 | `documents.mjs` (`validarDefesa` com `opts.area`, `_opcoesDefesaPrompt`, `_resolverConfronto`) |
| Caído contra área | −3 de precisão em Esquiva (Dif −3), no teste de Antecipar e nas reações de defesa contra área (Defender com Técnica incluído) | LB p. 86–87, 277 | `documents.mjs` (`validarDefesa` com `opts.area`, `_opcoesDefesaPrompt`, `_resolverConfronto`) |
| Combinações | Agarrado/impedido + caído: fixa 9 prevalece, sem −3 adicional; defesa de aliado sem o modificador do alvo; segundo prompt mantém os modificadores | LB p. 86–87, 266–267, 277–278 | `documents.mjs` (`validarDefesa`, `validarDefesaAliada`, `_postarPromptDefesaAposAliado`); DECISOES F3 |
| Fora de área | Sem a flag de área, as condições não mudam a defesa nesta versão | LB p. 277–278 | `documents.mjs` (`validarDefesa`); TODO |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.35.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque o Sasuke com Míssil Nv 3 e um inimigo; marque a condição **Impedido** no inimigo, marque-o com T e use o Míssil pelo HUD: confira que o prompt mostra a Esquiva com **Dif 9 fixa** e o Antecipar desativado com o motivo; clique Esquiva e confira a resolução contra a Dif 9, com a nota do modificador no resultado. 3. Tire o Impedido e marque **Caído**: confira que o prompt mostra a Dif da Esquiva 3 menor e o −3 anotado em Antecipar/Defender com Técnica; defenda com Antecipar e confira o −3 no total da defesa. 4. Coloque dois inimigos, um Impedido e um Caído, marque os dois com T e use o Míssil: confira um prompt por alvo, cada um com o modificador do seu estado; anuncie as duas defesas e confira um único rolamento do ataque e os dois resultados. 5. Sem condição nenhuma, repita o Míssil: confira que nada mudou (Dif cheia, Antecipar disponível); e um Golpear corpo a corpo num alvo caído continua como antes. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.35.0, `download` por tag); `module/documents.mjs` (modificadores em `validarDefesa`, Dif real e nota no `_opcoesDefesaPrompt`, Dif fixa/−3 e nota no `_resolverConfronto`, textos do Agarrar corrigidos); `module/config.mjs` (descrições do Impedido e da manobra Agarrar corrigidas); `lang/pt-BR.json` e `lang/en.json` (AgarrarNota corrigida); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens F1+); `test-v2350.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Testes:** `test-v2350.mjs` **96/96**; `test-v2340.mjs` re-rodado 101/103 — 2 falhas esperadas: versão 2.35.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

## CHANGELOG — v2.34.0 (prompt multi-alvo para ataques em área no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proximo") para fechar o capítulo de ataque e defesa: até a v2.33.0, um ataque em área só postava o prompt para o alvo mirado e os demais alvos na área defendiam na mão. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO. O Guia Avançado não revisa a ordem dos testes nem a defesa contra área (conferido) — vale o Livro Básico.

**O que mudou — um prompt por alvo, anúncio antes de rolar:** quando uma técnica/poder de área via `usar()` (hoje: Míssil, Meteoros e Ninjutsu no Wana — os três efeitos de área com teste cc/cd, v2.31.0) tem **vários alvos marcados com T**, o sistema posta **um prompt de defesa por alvo**, cada um com as defesas daquele alvo (Esquiva/Antecipar/Defender com Técnica; Bloqueio continua impossível contra área, LB p. 86) e a seção "Defender este aliado" (Barreira/Repelir/Ajudar Aliado) quando há aliados na cena. Clicar num prompt só **anuncia** a defesa daquele alvo — nenhum dado é rolado até todos anunciarem (LB p. 256: "Se um ataque pode atingir mais um alvo, todos devem dizer suas defesas antes de se rolarem os dados"). Quando o último alvo anuncia, o atacante faz **um único teste de acerto** e cada alvo se defende individualmente contra ele (LB p. 89: "você deve realizar um único teste de acerto, enquanto que cada alvo deve realizar sua defesa individualmente"), com um resultado no chat por alvo e o dano calculado com a dureza de cada um. As defesas de aliado são resolvidas **antes** das defesas próprias, porque podem alterar todo o cenário (LB p. 256). Com um alvo só, o fluxo é exatamente o da v2.31.0; sem alvo, a rolagem direta continua. O chakra da técnica é pago uma única vez, antes dos prompts, como antes (LB p. 86); os custos da defesa (Desaparecer, técnica defensiva, Barreira/Repelir) são pagos no anúncio, sem cobrança dupla na resolução.

**Quem entra no grupo:** os alvos são os tokens marcados com T que são atores do sistema, sem repetir o mesmo ator. Alvo de outro sistema fica fora do grupo e defende na mão, como antes. Alvo indefeso ou sem nenhuma defesa válida não recebe prompt — o sucesso automático (LB p. 250) é resolvido junto com o grupo, depois dos anúncios, para o total do ataque não vazar antes de todos anunciarem; se ninguém puder se defender, o grupo resolve na hora, com o mesmo rolamento único. Crítico 15–16 não dá teste de defesa a ninguém e erro crítico 2–3 falha contra todos (LB p. 250). Se a defesa de aliado falhar, aquele alvo ainda se defende com um novo prompt individual reutilizando o rolamento compartilhado, como no fluxo de alvo único (LB p. 256, 266).

**Empate e Desaparecer no grupo:** o livro manda refazer os testes no empate (LB p. 249), mas não cobre o empate quando o teste de acerto é único para vários alvos. Leitura adotada: o empate re-rola só a defesa daquele alvo (o rolamento compartilhado não muda para os demais); empate contra Esquiva, que não tem rolamento de defesa, fica indeciso para o mestre decidir, sem dano. O Desaparecer (LB p. 246) re-rola o ataque e o pior resultado vale só contra aquele defensor. As duas leituras estão registradas em `DECISOES-AUTOMACAO.md` (E4) para confirmação.

**O que NÃO entrou (fica para depois):** técnica que não é de área com vários T continua pelo alvo mirado (projéteis em sequência — Raio, Flechas, Lança, Ricochete — defendem separado e têm regras próprias de evolução, LB p. 95, 108–109; GAS p. 48–49 — incremento próprio); modificadores de Esquiva contra área (fixo 9 se agarrado/impedido sem Antecipar, −3 se caído, LB p. 86–87); Meteoros mirado em criaturas sem Esquiva/Antecipar (LB p. 108); efeitos de área com teste "nenhum" continuam fora do fluxo; camuflagem/névoa e flanqueio em técnicas; gate de permissão nos botões do chat; os TODOs das versões anteriores continuam valendo.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Área multi-alvo com T | Técnica/poder de área (via `usar()`) com 2+ alvos marcados (atores do sistema) posta um prompt de defesa por alvo; um alvo só = fluxo da v2.31.0; sem alvo = rolagem direta | LB p. 86–89, 256 | `documents.mjs` (`ShinobiItem.usar()`, `_alvosMiradosFluxo`, `iniciarFluxoAreaMultiAlvo`, `_postarPromptDefesaFluxo`) |
| Anúncio antes de rolar | Clicar anuncia a defesa daquele alvo; nenhum dado rola até todos anunciarem; custos da defesa pagos no anúncio | LB p. 256, 246, 266 | `documents.mjs` (`resolverDefesaChat`, `resolverDefesaAliadoChat`, flags `grupoArea`/`anuncio`) |
| Um único teste de acerto | O atacante rola uma vez; cada alvo se defende individualmente contra o mesmo total; dano e dureza por alvo; resultado por alvo | LB p. 89 | `documents.mjs` (`_resolverGrupoArea`, `_executarFluxoDefesa`, `_executarFluxoDefesaAliado`, `_postarResultadoFluxo`) |
| Defesa de aliado por alvo | Barreira/Repelir/Ajudar Aliado no prompt de cada alvo; resolvidas antes das defesas próprias (alteram o cenário); se falhar, novo prompt individual reutilizando o rolamento | LB p. 256, 266–267; GAS p. 87 | `documents.mjs` (`_secaoDefesaAliado`, `_resolverGrupoArea`, `_postarPromptDefesaAposAliado`) |
| Bloqueio vs área / Defender com Técnica | Bloqueio impossível contra área, mesmo com arma especial; Defender com Técnica vale (é poder) | LB p. 86, 266–267 | `documents.mjs` (`validarDefesa`, flag `area`) |
| Indefeso / sem defesa válida no grupo | Sem prompt; sucesso automático resolvido com o grupo após os anúncios; todos sem defesa = resolução imediata com um rolamento | LB p. 250, 89 | `documents.mjs` (`iniciarFluxoAreaMultiAlvo`, `_resolverGrupoArea`) |
| Crítico / erro crítico no grupo | Crítico 15–16: nenhum alvo tem teste de defesa, grau 4 + Sangrando em cada um; erro crítico 2–3: falha contra todos | LB p. 250, 258 | `documents.mjs` (`_resolverConfronto`, `_executarFluxoDefesaAliado`) |
| Empate / Desaparecer no grupo | Empate re-rola só a defesa daquele alvo (Esquiva: indeciso, mestre decide); Desaparecer: pior resultado só contra aquele defensor | LB p. 89, 246, 249 | `documents.mjs` (`_resolverConfronto` com `multiAlvo`, `_executarFluxoDefesaAliado`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.34.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque o Sasuke com Míssil Nv 3 e dois inimigos; selecione o token do Sasuke, marque os DOIS inimigos com T e use o Míssil pelo HUD: confira que aparecem DOIS prompts de defesa (um por inimigo, anotando "Ataque em área contra 2 alvos"), com Bloqueio desativado nos dois e 3 de chakra já gastos — e que nenhum dado rolou ainda. 3. Clique Esquiva no prompt do primeiro inimigo: confira que nada rola ainda (só anunciou); clique Antecipar no segundo: confira que o ataque rola UMA vez e saem dois resultados, um por inimigo, contra o mesmo total. 4. Repita com um aliado com Barreira na cena: anuncie a Barreira para um dos alvos e Esquiva para o outro; confira que o resultado da Barreira sai antes do resultado da Esquiva. 5. Repita o Míssil com UM alvo só marcado: confira que o comportamento é o de antes (um prompt, resolve no clique); e sem alvo marcado, rola direto. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.34.0, `download` por tag); `module/documents.mjs` (`_alvosMiradosFluxo`, `iniciarFluxoAreaMultiAlvo`, `_postarPromptDefesaFluxo`/`_ataqueFlagsFluxo` extraídos do fluxo de alvo único, anúncio em `resolverDefesaChat`/`resolverDefesaAliadoChat`, `_resolverGrupoArea`, empate/Desaparecer multi-alvo, roteamento no `usar()`); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens E1+); `test-v2340.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Testes:** `test-v2340.mjs` **103/103**; `test-v2330.mjs` re-rodado 115/117 — 2 falhas esperadas: versão 2.34.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

**TODOs novos da v2.34.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção aos dois prompts, ao anúncio sem rolar e à ordem Barreira-antes-das-defesas; (2) confirmar as leituras de empate/Desaparecer multi-alvo (E4); (3) técnica não-área com vários T (projéteis em sequência) continua pelo alvo mirado; (4) modificadores de Esquiva contra área (LB p. 86–87) e Meteoros mirado (LB p. 108); (5) gate de permissão nos botões do chat — no grupo, quem não anunciar trava a resolução até o mestre clicar por ele; (6) os TODOs das versões anteriores continuam valendo. **Próximo incremento sugerido: modificadores de defesa contra área (v2.35.0) — Esquiva fixa 9 e sem Antecipar para alvo agarrado/impedido, −3 para alvo caído (LB p. 86–87), fechando as regras de defesa contra área agora que o prompt multi-alvo existe.**

## CHANGELOG — v2.33.0 (manobras especiais sem Investida no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proximo") para rotear as manobras especiais sem Investida pelo fluxo ataque-vs-defesa da v2.29.0, fechando o capítulo aberto na v2.32.0. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO. O Guia Avançado não revisa as manobras especiais em si (conferido) — vale o Livro Básico, com as aptidões agressivas do GAS/LB onde já existiam.

**O que mudou — as quatro manobras no fluxo:** com alvo marcado com T, **Agarrar, Desarmar, Derrubar e Empurrar** como ação padrão (teste de CC −2 contra a defesa do alvo, LB p. 267–268) postam o mesmo prompt de defesa do fluxo antes de rolar (LB p. 256), anotando "manobra especial (CC −2), ação padrão". O alvo escolhe Esquiva, Bloqueio ou Antecipar (Defender com Técnica aparece inválido — manobra especial não é poder, LB p. 266–267); a seção "Defender este aliado" da v2.30.0 (Barreira/Repelir/Ajudar Aliado) aparece quando há aliados na cena. O atacante rola primeiro e o defensor depois; empate re-rola (teto 5); crítico 15–16 sem defesa e erro crítico 2–3 falha sempre (LB p. 249–250); se a defesa do aliado falhar, o novo prompt reutiliza o rolamento do ataque (LB p. 256). Desaparecer (Hiraishin) vale com Esquiva/Antecipar, como no resto do fluxo. Alvo maior ganha +1 de precisão na defesa por categoria acima (LB p. 267–268) e flanquear tira −1 da defesa (LB p. 263), como na Investida. Sem alvo — ou alvo de outro sistema — a rolagem direta continua, como antes. Atropelar continua só com Investida, e os vetos do modo Investida não mudaram (Agarrar/Desarmar seguem vetados com o modo armado).

**Efeito da manobra no resultado:** as manobras não causam dano por si só — o desfecho é o efeito (LB p. 267–268), resolvido na mensagem de resultado conforme quem venceu: **Agarrar** deixa a vítima Impedida (sem deslocamento, ataque e defesa debilitados, sem Esquiva/Antecipar contra área, defesa fixa 9), com as regras de escapar (ação padrão; CC ou Força resistidos, ou Escapar Dif 4 + CC / 7 + Força), manter (ação padrão por turno, mãos ocupadas, lento, arrasta a vítima; soltar é ação livre) e o teste de escape como reação ao sofrer dano mantendo o agarrão; **Desarmar** faz o item cair a 3 m + 1 m por 4 de diferença (apanhar é ação parcial); **Derrubar** deixa Caído, com a queda normalmente sem dano; **Empurrar** empurra 1 m + 1 m por 4 de diferença, com o atacante avançando junto até o limite do deslocamento. Defesa vencedora = nenhum efeito. Ajudar Aliado com sucesso: o aliado se interpõe e sofre o efeito no lugar do alvo (mesma leitura do dano, LB p. 267; GAS p. 87) — inclusive ficar Impedido no Agarrar ou perder o item no Desarmar. Barreira/Repelir vencendo: nenhum efeito, como na v2.32.0. Camuflagem que falha nega o efeito, como nega o dano (LB p. 273) — e o HUD agora calcula a camuflagem também nas manobras sem Investida, bloqueando névoa total sem localizar. Crítico de manobra não gera Sangrando (sem dano letal, LB p. 258) e não há re-rolagem de grau (Técnica Eficiente é só para técnica, LB p. 74). As condições continuam marcadas pelo jogador/mestre.

**Aptidões agressivas espelhadas do caminho direto:** **Agarrar Agressivo** (GAS p. 31) anota no resultado o dano opcional (base corporal × grau) e o teste de Vigor da vítima (Dif 2 + CC do atacante) para não ficar agarrada; **Desarme Agressivo** (LB p. 70) anota o dano (base corporal × grau) além de desarmar. Como no caminho direto, o dano agressivo é anotado para aplicação manual e não entra no `danoFinal` do fluxo. Correção dobrada: a citação do Agarrar Agressivo no caminho direto dizia GAS p. 34 — o correto é GAS p. 31 (conferido no PDF).

**O que NÃO entrou (fica para depois):** Derrubar Agressivo (LB p. 70), Arremessar (GAS p. 31–32) e Roubar (GAS p. 35–36) continuam sem automação no efeito, como no caminho direto; a leitura de Barreira/Repelir contra o dano agressivo (absorver a base × negar o efeito) segue a decisão da v2.32.0 e fica como TODO de confirmação; gate de permissão nos botões do chat; os TODOs das versões anteriores continuam valendo.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Manobra especial sem Investida com alvo mirado | Agarrar/Desarmar/Derrubar/Empurrar (ação padrão) com alvo mirado (ator do sistema) postam o prompt de defesa antes de rolar; sem alvo (ou alvo de outro sistema), rolagem direta como antes | LB p. 249–250, 255–256, 267–268 | `documents.mjs` (`rollManobraEspecial`, `_defensorFluxoMirado`, `iniciarFluxoAtaqueDefesa`); `combat-hud.mjs` (`#onManobraEspecial`) |
| Manobra especial (regra) | Ação padrão, teste de CC −2 contra a defesa do alvo, que tem direito a defesa; exceções do −2: Lutador, Guerreiro, Espadachim, arma que permite; alvo maior: +1 de precisão na defesa por categoria acima | LB p. 267–268 | `documents.mjs` (`rollManobraEspecial`); `config.mjs` (`ajusteManobraEspecial`, `bonusDefesaTamanho` nas flags) |
| Agarrar no fluxo | Vitória: vítima Impedida (sem deslocar, ataque/defesa debilitados, sem Esquiva/Antecipar contra área, defesa fixa 9); escapar com ação padrão (CC/Força resistidos ou Escapar Dif 4 + CC / 7 + Força); manter custa ação padrão, mãos ocupadas, lento, arrasta; soltar é ação livre; dano ao manter dá escape como reação | LB p. 267–268 | `documents.mjs` (`_efeitoManobraEspecialFluxo`); `config.mjs` (`difEscaparAgarrar`) |
| Desarmar no fluxo | Vitória: o item cai a 3 m + 1 m por 4 de diferença entre o teste e a defesa; apanhar é ação parcial | LB p. 268 | `documents.mjs` (`_efeitoManobraEspecialFluxo`); `config.mjs` (`distanciaDesarme`) |
| Derrubar/Empurrar sem Investida | Derrubar: alvo Caído, queda normalmente sem dano. Empurrar: 1 m + 1 m por 4 de diferença, atacante avança junto até o limite do deslocamento | LB p. 268 | `documents.mjs` (`_efeitoManobraEspecialFluxo`); `config.mjs` (`distanciaEmpurrar`) |
| Agarrar/Desarme Agressivo | Agarrar Agressivo: dano opcional = base corporal × grau; vítima testa Vigor Dif 2 + CC para não ficar agarrada. Desarme Agressivo: dano = base corporal × grau além de desarmar. Anotado no resultado, aplicação manual | GAS p. 31; LB p. 70 | `documents.mjs` (flags `manobraDanoArma`/`agarrarAgressivo`/`desarmeAgressivo`, `_efeitoManobraEspecialFluxo`) |
| Defender com Técnica vs manobra | Inválido — só vale contra o uso de um poder inimigo | LB p. 266–267 | `documents.mjs` (`validarDefesa`) |
| Defesa de aliado na manobra | Barreira/Repelir/Ajudar Aliado no prompt; se falhar, novo prompt com o rolamento reutilizado; Ajudar Aliado com sucesso sofre o efeito no lugar do alvo | LB p. 256, 266–267; GAS p. 87 | `documents.mjs` (`_secaoDefesaAliado`, `_executarFluxoDefesaAliado`, `_efeitoManobraEspecialFluxo`) |
| Camuflagem na manobra | HUD calcula a camuflagem nas manobras sem Investida; névoa total sem localizar bloqueia; 1d8 de erro após o acerto — falhou, o efeito é negado como o dano | LB p. 273 | `combat-hud.mjs` (`#onManobraEspecial`, `_camuflagemParaAtaque`); `documents.mjs` (`_rolarCamuflagem`, postagens do fluxo) |
| Crítico/erro crítico/empate | Iguais ao fluxo CC/CD: crítico 15–16 sem defesa (sem Sangrando na manobra, sem dano letal), erro crítico 2–3 falha sempre, empate re-rola (teto 5) e depois o mestre decide sem efeito | LB p. 249–250, 258 | `documents.mjs` (`_resolverConfronto`); `config.mjs` (`resolverTesteOposto`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.33.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque o Sasuke e um inimigo; selecione o token do Sasuke, marque o inimigo com T e clique Agarrar no HUD (sem armar a Investida): confira que o prompt de defesa aparece ANTES de qualquer rolagem, anotando "manobra especial (CC −2), ação padrão", com Esquiva/Bloqueio/Antecipar disponíveis e Defender com Técnica desativado; vença o ataque e confira o resultado com Impedido e as Difs de escapar. 3. Repita com Desarmar e um aliado com Barreira na cena: confira a seção "Defender este aliado"; deixe a Barreira falhar e confira o novo prompt só com as defesas do alvo, sem rolar o ataque de novo; vença e confira a distância que o item cai. 4. Repita Derrubar/Empurrar sem Investida vencendo e perdendo a defesa: confira Caído/empurrão no resultado e "nenhum efeito" quando a defesa vence. 5. Repita Agarrar SEM alvo marcado: confira que rola direto, sem prompt (comportamento anterior); e confira que Atropelar sem Investida continua avisando e Agarrar/Desarmar continuam vetados com o modo Investida armado. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.33.0, `download` por tag); `module/documents.mjs` (roteamento em `rollManobraEspecial` sem Investida, flags `manobraDanoArma`/`agarrarAgressivo`/`desarmeAgressivo`, Agarrar/Desarmar em `_efeitoManobraEspecialFluxo`, anotação da manobra no prompt, citação GAS p. 31); `module/hud/combat-hud.mjs` (camuflagem nas manobras sem Investida); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens D1+); `test-v2330.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Testes:** `test-v2330.mjs` **117/117**; `test-v2320.mjs` re-rodado 111/114 — falhas esperadas só de versão/download e do comportamento antigo do Derrubar sem Investida (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

**TODOs novos da v2.33.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção ao prompt das manobras sem Investida, ao efeito de Agarrar/Desarmar no resultado e à defesa de aliado; (2) Derrubar Agressivo (LB p. 70), Arremessar (GAS p. 31–32) e Roubar (GAS p. 35–36) sem automação no efeito; (3) Barreira/Repelir contra o dano agressivo: confirmar se absorvem a base ou negam o efeito inteiro (leitura atual: negam, como na v2.32.0); (4) gate de permissão nos botões do chat; (5) os TODOs das versões anteriores continuam valendo. **Próximo incremento sugerido: prompt multi-alvo para ataques em área (v2.34.0) — hoje só o alvo mirado recebe o prompt e os demais alvos na área defendem na mão, mas o livro manda todos anunciarem as defesas antes de rolar (LB p. 256). Com todas as entradas de alvo único já no fluxo, a área é o último pedaço do capítulo de ataque e defesa.**

## CHANGELOG — v2.32.0 (Investida no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-12 ("proximo") para rotear a Investida pelo fluxo ataque-vs-defesa da v2.29.0. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO. O Guia Avançado não revisa a Investida (conferido) — vale o Livro Básico.

**O que mudou — as quatro formas no fluxo:** com alvo marcado com T, a Investida (ação completa: Corrida/Atletismo, mínimo de 3 m em linha reta, + um único ataque corporal ou manobra especial, LB p. 263–264) posta o mesmo prompt de defesa do fluxo antes de rolar (LB p. 256), nas quatro formas: **Golpear**, **Atropelar**, **Derrubar** e **Empurrar**. O alvo escolhe Esquiva, Bloqueio ou Antecipar (Defender com Técnica aparece inválido — a Investida não é poder, LB p. 266–267); a seção "Defender este aliado" da v2.30.0 (Barreira/Repelir/Ajudar Aliado) aparece quando há aliados na cena. O atacante rola primeiro e o defensor depois; empate re-rola (teto 5); crítico 15–16 sem defesa e erro crítico 2–3 falha sempre (LB p. 249–250); se a defesa do aliado falhar, o novo prompt reutiliza o rolamento do ataque (LB p. 256). Desaparecer (Hiraishin) vale com Esquiva/Antecipar, como no resto do fluxo. Sem alvo — ou alvo de outro sistema — a rolagem direta continua, como antes. Os vetos do modo Investida não mudaram.

**Efeito da manobra especial no resultado:** Atropelar/Derrubar/Empurrar não causam dano — o desfecho é o efeito (LB p. 267–268), resolvido na mensagem de resultado conforme quem venceu e qual defesa foi usada: vitória do ataque derruba (Caído) e o atacante avança (Atropelar), derruba sem dano de queda (Derrubar) ou empurra 1 m + 1 m por 4 de diferença com o atacante avançando junto (Empurrar). Atropelar vencido por Esquiva/Antecipar: o alvo sai da frente; vencido por Bloqueio: continua de pé e detém o avanço; vencido por Barreira/Repelir: valem os efeitos descritos nessas defesas. Ajudar Aliado com sucesso: o aliado se interpõe e sofre o efeito no lugar do alvo (mesma leitura do dano, LB p. 267; GAS p. 87). Alvo maior ganha +1 de precisão na defesa por categoria acima do atacante (LB p. 267–268), na Dif da Esquiva e no teste resistido — não no teste do aliado. Camuflagem que falha nega o efeito, como nega o dano (LB p. 273). Crítico de manobra especial não gera Sangrando (sem dano letal, LB p. 258) e não há re-rolagem de grau (Técnica Eficiente é só para técnica, LB p. 74). As condições continuam marcadas pelo jogador/mestre.

**Correções dobradas:** (1) o Golpear da Investida agora recebe os dados da arma (categoria, nome, tipo de dano, distância e a caixa "ação completa" do Machado Grande) como o Golpear normal — Usar Arma −3, margem de crítico da arma, pré-requisitos e Bloqueio contra arma pesada valem também na Investida (a caixa do Machado Grande continua escolha do jogador, não automática só porque a Investida é ação completa, LB p. 133); (2) a manobra especial passa a categoria da arma (Bloqueio contra arma pesada vale no fluxo e no direto); (3) o prompt mostra a Dif da Esquiva já com o −1 de Flanquear, e o segundo prompt (após o aliado falhar) volta a enxergar o flanqueamento.

**O que NÃO entrou (fica para depois):** manobras especiais SEM Investida (Agarrar, Desarmar, Derrubar e Empurrar como ação padrão) continuam diretas — incremento próprio; o +2 de dano da Lâmina de Raios Nv 5+ com Investida e o ataque oportuno da guarda aberta (LB p. 109) continuam TODO; Voadora como variante da Investida (LB p. 72) continua TODO; gate de permissão nos botões do chat; os TODOs das versões anteriores continuam valendo.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Investida com alvo mirado | Golpear/Atropelar/Derrubar/Empurrar com alvo mirado (ator do sistema) postam o prompt de defesa antes de rolar; sem alvo (ou alvo de outro sistema), rolagem direta como antes | LB p. 249–250, 255–256, 263–264 | `documents.mjs` (`rollInvestida`, `rollManobraEspecial`, `_defensorFluxoMirado`, `iniciarFluxoAtaqueDefesa`); `combat-hud.mjs` (`#onAtacarCC`, `#onManobraEspecial`) |
| Investida (regra) | Ação completa: Corrida (Atletismo, mín. 3 m em linha reta) + 1 ataque corporal ou manobra especial (Atropelar, Derrubar ou Empurrar); +1 de precisão no ataque; −1 na defesa até o início do próximo turno; não vale com técnicas de toque, salvo se a técnica disser o contrário | LB p. 263–264 | `documents.mjs` (`rollInvestida`); `config.mjs` (`vetoInvestida`, `ATAQUES_INVESTIDA`); HUD (modo Investida) |
| Manobra especial da Investida | Teste de CC −2 contra a defesa do alvo (+1 da Investida; exceções do −2 como antes) | LB p. 267–268 | `documents.mjs` (`rollManobraEspecial`); `config.mjs` (`ajusteManobraEspecial`) |
| Efeito da manobra no fluxo | Vitória: Atropelar/Derrubar deixam Caído (Atropelar: atacante avança); Empurrar 1 m + 1 m por 4 de diferença, atacante avança junto. Atropelar vencido por Esquiva/Antecipar sai da frente; por Bloqueio detém o avanço; outras defesas, efeitos descritos nelas | LB p. 267–268 | `documents.mjs` (`_efeitoManobraEspecialFluxo`, `_postarResultadoFluxo`, `_postarResultadoFluxoAliado`); `config.mjs` (`distanciaEmpurrar`) |
| Alvo maior | +1 de precisão na defesa do alvo por categoria de tamanho acima do atacante (Dif da Esquiva e teste resistido; não no teste do aliado) | LB p. 267–268 | `documents.mjs` (`bonusDefesaTamanho` nas flags, `_opcoesDefesaPrompt`, `_resolverConfronto`) |
| Defender com Técnica vs Investida | Inválido — só vale contra o uso de um poder inimigo | LB p. 266–267 | `documents.mjs` (`validarDefesa`) |
| Defesa de aliado na Investida | Barreira/Repelir/Ajudar Aliado no prompt; se falhar, novo prompt com o rolamento reutilizado; Ajudar Aliado com sucesso sofre o efeito no lugar do alvo | LB p. 256, 266–267; GAS p. 87 | `documents.mjs` (`_secaoDefesaAliado`, `_executarFluxoDefesaAliado`, `_efeitoManobraEspecialFluxo`) |
| Camuflagem na manobra | 1d8 de erro após o acerto; falhou, o efeito é negado como o dano | LB p. 273 | `documents.mjs` (`_rolarCamuflagem`, postagens do fluxo) |
| Crítico/erro crítico/empate | Iguais ao fluxo CC/CD: crítico 15–16 sem defesa (sem Sangrando na manobra, sem dano letal), erro crítico 2–3 falha sempre, empate re-rola (teto 5) e depois o mestre decide sem efeito | LB p. 249–250, 258 | `documents.mjs` (`_resolverConfronto`); `config.mjs` (`resolverTesteOposto`) |
| Dados da arma no Golpear da Investida (correção) | Categoria/nome/tipo de dano/distância/caixa "ação completa" como no Golpear normal: Usar Arma −3, margem de crítico, pré-requisitos, Bloqueio vs arma pesada | LB p. 129, 133, 255–256, 263 | `combat-hud.mjs` (`#onAtacarCC`); `documents.mjs` (`rollInvestida`, `_prepararAtaque`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.32.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque o Sasuke e um inimigo; selecione o token do Sasuke, arme o modo Investida no HUD (Corrida), marque o inimigo com T e clique Golpear: confira que o prompt de defesa aparece ANTES de qualquer rolagem, anotando a Investida, com Esquiva/Bloqueio/Antecipar disponíveis e Defender com Técnica desativado; escolha Esquiva e confira o +1 da Investida no total do ataque. 3. Repita armando a Investida e clicando Atropelar com o inimigo marcado: confira o prompt anotando "manobra especial (CC −2)"; vença com Esquiva e confira a mensagem "saiu da frente"; repita vencendo o ataque e confira "cai (Caído) e avança". 4. Repita com Empurrar e um aliado com Barreira na cena: confira a seção "Defender este aliado" no prompt; deixe a Barreira falhar e confira o novo prompt só com as defesas do alvo, sem rolar o ataque de novo. 5. Repita a Investida SEM alvo marcado: confira que rola direto, sem prompt (comportamento anterior); e confira que Agarrar/Desarmar continuam vetados com o modo armado. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.32.0, `download` por tag); `module/documents.mjs` (roteamento em `rollInvestida`/`rollManobraEspecial`, `_defensorFluxoMirado`, flags `investida`/`manobraEspecialId`/`bonusDefesaTamanho`, efeito da manobra nas postagens do fluxo, bônus de tamanho na defesa, correções do prompt); `module/hud/combat-hud.mjs` (dados da arma no Golpear da Investida); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens C1+; T1/B9 resolvidos); `test-v2320.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Testes:** `test-v2320.mjs` **114/114**; `test-v2310.mjs` re-rodado 111/113 — 2 falhas esperadas: versão 2.32.0 e download (por desenho); `test-v1030.mjs` (pastas do compêndio) **1074/1074**.

**TODOs novos da v2.32.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção ao prompt da Investida, ao efeito da manobra no resultado e à defesa de aliado; (2) manobras especiais sem Investida (Agarrar/Desarmar/Derrubar/Empurrar como ação padrão) ainda diretas — próximo incremento sugerido; (3) +2 de dano da Lâmina de Raios Nv 5+ com Investida e ataque oportuno da guarda aberta (LB p. 109); (4) Voadora como variante da Investida (LB p. 72); (5) gate de permissão nos botões do chat; (6) os TODOs das versões anteriores continuam valendo. **Próximo incremento sugerido: manobras especiais sem Investida no fluxo ataque-vs-defesa (v2.33.0) — Agarrar, Desarmar, Derrubar e Empurrar como ação padrão ganham o mesmo prompt de defesa, fechando o capítulo das manobras especiais (LB p. 267–268) com o efeito já resolvido no resultado.**

## CHANGELOG — v2.31.0 (usar() no fluxo ataque-vs-defesa)

**Contexto:** pedido confirmado do usuário em 2026-12-11 ("proximo") para rotear o `usar()` (ataques de técnica/poder) pelo fluxo ataque-vs-defesa da v2.29.0. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO.

**O que mudou — técnicas no fluxo:** quando um ataque de técnica/poder via `usar()` (ficha ou HUD — botão "Usar Jutsu") tem um alvo marcado com T, o sistema posta o mesmo prompt de defesa do fluxo (LB p. 256: as defesas são anunciadas antes de rolar) em vez de rolar direto. O alvo escolhe Esquiva, Antecipar, Bloqueio ou Defender com Técnica; a seção "Defender este aliado" da v2.30.0 (Barreira/Repelir/Ajudar Aliado) aparece quando há aliados na cena. O atacante rola primeiro e o defensor depois; empate re-rola (teto 5); crítico 15–16 e erro crítico 2–3 (LB p. 249–250); se a defesa do aliado falhar, o novo prompt reutiliza o rolamento do ataque (LB p. 256). Desaparecer (Hiraishin) e a re-rolagem de grau como Técnica Eficiente valem onde o livro permite — o fluxo é o mesmo da v2.29.0, só a entrada mudou.

**Chakra antes do prompt:** a ordem do `usar()` não mudou — o custo (nível usado, ou do efeito) é pago ao iniciar a técnica, antes do prompt, e não volta se ela falhar (LB p. 86). O confronto elemental continua calculado antes; a nota de confronto agora vai fundida na `nota` do fluxo, porque o fluxo só leva `nota` (via `preparo.notaFinal`) — no caminho direto ela continua separada, como antes.

**Defender com Técnica contra técnica (LB p. 266–267):** o prompt agora oferece Defender com Técnica contra poderes — antes ela só aparecia contra poderes nos ataques CC/CD do HUD, e o `usar()` passava direto, sem dar ao alvo a chance de defender com técnica. O teste é resistido de LM, com o chakra da técnica defensiva pago antes do teste; se vencer, a técnica foi executada a tempo e o defensor recebe os efeitos da descrição. A técnica defensiva precisa existir na ficha do defensor (um jutsu/hijutsu qualquer — o sistema não valida qual, como no fluxo CC/CD).

**Área (LB p. 86–88):** efeitos de área entram no fluxo pelo alvo mirado — ele defende por Esquiva ou Antecipar, como o livro permite contra área. **Bloqueio é impossível contra ataque em área, mesmo com Bastão Adamantino ou Energizar** (LB p. 86: "Não é possível usar a reação de defesa Bloqueio contra um ataque em área"). O sistema identifica a área pelo campo estruturado `alvo` do efeito no catálogo (`efeitoEmArea`): Cone, Círculo, Cilindro, Esfera, Linha, Onda (LB p. 87) e variantes (Meia-esfera, esferas). No catálogo, só três efeitos de área têm teste de precisão e entram no fluxo: Míssil (Linha), Meteoros (Seis esferas) e Ninjutsu no Wana (Círculo). Os demais efeitos de área têm teste "nenhum" (Sopro Destrutivo, Coluna, Nuvem, Correnteza, Colisão de Ondas, Restringente) e seguem fora do fluxo, manuais como hoje. "Uma ou mais criaturas" (Raio, Flechas, Lança, Ricochete) NÃO é área — são projéteis em sequência, cada alvo defende separado, e o Bloqueio segue valendo contra eles com arma capaz. Jutsus básicos e hijutsus não têm dado de área no catálogo — tratados como não-área, com o mestre adjudicando (TODO).

**Correção dobrada:** o −2 de Fintado valia também para técnicas de CD — agora o `usar()` passa o tipo correto a `_difAlvoMirado`: o −2 só vale em CC para quem fintou (LB p. 263).

**O que NÃO entrou (fica para depois):** efeitos com teste "nenhum" (área sem teste de precisão, Magen, defesas) continuam fora do fluxo; prompt multi-alvo (LB p. 256 — hoje só o alvo mirado recebe prompt; os demais alvos na área continuam manuais, como na rolagem direta); modificadores de Esquiva contra área (fixo 9 se agarrado/impedido, −3 se caído — LB p. 86–87); Meteoros sem Esquiva/Antecipar quando mirado em criaturas específicas (LB p. 108); Sopro Destrutivo Nv 7 (teste de Acrobacia após Esquiva/Antecipar bem-sucedida, LB p. 97 — o efeito tem teste "nenhum", manual como hoje); regras de evolução por efeito (Raio sem Bloqueio salvo arma especial, LB p. 95; Orbe Nv 7 sem bloqueio, GAS p. 48; Flechas Nv 6/9 refaz o ataque se o alvo esquivou/antecipou, LB p. 108; Lança Nv 6/9 ignora coberturas/dureza e Nv 9 exige Prontidão antes da defesa, GAS p. 48–49; Ricochete encerra a cadeia quando um alvo defende bem, LB p. 109); camuflagem/névoa em técnicas (o HUD não a calcula no usar — TODO); flanqueio em técnicas (não passado hoje — mantido); Investida continua direta; gate de permissão nos botões do chat.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| usar() com alvo mirado | Técnica/poder com teste cc/cd e alvo mirado (ator do sistema) posta o prompt de defesa antes de rolar; sem alvo (ou alvo de outro sistema), rolagem direta como antes | LB p. 249–250, 255–256, 266–267 | `documents.mjs` (`ShinobiItem.usar()`, `iniciarFluxoAtaqueDefesa`); `combat-hud.mjs` (`#onUsarJutsu`) |
| Chakra antes do prompt | Custo = nível usado (ou do efeito), pago ao iniciar; sem devolução se a técnica falhar | LB p. 84–86 | `documents.mjs` (`usar()` — ordem inalterada) |
| Defender com Técnica | Contra poder: teste resistido de LM, chakra da técnica defensiva pago antes; venceu = técnica a tempo, defensor recebe os efeitos da descrição | LB p. 266–267 | `documents.mjs` (`validarDefesa`, `_resolverConfronto`); `main.mjs` (botões) |
| Bloqueio vs área | Impossível contra ataque em área, mesmo com Bastão Adamantino/Energizar; contra área valem Esquiva e Antecipar | LB p. 86–88 | `documents.mjs` (`validarDefesa`, flag `area` no fluxo); `config.mjs` (`efeitoEmArea`) |
| Área no catálogo | `alvo` com Cone, Círculo, Cilindro, Esfera, Linha, Onda, Meia-esfera, esferas ou "Área de 3× o comum" = área; "Uma ou mais criaturas" = projéteis, não área | LB p. 87 | `config.mjs` (`efeitoEmArea`) |
| Área com teste no fluxo | Só Míssil (Linha), Meteoros (Seis esferas) e Ninjutsu no Wana (Círculo) — os demais efeitos de área têm teste "nenhum" e ficam fora do fluxo | LB p. 86–88, 108 | `documents.mjs` (`usar()`); `config.mjs` (catálogo `alvo`, `habilidadeTeste`) |
| Defesa de aliado na técnica | Barreira/Repelir/Ajudar Aliado aparecem no prompt da técnica quando há aliados na cena; se falhar, novo prompt com o rolamento reutilizado | LB p. 256, 266–267 | `documents.mjs` (`_secaoDefesaAliado`, `_executarFluxoDefesaAliado`) |
| Fintado em CD (correção) | O −2 de Fintado só vale em CC para quem fintou; técnicas de CD usam `_difAlvoMirado("cd")` | LB p. 263 | `documents.mjs` (`usar()`, `_difAlvoMirado`) |
| Nota de confronto no fluxo | Fundida em `nota` (o fluxo só leva `nota`); no caminho direto, continua separada | LB p. 90 | `documents.mjs` (`usar()`, `_prepararAtaque`) |
| Empate / crítico / erro crítico | Iguais ao fluxo CC/CD: empate re-rola (teto 5), crítico 15–16 sem defesa, erro crítico 2–3 falha sempre | LB p. 249–250 | `documents.mjs` (`_resolverConfronto`); `config.mjs` (`resolverTesteOposto`) |

**Compatibilidade com o módulo:** o sistema continua declarando o módulo do compêndio verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). O módulo não mudou nesta versão — atualizar pelo manifesto basta.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.31.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque o Sasuke com um jutsu de Ninpou Nv 3 (ex.: Míssil) e um inimigo; selecione o token do Sasuke, marque o inimigo com T e use o Míssil pelo HUD (ou pela ficha): confira que o prompt de defesa aparece ANTES de qualquer rolagem, com a nota "ataque em área — Bloqueio impossível", o botão Bloqueio desativado e Esquiva/Antecipar/Defender com Técnica disponíveis — e que 3 de chakra já foram gastos. 3. Escolha Esquiva e confira que o ataque rola depois (2d8 + CD 13) contra a Dif da Esquiva do inimigo e que o dano é a base Ninpou (Esp÷2 + nível) × grau. 4. Repita sem alvo marcado: confira que a técnica rola direto, sem prompt (comportamento anterior). 5. Repita com um jutsu de alvo único (ex.: Canhão) e um defensor com Bastão Adamantino: confira que o Bloqueio aparece válido; e com um aliado com Barreira na cena, confira que a seção "Defender este aliado" aparece no prompt da técnica. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.31.0, `download` por tag); `module/config.mjs` (`efeitoEmArea`); `module/documents.mjs` (`usar()` roteia ao fluxo, flag `area` em `iniciarFluxoAtaqueDefesa`/`_opcoesDefesaPrompt`/`_resolverConfronto`, Bloqueio vs área em `validarDefesa`, `_difAlvoMirado(teste)`); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens + T1 da v2.29.0 resolvido); `test-v2310.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Teste da v2.30.0 re-rodado:** 133/135 — 2 falhas esperadas: versão 2.31.0 e download (por desenho). **Teste da v2.29.0 re-rodado:** 196/201 — 5 falhas esperadas: versão 2.31.0 e download do sistema (por desenho); módulo 1.0.3 (por desenho). **Teste de pastas re-rodado:** `test-v1030.mjs` 1074/1074.

**TODOs novos da v2.31.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção ao prompt da técnica, ao Bloqueio desativado contra área e à defesa de aliado na técnica; (2) prompt multi-alvo (LB p. 256 — hoje só o alvo mirado recebe prompt; demais alvos na área continuam manuais); (3) modificadores de Esquiva contra área (fixo 9 se agarrado/impedido, −3 se caído — LB p. 86–87); (4) Meteoros sem Esquiva/Antecipar quando mirado em criaturas específicas (LB p. 108); (5) Sopro Destrutivo Nv 7 (teste de Acrobacia após Esquiva/Antecipar bem-sucedida, LB p. 97 — efeito com teste "nenhum", manual); (6) regras de evolução por efeito não automatizadas (Raio LB p. 95, Orbe Nv 7 GAS p. 48, Flechas Nv 6/9 LB p. 108, Lança Nv 6/9 GAS p. 48–49, Ricochete LB p. 109); (7) camuflagem/névoa em técnicas (o HUD não calcula no usar — TODO); (8) flanqueio em técnicas (não passado hoje); (9) Investida continua direta; (10) gate de permissão nos botões do chat; (11) jutsus básicos e hijutsus sem dado de área — tratados como não-área, mestre adjudica; (12) os TODOs das versões anteriores continuam valendo. **Próximo incremento: Investida no fluxo ataque-vs-defesa (v2.32.0 sugerida).**

## CHANGELOG — v2.30.0 (defender aliado — Barreira, Repelir, Ajudar Aliado)

**Contexto:** pedido confirmado do usuário em 2026-12-11 ("proxima") para defender aliado — Barreira, Repelir e Ajudar Aliado (LB p. 267) — integrado ao fluxo ataque-vs-defesa da v2.29.0. Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO.

**O que mudou — defender aliado no fluxo:** quando um ataque CC ou CD pelos botões do HUD tem um alvo marcado com T, o prompt de defesa agora traz uma seção "Defender este aliado" com os aliados do alvo na cena (mesma disposição do alvo, sem o alvo e sem o atacante). Cada aliado pode defender o alvo com uma das três ações do livro — **Barreira**, **Repelir** ou **Ajudar Aliado** (LB p. 266–267) — e as defesas são anunciadas antes de rolar (LB p. 256). Sem aliados na cena, o prompt não muda (sem ruído). As opções inválidas aparecem desativadas com o motivo, como as defesas do alvo.

**Barreira (LB p. 97–98, efeito Nv 3 de Ninpou):** exige o efeito Barreira na ficha do aliado e que o atacante NÃO esteja adjacente ao aliado ("Deve haver espaço entre você e o inimigo"). Teste resistido de LM com +2 de precisão; custo de chakra = nível usado, pago ANTES do teste (se o teste falhar, a defesa não é realizada a tempo e o custo não volta — LB p. 266). Com sucesso, a barreira absorve o dano base até a sua dureza (dureza comum do poder: nível usado + Espírito ÷ 2 — LB p. 91); o que passar sofre a dureza de corpo do alvo antes do grau (LB p. 274–275). Barreira Nv 9: Dureza +2. O nível usado é escolhido no prompt (padrão: o nível do efeito na ficha, limitado a ele).

**Repelir (GAS p. 50–51, efeito Nv 3 de Ninpou):** reação a ataque de projétil, técnica de toque ou golpe, contra o aliado ou alguém no alcance comum do poder. Teste resistido de LM com +1 de precisão; custo de chakra = nível usado, pago ANTES do teste. Com sucesso, a proteção instantânea absorve o dano base até a dureza comum do poder; absorvendo tudo, repele os adjacentes à técnica 1 m (manual — o jogador move os tokens). Com inimigo adjacente ao aliado, exige teste de Concentração antes (Dif 3 + nível de CC do inimigo de maior precisão, LB p. 40) — se falhar, a técnica falha, os custos pagos são perdidos e o alvo ainda se defende (o ataque ainda não rolou nesse caso).

**Ajudar Aliado (LB p. 267; GAS p. 87, versão revisada, prevalece):** sem pré-requisito de item — com o teste de LM ou Esquiva (2d8 + Esquiva, não a Reação de Esquiva) e uma ação padrão, o aliado ajuda o alvo de outra forma não descrita pelas outras manobras (ex.: se jogar na frente do aliado para receber o ataque por ele). Com sucesso, o aliado se interpõe e sofre o ataque no lugar do alvo (com a dureza de corpo DELE). A ação padrão é anotada como manual (o sistema não controla ações restantes); com Auxiliador Especialista, vira ação de movimento (GAS p. 23–30). **A Dif do teste NÃO CONSTA nos livros** (verificado de novo nesta versão, no LB e no GAS) — é teste resistido contra o ataque, pelo enquadramento das Manobras de Previsão (LB p. 266–267); sem número inventado, TODO explícito.

**Se a defesa do aliado falhar:** a defesa não foi realizada a tempo (LB p. 266) e o alvo ainda se defende — o sistema posta um NOVO prompt só com as defesas próprias do alvo (sem seção de aliados: uma só tentativa de defesa de aliado por ataque) e reutiliza o rolamento do ataque já feito (o ataque só é rolado uma vez, LB p. 256; o total fica escondido até o resultado). Crítico 15–16 do ataque não dá direito a defesa do aliado (o ataque atinge o alvo direto, com o chakra já pago) e erro crítico 2–3 falha sempre (LB p. 250). Empate no teste do aliado: re-rola ataque e defesa, teto de 5, depois o mestre decide (LB p. 249–250). O −1 de Flanquear não vale no teste do aliado (é na defesa do alvo flanqueado, LB p. 263).

**O que NÃO entrou (fica para depois):** `usar()` (ataques de técnica/poder) fora do fluxo; Investida direta; gate de permissão nos botões do chat (quem clica é o defensor, o aliado ou o mestre — TODO); Barreira/Repelir próprias do alvo via Defender com Técnica genérica (o trio desta versão é só para aliados); Repelir Nv 7 (ação livre + metade do custo nos usos seguintes, sem Concentração) não automatizado — o custo é o nível usado, o mestre ajusta; Barreira Nv 6 redoma (enjaular, ação padrão, CD −2) é outro uso, fora do fluxo; o alcance comum do poder (Barreira/Repelir) não é verificado — o mestre confere.

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Defender este aliado | Prompt lista os aliados do alvo na cena (mesma disposição, sem alvo/atacante); sem aliados, sem seção | LB p. 266–267, 256 | `documents.mjs` (`aliadosNaCena`, `_secaoDefesaAliado`, `iniciarFluxoAtaqueDefesa`); `main.mjs` (botões `[data-sns-defesa-aliado]`) |
| Barreira | Efeito Nv 3 na ficha; atacante não adjacente ao aliado; LM +2 resistido; chakra = nível usado pago antes; absorve a base até a dureza; resto sofre a dureza de corpo do alvo antes do grau; Nv 9: Dureza +2 | LB p. 97–98, 91, 266, 274–275 | `documents.mjs` (`validarDefesaAliada`, `_executarFluxoDefesaAliado`, `_postarResultadoFluxoAliado`); `config.mjs` (`durezaPoderComum`, efeito `barreira`) |
| Repelir | Efeito Nv 3 na ficha; LM +1 resistido; chakra = nível usado pago antes; absorve a base até a dureza; absorvendo tudo, repele os adjacentes 1 m (manual); com inimigo adjacente, Concentração antes (Dif 3 + CC) — falhou = técnica falha, custos perdidos | GAS p. 50–51; LB p. 40, 266 | `documents.mjs` (`validarDefesaAliada`, `_executarFluxoDefesaAliado`, `rollTesteCombateProximo`); `config.mjs` (efeito `repelir` — fonte corrigida para GAS p. 50–51) |
| Ajudar Aliado | Sem item; LM ou Esquiva (2d8 + Esquiva) resistido; ação padrão (movimento com Auxiliador Especialista); com sucesso, o aliado sofre o ataque no lugar do alvo (dureza de corpo dele); Dif NÃO CONSTA | LB p. 267; GAS p. 87 | `documents.mjs` (`validarDefesaAliada`, `_executarFluxoDefesaAliado`, `_postarResultadoFluxoAliado`); `config.mjs` (`MANOBRAS_DETALHES`, `rollAuxiliarAliado` — manobra avulsa) |
| Defesa do aliado falhou | Novo prompt só com as defesas do alvo; rolamento do ataque reutilizado (ataqueRolado); total escondido até o resultado; uma só tentativa de aliado por ataque | LB p. 256, 266 | `documents.mjs` (`_postarPromptDefesaAposAliado`, `_executarFluxoDefesa`, `resolverDefesaChat`) |
| Empate / crítico / erro crítico | Empate re-rola (teto 5, depois o mestre decide); crítico 15–16 sem defesa; erro crítico 2–3 falha sempre | LB p. 249–250 | `documents.mjs` (`_executarFluxoDefesaAliado`); `config.mjs` (`resolverTesteOposto`) |
| Desprevenido / indefeso | Desprevenido bloqueia as três (só Antecipar vale desprevenido); indefeso bloqueia tudo | LB p. 266, 250 | `documents.mjs` (`validarDefesaAliada`) |
| Adjacência | Inimigo adjacente = sem quadrado vazio entre as bordas dos tokens (geometria de centros); sem canvas, sem verificação | LB p. 40, 97–98 | `documents.mjs` (`_tokenNaCena`, `_inimigosAdjacentes`) |

**Compatibilidade com o módulo:** o sistema passa a declarar o módulo do compêndio como verificado na **1.0.3** (`relationships.requires`, `verified` 1.0.3, `minimum` continua 1.0.0). Atualizar pelo manifesto basta (o módulo não mudou nesta versão).

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.30.0 pelo manifesto (o módulo v1.0.3 já instalado continua valendo — não precisa reinstalar). 2. Numa cena, coloque o Sasuke, um aliado com Barreira (Ninpou) Nv 3 na ficha e um inimigo; selecione o token do Sasuke (HUD abre), marque o inimigo com T e ataque CC: confira que o prompt traz a seção "Defender este aliado" com o aliado, Barreira/Repelir/Ajudar Aliado e o input de nível — e que sem aliados na cena a seção não aparece. 3. Clique em Barreira no aliado: confira que 3 de chakra foram gastos antes do teste, que a defesa vence com LM +2 e que a base 5 some na dureza 8 (dano 0); repita com um ataque de base maior (ex.: dano base 12) e confira o resto × grau. 4. Faça o aliado perder a Barreira (ou o Repelir com a Concentração falhando): confira que um NOVO prompt aparece só com as defesas do Sasuke, sem a seção de aliados, e que a defesa dele resolve com o mesmo rolamento do ataque (o total não aparece no prompt, só no resultado). 5. Clique em Ajudar Aliado (LM e Esquiva): confira que o aliado sofre o ataque no lugar do Sasuke, com a dureza de corpo dele. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.30.0, `download` por tag, módulo com `verified` 1.0.3); `module/config.mjs` (fonte do Repelir corrigida para GAS p. 50–51); `module/documents.mjs` (`validarDefesaAliada`, `aliadosNaCena`, `_inimigosAdjacentes`, `_tokenNaCena`, `_secaoDefesaAliado`, `_opcoesDefesaPrompt`, `_executarFluxoDefesaAliado`, `_postarPromptDefesaAposAliado`, `_postarResultadoFluxoAliado`, `resolverDefesaAliadoChat`, `ataqueRolado` em `_executarFluxoDefesa`); `module/main.mjs` (hook `renderChatMessage` para `[data-sns-defesa-aliado]`); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens); `test-v2300.mjs` (novo, em `~/workspace/shinobi-no-sho/`).

**Teste da v2.29.0 re-rodado:** 196/201 — 5 falhas esperadas: versão 2.30.0 e download (por desenho); `module.json` 1.0.3 (por desenho). **Teste de pastas re-rodado:** `test-v1030.mjs` 1074/1074.

**TODOs novos da v2.30.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção à seção de aliados no prompt, ao novo prompt após a defesa do aliado falhar e ao rolamento reutilizado; (2) Dif de Ajudar Aliado NÃO CONSTA (LB p. 267; GAS p. 87) — teste resistido contra o ataque, sem número inventado; (3) `usar()` (ataques de técnica/poder) ainda fora do fluxo; (4) Investida continua direta; (5) gate de permissão nos botões do chat (hoje quem clica é o defensor, o aliado ou o mestre); (6) Repelir Nv 7 (ação livre + metade do custo, sem Concentração) não automatizado; (7) Barreira/Repelir só existem no catálogo sob Ninpou — o LB p. 97–98 dá a Barreira também para Doton, Fuuton e Suiton e o GAS p. 50–51 dá o Repelir para outros 15 poderes; ampliar o catálogo (e o compêndio) é decisão de conteúdo, não desta versão; (8) alcance comum do poder (Barreira/Repelir) não verificado — o mestre confere; (9) Ajudar Aliado sem alcance no livro — a ação de movimento para chegar até o aliado é manual; (10) automação da aptidão Perito (escolha da perícia na aptidão + bônus automático) — incremento futuro, fila "automação de mais Aptidões"; (11) os TODOs das versões anteriores continuam valendo. **Próximo incremento: `usar()` no fluxo ataque-vs-defesa (v2.31.0 sugerida).**

## CHANGELOG — v2.29.0 (fluxo ataque-vs-defesa + re-rolagem de grau + Hiraishin)

**Contexto:** pedido confirmado do usuário em 2026-12-11 ("Próxima", 02:56) para o fluxo ataque-vs-defesa + re-rolagem de grau + Hiraishin. Depois, 7 correções dobradas na mesma versão (regra do loop: correção pedida antes da release entra nela) e a correção das pastas do compêndio (módulo v1.0.2, separada abaixo). Um incremento por versão, sem quebrar o que existe; nada inventado — cada regra abaixo tem livro+página, e o que não consta virou TODO.

**O que mudou — Frente 1, fluxo ataque-vs-defesa:** ao rolar um ataque CC ou CD pelos botões do HUD com um alvo marcado com T, o sistema posta uma mensagem no chat ANTES de rolar, com as opções de defesa do alvo — Esquiva, Bloqueio, Antecipar e Defender com Técnica (quando aplicável) — e só resolve o ataque depois que o defensor (ou o mestre por ele) escolhe. Sem alvo marcado, o fluxo atual continua igual. Cada defesa resolve pela sua regra: Esquiva sem teste (Dif do atacante = 9 + ESQ), Bloqueio e Antecipar por teste resistido (CC e LM), Defender com Técnica por teste resistido de LM com o chakra pago ANTES do teste (se o LM falhar, a defesa não acontece e o custo não volta — LB p. 266–267). O atacante rola primeiro, o defensor depois (LB p. 256). Empate no teste resistido: re-rola (só o ataque, se Esquiva — a Dif é fixa), com o grau do ÚLTIMO rolamento (LB p. 258); teto de 5 re-rolagens, depois o sistema posta os totais para o mestre decidir, sem inventar vencedor nem dano. Os três casos são tratados como diferentes: defesa **inválida** (não pode ser tentada na situação — ex.: Bloqueio desarmado, bloquear inimigo 2+ categorias maior, previsão contra ataque oportuno ou desprevenido — aparece desativada no prompt com o motivo); defesa **invalidada** (era válida e foi anulada na resolução — ex.: teste de defesa com erro crítico 2–3, defesa contra acerto crítico, LM da técnica defensiva falhou); e **acerto automático** (crítico 15–16 sem direito a defesa, Golpe de Misericórdia, ou defesa inválida tentada — sucesso automático do atacante, mas o grau ainda é rolado em 2d8, mínimo 1 — LB p. 250, 258). Indefeso: todas as defesas inválidas, ataque resolvido direto sem prompt. Hachimon com acerto automático pula o prompt e rola direto (LB p. 207).

**Dano com dureza e teto −3:** o dano final desconta a dureza de corpo do alvo na base antes do grau — `Dano Final = ceil(max(0, base − durezaEfetiva) × grau)` (+ dano fixo com dureza×2, quando houver; LB p. 274–275). Juuken ignora metade da dureza de corpo passiva, máx. 2 pontos (LB p. 157–158; o livro não especifica o arredondamento — usado o piso). Penalidades de fontes diferentes somam até o teto de −3 por teste (LB p. 252), −2 com Instinto de Batalha Nv 2 (LB p. 244); o teto é aplicado no ataque (`_prepararAtaque`), onde os componentes são explícitos. Em `rollDefesa` o teto é aplicado por decomposição aproximada (limitação documentada — ver TODOs).

**Hiraishin (correção da tarefa original):** a tarefa dizia "quando o atacante usa Hiraishin, o ataque rola duas vezes e vale o menor" — o livro diz o oposto: o **Desaparecer** é uso do **defensor** (LB p. 246): com Deus do Trovão (Fuuinjutsu 8, Int 14 — LB p. 244), o defensor marca o checkbox no prompt (só com Esquiva/Antecipar), paga 2 de chakra no anúncio, e se o ataque acertar (não-crítico) o atacante re-rola e fica com o pior total; se o Antecipar for falha crítica, o Desaparecer é anulado. O Desaparecer também anula o −2 de Fintado na Dif de Esquiva e, se a defesa vencer, permite ao personagem usar a ação parcial/movimento para se deslocar a um selo jutsu-shiki (o deslocamento em si é manual — o jogador move o token). Ni no Dan e Dörai (LB p. 246–247) são técnicas separadas e NÃO entram aqui.

**Re-rolagem de grau = Técnica Eficiente:** não existe outra regra de re-rolagem de grau nos livros (busca por re-rolagem em todos os 4 PDFs). O botão é o gatilho da aptidão **Técnica Eficiente [META]** (LB p. 74; pré-requisito Espírito ou Inteligência nível 10 — o "Espírito 8 ou Inteligência 8" na mesma página é da aptidão Potencializar, coluna ao lado): ao acertar com uma técnica, o atacante pode gastar a ação de movimento e rolar os 2d8 do grau de novo, mantendo o melhor grau. O botão aparece na mensagem de resultado só quando o atacante tem a aptidão + o ataque foi uma técnica + acertou, uma vez por acerto; o custo de ação de movimento é anotado como manual (o sistema não controla ações restantes).

**O que NÃO entrou (fica para depois):** defender aliado (Barreira, Repelir, Ajudar Aliado — LB p. 267 — é a v2.30.0); `usar()` (ataques de técnica/poder) fora do fluxo — o caminho fica pronto e testado para quando entrar; Investida direta; gate de permissão nos botões do chat (quem clica é o defensor ou o mestre — TODO).

| Campo | Fórmula / regra | Livro + página | Onde está no código |
|---|---|---|---|
| Prompt de defesa | Ataque CC/CD com alvo T posta as opções no chat antes de rolar; sem alvo, fluxo atual | LB p. 255–256 (ordem dos testes) | `documents.mjs` (`iniciarFluxoAtaqueDefesa`); `combat-hud.mjs` (`#onAtacarCC`/`#onAtacarCD`); `main.mjs` (hook `renderChatMessage`) |
| Esquiva | Reação, sem teste; Dif do atacante = 9 + ESQ; sem bônus se desprevenido/impedido | LB p. 255–256, 252 | `documents.mjs` (`difDefesaContra`, `precisaoEsquivaContra`, `_resolverConfronto`) |
| Bloqueio | Reação, teste resistido de CC; inválido desarmado, vs inimigo 2+ categorias maior, ou vs poder sem Bastão Adamantino/Energizar; arma pesada do atacante vs leve/mediana −1 | LB p. 255–256 | `documents.mjs` (`validarDefesa`, `_resolverConfronto`) |
| Antecipar | Reação (ação livre), teste resistido de LM | LB p. 255–256, 266–267 | `documents.mjs` (`validarDefesa`, `_resolverConfronto`) |
| Defender com Técnica | Teste resistido de LM contra poder inimigo; chakra pago ANTES do teste; LM falhou → defesa não acontece, custo não volta | LB p. 266–267 | `documents.mjs` (`validarDefesa`, `_executarFluxoDefesa`) |
| Teste contra teste | Vence o maior total; empate, maior precisão; precisões iguais → refazer; crítico 15–16 sempre vence; erro crítico 2–3 sempre perde; ambos críticos → refazer | LB p. 249–250 | `config.mjs` (`resolverTesteOposto`); `documents.mjs` (`_resolverConfronto`) |
| Empate | Re-rolar (só o ataque, se Esquiva); grau do ÚLTIMO rolamento; teto de 5, depois o mestre decide | LB p. 249, 258 | `documents.mjs` (`_resolverConfronto`) |
| Acerto automático | Crítico 15–16: sem defesa, dano máximo (grau 4), sempre sangrando; sucesso automático ainda rola 2d8 para o grau, mínimo 1 | LB p. 250, 258 | `documents.mjs` (`_resolverAtaqueSemDefesa`, `_calcularDanoAtaque`) |
| Defesa inválida vs invalidada vs acerto automático | Inválida = não pode ser tentada (desativada no prompt); invalidada = anulada na resolução; acerto automático = crítico/Golpe de Misericórdia/defesa inválida tentada | LB p. 250, 256, 263 | `documents.mjs` (`validarDefesa`, `_resolverConfronto`, `_resolverAtaqueSemDefesa`) |
| Dano com dureza | Dureza de corpo reduz o dano base antes do grau; contra dano fixo, dureza×2; ignorar dureza reduz a dureza (não acumula, vale o maior); multi-ataques reduzem antes de dividir | LB p. 274–275 | `config.mjs` (`danoComDureza`); `documents.mjs` (`_calcularDanoAtaque`, `_postarResultadoFluxo`, `durezaCorpoEfetiva`) |
| Juuken | Ignora metade da dureza de corpo passiva, máx. 2 pontos (arredondamento para baixo — decisão de implementação, o livro não especifica) | LB p. 157–158 | `documents.mjs` (`_ignorarDureza`) |
| Teto de penalidades | Penalidades de fontes diferentes somam até −3 por teste; −2 com Instinto de Batalha Nv 2 | LB p. 252, 244 | `config.mjs` (`limitarPenalidade`); `documents.mjs` (`_prepararAtaque`, `nivelInstintoBatalha`) |
| Hiraishin — Desaparecer | Defensor com Deus do Trovão (Fuuinjutsu 8, Int 14): junto com Esquiva/Antecipar, 2 de chakra; ataque bem-sucedido (não-crítico) re-rola e vale o pior; Antecipar com falha crítica anula; anula o −2 de Fintado; defesa bem-sucedida permite deslocar a um selo com a ação parcial/movimento | LB p. 244–246 | `documents.mjs` (`temHiraishin`, `_executarFluxoDefesa`, `_resolverConfronto`, `_postarResultadoFluxo`) |
| Técnica Eficiente | Ao acertar com uma técnica, gastar a ação de movimento e re-rolar os 2d8 do grau, mantendo o melhor; pré-requisito Espírito ou Inteligência 10 | LB p. 74 | `documents.mjs` (`temTecnicaEficiente`, `rerolarGrauChat`); `main.mjs` (botão `[data-sns-rerolar-grau]`) |
| Flanquear no fluxo | −1 na defesa contra ataque corporal; não vale à distância | LB p. 263 | `documents.mjs` (`_executarFluxoDefesa`, `_resolverConfronto`); `combat-hud.mjs` (CD passa `flanqueando: false`) |

**Correção dobrada 1 — fundo vazio da ficha (2 prints):** causa raiz encontrada: o template começava com `<form class="shinobi-sheet...">`, mas o `DocumentSheetV2` já usa `tag: "form"` na raiz — havia um **`<form>` aninhado** (HTML inválido: o parser ignora a tag interna, então não existia elemento `.shinobi-sheet` no DOM, a cadeia de flex quebrava e o corpo não rolava internamente). Fix: raiz do template virou `<div>` (idem no item-sheet); a raiz `.shinobi-no-sho.sheet` (o próprio `<form>`) virou coluna flex com `height: 100%` e `.shinobi-sheet`/`shinobi-item-sheet` viraram `flex: 1 1 auto; min-height: 0`; auto-fit por `setPosition` na abertura e na troca de aba (altura alvo = altura atual − clientHeight + scrollHeight do corpo medido com o corpo temporariamente em `flex: 0 0 auto`, limitada a [540, 700] e à viewport − 40px, só ajusta se diferir > 2px, sem brigar com redimensionamento manual); cabeçalho fixo/corpo rolável da v2.12.0 preservado para abas longas.

**Correção dobrada 2 — Equipamentos em 5 grupos:** a divisão fina Simples/Marciais → Leves/Medianas/Longas/Pesadas/Arremesso/Disparo/Explosivo/Munição/Fogo era só para o compêndio e os dados (algumas armas precisam de aptidões). Na aba Equipamentos, só: **Armas** (todas numa lista só, sem subgrupos; armas de fogo e Ataque Desarmado aqui), **Armaduras** (armaduras e trajes, LB p. 135–136), **Consumíveis** (itens de uso limitado, ex-"Itens e Serviços"), **Utilitários** (ferramentas shinobi), **Munições** (flechas/virotes + munição de fogo, com o total). Dados e pastas do compêndio intactos; só a exibição muda. Casos para o Ricardo decidir: serviços da LB p. 140 (hospedagem, refeição) não cabem limpo em nenhum grupo — melhor encaixe adotado: Consumíveis; a Manopla é tipo "Armadura" no dado e cai em Armaduras (no livro ela é arma leve); o total "Munição: N" conta só munição de fogo.

**Correção dobrada 3 — campo HIJUTSU digitado removido:** `system.identidade.hijutsu` não era lido em lugar nenhum (só o próprio input). Saiu o campo da aba Clã/Hijutsu (label + input + datalist) e do schema do ator — valores antigos digitados são descartados intencionalmente (mesmo precedente do `recursoExtra` na v2.26.2). A validação já era por itens arrastados (`validarHijutsu()`/`tiposHijutsu()`) e não muda; o catálogo `config.hijutsus` (45) fica.

**Correção dobrada 4 — nome do ator não salva:** causa raiz: o mesmo `<form>` aninhado da correção 1 — `this.form` não encontrava o formulário e o submit não recolhia os campos. Fix: remover o `<form>` aninhado + defesa em profundidade (salvamento próprio do nome no `change`, só o nome, sem quebrar os demais campos).

**Correção dobrada 5 — retrato/token:** o hook `preCreateActor` só corrige a imagem na criação — ator existente com `img` vazio ficava quebrado. Fallback defensivo no `_prepareContext`: retrato `actor.img` ou `retrato-padrao.svg`; token `prototypeToken.texture.src` → `actor.img` → retrato padrão. Bloco da imagem com largura fixa em 80px, interruptor Retrato|Token e botão HUD DE COMBATE alinhados dentro dela.

**Correção dobrada 6 — Perito:** o checkbox "Perito +2" de cada linha de perícia não foi automatizado e não funciona — removido (checkbox + campo `perito` do schema + cálculos). `PERITO_BONUS` e a cura com Perito ficam (são da aptidão Perito, GAS p. 126 / LB p. 120). Perícias reorganizadas por atributo (o `atributo` já existia em PERICIAS): Força: Atletismo; Destreza: Escapar, Prestidigitação; Agilidade: Acrobacia, Furtividade; Percepção: Disfarces, Lidar com Animais, Procurar, Prontidão, Rastrear; Inteligência: Arte, Ciências Naturais, Concentração, Cultura, Mecanismos, Medicina, Ocultismo, Venefício. A automação da aptidão Perito (escolha da perícia na aptidão + bônus automático) é incremento futuro — TODO.

**Correção dobrada 7 — cabeçalho da ficha:** Patente ninja movida da aba Identidade para o cabeçalho (mesmo campo editável, com datalist; se vazio, `patentePorNC(nc)` como placeholder, só exibição). Clã continua editável; ao lado, o Hijutsu SOMENTE LEITURA, derivado dos itens arrastados (`tiposHijutsu()`), "—" quando não houver. PP por NC SOMENTE LEITURA, taxa do mundo (2 por padrão, LB p. 31; opcional 3 ou 4, GAS p. 88–89) — não confundir com os totais de PP das abas Poderes/Aptidões.

**Módulo do compêndio v1.0.2 (correção dobrada 8, dados):** causa raiz encontrada: as pastas EXISTIAM nos `.db` com o formato certo (`type: "Item"` = tipo contido, conforme o schema `Folder`), mas os packs eram distribuídos só como NeDB (`.db`) — e **o NeDB não suporta pastas** (código do CLI oficial `@foundryvtt/foundryvtt-cli` 3.0.5, `compileNedb`: "If the key starts with !folders, we should skip packing it as NeDB doesn't support folders"). Na migração NeDB→LevelDB cada linha de pasta virava um item e a lista ficava plana. Correção: os 25 packs passam a ser distribuídos em **LevelDB** (`compendium/packs/<nome>/`, compilados com o CLI oficial e verificados chave a chave contra o `.db`); os `.db` ficam como fonte legível/testável. **Quem já instalou o módulo precisa REINSTALÁ-LO pelo manifesto** — só trocar arquivos não basta, pois o Foundry usa o LevelDB já migrado no mundo. 321 entradas (nenhuma mudou de `_id`, nome, tipo ou pack) + **83 linhas de pasta** (antes 23): aptidões 5 (renomeadas para "Aptidões de Combate", "Aptidões Gerais", "Aptidões de Técnicas", "Aptidões de Manobra", "Aptidões Shinobi"), armas 16, armas-fogo 2, hijutsus 49 (Livro → "Hijutsus" → [hijutsu], item dentro), kuchiyose 8, Kugutsu 3. 14 packs sem pastas (poderes, jutsus, equipamentos, ferramentas, saika-ikki). Auditoria dos 25 packs: zero `folder` pendurado, zero pasta órfã. O que NÃO coube nas pastas de hijutsu/clã (para o Ricardo decidir): efeitos de hijutsu/clã (303, vivem em código — criar entradas seria inventar conteúdo); estágios do Sharingan (não existem como entradas — são ativações/modos em código); Desenhos Vivos e Dokis (sem vínculo de exclusiva no catálogo, ficaram em "Geral"); Saika Ikki (7 aptidões, sem item de hijutsu/clã correspondente); poderes comuns (84 itens, sem vínculo hijutsu/clã nos dados). Nenhuma entrada foi movida entre packs (mudaria o UUID). Geradores vivem só no workspace (não no repo); novo `compilar-packs-leveldb.mjs` (`npm run compilar-packs`). `.gitattributes` novo: `compendium/packs/** binary`. `armas.db`/`armas-fogo.db` já tinham as 16/2 pastas — o diagnóstico de "desatualizado" estava defasado. 9 textos de `system.efeitos` de hijutsus e 3 biografias de Kuchiyose atualizados para o catálogo atual ao regenerar.

**Compatibilidade com o módulo:** o sistema passa a declarar o módulo do compêndio como verificado na **1.0.2** (`relationships.requires`, `verified` 1.0.2, `minimum` continua 1.0.0).

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.29.0 pelo manifesto e **reinstale o módulo do compêndio v1.0.2** pelo manifesto (as pastas só aparecem com a reinstalação); abra o compêndio "Aptidões de Combate" e confira as 5 pastas com os nomes novos, e o pack do Livro Básico com "Hijutsus" → Dokujutsu. 2. Selecione o token do Sasuke (HUD abre) e marque um inimigo com T; ataque CC: confira que o chat posta o prompt de defesa ANTES de qualquer rolagem, com Esquiva/Bloqueio/Antecipar (Defender com Técnica só aparece contra poder); escolha Esquiva e confira que o ataque só resolve depois, com Dif 9 + ESQ. 3. Repita com Bloqueio desarmado (opção desativada com o motivo) e com um ataque crítico 15–16 (sem defesa, dano máximo grau 4, sangrando). 4. Com um defensor com Deus do Trovão e chakra, marque Desaparecer no prompt: confira que o ataque bem-sucedido re-rola e vale o pior, e que 2 de chakra foram gastos; depois, com um atacante com Técnica Eficiente acertando com técnica, use o botão de re-rolagem de grau no resultado e confira que o grau mantido é o melhor. 5. Abra a ficha: confira que a janela não tem mais o vazio bege no fim (troque de aba e confira que a altura acompanha o conteúdo), que Equipamentos tem só os 5 grupos, que a aba Clã/Hijutsu não tem mais o campo digitado, que o nome digitado salva, que o retrato mostra o padrão quando vazio, que as perícias estão por atributo sem o checkbox Perito, e que o cabeçalho tem patente, hijutsu lido e PP/NC. Console (F12) sem erros.

**Arquivos alterados/criados:** `system.json` (2.29.0, `download` por tag, módulo com `verified` 1.0.2); `module/config.mjs` (`limitarPenalidade`, `danoComDureza`, `resolverTesteOposto`); `module/documents.mjs` (extração de `rollAtaque` em `_prepararAtaque`/`_consumirModosAtaque`/`_calcularDanoAtaque`/`_rolarCamuflagem`, fluxo `iniciarFluxoAtaqueDefesa`/`_executarFluxoDefesa`/`_resolverConfronto`/`_resolverAtaqueSemDefesa`/`_postarResultadoFluxo`, `validarDefesa`, `temHiraishin`, `temTecnicaEficiente`, `nivelInstintoBatalha`, `durezaCorpoEfetiva`, `resolverDefesaChat`, `rerolarGrauChat`); `module/hud/combat-hud.mjs` (CC/CD com alvo T entram no fluxo); `module/main.mjs` (hook `renderChatMessage` para os botões do chat); `module/sheets/actor-sheet.mjs` (auto-fit, `gruposPericias`, `armas`/`municoes`, `retratoImg`/`tokenImg`, `patentePlaceholder`, `hijutsuCabecalho`, `ppPorNC`, sem `perito`); `module/data/actor.mjs` (sem `hijutsu` no schema, sem `perito` nas perícias); `templates/actor-sheet.hbs` (raiz `<div>`, Equipamentos em 5 grupos, sem HIJUTSU digitado, sem checkbox Perito, perícias por atributo, patente no cabeçalho, hijutsu lido, PP/NC); `templates/item-sheet.hbs` (raiz `<div>`); `styles/sistema.css` (flex da raiz, `.campo-leitura`/`.campo-valor`, `.imagens-ator` 80px, botões do chat); `lang/pt-BR.json` e `lang/en.json` (chaves novas: Armaduras, Consumiveis, Utilitarios, Municoes, SemMunicoes; removidas sem uso: ArmasFogo, ArmasLeves/Medianas/Longas/Pesadas/Arremesso/Disparo/Explosivo/Municao, ArmadurasTrajes, ItensServicos, FerramentasUtilitarias, Perito); `compendium/module.json` (1.0.2); `compendium/README.md` (changelog v1.0.2); `compendium/packs/*.db` (9 regenerados); `compendium/packs/<nome>/` (25 pastas LevelDB novas); `.gitattributes` (novo, `compendium/packs/** binary`); `README.md` (este changelog); `TABELA-REGRAS.md` (regras novas); `DECISOES-AUTOMACAO.md` (novos itens); `test-v2290.mjs` (novo, em `~/workspace/shinobi-no-sho/`); `test-v2290-pastas.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **1071 pass, 0 fail**).

**Teste da v2.28.0 re-rodado:** 151/162 — 11 falhas esperadas: versão 2.29.0 e download (por desenho); `module.json` 1.0.2 com os packs em LevelDB (correção separada do módulo, fora do commit do sistema); TABELA-REGRAS.md, CSS, langs, `main.mjs` e `documents.mjs` mudaram na v2.29.0 (por desenho — fluxo, correções dobradas e pastas).

**TODOs novos da v2.29.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção ao prompt de defesa no chat, ao Desaparecer e à reinstalação do módulo; (2) `usar()` (ataques de técnica/poder) ainda fora do fluxo — entrar numa próxima versão (Defender com Técnica só aparece contra poder, e os ataques CC/CD do HUD não têm poder); (3) Investida continua direta; (4) gate de permissão nos botões do chat (hoje quem clica é o defensor ou o mestre); (5) automação da aptidão Perito (escolha da perícia na aptidão + bônus automático) — incremento futuro, fila "automação de mais Aptidões"; (6) teto −3 em `rollDefesa` é aproximação por decomposição (limitação documentada: Reflexos mascarando Resiliência em 1 ponto numa combinação específica); (7) branch Sharingan de `precisaoDefesaEsquiva` não inclui o bônus base da postura (o livro diz que todas as regras de esquiva se aplicam) — verificar, não mudar aqui; (8) dano fixo passado como `danoBase` em `usar()` (pré-existente); (9) serviços da LB p. 140 sem grupo limpo — Consumíveis por enquanto, Ricardo decide; (10) Manopla classificada como Armadura no dado; (11) total "Munição: N" conta só munição de fogo; (12) Desenhos Vivos/Dokis/Saika Ikki/poderes comuns sem pasta de hijutsu/clã — ver "Módulo v1.0.2" acima; (13) `gerar-efeitos-hijutsu.mjs` × `module/efeitos-hijutsu.mjs`: o gerador reescreve 18 campos `acao` — o arquivo commitado parece ter correções manuais; não mexer sem decisão; (14) os TODOs das versões anteriores continuam valendo. **Próximo incremento: defender aliado — Barreira, Repelir, Ajudar Aliado (v2.30.0 sugerida).**

## CHANGELOG — v2.28.0 (refino de design e layout do HUD de combate)

**Contexto:** pedido confirmado do usuário em 2026-12-11 (ele escolheu "Refinar o design do HUD" entre as opções de próximo passo). Só apresentação: **nenhuma mecânica, regra ou comportamento muda** — nenhum handler, dado, cálculo, custo, Dif ou `data-action` muda ou nasce (só o botão "Fechar HUD" muda de lugar, com o mesmo `data-action="fechar"`). A proposta completa está em `~/workspace/shinobi-no-sho/proposta-hud-design-v2280.md`.

**O que mudou — Grupo 1, identidade da ficha no HUD (só CSS):** token `--hud-laranja: #e69138` criado e aplicado como filete à esquerda do `h2` e sob a faixa `.hud-nome` (mesmo uso da ficha, `--ficha-laranja` — nunca como cor de texto); `h2` do HUD em `1.2rem` / `letter-spacing: 0.08em` / `margin: 16px 0 8px` (meio-termo entre o compacto anterior e os `20px 0 10px` da ficha); `h3` em `1rem` / `margin: 14px 0 6px`; regra global `h4` do HUD com caixa alta (`0.9rem`, `margin: 10px 0 4px`, igual à ficha) e remoção da regra específica `.hud-manobras h4` (os títulos das manobras eram os únicos do sistema fora de caixa alta); botões dentro de linha de item em 28px / `0.85rem`, igual à ficha (novo seletor `.combat-hud .window-content .item-list .item button`, escopado ao `.window-content`); `.condicao-dirigida button` com `min-height: 28px` (era o único controle abaixo dos 28px); a media query `@media (max-width: 420px)` da grade de condições virou container query (`container-type: inline-size` no `.combat-hud`, 3→2 colunas abaixo de ~360px de largura DA JANELA — o mesmo problema que a ficha resolveu na v2.26.2); comentários obsoletos do `.recurso-extra` corrigidos (citavam a aba Configurações, removida na v2.26.2 — a cor agora vem da fonte do recurso). Mantido como estava (adaptação documentada de compacidade): barras finas de 16px, `section` com 8px de padding.

**O que mudou — Grupo 2, hierarquia e ordem (templates + ordem do `PARTS`):** nova ordem das partes — recursos, turno, ações, ataques, condições, poderes, modos, manobras, aptidões, armas de fogo, ferramentas, kuchiyose, kugutsu, bijuu, jinchuuriki, samurai, névoa (o nome do ator é o primeiro título da janela; condições sobem para logo após ataques; névoa por último, só o mestre); `turno.hbs` vira faixa compacta de status sem `h2` (turno/rodada + combatente atual; iniciativa + Rolar) e "É o seu turno!" ganha o padrão preto-com-texto-branco dos demais estados; o botão "Fechar HUD" sai do topo (`turno.hbs`) e vai para o fim de `condicoes.hbs` (última parte); padrão de linha unificado em 2 `<li>` (nome + ajuda) em `ferramentas.hbs` e `armas-fogo.hbs` — os botões passam para o `<li class="item">` do nome e quebram para baixo dentro da mesma caixa (`flex-wrap`); botão Ativar/Desativar de `modos.hbs` na linha do nome (o Jinchuuriki continua sem botão — o modo é ativado na parte dele); `samurai.hbs` troca os `<p>` soltos por caixas `.item`; `kugutsu.hbs` dá classe `.item-list` à `<ul>` aninhada de dispositivos (largura total dentro da caixa, sem marcador/recuo); `kuchiyose.hbs`: a Divisão Animal ganha `h2` próprio ("Divisão Animal") em vez de repetir "Kuchiyose"; `poderes.hbs`: os `h3` "Combo de Elementos" e "Bônus de Senjutsu" saem de dentro do `.item`; cabeçalhos densos de `jinchuuriki.hbs`, `kuchiyose.hbs` e `armas-fogo.hbs` viram linha de resumo compacta (padrão `.hud-tamanho`), sem tirar informação; `recursos.hbs`: valor Atual/Máx e botões Gastar/Recuperar na mesma linha (`flex`), 2 linhas por recurso extra em vez de 3. Os atributos `data-*` e as classes de seção (`.hud-jutsus`, `.hud-manobras`, `.hud-samurai`) foram preservados — os handlers leem por `querySelector`, não por posição.

**O que mudou — Grupo 3, notas curtas (texto, pt-BR + en juntos):** as 5 notas do HUD encurtadas para 1–2 linhas, mantendo o sentido e o detalhe completo no livro/catálogo — `Hud.CondicoesNota`, `Hud.ManobrasNota`, `Hud.AvaliarNota`, `Hud.ArmasFogoNota` e `Hud.FerramentasNota`. Nenhuma chave criada ou removida; os dois idiomas continuam com conjuntos idênticos.

**Compatibilidade com o módulo:** o sistema passa a declarar o módulo do compêndio como verificado na **1.0.1** (`relationships.requires`, `verified` 1.0.1, `minimum` continua 1.0.0) — a 1.0.1 corrige o `module.json` (os 25 packs passam a declarar `system`, exigido pelo Foundry v14 para packs de Actor/Item em módulos). O `module.json` em si é corrigido separadamente, fora deste commit.

**O que NÃO entrou (fica para depois):** colapso (`<details>`) das seções longas (manobras, poderes) — muda navegação e o estado aberto/fechado precisa de decisão; desduplicar Fintar (3 blocos em `manobras.hbs` — exigiria mudar handler); esconder botões desabilitados (contraria decisão documentada de acessibilidade); ícones nas seções do HUD; abas ou outro formato de janela; modo escuro. Nenhuma mecânica: o fluxo ataque-vs-defesa + re-rolagem de grau + Hiraishin fica para a próxima versão.

**Como testar no Foundry (5 passos, com o Sasuke de exemplo, NC 4):** 1. Instale a v2.28.0 pelo manifesto; selecione o token do Sasuke — o HUD abre perto do token; confira que o **nome do ator é o primeiro título** da janela, a faixa de turno vem logo abaixo (compacta, sem barra preta) e "É o seu turno!" aparece no padrão preto/branco. 2. Role a janela até o fim: confira a ordem — recursos, turno, ações, ataques, **condições**, poderes, modos, manobras, aptidões, armas de fogo, ferramentas e o botão "Fechar HUD" **no fim**; confira que os `h2` têm o filete laranja à esquerda e o mesmo tamanho dos da ficha. 3. Abra um ator com arma de fogo, ferramenta, modo (ex.: Sharingan) e marionete: confira que cada entrada tem 2 linhas (nome+botões, ajuda), que o botão Ativar/Desativar do modo está na linha do nome, que os botões de samurai estão em caixas `.item` e que os dispositivos da marionete aparecem sem marcador nem recuo estranho. 4. Estreite a janela do HUD (arrastar a borda) até ~320 px: confira que a grade de condições vira 2 colunas e que nada corta; volte a 380 px e confira que volta a 3 colunas. Redimensione a janela do navegador: a grade **não** pode mudar com o viewport (só com a largura da janela do HUD). 5. Use cada controle movido uma vez (Rolar um poder, Ativar/Desativar um modo, Disparar, Usar ferramenta, marcar/desmarcar uma condição, Fechar pelo botão do fim e reabrir selecionando o token): tudo funciona como antes; console (F12) sem erros; nenhum rótulo em inglês ou chave crua. Abra a ficha do mesmo ator e confira que **nada nela mudou** (títulos, botões, abas).

**Arquivos alterados/criados:** `system.json` (2.28.0, `download` por tag, `relationships.requires` do módulo com `verified` 1.0.1); `module/hud/combat-hud.mjs` (só a ordem do `PARTS`); `styles/sistema.css` (seção do HUD + comentário do `.recurso-extra` da ficha); `templates/hud/turno.hbs`, `recursos.hbs`, `condicoes.hbs`, `ferramentas.hbs`, `armas-fogo.hbs`, `modos.hbs`, `samurai.hbs`, `kugutsu.hbs`, `kuchiyose.hbs`, `poderes.hbs`, `jinchuuriki.hbs`; `lang/pt-BR.json` e `lang/en.json` (só o texto das 5 notas); `README.md` (este changelog); `DECISOES-AUTOMACAO.md` (novos itens); `test-v2280.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **162 pass, 0 fail**).

**Teste da v2.27.0 re-rodado:** 214/220 — 6 falhas esperadas: versão 2.28.0 e download (por desenho); `module.json` 1.0.1 com o campo `system` nos packs (correção separada do módulo, fora deste commit).

**TODOs novos da v2.28.0:** (1) verificação ao vivo: o teste de 5 passos acima, com atenção à container query (a janela tem que continuar abrindo perto do token e redimensionando normalmente) e à ficha intacta; (2) os TODOs das versões anteriores continuam valendo. **Próximo incremento: fluxo ataque-vs-defesa + re-rolagem de grau + Hiraishin (v2.29.0 sugerida); depois defender aliado (v2.30.0 sugerida).**

## CHANGELOG — v2.27.0 (compêndio em módulo Foundry próprio)

**Contexto:** pedido confirmado do usuário em 2026-12-11 ("para agilizar alguns processos, podemos fazer o compendion ser um modulo ai fica mais facil de atualiza-lo" — o "não" era erro de digitação, confirmado por ele). Um repositório, dois pacotes: o sistema continua no GitHub de sempre e o módulo do compêndio vive dentro dele.

**O que mudou:** os 25 compêndios (321 entradas + 23 linhas de pasta) e os 285 ícones saíram do sistema e foram para o módulo "Shinobi no Sho — Compêndio" (v1.0.0, id `shinobi-no-sho-compendium`). Nenhuma entrada mudou de `_id`, nome, tipo ou conteúdo — só o lugar onde vive e o prefixo do caminho do ícone (`systems/shinobi-no-sho/assets/icones/` → `modules/shinobi-no-sho-compendium/assets/icones/`). No sistema ficaram: todo o código, os 8 ícones de aba, os 2 emblemas de clã e o `retrato-padrao.svg` (os 26 atores do compêndio continuam apontando para ele — referência entre pacotes, válida no Foundry). O zip do sistema caiu de 7,85 MB para 0,88 MB; o zip do módulo tem 7,00 MB.

**Layout (decisão):** a pasta do módulo é `sistema/compendium/` — dentro do repositório git, porque a raiz do git é `sistema/` (= raiz do repositório GitHub) e uma pasta irmã ficaria fora do repositório. O zip do sistema exclui `compendium/`; o zip do módulo é feito a partir de `compendium/`.

**Manifestos (decisão — ler antes de publicar qualquer release):** o `manifest` dos dois pacotes continua apontando para `/releases/latest/download/<arquivo>` (`system.json` e `module.json`) — é o `/latest/` que faz a atualização funcionar no Foundry, porque o manifesto guardado na instalação é consultado a cada verificação; um manifesto com URL de tag (`/releases/download/v2.27.0/system.json`) serviria sempre a mesma versão e o pacote nunca mais atualizaria. O `/latest/` é um só ponteiro por repositório, então **toda release — do sistema OU do módulo — precisa anexar os DOIS manifestos** (`system.json` e `module.json`, nas versões atuais) mais o seu zip: se uma release do módulo virasse Latest sem o `system.json` anexado, o manifesto do sistema daria 404 e quem instalou pela URL antiga pararia de atualizar. Os `download` são por tag e imutáveis: sistema `releases/download/v2.27.0/shinobi-no-sho-v2.27.0.zip`, módulo `releases/download/compendium-v1.0.0/shinobi-no-sho-compendium-v1.0.0.zip`. Tags: sistema `vX.Y.Z`, módulo `compendium-vX.Y.Z`. Quem instalou pela URL antiga (`/latest/download/system.json`) continua atualizando normalmente: ao publicar a v2.27.0 como Latest, o Foundry oferece a atualização e, pela dependência declarada, pede para instalar o módulo junto.

**Dependência:** `system.json > relationships.requires` declara o módulo como obrigatório (id, type `module`, manifest `/latest/download/module.json`, compatibilidade mínima/verificada 1.0.0). O módulo NÃO declara o sistema como obrigatório (evitar dependência circular sistema↔módulo; o `module.json` e o README do módulo dizem em texto que ele requer o sistema v2.27.0+ — sem o sistema, os tipos de documento dos compêndios não existem).

**Sem o módulo:** o sistema avisa e degrada sem quebrar — no `ready`, aviso (permanente) só ao mestre para instalar o módulo; na ficha, banner com o mesmo aviso para todo mundo (`context.compendioAusente` + chave `SHINOBI.CompendioAusente`, idêntica em pt-BR/en); o resto funciona, só o arrastar do compêndio não existe. Helper `compendioDisponivel()` em `module/config.mjs` (testável sem Foundry) e na API pública (`game.system.shinobi.compendioDisponivel`). Nenhum código do sistema lia packs por ID (auditoria: zero ocorrências de `game.packs`/IDs de pack no `module/`) — o arrastar é do núcleo do Foundry, então nada quebrou na separação.

**Geradores:** os 12 `gerar-*.mjs` agora escrevem em `sistema/compendium/packs/` e usam o prefixo de ícone do módulo; `integrar-icones.py` aponta para o módulo (emblemas continuam no sistema) e teve 2 falsos positivos pré-existentes corrigidos (linhas de pasta sem `img` e itens de poder com o ícone genérico do núcleo `icons/svg/aura.svg` eram reportados como erro desde a v2.26.2). `gerar-efeitos-hijutsu.mjs` não mexe em packs e não mudou. Regenerar `jutsus.db` e `poderes-*.db` produz byte idêntico ao movido (verificado por diff).

**Como testar no Foundry (5 passos):** 1. Instale o sistema v2.27.0 pelo manifesto e o módulo v1.0.0 quando o Foundry pedir (dependência); confira que os 25 compêndios aparecem na barra de Compendium, nas mesmas pastas de antes. 2. Arraste um poder (ex.: Katon), uma aptidão e uma arma do compêndio para a ficha — entram com os mesmos dados e ícones de antes; a linha de PP não muda. 3. Desative o módulo no mundo e reabra: o mestre vê o aviso ao abrir o mundo e a ficha mostra o banner; o resto da ficha funciona. Reative — os compêndios voltam. 4. Atualize só o módulo (quando houver release `compendium-vX.Y.Z`): o sistema não precisa reinstalar. 5. Console (F12): nenhum erro ao abrir a ficha nem o HUD, com ou sem o módulo.

**Arquivos alterados/criados:** `system.json` (2.27.0, sem `packs`/`packFolders`, com `relationships.requires`, `download` por tag); `compendium/module.json` (novo, 1.0.0, 25 packs + `packFolders` vindos do sistema); `compendium/packs/*.db` (25 arquivos movidos de `packs/`, só o prefixo do `img`); `compendium/assets/icones/` (285 PNGs movidos de `assets/icones/`); `compendium/packs/README.md` (atualizado para o módulo); `compendium/README.md` (novo); `module/config.mjs` (`COMPENDIUM_ID`, `COMPENDIUM_MANIFEST_URL`, `COMPENDIUM_MIN_VERSION`, `compendioDisponivel()`; comentários `packs/` atualizados); `module/main.mjs` (aviso ao mestre no `ready`; `compendioDisponivel` na API pública); `module/sheets/actor-sheet.mjs` (`context.compendioAusente`); `templates/actor-sheet.hbs` (banner); `lang/pt-BR.json` e `lang/en.json` (chave `CompendioAusente`, conteúdo idêntico); 12 `gerar-*.mjs` (saída e prefixo de ícone); `integrar-icones.py` (caminhos do módulo + 2 falsos positivos corrigidos); `patch-geradores-icones.py` (registro do prefixo); `README.md` (este changelog); `TABELA-REGRAS.md` (seção v2.27.0); `DECISOES-AUTOMACAO.md` (novos itens); `test-v2270.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **220 pass, 0 fail**).

**Teste da v2.26.2 re-rodado:** 2 falhas esperadas (versão 2.26.2 e download — por desenho) e interrupção ao ler `sistema/packs/poderes-ninpou.db` — o caminho antigo não existe mais. O teste da v2.26.2 é da versão antiga e está substituído pelo `test-v2270.mjs`.

**TODOs novos da v2.27.0:** (1) verificação ao vivo: instalar sistema + módulo pelo manifesto num mundo novo, confirmar que o Foundry pede o módulo na instalação e que os 25 compêndios aparecem nas pastas; testar o fluxo com o módulo desativado; (2) na release, anexar os DOIS manifestos + o zip (ver "Manifestos" acima) — vale para releases do sistema e do módulo; (3) `gerar-kuchiyose.mjs`/`gerar-kugutsu.mjs` escrevem `img: icons/svg/aura.svg`, mas os .db trazem `retrato-padrao.svg` (divergência pré-existente: regenerar esses dois packs voltaria o ícone genérico — alinhar o gerador ou os .db numa próxima); (4) os TODOs das versões anteriores continuam valendo. **Próximo incremento: refino de design e layout do HUD de combate (v2.28.0); depois fluxo ataque-vs-defesa + re-rolagem de grau + Hiraishin (v2.29.0); depois defender aliado (v2.30.0).**

## CHANGELOG — v2.26.2 (correção e reorganização: clã, Config, NC, Poderes, hijutsu, Aptidões, Armas, cabeçalho, HUD na seleção, item e botões da janela)

**Contexto:** pedidos diretos do usuário em 2026-12-11, todos na mesma versão ainda não publicada (escopos 0–15 e 17; não existe escopo 16). Correção de interface e organização, com duas correções de regra (PP por nível de poder, LB p. 84; dois modelos de poder, LB p. 85) e uma auditoria completa dos efeitos de hijutsu/clã. Nenhum pack teve entrada removida; 10 itens de poder foram criados nos packs de poderes comuns (321 entradas no total, antes 311).

**Escopo 0 — sem pré-requisito de clã para aptidões (o mestre administra).** Auditoria completa: **não existia nenhuma trava de pré-requisito de clã** — `checarPreRequisito()` (`module/config.mjs`) não tem tipo "cla" (tipos: atributo, pericia, habilidade, aptidao, aptidaoCategoria, iniciativa, ou, manual; default ok:true) e `_contextoPreRequisitos()` nem passa o clã; o catálogo de Aptidões de Combate tem 0 pré-requisitos de clã; o drop de talento só checa `preRequisitos` (sem tipo clã); `efeitosDoItemHijutsu`/`efeitosDeCla` não filtram por clã; `claAssociado` é só dado (nunca lido em código); os `preRequisitos` do catálogo de hijutsus são strings descritivas sem clã e não são executados; o HUD não tem nenhuma checagem de clã; `validarSamurai` é por hijutsu (Samurai), não por clã; o campo `exclusiva` nas espécies de Kuchiyose (Cães/Hatake, Macacos/Sarutobi, Tubarões/Hoshigaki, Baku/Shimura, Aranhas/Gorudogumo, animais/Rinnegan) nunca é lido por validação/drop (a lista de espécies vai inteira para a ficha); o "Exclusivo do clã" nos Kuchiyose é só texto. **Mantido:** a ativação por clã (`ativacaoPresente` com `em === "cla"`; `recursosEspeciaisAutomaticos`; exibição `claEfeitos` na aba Clã/Hijutsu; `temControleDeCaloria` Akimichi), o aviso de conflito clã/hijutsu em `validarHijutsu()` + drop + checklist `validarCriacao` (LB p. 29) e a consequência `temCla` em `validarKuchiyose` (invocações viram capangas com clã ou outro hijutsu, LB p. 224 — consequência mecânica, não pré-requisito). Nenhuma mudança de código neste escopo, salvo o necessário — o trabalho foi documentar + testar: um ator sem clã pega/usa aptidão de clã sem aviso de pré-requisito; a ativação continua só para o clã certo.

**Escopo 1 — aba Configurações e recurso extra genérico removidos.** A ficha passa de 9 para 8 abas (shinobi comum de 7 para 6). Saiu o botão da aba, a seção inteira e a entrada em `SHEET_TABS`. Destino do conteúdo: o input manual `AlcanceArmaCC` foi removido (o alcance CC continua derivado de arma/tamanho, v2.26.0; o campo de dados e a cópia derivada saíram de `module/data/actor.mjs` — nenhum outro código os lia); `CorRecursoExtra` sumiu junto com o genérico; a **Recuperação Acelerada mudou para a aba Identidade** (mesmos botões/handler); a lista de Ativações Automáticas saiu (só informativa; o ativo/inativo já aparece nas abas Aptidões e Clã/Hijutsu); os avisos de `validacaoConfiguracoes` não eram idênticos aos do checklist da Identidade — a checagem Yin/Yang (`gastos > total`, GAS p. 90–96) entrou em `validarCriacao()` (a de banidas já estava lá via `validarAptidoes()`). O `recursoExtra` (nome/valor/máx/cor) saiu por completo: campo de dados, barra no cabeçalho da ficha, inputs da Identidade, linha no HUD + `pctRecursoExtra`, tratamento gastar/recuperar para o id "recursoExtra" e a constante `COR_RECURSO_EXTRA_PADRAO`. **Um recurso extra genérico existente em atores antigos é descartado — intencional, por decisão do usuário.** **Mantidos** os recursos especiais previstos nos livros (ps, pk, senjutsu, kujaku, jiongu) e as linhas deles no HUD; `RECURSOS_EXTRAS_CONFIG` não tinha entrada genérica (só o comentário do bloco, atualizado). As opções de mundo continuam funcionando — `opcaoAtiva()` lê `game.settings` com o campo da ficha como fallback legado; remover a aba não mata as opções (o mestre continua controlando por mundo). A mensagem de Recuperação Acelerada desligada agora diz "configurações de mundo".

**Escopo 2 — botão "Subir NC" removido; NC só para o mestre.** Saiu o botão e o handler `#onEvoluirNC` (+ registro) e as chaves `Criacao.Evoluir`/`EvoluirConfirmar`/`EvoluirNota`. O campo NC (`system.nivel`) é editável **somente pelo mestre**: o contexto da ficha passa `isGM` e o input fica desabilitado para não-mestre; `ShinobiActor._preUpdate` reverte qualquer mudança de NC feita por não-mestre fora da ficha (com aviso "Somente o mestre pode alterar o NC."); quando o mestre aumenta o NC digitando o número, os pontos são concedidos exatamente como o botão fazia (`pontosEvolucao` + `evoluirNC`, LB p. 31–32) e os ganhos são mostrados no chat (`_onUpdate`); diminuir o NC só aplica. Sem dupla concessão: o caminho do botão sumiu; o ganho acontece só no caminho de mudança do NC. O `#onEvoluirPorExp` ganhou guarda de mestre e o botão "Evoluir por EXP" só aparece para o mestre (é fluxo de aumento de NC). **Mantido** `evoluirPorExp` (evolução por EXP, botão separado na Identidade).

**Escopos 3 + 7 — aba Poderes reorganizada por poder; arrastar o PODER.** A aba Poderes agora agrupa por poder: cabeçalho "Katon Nv X" (nível do item de poder) + "efeitos:" com os efeitos escolhidos (nome, Nv, custo de chakra, Rolar e Remover — sem Editar por efeito; a edição é no diálogo do grupo). **Correção de regra junto (LB p. 84):** o PODER é comprado em níveis 1–10, 1 nível = 1 ponto de poder, e os efeitos são escolhidos dentro dele (nível mínimo = `nivel` do efeito no catálogo; o nível usado é o nível do efeito — LB p. 91–102). Antes o sistema somava o `nivelUsado` de CADA efeito arrastado. Agora `gastos.jutsus` é a soma dos NÍVEIS DOS PODERES (jutsus básicos = 0, como antes); efeitos custam 0 PP. Exemplo: Katon com dois efeitos Nv 3 passa de 6 PP para 3 PP. Criado um item de PODER por poder (10, um por pack poderes-*.db, `_id` determinístico `poder:<id>`, sem tocar nos 74 efeitos existentes — mesmos _ids): tipo jutsu, `poderId` + `nivel` 1–10, `efeitoId` vazio. O jogador arrasta o PODER do compêndio; o diálogo de editar o poder (nível + checkboxes dos efeitos do catálogo) é onde os efeitos são escolhidos, respeitando o nível mínimo de cada efeito e 1 escolha por nível (LB p. 92) — efeitos acima do nível aparecem desabilitados e são ignorados com aviso (sem auto-elevação do nível). Arrastar um efeito diretamente continua funcionando como atalho (adiciona ao poder correspondente, criando-o no nível mínimo do efeito se não existir). **Migração:** `ShinobiActor.migrarPoderes()` (idempotente, chamado no hook `ready` só pelo mestre) agrupa os efeitos já arrastados sob seus poderes, criando o item de poder com nível = maior `nivelUsado` do grupo; o PP gasto cai para o valor correto do livro. O HUD exclui itens de poder de `context.jutsus` e `jutsusNinpou` (senão o poder apareceria como rolável, "Katon — 1 Chakra"); os efeitos continuam rolando normalmente. `nivelPoderComum()` prefere o `nivel` do item de poder; `validarSelos()` exclui itens de poder; a ficha de item mostra `poderId` + `nivel` quando o item é um poder.

**Escopo 4 — cabeçalho da aba Aptidões + perícias.** O h2 "TALENTOS" virou "APTIDÕES" (`SHINOBI.Aptidoes`, já existia) e o estado vazio virou `SemAptidoes` ("Nenhuma aptidão ainda."); as chaves `Talentos`/`SemTalentos` foram removidas (usadas só nessas duas linhas). Perícias: a coluna do nome já era `flex: 1` dentro de colunas de grid iguais, mas sem largura fixa explícita nas colunas irmãs — endurecido: `.pericia-total { flex: 0 0 30px; }` e `.mini { flex: none; }` (também em `.habilidade-list`), de modo que a coluna do nome seja fixa por construção.

**Escopos 5 + 6 — hijutsu: sem Rolar, sem descrição, sem bloco "Efeitos (N)".** A linha do hijutsu na aba Clã/Hijutsu fica só o ativador: nome, Nv, custo, fonte, Editar e Remover. O botão Rolar saiu da ficha e do HUD (o hijutsu em si não é rolado — `ShinobiItem.usar()` para hijutsu debitava chakra e rolava teste genérico; os EFEITOS continuam usáveis como poderes na aba Poderes e no HUD). A descrição sumiu da ficha de item do tipo hijutsu (campo escondido; os dados continuam intactos nos compêndios). O bloco "Efeitos (N)" (details) e a linha de efeitos acima do nível saíram da ficha — a auditoria confirmou que a lista da ficha e a do HUD mostram os mesmos dados (`efeitosDoItemHijutsu`), então nada ficou inalcançável. **Mantidos:** Editar (nível), Remover, as caixas de recurso especial atreladas ao hijutsu, as linhas `recursosExtras` e `todo`, e a ativação por clã. Os poderes (jutsu) mantêm Rolar e descrição — só o hijutsu muda. `tipoUsoItem` continua tratando hijutsu como "poder" (usado em outras rotas; só a UI de rolamento saiu).

**Escopo 8 — cabeçalho da ficha desalinhado.** Causa: a `@media (max-width: 1023px)` media o VIEWPORT, não a ficha — a janela padrão tem 680px e em viewport < 1023px o cabeçalho empilhava sem desenho (bloco do retrato à esquerda, sem centralização; a regra `.profile-img` dentro dela era código morto). Agora a ficha é um container (`container-type: inline-size`) e o empilhamento vive numa `@container (max-width: 479px)` desenhada de propósito (retrato centralizado, campos em largura total, botões de aba menores). Em 680px fica em linha única (campos ≈ 564px → 3 colunas de ~180px na grade de identidade). Sem Chromium/puppeteer no ambiente — a verificação visual em 680px e ~400px fica para o teste ao vivo no Foundry (registrado aqui como limitação).

**Escopo 9 — HUD abre ao selecionar o token.** O hook `controlToken` em `module/main.mjs` agora chama `CombatHud.sincronizarSelecao(token, controlled)`: selecionar um token shinobi abre o HUD para ele; selecionar outro troca o ator; desselecionar fecha. Fechar manualmente com o token selecionado dispensa o HUD para aquele ator até a próxima mudança de seleção (`CombatHud.dispensadoPara`; desselecionar o token limpa o dispensado, e a abertura manual pelo botão "HUD de Combate" sempre vale e limpa o estado). Abre em qualquer seleção de token shinobi, não só em combate; só para tokens que o usuário controla. Posição: perto do token (à direita, via `token.center` + `canvas.stage.worldTransform`, dentro da viewport, HUD 380×600), com fallback para a posição padrão (100,100) quando não há canvas/token.

**Escopos 10 + 11 — ficha de item e botões da janela.** Causa da caixa branca vazia no print ("Soprador de Bolhas"): a `.profile-img` do cabeçalho da ficha de item não tinha tamanho no CSS e renderizava no tamanho intrínseco (ícones 256×256). Agora 64×64 com `object-fit: cover`, borda e fundo bege. A descrição segue o padrão da ficha (rótulo em bloco, fundo branco, borda reta de 1px, `min-height: 180px`, `resize: vertical`, cresce com a janela — form em flex column). A afirmação de que equipamentos não têm seção `.item-fields` estava errada — o template tem seção para os 4 tipos (jutsu, hijutsu, equipamento, talento). Botões da janela: as regras globais `.shinobi-no-sho.sheet button` e `.shinobi-no-sho.combat-hud button` (min 32px/28px, fundo branco, borda preta) vazavam para os botões do `.window-header` — agora escopadas a `.window-content`, com regra específica restaurando o padrão do Foundry para `.window-header .header-button` (fundo transparente, sem borda, ~24px, ícone visível). Vale para ficha de ator, ficha de item e HUD. As regras por `data-action` (evoluirNC removida, morta) não mudaram — só casam botões de conteúdo.

**Escopo 12 — armas separadas por classe e categoria.** A seção Armas da aba Equipamentos agora agrupa por classe (Simples, Marciais) e dentro de cada classe por categoria — Leves, Medianas, Longas, Pesadas, Arremesso, Disparo, Explosivo, Munição e Fogo — só grupos não vazios, com cabeçalho por grupo. As 45 armas + 6 de fogo aparecem exatamente uma vez cada. **"Não consta":** o Guia Avançado não atribui classe às armas de fogo (verificado: "Todas as aptidões que afetam armas de 'disparo' também podem beneficiar as armas de fogo" — nenhuma menção a Simples/Marciais; "Usar Pólvora: Recebe proficiência com a categoria Armas de Fogo") — elas ficam no grupo "de Fogo" sob Marciais com esta ressalva (a classe não foi inventada). As categorias Explosivo e Munição existem no livro (LB p. 137–139) mas não estavam na lista do usuário — aparecem como grupos próprios, sem serem escondidas. A seção "Armas de Fogo" separada saiu (suas linhas, com detalhe e Disparar/Recarregar, passaram para o grupo Fogo; o aviso `validacaoArmasFogo` e o "Munição: N" movem junto para antes do grupo Fogo); a munição de fogo (tipo "munição") agora tem linha própria no grupo Fogo (antes só aparecia o total). Os itens de arma no compêndio agora carregam `classe` no system (campo novo em `EquipamentoData`; armas de fogo com `classe: ""` — não consta). **Pastas do compêndio:** `packFolders` só agrupa PACKS (o pack `armas` tem as duas classes), então o agrupamento é por pastas de entrada (Folder documents dentro de `armas.db`/`armas-fogo.db` + campo `folder` das entradas) — 16 pastas em `armas.db` (Simples/Marciais + 14 de categoria) e 2 em `armas-fogo.db` (Marciais → Fogo), `_id` determinístico por hash; regenerado sem mudar _ids nem conteúdo das entradas (só `classe` + `folder`). Risco limitado: se o formato de pasta divergir, o Foundry ignora as pastas mas os itens continuam acessíveis — conferir a barra do compêndio no teste ao vivo.

**Escopo 13 — aptidões separadas por categoria do livro.** Classificação conferida no LB p. 56–83 (listas p. 58–60 e descrições p. 61–83), sem palpite — arquivo `~/workspace/shinobi-no-sho/classificacao-aptidoes-v2262.md`. Resultado das 55: **Combate 45** (32 do LB + 13 novas do GAS, seção "Aptidões de Combate", GAS p. 23–30 — a seção do GAS vale como categoria, pois o GAS prevalece em divergência), **Manobra 6** (3 do LB + 3 do GAS, seção "Aptidões de Manobra", GAS p. 31–36), **Técnicas 1** (Técnica Acelerada, LB p. 74), **Shinobi 2** (Shunjutsu, LB p. 83 + Rashoumon), **Gerais 1** (Resistência Maior, LB p. 76). **Rashoumon em Shinobi é aproximação:** o H2 p. 140–141 não atribui uma das 5 categorias; é uma técnica de Kuchiyose (nova técnica shinobi, definição de Shinobi no LB p. 57) — ponto a confirmar com o Ricardo. A aba Aptidões agrupa por categoria (Combate, Manobra, Técnicas, Shinobi, Gerais, Clã/Hijutsu, Especiais), só grupos não vazios. O grupo **Clã/Hijutsu** não corresponde a nenhuma das 55 do catálogo, exceto Desarme Agressivo (caso duplo: aptidão comum de Manobra, LB p. 70, E efeito do hijutsu Samurai — como item aparece em Manobra; como efeito, em Clã/Hijutsu); ele é alimentado pelos efeitos com `acao: "Aptidão"` dos hijutsus/clã do ator. O grupo **Especiais** são as 3 Aptidões Especiais do Tensai (Presa de Prata/Hatake LB p. 155, Vontade do Fogo/Sarutobi LB p. 174, Maximizar/Senju LB p. 175). **Correções de fonte encontradas na pesquisa e aplicadas:** Shunjutsu LB p. 85 → **LB p. 83**; Golpe Atemi LB p. 70 → **LB p. 71**; Agarrar Agressivo GAS p. 34 → **GAS p. 31**. Pastas do compêndio por categoria (5 pastas em `aptidoes-combate.db`, mesmo padrão do escopo 12); regenerado sem mudar _ids nem ícones (55 entradas, só `categoria`/`folder`/`fonte` diferentes). **Maximizar duplicado no dado** (em `EFEITOS_HIJUTSU["tensai"]` e `EFEITOS_CLA["senju"]`, mesma aptidão) — a ficha deduplica por id na montagem dos grupos.

**Escopo 14 — poderes separados em comuns e de clã/hijutsu + correção Sharingan.** A aba Poderes tem duas seções: "Poderes Comuns" (os 10 poderes do catálogo, agrupados por poder com "efeitos:") e "Poderes de Clã/Hijutsu" (os efeitos dos hijutsus do ator e do clã, agrupados por origem, cada um com Rolar e custo de chakra; marcação de efeitos acima do nível mantida). Os efeitos de clã/hijutsu continuam sem custo de PP (não são poderes comprados) e sem item próprio; só a exibição/rolagem mudou de lugar. O compêndio não precisou de nada (os packs de poderes e os de hijutsus já são separados). **Correção do usuário: o Sharingan NÃO é um poder** — os estágios Sharingan, Nidan, Sandan e Mangekyou são APTIDÕES que melhoram o uso do Sharingan (LB p. 180–181) e vão para a aba Aptidões, grupo Clã/Hijutsu. **Auditoria completa dos 303 efeitos** (`~/workspace/shinobi-no-sho/auditoria-efeitos-hijutsu-v2262.md`): o campo `acao` do dado estava certo em 288 casos; **15 efeitos mudam de lado** — 8 de ação para Aptidão (Ningendō/Rinnegan H1 p. 68, Yamata no Jutsu/Hebinomichi H2 p. 41–42, Fissão/Jinton H2 p. 72–73, Boca de Moldagem/Kibaku Nendo H2 p. 79–80, Extração Energética/Nan no Kaizou H2 p. 114–115, Souma no Kou Nv 3 H2 p. 129–130, Sawarabi no Mai/Kaguya H1 p. 17, Kongou Fuusa/Uzumaki LB p. 195), 4 de Aptidão para Poder (Tendō Levitar/Acelerar, Gedō Receptor/Obstruir, Gedō Reanimação/Transmissão, Gedō Caminhos Maiores — sub-usos/técnicas da aptidão, não comprados à parte) e 3 são **itens** e saem das duas seções (Espadas Super-Vibrantes H2 p. 70–71, Espada de Chakra Branco LB p. 156, Sanshoku no Gan'yaku LB p. 155 — equipamento/consumível); os 12 efeitos com `acao: null` foram classificados pelo livro, todos como Poder (Kami Ninpou, Anjo de Papel, Emissário Divino, Nintaijutsu, Hell Stab, Tendō Repelir/Atrair, Senninka Nv 1 e Efeitos Permitidos, Mina Explosiva, Kuchiyose: Tubarão, Hyouton). O `acao` foi corrigido no dado (`module/efeitos-hijutsu.mjs`); a separação usa `acao === "Aptidão"` → Aptidões, demais → Poderes, `acao === "Item"` → nenhuma das duas (também fora da lista de efeitos do HUD e recusado em `usarEfeitoClaHijutsu`). **Regra de aquisição do Sharingan (LB p. 180–184):** cada estágio é uma aptidão comprada separadamente, em cadeia (Sharingan: Percepção 3; Nidan: Percepção 6 + Sharingan; Sandan: Percepção 9 + Nidan; Mangekyou: Percepção 16 + Sandan + evento traumático); ativar o Sharingan custa ação parcial + 1 chakra, duração contínua por uma cena; Nidan/Sandan não têm custo próprio (ampliam o Sharingan); o Mangekyou não cobra chakra — suas técnicas custam Pontos de Visão (10 no total, não modelados no sistema). Custo em PP: o livro não fixa custo por estágio — vale a regra geral, 2 PP por aptidão adicional (LB p. 55); só o Sharingan pode ser gratuito na criação (pré-requisito alcançável por Genin NC 4). **Decisão pendente:** o sistema hoje não cobra PP pelas aptidões derivadas de clã/hijutsu (não são itens) — ver TODOs. Correções de fonte da auditoria aplicadas: Aprimorar Técnica H2 p. 126 → **H2 p. 125**; Ilusões Avançadas H2 p. 106–107 → **H2 p. 105–106**; Mil Clones LB p. 194 → **LB p. 193–194**.

**Escopo 15 — poderes de efeitos escolhidos × efeitos adquiridos por nível.** Pesquisa concluída (`~/workspace/shinobi-no-sho/pesquisa-poderes-efeitos-v2262.md`): regra geral LB p. 85 — *"Os poderes de clãs e poderes como Fuuinjutsu e Rasengan possuem técnicas que são ganhas a cada um ou dois níveis do poder. Já os poderes Ninpou, Magen e Ninjutsus Elementais não possuem jutsus prontos. Em vez disso, trazem uma lista de Efeitos… sendo que a cada nível do poder é possível escolher um novo Efeito mais poderoso."* **Efeitos escolhidos:** Ninpou, Doton, Fuuton, Katon, Raiton, Suiton, Magen (LB p. 92; elementais remetem ao Ninpou: Doton p. 103, Fuuton p. 105, Katon p. 107, Raiton p. 109, Suiton p. 111; Magen LB p. 233). **Técnicas adquiridas por nível:** Fuuinjutsu, Rasengan (LB p. 85, citação direta; técnicas com cabeçalho "NÍVEL X:") e **Iryou** (LB p. 120–121; ressalva: a p. 85 não nomeia o Iryou — classificação por inferência estrutural forte, **ponto a confirmar com o Ricardo**). Campo `modelo: "efeitos-escolhidos" | "tecnicas-ganhas"` nos 10 poderes de `PODERES_COMUNS`. Diálogo de editar o poder ramifica: escolhidos → checkboxes (acima do nível desabilitados) + nível; ganhas → só nível + lista de técnicas (✓ adquirida / · bloqueada, sem escolha). `sincronizarTecnicas()` cria as técnicas com `nivel <= nível` que faltam e remove as acima dele; **Rasengan: só a forma vigente** (maior nível desbloqueado — as 4 formas são versões sucessivas da mesma técnica, não opções); Fuuinjutsu: Selo de Armazenamento Maior é ampliação do base, não selo independente. A migração sincroniza poderes de técnicas ganhas (efeitos já arrastados acima do nível ou formas superadas de Rasengan são removidos; técnicas desbloqueadas são recriadas). O PP é o nível do poder nos dois modelos (escopo 7); só muda como os efeitos são obtidos. Nuances registradas na pesquisa (TODOs abaixo): 1 escolha por nível, sem deixar em branco (LB p. 92); evoluções NÃO são automáticas — custam uma escolha de nível (LB p. 94); listas fechadas de "Efeitos Permitidos" (Fuuton LB p. 105, Katon p. 108, Raiton p. 109); Doton e Suiton usam todos os de Ninpou; Suiton pode escolher Inflamável (Katon), Venenoso (Fuuton) e Imergir (Doton) (LB p. 112); pré-requisitos em cadeia (Afiar e Lâmina de Vento exigem Energizar; Arma Elétrica exige Lâmina de Raios; Névoa exige Lutar às Cegas ou sensor); os 5 efeitos novos do GAS (p. 48–55) não têm `disponivel` no catálogo e hoje apareceriam para poderes errados; Magen: custo de chakra é sempre o nível do efeito, nunca o nível do poder (LB p. 233); Iryou: a Cura é o próprio poder (desde o Nv 1); autocura sem penalidade a partir do Nv 4 é automática.

**Escopo 17 — tooltip de aptidão no hover.** Passar o mouse sobre o nome de uma aptidão na aba Aptidões mostra uma breve descrição do que ela faz — primeira frase do texto de efeito do catálogo (campo `efeito` de APTIDOES_COMBATE, que vem do livro — nada inventado), cortada em ~200 caracteres com "…". Usa o `data-tooltip` do próprio Foundry v14 (padrão do núcleo); o nome ganhou `tabindex="0"` para o tooltip aparecer também ao focar pelo teclado. Sem texto catalogado, sem tooltip (sem tooltip vazio). As aptidões derivadas de Clã/Hijutsu e as Especiais também têm tooltip (da `descricao` do efeito). **No HUD não foi aplicado:** a parte "aptidões" do HUD já mostra o efeito completo por extenso abaixo de cada aptidão, e a parte "modos" já mostra os benefícios por extenso acima dos botões — o tooltip seria redundante lá.

**Como testar no Foundry (5 passos):** 1. Instale a v2.26.2 pelo manifesto; abra a ficha de um shinobi (ex.: Sasuke, Genin NC 4). 2. Cabeçalho: retrato/interruptor/"HUD de Combate" alinhados com nome/Vila/Clã/NC em 680px, nada cortado; o campo NC está desabilitado (jogador) — como mestre, digite um NC maior e confira os pontos concedidos + a mensagem de ganhos no chat; não há botão "Subir NC" nem aba Configurações (8 abas). 3. Aba Poderes: "Poderes Comuns" com "Katon Nv 3" e "efeitos:" (Goukakyuu, Housenka) e "Raiton" com o Chidori; clique em Editar num poder e confira o diálogo (nível + checkboxes; num poder de técnicas ganhas, ex.: Fuuinjutsu, só o nível + lista adquirida/bloqueada); a linha de PP mostra o nível dos poderes, não a soma dos efeitos; "Poderes de Clã/Hijutsu" mostra os efeitos do hijutsu/clã com Rolar — os 4 estágios do Sharingan NÃO estão lá, e sim na aba Aptidões, grupo Clã/Hijutsu. 4. Aba Aptidões: grupos por categoria (Combate, Manobra, Técnicas, Shinobi, Gerais, Clã/Hijutsu, Especiais); passe o mouse sobre uma aptidão e confira o tooltip com a descrição breve; aba Equipamentos: armas em Simples/Marciais → Leves, Medianas, Longas, Pesadas, Arremesso, Disparo, Explosivo, Munição, Fogo. 5. Selecione o token do shinobi no mapa — o HUD abre perto dele; selecione outro token — troca o ator; desselecione — fecha; feche manualmente com o token selecionado — fica fechado até a próxima mudança de seleção. Console (F12): nenhum erro ao abrir a ficha nem o HUD.

**Arquivos alterados/criados:** `module/config.mjs` (SHEET_TABS sem "configuracoes"; `COR_RECURSO_EXTRA_PADRAO` removido; `modelo` nos 10 poderes; `categoria` nas 55 aptidões + 3 fontes corrigidas; comentário de `RECURSOS_EXTRAS_CONFIG` atualizado); `module/efeitos-hijutsu.mjs` (18 correções da auditoria: 15 mudanças de lado + 3 fontes); `module/documents.mjs` (`_preUpdate`/`_onUpdate` do NC; `validarConfiguracoes()` removido; item `yinYang` em `validarCriacao()`; `gruposPoderes()`/`poderesForaCatalogo()`; `grupoArmaDe()`; `dadosItemPoder()`/`dadosItemEfeito()`; `atualizarPoder()`; `sincronizarTecnicas()`; `migrarPoderes()`; `poderesGastosPP()`; `custoAoAdicionar()`; `nivelPoderComum()`; `nivelJutsu()`; `validarSelos()` sem itens de poder; gastar/recuperar sem o ramo "recursoExtra"; `usarEfeitoClaHijutsu()` com guardas Aptidão/Item); `module/data/actor.mjs` (`recursoExtra` e `alcanceArmaCC` removidos); `module/data/item.mjs` (`poderId` + `nivel` em `JutsuData`; `classe` em `EquipamentoData`); `module/sheets/actor-sheet.mjs` (contexto `isGM`; `gruposPoderes`/`poderesForaCatalogo`/`poderesClaHijutsu`/`aptidoesClaHijutsu`/`gruposArmas`/`gruposAptidoes`; `#onEvoluirNC` removido; guarda GM em `#onEvoluirPorExp`; `#onEditarPoder`; `#onUsarEfeitoClaHijutsu`; atalho de arrastar efeito; `descricaoBreve()`); `module/hud/combat-hud.mjs` (`show()` com posição perto do token; `sincronizarSelecao()`; `dispensadoPara`; `close()` marca dispensado; `pctRecursoExtra` e linha genérica removidos; itens de poder fora de `jutsus`/`jutsusNinpou`; efeitos "Item" fora da lista; import de `ShinobiActor`); `module/main.mjs` (hook `controlToken` chama `sincronizarSelecao`; `migrarPoderes()` no `ready`, só GM); `templates/actor-sheet.hbs` (NC desabilitado para não-mestre; botão evoluirNC removido; barra de recurso extra removida; botão da aba Config removido; seção Config removida; Recuperação Acelerada na Identidade; seção Poderes reescrita; seção Hijutsus sem Rolar/bloco de efeitos; seção Armas com `gruposArmas`; seção "Armas de Fogo" removida; Aptidões com `gruposAptidoes` + tooltip); `templates/item-sheet.hbs` (descrição escondida para hijutsu; `poderId`/`nivel` para item de poder); `templates/hud/poderes.hbs` (Rolar escondido para entradas hijutsu); `styles/sistema.css` (botões escopados a `.window-content`; regra `.window-header .header-button`; `.pericia-total`/`mini` fixos; container query do cabeçalho; `.profile-img` 64×64; `.item-descricao` flex); `lang/pt-BR.json` e `lang/en.json` (removidas `Talentos`, `SemTalentos`, `Tabs.Configuracoes`, `Config.Variaveis/AlcanceArmaCC/CorRecursoExtra/AtivacoesAutomaticas/AptidoesNaoRestritas/AptidoesRestritas`, `Criacao.Evoluir/EvoluirConfirmar/EvoluirNota`, `RecursoExtra`; adicionadas `SemAptidoes`, `Salvar`, `PoderEditarNota`, `PoderTecnicasNota`, `PoderTecnicaBloqueada`, `PoderEfeitoAcima`, `PoderesComuns`, `PoderesClaHijutsu`, `PoderEditar`, `PoderId`, `NivelPoder`, `ArmasLeves/Medianas/Longas/Pesadas/Arremesso/Disparo/Explosivo/Municao`; conteúdo idêntico nos dois arquivos); `system.json` (2.26.2); `packs/poderes-*.db` (10 itens de poder, +1 linha por pack); `packs/armas.db` (classe + 16 pastas); `packs/armas-fogo.db` (classe "" + 2 pastas); `packs/aptidoes-combate.db` (categoria + 5 pastas); `gerar-poderes-comuns.mjs`, `gerar-armas.mjs`, `gerar-armas-fogo.mjs`, `gerar-aptidoes.mjs` (emissão dos novos campos/pastas); `README.md` (este changelog); `TABELA-REGRAS.md` (seção v2.26.2); `DECISOES-AUTOMACAO.md` (novos itens); `test-v2262.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **345 pass, 0 fail**).

**TODOs novos da v2.26.2:** confirmar com o Ricardo: (1) Iryou como poder de técnicas ganhas (a LB p. 85 não o nomeia — inferência estrutural forte); (2) Rashoumon classificado como Shinobi (o H2 p. 140–141 não atribui categoria); (3) PP das aptidões derivadas de clã/hijutsu — o livro cobra 2 PP por aptidão adicional (LB p. 55) e só o Sharingan pode ser gratuito na criação; o sistema hoje não cobra PP por elas (não são itens) — decidir se passa a cobrar; (4) completar o `disponivel` dos 5 efeitos novos do GAS (p. 48–55) e aplicar as listas fechadas de "Efeitos Permitidos" (Fuuton LB p. 105, Katon p. 108, Raiton p. 109); (5) formato de registro das evoluções escolhidas (ex.: `efeitosEscolhidos: [{efeitoId, estagio}]` — evoluções custam uma escolha de nível, LB p. 94); (6) revisar a duplicidade do Magen no `config.mjs` (poder comum × poder restrito); (7) Senninka "Efeitos Permitidos" é uma lista, não um efeito rolável — na aba de Poderes deveria aparecer como a lista em si; (8) verificação ao vivo: cabeçalho em 680px e ~400px, tooltip `data-tooltip` do núcleo, pastas do compêndio (armas e aptidões) na barra do Foundry. Os TODOs das versões anteriores continuam valendo. **Próximo incremento (já confirmado): v2.27.0 — compêndio em módulo Foundry próprio (sistema declara o módulo como obrigatório + módulo v1.0.0); depois fluxo ataque-vs-defesa + re-rolagem de grau + Hiraishin, e v2.28.0 defender aliado.**

## CHANGELOG — v2.26.1 (correção: botões "Abrir compêndio" removidos da ficha)

**Contexto:** pedido direto do usuário (2026-12-10) — tirar os botões de "Abrir compêndio" da ficha. Correção de interface, sem nenhuma mudança de regra: os compêndios continuam acessíveis pela barra lateral de Compendium do Foundry, como sempre.

**O que saiu:** os 20 botões `data-action="abrirCompendio"` da ficha — Poderes (10, um por poder: Ninpou, Doton, Fuuton, Katon, Raiton, Suiton, Fuuinjutsu, Iryou Ninjutsu, Rasengan, Magen), Jutsus Básicos (1), Aptidões (2: Aptidões de Combate e Saika Ikki), Clã/Hijutsu (4, um por livro), Equipamentos (2: Armas de Fogo e Ferramentas Utilitárias) e Kugutsu (1: Dispositivos). Junto com eles saíram o handler `#onAbrirCompendio` e seu registro na lista de ações da ficha, e a chave `SHINOBI.AbrirCompendio` dos dois arquivos de idioma (não era usada em nenhum outro lugar — conferido com grep). Nenhum pack, nenhuma regra e nenhum outro botão foram tocados.

**Aviso de nível dos efeitos removido (acréscimo na mesma v2.26.1, a pedido do usuário):** o `validarHijutsu()` gerava um aviso por efeito de hijutsu com nível acima do nível do item — um Hachimon Tonkou Nv 1 virava 7 avisos repetidos e poluía a ficha. O loop que emitia esses avisos saiu de `module/documents.mjs`; o nível do efeito vs. o nível do item continua visível em cada linha de efeito (ficha/HUD, marcador `acima`) e a função `efeitosAcimaDoNivel()` continua existindo para isso. Os avisos de conflito clã/hijutsu (LB p. 29) continuam — são raros e importantes. Nenhuma regra muda.

**Checkbox próprio da ficha e do HUD (acréscimo na mesma v2.26.1, a pedido do usuário):** os checkboxes usavam o estilo nativo com `accent-color` preto — o marcado virava um quadrado preto sólido e o "✓" branco sumia em 20px. Agora o checkbox é desenhado pelo sistema (`styles/sistema.css`): fundo branco, borda preta de 1px, cantos retos e, no estado marcado, uma marca "✓" preta desenhada (clip-path) — nunca o quadrado inteiro. Vale para a ficha e para o HUD, nos mesmos 20px; o marcado-desabilitado mantém a marca visível (opacidade 1). Nenhuma regra muda.

**Como testar no Foundry (5 passos):** 1. Instale a v2.26.1 pelo manifesto; abra a ficha de um shinobi. 2. Aba Poderes: não há mais os 10 botões "Abrir compêndio" nem o de Jutsus Básicos; a lista de poderes e jutsus continua igual. 3. Abas Aptidões, Clã/Hijutsu e Equipamentos: nenhum botão "Abrir compêndio"; as listas continuam iguais. 4. Aba Kugutsu: sem o botão de Dispositivos; os dispositivos da marionete continuam lá. 5. Abra um compêndio pela barra lateral de Compendium do Foundry (ex.: Armas, 45 entradas) e arraste um item para a ficha — funciona como antes. Console (F12): nenhum erro ao abrir a ficha; nada do resto mudou.

**Aviso de nível (passo extra da mesma versão):** abra a ficha de um ator com Hachimon Tonkou Nv 1 — não aparece mais o parágrafo de avisos de nível na aba Aptidões; cada portão continua mostrando o próprio nível na linha do efeito. Para confirmar que o conflito ainda avisa, abra um ator de clã (ex.: Uchiha) com um hijutsu: o aviso "Clã e Hijutsu no mesmo personagem" continua aparecendo.

**Checkbox (passo extra da mesma versão):** marque e desmarque checkboxes na ficha — Equipada (arma), Vestida (armadura) e Perito (perícia): o marcado mostra a marca "✓" preta sobre fundo branco, nunca um quadrado preto sólido; o desmarcado continua branco com borda preta. No HUD, marque um modo (ex.: Combate Defensivo) e confira o mesmo visual.

**Arquivos alterados/criados:** `templates/actor-sheet.hbs` (20 botões removidos); `module/sheets/actor-sheet.mjs` (handler `#onAbrirCompendio` e registro removidos; comentário dos efeitos acima do nível atualizado); `lang/pt-BR.json` e `lang/en.json` (chave `AbrirCompendio` removida); `module/documents.mjs` (loop do aviso de nível removido de `validarHijutsu()`); `module/config.mjs` (comentário sobre o aviso atualizado); `styles/sistema.css` (checkbox próprio da ficha e do HUD — sem accent-color, marca "✓" desenhada no :checked); `system.json` (2.26.1); `README.md` (este changelog); `TABELA-REGRAS.md` (seção v2.26.1); `DECISOES-AUTOMACAO.md` (itens Q1, Q2 e Q3); `test-v2261.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **187 pass, 0 fail**).

**TODOs novos da v2.26.1:** nenhum — os TODOs da v2.26.0 continuam valendo.

**Próximo incremento sugerido:** v2.27.0 — fluxo ataque-vs-defesa (incl. Defender com Técnica) + re-rolagem de grau + Hiraishin + teto global −3 (LB p. 251); depois v2.28.0 defender aliado (Barreira, Repelir etc.).

## CHANGELOG — v2.26.0 (funcionalidades extras de cada item + emblemas dos clãs + ícones dos 45 hijutsus revisados)

**Contexto:** direção do usuário (2026-12-10) — "Automatize as funcionalidades 3xtras de cada item", mais dois acréscimos do mesmo dia: "a foto das aptidões de cada clã passa a ser o emblema do clã" e "usar algo muito específico e memorável do respectivo hijutsu como ícone de cada hijutsu". Auditoria primeiro, implementação depois: cada item dos compêndios foi conferido nos 4 livros; o que tinha mecânica clara e verificável entrou; o resto virou TODO explícito (ver fim desta seção).

**1. Tabela de Armas completa (LB p. 137–139).** Faltavam as 10 armas da p. 139 + 2 munições: Foice, Leque Gigante, Espada de Duas Lâminas (D), Espada Grande, Machado Grande, Fuuma Shuriken Gigante, Fuuma Shuriken Lâmina Reta, Fuuma Shuriken Kage Fushä, Arco Composto/Longo e Besta Pesada (todas Marciais — a p. 139 continua a seção ARMAS MARCIAIS da p. 138), mais Flechas para arcos e Virotes para bestas (Simples, 1 Ryo cada, 20 itens/1 comp.). A tabela passa de 33 para **45 entradas**. Correção de transcrição pré-existente: **Espada Longa, preço 20 → 15 Ryos** (LB p. 138). O gerador `gerar-armas.mjs` também foi corrigido: a descrição dizia "LB p. 137–138" (agora 137–139) e o texto de compartimentos era sempre "itens/1 comp." (agora usa o valor da tabela — ex.: Foice "1 item/2 comp.").

**2. Crítico da arma + Crítico Aprimorado.** O ataque passa a usar a margem de crítico da arma: Cimitarra, Florete e Fuuma Shuriken Kage Fushä têm 14–15–16 (LB p. 129, 132); as demais, 15–16; "—" (ex.: munição, Kousen) não tem margem. O **Crítico Aprimorado** (GAS p. 23–30, revisão) dá −1 na margem **só para arma/combate com Especialista** — a aptidão diz "que tenha Especialista" e "não acumula com outro bônus do mesmo tipo" — e o Fuuma Shuriken Kage Fushä **não** recebe o benefício (LB p. 132). A Especialização de Crítico (efeitos por tipo de dano, GAS p. 96) não é redutor de margem e não muda — já existia desde a v2.1.9.

**3. Pré-requisitos de atributo como avisos (LB p. 128–134).** Ao atacar com uma arma, o sistema verifica o pré-requisito e avisa (nunca bloqueia): Leve For/Des 8, Mediana 10, Longa 10, Pesada For 12, Disparo Des 8 (simples) / 10 (marcial); específicos: Aian Nakkuru For/Des 10, Fuuma Gigante For/Des 12, Lâmina Reta For/Des 10 + Ponto Cego, Kage Fushä For/Des 8 + Ponto Cego, Leque Gigante só Des 8. Casos especiais: **Tantō** sem o pré-requisito — dano base −1 (LB p. 134); **Florete** sem Acuidade — dano base −1 (LB p. 131). O Usar Arma −3 (v2.24.0) foi estendido ao **CD** — Arco Composto, Besta Pesada e Fuuma são marciais e a LB p. 263 não restringe ao CC.

**4. Alcance.** Penalidade de alcance (LB p. 129) com o alvo mirado do HUD: até ×2 do alcance −1, até ×4 −3, além disso o ataque é vetado (aviso + retorno, sem rolar). **Arco Composto/Longo**: alcance 10 m + 2 m×Des. **Arma longa dobra o alcance corpo a corpo** (LB p. 128): 2 m (pequeno/médio), 4 m (grande), 6 m (enorme). **Chicote e Corrente com Cravos**: alcance corpo a corpo 4 m (LB p. 131). **Lança arremessada usa CC** com dano de Força (LB p. 132) — além do alcance CC, o ataque CC vira arremesso com a penalidade de alcance. **Aian Nakkuru e Sai** agora aparecem no botão CD do HUD: são arremessáveis (LB p. 130, 133). Kunai e Senbon já funcionavam corpo a corpo (LB p. 132, 134).

**5. Manobras sem penalidade derivadas da arma (LB p. 131–133).** Chicote/Corrente permitem Desarmar e Derrubar; Nunchaku permite Agarrar; Sai permite Desarmar — sem precisar marcar a caixa manual do HUD. A caixa continua existindo como override (o valor derivado é OU com o manual). A derivação vive em `rollManobraEspecial` (a arma já está resolvida lá), então vale para qualquer chamador.

**6. Daisho (LB p. 132).** Usar Arma: Katana dá proficiência em Wakizashi (sem −3) e os benefícios da Katana — ex.: Especialista — valem para a Wakizashi. O chat explica quando o bônus vem daí.

**7. Machado Grande e Fuuma Gigante.** **Machado Grande**: atacar com ação completa dá +1 dano de arma (sem aptidões de manobra dessa forma, LB p. 133) — o HUD mostra a caixa "Ação completa (+1 dano de arma; sem aptidões de manobra)" quando ele é a arma corporal equipada. **Fuuma Shuriken Gigante**: o chat lembra que o alvo atingido testa Vigor (Dif 7 + Des do atacante) ou fica Caído (LB p. 131).

**8. Armaduras do Livro Básico (LB p. 135–136, tabela p. 139).** As 6 entram no compêndio (antes só havia 4 equipamentos): Roupa Comum (10 Ryos, absorção +0), Manopla (5, +0), Colete Ninja (100, +0, +1 comp., só Chuunin+), Colete Ninja Resistente (150, +10, −1 comp.), Armadura de Batalha (250, +15, penalidade 0/−2, −1 comp.) e Armadura de Batalha Reforçada (600, +20, −2/−4, −2 comp.). Marcar **"Vestida"** na ficha liga a absorção ao recurso (sem cura grátis — o valor atual é o mínimo entre o atual e o novo máximo) e aplica a penalidade: pesada vale o valor fora dos parênteses com Usar Armaduras Pesadas e o de dentro sem ela; uma armadura por vez (vestir outra desveste a anterior); remover zera a absorção. A penalidade vale em Esquiva, Acrobacia, Atletismo, Escapar e Furtividade (LB p. 135 — Escapar estava faltando na lista de perícias afetadas). O delta de compartimentos soma ao limite da ficha (Colete +1; pesadas −1/−2). Avisos (nunca bloqueio): pesada sem For 10 ou Vig 15; Colete sem patente Chuunin+.

**9. Emblemas dos clãs.** As aptidões de cada clã passam a mostrar o emblema do clã na ficha (aba Clã/Hijutsu) e no HUD (efeitos do hijutsu). Os livros **não trazem emblemas desenhados** nas páginas dos clãs — conferido visualmente nas 19 páginas (só o nome do clã em texto, ilustrações de personagens e decoração) e pelo inventário de imagens dos PDFs. Por regra do projeto, emblema não se inventa: só **Uchiha (leque, símbolo canônico)** e **Uzumaki (espiral, confirmado pelo usuário; em Konoha os coletes trazem o símbolo do clã Uzumaki, LB p. 136)** ganham emblema. Os outros 17 clãs (Aburame, Akimichi, Hatake, Hyuuga, Inuzuka, Nara, Sarutobi, Senju, Yamanaka, Fuuma, Hoshigaki, Hozuki, Kaguya, Yotsuki, Yuki, Shimura, Hoshigakure) ficam como TODO/"não consta". As 6 aptidões do Uchiha e as 4 do Uzumaki mostram o emblema; Presa de Prata (Hatake), Vontade do Fogo (Sarutobi) e Maximizar (Senju), que vivem no texto do Tensai, não têm emblema (os clãs não têm emblema verificado). **Nenhum ícone dos 45 itens hijutsu foi alterado por este item** — só as aptidões de clã. Os emblemas vivem em `assets/icones/emblemas-clas/` (2 PNGs 256×256), com mapa em `icones/emblemas-clas/mapa.json`; `integrar-icones.py` pula a checagem de órfãos para essa categoria (os emblemas são referenciados por `EMBLEMA_CLA` em `config.mjs`, não por `.db`).

**10. Ícones dos 45 hijutsus revisados.** Os 45 ícones atuais foram revisados um a um contra a descrição de cada hijutsu nos livros. **41 mantidos** — já mostravam algo muito específico e memorável do hijutsu (ex.: Rinnegan com o olho de círculos concêntricos, Senjutsu com o sapo em meditação, Jinton com o cubo se desintegrando, Jinchuuriki com a raposa de 9 caudas, Kuchiyose com o pergaminho, Magen com o olho em espiral, Hachimon Tonkou com os 8 pontos). **4 refeitos**, com os mesmos nomes de arquivo (nenhum `img` muda): **Hibon Ninpou** — era mão em selo + chama genérica, nada específico do "estilo único" (LB p. 212); agora mão em selo + chama em espiral com 2 faíscas (as duas bonificações). **Tensai** — era cabeça de ninja + faísca genérica (LB p. 241–244); agora grande estrela radiante de 4 pontas dominante + silhueta da cabeça com faixa abaixo. **Gorudogumo** — a teia estava em **dourado**, violando o estilo aprovado (traço preto sobre bege); refeita em preto, com pequena aranha no centro. **Daikiga** — punho em redemoinho não dizia nada do poder ("Fome Insaciável", H2 p. 29–30: sugar chakra dos outros apenas com o toque); agora mão aberta com a palma para cima e espirais de chakra fluindo para dentro da palma.

**11. Ícones novos integrados.** 12 armas + 6 armaduras + 2 emblemas = 20 novos, no mesmo estilo (plano, traço preto sobre bege #E8E1D1, sem texto; originais 1600×1600, otimizados 256×256 paleta 64 cores): **295 otimizados no total (6,82 MB)**, 285 referenciados pelos `.db` + 2 emblemas via `EMBLEMA_CLA` + 8 ícones de aba, 0 órfãos.

| Campo | Fórmula / Regra | Livro + página | Onde no código |
|---|---|---|---|
| Tabela de Armas: 45 entradas | +12 da p. 139 (10 Marciais + Flechas/Virotes Simples); Espada Longa 20 → 15 Ryos; compartimentos da tabela (ex.: Foice 1 item/2 comp.) | LB p. 137–139 | `config.mjs` (`TABELA_ARMAS`); `gerar-armas.mjs`; `packs/armas.db` (45) |
| Crítico da arma | Margem da arma no ataque: Cimitarra/Florete/Kage Fushä 14; demais 15; "—" sem margem (nunca crita) | LB p. 129; LB p. 132 | `config.mjs` (`criticoMinArma()`); `documents.mjs` (`rollTeste({criticoMin})`, `rollAtaque()`) |
| Crítico Aprimorado | −1 na margem, só com Especialista na arma/combate; não acumula; Kage Fushä não recebe | GAS p. 23–30 (revisão); LB p. 132 | `config.mjs` (`criticoAprimoradoMargem()`); `documents.mjs` (`rollAtaque()`, `_bonusEspecialista()`) |
| Pré-requisitos de atributo | Leve For/Des 8; Mediana 10; Longa 10; Pesada For 12; Disparo Des 8/10; específicos (Aian 10, Fuuma Gigante 12, Lâmina Reta 10 + Ponto Cego, Kage Fushä 8 + Ponto Cego, Leque só Des 8); aviso, nunca bloqueio | LB p. 128–134 | `config.mjs` (`preRequisitosArma()`, `verificarPreRequisitosArma()`); `documents.mjs` (`rollAtaque()`) |
| Tantō / Florete | Tantō sem pré-req: dano base −1; Florete sem Acuidade: dano base −1 | LB p. 134; LB p. 131 | `documents.mjs` (`rollAtaque()`); `config.mjs` (`preRequisitosArma()` — `semPreReqDano`) |
| Usar Arma −3 no CD | Vale também para ataques à distância com arma marcial | LB p. 263 | `documents.mjs` (`rollAtaque()`); `hud/combat-hud.mjs` (`#onAtacarCD` passa `armaNome`) |
| Penalidade de alcance | Até ×2 do alcance −1; até ×4 −3; além disso não pode atacar (aviso + veto) | LB p. 129 | `config.mjs` (`penalidadeAlcance()`); `documents.mjs` (`rollAtaque()`); `hud/combat-hud.mjs` (passa `distancia`) |
| Arco Composto | Alcance 10 m + 2 m×Des | LB p. 139 | `config.mjs` (`alcanceEfetivoArma()`) |
| Arma longa dobra o CC | Alcance CC = 2× o natural: 2 m (pequeno/médio), 4 m (grande), 6 m (enorme) | LB p. 128 | `config.mjs` (`alcanceCCArma()`); `documents.mjs` (`alcanceCC()`) |
| Chicote / Corrente | Alcance corpo a corpo 4 m | LB p. 131 | `config.mjs` (`alcanceCCArma()`) |
| Lança arremessada | Arremessar a lança usa CC com dano de Força; além do CC, vira arremesso com penalidade de alcance | LB p. 132 | `documents.mjs` (`rollAtaque()` — `ehArremessoCC`) |
| Aian Nakkuru / Sai arremessáveis | Têm alcance na tabela e podem ser arremessados (teste de CD); Aian +1 cada, Sai +1 cada (o +1 de dano do arremesso é TODO — ver abaixo) | LB p. 130; LB p. 133 | `documents.mjs` (`ehArmaDistancia()`); `hud/combat-hud.mjs` (botão CD) |
| Manobras pela arma | Chicote/Corrente → Desarmar e Derrubar; Nunchaku → Agarrar; Sai → Desarmar (sem a caixa manual) | LB p. 131–133 | `config.mjs` (`armaPermiteManobra()`); `documents.mjs` (`rollManobraEspecial()`) |
| Daisho | Usar Arma: Katana cobre a Wakizashi; Especialista (Katana) vale para a Wakizashi | LB p. 132 | `config.mjs` (`penalidadeUsarArma()`); `documents.mjs` (`_bonusEspecialista()`, `rollAtaque()`) |
| Machado Grande | Ação completa: +1 dano de arma; sem aptidões de manobra dessa forma | LB p. 133 | `documents.mjs` (`rollAtaque({acaoCompleta})`); `hud/combat-hud.mjs` (`machadoGrande`, caixa `data-machado-acao-completa`); `templates/hud/ataques.hbs` |
| Fuuma Gigante | Alvo atingido testa Vigor (Dif 7 + Des do atacante) ou fica Caído | LB p. 131 | `documents.mjs` (`rollAtaque()` — nota) |
| Armaduras LB (6) | Roupa Comum +0; Manopla +0; Colete Ninja +0 (+1 comp., Chuunin+); Colete Resistente +10 (−1 comp.); Batalha +15 (0/−2, −1 comp.); Batalha Reforçada +20 (−2/−4, −2 comp.) | LB p. 135–136; tabela p. 139 | `config.mjs` (`ARMADURAS_LB`); `gerar-armadura-samurai.mjs`; `packs/equipamentos.db` (10) |
| Vestir armadura | Uma por vez; liga a absorção ao recurso (sem cura grátis); penalidade em Esquiva, Acrobacia, Atletismo, Escapar e Furtividade; pesada: 0 com Usar Armaduras Pesadas, −2/−4 sem; delta de compartimentos no limite | LB p. 135–136 | `documents.mjs` (`vestirArmadura()`, `removerArmadura()`, `penalidadeArmadura()`, `deltaCompartimentosArmadura()`, `periciaEfetiva()`); `module/data/item.mjs` (`vestida`); `module/sheets/actor-sheet.mjs` (`#onVestirArmadura`, `periciaEfetiva` no teste); `templates/actor-sheet.hbs` (checkbox Vestida) |
| Emblemas dos clãs | Uchiha = leque; Uzumaki = espiral — nas aptidões de clã (ficha e HUD); os outros 17 clãs sem emblema: não consta nos livros | LB p. 180 (Uchiha); LB p. 193 (Uzumaki); LB p. 136 (coletes com o símbolo Uzumaki) | `config.mjs` (`EMBLEMA_CLA`, `emblemaEfeitoCla()`, `efeitosDeCla()`, `efeitosDoItemHijutsu()`); `assets/icones/emblemas-clas/`; `templates/actor-sheet.hbs`, `templates/hud/poderes.hbs` (`.efeito-emblema`); `styles/sistema.css` |
| Ícones dos hijutsus | 41 mantidos; 4 refeitos (Hibon Ninpou, Tensai, Gorudogumo, Daikiga), mesmos nomes de arquivo | LB p. 212; LB p. 241–244; H2 p. 29–30 | `icones/hijutsus-*/` (originais); `assets/icones/hijutsus-*/` (256×256) |

**12. Como testar no Foundry (5 passos):** 1. Instale a v2.26.0 pelo manifesto; abra o compêndio Armas: 45 entradas — confira a Foice (18 Ryos, +4, 1 item/2 comp.) e a Espada Longa (15 Ryos); abra o compêndio Equipamentos: 10 entradas, com as 6 armaduras novas. 2. Na ficha, equipe uma Katana, arraste Especialista (Katana) e Crítico Aprimorado, e role um ataque CC com dados 7+7: é crítico (margem 14). Sem o Especialista, 14 não crita. 3. Equipe a Armadura de Batalha e marque "Vestida": a absorção máxima vira 15 e a Acrobacia fica −2; arraste Usar Armaduras Pesadas e a penalidade some. Vista o Colete Ninja e confira que o limite de compartimentos sobe em 1. 4. Na ficha, aba Clã/Hijutsu: as aptidões do Uchiha mostram o leque e as do Uzumaki, a espiral; as do Aburame não têm emblema. No HUD, aba Poderes, os efeitos do Tensai aparecem com o emblema quando houver. 5. Abra o compêndio de Hijutsus e confira os ícones refeitos (Hibon Ninpou, Tensai, Gorudogumo, Daikiga). Console (F12): nenhum erro, rótulos em português; confira que nada do resto mudou (ficha, HUD, poderes na ficha).

**Arquivos alterados/criados:** `module/config.mjs` (`TABELA_ARMAS` +12 e preço da Espada Longa; `criticoMinArma`, `preRequisitosArma`, `verificarPreRequisitosArma`, `alcanceEfetivoArma`, `penalidadeAlcance`, `alcanceCCArma`, `armaPermiteManobra`; `ARMADURAS_LB`, `armaduraLbPorNome`, `penalidadeArmaduraEfetiva`; `EMBLEMA_CLA`, `CLA_APTIDAO_TENSAI`, `emblemaEfeitoCla`; `efeitosDeCla` e `efeitosDoItemHijutsu` com `img`; `PERICIAS` Escapar `armadura: true`; `penalidadeUsarArma` com Daisho); `module/documents.mjs` (`rollTeste({criticoMin})`; `rollAtaque` com `distancia`, `acaoCompleta`, margem da arma, Crítico Aprimorado com Especialista, pré-requisitos, Tantō/Florete/Machado/Fuuma, penalidade de alcance, Daisho, Usar Arma no CD; `_bonusEspecialista` por nome da arma; `habilidadeEfetiva("esq")` e `precisaoAtributo("agi")` com penalidade de armadura; `periciaEfetiva`; `alcanceCC`; `ehArmaDistancia` com Leve arremessável; `ehArmadura`, `armaduraVestida`, `absorcaoArmadura`, `penalidadeArmadura`, `vestirArmadura`, `removerArmadura`, `deltaCompartimentosArmadura`; `rollManobraEspecial` com `armaPermite` derivado); `module/data/item.mjs` (`EquipamentoData.vestida`); `module/sheets/actor-sheet.mjs` (ação `vestirArmadura`, `periciaEfetiva` no teste de perícia, delta de compartimentos no limite); `module/hud/combat-hud.mjs` (`distancia` e `armaNome` nos ataques CC/CD, caixa do Machado Grande, `machadoGrande` no contexto, `img` nos efeitos do hijutsu); `templates/actor-sheet.hbs` (checkbox Vestida, `.efeito-emblema`); `templates/hud/ataques.hbs` (caixa do Machado Grande); `templates/hud/poderes.hbs` (`.efeito-emblema`); `styles/sistema.css` (`.efeito-emblema`); `lang/pt-BR.json` e `lang/en.json` (`SHINOBI.Vestida`, `SHINOBI.Hud.MachadoAcaoCompleta`, idênticas); `gerar-armas.mjs` (descrição p. 137–139, compartimentos da tabela); `gerar-armadura-samurai.mjs` (emite também as 6 `ARMADURAS_LB`); `icones/armas/mapa.json` (+12); `icones/equipamentos/mapa.json` (+6); `icones/emblemas-clas/` (novo: `uchiha.png`, `uzumaki.png`, `mapa.json`); `integrar-icones.py` (categoria `emblemas-clas` sem `.db`, sem checagem de órfãos); `packs/armas.db` (45); `packs/equipamentos.db` (10); `assets/icones/armas/` (+12), `assets/icones/equipamentos/` (+6), `assets/icones/emblemas-clas/` (+2), `assets/icones/hijutsus-livro-basico/` e `assets/icones/hijutsus-hijutsus-vol-2/` (4 refeitos, mesmos arquivos); `system.json` (2.26.0); `README.md` (este changelog); `DECISOES-AUTOMACAO.md` (P1–P12); `TABELA-REGRAS.md` (seção v2.26.0); `test-v2260.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **420 pass, 0 fail**).

**TODOs novos da v2.26.0:** recarga de bestas (estado `carregada` + botão Recarregar; Leve = movimento, Pesada = padrão — LB p. 130); Leque Gigante: Fuuton sem selos + Potencializar gratuito (LB p. 133 — precisa integrar ao fluxo de uso de jutsu); Aian Nakkuru: Energizar +1 / Afiar +2 (LB p. 130 — precisa integrar aos efeitos Ninpou), −2 em Desarmar contra o usuário, arremesso +1 cada; Sai: arremesso +1 (LB p. 133); Foice: −1 de precisão ao bloquear desarmado contra ela (LB p. 131); Finta com Des ao puxar o Kousen — Lâmina Reta/Kage Fushä (LB p. 131–132); Puxar Projétil com Kousen — Fuuma Gigante/Lâmina Reta (parcialmente existe como `bonusPrecisao` −2); Tarja Explosiva: ativação remota (preparar até 2, explodem em 3 turnos, ativar até 15 m com ação livre — LB p. 134); Kugutsu: extras de dispositivos (Mec 8, dureza, compartimentos do Armazém, Maquinário Avançado); Itens e Serviços (LB p. 140): sem mecânica de combate nos livros; tamanho da arma (−3 se 1 categoria diferente; não pode usar se 2+ — LB p. 129); arma improvisada (−3 — LB p. 128); arremesso de arma não-arremessável (−3, máx. 3 m — LB p. 128); Nekozume: Crítico Aprimorado gratuito não ligado (GAS p. 100 — o `rollAtaque` do Nekozume não passa categoria/arma para o `_bonusEspecialista`); Daisho: empunhar Katana + Wakizashi com For/Des 12 + Ambidestria (LB p. 132 — a ficha só equipa uma arma corporal por vez); Manopla: Bloqueio sem ferimentos / destruída por dano que ignore dureza (LB p. 136 — só texto na descrição); 17 emblemas de clã sem emblema verificado nos livros (Aburame, Akimichi, Hatake, Hyuuga, Inuzuka, Nara, Sarutobi, Senju, Yamanaka, Fuuma, Hoshigaki, Hozuki, Kaguya, Yotsuki, Yuki, Shimura, Hoshigakure) — "não consta"; Sarutobi: Vontade do Fogo só existe no texto do Tensai (sem entrada em `EFEITOS_CLA` nem emblema para exibir); Presa de Prata idem (Hatake). Desvio pré-existente registrado: 4 chaves de `lang/en.json` estão traduzidas para o inglês (`Hud.AbrirHud`, `Hud.AbrirHudTitulo`, `Hud.AtaquePesado`, `Hud.AtaquePesadoNota`) — contra a regra de conteúdo idêntico entre pt-BR e en; não foram tocadas nesta versão (fora do escopo).

**13. Próximo incremento sugerido:** v2.27.0 — fluxo ataque-vs-defesa (incl. Defender com Técnica) + re-rolagem de grau + Hiraishin + teto global −3 (LB p. 251); depois v2.28.0 defender aliado (Barreira, Repelir etc.). Design/layout do HUD sem versão atribuída — confirmar com o usuário.

## CHANGELOG — v2.25.0 (Poderes Comuns separados por poder + 267 ícones integrados aos compêndios)

**Contexto:** direção do usuário (2026-12-10) — "separe por poder, katon futon, magen e depois a pessoa arrasta os efeitos, de acordo com os niveis". **Nenhuma regra muda** — só organização dos compêndios e imagens: os 74 efeitos continuam idênticos (mesmo nome, descrição, custo, nível, `_id` e `efeitoId`), só mudam de arquivo; a ficha e o HUD não mudam de funcionamento.

**1. Poderes Comuns separados por poder.** O pack único `poderes-comuns.db` virou **10 packs, um por poder**: `poderes-ninpou.db` (25), `poderes-doton.db` (3), `poderes-fuuton.db` (3), `poderes-katon.db` (2), `poderes-raiton.db` (3), `poderes-suiton.db` (3), `poderes-fuuinjutsu.db` (11), `poderes-iryou.db` (4), `poderes-rasengan.db` (4) e `poderes-magen.db` (16) — total 74, os mesmos 74 efeitos de antes. O jogador arrasta os efeitos do poder que tem, de acordo com os níveis. O pack de Jutsus Básicos (7) continua como está. O `sort` recomeça em 200000 dentro de cada pack (antes era global — os 49 efeitos fora do Ninpou ganham novo `sort`, só ordem de exibição). Os packs passam de 16 para **25**; a pasta "Poderes Básicos" em `packFolders` lista Jutsus + os 10 novos. **Em mundo existente, as pastas novas só aparecem após o reset de compêndios** (como na v2.13.0): como GM, no console, `game.settings.set("core", "compendiumConfiguration", {});` e atualizar a página duas vezes — ou criar as pastas à mão e arrastar os compêndios. O arquivo antigo `packs/poderes-comuns.db` foi removido do pacote; no repositório ele precisa ser apagado à parte (o push de texto não apaga arquivos).

**2. Botão "Abrir compêndio" por poder.** O botão único "Abrir compêndio — Poderes Comuns" na aba Poderes virou 10 botões, um por poder (mesmo padrão dos 4 botões de hijutsus por livro). A chave de idioma `SHINOBI.PoderesComuns` ficou sem uso e foi removida dos dois idiomas (a de avisos, `PoderesComunsAvisos`, continua).

**3. 267 ícones integrados aos compêndios.** Todos os itens dos compêndios agora têm imagem própria, no estilo aprovado (plano, traço preto sobre bege #E8E1D1, sem texto): 53 Aptidões de Combate + 74 Poderes Comuns + 7 Jutsus Básicos + 33 Armas + 6 Armas de Fogo + 10 Ferramentas + 20 Dispositivos Kugutsu + 4 Equipamentos + 6 Aptidões de Kugutsu + 7 Saika Ikki + 45 Hijutsus = **265**, mais **Ataque Poderoso** e **Golpe Atemi** (LB p. 68–69 e p. 70 — gerados nesta versão no mesmo estilo, levando em conta o que cada aptidão faz: golpe pesado com impacto e rachadura; mão aberta em ponto vital marcado no torso), total **267**. Os 26 atores de Kuchiyose/Kugutsu continuam com o retrato padrão — são atores, não itens, e o usuário não pediu retratos para eles.

**4. Otimização dos ícones.** Os originais 1600×1600 somam 135,7 MB — inviável no pacote. Foram redimensionados para **256×256** com paleta de 64 cores (a arte é plana, então a paleta não perde nada visível): **6,52 MB** no total. Os originais continuam em `~/workspace/shinobi-no-sho/icones/` (fora do pacote). Dentro do pacote, os ícones vivem em `assets/icones/<categoria>/` (ex.: `assets/icones/poderes-comuns/canhao-ninpou.png`); os 8 ícones de aba 64×64 da v2.23.0 continuam soltos em `assets/icones/`. Cada entrada dos `.db` aponta para `systems/shinobi-no-sho/assets/icones/<categoria>/<arquivo>.png`. **Atenção na publicação:** os PNGs não passam pelo push de texto do GitHub (snapshot só aceita UTF-8) — sobem por upload no navegador, como os 8 ícones da v2.23.0.

**5. Geradores preservam os ícones.** Os scripts `gerar-*.mjs` agora leem o `mapa.json` da categoria e escrevem o `img` certo — regenerar um pack não perde mais os ícones. A regeneração desta versão também sincronizou 9 textos do catálogo que estavam desatualizados no `.db` (o `config.mjs` já tinha sido corrigido e os `.db` não tinham sido regenerados): Shunjutsu/Rashoumon Nv 3 (v2.24.0), Barreira (duração LB p. 97–98), Algemar (teste de acerto CD), Tremor, Kousen (compartimentos 1), Tampões de Ouvido, Hitokugutsu e Disparos Sujos (TODOs obsoletos removidos). Nenhum dado de ficha foi alterado — só os textos do catálogo nos compêndios.

**6. Como testar no Foundry (5 passos):** 1. Instale a v2.25.0 pelo manifesto; abra a barra de Compendium — a pasta "Poderes Básicos" mostra Jutsus + 10 packs (Ninpou, Doton, Fuuton, Katon, Raiton, Suiton, Fuuinjutsu, Iryou Ninjutsu, Rasengan, Magen). Em mundo existente, rode o reset de compêndios do item 1 antes. 2. Abra o pack Ninpou: 25 efeitos, cada um com seu ícone; abra o Magen: 16, todos com ícone. 3. Na ficha, aba Poderes: os 10 botões "Abrir compêndio" abrem o pack certo; arraste um efeito (ex.: Canhão do Ninpou) e confira que ele entra na ficha com o ícone, o custo e o nível certos — e que o botão Rolar funciona. 4. Abra os compêndios de Aptidões de Combate, Armas e Hijutsus: todos os itens com ícones (confira Ataque Poderoso e Golpe Atemi). 5. Console (F12): nenhum erro, rótulos em português; confira que nada do resto mudou (ficha, HUD, poderes na ficha).

**Arquivos alterados/criados:** `gerar-poderes-comuns.mjs` (reescrito: 10 packs por poder, com `img` do mapa; remove o `poderes-comuns.db` antigo); `gerar-aptidoes.mjs`, `gerar-aptidoes-kugutsu.mjs`, `gerar-armadura-samurai.mjs`, `gerar-armas.mjs`, `gerar-armas-fogo.mjs`, `gerar-dispositivos-kugutsu.mjs`, `gerar-ferramentas.mjs`, `gerar-hijutsus.mjs`, `gerar-jutsus-basicos.mjs` (todos com lookup do `mapa.json` — regenerar mantém os ícones); `patch-geradores-icones.py` (script de uso único que aplicou o patch aos geradores); `integrar-icones.py` (redimensiona 1600→256 com paleta de 64 cores e verifica `img` × arquivos × órfãos); `packs/poderes-{ninpou,doton,fuuton,katon,raiton,suiton,fuuinjutsu,iryou,rasengan,magen}.db` (novos, 74 entradas); `packs/poderes-comuns.db` (removido); demais `packs/*.db` (só o campo `img` — e os 9 textos sincronizados do item 5); `assets/icones/<14 pastas>/` (267 PNGs 256×256, 6,52 MB); `system.json` (2.25.0, 25 packs, `packFolders` com os 10 novos); `templates/actor-sheet.hbs` (10 botões por poder); `module/sheets/actor-sheet.mjs` (comentário); `lang/pt-BR.json` e `lang/en.json` (chave `PoderesComuns` removida); `README.md` (este changelog); `DECISOES-AUTOMACAO.md` (O1–O6); `TABELA-REGRAS.md` (seção v2.25.0); `test-v2250.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **1075 pass, 0 fail**).

**TODOs novos da v2.25.0:** nenhum. O arquivo `packs/poderes-comuns.db` precisa ser apagado do repositório GitHub à parte (o push de texto não apaga arquivos) — e os 267 PNGs sobem por upload no navegador. Em mundo existente, o reset de compêndios é necessário para as pastas novas aparecerem (item 1).

**7. Próximo incremento sugerido:** v2.26.0 — funcionalidades extras de cada item (automatizar o que cada item faz além do básico, seguindo os livros).

## CHANGELOG — v2.24.0 (refino mecânico completo — auditoria de todas as mecânicas contra os livros)

**Contexto:** direção do usuário (2026-12-10) — "refinar o sistema por completo, mecanicamente e em design/layout". A v2.23.0 fez o design da ficha; esta v2.24.0 é o refino MECÂNICO: o sistema inteiro foi auditado contra os 4 livros e a planilha, e corrigido onde o código contradizia o livro, sempre com livro+página. **Nenhuma regra muda** — só correções; nada da fila antiga foi feito aqui (separar Poderes Comuns por poder, funcionalidades extras dos itens, fluxo ataque-vs-defesa, defender aliado vêm DEPOIS do refino — ver item 14). Auditoria estática: **0 falhas** — 588 chaves de idioma usadas, todas presentes em pt-BR e en (665 chaves cada, conjuntos idênticos); 16 packs = 16 arquivos `.db`, todos JSONL válido; todos os templates citados existem; todo `data-action` tem handler. Verificado e correto (sem mudança): `grauDeDano`, `faixaDeVitalidade`, tabela de tamanhos, `pontosPorNC`, portões do Hachimon, ciclo elemental, Kuchiyose (custo 2× nível, NC máx. 2× nível, mín. 4), Kawarimi 1×/cena, `danoBaseCorporal` (dobra a Força do Hachimon), Acelerado, In'yu Shoumetsu, botão Rolar Iniciativa e linha de tamanho no HUD.

**1. Resiliência −3 e Corpulência +2 (Akimichi, LB p. 151).** **Antes:** a Resiliência só existia como Vitalidade extra e −5 m no deslocamento; o −3 de precisão nunca era aplicado. A Corpulência só existia como Vitalidade extra; o +2 em testes de Vigor nunca era aplicado. **Depois:** Resiliência — −3 em testes de Agilidade, em Esquiva e nas perícias Acrobacia e Furtividade (Atletismo não leva — é Força); Corpulência — +2 em testes de Vigor. Detecção nos dois casos: clã Akimichi ou o talento na ficha. As penalidades da Resiliência somem sob o Modo Chou (LB p. 154), como o −5 m no deslocamento.

**2. Defesa de Esquiva unificada (LB p. 181–183; LB p. 250).** **Antes:** `difDefesaContra` usava a ESQ bruta (ou LM bruta) enquanto o HUD mostrava 9 + ESQ efetiva — dois valores diferentes para a mesma defesa; com Sharingan, os bônus de precisão de LM (Intuição) entravam na defesa, contra o livro. **Depois:** `precisaoDefesaEsquiva()` é a única fonte — sem Sharingan, ESQ efetiva (Reflexos, postura, Combate Defensivo, Resiliência, Capanga); com Sharingan, Esquiva Perceptiva: LM no lugar de ESQ, com os bônus/penalidades de esquiva (Reflexos etc.), mas SEM os bônus de precisão de LM. `difEsquiva()` e `difDefesaContra()` devolvem o mesmo número. O texto do modo Sharingan foi reescrito: o "Fascinar +1 Dif" é na dificuldade do Fascinar, não na defesa — e não há rolagem de Fascinar no sistema; o mestre aplica.

**3. Hachimon Tonkou completo (LB p. 202–207).** **Antes:** só existiam a abertura (custo de Vitalidade, bônus de Força/Agilidade, Acelerado, dano por turno, duração) e o fechamento por expiração — sem recuperação, sem fadiga, sem intervalo, sem 3º uso, sem morte no 8º e sem Ataque Pesado. **Depois:** (a) **Restrição de Bônus** (LB p. 204): com os portões abertos, os outros bônus de dano ou de Força são anulados — Ataque Poderoso perde o +1 e o Golpe Atemi perde o +2 (inclusive o de crítico); as penalidades de precisão ficam e os modos seguem consumidos. (b) **Recuperação do 2º portão** (LB p. 205–206): Fatigado e Exausto são suprimidos enquanto os portões estiverem ativos (cumulativo com os maiores) e voltam ao fechar. (c) **Fadiga ao fechar** (LB p. 203–204): Fatigado por 4 turnos, −1 por nível do poder acima do requerimento do portão, mínimo de 1 turno (a duração é contada pelo jogador/mestre). (d) **Intervalo** (LB p. 203): após fechar, esperar pelo menos um turno para reabrir — o HUD registra o turno do fechamento e recusa a reabertura no mesmo turno. (e) **3º uso consecutivo na mesma cena** (LB p. 203): exausto por um dia — o HUD conta os usos e marca Exausto na 3ª ativação. (f) **8º portão** (LB p. 207): ao fechar, Exausto + Paralisado por 3 turnos; depois o personagem morre (o mestre aplica). (g) **Ataque Pesado** (LB p. 204–205): botão no bloco do Hachimon no HUD, a partir do 2º portão — todos os ataques daquele turno têm grau mínimo 4 (ou acerto automático no 8º portão, com grau 4 garantido = crítico automático); cobra de uma vez todo o dano de Vitalidade dos turnos futuros e fecha os portões (o cansaço após fechar aumenta para Exausto); recusado se a Vitalidade não cobre o custo, como na abertura; o erro crítico (2–3) continua falhando (LB p. 250). O flag é limpo no início do próximo turno do ator e na cena nova.

**4. Finta com Shunjutsu Nv 2 e Modo Chou (LB p. 263; LB p. 85; LB p. 154).** **Antes:** a Finta só usava Agilidade — o Nv 2 do Shunjutsu (fintar com Des ou Int) e a substituição do Modo Chou (2× o nível do Baika) não existiam; o TODO da v2.22.0 dizia que a Finta com Modo Chou não estava automatizada (só o deslocamento). **Depois:** o sistema usa o maior valor aplicável — Agilidade, Destreza ou Inteligência (Shunjutsu Nv 2+) ou 2× Baika (Modo Chou, sem o aumento de tamanho do Baika — com o Baika ativo, não vale) — e diz qual foi usado no chat. TODO fechado.

**5. Usar Arma −3 (LB p. 263; H1 p. 77–78).** **Antes:** atacar com arma marcial sem a aptidão Usar Arma não tinha penalidade nenhuma. **Depois:** −3 de precisão no ataque corporal (e nas manobras especiais com a arma), com a nota no chat. O Espadachim do Samurai cobre as espadas da tabela (exceto Pesadas); o grupo "Espadas" cobre qualquer espada; armas Simples não sofrem nada. Só vale para as armas da Tabela de Armas — armas especiais fora da tabela continuam manuais (TODO).

**6. Talento nível 1–3 (LB p. 85; H2 p. 140–141).** **Antes:** o schema do talento e a ficha de item limitavam o nível a 2, mas Shunjutsu e Rashoumon têm Nv 3 — o Nv 3 nem cabia nos dados. **Depois:** nível 1–3 no schema e na ficha; os efeitos do Nv 3 catalogados — Shunjutsu (Des/Int 16: considerado acelerado ao se mover com shunjutsu; anula a finta acelerada do oponente — sem automação, TODO, porque a finta acelerada em si não existe no sistema) e Rashoumon (Esp/Int 18: +3 de dureza, até 5 portões).

**7. Custo de ação dos modos.** **Antes:** ativar um modo não gastava ação nenhuma. **Depois:** o livro define a ação de cada um e o HUD a gasta — Sharingan/Byakugan/Juuinka/Modo Chou: parcial; Baika/Yamata: movimento; Monstro de Água: padrão; Hachimon: parcial até metade dos portões possíveis (arredondado para cima), movimento para liberar todos de uma só vez. Modos de aptidão são ação livre ("declare"); o Modo Eremita já gastava a padrão na concentração. Se a ação já estiver gasta, o HUD avisa e a ativação fica registrada mesmo assim — o mestre confirma (aviso, não bloqueio, como o resto do sistema).

**8. Botão "HUD de Combate" na ficha.** **Antes:** o HUD não tinha botão nenhum na interface — só abria por macro/console (`game.system.shinobi.CombatHud.show(actor)`); o usuário pediu onde ele fica e foi prometido um botão. **Depois:** botão "HUD de Combate" no cabeçalho da ficha, abaixo do interruptor Retrato | Token, que abre o HUD com o ator da ficha. É a única adição de interface desta versão. Estilo no padrão da ficha (fundo preto, texto branco, caixa alta; o laranja só no outline do hover/foco).

**9. Código morto removido.** `soltarAmarrado` + `alvoAmarrado` (handler, campo, contexto e reset) saíram do HUD — o Amarrar saiu do HUD na v2.18.0 e o estado não guardava mais nada útil: o alvo fica Impedido e a concentração é do jogador. O comentário em `config.mjs` que citava o estado foi atualizado.

**10. Textos de catálogo atualizados.** Flanquear (auto-detectado desde a v2.18.0), Investida (a Corrida é rolada pelo modo desde a v2.18.0) e Golpear (o Usar Arma agora é automatizado) não diziam mais "TODO" no catálogo.

**11. Correção encontrada pelo teste.** O grupo "Espadas" da aptidão Usar Arma não cobria a Katana (a comparação era só por substring: "espadas" não contém "katana"). Corrigido: o grupo "Espadas"/"Espada" cobre qualquer espada da tabela.

**12. O que o livro não define (TODO, não chute).** O teto global de −3 em penalidades de fontes diferentes (LB p. 251) NÃO é aplicado em `rollAtaque` — hoje só as penalidades dos modos são limitadas a −3; o teto geral fica para o fluxo de defesa da v2.27.0. Finta acelerada/super acelerada não existem no sistema (o Nv 3 do Shunjutsu cita anulá-las); Fascinar não tem rolagem; armas especiais fora da tabela ficam manuais para o Usar Arma.

**13. Como testar no Foundry (5 passos):** 1. Instale a v2.24.0 pelo manifesto; abra a ficha de um shinobi Akimichi (clã "Akimichi"): a precisão de Agilidade mostra −3, a de Vigor +2, Acrobacia e Furtividade −3 — ative o Modo Chou e confira que as penalidades somem. 2. Na ficha, clique no botão "HUD de Combate" no cabeçalho (abaixo de Retrato | Token): o HUD abre com o ator da ficha. 3. No HUD, ative o Sharingan num ator com Intuição: a Dif de Esquiva passa a usar LM (sem o +1 da Intuição) — desative e confira que volta a ESQ. 4. Num ator com Hachimon Tonkou Nv 2, abra o 2º portão (2 de Vitalidade, 5 turnos): ative o Ataque Poderoso e ataque — o dano vem sem o +1 (o chat explica a anulação); use o botão "Ataque Pesado" (aparece no bloco do Hachimon): a Vitalidade cai 10 de uma vez, os portões fecham, Exausto é marcado e o próximo ataque tem grau mínimo 4. 5. Abra o console (F12): nenhum erro, todos os rótulos em português; confira que nada do resto mudou (ficha, poderes, compêndios).

**Arquivos alterados/criados:** `module/config.mjs` (`efeitosModosAptidaoAtaque` com a Restrição de Bônus, `penalidadeUsarArma()` + `ESPADAS_SAMURAI`, `nivel3` de Shunjutsu e Rashoumon, textos de Flanquear/Investida/Golpear, texto do Sharingan, comentário do Amarrado); `module/documents.mjs` (`temResiliencia()`, `precisaoAtributo` com Corpulência/Resiliência, `precisaoDefesaEsquiva()` + `_complementoEsquivaPostura()` + `_penalidadeCapangaHabilidades()`, `difEsquiva()`/`difDefesaContra()` unificadas, `ativarModo("hachimon")` com a recuperação do 2º portão, `desativarModo("hachimon")` com fadiga/8º portão, `ativarAtaquePesado()`, `rollAtaque()` com Usar Arma −3 e Ataque Pesado, `rollFintar()` com Shunjutsu/Modo Chou, `rollManobraEspecial()` com `armaNome`); `module/data/actor.mjs` (Resiliência −3 em Acrobacia/Furtividade); `module/data/item.mjs` (talento `nivel` 1–3); `templates/item-sheet.hbs` (`max="3"`); `module/hud/combat-hud.mjs` (ação `ataquePesado` + handler, custo de ação dos modos em `#onModo`, intervalo e 3º uso do Hachimon, limpeza do flag em `sincronizarTurno()`/`resetarCena()`, `podeAtaquePesado` em `_listarModos()`, `armaNome` nos ataques, remoção do código morto); `templates/hud/modos.hbs` (botão Ataque Pesado); `module/sheets/actor-sheet.mjs` (ação `abrirHud`); `templates/actor-sheet.hbs` (botão HUD de Combate); `styles/sistema.css` (`.botao-hud`); `lang/pt-BR.json` e `lang/en.json` (4 chaves novas em `SHINOBI.Hud`, idênticas nos dois arquivos); `system.json` (2.24.0); `README.md` (este changelog + correções v2.25.0/v2.27.0); `DECISOES-AUTOMACAO.md` (N1–N12); `TABELA-REGRAS.md` (seção v2.24.0 + correções v2.25.0/v2.27.0); `test-v2240.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **198 pass, 0 fail**).

**TODOs novos da v2.24.0:** finta acelerada/super acelerada (LB p. 85); rolagem de Fascinar (o +1 Dif é do mestre); Usar Arma −3 de armas especiais fora da tabela (manual); teto global de −3 em penalidades (LB p. 251 — para a v2.27.0); os TODOs da v2.22.0 que restam (Banshō Ten'in, Chibaku Tensei, Gedō Mazō, Golem de Terra, Joki Boi, Manto de Areia de Ferro, Controle de Caloria, ataque de marionete sem bônus de tamanho, sem roll de Clone).

**14. Fila renumerada (a fila antiga recomeça depois do refino).** Como a v2.24.0 virou o refino mecânico, os números mudaram: **v2.25.0** separação dos Poderes Comuns por poder (Ninpou, Katon, Fuuton, Magen, Doton, Raiton, Suiton, Fuuinjutsu, Iryou Ninjutsu, Rasengan — cada poder no seu pacote) + integração dos 265 ícones aos novos pacotes; **v2.26.0** funcionalidades extras de cada item; **v2.27.0** mais aptidões + fluxo ataque-vs-defesa (inclui Defender com Técnica) + botão sutil de re-rolagem de grau + Hiraishin; **v2.28.0** defender aliado (Barreira, Repelir etc.). As referências antigas foram corrigidas: README (ícones → v2.25.0, fluxo → v2.27.0) e TABELA-REGRAS.md (o mesmo). O texto histórico da v2.23.0 não foi reescrito — só as referências voltadas para o futuro.

## CHANGELOG — v2.23.0 (refinamento completo do design e layout da ficha)

**Contexto:** direção do usuário — "refine todo o design e layout da ficha, atualmente esta simples e feia demais" — e, antes, sobre a aba Atributos: "os botoes estao mal organizados e deixe os atributos de forma compacta." **Nenhuma regra muda** — só apresentação: nenhuma fórmula, dado, comportamento ou automação muda. Direção adicional do usuário nesta mesma versão — "como iremos ter o hud de combate nao precisamos da aba combate": a aba Combate foi removida da ficha (ver item 7); a ficha passa de 10 para **9 abas** (shinobi comum vê 7). Todo o resto continua onde estava, só o visual e o layout mudam. O HUD só foi tocado para receber os 3 itens que moravam na aba Combate (item 7).

**1. Atributos densos (o pedido principal).** Os 7 cartões grandes (FORÇA, DESTREZA, AGILIDADE, PERCEPÇÃO, INTELIGÊNCIA, VIGOR, ESPÍRITO — cada um com VALOR, PRECISÃO, OUTRO, caixa "Resistência Maior" e "Máximo 4") viraram uma tabela única com colunas alinhadas — Atributo | Valor | Precisão | Outro | Resistência Maior | Máximo — como a planilha (ATRIBUTOS com linhas VALOR/PRECISÃO/RESISTÊNCIA MAIOR). 7 linhas de ~34 px + cabeçalho, no lugar de ~4 fileiras de cartões. Nenhum campo ou botão some: os mesmos `name` (`system.atributos.<id>.valor/outro/resistenciaMaior`) e o mesmo `data-action="rollAtributo"`; o cabeçalho da tabela dá o rótulo das colunas e cada input tem `aria-label` próprio ("Valor de Força", "Resistência Maior de Vigor"...).

**2. Hierarquia, espaçamento e tipografia (identidade da planilha elevada, não trocada).** Título de seção (h2) com filete laranja à esquerda da barra preta, letra um pouco maior (1,2 rem) com tracking e mais respiro acima do bloco (20 px); `.tab` com padding de 16 px; linha de pontos (restantes/totais) virou caixa taupe com borda, lendo como resumo da seção e não como texto solto; abas com fonte um pouco maior (0,85 rem) e ícones (abaixo). Nada muda de fonte (Titillium Web), de paleta (bege/taupe/preto, verde/azul dos recursos) ou de estrutura — sem cantos arredondados, sem sombras.

**3. Laranja NARUTO como acento, com moderação.** O laranja do logo (`#E69138`) aparece só como acento decorativo em 3 lugares: filete sob a faixa de título "SHINOBI NO SHO", filete à esquerda das barras de seção (h2) e sublinhado da aba ativa. Nunca é cor de texto — `#E69138` sobre o bege da ficha não passa em 4,5:1 (1,90:1); sobre preto passaria (7,62:1), mas não é usado como texto em lugar nenhum — então nenhum par de contraste de texto muda (decisão M2).

**4. Ícones de aba (ícones do compêndio, com moderação).** 8 das 9 abas ganharam um ícone pequeno (18×18) antes do rótulo, escolhido pelo que a aba faz: Identidade — Henge; Atributos & Perícias — Acuidade; Poderes & Jutsus — Rasengan Básico; Aptidões — Punho de Ferro; Clã/Hijutsu — Hachimon Tonkou; Equipamentos — Katana; Kuchiyose — Kuchiyose; Kugutsu — Kurohigi. Só os 8 necessários foram copiados para o pacote, redimensionados para 64×64 (`assets/icones/`, 45 KB no total) — os outros 257 ícones continuam fora do pacote. Os ícones são decorativos (`alt` vazio + `aria-hidden`) e a aba ativa continua preta com texto branco, então o estado nunca é só cor. Configurações não tem ícone adequado e fica só com o texto. A integração completa dos ícones aos compêndios `.db` vem depois da v2.25.0 (separação dos Poderes Comuns por poder) — não é desta versão.

**5. Botões menores onde são pequenos.** Os botões dentro das linhas de item (Rolar/Editar/Remover) eram grandes demais para uma linha densa: 28 px em vez de 32 px (mínimo WCAG 24 px, sem apertar o alvo). Botões principais ("Abrir compêndio", "Subir NC", ações) continuam com 32 px. Perícias e habilidades continuam densas como na v2.15.0; nenhum texto explicativo foi reintroduzido.

**6. Correção de documento.** O README da v2.22.0 apontava a v2.24.0 como destino do fluxo ataque-vs-defesa em dois lugares, mas a fila atual é v2.24.0 separação dos Poderes Comuns, v2.25.0 funcionalidades extras dos itens, v2.26.0 fluxo ataque-vs-defesa (que inclui Defender com Técnica). As duas referências foram corrigidas para v2.26.0 — e a terceira, na TABELA-REGRAS.md (linha dos TODOs da v2.22.0), também.

**7. Aba Combate removida (direção do usuário: "como iremos ter o hud de combate nao precisamos da aba combate").** A ficha passa de 10 para 9 abas (shinobi comum vê 7). Nada se perdeu — cada item da aba foi conferido contra o HUD antes de remover: Iniciativa, Deslocamento, Absorção, Dif de Esquiva, Faixa de Vitalidade, Postura e Condições ativas **já existiam no HUD** (turno, ações, recursos, manobras, condições); o botão **Rolar Iniciativa** não existia no HUD — foi para lá (`turno.hbs`, junto da exibição do bônus 1d8 + Agilidade + Prontidão). Tamanho efetivo + alcance CC + ajustes **só existiam na aba Combate** — ganharam uma linha compacta no HUD (`recursos.hbs`, junto das barras: "Tamanho: Médio · Alcance CC: 1 m · Ajustes de tamanho: Força/Vigor 0 · Furtividade 0 · Intimidar 0"); os ataques e o deslocamento já refletem os valores derivados, então a linha é só resumo, sem duplicar mecânica. O campo **"Dano do último ataque" (In'yu Shoumetsu) só existia na aba Combate** — sumiu com ela, e o usuário disse "nao precisa mostrar" no HUD: ao clicar no botão do In'yu Shoumetsu no HUD, um diálogo pequeno pergunta o dano na hora do uso, com o valor guardado (`system.recursos.ultimoDanoRecebido`) como padrão quando existir; o valor informado é usado na cura e guardado de volta no campo, que continua existindo como dado guardado e fallback (a cura a partir do campo continua funcionando). Correção pequena junto: a mensagem do chat do In'yu mostrava o argumento passado (0 no caminho da ficha), não o dano realmente usado — agora mostra o dano usado. Chaves de idioma mortas removidas dos dois arquivos (`Tabs.Combate`, `CondicoesAtivas`, `NaoSensor`, `DifEsquiva`, `Manobras.Postura`, `Hud.FormaBijuu`, `Hud.MonstroDeAgua`); CSS morto removido (`.campo-ultimo-dano`, `.combate-resumo`, `.tab.combate`); `SHEET_TABS` atualizado para as 9 abas atuais (a lista antiga ainda trazia "notas", removida na v2.14.0); o ícone `combate-defensivo.png` saiu de `assets/icones/`; ficha com aba salva "combate" volta para Identidade. Decisões M9–M10.

**Como testar no Foundry (5 passos):** 1. Instale a v2.23.0 pelo manifesto; abra a ficha de um shinobi em janela 1024×768: título com filete laranja, cabeçalho com retrato/token e interruptor, recursos com barras, abas com ícones — e **sem aba Combate** (9 abas no total, 7 para o shinobi comum). 2. Abra a aba Atributos: os 7 atributos numa tabela única com colunas alinhadas (Valor, Precisão, Outro, Resistência Maior, Máximo); edite um Valor e confira que a Precisão recalcula; clique no nome de um atributo e confira que a rolagem abre. 3. Passe por todas as 7 abas do shinobi comum (e Kuchiyose/Kugutsu num ator com acesso): todos os campos e botões de antes estão lá — nada sumiu, salvo a aba Combate; role cada aba até o fim. 4. Abra o HUD de combate: a linha de tamanho aparece junto dos recursos ("Tamanho: Médio · Alcance CC: 1 m · Ajustes..."); o botão Rolar Iniciativa está na parte de turno; clique no In'yu Shoumetsu (poder Iryou Ninjutsu) e confira que o diálogo pergunta o dano com o valor guardado como padrão — informe um dano e confira a cura no chat. 5. Redimensione a janela (mais baixa e mais estreita) e confira que nada corta e a rolagem continua funcionando; abra o console (F12): nenhum erro, todos os rótulos em português.

**Arquivos alterados/criados:** `templates/actor-sheet.hbs` (tabela de atributos, ícones de aba, aba Combate removida); `module/sheets/actor-sheet.mjs` (fallback da aba removida, contexto morto removido, ação `rollIniciativa` removida da ficha); `styles/sistema.css` (token `--ficha-laranja`, filetes laranja, h2, `.tab`, botões de linha de item, `.linha-pontos`, `.atributos-tabela`, `.aba-icone`; regras antigas dos cartões e da aba Combate removidas; `.hud-tamanho` no HUD); `templates/hud/turno.hbs` (botão Rolar Iniciativa); `templates/hud/recursos.hbs` (linha compacta de tamanho); `module/hud/combat-hud.mjs` (ação `rollIniciativa`, pergunta do dano do In'yu Shoumetsu); `module/documents.mjs` (aviso e mensagem do chat do In'yu); `module/config.mjs` (`SHEET_TABS` com as 9 abas); `lang/pt-BR.json` e `lang/en.json` (7 chaves mortas removidas, `Hud.InyuShoumetsuNota` criada); `assets/icones/` (novo — 8 PNGs 64×64; `combate-defensivo.png` removido com a aba); `system.json` (2.23.0); `README.md` (este changelog + correção v2.24.0 → v2.26.0); `DECISOES-AUTOMACAO.md` (M1–M10); `TABELA-REGRAS.md` (seção v2.23.0 + correção v2.24.0 → v2.26.0); `test-v2230.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **302 pass, 0 fail**).

**TODOs novos da v2.23.0:** nenhum — só apresentação. A integração completa dos 265 ícones aos compêndios `.db` continua enfileirada para depois da v2.25.0 (separação dos Poderes Comuns por poder); o tamanho dos ícones no pacote (64×64) pode ser revisto nessa integração.

## CHANGELOG — v2.22.0 (regra de tamanho automatizada + hijutsus que a usam: Baika, Forma Bijuu, Monstro de Água, Yamata, Membros de Ferro, Golem de Pedra, Montaria, Divisão Animal)

**Contexto:** direção do usuário — "Automatize a regra de tamanho e os hijutsus que utilizam dela." **Nenhuma regra muda** — só a aplicação automática do que os livros já dizem. A tabela de tamanhos já existia no sistema desde a v2.9.0 (LB p. 272) como campo do ator e o alcance corpo a corpo já derivava do tamanho; o que faltava era a automação dos efeitos do tamanho e dos hijutsus que mexem com ele.

**1. A regra de tamanho (LB p. 271–272) — tudo derivado.** A tabela tem 10 tamanhos (Minúsculo a Incrível), cada um com Força/Vigor, ataque contra Médio, alcance CC, Furtividade, Intimidar, deslocamento, altura e peso. **Antes:** só o alcance CC derivava do tamanho; o resto era aplicado à mão (ou via "Outro"). **Depois:** mudar o tamanho (campo da ficha, Baika, Forma Bijuu, Monstro de Água, Yamata ou tamanho da invocação/marionete) recalcula tudo — alcance CC (Médio 1 m, Grande 2 m, Enorme 3 m, Imenso 4 m, Colossal 5 m, Incrível 6 m), deslocamento (mínimo 1 m, nunca abaixo — LB p. 272), Furtividade (a perícia leva o modificador da tabela), Intimidar (o ajuste vive em `derivados.tamanho.ajustes`), Força/Vigor (o bônus **permanente** vale para Vitalidade e pré-requisitos — o temporário não; LB p. 272). O bônus de Força do tamanho **não** afeta o CC (LB p. 251) — a regra já existia e continua valendo — mas **vale para o dano** (o livro exclui explicitamente só o CC). **Correção:** a fórmula antiga de `ajustesTamanho()` dava −2 de ataque para Grande vs Minúsculo; o livro só concede bônus ao atacar um alvo **maior**, nunca penalidade — agora `ajusteAtaquePorTamanho()` devolve 0 nesse caso. **Ataque:** +1 em CC e CD para cada 2 categorias de diferença ao atacar um alvo maior (o sistema rola contra a Dif 9 + ESQ — a defesa Defender com Técnica fica para o fluxo de defesa da v2.27.0). **Bloqueio:** não é possível bloquear ataques de inimigos 2+ categorias maiores — o chat avisa. **Imenso:** a partir de Imenso, se todos os inimigos à frente dentro do alcance CC forem 3+ categorias menores, ataca todos de uma vez com um só teste de CC — o chat anota e o mestre confirma. **Manobra especial (LB p. 267–268):** regra diferente da de ataque — o alvo maior recebe +1 de precisão na defesa e +1 adicional por categoria acima; o campo de tamanho do alvo no HUD já existia e agora vem preenchido com a diferença de categorias do alvo marcado. As duas regras valem juntas (decisão L2): a de ataque entra na precisão do atacante e a de manobra entra na Dif. A ficha mostra o tamanho (base → efetivo, com a origem) e os ajustes; o HUD reflete os valores derivados sem duplicar nada.

**2. Baika no Jutsu (LB p. 151–152) — poder restrito do clã Akimichi.** Pré-requisito Vigor 6 + Corpulência. **Nv 1:** fica roliço (sem aumento de tamanho — só libera o Nikudan Sensha), custo 1 de chakra. **Nv 4:** Grande, custo 3. **Nv 5:** Enorme, custo 4. **Nv 6:** Imenso, custo 5. A partir do Nv 4, itens e armas crescem junto (os danos das armas não mudam). Ação de movimento, duração contínua — desative para voltar ao tamanho normal. Não pode usar Clone enquanto estiver sob efeito. O modo aparece na parte "Modos" do HUD só para quem tem o poder, com um seletor dos tamanhos que o nível permite (Nv 4 só Grande; Nv 6 Grande, Enorme ou Imenso) e o custo de cada um. **Nikudan Sensha (LB p. 152, Nv 2, pré-requisito Lutador):** ação completa, funciona como atropelar com investida (+1 de precisão), dano de um ataque corporal comum; custo 1 (Sensha) + 1 (Baika) quando o Baika não está ativo — nesse caso o Baika fica ativo até o jogador desativar; o alvo tem direito a teste de Vigor para não ser derrubado (Dif 2 + CC) — anotado no chat. **Bunbun Baika no Jutsu (LB p. 152–153, Nv 3, pré-requisito Lutador):** ação livre, sem custo de chakra (o livro não declara custo); expande braço/perna para Grande — alcance CC 2 m e +1 em Força no dano; +1 de precisão em atropelar, empurrar, agarrar e derrubar; não cumulativo com o bônus de outras manobras; dura até o próximo ataque/manobra (consumido na rolagem). **Choudan Bakugeki (LB p. 152–153, Nv 4, pré-requisitos Corpulência + Resiliência):** ação padrão, alcance Toque, custo 3 de chakra; exige estar no Modo Chou (Controle de Caloria, LB p. 154); dano comum de ataque corpo a corpo +3 de dano base; não pode ser usada com o aumento de tamanho do Baika antes do Nv 7 (Nv 7: pode usar com o aumento; Nv 8+: +1 de bônus de dano adicional por nível de poder com o aumento — +4 no Nv 8, +5 no Nv 9...). **Modo Chou / Controle de Caloria (LB p. 154):** o modo marca o estado (a ativação é pelo clã Akimichi ou pelo item "Controle de Caloria"); deixa de sofrer as penalidades da Resiliência (−5 m no deslocamento) e pode substituir Agilidade pelo dobro do nível do Baika Ninpou no deslocamento (sem o aumento do Baika). Os custos/penalidades de cada nível (Vit, chakra, Força, Fatigado/Exausto/Inconsciente) são aplicados à mão — TODO.

**3. Forma Bijuu (H1 p. 25), Monstro de Água (H1 p. 13) e Yamata no Jutsu (H2 p. 40–41).** **Forma Bijuu:** pré-requisito Controle Total; tamanho Enorme (Nv 8 Imenso, Nv 10 Colossal); o tamanho deriva do modo Jinchuuriki "forma" do item (o sistema já rastreava o modo — agora ele muda o tamanho). **Monstro de Água:** efeito Suiton de Nv 7 (efeitos Suika); pré-requisitos aptidão Suika + Braço de Água; funde-se com a água e vira monstro esférico Enorme; ataques corporais com os benefícios do Braço de Água, com +3 de bônus em Espírito no lugar da Força (decisão L5: o bônus de Força do Hachimon não entra — o ataque não usa mais a Força). O nível é o do poder Suiton (maior nível usado entre os jutsus Suiton do ator). **Yamata no Jutsu:** aptidão restrita do Hebinomichi; pré-requisitos Ocultismo 11, Possessão da Serpente Branca, Hebi Ninpou 5; forma de serpente Enorme (Nv 2 Imenso), bônus em Destreza igual ao de Força e Vigor (entra em CD e nas perícias de Destreza), +1 de Dureza de Corpo (Nv 2: +2); incapaz de usar qualquer arma ou técnica além das do Hebi Ninpou (executadas sem selos e sem penalidade por combate próximo) — o sistema veta a rolagem com aviso (ataque desarmado é permitido). Custo 5 de chakra (Nv 2: 7), ação de movimento, duração contínua.

**4. Membros de Ferro (H2 p. 67–69), Golem de Pedra (H2 p. 73–74), Montaria (H2 p. 76–80) e Divisão Animal (H1 p. 69).** **Membros de Ferro (Jiton II Nv 4, pré-requisito Manto de Areia de Ferro):** membros de Areia de Ferro com tamanho Grande (Nv 8 Enorme); atacar com um membro é teste de CD contra a defesa do alvo, dano (Espírito + bônus de Força por tamanho) ÷ 2 + dano de arma (3; Nv 8: 4; Nv 10: 6); o membro ataca com o tamanho do membro (o bônus de ataque por tamanho usa o tamanho do membro, não o do usuário); custo 1 de chakra por membro, duração sustentada; não podem ser usados em manobras especiais. **Golem de Pedra (Jinton Nv 7):** cria um NPC golem de tamanho Grande (Nv 10 Enorme), dureza 2 × (nível + Espírito ÷ 2) — o dobro da dureza comum do poder; precisões iguais às do personagem com −3 e os modificadores de tamanho; ataque corporal com o dano comum do poder −2; sem mente (imune a Genjutsus e técnicas mentais); pode usar qualquer técnica de Doton. O livro não declara custo de chakra. **Montaria de Argila (Kibaku Nendo Nv 2, pré-requisitos Lidar com Animais 4, ou Ciências Naturais 6, ou Mecanismo 6):** cria um NPC montaria Grande (Nv 5 Enorme), até 2 pessoas (Nv 5: 5), dureza zero e absorção 8 por nível de Arte; custo 5 de chakra. **Divisão Animal (Cachorro Quimera, Rinnegan, H1 p. 69):** quando a Vitalidade chega a zero, em vez de morrer ele se divide em duas criaturas idênticas, de tamanho 1 categoria menor — sem custo de chakra ou ações; repete-se; não pode se dividir abaixo de Médio. O HUD mostra o botão "Dividir" quando a divisão é possível; as cópias começam com a Vitalidade cheia do novo tamanho (decisão L6). **Banshō Ten'in, Chibaku Tensei e Gedō Mazō (H1 p. 72–74):** não estão no catálogo — TODO; só a tabela de custo da atração do Banshō (Pequeno +1, Médio +3, Grande +5, Enorme +7, Imenso +9) já está no sistema para quando o efeito entrar.

**5. Como os poderes de clã são rastreados (decisão de dados).** Os efeitos de clã (Baika Ninpou, Yamata no Jutsu, Controle de Caloria, Suika) não estão em nenhum compêndio — o jogador cria o item à mão na ficha (jutsu ou hijutsu, com o nível do poder/efeito), no mesmo padrão do Juuken. O nível do Baika vive no item "Baika Ninpou"; o do Yamata no talento ou no item "Yamata no Jutsu"; o do Suiton é o maior nível usado entre os jutsus Suiton. A ficha (aba Clã/Hijutsu) e o HUD (lista de poderes) passam a resolver os efeitos desses itens pelo nome (`efeitosDoItemHijutsu()`): o "Baika Ninpou" mostra Baika no Jutsu, Nikudan Sensha, Bunbun Baika, Choudan Bakugeki e Controle de Caloria, cada um com o botão "Usar" quando aplicável; o "Yamata no Jutsu" mostra o efeito do Hebinomichi.

**Como testar no Foundry (5 passos):** 1. Instale a v2.22.0 pelo manifesto; crie um shinobi Akimichi (clã "Akimichi" na Identidade) com um item hijutsu "Baika Ninpou" Nv 6 e a aptidão Lutador: no HUD, a parte "Modos" mostra o Baika com o seletor (Grande, Enorme, Imenso); num shinobi sem o poder, o modo não aparece. 2. Ative o Baika em "Imenso": o chakra cai 5, a ficha mostra o tamanho Imenso e o alcance CC 4 m; desative: volta a Médio e o alcance a 1 m. 3. Marque um inimigo Enorme com T e ataque corpo a corpo: a rolagem vem com +1 de precisão e o chat anota o bônus; marque um inimigo Médio e ataque com um ator Enorme: o chat avisa que o alvo não pode bloquear. 4. Na lista de Poderes do HUD, use o "Nikudan Sensha" (botão Usar): cobra 2 de chakra sem Baika (o Baika fica ativo) e o chat anota o teste de Vigor do alvo; use o "Bunbun Baika" e ataque: o dano vem com +1 de Força e o efeito some após o ataque. 5. Abra a ficha na aba Combate: o resumo mostra o deslocamento com o modificador de tamanho, o alcance CC com o nome do tamanho e a linha de ajustes (Força/Vigor, Furtividade, Intimidar); abra o console (F12): nenhum erro, todos os rótulos em português.

**Arquivos alterados/criados:** `module/config.mjs` (`ajustesTamanho()` corrigido — ataque nunca negativo; `ajusteAtaquePorTamanho()`, `indiceTamanho()`, `tamanhoIdPorNome()`, `podeBloquear()`, `podeAtacarTodosImenso()`, `deslocamentoComTamanho()`, `baikaTamanhoPorNivel()`, `baikaTamanhosDisponiveis()`, `tamanhoFormaBijuu()`, `tamanhoYamata()`, `tamanhoEfetivoDe()`, `CUSTO_ATRAIR_BANSHO`/`custoAtrairBansho()`, `efeitosDoItemHijutsu()`; 4 modos em `MODOS`: baika, monstroDeAgua, yamataNoJutsu, modoChou); `module/data/actor.mjs` (bloco de tamanho no início de `prepareDerivedData()` — Vitalidade com Vigor permanente, Furtividade na perícia, alcance CC, deslocamento com mínimo de 1 m, dureza do Yamata, substituição de Agi do Modo Chou; `derivados.tamanho`; invocação e marionete com o tamanho próprio); `module/documents.mjs` (`nivelBaikaNinpou()`/`itemPoderCla()`/`nivelYamata()`/`temYamata()`/`nivelPoderComum()`/`temControleDeCaloria()`, bônus de tamanho em `rollAtaque()` com as notas de bloqueio e do Imenso, veto do Yamata, ramos de `ativarModo()` para os 4 modos, `podeUsarClone()`, `ativarBunbunBaika()`, `rollNikudanSensha()`, `rollChoudanBakugeki()`, `rollMembrosDeFerro()`, `criarGolemDePedra()`, `criarMontariaArgila()`, `divisaoAnimal()`/`dividirCachorroQuimera()`, `usarEfeitoTamanho()`); `module/hud/combat-hud.mjs` (`_listarModos()` com os 4 modos de tamanho e o seletor do Baika, botões de efeito em `listarPoder()`, `manobraTamanhoPadrao`, `divisaoAnimal`, ações `usarEfeitoTamanho`/`dividirCachorro`); `module/sheets/actor-sheet.mjs` (efeitos do item hijutsu por nome na aba Clã/Hijutsu); `templates/actor-sheet.hbs` (resumo de Combate com tamanho e ajustes); `templates/hud/modos.hbs` (seletor de tamanho do Baika), `templates/hud/poderes.hbs` (botão Usar), `templates/hud/manobras.hbs` (tamanho do alvo pré-preenchido), `templates/hud/kuchiyose.hbs` (bloco Divisão Animal); `lang/pt-BR.json` e `lang/en.json` (14 chaves novas em `SHINOBI.Hud`, idênticas nos dois arquivos); `system.json` (2.22.0); `test-v2220.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **239 pass, 0 fail**).

**TODOs novos da v2.22.0:** Banshō Ten'in, Chibaku Tensei e Gedō Mazō não estão no catálogo (H1 p. 72–74) — o Banshō só tem a tabela de custo pronta; Golem de Terra sem contexto verificado (H2); Joki Boi sem ator de clone no sistema (o clone cresce 1 categoria por rodada até Imenso e explode — sem criação de ator de clone, fica manual); Manto de Areia de Ferro sem rastreamento de ativação (pré-requisito dos Membros de Ferro — o jogador confirma); custos/penalidades por nível do Controle de Caloria aplicados à mão (Vit, chakra, Força, Fatigado/Exausto/Inconsciente); ataque de marionete (`rollAtaqueMarionete`) sem bônus de tamanho; `rollAtaque` assume as defesas padrão (Defender com Técnica fica para a v2.27.0); `podeUsarClone` é só helper (não há roll de Clone no sistema); o custo do Banshō para tamanhos fora da tabela do livro (Minúsculo/Diminuto/Miúdo/Colossal/Incrível) usa o padrão 3 (Médio) — interpretação, a confirmar com o mestre.

## CHANGELOG — v2.21.0 (aptidões como modos ativáveis: Combate Defensivo, Ataque Poderoso, Golpe Atemi + alcance "1 m" no resumo inline)

**Contexto:** direção do usuário, enfileirada após a v2.19.0 — algumas Aptidões serão colocadas como modos também, mas separados, algo parecido com a Investida (ex.: Combate Defensivo, Ataque Poderoso, Golpe Atemi). **Nenhuma regra muda** — só a aplicação automática do que o livro já diz, no mesmo mecanismo dos modos da v2.18.0.

**1. Os três modos de aptidão (regras verificadas nos livros).** **Combate Defensivo** (LB p. 58–60; pré-requisito CC 9): "Declare que está usando esta aptidão antes de executar um ataque corpo-a-corpo ou técnica de alcance toque. Você sofre –2 na precisão de ataque, mas recebe +3 de bônus em Esquiva até seu o próximo turno. Você não pode utilizar Combate Defensivo com manobras ou aptidões de manobra que concedam bônus de precisão, como Rasteira e Investida." **Ataque Poderoso** (LB p. 68–69; pré-requisito CC 7): "Declare que está usando esta aptidão antes de fazer um ataque corpo-a-corpo. Você sofre uma penalidade de –1 na precisão de ataque, mas recebe +1 em bônus de dano. É possível usá-la com Ataque Múltiplo, no primeiro ataque do mesmo, e com outra aptidão de manobra que não conceda bônus de precisão e/ou dano." **Golpe Atemi** (LB p. 70; pré-requisitos Ataque Poderoso e Crítico Aprimorado): "Você mira um ponto vital do alvo quando o ataca, sofrendo -1 de precisão no acerto, mas recebendo +2 de bônus de dano no seu ataque desarmado. Você também recebe esse bônus de dano caso consiga um acerto crítico ao atacar sem qualquer aptidão de manobra. Você não recebe bônus caso o oponente não tenha pontos vitais desprotegidos (caso ele esteja usando uma armadura completa, por exemplo)." **Antes:** as três viviam só como texto na ficha; o jogador aplicava os números à mão. **Depois:** cada uma é um modo ativável na parte "Modos" do HUD (só aparece para quem tem a aptidão — o mesmo esquema da Investida): ativar é uma ação livre (o livro diz só "declare", sem gastar ação); o próximo ataque corpo-a-corpo que se qualifica consome o modo e o sistema aplica a penalidade na precisão e o bônus de dano na base (o bônus de dano soma na base e passa pelo grau — decisão SM4, igual ao +1 da katana do Iaido). Ataque à distância não consome os modos (o modo fica armado). Penalidades dos modos somam até −3 no mesmo teste (LB p. 251): os três juntos (−2−1−1) são limitados a −3 e o chat avisa. O +3 de Esquiva do Combate Defensivo passa a valer até o início do próximo turno do ator (flag com rodada/turno do combate + limpeza no `sincronizarTurno` e no `resetarCena`). O Golpe Atemi também aplica sozinho o +2 de dano no acerto crítico sem aptidão de manobra (sem armar o modo); a exceção da armadura completa não é verificável pelo sistema (não há classificação de armadura completa nos dados) — o bônus aplica e a mensagem avisa que o mestre confirma. **Ataque Poderoso e Golpe Atemi não existiam no catálogo nem no compêndio** (só nas listas de espécies de Kuchiyose): entraram nos dois — o catálogo passa de 53 para **55 aptidões** e o compêndio foi regenerado (`gerar-aptidoes.mjs`).

**2. Exclusividade: Combate Defensivo × Investida.** O livro veta a combinação (LB p. 58–60). **Antes:** o veto existia só na rolagem da Investida (sem o +1 com a postura defensiva + aptidão, v2.18.0). **Depois:** o HUD bloqueia os dois lados — não dá para armar o modo com a Investida armada, nem armar a Investida com o modo ativo (aviso com a fonte, sem gastar a ação). Ataque Poderoso e Golpe Atemi **combinam** com a Investida (o livro só veta o Combate Defensivo): o `rollInvestida()` repassa se o ataque é desarmado, então os dois aplicam no ataque da Investida.

**3. O que NÃO virou modo.** **Lutar na Defensiva** e **Defesa Total** (LB p. 265) são posturas, não aptidões — já existiam no sistema (`definirPostura("defensiva"/"defesaTotal")`) e continuam como posturas. **Chute Giratório** (LB p. 71) depende da manobra Ataque Giratório, que não existe no sistema — TODO. **Golpe Caratê** (LB p. 70) é benefício passivo (o ataque desarmado ignora até 2 de dureza de corpo) — não é declaração. **Rasteira, Ataque Atordoante, Chute Inverso, Contragolpe, Derrubar/Desarme Agressivo, Seguir Sombra, Soco Agarrado, Soco em Gancho, Ataque Múltiplo, Ataque Progressivo, Arremessar, Apanhar Objetos e Bloquear Arma** são ações únicas, reações ou modificadores de manobras específicas — não são modos. **Voadora** (LB p. 72) é variante da Investida — TODO da v2.18.0, não desta versão.

**4. Correção: Lutar na Defensiva com Combate Defensivo dá +3 de Esquiva.** Regra: LB p. 265 — "A aptidão Combate Defensivo melhora os benefícios de lutar defensivamente (-2 de precisão de ataque para receber +3 de bônus de Esquiva)". **Antes:** `bonusPosturaEsquiva("defensiva")` devolvia sempre +2 (a penalidade de precisão já respeitava a aptidão, mas o bônus de Esquiva não). **Depois:** a ESQ efetiva (`habilidadeEfetiva("esq")`, usada na Dif) soma o complemento até +3 quando a postura é defensiva e o ator tem a aptidão — o mesmo padrão do Reflexos (+1 ESQ só na efetiva). O bônus do modo (+3) e o da postura (+3 com a aptidão) são o mesmo bônus, da mesma fonte — não acumulam: vale o maior (+3).

**5. Correção: alcance "1 m" no resumo inline da arma corpo a corpo.** Achado da conferência da prévia v2.20.0: a Chokutō mostrava "Dano de Arma +4 · Tipo Corte · Crítico 15-16" sem alcance, porque o campo de alcance dela na tabela é "—" e o `resumoEquipamento()` o omitia. **Antes:** arma corpo a corpo sem alcance na tabela não mostrava alcance. **Depois:** mostra o alcance corpo a corpo da ficha, derivado do tamanho (`derivados.alcanceCC`, LB p. 271–272 — o mesmo valor que a aba Combate já usa): "Alcance 1 m" (Médio) ou "Alcance 2 m" (Grande). Armas com alcance na tabela (ex.: Lança 10 m, Kunai 15 m) continuam mostrando o valor da tabela; o alcance do próprio item, quando preenchido, prevalece.

**Como testar no Foundry (5 passos):** 1. Instale a v2.21.0 pelo manifesto e arraste "Combate Defensivo", "Ataque Poderoso" e "Golpe Atemi" do compêndio Aptidões de Combate para um shinobi (são 55 aptidões agora): no HUD, a parte "Modos" mostra os três; num shinobi sem elas, a parte não mostra nada. 2. Ative "Combate Defensivo" e faça um ataque corpo a corpo: a rolagem vem com −2 de precisão e o chat mostra a nota do modo; depois do ataque, a Dif de Esquiva do personagem sobe +3 até o início do próximo turno dele. 3. Ative "Ataque Poderoso" e "Golpe Atemi" e ataque desarmado: a rolagem vem com −2 de precisão e +3 de dano na base (o dano final é base × grau); ataque com uma arma com o Golpe Atemi armado: o modo não é consumido. 4. Com o "Combate Defensivo" ativo, tente armar a Investida: o HUD avisa que não combina e não arma; cancele o modo e arme a Investida: funciona. 5. Abra a ficha na aba Equipamentos: a Chokutō mostra "Alcance 1 m" no resumo inline; abra o console (F12): nenhum erro, todos os rótulos em português.

**Arquivos alterados/criados:** `module/config.mjs` (Ataque Poderoso e Golpe Atemi no catálogo; 3 modos em `MODOS`; `efeitosModosAptidaoAtaque()`, `esquivaCombateDefensivoValida()`; texto da ativação do Combate Defensivo atualizado); `packs/aptidoes-combate.db` (regenerado — 55 entradas); `gerar-aptidoes.mjs` (sem mudança — só rodado); `module/documents.mjs` (ramos de `ativarModo`, consumo dos modos em `rollAtaque()`, cláusula de crítico do Golpe Atemi, `ehManobraEspecial`/`desarmado` em `rollManobraEspecial()`/`rollInvestida()`, complemento de Esquiva em `habilidadeEfetiva()`, `_registroCombateAtual()`/`_esquivaCombateDefensivoAtiva()`, alcance derivado em `resumoEquipamento()`); `module/hud/combat-hud.mjs` (`_listarModos()` com os modos de aptidão, bloqueio Combate Defensivo × Investida em `#onModo`/`#onModoInvestida`, limpeza do +3 em `sincronizarTurno()`/`resetarCena()`, `desarmado` no ataque da Investida); `templates/hud/modos.hbs` (comentário com as fontes); `system.json` (2.21.0); `test-v2210.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **122 pass, 0 fail**).

**TODOs novos da v2.21.0:** Chute Giratório como modo depende da manobra Ataque Giratório, que não existe no sistema; Voadora como variante da Investida (LB p. 72) continua como TODO da v2.18.0; armadura completa do Golpe Atemi não é verificável (sem classificação de armadura completa nos dados) — o mestre confirma; o +1 de dano do Ataque Poderoso no dano do Agarrar Agressivo/Desarme Agressivo não entra (a manobra especial não leva bônus de dano — o mestre decide); o +3 de Esquiva marcado fora de combate expira quando o combate começa (sem rodada/turno para comparar).

## CHANGELOG — v2.20.0 (recursos extras gerenciáveis no HUD + custos alternativos + aba de Equipamentos dividida + Golpear desarmado com modificadores)

**Contexto:** direção do usuário, enfileirada após a v2.19.0 — (1) no HUD de combate deve haver os recursos extras administráveis; (2) ao usar alguns jutsus em específico, alguns hijutsus têm a opção de gastar algo além de chakra — como o Akimichi e Kami Ninpou; (3) a aba de Equipamentos deve ser dividida como as divisões são feitas no livro; e (4) o Golpear desarmado no HUD deve refletir o modificador em uso (ex.: "potências da besta") em vez do desarmado básico. **Nenhuma regra muda** — só gestão no HUD, opção de pagamento e organização/exibição.

**1. Recursos extras gerenciáveis no HUD.** Regra: os recursos extras já eram atrelados à fonte desde a v2.17.0 (ex.: Chakra Senjutsu ← Senjutsu, PK ← Kamijutsu, Corações do Jiongu ← Jiongu); o HUD só mostrava PS e PK como texto, sem controle, e não mostrava Senjutsu, Kujaku nem Jiongu. **Antes:** parte "recursos" do HUD com Vitalidade/Chakra/Absorção + Recurso Extra genérico + PS e PK só como texto. **Depois:** todos os recursos extras ativos (máx. > 0) aparecem na parte "recursos" com barra, valor atual/máximo e botões **Gastar −1 / Recuperar +1** (travados em 0/máx.): Chakra Senjutsu (GAS p. 16–20), Pontos Kami (H1 p. 57–61), Corações do Jiongu (H2 p. 53–57), Pontos de Saúde Kujaku (H2 p. 15–16), Pontos Suika (H1 p. 10–13) e o Recurso Extra genérico quando tem nome. O débito ao usar as habilidades que os consomem já existia (ex.: PK na Revitalização dos Papéis); os botões servem para acompanhar o gasto à mão. Arquivos: `templates/hud/recursos.hbs`, `module/hud/combat-hud.mjs` (`context.recursosExtras`, ação `ajustarRecurso`), `module/documents.mjs` (`ajustarRecursoEspecial()`, `gastarRecursoEspecial()`), `lang/pt-BR.json` e `lang/en.json` (chaves novas `RecursosExtras`, `Gastar`, `Recuperar`, `PontosKujaku`, `CoracoesJiongu`; arquivos continuam idênticos).

**2. Custos alternativos — Akimichi.** Regra verificada no Livro Básico p. 150–151 (Corpulência): "os Akimichi podem queimar as calorias acumuladas e transformá-las em chakra, pagando 2 pontos de Vitalidade para cada 1 ponto de chakra durante a execução de uma técnica." **Antes:** toda técnica debitava só chakra (`ShinobiItem.usar()` → `gastarChakra()`). **Depois:** para o clã Akimichi, o HUD (parte "poderes") mostra a caixa **"Queimar calorias (2 Vit = 1 chakra)"**; com ela marcada, o custo de chakra da técnica é pago em Vitalidade (2 Vit por 1 chakra), direto — sem passar pela Absorção (custo não é dano, LB p. 135–136) — e o chat da rolagem informa o pagamento. Sem Vitalidade suficiente, avisa e a técnica nem começa (mesmo padrão do "Sem Chakra"). Só o custo de chakra converte: um `custoVitalidade` do item (ex.: Jinchuuriki) continua debitado separadamente. O botão "Rolar" passa a desabilitar pela Vitalidade quando a caixa está marcada. A ativação segue a convenção do sistema (ATIVACOES_RESTRITAS, `em: "cla"`, sinal "Akimichi"). Arquivos: `module/documents.mjs` (`temCorpulencia()`, `pagarVitalidade()`, opção `pagarComVitalidade` em `usar()`), `module/hud/combat-hud.mjs` (contexto `temCorpulencia`/`queimarCalorias`, leitura da caixa em `#onUsarJutsu`), `templates/hud/poderes.hbs`, `lang/pt-BR.json` e `lang/en.json` (chave nova `QueimarCalorias`).

**3. Custos alternativos — Kami Ninpou (Pontos Kami).** Regras verificadas no Livro de Hijutsus 4.1.b: Anjo de Papel — "Voar: ao custo de 2 Pontos Kami e uma ação parcial, você é capaz de criar suas asas, adquirindo a perícia Voo, com nível igual ao valor de Espírito (ou Arte)" e "Voo Rápido: ao custo de 1 Ponto Kami, você é capaz de realizar a manobra corrida substituindo a perícia Atletismo por Espírito (ou Arte)" (H1 p. 59); Shikigami no Mai Nv 2 — "Afastar Seguro: ao custo de 4 Pontos Kami e uma ação livre, você pode se deslocar com sua ação de movimento para se afastar de um inimigo corpo a corpo sem receber ataque oportuno" (H1 p. 61); Emissário Divino — "Primeiro Estágio: [...] custo de 10 Pontos Kami" e "Segundo Estágio: [...] custo de 12 Pontos Kami" (H1 p. 59–60); a Explosão Final não tem custo em PK declarado. **Antes:** os custos em PK viviam só no texto da descrição dos efeitos; nenhum botão debitava PK. **Depois:** os três efeitos ganharam o campo estruturado `custosPk` no catálogo (gerado de `pesquisa-v280-b.json` via `gerar-efeitos-hijutsu.mjs` — o `.mjs` continua gerado, nunca editado à mão) e cada sub-efeito vira um botão **"Usar (N PK)"** na lista de efeitos do hijutsu no HUD, que debita os PK e posta o efeito no chat. Voar cria as asas (sustentado — perícia Voo = Espírito; o livro permite Arte como perícia-chave, e o sistema usa Espírito, padrão, com Arte a cargo do mestre) e o botão "Recolher as asas" encerra o efeito; Voo Rápido exige as asas criadas e faz a próxima Corrida usar Espírito no lugar de Atletismo (integrado em `rollCorrida()` e, por ele, na Investida); o Emissário Divino segue a sequência do livro — o 2º estágio exige o 1º e a Explosão Final exige o 2º (a interrupção entre estágios, que desfaz a técnica, é tratada pelo mestre). Sem PK suficiente, avisa e não debita. Os demais pré-requisitos (Shikigami no Mai, Fuuinjutsu 8, etc.) vivem no texto do efeito — o sistema só verifica o nível do Kamijutsu, como os outros efeitos. Arquivos: `pesquisa-v280-b.json` (campo `custosPk` nos 3 efeitos), `gerar-efeitos-hijutsu.mjs` (passthrough do campo), `module/efeitos-hijutsu.mjs` (regenerado — 303 efeitos, sem mudança de conteúdo além do campo), `module/documents.mjs` (`usarEfeitoPk()`, `recolherAsas()`, `estadoKami()`, flags `anjoDePapelVoar`/`emissarioDivinoEstagio`/`vooRapido`), `module/hud/combat-hud.mjs` (ação `usarEfeitoPk`, `context.estadoKami`), `templates/hud/poderes.hbs`, `lang/pt-BR.json` e `lang/en.json` (chaves novas `Usar`, `RecolherAsas`, `AsasCriadas`, `Voo`).

**4. Aba de Equipamentos dividida como no livro.** Regra: Livro Básico cap. 6 — 6.3 Armas (p. 127–134, tabelas p. 137–139), 6.4 Armaduras e Trajes (p. 135–136, tabela p. 139), 6.5 Itens e Serviços (tabela p. 140); Guia Avançado — Armas de Fogo (p. 56–58) e Ferramentas Shinobi Utilitárias (p. 59–60, p. 70). **Antes:** uma lista genérica "Equipamentos" (só × quantidade e compartimentos) + as seções Armas de Fogo e Ferramentas Utilitárias. **Depois:** a aba tem 5 seções — **Armas**, **Armaduras e Trajes**, **Itens e Serviços**, **Armas de Fogo** e **Ferramentas Utilitárias** — e cada item cai na seção certa pelo tipo/categoria (`secaoEquipamento()`): armas de Golpear (Leve/Mediana/Longa/Pesada/Arremesso/Disparo) + Explosivo + Arma Especial; armaduras e trajes pelo tipo; o resto em Itens e Serviços. Nenhum dado de item muda — só a organização da exibição. A conta de compartimentos continua somando todos os equipamentos. Arquivos: `module/documents.mjs` (`secaoEquipamento()`), `module/sheets/actor-sheet.mjs` (contextos `equipamentosArmas`/`equipamentosArmaduras`/`equipamentosItens`), `templates/actor-sheet.hbs`, `lang/pt-BR.json` e `lang/en.json` (chaves novas `Armas`, `ArmadurasTrajes`, `ItensServicos`, `SemArmas`, `SemArmaduras`, `SemItensServicos`; chave morta `SemEquipamentos` removida).

**5. Informações básicas inline em cada linha de item.** Direção do usuário: sem abrir o item, a linha mostra os dados principais daquele tipo. **Armas:** Dano de Arma, alcance, tipo de dano (Corte/Esmagamento/Perfuração/Fogo) e crítico — tipo e crítico vêm da Tabela de Armas (LB p. 137–139); arma feita à mão sem entrada na tabela mostra só o dano e o alcance do próprio item (nada inventado). **Armaduras e Trajes:** absorção e penalidade (LB p. 135–136). **Itens e Serviços:** só os campos preenchidos — dano, alcance (ex.: alcance de área de um utilitário), absorção, preço e bônus. Armas de fogo e ferramentas já mostravam o resumo inline nas próprias seções (v1.2.0/v1.3.0) e não mudam. Arquivos: `module/documents.mjs` (`resumoEquipamento()`), `templates/actor-sheet.hbs`, `lang/pt-BR.json` e `lang/en.json` (chave nova `Critico`; `DanoArma`, `Alcance`, `Tipo`, `Absorcao`, `Penalidade`, `Preco` e `Bonus` já existiam).

**6. Golpear desarmado com modificadores.** Regras verificadas: desarmado básico — dano não-letal (LB p. 130), Punho de Ferro com dano de arma 1 (For 8→2, 10→3, 12→4 máx., LB p. 58–60) e "Não vale para ataques desarmados com dano de arma próprio (ex.: Juuken, Potência da Besta do Jinchuuriki)"; Juuken — "Dano Base de Ataque Corporal - Juuken: (Destreza ÷ 2) + (1 de Dano de Arma)", com dano de arma 2/3/4 nos níveis 4/5/6 (máx.), golpes sempre com as mãos, dano letal, ignorando metade da dureza de corpo passiva (máx. 2 ignorados), e "Para utilizá-lo, o usuário precisa estar com o Byakugan ativo" (LB p. 157–158); Potência da Besta — dano base (Espírito ÷ 2) + dano de arma (1; Jinchuuriki 4→2, 5→3, 6+→4), técnica geral do Jinchuuriki Nv 2+ (H1 p. 26), com a Potência da Besta Maior somada no Modo/Forma Bijuu; Nekozume (Garras de Gato) — dano de arma (2/3/4 nos níveis 4/5/6 do Aoi Katon) + ½ Espírito, tipo corte, sustentado, 4 de chakra para ativar (GAS p. 100). **Antes:** sem arma equipada, o botão do HUD mostrava "Desarmado (CC)" e o dano era sempre (For÷2) + Punho de Ferro. **Depois:** sem arma equipada, o ataque corporal mostra a forma desarmada em uso — **Desarmado** (básico), **Juuken (Punho Gentil)**, **Potência da Besta** ou **Nekozume (Garras de Gato)** — com o dano calculado da forma; quando há mais de uma forma disponível, um seletor na parte "ataques" troca a forma (a escolha fica gravada no ator). A troca para Nekozume cobra os 4 de chakra da ativação uma só vez (o botão antigo do Nekozume não cobra de novo quando as garras já são a forma em uso). A Investida com forma desarmada usa o dano base da forma (opção `danoBase` em `rollInvestida()`). O Hachimon já entrava no desarmado básico pela Força dobrada no dano (`danoBaseCorporal()`, v2.18.0) e o Manto Bijuu pela Força aplicada na ficha — nada a mais a fazer nesses dois. Arquivos: `module/config.mjs` (`danoArmaJuuken()`), `module/documents.mjs` (`juuken()`, `ataquesDesarmadosDisponiveis()`, `ataqueDesarmado()`, `selecionarAtaqueDesarmado()`, `rollInvestida({ danoBase })`, `rollNekozume` sem cobrança dupla), `module/hud/combat-hud.mjs` (contexto `ataqueDesarmado`/`ataquesDesarmados`, `_onRender` com o change do seletor, `#onAtacarCC` com a forma), `templates/hud/ataques.hbs`, `lang/pt-BR.json` e `lang/en.json` (chave nova `Hud.AtaqueDesarmado`).

**Como testar no Foundry (5 passos):** 1. Instale a v2.20.0 pelo manifesto e abra o HUD de um shinobi com Chakra Senjutsu e PK (ex.: um Kamijutsu com Senjutsu): na parte de recursos, os extras aparecem com barra e botões "Gastar −1 / Recuperar +1" — gaste 1 PK e veja o valor cair, sem sair do máx./mín. 2. Num Akimichi, marque "Queimar calorias" na parte de poderes e use um jutsu de custo 2: a Vitalidade cai 4 e o chakra não muda (o chat informa o pagamento); desmarque e use de novo: o chakra cai 2. 3. Num Kamijutsu com PK, abra os efeitos do hijutsu e use "Voar (2 PK)": os PK caem 2 e aparece "Asas criadas — Voo N"; use "Voo Rápido (1 PK)" e arme a Investida: a Corrida rola com Espírito; use "Afastar Seguro (4 PK)" e veja os PK caírem 4. 4. Abra a ficha na aba Equipamentos: as seções Armas, Armaduras e Trajes e Itens e Serviços aparecem separadas (com Armas de Fogo e Ferramentas abaixo); a Katana mostra "Dano de Arma +3 · Alcance — · Tipo Corte · Crítico 15-16" e a armadura "Absorção N · Penalidade −N" sem abrir o item. 5. Num Hyuuga com Juuken e Byakugan ativo (ou Jinchuuriki Nv 2+), sem arma equipada: o botão de ataque corporal mostra "Juuken (Punho Gentil) (CC)" (ou "Potência da Besta (CC)") e o seletor troca para "Desarmado" — o dano da rolagem muda conforme a forma; abra o console (F12): nenhum erro, todos os rótulos em português.

**Arquivos alterados/criados:** `pesquisa-v280-b.json` (campo `custosPk` nos 3 efeitos Kamijutsu); `gerar-efeitos-hijutsu.mjs` (passthrough do campo); `module/efeitos-hijutsu.mjs` (regenerado — 303 efeitos, só o campo novo); `module/config.mjs` (`danoArmaJuuken()`); `module/documents.mjs` (recursos extras, Corpulência, efeitos PK, formas desarmadas, `secaoEquipamento()`, `resumoEquipamento()`, `rollInvestida({ danoBase })`, `rollCorrida({ usarEspirito })`); `module/hud/combat-hud.mjs` (contextos e ações novos, `_onRender`); `module/sheets/actor-sheet.mjs` (grupos de equipamentos); `templates/hud/recursos.hbs`, `templates/hud/ataques.hbs`, `templates/hud/poderes.hbs`, `templates/actor-sheet.hbs`; `lang/pt-BR.json` e `lang/en.json` (18 chaves novas, 1 morta removida; arquivos continuam idênticos — 251 chaves no topo); `system.json` (2.20.0); `test-v2200.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **164 pass, 0 fail**).

**TODOs:** (1) Aoi Katon 7+: dano de arma da Garra Felina não consta no livro (GAS p. 100–102 só lista 4→2, 5→3, 6→4) — o Nekozume não aparece como forma desarmada nem rola acima de Nv 6; o mestre decide. (2) Voo Rápido usa Espírito (padrão do Kami Ninpou); se o jogador usa Arte como perícia-chave, o mestre aplica Arte no lugar — o sistema não guarda a escolha da perícia-chave. (3) Dano retirado dos PK em vez da Vitalidade (Shikigami no Mai Nv 1, H1 p. 60–61) continua manual: o sistema não aplica dano sozinho; o jogador usa os botões −/+ do PK no HUD. (4) Armas naturais do Juuinka Segundo Estágio (asas do Selo do Céu, dano de arma 3; cauda do Selo da Terra, dano de arma 5, H1) não viraram forma desarmada: o sistema não guarda qual selo (Céu/Terra) o personagem tem. (5) Baika no Jutsu/tamanho: o aumento de tamanho muda a Força (+1, benefício do tamanho Grande) e o jogador aplica na ficha — a automação da regra de tamanho está enfileirada para a v2.22.0. (6) Itens e Serviços do compêndio: o compêndio Equipamentos só tem 2 armaduras e 2 armas especiais — os itens genéricos do LB p. 140 (algemas, corda, kits, etc.) são criados à mão; nenhum item foi inventado. (7) Restam os TODOs das versões anteriores.

## CHANGELOG — v2.19.0 (retrato e token no mesmo espaço, com interruptor)

**Contexto:** direção do usuário — desde a v2.15.0 o retrato e o token ficavam lado a lado no cabeçalho, ocupando dois espaços (80 px + 56 px + rótulos). Ele pediu que ocupem o mesmo espaço, com um botão interruptor que troca entre elas de forma sutil. **Nenhuma regra muda** — só apresentação do cabeçalho.

**Antes:** dois botões lado a lado — Retrato (80×80, quadrado, `data-action="editarRetrato"`) e Token (56×56, redondo, `data-action="editarToken"`), cada um com seu rótulo embaixo. **Depois:** um só espaço de imagem (80×80) no cabeçalho. Por padrão ele mostra o retrato (quadrado); o interruptor embaixo — uma pílula pequena `Retrato | Token`, com a opção ativa em preto e a inativa em cinza — troca para o token (redondo, 80×80) e vice-versa. Clicar na imagem exibida abre o FilePicker daquela imagem: com o retrato na tela, edita o retrato (`actor.img`); com o token na tela, edita o token (`prototypeToken.texture.src`). Sem token próprio, o espaço do token mostra o retrato (mesmo fallback do Foundry — `tokenImg = prototypeToken.texture.src || actor.img`). A escolha retrato/token é só da sessão (campo `_mostrarToken` na instância da ficha, padrão retrato): não é gravada no ator, não muda o token no mapa nem o retrato, e abrir a ficha de novo volta para o retrato. Referência: D&D 5e do Foundry, que alterna retrato/token no mesmo espaço.

**Como testar no Foundry (5 passos):** 1. Instale a v2.19.0 pelo manifesto e abra a ficha: o cabeçalho tem UM espaço de imagem (retrato) com uma pílula pequena "Retrato | Token" embaixo, "Retrato" em destaque. 2. Clique na pílula: a imagem vira o token (redondo) e "Token" passa a ficar em destaque; clique de novo e volta o retrato. 3. Com o retrato na tela, clique na imagem e escolha outra no FilePicker: só o retrato muda (o token continua o mesmo). 4. Troque para o token, clique na imagem e escolha outra: só o token muda (veja no mapa ao arrastar o ator para a cena); crie um ator novo sem tocar no token: o espaço do token mostra o retrato. 5. Feche e reabra a ficha: volta mostrando o retrato; abra o console (F12): nenhum erro, todos os rótulos em português.

**Arquivos alterados/criados:** `templates/actor-sheet.hbs` (um só espaço de imagem + interruptor); `module/sheets/actor-sheet.mjs` (`_mostrarToken`, `context.mostrarToken`, ação `alternarImagem`); `styles/sistema.css` (layout de um espaço + pílula do interruptor; regra `.rotulo-imagem` removida); `lang/pt-BR.json` e `lang/en.json` (chave nova `AlternarImagem`; arquivos continuam idênticos); `system.json` (2.19.0); `test-v2190.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **53 pass, 0 fail**).

**TODOs:** nenhum novo nesta versão (restam os da v2.18.0).

## CHANGELOG — v2.18.0 (HUD reorganizado por ataque e por ação — LB p. 254–268, 273, 40–41, 90, 156–157, 181–183, 202–207, 239, 275–278; GAS p. 16–20, 23–30, 86, 98; H1 p. 22, 41–42, 54–61, 75–78, 109; H2 p. 85–86, 92–96, 101–102)

**Contexto:** direção do usuário — o HUD mostrava as 36 manobras numa lista única, os botões de Golpear escreviam "Golpear — nome da arma", a Investida era um botão solto que não rolava a Corrida nem aplicava a penalidade de defesa, as aptidões "modo" (Sharingan etc.) não tinham lugar próprio, o flanqueio dependia de o jogador lembrar de marcar uma caixa, a névoa não fazia nada sozinha, as condições eram um estado global (um Fintado valia para todo mundo) e cada ação pedia os dados do alvo à mão. **Nenhuma regra muda** — só organização do HUD, automação do que o livro já define e exibição. O que o livro não define virou TODO (ver o fim desta entrada).

**1. Ataques divididos em Corpo a Corpo e A Distância, só com o nome da arma.** Regra: Golpear (LB p. 263), dano-base corporal `(Força ÷ 2) + dano da arma` e à distância `(Destreza ÷ 2) + dano da arma` (LB p. 257). Antes: um botão "Golpear (CC) — Katana" e um "Ataque à Distância (CD) — Arco Longo" na parte Ações. Depois: parte nova **Ataques** (`templates/hud/ataques.hbs`) com dois grupos — **Corpo a Corpo** e **A Distância** — e cada botão mostra só o nome da arma equipada ("Katana (CC)", "Arco Longo (CD)"); desarmado mostra "Desarmado (CC/CD)" e usa o dano desarmado (com Punho de Ferro, quando houver). A arma equipada continua definindo o botão (v2.15.0); os botões rolam CC/CD como antes. Arquivos: `templates/hud/ataques.hbs` (novo), `templates/hud/acoes.hbs` (a seção de ataques saiu de lá), `module/hud/combat-hud.mjs` (parte `ataques`).

**2. Seções de Poderes e Utilitários.** Antes: a parte de ferramentas se chamava "Ferramentas Utilitárias" e os poderes não tinham divisão por tipo de coisa. Depois: a parte de ferramentas passa a se chamar **Utilitários** (`SHINOBI.Hud.Utilitarios`) — ferramentas e itens utilitários do personagem, com botões de usar — e os poderes continuam na parte **Poderes** (jutsus/hijutsus com custo e botão Rolar). Nada foi duplicado nem mudou de regra: só o nome da seção e o veto da Investida nos botões (item 6). A classificação por tipo de coisa é automática (item 4): `tipoUsoItem(item)` (`module/config.mjs`) deriva o tipo das propriedades do item — jutsu/hijutsu → `poder`; equipamento com `ferramentaId` → `utilitario`; com `armaFogoId` → `armaFogo`; categoria Arremesso/Disparo → `distancia`; Leve/Mediana/Longa/Pesada → `corpoACorpo`; sem classificação clara → `outro` (sem botão no HUD — TODO registrado abaixo). Um item novo arrastado do compêndio já cai no lugar certo sozinho.

**3. Divisão por tipo de ação.** Regra: ações por turno — 1 Padrão + 1 Movimento + 1 Parcial + Livres/Reações ilimitadas, OU 1 Completa (Padrão+Movimento) + 1 Parcial + Livres/Reações (LB p. 254–255). Antes: as 36 manobras numa lista única na parte Manobras. Depois: a parte Manobras é agrupada por **Padrão, Movimento, Parcial, Completa, Livre, Reação e Postura** (`templates/hud/manobras.hbs` reescrita), e cada manobra aparece sob o tipo de ação que ela consome, derivado do catálogo (`MANOBRAS_DETALHES.acaoBase` → `grupoAcaoDeTexto`, `module/config.mjs`). O rastreamento de ações continua o mesmo (`acoesGastas` — Padrão/Movimento/Parcial/Completa — sem segundo contador); Avaliar, Auxiliar Aliado e Prestar Ajuda passaram a marcar a ação gasta conforme a categoria do botão clicado (como o Fintar já fazia). A Reação só tem o Antecipar, que já é botão de defesa na parte Ações — o grupo Reação traz só a nota apontando para lá (sem duplicar o botão). A Postura (Lutar na Defensiva / Defesa Total) continua como seção de declarações; a Defesa Total aparece também no grupo Padrão, porque a classificação por ação a coloca lá (`acaoBase` "Padrão") — a postura atual continua sendo mostrada no grupo Postura.

**4. Ações que mudam de categoria com Aptidões (mecanismo genérico).** Regra: **Ponto Cego** — "Finta como ação de movimento (normal: ação padrão)" (LB p. 58–60); **Iaido — Corte Rápido** — "poderá realizar uma Finta como uma ação livre" logo após sacar a espada (H1 p. 77); **Avaliador do Perigo** — Avaliar com ação de movimento e +2 (GAS p. 23–30); **Auxiliador Especialista** — Auxiliar Aliado com ação de movimento (GAS p. 23–30); **Utilitarista Rápido** — ação com Ferramenta que custaria ação padrão pode ser feita com ação de movimento (GAS p. 23–30); **Técnica Acelerada** — executar uma técnica de ação padrão como ação de movimento (LB p. 58–60, caso de poder, extensão documentada). Antes: o Fintar só aparecia como ação padrão. Depois: o mecanismo é uma tabela genérica `MUDANCAS_CATEGORIA_ACAO` (`module/config.mjs`) — "aptidão X adiciona a categoria Y à manobra Z" — e `categoriasAcaoManobra(manobraId, flags)` devolve a categoria base + as adições conforme as aptidões do ator. O HUD mostra o Fintar nas duas (ou três) categorias quando o jogador tem a aptidão: Padrão sempre; Movimento com Ponto Cego; Livre com Iaido (com a condição "logo após sacar a espada", que o HUD não verifica sozinho — o jogador/mestre confirma). O limite de **1 finta por rodada por jogador** (LB p. 263) continua controlado pelo contador `fintarUsada` (aviso, sem bloqueio). Sem Ponto Cego, o Fintar fica só na categoria original (Padrão). Avaliar e Auxiliar Aliado aparecem também no grupo Movimento com as respectivas aptidões. Outras aptidões do mesmo tipo podem usar a mesma tabela sem mudar o código.

**5. Manobras fora do HUD (não do sistema).** As manobras muito específicas/situacionais saíram da exibição do HUD — continuam no catálogo (`MANOBRAS_DETALHES`, `module/config.mjs`), na ficha (aba Combate) e no compêndio; só não têm botão no HUD. Lista (`MANOBRAS_FORA_DO_HUD`):
- **Amarrar** — exige Kousen (LB p. 132): só contra alvo desprevenido/indefeso (ou fintado, com Des 12), com projéteis amarrados no inventário; situacional demais para o HUD.
- **Puxar Projétil** — mesma ação do arremesso com Kousen (LB p. 132): não é uma ação separada.
- **Criar Arma** — é um efeito de poder (Ninpou/Doton/Suiton Nv 2+, LB p. 95–96): usa-se pelo poder, não como manobra.
- **Superar Técnica** — só após um Anular bem-sucedido (LB p. 266–267): não é uma ação que o jogador escolhe sozinho.
- A ficha (aba Combate) não tem botões no catálogo de manobras — só o resumo de postura. Ou seja, tirar essas manobras do HUD as deixa sem botão de uso na interface (só via macro); o mestre decide.

**6. Investida como modo de ação completa (com vetos).** Regra: "Com uma ação completa, você pode usar a manobra Corrida (Atletismo, mínimo de 3m) para avançar em linha reta e, no fim do movimento, fazer um único ataque corpo-a-corpo ou usar uma manobra especial (atropelar, derrubar ou empurrar). Você recebe +1 no teste de ataque, devido ao impulso, mas sofre penalidade de –1 na precisão de defesa até o início de seu próximo turno, porque sua guarda fica aberta." (LB p. 263–264). Corrida: "você pode correr mais rapidamente gastando uma ação completa. Faça um teste de Atletismo. Seu deslocamento é aumentado em 1m vezes o resultado de seu teste." (LB p. 38, perícia Atletismo). Antes: o botão "Investida" chamava `rollInvestida` sem rolar a Corrida nem aplicar a penalidade de defesa. Depois: a Investida é um **modo** na seção **Ações Completas** (grupo Completa da parte Manobras) — armar o modo rola a Corrida (Atletismo; mínimo 3 m em linha reta, senão o modo não arma — aviso, sem bloqueio) e mostra a distância alcançável (`rollCorrida`, `module/documents.mjs`); a ação completa (Padrão + Movimento) é marcada como gasta. O ataque em si é feito com o Golpear (parte Ataques) ou com Atropelar/Derrubar/Empurrar — que consomem o modo com **+1 no acerto** e aplicam **−1 na defesa até o início do próximo turno** (`penalidadeInvestida`, limpa em `sincronizarTurno`). A seção de Ações Completas nasce só com a Investida: as outras duas ações completas do catálogo (Golpe de Misericórdia e Recuar) não funcionam como modos ativáveis — ficam no mesmo grupo como botões normais. **Vetos com o modo ativo** (`vetoInvestida`, `module/config.mjs`): enquanto a Investida estiver armada, as ações incompatíveis ficam desabilitadas no HUD (botão `disabled` + motivo no `title`) e o handler avisa e não executa — as compatíveis continuam. Lista verificada nos livros:
- Técnicas/poderes em geral — vetados (LB p. 263–264: "Não pode ser usada com técnicas de toque, salvo se a técnica disser o contrário"). Exceções explícitas do livro: **Lâmina de Raios Nv 5+** (LB p. 109: "Você pode atacar com essa técnica usando a manobra Investida para receber +2 de bônus de dano") e **Tsunoori / Investida do Chifre** (H1 p. 41–42, Gobi: "Ataca avançando com a manobra Atropelar"). O +2 de dano da Lâmina de Raios e o ataque oportuno da guarda aberta ainda não são aplicados (TODO).
- Ataques à distância (incluindo disparo de arma de fogo e ataque da marionete) — vetados (LB p. 263–264: o ataque é corpo a corpo; H2 p. 101–102: marionetes não podem usar a Investida).
- Manobras de ação Padrão ou Movimento — vetadas (a ação completa já gastou as duas, LB p. 254–255). Liberadas: as da própria Investida (Golpear, Atropelar, Derrubar, Empurrar), as de ação Parcial (Rebater Projétil, Defender com Técnica, Sacar Arma), as Livres (Ataque Oportuno, Atrasar Iniciativa, Fintar com Iaido) e as Reações (Bloqueio, Antecipar).
- **Defesa Total** — vetada (LB p. 265: "Desiste dos ataques do turno"). **Lutar na Defensiva** — vetada só com **Combate Defensivo** (LB p. 58–60: "Você não pode usar esta aptidão se atacar usando a manobra Investida").
- **Yojinbo** — vetado (H1 p. 77: é uma Investida própria — não combina com o modo; o sistema já trata o +0,5 no grau e a ausência de penalidade). **Corte/Lâmina de Chakra** — vetados (LB p. 263–264: o ataque é corporal ou manobra especial). **Corte Rápido** — vetado (H1 p. 77: o ataque é só Golpear ou Atropelar/Derrubar/Empurrar). **Iaigiri** — vetado (H1 p. 78: só como Golpe de Misericórdia — ação completa). **Hadan** — vetado (H1 p. 77: ação completa).
- **Invocar** — vetado (LB p. 224: a invocação é uma técnica; LB p. 263–264).
- Efeitos de Bijuu/Jinchuuriki — vetados no template (botão desabilitado), salvo o Tsunoori; os handlers deles não têm guarda própria (TODO — o botão desabilitado é a proteção).
- **Voadora** (LB p. 72) é variante compatível, não veto: "Você realiza uma Investida e no final faz um ataque desarmado com a aptidão de manobra Derrubar Agressivo. No ataque, recebe -1 de precisão e recebe +2 de bônus de dano, e o alvo sofre +3 níveis na dificuldade no teste para não ser derrubado. Os bônus da manobra Investida não são aplicados, mas as penalidades sim." — TODO: botão próprio com esses modificadores.

**7. Seção de Modos no HUD.** Regra: aptidões/poderes ativáveis com benefícios temporários e duração/custo — não permanentes. Antes: não havia lugar para eles; o Sharingan era só um efeito na lista de poderes. Depois: parte nova **Modos** (`templates/hud/modos.hbs`), que só mostra os modos que o ator tem, com estado (ativado/desativado), ativação, custo, duração, benefícios e botão de ativar/desativar. Modos incluídos (`MODOS`, `module/config.mjs`):
- **Sharingan** (LB p. 181–183, clã Uchiha): ativação ação parcial + 1 chakra, duração 1 cena, pode ativar durante a defesa. Benefícios: Visão de Chakra, Medir Poder, Distinguir Chakra, Esquiva Perceptiva (usa LM no lugar de ESQ — o HUD já usa `esquivaEfetiva()`), Fascinar pelo Olhar Hipnótico (+1 Dif). Nidan (Per 6): +2 vs genjutsu ocular, Mímica Sharingan. Sandan (Per 9): Visão Acelerada (Intuição gratuita + +2 Prontidão contra Fintar — o +1 LM entra em `bonusAptidoes()` quando o modo está ativo), Foco Aprimorado (não pode ser flanqueado), Olhar Hipnótico, Genjutsu Sharingan, Visão Acelerada Maior (imune à finta acelerada; ataque oportuno contra acelerados). Mangekyou: técnicas de nível de poder 10 (o que significa "dominar o par" **não consta** — TODO antigo).
- **Byakugan** (LB p. 156–157, clã Hyuuga): ativação ação parcial + 1 chakra, duração 1 cena, pode ativar durante a defesa. Benefícios: Visão de Raio-X 360°, não afetado por camuflagem parcial/total do ambiente, Visão de Chakra e Através do Chakra, não sofre ataque surpresa nem pode ser flanqueado, 1×/cena e como ação livre pode simular 2 dados em Percepção/Procurar/Prontidão/Rastrear, alcance de visão 10 m + 2 m/Rastrear, Analisar Emoção, Alcance Estendido (requer Rastrear 5).
- **Hachimon Tonkou** (LB p. 202–207): pré-requisito Vigor 6; ação "ver texto"; duração contínua (ver texto); custo de chakra zero; sofre dano em Vitalidade a cada turno. Nv 1 dura 2 turnos; a partir do Nv 2, qualquer portão dura 5 turnos; após fechar, esperar ao menos 1 turno antes de abrir de novo. Dano por turno: imediato ao liberar + início de cada turno seguinte; a partir do 3º Portão, dano = nível usado; se a Vitalidade chegar a 0 ou menos, os portões fecham sozinhos. Cansaço: após o uso, fatigado por 4 turnos; −1 turno por nível do poder acima do requerimento do portão (mínimo 1 turno); 3º uso consecutivo na mesma cena deixa exausto por um dia. Benefícios dos portões não são cumulativos (vale o de nível mais alto; exceção: a cura do 2º Portão). Bônus de Força = nível do poder liberado (dobrado no dano; serve para dano e testes de Força, não para CC — LB p. 251). Bônus de Agilidade por portão (testes de Agilidade e deslocamento). Acelerado nos Nv 1–6; Super Acelerado nos Nv 7–8 (+4 iniciativa, Agi dobrada para deslocamento, finta super acelerada). Tabela completa em `HACHIMON_PORTOES` (`module/config.mjs`). O HUD aplica: bônus de Força (dobrado no dano) e de Agilidade nos testes, deslocamento com Acelerado/Super Acelerado, +2/+4 na iniciativa, dano de Vitalidade por turno e fechamento automático ao zerar a duração. A contagem de turnos de fadiga e o dano por turno sem o HUD aberto são TODOs.
- **Modo Eremita / Senjutsu** (LB p. 239; GAS p. 16–20, revisão `*`): entrar = gastar ação padrão para iniciar a concentração; se for atacado e receber dano, ou forçado a se defender, a concentração é perdida e precisa ser reiniciada; se chegar até o início do próximo turno sem perder a concentração, o Modo Eremita é ativado. Chakra Senjutsu = ½ do maior entre Vigor e Espírito; limite igual a esse valor. Duração: enquanto possuir ao menos 1 ponto de Chakra Senjutsu; no máximo **10 minutos no Modo Eremita por dia** (reinicia após descanso completo). Bônus de Senjutsu (gastar 1 ponto, ação livre, até o início do próximo turno; no máx. 1 ponto por bônus): Força +4, Dano Base +2, Precisão de Ataque +1, Precisão de Defesa +1, Acelerado, Dificuldades de Técnicas +1, Dureza de Corpo +1. Sensor de Chakra gratuito enquanto no modo (alcance 5 m + 1 m/Esp; Nv 2: 10 m + 2 m/Esp). Nv 2: Chakra +20 (1×/cena), Vitalidade +30 (1×/cena). Nv 3: Surto de Chakra Natural (ação padrão, entra imediatamente, 1×/descanso). O HUD implementa a concentração (botão para iniciar, completa no início do próximo turno, botão de cancelar) e desativa o modo ao zerar o Chakra Senjutsu.
- **Juuinka** (H1 p. 54–56): Ichi — pré-requisito Espírito ou Vigor 8 + ter sobrevivido ao Juuin Jutsu; liberar = ação parcial, custa 8 de Vitalidade, duração contínua; ao comprar, escolhe 2 bônus da lista (For +4, Dano Base +2, Precisão de Ataque +1, Precisão de Defesa +1, Dificuldades de Técnicas +1, Dureza de Corpo +1 — a escolha não pode ser alterada); ao desativar, fatigado por 30 min. Ni — pré-requisito Juuinka Ichi + Espírito ou Vigor 10 + Ritual da Névoa Negra; liberar = ação parcial + Ichi liberado antes, custa 4 de Vitalidade, duração contínua; recebe todos os benefícios de Ichi + 2: Acelerado, Chakra +20 (1×/cena), podendo trocar cada um por um bônus da lista de Ichi. O HUD aplica os custos de Vitalidade e marca Fatigado ao desativar.
- **Shikigami no Mai** (H1 p. 57–61): pré-requisito Kami Ninpou 4 + Arte ou Espírito 9; Pontos Kami = 3× Espírito (ou 3× Arte); sempre que sofrer dano, pode retirá-lo dos PK em vez da Vitalidade; danos de fogo/Katon dobrados; PK zero → resto vai para Vitalidade; duração permanente, mas somente enquanto possuir chakra ou PK; pode desativar voluntariamente como ação livre (ao fazer isso, perde todos os PK do momento); reativar requer Revitalização dos Papéis (ação padrão: 1 chakra → 3 PK). O HUD mostra os PK e tem o botão de Revitalização.
- **Jinchuuriki** (H1 p. 22): Presença Bijuu (ação livre), Manto Bijuu, Modo Bijuu (ação parcial, exige o modo anterior), Forma Bijuu, Modo Kurama (ação completa, 10 chakra, H1 p. 51–52). Os modos Jinchuuriki ficam na seção deles (já existia) — a seção Modos só traz a referência, sem duplicar.
- **Senninka** (H1 p. 79–81) NÃO entrou como modo: "1 nível = 25%; máximo de 4 bônus" (nota do catálogo), mas os detalhes de ativação não foram apurados — TODO (verificar antes de incluir).

**8. Flanqueado — detecção pela posição dos tokens.** Regra: "Quando você luta corpo-a-corpo com um oponente, e um aliado faz o mesmo no lado oposto — ou seja, o inimigo está exatamente entre vocês —, então vocês estão flanqueando o alvo. O alvo recebe -1 de precisão em sua defesa quando é flanqueado (defesa debilitada)." (LB p. 263; condição Flanqueado, LB p. 277). "Para flanquear, é necessário que os dois atacantes estejam posicionados para isso antes de iniciar o ataque. Se um terceiro personagem atacar, a condição flanqueado não é considerada no ataque dele (para isso, precisaria de um quarto personagem para flanquear junto com ele). Você pode usar qualquer ataque com teste de CC ao flanquear: Golpear, aptidão de manobra ou mesmo técnica de toque. Não se pode flanquear à distância." Regra do tabuleiro (GAS p. 98): "Um inimigo só está flanqueado caso você possua um aliado combatente no lado oposto ao seu; para identificar, faça uma linha ligando o centro das personagens; caso a linha passe 'por dentro' do inimigo, é situação de flanco." Antes: o jogador marcava uma caixa no HUD e o mestre verificava no mapa. Depois: o HUD verifica sozinho (`flanqueadores`, `module/config.mjs` — ambos no alcance corpo-a-corpo e a linha entre os centros passa "por dentro" do alvo) e mostra "Flanqueado detectado — com [aliado]"; o ataque corporal aplica **−1 na defesa do alvo** (em `rollAtaque` via `#onAtacarCC`, e em `rollInvestida`/`rollManobraEspecial` via `flanqueando`). A caixa manual continua como override (marcar quando o mestre confirmar). Exceções: o alvo com Byakugan ativo ou Sharingan Sandan ativo não pode ser flanqueado (`naoPodeSerFlanqueado()`); Rinnegan Transmissão Visual e Souma Duas Visões ("não pode ser flanqueado") são só texto nos efeitos, sem flag estruturada — override manual (TODO).

**9. Regiões de névoa — camuflagem automática.** Regra: camuflagem parcial — 25% de chance de falha (o atacante rola 1 dado; 2 ou menos = falha), após o teste de acerto; acertos críticos sempre são bem-sucedidos e dispensam o teste de camuflagem. Camuflagem total — 50% de chance de falha (1 dado; 4 ou menos = falha). Na camuflagem total, os inimigos devem ser capazes de encontrar o alvo por outro meio que não seja a visão, mesmo que seja uma localização aproximada; se não puderem, não poderão atacar (falha automática). "Para saber a localização aproximada dos inimigos, é necessário teste de Furtividade contra Prontidão ou Procurar (ver pág. 41)" (LB p. 273). Localizar: "Buscar criaturas invisíveis ou ocultas através do som permite saber a localização aproximada delas, mas não retira as penalidades que você recebe na luta." O teste de Procurar/Prontidão é resistido pelo teste de Furtividade da criatura (LB p. 41). Névoa, efeito Suiton (LB p. 111): Nv 2 — névoa densa, além de 1 m, camuflagem parcial (25%); Nv 5 — até 1 m, camuflagem parcial; além, camuflagem total (50%). Sensor (aptidão Sensor, Kagura Shingan): localização exata, ignora o erro de camuflagem; se alguém com Sensor avisar um aliado sobre o posicionamento do inimigo, o aliado pode atacar, mas ainda sofre o erro de camuflagem. **Lutar às Cegas** (LB p. 56–83; GAS p. 23–30): sob camuflagem ambiental, não fica desprevenido contra inimigos não vistos e rola de novo a chance de falha por camuflagem ao errar. **Tiro Preciso** (LB p. 56–83): ataques com arma de disparo ignoram cobertura parcial e camuflagem parcial. **Tiro Preciso Nv 2** (GAS p. 23–30): ataques de disparo ignoram camuflagem total e não precisam de meio alternativo para localizar o alvo. Antes: a névoa não fazia nada no sistema. Depois: o Foundry v14 não tem comportamento core de "névoa" em Regions (`RegionBehavior` só tem `adjustDarknessLevel`, `displayScrollingText`, `executeMacro`, `executeScript`, `modifyMovementCost`, `pauseGame`, `suppressWeather`, `teleportToken`, `toggleBehavior` — verificado na documentação oficial), então a configuração usa **flags da Region** (`region.flags["shinobi-no-sho"].nevoa = { nivel: 2|5 }`): a parte nova **Névoa** (`templates/hud/nevoa.hbs`, só para o mestre) lista as regiões da cena com botões Névoa Nv 2 / Nv 5 / Remover. Ao atacar um alvo dentro de uma região de névoa (`Region#testPoint`), a mecânica se aplica automaticamente (`camuflagemDoAlvo`, `module/config.mjs`): distância em metros (1 quadrado = 1 m, `system.json > grid.distance = 1`); na total sem localizar, o ataque é bloqueado com aviso; no resto, o dado de erro (1d8) rola após o acerto dentro de `rollAtaque` (crítico dispensa; Lutar às Cegas rerola uma vez). O botão **Localizar** (Procurar vs Furtividade, Dif 9 + Furtividade do alvo, `rollLocalizar`) marca o alvo como localizado na cena. Ataques em área vs névoa: sem comparação de áreas (TODO).

**10. Condições direcionadas — Fintado com origem, alvo e beneficiário.** Regra: Fintar (LB p. 263) — "Usando uma ação padrão, você pode tentar confundir um inimigo. Faça um teste de Agilidade contra um teste de Prontidão do alvo. Em caso de sucesso, o oponente estará fintado (-2 de precisão em sua defesa) quando você fizer seu próximo ataque corporal contra ele, ou técnica de alcance de toque, mas apenas até o fim do seu próximo turno." "**É possível usar Fintar para conceder a bonificação para um aliado em vez de si mesmo. Nesse caso, o aliado recebe o benefício tanto se atacar à distância quanto se atacar corporalmente.**" "A manobra Fintar é permitida uma única vez por rodada para cada jogador, e somente contra um único inimigo." Condição Fintado (LB p. 277): "Enganado por uma finta do inimigo ou por sua velocidade. Você fica com a defesa debilitada (-2)." Antes: o Fintado não era aplicado automaticamente — `rollFintar` só postava "Marque a condição Fintado no alvo" — e o −2 não entrava na rolagem. Depois: a condição Fintado guarda três partes — **quem fintou** (origem), **quem foi fintado** (o alvo, que carrega a condição) e **para quem o −2 vale** (o beneficiário) — e o −2 só se aplica aos ataques do beneficiário contra aquele inimigo: no caso base (beneficiário = quem fintou), só em ataque corporal/toque; concedida a um aliado, vale também à distância. O HUD aplica a condição no alvo quando possível (`aplicarCondicao`, `module/documents.mjs`; sem permissão para editar o ator do alvo, só avisa e o mestre marca à mão) e a Dif do alvo mirado já inclui o −2 quando o atacante é o beneficiário (`difDefesaContra`, `_difAlvoMirado(tipo)`). O campo **Nome do aliado** no bloco Fintar é obrigatório quando a finta é para um aliado (sem nome, a finta não rola — o −2 precisa de alguém para valer). A expiração automática do Fintado ("até o fim do próximo turno de quem fintou") ainda é manual: o jogador/mestre remove a condição (TODO). Condições direcionadas (`CONDICOES_DIRECIONADAS`, `module/config.mjs`): **Fintado** (LB p. 263, 277; origem "quem fintou", beneficiário "para quem o −2 vale", duração "até o fim do próximo turno de quem fintou"), **Flanqueado** (LB p. 263, 277; origens = os dois flanqueadores), **Agarrado** (LB p. 267–268; origem "quem agarrou" — a fuga é testada contra quem agarrou, e o HUD usa a origem guardada quando o CC/Força não forem digitados nem houver alvo marcado), **Assustado** e **Amedrontado** (LB p. 275–276; origem "a fonte do medo"), **Aterrorizado** (LB p. 276; origem "a fonte do medo"), **Fascinado** (LB p. 276; origem "o efeito fascinante"). Condições gerais (que afetam quem as tem, sem alvo) continuam como estão — um efeito, sem origem. O HUD mostra as dirigidas como "Fintado — por Sasuke, para Naruto" com botão de remover por efeito (um Fintado por jogador fica separado); a ficha mostra a mesma informação na aba Combate. **"Fincado" não existe em nenhum dos 4 livros** (0 ocorrências nos textos extraídos) — não confundir com Fintado. Amarrado (Kousen, LB p. 132) é estado do HUD, não condição — fora da tabela. Decisão de automação: os efeitos das condições **não** são automatizados (o jogador/mestre aplica a penalidade na rolagem) — o rastreamento de origem/alvo existe para que o jogador saiba **contra quem** o efeito vale; o −2 do Fintado é a exceção, porque a regra do Fintado é por atacante por definição (LB p. 263) — registrado em `DECISOES-AUTOMACAO.md`.

**11. Alvo marcado com T como padrão de todas as ações.** Regra de uso (não do livro — é como o Foundry expõe o alvo): o token mirado com a tecla T é `game.user.targets` (o primeiro token da lista é o alvo padrão). Antes: cada ação lia o alvo de um jeito — algumas usavam o marcado, outras pediam os dados do alvo em campos manuais, e a marionete rolava sem Dif. Depois: uma só fonte — `_alvoMirado()` no ator (o token marcado com T) e `_tokenAlvoMarcado()` no HUD — e cada ação prioriza o alvo marcado, sem o jogador precisar escolher o alvo de novo a cada ação. O que mudou: `_difAlvoMirado()` passa a usar `_alvoMirado()` (antes duplicava o lookup); `rollCuraIryou` usa `_alvoMirado()`; o ataque da marionete usa a Dif do alvo marcado quando não informada (`rollAtaqueMarionete`); o **Combate Próximo** usa o CC do alvo marcado quando o campo está em 0 (LB p. 40); o **Rebater Projétil** usa a Destreza do alvo marcado quando o campo está vazio (LB p. 264); o **Escapar Agarrar** usa os valores do agarrador nesta ordem — campo digitado, alvo marcado (normalmente o agarrador), origem guardada na condição Agarrado (LB p. 267–268); **Avaliar**, **Auxiliar Aliado**, **Impedir Selos** e **Seguir Passo** nomeiam o alvo marcado nas mensagens. Fallback sem alvo marcado (documentado, sem inventar): ataques e poderes rolam sem Dif (o mestre compara) — exceto o Fintar, que avisa e não rola (a Dif é 9 + Prontidão do alvo, LB p. 263); o Localizar avisa "mire um alvo primeiro" (LB p. 41); o Ataque Furtivo avisa que não há alvo mirado; o Anular Técnica e o Superar Técnica continuam pedindo o nível/dano do inimigo à mão (não dá para ler do ator do alvo — depende de qual técnica o inimigo está usando); o Prestar Ajuda continua pedindo a Dif do teste do líder à mão (LB p. 37).

**12. Remoção da exibição do resumo de "Bônus das Aptidões".** Direção do usuário: "não precisamos dos bônus efetivos das Aptidões exibidos — basta as Aptidões funcionarem." Antes: a aba Aptidões da ficha mostrava o bloco "Bônus efetivos das aptidões" (`templates/actor-sheet.hbs`, linhas 423–427) com os valores calculados (CC com Acuidade, ESQ com Reflexos, LM com Intuição, Iniciativa com Diligente, Deslocamento com Velocista, dano desarmado com Punho de Ferro, ataques oportunos, dano extra, bloqueio ambidestro). Depois: o bloco saiu da ficha e a chave `SHINOBI.AptidoesBonus` saiu dos dois arquivos de idioma (junto com 5 chaves mortas dos blocos removidos do HUD: `AmarrarNota`, `AlvoAmarrado`, `CriarArmaNota`, `SuperarTecnicaNota`, `GolpearNota`). Os bônus em si continuam funcionando — `bonusAptidoes()` (`module/documents.mjs`) e todos os cálculos e rolagens não mudaram; só a exibição do resumo saiu. O HUD nunca mostrou esse resumo (só cada aptidão com seu efeito) — nada a remover lá. O teste confirma que os bônus continuam aplicados sem a exibição (Diligente +3 na iniciativa, Velocista no deslocamento, Punho de Ferro no dano desarmado).

**Arquivos alterados/criados:** `module/config.mjs` (seção v2.18.0: `GRUPOS_ACAO`, `grupoAcaoDeTexto`, `MUDANCAS_CATEGORIA_ACAO`, `categoriasAcaoManobra`, `MANOBRAS_FORA_DO_HUD`, `tipoUsoItem`, `flanqueadores`, `camuflagemDoAlvo`, `HACHIMON_PORTOES`, `MODOS`, `lerModos`, `ATAQUES_INVESTIDA`, `EXCECOES_INVESTIDA`, `vetoInvestida`, `CONDICOES_DIRECIONADAS`); `module/documents.mjs` (modos, Corrida, Localizar, camuflagem no `rollAtaque`, condições direcionadas, `_difAlvoMirado(tipo)`, `rollFintar` com origem/beneficiário, alvo marcado nos fallbacks); `module/data/actor.mjs` (Hachimon no deslocamento e na iniciativa); `module/hud/combat-hud.mjs` (partes `ataques`/`modos`/`nevoa`, modo Investida, detecção de flanqueio e de camuflagem, vetos, alvo marcado, Fintado direcionado); `module/main.mjs` (hook `updateCombat` com `sincronizarTurno`); `module/sheets/actor-sheet.mjs` (sem `bonusAptidoes`, condições direcionadas); `templates/hud/acoes.hbs` (sem a seção de ataques), `ataques.hbs` (novo), `modos.hbs` (novo), `nevoa.hbs` (novo), `manobras.hbs` (reescrita em grupos), `poderes.hbs` (veto + CC do alvo), `ferramentas.hbs` ("Utilitários" + veto), `armas-fogo.hbs` (veto), `bijuu.hbs`/`jinchuuriki.hbs` (veto), `kuchiyose.hbs` (veto), `kugutsu.hbs` (veto), `samurai.hbs` (veto), `condicoes.hbs` (direcionadas); `templates/actor-sheet.hbs` (sem o resumo de bônus, condições direcionadas); `styles/sistema.css` (grupos de manobras, condição dirigida); `lang/pt-BR.json` e `lang/en.json` (38 chaves novas das partes Ataques/Modos/Névoa — 148 chaves em Hud —, remoção de `AptidoesBonus` e das 5 mortas; arquivos continuam idênticos); `system.json` (2.18.0); `test-v2180.mjs` (novo, em `~/workspace/shinobi-no-sho/` — **207 pass, 0 fail**).

**Correções encontradas ao escrever o teste (nada de regra — só código):** o teste achou 38 chaves de idioma usadas nos templates novos (`InvestidaArmada`, `FlanqueadoDetectado`, `Camuflagem`, `Localizar`, `CorpoACorpo`, `Modos`, `Nevoa` etc.) que não existiam em `lang/pt-BR.json` nem em `lang/en.json` — o HUD mostraria as chaves cruas; as 38 foram adicionadas aos dois arquivos (agora 148 chaves em Hud). `portaoHachimon()` não devolvia `condicao` nem `duracao` — `ativarModo("hachimon")` marcava a condição `undefined` e a duração `undefined`; agora devolve os dois como aliases calculados (`acelerado` Nv 1–6, `superAcelerado` Nv 7–8; duração 2 turnos no Nv 1, 5 nos demais). `temManobra()` usava `manobraPorNome` sem importar de `config.mjs` — o `_prepareContext` do HUD quebrava ao abrir (ReferenceError); import adicionado. `rollFintar` recebia o beneficiário como ator e guardava o objeto inteiro nas flags — `fintadoPara` nunca casava com o aliado; agora normaliza para `{actorId, nome}`. O teste cobre tudo isso, mais a regressão da v2.17.0 (Sasuke, abas condicionais, configurações de mundo).

**Como testar (5 passos no Foundry):**
1. Abra o HUD de um shinobi com uma arma equipada e um poder: a parte Ataques mostra só o nome da arma em Corpo a Corpo e A Distância; a parte Poderes lista os poderes; a parte Utilitários lista as ferramentas (se houver); a parte Manobras está agrupada por Padrão/Movimento/Parcial/Completa/Livre/Reação/Postura, sem Amarrar, Puxar Projétil, Criar Arma e Superar Técnica.
2. Com um shinobi com Ponto Cego, mire num inimigo (tecla T) e use o Fintar no grupo Padrão e no grupo Movimento (só 1 finta por rodada — a segunda avisa); marque "para um aliado" e informe o nome do aliado: o alvo fica Fintado "por você, para o aliado" e o −2 só vale para ele (o aliado acerta com Dif 2 menor; você, não).
3. Arme o modo Investida (grupo Completa): a Corrida rola Atletismo e mostra a distância; ataque com o Golpear: +1 no acerto e −1 na defesa até o início do próximo turno; com o modo armado, os botões de poder, de distância e de manobra padrão ficam desabilitados com o motivo.
4. Como mestre, marque uma região da cena como Névoa Nv 5 na parte Névoa; mire num inimigo dentro dela e ataque: sem localizar, o ataque é bloqueado; com Localizar (Procurar vs Furtividade), o ataque rola com o dado de erro (1d8; 4 ou menos = falha).
5. Ative o Sharingan (parte Modos, ação parcial + 1 chakra): o modo fica Ativo por 1 cena e a Esquiva do alvo passa a usar LM; desative e ative o Hachimon Nv 1 (se tiver Vigor 6): o portão dura 2 turnos e cobra o dano de Vitalidade por turno.

**TODOs (regras que não constam ou ficaram manuais):** Kyoudo Kyouka com Investida (efeito não catalogado); +2 de dano da Lâmina de Raios Nv 5 com Investida e o ataque oportuno da guarda aberta; Voadora como variante da Investida (LB p. 72); Ataque com Salto (alvo alado, sem +1, deslocamento pela metade); Senninka como modo (ativação não apurada, H1 p. 79–81); ataques em área vs névoa (sem comparação de áreas, LB p. 273); Rinnegan Transmissão Visual e Souma Duas Visões como "não pode ser flanqueado" (só texto, sem flag estruturada — override manual); contagem de turnos de fadiga do Hachimon e dano por turno sem o HUD aberto; expiração automática do Fintado ("até o fim do próximo turno de quem fintou") — hoje o jogador/mestre remove manualmente; "Fincado" não consta em nenhum dos 4 livros; efeitos Bijuu/Jinchuuriki só têm desabilitação no template, sem guarda no handler; itens sem classificação clara caem em `outro` (sem botão no HUD).

## CHANGELOG — v2.17.0 (ficha enxuta: abas condicionais, sem Databook e sem Criação & Evolução, recursos atrelados à fonte e regras opcionais nas configurações de jogo)

**Contexto:** direção do usuário — a ficha tinha 12 abas e duas delas (Databook e Criação & Evolução) não eram "conteúdo do personagem": o Databook duplicava dados que já aparecem nas outras abas, e a Criação & Evolução só reunia informações que já vivem na ficha de forma intrínseca. As abas Kuchiyose e Kugutsu só fazem sentido para quem tem o conteúdo, e os recursos extras viviam numa seção solta (Configurações) em vez de junto da aptidão/hijutsu que os concede. Por fim, as regras opcionais são regras do mundo (para todos os jogadores, só com permissão do mestre) — não pertenciam à ficha do personagem. **Nenhuma regra muda** — só organização da ficha e onde as regras opcionais são configuradas.

**Aba Databook removida.** Antes: aba própria com Mapa de Poder (radar de 8 eixos, 0–5), Biografia e Curiosidades. Depois: **Biografia** (`system.biografia`) e **Curiosidades** (`system.databook.curiosidades`) são editadas na aba **Identidade** (mesmos campos, sem duplicar nada). O **Mapa de Poder saiu junto** — o radar duplicava dados que já aparecem nas outras abas (atributos, perícias e poderes têm os próprios valores) e nenhum valor dele entrava em testes, dano ou custos. O campo `system.databook` continua no schema só por migração (atores antigos não perdem os dados). As funções do radar (`EIXOS_MAPA_PODER`, `valorEixoMapaPoder`, `pontosRadarMapaPoder`, `validarMapaPoder`) e o CSS do radar foram removidos — nada mais os usava.

**Aba Criação & Evolução removida — sem perder nada.** O que foi realocado para onde (tudo já derivado; a aba só reunia o que já existe):

| Conteúdo da aba | Para onde foi |
|---|---|
| Pontos restantes por categoria (Atributos/Perícias/Sociais) | Linha de pontos restantes na aba **Atributos** (logo após o título), com `resumoCriacao.pontosRestantes` |
| Pontos restantes de Poderes | Já existia a linha de PP nas abas **Poderes** e **Aptidões** (v2.15.0) — nada a mover |
| Botão "Subir NC (+1)" | **Cabeçalho**, junto ao campo NC (input `system.nivel`); invocação não evolui NC (sem botão) |
| Prévia da evolução (pontos ao subir 1 NC) | Bloco **Evolução** no fim da aba **Identidade** |
| EXP (0–100) e botão "Evoluir por EXP" | Bloco **Evolução** na **Identidade** |
| Checkbox Estudante da Academia | Bloco **Evolução** na **Identidade** |
| Checklist de validação da criação + avisos | Fim da aba **Identidade** |

O que foi removido porque já existia em outro lugar: a linha de resumo (NC no cabeçalho, patente na Identidade, Ryos no Inventário); a lista dos 11 passos da criação (conteúdo do livro, LB p. 18–32 — `PASSOS_CRIACAO` removido de `config.mjs`); a linha de bases (as bases já estão na aba Atributos; soma/12 e limites ficam no checklist).

**Abas condicionais.** A ficha passa de 12 para **10 abas** no total; um shinobi comum sem Kuchiyose/Kugutsu vê **8**.

| Aba | Quando aparece | Regra |
|---|---|---|
| Kuchiyose | Só quando o personagem tem acesso ao poder | Poder restrito, pré-requisito Espírito ou Inteligência 6 (**LB p. 224**). Detecção (`temKuchiyose()`, `documents.mjs`): item hijutsu "Kuchiyose" ou item jutsu "Kuchiyose". O ator do tipo `invocacao` continua com a aba que já tem |
| Kugutsu | Só quando o personagem tem acesso | Hijutsu Kugutsu, aptidão restrita Kugutsu (pré-requisitos Mecanismos 4 e Engenheiro, **H2 p. 85–86**). Detecção (`temKugutsu()`, `documents.mjs`): hijutsu "Kugutsu"/"Kugutsu no Jutsu" OU aptidão restrita "kugutsu" (via hijutsu ou via aptidão). Exceção obrigatória: o ator do tipo `marionete` **sempre** vê a aba Kugutsu (a marionete é a própria marionete) |

Quando a aba está escondida, nada do assunto aparece na ficha (nem resumo, nem aviso "você não tem"). Se a aba ativa ficar escondida (ex.: ficha aberta no Databook ou na Criação de um ator antigo), ela volta para Identidade.

**Recursos extras atrelados à sua fonte (sem seção solta).** A seção "Recursos Especiais" da aba Clã/Hijutsu e a seção "Recursos Extras" da aba Configurações saíram. Cada recurso agora aparece junto da aptidão/hijutsu/clã que o concede, com o mesmo checkbox manual + campo de valor de antes (o Jiongu mantém também o campo de máximo). O rastreador genérico `system.recursos.recursoExtra` (nome/valor/máx./cor, barra no cabeçalho) **fica** — é o contador manual do jogador para recursos sem máximo derivado (ex.: Kikaichuu, Pontos de Visão). Regra de vínculo de cada um:

| Recurso | Fica junto de | Regra |
|---|---|---|
| Pontos Suika (PS, 3 × Vigor) | Talento **Suika** (aba Aptidões) | Hozuki; detecção `recursosEspeciaisAutomaticos()` |
| Pontos Kami (PK, 3 × Espírito; 3 × Arte com a variante) | Hijutsu **Kamijutsu** ou talento **Shikigami no Mai** | H1 p. 57–61 |
| Chakra Senjutsu (½ do maior entre Vigor e Espírito) | Hijutsu **Senjutsu** | Senjutsu (hijutsu) |
| Pontos de Saúde Kujaku (10 ao comprar o 1º ponto) | Clã **Hoshigakure** (detalhe do clã) ou item **Kujaku Myoho** | Poder restrito do clã Hoshigakure, **H2 p. 15–18** |
| Corações do Jiongu (espaços nos níveis 1/2/4/6/8, máx. 5) | Hijutsu **Jiongu** | Nível do item define os espaços |
| Kikaichuu (extra da tabela) | Clã **Aburame** | `RECURSOS_EXTRAS_CONFIG`, sinal "Aburame" |
| Pontos de Saúde Kujaku (extra da tabela) | Clã **Hoshigakure** | Sinal "Hoshigakure" |
| Elemento Suiton (extra da tabela) | Clã **Suiton** | Sinal "Suiton" |
| Pontos Suika (extra da tabela) | Talento **Suika** | Sinal "Suika" |
| Pontos de Visão Mangekyou (extra da tabela) | Talento **Mangekyou** | Sinal "Mangekyou" |
| Alterações em Poderes, Bastão de Yagura, Domínio Mecânico, Domínio Simples, Elemento Terra, Ouro Pegajoso (extras da tabela) | Talento de mesmo nome | Sinal = nome do talento |
| Boneco Jashin, Pontos Kami (Arte), Pontos Kami (Espírito), Senjutsu Ativo, Marca de Ferro, Peso do Ouro, Tubos de Ar (extras da tabela) | Hijutsu de mesmo nome | Sinal = nome do hijutsu |

Os extras da tabela (`RECURSOS_EXTRAS_CONFIG`, `config.mjs`) só aparecem quando a fonte está presente (casamento por `em` + `sinal` em `ativacoesDaTabela()`). Nenhum recurso extra tem fonte do tipo jutsu — não há anexo na aba Poderes.

**Regras opcionais nas configurações de jogo (mundo).** Cada regra opcional e os PP por NC viraram configurações de sistema do Foundry (`game.settings`, escopo `"world"`, registradas no hook `init` de `module/main.mjs`), configuráveis só pelo mestre em **Configure Settings → Shinobi no Sho**. O código lê de lá (`opcaoAtiva()` / `ppPorNC()` via `opcaoMundo()`, com fallback para o campo legado da ficha quando não há `game.settings` — testes em node). Os toggles saíram da aba Configurações.

| Regra migrada | Onde passou a ser configurada | Fonte |
|---|---|---|
| Aptidões de Habilidade de Combate Banidas | Configuração de mundo `aptidoesBanidas` (Boolean, padrão desligado) | GAS p. 88–89 |
| Dano Extra Automático | Configuração de mundo `danoExtraAutomatico` | GAS p. 88–89 |
| Regras Sociais Yin/Yang | Configuração de mundo `yinYang` | GAS p. 90–96 |
| Especialização de Crítico | Configuração de mundo `especializacaoCritico` | GAS p. 96 |
| Furtividade em Grupo | Configuração de mundo `furtividadeGrupo` | GAS p. 97 |
| Recuperação Acelerada | Configuração de mundo `recuperacaoAcelerada` | GAS p. 98 |
| Pontos Kami = 3 × Arte (variante) | Configuração de mundo `pontosKamiArte` | H1 p. 57–61 |
| Poderes das Bijuus para não-Jinchuurikis | Configuração de mundo `poderesBijuu` | GAS p. 99–108 |
| Pontos de Poder por NC (2/3/4) | Configuração de mundo `pontosPoderPorNC` (Number, padrão 2) | LB p. 31; GAS p. 88–89; planilha |

**Atenção ao atualizar (migração manual):** mundos que já usavam as regras opcionais precisam **religá-las em Configure Settings** — os toggles por ator deixaram de ter efeito e as configurações de mundo começam desligadas (padrão). Os campos antigos continuam no schema só para não perder dados. (Efeito colateral corrigido: o toggle `poderesBijuu` nem existia no schema da ficha, então ele nunca persistia por ator; agora a regra funciona de verdade via configuração de mundo.)

**O que restou na aba Configurações:** Variáveis Manuais do ator (alcance da arma CC e cor do Recurso Extra — específicas do ator); Recuperação Acelerada (os 3 botões de opção, quando a regra estiver ativa no mundo); Ativações Automáticas (não restritas e restritas — informação de posse por ator); e a validação das configurações (avisos). O que saiu: a seção Regras Opcionais (toggles + select de PP por NC) e a seção Recursos Extras (lista + linha do Recurso Extra atual).

**Chaves de idioma (K2).** Antes: 245 chaves no topo, 613 no total, nos dois arquivos idênticos. Depois: **235 chaves no topo, 582 no total**, idênticos: removidas `Tabs.Databook`, `Tabs.CriacaoEvolucao`, o objeto `Databook` inteiro (MapaPoder, Eixo, Valor, ResumoTexto, Curiosidades), de `Criacao` (Titulo, NC, PatenteSugerida, RyosIniciais, Categoria, Totais, Gastos, Bases, SomaBases, Passos), `AtributoMinimo` e `LimitePoderPericia` (só a linha de bases removida usava), `Config.RegrasOpcionais`, `Config.PontosPoderPorNC`, `Config.PontosPoderPorNCUnidade`, `Config.RecursosExtras`, `Config.RecursoExtraAtual`, `RecursosEspeciais`, `AtivoAutomatico`, `AtivoManual`, `Disponivel`, `Indisponivel`, `ChakraSenjutsu`, `PontosSaudeKujaku`, `CoracoesJiongu` (só as seções removidas usavam); adicionada `Curiosidades` no topo (rótulo da Identidade). **Mantidas de propósito:** `SHINOBI.Kuchiyose.SemPoder` e `SHINOBI.Kugutsu.SemKugutsu` (os avisos de `rollInvocar` e da instalação ainda usam) e `PontosSuika`/`PontosKami` (o HUD usa). `en.json` continua idêntico ao `pt-BR.json` (fallback deliberado — decisão C3).

**Arquivos alterados/criados:** `system.json` (2.17.0, descrição nova, `download` para a release v2.17.0), `README.md`, `DECISOES-AUTOMACAO.md`, `TABELA-REGRAS.md`, `module/config.mjs` (removidos `PASSOS_CRIACAO` e o bloco do Mapa de Poder; novo helper `opcaoMundo()`), `module/documents.mjs` (`opcaoAtiva()`/`ppPorNC()` lendo `game.settings` com fallback; `validarConfiguracoes()` via `opcaoAtiva()`), `module/data/actor.mjs` (derivados de PP por NC, +4 PP de banidas, Yin/Yang e máx. PK lendo a configuração de mundo; comentários de migração nos schemas `databook` e `configuracoes`), `module/main.mjs` (registro das 8 regras + `pontosPoderPorNC` em `game.settings` no `init`), `module/sheets/actor-sheet.mjs` (sem contexto de Databook/Criação/regras opcionais; `mostrarKuchiyose`/`mostrarKugutsu` + fallback da aba ativa para Identidade; enriquecimento de recursos por fonte em aptidões/hijutsus/clã; `yinYangAtivo`/`recuperacaoAtiva` via `opcaoAtiva()`), `templates/actor-sheet.hbs` (botão Subir NC no cabeçalho; abas Kuchiyose/Kugutsu condicionais; Biografia/Curiosidades + Evolução + checklist na Identidade; linha de pontos na aba Atributos; linhas de recurso sob aptidão/hijutsu/clã; sem seções de Recursos Especiais, Regras Opcionais e Recursos Extras), `styles/sistema.css` (sem o bloco do radar do Databook), `lang/pt-BR.json`, `lang/en.json` (K2), `test-v2170.mjs` (novo).

**Como testar no Foundry (5 passos):**
1. Instale a v2.17.0 pelo manifesto e abra a ficha de um shinobi comum (Sasuke de exemplo): são **8 abas** — Identidade, Atributos & Perícias, Poderes & Jutsus, Aptidões, Clã/Hijutsu, Equipamentos, Combate e Configurações. Não há abas Databook, Criação & Evolução, Kuchiyose ou Kugutsu.
2. Na Identidade, edite Biografia e Curiosidades e salve: os valores persistem (mesmos campos de antes). No fim da Identidade estão o bloco Evolução (prévia de pontos, Estudante da Academia, EXP e "Evoluir por EXP") e o checklist de validação. No cabeçalho, junto ao NC, há o botão "Subir NC (+1)". Na aba Atributos, logo após o título, há a linha de pontos restantes.
3. Arraste o jutsu "Kuchiyose" do compêndio para a ficha (ou crie o item): a aba Kuchiyose aparece. Remova-o: a aba some, sem aviso. Faça o mesmo com o hijutsu "Kugutsu": a aba Kugutsu aparece; numa marionete, a aba Kugutsu está sempre lá, mesmo sem o hijutsu.
4. Dê ao ator o talento Suika (ou o hijutsu Jiongu / Kamijutsu / Senjutsu, ou o clã Hoshigakure): o recurso correspondente (Pontos Suika / Corações do Jiongu / Pontos Kami / Chakra Senjutsu / Pontos de Saúde Kujaku) aparece **sob o item/clã**, com checkbox e campo de valor — e não existe mais seção "Recursos Especiais" na aba Clã/Hijutsu nem "Recursos Extras" na Configurações.
5. Como mestre, abra Configure Settings → Shinobi no Sho: as 8 regras opcionais e os PP por NC estão lá (todas desligadas por padrão, PP = 2). Ligue Yin/Yang e recarregue: a seção Yin/Yang aparece na ficha (aba Atributos) e os pontos sociais passam a seguir GAS p. 90–96. Abra o console (F12): nenhum erro ao abrir ficha e HUD; todos os rótulos em português.

**TODOs que restam:** os mesmos das versões anteriores (28 TODOs de hijutsus/clãs porque a regra não consta nos livros; divergência Jounin NC 12 vs 13 e Sannin/Kage NC 19 vs 20 para confirmar com o mestre; reteste ao vivo com a versão nova) + o novo desta versão: em mundos existentes, o mestre precisa religar as regras opcionais em Configure Settings (migração manual, documentada acima) — não é TODO de código, é passo de atualização.

**Próximo incremento sugerido:** reteste ao vivo no servidor do mestre com a v2.17.0 (abas condicionais, ficha com 8 abas no shinobi comum, configurações de mundo, console F12 aberto) — ou, se preferir continuar construindo, o próximo módulo a definir (a fila de incrementos confirmada está esgotada).

## CHANGELOG — v2.16.0 (compêndio de dispositivos Kugutsu)

**Contexto:** na v2.15.0 a ficha passou a funcionar à base dos arrastáveis do compêndio e o seletor de dispositivos Kugutsu ficou como a única exceção — era a única forma de montar a marionete porque não existia compêndio de dispositivos. Este incremento completa o fluxo "tudo pelo compêndio" na aba Kugutsu. **Nenhuma regra muda** — os 20 dispositivos, slots, danos, usos e pré-requisitos são os mesmos do catálogo da v1.7.0, verificados de novo no livro (H2 p. 92–96 e tabela-resumo p. 103): todos os 20 nomes, slots e usos conferem (ex.: Jato D'Água Cortante e Lança-Chamas Leve/Padrão, 5 usos, +3; Projéteis 10 usos; Bombas e Dama de Ferro 5 usos).

**Novo compêndio `dispositivos-kugutsu` (16º compêndio do sistema).** Os 20 dispositivos do catálogo `DISPOSITIVOS_KUGUTSU` (`module/config.mjs`) viraram itens tipo `equipamento` com `dispositivoId` — o mesmo padrão de `ferramentaId` (v1.3.0) e `armaFogoId` (v1.2.0): o item carrega o id do catálogo e a ficha do item mostra o campo com datalist dos 20 dispositivos. Cada entrada traz nome, tipo "Dispositivo Kugutsu", categoria "Dispositivos Kugutsu", dano de arma do catálogo, `dispositivoId`, o efeito completo com fonte (livro + página) e o campo `todo` com o que não consta. O preço do dispositivo **não é fixo nos livros**: o livro cobra pelo slot (Leve 10 / Padrão 20 / Pesado 30 Ryos — H2 p. 91), então `preco` fica 0 e o custo do slot vai no texto da descrição (exceto nos dispositivos "Especial" — Dispositivo Robusto e Marionete Armada — que não ocupam slot normal). Gerado por `gerar-dispositivos-kugutsu.mjs` (fora da pasta do sistema, como os outros geradores). Os `_id` são determinísticos (hash do id do catálogo), como nos outros compêndios.

**Aba Kugutsu sem seletor — o fluxo é arrastar do compêndio.** Antes: cada linha de dispositivo tinha um `<select>` com os 20 dispositivos (o catálogo embutido na ficha) e um botão "Adicionar dispositivo" que criava uma linha vazia (sempre Projéteis, Leve, 10 cargas). Depois: a linha mostra o nome do dispositivo instalado (nome + slot do catálogo + dano de arma + usos, ou o id quando o catálogo não reconhece) e um botão **"Abrir compêndio — Dispositivos"** (`shinobi-no-sho.dispositivos-kugutsu`, ação `abrirCompendio`, mesmo padrão da v2.15.0). Ao arrastar um dispositivo do compêndio para a ficha da marionete, o método novo `ShinobiActor.instalarDispositivo(id)` instala o dispositivo em `system.marionete.dispositivos` — o mesmo formato que o seletor antigo e os exemplos do livro usavam — e o item **não fica como item embutido** (o item do compêndio é só o catálogo arrastável). Padrões da instalação: slot do catálogo ("Leve/Padrão" entra como Leve, o mais barato; "Especial" guarda "Padrão" como placeholder, ignorado pela validação); cargas começam cheias (usos do catálogo, ou 0 quando ilimitado). A validação da ficha (`validarDispositivosMarionete`) continua avisando sobre slots excedidos, 2 dispositivos Pesados iguais, Parede fora de marionete Grande e Dispositivo Robusto sem dispositivo de ataque — nada mudou nela. Os dispositivos já instalados (incluindo os das 3 marionetes de exemplo do compêndio `kugutsu.db`) continuam aparecendo normalmente, com slot, cargas, Robusto, Atacar e Remover — só o seletor e o botão de adicionar sumiram. O resto da aba Kugutsu não muda (marionetista, tamanho, Mecanismos, absorção, parâmetros, receptáculo, reparo, etc.).

**Avisos ao instalar (só avisam, nunca bloqueiam — padrão do sistema).** Ao arrastar: se o dispositivo já estiver instalado, avisa que entrou uma segunda cópia; se os Mecanismos da marionete estiverem abaixo do pré-requisito do dispositivo (Baú e Dispositivo Robusto exigem Mecanismos 10 — H2 p. 92–93), avisa com o valor atual e a fonte. Em ambos os casos o dispositivo entra mesmo assim — a decisão final é do mestre. Arrastar um dispositivo para um ator que **não** é marionete avisa ("só podem ser instalados em marionetes") e **não embute** o item — o dispositivo não serve no inventário de um shinobi. O custo do slot em Ryos (H2 p. 91) continua **manual**: não há automação de compra no sistema e o jogador abate os Ryos na ficha — documentado como decisão em `DECISOES-AUTOMACAO.md`, não como TODO inventado.

**Organização dos compêndios.** O pack novo foi declarado em `system.json > packs` (`Dispositivos Kugutsu`, tipo Item) e incluído na árvore `packFolders` sob **"Invocações e Marionetes"**, junto de `kuchiyose` e `kugutsu` (em ordem alfabética: `dispositivos-kugutsu`, `kuchiyose`, `kugutsu`). Nenhum compêndio existente mudou de lugar ou de nome. São agora **16 compêndios** em 4 pastas. Atenção: como na v2.13.0, o `packFolders` só é aplicado uma vez por mundo — em mundos que já usam o sistema, o mestre precisa redefinir a configuração de compêndios uma vez (ver o CHANGELOG da v2.13.0) para a pasta nova aparecer; em mundos novos ela aparece sozinha.

**Chaves de idioma (K2).** Antes: 243 chaves no topo, 612 no total, nos dois arquivos idênticos. Depois: **245 chaves no topo, 613 no total**, idênticos: removida `SHINOBI.Kugutsu.AdicionarDispositivo` (só o botão antigo usava) e adicionadas `SHINOBI.DispositivoCatalogo` ("Dispositivo Kugutsu do catálogo (id)") e `SHINOBI.DispositivoNota` (explica o fluxo instalar-não-embutir e o custo do slot, na ficha do item — mesmo padrão das notas de arma de fogo e ferramenta). `SHINOBI.Kugutsu.Dispositivo` foi MANTIDA — continua como rótulo do nome do dispositivo instalado.

**Arquivos alterados/criados:** `system.json` (2.16.0, pack novo, packFolders com 16 compêndios), `README.md`, `DECISOES-AUTOMACAO.md`, `TABELA-REGRAS.md`, `packs/README.md`, `packs/dispositivos-kugutsu.db` (novo, 20 entradas), `module/data/item.mjs` (`dispositivoId` em `EquipamentoData`), `module/documents.mjs` (`instalarDispositivo()`), `module/sheets/actor-sheet.mjs` (intercepto do drop, sem `dispositivosKugutsu` no contexto, sem `#onAdicionarDispositivo`), `module/sheets/item-sheet.mjs` (contexto `dispositivos`), `templates/actor-sheet.hbs` (nome fixo + botão "Abrir compêndio"), `templates/item-sheet.hbs` (campo `dispositivoId` + datalist), `styles/sistema.css` (sem mudança), `lang/pt-BR.json`, `lang/en.json` (K2), `gerar-dispositivos-kugutsu.mjs` (novo, fora do sistema), `test-v2160.mjs` (novo).

**Como testar no Foundry (5 passos):**
1. Instale a v2.16.0 pelo manifesto e abra a barra de Compendium: a pasta "Invocações e Marionetes" traz 3 packs — Dispositivos Kugutsu, Espécies de Kuchiyose e Marionetes (exemplos). Abra o pack Dispositivos Kugutsu: 20 dispositivos, com dano de arma e fonte na descrição.
2. Crie uma marionete (ou abra uma das 3 de exemplo) e abra a aba Kugutsu: os dispositivos já instalados aparecem com nome, slot, cargas, Robusto, Atacar e Remover — sem seletor de dispositivo e sem botão "Adicionar dispositivo". Há um botão "Abrir compêndio — Dispositivos" no lugar.
3. Arraste "Projéteis" do compêndio para a ficha: ele entra instalado como Leve, com 10 cargas; arraste "Cabo de Aço": entra como Padrão, 0 cargas; arraste "Baú" numa marionete com Mecanismos abaixo de 10: o aviso de pré-requisito aparece e o dispositivo entra mesmo assim; arraste o mesmo dispositivo duas vezes: o aviso de duplicata aparece.
4. Arraste um dispositivo para a ficha de um shinobi (não marionete): aparece o aviso de que só pode ser instalado em marionetes e nada é adicionado ao inventário dele.
5. Abra o console (F12) ao abrir ficha e HUD: nenhum erro; todos os rótulos em português (mesmo com o núcleo em inglês); o botão "Abrir compêndio — Dispositivos" abre o pack certo; em mundo existente, se a pasta nova não aparecer, rode o comando de reset da v2.13.0 no console como GM e atualize a página duas vezes.

**TODOs que restam:** os mesmos da v2.15.0 (28 TODOs de hijutsus/clãs porque a regra não consta nos livros; divergência Jounin NC 12 vs 13 e Sannin/Kage NC 19 vs 20 para confirmar com o mestre; reteste ao vivo com a versão nova) + os novos desta versão: nenhum — o débito do custo do slot em Ryos (H2 p. 91) continua manual por decisão (não há automação de compra no sistema), não por falta de regra.

**Próximo incremento sugerido:** reteste ao vivo no servidor do mestre com a v2.16.0 (arrastar dispositivos, pasta nova do compêndio, console F12 aberto) — ou, se preferir continuar construindo, o próximo módulo a definir (a fila de incrementos confirmada está esgotada: Hijutsu, Aptidões de Combate, Shinobi, e depois v2.13.0–v2.16.0 foram refinamentos/pastas/previews decididos ao longo do caminho).

## CHANGELOG — v2.15.0 (mecânicas básicas da ficha + ficha maior e mais intuitiva)

**Contexto:** a pedido do usuário, com as opiniões dele sobre a ficha (pequena demais; faltam mecânicas básicas; arrastar tem que gastar pontos; token e retrato separados como no D&D; Golpear tem que se adaptar à arma; a ficha tem que facilitar, não complicar) e mais 4 direções dele: tirar os textos explicativos, comprimir as perícias, tirar os catálogos embutidos (o fluxo é arrastar do compêndio) e buscar referência em fichas de outros sistemas do Foundry. **Nenhuma regra dos livros muda** — o gasto de pontos já existia como conta na ficha (só não aparecia ao arrastar), o Golpear já existia como ataque de CC (só era sempre desarmado) e o campo "Equipada" é estado de interface, não regra (não há estado "equipada" nos livros). Referências usadas: **D&D 5e** (alternar retrato/token no cabeçalho; itens organizados), **PF2e** (o "+" da lista abre o navegador de compêndio em vez de embutir o catálogo; golpes nomeados pela arma equipada), **WFRP4e** (perícias em linhas densas com colunas), **CoC7** (perícias densas nome+valor, sem caixa por perícia), **Wicked Ones/Blades in the Dark** (a descrição do item vive na ficha do item, não em linha na ficha do ator) e a **API do Foundry v14** (drag/drop nativo do compêndio via `ActorSheetV2`).

**Ficha maior (920×700).** Antes: janela padrão 780×680. Depois: 920×700, redimensionável, rolagem intacta (o fix da v2.13.1 não foi tocado). Cabe em 1024×768 (920 < 1024 e 700 < 768), então nenhum aumento conflitou com o mínimo — não foi preciso explicar decisão contrária.

**Gasto de pontos ao arrastar (LB p. 20, 56, 84; LB p. 123–125; LB p. 29).** Antes: a conta de pontos já existia (`pontosPoderes` na ficha: totais − gastos), mas arrastar uma aptidão ou poder não mostrava nada — o jogador só via o restante mudar depois. Depois: ao arrastar, o sistema avisa na hora — aptidão: grátis nas 3 primeiras (`"X: gratuita (Nª das 3 aptidões gratuitas)"`), 2 PP nas seguintes; poder/jutsu: 1 PP por nível usado (`"X: −N PP. Restam M PP."`); jutsus básicos gratuitos não geram aviso de custo; hijutsu/clã custam 0 (LB p. 29) e não geram aviso de gasto. Quando faltam pontos, o aviso é de alerta (`"−N PP, mas só restam M PP — o item entrou mesmo assim (confirme com o mestre)"`) e **nunca bloqueia** — padrão do sistema. Remover o item devolve os pontos na conta, porque os totais são derivados dos itens presentes; **não há regra de reembolso nos livros** (busca por "reembolso" não achou nada) — nada foi inventado, e o comportamento está documentado aqui e em `DECISOES-AUTOMACAO.md`. Métodos novos no ator: `pontosPoderes()` (totais, gastos, gastosAptidoes, restantes, limite — agora a **fonte única** da conta; antes o cálculo era duplicado na ficha) e `custoAoAdicionar(item)` (custo antes de o item entrar). A linha de PP aparece na aba Poderes (antes só existia na aba Aptidões) e a da aba Aptidões foi encurtada para uma linha.

**Token e retrato separados, como no D&D (Foundry v14: `actor.img` e `prototypeToken.texture.src`).** Antes: a ficha tinha só uma foto (`actor.img`, com `data-edit="img"`). Depois: dois botões lado a lado no cabeçalho — Retrato (80 px, quadrado) e Token (56 px, redondo, como a imagem do mapa) — cada um com rótulo curto; apertar abre o FilePicker do Foundry para aquela imagem. Retrato grava em `actor.img`; token grava em `prototypeToken.texture.src`. Atores sem token continuam funcionando: sem textura própria, o contexto usa o retrato (mesmo fallback do Foundry) e o schema dá `false` para o campo novo dos equipamentos antigos. Ações novas: `editarRetrato`, `editarToken`.

**Golpear simplificado — um botão que se adapta (LB p. 257, 263; Punho de Ferro LB p. 58–60; Tabela de Armas LB p. 138–140).** Antes: o botão de ataque corporal (`#onAtacarCC`) era sempre desarmado — `(For÷2) + dano do Punho de Ferro` — e o de distância (`#onAtacarCD`) usava dano 0; o jogador tinha que saber que arma usar e digitar o dano nas manobras. Depois: o botão do HUD é **"Golpear (CC) — <nome da arma>"** (ou "Golpear (desarmado)") e **"Ataque à Distância (CD) — <nome da arma>"**; a arma é marcada na ficha com a caixa **"Equipada"** na lista de equipamentos (só aparece nas armas). Regras aplicadas: corporal `(For÷2) + dano da arma`; distância `(Des÷2) + dano da arma`; desarmado usa o Punho de Ferro quando o personagem tem a aptidão (dano letal ou não-letal à escolha; dano de arma 1 — For 8→2, For 10→3, For 12→4 no máximo — já implementado em `punhoDeFerroDanoArma()`), e 0 sem ela. Categorias da Tabela de Armas: corporal = Leve, Mediana, Longa, Pesada e Arremesso (a tabela diz que Arremesso vale "CC ou CD"); distância = Arremesso e Disparo; "Explosivo" não é arma de Golpear; armas de fogo ficam fora (o ataque delas é o Tiro, GAS p. 56–58). Uma arma corporal e uma à distância equipadas por vez; Arremesso ocupa os dois grupos (vale CC ou CD); a categoria da arma vai para `rollAtaque()` como `categoria`, então o bônus de Especialista continua funcionando. Métodos novos no ator: `ehArmaCorpoACorpo()`, `ehArmaDistancia()`, `armaCorpoACorpoEquipada()`, `armaDistanciaEquipada()`, `armaEquipada()`, `danoArmaGolpear()` e `equiparArma()`. Campo novo no item equipamento: `system.equipada` (boolean, inicial `false` — atores e itens antigos não quebram). **Outras manobras com a mesma ideia:** os 6 campos manuais de "Dano de Arma" do HUD (Ataque Oportuno, Ataque Furtivo, Golpe de Misericórdia, Investida, Puxar Projétil e Criar Arma) passam a vir **pré-preenchidos com o dano da arma equipada** (ou do Punho de Ferro, desarmado) — o jogador pode editar o número; nada muda na regra de cada manobra. A nota de Golpear da parte Manobras continua valendo (o −3 de arma marcial sem Usar Arma segue manual — TODO existente).

**Textos explicativos removidos da ficha.** Antes: 93 ocorrências de `class="ajuda"` em `actor-sheet.hbs` — parágrafos de ajuda, descrições de regras e notas explicativas em quase toda aba. Depois: 40 — só valores, estado, avisos de validação, fórmulas curtas (`{{t.formula}}`) e listas recolhidas (`<details>` de efeitos, agora só com nome/ação/custo). Removidos/encurtados, por aba: **Atributos** — PrecisaoNota, HabilidadeFormula, PericiaFormula, Kuchiyose.PericiasNota; **Sociais** — SociaisYinYangNota, AcoesSociaisNota, TestesSociaisNota, e a descrição de cada ação social (ficou só a fonte); **Poderes** — ConfrontoElementos (seção inteira, era só o texto), SelosMaoTitulo + SelosMaoTexto (o aviso de validação de selos ficou), JutsusBasicosNota, RankNota, PoderesComunsTexto, AptidoesNota, AptidoesBonusNota; **Aptidões** — o texto do efeito de cada aptidão do ator (o efeito completo vive na ficha do item — ref. Wicked Ones) e a linha de custo virou uma linha curta de PP; **Clã/Hijutsu** — ClaHijutsuNota, a nota do clã, as diferenças de forma do Jinchuuriki, as restrições do Samurai, ArmaduraSamuraiNota e as descrições dos efeitos de clã/hijutsu (ficaram nome/ação/custo/fonte); **Inventário** — CompartimentosNota, ArmasFogoNota (ficou só "Munição: N"), o efeito das armas de fogo e das ferramentas do ator; **Combate** — UltimoDanoRecebidoAjuda (o campo do In'yu Shoumetsu ficou só com rótulo curto e valor); **Criação** — Criacao.Nota (os valores do resumo e da evolução ficaram); **Kuchiyose** — Kuchiyose.FichaNota e as notas da espécie (atributos/perícias/poderes/voo, que são valores, ficaram); **Databook** — Databook.Nota, MapaPoderNota, EstaminaNota, BiografiaNota (o resumo do radar, que é acessibilidade, ficou); **Kugutsu** — Kugutsu.FichaNota, SlotsNota, ReceptaculoNota e o efeito de cada dispositivo (ficou só o "Não consta", quando há); **Configurações** — Config.Nota, RegrasOpcionaisNota, PontosPoderPorNCNota, VariaveisNota, RecuperacaoAceleradaNota, AtivacoesAutomaticasNota, RecursosExtrasNota (os toggles e valores ficaram). Os textos do **HUD não foram mexidos** — a direção era sobre a ficha; o HUD fica para uma decisão futura. Chaves removidas do `lang`: 34 no topo + 19 aninhadas (ver K2).

**Catálogos embutidos removidos — o fluxo é arrastar do compêndio (ref. PF2e).** Antes: a ficha embutia listas de consulta em quase toda aba. Depois: cada catálogo removido virou um botão **"Abrir compêndio — <nome>"** que abre o pacote correspondente (ação `abrirCompendio`, `game.packs.get(id).render(true)`). Removidos, por aba: **Poderes** — Jutsus Básicos (7, botão `jutsus`), Poderes Comuns (10 poderes, 74 efeitos, botão `poderes-comuns`; o aviso de validação dos poderes do ator foi movido para junto da lista dele); **Aptidões** — Catálogo de Aptidões de Combate (53, botão `aptidoes-combate`) e Aptidões Restritas Saika Ikki (7, botão `saika-ikki`); **Clã/Hijutsu** — catálogo de Hijutsus por livro (45, 4 botões: Livro Básico, Guia Avançado, Livro de Hijutsus, Hijutsus Vol 2) e catálogo de Clãs por livro (19 — sem botão de compêndio, porque clãs não são itens: o clã é escolhido no campo do cabeçalho); **Inventário** — catálogo de Armas de Fogo (botão `armas-fogo`) e de Ferramentas Utilitárias (botão `ferramentas-utilitarias`); **Combate** — catálogo de Manobras (36 entradas em texto — sem botão de compêndio, porque manobras não são itens: os botões vivem na parte Manobras do HUD). Cobertura verificada antes de remover: todos os catálogos removidos têm o conteúdo completo no compêndio correspondente (53 aptidões, 45 hijutsus, 74 poderes, 33 armas, 7 jutsus, 10 ferramentas, 5 armas de fogo + munição). Com os catálogos morreram os botões "Adicionar" e os handlers `#onAdicionarJutsuBasico`, `#onAdicionarAptidao`, `#onAdicionarArmaFogo` e `#onAdicionarFerramenta` (o fluxo agora é o drag/drop nativo do `ActorSheetV2`). **O que ficou e por quê (função real além de consulta):** os dispositivos da marionete (o seletor é a única forma de montar a marionete — não existe compêndio de dispositivos; criar um seria um incremento próprio); as aptidões restritas da aba Kugutsu (são as aptidões que o ator **já tem**, não um catálogo); os detalhes da espécie na aba Kuchiyose (dados do próprio ator); as listas de itens do personagem em todas as abas (com Rolar/Editar/Remover); os avisos de validação (estado, não consulta). A decisão D1 da v2.14.0 ("catálogos da aba Poderes mantidos como referência") fica **substituída** por esta versão, por direção do usuário.

**Perícias (e outras linhas) comprimidas.** Antes: cada perícia era um cartão com botão em cima e 3 campos embaixo (~100 px de altura) — 18 perícias ocupavam ~9 cartões altos e a ficha parecia gigante. Depois: cada perícia é **uma linha** — botão de rolar + total em negrito + Pts + Outro + Perito +2 — ~30 px por linha, 9 linhas para as 18 perícias, em grade de 2 colunas com linhas alternadas bege/taupe. As 4 habilidades de combate (CC/CD/ESQ/LM) viraram a mesma linha densa (botão + total + Base + Outro). Os cartões de atributo continuam cartões (identidade da planilha: números grandes), com padding menor (8→6 px, gap 6→4 px). Alvos de toque continuam ≥24 px (botões 24–28 px, inputs 24 px) — WCAG 2.2 AA mantido. Regras CSS mortas removidas (`.habilidade-campos`, `.pericia-campos`, `.check-perito`, `.habilidade-list .valor`).

**Chaves de idioma (K2).** Antes: 270 chaves no topo de cada arquivo. Depois: **243 chaves** em cada arquivo, idênticos: 34 removidas do topo + 19 aninhadas (as dos textos/catálogos acima + `AtaqueCorporal`, que saiu do botão do HUD) e 7 adicionadas (`AbrirCompendio`, `EditarRetrato`, `EditarToken`, `Equipada`, `Golpear`, `Retrato`, `Token`). `ArmaduraSamuraiNota` foi MANTIDA — ainda é usada no HUD (`samurai.hbs`). As 8 chaves `TYPES.*` continuam mantidas (o núcleo as lê).

**Arquivos alterados/criados:** `system.json` (2.15.0), `README.md`, `DECISOES-AUTOMACAO.md`, `TABELA-REGRAS.md`, `module/data/item.mjs` (`equipada`), `module/documents.mjs` (`pontosPoderes`, `custoAoAdicionar`, métodos de arma equipada), `module/sheets/actor-sheet.mjs` (janela 920×700, contexto sem catálogos, `tokenImg`, `pontosPoderes()` do ator, `_onDropItem` com aviso de gasto, 4 ações novas, 4 handlers mortos removidos, imports limpos), `module/hud/combat-hud.mjs` (contexto da arma, `#onAtacarCC`/`#onAtacarCD` adaptáveis), `templates/actor-sheet.hbs` (retrato/token, linhas densas, sem textos, sem catálogos, checkbox "Equipada"), `templates/hud/acoes.hbs` (rótulos com a arma), `templates/hud/manobras.hbs` (6 campos de dano pré-preenchidos), `styles/sistema.css` (imagens do cabeçalho, linhas densas, `.linha-pontos`, `.equipar`, limpeza), `lang/pt-BR.json`, `lang/en.json` (K2), `test-v2150.mjs` (novo).

**Como testar no Foundry (5 passos):**
1. Instale a v2.15.0 pelo manifesto e abra a ficha: a janela abre em 920×700; o cabeçalho mostra Retrato e Token lado a lado; as 18 perícias são linhas de uma linha (2 colunas); não há parágrafos de explicação nas abas (só rótulos, valores e avisos).
2. Arraste uma aptidão do compêndio Aptidões de Combate para um shinobi com 0 aptidões: aparece "gratuita (1ª das 3 aptidões gratuitas)" e a linha de PP não muda; arraste mais 3: a 4ª avisa "−2 PP. Restam N PP." e a linha de PP cai 2; arraste um poder de nível 3 com poucos PP: o aviso diz que faltam pontos e o item entra mesmo assim; remova os itens e os PP voltam.
3. Clique no Retrato e escolha uma imagem (FilePicker): só o retrato muda; clique no Token e escolha outra: só o token muda (veja no mapa ao arrastar o ator para a cena); crie um ator novo sem tocar no token: o token mostra o retrato.
4. Arraste uma katana do compêndio Armas para a ficha e marque "Equipada": o botão do HUD vira "Golpear (CC) — Katana"; mire um alvo e golpeie — o dano base é (For÷2) + dano da katana; desmarque e golpeie de novo: volta a "Golpear (desarmado)" e usa o Punho de Ferro (se tiver a aptidão); equipe um arco: o botão de distância vira "Ataque à Distância (CD) — Arco Longo"; abra a parte Manobras do HUD: os campos "Dano de Arma" já vêm com o dano da arma equipada.
5. Abra o console (F12) ao abrir ficha e HUD: nenhum erro; todos os rótulos em português (mesmo com o núcleo em inglês); os botões "Abrir compêndio" abrem os pacotes certos (Jutsus, Poderes Comuns, Aptidões de Combate, Saika Ikki, os 4 de hijutsus, Armas de Fogo, Ferramentas).

**TODOs que restam:** os mesmos da v2.14.0 (28 TODOs de hijutsus/clãs porque a regra não consta nos livros; divergência Jounin NC 12 vs 13 e Sannin/Kage NC 19 vs 20 para confirmar com o mestre; reteste ao vivo com a versão nova) + os novos desta versão: criar um compêndio de dispositivos Kugutsu (para tirar o seletor da ficha — incremento próprio, fora desta versão); o −3 de arma marcial sem Usar Arma continua manual (TODO existente); textos explicativos do HUD não foram mexidos (decisão futura do usuário).

**Próximo incremento sugerido:** reteste ao vivo no servidor do mestre com a v2.15.0 (ficha 920×700, gasto de pontos ao arrastar, token/retrato, Golpear com arma equipada, console F12 aberto) — ou, se preferir continuar construindo, compêndio de dispositivos Kugutsu (para completar o fluxo "tudo pelo compêndio" na aba Kugutsu).

## CHANGELOG — v2.14.0 (revisão de simplificação — mecânicas e organização do design)

**Contexto:** a pedido do usuário, revisão de todas as mecânicas e da organização do design procurando duplicação e complexidade sem valor. Espírito: sistema simples, compacto e limpo; sem automações complexas; não duplicar o que o Foundry já faz; informação aparece como informação, não como controle. **Nenhuma regra dos livros muda** — tudo aqui é apresentação ou código interno com o mesmo comportamento. As correções ao vivo da v2.13.1 (rolagem, i18n, retrato, HUD na frente) foram mantidas.

**HUD — só mostra o que o personagem tem (S1).** Antes: as 14 partes do HUD sempre renderizavam — um shinobi comum via os títulos Aptidões, Armas de Fogo, Ferramentas, Bijuu, Jinchuuriki e Samurai seguidos de "nenhum(a) X ainda". Depois: cada uma dessas 6 partes só existe quando o personagem tem o conteúdo (`{{#if aptidoes.length}}`, `{{#if armasFogo.length}}`, `{{#if ferramentas.length}}`, `{{#if bijuu.length}}`, `{{#if jinchuuriki.tem}}`, `{{#if samurai.tem}}`) e as notas "Sem X" foram removidas. Os avisos que só fazem sentido com conteúdo presente ficaram DENTRO: "BijuuDesligado" (ator tem poderes mas o toggle está desligado) e "JinchuurikiSemBijuu" (ator tem o hijutsu mas não escolheu Bijuu). Um shinobi comum passa a ver 6 seções em vez de 14 cabeçalhos. `kuchiyose`/`kugutsu` já eram condicionais e não mudaram; `turno`, `recursos`, `acoes`, `poderes`, `manobras` e `condicoes` são sempre relevantes.

**HUD — lista de manobras fora de Ações (S2).** Antes: a parte `acoes` listava os 36 nomes de manobras em texto, sem botão — duplicação pura da parte `manobras` (com botões) e do catálogo da aba Combate da ficha. Depois: a lista saiu; as manobras continuam com botões na parte `manobras` e como referência na ficha. O contexto `manobras` (catálogo inteiro passado ao HUD só para essa lista) saiu de `combat-hud.mjs`.

**HUD — cabeçalhos sem varrer o catálogo (S3).** Antes: os cabeçalhos de Avaliar e Auxiliar Aliado em `manobras.hbs` usavam `{{#each manobrasDetalhes}}{{#if (eq id ...)}}{{acao}}{{/if}}{{/each}}` para achar a ação de uma entrada. Depois: o `_prepareContext` do HUD já mapeava a ação por entrada — agora expõe `acaoAvaliar` e `acaoAuxiliarAliado` direto no contexto e os cabeçalhos usam `{{acaoAvaliar}}` / `{{acaoAuxiliarAliado}}`. Mesmo texto na tela, sem o loop.

**Ficha — Notas some dentro do Databook (S4).** Antes: a aba Notas só tinha o textarea de Biografia — uma aba inteira para um campo. Depois: a aba Notas foi removida (ficha de 13 para 12 abas) e a Biografia passou a ser editada no Databook, onde antes aparecia só para leitura. Mesmo campo (`system.biografia`), mesmo lugar que a planilha usa (página do Databook). A chave `Databook.BiografiaNota` foi atualizada e a chave `Tabs.Notas` foi removida.

**Ficha Identidade — pontos ficam só na Criação (S5).** Antes: 3 linhas de totais de pontos (PontosNC, Limites, PontosRestantes) repetiam informação que já existe na tabela da aba Criação (totais/gastos/restantes por categoria + linha de bases) e na linha de poderes restantes da aba Aptidões; o máximo por atributo já aparece em cada cartão de atributo. Depois: as 3 linhas saíram da Identidade; nada foi apagado do jogador, só o resumo duplicado. A variável de contexto `limitePoderPericia` saiu de `actor-sheet.mjs` (a função continua usada em `pontosPoderes` e na validação).

**Ficha Combate — habilidades duplicadas (S6).** Antes: a aba Combate repetia os 4 botões de rolagem CC/CD/ESQ/LM com os valores — os mesmos botões com edição existem na aba Atributos e no HUD (parte `acoes`). Depois: a lista saiu da aba Combate; ficam o resumo (iniciativa, deslocamento, alcance, tamanho/dureza/sensor, absorção, Dif de Esquiva, faixa, postura), o campo do In'yu Shoumetsu, as condições ativas e o catálogo de manobras.

**Ficha Clã — campo Clã duplicado com o cabeçalho (S7).** Antes: o campo `system.identidade.cla` aparecia duas vezes — no cabeçalho fixo da ficha (editável) e na aba Clã. Depois: o campo saiu da aba Clã; o input de Hijutsu + datalist continua lá (único lugar). O cabeçalho continua sendo onde o Clã é editado.

**Ficha Configurações — seção "Condições Simples" vazia (S8).** Antes: um título e uma nota sem conteúdo nem controle. Depois: título e nota removidos; a informação (Acelerado: +2 na Iniciativa) já existe na lista de condições do HUD e da ficha.

**Ficha Configurações — valores repetidos na nota de Variáveis (S9).** Antes: a nota terminava repetindo Dureza e Corações do Jiongu, valores visíveis nos campos de Identidade (Dureza) e da aba Clã (máx. de Jiongu). Depois: a nota ficou só com o texto, apontando onde cada valor é editado.

**Código — uma só fonte para "Dif do alvo mirado" (M1).** Antes: a conta "9 + ESQ do alvo mirado, ou null sem alvo" vivia em 6 lugares em `documents.mjs`: `_difAlvoMirado()` definido DUAS vezes na mesma classe (a segunda definição silenciosamente sobrescrevia a primeira), `_difContraAlvo()` com a mesma lógica, e cópias inline em `rollDisparo()`, `rollUsarFerramenta()` (Boleadeira/Rede) e `ShinobiItem.usar()`. Depois: só `_difAlvoMirado()` tem a conta; `_difContraAlvo()` delega para ele e os outros 3 lugares chamam um dos dois. Comportamento idêntico — mesma Dif, mesmos retornos null.

**Chaves de idioma mortas (K1).** Antes: 683 chaves em `lang/pt-BR.json`, 24 sem uso aparente. Depois: 25 chaves removidas dos dois arquivos (270 chaves cada, idênticos): as 9 que as mudanças desta versão deixaram órfãs (`Tabs.Notas`, `Config.CondicoesSimples`, `Config.CondicoesSimplesNota`, `Hud.SemAptidoes`, `Hud.SemArmasFogo`, `Hud.SemFerramentas`, `Hud.SemBijuu`, `Hud.SemJinchuuriki`, `Hud.SemSamurai`) e 16 mortas de versões anteriores verificadas uma a uma com grep (`Atuacao`, `Avisos.SemChakra`, `Dano`, `DefenderTecnica`, `HijutsusPorLivro`, `Manobras.Antecipar`, `Manobras.Flanquear`, `MudarAtitude`, `Sheet.Equipamento`, `Sheet.Hijutsu`, `Sheet.Npc`, `Sheet.Talento`, `System`, `Tabs.Atributos`, `Tabs.Biografia`, `Tabs.Jutsus`). As 8 chaves `TYPES.*` foram MANTIDAS — o núcleo do Foundry as lê para os títulos de janela, então o "sem uso" delas é falso positivo. O objeto vazio `Avisos` (que só tinha `SemChakra`) também saiu.

**README — escopo sem fragmento duplicado.** Antes: o parágrafo de escopo listava os incrementos até a v2.4.0, pulava para a v2.13.0, e um segundo parágrafo repetia a entrada da v2.4.0 e trazia as v2.5.0–v2.8.0, com "Fora desta base" duas vezes. Depois: um só parágrafo, com Samurai, Manobras restantes, Poderes comuns e Fechar os TODOs dos hijutsus no lugar cronológico certo e um só "Fora desta base".

**Considerado e deliberadamente mantido:**
- Resumo "Bônus das Aptidões" na aba Aptidões: mostra de onde vem cada número; os totais estão em Atributos, mas o detalhamento por aptidão não existe em outro lugar num só lugar.
- Lista de status "Ativações Automáticas" na aba Configurações: único lugar com o liga/desliga de todas as ativações automáticas de relance.
- Catálogos da aba Poderes (Jutsus Básicos, Poderes Comuns, Confronto de Elementos, Selos de Mão): listas de referência; as listas de "adicionar" seguem o mesmo padrão das de aptidões/armas/ferramentas.
- Catálogo de manobras (36 entradas em texto) na aba Combate: a referência vive aqui; o HUD tem só os botões.
- Resumo do Databook + texto-resumo do radar: duplicação intencional de acessibilidade (radar SVG puro é invisível para leitor de tela).
- Método `usar()` de `ShinobiItem` (224 linhas): roteador com muitos ramos; dividi-lo seria refatoração, não simplificação, com risco de mudar comportamento.
- `habilidadeEfetiva()` / `bonusAptidoes()`: já são fonte única — `habilidadeEfetiva` chama `bonusAptidoes()`.
- `rollDisparo()` e `rollAtaqueMarionete()`: regras próprias (disparo descarrega a arma; ataque da marionete usa CD do marionetista), não duplicatas de `rollAtaque`.
- `en.json` idêntico ao `pt-BR.json`: fallback deliberado (o Foundry exige o arquivo `en` quando o núcleo está em inglês), não duplicação a remover.
- Avisos de validação aparecendo na aba própria e no checklist da aba Criação: por desenho (o checklist agrega).
- CSS: os blocos `.shinobi-no-sho.sheet` e `.shinobi-no-sho.combat-hud` são preocupações separadas, não duplicação.
- `pontosPoderes` é calculado num só lugar (`actor-sheet.mjs`: totais/gastos/gastosAptidoes/restantes/limite).
- `validarConfiguracoes()` (`documents.mjs`): checa aptidões banidas presentes e totais Yin/Yang — propósito único, sem duplicata.

**Propostas que exigiriam mudar regra ou decisão do usuário — NÃO implementadas:**
- Esconder abas por tipo de ator (marionete/invocação não precisariam de Clã, Poderes, Criação etc.): exige uma matriz tipo×aba que não está nos livros — pedir decisão ao usuário.
- Fundir as partes do HUD "bijuu" + "jinchuuriki" numa só "Bijuu": servem atores diferentes (poderes opcionais para não-Jinchuurikis vs modos do Jinchuuriki) com toggles diferentes; com S1 cada uma só renderiza quando relevante.
- Fundir as abas da ficha "Poderes" + "Clã/Hijutsu": domínios diferentes; a aba Clã já é longa.

**Arquivos alterados/criados:** `system.json` (2.14.0), `README.md`, `DECISOES-AUTOMACAO.md`, `module/documents.mjs` (M1), `module/hud/combat-hud.mjs` (S2/S3), `module/sheets/actor-sheet.mjs` (S5), `templates/actor-sheet.hbs` (S4–S9), `templates/hud/aptidoes.hbs`, `templates/hud/armas-fogo.hbs`, `templates/hud/ferramentas.hbs`, `templates/hud/bijuu.hbs`, `templates/hud/jinchuuriki.hbs`, `templates/hud/samurai.hbs`, `templates/hud/acoes.hbs`, `templates/hud/manobras.hbs` (S1–S3), `styles/sistema.css` (regra órfã `.databook-biografia`), `lang/pt-BR.json`, `lang/en.json` (K1), `test-v2140.mjs` (novo).

**Como testar no Foundry (5 passos):**
1. Instale a v2.14.0 pelo manifesto e abra a ficha de um shinobi comum (sem aptidões de combate, armas de fogo, ferramentas, Bijuu, Jinchuuriki ou Samurai): o HUD deve mostrar só turno, recursos, ações, poderes, manobras e condições — nenhum título vazio nem "nenhum X ainda".
2. Dê ao mesmo ator uma aptidão de combate e uma arma de fogo: as partes Aptidões e Armas de Fogo aparecem no HUD com botões; tire os itens e as partes somem.
3. Abra a ficha: são 12 abas (sem Notas); a Biografia é editada no Databook; a aba Identidade não mostra mais os totais de pontos (eles estão na aba Criação); a aba Combate não repete CC/CD/ESQ/LM (estão em Atributos e no HUD); a aba Clã não tem mais o campo Clã (está no cabeçalho).
4. Mire um token inimigo e use um ataque à distância, um disparo de arma de fogo e a Boleadeira: a Dif deve ser 9 + ESQ do alvo nos três casos; sem alvo mirado, o sistema não inventa Dif (comportamento igual ao da v2.13.1).
5. Abra o console (F12) ao abrir ficha e HUD: nenhum erro; todos os rótulos em português (mesmo com o núcleo em inglês).

**TODOs que restam:** os mesmos da v2.13.1 (28 TODOs de hijutsus/clãs porque a regra não consta nos livros; divergência Jounin NC 12 vs 13 e Sannin/Kage NC 19 vs 20 para confirmar com o mestre; reteste ao vivo com a versão nova).

**Próximo incremento sugerido:** reteste ao vivo no servidor do mestre com a v2.14.0 (ficha com 12 abas, HUD só com seções relevantes, console F12 aberto) — ou, se preferir continuar construindo, o próximo módulo a definir com justificativa.

## CHANGELOG — v2.13.1 (correção dos defeitos do primeiro teste ao vivo)

**Contexto:** primeiro teste ao vivo no Foundry (mundo "sns teste", Foundry VTT v14 Build 370, como "mestre 2" [GM], sistema na v2.12.0 — as pastas da v2.13.0 ainda não estavam no servidor, por isso a lista plana de compêndios NÃO é bug). O teste encontrou 4 defeitos; todos corrigidos aqui. Nenhuma regra muda.

**1. GRAVE — ficha com altura fixa, sem redimensionar, conteúdo inalcançável.**
Sintoma ao vivo: a janela abria com ~695 px de altura e sem alça de redimensionamento; cabeçalho + 13 abas em 4 linhas ocupavam toda a altura, restando 0 px para o conteúdo das abas (que existia no DOM, mas era inalcançável — roda do mouse, PageDown e arrastar a borda não adiantavam; a linha da aba CONFIGURAÇÕES aparecia cortada pela borda). Causa raiz: o flex da v2.12.0 estava certo, mas o chrome fixo era alto demais para a janela de 700 px — título (~31 px) + cabeçalho (120 px) + recursos em grade (~230 px: as duas barras + bloco do In'yu + faixa + linha de tamanho, que quebravam em várias linhas nas colunas estreitas de 280 px) + abas em 4 linhas (~150 px) ≈ 530 px de ~658 px de área útil, e com a ajuda do In'yu quebrando em 3 linhas o corpo ficava com ~0 px: sem área para rolar, a roda sobre cabeçalho/abas não rola o corpo e o PageDown não o alcança. Correção em 3 camadas: (a) o chrome foi encolhido — o campo do In'yu Shoumetsu, a faixa de Vitalidade e a linha Tamanho/Alcance/Dureza/Sensor saíram do cabeçalho fixo e foram para a aba Combate (dentro do corpo rolável; a faixa e o alcance já existiam lá como itens do resumo — agora a informação está completa sem duplicar o cabeçalho), o retrato baixou de 96 px para 80 px e as abas foram compactadas (32 px de altura, 80 px de largura mínima); (b) a janela padrão baixou de 700 px para 680 px de altura, cabendo em viewport 1024×768 com a alça de redimensionar visível (a janela já era `resizable: true` — a alça ficava fora da tela quando a janela era maior que o viewport); (c) o `.window-content` virou rolável (`overflow-y: auto`) como SEGURANÇA: em operação normal o formulário tem `height: 100%` e preenche exatamente o `.window-content`, então só o `.sheet-body` rola e cabeçalho/abas ficam fixos; se a cadeia de flex falhar por qualquer motivo, a ficha inteira rola em vez de cortar o conteúdo — nada fica inalcançável. A janela ganhou ainda `min-height: 540px` para não encolher abaixo do usável. A ficha de item usa o mesmo fallback (o formulário dela já rolava). O HUD ganhou altura definida (600 px, antes sem altura — crescia além da viewport) e o `show()` agora sempre traz o HUD para frente (`bringToFront()`), porque no teste ele abriu atrás de outra janela e os botões ficaram "cobertos".

**2. Localização quebrada — chaves i18n cruas em toda a ficha.**
Sintoma ao vivo: quase todos os rótulos apareciam como chaves cruas (`SHINOBI.Vitalidade`, `SHINOBI.Chakra`, `SHINOBI.Atual`, `SHINOBI.Maximo`, `SHINOBI.Tabs.*`, `SHINOBI.Config.*`) e o título da janela como `TYPES.Actor.shinobi: Actor` — enquanto os textos fixos em português apareciam certos. Causa raiz: o mundo/núcleo estava em inglês ("en", o padrão do Foundry) e o sistema só declarava `lang/pt-BR.json` em `system.json > languages` — o Foundry carrega o arquivo de idioma do sistema conforme o idioma do núcleo, e sem arquivo para "en" nenhum arquivo do sistema era carregado (a checagem da v2.12.0 — 641 chaves, 0 faltando — era estática e não testava o carregamento). Correção: novo `lang/en.json` (conteúdo idêntico ao `pt-BR.json` — o sistema continua em pt-BR; o `en.json` é o arquivo de fallback que o Foundry exige, então os rótulos aparecem em português qualquer que seja o idioma do núcleo) declarado em `system.json > languages`, e chaves `TYPES.Actor` (shinobi, npc, invocacao, marionete) e `TYPES.Item` (jutsu, equipamento, talento, hijutsu) adicionadas aos dois arquivos — o título da janela passa a ser "Shinobi: Actor" em vez de `TYPES.Actor.shinobi: Actor`. Fontes: Community Wiki (Localization) e API v12 (`Localization._fallback` / `has(key, fallback=true)`): sem `en.json` não há fallback para as chaves do sistema.

**3. Retrato do ator quebrado (96×96) em todas as fichas.**
Sintoma ao vivo: a imagem de retrato falhava em todas as fichas (ícone de imagem quebrada), no ator "Actor" e na invocação "Sapos" do compêndio. Causa raiz (parcialmente confirmada): os atores do compêndio usavam `icons/svg/aura.svg` e os atores criados no mundo usam o padrão do núcleo (`icons/svg/mystery-man.svg`) — ambos existem no núcleo (verificado: `icons/svg/aura.svg` é carregado pelo Foundry; `DEFAULT_TOKEN = "icons/svg/mystery-man.svg"`), então o caminho em si não estava errado; sem acesso ao console do navegador no ambiente de teste não foi possível provar se a falha era do servidor/túnel ao servir `icons/*` ou do documento. Correção (não depende mais do núcleo): novo asset incluído no pacote, `assets/retrato-padrao.svg` (silhueta preta sobre bege, identidade da planilha, verificado dentro do zip); os 26 atores dos compêndios (23 Kuchiyose + 3 Kugutsu) passaram a apontar para ele; e um hook `preCreateActor` faz atores criados sem imagem (ou com o padrão do núcleo) receberem o retrato do pacote. Atores que já existem no mundo de teste com o retrato quebrado NÃO mudam sozinhos — o mestre corrige uma vez no console (F12, como GM): `game.actors.forEach(a => { if (!a.img || a.img === "icons/svg/mystery-man.svg" || a.img === "icons/svg/aura.svg") a.update({ img: "systems/shinobi-no-sho/assets/retrato-padrao.svg" }); });` (ou troca a imagem na ficha, uma a uma).

**4. Painel de condições do HUD inalcançável.**
Sintoma ao vivo: nenhum painel dedicado de condições foi alcançável (só o campo Postura e menções nos textos das manobras). Causa: o painel EXISTE (`templates/hud/condicoes.hbs`, parte `condicoes` do HUD, com os 28 botões de condição + débito de Sangrando) — estava inalcançável pelo mesmo problema de altura/rolagem do item 1. Com a altura definida (600 px) e o `.window-content` rolável do HUD, o painel fica alcançável rolando o HUD. Nenhum painel novo foi criado.

**O que NÃO é bug (não mexido):** compêndios em lista plana no servidor de teste — o servidor estava na v2.12.0; as pastas são da v2.13.0 (ver CHANGELOG v2.13.0 para o passo manual do mestre). Chakra máximo 10/10 com ESP 0 está correto (10 + 3×0). Não há ator Sasuke de exemplo nesse mundo; nenhum ator de exemplo foi criado.

**Verificação:** `test-v2131.mjs` — confere as opções de janela da ficha/HUD (redimensionável, alturas 680/600), a estrutura flex/overflow com o fallback do `.window-content`, as abas e o retrato compactados, o campo do In'yu dentro do corpo rolável (aba Combate) e fora do cabeçalho fixo, `lang/en.json` declarado e idêntico ao `pt-BR.json` com todas as chaves `localize` usadas resolvidas nos dois arquivos (incluindo `TYPES`), o retrato padrão existindo no pacote e os 26 atores de compêndio apontando para ele, a parte `condicoes` do HUD existindo com handler, e a regressão da v2.13.0 (execução real de `prepareDerivedData()` + Sasuke + `packFolders` com os 15 compêndios). `node --check` nos `.mjs` alterados; JSONs validados. Console do navegador não pôde ser aberto no ambiente de teste — reteste ao vivo pendente (ver teste de 5 passos abaixo).

## CHANGELOG — v2.13.0 (compêndios organizados em pastas na barra lateral)

**O que mudou:** os 15 compêndios, que apareciam todos soltos numa lista plana na barra de Compendium, agora aparecem organizados em 4 pastas, com 2 subpastas em Livros e 2 em Aptidões — divisão pedida pelo usuário (livros: Hijutsus e poderes básicos; aptidões: de combate, de técnica e shinobi; o restante completado por bom senso). Nenhum compêndio foi renomeado, removido ou duplicado: `name`, `type` e `label` de todos os 15 continuam iguais; nenhuma regra do sistema muda. A organização é declarada em `system.json > packFolders` (campo oficial do Foundry v14 — `PackFolderData`, API v14: cada pasta tem `name`, `sorting` (`"a"` = alfabética), `color` e `packs`, com subpastas aninhadas em `folders`, até 3 níveis). As cores seguem a identidade da planilha: Livros azul-marinho `#1F4E79`, Aptidões verde-escuro `#38761D`, Equipamentos cinza-escuro `#595959`, Invocações e Marionetes laranja `#E69138`.

**Árvore final (pasta → compêndios):**
- **Livros**
  - **Hijutsus** — Hijutsus — Livro Básico 4.1.b; Hijutsus — Guia Avançado (10 Anos); Hijutsus — Livro de Hijutsus 4.1.b; Hijutsus — Livro de Hijutsus Vol 2 (2026)
  - **Poderes Básicos** — Jutsus; Poderes Comuns (Livro Básico)
- **Aptidões**
  - **Aptidões de Combate** — Aptidões de Combate
  - **Aptidões de Técnica** — Aptidões de Kugutsu; Saika Ikki
- **Equipamentos** — Equipamentos; Tabela de Armas (Livro Básico p. 137–138); Armas de Fogo; Ferramentas Utilitárias
- **Invocações e Marionetes** — Espécies de Kuchiyose; Marionetes (exemplos)

**Decisões de organização (completando o "etc." do pedido):**
- **Sem pasta "Shinobi" dentro de Aptidões:** o pedido listava "Aptidões de combate, de técnica, shinobi etc.", mas não existe nenhum compêndio de aptidões gerais de shinobi — as aptidões do sistema já estão todas em Aptidões de Combate, Aptidões de Técnica (Kugutsu e Saika Ikki) ou dentro dos hijutsus. Criar a pasta vazia só para cumprir o nome deixaria uma pasta sem nada dentro; se um compêndio de aptidões gerais surgir numa versão futura, a pasta é criada na hora.
- **"Aptidões de Técnica" = Kugutsu + Saika Ikki:** as duas são aptidões restritas de uma técnica (marionetes e armas de fogo, respectivamente), não aptidões de combate gerais — por isso ficam separadas de Aptidões de Combate. A Aptidão de Kugutsu não foi para "Invocações e Marionetes" porque o compêndio é de aptidões (talentos), não de atores.
- **"Aptidões de Combate" com um só compêndio:** a pasta foi mantida mesmo com um único compêndio porque o usuário pediu a divisão explicitamente e porque é o lugar natural de futuras aptidões de combate (ex.: as 8 aptidões novas da v2.9.0 já caíram nesse compêndio).
- **Equipamentos e Invocações e Marionetes sem subpastas:** com 4 e 2 compêndios, respectivamente, subdividir só criaria pastas de um item — a pasta única já organiza o suficiente.

**ATENÇÃO — mundos já existentes (o do Ricardo, por exemplo):** o Foundry só aplica o `packFolders` do manifesto **uma vez por mundo**, na primeira vez que o sistema é carregado naquele mundo. Em mundos novos as pastas aparecem sozinhas. Em mundos que já usavam o sistema, atualizar para a v2.13.0 **não move os compêndios sozinho** — o mestre precisa redefinir a configuração de compêndios uma vez, assim (como GM, no console do Foundry, F12): `game.settings.set("core", "compendiumConfiguration", {});` e depois **atualizar a página duas vezes** (esperar a primeira atualização terminar por completo antes da segunda). Isso restaura a organização padrão do manifesto — inclusive as pastas novas. Aviso: esse comando descarta qualquer organização manual que o mestre tenha feito na barra de Compendium (pastas criadas à mão ou pacotes arrastados). Alternativa sem comando: o GM cria as 4 pastas à mão na barra de Compendium (botão direito → Criar Pasta) e arrasta cada compêndio para a sua pasta — o resultado é o mesmo e não apaga nada.

**Verificação:** `test-v2130.mjs` — confere os 15 compêndios com os mesmos `name`/`type`/`label` da v2.12.0 e arquivos `.db` existentes e válidos, cada compêndio na pasta esperada conforme a árvore acima, nenhuma pasta vazia, nenhuma duplicata de `name`, cores hex válidas, ordenação alfabética e a regressão da v2.12.0 (execução real de `prepareDerivedData()` + Sasuke). `node --check` nos `.mjs` alterados; JSONs validados. Não testado ao vivo no Foundry.

## CHANGELOG — v2.12.0 (auditoria completa + correções + refinamento de design/UX)

**Erros encontrados e corrigidos (auditoria completa do sistema — todos os `.mjs`, templates, CSS, `lang/pt-BR.json`, `system.json` e os 15 compêndios):**
- **ERRO CRÍTICO — `prepareDerivedData()` derrubado por TDZ (`module/data/actor.mjs`):** as closures `temTalento`/`temHijutsu` e `claLower = normNome(claNome)` (usadas no bloco de modificadores de máximo da v2.9.0 — Corpulência, Chakra Expandido, Rinnegan) referenciavam `itensAtor` e `claNome`, mas as declarações `const` só existiam depois, no bloco de recursos especiais. Resultado: `ReferenceError: Cannot access 'claNome' before initialization` ao abrir qualquer ficha desde a v2.9.0 — `this.derivados` nunca era criado, então TODOS os valores derivados da ficha e do HUD ficavam vazios (alcance CC, deslocamento, bônus de iniciativa, pontos restantes, bônus de postura, dureza de corpo, Sensor) e os máximos de Vitalidade/Chakra ficavam no valor inicial do schema (10/10). Correção: as duas declarações subiram para antes do primeiro uso, com comentário explicando o TDZ; as declarações duplicadas de depois foram removidas. Reproduzido em Node com o stub do Foundry antes da correção e confirmado sem erro depois (ator novo NC 4: Vitalidade máx. 30, Chakra máx. 10, alcance CC 1, deslocamento 10). **Por que os testes não pegaram:** a regressão Sasuke dos testes antigos era só aritmética (`10 + 3*vig + 5*nc === 33`), nunca executava `prepareDerivedData()`. O `test-v2120.mjs` agora executa `prepareDerivedData()` de verdade (shinobi, invocação e marionete) e confere os valores do Sasuke.
- **Ficha sem rolagem (bug principal):** o template da ficha não tinha wrapper de corpo e o CSS não definia nenhuma regra de `overflow` — no ApplicationV2 do Foundry v14 o `.window-content` não rola sozinho, então tudo abaixo da altura da janela era inalcançável. Correção: novo `<div class="sheet-body">` envolvendo as 13 seções de aba em `templates/actor-sheet.hbs`; CSS com `height: 100%` no formulário, `.window-content { overflow: hidden }` (sem duas barras), áreas fixas (título, cabeçalho, recursos, abas) com `flex: 0 0 auto` e `.sheet-body { flex: 1 1 auto; min-height: 0; overflow-y: auto }`. Cabeçalho e abas continuam visíveis enquanto o corpo rola — testado em 1024×768 e janela ~600px de altura. A ficha de item recebeu a mesma correção (o próprio formulário rola) e o HUD ganhou `max-height: calc(100vh - 60px)` com `.window-content` rolável, para não passar da altura da tela.
- **"Alcance corpo-a-corpo: m" sem número (print do usuário):** sintoma do erro crítico acima — `{{system.derivados.alcanceCC}}` era vazio porque `derivados` não existia. A tabela de tamanhos estava correta (Médio = 1 m, LB p. 271–272) e o cálculo `tam ? tam.alcanceCC : 1` também. Com a correção do TDZ, o valor volta a ser 1 m para tamanho Médio. Teste dedicado no `test-v2120.mjs`.
- **Campo "DANO DO ÚLTIMO ATAQUE" solto (print do usuário):** era um `.campo-linha` dentro de `.recursos`, com o rótulo longo "Dano do último ataque (In'yu Shoumetsu, LB p. 121)" quebrando no meio. Correção: bloco próprio `.campo-ultimo-dano` de largura total, com borda e fundo taupe-claro, rótulo curto ("Dano do último ataque"), campo estreito centralizado em negrito e a fonte/regra como texto de ajuda ("In'yu Shoumetsu (LB p. 121) cura até o dano de UM ataque sofrido (1 de chakra por 2 de Vitalidade; 1× por dia). Anote aqui o dano do último ataque."). Mesma função, mesmo campo (`system.recursos.ultimoDanoRecebido`); só apresentação.

**Verificado na auditoria e SEM erro (nada a corrigir):** `node --check` em todos os `.mjs`; 641 chaves de localização usadas, 0 faltando em `lang/pt-BR.json` (33 chaves definidas nunca usadas — só peso morto, sem efeito); todos os 100 `data-action` estáticos têm handler (ficha, item e HUD usam `actions:` no `DEFAULT_OPTIONS`); os 12 efeitos Bijuu e as 35 técnicas/efeitos Jinchuuriki (ids dinâmicos `{{e.id}}`/`{{t.id}}`) têm handler no HUD; 15 compêndios declarados = 15 arquivos `.db`, todos JSONL válidos, sem `_id` duplicado, todos com `name` e `type`; tipos de ator/item do `system.json` conferem com os dataModels do `main.mjs` e com os compêndios; `pctRecurso` protegido contra divisão por zero (máx. 0 → 0%, com clamp 0–100); todos os campos `system.derivados.*` usados nos templates são atribuídos em `prepareDerivedData()`; Velocista (deslocamento 10 + Agi, LB p. 21–24) e Reflexos/Intuição continuam aplicados por `bonusAptidoes()` nas rolagens e exibidos à parte — por desenho, não é erro; tabelas usam o estilo genérico da ficha (a classe `.tabela-regras` sem regra própria é só um gancho, sem efeito visual); barra de abas com flex-wrap — as 13 abas quebram em linhas sem sumir ou cortar em larguras menores (botões com `min-width: 76px` abaixo de 1024px).

**Refinamentos de design/UX (dentro da identidade da planilha — nenhuma regra muda, nenhum campo some):**
- **Rolagem da ficha (acima):** o jogador agora alcança o fim de qualquer aba; cabeçalho e abas ficam fixos e visíveis.
- **Feedback de clique:** botões da ficha e do HUD ganham estado `:active` (preto com texto branco, mesmo visual do selecionado) — o jogador vê que o clique foi registrado antes da re-renderização. Motivo: sem feedback, o jogador clicava duas vezes achando que o primeiro clique não tinha funcionado.
- **Campo do In'yu Shoumetsu (acima):** rótulo curto + regra como ajuda — o jogador entende para que serve o campo sem precisar abrir o livro.
- **HUD com altura limitada:** `max-height: calc(100vh - 60px)` + rolagem interna — o HUD não some para baixo da tela quando muitas partes estão abertas.

**Verificação:** `test-v2120.mjs` — 148 testes, 0 falhas: executa `prepareDerivedData()` de verdade (shinobi novo NC 4, Sasuke, invocação, marionete), alcance CC não vazio, regras CSS de rolagem presentes, campo do In'yu Shoumetsu com a nova estrutura, chaves de localização, compêndios, PARTS do HUD e regressão Sasuke (Vitalidade 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1, iniciativa +5, deslocamento base 12 / com Velocista 13). `node --check` nos `.mjs` alterados; JSONs validados. Não testado ao vivo no Foundry.

## CHANGELOG — v2.11.0 (redesign do HUD de combate no mesmo visual da planilha Ficha SnS 2.1e)

**O que entrou (só apresentação — nenhuma regra, fórmula, dado ou comportamento muda; nenhum botão ou parte some):**
- **Identidade da planilha no HUD:** fundo bege (#E8E1D1), linhas alternadas bege/taupe (#C9C2B2), barras pretas de seção com título branco em negrito e caixa alta, números grandes centralizados em negrito, bordas retas de 1 px, sem cantos arredondados e sem sombras, fonte Titillium Web com fallback. Ficha e HUD agora têm a mesma identidade visual — o HUD deixa de ser escuro.
- **Recursos refeitos:** barras finas (16px) de largura total com preenchimento proporcional (verde #38761D para Vitalidade, azul #0B5394 para Chakra, preto para Absorção, cor da planilha para o Recurso Extra) e valores rotulados ATUAL / MÁXIMO na linha abaixo, em negrito. Adaptação de compacidade: na planilha a barra é larga e o valor fica dentro dela; no HUD o texto sobre o preenchimento falharia em contraste quando a barra está quase vazia, então o valor vive fora da barra.
- **Listas e blocos:** itens com borda preta reta e fundo branco, linhas de ajuda em taupe; blocos avulsos (combo, bônus de Senjutsu, manobras) em caixa branca com borda preta; avisos em amarelo-claro com filete vermelho; subtítulos em negrito e caixa alta com filete preto.
- **Botões e estados:** botões brancos com borda preta reta, 28px de altura mínima (mínimo WCAG 24px, sem ocupar a altura da ficha); ação selecionada preta com texto branco; ação gasta com fundo taupe + riscado (o rótulo já traz ✓); condição ativa preta com texto branco + ✓; botão desabilitado de verdade quando sem recurso.
- **Acessibilidade:** contraste verificado (WCAG 2.2 AA, ≥4,5:1) para os mesmos 12 pares da ficha; os tons que falham (#38761D como texto, #6AA84F e #4A90E2 com texto branco) nunca são cor de texto no HUD — só preenchimento de barra ou acento. Barras com equivalente em texto (ATUAL / MÁXIMO) e role="meter"; foco visível de 3 px; alvos ≥28 px; `.window-content` com o fundo claro (o Foundry pinta o fundo padrão escuro por cima).
- **Mínimo de JS:** só os percentuais das barras (`pctVitalidade`, `pctChakra`, `pctAbsorcao`, `pctRecursoExtra`) calculados em `_prepareContext` do HUD — apresentação pura, mesmo cálculo da ficha.

**Verificação:** `test-v2110.mjs` — testes estáticos (templates do HUD referenciados existem, classes CSS usadas no HUD existem, chaves de localização usadas existem, contrastes ≥4,5:1, nenhum botão ou parte do HUD sumiu em relação à v2.10.0) + regressão Sasuke (Vitalidade 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1, iniciativa +5). `node --check` nos `.mjs` alterados; JSONs validados. Não testado ao vivo no Foundry.

## CHANGELOG — v2.10.0 (redesign da ficha baseado na planilha Ficha SnS 2.1e)

**O que entrou (só apresentação — nenhuma regra, fórmula, dado ou comportamento muda; nenhum campo some):**
- **Identidade da planilha na ficha:** fundo bege (#E8E1D1), linhas alternadas bege/taupe (#C9C2B2), barras pretas de seção com título branco em negrito e caixa alta, números grandes centralizados em negrito, bordas retas de 1 px, sem cantos arredondados e sem sombras, fonte Titillium Web com fallback para as fontes do sistema. Faixa preta "SHINOBI NO SHO" no topo da ficha.
- **Barra de abas resolvida:** as 13 abas agora quebram em linhas (flex-wrap) em vez de estourar numa linha só — todos os nomes inteiros e visíveis de uma vez, sem rolagem escondida; aba ativa preta com texto branco. Escolha justificada: sem conteúdo escondido, ordem de tabulação natural, sem JS.
- **Grade de atributos resolvida:** cada atributo virou um cartão com botão de rolagem em cima e campos rotulados embaixo (Valor, Precisão grande, Outro, Resistência Maior, Máx.) — rótulo sempre acima do campo, sem sobreposição a partir de 1024×768. Mesmo padrão aplicado às habilidades de combate, perícias (Pontos, Outro, Total, Perito) e sociais.
- **Cabeçalho resolvido:** Vila, Clã e NC com rótulos em negrito e caixa alta acima de cada campo; Vitalidade/Chakra com barra proporcional de largura total e valores rotulados ATUAL / MÁXIMO (o máximo deixou de ser um campo desativado sem rótulo e virou texto "Máximo N"). Absorção e Recurso Extra no mesmo padrão.
- **Acessibilidade:** contraste verificado (WCAG 2.2 AA, ≥4,5:1) para todos os pares texto/fundo usados; dois tons da planilha foram ajustados sem mudar a identidade — texto verde #38761D (4,27) → #2E5A15 (6,23); verde-claro #6AA84F e azul-claro #4A90E2 com texto branco falham (2,87 e 3,29) e só aparecem como acento ou com texto escuro; o preenchimento das barras usa os tons escuros #38761D e #0B5394. Barras com equivalente em texto (ATUAL / MÁXIMO) e role="meter"; foco visível de 3 px; alvos ≥32 px.
- **HUD de combate inalterado:** mantém o tema escuro anterior — as regras da ficha vivem sob `.shinobi-no-sho.sheet` e as do HUD sob `.shinobi-no-sho.combat-hud`.
- **Mínimo de JS:** só os percentuais das barras (`pctVitalidade`, `pctChakra`, `pctAbsorcao`, `pctRecursoExtra`) calculados em `_prepareContext` — apresentação pura, sem regra.

**Verificação:** `test-v2100.mjs` — testes estáticos (templates referenciados existem, classes CSS usadas existem, chaves de localização usadas existem, contrastes ≥4,5:1) + regressão Sasuke (Vitalidade 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1, iniciativa +5). `node --check` nos `.mjs` alterados; JSONs validados. Não testado ao vivo no Foundry.

## CHANGELOG — v2.9.0 (incremento Fechar os TODOs restantes fora dos hijutsus — LB; GAS; H1; H2)

**O que entrou (fechamento dos TODOs fora do catálogo de hijutsus/clãs; os 28 TODOs de hijutsus/clãs da v2.8.0 não foram mexidos):**
- **8 aptidões de combate novas no catálogo (45 → 53):** Agarrar Agressivo (GAS p. 34), Desarme Agressivo (LB p. 70), Resistência Maior (LB p. 76, Esp 6 — refazer um teste de resistência, sem bônus numérico), Shunjutsu (LB p. 85), Imobilização (GAS p. 34), Técnica Acelerada (LB, Esp/Int 12), Roubar (GAS p. 35–36) e Rashoumon (H2 p. 140–141, Aptidão Comum). Correção: pré-requisito do Impedir Selos é Des 12, não 14 (Des 14 é do Iaigiri — H1 p. 78); Seguir Passo é sub-efeito do Impedir Selos, sem pré-requisitos próprios.
- **Guerreiro:** pré-requisito por categoria de arma — For ou Des 8 (Leves) ou 10 (Medianas, Longas ou Pesadas) (GAS p. 27); a validação avisa o valor exigido quando a categoria está preenchida.
- **Poderes comuns:** Barreira — duração Sustentada para Ninpou, permanente para sólidas (LB p. 97–98); Algemar — teste de CD (regra geral LB p. 88–89); Tremor — nível base Nv 2, sem conflito (LB p. 103–104); Meteoros — regra completa (LB p. 108); Rasengan Elemental — "elemento nível 2" agora verificado (Katon/Raiton/Fuuton ≥ 2, LB p. 122); In'yu Shoumetsu — campo manual "Dano do último ataque" na ficha (LB p. 121).
- **Bijuu:** Sangoshō custo 4 e Manto de Lava custo 5 pela regra geral (custo = nível usado, LB p. 91 — o GAS não declara os custos); Kagenade com as regras do Nikudan Hari Sensha (LB p. 152).
- **Tabela de Armas (LB p. 137–138):** transcrição completa (33 armas) em `TABELA_ARMAS` + novo compêndio `packs/armas.db`; Criar Arma consulta a tabela (valor informado prevalece como override). Novos equipamentos especiais: Armadura a Vapor (H1 p. 42–43), Soprador de Bolhas (H1 p. 46) e Bastão de Yagura (H2 p. 136) — `packs/equipamentos.db` com 4 entradas.
- **Tamanhos (LB p. 272):** tabela completa dos 10 tamanhos + `ajustesTamanho(atacanteId, defensorId)`.
- **Combo de Elementos (LB p. 90–91):** validador puro (`validarComboElementos`) + postagem no chat + seletores no HUD (ação completa sozinho, padrão para ambos com aliado; paga os dois custos).
- **Senjutsu (GAS p. 18):** 7 bônus de 1 ponto de Chakra Senjutsu, com débito e botões no HUD.
- **Armas de fogo:** recarga dupla com Ambidestria (GAS p. 57); Identificar disparo — Perceber Dif 14 (GAS p. 56); penalidade sem Usar Pólvora: só aviso citando o −3 geral (LB p. 128) — o livro não dá valor próprio (GAS p. 56–58).
- **Manobras:** Imobilização implementada (`rollImobilizar`, GAS p. 34) com botão no HUD; Prestar Ajuda — ação de movimento (LB p. 36–37); Ajudar Aliado — Dif não consta (LB p. 267; GAS p. 87).
- **Kuchiyose:** regra de Voo (LB p. 53; p. 270–271) — altura = Agilidade, exibida na ficha da invocação; ataque dos vermes dos Dokis (H2 p. 108–109).
- **Shinobi:** EXP decimal (Evolução Lenta, LB p. 31); evolução por EXP aos 100 pontos com zeramento (LB p. 32) — botão na ficha; Descansar (LB p. 259–260) — botão no HUD; Chakra 0 = exausto (aviso na ficha e no HUD); Corpulência +3×Vig de Vitalidade (LB p. 150–151); Chakra Expandido +50% (LB p. 193); Rinnegan −10% de chakra (H1 p. 65–75); dureza de corpo derivada (maior fonte vence: Armadura Óssea, Predador Aquático, Resistência Insaciável, Resiliência); Resiliência −5 m no deslocamento (LB p. 151); Burro de Carga — limite de compartimentos 4/5/6 com For 4/8/12 (GAS p. 41); Kousen 1 item/1 comp. (LB p. 138); Tampões de Ouvido sem compartimentos (GAS p. 70).
- **Regras confirmadas como "não consta" (não inventadas):** fórmula do máximo de Chakra Bijuu (H1 p. 25–26); lista dos 12 selos por nome (GAS p. 44); Rasengan como Bloqueio (LB p. 121–123); Dif de Ajudar Aliado; Judô (só na planilha); Furtividade Perceptiva; Alterações em Poderes; Controle Perfeito Nv 2 (não existe — LB p. 250); divergência Jounin NC 12 vs 13 e Sannin/Kage NC 20 vs 19 (LB p. 28–29 vs p. 31 — confirmar com o mestre).

**Verificação:** `test-v290.mjs` — 83 testes, 0 falhas (regras fechadas + regressão Sasuke: Vitalidade 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1, iniciativa +5). `node --check` nos `.mjs` alterados; JSONs validados.

## CHANGELOG — v2.8.1 (correção do manifesto)

**O que entrou (só a correção do `system.json`; nenhuma regra, ficha ou HUD muda):**
- `description` atualizada: estava na v2.6.0 (manobras), agora descreve a v2.8.0 (TODOs dos hijutsus fechados, 303 efeitos) e a correção.
- `download` corrigido: apontava para o zip da v2.4.0; agora aponta para `releases/download/v2.8.1/shinobi-no-sho-v2.8.1.zip`. Sem isso, quem instalasse pelo manifesto baixaria o sistema v2.4.0.
- `version` 2.8.0 → 2.8.1.

**Verificação:** JSON válido; zip conferido com `unzip -l` (raiz `shinobi-no-sho/`, `system.json` 2.8.1).

## CHANGELOG — v2.8.0 (incremento Fechar os TODOs dos hijutsus — LB, GAS, H1, H2)

**O que entrou (só fechar os TODOs dos campos `todo` dos hijutsus
e clãs; nenhum módulo novo; nada que funcionava na v2.7.0 foi
refeito):**
- **Levantamento completo:** 63 TODOs nos campos `todo` de
  `HIJUTSU_DETALHES` (44) e `CLA_DETALHES` (19). Destes, **35
  foram fechados** nesta versão (todo vazio) e **28 permanecem**
  como TODO explícito porque a regra não consta nos livros — a
  lista completa está em `TABELA-REGRAS.md`.
- **Catálogo de efeitos `EFEITOS_HIJUTSU` / `EFEITOS_CLA` (303
  efeitos, 38 hijutsus + 18 clãs):** cada efeito traz id, nome,
  nível (null quando o livro não dá nível), ação, custo de chakra
  (null quando o livro não informa), custo de Vitalidade,
  descrição completa e fonte livro+página. Por fonte: Livro
  Básico 87 efeitos (8 clãs + Dokujutsu, Hachimon, Hibon,
  Versatilidade, Tensai, Jinchuuriki, Samurai), Hijutsus 4.1.b
  65 efeitos (6 clãs + Juuinka, Kamijutsu, Nintaijutsu, Rinnegan,
  Senninka), Vol 2 p. 7–62 65 efeitos (Shimura, Hoshigakure,
  Bakuton, BukiSenmon, Choujuu Giga, Daikiga, Gorudogumo,
  Hebinomichi, Jashin, Jingokuon, Jiongu), Vol 2 p. 63–135 +
  Guia 68 efeitos (Jiton II, Kakuran Tensai, Jinton, Kibaku
  Nendo, Kuroi Kaminari, Mateki, Mei, Nan no Kaizou, Ranton,
  Rinbo: Hengoku, Shakuton, Shouton, Souma, Tessenjutsu, Zetsu,
  Senjutsu, Aoi Katon), Uchiha + Uzumaki 18 efeitos (LB p.
  180–195). Arquivo gerado `module/efeitos-hijutsu.mjs`
  (gerador `gerar-efeitos-hijutsu.mjs`, pesquisas em
  `pesquisa-v280-a.json` … `pesquisa-v280-e.json`).
- **Destaques fechados:** técnicas do Jiongu (Membros
  Esticáveis, Tentáculo de Fios, Hasukonsutoraku, Costura de
  Membros — H2 p. 53–62); os 8 portões do Hachimon (LB p.
  210–212); Rinbo: Hengoku completo (H2 p. 124–127); Armadura a
  Vapor e Soprador de Bolhas transcritos na mecânica (H1 p. 43,
  46); Desarme Agressivo confirmado no livro (LB p. 70);
  Kagura Shingan fechado — a LB p. 193 remete à p. 213, que não
  traz regras próprias (a p. 213 é o capítulo do Jinchuuriki);
  corresponde à aptidão Sensor (LB p. 273); Garra Felina 7+
  confirmado que NÃO consta (GAS p. 100–102 só lista Aoi Katon
  4, 5 e 6); Sarutobi confirmado sem poderes próprios (LB p.
  173).
- **Ficha (aba Clã/Hijutsu):** cada hijutsu do ator mostra os
  efeitos catalogados (nome, nível, ação, custo, fonte,
  descrição) em lista expansível, com aviso dos efeitos acima do
  nível do item; o clã escolhido mostra os seus efeitos; o
  catálogo por livro mostra a contagem de efeitos de cada
  entrada.
- **HUD (parte "poderes"):** cada hijutsu mostra os efeitos
  (nome, nível, ação, custo, fonte) em lista expansível, com
  "acima do nível do item" nos efeitos de nível maior que o do
  item. O uso continua pelo botão Rolar (`usar()`); nenhum
  efeito ganhou botão próprio — os efeitos são texto com custo,
  como no livro.
- **Validação como aviso (nunca bloqueio):** `validarHijutsu()`
  agora avisa também os efeitos acima do nível do item (ex.:
  Hachimon Nv 1 avisa os portões 2–8). A regra clã OU hijutsu
  (LB p. 29) continua igual.
- **Compêndios por livro regenerados:** as 45 entradas dos 4
  compêndios agora trazem o texto dos efeitos no campo
  `efeitos` (38 entradas com efeitos; 7 sem efeitos
  catalogados: Kuchiyose, Magen, Sanbi/Yonbi/Gobi/Rokubi Suiton
  e Kugutsu — ver TODOs). `_id`s preservados; gerador em
  `gerar-hijutsus.mjs`.
- **O que NÃO entrou (TODO explícito, 28 campos):** custos de
  chakra que o livro não informa (Mina Explosiva, efeitos
  exclusivos de Mei e Ranton, Prisão Cristalina/Aprimorar/
  Labirinto do Shouton, criação da sombra do Rinbo, Badalar do
  Sino e Osekkai, Ouro Reluzente do Jiton II, Golem de Pedra do
  Jinton); custos variáveis registrados como null (nível do
  poder — Nara, Yamanaka, Kibaku Nendo, Jinton, Zetsu); níveis
  que o livro não lista (Shikakyu Nv 4; Kagejutsu Nv 2 e 7;
  Shindenshin Nv 2 e 4); Marionete Morta (manual — H2 p.
  99–100); pré-requisitos do Seguir Passo (não listados — H1
  p. 78, confirmar com o mestre); "dominar o par de técnicas do
  Mangekyou" (não definido — LB p. 192); significado das
  "Opções 1 e 2" do Uzumaki (não explicado — LB p. 193);
  Congelamento do Shouton (regras em H1 p. 18, fora do Vol 2);
  Maximizar do Jinton (sem regras nas p. 71–76); Jashinista
  Experiente (sem efeito mecânico — H2 p. 45); ficha da Bijuu
  solta (fora de escopo — H1 p. 23); Garra Felina 7+ e bônus do
  Manto (confirmado que não consta / o jogador aplica).

**Verificação:** `node --check` nos 8 `.mjs` OK; JSONs válidos;
`node ~/workspace/shinobi-no-sho/test-v280.mjs` — 2267 pass, 0
fail; regressões v2.7.0–v0.4.0 só com as falhas conhecidas por
desenho (asserts de versão antiga, pack `hijutsus.db` removido
na v2.4.0, contagem de packs/manobras de versões posteriores).

## CHANGELOG — v2.7.0 (incremento Poderes comuns do Livro Básico — LB p. 91–123; GAS p. 48–55)

**O que entrou (só os poderes comuns do Livro Básico; os 7 jutsus
básicos já estavam na v2.6.0 e NÃO foram refeitos; nenhum hijutsu
ou clã entra — só as técnicas comuns):**
- **Catálogo `PODERES_COMUNS` (10 poderes, 74 efeitos):** Ninpou
  (17 efeitos LB p. 91–102 + 8 efeitos novos do GAS p. 48–55:
  Dano Contínuo, Deslocamento a Vácuo, Projetar, Purificar,
  Repelir, Cegante, Flutuar e Desastre), Doton (3, LB p. 103–104),
  Fuuton (3, LB p. 105–106), Katon (2, LB p. 107–108), Raiton (3,
  LB p. 109–110), Suiton (3, LB p. 111–113), Fuuinjutsu (11, LB
  p. 114–119), Iryou Ninjutsu (4, LB p. 120–121), Rasengan (4, LB
  p. 121–123) e Magen (16, LB p. 233–239). Cada efeito traz ação,
  alcance, alvo, dano, duração, custo, selos, teste (CC/CD/nenhum),
  resistência, evoluções, revisões do GAS e fonte livro+página.
  Taijutsu NÃO tem poderes próprios no livro: é simulado pelas
  aptidões de combate (manobras, LB p. 30) — não há poder
  "Taijutsu" no catálogo.
- **Números que entram nas rolagens:** dano comum do poder =
  nível usado + Espírito ÷ 2 (LB p. 91); Dif do poder = 9 + nível
  + Espírito ÷ 2; dureza comum = nível + Espírito ÷ 2 (+2 Doton);
  bônus de dano do elemento: Fuuton +2, Katon +2, Raiton +1 (LB
  p. 91); Canhão/Raio/Coluna = 2× nível; Flechas = 2 por projétil
  (1 por nível); Descarga = metade do dano comum; Lâmina de Vento
  = 1 por lâmina (1 por nível); Meteoros = 1 fixo por nível por
  meteoro (sem dano base nem bônus); Colisão de Ondas = 10 fixo
  (14 no Nv 8, 18 no Nv 10); Rasengan Básico = 2 + nível + Espírito
  ÷ 2; Rasengan Completo = nível + Espírito; Desastre = 3× nível
  (GAS p. 55); resistência de Magen = 9 + nível + Inteligência ÷ 2
  (LB p. 233); cura do Iryou = nível + metade da Medicina (+1
  Perito, +1 Perícia Inata; em si mesmo, metade até o Nv 3 — LB
  p. 120); In'yu Shoumetsu = 1 de chakra por 2 de Vitalidade
  curada (LB p. 121).
- **Uso em combate (item jutsu com `efeitoId`):** o custo de
  chakra vem do efeito (nível usado, fixo, 2+nível, 3×nível ou
  "variável" — nesse caso o sistema não debita e o chat avisa para
  pagar o que o texto descreve); o dano base vem do efeito (com o
  bônus do elemento, salvo Meteoros, Colisão de Ondas e Rasengan
  Elemental); Capacidade só vale para efeitos comuns (não para
  efeitos exclusivos de elemento — LB p. 91); efeitos sem teste de
  acerto postam a resistência no chat (teste e Dif); Magen posta a
  Dif de Inteligência e a Dif de toque (CC, 8 + 2× nível); Barreira,
  Prisão de Água, Névoa e Nuvem postam a dureza do poder; Rasengan
  Elemental avisa o dano colateral (o usuário sofre o dano base
  com grau 1 — o mestre aplica; Senpou Rasengan evita — LB
  p. 123); Chakra no Mesu causa dano letal 2 por nível usado (LB
  p. 120–121). Iryou (Cura e Shousen) cura o alvo mirado (ou o
  próprio usuário) no fim do turno; In'yu Shoumetsu cura até o
  limite do dano de UM ataque informado pelo jogador (1× por dia,
  controle manual — padrão do sistema).
- **Pré-requisitos como aviso (nunca bloqueio):**
  `validarPoderesComuns()` verifica Fuuinjutsu (Int 6), Iryou
  (Ninja Médico + Esp 6), Rasengan (Esp 8), Magen (Int 6 +
  Fascinar, Miragem e Ilusão Profunda), Lâmina de Raios (Esp 8),
  Arma Elétrica (exige Lâmina de Raios), Névoa (Lutar às Cegas ou
  sensor), Flutuar (Maestria + Usar Arma: Leque Gigante),
  Ninjutsu no Wana (Mecanismos 10), Chakra no Souin (Fuuinjutsu
  7), Shishou Fuuin e Keiyaku Fuuin (Ocultismo 16), Shiki Fuujin
  (Ocultismo 20), Rasengan Completo (Esp 14 ou 12 + Chakra
  Expandido), Oodama Rasengan (Esp 16 ou 14 + Chakra Expandido +
  Técnica Poderosa), Rasengan Elemental (Poder Rasengan 9),
  Chakra no Mesu e In'yu Shoumetsu (Iryou 6) e Shousen (Iryou 7).
  O nível do poder é lido do `nivelUsado` do item.
- **Ficha (aba Poderes):** seção "Poderes Comuns (Livro Básico)"
  com os 10 poderes (tipo, fonte, nº de efeitos, quantos estão na
  ficha, pré-requisitos) e os avisos de pré-requisito. Ficha de
  item jutsu: campo novo "Efeito comum (id do catálogo)".
- **Compêndio `poderes-comuns.db` (14º pack):** os 74 efeitos como
  itens jutsu (nome "Efeito (Poder)", rank pela tabela da p. 30,
  `efeitoId`, descrição completa com evoluções, pré-requisitos,
  resistências, revisões e TODOs); gerador em
  `gerar-poderes-comuns.mjs`.
- **O que NÃO entrou (TODO explícito):** duração exata da Barreira
  (não consta — LB p. 96); nível base do Tremor (o efeito aparece
  no bloco de Nv 2 do Doton, mas o Vulcão cita "Tremor Nv 4" — GAS
  p. 103); tipo de teste para acertar o Algemar (não consta — LB
  p. 98); uso do Rasengan como Bloqueio (não consta na análise —
  LB p. 121–123); pré-requisito "elemento nível 2" do Rasengan
  Elemental (não verificado automaticamente — o jogador confirma
  na ficha); campo para o dano recebido no In'yu Shoumetsu (o HUD
  e a ficha não têm onde informar o número — usa-se por macro,
  `actor.rollInyuShoumetsu(dano)`, até existir o campo).

**Verificação:** `node --check` nos 8 `.mjs` OK; JSONs válidos;
`node ~/workspace/shinobi-no-sho/test-v270.mjs` — 61 pass, 0 fail.

## CHANGELOG — v2.6.0 (incremento Manobras de combate restantes — LB p. 261–268; GAS p. 86)

**O que entrou (só as manobras restantes; Avaliar, Auxiliar Aliado,
Prestar Ajuda, Desarme à Distância, Flechada no Joelho, Amarrar,
Puxar Projétil e Criar Arma já estavam na v1.4.0 e NÃO foram
refeitas; nada da v2.5.0 foi refeito):**
- **Catálogo completo `MANOBRAS_DETALHES` (28 entradas novas, total
  36):** 18 comuns (Ataque Oportuno, Ataque Furtivo, Atrasar
  Iniciativa, Deslocamento, Disparar, Fintar, Flanquear, Golpe de
  Misericórdia, Golpear, Investida, Lançar Projétil, Rebater
  Projétil, Lutar na Defensiva, Defesa Total, Passo Seguro,
  Preparar, Sacar Arma ou Objeto, Recuar), 5 previsões (Antecipar,
  Evadir, Anular Técnica, Superar Técnica, Defender com Técnica) e
  5 especiais (Agarrar, Atropelar, Derrubar, Desarmar, Empurrar) —
  cada uma com ação, teste, Dif, efeito e fonte livro+página. O
  catálogo vive na ficha, aba Combate — o HUD só usa as manobras
  em combate e não o duplica.
- **Posturas (LB p. 265):** campo novo `system.postura`
  ("nenhuma" | "defensiva" | "defesaTotal"). Lutar na Defensiva:
  −3 no ataque corporal (−2 com Combate Defensivo) e +2 Esquiva;
  Defesa Total: +3 Esquiva e +3 Antecipar (LM). O bônus de Esquiva
  entra no ESQ derivado — a Dif do ataque contra o personagem já
  inclui a postura. A postura dura até o início do próximo turno e
  é encerrada no HUD.
- **Números que entram nas rolagens:** Fintar (Agi contra
  Prontidão do alvo — Dif 9 + Prontidão; Fintado: −2 na defesa);
  Ataque Furtivo (alvo desprevenido: Dif 9 + ESQ − 3); Atrasar
  Iniciativa (mínimo −10 − iniciativa); Disparar (−3 com inimigo
  em combate próximo; −2 por incremento de 50% do alcance, GAS
  p. 86); Lançar Projétil (−3 contra alvo com inimigo adjacente;
  Dano de Arma dobrado com a mesma quantidade na outra mão);
  Golpe de Misericórdia (acerto crítico automático, grau 4; vítima
  testa Vigor Dif 10); Investida (+1 no ataque; −1 na defesa);
  manobras especiais (CC −2; alvo maior +1 na defesa por
  categoria; flanqueando −1); Desarmar (item cai a 3 m + 1 m por 4
  de diferença); Empurrar (1 m + 1 m por 4 de diferença); Escapar
  do Agarrar (Dif 4 + CC ou 7 + Força do agarrador); Anular
  Técnica (diferença de nível ≤ 1; chakra pago antes do LM);
  Superar Técnica (dano base = diferença dos danos, teste com −3).
- **O −2 das manobras especiais vale de verdade** (antes ficava só
  no texto das aptidões): `ajusteManobraEspecial()` remove o −2
  com Lutador (desarmado), Guerreiro (arma na categoria escolhida),
  Espadachim (espada leve/mediana, exceto Agarrar — H1 p. 76) ou
  arma que permite a manobra; com Guerreiro E a arma já permitindo
  a manobra, +1. O `todo` do Espadachim foi atualizado — o Desarme
  Agressivo continua sem efeito nos livros (TODO).
- **HUD — parte `manobras` ampliada:** postura (3 botões + estado
  atual), Flanquear (caixa que tira 1 da defesa do alvo nos
  ataques de CC), Ataque Oportuno (1/rodada), Ataque Furtivo,
  Atrasar Iniciativa, Deslocamento (com terreno), Disparar,
  Fintar (1/rodada, com Prontidão do alvo mirado), Golpe de
  Misericórdia, Investida (ataque ou manobra especial), Lançar
  Projétil, Rebater Projétil (só com Saque Rápido), Passo Seguro
  (1/rodada), Preparar, Sacar Arma, Recuar, Evadir (LM ou 2d8 +
  Esquiva, GAS p. 86), Anular Técnica (só jutsus Ninpou),
  Superar Técnica (com elementos), Defender com Técnica (com
  custo de chakra), manobras especiais (5 botões + controles de
  arma, tamanho e defesa) e os botões do Agarrar (Escapar, Manter,
  Acerto no agarrador — 1d8 ≤ 4). O botão Defender com Técnica da
  parte Ações foi removido — a manobra agora vive na parte
  Manobras, com os controles (técnica e custo de chakra) junto do
  botão, sem duplicar.
- **Ficha (aba Combate):** linha da postura atual e o catálogo
  completo das 36 manobras (nome, ação, teste, Dif, efeito e
  fonte). A ficha continua sem rolar as manobras — o uso em
  combate é no HUD.
- **Correção (fora do incremento, achada pelo checklist):** o pack
  `jutsus` estava declarado em `system.json` desde a base, mas o
  arquivo `packs/jutsus.db` não existia — o compêndio aparecia
  quebrado no Foundry. Criado agora com os 7 jutsus básicos
  gratuitos a todo Genin (Bunshin, Henge, Kai, Kawarimi, Kinobori,
  Shunshin, Tadayou — LB p. 123–125), já definidos em
  `JUTSUS_BASICOS`; gerador em `gerar-jutsus-basicos.mjs`. Nenhuma
  regra nova — só o arquivo que faltava.
- **O que NÃO entrou (TODO explícito):** a Tabela de Armas (LB
  p. 137) — dano de arma e quantidade mínima de projéteis são
  informados pelo jogador; a proficiência Usar Arma (−3 em arma
  marcial sem a aptidão) é aplicada pelo jogador; o teste de
  Atletismo da Corrida da Investida (LB p. 38) não é rolado — só o
  ataque; a condição Impedido da vítima/do agarrador e a condição
  Fintado são marcadas pelo jogador na ficha.

## CHANGELOG — v2.5.0 (incremento Samurai completo — H1 p. 75–78)

**O que entrou (só o Samurai completo; as 2 aptidões de selos já
estavam na v2.3.0 e NÃO foram refeitas; nada da v2.4.0 foi refeito):**
- **Catálogo `APTIDOES_SAMURAI` (7 aptidões restritas, H1
  p. 76–78):** Espadachim (manobras especiais com espada leve ou
  mediana sem o −2 no teste, exceto Agarrar; benefícios do Desarme
  Agressivo; Aparar Lâmina [Des 10]), Sabre Samurai (pré-req CC 12;
  Usar Arma Marcial para espadas, exceto pesadas; Especialista em
  Espadas: +1 em CC com espadas; Lâmina de Chakra e Corte de
  Chakra), Iaido (pré-req Des 8, Espadachim, Saque Rápido; Acuidade
  com espada leve/mediana; katana sem Ambidestria +1 de dano;
  Corte Rápido: Des no dano, Finta como ação livre), Yojinbo
  (pré-req Des 10, Espadachim, Saque Rápido, Iaido, Ataque em
  Movimento; Investida + sacar + atacar, +0,5 no grau, sem as
  penalidades de defesa da Investida), Issen (pré-req Des 12, Esp
  12, Sabre Samurai, Ambidestria; Corte de Chakra com duas espadas
  dobra o Dano de Arma; Hadan), Iaigiri (pré-req Des 14,
  Espadachim, Saque Rápido, Iaido; só como Golpe de Misericórdia,
  +1 no grau — total 5) e Armadura Samurai (pré-req For 10 ou Vig
  12; Usar Armaduras Pesadas + Armadura de Batalha Samurai).
- **Regras gerais do hijutsu (H1 p. 75):** Restrição de Ninjutsu
  (sem poder comum nem Aptidão Shinobi; sem Bunshin, Henge ou
  Shunshin — o mestre pode retirar a restrição opcionalmente) e
  Restrição de Manobra (algumas aptidões não podem ser usadas com
  Aptidões de Manobra). Só o "sem Bunshin, Henge ou Shunshin" é
  verificável pelo sistema (`validarSamurai()` — aviso); "poder
  comum" e "Aptidão Shinobi" não têm campo que os distinga nos
  itens — vivem como texto no hijutsu e no resumo da ficha.
- **Números que entram nas rolagens:** Lâmina de Chakra (ação
  parcial, sustentada, 3 de chakra, como Energizar); Corte de
  Chakra (ação padrão, teste de CC, alcance curto 5 m + 1 m/Esp,
  dano de ataque comum com a Lâmina, custo metade do Espírito —
  arredonda para cima); Corte Rápido (Des no dano em vez de For;
  katana sem Ambidestria +1 no dano base); Yojinbo (+0,5 no grau,
  dano final arredondado para cima); Hadan (Corte de Chakra com a
  nota de interrupção do movimento); Iaigiri (+1 no grau, total
  5 no Golpe de Misericórdia); Acuidade do Iaido (CC = base + Des
  com espada, quando o ator não tem Acuidade) e Especialista em
  Espadas do Sabre Samurai (+1 em CC com espadas, sem acumular
  com o Especialista comprado). O Dano de Arma da espada é
  informado pelo jogador no HUD.
- **HUD — parte nova `samurai`:** botões Lâmina de Chakra, Corte
  de Chakra, Corte Rápido, Yojinbo, Hadan, Iaigiri e Aparar
  Lâmina — cada um só aparece para quem tem a aptidão na ficha —
  com os controles Dano de Arma da espada, "Lâmina de Chakra
  ativa", "duas espadas (Issen)" e "katana". A Lâmina de Chakra
  não tem estado guardado no ator (o código não usa flags de
  ator): o jogador marca "Lâmina de Chakra ativa" no HUD quando
  for usar o Corte de Chakra ou o Hadan; sem marcar, o Corte não
  rola e nenhum chakra é gasto. Impedir Selos e Seguir Passo
  continuam na parte "poderes" (v2.3.0).
- **Ficha (aba Clã/Hijutsu):** bloco Samurai com as 9 aptidões
  restritas (7 da v2.5.0 + 2 de selos da v2.3.0) e presença na
  ficha (✓/—), as restrições do hijutsu, a nota da Armadura de
  Batalha Samurai e os avisos de `validarSamurai()`. Os
  pré-requisitos das 7 entram em `validarAptidoes()` (só aviso,
  nunca bloqueio) — `aptidaoPorId`/`aptidaoPorNome` passam a
  resolver também o catálogo Samurai, então as aptidões aparecem
  na aba Aptidões com efeito e fonte.
- **Armadura de Batalha Samurai no compêndio Equipamentos
  (`packs/equipamentos.db`, 1 entrada):** armadura pesada, 600
  Ryos, Absorção +20, Dureza de Corpo +2, penalidade 0 — sem a
  aptidão Armadura Samurai, penalidade −5; até quatro espadas
  (duas leves e duas medianas) sem penalidade; capacete +3 em
  testes de resistência a veneno. O pack "equipamentos" já era
  declarado em `system.json` (vazio até agora). Os
  compartimentos "−3" do livro (a armadura libera 3
  compartimentos) não cabem no schema (mínimo 0) — o item traz
  0 e a regra vive na descrição. Gerador:
  `gerar-armadura-samurai.mjs`.
- **Arquivos alterados:** `system.json` (2.5.0),
  `module/config.mjs` (`APTIDOES_SAMURAI`,
  `aptidaoSamuraiPorId`, `aptidaoSamuraiPorNome`,
  `alcanceCorteChakra`, `custoCorteChakra`,
  `danoBaseCorteRapido`, `danoBaseCorteChakra`,
  `danoFinalMeioGrau`, `ARMADURA_BATALHA_SAMURAI`,
  `aptidaoPorId`/`aptidaoPorNome` com o catálogo Samurai,
  entrada `samurai` em `HIJUTSU_DETALHES` com `mecanica` e
  `todo` atualizados), `module/documents.mjs`
  (`resumoSamurai`, `validarSamurai`, `_bonusPrecisaoEspada`,
  `rollLaminaChakra`, `rollCorteChakra`, `rollCorteRapido`,
  `rollYojinbo`, `rollHadan`, `rollIaigiri`, `rollApararLamina`,
  `rollAtaque` com `ajusteGrau`/`motivoAjusteGrau`/`nota`,
  Samurai no checklist de criação),
  `module/hud/combat-hud.mjs` (parte `samurai`, 7 ações,
  controles da parte), `module/sheets/actor-sheet.mjs`
  (contexto `samurai`), `templates/actor-sheet.hbs` (bloco
  Samurai na aba Clã/Hijutsu), `templates/hud/samurai.hbs`
  (novo), `lang/pt-BR.json` (15 chaves novas),
  `packs/hijutsus-hijutsus-4-1b.db` (entrada Samurai
  regenerada), `packs/README.md`, `README.md`,
  `TABELA-REGRAS.md`, `DECISOES-AUTOMACAO.md`.
  **Arquivos criados:** `templates/hud/samurai.hbs`,
  `packs/equipamentos.db`,
  `gerar-armadura-samurai.mjs` (fora do sistema),
  `test-v250.mjs` (na pasta do projeto, fora do sistema).
- **TODOs desta versão:** efeito próprio do Desarme Agressivo
  (benefício do Espadachim — não consta na análise, conferir LB
  p. 56–83); pré-requisitos próprios do Seguir Passo (segue da
  v2.3.0 — não listados em H1 p. 78); "poder comum" e "Aptidão
  Shinobi" da Restrição de Ninjutsu não são verificáveis pelo
  sistema (sem campo que os distinga); manobras especiais só
  têm nome e ação — a remoção do −2 do Espadachim é aplicada
  pelo jogador. Seguem os TODOs antigos (Combo de Elementos,
  Resistência Maior, divergência Jounin/Sannin-Kage, lista dos
  12 selos por nome).

**Verificação:** `node --check` nos 8 `.mjs` OK; JSONs válidos;
`test-v250.mjs` com **68 testes, 0 falha**; 500 chaves
localize usadas, 0 faltando. **Não testado ao vivo no
Foundry** (templates, CSS, ficha, HUD e o compêndio
Equipamentos só validam no PC do Ricardo — teste de 5 passos
abaixo).

## CHANGELOG — v2.4.0 (incremento Hijutsus e clãs divididos por livro)

**O que entrou (só a divisão por livro; nenhuma mecânica nova, nada
da v2.3.0 foi refeito):**
- **Cada hijutsu e cada clã agora tem livro de origem (`livro`) e
  atualizações (`atualizacoes`) no catálogo** (`module/config.mjs` —
  `HIJUTSU_DETALHES`, `CLA_DETALHES`, e as listas simples `HIJUTSUS`
  e `CLAS`): Livro Básico 4.1.b (LB), Guia Avançado do Shinobi —
  Edição 10 Anos SnS 2026 (GAS), Livro de Hijutsus 4.1.b (H1) e
  Livro de Hijutsus Vol 2 (2026) (H2). Contagem: hijutsus — LB 9,
  GAS 5, H1 6, H2 25 (total 45); clãs — LB 11, H1 6, H2 2 (total
  19; nenhum clã nasce no GAS).
- **Atualizações como UMA só entrada (regra do usuário):** quando um
  hijutsu/clã tem atualização num livro posterior, não há entrada
  duplicada — fica uma só, com a versão atualizada valendo, e a
  atualização registrada no campo `atualizacoes` (tipo `revisao`,
  `complemento` ou `substituicao`, com fonte). Entradas únicas com
  atualização: **Tensai** (LB p. 241–244) — 6 complementos: Demônio
  do Vento (H1 p. 7, Fuuma) e Lâmina da Lua (H1 p. 18, Yotsuki)
  como Aptidões Especiais; Kakuran Taijutsu (H2 p. 69–71),
  Relâmpago Negro (H2 p. 104) e Nan no Kaizou (H2 p. 113–115)
  como novas Aptidões Especiais; Genialidade (GAS p. 99–108);
  **Dokujutsu** — revisão GAS p. 8–9 (item marcado com *, GAS
  p. 7: vale o texto do Guia); **Senjutsu** — revisão GAS p. 16–20
  (Níveis 1–3); **Kuchiyose** — revisão GAS p. 10–12 (Macaco) +
  novas espécies H2 p. 80–85 (Doninha, Marisco, Salamandra,
  Tartaruga); **Jinchuuriki** — complemento H1 p. 22–52 (modos,
  técnicas gerais, tabelas das 9 Bijuu, Controle Total);
  **Jiton II** — substituição H2 p. 63 (substitui o Jiton, H1
  p. 53; o Jiton antigo não está listado); **Uchiha** —
  complemento H2 p. 11–13 (Izanagi/Izanami); **Uzumaki** —
  complemento H2 p. 13–14 (Regeneração de Vigor); **Shimura** —
  complemento H2 p. 7 (2ª opção de hijutsu: Tensai).
- **4 compêndios por livro (o compêndio único
  `packs/hijutsus.db` foi substituído):**
  `hijutsus-livro-basico.db` (LB, 9),
  `hijutsus-guia-avancado.db` (GAS, 5),
  `hijutsus-hijutsus-4-1b.db` (H1, 6) e
  `hijutsus-hijutsus-vol-2.db` (H2, 25). Os `_id` das entradas
  são os mesmos da v0.4.0 (determinísticos pelo nome), e cada
  entrada traz `system.livro` e `system.atualizacao` (texto
  resumido das atualizações). O gerador
  `gerar-hijutsus.mjs` agora escreve os 4 arquivos.
  `system.json` passa a declarar 13 packs (era 10).
- **Ficha (aba Clã/Hijutsu):** o catálogo agora aparece agrupado
  por livro — "Livro Básico 4.1.b (9)", "Guia Avançado do
  Shinobi — Edição 10 Anos SnS 2026 (5)", "Livro de Hijutsus
  4.1.b (6)", "Livro de Hijutsus Vol 2 (2026) (25)" — e os clãs
  também, por livro (LB 11, H1 6, H2 2). Cada entrada mostra a
  atualização quando há. A ficha do item hijutsu ganhou os campos
  **Livro** (datalist com os 4 livros) e **Atualização**. O HUD
  não mudou — ele mostra os itens do ator, não o compêndio.
- **Arquivos alterados:** `system.json` (2.4.0, 13 packs),
  `module/config.mjs` (`LIVROS_FONTE`, `livro`/`atualizacoes` em
  todas as 45 + 19 entradas, `hijutsusPorLivro()`,
  `clasPorLivro()`, `gruposHijutsusPorLivro()`,
  `gruposClasPorLivro()`, `nomeLivro()`, `textoAtualizacoes()`,
  5 poderes Bijuu incluídos na lista `HIJUTSUS`),
  `module/data/item.mjs` (campos `livro` e `atualizacao` no
  `HijutsuData`), `module/sheets/actor-sheet.mjs` (contexto
  `hijutsusPorLivro`/`clasPorLivro`),
  `templates/actor-sheet.hbs` (catálogos agrupados por livro),
  `templates/item-sheet.hbs` (campos Livro e Atualização),
  `lang/pt-BR.json` (4 chaves novas; `HijutsuCatalogoNota`
  corrigida de 38 para 45 hijutsus), `packs/README.md`,
  `README.md`, `TABELA-REGRAS.md`, `DECISOES-AUTOMACAO.md`.
  **Arquivos criados:** `packs/hijutsus-livro-basico.db`,
  `packs/hijutsus-guia-avancado.db`,
  `packs/hijutsus-hijutsus-4-1b.db`,
  `packs/hijutsus-hijutsus-vol-2.db`, `test-v240.mjs` (na pasta
  do projeto, fora do sistema). **Arquivo removido:**
  `packs/hijutsus.db` (compêndio único, substituído pelos 4).
- **TODOs desta versão:** nenhum novo — a divisão não cria
  mecânica nova. Seguem os TODOs antigos (Samurai completo,
  Combo de Elementos, Resistência Maior, divergência
  Jounin/Sannin-Kage, lista dos 12 selos por nome).

**Verificação:** `node --check` nos 8 `.mjs` OK; JSONs válidos;
`test-v240.mjs` com **38 testes, 0 falha**; 485 chaves
localize usadas, 0 faltando. **Não testado ao vivo no
Foundry** (templates, CSS, ficha e os 4 compêndios só validam
no PC do Ricardo — teste de 5 passos abaixo).

## CHANGELOG — v2.3.0 (incremento Selos de mão — LB p. 86, 40; H1 p. 77–78)

**Verificação feita nos livros ANTES de codificar (o usuário pediu
para confirmar antes de levar como verdade):**
- **(1) Aptidão que impede os selos do samurai: CONFIRMADA** —
  "Impedir Selos" (H1 p. 77–78). Pré-requisitos: Destreza 14;
  Espadachim; Saque Rápido; Iaido. Ação parcial: quando um inimigo
  tentar realizar selos de mão dentro do alcance corpo-a-corpo, o
  samurai saca a arma e o ataca imediatamente; o ataque não causa
  dano e é automaticamente esquivado, mas impede os selos — a
  técnica é interrompida e o inimigo não pode usar poderes/técnicas
  dependentes de selos durante o turno (sem perder a ação).
- **(2) Regra de combate próximo: CONFIRMADA** — LB p. 87 (alcance)
  e LB p. 40 (perícia Concentração, Teste de Combate Próximo):
  técnica de alcance à distância usada com um inimigo no alcance
  corpo-a-corpo (normalmente 1 m) exige teste de Concentração (Dif
  3 + nível de CC do inimigo de maior precisão); falhando, a técnica
  falha e os custos pagos são perdidos. Opcionalmente, em vez do
  teste, −3 de precisão no teste de CD (se a técnica tiver teste de
  acerto). O mestre pode dispensar o teste se o inimigo próximo não
  for uma ameaça.
- **Lista dos 12 selos por nome: NÃO CONSTA em nenhum dos 4
  livros.** O LB trata selos genericamente ("todo poder ou técnica
  necessita de selos de mão ou outro tipo de gestos, a menos que a
  descrição diga o contrário; é necessário ter ambas as mãos livres"
  — LB p. 86) e as descrições trazem só o campo "Selos de Mão: Não"
  quando a técnica dispensa selos. O único nome de selo que aparece
  é o "meio selo do carneiro" (GAS p. 44). Por isso NÃO há catálogo
  com os 12 nomes — os nomes seriam inventados (do anime), o que o
  loop proíbe. O selo entra como **pré-requisito** (a técnica usa
  selos ou não), que é a função dele no sistema.

**O que entrou (só o módulo Selos de mão; nada da v2.2.0 foi
refeito):**
- **Selo como pré-requisito do jutsu:** o campo `selos` do Item
  jutsu (já existia desde a base, com a caixa "Exige selos de mão"
  na ficha do item) passa a ser lido no `usar()`: se o ator não
  pode fazer selos, a técnica nem começa — avisa e retorna antes
  de gastar chakra. O HUD mostra "selos" ou "sem selos" em cada
  poder, e a aba Poderes da ficha traz o bloco de referência com a
  regra geral (LB p. 86) e os avisos de validação (`validarSelos()`).
- **Quem pode fazer selos (`podeFazerSelos()`, `config.mjs`):**
  Amputado bloqueia, salvo com Mestre dos Selos + Prestidigitação
  14 (LB p. 275–278); Modo e Forma Bijuu não fazem selos, Presença
  e Manto fazem (H1 p. 22); mãos ocupadas bloqueiam (LB p. 86 —
  o jogador/mestre marca; o sistema não sabe sozinho o que o
  personagem segura).
- **Teste de Combate Próximo (LB p. 40):** `rollTesteCombateProximo()`
  — teste de Concentração, Dif 3 + nível de CC do inimigo de maior
  precisão. No `usar()`, o jogador marca "Combate próximo (inimigo
  a 1 m)" no HUD e informa o CC do inimigo; vale para técnicas CD e
  para técnicas sem teste de acerto de alcance à distância (Pessoal
  e Toque não precisam; CC também não). O teste vem DEPOIS do gasto
  de chakra: falhando, a técnica falha e os custos são perdidos
  (LB p. 40). Marcando "aceitar −3 em CD em vez do teste", o −3
  entra como `bonusPrecisao` no `rollAtaque()`.
- **Impedir Selos e Seguir Passo (Samurai, H1 p. 77–78):**
  catálogo `APTIDOES_SELOS_SAMURAI` em `module/config.mjs`, com
  `rollImpedirSelos()` e `rollSeguirPasso()` (ação parcial cada um,
  com o texto da regra no chat) e botões no HUD — só aparecem para
  quem tem a aptidão na ficha. Seguir Passo: −3 de precisão no
  teste de CD do oponente que fez o Passo Seguro (LB p. 265) e
  tenta atacar com técnica de selos, ou teste de combate próximo,
  à escolha do inimigo (LB p. 40). O `todo` do hijutsu Samurai foi
  atualizado: só as aptidões fora dos selos (Espadachim, Sabre
  Samurai, Yojinbo, Iaido, Iaigiri, Issen, Armadura Samurai)
  seguem como TODO.
- **Selos Rápidos do Mestre dos Selos (LB p. 56–83):**
  `rollSelosRapidos(nivel)` — teste de Prestidigitação, Dif 9 +
  2× nível do poder; falhando, gasta uma ação de movimento extra;
  falha crítica impede a técnica no turno. (O Mestre dos Selos já
  estava no catálogo de aptidões desde a v1.1.0; agora o teste
  existe como método.)
- **Arquivos alterados:** `system.json` (2.3.0),
  `module/config.mjs` (regras dos selos, `podeFazerSelos()`,
  Difs, catálogo `APTIDOES_SELOS_SAMURAI`, `todo` do Samurai),
  `module/documents.mjs` (métodos de selos, checagem no `usar()`,
  combate próximo, re-export),
  `module/hud/combat-hud.mjs` (contexto `exigeSelos`,
  `temImpedirSelos`/`temSeguirPasso`, ações, leitura dos
  controles de combate próximo),
  `templates/hud/poderes.hbs` (tag selos/sem selos, controles de
  combate próximo, botões Impedir/Seguir),
  `templates/actor-sheet.hbs` (bloco de referência + avisos na aba
  Poderes), `module/sheets/actor-sheet.mjs`
  (`context.validacaoSelos`), `lang/pt-BR.json` (9 chaves),
  `README.md`, `TABELA-REGRAS.md`, `DECISOES-AUTOMACAO.md`.
  **Arquivos criados:** `test-v230.mjs` (na pasta do projeto,
  fora do sistema).

**Verificação:** `node --check` nos 8 `.mjs` OK; JSONs válidos;
`test-v230.mjs` com **53 testes, 0 falha**; 482 chaves
localize usadas, 0 faltando. **Não testado ao vivo no
Foundry** (templates, CSS, ficha, HUD e os botões de selos
só validam no PC do Ricardo — teste de 5 passos abaixo).

## CHANGELOG — v2.2.0 (incremento Ciclo de vantagens elementais — LB p. 90)

**O que entrou (só o módulo Ciclo de vantagens elementais; nada da
v2.1.0 foi refeito):**
- **Ciclo de vantagens confirmado no diagrama da p. 90** (lido no
  PDF original do Livro Básico em 2026-12-09; o diagrama não era
  legível na extração inicial): **Suiton > Katon > Fuuton >
  Raiton > Doton > Suiton** — cada elemento tem vantagem sobre um
  e desvantagem contra um. O exemplo do texto confirma o ciclo
  (Raiton tem vantagem sobre Doton, LB p. 90). Mapa
  `VANTAGEM_ELEMENTAL` em `module/config.mjs`, com
  `confrontoElemental()` (ciclo geral) e
  `valorComConfrontoElemental()` (metade, arredonda para cima).
- **Regra do confronto aplicada (LB p. 90):** elemento em
  desvantagem tem **dureza e dano reduzidos pela metade**. No
  `usar()` do jutsu/hijutsu, quando o jogador escolhe o elemento
  oposto no HUD: ataque com teste (CC/CD) tem o dano base cortado
  pela metade antes do grau e o chat mostra a redução; técnica
  sem teste de acerto (defensiva) mostra a dureza padrão (nível +
  Espírito÷2) e a dureza efetiva pela metade. Ninpou e kekkei
  genkais de elemento não têm vantagem nem desvantagem (LB p. 90)
  — confronto neutro, salvo exceção descrita.
- **Exceções descritas nos livros** (a exceção vence o ciclo,
  LB p. 90: "salvo se a descrição disser o contrário"):
  Aoi Katon sem desvantagem contra Suiton (GAS p. 100);
  Yonbi Youton com desvantagem contra Suiton (GAS p. 102–103);
  Jiton II com vantagem contra Katon e desvantagem contra Suiton
  (H2 p. 63); Sabaku (Areia do Ichibi) com vantagem contra Katon
  e desvantagem contra Suiton e Sakin (H1 p. 30–31); Névoa sem
  desvantagem contra Doton e com desvantagem contra Fuuton
  (LB p. 111). Mapa `EXCECOES_CONFRONTO_ELEMENTAL` em
  `module/config.mjs`, resolvido por nome do poder/efeito
  (`excecaoConfrontoPorNome()`) e por id do poder das Bijuus.
- **HUD — elemento oposto escolhido na hora do uso:** a parte
  "poderes" do HUD ganhou um select "Elemento oposto
  (confronto):" com os 5 elementos básicos (sem confronto por
  padrão); `#onUsarJutsu` lê o select no clique e passa
  `elementoOponente` para `item.usar()`. O sistema não sabe
  sozinho qual técnica o oponente está usando para se
  defender/anular — sem escolha, o confronto não se aplica.
- **Ficha — referência do ciclo, sem duplicar controles:** a aba
  Poderes mostra o ciclo e a regra da metade (LB p. 90) como
  texto; o select de confronto existe só no HUD.
- **Arquivos alterados:** `system.json` (2.2.0),
  `module/config.mjs` (ciclo, exceções, funções puras),
  `module/documents.mjs` (`usar({ elementoOponente })`,
  `rollAtaque()` com `notaConfronto`, re-export),
  `module/hud/combat-hud.mjs` (select no contexto, leitura no
  clique), `templates/hud/poderes.hbs` (select),
  `templates/actor-sheet.hbs` (bloco de referência na aba
  Poderes), `lang/pt-BR.json` (4 chaves), `README.md`,
  `TABELA-REGRAS.md`, `DECISOES-AUTOMACAO.md`.
  **Arquivos criados:** `test-v220.mjs` (na pasta do projeto,
  fora do sistema).

**Verificação:** `node --check` nos 8 `.mjs` OK; JSONs válidos;
`test-v220.mjs` com **45 testes, 0 falha**; 473 chaves
localize usadas, 0 faltando. **Não testado ao vivo no
Foundry** (templates, CSS, ficha, HUD e o select do confronto
só validam no PC do Ricardo — teste de 5 passos abaixo).

## CHANGELOG — v2.1.0 (incremento Jinchuuriki completo — H1 p. 22–52)

**O que entrou (só o módulo Jinchuuriki completo; nada da v2.0.0 foi refeito):**
- **Tabelas de benefícios por nível das 9 Bijuu** (catálogo
  `TABELAS_BIJUU` em `module/config.mjs`, H1 p. 29–52): Ichibi —
  Shukaku (CT Nv 5), Nibi — Matatabi (CT Nv 5), Sanbi — Isobu (CT
  Nv 5), Yonbi — Son Goku (CT Nv 5), Gobi — Kokuō (CT Nv 6),
  Rokubi — Saiken (CT Nv 6), Nanabi — Chōmei (CT Nv 7), Hachibi —
  Gyūki (CT Nv 8), Kyuubi — Kurama (CT Nv 10). Cada tabela lista
  os benefícios por nível (Chakra Bijuu, Presença/Manto/Modo/
  Forma Bijuu, Bônus por cauda, Onda/Braço/Disparo/Bijuudama,
  efeitos do elemento da Bijuu) e as diferenças da Forma Bijuu
  de cada uma (ex.: Ichibi é de areia, sem bônus de Agilidade;
  Nibi mantém acelerado e Agilidade; Kyuubi tem o Modo Kurama em
  vez da Forma na tabela).
- **Campo Bijuu no item Jinchuuriki** (`system.bijuu` — ichibi a
  kyuubi, com lista na ficha do item, só quando o item se chama
  "Jinchuuriki") e **Modo Kurama** na lista de modos. A aba
  Clã/Hijutsu da ficha mostra a tabela da Bijuu escolhida com o
  nível atual, o nível do Controle Total, a Duração Segura
  (1 + nível), o bônus de Força do Manto por cauda e os avisos de
  validação — sem duplicar nada no HUD.
- **Controle Total** (H1 p. 23): com o nível da tabela atingido,
  o Jinchuuriki não sofre dano na Vitalidade em nenhum modo — o
  `usar()` não debita mais o `custoVitalidade` do item — e o
  custo de chakra passa a ser igual ao nível total do poder, pago
  uma única vez enquanto ativo (a regra geral de custo = nível já
  cobria isso). Com **Cura da Raposa** (Kyuubi Nv 2) e sem
  Controle Total, os custos e danos na Vitalidade pelo uso do
  poder são reduzidos à metade (o `usar()` debita metade,
  arredondada para cima).
- **Técnicas gerais** (H1 p. 26–29) com botões no HUD:
  **Onda de Chakra** (Nv 3; dano base 2× nível; Vigor Dif
  7 + 2× nível; área 2 m de diâmetro por nível), **Braço de
  Chakra** (Nv 4; alcance 10 m + 4 m/nível; dureza 3× nível;
  precisão do teste 2× nível; Aumento de Número e de Tamanho),
  **Disparo de Chakra** (Nv 5; dano base 2× nível; alcance Longo
  15 m + 6 m/nível; rajada +3 de chakra), **Bijuudama** (Nv 7;
  dano base 3× nível; custo 1/2 do dano, arredonda para cima;
  Agi Dif 9 + 2× nível após Esquiva/Antecipar; cilindro),
  **Potência da Besta** (Nv 2; dano base corporal =
  (Esp ÷ 2) + Dano de Arma 1/2/3/4 nos níveis 1–3/4/5/6+;
  Potência da Besta Maior no Modo Bijuu) e **Transformação
  Parcial** (Presença ativa; custo metade do nível). No Modo/
  Forma Bijuu, Onda/Disparo/Bijuudama ganham +2 de dano (H1
  p. 22). Onda, Disparo e Bijuudama não rolam teste de ataque:
  o livro não descreve a perícia do teste — o sistema debita o
  custo e posta os números; o mestre decide o teste.
- **Efeitos exclusivos de cada Bijuu** (H1 p. 29–52) com botões
  no HUD: Ichibi — Areia Especial (Defesa Rápida com teste de
  LM), Armadura de Areia, Terceiro Olho, Prisão de Areia +
  Funeral, Areia Suspensa, Pirâmide; Nanabi — Pó de Prata, Rede
  de Fios, Casulo de Fios; Rokubi — Corrosão da Lesma; Gobi —
  Tsunoori; Hachibi — Tinta do Polvo, Cauda Morta, Tornado do
  Polvo, Selamento do Polvo; Kyuubi — Cura da Raposa, Modo
  Kurama. Os efeitos que já existiam na v2.0.0 (Nekozume,
  Sangoshō, Espelho d'Água, Manto de Lava, Vulcão, Ebulição,
  Aceleração/Força-Vapor, Bolhas) **não foram duplicados**: o
  Jinchuuriki usa os mesmos botões, com o nível do Jinchuuriki
  como nível do poder — e sem depender do toggle de poderes
  para não-Jinchuurikis. Sangoshō exige o Modo Bijuu e o Vulcão
  a Forma Bijuu quando a fonte é o Jinchuuriki (H1 p. 37–40).
- **Validação como aviso, nunca bloqueio:** Bijuu não escolhida,
  modo ainda não desbloqueado pela tabela, divergência da Forma
  Bijuu antes do Controle Total (ver DECISOES-AUTOMACAO.md,
  BJ16) — em `validarJinchuuriki()` (Actor), mostrada na aba
  Clã/Hijutsu e na parte do HUD.
- **HUD:** nova parte **"jinchuuriki"**
  (`templates/hud/jinchuuriki.hbs`) — só o uso em combate: as 6
  técnicas gerais (com inputs de braços/tamanho, rajada e
  cilindro), os efeitos exclusivos da Bijuu escolhida e o botão
  de **Teste de Domínio** (2d8 sem precisão, Dif 9). Nenhum
  controle foi duplicado no HUD; a tabela vive só na ficha.
- Compêndio `packs/hijutsus.db` regenerado: **45 hijutsus**, com
  o campo `bijuu` novo e a mecânica/todo do Jinchuuriki
  atualizados (as tabelas de benefícios deixaram de ser TODO).
  Nenhum pack novo.

**O que ficou para depois:** ficha da Bijuu solta (NC 20, H1
p. 23) — fora do escopo, a Bijuu solta não tem ficha de ator;
regras do Nikudan Hari Sensha para o Kagenade (LB p. 152);
descrição da Armadura a Vapor (H1, Gobi) e do Soprador de
Bolhas (H1, Rokubi); regras do efeito Meteoros (Katon, LB
p. 108) para o Vulcão; dano de Arma da Garra Felina para Aoi
Katon 7+; custo de chakra do Sangoshō e da ativação do Manto de
Lava; efeitos de Presa de Prata, Vontade do Fogo e Maximizar
(Tensai, LB p. 155, 174–175); ciclo exato de vantagens
elementais (LB p. 90); lista dos 12 selos; efeito numérico de
Resistência Maior; divergência Jounin/Sannin-Kage (confirmar
com o mestre).

## CHANGELOG — v2.0.0 (incremento Poderes das Bijuus para não-Jinchuurikis — GAS p. 99–108)

**O que entrou (só o módulo Poderes das Bijuus; nada da v1.9.0 foi refeito):**
- **Regra opcional com toggle** (padrão **desligado**) na aba
  Configurações: \"Poderes das Bijuus para não-Jinchuurikis\" (GAS
  p. 99–108). Sem o toggle, os poderes entram na ficha mas o uso é
  avisado e bloqueado com aviso no HUD e na aba Clã/Hijutsu — a
  regra é opcional, como as demais da v1.9.0.
- **5 poderes das Bijuus** (catálogo `PODERES_BIJUU` em
  `module/config.mjs`, todos com pré-requisito **Espírito 4**):
  **Aoi Katon** (Matatabi, GAS p. 100 — como o Katon comum, sem
  desvantagem contra Suiton; Domínio do Fogo gratuito com nível 5;
  efeito Nv 4 **Nekozume/Garras de Gato**), **Sanbi Suiton** (Isobu,
  GAS p. 101–102 — como o Suiton comum; efeitos Nv 4
  **Sangoshō/Soco do Coral** e Nv 5 **Espelho d'Água**),
  **Yonbi Youton** (Son Goku, GAS p. 102–103 — Ninpou; alcance
  15 m + 3 m/Esp; tamanho 2 m/Esp; **todo efeito +2 de dano**; só
  Youton/Doton/Katon; 1 nível grátis em Doton e Katon; efeitos Nv 5
  **Manto de Lava** e Nv 10 **Vulcão**), **Gobi Futton** (Kokuo,
  GAS p. 103–105 — regras próprias, não segue o Ninpou; só
  Futton/Suiton/Katon; benefícios só com a **Armadura a Vapor**;
  efeitos Nv 2 **Ebulição**, Nv 5 **Aceleração-Vapor** e
  **Força-Vapor**, com evoluções até Nv 10) e **Rokubi Suiton**
  (Saiken, GAS p. 106–107 — como o Suiton comum; técnicas de
  Bolhas com o **Soprador de Bolhas** (+1 de dano e +1 na Dif de
  resistência, sem Domínio da Água); efeitos Nv 2 **Bolha de
  Tinta**, Nv 4 **Sopro Ácido**, Nv 5 **Bolha Sufocante** e Nv 7
  **Bolha Flutuante**).
- **Genialidade (Tensai, LB p. 241–244):** quem tem um poder das
  Bijuus pode comprar **Talento Natural** e **Técnica Avançada**
  (Aptidões Restritas) e **Capacidade, Controle Perfeito e
  Instinto de Batalha** (Aptidões Especiais) — limite de
  **2 Especiais no Aoi Katon e 1 nos outros 4**. O catálogo do
  hijutsu **Tensai** foi reescrito com os efeitos das 5 aptidões
  (antes só dizia \"dá acesso a 2 Aptidões Especiais\"). Capacidade
  (+1 no dano base de Ninpou/elementos, exceto efeitos exclusivos)
  entra em `danoBaseNinpou()`; o limite é validado como aviso.
- **Validação como aviso, nunca bloqueio** (padrão do sistema):
  Espírito 4, toggle ligado, não ser Jinchuuriki (os poderes são
  para não-Jinchuurikis, GAS p. 99) e limite de Aptidões Especiais
  — em `validarPoderBijuu()` (pura) e `validarPoderesBijuu()`
  (Actor), mostrada na aba Clã/Hijutsu da ficha.
- **HUD:** nova parte **\"bijuu\"** (`templates/hud/bijuu.hbs`) —
  só o uso em combate: os 12 efeitos exclusivos com ação e custo
  de chakra, inputs para o custo da técnica anulada (Espelho
  d'Água) e o nível usado (Ebulição), e avisos quando faltam a
  Armadura a Vapor ou o Soprador de Bolhas. Os poderes em si
  continuam na lista de poderes do HUD (botão Rolar, com o +2 do
  Youton já no dano). Nenhum controle foi duplicado no HUD.
- **Automação só da parte básica:** débito de chakra dos efeitos,
  dano base e Dif das fórmulas do livro (Nekozume, Sangoshō,
  Espelho d'Água, Ebulição, Manto de Lava, Vulcão, Aceleração/
  Força-Vapor, Bolhas), +2 de dano do Youton em `usar()` e nos
  efeitos exclusivos, +1 de dano das Bolhas, +1 da Capacidade no
  dano Ninpou (exceto efeitos exclusivos). Bônus sustentados
  (+3 Agi da Aceleração-Vapor 2, +4 a +8 For da Força-Vapor) são
  informados no chat — o jogador aplica (não há campo de bônus
  sustentado na ficha; ver DECISOES-AUTOMACAO.md, BJ7).
- Compêndio `packs/hijutsus.db` regenerado: **45 hijutsus**
  (40 + 5 Bijuu), `_id` únicos. Nenhum pack novo.

**O que ficou para depois:** ~~tabelas de benefícios por nível das
9 Bijuu e nível do Controle Total (H1 p. 29–52)~~ — feito na
v2.1.0; descrição da
Armadura a Vapor (H1, Gobi) e do Soprador de Bolhas (H1, Rokubi);
regras do efeito Meteoros (Katon, LB p. 108) para o Vulcão; dano
de Arma da Garra Felina para Aoi Katon 7+; custo de chakra do
Sangoshō e da ativação do Manto de Lava; efeitos de Presa de
Prata, Vontade do Fogo e Maximizar (Tensai, LB p. 155, 174–175);
ciclo exato de vantagens elementais (LB p. 90); lista dos 12
selos; efeito numérico de Resistência Maior; divergência
Jounin/Sannin-Kage (confirmar com o mestre).

## CHANGELOG — v1.9.0 (incremento Configurações — regras opcionais como toggles, ativações automáticas por posse)

**O que entrou (só o módulo Configurações; nada da v1.8.0 foi refeito):**
- Nova aba **Configurações** (13ª aba) na ficha: **regras opcionais**
  como toggles ligáveis e desligáveis, padrão **desligado** (GAS
  p. 88–99; planilha, aba CONFIGURAÇÕES) — 3/4 pontos de poder por NC
  (campo 2/3/4; 2 = padrão, LB p. 31; 3 = GAS p. 88–89; 4 =
  planilha), Aptidões de Habilidade de Combate Banidas (Especialista,
  Maestria, Reflexos, Intuição — GAS p. 88–89; +4 PP e pré-requisitos
  que as exigem ignorados), Dano Extra Automático (GAS p. 88–89;
  gratuito quando CC ou CD ≥ 18), Regras Sociais Yin/Yang (GAS
  p. 90–96; substituem Carisma/Manipulação, 2 × nível mínimo de
  atributo com piso 2, 11 ações sociais), Especialização de Crítico
  (GAS p. 96; Corte/Esmagamento/Perfuração), Furtividade em Grupo
  (GAS p. 97; soma das diferenças vs. Dif, soma ≥ 0 = sucesso),
  Recuperação Acelerada (GAS p. 98; 3 opções por troca de cena, com
  botões na aba) e Pontos Kami = 3 × Arte (variante opcional, H1
  p. 57–61; o padrão continua 3 × Espírito).
- **Ativação automática por posse** (regra do usuário): coisas
  ligadas a hijutsu ou Aptidão ativam sozinhas quando o ator tem a
  respectiva Aptidão/hijutsu/clã — sem toggle manual. Os 5 recursos
  especiais (PS, PK, Senjutsu, Kujaku, Jiongu) e o Sensor agora
  ativam pela posse (a caixa manual continua como override); o máx.
  do Jiongu passa a vir do nível do Item hijutsu (TODO da v0.4.0
  fechado). A aba lista ainda as 8 aptidões não restritas, as 22
  restritas e os 18 recursos extras da planilha, cada um com o
  estado (ativo/inativo ou disponível/indisponível), a fonte e o
  efeito — quando o efeito não consta nos livros, está marcado como
  TODO, sem chute. A condição simples **Acelerado** já existia no
  sistema (HUD/ficha) e é só referenciada na aba.
- **Variáveis manuais** da planilha: Alcance da Arma CC Usada
  (padrão 1 m) e Cor do Recurso Extra (HEX "E74C 3C", usada na barra
  do HUD). Dureza Manual e Corações do Jiongu continuam onde já
  existiam (aba Identidade e aba Clã/Hijutsu) — a aba Configurações
  só mostra os valores atuais, sem duplicar os campos.
- Catálogo em `module/config.mjs`: `REGRAS_OPCIONAIS`,
  `PONTOS_PODER_POR_NC_OPCOES`, `APTIDOES_BANIDAS_OPCIONAL`,
  `ACOES_SOCIAIS_YIN_YANG`, `OPCOES_RECUPERACAO_ACELERADA`,
  `ATIVACOES_APTIDOES_NAO_RESTRITAS`, `ATIVACOES_RESTRITAS`,
  `RECURSOS_EXTRAS_CONFIG`, `COR_RECURSO_EXTRA_PADRAO` e funções
  puras (`poderesPorNC`, `pontosSociaisYinYang`,
  `valorAcaoSocialYinYang`, `efeitoCriticoEspecializado`,
  `resultadoFurtividadeGrupo`, `recuperacaoAceleradaValores`,
  `ativacaoPresente`, `ativacoesDaTabela`,
  `recursosEspeciaisAutomaticos`). `pontosPorNC()` agora devolve
  sempre UMA CÓPIA da linha (antes devolvia a linha compartilhada —
  o bug documentado na decisão J15 da v1.6.0 — e o `ppPorNC` novo
  torna a cópia obrigatória).
- Campos novos em `module/data/actor.mjs`: `configuracoes` (PP por
  NC, 7 toggles, alcanceArmaCC), `sociais.yin`/`yang` e
  `recursos.recursoExtra.cor`. Em `prepareDerivedData()`: pontos de
  poder por NC configurável, +4 PP com aptidões banidas, pontos
  sociais Yin/Yang, ações sociais derivadas, máx. dos recursos
  especiais pela posse, Sensor ativo e `derivados.alcanceArmaCC`.
- Métodos novos em `module/documents.mjs`: `configuracoes()`,
  `ppPorNC()`, `opcaoAtiva()`, `ativacoesAutomaticas()`,
  `recursosExtrasDisponiveis()`, `recursosEspeciaisAtivos()`,
  `temSensor()`, `validarConfiguracoes()`,
  `valorAcaoSocialYinYang()`, `aplicarRecuperacaoAcelerada(opcao)`
  e `postarFurtividadeGrupo(dif, resultados)`; `bonusAptidoes()`,
  `_bonusEspecialista()`, `_bonusMaestria()` e `validarAptidoes()`
  respeitam o banimento; `rollAtaque()` aceita `tipoDano` e posta o
  efeito de crítico especializado (só texto no chat);
  `rollTesteSocial()` rola as 11 ações Yin/Yang quando o toggle
  está ligado; `resumoCriacao()` e `evolucaoPara()` usam o PP por NC
  e os pontos sociais Yin/Yang configurados.
- **HUD:** só reflete o que já está ativo — PS/PK aparecem quando o
  máx. é maior que 0 (manual ou automático) e a barra do Recurso
  Extra usa a cor configurada. Nenhum controle foi duplicado no HUD.
  A regra do tabuleiro (GAS p. 98) não virou toggle: é configuração
  do núcleo do Foundry, não do sistema (ver DECISOES-AUTOMACAO.md,
  CF10).

**O que ficou para depois:** Cartel de Missões (o usuário disse que
não precisa — fora do escopo); poderes das Bijuus para
não-Jinchuurikis (GAS p. 99–108, opcional — precisa das aptidões
Tensai, grande demais para este incremento) — **resolvido na
v2.0.0**; efeitos por nível da maioria dos hijutsus; ciclo exato de vantagens elementais (LB p. 90,
diagrama não legível); lista dos 12 selos; efeito numérico de
Resistência Maior; divergência Jounin/Sannin-Kage (confirmar com o
mestre).

## CHANGELOG — v1.8.0 (incremento Databook — Mapa de Poder, radar 0–5)

**O que entrou (só o módulo Databook; nada da v1.7.0 foi refeito):**
- Nova aba **Databook** (12ª aba) na ficha: resumo com Nome, Clã /
  Hijutsu, Patente, Jeito Ninja, NC e Vila — exibidos a partir dos
  campos que já existem na ficha (sem copiar para outro campo);
  **Mapa de Poder** — gráfico de radar (SVG) com os 8 eixos da
  planilha (Ninjutsu, Taijutsu, Genjutsu, Inteligência, Força,
  Velocidade, Estamina, Selos), escala 0–5, preenchido pelo
  jogador/mestre; **Biografia** exibida só para leitura (a edição
  continua na aba Notas); **Curiosidades** (texto livre).
- Catálogo em `module/config.mjs`: `EIXOS_MAPA_PODER` — os 8 eixos
  com fonte (planilha Ficha SnS 2.1e, aba DATABOOK). Funções puras:
  `valorEixoMapaPoder` (limita à escala 0–5), `pontosRadarMapaPoder`
  (pontos do polígono do radar, centro 100,100 e raio máx. 80) e
  `validarMapaPoder` (valores fora da escala só avisam, nunca
  bloqueiam).
- Campo novo em `module/data/actor.mjs`: `databook` (Mapa de Poder
  com os 8 eixos 0–5 + Curiosidades) no `BaseActorData` — vale para
  shinobi, NPC, invocação e marionete. O HUD não muda — Databook
  não é uso em combate.
- Acessibilidade (estudo de acessibilidade/responsividade): o radar
  tem `role="img"` com `aria-label` resumindo os 8 valores em
  texto, e os valores aparecem também na tabela e no parágrafo de
  resumo — nunca só na forma ou na cor.
- **Estamina:** o eixo existe no radar porque está na planilha, mas
  Stamina NÃO CONSTA nos livros (LB §7.5) — o valor é só informação
  do Databook e não afeta nada no sistema. A aba avisa isso em texto.

## CHANGELOG — v1.7.0 (incremento Kugutsu — marionetes, 20 dispositivos, 6 aptidões restritas)

**O que entrou (só o módulo Kugutsu; nada da v1.6.0 foi refeito):**
- Catálogos em `module/config.mjs`: `DISPOSITIVOS_KUGUTSU` — 20
  dispositivos com fonte livro+página (H2 p. 92–96; tabela-resumo
  p. 103), slot (Leve/Padrão/Pesado/Leve-Padrão/Especial), dano de
  arma, usos por slot e Mecanismos exigido; `APTIDOES_KUGUTSU` — 6
  aptidões restritas (Kugutsu (Marionetes), Estrangular, Kurohigi,
  Shirohigi, Akahigi, Hitokugutsu — H2 p. 85–103) com pré-requisitos,
  níveis cumulativos do Kurohigi (1–4) e partes Parcial/Completa do
  Hitokugutsu; `MARIONETES_EXEMPLO` — Ofensiva, Equilibrada e
  Suporte (H2 p. 102). Cada entrada traz efeito só onde o livro dá
  valores e `todo` com o que NÃO CONSTA.
- Funções puras em `module/config.mjs`: `slotsMarionete` (Pequena
  1/1/1; Média 1/2/1; Grande 1/3/1), `custoMarionete` (300/600/900
  Ryos), `custoSlotDispositivo` (10/20/30), `absorcaoMarionete`
  (5 × Mecanismos; Pequena −5, Grande +5; Akahigi 10 × Mecanismos),
  `durezaCorpoMarionete` (1; Armadura +1, +2 com Mec 14),
  `danoBaseMarionete` (Mec/2 + dano de arma, p/ cima),
  `alcanceControleKugutsu` (10 m + 2 m/Esp; com Armadura, Curto),
  `alcanceAtaqueDistanciaKugutsu` (5 m + 1 m/Esp),
  `deslocamentoMarionete` (10 m + ½ Prestidigitação),
  `maxMarionetesControladas` (1; Kurohigi 2–4; Shirohigi 10;
  Akahigi 100), `maxMarionetesAgirPorRodada` (1; Nv 3: 2; Nv 4: 3),
  `bonusDanoDispositivoKurohigi` (+1/+2/+3),
  `tamanhoMaximoMarionete` (Pequena; Média Nv 1; Grande Nv 3),
  `custoAkahigi` (40), `danoAkahigi` (Mec),
  `validarDispositivosMarionete` (slots com as conversões do livro:
  3 Padrão valem 1 Pesado; um slot maior vale um menor; sem 2
  Pesados iguais; Parede só em Grandes; Marionete Armada dispensa
  os slots) e `validarKugutsu` (pré-requisitos, tamanho máximo e
  máximo controlável — tudo como AVISO, nunca bloqueio).
- Novo ator tipo `marionete` (`system.json`, `module/data/actor.mjs`
  `MarioneteData`, `module/main.mjs`): reutiliza o schema do shinobi
  (mesmos 7 atributos, mesmas habilidades, mesmas perícias) com as
  diferenças do livro — SEM Vitalidade e SEM Chakra próprios (a
  "vida" é a Absorção), perícias 0 (os testes usam a Prestidigitação
  do marionetista, H2 p. 86), sem pontos (as aptidões são compradas
  com os PP do marionetista, H2 p. 90) e vínculo com o marionetista
  (`system.marionete`: marionetista, tamanho, Mecanismos/
  Prestidigitação/Espírito fotografados na criação, absorção atual,
  conectada, conjunto Akahigi, dispositivos e parâmetros da planilha).
  O shinobi ganhou o campo `kugutsu.receptaculo` (Hitokugutsu —
  Parcial/Completa, acoplado, ejeções na cena, dispositivos no corpo;
  Vitalidade do Receptáculo = 2 × Mecanismos, em derivados).
- Métodos novos em `module/documents.mjs`: `temKugutsu()` (talento
  restrito ou hijutsu "Kugutsu no Jutsu"), `aptidoesKugutsu()`,
  `nivelKurohigi()` (nível 0–4 calculado dos pré-requisitos
  cumpridos + Shirohigi/Akahigi), `marionetes()` (vinculadas pelo
  marionetista), `resumoKugutsu()`, `validarKugutsuFicha()`,
  `criarMarionete()` (com exemplo do livro ou vazia, fotografando
  os valores do marionetista), `criarConjuntoAkahigi()` (40 de
  chakra, absorção 10 × Mec), `conectarMarionete()` (ação parcial +
  1 de chakra por marionete; nega acima do máximo controlável ou
  sem chakra), `desconectarMarionete()` (ação livre),
  `rollAtaqueMarionete()` (CD do marionetista; dano base Mec/2 +
  dano de arma + bônus Kurohigi; +3 com Robusto até o teto Mec+3;
  divisão do dano com Kurohigi Nv 2+; Kousen Dupla com par e +1 de
  precisão; Maquinário Avançado +1 dano/+15 m por 2 de chakra cada;
  consome 1 carga dos dispositivos limitados), `repararMarionete()`
  (restaura a absorção; avisa se não houver Kit de Ferramentas),
  `sofrerDanoMarionete()` (reduz a absorção; a 0, inutilizável com
  aviso no chat), `ejetarReceptaculo()` (Hitokugutsu Completa: 2×/
  cena, 1 de chakra) e `validarMarioneteFicha()`.
- Ficha: nova aba **Kugutsu** (11ª aba) — no marionetista, resumo
  (alcances, deslocamento, Kurohigi, máximos, tamanho máximo),
  criação da marionete (nome, tamanho, exemplo do livro), marionetes
  vinculadas (absorção, conectada, botões abrir/conectar/
  desconectar/reparar), aptidões restritas, Receptáculo (Parcial/
  Completa, acoplado, ejeções na cena, Vitalidade, botões de ejetar)
  e os avisos; na marionete, vínculo, tamanho, valores do
  marionetista, absorção atual, conectada, conjunto Akahigi,
  dispositivos (dispositivo, slot, cargas, Robusto, botões Atacar e
  Remover, efeito com fonte), parâmetros da planilha (compartimentos,
  Armazém, Armadura, Difs, cone, durezas, aptidões, Apt. Armada) e
  os avisos de validação.
- HUD: nova parte **kugutsu** (`templates/hud/kugutsu.hbs`) — só o
  uso em combate: resumo do marionetista, botão do conjunto Akahigi,
  marionetes vinculadas (absorção, conectada, inutilizável) com
  botões Conectar/Desconectar, Reparar, Ejetar e Atacar por
  dispositivo (com cargas; desabilitado se desconectada ou
  inutilizável). A ficha da marionete não aparece no HUD — ela é
  controlada pelo marionetista.
- Compendios novos `packs/kugutsu.db` — 3 atores tipo `marionete`
  (os exemplos do livro, H2 p. 102), gerado por
  `gerar-kugutsu.mjs` — e `packs/aptidoes-kugutsu.db` — 6 talentos
  restritos, gerado por `gerar-aptidoes-kugutsu.mjs`.
- TODO do hijutsu Kugutsu resolvido: dispositivos, parâmetros e
  aptidões restritas agora estão no catálogo e no ator marionete
  (o `todo` do item Kugutsu só guarda o que ainda falta: a Marionete
  Morta do Hitokugutsu Completa é manual — H2 p. 99–100).
- `aptidaoPorId`/`aptidaoPorNome` agora incluem `APTIDOES_KUGUTSU`,
  então os talentos restritos de Kugutsu resolvem por `aptidaoId`
  ou por nome, como os de combate e os do Saika Ikki.

**O que ficou para depois:** Databook, Cartel de Missões e
Configurações; efeitos por nível da maioria dos hijutsus; Voo (perícia
da espécie sem regra de teste própria); Judô (só na planilha, sem
regra nos livros); Gyaku Kuchiyose e Senpou: Ryousei no Jutsu
(GAS p. 20–21); Marionete Morta do Hitokugutsu Completa (manual);
alcance base do Cabo de Aço (não consta no livro).

## CHANGELOG — v1.6.0 (incremento Kuchiyose — 23 espécies, ficha da invocação)

**O que entrou (só o módulo Kuchiyose; nada da v1.5.0 foi refeito):**
- Catálogo `ESPECIES_KUCHIYOSE` em `module/config.mjs` — 23 espécies
  com fonte livro+página: 6 do Livro Básico (Águias, Cães, Cobras,
  Lesmas, Macacos, Sapos — LB p. 227–232), Tubarão (H1 p. 8–10),
  Baku, Doninha, Marisco, Salamandra, Tartaruga (H2 p. 8–9, 80–85),
  8 do Caminho Animal do Rinnegan (H1 p. 69–71) e Aranhas, Dokis e
  Desenhos Vivos (H2 p. 27–28, 35–37, 106–107). Cada espécie traz
  atributos principais, perícias, poderes, aptidões (lista do Guia
  Avançado quando ela existe — "Use a nova lista em detrimento das
  originais", GAS p. 46), técnicas, tipos de ataque, limites de
  tamanho/quantidade e o campo `todo` com o que NÃO CONSTA.
- Funções puras em `module/config.mjs`: `ncMaximoKuchiyose`
  (2 × nível usado; −2 com 2 criaturas, 0 na numerosa, −1 nos Dokis),
  `custoChakraKuchiyose` (2 × nível usado), `usosPorCenaKuchiyose`
  (1 comum; 2 como Hijutsu), `quantidadeMaximaKuchiyose`,
  `pontosPoderInvocacao` (1 a cada 2 NC completos),
  `vitalidadeMaximaInvocacao` (regra comum pela metade; desenhos: 1),
  `danoCorpoACorpoInvocacao` (Força − 3, mínimo 3; +1 com arma
  marcial), `penalidadeCapangaKuchiyose` (−3; Dokis −1),
  `validarTamanhoInvocacao` (Miúdo mín. NC 14; Pequeno máx. NC 8;
  Grande mín. NC 12; Enorme mín. NC 14; Imenso mín. NC 16) e
  `validarKuchiyose` (pré-requisito Esp/Int 6, NC, quantidade,
  tamanho e capanga — tudo como AVISO, nunca bloqueio).
- Novo ator tipo `invocacao` (`system.json`, `module/data/actor.mjs`
  `InvocacaoData`, `module/main.mjs`): reutiliza o schema do shinobi
  (mesmos 7 atributos, mesmas habilidades, mesmas perícias + Judô,
  só na planilha) com as diferenças do livro — Vitalidade pela metade,
  1 ponto de poder a cada 2 NC, só 1 poder, perícias da espécie valem
  o nível do atributo (as demais 0), sem sociais, dano corpo-a-corpo
  Força − 3 e vínculo com o invocador (`system.kuchiyose`: espécie,
  invocador, nível do poder, quantidade, como Hijutsu, capanga).
- Métodos novos em `module/documents.mjs`: `temKuchiyose()` (jutsu
  comum ou hijutsu chamado "Kuchiyose"), `validarKuchiyoseUso()`,
  `usosKuchiyoseRestantes()`, `rollInvocar()` (debita 2 × nível de
  chakra, marca 1 uso da cena e posta a invocação no chat com o
  lembrete de Comandar Parceiro, LB p. 269), `criarInvocacao()` (cria
  o ator tipo "invocacao" com o NC máximo do poder e o capanga
  calculado do invocador), `invocacoes()` (vinculadas pelo pacto),
  `validarKuchiyoseFicha()`, `especieKuchiyose()`,
  `falhaAutomaticaInteligencia()` e `postarFalhaInteligencia()`
  (Baixo Intelecto — tubarão, aranha, doki, desenho). Capanga (−3;
  Dokis −1) entra em `habilidadeEfetiva()`; o dano corporal da
  invocação entra em `danoBaseCorporal()`.
- Ficha: nova aba **Kuchiyose** (10ª aba) — no invocador, espécie,
  quantidade, NC máximo, custo, usos restantes, botões **Invocar** e
  **Criar ficha da invocação**, invocações vinculadas com botão de
  abrir a ficha e o detalhe da espécie; na invocação, espécie,
  invocador, nível do poder, quantidade, como Hijutsu, capanga, dano
  corpo-a-corpo e os avisos da ficha. Perícias sem campo de pontos na
  invocação (LB p. 226); sociais e o botão "Subir NC" ocultos nela
  (a invocação não evolui por NC — o NC dela é o do poder usado).
- HUD: nova parte **kuchiyose** (`templates/hud/kuchiyose.hbs`) — só
  o uso em combate: espécie (com NC máx. na opção), quantidade,
  custo e usos da cena; botão **Invocar** (desabilitado sem chakra
  ou sem usos); os usos voltam numa cena nova (`resetarCena`).
- Compendio novo `packs/kuchiyose.db` — 23 atores tipo `invocacao`
  (NC 4, tamanho Médio, espécie já escolhida), gerado por
  `gerar-kuchiyose.mjs` a partir do catálogo.
- TODO do hijutsu Kuchiyose resolvido: as fichas de cada espécie e
  os custos por espécie agora estão no catálogo e no ator invocacao
  (o `todo` do item Kuchiyose só guarda o que ainda falta: Gyaku
  Kuchiyose e Senpou: Ryousei no Jutsu, GAS p. 20–21).
- Correção de bug encontrada pelo teste de regressão: `pontosPorNC`
  devolve a linha COMPARTILHADA da tabela NIVEL_CAMPANHA, e o
  `InvocacaoData` a mutava ao sobrescrever os pontos — o que
  corrompia a tabela para os próximos atores (o Sasuke passava a
  ter 0 pontos de perícia). Corrigido copiando a linha antes de
  sobrescrever (`{ ...this.derivados.pontosTotais, ... }`).

**O que ficou para depois:** Databook, Cartel de Missões, Kugutsu e
Configurações; efeitos por nível da maioria dos hijutsus; Voo (perícia
da espécie sem regra de teste própria); Judô (só na planilha, sem
regra nos livros); Gyaku Kuchiyose e Senpou: Ryousei no Jutsu
(GAS p. 20–21).

## CHANGELOG — v1.5.0 (incremento Shinobi — o ator shinobi)

**O que entrou (só o módulo Shinobi; nada da v1.4.0 foi refeito):**
- Funções puras em `module/config.mjs`: `PASSOS_CRIACAO` (os 11
  passos da criação, LB p. 18–25), `RYOS_INICIAIS` + `ryosIniciaisPorNC`
  (Genin 100, Chuunin 1.000, Jounin Especial 5.000, Jounin 13.000,
  Jounin Elite 36.000, Sannin/Kage 88.000 — LB p. 126),
  `pontosSociaisPorNC` (2 no NC 4; +2 a cada NC ímpar a partir do
  NC 7 — LB p. 31–32), `validarBasesCombate` (cada base em [1, 5],
  soma 12 — LB p. 35), `validarAtributoMinimo` (gastar nos mais
  baixos primeiro — LB p. 27) e `pontosEvolucao` (+6/+4/+2 por NC,
  com a exceção do NC 19 → 20: Poderes +6 — LB p. 31–32).
- Ator `shinobi` (e `npc`, que usa o mesmo schema): campo novo
  `criacao` em `module/data/actor.mjs` — `estudanteAcademia`
  (Estudante da Academia usa a pontuação de Genin, mas SEM pontos
  de poder — LB p. 28; com a caixa marcada, os pontos de poder
  totais viram 0) e `exp` (contagem 0–100 da Regra de Experiência
  Opcional — LB p. 32). Os pontos sociais totais agora usam
  `pontosSociaisPorNC` (mesma fórmula de antes, só movida para o
  config). Ryos iniciais entram nos derivados (`ryosIniciais`).
- Métodos novos em `module/documents.mjs`: `validarCriacao()` (os
  pontos gastos/restantes por categoria, atributo mínimo, máximo
  de atributo = NC, limite por perícia/poder/social, bases, perícias
  treinadas [x] com ao menos 1 ponto, Venefício [x][x] só com
  Químico — LB p. 35 — e as validações já existentes de clã/hijutsu
  e aptidões; tudo como AVISO, nunca bloqueio), `resumoCriacao()`,
  `evolucaoPara(ncNovo)` e `evoluirNC(ncNovo)` (sobe o NC e retorna
  os pontos ganhos, que viram "restantes" na ficha), e
  `poderesGastosPP()` (jutsus não-básicos + aptidões além das 3
  gratuitas).
- Ficha: nova aba **Criação & Evolução** (9ª aba) — tabela de pontos
  (totais/gastos/restantes por categoria), bases e limites, Ryos
  iniciais e patente sugerida, checkbox Estudante da Academia,
  campo EXP (0–100), checklist de validação com os avisos, os 11
  passos da criação e a prévia da evolução (NC → NC+1) com o botão
  **Subir NC (+1)**, que confirma mostrando os pontos ganhos antes
  de subir (LB p. 31–32: o mestre aumenta o NC antes de conceder
  os pontos).
- Regras implementadas (só a parte básica, automática): pontos por
  NC da Tabela de Evolução (LB p. 31) e a divergência Jounin NC 12
  (p. 28) vs. NC 13 (p. 31) / Sannin-Kage NC 20 (p. 28) vs. NC 19
  (p. 31) registrada como TODO para confirmar com o mestre, com os
  pontos seguindo a p. 31 (decisão já existente na base).

**O que ficou para depois:** Databook, Cartel de Missões, Kuchiyose,
Kugutsu e Configurações; efeitos por nível da maioria dos hijutsus;
evolução lenta com EXP decimal (LB p. 31–32) — os campos de pontos
são inteiros.

## CHANGELOG — v1.4.0 (incremento Manobras Avaliar/Auxiliar + Criar Arma/Kousen)

**O que entrou (só o módulo Manobras; nada da v1.3.0 foi refeito):**
- Catálogo completo em `module/config.mjs`: `MANOBRAS_DETALHES`
  (8 manobras com teste, Dif, ação e efeito — Avaliar, Auxiliar
  Aliado, Prestar Ajuda, Desarme à Distância, Flechada no Joelho,
  Amarrar, Puxar Projétil e Criar Arma) + funções puras
  (`acaoAvaliar`, `acaoAuxiliarAliado`, `difPrestarAjuda`,
  `bonusPrestarAjuda`, `distanciaDesarme`, `danoManobraDistancia`,
  `criarArmaValidar`, `CRIAR_ARMA_EXCLUIDAS`) e os buscadores
  `manobraPorId`/`manobraPorNome`. Cada entrada tem fonte, efeito só
  onde o livro dá valores e `todo` com o que não consta — nunca chute.
- Ficha: o drop de equipamento com Kousen agora avisa que as manobras
  Amarrar e Puxar Projétil estão na parte Manobras do HUD (antes:
  "manobras fora da base").
- HUD: nova parte "manobras" — só o uso em combate: Avaliar
  (Percepção ou Inteligência Dif 18, GAS p. 86; com Avaliador do
  Perigo: ação de movimento, +2 de precisão, e com ação padrão a
  informação vem imediatamente); Auxiliar Aliado (LM ou Esquiva,
  GAS p. 86–87; com Auxiliador Especialista: ação de movimento);
  Prestar Ajuda (mesmo teste do líder, Dif −2 ou −5 com Auxiliador,
  LB p. 37); Desarme à Distância e Flechada no Joelho (CD contra
  Dif 9 + ESQ, GAS p. 32–33); Amarrar e Puxar Projétil (Kousen,
  LB p. 132); Criar Arma (jutsu Ninpou/Doton/Suiton Nv 2+, ação
  Parcial, custo 1 de chakra, LB p. 95–96). O HUD marca a avaliação
  ativa até o fim da rodada e o alvo amarrado (concentração).
- Regras implementadas (só a parte básica, automática): Avaliar Dif
  18; Avaliador do Perigo (+2, movimento, imediato com padrão);
  Auxiliador Especialista (movimento, Prestar Ajuda Dif −5);
  Prestar Ajuda +1 ao líder, +1 a cada 4 acima da Dif (crítico
  sempre sucesso, erro crítico sempre fracasso); Desarmar derruba o
  item a 3 m + 1 m por 4 de diferença (LB p. 268) e Flechada deixa o
  alvo Caído; sem dano por padrão, com Disparos Sujos dano em grau 1,
  no Nível 2 (CD 17, Int 7) dano normal com −1 no grau (mínimo 1) e
  crítico no Desarmar arremessa a arma por ½ da Destreza; Amarrar sem
  teste, só contra alvo desprevenido/indefeso (ou fintado, com
  Des 12), alvo Impedido, escape por ação padrão sem teste ou ação
  de movimento + Força/Escapar Dif 17; Puxar Projétil: segundo ataque
  de CD −2 na mesma ação; Criar Arma Nv 6 p/ armas pesadas e tamanho
  acima de médio, armas de fogo só com Nv 6 + Usar Pólvora (GAS
  p. 57–58), Fuuma Shuriken só com Fuuma Shuriken Criadas (+1 de
  chakra p/ kousens já preparadas, com Fuuma Shuriken Kousen).
- Arquivos alterados: `system.json` (versão 1.4.0, download v1.4.0),
  `module/config.mjs` (catálogo + funções + TODOs resolvidos),
  `module/documents.mjs` (métodos de manobra, `jutsus()`,
  `bonusPrecisao` em `rollAtaque`, Kousen no `rollUsarFerramenta`),
  `module/sheets/actor-sheet.mjs` (aviso de Kousen),
  `module/hud/combat-hud.mjs` (parte `manobras`, estado de avaliação
  e alvo amarrado); templates (`hud/manobras.hbs` novo);
  `lang/pt-BR.json` (chaves de manobras). Sem compêndio novo — as
  manobras não têm itens de compêndio (são ações, não itens).

**O que ficou para depois:** Shinobi (o ator shinobi) — **resolvido
na v1.5.0** (aba Criação & Evolução, validação como aviso, evolução
por NC); Databook, Missões, Kuchiyose, Kugutsu e
Configurações; efeitos por nível da maioria dos hijutsus.

## CHANGELOG — v1.3.0 (incremento Ferramentas Shinobi Utilitárias)

**O que entrou (só o módulo Ferramentas Shinobi Utilitárias; nada da
v1.2.0 foi refeito):**
- Catálogo completo em `module/config.mjs`: `FERRAMENTAS_UTILITARIAS`
  (9 ferramentas da lista GAS p. 59 — Boleadeira, Bomba de Fumaça,
  Bomba de Marcação, Bomba Luminosa, Bomba Som de Trovão, Estrepes,
  Kousen, Rede e Tarja Explosiva — + Tampões de Ouvido, da tabela GAS
  p. 70). Bomba de Fumaça (LB p. 130, 137) e Tarja Explosiva (LB
  p. 134–135, 137) têm os valores do Livro Básico. Cada entrada tem
  fonte, efeito só onde o livro dá valores e `todo` com o que não
  consta — nunca chute.
- Item `equipamento` ganhou os campos da ferramenta
  (`module/data/item.mjs` `EquipamentoData`): `ferramentaId` e `todo`.
  Campos antigos mantidos — itens antigos seguem válidos.
- Ficha: aba Equipamentos ganhou a seção Ferramentas Shinobi
  Utilitárias (ferramentas na ficha com dano/alcance efetivo/ação
  efetiva/preço/fonte, avisos de validação) e o catálogo com botão
  Adicionar; o drop de equipamento com `ferramentaId` avisa (nunca
  bloqueia) quando falta a Destreza mínima da Boleadeira (Des 10) e
  quando a ferramenta é a Kousen (manobras fora da base).
- HUD: nova parte "ferramentas" — só o uso em combate: Boleadeira e
  Rede rolam ataque de CD (Rede com −2) contra Dif 9 + ESQ do alvo;
  bombas, Estrepes e Tarja postam o efeito no chat com a Dif que os
  alvos devem testar; Tampões postam a mensagem de uso. Botão
  **Usar (Movimento)** aparece só com Utilitarista Rápido, em
  ferramenta cuja ação base é Padrão.
- Regras implementadas (só a parte básica, automática): Boleadeira
  exige Des 10 p/ empunhar (GAS p. 59–60) e no acerto o alvo fica
  Caído; Rede só contra alvo desprevenido/indefeso, CD −2, e no
  acerto o alvo fica Impedido; Bomba de Marcação e Bomba Luminosa:
  máx. 2 bombas por uso, Dif 9 + Int do usuário; Bomba Som de Trovão:
  Vigor Dif 18 ou Surdo por 10 turnos, Tampões protegem; Estrepes:
  dano 1/m cruzado, Lentidão na área; Tarja Explosiva: dano 4,
  5 m de diâmetro, Dif de fuga 7 + Int do usuário, +1 m de diâmetro
  e +1 na Dif por tag adicional, dano só aumenta a partir da 5ª tag
  (5 tags = 5, 6 tags = 6...); **Arremessador de Utilitários:**
  alcance vira 5 m + 1 m por Des (só em ferramenta com alcance > 1 m);
  **Arremessador Eficiente:** mínimo de projéteis p/ dano cai p/ 1;
  **Utilitarista Rápido:** ação de ferramenta que custe ação padrão
  vira ação de movimento — e usar com o benefício bloqueia o Dragão
  de Fogo (LB p. 102) neste turno (o HUD marca o uso na rodada).
- Compêndio `packs/ferramentas-utilitarias.db` (10 entradas), gerado
  do catálogo (`~/workspace/shinobi-no-sho/gerar-ferramentas.mjs`).
- **TODOs resolvidos:** os campos `todo` de Arremessador de
  Utilitários e de Utilitarista Rápido na v1.1.0 (\"Ferramentas Shinobi
  Utilitárias não estão na base\") estão vazios agora — as ferramentas
  entraram nesta versão. O `todo` do Arremessador Eficiente já estava
  vazio na v1.1.0; a regra está implementada aqui.

**O que mudou:** `system.json` (versão 1.3.0, pack
`ferramentas-utilitarias`, `download` → ZIP v1.3.0);
`module/config.mjs` (catálogo + funções puras `alcanceFerramenta`/
`acaoFerramenta`/`minimoProjeteis`/`danoTarjaExplosiva`/
`diametroTarjaExplosiva`/`bonusDifTarjaExplosiva`/
`difEscapeTarjaExplosiva`); `module/data/item.mjs`
(`EquipamentoData`); `module/documents.mjs`
(`rollUsarFerramenta`, `ferramentas`, `detalheFerramenta`,
`bonusFerramentas`, `alcanceEfetivoFerramenta`, `acaoEfetivaFerramenta`,
`minimoProjeteisParaDano`, `validarFerramentas`,
`_consumirFerramenta`, `usar()` de equipamento);
`module/sheets/actor-sheet.mjs` (catálogos, validação e avisos no drop);
`module/sheets/item-sheet.mjs` (campo da ferramenta + datalist);
`module/hud/combat-hud.mjs` (parte `ferramentas`, flag de
Utilitarista Rápido por rodada); templates (`actor-sheet.hbs`,
`item-sheet.hbs`, `hud/ferramentas.hbs` novo); `lang/pt-BR.json`
(chaves de ferramentas).

**O que ficou para depois:** Shinobi (o ator shinobi) — **resolvido
na v1.5.0**; Databook, Missões, Kuchiyose, Kugutsu e
Configurações; efeitos por nível da maioria dos hijutsus; **manobras
Avaliar/Auxiliar Aliado (GAS p. 86) e Criar Arma/Kousen — resolvidas
na v1.4.0**.

## CHANGELOG — v1.2.0 (incremento Armas de Fogo)

**O que entrou (só o módulo Armas de Fogo; nada da v1.1.0 foi refeito):**
- Catálogo completo em `module/config.mjs`: `ARMAS_DE_FOGO` (5 armas de
  fogo + munição — GAS p. 57–58, preços p. 72) e `APTIDOES_SAIKA_IKKI`
  (7 aptidões restritas — GAS p. 13–15). Cada entrada tem fonte, efeito
  só onde o livro dá valores e `todo` com o que não consta — nunca chute.
- Item `equipamento` ganhou os campos da arma de fogo
  (`module/data/item.mjs` `EquipamentoData`): `armaFogoId`,
  `danificada`, `carregada`, `modificada`. Campos antigos mantidos —
  itens antigos seguem válidos.
- Ficha: aba Equipamentos ganhou a seção Armas de Fogo (armas na ficha
  com dano/alcance/manuseio/CD, estado Carregada/Danificada/Modificada,
  munição total e avisos de validação) e o catálogo com botão Adicionar;
  aba Poderes e Aptidões ganhou o catálogo das 7 restritas Saika Ikki,
  marcadas "(Restrita)"; o drop de talento/equipamento avisa (nunca
  bloqueia) quando faltam Usar Pólvora ou a Destreza mínima.
- HUD: nova parte "armasFogo" — só o uso em combate: Disparar (CD,
  com Mira Vital quando houver a aptidão), Recarregar (ação de
  movimento), Recarga Rápida de Pólvora (ação livre, até 2×/rodada,
  com Simular 1 Dado só com Recarga Precisa), Reparar, Falha de
  Pólvora manual e Bloqueio Gun Fu (só com Gun Fu).
- Regras implementadas (só a parte básica, automática): disparo é
  teste de CD (Dano Final = dano base × grau; Mira Vital × (grau +
  0,5)); cada disparo descarrega a arma; cada recarga consome 1
  munição; Falha de Pólvora (falha crítica no disparo, arma alvejada
  com grau ≥ 2, Bloqueio com a arma, falha na Recarga Rápida) deixa a
  arma Danificada (−1 em CD) e a segunda falha a destrói; reparo com
  Mecanismo vs. Manuseio (Dif = Manuseio) + Usar Pólvora, após uma
  cena de trabalho; Alcance Estendido +10 m (Tiro Longo não o aumenta);
  Armamento Pesado +1 de dano (só o usuário tem proficiência).
- Compêndios `packs/armas-fogo.db` (6 entradas) e
  `packs/saika-ikki.db` (7 entradas), gerados dos catálogos
  (`~/workspace/shinobi-no-sho/gerar-armas-fogo.mjs`).
- **TODO de Usar Pólvora resolvido:** o campo `todo` da aptidão na
  v1.1.0 ("Armas de Fogo não estão na base") está vazio agora — as
  armas de fogo entraram nesta versão.

**O que mudou:** `system.json` (versão 1.2.0, packs `armas-fogo` e
`saika-ikki`, `download` → ZIP v1.2.0); `module/config.mjs` (catálogos +
funções puras `alcanceArmaFogo`/`danoArmaFogo`/`miraVitalDanoFinal`/
`falhaPolvoraDestroi`); `module/data/item.mjs` (`EquipamentoData`);
`module/documents.mjs` (`rollDisparo`, `rollRecargaRapida`,
`recarregarArmaFogo`, `aplicarFalhaPolvora`, `repararArmaFogo`,
`rollBloqueioGunFu`, `validarArmasFogo`, `usar()` de equipamento);
`module/sheets/actor-sheet.mjs` (catálogos, validação e avisos no drop);
`module/sheets/item-sheet.mjs` (campos da arma de fogo + datalist);
`module/hud/combat-hud.mjs` (parte `armasFogo`, 6 ações, contador de
Recargas Rápidas por rodada); templates (`actor-sheet.hbs`,
`item-sheet.hbs`, `hud/armas-fogo.hbs` novo); `lang/pt-BR.json` (chaves
de armas de fogo).

**O que ficou para depois:** manobras Avaliar/Auxiliar Aliado (GAS
p. 86) e Criar Arma/Kousen — próximo incremento sugerido; Shinobi (o
ator shinobi); Databook, Missões, Kuchiyose, Kugutsu e
Configurações; efeitos por nível da maioria dos hijutsus.
**Ferramentas Shinobi Utilitárias (GAS p. 70) — resolvidas na v1.3.0.**

## CHANGELOG — v1.1.0 (incremento Aptidões de Combate — TODAS)

**O que entrou (só o módulo Aptidões de Combate; nada da v1.0.0 foi refeito):**
- Item `talento` já existia — ganhou os campos do catálogo
  (`module/data/item.mjs` `TalentoData`): `aptidaoId`, `categoria`
  (ex.: Especialista: Armas de Disparo), `nivel` (1–2), `preRequisitos`,
  `fonte`, `todo` (“não consta”) e `gratuita`. Campos antigos
  (`tipo`/`origem`/`custo`/`descricao`) mantidos — itens antigos seguem válidos.
- Catálogo completo em `module/config.mjs`: `APTIDOES_COMBATE` (45
  aptidões) — 32 do Livro Básico (LB p. 56–83; lista p. 58–60) + 13
  novas do Guia Avançado (GAS p. 23–30); 10 marcadas com `*` são
  revisões do Guia e substituem o texto do Livro Básico (GAS p. 7).
  Cada entrada tem fonte, efeito só onde o livro dá valores e `todo`
  com o que não consta — nunca chute.
- Ficha (aba Poderes e Aptidões): catálogo com botão Adicionar,
  aptidões da ficha com efeito/pré-requisitos/fonte, avisos de
  pré-requisito não cumprido (só avisam, nunca bloqueiam — o mestre
  decide), resumo dos bônus efetivos e custo em pontos de poder
  (3 gratuitas; demais, 2 PP cada — LB p. 20, 56), descontado dos
  pontos de poder restantes.
- HUD: nova parte "aptidoes" — só as aptidões de combate do personagem,
  com efeito e valor numérico quando houver; botão Esquiva de Risco
  (GAS p. 23–30) nas defesas, só com a aptidão; ataque desarmado usa
  o dano de arma do Punho de Ferro; Dif de Esquiva e Iniciativa já
  entram com Reflexos/Diligente.
- Compêndio `packs/aptidoes-combate.db`: as 45 aptidões, gerado do
  catálogo (`~/workspace/shinobi-no-sho/gerar-aptidoes.mjs`).
- Bônus aplicados nas rolagens (só os sem ambiguidade): Acuidade
  (CC = base + Des), Reflexos (+1 ESQ), Intuição (+1 LM), Diligente
  (+3 Iniciativa), Especialista (+1 CC/CD na categoria escolhida),
  Maestria (+1 CC/CD no poder/técnica), Punho de Ferro (dano de arma
  desarmado), Velocista (deslocamento 10 + Agi), Oportunista
  (1 + ⌊Agi/2⌋ ataques oportunos/rodada) e Esquiva de Risco (reação
  2d8 + ESQ, só Reflexos soma). O resto é informação — o jogador
  aplica na hora (depende da arma/situação).
- **Velocista resolvido:** deslocamento = 10 + Agi (dobra a Agilidade
  para deslocamento) — Sasuke Agi 3 → 13 m, como no exemplo do livro
  (LB p. 21–24). O TODO da v0.3.0 está fechado.

**O que mudou:** `system.json` (versão 1.1.0, pack
`aptidoes-combate`, `download` → ZIP v1.1.0); `module/config.mjs`
(catálogo + funções puras); `module/documents.mjs` (bônus, validação,
Esquiva de Risco; `rollAtaque`/`rollDefesa`/`rollIniciativa` usam a
precisão efetiva); `module/sheets/actor-sheet.mjs` (catálogo, validação
e custo na aba Aptidões; aviso no drop de talento);
`module/sheets/item-sheet.mjs` (campos do talento + datalist);
`module/hud/combat-hud.mjs` (parte `aptidoes`, Esquiva de Risco,
Punho de Ferro no ataque desarmado); templates
(`actor-sheet.hbs`, `item-sheet.hbs`, `hud/aptidoes.hbs` novo,
`hud/acoes.hbs`); `lang/pt-BR.json` (chaves de aptidões).

**O que ficou para depois:** Shinobi (o ator shinobi) — **resolvido
na v1.5.0**; Databook, Missões, Kuchiyose, Kugutsu e
Configurações; efeitos por nível da maioria dos hijutsus; **Saika Ikki
e o sistema de Armas de Fogo (GAS p. 56–68) — resolvidos na v1.2.0**;
**Ferramentas Shinobi Utilitárias (GAS p. 70) — resolvidas na v1.3.0**;
as manobras Avaliar/Auxiliar Aliado (GAS p. 86) — **resolvidas na
v1.4.0** (TODOs dos campos `todo` das aptidões ligadas a elas).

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

**Manual:** baixe `shinobi-no-sho-v1.5.0.zip` e extraia.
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
   Deslocamento 12 m (10 + ⌈3/2⌉) — **com Velocista, 13 m** (10 + Agi 3,
   LB p. 56–83), como no exemplo do livro (LB p. 21–24).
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

## Teste em 5 passos — incremento Manobras Avaliar/Auxiliar + Criar Arma/Kousen (v1.4.0)

1. **Catálogos e parte Manobras:** no HUD do Sasuke, role até
   "Manobras" — devem aparecer as seções Avaliar, Auxiliar Aliado,
   Prestar Ajuda, Desarme à Distância / Flechada no Joelho (só se o
   personagem tiver Disparos Sujos), Kousen (só com Kousen no
   inventário) e Criar Arma (só com jutsu Ninpou/Doton/Suiton Nv 2+).
   Adicione **Avaliador do Perigo** e **Auxiliador Especialista** na
   aba Aptidões (2 aptidões ≤ 3 gratuitas: 0 PP) e a **Kousen** na aba
   Equipamentos.
2. **Avaliar e Auxiliar:** mire num token inimigo e, no HUD, clique
   em **Avaliar (Percepção) — Dif 18** — a rolagem deve ser
   `2d8 + 2` (Per 0 + 2 do Avaliador) e a ação mostrada é **Movimento**
   (sem Avaliador seria Padrão). O HUD mostra "Avaliação ativa".
   Clique em **Concentração (não perder a avaliação)** — rola
   `2d8 + Concentração`. Clique em **Auxiliar Aliado (LM)** — rola
   `2d8 + 1` com ação **Movimento** (Auxiliador Especialista).
3. **Prestar Ajuda:** na seção Prestar Ajuda, escolha o teste
   "Medicina", Dif 20 e clique em **Prestar Ajuda** — a rolagem é
   `2d8 + Medicina` contra Dif 15 (20 − 5, com Auxiliador
   Especialista); se passar, o chat mostra o bônus ao líder
   (+1, +1 a cada 4 acima da Dif).
4. **Desarme e Flechada:** adicione **Disparos Sujos** na aba
   Aptidões (aviso de pré-requisito, nunca bloqueio) e uma **Kunai**
   (dano de arma 2) na aba Equipamentos. No HUD, escolha a Kunai no
   seletor e clique em **Desarme à Distância** — a rolagem é
   `2d8 + CD 8` contra Dif 9 + ESQ do alvo; se acertar, o chat diz
   a distância que o item cai (3 m + 1 m por 4 de diferença) e o dano
   da manobra é base × grau 1 com Disparos Sujos (Kunai: base 4 → 4). Clique em **Flechada no Joelho** — se acertar, o
   alvo fica Caído (marque a condição no HUD).
5. **Kousen e Criar Arma:** mire num alvo **indefeso** e, no HUD,
   clique em **Amarrar** — não há rolagem: o chat diz que o alvo fica
   Impedido e o HUD mostra "Alvo amarrado". Clique em **Puxar
   Projétil** (dano de arma 2) — rola `2d8 + 6` (CD −2). Adicione um
   jutsu Ninpou Nv 2 (ex.: "Ninpou: Criar Arma") na aba Poderes; na
   seção Criar Arma, escolha o jutsu, nome "Kunai Criada", categoria
   Arremesso, dano de arma 2 e clique em **Criar Arma** — o Chakra cai
   de 16 para 15 e a Kunai Criada aparece na aba Equipamentos (o dano
   de arma é preenchido manualmente — a Tabela de Armas, LB p. 137,
   não está na base).

## Teste em 5 passos — incremento Shinobi (v1.5.0)

1. **Aba Criação & Evolução:** abra a ficha do Sasuke e vá na aba
   **Criação & Evolução** (9ª aba) — devem aparecer a tabela de pontos
   (Atributos 12/12, Perícias 8/8, Poderes 4/4, Sociais 2/2, todos com
   0 restantes), as bases (CC 3, CD 4, ESQ 4, LM 1 — soma 12), a
   patente sugerida ("Estudante da Academia / Genin"), os Ryos iniciais
   (100) e a lista dos 11 passos da criação. O checklist deve mostrar
   ✓ em tudo, exceto no item das perícias treinadas [x] (só informação:
   Lidar com Animais, Mecanismos, Medicina e Ocultismo com 0 pontos).
2. **Aviso sem bloqueio:** mude a base de CC para 5 e a de LM para 3
   (soma 14): a aba deve mostrar o aviso "Soma das bases = 14" no
   checklist e nos avisos, sem bloquear nada. Volte para CC 3 / LM 1.
3. **Ponto acima do limite:** coloque 3 pontos em Acrobacia (limite 2
   no NC 4) — deve aparecer o aviso "Acrobacia acima do limite".
   Coloque 1 ponto em Venefício — deve aparecer o aviso "[x][x] sem
   Químico". Desfaça os dois.
4. **Estudante da Academia:** marque a caixa "Estudante da Academia"
   — os pontos de poder totais devem virar 0 e o checklist de Poderes
   deve avisar o excesso (os 4 pontos gastos passam do total). Desmarque.
5. **Evolução:** na seção Evolução, a prévia deve mostrar NC 4 → NC 5:
   Atributos +6, Perícias +4, Poderes +2, Sociais +0. Clique em
   **Subir NC (+1)** e confirme — o NC vira 5, os pontos totais viram
   18/12/6 e os restantes viram 6/4/2 (para gastar seguindo as regras
   da criação, com o atributo mínimo agora em 1).

## Teste em 5 passos — incremento Kuchiyose (v1.6.0)

1. **Poder na ficha:** no Sasuke (ou num shinobi com Espírito 6+),
   adicione um jutsu chamado **Kuchiyose** com nível usado 5 (ou um
   hijutsu Kuchiyose nível 5). Abra a aba **Kuchiyose** (10ª aba) —
   devem aparecer o nível 5, o custo 10 de chakra e 1 uso restante
   nesta cena (2, se for hijutsu). Sem o poder, a aba mostra o aviso
   para adicionar o Kuchiyose.
2. **Invocar pelo HUD:** abra o HUD de combate do token, vá na parte
   **Kuchiyose**, escolha **Sapos** (a opção mostra "NC máx. 10") e
   quantidade 1, e clique em **Invocar** — o chakra deve cair de 16
   para 6 e o chat deve mostrar a invocação (Sapos, NC 10, custo 10)
   com o lembrete de Comandar Parceiro. Um segundo clique deve ser
   negado ("já foi usado nesta cena").
3. **Criar a ficha:** na aba Kuchiyose da ficha, com Sapos
   selecionado, clique em **Criar ficha da invocação** — deve ser
   criado um ator tipo "invocacao" chamado "Sapos — invocação de
   [nome]", NC 10, vinculado ao invocador, e aparecer na lista de
   invocações vinculadas com o botão **Abrir ficha**.
4. **Ficha da invocação:** abra a ficha criada — Vitalidade máxima
   deve ser a metade da regra comum (ex.: Vig 0, NC 10 → 30), Chakra
   10 + 3×Esp, pontos de poder 5 (1 a cada 2 NC), perícias da espécie
   valendo o nível do atributo (Acrobacia = Agi, as demais 0) e o
   dano corpo-a-corpo Força − 3 (mínimo 3) na aba Kuchiyose. Mude o
   tamanho para Enorme com NC 10 — deve aparecer o aviso "Enorme
   exige NC 14 ou maior".
5. **Capanga e Baixo Intelecto:** crie uma invocação de Tubarão num
   shinobi com clã e Kuchiyose comum — a ficha deve vir marcada como
   capanga e os ataques de CC/CD/ESQ/LM devem perder 3 de precisão.
   Num tubarão, um teste de Inteligência deve falhar
   automaticamente (Baixo Intelecto — sem rolagem).

## Teste em 5 passos — incremento Configurações (v1.9.0)

1. **Aba Configurações:** abra a ficha do Sasuke e vá na aba
   **Configurações** (13ª aba) — devem aparecer as regras opcionais
   (todas desligadas), o campo "Pontos de Poder por NC" em 2, as
   variáveis (Alcance da Arma CC 1, Cor do Recurso Extra #E74C3C) e
   as listas de ativações automáticas (Acuidade, Diligente e
   Velocista inativos no Sasuke; Sharingan ativo, porque o clã é
   Uchiha). Os pontos de poder totais na aba Criação & Evolução
   devem ser 4.
2. **Toggle 3 PP por NC:** mude "Pontos de Poder por NC" para 3 —
   os pontos de poder totais devem virar 6 (NC 4) e a prévia de
   evolução 4→5 deve mostrar +3 poderes. Volte para 2 — volta a 4.
   Ligue "Aptidões de Habilidade de Combate Banidas" — os pontos
   devem virar 8 (+4). Desligue — volta a 4.
3. **Ativação automática:** adicione o hijutsu **Senjutsu** à ficha
   (compêndio Hijutsus) — sem marcar nenhuma caixa, o Chakra
   Senjutsu deve aparecer com máx. 1 (½ do maior entre Vigor 1 e
   Espírito 2) na aba Clã/Hijutsu e a lista de ativações deve
   mostrar o recurso como ativo automaticamente. Adicione o talento
   **Sensor** — o cabeçalho da ficha deve passar a mostrar "Sensor"
   em vez de "Não Sensor". Remova os dois itens — tudo volta a 0.
4. **Yin/Yang:** ligue "Regras Sociais Yin/Yang" — a aba Atributos
   & Perícias deve mostrar Yin e Yang no lugar de Carisma e
   Manipulação (total 2 pontos no NC 4) e as 11 ações sociais
   (Acalmar, Compostura, Convencer, ...). Distribua Yin 1 e Yang 1
   e role **Acalmar** — a rolagem deve usar Yin 1 + ½ Espírito 2 =
   2 de precisão. Desligue — Carisma 2 e Manipulação 0 voltam.
5. **Recuperação Acelerada:** ligue "Recuperação Acelerada", gaste
   Vitalidade e Chakra do Sasuke (edite os valores atuais para
   10 e 5) e clique em **Opção 1** na aba Configurações — a
   Vitalidade deve ir para 18 e o Chakra para 13, com a mensagem no
   chat. Abra o HUD com o token do Sasuke — PS/PK não aparecem
   (inativos) e nenhum controle de configuração aparece no HUD.

## Teste em 5 passos — incremento Jinchuuriki completo (v2.1.0)

1. **Escolher a Bijuu:** abra a ficha do Sasuke e adicione o
   hijutsu **Jinchuuriki** (compêndio Hijutsus, nível 5) à ficha.
   Na aba Clã/Hijutsu deve aparecer um aviso de que o
   Jinchuuriki está sem Bijuu escolhida. Abra o item e escolha
   **Ichibi — Shukaku** no campo Bijuu — a aba deve mostrar a
   tabela da Ichibi (H1 p. 29–34) com os benefícios até o Nv 5,
   o Controle Total no Nv 5 (ativo), a Duração Segura de 6
   turnos e o bônus de Força do Manto +3.
2. **Modos:** no item Jinchuuriki, coloque o modo **manto** —
   nenhum aviso de modo deve aparecer. Coloque **forma** com o
   Jinchuuriki no Nv 4 — deve aparecer o aviso da divergência
   (a seção geral pede Controle Total para a Forma, mas a tabela
   libera a Forma no Nv 4). Suba para o Nv 5 — o aviso some.
3. **Onda de Chakra:** abra o HUD — a parte "Jinchuuriki" deve
   mostrar a Ichibi Nv 5, o Controle Total ativo e os botões das
   técnicas. Clique em **Onda de Chakra** — o chat deve mostrar
   dano base 10 (2×5), Vigor Dif 17 (7 + 2×5), área de 10 m de
   diâmetro e custo 5 de chakra (16 → 11). Mude o modo para
   **modo** e clique de novo — o dano base deve ser 12 (+2 do
   Modo Bijuu).
4. **Controle Total e Cura da Raposa:** restaure o chakra do
   Sasuke para 16 (edite na ficha). Com o Jinchuuriki Nv 5
   (CT ativo), clique em **Rolar** no item Jinchuuriki com
   custo de Vitalidade 5 na ficha do item — a Vitalidade não
   deve cair (33) e só o chakra é debitado (16 → 11). Troque a Bijuu para
   **Kyuubi**, nível 2, modo **manto**, e clique em **Cura da
   Raposa** — o chat deve mostrar a recuperação dobrada e a
   Cura em Frenesi; restaure o chakra para 16 e role o item com custo de Vitalidade 2 — a
   Vitalidade deve cair só 1 (33 → 32, metade).
5. **Efeito exclusivo e Teste de Domínio:** com a Ichibi Nv 5,
   clique em **Armadura de Areia** — o chat deve mostrar dureza
   1 (1 por nível par, máx. 3), −5 m no deslocamento e −3 de
   precisão em Esquiva/Agilidade/Acrobacia/Furtividade. Clique
   em **Teste de Domínio** — o chat deve mostrar o teste 2d8
   sem precisão contra Dif 9.

## Teste em 5 passos — incremento Ciclo de vantagens elementais (v2.2.0)

1. **Referência na ficha:** abra a ficha do Sasuke e vá na aba
   **Poderes** — deve aparecer o bloco "Confronto de
   Elementos" com o ciclo Suiton > Katon > Fuuton > Raiton >
   Doton > Suiton e a regra da metade (LB p. 90). Abra o HUD —
   a parte "poderes" deve mostrar o select "Elemento oposto
   (confronto):" com os 5 elementos e "Sem confronto" por
   padrão.
2. **Vantagem sem efeito no atacante:** dê ao Sasuke um jutsu
   de Katon com `elemento` = katon e teste CD (ex.: um jutsu de
   fogo nível 2, dano base Ninpou = 2 + Esp÷2 = 3). No HUD,
   escolha o elemento oposto **Fuuton** (Katon tem vantagem
   sobre Fuuton) e clique em **Rolar** — o chat deve mostrar o
   dano base 3 (sem redução) e a nota de vantagem (a dureza e
   o dano do oponente são reduzidos pela metade — o mestre
   aplica no lado dele).
3. **Desvantagem corta o dano pela metade:** com o mesmo jutsu
   de Katon, escolha o elemento oposto **Suiton** e clique em
   **Rolar** — o chat deve mostrar o dano base reduzido de 3
   para 2 (metade, arredondando para cima) e a nota de
   desvantagem. Sem escolher elemento oposto, o dano volta a
   ser 3 (sem confronto).
4. **Técnica defensiva — dureza pela metade:** dê ao Sasuke um
   jutsu de Doton sem teste de acerto (habilidadeTeste "nenhum",
   nível 2, Espírito 2). No HUD, escolha o elemento oposto
   **Raiton** (Raiton tem vantagem sobre Doton — o exemplo do
   livro, LB p. 90) e clique em **Rolar** — o chat deve mostrar
   a dureza padrão 3 (2 + 2÷2) e a dureza efetiva 2. Escolha
   **Suiton** (Doton tem vantagem sobre Suiton) — a dureza
   deve aparecer sem redução, com a nota de vantagem.
5. **Exceção — Aoi Katon sem desvantagem contra Suiton:** ligue
   o toggle "Poderes das Bijuus" na aba Configurações e dê ao
   Sasuke o hijutsu **Aoi Katon** (nível 1). No HUD, escolha o
   elemento oposto **Suiton** e clique em **Rolar** no Aoi
   Katon — o chat NÃO deve mostrar redução de dano (a exceção
   do GAS p. 100 anula a desvantagem do ciclo). Repita com o
   **Yonbi Youton** (GAS p. 102–103) contra Suiton — aí a
   desvantagem deve aparecer (dano base pela metade).

## Teste em 5 passos — incremento Selos de mão (v2.3.0)

1. **Referência na ficha:** abra a ficha do Sasuke e vá na aba
   **Poderes** — deve aparecer o bloco "Selos de Mão" com a regra
   geral (LB p. 86) e a nota de que a lista dos 12 selos por nome
   NÃO CONSTA nos livros. Abra o HUD — cada poder na parte
   "poderes" deve mostrar "selos" ou "sem selos" ao lado do custo.
2. **Quem não pode fazer selos:** dê ao Sasuke a condição
   **Amputado** (na parte de condições do HUD) e clique em
   **Rolar** num jutsu com selos — o uso deve ser avisado e
   bloqueado antes de gastar chakra (o chakra continua 16).
   Clique em **Rolar** num jutsu com a caixa "Exige selos de
   mão" desmarcada — deve usar normalmente. Na aba Poderes da
   ficha, deve aparecer o aviso de validação listando as técnicas
   com selos. Remova a condição Amputado — o aviso some.
3. **Teste de Combate Próximo:** dê ao Sasuke um jutsu de Katon
   com teste CD (nível 2). No HUD, marque **"Combate próximo
   (inimigo a 1 m)"** e coloque **CC do inimigo: 5** — clique em
   **Rolar**: o chat deve mostrar o teste de Concentração (Dif
   8 = 3 + 5) e, passando, o ataque normal. Repita com **CC do
   inimigo: 12** (Dif 15) — o teste deve falhar, a técnica falha
   e o chakra gasto é perdido (o chat avisa os custos perdidos).
   Marque **"aceitar −3 em CD em vez do teste"** com CC 12 —
   deve rolar o ataque direto, sem teste de Concentração.
4. **Impedir Selos:** dê ao Sasuke os talentos **Espadachim**,
   **Saque Rápido**, **Iaido** e **Impedir Selos** (pré-requisitos:
   Destreza 14). No HUD, deve aparecer o botão **"Impedir Selos
   (ação parcial)"** — clique nele: o chat deve mostrar que o
   ataque não causa dano e é automaticamente esquivado, mas
   impede os selos e interrompe a técnica do inimigo (sem ele
   perder a ação). Dê também o talento **Seguir Passo** — o
   botão correspondente deve aparecer e postar o −3 em CD (ou o
   teste de combate próximo, à escolha do inimigo).
5. **Selos Rápidos e Modo Bijuu:** com o talento **Mestre dos
   Selos** na ficha, o mestre pode rodar os selos rápidos por
   macro (`actor.rollSelosRapidos(nível do poder)` — teste de
   Prestidigitação, Dif 9 + 2× nível; falhando, gasta uma ação de
   movimento extra). Dê ao Sasuke o hijutsu **Jinchuuriki** e
   coloque o modo **Modo Bijuu** — clicar em **Rolar** num jutsu
   com selos deve ser avisado e bloqueado (no Modo Bijuu não se
   fazem selos, H1 p. 22); volte para **Manto Bijuu** — o uso
   volta a funcionar.

## Teste em 5 passos — incremento Poderes comuns (v2.7.0)

1. **Catálogo e ficha:** abra a ficha do Sasuke, aba **Poderes** —
   a seção "Poderes Comuns (Livro Básico)" deve listar os 10
   poderes (Ninpou, Doton, Fuuton, Katon, Raiton, Suiton,
   Fuuinjutsu, Iryou Ninjutsu, Rasengan e Magen), cada um com tipo,
   fonte e nº de efeitos (Ninpou 25, Fuuinjutsu 11, Magen 16).
   Abra a ficha e o HUD sem erro no console. No compêndio
   "Poderes Comuns (Livro Básico)", confira 74 itens — ex.:
   "Canhão (Ninpou)" (Rank D, CD, LB p. 95) e "Desastre (Ninpou)"
   (Rank S, GAS p. 55).
2. **Canhão Katon:** arraste "Canhão (Ninpou)" do compêndio para a
   ficha, preencha Elemento "Katon" e Nível usado 2. Mire num token
   inimigo e clique no jutsu — o chat mostra o teste de CD e o dano
   (dano base 6 = 2×2 +2 Katon). Confira o chakra debitado (2).
   Mude o elemento para Doton e clique de novo — o dano base cai
   para 4 (sem bônus de dano Doton).
3. **Resistência sem teste:** arraste "Nuvem (Ninpou)" (Nv 4) e
   clique — o chat mostra a descrição e a resistência (Vigor Dif
   12, com Esp 2). Arraste "Paralisar (Magen)" (Nv 4) e clique — o
   chat mostra a Dif de Inteligência (14, com Int 2) e a Dif de
   toque (CC, 16). Arraste "Barreira (Ninpou)" (Nv 3) — o chat
   mostra a dureza do poder (4, com Esp 2).
4. **Iryou Ninjutsu:** dê ao Sasuke a aptidão **Ninja Médico** e
   arraste "Cura (Iryou Ninjutsu)" (Nv 4). Deixe a Vitalidade em 20
   e Medicina 4, mire num aliado com Vitalidade 10 e clique na
   Cura — o aliado recupera 6 de Vitalidade (4 + 2 de Medicina) e
   o chakra cai 4. Clique na Cura sem mirar ninguém — o próprio
   Sasuke recupera 6 (Nv 4+, sem a metade). O "In'yu Shoumetsu"
   precisa do dano do ataque para calcular a cura — use por macro
   no console (`actor.rollInyuShoumetsu(10)` cura 10 por 5 de
   chakra, com Vitalidade 20/33); pelo botão do item, sem o dano
   informado, ele avisa e não cura (o HUD e a ficha não têm campo
   para esse número — TODO do incremento).
5. **Pré-requisitos como aviso:** arraste "Lâmina de Raios" para a
   ficha do Sasuke (Esp 2) — a aba Poderes mostra o aviso "Lâmina
   de Raios exige Espírito 8 (LB p. 109)" e o jutsu continua
   usável (aviso, não bloqueio). Arraste "Shiki Fuujin" — o aviso
   pede Ocultismo 20 e Inteligência 6. Suba o Espírito para 8 e o
   aviso da Lâmina de Raios some.

## Teste em 5 passos — incremento Fechar os TODOs dos hijutsus (v2.8.0)

1. **Catálogo e ficha:** abra a ficha do Sasuke, aba
   **Clã/Hijutsu** — o catálogo por livro deve mostrar a contagem
   de efeitos de cada entrada (ex.: Jiongu 4 efeitos, Hachimon
   10, Uchiha 13). Abra a ficha e o HUD sem erro no console. No
   compêndio "Hijutsus — Livro de Hijutsus Vol 2 (2026)", abra o
   item Jiongu e confira os 4 efeitos no campo de efeitos
   (Membros Esticáveis, Tentáculo de Fios, Hasukonsutoraku,
   Costura de Membros).
2. **Efeitos na ficha:** arraste o Jiongu do compêndio para a
   ficha (Nv 1). Na aba Clã/Hijutsu, abra "Efeitos (4)" do item
   — Membros Esticáveis (Nv 1, Parcial, 2 chakra, H2 p. 58)
   aparece com a descrição completa; o aviso "Efeitos acima do
   nível do item" lista os demais efeitos de nível maior (só
   aviso, o item continua usável).
3. **Efeitos no HUD:** abra o HUD de combate, parte "poderes" —
   o Jiongu mostra "Efeitos (4)" com nome, nível, ação e custo
   de cada efeito. Clique em Rolar — o uso continua igual (custo
   de chakra do item, LB p. 84–86); os efeitos não têm botão
   próprio, são texto com custo, como no livro.
4. **Validação de nível:** arraste o Hachimon (Nv 1) para a
   ficha — a aba Clã/Hijutsu e a aba Criação & Evolução mostram
   o aviso dos portões 2–8 acima do nível (só aviso). Suba o
   item para Nv 8 — os avisos somem.
5. **TODO que permanece:** abra o item Kibaku Nendo e confira o
   campo "Não consta" — o custo de chakra de Mina Explosiva não
   consta no livro. Abra o clã Uchiha no catálogo — o campo "Não
   consta" diz que o livro não define "dominar o par de técnicas
   do Mangekyou" (LB p. 192). Nada disso bloqueia o uso.

## Teste em 5 passos — incremento Manobras de combate restantes (v2.6.0)

1. **Catálogo e ficha:** abra a ficha do Sasuke, aba **Combate** —
   o catálogo deve listar as 36 manobras (28 novas da v2.6.0 + 8 da
   v1.4.0), cada uma com ação, teste, Dif, efeito e fonte (ex.:
   Fintar — Padrão, Agilidade contra Prontidão, LB p. 263; Agarrar
   — Padrão, CC −2, LB p. 267–268). A linha da postura deve mostrar
   "nenhuma". Abra a ficha e o HUD sem erro no console.
2. **Fintar e Ataque Furtivo:** mire num token inimigo e clique em
   **Fintar** — o chat mostra o teste de Agilidade (precisão 3, Agi
   3) contra Dif 9 + Prontidão do alvo. Com o alvo marcado como
   Fintado (marque a condição na ficha dele), clique em **Ataque
   Furtivo** com Dano de Arma 0 — o chat mostra o ataque de CC
   (precisão 3) e a nota do alvo desprevenido. Clique em **Fintar**
   de novo na mesma rodada — o botão está desabilitado (1/rodada).
3. **Postura e Flanquear:** clique em **Lutar na Defensiva** — o
   chat mostra a postura e a ficha (aba Combate) passa a mostrar
   "Lutar na Defensiva". Clique no ataque corporal da parte Ações —
   o teste de CC sai com −3 (precisão 0). Marque **Flanqueando** e
   clique de novo — a Dif contra o alvo cai 1. Clique em
   **Encerrar postura** — a penalidade some.
4. **Manobra especial com Espadachim:** dê ao Sasuke as aptidões
   **Espadachim** e **Lutador** como talentos. Sem arma, clique em
   **Derrubar** — o chat mostra o teste de CC sem o −2 (Lutador).
   Remova o Lutador, escolha uma espada (equipamento, categoria
   Mediana) no select da manobra, marque **"Espada leve/mediana
   (Espadachim)"** e clique em **Derrubar** — o teste sai sem o −2
   (Espadachim). Desmarque a caixa e clique de novo — o teste sai
   com −2 (precisão 1).
5. **Investida e Agarrar:** clique em **Investida** com a manobra
   **Derrubar** — o chat mostra o ataque com +1 de precisão e a
   nota da Corrida (mín. 3 m) e do −1 na defesa. Clique em
   **Agarrar** — o chat mostra o teste de CC −2 e, no acerto, o
   efeito Impedido com as Difs de escape (Dif 7 por CC, Dif 7 por
   Força — CC 3 e For 0 do Sasuke). Clique em **Escapar do
   Agarrar** com o método CC — o chat mostra o teste resistido.

## Teste em 5 passos — incremento Samurai completo (v2.5.0)

1. **Catálogo e ficha:** abra a ficha do Sasuke, aba
   **Clã/Hijutsu** — adicione o hijutsu **Samurai** (compêndio
   Hijutsus — Livro de Hijutsus 4.1.b) e as aptidões
   **Espadachim**, **Sabre Samurai**, **Iaido** e **Armadura
   Samurai** como talentos. O bloco Samurai deve listar as 9
   aptidões (7 com ✓ nas que você adicionou, as outras com —) e
   as restrições do hijutsu. Adicione o jutsu **Bunshin no
   Jutsu** à ficha — deve aparecer o aviso de que o Samurai não
   tem direito aos jutsus básicos (H1 p. 75). Remova o Bunshin —
   o aviso some.
2. **Lâmina e Corte de Chakra:** no HUD, parte **Samurai**,
   informe Dano de Arma 2 e clique em **Lâmina de Chakra** —
   o chat mostra a lâmina envolta em chakra e o chakra cai de 16
   para 13. Marque **"Lâmina de Chakra ativa"** e clique em
   **Corte de Chakra** — o chat mostra o teste de CC (precisão
   com Acuidade do Iaido: base 3 + Des 4 = 7, +1 do Especialista
   em Espadas do Sabre Samurai = 8), dano base 2
   ((For 0 ÷ 2) + Dano de Arma 2) e o alcance curto de 7 m
   (5 m + 1 m/Esp, Esp 2), com custo 1 de chakra (metade do
   Espírito 2 — chakra 13 → 12). Desmarque "Lâmina de Chakra
   ativa" e clique de novo — avisa que a Lâmina precisa estar
   ativa e NÃO gasta chakra.
3. **Corte Rápido e Yojinbo:** clique em **Corte Rápido** com
   Dano de Arma 2 e **katana** marcada — dano base 5
   ((Des 4 ÷ 2) + 2 + 1 da katana), com a nota da Finta livre.
   Clique em **Yojinbo** com Dano de Arma 2 — dano base 2 e
   grau +0,5 (ex.: grau 2 → dano final 5, arredondado para
   cima: 2 × 2,5 = 5), com a nota da Investida sem penalidades
   de defesa.
4. **Iaigiri e Aparar Lâmina:** dê ao Sasuke **Iaigiri** e
   clique no botão — o chat mostra o ataque com grau +1 e a
   nota de que só vale como Golpe de Misericórdia (grau total
   5). Clique em **Aparar Lâmina** — o chat mostra a proteção
   da espada contra armas que ignoram dureza. Dê ao Sasuke
   **Issen** e clique em **Hadan** sem a Lâmina marcada —
   avisa e não gasta chakra.
5. **Armadura de Batalha Samurai:** no compêndio
   **Equipamentos**, arraste a **Armadura de Batalha Samurai**
   para a ficha — o item traz preço 600 Ryos, Absorção +20 e
   penalidade 0, com a descrição completa (H1 p. 78). Abra a
   ficha e o HUD sem erro no console.

## Teste em 5 passos — incremento Hijutsus e clãs divididos por livro (v2.4.0)

1. **Compêndios por livro:** no Foundry, abra os compêndios do
   sistema — devem existir 4 compêndios de hijutsus: "Hijutsus —
   Livro Básico 4.1.b" (9 entradas), "Hijutsus — Guia Avançado
   (10 Anos)" (5), "Hijutsus — Livro de Hijutsus 4.1.b" (6) e
   "Hijutsus — Livro de Hijutsus Vol 2 (2026)" (25). O compêndio
   único "Hijutsus" não deve mais existir.
2. **Agrupamento na ficha:** abra a ficha do Sasuke, aba
   **Clã/Hijutsu** — o catálogo deve aparecer dividido em 4
   grupos por livro, com as contagens 9/5/6/25, e os clãs em 3
   grupos (LB 11, H1 6, H2 2). O grupo do Guia Avançado não tem
   clãs.
3. **Atualização como entrada única — Tensai:** no grupo do
   Livro Básico, a entrada **Tensai** deve aparecer UMA só vez,
   com a nota de atualização listando os complementos (Demônio
   do Vento, Lâmina da Lua, Kakuran Taijutsu, Relâmpago Negro,
   Nan no Kaizou e Genialidade). Não deve haver uma segunda
   entrada "Tensai" em outro grupo.
4. **Revisão e substituição:** a entrada **Dokujutsu** (LB) deve
   mostrar a revisão do Guia (GAS p. 8–9) e a **Senjutsu** a
   revisão GAS p. 16–20; o grupo do Vol 2 deve trazer o
   **Jiton II** com a nota de que substitui o Jiton do vol. 1 —
   e o Jiton antigo não deve aparecer em nenhum grupo.
5. **Arrastar do compêndio:** arraste o **Jiton II** do
   compêndio do Vol 2 para a ficha — o item criado deve trazer
   `livro` = "H2" e a atualização na ficha do item; arraste o
   **Tensai** do compêndio do Livro Básico — o item deve trazer
   `livro` = "LB". Abra a ficha e o HUD sem erro no console.

## Teste em 5 passos — incremento Poderes das Bijuus (v2.0.0)

1. **Toggle desligado:** abra a ficha do Sasuke e vá na aba
   **Configurações** — "Poderes das Bijuus para
   não-Jinchuurikis" deve aparecer desligado. Adicione o hijutsu
   **Yonbi Youton** (compêndio Hijutsus, nível 5) à ficha — na aba
   Clã/Hijutsu deve aparecer um aviso de que a regra opcional está
   desligada (e outro de Espírito 4, porque o Sasuke tem Espírito
   2). Abra o HUD — a parte "Poderes das Bijuus" deve mostrar o
   aviso de regra desligada.
2. **Toggle ligado + Espírito 4:** ligue o toggle na aba
   Configurações e suba o Espírito do Sasuke para 4 — os avisos
   devem sumir. Na aba Clã/Hijutsu, o poder deve aparecer com a
   mecânica (alcance 15 m + 3 m/Esp = 27 m, tamanho 2 m/Esp = 8 m,
   +2 de dano em todo efeito) e a fonte "GAS p. 102–103".
3. **Manto de Lava:** no HUD, clique em **Manto de Lava**
   (Ação Movimento) — o chat deve mostrar a Queimadura com o dano
   comum do poder (Esp 4 → 2 + 5 + 2 = 9, grau 1), o Ataque com
   Lava, o Dano Indireto (grau 1; com Yonbi Nv 8 vira grau 2) e o
   Endurecimento. Como o Sasuke não tem o efeito Energizar na
   ficha, deve aparecer um aviso de pré-requisito — sem bloquear.
4. **Genialidade:** adicione os talentos **Capacidade** e
   **Controle Perfeito** à ficha — a validação deve mostrar o
   aviso de limite (o Yonbi aceita só 1 Aptidão Especial).
   Remova um deles — o aviso some. Adicione o talento **Talento
   Natural** — não conta no limite de Especiais. Com Capacidade,
   role um jutsu de Ninpou qualquer — o dano base deve ganhar +1
   (Esp 4, Nv 3 → 2 + 3 + 1 = 6); no Manto de Lava o +1 não entra
   (efeito exclusivo).
5. **Outro poder:** troque o hijutsu por **Gobi Futton** (nível 5)
   e clique em **Ebulição** no HUD com nível usado 3 — o chat deve
   mostrar Dif 14 (8 + 2×3) e dano base 6 (2×3), custo 3 de
   chakra. Sem a Armadura a Vapor na ficha, **Aceleração-Vapor**
   e **Força-Vapor** devem avisar que exigem o item — sem
   bloquear. Desligue o toggle — os botões voltam a avisar que a
   regra está desligada.

## Teste em 5 passos — incremento Databook (v1.8.0)

1. **Aba Databook:** abra a ficha do Sasuke e vá na aba **Databook**
   (12ª aba) — devem aparecer o nome, Clã (Uchiha), Patente, Jeito
   Ninja, NC e Vila, o radar vazio (todos os eixos 0) e a Biografia
   (só leitura) e Curiosidades vazias.
2. **Preencher o Mapa de Poder:** digite Ninjutsu 4, Taijutsu 3,
   Genjutsu 2, Inteligência 3, Força 2, Velocidade 4, Estamina 3 e
   Selos 4 — o polígono do radar deve mudar de forma e a tabela e o
   texto-resumo devem mostrar os mesmos valores ("Ninjutsu 4,
   Taijutsu 3, ...").
3. **Valores fora da escala:** tente digitar 9 em Selos — o campo
   (min 0, max 5) deve limitar a 5 e a validação deve avisar, sem
   bloquear a ficha.
4. **Sem efeito mecânico:** com o Mapa de Poder preenchido, os
   testes da ficha (CC 3, CD 8, ESQ 7, LM 1, Vitalidade 33, Chakra
   16) devem continuar iguais — nenhum número da ficha muda por
   causa do Databook. A Estamina 3 não cria recurso nenhum.
5. **Outros atores:** abra a ficha de uma invocação (sapo) e de uma
   marionete — a aba Databook deve existir nas duas, com o mesmo
   radar vazio e o resumo mostrando só os campos do próprio ator
   (nome, clã/hijutsu, patente, jeito ninja, NC e vila).

## Teste em 5 passos — incremento Kugutsu (v1.7.0)

1. **Kugutsu na ficha:** no Kankuro (ou num shinobi com Mecanismos
   4+ e a aptidão Engenheiro), adicione o talento restrito
   **Kugutsu (Marionetes)** (compêndio Aptidões de Kugutsu). Abra a
   aba **Kugutsu** (11ª aba) — devem aparecer o alcance de controle
   (10 m + 2 m/Esp), o alcance de ataque (5 m + 1 m/Esp), o
   deslocamento da marionete (10 m + ½ Prestidigitação) e o máximo de
   1 marionete controlada (sem Kurohigi, só Pequenas). Sem o Kugutsu,
   a aba mostra o aviso para adicionar a aptidão.
2. **Criar a marionete:** na aba Kugutsu, escolha o exemplo
   **Ofensiva** e clique em **Criar ficha da marionete** — deve ser
   criado um ator tipo "marionete" com os 4 dispositivos do livro
   (Lança-Chamas Leve, Jato D'Água e Lança-Chamas Padrão, Maquinário
   Avançado Pesado), absorção máxima 5 × Mecanismos e o vínculo com
   o marionetista; ele aparece na lista de marionetes vinculadas.
   Abra a ficha — os derivados devem mostrar absorção, dureza 1,
   alcances e dano base (Mec/2).
3. **Conectar e atacar pelo HUD:** abra o HUD de combate do token,
   vá na parte **Kugutsu** e clique em **Conectar fios** — o chakra
   deve cair 1 e a marionete ficar conectada. Clique em **Atacar**
   no Lança-Chamas — deve rolar 2d8 + CD do marionetista, com dano
   base Mec/2 + 3 (dano de arma) e consumir 1 carga (5 → 4). Sem
   conectar, o botão de atacar fica desabilitado.
4. **Dano e reparo:** na ficha da marionete, reduza a absorção
   atual até 0 — deve aparecer "Inutilizável". Clique em
   **Reparar** na aba Kugutsu do marionetista — a absorção volta ao
   máximo e o chat avisa se não houver Kit de Ferramentas na ficha.
   Mude o tamanho da marionete para Grande com Kurohigi 1 — deve
   aparecer o aviso "só pode confeccionar até Média".
5. **Kurohigi e Akahigi:** adicione o talento **Kurohigi** com
   Prestidigitação 10 — o resumo deve mostrar 2 marionetes
   controláveis e +1 de dano de arma nos dispositivos; ao atacar com
   2 marionetes na mesma rodada, o dano de cada uma é dividido por 2
   (manual: informe 2 marionetes atacando na hora do ataque). Com
   Akahigi (Shirohigi + Mec/Pres/Ocu 18), o botão **Criar conjunto
   Akahigi** deve aparecer — 40 de chakra, conjunto com absorção
   10 × Mecanismos.

## Teste em 5 passos — incremento Ferramentas Shinobi Utilitárias (v1.3.0)

1. **Catálogos:** na aba Equipamentos do Sasuke, role até
   "Ferramentas Shinobi Utilitárias" — devem aparecer as 9 ferramentas
   da lista GAS p. 59 + Tampões de Ouvido, cada uma com fonte (ex.:
   "GAS p. 59–60"). Adicione **Arremessador de Utilitários**
   (Des 7, Int 4 — Sasuke Des 4: deve aparecer aviso, mas entra
   mesmo assim) e **Saque Rápido** na aba Aptidões; clique em
   **Adicionar** na **Boleadeira** — ela entra com quantidade 6
   (6 itens por compartimento).
2. **Alcance com Arremessador:** com Arremessador de Utilitários, a
   Boleadeira deve mostrar alcance 9 m (5 + Des 4) na ficha e no HUD
   — a base era 6 m. A Bomba de Fumaça (base 6 m) também mostra 9 m.
   A Tarja Explosiva não muda (alcance 0 — é lançada com kunai; os
   5 m são o diâmetro da explosão, não o alcance) e os Tampões de
   Ouvido também não (alcance 1 m, não é ferramenta de arremesso
   para o bônus).
3. **Uso de ataque:** mire num token inimigo e, no HUD, clique em
   **Usar** na Boleadeira — a rolagem deve ser `2d8 + CD 8` contra
   Dif 9 + ESQ do alvo; se acertar, o alvo fica Caído (marque a
   condição na parte Condições do HUD) e a quantidade cai de 6 para 5.
   Adicione a **Rede** pelo catálogo e use — a rolagem é CD −2
   (2d8 + 6); se acertar, o alvo fica Impedido.
4. **Bombas e Tarja:** adicione a **Bomba de Marcação** e use — o
   chat deve postar "Bomba de Marcação" com Dif 9 + Int do usuário
   (Sasuke Int 2 → Dif 11) e a quantidade cai 1. Adicione a **Tarja
   Explosiva** e use com quantidade 5 — o chat deve postar dano 5 e
   diâmetro 9 m, com Dif de fuga 7 + Int + 4; com 1 tag, dano 4 e
   diâmetro 5 m.
5. **Utilitarista Rápido:** adicione **Utilitarista Rápido** na ficha
   (precisa Des 11, Int 6 e Saque Rápido — aviso de pré-requisito,
   nunca bloqueio). No HUD, na Bomba de Fumaça, o botão **Usar
   (Movimento — Utilitarista Rápido)** deve aparecer; clique nele —
   o HUD mostra o aviso de Dragão de Fogo bloqueado nesta rodada.

## Teste em 5 passos — incremento Armas de Fogo (v1.2.0)

1. **Catálogos:** na aba Equipamentos do Sasuke, role até "Armas de
   Fogo" — devem aparecer as 5 armas + a munição, cada uma com fonte
   (ex.: "GAS p. 57; p. 72"). Na aba Poderes e Aptidões, role até
   "Aptidões Restritas — Saika Ikki" — devem aparecer as 7 restritas,
   marcadas "(Restrita)". Adicione **Usar Pólvora** e **Saque Rápido**
   (2 aptidões ≤ 3 gratuitas: 0 PP) e clique em **Adicionar** no
   **Mosquete** — ele entra descarregado e sem munição.
2. **Aviso sem bloqueio:** o Sasuke tem Des 4 e o Mosquete exige Des
   12 — deve aparecer um aviso na seção Armas de Fogo, mas o Mosquete
   entra mesmo assim (o mestre decide; nunca bloqueia). Adicione a
   **Munição p/ Armas de Fogo** pelo catálogo (20 itens) — a munição
   total passa a mostrar 20.
3. **Recarga e disparo:** no HUD, na parte Armas de Fogo, clique em
   **Recarregar** — a munição cai para 19 e o Mosquete fica Carregado.
   Mire num token inimigo e clique em **Disparar** — a rolagem deve ser
   `2d8 + CD efetiva` (CD 8 + Especialista, se tiver; −1 se Danificada)
   contra Dif 9 + ESQ do alvo; o Dano Final é dano base × grau e a
   arma fica Descarregada.
4. **Falha de Pólvora e reparo:** clique em **Falha de Pólvora** no
   HUD — o Mosquete fica Danificado e a CD efetiva cai 1. Clique em
   **Reparar** — o teste é Mecanismo contra Dif 22 (Manuseio do
   Mosquete); se passar, perde Danificada; se falhar, continua
   Danificada; falha crítica destrói a arma (ela não some sozinha —
   remova na ficha).
5. **Recarga Rápida:** com Saque Rápido + Usar Pólvora, clique em
   **Recarga Rápida de Pólvora** — o teste é Prestidigitação contra o
   Manuseio; o contador "Recargas Rápidas nesta rodada" sobe e trava
   em 2. Adicione **Recarga Precisa** na ficha e o botão **Recarga
   Rápida (Simular 1 Dado)** aparece — com ele, a rolagem é
   `1d8 + 8 + Prestidigitação`.

## Teste em 5 passos — incremento Aptidões de Combate (v1.1.0)

1. **Catálogo:** na aba Poderes e Aptidões do Sasuke, role até o
   catálogo — devem aparecer as 45 aptidões (32 do Livro Básico + 13
   do Guia Avançado), cada uma com fonte (ex.: "LB p. 58–60; p. 56–83").
   Clique em **Adicionar** em **Velocista** e em **Reflexos**.
2. **Bônus efetivos:** com Velocista, o deslocamento do Sasuke deve
   mostrar **13 m** (10 + Agi 3); com Reflexos, a Dif de Esquiva
   exibida no HUD deve ser **17** (9 + ESQ 8, com +1 de Reflexos).
   Os pontos de poder restantes não mudam (2 aptidões ≤ 3 gratuitas).
3. **Custo:** adicione mais 2 aptidões (ex.: Diligente e Intuição) —
   agora são 4 aptidões: 3 gratuitas + 1 paga = **2 pontos de poder**
   descontados dos pontos de poder restantes. A Iniciativa passa a
   rolar `1d8 + 5 + 3` (Diligente) e o LM efetivo vira 2 (Intuição).
4. **Pré-requisito como aviso:** arraste **Atirador** do compêndio
   Aptidões de Combate para a ficha — o Des do Sasuke é 4 e o
   pré-requisito é Des 12: deve aparecer um aviso, mas a aptidão
   entra mesmo assim (o mestre decide; nunca bloqueia).
5. **HUD:** abra o HUD — a parte Aptidões de Combate deve listar
   Velocista, Reflexos, Diligente e Intuição com seus efeitos; adicione
   **Esquiva de Risco** na ficha e o botão aparece nas defesas do HUD.
   O ataque desarmado do HUD usa o dano de arma do Punho de Ferro
   quando a aptidão estiver na ficha.

## Teste em 5 passos — incremento Pastas de compêndio (v2.13.0)

1. **Mundo novo (pastas automáticas):** crie um mundo novo com o
   sistema v2.13.0 e abra a barra de **Compendium** — devem aparecer
   4 pastas: **Livros**, **Aptidões**, **Equipamentos** e
   **Invocações e Marionetes**. Abra **Livros** — dentro devem estar
   as subpastas **Hijutsus** e **Poderes Básicos**; abra **Aptidões**
   — dentro devem estar **Aptidões de Combate** e **Aptidões de
   Técnica**. Nenhum compêndio solto fora de pasta.
2. **Conteúdo das pastas:** confira os 15 compêndios, cada um no seu
   lugar — Hijutsus: os 4 por livro; Poderes Básicos: Jutsus e
   Poderes Comuns (Livro Básico); Aptidões de Combate: Aptidões de
   Combate; Aptidões de Técnica: Aptidões de Kugutsu e Saika Ikki;
   Equipamentos: Equipamentos, Tabela de Armas, Armas de Fogo e
   Ferramentas Utilitárias; Invocações e Marionetes: Espécies de
   Kuchiyose e Marionetes (exemplos). Abra um compêndio de cada
   pasta e confira que o conteúdo está intacto (ex.: Jutsus com os
   7 jutsus básicos).
3. **Mundo já existente (o do Ricardo):** num mundo que já usava o
   sistema, atualize para a v2.13.0 e abra a barra de Compendium —
   as pastas **não** aparecem sozinhas (o Foundry só aplica o
   `packFolders` uma vez por mundo). Como GM, abra o console (F12)
   e rode `game.settings.set("core", "compendiumConfiguration", {});`
   e atualize a página **duas vezes** (esperando a primeira terminar)
   — as 4 pastas devem aparecer como no passo 1.
4. **Conteúdo intacto após a atualização:** no mundo atualizado,
   abra a ficha do Sasuke e o HUD — tudo funciona como antes
   (derivados, rolagem, poderes). Arraste um item de um compêndio
   (ex.: um hijutsu de "Hijutsus — Livro Básico 4.1.b") para a
   ficha — o item entra normalmente.
5. **Sem duplicata nem sumiço:** conte os compêndios na barra — são
   15, os mesmos de antes, só organizados. Nenhum nome mudou
   (ex.: "Tabela de Armas (Livro Básico p. 137–138)" continua
   igual) e nenhum compêndio aparece em duas pastas ao mesmo tempo.

## Teste em 5 passos — reteste ao vivo das correções (v2.13.1)

1. **Atualizar o servidor para a v2.13.1** (o servidor de teste estava
   na v2.12.0) e abrir a ficha de um shinobi em **1024×768**: a janela
   deve abrir com cabeçalho, barras de Vitalidade/Chakra e abas
   visíveis e com espaço real para o conteúdo da aba — a aba
   Identidade deve mostrar seus campos sem corte.
2. **Redimensionar e rolar:** arraste o canto inferior direito da
   janela para deixá-la mais alta e mais baixa — a alça de
   redimensionar deve funcionar nos dois sentidos (a janela não pode
   encolher abaixo de ~540 px). Com a janela baixa (~600 px de
   altura), role o corpo da ficha até o fim em cada aba — o título,
   o cabeçalho e a barra de abas ficam fixos no topo enquanto o
   corpo rola; repita com a janela estreita (~600 px de largura).
3. **Rótulos em português:** todos os rótulos devem aparecer em
   português — Vitalidade, Chakra, Atual, Máximo, nomes das 13 abas,
   Configurações — sem nenhuma chave `SHINOBI.*` crua; o título da
   janela deve ser "Shinobi: &lt;nome&gt;" (não `TYPES.Actor.shinobi`).
4. **Retrato:** o retrato do ator deve aparecer (silhueta preta sobre
   bege) em vez do ícone de imagem quebrada — na ficha de um ator
   criado agora e na de uma invocação do compêndio (ex.: Sapos).
   Se um ator antigo ainda mostrar o retrato quebrado, rode o
   comando de correção do CHANGELOG v2.13.1 (item 3) uma vez como GM.
5. **HUD e condições:** abra o HUD de combate — ele deve abrir com
   altura contida na tela (sem sumir para baixo) e na frente das
   outras janelas; role o HUD até o fim e confira o painel
   **Condições** (os 28 botões + débito de Sangrando) e clique num
   botão de ataque (ex.: CC) — o clique deve funcionar (não
   "coberto"). Abra o console (F12) e anote qualquer erro com
   `shinobi-no-sho` — no teste anterior o console não pôde ser
   aberto.

## Decisão de canonicidade (fácil de trocar depois)

- **Base: Livro Básico 4.1.b.** Revisões do Guia Avançado (2026): só os
  itens marcados com `*` substituem o original (regra do Guia, p. 7).
  Yin/Yang (GAS p. 90–96) é apêndice opcional — padrão: Carisma/Manipulação.
- **Jiton II (Vol. 2, p. 63)** substitui o Jiton do Hijutsus 4.1.b.
- Para trocar: edite `module/config.mjs` e esta seção.

## TODOs explícitos — o que não consta ou ficou para depois

| Item | Estado |
|---|---|
| Databook (Mapa de Poder, radar 0–5), Cartel de Missões, Configurações (toggles) | **Databook resolvido na v1.8.0** — aba Databook (12ª) com Mapa de Poder (8 eixos, 0–5, só apresentação), Biografia (leitura) e Curiosidades; **Configurações resolvido na v1.9.0** — aba Configurações (13ª) com regras opcionais como toggles (padrão desligado), ativações automáticas por posse e variáveis manuais; Cartel de Missões segue fora da base — o usuário disse que não precisa |
| Kugutsu (marionetes, dispositivos, aptidões restritas) | **Resolvido na v1.7.0** — catálogo de 20 dispositivos (`DISPOSITIVOS_KUGUTSU`), 6 aptidões restritas (`APTIDOES_KUGUTSU`), ator tipo `marionete`, aba Kugutsu (11ª), parte Kugutsu do HUD e compêndios `packs/kugutsu.db` (3 exemplos, H2 p. 102) e `packs/aptidoes-kugutsu.db` (6 talentos) |
| Kugutsu — alcance base do Cabo de Aço | NÃO CONSTA no livro (só o aumento de +1 m por Mec com 2 slots, H2 p. 93) — usa o alcance de ataque à distância da marionete (5 m + 1 m por Espírito) |
| Kugutsu — Marionete Morta (Hitokugutsu Completa) | Manter os Poderes (incl. restritos) e as Aptidões Restritas do corpo é manual — o jogador copia os itens para a ficha da marionete (H2 p. 99–100) |
| Kugutsu — Akahigi 1×/cena; Ejetar 1×/rodada; Dispositivo Robusto recarga 2 rodadas | O livro limita por cena/rodada, mas o sistema não controla rodadas por ator: o contador de ejeções (2×/cena) existe na ficha; o "1× por cena" do Akahigi e o "1× por rodada" do Ejetar e a recarga do Robusto são manuais (mestre verifica) |
| Kugutsu — valores do marionetista nos exemplos do livro | NÃO CONSTAM nos exemplos (H2 p. 102) — as 3 marionetes do compêndio vêm com Mec/Pres/Esp 0; o jogador preenche na ficha da marionete |
| Shinobi (o ator shinobi — criação e evolução) | **Resolvido na v1.5.0** — aba Criação & Evolução, validação como aviso, evolução por NC com botão "Subir NC" |
| Ciclo exato de vantagens elementais (quem vence quem) | **Resolvido na v2.2.0** — diagrama da p. 90 lido no PDF original: Suiton > Katon > Fuuton > Raiton > Doton > Suiton; desvantagem = dureza e dano pela metade (LB p. 90); exceções Aoi Katon, Yonbi Youton, Jiton II, Sabaku e Névoa implementadas |
| Combo de Elementos (LB p. 90) | NÃO IMPLEMENTADO — combinar 2 técnicas de elementos diferentes (Espírito ou Inteligência 12, 2 poderes de elemento, ou 1 elemento + Ninpou, e Técnica Acelerada; ou com aliado de elemento diferente; só ações padrão, instantâneas, que causam dano; diferença de nível ≤ 1; precisa de lógica de compatibilidade e aprovação do mestre) — o livro não dá o efeito resultante do combo; TODO para um incremento próprio |
| Desvantagem da Areia (Sabaku) contra Sakin | A exceção do Sabaku inclui desvantagem contra Sakin (H1 p. 30–31), mas Sakin não é um dos 5 elementos básicos — o confronto só vale contra os 5; a nota fica registrada na exceção e o mestre aplica quando houver confronto Areia × Sakin |
| Lista dos 12 selos de mão por nome | NÃO CONSTA em nenhum dos 4 livros — verificado no texto extraído dos 4 PDFs em 2026-12-09 (v2.3.0): o LB trata selos genericamente (sim/não por técnica, LB p. 86); o único nome de selo que aparece é o "meio selo do carneiro" (GAS p. 44). **Resolvido na v2.3.0 como pré-requisito** — o selo entra como "a técnica usa selos ou não" (campo `selos` do jutsu), com Impedir Selos, Seguir Passo, Teste de Combate Próximo e Selos Rápidos; os 12 nomes seguem como TODO (não inventar do anime) |
| "Período" de Vitalidade/Chakra (planilha) | NÃO CONSTA nos livros — campo não implementado |
| Dif de Testes "9 (ou 7 se Vigor)" (planilha) | NÃO CONSTA como regra geral — o 7 é de Difs específicas (Concentração, Henge etc.) |
| Efeito numérico de Resistência Maior | Aptidão existe (LB p. 56–83), efeito não transcrito — caixa só marca |
| Bônus exato de Velocista (deslocamento) | **Resolvido na v1.1.0** — deslocamento = 10 + Agi (dobra a Agilidade para deslocamento, LB p. 56–83); Sasuke Agi 3 → 13 m |
| Armas de Fogo (GAS p. 56–68) | **Resolvido na v1.2.0** — catálogo de 5 armas + munição, disparo, recarga, Recarga Rápida, Falha de Pólvora e reparo |
| Aptidões restritas Saika Ikki (7: Disparos Sujos, Recarga Precisa, Gun Fu, Mira Vital, Armamento Pesado, Alcance Estendido, Atirador Ágil — GAS p. 13–15) | **Resolvido na v1.2.0** — catálogo restrito + compêndio `packs/saika-ikki.db`; Desarme à Distância / Flechada no Joelho (manobras do Disparos Sujos) **resolvidas na v1.4.0** (GAS p. 32–33; dano em grau 1 com Disparos Sujos, Nível 2 com −1 no grau) |
| Penalidade por usar arma de fogo sem Usar Pólvora | NÃO CONSTA valor no GAS p. 56 (só "sem penalidade" com a aptidão) — aviso na ficha/HUD, sem número inventado |
| Ferramentas Shinobi Utilitárias (GAS p. 70; LB p. 130, 134–135) | **Resolvido na v1.3.0** — catálogo de 9 ferramentas da lista GAS p. 59 + Tampões de Ouvido da tabela GAS p. 70, uso em combate, Arremessador de Utilitários, Arremessador Eficiente e Utilitarista Rápido; manobras da Kousen (Amarrar e Puxar Projétil, LB p. 132) **resolvidas na v1.4.0**; só resta o TODO dos compartimentos da Kousen (não constam nos livros) |
| Manobras Avaliar / Auxiliar Aliado (GAS p. 86) | **Resolvido na v1.4.0** — Avaliar (Dif 18), Auxiliar Aliado (LM/Esquiva), Prestar Ajuda (LB p. 37), Desarme à Distância e Flechada no Joelho (GAS p. 32–33), Amarrar e Puxar Projétil (LB p. 132), Criar Arma (LB p. 95–96); TODOs de Avaliador do Perigo, Auxiliador Especialista, Fuuma Shuriken Criadas/Kousen e Disparos Sujos resolvidos |
| Dureza de corpo no dano | Campo existe; o desconto é manual ao lançar o dano (atua no dano base, antes do grau) |
| Penalidade de armadura automática | Valor no item; aplicar via "Outro" (negativo) — armadura vestida não é ligada |
| Ligar absorção da armadura vestida à ficha | TODO — copiar manualmente por enquanto |
| Chakra Senjutsu (GAS p. 16–18) e Pontos de Saúde do Kujaku Myoho (H2 p. 15–16) | Implementados na v0.4.0 — campo na aba Clã/Hijutsu; Chakra Senjutsu máx. = ½ do maior entre Vigor e Espírito; Kujaku = 10 pontos; **ativação automática pela posse na v1.9.0** (não precisa mais marcar a caixa) |
| Samurai completo (7 aptidões restritas restantes) | **Resolvido na v2.5.0** — catálogo `APTIDOES_SAMURAI` (Espadachim, Sabre Samurai, Iaido, Yojinbo, Issen, Iaigiri, Armadura Samurai, H1 p. 76–78), parte Samurai do HUD (Lâmina/Corte de Chakra, Corte Rápido, Yojinbo, Hadan, Iaigiri, Aparar Lâmina), bloco Samurai na aba Clã/Hijutsu e Armadura de Batalha Samurai no compêndio Equipamentos; as 2 de selos já estavam na v2.3.0 |
| Mecânicas completas de cada clã/hijutsu | Catálogo completo na v0.4.0 (40 hijutsus, 19 clãs), 45 hijutsus desde a v2.0.0; **dividido por livro na v2.4.0** (4 compêndios: LB 9, GAS 5, H1 6, H2 25; clãs LB 11, H1 6, H2 2); efeitos por nível da maioria dos hijutsus: TODO no campo `todo` de cada item — conferir no livro, sem chute |
| Corações do Jiongu — ligar o máx. ao nível do Item Jiongu | **Resolvido na v1.9.0** — o máx. vem do nível do Item Jiongu (espaços nos níveis 1, 2, 4, 6, 8, máx. 5); sem o item, o máx. continua manual (planilha, "Corações do Jiongu 0") |
| Tabelas de benefícios por nível das 9 Bijuu e nível do Controle Total | Não transcritas na análise — TODO (conferir H1 p. 29–52) |
| Fichas de cada espécie invocada (Kuchiyose) e custos por espécie | **Resolvido na v1.6.0** — catálogo de 23 espécies (`ESPECIES_KUCHIYOSE`), ator tipo `invocacao` e compêndio `packs/kuchiyose.db`; custos: chakra = 2 × nível usado, NC máx. = 2 × nível (−2 com 2 criaturas) |
| Kuchiyose — Voo (perícia da espécie) | NÃO CONSTA regra de teste própria nos livros — Águias e Pássaro Bico-de-Broca listam "Voo" (LB p. 227–228; H1 p. 69–71), mas Voo não está entre as 18 perícias do sistema; aparece só como texto no detalhe da espécie |
| Kuchiyose — Judô (planilha, aba KUCHIYOSE) | NÃO CONSTA nos livros — só na planilha (19ª perícia da ficha da invocação, Agi); vale o nível de Agilidade, sem regra própria |
| Kuchiyose — +1 de dano com arma marcial | O dano corpo-a-corpo da invocação é Força − 3 (mínimo 3); o +1 com arma marcial (LB p. 227) é somado à mão — não há campo "marcial" no equipamento (TODO) |
| Kuchiyose — Gyaku Kuchiyose e Senpou: Ryousei no Jutsu (Senjutsu, GAS p. 20–21) | Efeitos completos não constam na análise — TODO no hijutsu Senjutsu |
| Kuchiyose — Chuva de Aranhas, Leito de Morte, Divisão Animal, Camuflagem, Ataque do Cardume, Akumu no Kyūin, Kirikiri Mai, Kijou no Roukaku, Dokugiri, Engolimento, Katsuyu Daibunretsu, Byakugou no In, Henge: Kongounyoi, Tsuiga no Jutsu | Estão no catálogo como texto (técnicas/notas da espécie, com custos e Difs) — a execução é manual (o jogador rola na hora); não há botão próprio para cada técnica |
| Efeitos por nível de Hachimon (8 portões), Hibon Ninpou, Versatilidade, Tensai e demais hijutsus | Não constam na análise — TODO no campo `todo` de cada item; **Tensai parcialmente resolvido na v2.0.0** — as 5 aptidões do Genialidade (Talento Natural, Técnica Avançada, Capacidade, Controle Perfeito, Instinto de Batalha) têm efeito transcrito e Capacidade (+1 dano Ninpou) e o limite de Especiais estão implementados; Presa de Prata (Hatake), Vontade do Fogo (Sarutobi) e Maximizar (Senju) seguem TODO (LB p. 155, 174–175) |
| Divergência interna do LB: Jounin NC 12 (p. 28) vs. NC 13 (p. 31); Sannin/Kage NC 20 (p. 28) vs. NC 19 (p. 31) | Confirmar com o mestre. Pontos seguem a p. 31; patentes, 19–20 p/ Sannin/Kage |
| Ryos Guardados: parte dos 100 ou separado? | Planilha mostra 100 nos dois campos; livro dá 100 no total ao Genin — confirmar com o mestre |
| Alcance CC de tamanhos menores que Médio | Livro não dá — usa-se 1 m por padrão |
| Regras opcionais do GAS p. 88–89 (3 PP por NC, banimento de 4 aptidões, Dano Extra automático) e Yin/Yang | **Resolvido na v1.9.0** — toggles na aba Configurações (padrão desligado): 3 PP/NC (GAS p. 88–89), 4 PP/NC (planilha), aptidões banidas (+4 PP), Dano Extra automático (CC/CD 18), Yin/Yang (GAS p. 90–96, 11 ações), Especialização de Crítico (GAS p. 96), Furtividade em Grupo (GAS p. 97), Recuperação Acelerada (GAS p. 98) e PK = 3 × Arte (H1 p. 57–61). Tabuleiro (GAS p. 98) é configuração do núcleo do Foundry, não do sistema; poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108) — **resolvidos na v2.0.0** (toggle + 5 poderes + Genialidade) |
| Efeitos de Shunjutsu Nível 1 e 3, Burro de Carga, Chakra Expandido, Controle Perfeito Nv 1 e 2, Instinto de Batalha (planilha, aba CONFIGURAÇÕES) | **Controle Perfeito e Instinto de Batalha resolvidos na v2.0.0** — efeitos transcritos do Tensai (LB p. 244) e contados no limite de Especiais do Genialidade; Shunjutsu Nv 1 e 3, Burro de Carga e Chakra Expandido seguem sem efeito nos livros — as aptidões ativam pela posse na aba Configurações, mas o efeito é só texto (TODO — conferir o livro) |
| Origem/efeito de Anatomia Gêmea, Byakugou no In, Furtividade Perceptiva, Resistência Insaciável, Shykakyu no Jutsu, Tesouro dos 6 Caminhos (planilha, aba CONFIGURAÇÕES) | NÃO CONSTA a origem exata nem o efeito nos livros — listadas na aba Configurações como TODO (conferir o livro) |
| Recursos extras sem fórmula de máximo (Boneco de Jashin, Kikaichuu, Pontos de Visão Mangekyo, Marca de Ferro, Peso do Ouro, Tubos de Ar — planilha, aba CONFIGURAÇÕES) | Fórmulas não constam na análise — o jogador preenche o Recurso Extra (único) manualmente; o hijutsu Ototon não está no catálogo da v0.4.0 (TODO — conferir o livro e o catálogo) |
| Poderes das Bijuus para não-Jinchuurikis (GAS p. 99–108) | **Resolvido na v2.0.0** — regra opcional com toggle (padrão desligado); 5 poderes (Aoi Katon, Sanbi Suiton, Yonbi Youton, Gobi Futton, Rokubi Suiton), Genialidade/Tensai com limite de Especiais, 12 efeitos exclusivos com botões no HUD e compêndio `packs/hijutsus.db` com 45 hijutsus |
| `url` / `manifest` / `download` | Apontam para o repositório real `darkmonsterpro0-droid/shinobi-no-sho` desde a v1.0.0. **Pendente:** a release `v1.0.0` no GitHub ainda não foi criada (não há ferramenta de release no conector) — e o `download` agora aponta para `releases/download/v2.2.0/shinobi-no-sho-v2.2.0.zip`, que só passa a existir quando a release v2.2.0 for criada manualmente (tag `v2.2.0` + ZIP do pacote). Até lá, instale pelo ZIP local ou pela `main` |
| Ícones próprios das condições | Placeholder `icons/svg/aura.svg` do core |
| Dif do alvo no `usar()` sem token mirado | Sem alvo, a rolagem mostra o resultado sem declarar sucesso — o mestre compara com a defesa (LB p. 249) |

## Verificação (2026-12-09, v2.0.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (448 chaves usadas, 0 faltando — inclui a parte Bijuu do HUD; 475
  chaves no lang).
- Compêndios intactos (`hijutsus.db` 45, `aptidoes-combate.db` 45,
  `armas-fogo.db` 6, `saika-ikki.db` 7, `ferramentas-utilitarias.db`
  10, `kuchiyose.db` 23, `kugutsu.db` 3, `aptidoes-kugutsu.db` 6).
- Teste com stubs do Foundry (`test-v200.mjs`): **93 testes, 0 falhas**
  — catálogo (45 hijutsus, 5 poderes, limite de Especiais Aoi 2 /
  demais 1, 5 aptidões do Genialidade); fórmulas (Nekozume 4→2,
  5→3, 6→4, 7→null; Ebulição dano 2×nível, Dif 8+2×nível, mín. 2/4;
  Força-Vapor 5→4/4, 7→5/5, 9→6/6, 10→8/7; Sangoshō Dif 9+2×nível
  e dureza 2×nível; Espelho d'Água mínimo 3; Youton alcance
  15+3×Esp e tamanho 2×Esp; Bolha Flutuante deslocamento 10+nível
  e dureza dobrada); validação (Esp 4, toggle, Jinchuuriki, limite
  de Especiais — só aviso); detecção por posse (Armadura a Vapor,
  Soprador de Bolhas); Capacidade +1 no dano Ninpou (exceto
  exclusivos); `usar()` com Yonbi Youton (+2: dano base 6, final
  12; com Capacidade, base 7, final 14); os 12 efeitos exclusivos
  com débito de chakra (Nekozume 4, Sangoshō 0, Espelho 3, Ebulição
  3/4, Manto 0, Vulcão 10, Aceleração 3, Força 6, Bolha de Tinta 2,
  Sopro Ácido 4, Bolha Sufocante 5, Bolha Flutuante 3); template
  (aviso `validacaoBijuu` na ficha, parte `bijuu` no HUD, 12 ações)
  e docs (README 2.0.0, TABELA-REGRAS, BJ1–BJ10).
- Regressão: `test-v190.mjs` 110 pass, 4 fail e `test-v180.mjs`
  54 pass, 3 fail e `test-v170.mjs` 155 pass, 2 fail — as únicas
  falhas são as asserções de versão (esperam 1.9.0 / 1.8.0 /
  1.7.0), de contagem de toggles (7 → 8) e de compêndio
  (hijutsus 40 → 45), por design, não regressões.
- **Não testado ao vivo no Foundry** (só no PC do Ricardo): abrir
  a ficha e o HUD sem erro de console, a parte Bijuu do HUD, o
  teste em 5 passos da v2.0.0, os compêndios e o
  `prepareDerivedData()` com dados reais.

## Verificação (2026-12-09, v1.9.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (440 chaves usadas, 0 faltando — inclui a aba Configurações; 467
  chaves no lang).
- Compêndios intactos (`hijutsus.db` 40, `aptidoes-combate.db` 45,
  `armas-fogo.db` 6, `saika-ikki.db` 7, `ferramentas-utilitarias.db`
  10, `kuchiyose.db` 23, `kugutsu.db` 3, `aptidoes-kugutsu.db` 6).
- Teste com stubs do Foundry (`test-v190.mjs`): **114 testes, 0 falhas**
  — catálogos (7 toggles, 11 ações sociais, 8 aptidões não restritas,
  22 restritas, 18 recursos extras); fórmulas (PP por NC 2/3/4, NC 4
  = 4/6/8, NC 20 = 40/60/80; evolução 4→5 +2/+3, 19→20 +6/+9;
  Yin/Yang 2 × mínimo com piso 2; crítico Corte 1/4 dano base,
  Esmagamento/Perfuração Sangrando 1 + Debilitado; Furtividade em
  Grupo 17,22,21 vs. Dif 20 = soma 0, sucesso; Recuperação Acelerada
  NC 4 Vig 1 Esp 2 = 8/8, 2/4, 12/9); ativações por posse (Acuidade,
  Kaguya, Jinchuuriki, Receptáculo por campo, Senjutsu/Suika/
  Kamijutsu/Jiongu/Sensor); `ShinobiData` real com stubs (Sasuke:
  Vit 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1; toggle pp3 → 6 PP e
  volta a 4; banidas → +4 PP; Yin/Yang → 2 pontos sociais e ações
  Acalmar 2, Convencer 2, Empatia 1; Senjutsu na ficha → máx. 1 sem
  marcar a caixa; Suika → PS 3; Kamijutsu → PK 6, com variante Arte
  → 3; Jiongu Nv 4 → 3 espaços; caixa manual continua; Sensor → 
  sensorAtivo; `pontosPorNC(4)` intacto após derivar — regressão
  J15); métodos do Actor (`bonusAptidoes` com banidas zerando
  Reflexos/Intuição/Especialista e Dano Extra automático com CC 18;
  `validarAptidoes` ignorando o req de Reflexos da Mobilidade com
  banidas; `ativacoesAutomaticas`; `recursosEspeciaisAtivos`;
  `temSensor`; `validarConfiguracoes`; `resumoCriacao` e
  `evolucaoPara` com pp3; `rollTesteSocial` Yin/Yang; 
  `aplicarRecuperacaoAcelerada` e `postarFurtividadeGrupo` com e sem
  o toggle); template (13ª aba, toggles, variáveis, botões de
  recuperação, sociais Yin/Yang, estado automático) e HUD (PS/PK
  pelo máx., cor do recurso extra).
- Regressão: `test-v180.mjs` 55 pass, 2 fail e `test-v170.mjs` 155
  pass, 2 fail — as únicas falhas são as asserções de versão
  (esperam 1.8.0 / 1.7.0), por design, não regressões.
- **Não testado ao vivo no Foundry** (só no PC do Ricardo): abrir
  a ficha e o HUD sem erro de console, a aba Configurações com os
  toggles, o teste em 5 passos da v1.9.0, os compêndios e o
  `prepareDerivedData()` com dados reais.

## Verificação (2026-12-09, v1.7.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (395 chaves usadas, 0 faltando — inclui a aba Kugutsu e a parte
  Kugutsu do HUD; 422 chaves no lang).
- Compendios novos `packs/kugutsu.db` com 3 linhas (os exemplos do
  livro, H2 p. 102) e `packs/aptidoes-kugutsu.db` com 6 linhas (as
  aptidões restritas), todas com `_id` único — OK. Os demais
  compêndios seguem intactos (`hijutsus.db` 40,
  `aptidoes-combate.db` 45, `armas-fogo.db` 6, `saika-ikki.db` 7,
  `ferramentas-utilitarias.db` 10, `kuchiyose.db` 23).
- Teste com stubs do Foundry (`test-v170.mjs`): **157 testes, 0 falhas**
  — catálogos (20 dispositivos, 6 aptidões restritas, 3 exemplos);
  fórmulas (absorção 5×Mec ±5, Akahigi 10×Mec, dano Mec/2 + arma,
  alcance de controle 10 + 2×Esp, ataque 5 + Esp, deslocamento
  10 + ½ Pres, máximos de controle/ação por Kurohigi, bônus de dano
  +1/+2/+3, tamanho máx. por nível, custo Akahigi 40); validação de
  dispositivos (slots, conversões 3 Padrão = 1 Pesado, slot maior
  vale menor, sem 2 Pesados iguais, Parede só em Grandes, Marionete
  Armada dispensa slots); `MarioneteData` real com stubs (Média Mec
  8: absorção 40, dureza 1, alcances 18/9, deslocamento 13, dano
  base 4, Vit/Chakra 0, perícias 0, pontos 0; Pequena 35, Grande 45,
  Akahigi 120, Armadura dureza 2 e controle 9, Armadura + Mec 14
  dureza 3, absorção 0 = inutilizável); `temKugutsu` (talento e
  hijutsu), `nivelKurohigi` (Nv 1–4 pelos pré-requisitos, Shirohigi,
  Akahigi), `resumoKugutsu`, `validarKugutsuFicha` (sem Kugutsu, Mec
  < 4, sem Engenheiro), `criarMarionete` (vínculo, valores
  fotografados, exemplo Ofensiva), `conectarMarionete` (debita 1 de
  chakra, nega a 4ª com Kurohigi 3, nega sem chakra e sem Kugutsu),
  `rollAtaqueMarionete` (Lança-Chamas dano base 11 × grau 2 = 22,
  consome 1 carga, nega desconectada/sem cargas/sem dispositivo,
  divisão por 2 com Kurohigi, Robusto 13, Maquinário +1 dano por 2
  de chakra, Kousen Dupla sem par negada e com par +1 precisão),
  `sofrerDanoMarionete` (absorção 30 → 5 → 0 inutilizável),
  `repararMarionete` (restaura 60, avisa sem kit),
  `criarConjuntoAkahigi` (40 de chakra, absorção 180),
  `ejetarReceptaculo` (1 chakra, 2×/cena, nega a 3ª e sem Completa;
  Vitalidade do Receptáculo 2 × Mec = 24), `validarMarioneteFicha`
  (sem vínculo, absorção acima do máx., Baú com Mec 8);
  regressão Sasuke (Vit 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1,
  deslocamento 12, iniciativa +5, pontos 12/8/4 com 0 restantes).
- Regressão v1.6.0 (`test-v160.mjs`): **112 pass, 2 fail** — só as
  asserções de versão do próprio script antigo (espera "1.6.0", agora
  é "1.7.0" por desenho). Regressão v1.5.0 (`test-v150.mjs`):
  67 pass, 3 fail (2 de versão + 1 da contagem de packs, que subiu
  para 10 com os 2 packs novos). Regressão v1.4.0 (`test-v140.mjs`):
  125 pass, 3 fail (mesmo motivo). Regressão v1.3.0
  (`test-v130.mjs`): 96 pass, 4 fail (2 de versão + 2 da Kousen, já
  documentadas na v1.4.0 como mudança por desenho). Regressão
  v1.2.0 (`test-v120.mjs`): 118 pass, 2 fail (só versão).
  Regressão v1.1.0 (`test-v110.mjs`): 111 pass, 1 fail (só versão).
  Regressão v0.4.0 (`test-v040.mjs`): 56 pass, 1 fail (só versão).

Verificado na v1.6.0 (sem Foundry, mantido como referência):

## Verificação (2026-12-09, v1.6.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (320 chaves usadas, 0 faltando — inclui a aba Kuchiyose e a parte
  Kuchiyose do HUD).
- Compendio novo `packs/kuchiyose.db` com 23 linhas (uma por espécie),
  todas do tipo `invocacao`, `_id` único — OK. Os demais compêndios
  seguem intactos (`hijutsus.db` 40, `aptidoes-combate.db` 45,
  `armas-fogo.db` 6, `saika-ikki.db` 7, `ferramentas-utilitarias.db` 10).
- Teste com stubs do Foundry (`test-v160.mjs`): **114 testes, 0 falhas**
  — catálogo (23 espécies, ids únicos, todas com fonte, perícias e
  atributos válidos, Judô só na invocação); fórmulas (NC máx. 10/8/10
  numerosa/9 dokis, custo 2× nível, usos 1/2, PP 1 a cada 2 NC, Vit
  metade 15/21, desenho Vit 1, dano For−3 mín. 3, capanga −3/−1,
  tamanho Miúdo/Pequeno/Enorme/Salamandra/Cão); `InvocacaoData`
  real com stubs (sapo NC 4: Vit 15, Chakra 22, PP 2, perícias da
  espécie = atributo, Judô = Agi 3, dano 3; desenho Vit 1/Chakra 0;
  Perito +2 na perícia da espécie; tabela NIVEL_CAMPANHA intacta
  após derivar a invocação); `rollInvocar` (debita o chakra, marca o
  uso, posta no chat com Comandar Parceiro, nega 2º uso e sem
  chakra); `criarInvocacao` (ator tipo invocacao, NC do poder,
  vínculo, capanga com clã); `invocacoes()`; dano e precisão da
  invocação (capanga −3, doki −1); Baixo Intelecto (falha automática);
  `validarKuchiyoseFicha` (sem espécie, NC acima do máx., 2 poderes);
  regressão Sasuke (Vit 33, Chakra 16, CC 3, CD 8, ESQ 7, LM 1,
  deslocamento 12, iniciativa +5, pontos 12/8/4 com 0 restantes).
- Regressão v1.5.0 (`test-v150.mjs`): **67 pass, 3 fail** — só as
  asserções de versão do próprio script antigo (espera "1.5.0", agora
  é "1.6.0" por desenho) e a de "sem pack novo" (a v1.6.0 ADICIONA o
  pack `kuchiyose`, 8 packs no total). Regressão v1.4.0
  (`test-v140.mjs`): 125 pass, 3 fail (mesmo motivo). Regressão
  v1.3.0 (`test-v130.mjs`): 96 pass, 4 fail (2 de versão + 2 da
  Kousen, já documentadas na v1.4.0 como mudança por desenho).
  Regressão v1.2.0 (`test-v120.mjs`): 117 pass, 2 fail (só versão).
  Regressão v1.1.0 (`test-v110.mjs`): 110 pass, 1 fail (só versão).
  Regressão v0.4.0 (`test-v040.mjs`): 55 pass, 1 fail (só versão).

Verificado na v1.5.0 (sem Foundry, mantido como referência):

## Verificação (2026-12-09, v1.5.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (290 chaves usadas, 0 faltando — inclui a aba Criação & Evolução).
- Sem compêndio novo nesta versão (Shinobi não tem compêndio):
  `packs/hijutsus.db` com 40 linhas, `packs/aptidoes-combate.db`
  com 45 linhas, `packs/armas-fogo.db` com 6 linhas,
  `packs/saika-ikki.db` com 7 linhas e
  `packs/ferramentas-utilitarias.db` com 10 linhas — OK.
- Teste com stubs do Foundry (`test-v150.mjs`): **70 testes, 0 falhas**
  — funções puras (`PASSOS_CRIACAO` 11 passos; Ryos iniciais 100 /
  1.000 / 5.000 / 13.000 / 36.000 / 88.000; sociais 2/2/4/6/10 nos NC
  4/6/7/9/13; bases soma 12, base fora de [1, 5], soma 11; atributo
  mínimo com lista dos abaixo e nota "mais baixos primeiro"; evolução
  4→5 +6/+4/+2, 19→20 +6/+4/+6, 4→8 +24/+16/+8/+2, 20→21 +6/+4/+2);
  `prepareDerivedData()` real com stubs (Sasuke: Vit máx 33, Chakra
  máx 16, pontos 12/8/4 com 0 restantes, Ryos iniciais 100,
  deslocamento 12, iniciativa +5; Estudante da Academia: poderes
  totais 0, demais pontos 12/8); `poderesGastosPP()` (jutsus 4,
  4ª aptidão = 2 PP); `resumoCriacao()` (NC 4, patente Genin, Ryos
  100, soma 12, limite 2); `validarCriacao()` no Sasuke completo
  (ok, 0 avisos, checklist com 13 itens — o item das treinadas [x]
  é só informação e não entra nos avisos); mutações (For 5 → excesso,
  perícia 3 pontos > limite 2, Venefício sem/com Químico, bases
  5/5/5/5, NC 7 com For 0 < mínimo 2, Carisma 3 > limite 2, jutsu
  Nv 3 > limite 2); `evoluirNC(5)` (retorna os ganhos e sobe o NC;
  de novo = null; descer = null); regressão Sasuke (Vit 33, Chakra
  16, CD 8, ESQ 7, Dif de Esquiva 16).
- Regressão v1.4.0 (`test-v140.mjs`): **126 pass, 2 fail** — só as
  asserções de versão do próprio script antigo (espera "1.4.0", agora
  é "1.5.0" por desenho). Regressão v1.3.0 (`test-v130.mjs`): 96 pass,
  4 fail (2 de versão + 2 da Kousen, já documentadas na v1.4.0 como
  mudança por desenho). Regressão v1.2.0 (`test-v120.mjs`): 116 pass,
  2 fail (só versão). Regressão v1.1.0 (`test-v110.mjs`): 109 pass,
  1 fail (só versão). Regressão v0.4.0 (`test-v040.mjs`): 54 pass,
  1 fail (só versão).

Verificado na v1.4.0 (sem Foundry, mantido como referência):

## Verificação (2026-12-09, v1.4.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (270 chaves usadas, 0 faltando — inclui `templates/hud/manobras.hbs`).
- Sem compêndio novo nesta versão (manobras são ações, não itens):
  `packs/hijutsus.db` com 40 linhas, `packs/aptidoes-combate.db`
  com 45 linhas, `packs/armas-fogo.db` com 6 linhas,
  `packs/saika-ikki.db` com 7 linhas e
  `packs/ferramentas-utilitarias.db` com 10 linhas — OK.
- Teste com stubs do Foundry (`test-v140.mjs`): **128 testes, 0 falhas**
  — catálogo (8 manobras com fonte e efeito; Dif 18 do Avaliar;
  ações base); funções puras (Avaliar/Auxiliar Padrão → Movimento
  com a aptidão; Prestar Ajuda Dif −2/−5, bônus +1/+2, crítico e erro
  crítico; Desarmar 3/3/4/5 m p/ diferença 0/2/4/8; dano da manobra
  0 sem nada, base × grau 1 com Disparos Sujos, base × (grau − 1)
  no Nível 2; Criar Arma: Nv 1 não cria, Lâmina Reta/Kage Fushä
  excluídas, pesada e tamanho acima de Médio só Nv 6, arma de fogo
  só Nv 6 + Usar Pólvora, Fuuma Shuriken só com Fuuma Criadas);
  TODOs de Avaliador do Perigo, Auxiliador Especialista, Fuuma
  Shuriken Criadas/Kousen e Disparos Sujos resolvidos; `rollAvaliar`
  (Per 0 → 2d8 + 0, fracasso; Per 8 + Avaliador → 2d8 + 10, Movimento,
  sucesso; como padrão → imediato); `rollConcentracaoAvaliar`
  (2d8 + 8); `rollAuxiliarAliado` (LM 2d8 + 1, Esquiva 2d8 + 7,
  Movimento com Auxiliador); `rollPrestarAjuda` (Dif 18 → bônus +1,
  Dif 15 com Auxiliador → bônus +2, sem Dif = null + aviso, fracasso
  = bônus 0); `rollDesarmeDistancia` (2d8 + 8, distância 3 m, dano 0
  sem Disparos Sujos, 4 com, 7 com Mosquete, Nível 2 com CD 17/Int 7);
  `rollFlechadaJoelho` (Caído, dano 0/4); `rollAmarrar` (sem Kousen =
  null + aviso; alvo indefeso → Impedido, Dif 17; Fuuma só com a
  aptidão + item); `rollPuxarProjetil` (2d8 + 6, danoFinal 8);
  `rollUsarFerramenta` com Kousen agora chama Amarrar;
  `rollCriarArma` (Kunai Criada, chakra 16 → 15; Nv 1 = null; Lâmina
  Reta = null; pesada Nv 2 = null, Nv 6 = ok; arma de fogo sem Usar
  Pólvora = null, Nv 6 + Usar Pólvora = ok; Fuuma sem/com a aptidão;
  com kousens = custo 2; sem chakra = null); regressão Sasuke
  (LB p. 21–24) — Vit 33, Chakra 16, CD 8, ESQ 7, Dif de Esquiva 16,
  iniciativa 1d8 + Agi + Prontidão.
- Regressão v1.3.0 (`test-v130.mjs`): **96 pass, 4 fail** — 2 falhas
  são as asserções de versão do próprio script antigo (espera
  "1.3.0", agora é "1.4.0" por desenho) e 2 são as mudanças de
  comportamento desta versão por desenho (Kousen: o `todo` agora é
  só dos compartimentos, e `rollUsarFerramenta` chama Amarrar em vez
  de retornar null). Todo o resto da v1.3.0 passa. Regressão v1.2.0
  (`test-v120.mjs`): 116 pass, 2 fail (só versão/download do script
  antigo). Regressão v1.1.0 (`test-v110.mjs`): 109 pass, 1 fail (só
  versão). Regressão v0.4.0 (`test-v040.mjs`): 54 pass, 1 fail (só
  versão).

Verificado na v1.3.0 (sem Foundry, mantido como referência):

## Verificação (2026-12-09, v1.3.0)

Verificado sem Foundry:
- `node --check` em todos os `.mjs` — OK (8 arquivos).
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- `node ~/workspace/shinobi-no-sho/gerar-ferramentas.mjs` — OK: 10
  entradas em `packs/ferramentas-utilitarias.db`.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (233 chaves usadas, 0 faltando).
- `packs/ferramentas-utilitarias.db`: 10 linhas JSON válidas, uma por
  ferramenta, `_id` únicos, todas com `ferramentaId` do catálogo e
  fonte — OK. Quantidade = itens por compartimento (Boleadeira 6,
  Rede 2, Estrepes 2, Kousen 1) — OK.
  `packs/hijutsus.db` mantido com 40 linhas,
  `packs/aptidoes-combate.db` com 45 linhas,
  `packs/armas-fogo.db` com 6 linhas e `packs/saika-ikki.db` com
  7 linhas — OK.
- Teste com stubs do Foundry (`test-v130.mjs`): **100 testes, 0 falhas**
  — catálogo (10 ferramentas; preços, alcances, itens por
  compartimento, Estrepes dano 1 Perfuração, Tarja dano 4); funções
  puras (alcance 5 + Des com Arremessador — Boleadeira Des 4 = 9 m,
  Des 7 = 12 m; Tampões e Tarja sem bônus; ação Padrão → Movimento
  com Utilitarista; mínimo de projéteis 3 → 1 com Arremessador
  Eficiente; Tarja: dano 4/4/5/6 p/ 1/4/5/6 tags, diâmetro 5/9 m p/
  1/5 tags, Dif de fuga 9/13 p/ 1/5 tags com Int 2); TODOs de
  Arremessador de Utilitários e Utilitarista Rápido resolvidos;
  `rollUsarFerramenta` (Boleadeira 2d8 + 8, acerto vs Dif 16, Caído,
  consome 1; Rede 2d8 + 6, Impedido; erro também consome; Bomba de
  Marcação com teto de 2 por uso e Dif 11; Bomba Som de Trovão Vigor
  Dif 18; Estrepes Lento + 1 de dano/m; Tarja 5 tags = dano 5,
  diâmetro 9 m, Dif 13; Tarja 1 tag = dano 4, diâmetro 5 m, Dif 9;
  sem estoque = null + aviso; Kousen = null + aviso de Manobras;
  Tampões com Saque Rápido = ação livre, sem consumir; Utilitarista
  como movimento = Movimento + Dragão de Fogo bloqueado; sem a
  aptidão = aviso + Padrão); validação como aviso (Boleadeira Des
  4 < 10; Des 10 ok); `ShinobiItem.usar()` com `ferramentaId`;
  regressão Sasuke (LB p. 21–24) — Vit 33, Chakra 16, CD 8, ESQ 7,
  Dif de Esquiva 16, iniciativa 1d8 + Agi + Prontidão.
- Regressão v1.2.0 (`test-v120.mjs`): **115 pass, 2 fail** — as duas
  falhas são as asserções de versão do próprio script antigo (espera
  "1.2.0", agora é "1.3.0" por desenho). Todo o resto da v1.2.0 passa.

Verificado na v1.2.0 (sem Foundry, mantido como referência):
- `node --check` em todos os `.mjs` — OK.
- `lang/pt-BR.json` e `system.json` válidos (JSON.parse) — OK.
- Import de `module/config.mjs` em Node — OK: 7 atributos, 18 perícias,
  28 condições, 7 jutsus básicos, **40 hijutsus, 19 clãs**;
  `pontosPorNC(4)` = 12/8/4/0; `limitePoderPericia(4)` = 2;
  `duracaoSeguraJinchuuriki(3)` = 4; `espacosCoracaoJiongu(6)` = 4;
  `espacosCoracaoJiongu(8)` = 5; `chakraSenjutsuMax(10, 6)` = 5;
  **45 aptidões de combate** (32 LB + 13 GAS, 19 gratuitas, 10 revisões);
  `deslocamentoVelocista(3)` = 13; `punhoDeFerroDanoArma(12)` = 4;
  `danoExtraBonus(20)` = 2; `ataquesOportunos(5, true)` = 3;
  `atiradorBonus("arcos")` = 2; `criticoAprimoradoMargem(14)` = 13.
- Todas as chaves `localize` usadas nos templates existem no lang — OK
  (187 chaves usadas, 0 faltando).
- `packs/aptidoes-combate.db`: 45 linhas JSON válidas, uma por aptidão,
  `_id` únicos, todas com `aptidaoId` do catálogo e fonte — OK.
  `packs/hijutsus.db` mantido com 40 linhas — OK.
- Teste com stubs do Foundry (`test-v110.mjs`): **107 testes, 0 falhas**
  — fórmulas de `prepareDerivedData()` e de `documents.mjs` conferidas
  com o exemplo do Sasuke (LB p. 21–24) — Vit 33, Chakra 16, CD 8,
  ESQ 7, iniciativa +5, deslocamento 12; e os bônus de aptidão
  (Acuidade CC 7, Reflexos ESQ 8, Intuição LM 2, Diligente +3 na
  iniciativa, Especialista +1 na categoria, Maestria +1 no poder,
  Velocista 13 m, custo 8 aptidões = 10 PP), `validarAptidoes()`
  (aviso sem bloqueio — Atirador Des 12; aviso manual — Usar Arma) e
  `rollEsquivaDeRisco()` (2d8 + 12, dados 10, grau 2).

## O que NÃO foi testado

- **Nada foi testado ao vivo no Foundry.** O teste ao vivo é no PC do
  Ricardo (licença própria, Windows) — ver "Teste em 5 passos" acima.
  Templates `.hbs`, CSS e o comportamento das sheets/HUD só podem ser
  validados dentro do Foundry — incluindo `prepareDerivedData()` com
  dados reais, `getRollData()` na fórmula de iniciativa, `statuses`
  dos ActiveEffects de condição e o `checked`/`selectOptions` dos templates.

## Changelog

- **v1.5.0 (2026-12-09)** — Incremento Shinobi (o ator shinobi):
  criação guiada pelos 11 passos (LB p. 18–25), validação de pontos
  e limites como aviso (LB p. 18, 27, 29, 35), Ryos iniciais por
  patente (LB p. 126), Estudante da Academia sem pontos de poder
  (LB p. 28), evolução por NC com prévia dos ganhos e botão "Subir
  NC" (LB p. 31–32), EXP opcional 0–100 (LB p. 32) e nova aba
  Criação & Evolução na ficha.
  **Verificação:** 70 testes, 0 falhas (`test-v150.mjs`); regressão
  v1.4.0: 126 pass, 2 fail (só as asserções de versão do script
  antigo, por desenho).
- **v1.4.0 (2026-12-09)** — Incremento Manobras Avaliar/Auxiliar +
  Criar Arma/Kousen (Avaliar Dif 18, Auxiliar Aliado LM/Esquiva,
  Prestar Ajuda LB p. 37, Desarme à Distância e Flechada no Joelho
  GAS p. 32–33, Criar Arma LB p. 95–96, Amarrar e Puxar Projétil
  LB p. 132); parte `manobras` no HUD; TODOs de Avaliador do Perigo,
  Auxiliador Especialista, Fuuma Shuriken Criadas/Kousen, Disparos
  Sujos e da Kousen resolvidos.
  **Verificação:** 128 testes, 0 falhas (`test-v140.mjs`); regressão
  v1.3.0: 96 pass, 4 fail (2 de versão do script antigo + 2 de
  mudança de comportamento desta versão, por desenho).
- **v1.3.0 (2026-12-09)** — Incremento Ferramentas Shinobi Utilitárias
  (9 ferramentas da lista GAS p. 59 + Tampões de Ouvido da tabela GAS
  p. 70; Bomba de Fumaça e Tarja Explosiva: LB p. 130, 134–135); Item
  `equipamento` com `ferramentaId`/`todo`; compêndio
  `packs/ferramentas-utilitarias.db`; uso em combate no HUD,
  Arremessador de Utilitários, Arremessador Eficiente e Utilitarista
  Rápido (com bloqueio do Dragão de Fogo, LB p. 102); TODOs de
  Arremessador de Utilitários e Utilitarista Rápido resolvidos.
  **Verificação:** 100 testes, 0 falhas (`test-v130.mjs`); regressão
  v1.2.0: 115 pass, 2 fail (só as asserções de versão do script
  antigo, por desenho).
- **v1.2.0 (2026-12-09)** — Incremento Armas de Fogo (5 armas de fogo
  + munição, GAS p. 56–58, preços p. 72; 7 aptidões restritas Saika
  Ikki, GAS p. 13–15); Item `equipamento` com `armaFogoId`/
  `danificada`/`carregada`/`modificada`; compêndios
  `packs/armas-fogo.db` e `packs/saika-ikki.db`; disparo, recarga,
  Recarga Rápida de Pólvora (com Simular 1 Dado só com Recarga
  Precisa), Falha de Pólvora, reparo e Bloqueio Gun Fu; TODO de Usar
  Pólvora resolvido. **Verificação:** 116 testes, 0 falhas
  (`test-v120.mjs`); regressão v1.1.0 com 107 pass e só a asserção de
  versão do script antigo como falha esperada.
- **v1.1.0 (2026-12-09)** — Incremento Aptidões de Combate (todas as
  aptidões de combate: 32 do Livro Básico + 13 novas do Guia Avançado,
  com as 10 revisões marcadas com `*`); Item `talento` com campos do
  catálogo; compêndio `packs/aptidoes-combate.db`; bônus passivos nas
  rolagens; pré-requisitos como aviso; custo (3 gratuitas; demais,
  2 PP); Velocista resolvido (deslocamento 10 + Agi).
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
│       ├── aptidoes.hbs
│       ├── armas-fogo.hbs
│       ├── samurai.hbs
│       └── condicoes.hbs
├── styles/
│   └── sistema.css
├── assets/
│   └── retrato-padrao.svg
├── lang/
│   ├── pt-BR.json
│   └── en.json
└── packs/
    ├── README.md
    ├── hijutsus-livro-basico.db
    ├── hijutsus-guia-avancado.db
    ├── hijutsus-hijutsus-4-1b.db
    ├── hijutsus-hijutsus-vol-2.db
    ├── aptidoes-combate.db
    ├── armas-fogo.db
    ├── equipamentos.db
    └── saika-ikki.db
```

## v3.77.76 — Etapa 1 HUD: organização da aba Personagem (local, não publicado)

- Medido com CSS real (Chrome headless, dados do print NC 20,
  VIT 30/170, Chakra 10/70): alturas desencontradas
  40/42/32/34/40, ABS órfão em linha inteira, personagem
  carregado rolando (384/328), Deslocamento largo vazio.
- Recursos em grade auto-fit: VIT/Chakra/ABS lado a lado,
  conteúdo centrado, números tabulares; extras junto dos
  recursos, antes das condições.
- Alturas iguais: topo 36, recurso 38, atributos/sociais/
  deslocamento/condições 32, extras 36; carta base 256→238,
  carregado sem rolagem. Hover de chip/descansar dourado,
  sem borda branca. Valores nas regras base (onda96 18/18).
- Teste test-v37776-personagem.mjs 1/8 → 8/8; compêndio
  1.8.10 inalterado. Pacote `release-v37776/`.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.77 — Etapa 2 HUD: organização da aba Padrão (local, não publicado)

- Medido com CSS real (Chrome headless, print Arco Curto/
  Desarmado): faixa ATAQUES redundante com a subaba, botões de
  ataque 52px, aviso de camuflagem empilhado, carregado
  rolando 512/328, Manobras com títulos empilhados.
- Só carta Padrão (`data-carta="padrao"`): sem faixa de título,
  ataque 40px nome/custo alinhados, aviso em linha, chips lado
  a lado, Manobras em grade igual (4, estreito 2), vazio em
  caixa tracejada centrada, hover dourado sem borda branca.
- Carta base 177→133px; carregado sem rolagem (327/327);
  Personagem aprovada intacta. Teste
  test-v37777-padrao.mjs 0/8 → 8/8; compêndio 1.8.10
  inalterado. Pacote `release-v37777/`.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.78 — Etapa 2 HUD: Padrão estável entre subabas (local, não publicado)

- Ricardo aprovou a organização, mas os cliques não podem
  mudar de lugar ao trocar Ataque/Manobras/Poder: a carta
  crescia para cima com o conteúdo e a subaba pulava de Y
  (medido 225/107/55 em janela 880×438; barra inferior já
  estável).
- Carta Padrão com altura fixa de 238px (igual à Personagem
  aprovada), excedente rolando dentro do corpo e sem animação
  de entrada deslocando os alvos. Só carta Padrão.
- Teste test-v37778-padrao-estavel.mjs 0/6 → 6/6; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.79 — Nível usado compacto no HUD (local, não publicado)

- Ricardo: o nível usado ocupava muito espaço (linha própria,
  rótulo inteiro + caixa 52px). Vira chip "Nv [máx]" de 84px
  na linha das subabas, caixa 40×32, sem linha própria.
- Vaga reservada nas três subabas (oculto mantém o espaço,
  fora do Tab): Ataque/Manobras/Poder não mudam de lugar.
  Parcial/Completa: Ações + chip na mesma linha.
- Comportamento intacto: vazio = máximo comprado de cada
  poder, lembrado por ator, clique direto usa, Shift+clique
  abre opções; nome acessível inteiro no campo.
- Teste test-v37779-nivel-usado.mjs 1/11 → 11/11; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.


## v3.77.80 — Efeitos de poder em grade no HUD (local, não publicado)

- Ricardo (print Canhão): colocar para a esquerda e diminuir
  para os efeitos ficarem um ao lado do outro, em vez de um
  abaixo do outro. Lista de efeitos vira grade de 2 colunas;
  nome e custo alinhados à esquerda, botão compacto no card.
- Nível usado compacto e estabilidade dos cliques intactos;
  janela estreita volta a 1 coluna sem cortar nome.
- Teste test-v37780-efeitos-grade.mjs 2/10 → 10/10; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.81 — HUD sem contagem e efeitos da mesma cor (local, não publicado)

- Ricardo (prints): retirar a contagem de ações do HUD
  ("KATON (4 AÇÕES)" e "EFEITOS (4)") e padronizar a cor
  dos cards de efeito, que alternava claro/escuro.
- Causa da cor: alternância par/ímpar das listas pintava os
  cards pares mais escuros; grade de efeitos agora tem cor
  única, hover igual em todos.
- Teste test-v37781-efeitos-cor.mjs 0/4 → 4/4; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.82 — Etapa 3 HUD: aba Movimento (local, não publicado)

- Mesmo padrão aprovado na Padrão, escopado na carta
  Movimento: sem faixa redundante, conteúdo para cima,
  ataque/manobras 40px alinhados, manobras especiais em
  grade de 4 (2 no estreito), vazio em caixa centrada,
  hover dourado sem borda branca.
- Altura fixa 238px: cliques não mudam de lugar ao trocar
  Ataque/Manobras/Poder; excedente rola dentro da carta.
  Nível usado compacto, efeitos em grade de cor única e
  sem contagem intactos. Personagem/Padrão intactas.
- Teste test-v37782-movimento.mjs 0/8 → 8/8; onda96 18/18;
  caça-erros 447/447; compêndio 1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.83 — correção prévia Movimento (local, não publicado)

- Prévia corrigida: barra com "Movimento −", chip "Nv máx"
  visível na subaba Poder e 4 efeitos sem corte nem rolagem
  desnecessária em 880 carregado.
- Causa: bloco Movimento reimpôs summary de origem de 40px
  depois da compactação de 32px; carta fixa rolava (244/220
  medido). Summary/caixa/linhas compactados, só Movimento.
- Teste test-v37783-movimento-previa.mjs 2/8 → 8/8;
  compêndio 1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.84 — subaba Manobras da Movimento (local, não publicado)

- Aptidões de custo Movimento em grade igual de 4 (antes
  botões inline desiguais de 32px), Cambalhota em largura
  inteira com selo junto do nome, sentidos em grade de 2,
  ferramenta nome|botão, título redundante do Fintar e chips
  passivos duplicados fora da vista de ação. Escopado só na
  carta Movimento; Personagem/Padrão aprovadas intactas,
  altura fixa e cliques estáveis intactos.
- Medido em 880 (CSS real): carta 700×238, subabas e barra
  nas mesmas posições em base/carregado/vazio; carregado
  pesado rola dentro da carta (288/220), sem empurrar clique.
- Teste test-v37784-manobras-movimento.mjs 0/8 → 9/9;
  vizinhos v3.77.74–83 verdes, onda96 18/18, caça-erros
  447/447; compêndio 1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.85 — etapa aba Parcial do HUD (local, não publicado)

- Organização da Parcial no padrão aprovado
  Personagem/Padrão/Movimento, escopada só na carta:
  sem títulos gigantes de seção, manobras/aptidões em grade
  igual de 4 com botões de 40px, chips passivos fora,
  Impedir Selos/Seguir Passo lado a lado, ferramenta
  nome|custo|botão, vazio em caixa tracejada, hover dourado
  sem borda branca. Nível usado compacto "Nv máx", efeitos
  em grade de 2, cor única e sem contagem intactos.
- Medido em 880 (CSS real): antes carta 700×346
  base/carregado × 700×124 vazio, carregado rolando 843/328;
  depois carta 700×238 estável nos três estados, subabas
  648×38 e barra inferior nas mesmas posições, base/vazio
  sem rolagem (220/220), carregado pesado rola dentro
  (499/220) sem empurrar clique.
- Teste test-v37785-parcial.mjs 0/12 → 12/12; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.86 — Parcial dividida em subabas (local, não publicado)

- Parcial dividida em Ações | Aptidões | Poder (Ricardo
  2026-12-21): Ações = manobras, Impedir Selos/Seguir Passo,
  ferramentas, kugutsu, samurai e armas de fogo; Aptidões =
  aptidões e sentidos; Poder = jutsus/efeitos, bijuu,
  jinchuuriki e kuchiyose. Nível usado "Nv máx" só em Poder
  (vaga reservada, cliques não mudam), efeitos em grade de 2
  à esquerda, cor única e sem contagem de ações intactos.
- Teste test-v37786-parcial-subabas.mjs 1/8 → 8/8; vizinhos
  v3.77.74–85 verdes; compêndio 1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.87 — Parcial: textos centrados (local, não publicado)

- Textos de Ações e Aptidões centrados (Ricardo 2026-12-21):
  rótulo da subaba no centro sem depender do ancestral
  .window-content (antes -7,66px sem ele, reserva do ✓ em
  fluxo) e botões do painel da Parcial centrados. Nome/custo
  dos efeitos de Poder seguem à esquerda, como aprovado.
- Teste test-v37787-parcial-centro.mjs 1/4 → 4/4; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.91 — Modos compactado (local, não publicado)

- Correção da prévia de Modos: linhas cortadas embaixo em
  Manobra/Poder/Aptidão no 880 carregado (scroll 234/356/221
  > 220). Compactado: subabas 34px, linhas de modo 48→38px
  (botão/select 32px exatos), básicas 50→37px, estado
  Senjutsu em meia largura e label/select sem estourar a
  linha. Agora as três vistas cabem sem rolagem
  (conteúdo até 174/216/175 de 220px; Poder com 4px de
  folga), cliques estáveis.
- Teste test-v37791-modos-compacto.mjs 0/8 → 8/8; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry.

## v3.77.90 — Etapa Modos HUD (local, não publicado)

- Modos no padrão aprovado (Ricardo 2026-12-21): subabas
  Manobra | Poder | Aptidão com textos centrados, modos em
  grade de 2 à esquerda com cor única, sem contagem, sem
  título redundante e altura fixa de 238px — cliques não
  mudam de lugar entre as vistas. Linhas desiguais espremidas
  na grade do painel corrigidas.
- Teste test-v37790-modos.mjs 2/9 → 9/9; compêndio 1.8.10
  inalterado.
  TODO: teste ao vivo no Foundry.

## v3.77.89 — Etapa Equipamentos HUD (local, não publicado)

- Equipamentos no padrão aprovado (Ricardo 2026-12-21):
  subabas Armas | Utilitários | Consumíveis com textos
  centrados, itens à esquerda em grade de 2, cor única, sem
  contagem, sem título redundante e altura fixa de 238px —
  cliques não mudam de lugar. Item espremido em 160px
  corrigido (grupo em grade espremia a lista interna).
- Teste test-v37789-equipamentos.mjs 2/9 → 9/9; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry; próxima etapa Modos.

## v3.77.88 — Etapa Completa HUD (local, não publicado)

- Completa dividida em Ações | Aptidões | Poder, mesmo padrão
  aprovado na Parcial (Ricardo 2026-12-21), compartilhando o
  caminho de vista/CSS da Parcial: textos de ação centrados,
  efeitos à esquerda em grade de 2, cor única, sem contagem
  de ações, nível usado "Nv máx" só em Poder (vaga reservada)
  e altura fixa de 238px — cliques não mudam de lugar.
- Teste test-v37788-completa.mjs 0/9 → 9/9; compêndio 1.8.10
  inalterado.
  TODO: teste ao vivo no Foundry; próximas etapas do HUD.

## v3.77.92 — Principal padronizada (local, não publicado)

- Print do Ricardo (2026-12-21): ícones/números grandes e fora
  de padrão na Principal. Medido antes com CSS real (mock
  1365): selo do total 26x15 fonte 15.2px cortando o dígito,
  input de atributo 40x25/15.2, mini 34x24/12.48, social
  40x24/13.6, valor social 36x19/15.2, precisão sem caixa
  17x23 e título de 23px com ornamento 96x38 cortado.
- Um padrão só, escopado na Principal (HUD aprovado intacto):
  número 36x24 fonte 13 em atributo/precisão/máximo, total de
  habilidade/perícia, Pts/Base/Outros e sociais; nome 24px
  fonte 12.5; linha 30px; título 28px com ornamento 72x24.
- Teste test-v37792-principal-padrao.mjs 1/9 → 9/9; compêndio
  1.8.10 inalterado.
  TODO: teste ao vivo no Foundry pelo link do Ricardo.
- Achados ao vivo incorporados: PTS/BASE/OTHERS centrados na
  altura do número, Accuracy/Maximum mesmo peso/cor, ícones de
  aba 26px, Portrait sem quebrar (coluna 104px), selo do
  retrato 20px, carimbo NC 48px e Dureza no fluxo dos chips
  sem sobrepor. HUD ao vivo parecia versão/idioma antigo
  (Standard/Movement, Padrão vazio + ataques): registrado,
  HUD aprovado não foi mexido sem bug reproduzível no código
  atual.

## v3.77.93 — chips de combate, novo design (local, não publicado)

- Referência de Ricardo: placas chanfradas de pergaminho com
  borda escura, cantos vermelhos, pincelada escura, símbolo
  espiral e números claros em CC/CD/ESQ/LM/Iniciativa/
  Deslocamento; Dureza com campo manual claro à direita.
- Linha própria responsiva: quebra em janela estreita sem
  cortar nome nem número. HUD intacto.

## v3.77.94 — campo manual da Dureza (local, não publicado)

- Campo manual menor (34×26, fonte 15), sem setinhas e com
  número centrado no chip de combate. HUD intacto.

## v3.77.95 — idioma e aviso de vazio (local, não publicado)

- Custo de ação exibido em inglês (Standard/Movement/Partial/Full/Free/Reaction) agora classifica na carta certa: com o Foundry em inglês, a carta Movimento esvaziava e tudo caía na Padrão (teste ao vivo v3.77.94).
- Aviso de vista vazia enxerga botão visível em qualquer parte da carta e não duplica: sem aviso de vazio junto de ataques listados.
- Cartas Personagem/Parcial/Completa, subabas, nível usado e aviso de vazio localizados; rótulos hardcoded visíveis do HUD/ficha (Sentidos, Divisão Animal, Valor/Base/Pts, Comprar etc.) passaram por chaves pt-BR/en com paridade. Idioma segue o do Foundry, sem forçar.

## v3.77.96 — carta Personagem, novo design (local, não publicado)

- Referência de Ricardo: placas chanfradas de pergaminho, nome
  em pincelada escura, VIT/Chakra longos, atributos com ícone,
  sociais longas com folha/chama e Deslocamento no rodapé.
- Única mudança pedida: foto do personagem menor (34px, 30px
  no carregado) e no fluxo, sem sobrepor nenhuma informação
  (antes 52px absoluta sobre o topo).
- Sem nuvens (decisão anterior). Extras, condições, descansar
  e painel de defesas/perícias intactos; altura fixa 238px,
  carregado compacta e cabe sem rolar em 880.

## v3.77.97 — Personagem Atlas de missão detalhado (local, não publicado)

- Ideia 5 escolhida por Ricardo, detalhada: dossiê editorial
  com papel quadriculado, sombra dura vermelha, índices
  01–07 nos atributos, carimbo NC, réguas de registro e
  tipografia forte. Só design; funcionamento intacto.
- Foto menor no fluxo sem sobrepor; sem nuvens; altura
  238px e cliques estáveis; extras/condições intactos.
- Skills de design externas analisadas e não instaladas:
  duplicam impeccable/frontend_design_a11y/
  make_interfaces_feel_better ou exigem serviço/pacote
  enorme (UX Pilot, GOATED 474 receitas).

## v3.77.98 — Personagem Atlas, espaçamentos (local, não publicado)

- Revisão dos espaçamentos entre blocos pedida por Ricardo:
  token único `--atlas-espaco:6px` entre topo, recursos,
  extras, atributos, sociais, Deslocamento e condições, e
  também dentro das grades (recursos/atributos/sociais/
  extras/condições). Antes: 5/6/7px misturados, carregado
  apertando para 3/2px e margem automática variável antes
  do Deslocamento.
- Base e carregado fecham os 238px com o mesmo gap de 6px,
  sem respiro morto nem rolagem em 880; só as alturas dos
  blocos compactam no carregado. Só design; funcionamento,
  foto menor no fluxo e cliques estáveis intactos.

## v3.77.99 — Personagem Atlas, botões dos extras (local, não publicado)

- Botões −/+ dos recursos extras menores: 26×24px (antes
  herdavam 32×32px genéricos e estouravam o chip carregado
  de 24px), alvo >=24px, símbolo centrado, gap de 6px e
  espaçamentos entre blocos intactos. Só design.

## v3.77.100 — Personagem Atlas, centro vertical dos −/+ (local, não publicado)

- Símbolos −/+ dos recursos extras centrados na vertical:
  a tinta do glifo ficava ~1px baixa (mais espaço em cima,
  Ricardo); `padding-bottom:2px` sobe o conteúdo 1px e o
  respiro de cima iguala o de baixo (medido em zoom).
  Botões 26×24px, gap de 6px e funcionamento intactos.
