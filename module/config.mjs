/**
 * config.mjs — Shinobi no Sho (Foundry VTT v14)
 * ---------------------------------------------------------------------------
 * ÚNICA FONTE DE VERDADE das constantes do sistema (princípio DRY).
 * Ficha, HUD e rolagens apenas LEEM daqui; nenhuma regra vive duplicada
 * em template, sheet ou HUD.
 *
 * CANONICIDADE (decisão do projeto, 2026-12-09 — ver README.md):
 * - Base: Livro Básico 4.1.b.
 * - Revisões do Guia Avançado do Shinobi, Edição 10 Anos (2026): só os
 *   itens marcados com `*` no Guia substituem o texto original (regra do
 *   próprio Guia, p. 7). O sistema social Yin/Yang (GAS p. 90–96) é um
 *   APÊNDICE OPCIONAL ("pode ser retirado sem alterar o resto do jogo"),
 *   por isso NÃO é o padrão aqui: o padrão continua Carisma/Manipulação
 *   (Livro Básico, p. 21, 53–55).
 * - Jiton II (Hijutsus Vol. 2, p. 63) SUBSTITUI o Jiton do Hijutsus
 *   4.1.b — declaração expressa do Vol. 2, p. 63. O Jiton antigo NÃO
 *   está implementado.
 * - Todo o resto do Vol. 2 e do Hijutsus 4.1.b é adição/complemento.
 *   v0.4.0 (Hijutsu): o catálogo completo vive em HIJUTSU_DETALHES e
 *   CLA_DETALHES abaixo, e os itens de hijutsu vivem no compêndio
 *   packs/hijutsus.db. REGRA DESTE INCREMENTO (correção do usuário):
 *   só entram regras que ESTÃO nos livros ou na planilha. Tudo que
 *   não consta fica em `todo` com a fonte do que falta — nunca com
 *   chute ou aproximação, e o campo fica vazio/desabilitado.
 *
 * FONTES: cada constante cita livro + página na análise correspondente:
 * - LB  = Livro Básico 4.1.b
 * - GAS = Guia Avançado do Shinobi, Edição 10 Anos (2026)
 * - H1  = Livro de Hijutsus 4.1.b
 * - H2  = Livro de Hijutsus Vol. 2 (2026)
 * ---------------------------------------------------------------------------
 */

/** LB p. 253. Roll data: @atributos.agi.valor e @pericias.prontidao.valor. */
export const INITIATIVE_FORMULA = "1d8 + @atributos.agi.valor + @pericias.prontidao.valor";

/** Recursos do personagem. LB p. 258–260: só Vitalidade e Chakra existem.
 *  Stamina NÃO CONSTA no livro (LB §7.5) e foi removido. */
export const RECURSOS = ["vitalidade", "chakra"];

/** Tipos de Actor e Item declarados em system.json > documentTypes. */
export const ACTOR_TYPES = ["shinobi", "npc"];
export const ITEM_TYPES = ["jutsu", "equipamento", "talento", "hijutsu"];

/** LB p. 19, 33–34. Todos começam no nível 0; 1 nível = 1 ponto. */
export const ATRIBUTOS = [
  { id: "for", nome: "Força", abrev: "FOR" },
  { id: "des", nome: "Destreza", abrev: "DES" },
  { id: "agi", nome: "Agilidade", abrev: "AGI" },
  { id: "per", nome: "Percepção", abrev: "PER" },
  { id: "int", nome: "Inteligência", abrev: "INT" },
  { id: "vig", nome: "Vigor", abrev: "VIG" },
  { id: "esp", nome: "Espírito", abrev: "ESP" }
];

/**
 * LB p. 19, 35. Habilidade = Atributo + Valor Base. Todas começam com
 * Valor Base 3; pode-se mover até 2 pontos entre os valores base
 * (ex.: CC 5 / CD 3 / ESQ 3 / LM 1). O valor base não pode ser alterado
 * depois (salvo exceção do Mestre).
 */
export const HABILIDADES_COMBATE = [
  { id: "cc", nome: "Combate Corporal", abrev: "CC", atributo: "for", base: 3 },
  { id: "cd", nome: "Combate à Distância", abrev: "CD", atributo: "des", base: 3 },
  { id: "esq", nome: "Esquiva", abrev: "ESQ", atributo: "agi", base: 3 },
  { id: "lm", nome: "Ler Movimento", abrev: "LM", atributo: "per", base: 3 }
];

/**
 * LB p. 20, 35–53. 18 perícias.
 * Nível inicial = metade do atributo ligado, arredondado para cima.
 * Custo: 1 nível = 1 ponto. Limite por perícia = metade do NC (p/ baixo).
 * treinada: só pode ser usada com pelo menos 1 ponto gasto.
 * Venefício é [x][x]: não pode ser comprada em nenhum nível, salvo com a
 * aptidão Químico (requer Inteligência 8).
 * armadura: sofre penalidade de armadura (Acrobacia, Atletismo, Furtividade).
 */
export const PERICIAS = [
  { id: "acrobacia", nome: "Acrobacia", atributo: "agi", treinada: false, armadura: true },
  { id: "arte", nome: "Arte", atributo: "int", treinada: false, armadura: false },
  { id: "atletismo", nome: "Atletismo", atributo: "for", treinada: false, armadura: true },
  { id: "ciencias", nome: "Ciências Naturais", atributo: "int", treinada: false, armadura: false },
  { id: "concentracao", nome: "Concentração", atributo: "int", treinada: false, armadura: false },
  { id: "cultura", nome: "Cultura", atributo: "int", treinada: false, armadura: false },
  { id: "disfarces", nome: "Disfarces", atributo: "per", treinada: false, armadura: false },
  { id: "escapar", nome: "Escapar", atributo: "des", treinada: false, armadura: false },
  { id: "furtividade", nome: "Furtividade", atributo: "agi", treinada: false, armadura: true },
  { id: "lidarAnimais", nome: "Lidar com Animais", atributo: "per", treinada: true, armadura: false },
  { id: "mecanismos", nome: "Mecanismos", atributo: "int", treinada: true, armadura: false },
  { id: "medicina", nome: "Medicina", atributo: "int", treinada: true, armadura: false },
  { id: "ocultismo", nome: "Ocultismo", atributo: "int", treinada: true, armadura: false },
  { id: "prestidigitacao", nome: "Prestidigitação", atributo: "des", treinada: false, armadura: false },
  { id: "procurar", nome: "Procurar", atributo: "per", treinada: false, armadura: false },
  { id: "prontidao", nome: "Prontidão", atributo: "per", treinada: false, armadura: false },
  { id: "rastrear", nome: "Rastrear", atributo: "per", treinada: false, armadura: false },
  { id: "veneficio", nome: "Venefício", atributo: "int", treinada: true, treinadaDupla: true, armadura: false }
];

/** LB p. 21, 53–55. 2 pontos no NC 4, começam em 0. */
export const ATRIBUTOS_SOCIAIS = [
  { id: "carisma", nome: "Carisma" },
  { id: "manipulacao", nome: "Manipulação" }
];

/**
 * LB p. 53–55. Testes sociais da planilha (aba PRINCIPAL).
 * Atuação = Carisma + ½ Arte; Mudar Atitude = Carisma + ½ Percepção.
 * (Barganha, Blefar, Intimidação e Obter Informação existem no livro,
 * mas NÃO estão na planilha — ficam para depois, manuais.)
 */
export const TESTES_SOCIAIS = [
  { id: "atuacao", nome: "Atuação", formula: "Carisma + ½ Arte", atributoSocial: "carisma", pericia: "arte" },
  { id: "mudarAtitude", nome: "Mudar Atitude", formula: "Carisma + ½ Percepção", atributoSocial: "carisma", atributo: "per" }
];

/**
 * Bônus da aptidão Perito numa perícia: +2 de precisão.
 * O efeito exato da aptidão Perito não está transcrito na análise do
 * LB (p. 56–83); o valor +2 é confirmado pelo Guia Avançado, que cita
 * o "bônus de 'Perito: Acrobacia' (+2 de Precisão)" (GAS p. 126) e o
 * usa em Henge Perfeito (GAS p. 152). Se o mestre discordar, mude aqui.
 */
export const PERITO_BONUS = 2;

/**
 * LB p. 271–272. Categorias de tamanho e alcance corpo-a-corpo.
 * Alcance CC: Médio 1 m; Grande 2 m; Enorme 3 m; Imenso 4 m;
 * Colossal 5 m; Incrível 6 m. Para categorias menores que Médio o
 * livro não dá alcance CC — TODO, usa-se 1 m por padrão.
 */
export const TAMANHOS = [
  { id: "minusculo", nome: "Minúsculo", alcanceCC: 1 },
  { id: "diminuto", nome: "Diminuto", alcanceCC: 1 },
  { id: "miudo", nome: "Miúdo", alcanceCC: 1 },
  { id: "pequeno", nome: "Pequeno", alcanceCC: 1 },
  { id: "medio", nome: "Médio", alcanceCC: 1 },
  { id: "grande", nome: "Grande", alcanceCC: 2 },
  { id: "enorme", nome: "Enorme", alcanceCC: 3 },
  { id: "imenso", nome: "Imenso", alcanceCC: 4 },
  { id: "colossal", nome: "Colossal", alcanceCC: 5 },
  { id: "incrivel", nome: "Incrível", alcanceCC: 6 }
];

/**
 * LB p. 30. Tabela de REFERÊNCIA — NÃO é regra de pré-requisitos.
 * poderMin/poderMax = nível de poder; atributoMin/atributoMax = atributo.
 */
export const RANKS_JUTSU = [
  { rank: "E", poderMin: 0, poderMax: 0, atributoMin: 0, atributoMax: 1 },
  { rank: "D", poderMin: 1, poderMax: 2, atributoMin: 2, atributoMax: 5 },
  { rank: "C", poderMin: 3, poderMax: 4, atributoMin: 6, atributoMax: 9 },
  { rank: "B", poderMin: 5, poderMax: 6, atributoMin: 10, atributoMax: 13 },
  { rank: "A", poderMin: 7, poderMax: 8, atributoMin: 14, atributoMax: 17 },
  { rank: "S", poderMin: 9, poderMax: 10, atributoMin: 18, atributoMax: 20 }
];

/**
 * LB p. 89–90. Os 5 elementos básicos + Ninpou (não-elemental).
 * TODO (livros): o ciclo exato de vantagens (quem vence quem) NÃO
 * CONSTA no texto extraído — o livro remete ao diagrama da p. 90, que
 * não foi legível na extração. NÃO inferir o ciclo a partir do anime.
 * Regra confirmada: elemento em desvantagem tem dureza e dano reduzidos
 * pela metade; Ninpou e kekkei genkais de elemento (ex.: Mokuton) não
 * têm vantagem nem desvantagem, salvo descrição em contrário.
 */
export const ELEMENTOS = [
  { id: "doton", nome: "Doton", elemento: "Terra" },
  { id: "fuuton", nome: "Fuuton", elemento: "Vento" },
  { id: "katon", nome: "Katon", elemento: "Fogo" },
  { id: "raiton", nome: "Raiton", elemento: "Trovão" },
  { id: "suiton", nome: "Suiton", elemento: "Água" },
  { id: "ninpou", nome: "Ninpou", elemento: "Arte Ninja (não-elemental)" }
];

/**
 * LB p. 275–278. Condições Prejudiciais (lista completa).
 * Regras gerais: penalidades de precisão de condições diferentes se
 * somam até o limite de −3 num mesmo teste; livrar-se exige um teste
 * por condição (da mais grave p/ a menos grave).
 * "acelerado": a descrição completa NÃO CONSTA na seção p. 275–278 —
 * aparece só como exemplo de modificador de iniciativa (LB p. 253).
 */
export const CONDICOES = [
  { id: "acelerado", nome: "Acelerado", efeito: "+2 na Iniciativa. Descrição completa NÃO CONSTA em LB p. 275–278." },
  { id: "agarrado", nome: "Agarrado", efeito: "Preso pela manobra Agarrar; fica impedido." },
  { id: "amedrontado", nome: "Amedrontado", efeito: "Foge o mais rápido possível ou se encolhe; debilitado e não pode atacar." },
  { id: "amputado", nome: "Amputado", efeito: "Sem um braço/mão; não usa armas de duas mãos nem faz selos, salvo com Mestre dos Selos + Prestidigitação 14." },
  { id: "assustado", nome: "Assustado", efeito: "Afasta-se da origem do medo sem fugir do combate; se não puder se afastar, fica debilitado." },
  { id: "atordoado", nome: "Atordoado", efeito: "Não realiza ações (nem livres), mas pode reagir (ex.: Esquiva)." },
  { id: "aterrorizado", nome: "Aterrorizado", efeito: "Como Amedrontado, mas fica atordoado." },
  { id: "caido", nome: "Caído", efeito: "CC debilitado (−3) e defesas debilitadas (−3) contra corpo-a-corpo e área; cobertura parcial contra ataques à distância (+3)." },
  { id: "cego", nome: "Cego", efeito: "Incapaz de enxergar; sem testes de Procurar/Prontidão (visual) nem atividades que exijam visão." },
  { id: "confuso", nome: "Confuso", efeito: "Age aleatoriamente (1d8: 1–2 foge; 3–4 ataca a criatura mais próxima; 5–6 não faz nada; 7–8 age normalmente)." },
  { id: "debilitado", nome: "Debilitado", efeito: "−1 de precisão em todos os testes (pode aumentar, limite −3)." },
  { id: "desprevenido", nome: "Desprevenido", efeito: "Defesa debilitada (−3) e perde qualquer bônus de Esquiva." },
  { id: "estavel", nome: "Estável", efeito: "Inconsciente mas não morrendo; não perde mais Vit por turno." },
  { id: "exausto", nome: "Exausto", efeito: "Ataque debilitado (−3) e defesa debilitada (−3)." },
  { id: "fascinado", nome: "Fascinado", efeito: "Só presta atenção ao efeito fascinante; ameaça óbvia quebra o fascínio." },
  { id: "fatigado", nome: "Fatigado", efeito: "Ataque e defesa debilitados." },
  { id: "fintado", nome: "Fintado", efeito: "Defesa debilitada (−2)." },
  { id: "flanqueado", nome: "Flanqueado", efeito: "Defesa debilitada contra os dois inimigos que flanqueiam." },
  { id: "impedido", nome: "Impedido", efeito: "Não se desloca; ataque e defesa debilitados; sem Esquiva/Antecipar contra área (defesa fixa 9)." },
  { id: "inconsciente", nome: "Inconsciente", efeito: "Indefeso; nenhuma ação, nem mentais." },
  { id: "indefeso", nome: "Indefeso / Paralisado", efeito: "Totalmente incapaz de agir ou se defender; ataques contra ele são sucessos automáticos." },
  { id: "lento", nome: "Lento", efeito: "Metade do deslocamento; sem Corrida ou Investida." },
  { id: "morrendo", nome: "Morrendo", efeito: "Inconsciente e sangrando; Vit entre −11 e −20; perde 2 Vit por turno." },
  { id: "ofuscado", nome: "Ofuscado", efeito: "Debilitado nos ataques e em testes de perícia/atributo, salvo ações sem visão." },
  { id: "sangrando", nome: "Sangrando", efeito: "Perde 2 de Vit no início de cada turno por acúmulo." },
  { id: "sufocamento", nome: "Sufocamento", efeito: "Teste de Vigor por turno para prender a respiração; cada falha causa o dano fixo de sufocamento." },
  { id: "surdo", nome: "Surdo", efeito: "Iniciativa debilitada (−3); sem testes de Procurar/Prontidão (auditivos)." },
  { id: "tonto", nome: "Tonto", efeito: "Perde a ação de movimento (mantém as demais)." }
];

/**
 * LB p. 123–125. 7 jutsus gratuitos a todo Genin.
 * custoChakra null = custo variável (Kai: = custo do genjutsu cancelado).
 */
export const JUTSUS_BASICOS = [
  { id: "bunshin", nome: "Bunshin no Jutsu", rank: "E", acao: "Movimento ou Padrão", alcance: "Pessoal", duracao: "Sustentada", custoChakra: 1, selos: "—", nota: "1–2 clones ilusórios; fintar: ação padrão, custo 4." },
  { id: "henge", nome: "Henge no Jutsu", rank: "E", acao: "Movimento", alcance: "Pessoal", duracao: "Sustentada", custoChakra: 1, selos: "—", nota: "Transforma-se em pessoa, animal ou objeto da mesma categoria de tamanho." },
  { id: "kai", nome: "Kai", rank: "D", acao: "Padrão", alcance: "Toque", duracao: "Instantânea", custoChakra: null, selos: "Não", nota: "Custo = custo do genjutsu cancelado. Em si mesmo: sem teste nem custo (após Notar Genjutsu)." },
  { id: "kawarimi", nome: "Kawarimi no Jutsu", rank: "E", acao: "Movimento", alcance: "Pessoal", duracao: "Instantânea", custoChakra: 1, selos: "Opcional", nota: "1 vez por cena, como ação defensiva: evita completamente o ataque, sem teste." },
  { id: "kinobori", nome: "Kinobori", rank: "E", acao: "Livre", alcance: "Pessoal", duracao: "Contínua", custoChakra: 1, selos: "Não", nota: "Andar em paredes, árvores, teto; dura a cena inteira." },
  { id: "shunshin", nome: "Shunshin no Jutsu", rank: "D", acao: "Movimento", alcance: "Pessoal", duracao: "Instantânea", custoChakra: 1, selos: "—", nota: "Movimento super-rápido (não é teletransporte)." },
  { id: "tadayou", nome: "Tadayou", rank: "D", acao: "Livre", alcance: "Pessoal", duracao: "Contínua", custoChakra: 1, selos: "Não", nota: "Andar sobre água ou qualquer líquido não inflamável/ácido." }
];

/**
 * LB p. 27–28 e p. 31 (Tabela de Evolução).
 * Por NC: +6 Atributos, +4 Perícias, +2 Poderes. Exceção: NC 20 tem
 * +6 em Poderes (34 → 40).
 * DIVERGÊNCIA INTERNA DO LIVRO (TODO — confirmar com o mestre):
 * a tabela da p. 28 lista Jounin no NC 12 e Sannin/Kage no NC 20,
 * enquanto a Tabela de Evolução da p. 31 lista Jounin no NC 13 e
 * Sannin/Kage no NC 19. Os PONTOS abaixo seguem a p. 31 (mais
 * detalhada); as patentes seguem a p. 31, com Sannin/Kage em 19–20.
 */
export const NIVEL_CAMPANHA = [
  { nc: 4, atributos: 12, pericias: 8, poderes: 4, atributoMinimo: 0 },
  { nc: 5, atributos: 18, pericias: 12, poderes: 6, atributoMinimo: 1 },
  { nc: 6, atributos: 24, pericias: 16, poderes: 8, atributoMinimo: 1 },
  { nc: 7, atributos: 30, pericias: 20, poderes: 10, atributoMinimo: 2 },
  { nc: 8, atributos: 36, pericias: 24, poderes: 12, atributoMinimo: 2 },
  { nc: 9, atributos: 42, pericias: 28, poderes: 14, atributoMinimo: 3 },
  { nc: 10, atributos: 48, pericias: 32, poderes: 16, atributoMinimo: 3 },
  { nc: 11, atributos: 54, pericias: 36, poderes: 18, atributoMinimo: 4 },
  { nc: 12, atributos: 60, pericias: 40, poderes: 20, atributoMinimo: 4 },
  { nc: 13, atributos: 66, pericias: 44, poderes: 22, atributoMinimo: 5 },
  { nc: 14, atributos: 72, pericias: 48, poderes: 24, atributoMinimo: 5 },
  { nc: 15, atributos: 78, pericias: 52, poderes: 26, atributoMinimo: 6 },
  { nc: 16, atributos: 84, pericias: 56, poderes: 28, atributoMinimo: 6 },
  { nc: 17, atributos: 90, pericias: 60, poderes: 30, atributoMinimo: 7 },
  { nc: 18, atributos: 96, pericias: 64, poderes: 32, atributoMinimo: 7 },
  { nc: 19, atributos: 102, pericias: 68, poderes: 34, atributoMinimo: 8 },
  { nc: 20, atributos: 108, pericias: 72, poderes: 40, atributoMinimo: 8 }
];

/** LB p. 27–28 (patentes) — ver divergência anotada em NIVEL_CAMPANHA. */
export const PATENTES = [
  { nc: 4, nome: "Estudante da Academia / Genin" },
  { nc: 8, nome: "Chuunin" },
  { nc: 10, nome: "Jounin Especial (Tokubetsu Jounin)" },
  { nc: 13, nome: "Jounin" },
  { nc: 16, nome: "Jounin Elite" },
  { nc: 19, nome: "Sannin / Kage" }
];

/** LB p. 27. Limite de Máximo Atributo = NC. */
export function maxAtributo(nc) { return nc; }

/** LB p. 27. Limite de Poder/Perícia = metade do NC, arredondado p/ baixo.
 *  Aplica-se a Poderes, Perícias e Atributos Sociais. Única exceção à
 *  regra geral de arredondar para cima (LB p. 27). */
export function limitePoderPericia(nc) { return Math.floor(nc / 2); }

/** Pontos totais da Tabela de Evolução (LB p. 31) para um NC. */
export function pontosPorNC(nc) {
  const linha = NIVEL_CAMPANHA.find((l) => l.nc === nc);
  if (linha) return linha;
  if (nc < 4) return NIVEL_CAMPANHA[0];
  if (nc > 20) {
    // LB p. 32: progressão infinita somando +6/+4/+2 por NC além do 20.
    const extra = nc - 20;
    const base = NIVEL_CAMPANHA[NIVEL_CAMPANHA.length - 1];
    return { nc, atributos: base.atributos + 6 * extra, pericias: base.pericias + 4 * extra, poderes: base.poderes + 2 * extra, atributoMinimo: 8 };
  }
  return NIVEL_CAMPANHA[0];
}

/** LB p. 31. Atributo mínimo: 0 no NC 4, +1 a cada NC ímpar. */
export function atributoMinimoPorNC(nc) { return pontosPorNC(nc).atributoMinimo; }

/** Patente (nome) correspondente ao NC — maior patente com nc <= NC dado. */
export function patentePorNC(nc) {
  let nome = PATENTES[0].nome;
  for (const p of PATENTES) if (nc >= p.nc) nome = p.nome;
  return nome;
}

/**
 * LB p. 254–255. Ações por turno — no máximo:
 * 1 Padrão + 1 Movimento + 1 Parcial + infinitas Livres e Reações, OU
 * 1 Completa (Padrão + Movimento) + 1 Parcial + infinitas Livres e Reações.
 * Hierarquia p/ troca: Padrão > Movimento > Parcial (maior por menor,
 * nunca o contrário).
 */
export const ACOES_TURNO = [
  { id: "padrao", nome: "Ação Padrão", descricao: "Atacar, usar poder/técnica contra o inimigo, manter concentração." },
  { id: "movimento", nome: "Ação de Movimento", descricao: "Deslocar-se; usar técnica/poder de suporte sobre si mesmo." },
  { id: "parcial", nome: "Ação Parcial", descricao: "Manter efeito sustentado, usar técnicas defensivas, sacar arma." },
  { id: "completa", nome: "Ação Completa", descricao: "Consome Padrão + Movimento (ex.: Recuar, Investida, Golpe de Misericórdia)." },
  { id: "livre", nome: "Ação Livre", descricao: "Diálogos e ações desprezíveis; infinitas ações livres diferentes por turno." },
  { id: "reacao", nome: "Reação", descricao: "Defesa contra algo feito contra você; sem limite de quantidade, sem repetir a mesma contra o mesmo ataque." }
];

/** LB p. 261–268. Manobras — catálogo (efeitos completos: TODO compêndio). */
export const MANOBRAS = {
  comuns: [
    { nome: "Ataque Furtivo", acao: "Padrão" },
    { nome: "Ataque Oportuno", acao: "Livre (1/rodada)" },
    { nome: "Atrasar Iniciativa", acao: "Livre" },
    { nome: "Deslocamento", acao: "Movimento" },
    { nome: "Disparar", acao: "Padrão" },
    { nome: "Fintar", acao: "Padrão" },
    { nome: "Flanquear", acao: "—" },
    { nome: "Golpe de Misericórdia", acao: "Completa" },
    { nome: "Golpear", acao: "Padrão" },
    { nome: "Investida", acao: "Completa" },
    { nome: "Lançar Projétil", acao: "Padrão" },
    { nome: "Lutar na Defensiva", acao: "—" },
    { nome: "Defesa Total", acao: "Padrão" },
    { nome: "Passo Seguro", acao: "Movimento (1 m, máx. 1/rodada)" },
    { nome: "Preparar", acao: "Padrão" },
    { nome: "Sacar Arma ou Objeto", acao: "Parcial" },
    { nome: "Recuar", acao: "Completa" }
  ],
  previsao: [
    { nome: "Antecipar", acao: "Reação (teste resistido de LM)" },
    { nome: "Evadir", acao: "Movimento" },
    { nome: "Anular Técnica", acao: "Padrão" },
    { nome: "Superar Técnica", acao: "Movimento (após Anular)" },
    { nome: "Defender com Técnica", acao: "Parcial / Movimento / Padrão" },
    { nome: "Ajudar Aliado", acao: "Padrão" }
  ],
  especiais: [
    { nome: "Agarrar", acao: "Padrão (teste de CC −2)" },
    { nome: "Atropelar", acao: "Padrão (com Investida)" },
    { nome: "Derrubar", acao: "Padrão (teste de CC −2)" },
    { nome: "Desarmar", acao: "Padrão (teste de CC −2)" },
    { nome: "Empurrar", acao: "Padrão (teste de CC −2)" }
  ]
};

/**
 * Catálogo de clãs (nomes + fonte). Mecânicas completas: TODO compêndio.
 * LB p. 142–200 (11 clãs); H1 p. 7–21 (6 clãs); H2 p. 7–17 (Shimura,
 * Hoshigakure; Uchiha e Uzumaki são complementos ao LB).
 */
export const CLAS = [
  { nome: "Aburame", fonte: "LB p. 142" }, { nome: "Akimichi", fonte: "LB p. 150" },
  { nome: "Hatake", fonte: "LB p. 155" }, { nome: "Hyuuga", fonte: "LB p. 157" },
  { nome: "Inuzuka", fonte: "LB p. 163" }, { nome: "Nara", fonte: "LB p. 168" },
  { nome: "Sarutobi", fonte: "LB p. 173" }, { nome: "Senju", fonte: "LB p. 174" },
  { nome: "Uchiha", fonte: "LB p. 180; H2 p. 11" }, { nome: "Uzumaki", fonte: "LB p. 193; H2 p. 13" },
  { nome: "Yamanaka", fonte: "LB p. 196" },
  { nome: "Fuuma", fonte: "H1 p. 7" }, { nome: "Hoshigaki", fonte: "H1 p. 8" },
  { nome: "Hozuki", fonte: "H1 p. 10" }, { nome: "Kaguya", fonte: "H1 p. 14" },
  { nome: "Yotsuki", fonte: "H1 p. 18" }, { nome: "Yuki", fonte: "H1 p. 18" },
  { nome: "Shimura", fonte: "H2 p. 7" }, { nome: "Hoshigakure", fonte: "H2 p. 15" }
];

/**
 * Catálogo de hijutsus (nomes + fonte). Mecânicas completas: TODO compêndio.
 * Jiton II (H2) substitui o Jiton (H1) — o Jiton antigo não está listado.
 */
export const HIJUTSUS = [
  { nome: "Dokujutsu", fonte: "LB p. 201; GAS p. 8 (revisão)" },
  { nome: "Hachimon Tonkou", fonte: "LB p. 202" },
  { nome: "Hibon Ninpou", fonte: "LB p. 212" },
  { nome: "Jinchuuriki", fonte: "LB p. 213; H1 p. 22" },
  { nome: "Kuchiyose", fonte: "LB p. 224; GAS p. 10 (Macaco, revisão)" },
  { nome: "Magen", fonte: "LB p. 233" },
  { nome: "Senjutsu", fonte: "LB p. 239; GAS p. 16 (revisão)" },
  { nome: "Tensai", fonte: "LB p. 241" },
  { nome: "Versatilidade", fonte: "LB p. 242" },
  { nome: "Jiton II (Sakin / Satetsu)", fonte: "H2 p. 63 — substitui o Jiton (H1 p. 53)" },
  { nome: "Kakuran Tensai", fonte: "H2 p. 69" },
  { nome: "Juuinka", fonte: "H1 p. 54" },
  { nome: "Kamijutsu", fonte: "H1 p. 57" },
  { nome: "Nintaijutsu", fonte: "H1 p. 61" },
  { nome: "Rinnegan", fonte: "H1 p. 65" },
  { nome: "Samurai", fonte: "H1 p. 75" },
  { nome: "Senninka", fonte: "H1 p. 79" },
  { nome: "Bakuton", fonte: "H2 p. 18" },
  { nome: "Buki Senmon", fonte: "H2 p. 22" },
  { nome: "Chouju-Giga", fonte: "H2 p. 24" },
  { nome: "Daikiga", fonte: "H2 p. 29" },
  { nome: "Gorudogumo", fonte: "H2 p. 32" },
  { nome: "Hebinomichi", fonte: "H2 p. 38" },
  { nome: "Jashin Juusha", fonte: "H2 p. 42" },
  { nome: "Jingokuon (Ototon)", fonte: "H2 p. 48" },
  { nome: "Jiongu", fonte: "H2 p. 53" },
  { nome: "Jinton", fonte: "H2 p. 71" },
  { nome: "Kibaku Nendo", fonte: "H2 p. 76" },
  { nome: "Kugutsu no Jutsu", fonte: "H2 p. 85" },
  { nome: "Kuroi Kaminari", fonte: "H2 p. 104" },
  { nome: "Mateki", fonte: "H2 p. 104" },
  { nome: "Mei Kekkei Genkai (Futton / Youton)", fonte: "H2 p. 108" },
  { nome: "Nan no Kaizou", fonte: "H2 p. 113" },
  { nome: "Ranton", fonte: "H2 p. 115" },
  { nome: "Rinbo: Hengoku", fonte: "H2 p. 119" },
  { nome: "Shakuton", fonte: "H2 p. 120" },
  { nome: "Shouton", fonte: "H2 p. 123" },
  { nome: "Souma no Jutsu", fonte: "H2 p. 127" },
  { nome: "Tessenjutsu", fonte: "H2 p. 130" },
  { nome: "Zetsu Seitai", fonte: "H2 p. 132" }
];

/**
 * Recursos especiais CONDICIONAIS — só existem quando o livro prevê.
 * H1 Hozuki p. 10–13: PS = 3× Vigor (aptidão Suika).
 * H1 Kamijutsu p. 57–61: PK = 3× Espírito (ou 3× Arte, opcional;
 * o sistema usa Espírito por padrão — ver README).
 * TODO (livros): Chakra Senjutsu (GAS p. 16–18, ½ Vigor ou Espírito,
 * máx. 10 min/dia) e Pontos de Saúde do Kujaku Myoho (H2 p. 15–16)
 * ainda não têm campo — entram quando as regras de ativação forem
 * implementadas, sem inventar outros recursos.
 */
export const RECURSOS_ESPECIAIS = [
  { id: "ps", nome: "Pontos Suika (PS)", formula: "3 × Vigor", condicao: "Aptidão Suika (clã Hozuki)", fonte: "H1 p. 10–13" },
  { id: "pk", nome: "Pontos Kami (PK)", formula: "3 × Espírito", condicao: "Aptidão Shikigami no Mai (Kamijutsu)", fonte: "H1 p. 57–61" },
  { id: "senjutsu", nome: "Chakra Senjutsu", formula: "½ do maior entre Vigor e Espírito", condicao: "Senjutsu Nível 1+ (Modo Eremita)", fonte: "GAS p. 16–18" },
  { id: "kujaku", nome: "Pontos de Saúde (Kujaku)", formula: "10 pontos ao comprar o 1º ponto do poder", condicao: "Kujaku Myoho (clã Hoshigakure)", fonte: "H2 p. 15–16" },
  { id: "jiongu", nome: "Corações (Jiongu)", formula: "Espaços nos níveis 1, 2, 4, 6, 8 — máx. 5", condicao: "Poder Jiongu", fonte: "H2 p. 53–57" }
];

/** LB p. 282–284. Dois eixos (Ético × Moral) → 9 tendências. */
export const TENDENCIAS = [
  "Leal e Bom", "Neutro e Bom", "Caótico e Bom",
  "Leal e Neutro", "Neutro", "Caótico e Neutro",
  "Leal e Maligno", "Neutro e Maligno", "Caótico e Maligno"
];

/** Abas da ficha de personagem (ordem de exibição). */
export const SHEET_TABS = ["identidade", "atributos", "poderes", "aptidoes", "cla", "equipamentos", "combate", "notas"];

/* ===========================================================================
 * v0.4.0 — HIJUTSU (todos os hijutsus)
 * ---------------------------------------------------------------------------
 * Cada entrada tem: id, nome, fonte, tipo, claAssociado, preRequisitos,
 * recursoEspecial, mecanica (só o que ESTÁ nos livros, com a fonte) e
 * todo (o que NÃO CONSTA, com a fonte do que falta — campo vazio na
 * ficha/compêndio, nunca preenchido com chute).
 * tipo: "poderRestrito" | "aptidoesRestritas" | "poderEAptidoes" |
 *       "naoConsta" (o livro não classifica o hijutsu nesses termos).
 * ========================================================================= */

/** H1 p. 22–52. Duração Segura do Jinchuuriki = 1 turno + 1 por nível. */
export function duracaoSeguraJinchuuriki(nivel) { return 1 + nivel; }

/** H2 p. 53–57. Espaços de Coração do Jiongu: níveis 1, 2, 4, 6, 8; máx. 5. */
export function espacosCoracaoJiongu(nivel) {
  return Math.min(5, 1 + [2, 4, 6, 8].filter((n) => nivel >= n).length);
}

/** GAS p. 16–18. Chakra Senjutsu máx. = ½ do maior entre Vigor e Espírito. */
export function chakraSenjutsuMax(vigor, espirito) {
  return Math.ceil(Math.max(vigor, espirito) / 2);
}

export const HIJUTSU_DETALHES = [
  { id: "dokujutsu", nome: "Dokujutsu", fonte: "LB p. 201; GAS p. 8 (revisão)", tipo: "poderRestrito", claAssociado: null, preRequisitos: "Venefício 4; aptidão Químico", recursoEspecial: null, mecanica: "Atributo-chave: Venefício (não Espírito). Alcance Médio (10 m + 2 m por nível de Venefício); tamanho 1 m por nível de Venefício. Veneno Melhorado: +2 níveis gratuitos em Venefício para testes e pré-requisitos de fabricação. Resistência a venenos: Dif 8 + Venefício. Dano com veneno por contágio (Inalação, Toque ou Corrente Sanguínea, grau 2+).", todo: "Lista completa de efeitos por nível: não consta na análise — TODO (conferir LB p. 201)." },
  { id: "hachimon", nome: "Hachimon Tonkou", fonte: "LB p. 202", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Bônus de Força via Hachimon servem para dano e testes de Força, não para CC (LB p. 251). Causa dano na Vitalidade (não consome chakra — LB p. 84–86).", todo: "Efeitos dos 8 portões (bônus, custos em Vitalidade, pré-requisitos por portão): não constam na análise — TODO (conferir LB p. 202–211)." },
  { id: "hibon", nome: "Hibon Ninpou", fonte: "LB p. 212", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias (poder único, efeitos, custos): não constam na análise — TODO (conferir LB p. 212)." },
  { id: "jinchuuriki", nome: "Jinchuuriki", fonte: "LB p. 213; H1 p. 22–52", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Modos: Presença Bijuu (ação livre); Manto Bijuu e Modo Bijuu (ação parcial, exigem o modo anterior ativo); voltar a modo inferior é ação livre. Dano na Vitalidade = nível usado, na ativação do Manto/Modo e no início de cada turno seguinte (Presença e Forma não causam dano, salvo transformação forçada). Duração Segura = 1 + nível do poder; depois dela, o dano na Vitalidade dobra e até a Presença causa dano. Teste de Domínio: 2d8 sem precisão, Dif 9, quando a Vitalidade chega a 0 usando o poder ou sob forte estresse. Controle Total (nível por tabela da Bijuu): não sofre dano na Vitalidade.", todo: "Tabelas de benefícios por nível das 9 Bijuu (Ichibi–Kyuubi) e nível do Controle Total de cada uma: não transcritas na análise — TODO (conferir H1 p. 29–52). Técnicas (ex.: Bijuudama): pré-requisitos por técnica — TODO." },
  { id: "kuchiyose", nome: "Kuchiyose", fonte: "LB p. 224; GAS p. 10 (Macaco, revisão)", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "NC da invocação = 2 × nível do poder (planilha, aba KUCHIYOSE). Listas de invocações atualizadas no Guia Avançado (Águias, Cães, Cobras, Lesmas, Macacos, Sapos, Tubarões, Crustáceo).", todo: "Fichas (atributos, perícias, poderes) de cada espécie invocada e custos por espécie: não constam na análise — TODO (conferir LB p. 224–232 e GAS p. 46–47). Kuchiyose: Doninha/Marisco/Salamandra/Tartaruga (H2 p. 80–85) — TODO." },
  { id: "magen", nome: "Magen", fonte: "LB p. 233", tipo: "poderRestrito", claAssociado: null, preRequisitos: "Inteligência 6; aptidões Fascinar, Miragem e Ilusão Profunda", recursoEspecial: null, mecanica: "Ação padrão (salvo se o efeito disser o contrário). Custo de chakra = nível do efeito usado. O usuário não faz teste de precisão. Alvo testa Inteligência, Dif = 9 + nível do poder + Inteligência ÷ 2; alcance 5 m + 1 m por Inteligência. Notar a partir do 2º turno; cancelar com Kai ou dano ≥ dobro do custo de chakra do genjutsu.", todo: "Lista completa de efeitos de Magen por nível: não consta na análise — TODO (conferir LB p. 233–238)." },
  { id: "senjutsu", nome: "Senjutsu", fonte: "LB p. 239; GAS p. 16–20 (revisão, Níveis 1–3)", tipo: "poderRestrito", claAssociado: null, preRequisitos: "Nv 1: Vigor e Espírito 10; Kuchiyose 7 ou (Mokuton 7 e Regeneração). Nv 2: Senjutsu Nv 1; Kuchiyose 8 ou Mokuton 8. Nv 3: Senjutsu Nv 2; Kuchiyose 9 ou Mokuton 9", recursoEspecial: "senjutsu", mecanica: "Entrar no Modo Eremita: 1 ação padrão de concentração; se for atacado e receber dano ou forçado a se defender, perde a concentração. Chakra Senjutsu = ½ do maior entre Vigor e Espírito; limite de 10 minutos no Modo Eremita por dia. Bônus (gastar 1 ponto de Chakra Senjutsu, ação livre, até o início do próximo turno): Força +4; Dano Base +2 para um ataque; Precisão de Ataque +1; Precisão de Defesa +1; Acelerado; Dificuldades de Técnicas +1; Dureza de Corpo +1. Nv 2: Chakra +20 (1×/cena) e Vitalidade +30 (1×/cena). Nv 3: Surto de Chakra Natural (1 ação padrão, 1×/dia) entra no Modo Eremita imediatamente.", todo: "Técnicas restritas Gyaku Kuchiyose e Senpou: Ryusei no Jutsu — efeitos completos: TODO (conferir GAS p. 20–21)." },
  { id: "tensai", nome: "Tensai", fonte: "LB p. 241", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Dá acesso a 2 Aptidões Especiais (ex.: Demônio do Vento do Fuuma, Lâmina da Lua do Yotsuki).", todo: "Lista de Aptidões Especiais e seus efeitos: não consta na análise — TODO (conferir LB p. 241–244)." },
  { id: "versatilidade", nome: "Versatilidade", fonte: "LB p. 242", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias (como funciona, efeitos, custos): não constam na análise — TODO (conferir LB p. 242)." },
  { id: "jiton2", nome: "Jiton II (Sakin / Satetsu)", fonte: "H2 p. 63 — substitui o Jiton (H1 p. 53)", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Dois poderes separados: Sakin e Satetsu. Sakin tem vantagem contra Katon e desvantagem contra Suiton; Satetsu tem vantagem contra Katon e desvantagem contra Suiton. Substitui o Jiton do vol. 1 — não usar os dois juntos.", todo: "Efeitos por nível de Sakin e Satetsu (incl. Areia de Ferro Venenosa Nv 6, Venefício 12): não constam na análise — TODO (conferir H2 p. 63–69)." },
  { id: "juuinka", nome: "Juuinka", fonte: "H1 p. 54", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Menciona a regra opcional de 2 Hijutsus (H1 p. 54) — sem detalhá-la.", todo: "Aptidões do selo, estágios e efeitos: não constam na análise — TODO (conferir H1 p. 54–57)." },
  { id: "kamijutsu", nome: "Kamijutsu", fonte: "H1 p. 57–61", tipo: "poderEAptidoes", claAssociado: null, preRequisitos: "", recursoEspecial: "pk", mecanica: "Pontos Kami (PK) = 3 × Espírito (variante opcional: 3 × Arte — H1 p. 57–61; o sistema usa Espírito por padrão).", todo: "Efeitos do Kami Ninpou por nível e aptidões (ex.: Shikigami no Mai): não constam na análise — TODO (conferir H1 p. 57–61)." },
  { id: "nintaijutsu", nome: "Nintaijutsu", fonte: "H1 p. 61–65", tipo: "poderEAptidoes", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Dano comum = nível + ½ Força. Armadura de Raios em 3 níveis.", todo: "Efeitos e aptidões por nível: não constam na análise — TODO (conferir H1 p. 61–65)." },
  { id: "rinnegan", nome: "Rinnegan", fonte: "H1 p. 65–75", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "6 Caminhos + Gedō (Caminho Externo). Chakra total −10%. Tendō (Caminho Deva): cooldown de 1 turno por cada 5 de chakra gasto.", todo: "Efeitos de cada Caminho e pré-requisitos: não constam na análise — TODO (conferir H1 p. 65–75). Rinbo: Hengoku (H2 p. 119): Espírito 20, Ocultismo 20; perde a Reanimação do Caminho Externo para sempre — TODO." },
  { id: "samurai", nome: "Samurai", fonte: "H1 p. 75–78", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Não pode comprar poder comum nem Aptidão Shinobi; sem Bunshin, Henge ou Shunshin.", todo: "Aptidões restritas do Samurai: não constam na análise — TODO (conferir H1 p. 75–78)." },
  { id: "senninka", nome: "Senninka", fonte: "H1 p. 79–81", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "1 nível = 25%; máximo de 4 bônus.", todo: "Lista dos bônus e efeitos por nível: não constam na análise — TODO (conferir H1 p. 79–81)." },
  { id: "bakuton", nome: "Bakuton", fonte: "H2 p. 18–21", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Efeitos por nível, custos e pré-requisitos: não constam na análise — TODO (conferir H2 p. 18–21)." },
  { id: "bukiSenmon", nome: "Buki Senmon", fonte: "H2 p. 22–23", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 22–23)." },
  { id: "choujuGiga", nome: "Chouju-Giga", fonte: "H2 p. 24–29", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poderes restritos: Sumi Ninpou (p. 24–26) e Pergaminho da Super Besta (p. 27–28).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 24–29)." },
  { id: "daikiga", nome: "Daikiga", fonte: "H2 p. 29–32", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias e efeitos Doton: não constam na análise — TODO (conferir H2 p. 29–32)." },
  { id: "gorudogumo", nome: "Gorudogumo", fonte: "H2 p. 32–38", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Kumo Ninpou (p. 34–35). Kuchiyose exclusivo: Aranhas (p. 35–36).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 32–38)." },
  { id: "hebinomichi", nome: "Hebinomichi", fonte: "H2 p. 38–42", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Hebi Ninpou (p. 38–40).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 38–42)." },
  { id: "jashin", nome: "Jashin Juusha", fonte: "H2 p. 42–48", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Imortalidade: Regeneração, Duro de Matar, Vigor 10", recursoEspecial: null, mecanica: "Imortalidade: imune à condição Morrendo (sangramentos ainda causam perda de Vit) e continua em combate com Vitalidade entre 0 e −20. Ao alcançar Vit −21, o corpo não resiste: decapitado, indefeso e fora de combate, mas ainda vivo. Duro de Matar também funciona contra acertos críticos.", todo: "Ritual de Conexão e demais aptidões: não constam na análise — TODO (conferir H2 p. 42–48)." },
  { id: "jingokuon", nome: "Jingokuon (Ototon)", fonte: "H2 p. 48–53", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Ototon — Elemento Som (p. 50–51).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 48–53)." },
  { id: "jiongu", nome: "Jiongu", fonte: "H2 p. 53–62", tipo: "poderRestrito", claAssociado: null, preRequisitos: "Aptidão Corpo de Fios (Ocultismo 2)", recursoEspecial: "jiongu", mecanica: "Comprado uma única vez; ao comprar, escolhe 1 poder elemental básico como natureza do primeiro coração e recebe o efeito Canhão do nível 1. Espaços de Coração nos níveis 1, 2, 4, 6 e 8 — máximo de 5 (4 + o original). Cada coração dá uma natureza de chakra; efeitos usam o nível de Jiongu como nível do poder. Chakra Expandido Jiongu: +10% de chakra máximo por coração além do primeiro (máx. +40% com 5 corações). Perder corações: acerto crítico mata 1 coração; dano que levaria a 0 de Vit consome corações igual ao grau do dano (ou 2 por Dano Fixo) e o usuário volta a 1 de Vit.", todo: "Técnicas (Membros Esticáveis, Tentáculo de Fios, Hasukonsutoraku, Costura de Membros): efeitos completos — TODO (conferir H2 p. 53–62)." },
  { id: "kakuranTensai", nome: "Kakuran Tensai", fonte: "H2 p. 69–71", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 69–71)." },
  { id: "jinton", nome: "Jinton", fonte: "H2 p. 71–76", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Kekkei Touta: Elemento Poeira. Poder restrito: Jinton (p. 75–76); efeitos Doton (p. 72–74).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 71–76)." },
  { id: "kibakuNendo", nome: "Kibaku Nendo", fonte: "H2 p. 76–80", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Perícia-chave: Arte (no lugar do Espírito). Todo efeito causa +2 de dano. Fraco contra Raiton (penalidades do Confronto Elemental). Bombas de Argila: quantidade igual ao nível do poder usado; 1 compartimento carrega até 30 bombas. Recebe gratuitamente 1 nível em Doton (Canhão com o nível de Kibaku Nendo).", todo: "Efeitos por nível e custos de chakra: não constam na análise — TODO (conferir H2 p. 76–80)." },
  { id: "kugutsu", nome: "Kugutsu no Jutsu", fonte: "H2 p. 85–103", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Técnica de Marionetes. Absorção da marionete = 5 × Mecanismos; dano = Mecanismos ÷ 2 + Dano de Arma.", todo: "Parâmetros das marionetes (compartimentos, dispositivos, poderes por nível) e lista de dispositivos: não constam na análise — TODO (conferir H2 p. 85–103; aba KUGUTSU da planilha)." },
  { id: "kuroiKaminari", nome: "Kuroi Kaminari", fonte: "H2 p. 104", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 104)." },
  { id: "mateki", nome: "Mateki", fonte: "H2 p. 104–108", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Kuchiyose exclusivo: Doki (p. 106–107).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 104–108)." },
  { id: "mei", nome: "Mei Kekkei Genkai (Futton / Youton)", fonte: "H2 p. 108–112", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poderes restritos: Youton (p. 109–111) e Futton (p. 111–112).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 108–112)." },
  { id: "nanNoKaizou", nome: "Nan no Kaizou", fonte: "H2 p. 113–115", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 113–115)." },
  { id: "ranton", nome: "Ranton", fonte: "H2 p. 115–118", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 115–118)." },
  { id: "rinbo", nome: "Rinbo: Hengoku", fonte: "H2 p. 119–120", tipo: "aptidoesRestritas", claAssociado: null, preRequisitos: "Espírito 20; Ocultismo 20; Rinnegan", recursoEspecial: null, mecanica: "Perde a Reanimação do Caminho Externo para sempre.", todo: "Efeitos completos do Limbo: não constam na análise — TODO (conferir H2 p. 119–120)." },
  { id: "shakuton", nome: "Shakuton", fonte: "H2 p. 120–123", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Shakuton — Elemento Calor (p. 121–122).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 120–123)." },
  { id: "shouton", nome: "Shouton", fonte: "H2 p. 123–127", tipo: "poderRestrito", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Poder restrito: Shouton — Elemento Cristal (p. 124–125).", todo: "Efeitos por nível e custos: não constam na análise — TODO (conferir H2 p. 123–127)." },
  { id: "souma", nome: "Souma no Jutsu", fonte: "H2 p. 127–130", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 127–130)." },
  { id: "tessenjutsu", nome: "Tessenjutsu", fonte: "H2 p. 130–132", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 130–132)." },
  { id: "zetsu", nome: "Zetsu Seitai", fonte: "H2 p. 132–135", tipo: "naoConsta", claAssociado: null, preRequisitos: "", recursoEspecial: null, mecanica: "Efeitos Mokuton para Zetsu (p. 134–135).", todo: "Regras próprias: não constam na análise — TODO (conferir H2 p. 132–135)." }
];

/**
 * Detalhes dos 19 clãs — só o que ESTÁ nos livros. `hijutsu` é o
 * hijutsu associado ao clã (quando o livro diz); `nota` traz só
 * mecânica verificada; `todo` marca o que não consta na análise.
 */
export const CLA_DETALHES = [
  { nome: "Aburame", fonte: "LB p. 142", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 142–149)." },
  { nome: "Akimichi", fonte: "LB p. 150", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 150–154)." },
  { nome: "Hatake", fonte: "LB p. 155", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 155–156)." },
  { nome: "Hyuuga", fonte: "LB p. 157", hijutsu: null, nota: "Byakugan (estágios no Livro Básico).", todo: "Estágios, custos e efeitos do Byakugan: não constam na análise — TODO (conferir LB p. 157–162)." },
  { nome: "Inuzuka", fonte: "LB p. 163", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 163–167)." },
  { nome: "Nara", fonte: "LB p. 168", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 168–172)." },
  { nome: "Sarutobi", fonte: "LB p. 173", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 173)." },
  { nome: "Senju", fonte: "LB p. 174", hijutsu: null, nota: "Mokuton (p. 175) — hijutsu de combinação de elementos, com regras diferentes para o limite de afinidade (LB p. 89–90).", todo: "Efeitos do Mokuton por nível: não constam na análise — TODO (conferir LB p. 174–179)." },
  { nome: "Uchiha", fonte: "LB p. 180; H2 p. 11–13", hijutsu: null, nota: "Izanagi e Izanami (H2 p. 11–13): só para PdM, custam a visão de um olho.", todo: "Estágios, custos e efeitos do Sharingan: não constam na análise — TODO (conferir LB p. 180–192)." },
  { nome: "Uzumaki", fonte: "LB p. 193; H2 p. 13–14", hijutsu: null, nota: "Regeneração de Vigor (H2 p. 13–14).", todo: "Poderes/aptidões restritos do LB: não constam na análise — TODO (conferir LB p. 193–195)." },
  { nome: "Yamanaka", fonte: "LB p. 196", hijutsu: null, nota: "", todo: "Poderes/aptidões restritos: não constam na análise — TODO (conferir LB p. 196–200)." },
  { nome: "Fuuma", fonte: "H1 p. 7", hijutsu: "Tensai", nota: "Demônio do Vento (aptidão restrita, exige Tensai como uma das 2 Aptidões Especiais): dano base com qualquer fuuma shuriken = nível de Destreza.", todo: "Demais poderes/aptidões: não constam — TODO (conferir H1 p. 7)." },
  { nome: "Hoshigaki", fonte: "H1 p. 8–10", hijutsu: null, nota: "Predador Aquático: respirar debaixo d'água; deslocamento na água dobrado; dureza de corpo 1 (Vigor 8 → 2; Vigor 12 → 3). Elemento Natural: Suiton — todo efeito Suiton recebe +2 de dano base. Reserva de Água: dobra os pontos de água do Domínio da Água (pré-req.: Suiton 5, Espírito 9, Domínio da Água, Elemento Natural).", todo: "Prisão do Tubarão (Suiton Nv 10) — texto completo: TODO (conferir H1 p. 8–10)." },
  { nome: "Hozuki", fonte: "H1 p. 10–13", hijutsu: null, nota: "Suika (pré-req.: Suiton 4, Espírito 9): PS = 3 × Vigor; dano pode ser retirado dos PS em vez da Vitalidade; imune a dano Suiton e a sufocamento por afogamento; metade do dano base de Katon, dobro de Raiton; PS substituem chakra de técnicas Suiton (1 PS = 1 chakra; se pagar tudo com PS, +2 de dano).", todo: "Efeitos Braço de Água / Afogar / Monstro de Água / Clone de Óleo — texto completo: TODO (conferir H1 p. 10–13; Afogar está truncado na extração)." },
  { nome: "Kaguya", fonte: "H1 p. 14–17", hijutsu: null, nota: "Shikotsumyaku: Artesão de Ossos — criar arma custa 1 Vit (leve), 2 Vit (mediana) ou 4 Vit (longa/pesada), dura 1 cena, dureza +2 e dano de arma +1. Armadura Óssea: dureza de corpo 1 (Vigor 10 → 2; Vigor 14 → 3).", todo: "Danças (Karamatsu, Yanagi, Tsubaki, Tessenka, Sawarabi) — texto completo: TODO (conferir H1 p. 14–17)." },
  { nome: "Yotsuki", fonte: "H1 p. 18", hijutsu: "Tensai", nota: "Lâmina da Lua (aptidão restrita, exige Tensai como uma das 2 Aptidões Especiais): recebe Acuidade e Domínio do Raio; Usar Arma para todas as espadas marciais.", todo: "Demais poderes/aptidões: não constam — TODO (conferir H1 p. 18)." },
  { nome: "Yuki", fonte: "H1 p. 18–21", hijutsu: null, nota: "Hyouton (Elemento Gelo): segue as regras do Ninpou; toda criação Hyouton tem +2 de dureza; todo efeito recebe +1 na dificuldade de resistência; recebe gratuitamente 1 nível em Fuuton e Suiton; não pode aprender outros elementos além de Hyouton, Suiton e Fuuton. Congelamento (pré-req.: Hyouton 6): vítima de dano Hyouton testa Vigor (Dif padrão −2); falhando, fica impedida até o final do próximo turno dela.", todo: "Espelhos Demoníacos (Hyouton Nv 6) — texto completo: TODO (conferir H1 p. 18–21)." },
  { nome: "Shimura", fonte: "H2 p. 7–11", hijutsu: null, nota: "Elemento Natural: Fuuton. Kuchiyose: Baku. Juinjutsu — Selos Amaldiçoados (p. 9–11).", todo: "Selos (efeitos, custos, pré-requisitos): não constam na análise — TODO (conferir H2 p. 7–11)." },
  { nome: "Hoshigakure", fonte: "H2 p. 15–18", hijutsu: null, nota: "Kujaku Myoho (poder restrito, p. 15–16): ao comprar o 1º ponto, recebe 10 Pontos de Saúde; usar qualquer efeito custa 1 Ponto de Saúde, além do chakra normal.", todo: "Efeitos do Kujaku Myoho e aptidões restritas: não constam na análise — TODO (conferir H2 p. 15–18)." }
];
