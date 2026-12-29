// EFEITOS POR NÍVEL DOS HIJUTSUS E CLÃS — v2.8.0.
// Gerado por gerar-efeitos-hijutsu.mjs a partir de pesquisa-v280-a/b/c/d/e.json
// (regras transcritas dos 4 livros; nada inventado — custo/Dif ausente no
// livro fica null). NÃO edite à mão: corrija o JSON da pesquisa e regenere.
// Cada efeito: { id, nome, nivel (null = aptidão/poder sem nível),
//   acao (null = "ver texto"), custoChakra (null = não consta/varia),
//   custoVitalidade (null = não há),
//   custosPk (null = sem custo em Pontos Kami; lista de sub-efeitos
//   { id, nome, custoPk, acao, descricao } quando o livro cobra PK),
//   descricao, fonte }.

export const EFEITOS_HIJUTSU = {
  "dokujutsu": [
    {
      "id": "dokujutsu",
      "nome": "Dokujutsu (Arte dos Venenos) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito (revisão do Guia Avançado, prevalece sobre o Livro Básico). Pré-requisitos: Venefício 4; Químico (aptidão). Comprado como versão do poder Ninpou, seguindo suas regras. Atributo-chave: Venefício — alcance, dano e dificuldade dos testes de resistência calculados com Venefício no lugar do Espírito. Alcance médio (10m +2m por nível de Venefício); tamanho de até 1m por nível de Venefício. Veneno Melhorado: +2 níveis gratuitos em Venefício para todos os testes e pré-requisitos de fabricação de venenos e antídotos; Dif de resistência dos venenos igual a 8 + Venefício (já incluso o +1); métodos de contágio melhorados (Ingestão: tempo escolhido entre 1 minuto e 24 horas; Inalação: age 2 turnos após inalar e exige teste de percepção mesmo de treinados em Venefício; Toque: age 1 turno após o contato, idem; Corrente Sanguínea: injeta em qualquer ataque bem-sucedido de grau 2 ou maior); acesso aos Venenos Especiais. Dano com veneno: junto de um efeito, o veneno pode ser aplicado por Inalação (basta chegar ao alvo, que testa Ciência Natural para segurar a respiração), Toque (basta acertar) ou Corrente Sanguínea (acertar com grau 2 ou superior), conforme o veneno permitir; o veneno usado é consumido. Efeitos permitidos: Canhão (1), Orbe (2), Raio (2), Dano Contínuo (2), Purificar (2), Flechas (3), Lança (3), Ricochete (3), Coluna (4), Energizar (4), Nuvem (4), Sopro Destrutivo (4), Míssil (5), Correnteza (5), Onda Explosiva (5) e Cegante (5).",
      "fonte": "GAS p. 8-10"
    },
    {
      "id": "energizarVenenoso",
      "nome": "Energizar Venenoso",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Uso do efeito Energizar do Dokujutsu: permite fixar uma dose de veneno em 1 arma usando chakra, transformando-a em uma arma venenosa. Custo: 3 de chakra, igual ao Energizar comum (decisão da mesa, 2026-12-26; o GAS não fecha o valor).",
      "fonte": "GAS p. 10"
    }
  ],
  "hachimon": [
    {
      "id": "hachimonTonkou",
      "nome": "Hachimon Tonkou (Oito Portões Celestiais) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. Pré-requisito: Vigor 6. Alcance pessoal, ação conforme o texto, duração contínua, tipo Taijutsu, subtipo Kinjutsu, sem selos de mão. Usar o poder não consome chakra, porém o usuário sofre dano em sua Vitalidade a cada turno (valor na descrição de cada portão). Liberar de um nível até metade dos portões possíveis (arredondado para cima) é uma ação parcial; liberar todos de uma só vez é uma ação de movimento. O primeiro nível dura 2 turnos; a partir do nível 2, qualquer portão dura 5 turnos. Quando os portões são fechados, é necessário esperar pelo menos um turno antes de abri-los novamente. Após o uso, o personagem ficará fatigado por 4 turnos (para cada nível do poder acima do requerimento do portão, -1 turno de cansaço, mínimo de 1 turno); usá-lo pela terceira vez consecutiva na mesma cena o deixa exausto por um dia. Os benefícios dos portões não são cumulativos (aplica-se sempre o do portão de nível mais alto), exceto o benefício de cura do 2º portão. Bônus de Força igual ao nível do poder liberado (dobrado no cálculo de dano); outros bônus de dano ou de Força são anulados. A partir do 2º portão, é possível executar o Ataque Pesado: todos os ataques naquele turno terão, no mínimo, grau de dano igual ao número de turnos futuros de duração que o usuário teria direito, mas os portões são fechados imediatamente, o usuário recebe de vez todo o dano dos turnos futuros e o cansaço após fechar aumenta para exausto.",
      "fonte": "LB p. 202-205"
    },
    {
      "id": "kaimon",
      "nome": "Kaimon (Portão da Abertura) — Nível 1",
      "nivel": 1,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 3,
      "custosPk": null,
      "descricao": "Portão localizado no cérebro. Bônus: Força +1. Benefícios: acelerado. Dano por turno: 3. Desbloquear este portão também permite o uso da técnica Omote Renge (Lótus Inicial), desde que o personagem atenda aos requerimentos da mesma.",
      "fonte": "LB p. 205"
    },
    {
      "id": "kyuumon",
      "nome": "Kyūmon (Portão da Cura) — Nível 2",
      "nivel": 2,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 2,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 2. Portão localizado no cérebro. Bônus: Força +2. Benefícios: acelerado. Dano por turno: 2. Recuperação: anula as condições fatigado e exausto enquanto estiver ativo; o personagem se torna imune a qualquer ação ou técnica que o deixe fatigado ou exausto pela duração do portão (as condições retornam ao fechar o portão). Este benefício de recuperação é cumulativo com os demais níveis de portões.",
      "fonte": "LB p. 206"
    },
    {
      "id": "seimon",
      "nome": "Seimon (Portão da Vida) — Nível 3",
      "nivel": 3,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 3,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 3. Portão localizado na medula espinhal. Bônus: Força +3. Benefícios: acelerado; Dif -1 para Genjutsus. Dano por turno: 3. Desbloquear este portão também permite o uso da técnica Ura Renge (Lótus Final), desde que o personagem atenda aos requerimentos da mesma.",
      "fonte": "LB p. 206"
    },
    {
      "id": "shoumon",
      "nome": "Shōmon (Portão da Dor) — Nível 4",
      "nivel": 4,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 4,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 4. Portão localizado na medula espinhal. Bônus: Força +4; Agilidade +1. Benefícios: acelerado; Dif -1 para Genjutsus. Dano por turno: 4.",
      "fonte": "LB p. 206"
    },
    {
      "id": "tomon",
      "nome": "Tomon (Portão do Limite) — Nível 5",
      "nivel": 5,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 5,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 5. Portão localizado no abdômen. Bônus: Força +5; Agilidade +2. Benefícios: acelerado; Dif -2 para Genjutsus. Dano por turno: 5.",
      "fonte": "LB p. 206"
    },
    {
      "id": "keimon",
      "nome": "Keimon (Portão da Visão) — Nível 6",
      "nivel": 6,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 6,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 6. Portão localizado no estômago. Bônus: Força +6; Agilidade +3. Benefícios: acelerado; Dif -2 para Genjutsus. Dano por turno: 6. Desbloquear este portão também permite o uso da técnica Asa Kujaku (Pavão Matutino), desde que o personagem atenda aos requerimentos da mesma.",
      "fonte": "LB p. 206"
    },
    {
      "id": "kyoumon",
      "nome": "Kyōmon (Portão do Milagre) — Nível 7",
      "nivel": 7,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 7. Portão localizado abaixo do estômago. Bônus: Força +1 por nível do poder; Agilidade +3. Benefícios: super acelerado; Dif -3 para Genjutsus. Dano por turno: 1 por nível do poder. Desbloquear este portão também permite o uso da técnica Hirudora (Tigre da Tarde), desde que o personagem atenda aos requerimentos da mesma.",
      "fonte": "LB p. 207"
    },
    {
      "id": "shimon",
      "nome": "Shimon (Portão da Morte) — Nível 8",
      "nivel": 8,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": 0,
      "custosPk": null,
      "descricao": "Pré-requisito: Hachimon 8. Portão localizado no coração. Bônus: Força +2 por nível do poder; Agilidade +6. Benefícios: super acelerado; Dif -8 para Genjutsus; ataque com acerto automático. Dano por turno: nenhum. Morte: após o portão ser fechado, o usuário ficará exausto e paralisado por 3 turnos; depois desse tempo, morrerá. Permite o uso das técnicas Sekizō (Elefante da Noite) e Yagai (Homem da Noite), desde que o personagem atenda aos requerimentos da mesma. O ataque pesado no 8º Portão possui sucesso automático e não pode ser defendido por qualquer técnica; se for um ataque pesado com grau 4 garantido, é considerado um acerto crítico automático.",
      "fonte": "LB p. 207"
    },
    {
      "id": "estiloDaLotus",
      "nome": "Estilo da Lótus",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisito: Hachimon 1. Quando usa o Hachimon Tonkou, o personagem consegue executar técnicas de Taijutsu ainda melhores: adquire duas aptidões de manobra, à sua escolha (precisa atender aos pré-requisitos das aptidões escolhidas quando compra o Estilo da Lótus), porém somente poderá utilizá-las caso possua o poder Hachimon Tonkou ativo. Pode comprar esta aptidão até três vezes, escolhendo aptidões de manobra diferentes.",
      "fonte": "LB p. 207"
    }
  ],
  "hibon": [
    {
      "id": "hibonNinpou",
      "nome": "Hibon Ninpou (Arte Ninja Única) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. O usuário ou sua família desenvolveu um estilo de Ninjutsu único, com fundamentos guardados a sete chaves e impossível de ser aprendido por outras pessoas. Funciona exatamente como o poder comum Ninpou, com os mesmos parâmetros, e ainda mais duas bonificações: escolha duas diferentes entre as três a seguir, ou escolha duas vezes o Dano Adicional. Dano Adicional: todo efeito de Hibon Ninpou causa 1 ponto a mais de dano, como bônus de elemento (esta bonificação, e somente esta, pode ser escolhida duas vezes). Dureza Adicional: toda criação do Hibon Ninpou possui 2 pontos a mais de dureza. Dificuldade de Resistência Aumentada: todo efeito de Hibon Ninpou recebe +1 na dificuldade de resistência para os testes dos alvos. Efeitos permitidos: todos os efeitos de Ninpou e todos os efeitos exclusivos de um dos cinco elementos básicos à escolha (Doton, Fuuton, Katon, Raiton e Suiton). Mesmo escolhendo os efeitos exclusivos de algum elemento, o Hibon Ninpou é considerado um elemento novo e único do personagem, por isso não serve como pré-requisito de aptidões usadas para os elementos comuns (como Domínio da Água) e tampouco recebe os benefícios destas aptidões. Pode ser comprado em conjunto com a aptidão Trabalho Duro ou o hijutsu Tensai (neste caso, não poderá comprar o poder Versatilidade).",
      "fonte": "LB p. 212"
    }
  ],
  "versatilidade": [
    {
      "id": "versatilidade",
      "nome": "Versatilidade — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. Representa a excepcional capacidade de compreensão e aprendizado dos gênios do mundo shinobi. Funciona como Ninpou, porém com um grande diferencial: o usuário terá dois poderes diferentes dentro de um. Ao comprar Versatilidade, escolhe dois poderes diferentes que farão parte dela como Poderes Versáteis; a lista de poderes versáteis é Ninpou, Suiton, Katon, Doton, Fuuton, Raiton e Fuuinjutsu, e nenhum outro poder fora desta lista pode ser escolhido. Com Versatilidade nível 1, o usuário recebe os efeitos de nível de ambos os poderes versáteis. A partir do nível 2, precisa escolher qual poder versátil ganhará efeito naquele nível, podendo escolher qualquer efeito deste nível para ele, seguindo as regras comuns do Ninpou. É possível alternar livremente as escolhas dos níveis para os poderes versáteis, porém obedecendo o limite máximo de 2 escolhas seguidas: se escolher 2 níveis seguidos para um poder versátil, o nível seguinte obrigatoriamente precisa ser do outro poder. Ao usar um poder versátil, sempre que precisar usar o Nível do Poder como parâmetro, usa-se o nível do poder Versatilidade.",
      "fonte": "LB p. 242"
    }
  ],
  "tensai": [
    {
      "id": "presaDePrata",
      "nome": "Presa de Prata",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão especial do clã Hatake. Pré-requisito: Tensai (Hijutsu). Deve ser escolhida como uma das duas Aptidões Especiais que o personagem tem direito pelo hijutsu Tensai. O personagem recebe a aptidão Usar Arma para a Espada de Chakra Branco e recebe uma das aptidões de Domínio Elemental (da Água, do Fogo, do Ar, da Terra ou do Raio) e Maestria para um dos cinco poderes elementais básicos, à sua escolha. Caso tenha o poder Versatilidade, ainda poderá escolher um de seus poderes versáteis para receber os benefícios, mas os benefícios não são estendidos ao outro poder versátil. Não recebe os benefícios das aptidões nas quais ainda não tenha atingido os pré-requisitos de compra normal, mas receberá assim que eles forem alcançados.",
      "fonte": "LB p. 155"
    },
    {
      "id": "vontadeDoFogo",
      "nome": "Vontade do Fogo",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão especial do clã Sarutobi. Pré-requisitos: Tensai (Hijutsu), Vigor 6, Resistência Maior (Vigor) e Clone Verdadeiro (Kage Bunshin). Deve ser escolhida como uma das duas Aptidões Especiais que o personagem tem direito pelo hijutsu Tensai. O personagem recebe gratuitamente a aptidão Duro de Matar e não sofre com os efeitos da velhice até muito mais tarde que o normal. Além disso, pode criar e usar até dois clones verdadeiros do tipo Kage Bunshin ao mesmo tempo; esses clones são mais resistentes que o normal, possuem Vitalidade igual a 1/5 da Vit do usuário e recebem a aptidão Duro de Matar. Não pode criar (nem ter criado) qualquer outro clone durante a cena, além destes dois Kage Bunshins.",
      "fonte": "LB p. 174"
    },
    {
      "id": "maximizar",
      "nome": "Maximizar",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão especial do clã Senju. Pré-requisitos: Espírito ou Inteligência 15; Potencializar (aptidão). Ao comprar esta aptidão, escolha entre os poderes Mokuton ou Suiton. Quando usa a meta-aptidão Potencializar para o elemento escolhido, você pode aplicar todos os benefícios dela ao mesmo tempo. Pode ser escolhida e comprada como uma das duas Aptidões Especiais que o personagem tem direito pelo hijutsu Tensai.",
      "fonte": "LB p. 175"
    }
  ],
  // Jinchuuriki (LB pp.213–222): modos/técnicas gerais têm
  // executor próprio (resumoJinchuuriki) e tabela por Bijuu
  // (config TABELAS_BIJUU) — sem efeito de catálogo aqui. A
  // cópia do Nikudan Hari Sensha (Akimichi, LB p.152) que
  // morava nesta chave saiu na R20; a certa está em
  // EFEITOS_CLA.akimichi.
  "jinchuuriki": [],
  "samurai": [
    {
      "id": "desarmeAgressivo",
      "nome": "Desarme Agressivo",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão de combate. Pré-requisito: Lutador ou Guerreiro. Quando usa a manobra desarmar, além de desarmar o alvo, o personagem também causa dano.",
      "fonte": "LB p. 70"
    }
  ],
  "juuinka": [
    {
      "id": "juuinJutsu",
      "nome": "Juuin Jutsu (Técnica do Selo Amaldiçoado)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 10,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica para obter o Selo Amaldiçoado. Pré-requisitos: Fuuinjutsu 10, Ocultismo 20, Medicina 20. Alcance Médio (50m); alvo 1 criatura; duração Permanente. Para desenvolvê-la é necessário ter acesso a células de um portador da kekkei genkai Senninka. Contamina o alvo com o Selo Amaldiçoado (Juuinka) através de uma mordida, que não requer testes de acerto; só pode ser usada em alvos indefesos ou fora de combate. Após ser atingido, o alvo recebe o selo (que surge aleatoriamente entre tórax e pescoço) e fica inconsciente por 4 horas, com fortes dores; a cada 1 hora, rola 1 dado; no final das 4 horas, se a soma for 24 ou mais, o corpo se adapta ao selo, senão o corpo o rejeita e o alvo morre. O Mestre pode alterar a forma do teste ou mesmo não usá-lo.",
      "fonte": "H1 p. 55"
    },
    {
      "id": "juuinkaIchi",
      "nome": "Juuinka - Ichi",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": 8,
      "custosPk": null,
      "descricao": "Aptidão restrita do Juuinka (Primeiro Estágio do Selo Amaldiçoado). Pré-requisitos: Espírito ou Vigor 8; ter sobrevivido ao Juuin Jutsu. Quando ativado, manchas escuras cobrem o corpo do usuário; quanto maior a porcentagem do poder usado, mais coberto fica o corpo. Liberar o selo requer uma ação parcial, custa 8 pontos de Vitalidade e tem duração contínua. Ao comprar esta aptidão, escolhe-se dois bônus da lista a seguir, concedidos sempre que o selo for ativado (a escolha não pode ser alterada depois): Força +4 (não cumulativo com o bônus de dano de base abaixo); Dano Base +2 para um ataque (incluindo Energizar); Precisão de Ataque +1; Precisão de Defesa +1; Dificuldades de Técnicas +1; Dureza de Corpo +1. Quando o selo é desativado, o personagem fica fatigado por 30 minutos. Sem esta aptidão, o portador não controla o selo: ele ativa automaticamente sempre que o personagem tentar usar seu chakra, consumindo os pontos de Vitalidade sem conceder benefício e deixando exausto por 30 minutos.",
      "fonte": "H1 p. 56"
    },
    {
      "id": "juuinkaNi",
      "nome": "Juuinka - Ni",
      "nivel": 2,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": 4,
      "custosPk": null,
      "descricao": "Aptidão restrita do Juuinka (Segundo Estágio do Selo Amaldiçoado). Pré-requisitos: Juuinka - Ichi; Espírito ou Vigor 10; passar pelo Ritual da Névoa Negra (ingerir uma pílula especial e ser selado num caixão ou baú fechado com névoa escura por uma hora, período em que a contaminação avança rapidamente, levando a um estado de quase-morte). Quando ativado, a aparência muda de forma ainda mais visível: pele mais escura, olhos negros com íris amarelas, cabelos crescem (às vezes mudando de cor); nos Selos do Céu e da Terra, recebe membros extras. Liberar o selo requer uma ação parcial e que o Primeiro Estágio esteja liberado antes; custa 4 pontos de Vitalidade e tem duração contínua. Ao ativar o Segundo Estágio, recebe todos os benefícios escolhidos do Primeiro Estágio e mais os dois benefícios: Acelerado; Chakra +20 (1 vez por cena). Opcionalmente, ao adquirir a aptidão, pode trocar cada um desses dois benefícios por qualquer um da lista do Primeiro Estágio; a troca não pode ser alterada depois. Selo do Céu: recebe asas monstruosas em formato de mãos gigantes, grandes o suficiente para segurar uma pessoa adulta; recebe a perícia Voo em nível 2, podendo voar até 2m de altura, com +3m no deslocamento e na altura máxima dos saltos (como a altura de voo é pequena, não é considerado alado); usadas para atacar, as asas são armas naturais medianas de corte, com dano de arma 3, e podem bloquear ataques armados, desarmados e projéteis, desde que não sejam originados ou modificados por poderes. Selo da Terra: recebe uma cauda, que concede +1 de precisão em Agilidade e perícias dependentes e +3m no deslocamento; usada para atacar, é uma arma natural pesada de esmagamento, com dano de arma 5 (requer Força 12).",
      "fonte": "H1 p. 56-57"
    }
  ],
  "kamijutsu": [
    {
      "id": "kamiNinpou",
      "nome": "Kami Ninpou (Arte Secreta dos Papéis)",
      "nivel": null,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito do Kamijutsu. Habilidade avançada que permite usar chakra para manipular papéis, transformando-os em arma ninja. Deve ser comprado como uma versão do poder Ninpou (Livro Básico p. 91), com lista reduzida de efeitos permitidos e parâmetros modificados. Perícia Chave (opcional): Arte — os parâmetros do poder (alcance, dano e dificuldade dos testes de resistência) podem ser calculados com base na perícia Arte, no lugar do Espírito. Alcance: Médio (10m +2m por nível de Espírito ou Arte). Tamanho: criações, manipulações e áreas de efeito podem ter até 1m por nível de Espírito ou Arte. Dano Adicional: todo efeito de Kami Ninpou recebe +1 de dano base. Efeitos Permitidos: Canhão; Criar Arma, Raio, Flechas, Sopro Destrutivo, Coluna, Lança, Míssil, Ricochete, Correnteza. Com Shikigami no Mai, ganha os efeitos permitidos: Algemar, Orbe, Barreira, Prisão de Água (Suiton). Interação Elemental: as técnicas do Kami Ninpou possuem desvantagem elemental contra Katon. Restrição de Material (interpretativa): é preciso ter papéis disponíveis nos itens para usar os efeitos; com Shikigami no Mai, usa as técnicas a partir dos papéis do próprio corpo, sem a restrição. Desde que não tenha outro poder/aptidão restrita, pode comprar a aptidão Trabalho Duro junto com Kami Ninpou (após comprar Shikigami no Mai, o Trabalho Duro deve ser trocado, seguindo as regras normais da aptidão).",
      "fonte": "H1 p. 57-58"
    },
    {
      "id": "shikigamiNoMaiNivel1",
      "nome": "Shikigami no Mai (Dança dos Espíritos de Papel) — Nível 1",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Kamijutsu. Pré-requisitos: Kami Ninpou 4; Arte ou Espírito 9. Permite transformar o corpo inteiro e as roupas em milhares de folhas de papel; cada nível deve ser comprado separadamente, como evolução da aptidão. Ganha Pontos Kami (PK) iguais a 3x o Espírito (ou, opcionalmente, 3x a perícia Arte), uma quantidade inexata de papéis no corpo. Sempre que sofrer qualquer tipo de dano, pode retirá-lo dos PK em vez da Vitalidade; danos de fogo/Katon são dobrados; com PK em zero, o restante vai para a Vitalidade. Os benefícios têm duração permanente, mas só são recebidos enquanto possuir chakra ou PK; pode desativar voluntariamente como ação livre, perdendo todos os PK do momento, e reativar requer a Revitalização dos Papéis (ação padrão, cada 1 ponto de chakra recupera 3 PK). Kami Ninpou melhorado: recebe os efeitos permitidos Algemar, Orbe, Barreira e Prisão de Água (Suiton), e o Kami Ninpou recebe +1 de bônus de dano e +1 nível de dificuldades nos efeitos (cumulativos com os originais do poder); pode usar as técnicas a partir dos papéis do próprio corpo. Intocável: quando imobilizado por qualquer prisão física (cordas, celas, Agarrar), pode usar uma ação padrão para se transformar em papel e escapar imediatamente, sem testes, voltando ao normal depois. Restrição de Tempo: os benefícios não são afetados por Técnica Acelerada.",
      "fonte": "H1 p. 60-61"
    },
    {
      "id": "shikigamiNoMaiNivel2",
      "nome": "Shikigami no Mai (Dança dos Espíritos de Papel) — Nível 2",
      "nivel": 2,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": [
        {
          "id": "afastarSeguro",
          "nome": "Afastar Seguro",
          "custoPk": 4,
          "acao": "Livre",
          "descricao": "Desloca-se com a ação de movimento para se afastar de um inimigo corpo a corpo sem receber ataque oportuno (H1 p. 61)."
        }
      ],
      "descricao": "Aptidão restrita do Kamijutsu (evolução). Pré-requisito: Kami Ninpou 6. Interação Elemental melhorada: o Kami Ninpou não possui mais desvantagem elemental contra Katon, e os danos de fogo/Katon não são dobrados contra o usuário. Papéis Sensores: ao se transformar inteiramente em papéis, pode se espalhar pelo ambiente, com todos os papéis funcionando como 'olhos'; usa esta técnica como a aptidão Sensor (Limitado), sendo os papéis o meio de rastreio. Imunidade do Anjo: deve ser ativada no turno com uma ação padrão e mantida por concentração; o usuário pode se transformar em papel imediatamente antes de receber qualquer ataque físico, ficando totalmente imune ao seu dano, com exceção de danos e técnicas de fogo/Katon e Suiton; se receber dano desses tipos, a concentração é automaticamente cancelada e fica lento até o fim do próximo turno. Afastar Seguro: ao custo de 4 Pontos Kami e uma ação livre, pode se deslocar com sua ação de movimento para se afastar de um inimigo corpo a corpo sem receber ataque oportuno.",
      "fonte": "H1 p. 61"
    },
    {
      "id": "anjoDePapel",
      "nome": "Anjo de Papel",
      "nivel": 5,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": [
        {
          "id": "voar",
          "nome": "Voar (criar as asas)",
          "custoPk": 2,
          "acao": "Parcial",
          "descricao": "Cria as asas, adquirindo a perícia Voo com nível igual ao valor de Espírito (ou Arte). Duração Sustentada (H1 p. 59)."
        },
        {
          "id": "vooRapido",
          "nome": "Voo Rápido",
          "custoPk": 1,
          "acao": null,
          "descricao": "Realiza a manobra Corrida substituindo a perícia Atletismo por Espírito (ou Arte) no teste (H1 p. 59)."
        }
      ],
      "descricao": "Efeito Kami Ninpou de nível 5. Pré-requisito: Shikigami no Mai (aptidão). Alcance Pessoal; duração Sustentada. Consiste na manipulação dos papéis do corpo para criação de asas, normalmente usando os papéis da parte inferior do corpo ('destruindo' as pernas). Voar: ao custo de 2 Pontos Kami e uma ação parcial, cria as asas, adquirindo a perícia Voo com nível igual ao valor de Espírito (ou Arte). Voo Rápido: ao custo de 1 Ponto Kami, realiza a manobra corrida substituindo a perícia Atletismo por Espírito (ou Arte) no teste. Flechas: pode usar o efeito Flechas Nv 3 (mesmo que não o possua) sempre que estiver utilizando suas asas, seguindo todos os parâmetros e regras do efeito. O livro não informa ação nem custo de chakra fixos para o efeito em si (usa 'ver texto').",
      "fonte": "H1 p. 59"
    },
    {
      "id": "julgamento",
      "nome": "Julgamento",
      "nivel": 6,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Kami Ninpou de nível 6. Pré-requisitos: Anjo de Papel; Shikigami no Mai nível 2 (aptidão). Alcance comum do poder; alvo uma criatura; dano por sufocamento (ver texto); duração Concentração. O usuário desfaz o corpo em papéis e envolve completamente o corpo de um alvo; o alvo fica indefeso e sofre sufocamento, com dano fixo igual ao dano base comum do poder. Só pode ser usada em alvo de tamanho médio ou inferior que seja capanga ou que já esteja indefeso ou impedido. Em seu turno, a vítima pode tentar escapar com uma ação padrão e um teste de Força, com dificuldade comum do poder. Com exceção da cabeça, todo o corpo é transformado em papel para esta técnica, mas o usuário recebe os benefícios da Imunidade do Anjo (ver Shikigami no Mai nível 2). Se a vítima for alvo de um ataque ou técnica de fogo/Katon ou Suiton, o usuário também sofre dano, com Grau 2, e o efeito é imediatamente cancelado. Evoluções: Julgamento Nv 9 — pode usar o efeito em mais alvos, 1 para cada 2 níveis do poder, ou em um único alvo não-capanga, mesmo que não esteja indefeso. O livro não informa custo de chakra para este efeito.",
      "fonte": "H1 p. 59"
    },
    {
      "id": "emissarioDivino",
      "nome": "Emissário Divino",
      "nivel": 10,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": [
        {
          "id": "primeiroEstagio",
          "nome": "Primeiro Estágio",
          "custoPk": 10,
          "acao": "Completa",
          "descricao": "Manipula todo o ambiente, transformando-o em bilhões de papéis; técnica de concentração. Se for interrompido até a conclusão do segundo estágio, a técnica é desfeita (H1 p. 59–60)."
        },
        {
          "id": "segundoEstagio",
          "nome": "Segundo Estágio",
          "custoPk": 12,
          "acao": "Completa",
          "descricao": "Cria em cada papel um selo explosivo; a técnica se torna sustentada (H1 p. 59–60)."
        },
        {
          "id": "explosaoFinal",
          "nome": "Explosão Final",
          "custoPk": 0,
          "acao": "Padrão",
          "descricao": "Ativa o efeito da técnica; todos dentro do raio são considerados indefesos e o dano é considerado um Golpe de Misericórdia; o usuário também é pego na explosão, sofrendo dano com Grau 3; as explosões ignoram qualquer nível de dureza. Sem custo em PK — só os estágios pagam (10 + 12 PK) (H1 p. 59–60)."
        }
      ],
      "descricao": "Efeito Kami Ninpou de nível 10. Pré-requisitos: Fuuinjutsu 8; Anjo de Papel; Shikigami no Mai nível 2 (aptidão). Alcance comum do poder; área de efeito: círculo com o triplo do tamanho comum do poder, ao redor do usuário; dano 2 por nível do Poder; duração Instantânea. Consiste na transformação do ambiente em bilhões de papéis e na utilização de fuuinjutsu para criar um selo explosivo em cada um deles; é uma técnica em partes e uma faca de dois gumes, pois causa danos severos ao usuário também. Primeiro Estágio: com uma Ação Completa, manipula todo o ambiente, transformando-o em bilhões de papéis; é uma técnica de concentração com custo de 10 Pontos Kami; se for interrompido até a conclusão do segundo estágio, a técnica é desfeita. Segundo Estágio: com outra Ação Completa, cria em cada papel um selo explosivo; a técnica se torna sustentada e possui custo de 12 Pontos Kami. Explosão Final: com uma Ação Padrão, ativa o efeito da técnica; a pressão das explosões faz com que todos dentro do raio sejam considerados indefesos e o dano seja considerado um Golpe de Misericórdia; o usuário também é pego na explosão, sofrendo dano com Grau 3; as explosões ignoram qualquer nível de dureza. O livro não informa ação nem custo de chakra fixos para o efeito em si (usa 'ver texto').",
      "fonte": "H1 p. 59-60"
    }
  ],
  "nintaijutsu": [
    {
      "id": "nintaijutsuPoder",
      "nome": "Nintaijutsu",
      "nivel": null,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder do Nintaijutsu. Pré-requisitos: Força 2; Velocista e Ataque em Movimento (aptidões). A combinação de Raiton e capacidade física dá origem a um dos estilos mais rápidos e perigosos. Os efeitos são escolhidos seguindo as mesmas regras do poder Ninpou, mas somente os efeitos constantes neste poder (nunca os efeitos de Ninpou); se um efeito der mais de uma opção de uso, o usuário escolhe qual será aplicado. Restrições de aptidão: Nintaijutsu não é afetado por qualquer aptidão de técnica; com exceção do Força Bruta, nenhum efeito pode ser usado com aptidões de manobra, e os danos dos efeitos não são afetados por aptidões de combate. Custo de chakra: segue as mesmas regras do poder Ninpou. Danos dos efeitos: iguais ao nível usado do poder + 1/2 do atributo Força (arredondado para cima), o dano comum do poder; se o efeito possuir um dano específico, usa-se ele no lugar do comum. Resistir a efeitos: a dificuldade dos testes de resistência é 7 + nível usado do poder + 1/2 do atributo Força (arredondado para cima). Alcance: Toque; o poder é usado em combate corpo a corpo, com testes de CC. Alvo e duração: todos os efeitos são ataques corporais de um único alvo e duração instantânea (exceto Hell Stab, que segue a regra de Lâmina de Raios). Avanço Rápido: alguns efeitos precisam de um avanço rápido — o personagem precisa se deslocar no mínimo 10m para atacar o inimigo e, depois, pode finalizar o movimento percorrendo o que sobrar de seu deslocamento máximo; o avanço rápido é uma ação completa e segue as regras da aptidão Ataque em Movimento; não é possível realizar curva ou desvio durante o avanço; se estiver acelerado, pode usar a finta acelerada durante o avanço rápido.",
      "fonte": "H1 p. 61-62"
    },
    {
      "id": "forcaBruta",
      "nome": "Força Bruta",
      "nivel": 1,
      "acao": "Padrão",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 1. Ataca com força bruta e velocidade, entregando golpes rápidos para destruir o oponente num só ataque. Quando ataca com este efeito, recebe os benefícios da aptidão Punho de Ferro (logo, o ataque não usa o dano comum do poder). Este efeito pode receber bônus de dano (como Dano Extra) e pode ser usado com aptidões de manobra.",
      "fonte": "H1 p. 62"
    },
    {
      "id": "elbow",
      "nome": "Elbow",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 2. Com uma cotovelada ultrapotente, envia o inimigo para longe. Consiste num ataque desarmado com Força Bruta e sem qualquer aptidão de manobra. Quando o alvo é atingido, deve ser bem-sucedido num teste de Vigor (Dif padrão +2) para não ser arremessado pela distância de 5m + 1m por Força (o inimigo não fica caído). Evoluções: Elbow Nv 5 — mesmo que o alvo passe no teste de Vigor, ele ainda é afastado pela metade da distância do efeito.",
      "fonte": "H1 p. 63"
    },
    {
      "id": "straight",
      "nome": "Straight",
      "nivel": 3,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 3. Após correr em super velocidade, ataca com um soco reto contra o oponente. Realiza um avanço rápido e ataca causando dano comum do poder. Quando o alvo é atingido, deve ser bem-sucedido num teste de Vigor para não ser arremessado pela distância de 10m + 2m por Força, ficando caído. Evoluções: Straight Nv 6 — recebe +2 em Agilidade no teste de finta acelerada durante seu avanço rápido.",
      "fonte": "H1 p. 63"
    },
    {
      "id": "lariat",
      "nome": "Lariat",
      "nivel": 4,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 4. Ataque realizado após percorrer certa distância, pegando impulso para desferir um golpe de tremenda força com o antebraço. Realiza um avanço rápido e ataca causando dano comum do poder com +1 de bônus de dano. Após o ataque, é obrigado a continuar correndo por pelo menos mais 5m antes de parar; caso não haja deslocamento bastante, o efeito não pode ser utilizado. Evoluções: Lariat Nv 8 — o ataque recebe +1 de bônus de dano para cada 5m deslocados antes do ataque, até um máximo de +3 de dano.",
      "fonte": "H1 p. 63"
    },
    {
      "id": "hellStab",
      "nome": "Hell Stab",
      "nivel": 5,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 5. Pré-requisito: Armadura de Raios (aptidão). Concentra uma quantidade considerável de chakra elétrico apenas nas pontas dos dedos de uma única mão e, em seguida, executa um movimento de impulso, perfurando o alvo e sobrepujando qualquer defesa que ele possua. O nível de perfuração aumenta conforme a quantidade de dedos usados: concentrar chakra em somente um único dedo torna a técnica altamente letal. Possui o mesmo funcionamento da Lâmina de Raios Nv 5, porém utilizando a Força como atributo no cálculo de dano. Evoluções: Hell Stab Nv 7 — mesmo funcionamento da Lâmina de Raios Nv 7; Hell Stab Nv 9 — mesmo funcionamento da Lâmina de Raios Nv 9, e recebe gratuitamente os benefícios da aptidão Domínio do Raio para este efeito. O livro não informa a ação deste efeito (usa 'ver texto').",
      "fonte": "H1 p. 63-64"
    },
    {
      "id": "guillotineDrop",
      "nome": "Guillotine Drop",
      "nivel": 7,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 7. Após um salto, martela o alvo com um chute de cima para baixo, usando o calcanhar. Causa o dano comum do poder e o alvo atingido deve ser bem-sucedido num teste de Vigor para não ser esmagado contra o chão, ficando atordoado e caído por 1 turno.",
      "fonte": "H1 p. 64"
    },
    {
      "id": "lingerBomb",
      "nome": "Linger Bomb",
      "nivel": 9,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 9. Agarra o oponente e o arremessa no chão com potência brutal, aniquilando-o por completo. Realiza um teste de Agarrar contra o alvo; se bem-sucedido, imediatamente o joga para baixo e causa dano comum do poder, porém com o atributo Força integral, sem divisão. Em contrapartida, esse efeito não recebe bônus de dano de qualquer tipo (mesmo que venha de um aumento de Força, como do Hachimon 1).",
      "fonte": "H1 p. 64"
    },
    {
      "id": "reverseChop",
      "nome": "Reverse Chop",
      "nivel": 10,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Nintaijutsu de nível 10. Após um salto, martela o alvo com um golpe forte com a mão, de cima para baixo, enterrando o alvo no solo. Segue as mesmas regras do Guillotine Drop, mas a potência do golpe ampliada pelo salto é muito maior, garantindo que esse efeito nunca cause menos que Grau 3 de dano.",
      "fonte": "H1 p. 64"
    },
    {
      "id": "armaduraDeRaiosNivel1",
      "nome": "Armadura de Raios — Nível 1",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Nintaijutsu (cada nível deve ser comprado separadamente, como evolução da aptidão). Pré-requisitos: Nintaijutsu 5, Espírito 6. Cobre o corpo com uma armadura elétrica que protege e estimula o sistema nervoso, tornando-o extremamente rápido. Ativar custa 4 pontos de chakra e uma ação parcial. Adquire 1 ponto de dureza de corpo, recebe +5 metros de deslocamento e se torna acelerado. Os benefícios têm duração sustentada e são cumulativos com outros bônus de deslocamento (como Velocista). Enquanto usar esta aptidão, todos os seus ataques corporais são considerados sob o efeito Energizar pelo elemento Raiton, aplicando-se as regras de vantagem e desvantagem elemental. Defesa Ativa: pode elevar a dureza da armadura instantaneamente para se defender; é uma manobra de Defender com Técnica na qual, em vez do LM no teste de defesa, usa-se o nível de CC, incluindo o benefício da aptidão Especialista (se houver). A Defesa Ativa custa 2 pontos de chakra e uma ação de movimento; se bem-sucedido, adquire dureza de corpo extra igual ao nível de Espírito, até o final do turno do inimigo que o atacou.",
      "fonte": "H1 p. 64-65"
    },
    {
      "id": "armaduraDeRaiosNivel2",
      "nome": "Armadura de Raios — Nível 2",
      "nivel": 2,
      "acao": "Aptidão",
      "custoChakra": 6,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Nintaijutsu (evolução). Pré-requisitos: Nintaijutsu 6, Espírito 9. Por 6 pontos de chakra, adquire 2 pontos de dureza de corpo, recebe +10 metros de deslocamento e se torna acelerado. Seus efeitos com Nintaijutsu recebem +1 de bônus de dano e a armadura passa a ter duração contínua.",
      "fonte": "H1 p. 65"
    },
    {
      "id": "armaduraDeRaiosNivel3",
      "nome": "Armadura de Raios — Nível 3",
      "nivel": 3,
      "acao": "Aptidão",
      "custoChakra": 8,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Nintaijutsu (evolução). Pré-requisitos: Nintaijutsu 8, Espírito 14. Por 8 pontos de chakra, adquire 3 pontos de dureza de corpo, recebe +15 metros de deslocamento e se torna acelerado. Seus efeitos com Nintaijutsu recebem +2 de bônus de dano e usar a Defesa Ativa passa a ser uma ação livre.",
      "fonte": "H1 p. 65"
    }
  ],
  "rinnegan": [
    {
      "id": "rinneganAptidao",
      "nome": "Rinnegan",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. O usuário possui o Rinnegan, o poderoso doujutsu que concede a capacidade de usar qualquer um dos cinco elementos básicos de Ninjutsu; está ativo permanentemente. Doujutsu Permanente: por estar sempre ativo, reduz o chakra total do personagem em 10%. Visão de Chakra: distingue o chakra pela cor, permitindo identificar quando um oponente utiliza um jutsu, por mais oculto que seja, e identificar se uma pessoa está presa em um genjutsu ou se um jutsu está afetando uma área ou criatura. Medir Poder: ver o chakra de uma criatura permite medir sua força aproximada, ou seja, o nível de sua ficha. Distinguir Chakra: diferencia cada criatura pela sua assinatura de chakra. Transformações da Natureza: pode utilizar os cinco elementos básicos comprando apenas o poder Ninpou, anotado na ficha com o nome Rinne Ninpou; no meio de um combate e antes de usar o poder naquele turno, é possível alterar a propriedade da natureza de chakra com uma ação parcial. Isso permite usar qualquer efeito selecionado para o Rinne Ninpou como se fosse outro poder elemental, recebendo todas as suas propriedades (bônus de dano, dureza, alcance...), mas somente para efeitos que também sejam permitidos dentro do elemento (ex.: não pode usar o efeito Barreira do Rinne Ninpou transformando em Katon, pois Barreira não está na lista de efeitos permitidos deste elemento); isso não permite adquirir efeitos exclusivos de elementos. Pode alterar o elemento mantendo sustentado algum efeito do Rinne Ninpou de elemento diferente (ex.: manter um Energizar Katon sustentado e trocar o elemento para Suiton e usar Flechas); o mesmo vale para efeitos de duração contínua ou permanente, mas não para efeitos por concentração. Pode usar o nível de Rinne Ninpou para cumprir pré-requisitos de poderes elementais (como as aptidões de Domínio, incluindo o Domínio Ninpou). Se uma aptidão de combate ou benefício afeta o Rinne Ninpou (como Maestria), o benefício serve também para as Transformações da Natureza; o contrário não ocorre. O Kage Bunshin do Clone Verdadeiro pode utilizar o Rinne Ninpou e suas transformações da natureza.",
      "fonte": "H1 p. 65-67"
    },
    {
      "id": "shurado",
      "nome": "Shuradō (Caminho Asura)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 12; Mecanismos 12. Permite alterar o próprio corpo para conjurar braços mecanizados e vários armamentos mecânicos. Membros Adicionais: com uma ação de movimento e 6 pontos de chakra, pode criar até quatro braços adicionais pela duração da cena; enquanto estiver com esses braços, não pode ser flanqueado quando se defende por Bloqueio. Quando usa Ataque Múltiplo, pode usar a manobra Agarrar em todos os ataques divididos; pode atacar um inimigo agarrado com os braços livres, por socos ou com o Arsenal Humano, num único ataque como ação livre, somente contra o alvo já agarrado, sem manobras ou aptidões e com o dano base reduzido à metade. Arsenal Humano: requer Rinne Ninpou nível 6; o usuário tem um arsenal de armas dentro do corpo (lâminas, serras, mísseis e um canhão de chakra). Na prática, usa o poder Rinne Ninpou substituindo o atributo Espírito pela perícia Mecanismos nos cálculos de parâmetros; as técnicas do Arsenal Humano não utilizam selos de mão e não são afetadas pela aptidão Impedir Selos; com exceção do canhão de chakra (que pode ser simulado pelos efeitos Sopro Destrutivo ou Míssil, por exemplo), os ataques do Arsenal Humano não são afetados por efeitos de drenagem de chakra (como a arma especial Samehada).",
      "fonte": "H1 p. 67"
    },
    {
      "id": "jigokudo",
      "nome": "Jigokudō (Caminho Naraka)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 12; Espírito 12. Concede a capacidade de invocar e controlar o Rei do Inferno, com capacidades de interrogar vítimas e reparar corpos danificados (ver Gedō). Invocar: com uma ação de movimento e 6 pontos de chakra, invoca o Rei do Inferno. Interrogar: com uma ação padrão, toca uma vítima indefesa e começa a interrogá-la na presença do Rei do Inferno; pode fazer qualquer pergunta, respondida livremente pela vítima; depois das respostas, o Rei do Inferno abre a boca, libera braços roxos e força a aparição da energia vital da vítima em forma de língua alongada, agarrada pelos braços para iniciar o julgamento. Se a pessoa estiver mentindo ou se recusar a responder, deve fazer um teste de Vigor, Dif 9; falhando, o Rei do Inferno remove a língua e a consome, matando-a; se disser a verdade ou for bem-sucedida no teste, é poupada, embora deixada na condição exausto; mesmo passando no teste, o usuário saberá que ela estava mentindo. Capangas falham automaticamente neste teste de Vigor.",
      "fonte": "H1 p. 67-68"
    },
    {
      "id": "ningendo",
      "nome": "Ningendō (Caminho Humano)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 7,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 14; Concentração 12. Permite ler a mente do alvo colocando a mão sobre sua cabeça ou tórax, extraindo qualquer informação desejada; ao usar a técnica, inevitavelmente puxa a alma do alvo para fora do corpo, causando sua morte. Restrição: somente em alvos indefesos. Usar a técnica é uma ação completa, custa 7 pontos de chakra e tem duração por concentração. No turno de uso e em cada turno seguinte, o alvo faz um teste de Espírito, Dif 9 + Concentração do usuário; a cada falha, o usuário aprende um fato aleatório recente sobre a vítima; no quarto turno, o alvo faz um teste adicional de Vigor, Dif 9; se falhar, morre e o usuário tem acesso a uma informação específica de sua escolha. Capangas falham automaticamente em todos os testes. Dano: a cada turno, o alvo sofre dano fixo igual ao nível de Concentração do usuário.",
      "fonte": "H1 p. 68"
    },
    {
      "id": "gakido",
      "nome": "Gakidō (Caminho Preta)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 14; Espírito 14. Concede a capacidade de absorver todas as formas de chakra, incluindo a maioria dos ninjutsus. Usar esta aptidão não custa chakra, mas o usuário não recebe os pontos de chakra absorvidos. Absorver Técnica (Fūjutsu Kyūin): cria uma barreira luminosa ao redor de si que permite absorver chakra em qualquer direção; pode absorver qualquer quantidade de chakra direcionada na forma de ataque, desde que o custo de chakra da técnica absorvida não seja maior que metade do Espírito. É uma técnica defensiva usada como reação, exigindo teste de LM contra o teste de ataque do oponente; uma vez absorvida, a técnica é desfeita. Absorver Chakra: absorve chakra diretamente de um ser vivo, exigindo que a vítima esteja indefesa; é uma ação padrão com duração por concentração e absorve por turno uma quantidade de chakra igual à metade do Espírito. Cura de Ferimentos: ao absorver chakra por qualquer uso desta aptidão, pode curar instantaneamente qualquer ferimento permanente que possuir (como lesões musculares e em articulações, mas não membros perdidos). Absorvendo Chakra Senjutsu: caso absorva chakra de técnicas ou alvos sob efeito do Senjutsu, seu corpo instantaneamente se transformará em pedra caso não possua este poder.",
      "fonte": "H1 p. 68-69"
    },
    {
      "id": "chikushodo",
      "nome": "Chikushōdō (Caminho Animal)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 16; Rinne Ninpou 7. Recebe gratuitamente o poder Kuchiyose, com nível sempre igual ao do poder Rinne Ninpou, para invocar uma grande variedade de criaturas. Diferentemente das invocações convencionais, nenhuma invocação do Caminho Animal possui nível elevado de inteligência; são unicamente comandadas pelo usuário e obedecem a qualquer custo (lutando até a morte, se ordenado). A invocação segue todas as regras do poder Kuchiyose versão Comum, com as regras exclusivas a seguir. Criaturas Especiais: o poder garante acesso a oito criaturas diferentes — Pássaro Bico-de-Broca, Cachorro Quimera, Camaleão Quimera, Panda, Touro, Crustáceo, Centopeia e Rinocerante — todas únicas (não se pode invocar 2 do mesmo tipo ao mesmo tempo); o tamanho mínimo de todas as invocações é Enorme. Invocação Numerosa: pode invocar todas as 8 criaturas ao mesmo tempo, no nível mais alto que o poder permitir, mas elas são consideradas capangas e falham em qualquer teste de Habilidade de Combate contra não-capangas. Divisão Animal: sempre que o Cachorro Quimera tiver a Vitalidade reduzida a zero, em vez de morrer ou desaparecer, divide-se em duas criaturas idênticas de tamanho inferior (como uma reinvocação, sem custo de chakra ou ações, diminuindo a categoria de tamanho em 1 nível), repetindo o processo; com 3 ou mais criaturas, aplica-se a regra de invocação numerosa; não pode se dividir abaixo de Médio (com Vitalidade zero nesse tamanho, morre, e as demais permanecem vivas). Camaleão Quimera: técnica Camuflagem — altera suas propriedades assumindo a tonalidade do ambiente (Camuflagem Total), mas é totalmente rastreável por técnicas oculares ou rastreios de chakra e precisa ficar imóvel para a camuflagem funcionar. Crustáceo: possui o poder Suiton e o ataque Ácido (efeito Sopro Destrutivo Nv 3; dano igual ao nível da criatura + 1/2 Espírito).",
      "fonte": "H1 p. 69-71"
    },
    {
      "id": "tendoLevitarAcelerar",
      "nome": "Tendō (Caminho Deva) — Levitar e Acelerar",
      "nivel": null,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 16; Rinne Ninpou 8. Permite a manipulação de forças atrativas e repulsivas sobre pessoas e objetos. Tempo de Descanso: ao utilizar qualquer técnica desta aptidão, para cada 5 pontos de chakra consumidos, é preciso aguardar 1 turno para voltar a utilizar qualquer técnica do Caminho Deva. Levitar: usa as forças de atração e repulsão para levitar; por 1 ponto de chakra, pode levitar até 1m por nível de Espírito, como ação de movimento; desfazer a levitação é uma ação livre; não permite deslocamento horizontal (somente para cima ou para baixo). Acelerar: ao usar a manobra corrida (perícia Atletismo), pode consumir 1 ponto de chakra como ação livre para usar a força de repulsão e aumentar a velocidade, ficando acelerado ao se mover dessa forma.",
      "fonte": "H1 p. 71-72"
    },
    {
      "id": "tendoRepelir",
      "nome": "Tendō (Caminho Deva) — Repelir (Shinra Tensei)",
      "nivel": null,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica do Caminho Deva (aptidão Tendō). A partir do corpo, o usuário repele forças, à sua volta ou em linha reta, de três formas. Repelir Reativo: protege contra ataques básicos (armados corpo a corpo ou à distância e desarmados); é uma reação defensiva que requer teste de LM, sem custo de chakra; se bem-sucedido, cria um campo gravitacional à sua volta, com diâmetro de 1m, que repele tudo que tentar entrar em contato. Repelir Defensivo: funciona como o Reativo, porém com uma ação de movimento e custo de chakra variável para fortalecer o campo e repelir até jutsus de alto nível; o campo cria uma força contrária de mesma intensidade, anulando o ataque, por isso o consumo de chakra deve ser obrigatoriamente o mesmo da técnica a ser defendida. Também pode afastar técnicas já sobre o corpo (como o efeito Algemar de Ninpou) ou mesmo as chamas do Amaterasu do Mangekyou Sharingan; fazer isso não requer testes, mas mantém as demais regras. Repelir Ofensivo: envia uma onda de repulsão em linha reta ou ao redor de si para atacar os inimigos, jogando-os a vários metros de distância; usa o efeito Míssil ou Onda Explosiva do poder Rinne Ninpou, com +4 de bônus de dano e Sucesso Automático por ser um ataque invisível (o Grau de Dano ainda deve ser rolado). Caso conheça a técnica ou seja atingido por ela pela segunda vez, o alvo tem direito às opções de defesa: usar o jutsu Kinobori para se fixar ao solo (1 ponto de chakra para cada 1 de dano base que seria causado; gastando menos, sofre a técnica integralmente); outra técnica que o fixe ao solo; um alvo com a aptidão Velocista pode acionar a manobra Corrida (Atletismo) em seu turno, e acertá-lo requer um teste de CD contra Esquiva (só contra o efeito Míssil); um alvo acelerado ou com a aptidão Deus do Trovão exige um teste de CD contra Esquiva. Pode usar o Repelir Ofensivo para dissipar os efeitos Nuvem (Ninpou), Névoa (Suiton) ou semelhantes, seguindo as regras de dureza imaginária.",
      "fonte": "H1 p. 72"
    },
    {
      "id": "tendoAtrair",
      "nome": "Tendō (Caminho Deva) — Atrair (Banshō Ten'in)",
      "nivel": null,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica do Caminho Deva (aptidão Tendō). Atrai objetos e criaturas na direção do corpo, com força quase impossível de ser resistida; o custo de chakra varia pelo tamanho do alvo: Pequeno +1, Médio +3, Grande +5, Enorme +7, Imenso +9. Atrair Objetos: com a ação parcial, atrai qualquer objeto dentro de um alcance igual a 10m +2m por nível de Espírito; para atrair mais de um objeto na mesma ação, todos devem estar próximos e considera-se a categoria de tamanho de todos juntos (ex.: uma kunai é Pequena, mas um conjunto de várias pode ser Médio); não requer testes caso o objeto não esteja no poder de alguma criatura; se uma pessoa tentar impedir a atração, deve ser bem-sucedida num teste de LM contra Dif 9 + CD do usuário (impedindo com uma técnica) ou num teste de Força contra Dif 5 + CD (impedindo com força). Atrair Criaturas: com a ação padrão, atrai uma criatura dentro do mesmo alcance; é invisível e seu uso é Sucesso Automático, mas caso conheça a técnica ou seja atingido por ela pela segunda vez, o alvo tem direito às mesmas opções de defesa do Repelir Ofensivo. Uma criatura atraída fica indefesa até o final do turno do usuário.",
      "fonte": "H1 p. 73"
    },
    {
      "id": "gedoReceptor",
      "nome": "Gedō (Caminho Externo) — Receptor de Chakra e Obstruir Chakra",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (Caminho do Rinnegan). Pré-requisitos: Rinnegan; Ocultismo 18; Espírito 18. Concede a capacidade de controlar a vida e a morte e amplia as capacidades dos demais caminhos. Receptor de Chakra: com uma ação parcial e 1 ponto de chakra, cria um receptor de chakra a partir da mão — uma haste negra pontiaguda, usável como arma de perfuração (arma simples, leve, dano de arma 2, crítico 15-16, dureza 1 por nível de Espírito); a haste funciona como receptor de sinais de chakra de alta frequência, permitindo enviar chakra para uma pessoa (viva ou morta) que tenha a haste presa no corpo. Obstruir Chakra: com uma ação padrão e 8 pontos de chakra, envia chakra para uma vítima perfurada pelo receptor, deixando-a paralisada enquanto tiver receptor no corpo, sem testes; perfurar um alvo com o receptor requer um acerto crítico, mas é sucesso automático caso a vítima já esteja perfurada por outra haste; com uma ação completa e um teste bem-sucedido de Vigor (Dif 9 + Espírito), a vítima pode se recuperar momentaneamente da paralisia e retirar a haste (teste não permitido com mais de uma haste no corpo); um aliado retira a haste com uma ação padrão, sem testes.",
      "fonte": "H1 p. 73"
    },
    {
      "id": "gedoReanimacao",
      "nome": "Gedō (Caminho Externo) — Reanimação e Transmissão Visual",
      "nivel": null,
      "acao": "Ver Texto",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica do Caminho Externo (aptidão Gedō). Reanimação: controla até 6 cadáveres diferentes, colocando neles vários receptores de chakra espalhados pelos corpos; os cadáveres são literalmente trazidos de volta à vida, esteticamente comparáveis a qualquer pessoa viva, mas sem consciência própria, funcionando como extensão do usuário (falando e agindo como ele). Possuem a mesma ficha que tinham em vida, com penalidade de -3 de precisão em todos os testes e sem acesso a seus poderes e aptidões; no lugar, o usuário pode copiar para cada corpo uma das outras seis aptidões de Caminho (Shuradō, Jigokudō, Ningendō, Gakidō, Chikushōdō e Tendō), além do poder necessário para usá-la (como Rinne Ninpou ou Kuchiyose); cada corpo usa uma aptidão de Caminho como se fosse o próprio usuário. Os reanimados agem na iniciativa original do usuário; ações e custos de chakra são consumidos pelo próprio corpo, considerado um novo personagem (não um Parceiro); não evoluem (para um corpo melhor, é preciso substituí-lo por outro cadáver humano de nível mais alto), não podem ser curados ou revividos e precisam ser substituídos quando a Vitalidade é zerada (exceto pela cura do Caminho Naraka Maior). Enquanto controla os corpos, o usuário deve se manter concentrado e imóvel, ficando indefeso; é recomendado manter-se distante e escondido; a distância máxima de controle é 30 km. Caso um ninja com habilidade de sensor seja perfurado com um receptor de chakra, ele pode rastrear a frequência de transmissão até o usuário, descobrindo seu esconderijo. Transmissão Visual: todos os corpos reanimados e todas as invocações do Caminho Naraka e do Caminho Animal possuem a aparência do Rinnegan nos olhos; todos possuem visão compartilhada entre si e com o usuário; desde que pelo menos um veja a origem do ataque, o usuário, as invocações e os corpos não recebem ataques surpresa, não podem ser flanqueados nem fintados (exceto pela finta super-acelerada).",
      "fonte": "H1 p. 73-74"
    },
    {
      "id": "gedoCaminhosMaiores",
      "nome": "Gedō (Caminho Externo) — Caminhos Maiores",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnicas ampliadas do Caminho Externo (aptidão Gedō). Caminho Animal Maior: pode usar o corpo reanimado do Caminho Animal para invocar os demais corpos reanimados. Caminho Deva Maior — Repelir: pode usar o Repelir Ofensivo como uma ação completa, duplicando o custo de chakra e dobrando todos os seus parâmetros (dano base, alcance, área de efeito...). Caminho Deva Maior — Atrair (Chibaku Tensei): com uma ação completa e 10 pontos de chakra, cria uma pequena bola de gravidade escura, levada até 75m de altura; ativando o campo de atração, a bola atrai tudo que existir num alcance de 100m; a técnica é mantida por concentração e, a cada turno, conforme objetos, criaturas e pedras são atraídos, sua categoria de tamanho aumenta em 1 nível (de Pequeno até Incrível); o usuário não realiza testes; criaturas no alcance que tentarem resistir devem fazer um teste de sua habilidade ou técnica defensiva contra Dif 11 + CD do usuário, sem poder se defender com as reações básicas (Esquiva, Antecipar ou Bloqueio); falhando, ficam indefesas, presas entre os escombros da esfera; enquanto não atingir o tamanho máximo, a bola tem dureza zero e 5 pontos de absorção por nível de Espírito; ao atingir Incrível, a atração termina, transformando-se num grande planetoide de duração sustentada, e as criaturas presas passam a sofrer sufocamento; a única forma de libertá-las é destruir o planetoide, todo ou em parte (dureza zero e 10 pontos de absorção por nível de Espírito); quando a absorção é zerada, a técnica é quebrada, todas as criaturas presas são libertadas e todos os objetos atraídos começam a cair do céu, atingindo todos abaixo num diâmetro de 100m; as criaturas têm direito a um teste de Agilidade ou Prontidão, Dif 27, para escapar dos pedregulhos; falhando, sofrem 40 de dano fixo.",
      "fonte": "H1 p. 74-75"
    },
    {
      "id": "gedoNarakaMaior",
      "nome": "Gedō (Caminho Externo) — Caminho Naraka Maior",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica do Caminho Externo (aptidão Gedō). Requer Ocultismo 20; Espírito 20. Com uma ação completa, o usuário faz o Rei do Inferno soltar sua língua e agarrar um dos corpos reanimados; o corpo é levado para dentro de sua boca, onde é instantaneamente curado. Para cada 1 ponto de chakra, recuperam-se 3 pontos de Vitalidade, sendo o máximo igual ao valor do Espírito. Pode manter o corpo dentro da boca do Rei do Inferno por concentração para aplicar a cura a cada turno.",
      "fonte": "H1 p. 75"
    },
    {
      "id": "gedoCaminhoDaVida",
      "nome": "Gedō (Caminho Externo) — Caminho da Vida",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica do Caminho Externo (aptidão Gedō). Requer Ocultismo 20; Espírito 20. O usuário é capaz de devolver a vida a todos aqueles que foram mortos recentemente por ele, ou escolher um único alvo e devolvê-lo à vida; para isso, deve dar sua vida em troca. É necessário ter pelo menos 1 ponto de chakra para usar a técnica, que é uma ação completa e não requer testes.",
      "fonte": "H1 p. 75"
    },
    {
      "id": "gedoMazo",
      "nome": "Gedō (Caminho Externo) — Gedō Mazō (Estátua Demoníaca)",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": 10,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica do Caminho Externo (aptidão Gedō). Requer Ocultismo 20; Espírito 20. Uma estátua capaz de selar almas e até mesmo o poder das grandes bijuus. É invocada com uma ação completa e 10 pontos de chakra e permanece em cena por concentração; possui tamanho incrível, dureza zero e 200 de absorção. Após invocá-la, o usuário faz com que ela comece a varrer a alma de todos os presentes a até 100m de distância; este ataque é um sucesso automático que causa morte instantânea. Utilizar essa técnica causa debilitação ao usuário, que fica indefeso permanentemente até receber tratamento médico, ainda sendo capaz de agir em combate; usar a técnica enquanto ainda não for tratado é uma falha automática e causa a morte do personagem.",
      "fonte": "H1 p. 75"
    }
  ],
  "senninka": [
    {
      "id": "senninkaNivel1",
      "nome": "Senninka — Nível 1: Primeiro Estágio",
      "nivel": 1,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito Senninka (Transformação Eremita). Alcance Pessoal; ação ver texto; duração Contínua; tipo Ninjutsu; subtipo Kekkei Genkai. Kekkei genkai instintiva que permite absorver e usar energia da natureza sem treinamento em Senjutsu; é um modo diferenciado do Senjutsu, com regras próprias — não deve ser usado junto com o Senjutsu nem adicionar suas regras aqui. Quando ativado, manchas escuras cobrem o corpo do usuário; quanto maior a porcentagem do poder usado, mais coberto fica o corpo. Liberação: usar até metade do nível do poder é uma ação parcial; liberar acima disso requer uma ação de movimento; duração contínua. Custo: ativar custa 1 ponto de chakra por nível liberado; receber um dos bônus custa 1 ponto de chakra adicional por benefício recebido. Porcentagens por nível: cada nível do poder representa 25% do selo (o Primeiro Estágio pode ser usado a 100% no nível 4). Bônus por nível: pode-se gastar 1 ponto de chakra para receber um dos bônus a seguir, sem gastar mais de 1 ponto para receber o mesmo bônus mais de uma vez, mas podendo gastar mais pontos para receber bônus diferentes ao mesmo tempo, até o limite de 1 bônus por nível do poder (máximo de 4); os bônus de chakra duram 1 cena e os demais duram até o início do turno seguinte; usar qualquer bônus é uma ação livre. Bônus: Força +4 (não cumulativo com o bônus de dano de base abaixo); Dano Base +2 para um ataque do poder Senninka (incluindo Energizar); Precisão de Ataque +1 para CC ou técnica do poder Senninka; Precisão de Defesa +1; Dificuldades de Técnicas +1 para o poder Senninka; Dureza de Corpo +1. Surto Homicida: pela constante absorção da energia da natureza, o portador tem instabilidade mental, sentindo esporadicamente impulsos súbitos e incontroláveis de matar, mesmo sem usar ativamente o poder; ao entrar em combate, não para ou foge até que todos os inimigos estejam mortos; quando alguém maltrata ou fere alguém muito importante (aliado ou animal), também entra em surto e não para de lutar até o agressor estar morto; a critério do Mestre, outras situações de forte emoção também podem desencadear o surto. Jaula do Homicida: um personagem gentil que não goste de matar tende a procurar um aliado que lhe sirva de 'jaula' para parar seus instintos assassinos quando necessário (outro PJ ou PdM).",
      "fonte": "H1 p. 79-81"
    },
    {
      "id": "senninkaNivel5",
      "nome": "Senninka — Nível 5: Segundo Estágio",
      "nivel": 5,
      "acao": "Parcial",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito Senninka. Ao atingir nível 5 do poder, pode usar o Segundo Estágio: a aparência muda de forma ainda mais visível (pele mais escura, olhos negros com íris amarelas, cabelos crescem, às vezes mudando de cor). Liberação: ativar o Segundo Estágio é uma ação parcial, mas é necessário estar com o Primeiro Estágio completamente liberado antes. Custo: liberar o Segundo Estágio custa 2 pontos de chakra após a liberação completa do Primeiro Estágio. Benefícios: ao liberar o Segundo Estágio, escolhe um dos bônus originais do Primeiro Estágio para ativar e manter por duração contínua (custo da ativação do bônus já incluso na liberação do estágio); pode continuar a escolher mais outros quatro bônus por turno, seguindo as regras do Primeiro Estágio, com mais dois benefícios adicionados à lista: Acelerado; Chakra +3 por nível do Poder (1 vez por cena). Efeitos: pode modificar o próprio corpo, transformando mãos e braços em armas ou canhões de energia.",
      "fonte": "H1 p. 81"
    },
    {
      "id": "efeitosPermitidosSenninka",
      "nome": "Senninka — Efeitos Permitidos",
      "nivel": 1,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeitos do poder Senninka. O usuário recebe o efeito Canhão pelo nível 1 do poder e pode escolher um novo efeito para cada nível, pelas mesmas regras do Ninpou, mas o dano comum dos efeitos é diferente: 2x o nível usado do poder. Os efeitos podem ser usados também no Primeiro Estágio, por transformações parciais do corpo (desde que já tenha nível 5 no poder). Usar os efeitos não requer selos de mão, mas ainda requer os braços livres, com exceção do efeito Canhão, que pode ser usado também a partir de qualquer parte do tórax. Lista de efeitos permitidos: Canhão, Criar Arma, Orbe, Raio, Flechas, Energizar, Sopro Destrutivo e Míssil, além dos efeitos exclusivos a seguir (Corrente Nv 3 e Transferência Celular Nv 6).",
      "fonte": "H1 p. 81"
    },
    {
      "id": "corrente",
      "nome": "Corrente",
      "nivel": 3,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo do Senninka, de nível 3. Alcance Pessoal; duração Contínua. O usuário pode esticar o braço até 10m, o que permite realizar a manobra Agarrar à distância sem suas penalidades de precisão comuns (os testes da manobra ainda são feitos com CC e não são alterados).",
      "fonte": "H1 p. 81"
    },
    {
      "id": "transferenciaCelular",
      "nome": "Transferência Celular",
      "nivel": 6,
      "acao": "1 rodada",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo do Senninka, de nível 6. Alcance Toque. A partir da mão, faz surgir um apêndice semelhante a uma estaca fina e o insere no alvo; feito isso, pode absorver as células dessa pessoa, curando-se de qualquer tipo de ferimento e restaurando sua Vitalidade. Usar este efeito não requer testes, mas só é possível em alvos fora de combate; transfere toda a Vitalidade restante do alvo para seu corpo (mesmo valores negativos), matando-o no processo. Também pode fazer o inverso e doar Vitalidade para uma pessoa; isso só é possível em alvos compatíveis com o Juuinka (ver o poder mais adiante); pode transferir no máximo 15 pontos de Vitalidade e, no final do processo, seu corpo é reduzido de tamanho, como se tivesse rejuvenescido. A redução de tamanho não causa penalidades e é revertida assim que conseguir sugar a Vitalidade de algum alvo; não pode transferir células a uma pessoa enquanto não reverter seu tamanho, pois o corpo não terá células suficientes para mantê-lo vivo.",
      "fonte": "H1 p. 82"
    }
  ],
  "bakuton": [
    {
      "id": "demolicao",
      "nome": "Demolição",
      "nivel": 5,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Bakuton 5). Ao atacar com qualquer técnica Bakuton, as técnicas ignoram 2 pontos de dureza de qualquer objeto, barreira ou dureza imaginária alvo do usuário, exceto as criadas por outras técnicas de Bakuton, se o usuário desejar; não afeta durezas de corpo. Ao alcançar Bakuton 7, Demolição evolui e passa a ignorar 3 pontos de dureza. Nível 2: ao alcançar Bakuton 8, pode-se comprar novamente a aptidão; as técnicas Bakuton passam também a ignorar dureza de corpo e o usuário pode utilizar outras aptidões de técnica além de Demolição com suas técnicas Bakuton.",
      "fonte": "H2 p. 19"
    },
    {
      "id": "jiraiken",
      "nome": "Jiraiken (Punho de Mina Terrestre)",
      "nivel": 1,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "O usuário canaliza chakra explosivo nos golpes e o descarrega num ataque bem-sucedido (teste de CC contra a defesa inimiga). Dano: nível do Poder + 1/2 Espírito + 2; área de efeito: esfera de 1m de raio por nível de Espírito; todos na área têm direito a teste de defesa, mas recebem somente metade do dano. Usar em corpo a corpo não acarreta penalidade de combate próximo e o usuário nunca é afetado pela própria explosão. Custo de chakra: nível do Poder. Jiraiken 2 (requer nível 2): pode ser usado sem custo de chakra, mas o dano é dividido pela metade e sem área de efeito, sem acumular com qualquer benefício. Jiraiken 3 (requer nível 4): o dano em área passa a ser integral, caso o usuário deseje. Não é possível usar aptidões de técnica além de Demolição com esta técnica (salvo Demolição nível 2). Manobras permitidas: Ataque Poderoso, Chute Inverso, Derrubar Agressivo, Desarme Agressivo, Golpe Atemi, Golpe Caratê e Voadora.",
      "fonte": "H2 p. 19-20"
    },
    {
      "id": "enmaku",
      "nome": "Enmaku (Cortina de Fumaça)",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Com um golpe de explosão no ambiente, o usuário cria uma cortina de fumaça estratégica. Funciona igual ao efeito Névoa Nv 2 (Suiton), exceto que não possui desvantagem elemental alguma. Área: círculo de 30m de diâmetro + 3m por Espírito, com altura de 1m por Espírito; duração de turnos igual ao nível do Poder utilizado. Custo de chakra: nível do Poder. Enmaku 2 (requer nível 5): ao alcançar Bakuton 5, pode usar a técnica como a evolução Névoa Nv 5, desde que o nível do Poder utilizado seja no mínimo 5. Pré-requisito: aptidão Lutar às Cegas ou habilidade de sensor.",
      "fonte": "H2 p. 20"
    },
    {
      "id": "bakushou",
      "nome": "Bakushou (Palma Explosiva)",
      "nivel": 4,
      "acao": "Parcial ou Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "O usuário cria uma pequena explosão na palma da mão para uso defensivo. Funciona como uma barreira de chakra com dureza igual ao nível do Poder + 1/2 do Espírito, que se dissipa instantaneamente após o uso, empregada como manobra Defender com Técnica, usando o nível de CC com Bakuton (incluindo Maestria ou Especialista, se houver) em vez do LM no teste de defesa. Contra ataques corpo a corpo ou à distância, consome uma ação parcial; contra arma de arremesso, projétil ou técnica que poderia ser defendida por Bloqueio, se o dano for menor ou igual à dureza de Bakushou, o usuário pode redirecionar o ataque de volta ao atacante original (que tem direito a defesa contra o teste de CC de Bakushou), consumindo uma ação de movimento; o dano e o grau de dano do golpe rebatido são os do ataque original. Custo de chakra: nível do Poder.",
      "fonte": "H2 p. 20-21"
    },
    {
      "id": "jiraikenExplosaoAberta",
      "nome": "Jiraiken Explosão Aberta (Punho de Mina Terrestre Explosão Aberta)",
      "nivel": 5,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Explosão menos potente que detona mesmo sem conectar um ataque no oponente. Funciona igual ao efeito Ninpou Onda Explosiva, exceto que a jogada de ataque é feita com Combate Corporal (CC) e não é possível utilizar aptidões de técnica além de Demolição com esta técnica. Área: meia esfera ou círculo com 1m por nível de Espírito de raio; dano: nível do Poder + 1/2 Espírito + 2; dificuldade: nível do Poder + 1/2 Espírito + 9. Custo de chakra: nível do Poder. Evolução (requer nível 8): pode usar a técnica como a evolução Onda Explosiva Nv 8, desde que o nível do Poder utilizado seja no mínimo 8.",
      "fonte": "H2 p. 21"
    },
    {
      "id": "jiraikenExplosaoControlada",
      "nome": "Jiraiken Explosão Controlada (Punho de Mina Terrestre Explosão Controlada)",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Evolução da precisão e do controle do Bakuton: o usuário pode usar os efeitos Sopro Destrutivo e Míssil para o poder Bakuton, que evoluem para suas versões melhoradas conforme o poder Bakuton evolui (ganhando Sopro Destrutivo 7 com Bakuton 7, por exemplo); os danos, dificuldades e parâmetros são os determinados pela descrição desta técnica. Área: cone ou linha de 1m por nível de Espírito; dano: nível do Poder + 1/2 Espírito + 2; dificuldade: nível do Poder + 1/2 Espírito + 9. O ataque ainda é feito com Combate Corporal (CC) contra a defesa de todos na área, sem penalidades de combate próximo ou teste de concentração. Custo de chakra: nível do Poder. Não é possível utilizar aptidões de técnica além de Demolição com esta técnica.",
      "fonte": "H2 p. 21"
    }
  ],
  "bukiSenmon": [
    {
      "id": "usarArmaArsenal",
      "nome": "Usar Arma: Arsenal",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Destreza 8). O usuário se torna proficiente com todas as armas marciais, mas ainda precisa preencher os pré-requisitos de atributo para usá-las sem penalidade.",
      "fonte": "H2 p. 22"
    },
    {
      "id": "acuidadePerfeita",
      "nome": "Acuidade Perfeita",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Destreza 8; Acuidade; Usar Arma: Arsenal). O usuário pode utilizar Destreza para cumprir os pré-requisitos de atributo para uso de qualquer arma e considera todas as armas como Armas Acuradas (podem ser utilizadas com a aptidão Acuidade). Adicionalmente, sempre que utilizar uma arma com acuidade, pode substituir Força por Destreza no cálculo de dano.",
      "fonte": "H2 p. 23"
    },
    {
      "id": "arsenalCompleto",
      "nome": "Arsenal Completo",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Usar Arma: Arsenal; Criar Arma ou Fuuinjutsu 2). O usuário possui um arsenal completo com infinitas armas não especiais ocupando pouco espaço (pergaminho, recipiente de metal líquido etc., a escolha do jogador). O arsenal deve ser preparado no início da aventura, escolhendo 1 ou 2 compartimentos: com 1 compartimento gera infinitas armas de 1 compartimento; com 2, infinitas armas de 2 compartimentos; os compartimentos não são gastos quando as armas são geradas. Gerar qualquer arma do arsenal custa 1 de chakra e as armas têm as mesmas características das versões originais; a ação é uma manobra de Sacar Arma (ação parcial, afetada por Saque Rápido). É possível deixar o arsenal pré-preparado com veneno, se o personagem possuir essa capacidade. Uma arma única (como uma arma especial) pode ser guardada no arsenal sem custo adicional e passa a não ocupar compartimento algum. Com Destreza 12, as armas derivadas passam a ter +1 de Dano de Arma, e somente alguém com Arsenal Completo pode empunhá-las sem penalidade.",
      "fonte": "H2 p. 23"
    },
    {
      "id": "mestreDeManobras",
      "nome": "Mestre de Manobras",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Guerreiro; Acuidade Perfeita). O usuário pode usar Destreza para preencher qualquer pré-requisito de atributo para aptidões de manobra e adquire duas aptidões de manobra à sua escolha, usáveis somente estando armado (é preciso preencher os pré-requisitos das aptidões escolhidas ao comprar Mestre de Manobras). Pode comprar esta aptidão até três vezes, escolhendo aptidões de manobra diferentes.",
      "fonte": "H2 p. 23-24"
    },
    {
      "id": "instintoDeBatalha",
      "nome": "Instinto de Batalha 1 e 2",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita listada para Buki Senmon: Instinto de Batalha 1 e 2 (ver Tensai, Livro Básico p. 244). As regras desta aptidão não constam neste livro.",
      "fonte": "H2 p. 22"
    }
  ],
  "choujuGiga": [
    {
      "id": "arteDeCombate",
      "nome": "Arte de Combate",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Arte 2). O usuário é capaz de utilizar sua arte como arma shinobi contra seus oponentes. Permite obter e evoluir o poder restrito Sumi Ninpou; além disso, ganha gratuitamente as aptidões Perito: Arte e Perícia Inata: Arte e recebe o dobro de Ryos sempre que utilizar a ação Sustento de sua perícia Arte.",
      "fonte": "H2 p. 24"
    },
    {
      "id": "desenhosRastreadores",
      "nome": "Desenhos Rastreadores",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 2 do poder Sumi Ninpou: o usuário cria desenhos pequenos (pássaros, insetos, peixes ou outro ser incapaz de combater ou se defender) para exploração, na proporção de 1 até o nível de Arte do usuário; alcance de 20m por desenho; duração de 5 turnos. Eles demoram 5 rodadas (30 segundos) para varrer a área e enviar as informações telepaticamente; não distinguem chakra, apenas visão. O usuário pode conectar sua visão à dos desenhos, mas fica desprevenido pela duração. Alguém escondido na área deve testar Furtividade, dif comum do poder, para não ser encontrado; é permitido teste de Prontidão, dif comum do poder, para perceber os desenhos. Os desenhos não podem se defender (qualquer ataque contra eles é sucesso automático), mas o usuário saberá que um desenho foi destruído. Evolução Nv 7: alcance passa a 50m por desenho, os alvos na área não têm mais direito aos testes de Furtividade e Prontidão, a varredura passa a ser feita em 2 turnos e o custo de chakra aumenta para 7.",
      "fonte": "H2 p. 25-26"
    },
    {
      "id": "nevoaDeTinta",
      "nome": "Névoa de Tinta",
      "nivel": 5,
      "acao": "Completa",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 5 do poder Sumi Ninpou (pré-requisitos: Furtividade 10; Névoa (Sumi Ninpou); Velocista). Usando tinta banhada em chakra e o Shushin no Jutsu, o usuário pode usar Furtividade em combate para se esconder mesmo sem cobertura que impeça a visão dos inimigos, usando uma pequena névoa de tinta em seu corpo; o teste de Furtividade é feito com ação livre como parte do efeito e o usuário pode se deslocar para qualquer lugar de sua escolha, sem gerar ataque oportuno. Se realizar qualquer ação ofensiva ou não achar cobertura até o final de seu próximo turno, a Furtividade acaba. Alcance pessoal; duração instantânea.",
      "fonte": "H2 p. 26"
    },
    {
      "id": "selamentoDeTinta",
      "nome": "Selamento de Tinta",
      "nivel": 6,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 6 do poder Sumi Ninpou (pré-requisitos: Fuuinjutsu 6; Prisão de Água (Sumi Ninpou)). No turno seguinte após prender alguém na Prisão de Água do Sumi Ninpou, caso o alvo tenha falhado no teste de Força ou Vigor e esteja paralisado, o usuário pode usar uma ação completa no lugar da concentração para tentar selar a pessoa na forma de um desenho dentro de um pergaminho. O processo demora 1 rodada inteira, com concentração plena; o usuário fica desprevenido e, se o alvo sair da Prisão de Água, a técnica é falha automática; não é possível usá-la se o usuário atrasou sua iniciativa. Passada 1 rodada, o usuário faz um teste de Arte, Dif 21, para selar o alvo; o alvo selado está fora de combate, sem poder realizar ações, mas vivo e preservado. Para retirar alguém do pergaminho, é preciso possuir o pergaminho do alvo selado, ter Fuuinjutsu igual ao nível do poder Sumi Ninpou de quem selou e gastar uma ação completa com custo de chakra igual ao pago para realizar o selamento (o usuário que selou pode retirar o alvo mesmo sem o pré-requisito de Fuuinjutsu). Custo de chakra: 2x nível do Poder. Evolução Nv 10 (requer Fuuinjutsu 10): pode usar a técnica imediatamente após prender alguém na Prisão de Água do Sumi Ninpou, gastando apenas a ação de movimento; o teste de Arte é feito imediatamente e, em caso de sucesso, o alvo é selado na hora. Alcance 1m; duração 1 rodada / permanente.",
      "fonte": "H2 p. 26-27"
    },
    {
      "id": "pergaminhoDaSuperBesta",
      "nome": "Pergaminho da Super Besta",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito (pré-requisito: Sumi Ninpou 4). Diferente do Sumi Ninpou, permite criar desenhos mais duradouros que funcionam como aliados em combate, similar ao poder Kuchiyose; é tratado como forma alternativa de uma criatura do poder restrito Kuchiyose. O usuário só pode usá-lo uma única vez por cena, para invocar 1 ou 2 Desenhos Vivos; se o desenho for cancelado por qualquer motivo, não é possível invocar outro no lugar na mesma cena. Ficha dos desenhos: seguem as regras do Kuchiyose, modelo Desenhos, com as modificações: todos possuem apenas 1 de Vitalidade (destruídos por qualquer ataque que cause dano letal); não possuem chakra, mas não são afetados pela regra de chakra abaixo de 0; nunca podem servir como pré-requisito para o poder Senjutsu; atributos principais Força, Agilidade e Percepção; Inteligência sempre 0 (não podem ser alvo de efeitos puramente mentais e os pontos de Inteligência podem ser redistribuídos); não vivos (imunes a venenos e doenças); tipos de ataque Corte, Esmagamento ou Perfuração, à escolha na criação. Custo de chakra: 2x nível do Poder usado; alcance pessoal; duração contínua; tipo Ninjutsu; subtipo Jikuukan.",
      "fonte": "H2 p. 27-28"
    },
    {
      "id": "sumiBushinNoJutsu",
      "nome": "Sumi Bushin no Jutsu (Técnica do Clone de Tinta)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu, Rank C; pré-requisito: Clone). Segue as regras das aptidões de Clone, com os efeitos diferenciados: os clones não sofrem a penalidade de precisão comum dos clones em CC e Esquiva caso seja utilizado apenas 1 clone; é possível usar Henge no Jutsu nos Sumi Bushins como ação livre imediatamente ao criá-los (a dificuldade para identificar o Henge é calculada com a perícia Arte do usuário); os Clones de Tinta podem servir como ponto de partida para técnicas de Sumi Ninpou seguindo as regras de Mizu Bushins (Livro Básico p. 80); suas mentes são conectadas com a do criador (informações telepáticas e visão compartilhada, mas o usuário fica desprevenido enquanto enxerga por seus olhos); quando destruídos, estouram manchando o local e todas as pessoas adjacentes com tinta. Custo de chakra: 1 por clone; alcance pessoal; duração contínua.",
      "fonte": "H2 p. 29"
    }
  ],
  "daikiga": [
    {
      "id": "resistenciaInsaciavel",
      "nome": "Resistência Insaciável",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. O usuário recebe dureza de corpo 1 contra todos os tipos de dano; com Vigor 10, aumenta para dureza de corpo 2; com Vigor 14, aumenta para dureza de corpo 3.",
      "fonte": "H2 p. 30"
    },
    {
      "id": "ingestaoDeChakra",
      "nome": "Ingestão de Chakra",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Espírito 1). O usuário absorve chakra diretamente de um ser vivo, desde que a vítima esteja sob a condição Indefeso; absorver é uma ação padrão com duração por concentração e drena por turno uma quantidade de chakra igual a 1/4 do Espírito (arredondado para cima). Todo chakra drenado é armazenado no corpo até um máximo igual à metade do chakra total do portador, por 24 horas; o restante é disperso e perdido. Ao absorver chakra por qualquer uso desta aptidão, o usuário pode curar instantaneamente qualquer ferimento permanente que possuir (como lesões musculares em articulações, mas não membros perdidos). Gastando uma ação parcial, pode gastar chakra para recuperar Vitalidade na proporção de 1 de Vitalidade para cada 2 de chakra.",
      "fonte": "H2 p. 30-31"
    },
    {
      "id": "rakanken",
      "nome": "Rakanken (Punho Arhat)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Força 4; Ingestão de Chakra; Lutador). Estilo de luta grosseiro e pesado. Ao comprar, recebe gratuitamente a aptidão Punho de Ferro. Pode gastar pontos de chakra como ação livre, iguais à metade do seu valor em Força, para receber +4 de Força pelos próximos 3 turnos. Rakanken pode ser usado com aptidões de manobra. Agarrar: ganha a capacidade de usar Ingestão de Chakra sempre que mantiver um alvo em contato físico por 1 turno inteiro (por exemplo, com a manobra Agarrar). Quando bloqueia alguém usando a manobra Atropelar, pode gastar sua ação parcial para levantar o alvo do chão e usar Arremessar contra ele, caso tenha a aptidão. Ingestão de Força: com ação livre, pode gastar chakra armazenado igual à metade do seu valor em Força para torná-la igual à de alguém do tamanho Grande (levantar de 250 kg a 2 t), por uma cena. Supressão (requer Força 6): pode usar a defesa Bloqueio para qualquer tipo de ataque corpo a corpo, desde que o ataque não ignore Dureza ou Absorção; torna-se imune à aptidão Soco Agarrado e pode bloquear Chute Inverso.",
      "fonte": "H2 p. 31"
    },
    {
      "id": "terraInsaciavel",
      "nome": "Terra Insaciável",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Ingestão de Chakra; Doton Nv 6; Barreira Nv 3 (Doton)). O usuário drena chakra através de suas barreiras do poder Doton: ao comprar, recebe gratuitamente o efeito Barreira Nv 6 para seu poder Doton e pode utilizá-la com CC em vez de CD para prender o oponente, ou CC em vez de LM+2 para se defender. Mantendo concentração e tocando a Barreira diretamente com as mãos, drena o chakra de todos dentro da redoma na razão de 1/4 do seu valor de Espírito, drenado no início do turno de cada alvo preso (é possível deixar alvos com chakra abaixo de zero, Livro Básico p. 260). Prisão Indestrutível: após conjurar uma Barreira Doton Nv 6 para enjaular, a partir da rodada seguinte, uma vez por turno, pode renovar sua dureza como ação parcial, pagando novamente o custo de chakra da Barreira; só é possível aplicar este efeito uma única vez por barreira. Ao comprar esta aptidão, o usuário fica impossibilitado de utilizar qualquer outro poder elemental que não seja o Doton.",
      "fonte": "H2 p. 31-32"
    },
    {
      "id": "cortinaDePoeira",
      "nome": "Cortina de Poeira",
      "nivel": 4,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de nível 4 para Doton, obtido ao comprar as aptidões restritas da Fome Insaciável (pré-requisitos: Ingestão de Chakra; Terra Insaciável; aptidão Lutar às Cegas ou habilidade de sensor; efeito Tremor de Doton). O usuário bate no solo com força para abalar quem estiver em pé e levantar uma cortina de fumaça. Deve ser executado em conjunto com o efeito Tremor, que pode ser usado com CC ao invés de CD, pagando chakra igual à metade do nível do poder Tremor usado; gera uma cortina de poeira numa área circular de tamanho comum do poder, seguindo as mesmas regras do efeito Névoa Nv 2, com as exceções descritas. Duração contínua, por turnos iguais ao nível do Poder usado; alvo: o ambiente.",
      "fonte": "H2 p. 32"
    },
    {
      "id": "golemDeTerraInsaciavel",
      "nome": "Golem de Terra Insaciável",
      "nivel": 7,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de nível 7 para Doton, obtido ao comprar as aptidões restritas da Fome Insaciável (pré-requisitos: Ingestão de Chakra; Terra Insaciável). Ao abrir a boca, o usuário expele lama e pedra para formar um golem de terra que segue as regras do efeito Golem de Pedra do poder Jinton (H2 p. 71), com as modificações: o ataque corporal do golem drena chakra da vítima na razão de 1/4 do Espírito do usuário, e o chakra perdido é totalmente disperso (não absorvido pelo golem ou pelo usuário). Não usa selos de mão. Evolução Nv 10: o golem passa a ter tamanho Enorme e pode ser comandado através de ações livres, com duração contínua. Alcance pessoal; duração contínua.",
      "fonte": "H2 p. 32"
    }
  ],
  "gorudogumo": [
    {
      "id": "seisBracos",
      "nome": "Seis Braços",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Destreza 4). O personagem nasce ou desenvolve 4 braços extras, ficando com 3 braços de cada lado do corpo, e ganha a habilidade de realizar Selos de Mão enquanto segura algum objeto, desde que possua uma mão de cada lado do corpo livre. Os braços extras não têm outra finalidade: para qualquer outro quesito de aptidões e combate, o personagem é considerado como alguém com dois braços (Ambidestria não funciona com os braços extras; não é possível agarrar com dois braços e atacar com os demais, etc.). Especialista Aprimorado: ao comprar, recebe também a aptidão Especialista em duas das opções à escolha: Desarmado, Armas de Arremesso, Armas de Disparo ou Armas Leves. Andar nas Paredes: pode utilizar a técnica Kinobori (Livro Básico p. 125) sem consumo de chakra.",
      "fonte": "H2 p. 33"
    },
    {
      "id": "ouroPegajoso",
      "nome": "Ouro Pegajoso",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Espírito 8; Kumo Ninpou 4). O usuário endurece sua teia acrescentando resina, tornando-a um novo tipo de liga metálica dourada e altamente resistente. Recebe gratuitamente o efeito de nível 2 Criar Arma, junto com suas evoluções, para o Kumo Ninpou, e ganha a possibilidade de criar Arcos Longos e Arcos Compostos com o efeito Criar Arma; a arma criada possui +1 de dano de arma e +2 de Dureza. Também ganha a habilidade de fundir a resina dourada ao seu suor durante a criação do seu Kumo Ninpou, fazendo suas criações terem o mesmo aspecto dourado que suas armas criadas; isso não consome chakra e faz as técnicas causarem +1 de dano e terem +2 de Dureza.",
      "fonte": "H2 p. 33-34"
    },
    {
      "id": "olhoDeAranha",
      "nome": "Olho de Aranha",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Percepção 12; Espírito 8). Um terceiro olho surge na testa do usuário (normalmente tampado pela bandana; retirá-la é uma ação livre). Ativar e manter o olho é uma ação parcial que consome 1 de Chakra. Enquanto o olho estiver ativo, o usuário recebe as características da aptidão Perito em todos os testes envolvendo o atributo Percepção, desde que envolvam percepção visual, pagando 1 ponto de chakra a cada teste; também recebe a aptidão Mira Apurada, contanto que cumpra os pré-requisitos, e ao utilizá-la, caso acerte o alvo, seu ataque terá no mínimo Grau de Dano 2.",
      "fonte": "H2 p. 34"
    },
    {
      "id": "kumoSoukei",
      "nome": "Kumo Soukei (Técnica de Teia de Aranha)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu Rank D / Kekkai Genkai; pré-requisito: Kumo Ninpou 1). O usuário envia chakra através de teias de aranha para detectar instantaneamente a aproximação de todos que tocarem na teia, criando na área um emaranhado quase imperceptível ligado diretamente aos dedos de suas mãos; recebe o conhecimento de qualquer coisa que passe dentro da área, sem precisar estar acordado (pode descansar e ainda receber todas as informações com precisão). A única forma de passar sem ser percebido é possuir algum tipo de visão de chakra (nesse caso, o alvo pode passar com metade do deslocamento). Se atacadas, as teias possuem dureza imaginária igual ao valor comum do poder. Área: círculo de 30m de diâmetro + 3m por Espírito, com altura comum do poder; duração contínua; alvo: o ambiente.",
      "fonte": "H2 p. 37"
    },
    {
      "id": "kumoSauseiTekunikku",
      "nome": "Kumo Sausei Tekunikku (Técnica de Criação de Teia)",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kekkai Genkai; pré-requisito: Kumo Ninpou 1). O usuário cria teia a partir das pontas dos dedos e a utiliza como um tipo de Kousen natural; usar esses Kousens naturais ainda requer a aptidão Usar Arma. Criar esses Kousens não custa chakra e utilizá-los segue a mesma regra do Kousen normal (Livro Básico p. 132). Adicionalmente, é possível utilizar esses Kousens especiais com flechas além de kunais e shurikens; nesse caso o alcance delas não é reduzido. Alcance pessoal; duração permanente.",
      "fonte": "H2 p. 37-38"
    },
    {
      "id": "kyodaigumo",
      "nome": "Kyodaigumo (Aranha Gigante)",
      "nivel": null,
      "acao": "Ver Texto",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu; pré-requisito: Kuchiyose 6 (Aranhas)). Permite invocar a Kyodaigumo, a mãe aranha, seguindo as regras normais do poder Kuchiyose. Diferente das aranhas comuns, possui Inteligência normal e capacidade de falar, e pode chegar até o tamanho Imenso. Chuva de Aranhas: uma vez invocada, pode liberar uma bolsa de ovos cheia de aranhas bebês (a Kyodaigumo usa sua ação padrão e o invocador gasta sua ação de movimento e corta a bolsa manualmente, podendo fazê-lo à distância com arma de disparo ou arremesso); cerca de 4 grupos de 10 aranhas pequenas voam para fora da mãe e caem sobre o oponente, cada grupo funcionando como uma única criatura com as mesmas precisões de Kyodaigumo (sem ajuste de tamanho), 1 de Vitalidade e dano padrão de um Kuchiyose comum (NC -3); o alvo é considerado flanqueado contra esses ataques; os grupos não podem utilizar poderes ou aptidões. Os ataques das aranhas pequenas contam normalmente para a regra de Parceiros, mas a criação da Chuva de Aranhas pela Kyodaigumo não conta. Leito de Morte: quando Kyodaigumo recebe seu último ataque na cena, explode instantaneamente em teias, causando as condições do efeito Algemar, no nível mais alto possível, no alvo inimigo mais próximo dela, por duração contínua. Kyodaigumo não morre de fato: retorna para onde veio e pode ser reutilizada posteriormente na campanha.",
      "fonte": "H2 p. 36-37"
    }
  ],
  "hebinomichi": [
    {
      "id": "possessaoDaSerpenteBranca",
      "nome": "Possessão da Serpente Branca",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Ocultismo 2; Espírito 2). Iniciação na arte oculta das serpentes: o usuário recebe +1 compartimento extra localizado em seu estômago (não cabem itens que ocupem mais de 1 compartimento; o item fica preservado, sem dano externo) e o número de compartimentos carregáveis sem penalização aumenta para 4 em vez de 3; retirar um item do estômago pela boca custa a mesma ação que retirá-lo de qualquer outro compartimento e Saque Rápido pode ser usado com ele. Além disso, o Kawarimi no Jutsu passa a custar apenas uma ação parcial em vez da ação de movimento (o usuário troca de pele, deixando um corpo oco e murcho no lugar); usar o Kawarimi desta forma não permite se deslocar. Nível 2: ao alcançar Ocultismo 10 e Medicina 10, pode comprar novamente a aptidão; ganha os benefícios da aptidão Corpo Esguio (Guia Avançado do Shinobi p. 8) e mais um uso da técnica Kawarimi no Jutsu. Outros usos de Kawarimi adquiridos (Shunjutsu 1, Réplica Enganadora) também recebem as melhorias desta aptidão.",
      "fonte": "H2 p. 41"
    },
    {
      "id": "yamataNoJutsu",
      "nome": "Yamata no Jutsu",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Ocultismo 11; Possessão da Serpente Branca; Hebi Ninpou 5). O usuário assume a forma do lendário monstro serpente Yamata-no-Orochi: serpente de tamanho Enorme, ganhando todos os bônus por tamanho, além de bônus em Destreza igual aos de Força e Vigor e 1 de Dureza de Corpo passivamente; nessa forma fica incapaz de utilizar qualquer arma ou técnica além das do poder Hebi Ninpou (que passam a ser executadas sem selos de mão e sem penalidade por combate próximo). Usar a aptidão é uma ação de movimento, custa 5 pontos de chakra e tem duração contínua. Nível 2: ao alcançar Ocultismo 15, Hebi Ninpou 7 e Possessão da Serpente Branca nível 2, pode comprar novamente a aptidão; a forma passa a ter tamanho Imenso (com todos os bônus de tamanho), bônus de Destreza igual aos de Força e Vigor e 2 pontos de Dureza de Corpo; o custo de chakra aumenta para 7 pontos e as penalidades da forma nível 1 são mantidas.",
      "fonte": "H2 p. 41-42"
    },
    {
      "id": "infligirMedo",
      "nome": "Infligir Medo",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 2 do poder Hebi Ninpou: como as serpentes, o usuário faz a vítima sentir um medo profundo de sua presença. Os alvos devem fazer um teste de resistência de Inteligência, Dif comum do Poder -2, ou ficarão Assustados por 2 rodadas. Para afetar mais de 1 alvo, todos devem estar no alcance do efeito e a dificuldade é reduzida em 1 ponto + 1 ponto por alvo (-3 para dois alvos, -4 para três, e assim por diante). Um alvo que falhe no teste fica imune a este efeito até o fim da cena. Pode ser usado na forma do Yamata no Jutsu, adicionando o bônus de tamanho de Intimidar na dificuldade. É incompatível com Ilusão Profunda e não segue qualquer regra do hijutsu Magen. Custo de chakra: 1 por nível usado do poder. Evoluções: Nv 5, os alvos ficarão Amedrontados; Nv 7, os alvos ficarão Aterrorizados. Alcance comum do poder; duração contínua por 2 rodadas; alvo: 1 ou mais criaturas.",
      "fonte": "H2 p. 39-40"
    },
    {
      "id": "bracosDeSerpente",
      "nome": "Braços de Serpente",
      "nivel": 4,
      "acao": "Parcial",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 4 do poder Hebi Ninpou: o usuário invoca serpentes de suas mangas para servir como braços ou armas. As serpentes funcionam como uma arma longa simples de alcance 6m e 3 de Dano de Arma, que pode ser usada para bloquear ataques armados e energizados; ao atacar, pode substituir Força por Destreza no cálculo de dano. Também funcionam como extensão dos braços, podendo fazer tudo que um braço poderia fazer (incluindo manobras especiais, porém não se qualificam para a aptidão Lutador, apenas Guerreiro), exceto empunhar armas e utilizar técnicas. Podem ser alvo de ataques e recebem qualquer dano em área que o usuário receber, possuindo Dureza comum do Poder. Pode ser usado na forma do Yamata no Jutsu, adicionando o bônus de alcance por tamanho ao alcance padrão. Acuidade se aplica aos Braços de Serpente e é possível aplicar venenos por Corrente Sanguínea neles como ação livre ao executar a técnica (ver Venefício, Guia Avançado do Shinobi p. 51). Não usa selos de mão. Alcance pessoal; duração contínua; dano conforme o texto.",
      "fonte": "H2 p. 40"
    },
    {
      "id": "sojasosaiNoJutsu",
      "nome": "Sōjasōsai no Jutsu (Sacrifício das Serpentes Gêmeas)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 10,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu; pré-requisitos: Hebi Ninpou 5). Técnica de alto sacrifício que pode matar instantaneamente o alvo: é preciso estar adjacente ao alvo e fazer uma jogada de CC contra a Defesa do alvo para segurar sua mão e forçar o selo em conjunto. Ao executar, o alvo será agarrado; após duas rodadas, o jutsu é completado e ambos os envolvidos serão mortos instantaneamente. A técnica é cancelada caso o agarramento seja interrompido de alguma forma. Caso o alvo seja substituído por um clone (usando Kawarimi contra a jogada de CC) ou consiga fazer com que a técnica seja usada no alvo errado, o usuário não morrerá instantaneamente, mas começará a sofrer fortes dores como se seu corpo estivesse sendo consumido por um veneno de serpente extremamente virulento, ficando Atordoado até o fim da cena. Não é possível utilizar esta técnica através de Clone Verdadeiro. Alcance: Toque; duração 2 rodadas.",
      "fonte": "H2 p. 42"
    }
  ],
  "jashin": [
    {
      "id": "usarArmasDeJashin",
      "nome": "Usar Armas de Jashin",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Ocultismo 4, Força 4). O usuário recebe proficiência com a Foice de Jashin e a Lança Retrátil, podendo usá-las sem penalidades de precisão (ainda precisa preencher os pré-requisitos de Força específicos de cada arma). Caso compre Especialista, Dano Extra e/ou Crítico Aprimorado, recebe seus benefícios para todas as armas Jashin. Ambas as armas são compradas no mercado do submundo, com preços variando entre 50 e 100 Ryos, a critério do Mestre. Lança Retrátil (arma especial leve, +1 dano, crítico 14-15-16, 1 item/1 comp., Perfuração, dureza 20; requer Força 4): Sucção de Sangue (requer Força 8) causa 1 nível de sangramento em acertos de grau de dano 3 (só se não estiver usando com Ambidestria); pode ser usada em conjunto com a Foice de Jashin com Ambidestria. Foice de Jashin (arma especial mediana, +2 dano, alcance 6m, crítico 14-15-16, 1 item/2 comp., Perfuração, dureza 30; requer Força 10): Arma Manobrável (pode usar Derrubar e Agarrar sem as penalidades comuns); alcance de 6m por corrente (testes com CC, sem penalidade de combate próximo); Puxar (ação de movimento) puxa para perto um alvo agarrado pela foice (alvo tem direito a teste resistido de Força contra Força) ou puxa o próprio usuário até um objeto fixo agarrado; com Ambidestria, pode ser usada em uma única mão, mas apenas em conjunto com a Lança Retrátil.",
      "fonte": "H2 p. 43-44"
    },
    {
      "id": "ritualDeConexao",
      "nome": "Ritual de Conexão",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Ocultismo 8). Permite realizar o ritual de conexão de Jashin, em duas variações: Conexão-Corpo (usando o próprio corpo como canalizador) e Conexão-Boneco (usando um boneco). Ritual melhorado: mesmo com resultado 13 nos dados de uma jogada de ataque, o usuário consegue o sangue da pessoa para fazer o ritual na ponta de sua arma, mas o dano será de grau 3 e não causará sangramento (se o ataque já possuir margem de crítico 13, consegue sangue com resultado 12, ainda sem causar sangramento). Ritual Rápido (requer Técnica Acelerada): pode realizar a técnica Ritual de Conexão com uma ação de movimento, desde que seja feita imediatamente após realizar um golpe que obtenha sangue do alvo; nesse caso, não tem direito ao ataque como ação livre concedido por Ritual de Conexão.",
      "fonte": "H2 p. 44-45"
    },
    {
      "id": "imortalidade",
      "nome": "Imortalidade",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Regeneração, Duro de Matar, Vigor 10). Como recompensa de adorar Jashin, o usuário se torna praticamente imortal: é imune à condição morrendo (sangramentos ainda geram perda de Vit) e consegue continuar em combate mesmo com Vitalidade entre 0 e -20. Ao alcançar Vit -21, seu corpo não resiste aos danos e ele é decapitado; fica indefeso, totalmente incapaz de se mover e fora de combate, restando somente sua cabeça, mas ainda vivo. Adicionalmente, sua aptidão Duro de Matar também funciona contra acertos críticos. Cura de membros: caso perca algum membro ou seja decapitado, pode ser tratado para recuperar o corpo; o tratamento requer um dia inteiro e deve ser feito por um ninja com Iryou Ninjutsu 8 ou por um usuário de Jiongu (através da técnica Costura de Membros).",
      "fonte": "H2 p. 44-45"
    },
    {
      "id": "combatenteSadico",
      "nome": "Combatente Sádico",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Usar Armas de Jashin, Ocultismo 12). O usuário aprende novas técnicas de Taijutsu aproveitando sua imortalidade: ao comprar, escolhe uma das 2 técnicas, Bastião Insano ou Avanço Ofensivo (ver Técnicas). Combatente Sádico aprimorado (requer Ocultismo 16): pode comprar pela segunda vez a aptidão, conseguindo a técnica que não foi escolhida anteriormente.",
      "fonte": "H2 p. 45"
    },
    {
      "id": "jashinistaExperiente",
      "nome": "Jashinista Experiente",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Ocultismo 16; Ritual de Conexão; Imortalidade). O livro afirma apenas que, de tanto usar suas habilidades Jashinistas, o usuário consegue executá-las com mais facilidade; nenhum efeito mecânico específico é descrito no livro.",
      "fonte": "H2 p. 45"
    },
    {
      "id": "conexaoCorpo",
      "nome": "Conexão-Corpo",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu). Para praticar o ritual, é preciso ter o sangue da vítima (geralmente por acertar um golpe que cause sangramento) e que ela esteja dentro do alcance (10m + 2m por nível de Ocultismo); uma vez feito o ritual, a vítima pode se afastar o quanto quiser que a técnica ainda fará efeito. O ritual cria o símbolo de Jashin com o sangue da vítima, um círculo com um triângulo interno que ocupa 1m de diâmetro (1 quadrado no grid), gastando todo o sangue obtido; fazê-lo não gera penalidade de combate próximo. Após executado, no primeiro turno de sustentação, o usuário pode, como ação livre, usar um ataque em si mesmo (acerto automático, rolando apenas 2 dados para definir o grau de dano); a partir do próximo turno de sustentação, é necessária uma ação padrão para executar o ataque; não é possível usar golpe de misericórdia em si mesmo. Ferimentos: todo o dano causado ao usuário da técnica também é causado na vítima, ignorando Dureza de Corpo, exceto que decepamento sofrido pelo usuário causa o dano na vítima, mas não decepa a parte do corpo dela. A técnica pode ser cancelada pela vontade do usuário ou pela destruição do círculo do ritual. O círculo ritualístico pode ser destruído por qualquer ataque com dano, mas caso o usuário esteja sobre o círculo, todo ataque direcionado a ele é redirecionado para o jashinista (que tem direito à sua jogada de defesa normalmente); se for bem-sucedido em qualquer defesa que não seja Evadir, o círculo é protegido e se mantém intacto. Se o usuário sair ou for retirado do círculo, a técnica para de funcionar temporariamente e volta a funcionar caso ele retorne ao círculo. Duração sustentada; sem selos de mão. Se a técnica for cancelada, é necessário obter mais sangue para usá-la novamente.",
      "fonte": "H2 p. 45-46"
    },
    {
      "id": "conexaoBoneco",
      "nome": "Conexão-Boneco",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu). Funciona de forma similar à variação Conexão-Corpo, exceto: para praticar o ritual com o boneco, é preciso o sangue do alvo e um boneco de madeira feito por e para especificamente um jashinista; tanto o alvo quanto o boneco devem estar no alcance da técnica (e dentro do círculo ritualístico). Ferimentos: todo o dano causado ao boneco também é causado na vítima, ignorando qualquer Dureza de Corpo. O boneco especial ocupa 1 compartimento, possui absorção igual ao nível da perícia Mecanismos x3; quando quebrado, não é possível usar esta técnica novamente no mesmo alvo na mesma cena, nem reutilizar o boneco contra outro alvo antes de ser consertado. O boneco não possui outras utilidades além desse ritual (pode ser mascarado com Henge no Jutsu, mas não poderá andar, por exemplo). É possível ter mais bonecos preparados para usar a técnica novamente em alvos diferentes. Alcance: 10m + 2m por nível de Ocultismo; duração sustentada; sem selos de mão.",
      "fonte": "H2 p. 46-47"
    },
    {
      "id": "pontosVitais",
      "nome": "Pontos Vitais",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Taijutsu; pré-requisitos: Ritual de Conexão, Medicina 6). Durante o Ritual de Conexão, o usuário acerta os pontos vitais sabendo exatamente onde eles estão: realiza um ataque da manobra Golpear em si mesmo visando algum órgão vital; ao fazer isso, ele e a vítima do ritual sofrem, no mínimo, grau de dano 2, e ambos também sofrem 1 nível de sangramento. Esta técnica somente pode ser usada em si mesmo e não é possível utilizá-la mais de uma vez durante o mesmo Ritual de Conexão. Alcance pessoal; duração instantânea.",
      "fonte": "H2 p. 47"
    },
    {
      "id": "bastiaoInsano",
      "nome": "Bastião Insano",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Taijutsu; pré-requisitos: Vigor 8; Ocultismo 12; Usar Armas de Jashin; Combatente Sádico). Deve ser escolhida como uma das opções da aptidão Combatente Sádico. Após receber um golpe de um inimigo, o usuário pode abrir sua guarda e chamar a atenção de todos enquanto luta, dando a todos os inimigos uma penalidade de -2 para acertar alvos que não sejam ele até o fim do combate; não recebe qualquer bônus de precisão de defesa enquanto estiver utilizando esta técnica (com exceção das aptidões Reflexos e Intuição). Se receber alguma condição que retire sua capacidade de atacar (como atordoado ou indefeso), deixa de ser visto como ameaça e o benefício é cancelado. Apenas é possível ter 1 Bastião Insano aliado ativo ao mesmo tempo; se um segundo uso for feito por algum aliado, o primeiro é cancelado, mantendo apenas o segundo. Alcance pessoal; duração contínua.",
      "fonte": "H2 p. 47"
    },
    {
      "id": "avancoOfensivo",
      "nome": "Avanço Ofensivo",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Taijutsu; pré-requisitos: Combate Corporal 16; Ambidestria; Combatente Sádico). Deve ser escolhida como uma das opções da aptidão Combatente Sádico. O usuário realiza a manobra Investida com ambas as armas Jashin e ataca o inimigo; o ataque recebe +1 de bônus de dano e +0,5 no grau de dano. Se o alvo for bem-sucedido na defesa, não sofrerá dano, porém ficará com Defesa Debilitada -2 até o fim do próximo turno do usuário. Alcance pessoal; duração instantânea.",
      "fonte": "H2 p. 47-48"
    }
  ],
  "jingokuon": [
    {
      "id": "sensibilidadeAuditiva",
      "nome": "Sensibilidade Auditiva",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Percepção 4). O usuário manipula a sensibilidade de seus ouvidos, podendo ouvir qualquer faixa de frequência sonora (como ondas de rádio e sonares) ou amplificar/reduzir a intensidade com que os sons chegam neles; torna-se imune a qualquer efeito exclusivo de Ototon e ganha acesso à técnica Osekkai. Sensor: ao atingir Rastrear 8, ganha os benefícios da aptidão Sensor Limitado para Audição, podendo detectar entidades que se movam ou façam o mínimo barulho possível (não identifica criaturas paradas e quietas ou em ambientes muito barulhentos); com Rastrear 12, passa a ter duração contínua e não tem mais custo de chakra.",
      "fonte": "H2 p. 48"
    },
    {
      "id": "tubosDeAr",
      "nome": "Tubos de Ar",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Destreza 6). O personagem tem tubos de ar implantados nos braços, com saídas na palma das mãos: ampliam o alcance do poder para Médio (10m + 2m por nível de Espírito) e o dano base em +2; pode utilizar os poderes Ototon ou Fuuton sem selos de mão, exceto efeitos exclusivos; ainda pode usar os outros efeitos que possua normalmente, porém sem os benefícios desta aptidão. Fuuton: recebe gratuitamente 1 nível em Fuuton e pode utilizar o efeito Canhão desse elemento usando o nível de Ototon como parâmetro (mais níveis exigem evoluir o poder separadamente). Ataque Duplo: é possível mirar em um alvo com cada mão e atacar com um efeito de Ototon ou Fuuton em duas direções distintas, com metade do dano comum (arredondado para cima), com uma rolagem para cada disparo. Entupimento: os Tubos de Ar podem ser preenchidos por areia, insetos, galhos ou outros materiais concretos suficientemente pequenos; oponentes capazes podem tentar causar o entupimento com uma ação padrão e um teste de Prestidigitação contra Prontidão; caso o personagem use a aptidão com os tubos entupidos, sofrerá o dano comum do ataque em grau 4; o material é notado no início de seus turnos e retirá-lo do tubo é uma ação padrão.",
      "fonte": "H2 p. 49"
    },
    {
      "id": "kyoumeiSupika",
      "nome": "Kyoumei Supika (Alto-Falante Ressonante de Eco)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Acuidade e Destreza 6; ou Força 6). O usuário se torna apto a equipar e utilizar o Alto-falante Ressonante de Eco, uma Arma Marcial Leve utilizável com Força ou Destreza 6 (+2 dano, crítico 15-16, 1 item/1 comp., Esmagamento, preço 500 Ryo, dureza 25). O alto-falante funciona como uma Manopla, usada em apenas um dos braços; possui formato oco com buracos numa superfície de metal, que permite que o som entre ou saia com impulso de chakra; pode ser usado para bloquear projéteis e ataques não energizados (armas especiais devem ser analisadas à parte). Uso ofensivo: sem custo de chakra, realiza um ataque normal da manobra Golpear (podendo usar aptidões de manobra, aptidões de combate, manobras especiais etc.); com custo de chakra, escolhe um efeito exclusivo de Ototon que possua e realiza um ataque de CC (sem aptidões de manobra ou manobras especiais); se acertar, causa o dano do ataque corporal e pode aplicar o efeito escolhido no alvo; caso o oponente se defenda com defesas básicas (Esquiva, Bloqueio ou Antecipar) por 2 pontos ou menos de diferença entre ataque e defesa, o usuário ainda pode aplicar o efeito sem causar o dano da manobra Golpear (os danos da técnica ainda são aplicados); o custo de chakra é igual ao do efeito e é pago antes das rolagens.",
      "fonte": "H2 p. 49-50"
    },
    {
      "id": "reverberacao",
      "nome": "Reverberação",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Ototon 5). Os ataques sonoros do usuário são ecoantes: escolhe um efeito exclusivo de Ototon e suas respectivas evoluções; ele passa a ter Área de Efeito circular de diâmetro máximo de 6m. Pode ser combinado com o uso do Alto-falante Ressonante, tendo o alvo como origem da área de efeito.",
      "fonte": "H2 p. 50"
    },
    {
      "id": "sonsDeGuizo",
      "nome": "Sons de Guizo",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 3 do poder Ototon: o usuário faz o alvo ouvir tilintar de guizos em vários pontos ao seu redor, causando desorientação e vertigem; o som pode ser produzido pelos Tubos de Ar, pela Kyoumei Supika, pela voz ou qualquer outro método sonoro disponível, ou ainda através de guizos propriamente ditos e sem custo de chakra. O alvo sofre as penalidades de uma camuflagem parcial (25% de chance de falha nos ataques) pela duração do efeito e fica com defesa debilitada para o próximo ataque que receber; no início de seu turno, pode fazer um teste de Vigor (dif padrão -2) como ação livre para tentar remover as condições. Também pode ser usado através de projéteis (senbons, kunais) com guizos amarrados na parte de trás, arremessando 6 projéteis; dessa forma o usuário não consome chakra e o teste de Vigor do alvo passa a ter Dif 13; os projéteis não causam dano. Custo de chakra: nível usado do Poder ou 0 (ver texto). Evoluções: Nv 6, substitui camuflagem parcial por camuflagem total (50% de chance de falha) e defesa debilitada por fintado; Nv 9, substitui fintado por desprevenido. Alcance comum do poder; alvo único; duração 1 turno; sem dano.",
      "fonte": "H2 p. 51"
    },
    {
      "id": "explosaoSonora",
      "nome": "Explosão Sonora",
      "nivel": 4,
      "acao": "Padrão",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 4 do poder Ototon: o usuário emite um som de alta frequência quase imperceptível que causa dano explosivo nos ouvidos do alvo, gerando zumbidos e dores. O alvo deve fazer um teste de Vigor (dif padrão -2) no início do turno; falhando, sofrerá 2 de dano (jogue 2d8 para definir o grau de dano), ignorando dureza de corpo e absorções de armadura, e ficará tonto pela duração do efeito. Alcance comum do poder; alvo: uma criatura; duração 1 turno. Evoluções: Nv 7, o custo de chakra e o dano se tornam iguais ao nível usado de poder e o alvo fica surdo até o fim do próximo turno do usuário; Nv 10, o custo de chakra e o dano se tornam iguais ao nível do poder usado, o dano passa a causar no mínimo Grau 2 e, caso o alvo seja atingido por este efeito três vezes na mesma cena, ficará surdo por duração permanente (porém não fica imune aos efeitos deste poder pela surdez).",
      "fonte": "H2 p. 51-52"
    },
    {
      "id": "badalarDoSino",
      "nome": "Badalar do Sino",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 6 do poder Ototon: com um som extremamente grave, semelhante ao de um enorme sino de metal, o usuário causa desordem no cérebro do alvo, impedindo-o de se mover. O alvo deve fazer um teste de Vigor (dif padrão -2); se falhar, sofre a condição de impedido pela duração do efeito. Alcance comum do poder; alvo único; duração 1 turno. Evoluções: Nv 8, adicionalmente o alvo fica atordoado; Nv 10, substitui todas as condições por paralisado e a duração passa a ser de 2 turnos. O livro não informa custo de chakra para este efeito.",
      "fonte": "H2 p. 52"
    },
    {
      "id": "osekkai",
      "nome": "Osekkai (Intruso)",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Hijutsu; pré-requisito: aptidão Sensibilidade Auditiva). O usuário se concentra, utilizando seus ouvidos treinados para escutar com clareza o menor dos ruídos possível; pode ser usada, por exemplo, para ouvir e interpretar traçados de escrita, intensidade de movimentos (como respiração e palpitação), ondas sonoras de altas e baixas frequências ou até mesmo sussurros de conversas alheias. Alcance 10m; duração por concentração; sem selos de mão. O livro não informa custo de chakra para esta técnica.",
      "fonte": "H2 p. 52"
    },
    {
      "id": "onseiSousa",
      "nome": "Onsei Sousa (Manipulação de Voz)",
      "nivel": 1,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Hijutsu; pré-requisito: Ototon 1). O usuário pode criar notas musicais para combiná-las e formar uma melodia, ou reproduzir vozes de criaturas ou pessoas conhecidas. Desde que não saiba a origem do som, qualquer um dentro do alcance que o ouça poderá realizar um teste de Inteligência para descobrir que se trata de um som falso/artificial; falhando, somente saberá da técnica após encontrar ou descobrir sua origem. Pode ser aplicada a partir do Alto-falante Ressonante sem selos de mão, e também a partir de Pergaminhos de Armazenamento do poder Fuuinjutsu, com duração contínua; usada dessa forma, o som gravado fica se repetindo constantemente e não deve ter tempo superior a 18 segundos. Dificuldade: 9 + Nv Ototon + 1/2 Arte; alcance comum do poder; duração por concentração.",
      "fonte": "H2 p. 52-53"
    }
  ],
  "jiongu": [
    {
      "id": "membrosEsticaveis",
      "nome": "Membros Esticáveis",
      "nivel": 1,
      "acao": "Parcial",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu; pré-requisitos: Corpo de Fios; Ocultismo 3). O usuário usa os fios do corpo para estender e esticar os membros, com alcance pessoal e Médio (10m + 1m por nível de Ocultismo); enquanto o membro estiver esticado, é possível realizar todas as ações que um braço ou pernas comuns seriam capazes (atacar, bloquear, segurar objetos, agarrar inimigos etc.) dentro do alcance máximo, usando Combate Corporal em testes de ataque. Os membros são uma extensão do usuário e podem ser alvo de ataques (o dano é causado ao usuário); um crítico de dano cortante acarreta amputação do membro, resolvível com a técnica Costura de Membros. Não é possível realizar ataques oportunos além de 1m nem utilizar qualquer outra técnica que não seja um efeito do poder Jiongu ou um poder elemental básico enquanto a técnica estiver ativa. Pode ser usada mesmo que o usuário esteja impedido, desde que esteja consciente, já esteja com a técnica ativa antes de ser restringido e possa usar seu Chakra livremente; também é possível atravessar a terra com os membros (nesses casos o alcance total é cortado na metade: 5m + 0,5m por nível de Ocultismo; a redução não é cumulativa). Puxar: com uma ação de movimento, o usuário pode puxar para próximo de si um alvo agarrado por um braço esticável (o alvo tem direito a teste resistido de Força contra Força se puder se segurar) ou agarrar um objeto fixo e puxar a si próprio até o local. Se a técnica cessar enquanto o usuário agarra algo, o que estiver sendo agarrado será solto. Acuidade se aplica a Membros Esticáveis para ataques desarmados e armas aplicáveis. Duração sustentada.",
      "fonte": "H2 p. 58"
    },
    {
      "id": "tentaculoDeFios",
      "nome": "Tentáculo de Fios",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu; pré-requisito: Corpo de Fios nível 2). Versão melhorada dos Membros Esticáveis: o usuário cria estruturas similares a tentáculos capazes de fazer curvas, contorcer-se, perseguir, agarrar e atacar oponentes mesmo à distância; usar Tentáculo de Fios impede o uso de Membros Esticáveis enquanto a outra estiver sustentada. Criação: com uma ação parcial e pagando o custo de chakra, cria-se um único tentáculo (ver Aumento de Número para mais); os tentáculos podem ser recolhidos com uma ação livre. Uso: é possível realizar todas as ações que um braço comum seria capaz (atacar, bloquear, segurar objetos, agarrar inimigos etc.) dentro do alcance máximo e usando Combate Corporal para ataques, porém não pode usar armas ou técnicas de toque; Acuidade se aplica ao Tentáculo de Fios. Pode ser criado e usado mesmo que o usuário esteja impedido, indefeso ou paralisado, desde que esteja consciente; atravessar a terra corta o alcance total na metade (5m + 0,5m por nível de Ocultismo), redução aplicada uma única vez. Dano: o dano base do Tentáculo de Fios é igual ao de um ataque corporal do personagem com dano de arma +3, do tipo esmagamento; é possível aplicar aptidões de combate, mas não aptidões de manobra; para todos os efeitos relevantes, o Tentáculo de Fios é considerado uma arma especial. Testes de atributos e perícias do tentáculo usam Ocultismo do usuário como precisão. Manobras: pode realizar fintar, agarrar, derrubar e empurrar sem penalidade de precisão (sem aptidões de manobra, como Arremessar). Manter um alvo agarrado requer concentração (demais regras da manobra Agarrar, Livro Básico p. 268); enquanto mantém a manobra agarrar, pode, uma vez por turno, usar uma ação livre para apertar o corpo da vítima (teste de Força resistido pelo Vigor da vítima; sucesso causa dano fixo igual à Força do usuário). Dureza: o Tentáculo de Fios possui dureza igual a 2 + Ocultismo do usuário; se usado num bloqueio e o dano superar a dureza, o tentáculo é destruído e o usuário recebe o dano excedente; também pode ser alvo direto de adversário e sofre qualquer técnica em área que atinja o personagem (nesses casos o dano remanescente não é passado ao controlador, pois todo o corpo foi atingido). Perseguir: ao atacar um alvo a 5m ou mais, o tentáculo pode persegui-lo até mesmo por dentro da terra (com a redução de alcance); o usuário pode repetir um teste malsucedido de ataque, ignorando coberturas e contornando barreiras se ambas já existirem antes do ataque. Puxar: com uma ação de movimento, puxa para próximo um alvo agarrado pelo tentáculo (teste resistido de Força contra Força se o alvo puder se segurar) ou agarra um objeto fixo e puxa a si próprio até o local. Aumento de Número: é possível criar um número maior de tentáculos para golpear múltiplos alvos com uma ação completa, sempre para alvos diferentes; o personagem duplica o custo de chakra e pode criar tentáculos adicionais até uma quantidade igual à metade da perícia Ocultismo; não pode utilizar manobras especiais ou perseguir com o aumento de número. Alcance pessoal e Médio (10m + 1m por nível de Ocultismo); duração sustentada; custo de chakra: 1/2 do Ocultismo arredondado para cima (duplicado no Aumento de Número).",
      "fonte": "H2 p. 59-61"
    },
    {
      "id": "hasukonsutoraku",
      "nome": "Hasukonsutoraku",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu; pré-requisitos: Clone (aptidão); Jiongu 2; ao menos 2 corações ativos). Segue as mesmas regras da aptidão Clone, com os efeitos diferenciados: os Hasukonsutoraku necessitam de ao menos 1 coração para existirem; ao usar a técnica, o usuário declara quais corações retirará de seus Espaços de Coração, perdendo a capacidade de usar os elementos dos corações que não possui mais em seu corpo (como se tivesse perdido um coração). Os Hasukonsutoraku também perdem um coração se levarem um ataque crítico e são instantaneamente destruídos se não possuírem ao menos 1 coração em seu interior, mesmo que ainda tenham Vitalidade. Caso morram por ter sua Vitalidade levada a 0, os corações dentro deles também são mortos. Aparência: corpo formado por linhas, facilmente distinguíveis do usuário. Mentalidade: não possuem mentalidade própria e seguem apenas a vontade do usuário; se o usuário for nocauteado, ainda conseguem agir para salvar o corpo original, devendo despender todas as suas ações para entregar corações ao corpo. Itens: não possuem itens e os itens do usuário não são duplicados. Poder: podem utilizar o efeito Canhão de qualquer elemento de que possuam um coração respectivo em seu corpo, sem a penalidade de precisão natural de um Clone, gastando seu chakra; o nível máximo de poder que podem usar é o nível de Jiongu do usuário. Vitalidade e Chakra: possuem Vitalidade igual a 1/5 da Vit máxima do usuário e dividem o chakra do usuário igualmente entre si e os Hasukonsutoraku (a maior parte fica com o usuário em caso de fração). Desfazer a técnica: é preciso que os Hasukonsutoraku retornem ao corpo original; desfazer é uma ação livre, mas exige que as criaturas estejam ao alcance corpo a corpo do usuário; isso realoja instantaneamente os corações nos Espaços de Coração do usuário (devolvendo a capacidade de usar as naturezas de chakra) e soma o chakra restante do clone ao chakra atual do usuário (mas não caso o Hasukonsutoraku morra). Como os Hasukonsutoraku são formados pela divisão de chakra do personagem, quando retornam ao corpo, o chakra restante volta instantaneamente ao usuário. Caso o usuário seja abatido (Vitalidade levada a 0), os Hasukonsutoraku ainda agirão no turno do usuário e poderão ir até o corpo original e desfazer a técnica, sacrificando 1 ou mais corações no processo para retirar todas as condições de sangramento e retornar o usuário a 1 de Vitalidade imediatamente; desfazer a técnica deste jeito consome 1 ação padrão do Hasukonsutoraku. Com Clone Verdadeiro: é possível criar 1 único Hasukonsutoraku capaz de utilizar todos os efeitos de Ninpou e poderes elementais de qualquer elemento de que possua um coração associado, sem penalidade de precisão; fora isso, respeita as mesmas regras de um Hasukonsutoraku comum. Custo de chakra: 1 por Hasukonsutoraku; custo de corações: 1 (ou mais) corações por Hasukonsutoraku. Alcance pessoal; duração contínua.",
      "fonte": "H2 p. 61-62"
    },
    {
      "id": "costuraDeMembros",
      "nome": "Costura de Membros",
      "nivel": null,
      "acao": "Ver Texto",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (Ninjutsu / Kinjutsu; pré-requisitos: Ninja Médico (aptidão); Corpo de Fios nível 2 (aptidão); Medicina 10). Um usuário experiente de Jiongu usa a estrutura de fios do corpo para restaurar até os piores ferimentos. Gastando uma ação parcial e 3 de chakra, o usuário pode eliminar toda condição de sangramento em si ou em um alvo. Com mais tempo, pode restaurar qualquer membro amputado como se fosse novo: é necessário o tempo de uma cena (1 hora), um membro substituto compatível (de preferência o membro amputado do alvo, mas, a cargo do narrador, membros alheios podem ser usados) e 10 pontos de chakra. Usar esta técnica em si mesmo para costurar seu corpo cortado ou amputado naquela mesma cena é somente uma ação padrão, desde que use as mesmas partes que foram amputadas. Caso não seja possível utilizar um membro compatível e o alvo fique deformado (duas mãos esquerdas, duas pernas direitas), fica a cargo do narrador criar alguma dificuldade para a nova situação do personagem. Utilizando esta técnica, é possível que o personagem anule os efeitos da velhice e até viva eternamente, desde que sempre esteja se mantendo com órgãos e membros saudáveis. Alcance: Toque; alvo: o usuário ou outra criatura; duração instantânea ou cena.",
      "fonte": "H2 p. 59"
    }
  ],
  "jiton2": [
    {
      "id": "pesoDoOuro",
      "nome": "Peso do Ouro",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Sakin (pré-requisito: Sakin 5). Efeitos de Sakin ganham +1 de dificuldade de teste e podem aplicar pontos de pó de ouro ao inimigo (1 por grau de dano; 3 pontos = lento, 6 = fatigado, 9 = exausto). O alvo pode se livrar dos pontos com ação padrão ou de movimento mais teste de Escapar (Dif 18).",
      "fonte": "H2 p. 63-64"
    },
    {
      "id": "marcaDeFerro",
      "nome": "Marca de Ferro",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Satetsu (pré-requisito: Satetsu 5). Efeitos de Satetsu ganham +1 de dano e marcam o inimigo quando causam dano grau 3 ou maior, permitindo uma finta como ação livre com Prestidigitação no lugar de Agilidade no próximo ataque de Satetsu. Com Espírito 16 (Magnetismo Avançado), dano grau 2 já marca e acelerados deixam de ser imunes à finta.",
      "fonte": "H2 p. 64"
    },
    {
      "id": "areiaSelada",
      "nome": "Areia Selada",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Sakin (pré-requisitos: Inteligência 6; Areia Especial). Sela o Pó de Ouro (ou a Areia de Ferro, para Satetsu) em selo gravado na pele, seguindo as regras do Selo de Armazenamento Maior (Livro Básico, p. 114). Criar o selo pela primeira vez requer 1 hora; selar depois requer 1 rodada; liberar é ação livre.",
      "fonte": "H2 p. 65-66"
    },
    {
      "id": "armaduraDePoDeOuro",
      "nome": "Armadura de Pó de Ouro",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": 3,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Sakin. Como a Armadura de Areia do Sabaku Hijutsu, mas com Pó de Ouro: concede 2 de dureza de corpo, +1 a cada nível ímpar de poder além do 3 (máximo 4). Só é quebrada se metade ou mais da dureza for ignorada; regenera com ação de movimento e pó de ouro equivalente a 1 compartimento. Enquanto ativa, deslocamento -10m (mínimo 1m), falha automática em Agilidade, Acrobacia e Furtividade e -3 na precisão da Esquiva; dispensar é ação de movimento.",
      "fonte": "H2 p. 66"
    },
    {
      "id": "ouroReluzente",
      "nome": "Ouro Reluzente",
      "nivel": 4,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Sakin. Requer ao menos uma Bomba Luminosa: monta uma esfera de pó de ouro com a bomba dentro e a lança; quem estiver na área de propagação do brilho testa Agilidade ou Prontidão (Dif padrão) ou fica ofuscado por 3 turnos. Nv 7: a esfera passa a ter diâmetro comum do poder. Nv 10: o primeiro turno deixa os alvos cegos em vez de ofuscados.",
      "fonte": "H2 p. 66-67"
    },
    {
      "id": "mantoDeAreiaDeFerro",
      "nome": "Manto de Areia de Ferro",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Satetsu. Como a Armadura de Areia do Sabaku Hijutsu, mas como um manto fluído de areia de ferro: concede 1 de dureza de corpo e não pode ser quebrado (efeitos que ignoram dureza passam normalmente, sem desfazer o manto). Custa 1 de chakra por turno mantido ativo, não impõe impeditivos de movimentação e contém 3 compartimentos de areia utilizáveis nas técnicas; se ao final do turno tiver menos de 1 compartimento, a técnica se desfaz.",
      "fonte": "H2 p. 67-68"
    },
    {
      "id": "membrosDeFerro",
      "nome": "Membros de Ferro",
      "nivel": 4,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Satetsu (pré-requisito: Manto de Areia de Ferro). Projeta membros de Areia de Ferro a partir do Manto: cada membro requer 1 compartimento de areia e 1 de chakra, tem tamanho Grande, dureza padrão do poder e ataque com 3 de dano de arma (energizado, soma bônus de Força por tamanho ao Espírito). Nv 6: membros viram Asas com Perícia Voo igual ao Espírito (armas naturais medianas de corte, dano -1). Nv 8: tamanho Enorme e dano de arma 4. Nv 10: dano de arma 6.",
      "fonte": "H2 p. 68-69"
    },
    {
      "id": "areiaDeFerroVenenosa",
      "nome": "Areia de Ferro Venenosa",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Satetsu (pré-requisito: Venefício 12). Imbui a Areia de Ferro com venenos de contágio por Toque ou Corrente Sanguínea (regras da perícia Venefício, GAS p. 51): 2 doses por compartimento de areia, 2 minutos por compartimento, duração 1 mês. Só se usa areia imbuída com um tipo de veneno por vez; 3 compartimentos com o mesmo veneno podem formar o Manto de Areia de Ferro e envenenar quem entrar em contato.",
      "fonte": "H2 p. 69"
    }
  ],
  "kakuranTensai": [
    {
      "id": "kakuranTaijutsu",
      "nome": "Kakuran Taijutsu (Taijutsu da Agitação)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão Especial do Tensai (pré-requisitos: Força ou Destreza 12, Acrobacia 12, Ponto Cego). Deve ser escolhida como uma das duas Aptidões Especiais do Tensai. Ao atacar, pode realizar uma Finta como ação livre usando Acrobacia; anula os bônus da Visão Acelerada do Sharingan (mas não o benefício de Intuição) e concede o benefício de Usar Arma para as Espadas Super-Vibrantes. Nível 2 (Acrobacia 14): anula a Visão Acelerada Maior do Sharingan e permite usar a técnica Akurobatto.",
      "fonte": "H2 p. 70"
    },
    {
      "id": "espadasSuperVibrantes",
      "nome": "Espadas Super-Vibrantes",
      "nivel": null,
      "acao": "Item",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Arma especial leve do Kakuran Tensai: dano +0 a +6, alcance 10m, crítico 15-16, 7 itens/2 compartimentos, tipo corte. Cada espada custa 20 Ryos (100 Ryos as 7 juntas). Usar 2 (com Ambidestria) ou mais (com Akurobatto) aumenta o dano de arma em +1 por arma adicional; as lâminas ignoram 2 de dureza se energizadas por Raiton; Energizar aplica-se a todas de uma só vez pagando o custo uma vez; a aptidão Acuidade se aplica a elas.",
      "fonte": "H2 p. 70-71"
    },
    {
      "id": "akurobatto",
      "nome": "Akurobatto (Acrobata)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita, Taijutsu Rank A (pré-requisitos: Kakuran Taijutsu 2; Saque Rápido). Permite brandir até 7 Espadas Super-Vibrantes simultaneamente; atacar com 3 ou mais espadas impede receber qualquer bônus de dano, exceto Dano Extra; todos os ataques são considerados 'Ataque Giratório'; incompatível com outras armas.",
      "fonte": "H2 p. 71"
    }
  ],
  "jinton": [
    {
      "id": "elementoNaturalTerra",
      "nome": "Elemento Natural: Terra",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Jinton (pré-requisito: Doton 1). Maior domínio sobre o Elemento Terra, com acesso a novos efeitos, e +1 de dano base adicional para todas as técnicas de Doton.",
      "fonte": "H2 p. 71"
    },
    {
      "id": "apagarPresenca",
      "nome": "Apagar Presença",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Jinton (pré-requisitos: Sensor; Rastrear 10). O Sensor passa a diferenciar assinaturas de chakra e medir sua quantidade. Supressão de Forma (requer Suiton 5 ou Jinton 5): suprime chakra e forma, tornando-se indetectável e invisível mediante concentração, com camuflagem total; sensores precisam passar em Rastrear (Dif 9 + nível de Espírito) para detectar. Alcance Progressivo (requer Rastrear 14): após 2 minutos concentrado e imóvel, o alcance do sensor passa a 50m por nível de Rastrear.",
      "fonte": "H2 p. 71-72"
    },
    {
      "id": "fissao",
      "nome": "Fissão",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": 12,
      "custosPk": null,
      "descricao": "Aptidão restrita do Jinton (pré-requisitos: Espírito 16; Vigor 8). Separa o corpo em duas partes iguais e indistinguíveis (uma Duplicata perfeita), dividindo Vitalidade e Chakra em dois; pode ser usada como alternativa ao Kawarimi no Jutsu. Enquanto a Duplicata existir, ambos recebem -2 em testes de Vigor, Força e Atletismo; a Duplicata segue as regras de Comandar Parceiro, inclusive divisão de dano. Máximo de uma duplicata por cena; duração contínua até o final da cena.",
      "fonte": "H2 p. 72-73"
    },
    {
      "id": "reducaoDePeso",
      "nome": "Redução de Peso",
      "nivel": 5,
      "acao": "Parcial",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Doton para Kekkei Touta. Controlando a gravidade, fica mais leve que o ar e pode voar, usando a perícia Voo com nível igual ao Espírito. Pode conceder o benefício a outros por toque (5 de chakra por alvo, máximo igual ao nível no poder). Golpes físicos de quem estiver sob o efeito causam -2 de dano base. Alternativamente, pode aumentar a velocidade em terra (+10m de deslocamento), exigindo concentração e contato mantido. Nv 8: pode conceder a outros objetos (alcance de Toque, área de diâmetro comum do poder, custo 8) e usar como 'Defender com Técnica' contra ataques físicos e materiais (ação parcial, metade do Espírito, teste de LM +2).",
      "fonte": "H2 p. 73"
    },
    {
      "id": "adicaoDePeso",
      "nome": "Adição de Peso",
      "nivel": 6,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Doton para Kekkei Touta (pré-requisito: Elemento Natural: Terra). Funciona como Pele de Pedra Nv 6 (Doton), com Socos Pesados (dano de arma +5, +1 de Dureza de Corpo extra, total 2, com penalidades de Sobrepeso) e Aumentar Peso (custo 4; tocar o alvo com ação padrão e teste de CC impõe Sobrepeso pelo resto da cena enquanto sustentado: -3m de deslocamento e -1 de precisão em testes de mobilidade, Força ou Agilidade). Nv 9: a dureza de corpo sustentada aumenta para 3 e não é possível usar Bloqueio contra os Socos Pesados.",
      "fonte": "H2 p. 73-74"
    },
    {
      "id": "golemDePedra",
      "nome": "Golem de Pedra",
      "nivel": 7,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Doton para Kekkei Touta. Expele lama e pedra para formar um golem de pedra de tamanho Grande, com o dobro da dureza comum do poder; segue as regras de Comandar Parceiro, mas é controlado diretamente pelo usuário, não tem mente (imune a Genjutsus e técnicas mentais) e pode usar qualquer técnica de Doton com suas ações. Restaurar: uma ação livre renova totalmente a dureza perdida, uma única vez por golem. Nv 10: tamanho Enorme e comandado por ações livres, com duração contínua.",
      "fonte": "H2 p. 74"
    },
    {
      "id": "genkaiHakuriNoJutsu",
      "nome": "Genkai Hakuri no Jutsu (Técnica da Separação do Mundo Primitivo)",
      "nivel": 1,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Única técnica do poder restrito Jinton (pré-requisitos: Espírito 12; Doton, Fuuton ou Katon 5). Jinton não segue as regras do poder Ninpou. Prepara um cubo semitransparente com ação padrão (não afetada por Técnica Acelerada) e, no turno seguinte, expande-o como ataque à distância com outra ação padrão (alcance curto: 5m +1m por nível de Espírito; área: esfera de 0,5m de diâmetro por nível de Espírito; dano: nível do poder + Espírito; custo de chakra: nível usado do poder). Criaturas na área recebem -2 de precisão nas defesas (exceto Super Acelerados). Destruição Avançada (requer Jinton 10): permite aplicar meta-aptidões na preparação e usar como golpe de misericórdia contra alvo impedido ou morte instantânea contra alvo indefeso.",
      "fonte": "H2 p. 75-76"
    }
  ],
  "kibakuNendo": [
    {
      "id": "montaria",
      "nome": "Montaria",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Kibaku Nendo (pré-requisitos: Lidar com Animais 4, ou Ciências Naturais 6, ou Mecanismo 6). Cria animais de argila como meio de locomoção (Montaria Especial de tamanho Grande, até 2 pessoas; dureza zero e absorção 8 por nível de Arte; deslocamento 10 + metade do nível em Arte + Modificador de Tamanho). A montaria pode ser usada como material de explosão para efeitos de nível igual ou menor, destruindo-a. Montaria de Viagem: custo de chakra reduzido à metade e duração permanente, mas ao entrar em combate deve-se pagar o custo restante. Nv 5: tamanho Enorme (até 5 pessoas) e perícia Voo igual ao nível de Arte.",
      "fonte": "H2 p. 77-78"
    },
    {
      "id": "minaExplosiva",
      "nome": "Mina Explosiva",
      "nivel": 3,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Kibaku Nendo. Usa a argila como tarja explosiva, com funcionamento igual às tarjas explosivas normais (Livro Básico, p. 134), exceto dano e dificuldade de ativação remota, que são os padrões do poder; custa argila igual ao nível usado do poder. Pode ativar automaticamente quando um ser ou objeto relevante se aproximar a 2m (ativação remota até o limite da distância comum do poder) e aceita meta-aptidões como Potencializar. Nv 6: planta múltiplas minas à distância com ação completa (até o nível do poder em locais, alcance 15m, sem kunai, no máximo 1 ativação remota por rodada).",
      "fonte": "H2 p. 78-79"
    },
    {
      "id": "bocaDeMoldagem",
      "nome": "Boca de Moldagem",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Kibaku Nendo (pré-requisitos: Arte 12; Kibaku Nendo 6). Desenvolve uma boca nas palmas das mãos ou no tórax capaz de moldar argila: com uma Ação Completa e matéria-prima, cria Bombas de Argila iguais a 2x o nível de Arte (+4 adicionais com Perito: Arte ou Perícia Inata: Arte, cumuláveis); 1 compartimento de matéria-prima basta para 10 usos.",
      "fonte": "H2 p. 79-80"
    },
    {
      "id": "nendoBunshin",
      "nome": "Nendo Bunshin (Clone de Argila)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita, Ninjutsu (pré-requisitos: Clone; Kibaku Nendo 1). Segue as regras da aptidão Clone: custa 1 de chakra por clone e 1 ou mais de argila; pode ser usado como material e ponto de ativação para qualquer efeito Kibaku Nendo (destruindo o clone, exceto para Algemar). Pode ser dissipado por qualquer poder Raiton sem explodir.",
      "fonte": "H2 p. 80"
    },
    {
      "id": "nendoBunshinVolatil",
      "nome": "Nendo Bunshin Volátil (Clone de Argila Volátil)",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita, Ninjutsu (pré-requisitos: Clone; Kibaku Nendo 5; Inflamável 8 de qualquer poder). Segue as regras de Clone e de Nendo Bunshin, com custo de chakra igual ao nível usado do poder +3 e custo de argila igual ao nível usado do poder. Funciona como um efeito Inflamável Nv 8 no Modo Contínuo (GAS p. 29): qualquer efeito Katon ou Kibaku Nendo instantâneo de alcance comum do poder o faz explodir com dano padrão do Kibaku Nendo; por faísca, o teste de acerto é uma jogada de Combate à Distância do criador; por técnica, a explosão é acerto automático mas o dano base da técnica cai pela metade. Também pode ser dissipado por Raiton.",
      "fonte": "H2 p. 80"
    }
  ],
  "kuroiKaminari": [
    {
      "id": "relampagoNegro",
      "nome": "Relâmpago Negro",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão Especial do Tensai (pré-requisitos: Raiton 5; Domínio do Raio). Pagando +2 no custo de chakra ao usar um efeito Raiton, o benefício do Domínio do Raio é ampliado e o crítico é conseguido com 2 pontos a menos no resultado dos dados (ex.: crítico 15-16 passa a 13-16). Não é cumulativo com a Lâmina de Raios Nv 9 e não afeta o efeito Energizar. O Raiton do usuário passa a ter cor negra.",
      "fonte": "H2 p. 104"
    }
  ],
  "mateki": [
    {
      "id": "flautista",
      "nome": "Flautista",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Mateki (pré-requisitos: Inteligência 4; Fascinar). Permite tocar a Flauta Demoníaca (Dureza 20; só pode ser atacada se o atacante especificar o alvo e aceitar -3 no ataque). Todas as ilusões (Fascinar, Miragem e técnicas exclusivas) usam Arte como perícia-chave; não precisa de selos, mas as duas mãos ficam ocupadas e não pode ser alvo de Impedir Selos. Ilusões Sonoras têm alcance 10m +2m por nível de Arte, surdos são imunes e é possível fazer testes de Concentração com Arte. Fascinar Sonoro pode ser repetido sobre o mesmo alvo mais de uma vez por cena.",
      "fonte": "H2 p. 105-106"
    },
    {
      "id": "ilusoesAvancadas",
      "nome": "Ilusões Avançadas",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Mateki (pré-requisitos: Arte 9, Flautista, Ilusão Profunda). Ao usar a Flauta Demoníaca, a dificuldade passa a 9 + Nível de Arte (já inclusa a Ilusão Profunda) e é possível afetar mais de um alvo por uso de Fascinar, com a dificuldade diminuindo 1 ponto +1 por alvo (-3 para dois alvos, -4 para três, e assim por diante). Novos usos de hipnose custam 5 de chakra por uso, com alcance das Ilusões Sonoras: Conseguir Informação (ação de 1 rodada, duração contínua), Alterar Atitude (ação de 1 rodada, só capangas), Nocautear (ação padrão, só capangas) e Paralisar (ação padrão, duração contínua, como Restringir do Magen com nível máximo da campanha). Cancelar uma Ilusão Sonora segue as regras normais de Magen (Livro Básico, p. 235), com dano mínimo de cancelamento igual ao nível de Arte.",
      "fonte": "H2 p. 105-106"
    },
    {
      "id": "shukyokuDaikyusetsuMakyoNoRan",
      "nome": "Shukyoku Daikyusetsu: Makyo no Ran (Final: Nono Movimento: Revolta do Mundo Demoníaco)",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita de Mateki, Ninjutsu Rank B (pré-requisito: Kuchiyose 5, Dokis). Ao tocar a Flauta Demoníaca, vermes semi-materiais (Chakras Famintos) brotam das bocas de todos os Dokis invocados, virando armas com alcance de ataque de até 6m. Os Dokis precisam ter ao menos Nível de Campanha 9. O golpe causa dano igual ao nível em Kuchiyose: Doki + metade da Arte do invocador (+1 com Perito: Arte ou Perícia Inata: Arte, uma única vez); não pode ser bloqueado, ultrapassa barreiras e superfícies físicas e ignora dureza e absorção de armaduras.",
      "fonte": "H2 p. 107-108"
    }
  ],
  "mei": [
    {
      "id": "youtonCorrosivo",
      "nome": "Youton Corrosivo",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Mei (pré-requisito: Youton 5). Todo efeito de Youton em contato com o inimigo (Dano Contínuo, Restringente, Carga de Lava, Onda Queimante) causa 2 de dano fixo por turno enquanto estiver em contato.",
      "fonte": "H2 p. 109"
    },
    {
      "id": "futtonSufocante",
      "nome": "Futton Sufocante",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Mei (pré-requisito: Futton 5). As técnicas geram vapor sufocante que permanece no ar; possui as mesmas regras do Domínio de Fogo (Livro Básico, p. 73), aplicadas exclusivamente aos efeitos do poder Futton.",
      "fonte": "H2 p. 109"
    },
    {
      "id": "duplaLinhagem",
      "nome": "Dupla Linhagem",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Mei (pré-requisitos: Espírito 10; Futton ou Youton 5). Ao comprá-la, recebe gratuitamente o 1º nível no outro poder restrito do hijutsu e no poder elemental básico faltante, podendo obter e evoluir o segundo poder normalmente. Permite usar qualquer efeito do primeiro poder como se fosse do outro (e vice-versa), desde que disponível para ambos, com as propriedades do outro e usando o nível de poder mais alto; não permite usar efeitos exclusivos como se fossem do outro elemento. Benefícios de aptidões como Maestria são compartilhados entre os dois poderes.",
      "fonte": "H2 p. 109-110"
    },
    {
      "id": "cargaDeLava",
      "nome": "Carga de Lava",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Youton. Atira uma bola de lava no alvo que, ao atingi-lo, solidifica-se em seu corpo: cada carga adiciona 1 compartimento totalmente preenchido sobre o alvo. No turno do alvo, ele pode gastar uma ação parcial para quebrar todas as cargas com teste de Força ou Escapar (Dif Comum do Poder), ou usar a ação padrão para atacar uma carga por vez. Nv 7: cada carga passa a gerar -2m de deslocamento (adicional a penalidades por excesso de compartimentos) e o efeito adiciona cargas iguais ao grau de dano do ataque +1.",
      "fonte": "H2 p. 110"
    },
    {
      "id": "ondaQueimante",
      "nome": "Onda Queimante",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Youton. Projeta grande quantidade de lava cobrindo o corpo do alvo (que tem direito a teste de defesa); se falhar, sofre o dano do efeito como dano base e depois o mesmo dano novamente como dano fixo, uma vez por turno, por 3 turnos. A cada turno, o alvo tem direito a teste de Vigor (Dif padrão -2) como reação para não sofrer o dano fixo. Após 3 turnos, a lava solidifica e vira uma Carga de Lava Nv 2 (ou Nv 7 se possuir o efeito evoluído). Nv 6: o dano base passa a ser comum do poder (o dano fixo não muda).",
      "fonte": "H2 p. 110-111"
    },
    {
      "id": "petrificacao",
      "nome": "Petrificação",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Youton. Dispara um jato de lava que causa dano e depois se solidifica para prender o alvo; após ser atingido, o alvo testa Vigor (Dif padrão -2) e, se falhar, fica impedido. Em seu turno, a vítima pode destruir a região petrificada (dureza comum do poder) ou se libertar com teste de Força ou Escapar (Dif Comum do Poder), com ação padrão, ou por outro efeito que não necessite de mobilidade dos pés. Nv 9: o efeito passa a ter área em cone, com tamanho comum do poder.",
      "fonte": "H2 p. 111"
    },
    {
      "id": "soproConcentrado",
      "nome": "Sopro Concentrado",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Futton. Concentra vapor e cospe um jato fino, rápido e cortante no alvo: não recebe penalidades por combate próximo e não pode ser bloqueado (exceto Bloqueio com arma especial que possa bloquear técnicas). Ignora 2 pontos de dureza de objetos e barreiras e 1 ponto de dureza de corpo. Nv 7: ignora toda a dureza do alvo e, antes do dano, destrói metade da absorção de qualquer coisa atingida (armaduras, objetos, Espelhos Demoníacos, Susano-o etc.); pode ser usado pela metade do custo de chakra, mas perde todos os benefícios e não recebe bônus de dano além do bônus elemental do Futton.",
      "fonte": "H2 p. 112"
    },
    {
      "id": "neblinaAcida",
      "nome": "Neblina Ácida",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Futton. Emite neblina de vapor ácido que assume a área de uma esfera ao redor do usuário (raio comum do poder), ignorando coberturas e se moldando ao ambiente (não pode ser defendida com Barreira Nv 3). Todos na área testam defesa contra o CD do usuário; quem for atingido testa Vigor (Dif Comum do Poder -2) ou fica intoxicado, refazendo o teste no final de cada turno até 3 sucessos e sofrendo 2 de dano na Vitalidade (não reduzível por dureza de corpo) por falha. Pode ser mantida por concentração (expande 5m de raio por turno, dano reduzido à metade a partir do 2º ataque, por no máximo metade do nível do poder em turnos). Nv 8: pode concentrar por turnos iguais ao nível do poder, dano por intoxicação sobe para 3 na Vitalidade e quem não puder se proteger recebe -1 na jogada defensiva. Nv 10: o dano não é mais diminuído a partir do 2º ataque e o dano por intoxicação sobe para metade do nível do poder usado na Vitalidade.",
      "fonte": "H2 p. 112-113"
    }
  ],
  "nanNoKaizou": [
    {
      "id": "extracaoEnergetica",
      "nome": "Extração Energética",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão Especial do Tensai (pré-requisito: Espírito 6). Absorve chakra diretamente de uma fonte ou ser vivo, desde que a vítima esteja indefesa: ação padrão, duração por concentração, absorvendo por turno chakra igual a 1/4 do Espírito. Só é possível armazenar chakra extra até metade do chakra total; chakra absorvido não usado em 24 horas se perde. Se o alvo já estiver com zero de chakra e sofrer drenagem forçada igual ou maior que metade de sua reserva natural, morre. Se um marcado pelo Juinka for levado a chakra negativo, o selo amaldiçoado se ativa imediatamente, concedendo 20 de chakra. Nível 2 (Lutador e CC 15): pode usar o benefício ao agarrar um alvo ou manter contato físico por um turno com ele imobilizado; com Espírito 12 (Drenagem Evoluída), a taxa sobe para 1/3 do Espírito.",
      "fonte": "H2 p. 114-115"
    },
    {
      "id": "manipulacaoFisica",
      "nome": "Manipulação Física",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão Especial do Tensai (pré-requisitos: Lutador; Vigor 4). Desloca e torce as articulações para melhorar o combate corporal: recebe gratuitamente os benefícios de Corpo Esguio (GAS p. 8) e, ao agarrar desarmado, pode usar Agarramento Contorcionista (+1 de precisão, -1 na defesa até o próximo turno; incompatível com Combate Defensivo e Luta na Defensiva) e, com Agarrar Agressivo (GAS p. 13), o teste de Vigor para impedir a condição agarrado muda para 4 + CC. Nível 2 (CC 15): ganha gratuitamente Imobilização (GAS p. 15) e Contorcionismo Violento (+2 de dano ao usar Agarrar Agressivo desarmado); Chave de Perna, Chave de Braço e Quebra de Pescoço (todos requerem Força 12) ao imobilizar: quebrar uma perna (lento até tratamento), um braço (Ataque Debilitado -1 ao depender do braço) ou quebrar o pescoço de um capanga (morte imediata).",
      "fonte": "H2 p. 115-116"
    }
  ],
  "ranton": [
    {
      "id": "feixeDeLuz",
      "nome": "Feixe de Luz",
      "nivel": 5,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Ranton. Lança dos braços um feixe de luz brilhante em linha reta que ignora 2 pontos de dureza de barreiras ou objetos; se for defendido por uma barreira sem destruí-la, parte do feixe ainda a perfura, causando Grau de Dano 1 nos inimigos no trajeto após a barreira.",
      "fonte": "H2 p. 116-117"
    },
    {
      "id": "nuvemTempestuosa",
      "nome": "Nuvem Tempestuosa",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Ranton (pré-requisitos: Raio e Nuvem). Cria uma nuvem tempestuosa com as propriedades do efeito Nuvem (Livro Básico, p. 100), com área em círculo de diâmetro igual ao dobro do tamanho padrão; uma vez por turno, ao manter a concentração, pode descarregar um raio da nuvem em uma criatura, como um ataque do efeito Raio de Ranton com o mesmo nível de poder, contra qualquer alvo na área. Nv 8: a nuvem pode lançar um Raio em um inimigo adicional para cada 3 níveis do poder. Nv 10: a nuvem ganha +3 de dureza e o dano fixo é dobrado.",
      "fonte": "H2 p. 117-118"
    },
    {
      "id": "circoDeLaser",
      "nome": "Circo de Laser",
      "nivel": 7,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Ranton. Emite vários feixes de laser guiáveis contra os alvos, cada um com 2 de dano base e 1 laser por nível usado de poder. Se os alvos forem bem-sucedidos na Esquiva ou em Antecipar, o usuário pode refazer o teste, mas causando metade do dano base (o alvo não refaz a defesa); mirando todos os lasers em um único alvo, ele testa Prontidão (dificuldade comum do poder) para não ficar fintado, e os projéteis ignoram coberturas pré-existentes. Nv 9: o dano é integral ao refazer os testes de ataque.",
      "fonte": "H2 p. 117-118"
    },
    {
      "id": "efeitoEstroboscopio",
      "nome": "Efeito Estroboscópio",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Ranton (pré-requisito: Ranton 6). Sempre que causar dano com um efeito de Ranton à distância que necessite de teste de acerto contra a defesa do alvo (não se aplica a Energizar), a vítima testa Vigor (Dif padrão -2) e, falhando, fica com a visão prejudicada, sofrendo Camuflagem Parcial contra seus inimigos até o final do próximo turno dela. Nível 2 (Ranton 10): a penalidade na visão aumenta, tornando-se Camuflagem Total.",
      "fonte": "H2 p. 118"
    }
  ],
  "rinbo": [
    {
      "id": "rinboHengoku",
      "nome": "Rinbo: Hengoku (Limbo)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do Rinnegan (pré-requisitos: Rinnegan; Gedou (Caminho Externo); Clone Verdadeiro; Espírito 20; Ocultismo 20). Projeta a sombra no Limbo: com ação padrão, cria uma sombra que funciona como um Kage Bunshin, mas existe no limbo — sem redutor de precisão, pode usar todos os poderes e aptidões do usuário, não segue a regra de divisão de dano para Parceiros e não pode se afastar mais de 2m do usuário. A sombra é intangível e invisível, exceto para Sensor derivado de Senjutsu ou outro Rinnegan; seus ataques consideram os alvos Desprevenidos, mesmo contra Lutar às Cegas. Fuga para o Limbo: a sombra pode usar reações para puxar o usuário para o limbo (defesa com sucesso automático), ficando inerte e incapaz de agir por 3 turnos. Limite: criar sombras sem custo de chakra, só uma vez por cena. Nível 2: até 4 sombras, que podem se afastar até 5m, mas perdem a capacidade de usar técnicas ofensivas se forem mais de 1; nesse modo, as sombras passam a seguir todas as regras de Parceiro. Limitação: ao comprá-la, torna-se incapaz de usar a Reanimação do Caminho Externo para sempre, e corpos reanimados saem de seu controle imediatamente. O livro desaconselha permitir a escolha por jogadores, recomendando-a para PdMs Importantes.",
      "fonte": "H2 p. 119-120"
    }
  ],
  "shakuton": [
    {
      "id": "mumificar",
      "nome": "Mumificar",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Shakuton (pré-requisito: Shakuton 5). Sempre que causar dano com um efeito de Shakuton, a vítima testa Vigor (Dif padrão -2); falhando, recebe um nível de Sangramento (2 de dano imediatamente quando começar o turno da vítima). Aplica-se apenas a efeitos com teste de acerto contra a defesa do alvo, incluindo Energizar; se o efeito tiver danos divididos ou cumulativos (Flechas, Míssil, Ataque Múltiplo), o Sangramento é aplicado uma única vez no mesmo alvo.",
      "fonte": "H2 p. 120-121"
    },
    {
      "id": "kajousatsu",
      "nome": "Kajousatsu (Assassinato de Vapor Extremo)",
      "nivel": 3,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Shakuton. Cria uma esfera de 0,5m de diâmetro de puro calor (1 quadrado no grid) em local visível no alcance, com Dureza Imaginária comum do poder; custa 1 de chakra por nível usado do poder. A esfera permanece enquanto o usuário mantiver concentração (máximo 4 turnos); para atacar, cria-a na posição de um inimigo ou move-a após a criação — o alvo testa CD contra a defesa e, se bem-sucedido, pode dar um Passo como ação livre para sair do local; se não, recebe dano comum do poder. Só é possível mover a esfera a partir do segundo turno, gastando a ação padrão para manter a concentração. Se no início do turno do usuário houver alguém no local da esfera, ele recebe dano imediatamente, sem defesa (2d8 para o grau de dano se algo se mover para o local). A esfera só pode ser bloqueada por arma especial capaz de bloquear técnicas (como a Samehada) ou arma energizada por Suiton. Uso defensivo: ao ser alvo (ou um aliado no alcance) de um ataque, pode usar ação de movimento para 'Defender com Técnica' com precisão de CD no lugar de LM, reduzindo o dano pela Dureza Imaginária da esfera. Nv 6: cria e move esferas em quantidade igual à metade do nível do poder usado e a concentração máxima sobe para 5 turnos (danos não somados em criatura Grande ou maior, mas +1 de dano base por esfera). Nv 9: concentração máxima de 6 turnos e duração Sustentada, mas qualquer dano que o usuário cause por outro efeito é reduzido a zero; move a(s) esfera(s) uma única vez por turno, no momento que escolher.",
      "fonte": "H2 p. 122-123"
    }
  ],
  "shouton": [
    {
      "id": "barreiraRegenerativa",
      "nome": "Barreira Regenerativa",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Shouton (pré-requisito: Shouton 5). Na rodada seguinte após conjurar uma Barreira Shouton, caso ela resista até o começo do seu turno, pode gastar uma ação livre para renovar sua dureza; só é possível aplicar uma única vez por barreira.",
      "fonte": "H2 p. 123"
    },
    {
      "id": "cristalizacao",
      "nome": "Cristalização",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Shouton (pré-requisitos: Shouton 7; Congelamento). Ao atingir um oponente que sofreu os efeitos da aptidão Congelamento (de Shouton) na rodada anterior, pode, como Ação Livre, pagar 4 pontos de chakra para aumentar em 1 o grau de dano da técnica que o atingiu (o grau nunca pode superar Grau 4). Afeta apenas técnicas do Poder Shouton que requeiram teste de Acerto contra a Defesa do Alvo.",
      "fonte": "H2 p. 123-124"
    },
    {
      "id": "cristalGuiado",
      "nome": "Cristal Guiado",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Shouton (pré-requisito: Shouton 5). Quando um inimigo evitar um ataque à distância de um efeito Shouton, pode refazer o teste de ataque a cada rodada (o oponente também refaz a defesa); a técnica deve ser executada e mantida por concentração, custando 2 pontos de chakra por rodada. A cada novo teste, o oponente recebe +1 em sua precisão de defesa.",
      "fonte": "H2 p. 124"
    },
    {
      "id": "esferaDeCristal",
      "nome": "Esfera de Cristal",
      "nivel": 4,
      "acao": "Padrão",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Shouton. Observa à distância qualquer criatura com assinatura de chakra conhecida, criando uma esfera de cristal a partir de qualquer matéria disponível no ambiente; alcance de 50m por nível da perícia Rastrear; fica desprevenido enquanto usa o efeito.",
      "fonte": "H2 p. 125"
    },
    {
      "id": "prisaoCristalina",
      "nome": "Prisão Cristalina",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Shouton. Funciona como o efeito Prisão de Água Nv 3 (Livro Básico, p. 112), com a diferença de que o usuário não precisa se manter sempre em contato com a prisão. Nv 9: passa a ter alcance comum e pode atingir uma quantidade total de alvos igual a 1 para cada 2 níveis no poder, ou todos os capangas dentro do alcance.",
      "fonte": "H2 p. 125"
    },
    {
      "id": "prisma",
      "nome": "Prisma",
      "nivel": 7,
      "acao": "Completa",
      "custoChakra": 7,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Shouton (pré-requisitos: Barreira Nv 6; Barreira Regenerativa). Encapsula-se num prisma cristalino com as propriedades do efeito Barreira (o benefício da Barreira Regenerativa pode ser usado até duas vezes no mesmo prisma). Uma vez por turno, como ação livre, pode realizar ataques à distância concentrando chakra na ponta do prisma, como o efeito Canhão. O custo de chakra é 7 + o custo dos ataques.",
      "fonte": "H2 p. 125"
    },
    {
      "id": "aprimorarTecnica",
      "nome": "Aprimorar Técnica",
      "nivel": 8,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Shouton. Cria cinco pilares cristalinos que delimitam uma área (dureza comum do poder por pilar) onde qualquer técnica usada pelo usuário e por criaturas Amistosas ou Prestativas em relação a ele recebe os benefícios da aptidão Técnica Poderosa e um dos melhoramentos da aptidão Potencializar (à escolha do jogador). A técnica dura enquanto os cinco pilares se mantiverem intactos.",
      "fonte": "H2 p. 125"
    },
    {
      "id": "labirinto",
      "nome": "Labirinto",
      "nivel": 10,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Shouton (pré-requisito: Barreira Nv 9). Cria um gigantesco domo ao redor de si cuja estrutura interior é semelhante a um labirinto (arquitetura definida livremente pelo jogador); o labirinto como um todo possui Dureza Comum do Poder + 3. O usuário tem camuflagem total contra atacantes enquanto dentro do domo (benefício estendido aos Clones de Cristal); um personagem com Byakugan tem direito a teste de Percepção (Dif comum do poder) para negar a Camuflagem até o final do turno. Quem estiver preso pode navegar pelo labirinto (Ação Completa por turno + teste de Rastrear, Dif Comum do Poder; 2 sucessos, ou 1 sucesso crítico, encontram a saída) ou destruí-lo com força bruta, quebrando toda a dureza.",
      "fonte": "H2 p. 126"
    },
    {
      "id": "suishouBunshin",
      "nome": "Suishō Bunshin (Clone de Cristal)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita de Shouton, Ninjutsu/Kekkei Genkai (pré-requisitos: Shouton 1; Clone). Segue as regras das aptidões de Clone: cria um espelho cristalino hexagonal suspenso no ar, a partir do qual o clone é criado. O clone de cristal é mais resistente que os demais clones, possui Vitalidade igual a 1/5 da Vit do usuário e pode se fundir com cristais como um uso do efeito Imergir do poder Doton; somente personagens com Rinnegan e Byakugan conseguem diferenciar o clone do usuário.",
      "fonte": "H2 p. 126-127"
    }
  ],
  "souma": [
    {
      "id": "soumaNoKouNv1",
      "nome": "Souma no Kou — Nível 1",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Souma (pré-requisito: Vigor 2; só pode ser comprada na criação da personagem). O personagem (Hospedeiro) possui um irmão gêmeo idêntico (Parasita) que vive dentro de seu corpo. O Parasita tem ficha igual à do hospedeiro, com 2 níveis a menos em todos os atributos, habilidades e perícias (mínimo zero); Vitalidade e Chakra são calculados com Vigor e Espírito diminuídos em 2. Fundir-se é ação de movimento de um deles; separar-se é ação livre. Juntos, o Parasita não pode realizar ações físicas (só auxiliar o Hospedeiro), mas pode realizar ações mentais ou perceptivas, e todo o dano recebido é sofrido unicamente pelo Hospedeiro. Separados, o Parasita funciona conforme a regra de Parceiro (Livro Básico, p. 269). Combate Conjunto: unidos, ambos podem atacar juntos (manobra golpear de ambos) causando dano letal igual à metade da Força do Hospedeiro + metade da Força do Parasita, sem Dano de Arma; o personagem é considerado como tendo Punho de Ferro para pré-requisitos. Anatomia Gêmea (fundidos): +2 em Atletismo, -4 em Disfarce, +1 Procurar e +1 Prontidão.",
      "fonte": "H2 p. 127-128"
    },
    {
      "id": "soumaNoKouNv2",
      "nome": "Souma no Kou — Nível 2",
      "nivel": 2,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Souma (pré-requisito: Vigor 8). Quando os gêmeos estiverem fundidos: Duas Visões (não pode ser Flanqueado); Vida Partilhada (ao receber dano, pode aumentar o Grau de Dano em 1 e dividir o dano final igualmente entre as vidas do Hospedeiro e do Parasita, sem sofrer sangramento por esse aumento); Membros Escondidos (requer Ponto Cego: deixa parte do corpo do Parasita auxiliar atacando, +1 em testes de Finta e fintas com Prestidigitação no lugar de Agilidade); Poder Partilhado (o Parasita possui os mesmos poderes, níveis e técnicas do Hospedeiro); Combo de Elementos Gêmeos (requer Espírito ou Inteligência 12: ao usar Combo de Elementos, a técnica fundida ganha +2 de Dificuldade de Testes e +3 de Bônus de Dano, sem divisão de dano pela regra de parceiro, fundidos ou separados).",
      "fonte": "H2 p. 128-129"
    },
    {
      "id": "soumaNoKouNv3",
      "nome": "Souma no Kou — Nível 3",
      "nivel": 3,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Souma (pré-requisito: Vigor 12). Ataque Oculto: com uma ação padrão do Parasita, ele pode se separar o mínimo para que um de seus braços apareça por alguns segundos e tentar atacar o inimigo; pode ser usado sempre que o inimigo for bem-sucedido nas defesas básicas (Bloqueio, Esquiva ou Antecipar) contra o usuário; o dano é afetado pela regra de Parceiros, não pode ser usado com manobras e é incompatível com Combate Conjunto. Técnica de Destruição Parasita: requer teste de ataque CC do Parasita (os personagens não podem estar juntos); se bem-sucedido, o Parasita se liga ao corpo do adversário como era ligado ao irmão; todo início de turno do Parasita, o adversário testa Vigor (Dif 9 + Vigor do Parasita) e, falhando, perde Vitalidade igual ao Vigor do Parasita. Custa chakra igual à metade do Vigor do Hospedeiro, retirado do Parasita, e só funciona se o ataque CC for bem-sucedido. Enquanto fundido com o inimigo, a Vida Partilhada passa a valer para o inimigo também (dividindo qualquer outro dano, exceto o da Destruição Parasita). Para retirar o parasita: o novo hospedeiro receber dano de Grau 3 ou 4, ou se auto-machucar aceitando dano fixo de 2x NC que ignora dureza de corpo. Limitada a 1 uso por cena (se o golpe errar, o uso não é gasto).",
      "fonte": "H2 p. 129-130"
    },
    {
      "id": "regeneracaoGemea",
      "nome": "Regeneração Gêmea",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Souma (pré-requisitos: Vigor 4; Souma no Kou Nv 1). Reprodução celular fora do comum: recebe os benefícios da aptidão Regeneração (Clã Uzumaki, Livro Básico, p. 193), mas somente enquanto os corpos estiverem fundidos. Quando um dos irmãos se ferir gravemente, eles podem se fundir e recuperar a vida do Parasita enquanto o hospedeiro o protege: um dos gêmeos assume o papel de Parasita e entra em hibernação, recuperando em 2 horas o equivalente a uma noite de descanso completo (10 pontos + 2 de Vitalidade por nível de Vigor). Em hibernação, o Parasita não pode agir e o Hospedeiro perde todos os bônus das aptidões de Souma no Kou, incluindo a vida partilhada.",
      "fonte": "H2 p. 130-131"
    }
  ],
  "tessenjutsu": [
    {
      "id": "mestreDosLeques",
      "nome": "Mestre dos Leques",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Tessenjutsu (pré-requisitos: Destreza 6; Fuuton 3). Recebe as aptidões Usar Arma Marcial (Leque Gigante), Especialista (Armas Longas) e Maestria: Fuuton, mesmo sem os pré-requisitos. Inclui ainda: Amortecer Queda (portando o leque, negar completamente o dano de queda com ação livre, custando 1 de chakra); Leque Refletor (requer Fuuton 4: ganha Apanhar Objetos ao bloquear com Leque Gigante e pode bloquear projéteis com precisão de CD no lugar de CC); Leque Voador (requer Fuuton 4: recebe automaticamente o efeito Flutuar, GAS p. 54, mesmo sem Fuuton 5).",
      "fonte": "H2 p. 131-132"
    },
    {
      "id": "brisaDeNavalha",
      "nome": "Brisa de Navalha",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Tessenjutsu (pré-requisitos: Espírito 10; Fuuton 5). Pode utilizar o efeito Lâmina de Vento 7 para Fuuton, mesmo sem o nível necessário: dano base de cada lâmina igual a 3 (dano base + bônus do elemento), 1 lâmina por nível de Espírito dividido por dois (arredondado para baixo), custo de chakra igual à metade do nível de Espírito (arredondado para cima). Demais regras (alcance, tamanho) são as do poder Fuuton. Se comprar Fuuton no nível 7, recebe o efeito Lâmina de Vento no nível 7 adicionalmente ao outro efeito de direito, e ele evolui automaticamente no nível 10.",
      "fonte": "H2 p. 131-132"
    },
    {
      "id": "capacidadeDosVentos",
      "nome": "Capacidade dos Ventos",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Tessenjutsu (pré-requisito: Espírito ou Inteligência 12). Desde que esteja utilizando um Leque Gigante, pode usar as meta-aptidões Potencializar e Técnica Poderosa como Ação Parcial para Fuuton. Leque Afiado: se o Leque Gigante estiver afiado pelo efeito Afiar, o dano de arma sobe de +4 para +5. Maximizar (requer Espírito ou Inteligência 15): recebe a aptidão Maximizar (Livro Básico, p. 175) para o poder Fuuton, mas não pode realizar Potencializar com Ação Parcial.",
      "fonte": "H2 p. 132-133"
    }
  ],
  "zetsu": [
    {
      "id": "anatomiaZetsu",
      "nome": "Anatomia Zetsu (Níveis 1, 2 e 3)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Zetsu (obrigatória na criação da personagem). Imune a sangramento de qualquer fonte (não possui sangue) e não precisa comer ou dormir. Com Disfarce 10, pode moldar o corpo à vontade (limite sujeito ao Narrador) e recebe +2 de Precisão para sair de agarramento e algemas (inclusive o efeito Algemar). Com Usar Arma, pode moldar os membros para criar armas naturais iguais a armas corpo a corpo não especiais. Nível 2 (Vigor 8): criatura feita de chakra; devora corpos em 10 minutos de concentração, ganhando o chakra restante do corpo (ou 10 se não tiver chakra definido), podendo passar o total até 50% (o excesso se perde após 8 horas); com ação parcial, recupera 1 de Vitalidade para cada 2 de Chakra gasto. Nível 3 (Vigor 12): com um toque, transmite chakra livremente entre alvos não hostis, a uma taxa igual à metade do Espírito por rodada, mantendo a ação por concentração; com Clone Zetsu e Medicina 12 (apenas PdM), pode retirar parte do corpo e fundi-la a outra pessoa, curando doenças e substituindo membros e órgãos danificados (demora uma cena; o alvo passa a receber os benefícios de Anatomia Zetsu Nível 1).",
      "fonte": "H2 p. 133-134"
    },
    {
      "id": "cloneZetsu",
      "nome": "Clone Zetsu",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Zetsu (pré-requisito: Clone). Clones Zetsu funcionam como Moku Bunshins e podem evoluir com as outras aptidões de clone (Clone Nv 2; Clone Verdadeiro); são clones perfeitos e, se o corpo principal morrer, qualquer clone pode assumir o posto de PJ (ou PdM Principal), sem aumento instantâneo de chakra e vitalidade. Clone Reserva (requer Vigor 12): mantém um clone escondido em base secreta que assume o posto de Principal caso todos os clones sejam eliminados, pagando 3 de Vitalidade e 5 de Chakra permanentemente (recuperados apenas se o Clone Reserva assumir o posto ou retornar aos ativos).",
      "fonte": "H2 p. 134"
    },
    {
      "id": "elementosIrrestritos",
      "nome": "Elementos Irrestritos",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita de Zetsu (pré-requisitos: Espírito 10; Mokuton 5). Recebe gratuitamente 1 nível em todos os cinco elementos básicos e pode usar o efeito Canhão para qualquer deles usando o nível de Mokuton como nível efetivo; pode comprar níveis em qualquer dos cinco elementos básicos para mais efeitos. Ao comprá-la, deixa de sofrer o limite da regra de afinidade elemental (Livro Básico, p. 89).",
      "fonte": "H2 p. 134"
    },
    {
      "id": "efemeroptero",
      "nome": "Efemeróptero",
      "nivel": 5,
      "acao": "Padrão",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Mokuton para Zetsu (pré-requisito: Imergir, Doton ou Mokuton). Estando sob o benefício do efeito Imergir (Doton), sob o solo, paga 5 de chakra e concentra-se por 1 minuto; depois, mantendo a concentração, move-se em alta velocidade debaixo da terra (50m por nível de Espírito instantaneamente a cada 6 segundos, sem custo adicional). Imergir Perfeito: pode atravessar qualquer meio sólido, imergindo nele e viajando, com Ação Padrão e custo de 1 de chakra, sem sofrer Ataques Oportunos.",
      "fonte": "H2 p. 134-135"
    },
    {
      "id": "chuvaDeEsporos",
      "nome": "Chuva de Esporos",
      "nivel": 7,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Mokuton para Zetsu (pré-requisitos: Transmissor; Nuvem; Selar Chakra, efeitos Mokuton; Clone Zetsu). Dispersa esporos ao redor de si ou a partir de um Clone Zetsu (jogada de CD contra todos na área, que podem se defender). Quem falhar na defesa é infectado: os esporos drenam chakra a cada turno (metade do nível do poder usado) e crescem; após o 1º turno, ficam grandes o bastante para serem atacados (dureza comum do poder); após 3 turnos, impedem os movimentos do alvo (Impedido); após 8 turnos, a vítima fica Indefesa; após 10 turnos, os esporos servem como ponto de partida para criar Clones Zetsu com todo o chakra absorvido da vítima. Com um toque (normalmente jogada de CC), recolhe o chakra coletado pelos esporos (ação padrão). O Esporo Zetsu não pode deixar a pessoa com chakra negativo; se drenar chakra de um alvo em Modo Eremita (Kuchiyose), ele é transformado imediatamente em pedra e morre. Nv 10: os esporos deixam os alvos impedidos depois de 1 turno, Indefesos em 5 turnos e continuam retirando chakra até matá-la por chakra negativo.",
      "fonte": "H2 p. 135"
    }
  ],
  "senjutsu": [
    {
      "id": "gyakuKuchiyose",
      "nome": "Gyaku Kuchiyose (Invocação Reversa)",
      "nivel": null,
      "acao": "Completa ou Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita, Ninjutsu/Kuchiyose/Senjutsu (pré-requisitos: Kuchiyose 7; Senjutsu Nível 1). Com a confiança dos sábios animais que ensinaram o Senjutsu, invoca a si mesmo ou outra pessoa que esteja tocando ao local sagrado de sua Kuchiyose (ex.: Monte Myōboku e Caverna Ryūchi), como um teletransporte para um local seguro, 1 pessoa por vez. O custo de chakra é igual ao NC do alvo (ou 1 ponto de chakra por clone, com ação Parcial, para invocar um clone que esteja em segurança nesses locais). Com Senjutsu Nível 3, pode criar (ou pedir a um sábio que crie) um pergaminho de invocação reversa: leva até 5 pessoas com uma única Ação Completa (mais uma Ação Parcial para puxar e abrir o pergaminho), todos adjacentes e desejando ser levados, com custo igual ao maior NC entre os enviados. Os sábios podem revogar o uso se incomodados com aparições intrometidas ou 'não iniciados'.",
      "fonte": "GAS p. 19-20"
    },
    {
      "id": "senpouRyouseiNoJutsu",
      "nome": "Senpou: Ryousei no Jutsu (Arte Eremita: Técnica das Duas Vidas)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita, Ninjutsu/Senjutsu (pré-requisitos: Kuchiyose 7; Senjutsu Nível 1). Invoca uma criatura miúda de NC 14 (ou mais) em seu próprio corpo, normalmente fundindo-a ao ombro, para auxiliar na absorção de energia da natureza (Nv 2: até duas). Para entrar no Modo Eremita (Duas Vidas), gasta uma ação padrão para iniciar a concentração (perícia Concentração, LB p. 40), podendo se deslocar e se defender normalmente; se chegar ao início do próximo turno sem perder a concentração, invoca a criatura sábia (mínimo NC 14) e o Modo Eremita é ativado, recebendo pontos de Chakra Senjutsu iguais à metade do Vigor ou Espírito (o maior). A técnica passa a ter duração contínua para o usuário e sustentada para a criatura, que recarrega totalmente o Chakra Senjutsu (limitado à metade do Vigor ou Espírito) a cada 4 turnos como Ação Padrão da invocação. Simbiose: criatura e usuário são um único ser, compartilhando condições, bônus e penalidades; a criatura mantém suas ações, pode executar jutsus (mas não técnicas de toque), não realiza ações defensivas e não é acertada por dano em área — o dano sofrido é retirado da Vitalidade do personagem, salvo ataque direto à criatura (-3 de precisão no teste; se a Vit da criatura chegar a zero, a técnica é desfeita e o Modo Eremita é cancelado). Enquanto mantiver a técnica, não pode invocar outras criaturas. Com Senjutsu Nível 2: recarrega como Ação de Movimento a cada 3 turnos e pode usar 2 criaturas (a recarga precisa ser executada por ambas; a técnica é desfeita se qualquer uma tiver a vitalidade zerada). Com Senjutsu Nível 3: recarrega como Ação Livre a cada 3 turnos e, com 2 criaturas, a técnica só é cancelada por dano se ambas chegarem a zero de vitalidade (a que zerar é desinvocada normalmente). Custo de Chakra: Custo da Invocação (GAS p. 20) — 2 x nível usado do Kuchiyose que comporta o NC da criatura (LB pp. 224-225); NC 14 = usado 7 = 14 de chakra.",
      "fonte": "GAS p. 20-21"
    }
  ],
  "aoiKaton": [
    {
      "id": "nekozume",
      "nome": "Nekozume (Garras de Gato)",
      "nivel": 4,
      "acao": "Parcial",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito de Aoi Katon (Garra Felina). Materializa garras de chakra a partir das unhas das mãos ou pés; o cálculo de dano muda para Dano de Arma + metade do Espírito, o dano passa a ser do tipo corte e recebe gratuitamente os benefícios de Crítico Aprimorado (caso possua os pré-requisitos). O Dano de Arma da Garra Felina é baseado no nível do poder Aoi Katon: nível 4 = 2 de Dano de Arma; nível 5 = 3; nível 6 = 4. Nekozume é considerada uma Arma Especial que pode receber benefícios de qualquer aptidão de manobra, exceto as exclusivas para armas longas ou pesadas; o usuário é considerado como possuindo Guerreiro, Lutador e Especialista para Nekozume, apenas para preencher pré-requisitos. Não pode ser usada com Ambidestria em nenhuma hipótese.",
      "fonte": "GAS p. 100-101"
    }
  ]
};

export const EFEITOS_CLA = {
  "aburame": [
    {
      "id": "kikaichuuNv1",
      "nome": "Kikaichuu (Inseto Parasita Destruidor) — Nível 1",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisito: Lidar com Animais 1. O personagem hospeda 1 grupo de 100 insetos (1 kikaichuu) por nível de Lidar com Animais. Liberar ou recolher insetos é ação livre, atacar é ação padrão e mover é ação parcial (15m por ação). O ataque usa até metade dos insetos, é um teste de Combate à Distância que não causa dano, mas drena chakra da vítima igual ao número de kikaichuu usados, sem gastar chakra. Os insetos morrem com qualquer ataque de dano letal e são imunes a venenos e genjutsus.",
      "fonte": "LB p. 143"
    },
    {
      "id": "kikaichuuNv2",
      "nome": "Kikaichuu (Inseto Parasita Destruidor) — Nível 2",
      "nivel": 2,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisito: Lidar com Animais 10. O Aburame ganha maior controle sobre os insetos e pode notar genjutsu observando o comportamento deles, fazendo o teste de notar genjutsu com a perícia Lidar com Animais em vez da perícia normal.",
      "fonte": "LB p. 144"
    },
    {
      "id": "shokaichuu",
      "nome": "Shōkaichuu (Inseto Parasita Rastreador)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisitos: Lidar com Animais 6; Kikaichuu. O personagem armazena 1 grupo de 100 shōkaichuu por nível de Lidar com Animais. Liberar os insetos é ação livre e comandar a busca é ação padrão, sem custo de chakra; cada grupo cobre 20m de raio e, no início do quinto turno, os insetos retornam informando as posições de cada criatura com assinatura de chakra na área. Não podem ser usados para atacar.",
      "fonte": "LB p. 144-145"
    },
    {
      "id": "kidaichuu",
      "nome": "Kidaichuu (Inseto Parasita Gigante)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisitos: Lidar com Animais 12; Kikaichuu. O Aburame mantém 1 kidaichuu para cada 3 níveis completos de Lidar com Animais e não pode ter Kidaichuu e Rinkaichuu ao mesmo tempo. Os insetos são colocados no alvo por toque (teste de CC); cada um drena 2 pontos de chakra, cresce até tamanho médio no final do turno e passa a agir como capanga parceiro, com mordida de dano de arma zero que drena 2 de chakra por ataque e Vitalidade igual a 2x o nível de Lidar com Animais. Força e Agilidade iguais a Lidar com Animais -2 (demais atributos, metade disso); testes de CC usam a precisão de CD do Aburame, a esquiva usa o LM do Aburame e o deslocamento é 15m.",
      "fonte": "LB p. 145-146"
    },
    {
      "id": "rinkaichuu",
      "nome": "Rinkaichuu (Inseto Parasita Venenoso)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisitos: Lidar com Animais 12; Kikaichuu. O Aburame mantém 1 grupo de rinkaichuu por nível de Lidar com Animais e não pode ter Kidaichuu e Rinkaichuu ao mesmo tempo. Os insetos são transferidos por contato físico direto (1 grupo por toque rápido, ou 1 por ataque bem-sucedido com Ataque Múltiplo). A vítima sofre dano fixo por turno igual a 1 por rinkaichuu que a infectou e deve passar em teste de Vigor (Dif 7 + Lidar com Animais) para não ficar atordoada por 1 turno e fatigada até ser tratada. Grupos perdidos/transferidos se recuperam até metade do total após 1 turno; os rinkaichuu dão anticorpos naturais (benefícios de Resistência Maior: Vigor contra vírus e bactérias).",
      "fonte": "LB p. 146-147"
    },
    {
      "id": "kikaiNinpou",
      "nome": "Kikai Ninpou (Poder Restrito)",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. Pré-requisito: Kikaichuu (aptidão). Comprado como versão do poder genérico Ninpou, com perícia-chave Lidar com Animais no lugar do Espírito. As técnicas usam 1 kikaichuu por nível do poder e drenam 1 ponto de chakra por nível usado do poder quando em contato com os alvos. Alcance médio (10m +2m por nível de Lidar com Animais). Efeitos permitidos: Canhão, Orbe, Raio, Barreira, Flechas, Ricochete, Coluna, Nuvem, Sopro Destrutivo e Míssil.",
      "fonte": "LB p. 147-148"
    },
    {
      "id": "interferencia",
      "nome": "Interferência (Kikai Ninpou — Efeito de Nível 3)",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo do Kikai Ninpou. Alcance 1m, área de círculo de 30m de diâmetro +3m por nível de Lidar com Animais, duração sustentada. O usuário espalha 1 kikaichuu pela área emitindo sinais de chakra que confundem ninjas sensores: criaturas que tentem usar a aptidão Sensor devem realizar teste de Rastrear com a dificuldade comum do poder e, falhando, sentirão várias assinaturas de chakra sem conseguir distingui-las.",
      "fonte": "LB p. 148"
    },
    {
      "id": "mushiBunshin",
      "nome": "Mushi Bunshin no Jutsu (Clone de Insetos)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank C / Kekkei Genkai. Pré-requisitos: Clone (aptidão); Kikaichuu. Alcance pessoal, duração contínua, custo de 1 chakra por clone. Segue as regras das aptidões de Clone; criar o clone requer no mínimo 1 kikaichuu e pode conter até metade dos kikaichuus do usuário. Ao atacar corporalmente ou ser alvo de ataque desarmado, o clone drena chakra do inimigo pela quantidade de insetos em seu interior, além do dano normal.",
      "fonte": "LB p. 148-149"
    },
    {
      "id": "mushiKame",
      "nome": "Mushi Kame no Jutsu (Jarro de Insetos)",
      "nivel": null,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Kikaichuu; Kikai Ninpou 3 (Barreira). Alcance comum do poder. O usuário faz os insetos voarem ao redor de si em grande velocidade para protegê-lo de ataques, seguindo as regras do efeito Barreira do poder Ninpou (com Barreira Nv6, redoma de proteção total sem aberturas; Nv9, dureza +2).",
      "fonte": "LB p. 149"
    },
    {
      "id": "mushidama",
      "nome": "Mushidama (Esfera de Insetos)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Kikaichuu; Kikai Ninpou 4 (Sopro Destrutivo). Alcance comum do poder, duração instantânea. O usuário envia os insetos espalhados e, ao localizarem o alvo, eles se juntam formando uma esfera ao redor do inimigo, causando dano e drenando seu chakra, seguindo as regras do efeito Sopro Destrutivo do poder Ninpou.",
      "fonte": "LB p. 150"
    },
    {
      "id": "senro",
      "nome": "Senro (Rastreamento)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank D / Kekkei Genkai. Pré-requisitos: Kikai Ninpou 1. Alcance toque, duração contínua, custo 1 de chakra. Um pequeno inseto kikaichuu fêmea se prende à roupa do alvo e emana um odor que um inseto macho pode rastrear a até 50m; para aplicá-lo, o personagem precisa tocar o alvo, que tem direito a ação defensiva; o inseto macho tem deslocamento em voo de 15m.",
      "fonte": "LB p. 150"
    }
  ],
  "akimichi": [
    {
      "id": "corpulencia",
      "nome": "Corpulência",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. O personagem recebe pontos adicionais de Vitalidade na quantidade de 3x Vigor e +2 de precisão em todos os testes de Vigor. Os Akimichi podem queimar calorias acumuladas e transformá-las em chakra, pagando 2 pontos de Vitalidade para cada 1 ponto de chakra durante a execução de uma técnica. Em contrapartida, caso use alguma aptidão ou poder que lhe conceda a condição Acelerado, não recebe os benefícios da condição.",
      "fonte": "LB p. 150-151"
    },
    {
      "id": "resiliencia",
      "nome": "Resiliência",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. O personagem recebe dureza de corpo 1 para cada 4 pontos completos de Vigor contra todos os tipos de ataque (bônus de Vigor por aumento de tamanho não afetam esta aptidão). Em contrapartida, possui -5m no deslocamento e recebe -3 de precisão em Esquiva, testes de Agilidade, Acrobacia e Furtividade.",
      "fonte": "LB p. 151"
    },
    {
      "id": "baikaNinpou",
      "nome": "Baika Ninpou (Arte Ninja da Expansão) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. Pré-requisito: Vigor 6; Corpulência (aptidão). O personagem ganha as técnicas do poder conforme o nível: Baika no Jutsu (nível 1), Nikudan Sensha (nível 2), Bunbun Baika no Jutsu (nível 3) e Choudan Bakugeki (nível 4). A partir do nível 4 do poder, os itens e armas do personagem aumentam de tamanho junto com seu corpo (os danos das armas não são alterados).",
      "fonte": "LB p. 151"
    },
    {
      "id": "baikaNoJutsu",
      "nome": "Baika no Jutsu (Técnica de Expansão)",
      "nivel": 1,
      "acao": "Movimento",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu Akimichi. Alcance pessoal, duração contínua. O usuário pode alterar livremente seu tamanho: nível 1 paga 1 de chakra e fica roliço; nível 4 paga 3 de chakra e sobe para a categoria Grande; nível 5 paga 4 de chakra e sobe para Enorme; nível 6 paga 5 de chakra e sobe para Imenso. Fazer isso para executar o Nikudan Sensha requer somente uma ação parcial e tem duração instantânea. Não é possível usar a aptidão Clone enquanto estiver sob efeito desta técnica. Esta técnica pode ser usada com aptidões de manobra.",
      "fonte": "LB p. 152"
    },
    {
      "id": "nikudanSensha",
      "nome": "Nikudan Sensha (Tanque Humano)",
      "nivel": 2,
      "acao": "Completa",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Hijutsu Akimichi. Pré-requisito: Lutador (aptidão). Duração instantânea. O usuário usa o Baika no Jutsu, pagando seu custo de chakra, para tornar-se uma bola de tamanho humano e se impulsiona para frente como um rolo esférico compressor. Funciona como uma ação de atropelar com investida que causa dano de um ataque corporal comum do Akimichi; o alvo tem direito a um teste de Vigor para não ser derrubado (Dif 2 + CC do personagem). A rotação é alta o suficiente para queimar a palma da mão de quem tocar o usuário, que fica imune a efeitos sonoros enquanto executa a técnica. A variação Nikudan Hari Sensha adiciona o tipo corte ao dano.",
      "fonte": "LB p. 152"
    },
    {
      "id": "nikudanHariSensha",
      "nome": "Nikudan Hari Sensha (Tanque Humano de Espinhos)",
      "nivel": 2,
      "acao": "Completa",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Hijutsu Akimichi. Variação do Nikudan Sensha e segue todas as suas regras (atropelar com investida, dano de ataque corporal comum, alvo testa Vigor Dif 2 + CC para não ser derrubado; custo 1 de chakra + custo do Baika). Antes de executar, o usuário saca uma corrente de kunais e a enrola ao redor do corpo (ação parcial) para adicionar o tipo corte ao dano da técnica. Opcionalmente, pode usar 1 ponto de chakra para fazer os cabelos crescerem e ficarem afiados, reduzindo a preparação para somente uma ação livre.",
      "fonte": "LB p. 152-153"
    },
    {
      "id": "bunbunBaika",
      "nome": "Bunbun Baika no Jutsu (Técnica de Expansão Parcial)",
      "nivel": 3,
      "acao": "Livre",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu Akimichi. Pré-requisito: Lutador (aptidão). Alcance pessoal, duração instantânea. Permite expandir um ou ambos os braços ou pernas e usar o peso aumentado para ampliar os ataques físicos. A parte expandida fica do tamanho Grande para receber os benefícios do tamanho (alcance CC de 2m e +1 em Força); além disso, o usuário recebe +1 de precisão em testes de atropelar, empurrar, agarrar e derrubar. O bônus de precisão desta técnica não é cumulativo com o de outras manobras. Sem custo próprio no texto: custo de chakra igual ao nível usado (regra geral).",
      "fonte": "LB p. 152-153"
    },
    {
      "id": "choudanBakugeki",
      "nome": "Choudan Bakugeki (Bombardeio do Míssil Borboleta)",
      "nivel": 4,
      "acao": "Padrão",
      "custoChakra": 3,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Hijutsu Akimichi. Pré-requisitos: Corpulência; Resiliência (aptidões). Alcance toque, duração instantânea. Para usar esta técnica, é preciso estar no Modo Chou (ver Controle de Caloria, LB p. 154). O usuário foca todo seu chakra no punho e desfere um soco em um único alvo, causando o dano comum de um ataque corpo-a-corpo com +3 de dano base. Não pode ser usada com o aumento de tamanho do Baika no Jutsu, exceto a partir do nível 7; a partir do nível 8, a cada nível de poder a técnica recebe +1 de bônus de dano adicional se usada com o aumento de tamanho (+4 no nível 8, +5 no nível 9, e assim por diante).",
      "fonte": "LB p. 153"
    },
    {
      "id": "controleDeCaloria",
      "nome": "Controle de Caloria (Técnica Restrita)",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita. Pré-requisito: Vigor 14; Corpulência; Resiliência (aptidões). A queima de caloria possui três níveis: Verde (perde 3 de Vitalidade, recebe 6 de chakra e Força +2; penalidade fatigado por 1 turno), Amarelo (perde 5 de Vitalidade, recebe 10 de chakra e Força +4; penalidade exausto por 2 turnos) e Vermelho (perde 7 de Vitalidade, recebe 14 de chakra e Força +6, e entra no Modo Chou; penalidade inconsciente por 24 horas, a menos que passe em teste de Vigor Dif 23). Usar qualquer nível é uma ação parcial, cada nível só pode ser usado uma única vez por cena e, se usar um nível mais alto, não poderá usar o mais baixo depois. O bônus de chakra é cumulativo entre os níveis, dura por uma cena e não pode ultrapassar a reserva máxima. No Modo Chou, o usuário deixa de sofrer as penalidades da aptidão Resiliência e pode substituir sua Agilidade pelo dobro do seu nível no poder Baika Ninpou para cálculo de deslocamento e testes de Finta, caso não esteja sob efeito do aumento de tamanho do Baika no Jutsu. A duração é sustentada; através das pílulas coloridas, reduz para contínua por 3 turnos e as penalidades vêm no final do último turno. No Vermelho, a penalidade é inconsciente por 24 horas, a menos que passe em teste de Vigor Dif 23 para ficar somente exausto pelo mesmo tempo; ao alcançar Vigor 16, não precisa mais de teste para se manter consciente. Recuperar as calorias perdidas exige uma semana inteira de dieta hipercalórica; se usou o nível 3, durante esse tempo perde os benefícios da aptidão Resiliência (mas mantém as penalidades).",
      "fonte": "LB p. 153-154"
    },
    {
      "id": "sanshokuNoGanyaku",
      "nome": "Sanshoku no Gan'yaku (Três Pílulas Coloridas)",
      "nivel": null,
      "acao": "Item",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Itens secretos do clã Akimichi. Todo Akimichi tem acesso gratuito a esses itens, que ocupam 1 compartimento. Cada pílula permite ao Akimichi usar o Controle de Caloria no nível correspondente à sua cor (Verde Espinafre, Amarelo Caril e Vermelha Pimenta), ainda que o personagem não cumpra o pré-requisito de Vigor. Pegar e ingerir uma das pílulas durante o combate é uma ação parcial. Ao ingerir uma pílula, o efeito de cansaço da pílula anterior é temporariamente negado. Usar o Controle de Caloria através das pílulas reduz sua duração para contínua por 3 turnos e, no final do último turno, o usuário sofre as penalidades do nível usado. Se o personagem usou a pílula vermelha, morrerá após 24 horas, a menos que receba tratamento ou passe em outro teste de Vigor; ao alcançar Vigor 16, não precisa mais de teste para se manter consciente. Ingerir qualquer quantidade de pílulas coloridas junto de Pílulas do Soldado gera intoxicação.",
      "fonte": "LB p. 155"
    }
  ],
  "hatake": [
    {
      "id": "espadaDeChakraBranco",
      "nome": "Espada de Chakra Branco",
      "nivel": null,
      "acao": "Item",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Arma especial do clã Hatake, construída e fornecida gratuitamente pelo clã. Pré-requisito: Destreza 8. Dano +2, crítico 15-16, 1 item/1 compartimento, tipo corte. O dano de arma aumenta para +3 ao atingir Destreza 10 e para +4 ao atingir Destreza 12 (sem o benefício caso use a espada com Ambidestria). O usuário pode usar o atributo Espírito no lugar da Força para calcular o dano base de seus ataques com esta arma. Para usá-la sem penalidade, é necessária a aptidão Usar Arma ou Presa de Prata. É uma arma energizável e a aptidão Acuidade se aplica a ela. É uma espada especial leve; fragilidade: durabilidade semelhante à de uma arma comum, podendo ser danificada com o uso.",
      "fonte": "LB p. 156"
    }
  ],
  "hyuuga": [
    {
      "id": "byakugan",
      "nome": "Byakugan",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisito: Percepção 1. Ativar o Byakugan requer uma ação parcial e 1 ponto de chakra; duração contínua por uma cena, podendo ser ativado durante a defesa. Enquanto ativo, o usuário ganha Visão de Raio-X em 360° (através de qualquer matéria e nível de Cobertura), Visão de Chakra e Visão Através do Chakra, não sofre penalidades de Camuflagem Parcial ou Total do ambiente, não pode sofrer ataque surpresa nem ser flanqueado e pode, uma vez por cena e como ação livre, simular 2 dados em qualquer teste de Percepção, Procurar, Prontidão e Rastrear no qual possa utilizar sua visão. Também permite Analisar Emoção (flutuações de chakra, batimentos e respiração), Medir Poder (nível aproximado da ficha) e Distinguir Chakra (assinatura de cada criatura). Alcance padrão de 10m +2m por nível de Rastrear; Alcance Estendido (Rastrear 5): dobrar o alcance padrão iniciando concentração com selos de mão — a partir do turno seguinte, enquanto mantiver concentração; Alcance Progressivo (Rastrear 9): permanecendo concentrado e imóvel por 2 minutos (20 rodadas), o alcance passa a ser de 50m por nível de Rastrear somente enquanto se mantiver imóvel e concentrado (custa chakra igual à metade do nível de Rastrear).",
      "fonte": "LB p. 157-158"
    },
    {
      "id": "tenketsuByakugan",
      "nome": "Tenketsu Byakugan",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisitos: Byakugan; Procurar 7; Prontidão 7; Rastrear 7. Ao usar a aptidão Byakugan, o usuário recebe o benefício adicional do Selamento de Tenketsu: sempre que acertar o oponente com um ataque básico Juuken, o alvo deve realizar um teste de Vigor (Dif 7 + 2x Nível de Juuken) e, caso falhe, terá um de seus tenketsus selados e perderá 2 pontos de chakra (os pontos selados são recuperados após uma noite de descanso). Se o alvo se defender com Bloqueio desarmado, mesmo bem-sucedido, o teste de selamento ainda deve ser feito, exceto se o alvo também possuir o Tenketsu Byakugan.",
      "fonte": "LB p. 158-159"
    },
    {
      "id": "juuken",
      "nome": "Juuken (Punho Gentil) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. Pré-requisitos: Espírito 1; Byakugan; Acuidade (aptidão). Para utilizá-lo, o usuário precisa estar com o Byakugan ativo. Cada ataque na postura Juuken é um ataque desarmado de dano letal, com dano base igual a (Destreza ÷ 2) + 1 de dano de arma; o dano de arma aumenta automaticamente com o nível do poder (Juuken 4: 2; Juuken 5: 3; Juuken 6: 4, máximo). O Juuken ignora metade da dureza de corpo passiva (máximo de 2 pontos ignorados). O personagem ganha as técnicas do poder conforme o nível: Juuken (nível 1), Jūkenpō Ichigekishin (nível 2), Hakkeshou Kaiten (nível 3), Hakke Sanjuuni Shou (nível 4), Hakke Kuushou (nível 5), Hakke Rokujuuyon Shou (nível 6), Juuho Soushiken (nível 7) e Hakke Hyakunijuuhachi Shou (nível 8).",
      "fonte": "LB p. 159"
    },
    {
      "id": "juukenNv1",
      "nome": "Juuken (Punho Gentil) — Nível 1",
      "nivel": 1,
      "acao": "Livre",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Postura de Luta; Kekkei Genkai; Controle de Chakra. Alcance pessoal, duração contínua, custo 0 de chakra. Ativa a postura Juuken: os golpes são feitos com as mãos, causam dano letal e têm dano base de (Destreza ÷ 2) + 1 de dano de arma. É possível usar aptidões de manobra com os golpes do Juuken nível 1, mas não com as demais técnicas deste poder (a menos que a técnica diga que possa).",
      "fonte": "LB p. 159"
    },
    {
      "id": "jukenpoIchigekishin",
      "nome": "Jūkenpō Ichigekishin (Estilo Punho Gentil: Explosão do Corpo)",
      "nivel": 2,
      "acao": "Padrão",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Alcance 3m, duração instantânea. O Hyuuga expele chakra de cada tenketsu de seu corpo, criando uma explosão que não causa dano, mas afasta inimigos em combate corpo-a-corpo a no máximo 3m (teste de CD contra as defesas dos alvos); os atingidos devem passar em teste de Acrobacia (Dif 13) para não ficarem caídos ao chão. Criaturas agarrando o usuário não têm direito à defesa (sucesso automático), a menos que desistam da manobra agarrar como reação. A técnica causa 2 de dano base por nível do poder a amarras e prisões sobre o corpo do usuário e repele elementos imateriais sobre o corpo, desde que o poder ou custo de chakra sejam inferiores ao nível do poder. A técnica é de puro chakra e invisível a olhos comuns: criaturas que não possuam a capacidade de sentir ou ver o chakra são consideradas desprevenidas. Não afeta criaturas de tamanho enorme ou maior.",
      "fonte": "LB p. 160"
    },
    {
      "id": "hakkeshouKaiten",
      "nome": "Hakkeshou Kaiten (Rotação Divina do Octograma)",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Alcance pessoal, duração instantânea. Requer movimentos livres: não é possível usá-lo impedido ou com restrição de movimento do corpo. Uso ofensivo: custa 2 de chakra, atinge todos até 2m do usuário (5m no nível de poder 6) e causa dano comum de um ataque juuken; quem for atingido deve ser bem-sucedido em teste de Acrobacia ou Vigor (Dif 7 + 2x Nível do Poder) para não ficar caído. Uso defensivo: custa 1 de chakra por nível usado do poder e é uma manobra de Defender com Técnica, usando o nível de CC para ataque desarmado no lugar do LM, com dureza igual a 3 + 2x o Nível usado do Poder (que não pode ser ignorada); se a dureza for superada, o Kaiten é interrompido e o usuário sofre o dano excedente. Se ninguém será ferido no uso defensivo, o usuário precisa somente de uma ação parcial. No uso defensivo, criaturas dentro do alcance sofrem dano com grau calculado pelo resultado do teste de defesa da técnica; o inimigo que atacou não terá direito a defesa, os demais se defendem normalmente.",
      "fonte": "LB p. 160-161"
    },
    {
      "id": "hakkeSanjuuniShou",
      "nome": "Hakke Sanjuuni Shou (32 Pontos do Octograma)",
      "nivel": 4,
      "acao": "Padrão",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Pré-requisitos: Tenketsu Byakugan; Ataque Múltiplo (aptidão). Alcance toque, duração instantânea. O usuário realiza 3 ataques juuken pela regra da aptidão Ataque Múltiplo, com +3 de bônus de dano (somado antes da divisão dos golpes); aptidões de combate aplicáveis ao Ataque Múltiplo (como Crítico Aprimorado e Ataque em Movimento) também são aplicáveis, e ao conseguir um Acerto Crítico em um dos golpes, os golpes seguintes são considerados Sucessos Automáticos; para cada golpe bem-sucedido, a vítima perde 3 pontos de chakra devido ao selamento dos tenketsus. Se conseguir retirar chakra nos 3 golpes, o oponente terá que passar em teste de Vigor (Dif 7 + 2x Nível de Juuken) para não ficar atordoado até o final de seu próximo turno.",
      "fonte": "LB p. 161"
    },
    {
      "id": "hakkeKuushou",
      "nome": "Hakke Kuushou (Palma Aérea do Octograma)",
      "nivel": 5,
      "acao": "Padrão",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Alcance 20m, duração instantânea. O usuário libera um impulso de chakra da palma da mão, usando sua habilidade Combate Corporal no teste de ataque, podendo atingir alvos a até 20m e causando dano normal de um ataque juuken. Ao ser atingido, o oponente deve passar em teste de Acrobacia ou Força (Dif 9 + 2x Nível de Juuken) para não ser jogado 3m para trás, ficando caído ao chão.",
      "fonte": "LB p. 161"
    },
    {
      "id": "hakkeRokujuuyonShou",
      "nome": "Hakke Rokujuuyon Shou (64 Pontos do Octograma)",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": 6,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Pré-requisitos: Tenketsu Byakugan; Ataque Múltiplo (aptidão). Alcance toque, duração instantânea. Funciona como a versão menor (Hakke Sanjuuni Shou), porém com +4 de bônus de dano (somado antes da divisão dos golpes); para cada golpe bem-sucedido, a vítima perde 4 pontos de chakra. Se conseguir retirar chakra nos 3 golpes, o oponente terá que passar em teste de Vigor (Dif 7 + 2x Nível de Juuken) para não ficar atordoado até o final de seu próximo turno e fatigado pelo restante da cena. Ao conseguir um Acerto Crítico em um dos golpes do Ataque Múltiplo, os golpes seguintes são considerados Sucessos Automáticos.",
      "fonte": "LB p. 161-162"
    },
    {
      "id": "juuhoSoshiken",
      "nome": "Juuho Soushiken (Punho dos Leões Gêmeos)",
      "nivel": 7,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Pré-requisito: Ataque Múltiplo (aptidão). Alcance pessoal, duração sustentada, custo de ½ nível do poder por turno. O usuário concentra chakra em ambas as mãos, que assume a forma de cabeças de leão, e passa a poder usar a aptidão Ataque Múltiplo como regra especial: realiza 2 a 3 ataques pela regra do Ataque Múltiplo, com cada golpe individual causando dano base igual ao nível usado do poder. Gasta uma ação padrão para desferir 2 golpes e uma ação completa para 3. Não é possível usar esta técnica com o Selamento de Tenketsu nem com outras aptidões de manobra.",
      "fonte": "LB p. 162"
    },
    {
      "id": "hakkeHyakunijuuhachiShou",
      "nome": "Hakke Hyakunijuuhachi Shou (128 Pontos do Octograma)",
      "nivel": 8,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu / Kekkei Genkai; Controle de Chakra. Pré-requisitos: Tenketsu Byakugan; Ataque Múltiplo (aptidão). Alcance toque, duração instantânea, custo de chakra igual ao nível do poder. Versão ampliada do Rokujuuyon Shou: 3 ataques juuken pela regra do Ataque Múltiplo, com +1 de bônus de dano por nível do poder (somado antes da divisão dos golpes); para cada golpe bem-sucedido, a vítima perde 5 pontos de chakra, aumentando em 1 a cada 3 níveis de poder acima de 8. Se conseguir retirar chakra nos 3 golpes, o oponente terá que passar em teste de Vigor (Dif 7 + 2x Nível de Juuken) para não ficar atordoado até o final de seu próximo turno e fatigado pelo restante da cena. Ao conseguir um Acerto Crítico em um dos golpes do Ataque Múltiplo, os golpes seguintes são considerados Sucessos Automáticos.",
      "fonte": "LB p. 162"
    }
  ],
  "inuzuka": [
    {
      "id": "companheiroAnimal",
      "nome": "Companheiro Animal",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisito: Lidar com Animais 1. O usuário tem um animal companheiro (lobo ou cão) como Parceiro (Comandar Parceiro, LB p.269), com ficha igual à do personagem, porém com 2 níveis a menos em todos os atributos, habilidades e perícias (mínimo zero; esta penalidade não conta no limite de penalidade de precisão). As perícias fora da lista de permitidas são consideradas em nível zero. Vitalidade e Chakra são calculados pelas fórmulas comuns, usando Vigor e Espírito diminuídos em 2 níveis. O cão também pode usar o poder Shikakyu, desde que a técnica permita, e as aptidões do Inuzuka que estejam na lista permitida. Aptidões Permitidas: Acuidade, Ataque em Movimento, Especialista, Intuição, Reflexos, Velocista, Perito, Perícia Inata, Lutador, Ponto Cego, Ataque Atordoante, Ataque Poderoso, Derrubar Agressivo, De Pé, Desarme Agressivo, Rasteira e Hakken no Jutsu. Perícias Permitidas: Acrobacia, Atletismo, Escapar, Furtividade, Procurar, Prontidão e Rastrear. O animal tem tamanho Pequeno, cresce para Médio com Lidar com Animais 10 e para Grande com nível 14, quando passa a ser capaz de falar a língua humana (frases compreensíveis, não perfeitas). Com Lidar com Animais 16 e 18, o usuário pode adquirir mais um animal em cada um desses níveis (Matilha); esses companheiros falham em qualquer teste de Habilidade de Combate e são considerados capangas. Se o animal morrer, outro poderá ser adquirido após treinamento ininterrupto (dedicação integral) por um número de dias igual a 6 vezes o nível de Lidar com Animais do personagem; tendo uma Matilha, pode escolher um dos cães como novo companheiro principal e o novo animal entra na matilha em seu lugar.",
      "fonte": "LB p. 163-164"
    },
    {
      "id": "hakkenNoJutsu",
      "nome": "Hakken no Jutsu (Técnica de Detecção)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisito: Rastrear 1. Ativar o Hakken é uma ação livre e requer 2 pontos de chakra; desativar é ação livre e grátis. Duração contínua. Enquanto ativo, o personagem amplia o alcance de seu olfato para 10m +2m por nível de Rastrear, não precisa de teste para detectar odores dentro do alcance (salvo interferências como vento ou chuva) e recebe -1 nível de dificuldade em testes de Prontidão, Rastrear e Procurar sempre que puder utilizar seu olfato. Também tem direito a um teste de Rastrear para notar a presença do oponente quando estiver prestes a receber um ataque surpresa, adicional a quaisquer outros testes que tenha direito.",
      "fonte": "LB p. 164-165"
    },
    {
      "id": "shikakyu",
      "nome": "Shikakyu (Quadrúpede) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. O personagem ganha as técnicas do poder conforme o nível: Shikakyu no Jutsu (nível 1), Juujin Bunshin no Jutsu (nível 2), Tsuuga (nível 3), Sotorou (nível 5), Garouga (nível 6), Santorou (nível 7) e Ooiga Gatenga (nível 8). O livro não lista técnica de nível 4 para este poder.",
      "fonte": "LB p. 165"
    },
    {
      "id": "shikakyuNoJutsu",
      "nome": "Shikakyu no Jutsu (Técnica Quadrúpede)",
      "nivel": 1,
      "acao": "Parcial",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank D / Hijutsu. Pré-requisito: Hakken no Jutsu (aptidão). Alcance pessoal, duração contínua. O usuário envolve todo o corpo com chakra e apoia mãos e joelhos ao chão, ganhando armas naturais de garra e mordida que causam dano letal, com dano base de (Força ÷ 2) + 1 de dano de arma; o dano de arma aumenta com o nível do poder (Shikakyu 4: 2; Shikakyu 5: 3; Shikakyu 6: 4, máximo). O usuário ainda recebe +1 de precisão em testes de Intimidação e +2 em iniciativa. Esta técnica pode ser usada pelo Companheiro Animal.",
      "fonte": "LB p. 165"
    },
    {
      "id": "juujinBunshin",
      "nome": "Juujin Bunshin no Jutsu (Técnica do Clone do Homem-Besta)",
      "nivel": 2,
      "acao": "Movimento",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank D / Hijutsu. Pré-requisito: Companheiro Animal (aptidão). Alcance toque, alvo 1 cão companheiro animal, duração contínua. O usuário transforma seu companheiro animal em uma cópia perfeita de si mesmo, com a mesma categoria de tamanho, atributos, habilidades de combate e perícias do usuário (seguindo as regras de permissão da aptidão Companheiro Animal); Vitalidade e Chakra são os mesmos da ficha original do animal e ele ainda é considerado um Parceiro. Os ataques corpo-a-corpo e de armas de arremesso do clone têm o mesmo dano base que teriam se feitos pelo usuário, respeitando a regra de dano de parceiros. Tendo mais de um companheiro animal, pode usar a técnica simultaneamente em todos eles, pagando o custo de chakra para cada um. O clone possui os mesmos itens que o personagem, porém os explosivos não podem ser usados, os efeitos especiais de armas especiais também não, nem itens dependentes de chakra (como tarja explosiva). Se o Inuzuka estiver sob efeito do Shikakyu no Jutsu, é visualmente impossível distingui-lo do clone animal. A transformação pode ser cancelada pela vontade do usuário como ação livre; se o animal ficar inconsciente ou perder mais da metade de sua Vitalidade, a transformação é cancelada e não poderá ser feita novamente naquela cena.",
      "fonte": "LB p. 165-166"
    },
    {
      "id": "tsuuga",
      "nome": "Tsuuga (Presa Perfurante)",
      "nivel": 3,
      "acao": "Completa",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu Rank D / Hijutsu. Pré-requisito: Lutador (aptidão). Duração instantânea. Para executar a técnica, o usuário deve ter o Shikakyu no Jutsu ativo e estar a no mínimo 3 metros de distância do alvo. Funciona como uma ação de atropelar com investida que causa dano igual a um ataque com garras da técnica Shikakyu; o alvo tem direito a um teste de Vigor para não ser derrubado (Dif 2 + CC do personagem). Se o companheiro animal estiver sob efeito do Juujin Bunshin, ele poderá realizar o Tsuuga simultaneamente ao usuário (Gatsuga), com cada um gastando suas ações e custos de chakra, e o Inuzuka terá o dano dobrado.",
      "fonte": "LB p. 166"
    },
    {
      "id": "sotorou",
      "nome": "Sotorou (Lobo de Duas Cabeças)",
      "nivel": 5,
      "acao": "Movimento",
      "custoChakra": 3,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank B / Hijutsu. Pré-requisito: Disfarces 8. Alcance toque (precisa tocar o Companheiro Animal), duração contínua, custo de 3 de chakra por turno. O usuário se junta ao seu companheiro animal para se transformar em um único ser: um gigantesco lobo de duas cabeças. A forma Sotorou é tratada como uma única criatura (inclusive contra ataques mentais), com a mesma ficha do usuário, porém com categoria de tamanho aumentada para Enorme, recebendo os bônus e penalidades naturais desse tamanho. Nesta forma, todos os danos na Vitalidade e custos de Chakra são retirados do Inuzuka. Sempre que fizer um ataque corpo-a-corpo básico (manobra Golpear) ou caso esteja agarrando um alvo, o Inuzuka recebe um ataque corporal extra contra o mesmo alvo, causando metade de seu dano base normal, sem poder ser usado para manobras ou aptidões.",
      "fonte": "LB p. 166-167"
    },
    {
      "id": "garouga",
      "nome": "Garouga (Presa do Lobo)",
      "nivel": 6,
      "acao": "Completa",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu Rank B / Hijutsu. Duração instantânea. Esta técnica consiste em usar o Tsuuga dentro da forma Sotorou: usa todas as regras do Tsuuga, porém com os modificadores para o tamanho Enorme e com +6 de bônus de dano.",
      "fonte": "LB p. 167"
    },
    {
      "id": "santorou",
      "nome": "Santorou (Lobo de Três Cabeças)",
      "nivel": 7,
      "acao": "Movimento",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank A / Hijutsu. Pré-requisitos: Disfarces 12; um clone ou matilha. Alcance toque (precisa tocar o Companheiro Animal e o Clone), duração contínua, custo de 4 de chakra por turno. O usuário cria um Kage Bunshin antes da execução e, unindo a si próprio, seu companheiro animal e seu clone, se transforma em um lobo gigante de três cabeças; caso possua mais de um companheiro animal, é possível utilizá-lo no lugar do clone (matilha). A forma Santorou é tratada como uma única criatura (inclusive contra ataques mentais), com a mesma ficha do usuário, porém com categoria de tamanho aumentada para Imenso, recebendo os bônus e penalidades naturais desse tamanho. Nesta forma, todos os danos na Vitalidade e custos de Chakra são retirados do Inuzuka. Sempre que fizer um ataque corpo-a-corpo básico (manobra Golpear) ou caso esteja agarrando um alvo, o Inuzuka recebe um ataque corporal extra contra o mesmo alvo, causando metade de seu dano base normal, sem poder ser usado para manobras ou aptidões.",
      "fonte": "LB p. 167"
    },
    {
      "id": "ooigaGatenga",
      "nome": "Ooiga Gatenga (Perseguição da Presa Giratória)",
      "nivel": 8,
      "acao": "Completa",
      "custoChakra": 3,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Taijutsu Rank B / Hijutsu. Duração instantânea. Estando na forma de Lobo de Três Cabeças, o usuário gira sobre si mesmo verticalmente, transformando-se em uma esfera de velocidade feroz. Usa todas as regras do Tsuuga, porém com os modificadores para o tamanho Imenso e com bônus de dano igual ao nível do poder; devido ao imenso tamanho, é considerado um ataque em área de linha com 5m de largura.",
      "fonte": "LB p. 167"
    }
  ],
  "nara": [
    {
      "id": "kageShibari",
      "nome": "Kage Shibari no Jutsu (Técnica da Prisão das Sombras)",
      "nivel": 1,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alvo 1 ou mais criaturas vivas, alcance curto (5m +2m por nível do poder), duração concentração, custo de 1 de chakra por nível do poder. O usuário estende sua sombra (sobre qualquer superfície, mesmo a água) até a sombra do alvo; se o teste de CD for bem-sucedido, o alvo fica paralisado pela duração da técnica, e o usuário é obrigado a se manter imóvel e concentrado, ou a técnica é desfeita. Técnica silenciosa: sob camuflagem, atrás de cobertura ou como ataque furtivo, o alvo recebe -3 na reação de Esquiva e na manobra Antecipar, sem direito a outras defesas. Técnica lenta: às vistas do alvo, o usuário tem -3 de precisão em Combate à Distância. A vítima escapa usando uma ação padrão e passando em teste de Força (Dif 9 + Nível usado do Poder + 1/2 da Inteligência do usuário, arredondado para cima); essa regra de resistência vale para todas as técnicas do poder. Alcance: +1m por nível sob o sol nascente/poente ou luz de bomba luminosa, -1m por nível sob o sol do meio-dia, +1m para cada sombra de objeto do ambiente usada para ampliar; não é possível usar em locais totalmente escuros. Duração máxima de 1 +1 por nível do poder (máximo de 6 turnos); cada reutilização na mesma cena, bem-sucedida ou não, reduz a duração em 1 turno (mínimo de 2). É possível prender até 1 alvo para cada 2 níveis no poder (nesse caso, somente pela duração mínima de 2 turnos); contra capangas, a duração é dobrada. Alvo agarrado/impedido ou com deslocamento limitado: não pode usar Antecipar e a Esquiva tem valor fixo igual a 9; ajustes de caído/alado não afetam esta técnica.",
      "fonte": "LB p. 168-169"
    },
    {
      "id": "kageMane",
      "nome": "Kage Mane no Jutsu (Técnica da Imitação das Sombras)",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alvo 1 ou mais criaturas vivas, alcance curto (5m +2m por nível do poder), duração concentração, custo de 1 de chakra por nível do poder. Segue as mesmas regras do Kage Shibari no Jutsu (inclusive duração e limite compartilhados), com a diferença de que os alvos capturados imitam os movimentos corporais do usuário: o usuário se desloca normalmente e a vítima desloca na mesma direção, distância e velocidade (a técnica desfaz se o deslocamento afastar além do alcance); gestos também são imitados (pegar objeto ao alcance idem). Imitação perfeita só com vítima minimamente humanoide (bípede, dois braços e duas pernas); senão, só imitação de deslocamento. As imitações não gastam as ações da vítima. Criatura voadora capturada cai imediatamente do céu. Evoluções: Sombra Preparada (requer nível 7: após errar, mantém o Kage Mane preparado de forma sustentada e pode reutilizá-lo uma única vez por ação padrão, sem selos, pagando novamente o custo e recomeçando o limite de duração; reutilizado a 1m, o alvo não nota e recebe -3 na Esquiva, sem outras defesas); Sombra Guiada (requer nível 8: usa o Kage Mane num aliado com conexão fraca p/ ele se mover livremente, sob concentração; quando a sombra do aliado encostar na de um inimigo a 1m, pode liberar p/ tentar prender o oponente pagando novamente o custo, com benefícios de Técnica Silenciosa, e só então o limite de duração começa); Sombra Perfeita (requer nível 9: o Kage Mane passa a ter duração sustentada).",
      "fonte": "LB p. 169-170"
    },
    {
      "id": "kageManeShuriken",
      "nome": "Kage Mane Shuriken no Jutsu (Técnica da Imitação da Shuriken das Sombras)",
      "nivel": 4,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alcance curto (5m +2m por nível do poder), duração concentração (máximo de 2 turnos), custo de 1 de chakra por nível do poder. Com uma ação parcial (adicional à ação de sacar a arma), o usuário prepara o Kage Mane no Jutsu e o transfere para uma arma projétil feita de material especial que facilite a condução de chakra, como a Aian Nakkuru, e depois a arremessa sobre o alvo mirando sua sombra. Se o alvo não conhecer a real intenção do arremesso, receberá -2 de precisão em sua Esquiva e na manobra Antecipar. Se bem-sucedido, o alvo ficará paralisado, sofrendo os efeitos do Kage Shibari no Jutsu pela duração da técnica. Enquanto o alvo estiver paralisado por esta técnica, o usuário poderá utilizar o Kage Mane no Jutsu no mesmo como uma ação livre, pagando seu custo de chakra.",
      "fonte": "LB p. 170-171"
    },
    {
      "id": "kageKubishibari",
      "nome": "Kage Kubishibari no Jutsu (Técnica do Estrangulamento das Sombras)",
      "nivel": 5,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alvo: criatura capturada pelo Kage Mane ou Kage Shibari. Duração a mesma do Kage Mane ou Shibari, custo de 1 de chakra por nível do poder. O usuário pode escolher um alvo para cada 6 pontos de Espírito, estender sua sombra até seus pescoços e apertá-los para estrangular. Usando sua ação de movimento naquele turno, transforma seu Kage Mane (ou Kage Shibari) no Kage Kubishibari, mantendo a contagem de duração e a concentração; no final de cada turno seu, causa dano fixo de sufocamento à vítima igual ao Nível usado do Poder + 1/2 da Inteligência, mesmo se a vítima prender a respiração. O alvo pode usar uma ação padrão para ter direito a um teste de Força para se livrar da técnica; se tiver sucesso, ainda estará preso pelo Kage Mane (ou Kage Shibari) e precisará se libertar dele; se esta técnica e o Kage Mane forem usados em níveis diferentes, as dificuldades de cada teste são calculadas pelos respectivos níveis. Após ficar totalmente livre, a vítima fica fatigada até o final do próximo turno dela.",
      "fonte": "LB p. 171"
    },
    {
      "id": "kageyose",
      "nome": "Kageyose no Jutsu (Técnica da Coleção das Sombras)",
      "nivel": 6,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alcance curto (5m +2m por nível do poder), duração sustentada ou concentração (Algemar), custo de 1 de chakra por nível do poder. O usuário materializa sua sombra em filamentos negros que seguram/apanham objetos pequenos com total destreza, criando no máximo 2 filamentos para cada nível usado do poder; como ação padrão, pode reunir todos os filamentos em um único ponto, trazendo os objetos que estejam carregando (ex.: kunais, tarjas explosivas). Lançar projétil apanhado com a sombra usa a precisão em Combate à Distância normalmente. Algema de Sombra: o usuário também pode prender um alvo enrolando-o com a sombra, seguindo as regras do Efeito Algemar Nv 6 do poder Ninpou (1 alvo para cada 2 filamentos); a dificuldade do teste para se libertar é a mesma do Kage Mane e os filamentos possuem dureza igual ao nível usado do poder + 1/2 da Inteligência do usuário.",
      "fonte": "LB p. 171-172"
    },
    {
      "id": "kageNui",
      "nome": "Kage Nui (Costura das Sombras)",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alvo uma ou mais criaturas, duração instantânea, custo de 1 de chakra por nível do poder. O usuário forma filamentos pontiagudos de sombra (mesma quantidade da técnica Kageyose); cada agulha causa 1 de dano base e possui o mesmo alcance e regras de uso da técnica Kage Mane, com a exceção de que o Kage Nui não é uma técnica lenta (sem penalidade às vistas do alvo). Costurar: executando a técnica como ação completa, se for bem-sucedido com grau de dano 3 ou maior, o alvo ficará impedido por duração sustentada, usando as regras de Algema de Sombra do Kageyose; usando a técnica da mesma forma no mesmo alvo, com qualquer grau de dano, poderá deixá-lo paralisado mediante concentração. O alvo costurado não tem direito a usar a perícia Escapar para se livrar da técnica. Ao se livrar (teste de Força ou outro método), a vítima fica livre de todas as condições impostas, mesmo que a técnica tenha sido usada duas vezes sobre ela.",
      "fonte": "LB p. 172"
    },
    {
      "id": "kagezukami",
      "nome": "Kagezukami no Jutsu (Captura das Sombras)",
      "nivel": 8,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alvo uma ou mais criaturas, duração concentração, custo de 1 de chakra por nível do poder. Variação do Kage Mane: quando as sombras são conectadas, em vez de forçar que o inimigo copie seus movimentos, o Nara pode se manter imóvel e concentrado enquanto puxa e move o alvo para qualquer lugar de sua escolha, dentro do alcance da técnica. A vítima pode agir livremente, mas não pode se deslocar. As demais regras do Kage Mane permanecem.",
      "fonte": "LB p. 173"
    }
  ],
  "senju": [
    {
      "id": "maximizar",
      "nome": "Maximizar",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita. Pré-requisitos: Espírito ou Inteligência 15; Potencializar (aptidão). Ao comprar esta aptidão, escolha entre os poderes Mokuton ou Suiton. Quando usa a meta-aptidão Potencializar para o elemento escolhido, você pode aplicar todos os benefícios dela ao mesmo tempo. Pode ser escolhida e comprada como uma das duas Aptidões Especiais que o personagem tem direito pelo hijutsu Tensai.",
      "fonte": "LB p. 175"
    },
    {
      "id": "mokuton",
      "nome": "Mokuton (Elemento Madeira) — Poder Restrito",
      "nivel": null,
      "acao": "Poder",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito. Comprado como versão padrão dos poderes de ninjutsu elemental, seguindo as mesmas regras do poder Ninpou; pode utilizar todos os seus Efeitos. Técnicas podem ser produzidas a partir de qualquer lugar, incluindo o corpo do usuário (chakra convertido em fonte de vida), criando madeira/árvores e outros aspectos como sementes ou plantas com flores. Alcance médio (10m +2m por nível de Espírito); tamanho de até 1m de diâmetro/comprimento/largura/altura por nível de Espírito. Todo efeito Mokuton recebe +1 de dano base e +1 na dificuldade de resistência para os testes dos alvos. Efeitos permitidos: todos os efeitos de Ninpou e Imergir (Doton). O personagem recebe gratuitamente 1 nível em Doton e Suiton e pode utilizar o Efeito Canhão para Doton e Suiton usando o nível de Mokuton como parâmetro; mais níveis/efeitos nesses poderes exigem evoluí-los separadamente. Restrição de elemento: o personagem não pode aprender outros elementos além de Mokuton, Suiton e Doton.",
      "fonte": "LB p. 175-176"
    },
    {
      "id": "transmissor",
      "nome": "Transmissor (Mokuton — Efeito de Nível 2)",
      "nivel": 2,
      "acao": "Parcial",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo do Mokuton. Pré-requisito: Clone (Moku Bunshin). Alcance toque, alvo um Moku Bunshin, duração contínua. O personagem faz seu clone se desfazer em várias sementes que podem ser usadas para rastrear um alvo (basta implantar a semente na roupa do alvo ou fazê-lo ingeri-la); somente o usuário pode detectar as transmissões da semente. Segue as mesmas regras da aptidão Sensor, mas somente detecta alvos que estejam carregando a semente.",
      "fonte": "LB p. 176"
    },
    {
      "id": "selarChakra",
      "nome": "Selar Chakra (Mokuton — Efeito de Nível 6)",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo do Mokuton. Pré-requisito: Raio. Alcance comum do poder, alvo uma ou mais criaturas, dano 2 por nível do poder, duração instantânea ou concentração. Ao usar o efeito Raio, além de causar dano normalmente, o usuário pode selar parte do chakra da vítima: ao ser atingido, o alvo perderá pontos de chakra igual à metade do nível usado do poder. Selar Chakra Bijuu: o usuário também pode selar o chakra bijuu de um Jinchuuriki e reverter sua transformação caso esteja fora de controle, somente contra alvo com poder Jinchuuriki em nível inferior ao nível do usuário neste poder e que esteja no Modo Bijuu ou inferior; deve ser usada como ação preparada executada assim que o Jinchuuriki descontrolar ou entrar no alcance (dez pilares de madeira suprimem o chakra bijuu sob concentração) e o usuário não realiza teste de acerto — faz um teste de Espírito (Dif 7 + 2x Nível do poder Jinchuuriki do alvo); se bem-sucedido, todo o chakra é suprimido até o final da rodada; se falhar, o chakra bijuu ainda é suprimido, porém deve pagar novamente o custo de chakra deste efeito; após a conclusão, o alvo terá seu poder Jinchuuriki desativado e ficará inconsciente por 10 minutos. Evolução no nível 9: pode selar o chakra bijuu de Jinchuurikis com poder em nível igual ou inferior ao seu nível neste poder e quebrar técnicas de controle de Bijuus através do toque, utilizando as regras do jutsu básico Kai.",
      "fonte": "LB p. 176-177"
    },
    {
      "id": "golem",
      "nome": "Golem (Mokuton — Efeito de Nível 7)",
      "nivel": 7,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo do Mokuton. Alcance pessoal, duração contínua. O usuário cria um gigantesco monstro de madeira para lutar (qualquer aparência, de humanoide a dragão), com os mesmos atributos que ele (o valor de Força é substituído pelo seu nível de Espírito; modificadores de Força e Vigor do tamanho aplicados normalmente), tamanho imenso, dureza zero e somente metade da Vitalidade; as Habilidades de Combate do golem possuem o mesmo nível que as do usuário (incluindo Especialista, Maestria, Reflexos, Intuição e Acuidade), todas as perícias são em nível zero e o ataque corporal causa o dano comum do poder. O golem segue as regras de Comandar Parceiro, porém é controlado diretamente pelo usuário (não é necessário passar instruções) e não possui mente, logo não pode ser alvo de genjutsus; controlar exige concentração (sem ela, fica imóvel como objeto inanimado; a concentração não conta para a regra de divisão de dano de parceiros) e somente é possível controlar um único golem por cena. Enquanto controlado, age como personagem comum e o usuário pode utilizar qualquer técnica Mokuton através dele usando as ações do golem, mas o golem não pode utilizar outras técnicas ou aptidões do personagem. Com uma ação de movimento e pagando metade do custo de chakra do efeito, o usuário pode curar até metade da Vitalidade total do golem. Senjutsu: pode aplicar ao golem os bônus do Senjutsu, com exceção dos bônus de energia e desde que não acumulem com bônus de tamanho. Evolução no nível 10: o golem passa a ter tamanho colossal e seus ataques corporais comuns recebem gratuitamente o efeito Selar Chakra (no nível que o usuário possuir).",
      "fonte": "LB p. 177"
    },
    {
      "id": "aikagi",
      "nome": "Aikagi (Chave Mestra)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisito: Mokuton 1 (regra de Criação Livre). Alcance pessoal, duração instantânea. O usuário faz crescer de seu dedo indicador um pequeno pedaço de madeira que toma a forma de uma chave; ao colocá-la na fechadura, termina de moldá-la para ter o encaixe perfeito necessário para destrancar.",
      "fonte": "LB p. 178"
    },
    {
      "id": "daijurin",
      "nome": "Daijurin no Jutsu (Técnica da Grande Floresta)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Mokuton 2 (Raio). Alcance comum do poder, alvo uma ou mais criaturas, duração instantânea. O personagem conjura uma ou mais estacas de madeira em direção ao oponente para perfurá-lo, a partir do braço do próprio usuário, do chão ou de uma árvore próxima (sempre em linha até o alvo, sem contornar coberturas), causando dano segundo as regras do efeito Raio.",
      "fonte": "LB p. 178"
    },
    {
      "id": "mokuBunshin",
      "nome": "Moku Bunshin (Clone de Madeira)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Clone (aptidão); Mokuton 1. Alcance pessoal, duração contínua, custo de 1 de chakra por clone. Segue as regras das aptidões de Clone; o clone de madeira é mais resistente que os demais clones, possui Vitalidade igual a 1/5 da Vit do usuário, pode se comunicar telepaticamente com o usuário e é capaz de se fundir com árvores e plantas, como um uso gratuito do efeito Imergir Nv 2 do poder Doton, sem custo de chakra. Somente um personagem com Rinnegan original (não transplantado) consegue diferenciar entre um clone de madeira e o usuário. Com Clone Verdadeiro, o usuário pode criar e controlar 1 único clone de madeira capaz de utilizar jutsus básicos, poderes e aptidões, inclusive o poder Mokuton, mas não outro poder ou aptidão restrita; também pode usar Imergir Nv 4, caso o possua para o Mokuton, pagando o custo normal de chakra; os custos de chakra são retirados do próprio personagem.",
      "fonte": "LB p. 178"
    },
    {
      "id": "mokujin",
      "nome": "Mokujin no Jutsu (Técnica do Golem de Madeira)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisito: Mokuton 7 (Golem). Alcance pessoal, duração contínua. O usuário cria uma enorme criatura humanoide semelhante a uma estátua de madeira, geralmente com um dragão de madeira enrolado no tronco, usada como poderoso avatar de batalha. Esta técnica segue as regras do efeito Golem.",
      "fonte": "LB p. 179"
    },
    {
      "id": "mokujoheki",
      "nome": "Mokujōheki (Parede de Madeira)",
      "nivel": null,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisito: Mokuton 3 (Barreira). Alcance pessoal, duração instantânea. O personagem conjura próximo de si uma barreira feita de madeira para se proteger de um ataque; se usada dessa forma, requer um teste de Ler Movimento durante a ação defensiva. A barreira pode ter o formato de um muro ou semicírculo de metade do tamanho comum do poder e segue as regras do efeito Barreira do poder Ninpou; se for destruída, o usuário sofrerá os danos excedentes.",
      "fonte": "LB p. 179"
    },
    {
      "id": "nittenSuishu",
      "nome": "Nitten Suishu (Décimo Edito sobre a Iluminação)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Mokuton 6 (Selar Chakra). Ação padrão (manobra Preparar), alcance médio (10m +2m por nível de Espírito), duração concentração. O usuário usa este efeito para selar o chakra bijuu de um Jinchuuriki e reverter sua transformação caso esteja fora de controle; dez pilares de madeira surgem ao redor do alvo e começam a suprimir o chakra da bijuu enquanto o usuário mantém concentração. No final da rodada, todo o chakra da bijuu é suprimido, o alvo terá seu poder Jinchuuriki desativado e ficará inconsciente por 10 minutos. Esta técnica segue as regras do efeito Selar Chakra.",
      "fonte": "LB p. 179"
    },
    {
      "id": "senpouShinSusenju",
      "nome": "Senpou: Shin Susenju (Arte Eremita: Mil Milhares de Mãos Verdadeiras)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Senjutsu 13; Mokuton 13 (Golem Nv 10 e Flechas Nv 9); Maximizar; somente para PdM. Alcance comum do poder, alvo uma ou mais criaturas, duração instantânea. Para usar esta técnica, é preciso primeiro estar com o Modo Eremita ativo e criar um Golem Nv 10; gastando 5 pontos de Chakra Senjutsu, o usuário aumenta o tamanho do golem para incrível e, através dele, utiliza o efeito Flechas Nv 9, também melhorando o efeito com Chakra Senjutsu (bônus à escolha) e usando a aptidão Maximizar.",
      "fonte": "LB p. 179"
    },
    {
      "id": "shichuro",
      "nome": "Shichūrō no Jutsu (Técnica da Prisão de Quatro Pilares)",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisito: Mokuton 6 (Barreira Nv 6). Alcance médio (10m +2m por nível de Espírito), duração contínua. O usuário envia seu chakra para o solo, fazendo pilastras de madeira crescerem e se conectarem formando uma prisão; a prisão de madeira possui regras e parâmetros determinados pelo efeito Barreira do poder Ninpou (largura, altura, comprimento e dureza).",
      "fonte": "LB p. 180"
    },
    {
      "id": "soushinki",
      "nome": "Soushinki (Semente Transmissora)",
      "nivel": null,
      "acao": "Parcial",
      "custoChakra": 2,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Kekkei Genkai. Pré-requisitos: Clone (Moku Bunshin); Mokuton 2 (Transmissor). Alcance toque, alvo um Moku Bunshin, duração contínua. O personagem faz seu clone se desfazer em várias sementes que podem ser usadas para rastrear um alvo (basta implantar a semente na roupa do alvo ou fazê-lo ingeri-la); somente o usuário pode detectar as transmissões da semente. Este efeito segue as mesmas regras da aptidão Sensor, mas somente detecta alvos que estejam carregando a semente de alguma forma.",
      "fonte": "LB p. 180"
    }
  ],
  "yamanaka": [
    {
      "id": "shintenshin",
      "nome": "Shintenshin no Jutsu (Técnica da Troca de Mente)",
      "nivel": 1,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu Rank C / Hijutsu. Alcance curto (5m +1m por nível de Inteligência), duração de 1 dia por nível do poder, custo de chakra igual ao nível do poder. Resistir aos efeitos deste poder requer teste de Inteligência, Dif 9 + nível do poder + 1/2 da Inteligência do usuário (arredondado para cima); Capangas falham em todos os testes de Int contra este poder. O usuário transfere totalmente sua consciência para o alvo, ganhando o controle completo do corpo dele (a vítima segue consciente, sem controle, e pode se comunicar com o usuário); o alvo deve estar impedido, agarrado, atordoado, indefeso ou surpreso (desprevenido em ataque surpresa), pois caso contrário (inclusive fascinado) tem direito a um teste de Agilidade ou Prontidão como reação, na dificuldade padrão deste poder -3, e se bem-sucedido a técnica falha e a mente do usuário se perde até o próximo turno, deixando-o inconsciente. Não é possível trocar a mente com um Clone. O usuário não realiza testes: a vítima fica sob controle por 1 rodada e, em seu 2º turno sob controle, testa Inteligência para recuperar o controle e expulsar o usuário; se falhar, permanece sob controle pela duração da técnica. Alvos inconscientes só testam ao despertar; animais irracionais e capangas não têm direito aos testes de resistência contra o controle. Ação contrária à natureza da vítima dá novo teste de resistência com -2 de dificuldade (não cumulativo), como reação: sucesso devolve o controle por um segundo e deixa o usuário atordoado; se a vítima passar por três testes de resistência (sucessivos ou não) por ações do tipo, a técnica é cancelada. Ação suicida cancela automaticamente antes de ocorrer. Ao assumir o controle, técnicas ativas não permanentes do usuário e do alvo são canceladas; o usuário acessa as capacidades físicas do corpo (Força, Destreza, Vigor, Vitalidade, Chakra, kekkei genkai só com benefícios permanentes): CC/CD/ESQ/LM, Força/Destreza/Vigor/Espírito e suas perícias e Percepção/Procurar/Prontidão/Rastrear usam a precisão do alvo; Lidar com Animais, Disfarces, Inteligência e suas perícias usam a do Yamanaka; testes sociais usam a do Yamanaka com bônus/penalidades das relações do alvo; poderes/aptidões comuns só os existentes em ambas as fichas, no menor nível; restritos só benefícios permanentes. Não é possível usar outras técnicas deste poder com a troca ativa, exceto o Sensor de Mentes, nem a aptidão Clone Verdadeiro (antes ou durante). O corpo do usuário permanece imóvel e indefeso; se sua Vitalidade chegar a zero ou menos, ou sofrer Golpe de Misericórdia, a técnica é cancelada. Opcionalmente pode haver troca completa de mentes (alvo humano controla o corpo do usuário). O usuário pode cancelar como ação livre, inclusive defensiva (a vítima ainda tem reações de defesa após o cancelamento), mantém a mesma iniciativa e consumo de ações e pode ficar distante de seu corpo até 100 vezes o alcance de uso da técnica. Dano sofrido no corpo controlado é refletido no corpo original como dano mental, sem redução por dureza de corpo ou aptidões como Duro de Matar; se morrer controlando outro corpo, sua consciência também se perde. Condições prejudiciais causadas na vítima refletem no Yamanaka, exceto as externas ao corpo dela (como agarrado).",
      "fonte": "LB p. 196-198"
    },
    {
      "id": "shindenshin",
      "nome": "Shindenshin no Jutsu (Técnica da Transmissão Mental)",
      "nivel": 3,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alcance médio (10m +2m por nível de Inteligência), duração concentração, custo de chakra igual ao nível do poder. Permite ao usuário se comunicar telepaticamente com outras pessoas, podendo conversar, ler ou transmitir memórias; o contato pode ser feito com qualquer pessoa que o personagem conhece ou que esteja dentro de seu campo de visão e do alcance. O usuário pode se comunicar simultaneamente com uma quantidade de alvos igual ao nível do poder e pode atuar como meio de comunicação entre várias pessoas. Um alvo que não deseje receber a comunicação tem direito a um teste de Inteligência para bloqueá-la (Dif 9 + nível do poder + 1/2 da Inteligência do usuário, arredondado para cima; capangas falham sempre). A concentração não pode durar mais de uma cena, pelo desgaste mental; a rede permite aos alvos se comunicarem entre si através do usuário. Sensor de Mentes: ativar o sensor é uma ação parcial, custa 2 pontos de chakra e tem duração sustentada; alcance de 10m +2m por nível de Rastrear, permitindo detectar e diferenciar todas as mentes dentro do alcance. Ao atingir nível 10 neste poder, o usuário pode usar mecanismos que amplificam as ondas mentais, aumentando em 100 vezes a capacidade da técnica (em número de alvos e alcance); usar além dos limites é perigoso e pode causar danos mentais e hemorragia cerebral (sem número no livro).",
      "fonte": "LB p. 199"
    },
    {
      "id": "shintenBunshin",
      "nome": "Shinten Bunshin no Jutsu (Técnica da Múltipla Troca de Mente)",
      "nivel": 5,
      "acao": "Padrão",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alcance 10m, alvo 2 corpos, duração de 10 minutos por nível, custo 4 de chakra. Permite ao personagem duplicar sua consciência e transferi-la para dois corpos ao mesmo tempo; as transferências precisam ser corpos inanimados, cadáveres ou animais de tamanho médio ou menos, pois a consciência dividida não é forte o bastante para subjugar uma mente humana viva. Ao tomar controle dos novos corpos, o corpo do usuário fica indefeso, aplicando-se as regras comuns do Shintenshin no Jutsu. Os corpos controlados possuem suas próprias ações e são considerados parceiros, porém somente um deles, à escolha do usuário, sofrerá a regra de diminuição de dano. Se usada em cadáveres ou corpos inanimados, os danos sofridos por eles ainda são refletidos no Yamanaka, e não é possível usar qualquer técnica que o cadáver possuía enquanto vivo. Controlar cadáveres pode exigir Medicina/Ninja Médico, e humanoides mecânicos Mecanismos/Engenheiro (a critério do Mestre); as fichas podem ser de capangas usando como NC o nível de Medicina ou Mecanismos.",
      "fonte": "LB p. 199-200"
    },
    {
      "id": "shinranshin",
      "nome": "Shinranshin no Jutsu (Técnica da Desordem Mental)",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Alcance médio (10m +2m por nível de Inteligência), alvo uma criatura, duração concentração, custo de chakra igual ao nível do poder. O usuário envia seu chakra para o sistema nervoso do alvo, ganhando o controle completo do corpo dele; a vítima tem direito a um teste imediato de Inteligência (Dif 9 + nível do poder + 1/2 da Inteligência do usuário, arredondado para cima; capangas falham sempre) e, se falhar, seu corpo ficará desconectado de sua vontade e sob total controle do usuário. Diferente do Shintenshin, o usuário controla a vítima sem transferir sua consciência para ela, mantendo concentração, por isso não sofre as penalidades de ter a mente fora do corpo. O usuário controla inteiramente o corpo da vítima (embora ela mantenha consciência e fala) e pode usar as ações da própria vítima para movê-la, pegar objetos e armas e atacar, embora não possa fazê-la realizar mais do que ataques comuns (Golpear, Disparar e Lançar Projétil) e reações básicas de defesa; as ações da vítima controlada são realizadas no final do turno do Yamanaka. Ao alcançar nível de poder 8, a quantidade de alvos aumenta para 3; controlar 2 ou mais alvos reduz pela metade os danos causados por eles. As regras que forçam o cancelamento são as mesmas do Shintenshin no Jutsu (ação contrária à natureza, três testes, suicídio); ao cancelar, a vítima recupera imediatamente as ações consumidas pelo Yamanaka durante o controle naquela rodada.",
      "fonte": "LB p. 200"
    },
    {
      "id": "shintenKugutsuJuin",
      "nome": "Shinten Kugutsu Juin no Jutsu (Técnica da Troca Mental da Marionete Amaldiçoada)",
      "nivel": 7,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Ninjutsu / Hijutsu. Ação completa (preparação), alcance médio (10m +2m por nível de Inteligência), duração concentração, custo de chakra igual ao nível do poder (pago na preparação). Permite transferir a mente do usuário para o corpo de um inimigo enquanto aprisiona a mente dele em um boneco de palha seca e tecido. Para a técnica, é preciso ter o boneco (normalmente selado em pergaminho com Fuuinjutsu); com o boneco em mãos, o usuário cola na testa um selo especial, posiciona o boneco na rota provável do inimigo e o controla com uma ação parcial para atacar o alvo. Se causar ou sofrer qualquer dano lutando contra o inimigo, a mente do inimigo é transferida para o boneco sem direito a teste de resistência e a mente do Yamanaka é transferida para o corpo da vítima. O boneco possui as mesmas precisões de combate do usuário com -3 de penalidade, dano base pelas regras normais com armas de sua escolha e nível zero em Força e Destreza, tamanho pequeno, dureza zero e absorção 35; se for atacado por técnica de Katon ou Raiton (ou outro dano que possa destruí-lo por completo) e sua absorção for zerada em um único ataque, a técnica falha. Os danos sofridos pelo boneco não são refletidos no Yamanaka. Com o Sensor de Mentes monitora a posição do alvo e transfere sua mente para o boneco com uma ação parcial para atacá-lo; a vítima mantém consciência e fala no boneco, sem risco de expulsar o usuário nem regras de cancelamento forçado.",
      "fonte": "LB p. 200-201"
    }
  ],
  "fuuma": [
    {
      "id": "demonioDoVento",
      "nome": "Demônio do Vento",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisito: Tensai (Hijutsu). Deve ser escolhida como uma das duas Aptidões Especiais do hijutsu Tensai. Concede os benefícios de Usar Arma (Fuuma Shuriken) e Especialista (Armas de Arremesso), e o dano base do ataque com qualquer fuuma shuriken passa a ser igual ao nível de Destreza (sem o cálculo padrão de dano base de arremesso nem o dano de arma). Os benefícios só são recebidos quando os pré-requisitos de compra normal das aptidões forem atingidos.",
      "fonte": "H1 p. 7"
    }
  ],
  "hoshigaki": [
    {
      "id": "predadorAquatico",
      "nome": "Predador Aquático",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pele grossa com escamas duras, guelras e dentes afiados. Permite respirar debaixo d'água, mover-se dentro dela com o dobro do deslocamento e concede dureza de corpo 1 contra ataques armados e desarmados. Com Vigor 8, a dureza sobe para 2; com Vigor 12, para 3.",
      "fonte": "H1 p. 8"
    },
    {
      "id": "elementoNaturalSuiton",
      "nome": "Elemento Natural: Suiton",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisitos: Predador Aquático; Suiton 1. Todo Efeito Suiton recebe +2 de dano base, como bônus de elemento (como o dano adicional do Katon).",
      "fonte": "H1 p. 8-9"
    },
    {
      "id": "reservaDeAgua",
      "nome": "Reserva de Água",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisitos: Suiton 5, Espírito 9, Domínio da Água, Elemento Natural. Ao usar a aptidão Domínio da Água, acumula o dobro de pontos de água possíveis; as demais regras do Domínio da Água permanecem.",
      "fonte": "H1 p. 9"
    },
    {
      "id": "prisaoDoTubarao",
      "nome": "Prisão do Tubarão",
      "nivel": 10,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Suiton de nível 10 exclusivo do clã. Pré-requisitos: Prisão de Água Nv 9; Colisão de Ondas Nv 8; Elemento Natural: Suiton; Predador Aquático; Reserva de Água. Área de efeito: esfera com o dobro do tamanho comum do poder; duração Sustentada. Cria uma gigantesca redoma de água ao redor do usuário e captura todos na área. O uso requer teste de CD contra a manobra Evadir dos inimigos ou outra defesa que possibilite sair da área; sem outra defesa ou deslocamento suficiente, é Sucesso Automático. A redoma tem dureza zero e absorção igual a 6 por nível usado do poder. As vítimas capturadas precisam testar Atletismo para nadar e sair (Dif Padrão) ou Vigor para prender a respiração (Dif Padrão -2); falhando, sofrem sufocamento. Sempre que uma vítima se mover dentro da prisão, o usuário pode gastar uma ação de movimento para se mover na mesma direção e levar toda a redoma junto; se dois ou mais alvos se moverem em direções diferentes ao mesmo tempo, só pode escolher uma direção para perseguir.",
      "fonte": "H1 p. 9"
    },
    {
      "id": "kuchiyoseTubarao",
      "nome": "Kuchiyose: Tubarão",
      "nivel": null,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Invocação exclusiva do clã (Kuchiyose como Poder Comum). Os tubarões têm sempre Inteligência zero e falham automaticamente em qualquer teste deste atributo; não falam, mas executam ordens simples. Podem ser invocados até 8 tubarões ao mesmo tempo, todos no nível mais alto que o poder permitir, mas falham em qualquer teste de Habilidade de Combate (exceto o Ataque do Cardume) e são considerados capangas. Tamanho limitado até Grande.",
      "fonte": "H1 p. 9-10"
    },
    {
      "id": "ataqueDoCardume",
      "nome": "Ataque do Cardume",
      "nivel": null,
      "acao": "Completa",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica dos tubarões invocados. Após uma invocação numerosa com 8 tubarões, o usuário ordena que ataquem sucessivamente um mesmo alvo para atrapalhar seus movimentos, com um único teste de CC para todas as criaturas usando a maior precisão dentre elas. Se bem-sucedido, a vítima recebe na próxima defesa as limitações: não pode usar Evadir nem outra defesa que necessite deslocamento, e fica desprevenida caso se defenda com Esquiva ou Antecipar; pode se defender com uma técnica, desde que possa ser usada submersa. Não causa dano, requer uma ação completa de todas as criaturas e não é contabilizado para diminuição de dano pela regra de Parceiros.",
      "fonte": "H1 p. 10"
    }
  ],
  "hozuki": [
    {
      "id": "suika",
      "nome": "Suika",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisitos: Suiton 4; Espírito 9. Transforma o corpo inteiro e as roupas em água. Ganha Pontos Suika (PS) iguais a 3x o Vigor; qualquer dano pode ser retirado dos PS em vez da Vitalidade, e com PS em zero o restante vai para a Vitalidade. Imunidade Fluida: imune a dano de técnicas Suiton (mas não a efeitos secundários não relacionados à água, como ser empurrado) e a dano por sufocamento em afogamento; recebe só metade do dano base de técnicas Katon/fogo e o dobro contra técnicas Raiton/elétrico. Escape Fluido: com uma ação padrão, escapa imediatamente de qualquer prisão física (cordas, celas, Agarrar) sem testes. Recebe gratuitamente o efeito Imergir nível 2 para Suiton. Poder Fluido: os PS podem substituir o custo de chakra de técnicas Suiton (1 PS por ponto de chakra); se o custo for totalmente pago com PS, a técnica recebe +2 de dano, bônus incompatível com Domínio da Água e com o efeito Energizar. Pistola D'água: ao usar o efeito Canhão para Suiton, pode atirar pequenos projéteis com a ponta do dedo indicador, como arma de fogo, sem selos de mão. Hidratar: com uma noite de descanso completo, recupera PS na taxa de 5 pontos +2 por nível de Vigor (o Mestre pode reduzir ou impedir a recuperação sem acesso a água potável). Restrição de Elemento: ao comprar esta aptidão, fica impossibilitado de usar qualquer outro poder elemental que não seja o Suiton. Restrição de Tempo: os benefícios não são afetados por Técnica Acelerada. Os benefícios duram permanentemente, mas só são recebidos enquanto possuir chakra.",
      "fonte": "H1 p. 10-12"
    },
    {
      "id": "bracoDeAgua",
      "nome": "Braço de Água",
      "nivel": 5,
      "acao": "Parcial",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Suiton de nível 5 (efeitos Suika). Pré-requisito: Suika (aptidão). Alcance Pessoal; duração Contínua. Um dos braços fica maior e mais forte; enquanto o usar, o usuário pode usar Espírito no lugar da Força para testes, dificuldades de testes e cálculo de dano de ataques corporais, e usar Espírito para cumprir pré-requisitos de Força em aptidões, poderes e uso de armas. Pode usar a aptidão Acuidade para qualquer arma pesada, inclusive armas especiais, e este efeito pode ser usado com aptidões de manobra.",
      "fonte": "H1 p. 12"
    },
    {
      "id": "afogar",
      "nome": "Afogar",
      "nivel": 6,
      "acao": "Movimento",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Suiton de nível 6 (efeitos Suika). Pré-requisito: Suika (aptidão). Alcance Toque; duração Contínua. Após liquefazer parte do corpo, manipula a água para cercar a cabeça do alvo e impedi-lo de respirar; deve ser usada em um alvo agarrado, como ação de movimento, criando uma bolha separada do corpo (depois de completada, não é mais preciso manter o alvo agarrado). O alvo sofre sufocamento, com dano fixo igual ao dano base comum do poder. Para se libertar, a vítima precisa causar qualquer dano à bolha, que possui absorção 1, dureza comum do poder e as vantagens e desvantagens naturais da aptidão Suika. Outra forma de uso é como ação preparada após um bloqueio desarmado bem-sucedido: após entrar em contato com o alvo, separa parte do corpo e cria a bolha em volta da cabeça dele.",
      "fonte": "H1 p. 12-13"
    },
    {
      "id": "monstroDeAgua",
      "nome": "Monstro de Água",
      "nivel": 7,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Suiton de nível 7 (efeitos Suika). Pré-requisitos: Suika (aptidão); Braço de Água (efeito). Alcance Pessoal; duração Sustentada. O usuário se funde com uma grande quantidade de água já existente e se transforma em um monstro gigante esférico; sua categoria de tamanho passa a Enorme e todos os seus ataques corporais recebem os benefícios do efeito Braço de Água, com +3 de bônus em Espírito na substituição dos testes de Força e no cálculo de dano.",
      "fonte": "H1 p. 13"
    },
    {
      "id": "cloneDeOleo",
      "nome": "Clone de Óleo",
      "nivel": 8,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Suiton de nível 8 (efeitos Suika). Pré-requisitos: Suika (aptidão); Clone (Mizu Bunshin; aptidão). Alcance Pessoal; duração Concentração. Técnica de explosão cíclica infinita: o usuário cria um clone (semelhante a uma versão chibi de si mesmo) de água e óleo, com a parte externa de fina camada de óleo e o interior repleto de água. Crescimento: enquanto se movimenta, o óleo esquenta e evapora a água interior, fazendo-o crescer; desde que tenha se deslocado na rodada, na rodada seguinte, no início de seu turno, o clone aumenta 1 categoria de tamanho. Aquecimento: no início do turno em que atingir o tamanho Imenso, a temperatura interna atinge o limite e o clone explode, liberando todo o vapor de água. Explosão: esfera de tamanho comum do poder, todos os atingidos sofrem dano comum +2; o usuário não sofre dano, graças à aptidão Suika. Resfriamento: o vapor sobe, resfria e vira granizo que cai sobre o clone, fazendo-o voltar ao tamanho original e reiniciar o ciclo. O clone possui as regras do Mizu Bunshin, é extremamente rápido (considerado acelerado), ataca só corporalmente com um machado grande (dano de arma +5) que se desdobra de seu braço; com Braço de Água ou Energizar para Suiton, pode usar Espírito no cálculo de dano corpo a corpo. Possui Vitalidade igual a 3x o nível de Espírito, é imune a danos de ataques armados e desarmados comuns (sem chakra ou Hijutsu) e tem as vantagens e desvantagens naturais da aptidão Suika. Controlá-lo requer concentração e impede controlar outros tipos de clone ao mesmo tempo, mas não é afetado pela diminuição de dano da regra de Comandar Parceiro.",
      "fonte": "H1 p. 13-14"
    }
  ],
  "kaguya": [
    {
      "id": "artesaoDeOssos",
      "nome": "Artesão de Ossos",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (Shikotsumyaku). Remove ossos do corpo e os molda para criar armamentos; os ossos retirados crescem de volta quase imediatamente. Criar uma arma exige retirar ossos de um membro (normalmente um braço), que fica inutilizado até o início do próximo turno. O usuário é proficiente com toda arma criada por esta aptidão e só personagens com ela são proficientes com armas de ossos. Só podem ser criadas armas leves, medianas, longas ou pesadas de corte ou perfuração, cumprindo os requisitos de Força e Destreza; não é possível criar armas mecanicamente complexas ou dependentes de produtos químicos; as armas duram 1 cena. Custo de criação: armas leves, ação parcial e 1 ponto de Vitalidade por arma; medianas, ação parcial e 2 de Vitalidade; longas ou pesadas, ação de movimento e 4 de Vitalidade (os mesmos custos valem para as armas especiais do Shikotsumyaku, como armas-presas e a Hana; o custo de ação não é afetado por Saque Rápido). As armas têm as propriedades e danos da versão comum (Tabela de Armas, Livro Básico p. 137), com dureza +2 e dano de arma +1, e podem ser usadas para Bloqueio de técnicas do tipo projéteis. Teshi Sendan: ao custo de 1 ponto de Vitalidade, projéteis são criados dos ossos dos dedos e disparados imediatamente com uma ação padrão (regeneram instantaneamente); ataque à distância, 20m de alcance, dano base igual ao nível de Destreza. Arma-Presa: arma leve especial; ossos longos e pontiagudos surgem das palmas das mãos (uma ou ambas), com o dano de qualquer arma leve desejada; depois de criadas, podem ser retraídas com uma ação livre; enquanto empunhar uma arma-presa, não pode criar outras armas, mas não pode ser alvo de desarmar nem fica com o membro inutilizado. Especialista Shikotsumyaku: se escolher Shikotsumyaku para a aptidão Especialista, recebe o benefício dela para todas as armas de ossos. Todas as armas de ossos são consideradas Armas Especiais (H1 p. 82).",
      "fonte": "H1 p. 14-15"
    },
    {
      "id": "armaduraOssea",
      "nome": "Armadura Óssea",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. O endoesqueleto reveste a estrutura por debaixo da pele e concede dureza de corpo 1 contra todos os tipos de dano; adicionalmente, recebe os benefícios da aptidão Duro de Matar e se torna imune a fraturas. Com Vigor 10, a dureza aumenta para 2; com Vigor 14, para 3.",
      "fonte": "H1 p. 15"
    },
    {
      "id": "karamatsuNoMai",
      "nome": "Karamatsu no Mai (Dança do Lariço)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (dança). Pré-requisitos: Vigor 6, Artesão de Ossos, Armadura Óssea. Vários ossos emergem do corpo de uma só vez para absorver dano e contra-atacar inimigos que ataquem fisicamente. Usar o Karamatsu no Mai como ação defensiva é uma manobra de Defender com Técnica na qual, em vez do LM no teste de defesa, usa-se o nível de CC, incluindo o benefício da aptidão Especialista (se houver). Usá-lo é uma ação parcial e custa pontos de chakra iguais a 1/4 do nível de Vigor. Se bem-sucedido, recebe instantaneamente pontos extras de dureza de corpo iguais ao nível de Vigor, até o final do turno do inimigo que o atacou, cumulativos com a Armadura Óssea. Inimigos que atacarem de forma desarmada sofrem dano fixo igual a 1 por nível de Vigor, somente se o usuário for bem-sucedido no teste de CC, mesmo que a dureza de corpo seja superada. Contra uma tentativa de agarrar desarmado, concede +2 de precisão no teste; se bem-sucedido, o inimigo sofre dano e o usuário tem direito a um teste para escapar da manobra, como reação. Contra inimigos que já estejam agarrando o usuário, custa uma ação padrão e o dano fixo aumenta em metade.",
      "fonte": "H1 p. 15-16"
    },
    {
      "id": "yanagiNoMai",
      "nome": "Yanagi no Mai (Dança do Salgueiro)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (dança). Pré-requisitos: Acrobacia 6, Artesão de Ossos. Ataca com saltos, acrobacias e cambalhotas, usando armas-presas e armas secundárias crescidas de cotovelos, joelhos e ombros, retraídas no final da técnica. Para usá-la, deve estar inicialmente com as mãos livres ou empunhando somente armas-presas. O ataque corpo a corpo ganha os benefícios da aptidão Ataque Giratório; atacando com Ataque Múltiplo, todos os ataques são considerados giratórios. Não é possível usá-la com outras danças ou aptidões de manobra. Especial: sempre que atacar com uma arma de osso leve, seja ataque comum, nesta dança ou em qualquer outra, pode usar Destreza no lugar da Força no cálculo de dano.",
      "fonte": "H1 p. 16"
    },
    {
      "id": "tsubakiNoMai",
      "nome": "Tsubaki no Mai (Dança da Camélia)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (dança). Pré-requisitos: Agilidade 8; Ataque em Movimento; Ataque Múltiplo; Artesão de Ossos. Combina movimentos rápidos com ritmo imprevisível, usando uma arma de osso leve. É preciso estar empunhando somente armas leves e estar a 3 metros ou mais de distância do alvo. Usa a aptidão Ataque Múltiplo para atacar três vezes, aumentando a velocidade de cada ataque: o segundo ataque causa -1 de precisão na defesa do alvo e o terceiro, -2 de precisão (esta penalidade de -2 também é aplicada no teste de Ataque Progressivo); todos os ataques devem ser feitos contra o mesmo alvo. Recebe também os benefícios das aptidões Retirada Rápida e Trespassar Nv 2; sempre que abater um inimigo, recebe um deslocamento extra de até 5m para se mover até um novo alvo antes de atacar com Trespassar. Não é possível usá-la com outras danças.",
      "fonte": "H1 p. 16"
    },
    {
      "id": "tessenkaNoMai",
      "nome": "Tessenka no Mai (Dança da Clematite)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (dança). Pré-requisitos: Vigor 12; Força ou Destreza 10, Artesão de Ossos, Ambidestria. A dança é dividida em duas partes: na primeira, cria um denso chicote com os ossos da coluna para prender o inimigo; na segunda, cria uma grande lança no braço livre e perfura o alvo imobilizado. Permite criar duas armas pesadas especiais e exclusivas, empunháveis simultaneamente, mas nunca usadas juntas num mesmo ataque. Tsuru (Vinha de Ossos): o usuário modifica e retira a própria coluna vertebral e regenera uma nova imediatamente, sem penalidades; entre as lacunas há cartilagem que permite dobrá-la como chicote denso e cortante. É uma arma pesada com dano de arma +4 (bônus do Artesão de Ossos já incluso); ataca alvos a até 4m e permite as manobras derrubar, desarmar ou agarrar sem penalidades de precisão; a aptidão Acuidade se aplica a ela. Hana (Flor de Ossos): usa chakra para fazer os ossos de um dos braços crescerem, criando uma grande lança que vibra, aumentando o poder de perfuração; é uma arma-presa, porém pesada, com dano de arma +6 (bônus já incluso) e alcance corpo a corpo de 2m. Caso esteja agarrando um alvo com a Tsuru, recebe um ataque corporal extra contra o mesmo alvo, exclusivamente para atacar com a Hana. Não é possível usá-la com aptidões de manobra.",
      "fonte": "H1 p. 17"
    },
    {
      "id": "sawarabiNoMai",
      "nome": "Sawarabi no Mai (Dança da Samambaia)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (dança). Pré-requisitos: Vigor 16; Tessenka no Mai. Com uma ação padrão, cria várias lanças ao redor que se elevam do solo para perfurar os inimigos. Funciona como o efeito Lança Nv 6 de Ninpou (Livro Básico p. 99), com os parâmetros: cada lança tem 1m de diâmetro e 3m de altura e se espalham ao redor do usuário numa área de diâmetro igual ao nível de Vigor; dureza 2x o nível de Vigor; dano base 1 por nível de Vigor; custo de chakra igual à metade do Vigor; dificuldade dos testes 9 + Vigor. O usuário pode entrar e se mover dentro de qualquer lança, como no uso do efeito Imergir Nv 4 (Doton). Com Vigor 18, o efeito Lança é ampliado para Nv 9. Não é possível usá-la com outras danças ou aptidões de manobra.",
      "fonte": "H1 p. 17"
    }
  ],
  "yotsuki": [
    {
      "id": "laminaDaLua",
      "nome": "Lâmina da Lua",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisito: Tensai (Hijutsu). Deve ser escolhida como uma das duas Aptidões Especiais do hijutsu Tensai. Concede os benefícios das aptidões Acuidade e Domínio do Raio, além da aptidão Usar Arma para todos os tipos de espadas marciais; ainda é preciso cumprir os requisitos de Força e Destreza para usar armas medianas e pesadas. Os benefícios das aptidões só são recebidos quando os pré-requisitos de compra normal forem atingidos.",
      "fonte": "H1 p. 18"
    }
  ],
  "yuki": [
    {
      "id": "selosEspeciais",
      "nome": "Selos Especiais",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisito: Destreza 8. Permite realizar selos com uma única mão, podendo atacar ou segurar objetos com a outra; é preciso ter pelo menos uma das mãos livres. Não recebe a penalidade de -3 de precisão ao utilizar técnicas em combate próximo (nem precisa realizar teste de concentração). Adicionalmente, ao usar a manobra comum Golpear, quando o ataque corporal é bloqueado, esquivado ou antecipado, pode executar uma técnica de ação padrão como uma ação de movimento; a técnica precisa ser ofensiva à distância, com teste de CD e duração instantânea. Normal: é necessário ter ambas as mãos livres para realizar selos.",
      "fonte": "H1 p. 18"
    },
    {
      "id": "congelamento",
      "nome": "Congelamento",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã. Pré-requisito: Hyouton 6. Sempre que causar dano com um efeito do poder Hyouton, a vítima deve fazer um teste de Vigor (Dif padrão -2); falhando, fica impedida até o final do próximo turno dela. Aplica-se somente a efeitos à distância que necessitem de teste de acerto contra a ação defensiva do alvo; não é aplicada para ataques com os efeitos Energizar ou Criar Arma.",
      "fonte": "H1 p. 19"
    },
    {
      "id": "hyouton",
      "nome": "Hyouton (Elemento Gelo)",
      "nivel": null,
      "acao": null,
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Poder restrito do clã. Linhagem sanguínea avançada formada pelo uso simultâneo de Vento e Água para criar gelo. Deve ser comprado como uma versão padrão dos poderes de ninjutsu elemental; segue as mesmas regras do poder Ninpou (Livro Básico p. 91) e pode utilizar todos os seus efeitos, sem restrição, com o mesmo alcance e tamanho do Ninpou. Alcance: Médio (10m +2m por nível de Espírito); o personagem só pode manipular ou criar seu elemento até o alcance máximo do poder. Tamanho: criações, manipulações e áreas de efeito podem ter até 1m de diâmetro, comprimento, largura ou altura por nível de Espírito. Dureza Adicional: toda criação Hyouton possui 2 pontos a mais de dureza. Dificuldade de Resistência Aumentada: todo efeito Hyouton recebe +1 na dificuldade de resistência. Efeitos Permitidos: todos os efeitos de Ninpou; Imergir (Doton). Duração Permanente Especial: efeitos e criações Hyouton de duração permanente derretem em 1h por nível usado. Fuuton e Suiton: o personagem recebe gratuitamente 1 nível em Fuuton e Suiton e pode usar o Efeito Canhão para Fuuton e Suiton usando o nível de Hyouton como parâmetro; para mais níveis nesses poderes, precisa evoluí-los separadamente. Restrição de Elemento: não pode aprender outros elementos além de Hyouton, Suiton e Fuuton.",
      "fonte": "H1 p. 19-20"
    },
    {
      "id": "espelhosDemonicos",
      "nome": "Espelhos Demoníacos",
      "nivel": 6,
      "acao": "Padrão",
      "custoChakra": 3,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito Hyouton de nível 6, exclusivo do clã. Pré-requisitos: Ataque em Movimento (aptidão), Imergir (efeito). Área de efeito: meia-esfera, diâmetro 1m por nível do poder; duração Contínua; custo de chakra 3 por turno. Cria 21 espelhos de gelo, com 5 cm de espessura cada, que formam uma cúpula em torno do usuário e prendem os inimigos próximos num campo especial. Uso: requer teste de CD contra a manobra Evadir dos inimigos ou outra defesa que possibilite sair da área; sem outra defesa ou deslocamento suficiente, é Sucesso Automático. Movimento: entrar em um espelho próximo é uma ação livre; mover-se de um espelho para qualquer outro é uma ação de movimento. Proteção: dentro dos espelhos, o usuário é protegido por eles, que têm dureza zero (sem bônus de elemento) e absorção igual a 8 por nível usado do poder; se toda a absorção for zerada, sofre o dano excedente. Reflexos: os espelhos refletem a imagem do usuário, tornando-o indetectável a olho nu; sempre que for alvo de projétil ou ataque em área que não possa atingir todos os espelhos, o inimigo deve rolar 1 dado antes do ataque e, com resultado 4 ou menos, o ataque foi direcionado a um reflexo (o dano no espelho é aplicado normalmente, mas o usuário não sofre o dano excedente caso o espelho seja quebrado); personagens com Kagura Shingan ou Visão Através do Chakra sempre distinguem o usuário de seus reflexos. Atacando: é preciso sair do espelho para atacar ou conjurar técnicas; ao se mover de um espelho para outro, é considerado acelerado e pode usar a finta acelerada para ataques à distância com armas, projéteis e o efeito Canhão. Defendendo: quando atacado, pode realizar Esquiva ou a manobra Antecipar para se mover ao espelho mais próximo como reação, ou Evadir para se mover a qualquer espelho de sua escolha. Fugas: há espaços entre os espelhos pelos quais qualquer um pode entrar no campo; tentar fugir por um desses espaços (por ação própria ou com ajuda de aliado) abre chance de ataque oportuno, com ataque corpo a corpo ou à distância com armas simples de arremesso ou efeito Canhão. Quebra de espelhos: quando a absorção é zerada, se todos os ataques atingiram todos os espelhos, todos são destruídos ao mesmo tempo; se ao menos um ataque não atingiu todos, só um espelho é quebrado; inimigo que passe pelo espaço de um espelho destruído não sofre ataque oportuno, assim como quem estiver Super Acelerado (só Acelerado ainda sofre). Reconstruir: com uma ação de movimento, renova por completo a absorção de todos os espelhos danificados ou recria qualquer espelho destruído. Espelho Único: enquanto a técnica estiver ativa, pode criar um único espelho em qualquer ponto dentro do alcance comum do poder, como ação livre, para se movimentar até aquele ponto com os benefícios deste efeito. Evoluções: Espelhos Demoníacos Nv 8 — os espelhos passam a ter dureza 2; mover-se de um espelho para o outro passa a ser uma ação parcial; pode usar a finta acelerada para atacar com o efeito Flechas e também usar Flechas nos ataques oportunos; o custo de chakra sobe para 4 por turno.",
      "fonte": "H1 p. 20-21"
    }
  ],
  "shimura": [
    {
      "id": "zekkaKonzetsuNoJutsu",
      "nome": "Zekka Konzetsu no Jutsu (Técnica de Erradicação da Língua Amaldiçoada)",
      "nivel": 5,
      "acao": "Completa",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Selo amaldiçoado aplicado à língua (três linhas sólidas e duas quebradas) para assegurar um tipo de informação definido na aplicação. Se o portador tentar falar sobre a informação assegurada, fica paralisado por um minuto e perde a capacidade de falar. Não pode ser usado em combate e só pode ser aplicado em quem o aceitar voluntariamente. Pré-requisitos: Fuuinjutsu 5 e Ocultismo 10. Remoção exige uma hora de trabalho por alguém com Fuuinjutsu 8 ou maior e teste de Ocultismo dificuldade 30; se falhar, o portador morre imediatamente. Duração permanente (até a morte do Shimura que o aplicou).",
      "fonte": "H2 p. 9"
    },
    {
      "id": "jigoJubakuNoIn",
      "nome": "Jigō Jubaku no In (Selo de Auto-Amaldiçoamento)",
      "nivel": 7,
      "acao": "Padrão",
      "custoChakra": 7,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Variação do Zekka Konzetsu aplicável em combate e secretamente, como selo avançado de Fuuinjutsu. Para aplicar, é preciso vencer um teste disputado de Prestidigitação contra Prontidão do alvo, seguido de um teste de CC contra a defesa do alvo para tocá-lo. Ativar o selo é uma ação livre em qualquer momento da cena e deixa o alvo paralisado enquanto a técnica for sustentada. O alvo pode tentar se libertar com uma ação padrão e teste de Espírito, dificuldade 9 + 2x nível do Poder, com -1 de dificuldade cumulativo por turno subsequente. Pré-requisitos: Fuuinjutsu 7 e Ocultismo 14. A técnica Jūkenpō Ichigekishin (Juuken) permite sair das condições do selo com sucesso automático. Se o selo não for ativado de imediato, a vítima percebe que algo foi posto nela e pode gastar uma ação padrão para testar Procurar Dif 9 + Prestidigitação e removê-lo com ação livre (visão de chakra dá sucesso automático). Duração sustentada.",
      "fonte": "H2 p. 10"
    },
    {
      "id": "uraShisoFuuinjutsu",
      "nome": "Ura Shisō Fuuinjutsu (Técnica de Selamento Reversa dos Quatro Símbolos)",
      "nivel": 7,
      "acao": "Ver Texto",
      "custoChakra": 20,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "O mais poderoso e secreto dos selamentos: o usuário implanta o selo no próprio peito e ele ativa instantes antes de sua morte. Após uma rodada inteira da ativação, a esfera implode, selando e matando todos na área (esfera de 15m + 3m por nível de Espírito). Os presentes podem tentar sair da área com teste de Agilidade ou Prontidão, Dif 8 + 2x Nível do Poder de quem produziu o selo; quem não souber a natureza do selo (falha no teste de Ocultismo Dif 25 ou não alertado) sofre -2 nesse teste e quem estiver sem capacidade de se deslocar falha automaticamente. Qualquer Doujutsu selado é destruído e não pode ser recuperado; é possível selar uma Bijuu, confinando-a ao corpo e matando-a. Pré-requisitos: Fuuinjutsu 9 e Ocultismo 18. Implantar exige ritual de uma hora e só pode ser feito em si mesmo, em alvo voluntário ou em alguém indefeso durante o ritual. Custo de chakra 20 para criar o selo; duração permanente.",
      "fonte": "H2 p. 10-11"
    }
  ],
  "hoshigakure": [
    {
      "id": "voo",
      "nome": "Voo",
      "nivel": 4,
      "acao": "Padrão",
      "custoChakra": 4,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Efeito exclusivo de nível 4 do poder Kujaku Myoho: o usuário canaliza o chakra roxo em forma de asas e voa com +10m ao deslocamento padrão, ganha a perícia Voo igual ao seu nível de Espírito e a condição Alado. Evolução Nv 7: o alcance passa a ser Toque e, por +4 de chakra, o usuário pode conceder os benefícios a um segundo alvo além de si, mantendo ele mesmo a sustentação para ambos. Alcance pessoal; duração sustentada.",
      "fonte": "H2 p. 16"
    },
    {
      "id": "kujakuMyohoCura",
      "nome": "Kujaku Myoho: Cura",
      "nivel": 5,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Ninja Médico; Kujaku Myoho 5). Com ação padrão e concentração, cura ferimentos de um aliado: a cada rodada completa de tratamento, o paciente recupera Vitalidade igual ao nível de Kujaku Myoho + 1/2 da perícia Medicina (arredondado para cima), +1 com Perito: Medicina e +1 com Perícia Inata: Medicina. Uma única rodada de uso cura todas as condições de sangramento do paciente. Não pode ser usada em si mesmo. Custa 2 pontos de Saúde, além de chakra igual ao nível de Kujaku Myoho usado, pago no anúncio do uso.",
      "fonte": "H2 p. 16-17"
    },
    {
      "id": "kujakuMyohoSaimin",
      "nome": "Kujaku Myoho: Saimin (Hipnotismo)",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": 3,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Inteligência 4; Kujaku Myoho 1). Cria uma esfera incandescente de chakra que hipnotiza quem a vislumbrar; funciona como o efeito Êxtase (Livro Básico p. 235), exceto que a dificuldade é 8 + nível de Kujaku Myoho + 1/2 da Inteligência, e não é necessário contato visual. Afeta um alvo por vez; é preciso ação livre para libertar o alvo anterior antes de usar em outro. Com Inteligência 10, contra um capanga, o fascínio é substituído por Controlar Mente (a mente da vítima cai sob seu controle). Pode receber os benefícios de Ilusão Profunda. Custa 1 ponto de Saúde e 3 de chakra.",
      "fonte": "H2 p. 17"
    },
    {
      "id": "kujakuMyohoSacrificio",
      "nome": "Kujaku Myoho: Sacrifício",
      "nivel": 5,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisito: Kujaku Myoho 5). Pagando 1 ponto de Saúde (adicional a qualquer outro custo da técnica), o personagem adiciona +1 de dano base e +1 de dificuldade de teste em qualquer efeito do poder Kujaku Myoho. O bônus de dano aumenta para +2 quando Kujaku Myoho alcança o nível 8.",
      "fonte": "H2 p. 17"
    },
    {
      "id": "kujakuMyohoGenei",
      "nome": "Kujaku Myoho: Gen'ei (Aparição)",
      "nivel": 10,
      "acao": "Livre",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica restrita (pré-requisito: Kujaku Myoho 10). Só pode ser usada por um personagem morrendo: ele renuncia ao teste de Vigor para despertar da condição inconsciente e desenha um selo com o próprio sangue contendo sua essência. Se morrer na mesma cena, volta como espírito após 2 turnos. A personagem retornada não pode ser morta, afetada por genjutsu ou tocada se não desejar, possui o chakra completo do usuário, perde 10 pontos de chakra por turno e desaparece quando o chakra ou a cena acabar; ainda pode ser afetada por habilidades que afetem o chakra. Alcance pessoal; duração contínua.",
      "fonte": "H2 p. 17-18"
    }
  ],
  "uchiha": [
    {
      "id": "elementoNaturalKaton",
      "nome": "Elemento Natural: Katon",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (pré-requisito: Espírito 1). Permite usar o efeito Sopro Destrutivo 4 de Katon mesmo sem possuir o poder e mesmo em nível Genin (NC 4); dano base igual a Espírito +2 (bônus de dano do elemento Katon) e custo de chakra igual à metade do nível de Espírito (arredondado para cima). Caso compre o poder Katon, recebe o Sopro Destrutivo no nível 4 adicionalmente ao outro efeito que pode escolher por direito, e o efeito evolui automaticamente nos níveis 7 e 10, sem precisar ser escolhido nesses níveis, seguindo todas as regras comuns do poder. Esta aptidão pode ser utilizada pelo Clone Verdadeiro e não conta para o limite da regra de afinidade elemental (pág. 89). O Uchiha é obrigado a ter o poder Katon ou esta aptidão desde a criação do personagem.",
      "fonte": "LB p. 180"
    },
    {
      "id": "sharinganNv1",
      "nome": "Sharingan",
      "nivel": 1,
      "acao": "Aptidão",
      "custoChakra": 1,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Doujutsu exclusivo do clã (pré-requisito: Percepção 3). Ativar requer uma ação parcial e 1 ponto de chakra; duração contínua por uma cena e pode ser ativado durante a defesa. Concede Visão de Chakra (identifica jutsus ocultos, genjutsus e efeitos em área ou criaturas, sem enxergar através de criações de chakra, coberturas ou camuflagens), Medir Poder (nível aproximado da ficha da criatura), Distinguir Chakra (assinatura de chakra de cada criatura) e Esquiva Perceptiva (usa Ler Movimento no lugar de Esquiva na defesa; Dif do atacante = 9 + precisão de LM do Uchiha, aplicando bônus de esquiva mas não bônus de precisão em LM).",
      "fonte": "LB p. 181"
    },
    {
      "id": "nidanSharingan",
      "nome": "Nidan Sharingan",
      "nivel": 2,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Segundo estágio do Sharingan (pré-requisitos: Percepção 6; Sharingan). Ao usar a aptidão Sharingan, concede benefícios adicionais: Visão Acelerada (benefícios gratuitos da aptidão Intuição e +2 em Prontidão contra a manobra Fintar), Foco Aprimorado (não pode ser flanqueado), Olhar Hipnótico (usa genjutsus apenas com contato visual, sem selos ou gestos; alcance 9m; sem testes de Concentração em combate próximo), Fascinar pelo Olhar Hipnótico (+1 nível de dificuldade, repetível no mesmo alvo na cena, 1 turno de imunidade após se libertar; exige comprar Fascinar normalmente), Resistir à Ilusão (+2 no teste de resistência contra genjutsu ocular) e acesso às técnicas da Mímica Sharingan. Contato visual olho-a-olho: considera-se sempre que o inimigo está em contato visual tempo suficiente para sofrer o Olhar Hipnótico, a menos que ele explicitamente aja para não olhar para o rosto do Uchiha; nesse caso sofre as penalidades de uma camuflagem parcial, a menos que tenha a aptidão Lutar às Cegas nível 2.",
      "fonte": "LB p. 182"
    },
    {
      "id": "sandanSharingan",
      "nome": "Sandan Sharingan",
      "nivel": 3,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Estágio maduro do Sharingan (pré-requisitos: Percepção 9; Nidan Sharingan). Ao usar a aptidão Sharingan, concede benefícios adicionais: Visão Acelerada Maior (imune à finta acelerada e pode realizar ataque oportuno contra inimigos acelerados), Previsão Perfeita (usa todas as manobras de previsão em ataque oportuno ou quando desprevenido e usa Superar Técnica sem penalidade de precisão), Reverter Ilusão (com ação padrão, usa Percepção no lugar de Inteligência para detectar um ataque de ilusão; se bem-sucedido, retorna a ilusão ao conjurador pelo Olhar Hipnótico, gastando o mesmo chakra da ilusão e a no máximo 9m; funciona contra qualquer ilusão que tenha o usuário como único alvo, inclusive Hijutsus, exceto Tsukuyomi) e acesso às técnicas de ilusão exclusivas da Hipnose Sharingan.",
      "fonte": "LB p. 182"
    },
    {
      "id": "mangekyouSharingan",
      "nome": "Mangekyou Sharingan",
      "nivel": 4,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Último estágio do Sharingan (pré-requisitos: Percepção 16; Sandan Sharingan; um evento traumático). O usuário escolhe um par de técnicas para seus olhos (uma para o direito e uma para o esquerdo), entre Tsukuyomi e Amaterasu, Kagutsuchi e Amaterasu, ou Kamui (curto e longo alcance); o Susanoo é a terceira técnica, fixa, aprendida ao dominar as duas outras. Todas as técnicas do Mangekyou são consideradas de nível de poder 10 para propósitos de dificuldade; não se pode usar meta-aptidões nem Técnica Acelerada com elas. O personagem tem 10 Pontos de Visão (para ambos os olhos); cada uso de técnica subtrai o custo de visão especificado. A cada 3 pontos perdidos sofre a condição ofuscado de forma permanente e cumulativa (ofuscado 1 com 7 pontos, 2 com 4 e 3 com 1 ponto); as penalidades não contam no limite de penalidade de precisão e não podem ser curadas, exceto pelo Mangekyou Sharingan Eterno. Ao zerar os Pontos de Visão pela primeira vez, fica atordoado e desprevenido por 1 turno, o Sharingan é desativado com sangramento e não pode ser usado até descansar; após 24h sem usá-lo, os Pontos de Visão regeneram até o máximo de 5 (mantendo ofuscado -3). Ao zerar pela segunda vez, fica cego e perde todos os benefícios do Sharingan (as aptidões permanecem na ficha e os pontos de poder não são restituídos).",
      "fonte": "LB p. 183"
    },
    {
      "id": "eienNoMangekyouSharingan",
      "nome": "Eien no Mangekyou Sharingan",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Somente para PdM. Obtido ao transplantar em si o Mangekyou Sharingan de um parente próximo (pai, irmão ou filho), exigindo o poder Iryou Ninjutsu e teste de Medicina (Dif 28, simulável com 2 dados em hospital equipado); falhar destrói o Sharingan e cega o personagem. Após 24h de repouso total e curativos nos olhos, o doujutsu tem todos os benefícios do Mangekyou Sharingan, sem as regras de Perdendo a Visão e sem pagar pontos de visão, curando totalmente as condições cego e ofuscado; mantém as técnicas escolhidas e não recebe as do Sharingan transplantado.",
      "fonte": "LB p. 184"
    },
    {
      "id": "mimicaSharingan",
      "nome": "Mímica Sharingan",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 0,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Ninjutsu/Kekkei Genkai, Doujutsu (pré-requisito: Nidan Sharingan; custo de chakra zero, exceto Anular Técnica). Permite copiar, anular e memorizar técnicas observadas. Anular Técnica: usa a manobra de previsão Anular Técnica (pág. 267) mesmo sem contra-técnica apropriada, copiando a do adversário e pagando o mesmo custo de chakra. Copiar Técnica: analisar uma técnica em combate é uma ação completa, sem testes, anunciada ao usá-la, podendo ser feita no turno de qualquer personagem; a técnica copiada pode ser reutilizada quantas vezes quiser por uma semana, até o limite de 1 técnica por 4 pontos completos de Inteligência (máximo 5), esquecendo outra ao atingir o limite; mantém os parâmetros do momento da cópia (dano, custo, ação, duração) e não copia bonificações de aptidões ou poderes restritos. Memorizar Técnica: 1 única técnica memorizada deixa de contar no limite e não é esquecida após uma semana; pode-se aprender permanentemente pagando 2 pontos de poder (anotada como aptidão; técnicas memorizadas não servem de pré-requisito). Só copia efeitos de poder, aptidões shinobi, aptidões de manobra ou o Nível 1 de qualquer poder comum, no nível mais baixo possível, de técnicas que não sejam Hijutsu ou de Clã, dentro do Limite de Poder e com todos os pré-requisitos atendidos; permite afinidade elemental que não possua entre os cinco elementos básicos. Novo Elemento: concede direito a uma nova afinidade elemental.",
      "fonte": "LB p. 185"
    },
    {
      "id": "hipnoseSharingan",
      "nome": "Hipnose Sharingan",
      "nivel": null,
      "acao": "Padrão",
      "custoChakra": 5,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Genjutsu/Kekkei Genkai, Doujutsu (pré-requisitos: Sandan Sharingan; Fascinar; Ilusão Profunda; alcance 9m; alvo 1 criatura; sem selos de mão). Ilusão mental com as regras do poder Magen, mas dificuldade 8 + Nível de Inteligência (já inclusa a Ilusão Profunda); o alvo que falhar no teste de Inteligência sofre um dos efeitos: Conseguir Informação (ação de 1 rodada, duração contínua; alvo em transe responde perguntas), Alterar Atitude (ação de 1 rodada, duração contínua; altera a atitude de um capanga em qualquer escala), Nocautear (ação padrão, instantânea; vítima inconsciente, somente capangas), Paralisar (requer Int 10; ação padrão, duração contínua; como o efeito Paralisar de Magen, no nível máximo permitido pela campanha, com custo de chakra correspondente ao nível do efeito), Controlar Mente (ação padrão, duração contínua; controla todas as ações, somente capangas), Controlar Bijuu (ação padrão, duração permanente, somente PdM; controla uma Bijuu como invocação pessoal pelas regras do Kuchiyose Comum), Roubar Técnica (ação completa, instantânea; o alvo usa sua técnica mais poderosa copiável pela Mímica Sharingan na próxima ação, que é copiada e usada contra ele antes de completar a execução, ficando desprevenido; além do custo da hipnose, gasta-se o chakra do jutsu roubado), Falsa Morte (ação de movimento, instantânea; ao ser alvo de ataque ou poder, faz o inimigo acreditar que o ataque matou o usuário, interrompendo o ataque e permitindo escapar pelo deslocamento padrão, sem testes; 1 vez por cena) e Sobrepor Genjutsu (ação padrão, instantânea; liberta alguém de genjutsu à distância com contato visual, como a técnica Kai, com teste de Inteligência).",
      "fonte": "LB p. 186"
    },
    {
      "id": "amaterasu",
      "nome": "Amaterasu (Deusa do Sol)",
      "nivel": 10,
      "acao": "Padrão",
      "custoChakra": 10,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Ninjutsu/Kekkei Genkai, Doujutsu (pré-requisitos: Mangekyou Sharingan; Katon 8; alcance 9m; alvo uma criatura; duração instantânea; custo de visão 2 +1 por turno; sem selos de mão). Produz chamas negras no ponto focal da visão, quase impossíveis de esquivar, que queimam até o alvo virar cinzas e não podem ser apagadas por métodos comuns, nem por água; tem vantagem elemental contra todos os elementos. Uso: teste de LM contra a ação defensiva do alvo, custando 2 pontos de visão; alcance máximo de 10m no campo de visão. Defesas permitidas: Esquiva somente se o alvo estiver acelerado, super acelerado, com Agilidade maior que a Percepção do usuário ou usando Desaparecer do Hiraishin; Evadir somente com cobertura ou saindo do alcance; Antecipar somente com Desaparecer do Hiraishin; ação preparada para criar cobertura ou camuflagem total requer Ocultismo 16 ou Cultura 18 e teste de LM. Dano: 2x o nível de Katon do usuário de dano fixo imediato, depois 4 de dano fixo no início de cada turno enquanto em contato com as chamas, cumulativo por uso no mesmo alvo e ignorando durezas; chamas permanecem até serem seladas ou o alvo ser consumido. Concentração: custa 2 pontos de visão no primeiro turno e 1 por turno seguinte, deixa desprevenido e é interrompida se for atacado, exigindo teste de acerto no início de cada turno.",
      "fonte": "LB p. 187"
    },
    {
      "id": "kagutsuchi",
      "nome": "Kagutsuchi (Deus do Fogo)",
      "nivel": 10,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Ninjutsu/Kekkei Genkai, Doujutsu (pré-requisitos: Mangekyou Sharingan; Amaterasu; Katon 8; ação, alcance, custo de chakra e duração conforme o texto; custo de visão 1). Aplica a transformação da forma às chamas do Amaterasu, permitindo moldá-las em qualquer efeito do poder Katon (exceto efeitos exclusivos como Meteoros), chamada de Enton (Elemento Chama), exigindo que já existam chamas do Amaterasu no ambiente; cada uso do Enton custa 1 ponto de visão. Os efeitos mantêm as regras de dano, parâmetros e precisão do Katon (inclusive o bônus de dano do elemento) e aplicam o dano fixo contínuo do Amaterasu (sem acumular mais de uma vez em ataques divididos como Flechas); opcionalmente o dano base pode ser 2x o nível de Katon usado, sem as regras de dano originais dos efeitos nem bônus. Efeitos contínuos passam a ter duração sustentada e, se não forem mantidos, as chamas voltam a agir como Amaterasu. Efeitos novos: extinguir as chamas do Amaterasu num alvo ou área de 2m de diâmetro (ação padrão); efeito Criar Arma para o Enton, usável com o Susanoo para criar armas (dano do Susanoo substituído pelo do Amaterasu); usar o Amaterasu nas costelas do Susanoo incompleto, aplicando o dano fixo por turno a quem tocá-lo; efeito Barreira Nv 3 movendo chamas negras existentes à frente para interceptar um ataque.",
      "fonte": "LB p. 188"
    },
    {
      "id": "kamui",
      "nome": "Kamui (Poder dos Deuses)",
      "nivel": 10,
      "acao": "Padrão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Ninjutsu/Kekkei Genkai, Doujutsu (pré-requisitos: Mangekyou Sharingan; nível 8 em algum poder de Ninjutsu; custo de visão conforme o texto). Técnica de espaço-tempo que transfere objetos para uma dimensão especial acessível somente por quem possui o Kamui; o Teletransporte e o acesso à dimensão são compartilhados por ambos os olhos, e as demais habilidades dividem-se entre curto e longo alcance (uma em cada olho, à escolha do jogador). Ativação: ação livre, duração contínua, 10 de chakra; exige selos de mão para ativar, mas não para usar as técnicas depois. Teletransporte (ação de movimento, instantânea, 1 de chakra, 1 de visão): o usuário se suga para a dimensão e reaparece em qualquer ponto conhecido do mundo, podendo permanecer nela quanto tempo desejar; pode levar o que estiver tocando; arrastar um alvo indefeso ou voluntário é ação completa e dobra o custo de chakra. Curto alcance — Abdução de Objetos (ação de movimento, 1 de chakra por compartimento, 1 de visão): transfere para a dimensão qualquer objeto de tamanho grande ou inferior jogado contra o usuário, sem teste como ação defensiva; até 10 compartimentos armazenados. Expelir Objetos (ação padrão, 1 de chakra por compartimento, 1 de visão): expulsa os objetos armazenados como ataque à distância de 18m, um alvo por compartimento; dano base igual ao nível de Espírito se forem armas, metade se não forem. Intangibilidade (ação padrão, duração contínua, 5 de chakra, 2 de visão): transfere o corpo para a dimensão, deixando imagem oca intangível e incapaz de sofrer dano ou interações; ativar durante a defesa é sucesso automático (exceto Acerto Crítico) e pode ser usada mesmo paralisado ou indefeso e contra golpes de misericórdia; permite atravessar barreiras e viajar no subsolo; desativar é ação parcial sem custo de visão; duração máxima de 5 minutos sem interrupção; impede o uso do Teletransporte e qualquer interação com o mundo real; inimigo Super Acelerado adjacente ou que tenha marcado o usuário com o Jutsu-Shiki do Hiraishin tem direito a ataque oportuno ao ativar ou desativar a intangibilidade, e se for atingido ela é interrompida. Longo alcance — Abdução Ofensiva (ação padrão, concentração, 10 de chakra, 2 de visão): cria barreira de espaço-tempo ao redor do alvo (alcance 18m); no final de cada turno faz teste de Ler Movimento contra a defesa do alvo; acerta com 3 acertos (consecutivos ou não) ou um acerto crítico; se o alvo sair do alcance ou a visão for bloqueada, os acertos são descartados; a 1m não há penalidade de precisão; ao acertar, transfere o alvo ou parte dele, causando dano fixo igual ao nível de Espírito, amputando um braço à escolha e aplicando sangrando x5 (amputado não usa armas de duas mãos nem selos, salvo Mestre dos Selos e Prestidigitação 14). Abdução Defensiva (ação de movimento, instantânea, 5 de chakra, 2 de visão): transfere para a dimensão qualquer ataque à distância contra o usuário ou aliado no alcance, sem teste.",
      "fonte": "LB p. 189"
    },
    {
      "id": "tsukuyomi",
      "nome": "Tsukuyomi (Deusa da Lua)",
      "nivel": 10,
      "acao": "Padrão",
      "custoChakra": 10,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Genjutsu/Kekkei Genkai, Doujutsu (pré-requisitos: Mangekyou Sharingan; Fascinar; Ilusão Profunda; Inteligência 16; alcance 9m; alvo 1 criatura; duração instantânea; custo de visão 1 ou 2; sem selos de mão). Ilusão executada pelo Olhar Hipnótico que prende o alvo num mundo fictício sob controle do usuário, alterando a percepção do tempo. Modo Mensageiro (1 ponto de visão): conversa livremente com o alvo, fazendo um ínfimo segundo durar vários dias, e pode reproduzir qualquer imagem e sensação, sem penalidades ao alvo. Modo Torturador (2 pontos de visão): cria ilusão de tortura repetida por incontáveis dias em poucos segundos no tempo real; teste de resistência de Inteligência com dificuldade 11 + Inteligência do usuário (já inclusa a Ilusão Profunda); quem falha fica exausto até ser curado e quem passa fica fatigado temporariamente, voltando a exausto ao fim da cena; em qualquer resultado, -4 níveis em Inteligência; se a Inteligência chegar a zero, entra em coma; as penalidades e condições são permanentes e só são curadas por ninja médico com Iryou Ninjutsu nível 9, e a partir do segundo dia a exaustão pode diminuir para fatigado com teste de resistência diário bem-sucedido, sem esforços físicos. Resistência Sharingan: se possuir o Sandan Sharingan, o alvo não recebe qualquer penalidade do Tsukuyomi caso seja bem-sucedido na resistência, cuja dificuldade é reduzida em 2 níveis; se possuir o Mangekyou Sharingan, a dificuldade é reduzida em 2 níveis adicionais. Pode ser usada mais de uma vez contra o mesmo alvo na mesma cena.",
      "fonte": "LB p. 191"
    },
    {
      "id": "susanoo",
      "nome": "Susanoo (Deus das Tormentas)",
      "nivel": 10,
      "acao": "Padrão",
      "custoChakra": 10,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Técnica de Ninjutsu/Kekkei Genkai, Doujutsu (pré-requisitos: Mangekyou Sharingan; dominar o par de técnicas do Mangekyou Sharingan; ação padrão; duração sustentada; alcance pessoal; custo de visão 2 + 1 por turno adicional; sem selos de mão). Cria um ser humanoide gigante de chakra materializado que envolve o usuário como divindade guardiã, consumindo sua força vital e resistência. Evolução em 4 turnos: 1º turno costelas e um braço gigante; 2º turno resto do esqueleto até a cabeça; 3º turno musculatura e pele encobrindo totalmente o usuário; 4º turno armadura de samurai (forma completa). Alternar entre completo e incompleto é livre após a primeira conjuração completa; conjurar o incompleto até o esqueleto é ação parcial, evoluir do esqueleto para a forma completa também é ação parcial e regredir é ação livre. Interior: o usuário pode se mover e levitar dentro do Susanoo e permitir a entrada e saída de outras pessoas; o Susanoo acompanha seu deslocamento; na forma completa fica intocável, salvo se o inimigo destruir parcialmente a barreira de chakra ou usar outra técnica; o Uchiha pode ser puxado para fora do Susanoo incompleto por técnicas com essa capacidade. Proteção: barreira de chakra de dureza zero e absorção igual a 2x Espírito (incompleto) ou 3x Espírito (completo); com absorção em 10 pontos ou menos, restaura-a totalmente com uma ação de movimento; evoluir ou regredir altera a absorção pelo valor do Espírito. Tamanho: dentro do Susanoo o usuário fica Imenso (benefícios e penalidades comuns da categoria, sem bônus de Vigor). Ataque: o Susanoo completo tem armas de chakra (espadas, shurikens ou armas de disparo) com alcance das versões originais da Tabela de Equipamentos (pág. 137) ajustado ao tamanho, todas do tipo pesada, com 1 ataque por ação padrão e dano base igual ao nível de Espírito; na forma incompleta pode usar técnicas à distância normalmente, na completa somente técnicas que não partam diretamente dele (como Lança Nv 6 de Ninpou). Forma Perfeita (requer Inteligência ou Espírito 18): ganha pernas e asas, podendo voar e se deslocar livremente, com a perícia Voo nível 18, e o Susanoo passa a ter tamanho Colossal.",
      "fonte": "LB p. 192"
    }
  ],
  "uzumaki": [
    {
      "id": "regeneracao",
      "nome": "Regeneração",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (sem pré-requisito no livro). O personagem tem reprodução celular fora do comum: não precisa realizar testes para se recuperar da condição sangrando, curando 1 nível de sangramento a cada turno instantaneamente, e pode ainda realizar o teste padrão de Vigor para recuperar 1 nível adicional naquele turno. Tem sucesso automático nos testes para se estabilizar quando estiver morrendo (Vit entre -11 e -20). Qualquer técnica de cura usada sobre o personagem é aumentada em 25% e ele recebe +2 de bônus em testes de resistência contra doenças e venenos.",
      "fonte": "LB p. 193"
    },
    {
      "id": "chakraExpandido",
      "nome": "Chakra Expandido",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (sem pré-requisito no livro). Aumenta a quantidade total de chakra do personagem em 50%.",
      "fonte": "LB p. 193"
    },
    {
      "id": "milClones",
      "nome": "Mil Clones",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": 6,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (pré-requisitos: Espírito 10; Chakra Expandido; Clone nível 2; Clone Verdadeiro — Kage Bunshin). Ao custo de 6 pontos de Vitalidade e uma ação padrão, cria 1 Kage Bunshin para cada ponto de chakra que tiver, dividindo todo o seu chakra entre os clones e ficando com somente 1 ponto para si (ex.: com 30 de chakra, cria 29 clones com 1 ponto cada); pode criar quantidades menores. Não é possível usar outros tipos de clone (inclusive outros tipos de Kage Bunshin) ao usar clones desta forma. Os clones possuem todas as ações disponíveis, mas têm fracasso automático em qualquer teste de combate; criar 20 ou mais clones permite testes de Furtividade para se misturar entre as réplicas. Ataque em Grupo: com no mínimo 8 clones, pode cercar um alvo e atacá-lo corporalmente junto dos clones, como ataque individual do usuário na situação flanqueado e com +3 de bônus de dano (somente se o ataque possuir dano de arma); usuário e clones gastam a ação de movimento para cercar o alvo além da ação padrão para atacar, mas se usou a ação padrão para criar os clones pode atacar com uma ação livre no mesmo turno; não segue a regra de divisão de dano de Comandar Parceiro, mas impede atacar com outros clones ou parceiros até o turno seguinte; não pode ser usado com armas pesadas, aptidões de manobra, manobras de combate, nem quando os clones precisem ser bem-sucedidos em algum teste para atacar; pode ser usado com o efeito Energizar. Clone Verdadeiro Melhorado: cria 1 clone verdadeiro sem penalidades de precisão e reduções de dificuldade (demais restrições permanecem). Treinamento com Clone: ao cancelar os clones, acumula a experiência de treinamento de cada um, aprendendo técnicas mais rapidamente — ao adquirir aptidão, poder, efeito de poder ou jutsu, reduz os requerimentos em -2 para atributos, perícias ou habilidades e -1 nível de poder (não aplicado a aptidões e poderes restritos; somente aos requerimentos de compra, sem afetar o cálculo de parâmetros).",
      "fonte": "LB p. 194-195"
    },
    {
      "id": "kongouFuusa",
      "nome": "Kongou Fuusa (Correntes de Selamento Inquebráveis)",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": 7,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita do clã (pré-requisito: Espírito 14; ação padrão; alcance médio — 10m +2m por nível de Espírito; duração instantânea ou concentração; sem selos de mão). Molda o chakra em correntes extremamente duráveis para combate direto ou imobilização, até mesmo de um Bijuu. Ataque (instantânea): as correntes têm lâminas nas pontas e causam dano igual a 1 por nível de Espírito. Capturar (concentração; máximo de 5 turnos): enrola o alvo com teste de CD; se bem-sucedido, não causa dano, mas o alvo fica paralisado; a cada turno a vítima faz teste de Espírito (Dif 9 + Espírito do usuário) e, se falhar, fica impossibilitada de usar chakra até o início de seu próximo turno; para se livrar das correntes é preciso teste de Força (Dif 9 + Espírito do usuário). Barreira (concentração): cria barreira semiesférica transparente ao redor do usuário, com as correntes como alicerces e os espaços preenchidos com chakra, impedindo a passagem de qualquer criatura; dureza zero, absorção igual a 4x Espírito e diâmetro escolhido na criação (mínimo 10m, máximo 3m por nível de Espírito); quando a absorção é zerada, o preenchimento de chakra é destruído, mas as correntes permanecem e impedem a passagem de criaturas de tamanho enorme ou maior; enquanto mantém a técnica, pode renovar totalmente a absorção como ação livre, pagando novamente o custo de chakra.",
      "fonte": "LB p. 195-196"
    },
    {
      "id": "kaguraShingan",
      "nome": "Kagura Shingan",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidões Restritas (Opção 2 do clã; pré-requisito: Rastrear 1). Sentir Chakra: distingue todas as criaturas pela assinatura de chakra e localiza cada uma com precisão exata. Alcance padrão (ativo) 20m +4m por nível de Rastrear; passivo com metade do padrão e sem sofrer ataque surpresa. Alcance Estendido (requer Rastrear 4): selos de mão + concentração, padrão dobrado a partir do turno seguinte enquanto concentrar. Medir Poder (nível aproximado da ficha), Analisar Emoção (flutuações do chakra), Localizar Sensor (quem tem sensor ativo) e Identificar Genjutsu (reação, sem teste; no próprio usuário, Percepção contra a Dif de resistência do genjutsu -2 níveis; sucesso permite Kai) são informação do mestre. Custo de chakra do ativo/estendido não consta.",
      "fonte": "LB pp. 222-224"
    },
    {
      "id": "ryoushitsuKaguraShingan",
      "nome": "Ryoushitsu Kagura Shingan",
      "nivel": null,
      "acao": "Aptidão",
      "custoChakra": null,
      "custoVitalidade": null,
      "custosPk": null,
      "descricao": "Aptidão restrita (pré-requisitos: Kagura Shingan; Rastrear 6). Alcance padrão e passivo do Kagura Shingan dobrados. Alcance Progressivo: concentrado e imóvel por 2 minutos (20 rodadas), padrão passa a 100m por nível de Rastrear enquanto imóvel e concentrado. Supressão de Chakra: concentração torna o chakra indetectável; sensor inimigo testa Rastrear contra Dif 9 + nível de Rastrear do usuário (não funciona contra olfato/visão; aliados em contato direto também suprimidos; usar qualquer jutsu, inclusive o Kagura, cancela — vale p/ os aliados). Ninja de Suporte: só sem outro poder restrito ou aptidão restrita além do Kagura Shingan, recebe gratuitamente duas aptidões de uma dupla à escolha (Ninja Médico + Perito: Medicina; Intuição + Maestria; Fascinar + Miragem), valendo ao atingir os pré-requisitos normais. Custo de chakra não consta.",
      "fonte": "LB pp. 223-224"
    }
  ]
};

// Onda 163 — catálogo é fonte única compartilhada: sem protótipo
// (constructor/__proto__/toString = ausência, não função/objeto) e
// profundamente congelado (referência devolvida ao chamador não
// altera custo/nível nem cunha efeito/container). Ao regenerar com
// gerar-efeitos-hijutsu.mjs, este bloco precisa ser emitido de novo.
const _congelarProfundo = (v) => {
  if (v && typeof v === "object" && !Object.isFrozen(v)) {
    for (const x of Object.values(v)) _congelarProfundo(x);
    Object.freeze(v);
  }
  return v;
};
Object.setPrototypeOf(EFEITOS_HIJUTSU, null);
Object.setPrototypeOf(EFEITOS_CLA, null);
_congelarProfundo(EFEITOS_HIJUTSU);
_congelarProfundo(EFEITOS_CLA);
