/**
 * catalogo-aptidoes-completo.mjs — fonte única das 55 aptidões que
 * faltavam como item arrastável (45 comuns + 10 restritas), transcritas
 * dos livros no fechamento v3.4.0 (fechamento-v3400/*.json).
 * Guia Avançado prevalece. Campo sem dado fechado fica null/vazio e o
 * executor trata como assistido/contexto de mesa — nada inventado.
 * Senjutsu: item de compra por nível (GAS p. 16-20); uso é o Modo
 * Eremita único, sem poder/modo duplicado.
 */
const congelar = (v) => Object.freeze(v);
export const APTIDOES_COMPLETAS = congelar([
{
  "id": "ninjaMedico",
  "nome": "Ninja Médico",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 75",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/shousen-iryou-ninjutsu.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Apto a realizar cirurgias, elaborar remédios e antídotos e usar técnicas de cura; não fica desprevenido ao curar aliado em combate. Ao produzir antídotos, usa Medicina no lugar de Venefício para parâmetros, pré-requisitos e testes. Sem a aptidão: Medicina só para primeiros socorros, sem técnicas de cura e desprevenido ao tratar aliados em combate.",
  "efeito": "Apto a realizar cirurgias, elaborar remédios e antídotos e usar técnicas de cura; não fica desprevenido ao curar aliado em combate. Ao produzir antídotos, usa Medicina no lugar de Venefício para parâmetros, pré-requisitos e testes. Sem a aptidão: Medicina só para primeiros socorros, sem técnicas de cura e desprevenido ao tratar aliados em combate.",
  "resumo": "Apto a realizar cirurgias, elaborar remédios e antídotos e usar técnicas de cura; não fica desprevenido ao curar aliado em combate.",
  "preRequisitos": [],
  "preRequisitosTexto": "Medicina 7",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [],
  "contextoMesa": true,
  "nota": "Gate de pré-requisito para técnicas de cura/Iryou conforme os textos que o citam. Cirurgia, remédio/antídoto e cena de tratamento são da mesa.",
  "todo": ""
},
{
  "id": "quimico",
  "nome": "Químico",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 41 (revisão que prevalece); LB p. 76",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-livro-basico/dokujutsu.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Proficiente em criar venenos e seus antídotos: autorizado a comprar e evoluir a perícia Venefício. Revisão do GAS reduz o pré-requisito de Inteligência 8 (LB) para Inteligência 6.",
  "efeito": "Proficiente em criar venenos e seus antídotos: autorizado a comprar e evoluir a perícia Venefício. Revisão do GAS reduz o pré-requisito de Inteligência 8 (LB) para Inteligência 6.",
  "resumo": "Proficiente em criar venenos e seus antídotos: autorizado a comprar e evoluir a perícia Venefício.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 6 (GAS p. 41; LB p. 76 pedia Inteligência 8)",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [],
  "contextoMesa": true,
  "nota": "Gate de Venefício/Dokujutsu. Fabricação de veneno/antídoto: tempo e cena com a mesa.",
  "todo": ""
},
{
  "id": "duroDeMatar",
  "nome": "Duro de Matar",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 75",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/resistencia-maior.png",
  "superficie": "reacao",
  "categoriaAcao": null,
  "acao": "Não consta custo de ação; gatilho é sofrer dano que levaria a Vitalidade a 0 ou menos",
  "descricao": "Ao ser atacado e sofrer dano que levaria a Vitalidade a 0 ou menos, pode ignorar parte do dano e permanecer no combate com Vitalidade restante igual ao nível de Vigor, ou 1 ponto caso a Vitalidade já esteja muito baixa. Não funciona contra acertos críticos.",
  "efeito": "Ao ser atacado e sofrer dano que levaria a Vitalidade a 0 ou menos, pode ignorar parte do dano e permanecer no combate com Vitalidade restante igual ao nível de Vigor, ou 1 ponto caso a Vitalidade já esteja muito baixa. Não funciona contra acertos críticos.",
  "resumo": "Ao ser atacado e sofrer dano que levaria a Vitalidade a 0 ou menos, pode ignorar parte do dano e permanecer no combate com Vitalidade restante igual ao nível de Vigor, ou 1 ponto caso a Vitalidade já esteja muito baixa.",
  "preRequisitos": [],
  "preRequisitosTexto": "",
  "custo": "2 pontos de poder (LB p. 56) ou 1 das 3 aptidões gratuitas (lista LB p. 59–60)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": "1 vez por dia",
  "modificadores": [
    {
      "alvo": "vitalidadeRestante",
      "valor": "nível de Vigor (ou 1 se já muito baixa)",
      "condicao": "ao resistir ao golpe que zeraria a Vitalidade"
    }
  ],
  "contextoMesa": false,
  "nota": "Proposta no card de dano; não se aplica a crítico.",
  "todo": ""
},
{
  "id": "engenheiro",
  "nome": "Engenheiro",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 75",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/dispositivos-kugutsu/maquinario-avancado.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Pode criar armadilhas e dispositivos mecânicos com a perícia Mecanismos e utilizar mecanismos dentro do poder Ninpou (ex.: granada que explode como o efeito Coluna); nesse caso Mecanismo substitui o Espírito nos parâmetros de Ninpou e os efeitos podem ser usados como armadilhas pelas regras de Ninjutsu no Wana (Fuuinjutsu, LB p. 116). Sem a aptidão, não monta armadilhas/dispositivos, mas pode desarmá-los com Mecanismos.",
  "efeito": "Pode criar armadilhas e dispositivos mecânicos com a perícia Mecanismos e utilizar mecanismos dentro do poder Ninpou (ex.: granada que explode como o efeito Coluna); nesse caso Mecanismo substitui o Espírito nos parâmetros de Ninpou e os efeitos podem ser usados como armadilhas pelas regras de Ninjutsu no Wana (Fuuinjutsu, LB p. 116). Sem a aptidão, não monta armadilhas/dispositivos, mas pode desarmá-los com Mecanismos.",
  "resumo": "Pode criar armadilhas e dispositivos mecânicos com a perícia Mecanismos e utilizar mecanismos dentro do poder Ninpou (ex.: granada que explode como o efeito Coluna); nesse caso Mecanismo substitui o Espírito nos parâmetr",
  "preRequisitos": [],
  "preRequisitosTexto": "",
  "custo": "2 pontos de poder (LB p. 56) ou 1 das 3 aptidões gratuitas (lista LB p. 59–60)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [],
  "contextoMesa": true,
  "nota": "Gate de Mecanismos/Kugutsu/Domínio Mecânico. Construir mecanismo/armadilha: tempo e cena com a mesa.",
  "todo": ""
},
{
  "id": "dominioDaAgua",
  "nome": "Domínio da Água",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 72–73",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/prisao-de-agua-suiton.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Ao atacar com efeito em área de Suiton, acumulam-se no ambiente pontos de água iguais ao nível do efeito usado. Pode gastar pontos de água iguais ao nível do efeito conjurado (não precisa ser em área) para +1 de dano em novo ataque; bônus único por ação, não cumulativo. Se houver água natural no ambiente (mares, rios), sempre recebe o bônus. Efeito melhorado não gera novos pontos, mas técnicas normais acumulam mais. Pontos só são gerados na execução; técnica contínua/sustentada/concentração não gera depois, mas o bônus de dano permanece por toda a duração.",
  "efeito": "Ao atacar com efeito em área de Suiton, acumulam-se no ambiente pontos de água iguais ao nível do efeito usado. Pode gastar pontos de água iguais ao nível do efeito conjurado (não precisa ser em área) para +1 de dano em novo ataque; bônus único por ação, não cumulativo. Se houver água natural no ambiente (mares, rios), sempre recebe o bônus. Efeito melhorado não gera novos pontos, mas técnicas normais acumulam mais. Pontos só são gerados na execução; técnica contínua/sustentada/concentração não gera depois, mas o bônus de dano permanece por toda a duração.",
  "resumo": "Ao atacar com efeito em área de Suiton, acumulam-se no ambiente pontos de água iguais ao nível do efeito usado.",
  "preRequisitos": [],
  "preRequisitosTexto": "Suiton 5",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "danoSuiton",
      "valor": 1,
      "condicao": "gastando pontos de água = nível do efeito, ou com água natural no ambiente; 1 vez por ação"
    }
  ],
  "contextoMesa": true,
  "nota": "Água natural do ambiente é fato de cena declarado pela mesa.",
  "todo": ""
},
{
  "id": "dominioDoFogo",
  "nome": "Domínio do Fogo",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 73",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/inflamavel-katon.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Ao usar técnica em área Katon, acertando ou não, criaturas na área fazem teste de Vigor Dif 7 + 2× nível do efeito usado para não ficarem debilitadas por 1 turno (calor/queima de oxigênio); em ambiente fechado a Dif aumenta +2. Não se aplica se o ataque for contra-atacado com Suiton ou bloqueado.",
  "efeito": "Ao usar técnica em área Katon, acertando ou não, criaturas na área fazem teste de Vigor Dif 7 + 2× nível do efeito usado para não ficarem debilitadas por 1 turno (calor/queima de oxigênio); em ambiente fechado a Dif aumenta +2. Não se aplica se o ataque for contra-atacado com Suiton ou bloqueado.",
  "resumo": "Ao usar técnica em área Katon, acertando ou não, criaturas na área fazem teste de Vigor Dif 7 + 2× nível do efeito usado para não ficarem debilitadas por 1 turno (calor/queima de oxigênio); em ambiente fechado a Dif aume",
  "preRequisitos": [],
  "preRequisitosTexto": "Katon 5",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "Debilitado por 1 turno em caso de falha",
  "alcance": null,
  "alvo": "Criaturas na área da técnica Katon",
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadeVigor",
      "valor": "7 + 2× nível do efeito (+2 em ambiente fechado)",
      "condicao": "técnica Katon em área"
    }
  ],
  "contextoMesa": true,
  "nota": "Ambiente fechado é fato de cena.",
  "todo": ""
},
{
  "id": "dominioDoRaio",
  "nome": "Domínio do Raio",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 73",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/descarga-raiton.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Recebe Crítico Aprimorado para todos os efeitos Raiton, inclusive Energizar; não cumulativo com outro bônus do mesmo tipo.",
  "efeito": "Recebe Crítico Aprimorado para todos os efeitos Raiton, inclusive Energizar; não cumulativo com outro bônus do mesmo tipo.",
  "resumo": "Recebe Crítico Aprimorado para todos os efeitos Raiton, inclusive Energizar; não cumulativo com outro bônus do mesmo tipo.",
  "preRequisitos": [],
  "preRequisitosTexto": "Raiton 5",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "margemCriticoRaiton",
      "valor": -1,
      "condicao": "efeitos Raiton, inclusive Energizar; não cumulativo com bônus igual"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "dominioDaTerra",
  "nome": "Domínio da Terra",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 73",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/pele-de-pedra-doton.png",
  "superficie": "defesa",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Ao se defender com o efeito Barreira de Doton, pode gastar chakra extra para aumentar a dureza: +1 de chakra para cada +1 de dureza, até no máximo o nível usado do poder.",
  "efeito": "Ao se defender com o efeito Barreira de Doton, pode gastar chakra extra para aumentar a dureza: +1 de chakra para cada +1 de dureza, até no máximo o nível usado do poder.",
  "resumo": "Ao se defender com o efeito Barreira de Doton, pode gastar chakra extra para aumentar a dureza: +1 de chakra para cada +1 de dureza, até no máximo o nível usado do poder.",
  "preRequisitos": [],
  "preRequisitosTexto": "Doton 5",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "+1 por +1 de dureza extra (máx. = nível usado do poder)",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "durezaBarreiraDoton",
      "valor": "+1 por chakra extra gasto",
      "condicao": "teto = nível usado do poder"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "dominioDoVento",
  "nome": "Domínio do Vento",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 73",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/lamina-de-vento-fuuton.png",
  "superficie": "acao",
  "categoriaAcao": "parcial",
  "acao": "Ação parcial adicional ao conjurar técnica Fuuton em área",
  "descricao": "Ao conjurar técnica em área Fuuton, pode gastar uma ação parcial para os ventos permanecerem na área de forma sustentada, reduzindo pela metade o deslocamento de todas as criaturas na área.",
  "efeito": "Ao conjurar técnica em área Fuuton, pode gastar uma ação parcial para os ventos permanecerem na área de forma sustentada, reduzindo pela metade o deslocamento de todas as criaturas na área.",
  "resumo": "Ao conjurar técnica em área Fuuton, pode gastar uma ação parcial para os ventos permanecerem na área de forma sustentada, reduzindo pela metade o deslocamento de todas as criaturas na área.",
  "preRequisitos": [],
  "preRequisitosTexto": "Fuuton 5",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "Sustentada",
  "alcance": null,
  "alvo": "Todas as criaturas na área",
  "limite": null,
  "modificadores": [
    {
      "alvo": "deslocamento",
      "valor": "×1/2",
      "condicao": "criaturas na área sustentada"
    }
  ],
  "contextoMesa": true,
  "nota": "Posição/deslocamento dos alvos no mapa é da mesa.",
  "todo": ""
},
{
  "id": "dominioNinpou",
  "nome": "Domínio Ninpou",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 74",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/orbe-ninpou.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "Finta do efeito Flechas passa a custar ação parcial (anunciando ataque em seguida com Flechas)",
  "descricao": "Ao usar a finta do efeito Flechas de Ninpou ou Hibon Ninpou anunciando que atacará em seguida com o mesmo efeito Flechas, a finta custa somente uma ação parcial. Salvo indicação contrária, não funciona com versões modificadas do Ninpou (ex.: Kikai Ninpou Aburame).",
  "efeito": "Ao usar a finta do efeito Flechas de Ninpou ou Hibon Ninpou anunciando que atacará em seguida com o mesmo efeito Flechas, a finta custa somente uma ação parcial. Salvo indicação contrária, não funciona com versões modificadas do Ninpou (ex.: Kikai Ninpou Aburame).",
  "resumo": "Ao usar a finta do efeito Flechas de Ninpou ou Hibon Ninpou anunciando que atacará em seguida com o mesmo efeito Flechas, a finta custa somente uma ação parcial.",
  "preRequisitos": [],
  "preRequisitosTexto": "Ninpou ou Hibon Ninpou 5; Ponto Cego",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "ilusaoProfunda",
  "nome": "Ilusão Profunda",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 74",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/gensou-no-in-selo-da-ilusao-fuuinjutsu.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Ilusões recebem +1 de dificuldade no teste de resistência, que aumenta para +2 se tentarem dissipá-la com Kai. Aplica-se a Fascinar, Magen, Hipnose Sharingan e qualquer técnica que diga ser aplicável.",
  "efeito": "Ilusões recebem +1 de dificuldade no teste de resistência, que aumenta para +2 se tentarem dissipá-la com Kai. Aplica-se a Fascinar, Magen, Hipnose Sharingan e qualquer técnica que diga ser aplicável.",
  "resumo": "Ilusões recebem +1 de dificuldade no teste de resistência, que aumenta para +2 se tentarem dissipá-la com Kai.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 5",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadeResistenciaIlusao",
      "valor": 1,
      "condicao": "Fascinar, Magen, Hipnose Sharingan e técnicas aplicáveis"
    },
    {
      "alvo": "dificuldadeKaiContraIlusao",
      "valor": 2,
      "condicao": "ao tentar dissipar com Kai"
    }
  ],
  "contextoMesa": true,
  "nota": "Efeito narrativo da ilusão é da mesa.",
  "todo": ""
},
{
  "id": "potencializar",
  "nome": "Potencializar",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 74; meta-aptidões LB p. 72",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/energizar-ninpou.png",
  "superficie": "controle",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento (meta-aptidão)",
  "descricao": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Ao utilizar uma técnica, aplica um melhoramento: 1) dobrar diâmetro, largura e/ou comprimento da área; 2) dobrar o alcance (técnica à distância com teste de CD); ou 3) +1 de dano base. Só pode usar melhoramento cujo parâmetro exista na técnica.",
  "efeito": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Ao utilizar uma técnica, aplica um melhoramento: 1) dobrar diâmetro, largura e/ou comprimento da área; 2) dobrar o alcance (técnica à distância com teste de CD); ou 3) +1 de dano base. Só pode usar melhoramento cujo parâmetro exista na técnica.",
  "resumo": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 8 ou Inteligência 8",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "areaEfeito",
      "valor": "×2 (diâmetro/largura/comprimento)",
      "condicao": "opção 1, se o parâmetro existir"
    },
    {
      "alvo": "alcance",
      "valor": "×2",
      "condicao": "opção 2, técnica à distância com CD"
    },
    {
      "alvo": "danoBase",
      "valor": 1,
      "condicao": "opção 3"
    }
  ],
  "contextoMesa": true,
  "nota": "Exigida por Maximizar (citada na auditoria). Área no mapa é da mesa.",
  "todo": ""
},
{
  "id": "tecnicaEficiente",
  "nome": "Técnica Eficiente",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 74; meta-aptidões LB p. 72",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/tecnica-acelerada.png",
  "superficie": "controle",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento imediatamente após acertar com a técnica",
  "descricao": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Ao acertar o adversário com uma técnica, pode imediatamente gastar a ação de movimento e rolar os dados novamente para um novo grau de dano, mantendo o melhor entre os dois.",
  "efeito": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Ao acertar o adversário com uma técnica, pode imediatamente gastar a ação de movimento e rolar os dados novamente para um novo grau de dano, mantendo o melhor entre os dois.",
  "resumo": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito ou Inteligência nível 10",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": "Re-rolagem do grau de dano mantendo o melhor resultado",
  "modificadores": [],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "tecnicaElevada",
  "nome": "Técnica Elevada",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 75; meta-aptidões LB p. 72",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/maestria.png",
  "superficie": "controle",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento (meta-aptidão)",
  "descricao": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Aumenta em +2 a dificuldade dos testes de Perícia para resistir ou se livrar da técnica (ex.: Acrobacia para não ser derrubado por efeito de técnica).",
  "efeito": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Aumenta em +2 a dificuldade dos testes de Perícia para resistir ou se livrar da técnica (ex.: Acrobacia para não ser derrubado por efeito de técnica).",
  "resumo": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 6",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadeTestePericiaResistencia",
      "valor": 2,
      "condicao": "testes de Perícia contra a técnica"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "tecnicaPoderosa",
  "nome": "Técnica Poderosa",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 75; meta-aptidões LB p. 72",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/ataque-poderoso.png",
  "superficie": "controle",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento (meta-aptidão)",
  "descricao": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Aumenta o Grau de Dano da técnica em +0,5 (ex.: grau 2 vira 2,5); após multiplicar o dano base pelo novo grau, resultado decimal é aproximado para cima.",
  "efeito": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Aumenta o Grau de Dano da técnica em +0,5 (ex.: grau 2 vira 2,5); após multiplicar o dano base pelo novo grau, resultado decimal é aproximado para cima.",
  "resumo": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito ou Inteligência 12",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "grauDanoTecnica",
      "valor": 0.5,
      "condicao": "arredondar dano final para cima se decimal"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "clone",
  "nome": "Clone",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 76–79",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/jutsus-basicos/bunshin-no-jutsu.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão para criar até 2 clones (Nível 2: até 6); desfazer é ação livre",
  "descricao": "Cria réplica material exata (Parceiro, LB p. 269): até 2 clones com ação padrão, 1 de chakra por clone, surgindo ao lado do usuário; máximo simultâneo vale mesmo entre tipos diferentes. Ao comprar, escolhe o material (ex.: Kage=energia vital, Mizu=água, Iwa=pedra), com vantagem/desvantagem elemental e características próprias; pode comprar de novo para outro tipo. Clone tem a mesma ficha/armas/precisões do usuário (inclui Punho de Ferro, Especialista, Maestria, Intuição, Reflexos, Acuidade) mas −3 em todos os testes (fora do limite de penalidade de precisão); não usa técnicas/poderes nem outras aptidões, nem itens dependentes de chakra. Dano armado/desarmado igual ao do usuário, respeitando dano de Parceiros. Vitalidade 1 e chakra 0 (materiais podem variar). Mente própria copiada, sem comunicação entre clones/usuário; pode ser alvo mental sem afetar os demais. Duração contínua; usuário ou clone desfaz com ação livre e não reutiliza no mesmo turno em que um clone é desfeito. Itens são réplicas falsas (dureza 0, absorção = Vit do clone). Combate como Capanga: sem crítico contra não-capangas nem golpe de misericórdia; não-capangas podem simular 1 dado de ataque contra ele (rola 2 dados p/ grau); sem ataque oportuno contra não-capangas. Nível 2 (Espírito 8, comprar de novo): até 6 clones, mas falham em qualquer teste de Habilidade de Combate. Tipos: Genérico (Rank C; escolha Clone atirador — CD/ESQ sem penalidade com 1 clone; Clone resistente — dureza de corpo = Espírito−3; Clone enganador [requer Réplica Enganadora] — 1×/cena trocar de lugar com clone a até 10m, ambos com ação de movimento disponível, conta como Réplica Enganadora/Kawarimi); Iwa Bunshin (Rank C/Doton, Doton 1; Vit = 1/5 da Vit; recebe suporte Doton ativo na criação; funde-se à terra como Imergir Nv2 Doton sem custo); Kage Bunshin (Rank B/Kinjutsu; chakra 0, paga 3 de Vitalidade por cópia e divide o chakra igualmente, maior fração com o usuário; ao desfazer, chakra restante e experiências voltam, condições de cansaço voltam cumulativas; sem regeneração natural de chakra com clones ativos; desfazer existentes p/ criar novos); Mizu Bunshin (Rank C/Suiton, Suiton 1; CC/ESQ sem penalidade com 1 clone; ponto de partida de Suiton à distância com clone a até 5m, braços se desfazem; sustentação/concentração é do original, clone imóvel e desprevenido se atacado; funde-se à água como Imergir Nv2 sem custo). Distinção: Visão de Chakra/Kagura Shingan identificam clones, exceto Kage/Moku Bunshin.",
  "efeito": "Cria réplica material exata (Parceiro, LB p. 269): até 2 clones com ação padrão, 1 de chakra por clone, surgindo ao lado do usuário; máximo simultâneo vale mesmo entre tipos diferentes. Ao comprar, escolhe o material (ex.: Kage=energia vital, Mizu=água, Iwa=pedra), com vantagem/desvantagem elemental e características próprias; pode comprar de novo para outro tipo. Clone tem a mesma ficha/armas/precisões do usuário (inclui Punho de Ferro, Especialista, Maestria, Intuição, Reflexos, Acuidade) mas −3 em todos os testes (fora do limite de penalidade de precisão); não usa técnicas/poderes nem outras aptidões, nem itens dependentes de chakra. Dano armado/desarmado igual ao do usuário, respeitando dano de Parceiros. Vitalidade 1 e chakra 0 (materiais podem variar). Mente própria copiada, sem comunicação entre clones/usuário; pode ser alvo mental sem afetar os demais. Duração contínua; usuário ou clone desfaz com ação livre e não reutiliza no mesmo turno em que um clone é desfeito. Itens são réplicas falsas (dureza 0, absorção = Vit do clone). Combate como Capanga: sem crítico contra não-capangas nem golpe de misericórdia; não-capangas podem simular 1 dado de ataque contra ele (rola 2 dados p/ grau); sem ataque oportuno contra não-capangas. Nível 2 (Espírito 8, comprar de novo): até 6 clones, mas falham em qualquer teste de Habilidade de Combate. Tipos: Genérico (Rank C; escolha Clone atirador — CD/ESQ sem penalidade com 1 clone; Clone resistente — dureza de corpo = Espírito−3; Clone enganador [requer Réplica Enganadora] — 1×/cena trocar de lugar com clone a até 10m, ambos com ação de movimento disponível, conta como Réplica Enganadora/Kawarimi); Iwa Bunshin (Rank C/Doton, Doton 1; Vit = 1/5 da Vit; recebe suporte Doton ativo na criação; funde-se à terra como Imergir Nv2 Doton sem custo); Kage Bunshin (Rank B/Kinjutsu; chakra 0, paga 3 de Vitalidade por cópia e divide o chakra igualmente, maior fração com o usuário; ao desfazer, chakra restante e experiências voltam, condições de cansaço voltam cumulativas; sem regeneração natural de chakra com clones ativos; desfazer existentes p/ criar novos); Mizu Bunshin (Rank C/Suiton, Suiton 1; CC/ESQ sem penalidade com 1 clone; ponto de partida de Suiton à distância com clone a até 5m, braços se desfazem; sustentação/concentração é do original, clone imóvel e desprevenido se atacado; funde-se à água como Imergir Nv2 sem custo). Distinção: Visão de Chakra/Kagura Shingan identificam clones, exceto Kage/Moku Bunshin.",
  "resumo": "Cria réplica material exata (Parceiro, LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 6; Nível 2: Espírito 8 (comprar novamente). Tipos: Iwa exige Doton 1, Mizu exige Suiton 1",
  "custo": "2 pontos de poder por compra (LB p. 56); comprar de novo para outro tipo de clone ou para o Nível 2",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 2,
  "custoChakra": null,
  "custoChakraTexto": "1 por clone (Kage Bunshin: 0 de chakra, 3 de Vitalidade por cópia + divisão do chakra)",
  "duracao": "Contínua",
  "alcance": "Pessoal (clone surge ao lado do usuário)",
  "alvo": null,
  "limite": "Máx. 2 clones simultâneos (Nível 2: 6), mesmo de tipos diferentes; não reutilizar no turno em que um clone é desfeito",
  "modificadores": [
    {
      "alvo": "testesClone",
      "valor": -3,
      "condicao": "todos os testes; fora do limite de penalidade de precisão"
    },
    {
      "alvo": "vitalidadeClone",
      "valor": 1,
      "condicao": "padrão; Iwa = 1/5 da Vit do usuário"
    },
    {
      "alvo": "chakraClone",
      "valor": 0,
      "condicao": "padrão; Kage divide o chakra do usuário"
    }
  ],
  "contextoMesa": true,
  "nota": "Token/posição e ações do clone são da mesa; material deve conformar-se à ficha/conceito (ex.: Kage Bunshin é exclusivo de Konoha).",
  "todo": "",
  "nivel2": {
    "preRequisitos": []
  }
},
{
  "id": "cloneVerdadeiro",
  "nome": "Clone Verdadeiro",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 78 (e Kage Bunshin verdadeiro p. 79–80)",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/falsa-posicao-magen.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão (herdada de Clone)",
  "descricao": "Cria e controla 1 único clone capaz de usar poderes, aptidões e jutsus básicos; dificuldades de resistência contra seus jutsus/poderes sofrem −3; técnica com limite de uso do clone conta como uso do original; pode usar/ativar itens dependentes de chakra. Não usa poderes/aptidões restritas (nem compradas da forma comum, ex.: Hachimon nível 1), exceto Moku Bunshin, que pode usar Mokuton; não executa nem mantém técnicas sustentadas ou por concentração. Não pode criar/manter outros clones com um clone verdadeiro ativo; demais regras e penalidades de Clone se mantêm. Kage Bunshin verdadeiro: custos de chakra saem do próprio clone e ele se desfaz ao chegar a 0 de chakra.",
  "efeito": "Cria e controla 1 único clone capaz de usar poderes, aptidões e jutsus básicos; dificuldades de resistência contra seus jutsus/poderes sofrem −3; técnica com limite de uso do clone conta como uso do original; pode usar/ativar itens dependentes de chakra. Não usa poderes/aptidões restritas (nem compradas da forma comum, ex.: Hachimon nível 1), exceto Moku Bunshin, que pode usar Mokuton; não executa nem mantém técnicas sustentadas ou por concentração. Não pode criar/manter outros clones com um clone verdadeiro ativo; demais regras e penalidades de Clone se mantêm. Kage Bunshin verdadeiro: custos de chakra saem do próprio clone e ele se desfaz ao chegar a 0 de chakra.",
  "resumo": "Cria e controla 1 único clone capaz de usar poderes, aptidões e jutsus básicos; dificuldades de resistência contra seus jutsus/poderes sofrem −3; técnica com limite de uso do clone conta como uso do original; pode usar/a",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 10; Clone (Kage Bunshin ou Moku Bunshin)",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "O do tipo de clone (Kage: divisão de chakra; usos do clone pagos pelo clone)",
  "duracao": "Contínua (herdada de Clone)",
  "alcance": "Pessoal",
  "alvo": null,
  "limite": "1 único clone; nenhum outro clone simultâneo",
  "modificadores": [
    {
      "alvo": "dificuldadeResistenciaJutsusClone",
      "valor": -3,
      "condicao": "jutsus/poderes do clone verdadeiro"
    }
  ],
  "contextoMesa": true,
  "nota": "Ator/token do clone é da mesa.",
  "todo": ""
},
{
  "id": "clonePerfeito",
  "nome": "Clone Perfeito",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 78",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/acuidade.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão (herdada de Clone)",
  "descricao": "Somente para PdM. Cria até 6 clones perfeitos livres das restrições anteriores: sem penalidade de precisão nem no cálculo de dificuldade; podem usar qualquer poder e aptidão, inclusive restritos; podem manter técnicas sustentadas ou por concentração.",
  "efeito": "Somente para PdM. Cria até 6 clones perfeitos livres das restrições anteriores: sem penalidade de precisão nem no cálculo de dificuldade; podem usar qualquer poder e aptidão, inclusive restritos; podem manter técnicas sustentadas ou por concentração.",
  "resumo": "Somente para PdM.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 16; Clone Nível 2; Clone Verdadeiro (Kage Bunshin ou Moku Bunshin); somente para PdM",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "Contínua (herdada de Clone)",
  "alcance": "Pessoal",
  "alvo": null,
  "limite": "Até 6 clones perfeitos",
  "modificadores": [],
  "contextoMesa": true,
  "nota": "PdM completo é da mesa; não automatizar ficha.",
  "todo": ""
},
{
  "id": "kyoudoKyouka",
  "nome": "Kyoudo Kyouka",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 80–81",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/punho-de-ferro.png",
  "superficie": "acao",
  "categoriaAcao": "parcial",
  "acao": "Parcial para acumular (Nível 2: movimento); livre para liberar num ataque desarmado; Oukashou/Tsuutenkyaku: padrão + concentração",
  "descricao": "Acumula chakra em mão/pé com ação parcial e mantém por duração contínua, sem selos; libera com ação livre num único ataque desarmado (liberação ocorre acertando ou não). Dano = 1/2 Espírito + nível de Iryou Ninjutsu, substituindo o cálculo padrão (sem Força/dano de arma); custo de chakra = metade do Espírito. Alvo atingido faz Acrobacia Dif 9 + Espírito para não ficar caído. Bloqueio com arma comum/desarmado não defende; só arma especial que permita no próprio texto. Com chakra já concentrado, pode usar em manobras comuns (Investida, Ataque Oportuno, Golpe de Misericórdia). Recebe Especialista (Desarmado) ou Maestria, nunca ambas; nenhum bônus de dano/arma, sem Crítico Aprimorado nem Aptidões de Manobra. Nível 2 (Espírito 10, comprar de novo): prepara com ação de movimento e dano = Espírito + Iryou Ninjutsu. Técnicas: Oukashou e Tsuutenkyaku (Taijutsu Rank C/Controle de Chakra; requerem Kyoudo Kyouka 2 e Espírito 10; ação padrão + ação de concentração, toque, instantânea, custo 1/2 Espírito) — Oukashou no chão cria cratera de 1,5m de diâmetro por nível de Espírito; quem estiver na área e falhar na defesa recebe metade do dano e cai salvo Acrobacia Dif 9 + Espírito; sob a terra, dano total com grau 4. Tsuutenkyaku funciona igual, com chute vertical para baixo, normalmente após salto.",
  "efeito": "Acumula chakra em mão/pé com ação parcial e mantém por duração contínua, sem selos; libera com ação livre num único ataque desarmado (liberação ocorre acertando ou não). Dano = 1/2 Espírito + nível de Iryou Ninjutsu, substituindo o cálculo padrão (sem Força/dano de arma); custo de chakra = metade do Espírito. Alvo atingido faz Acrobacia Dif 9 + Espírito para não ficar caído. Bloqueio com arma comum/desarmado não defende; só arma especial que permita no próprio texto. Com chakra já concentrado, pode usar em manobras comuns (Investida, Ataque Oportuno, Golpe de Misericórdia). Recebe Especialista (Desarmado) ou Maestria, nunca ambas; nenhum bônus de dano/arma, sem Crítico Aprimorado nem Aptidões de Manobra. Nível 2 (Espírito 10, comprar de novo): prepara com ação de movimento e dano = Espírito + Iryou Ninjutsu. Técnicas: Oukashou e Tsuutenkyaku (Taijutsu Rank C/Controle de Chakra; requerem Kyoudo Kyouka 2 e Espírito 10; ação padrão + ação de concentração, toque, instantânea, custo 1/2 Espírito) — Oukashou no chão cria cratera de 1,5m de diâmetro por nível de Espírito; quem estiver na área e falhar na defesa recebe metade do dano e cai salvo Acrobacia Dif 9 + Espírito; sob a terra, dano total com grau 4. Tsuutenkyaku funciona igual, com chute vertical para baixo, normalmente após salto.",
  "resumo": "Acumula chakra em mão/pé com ação parcial e mantém por duração contínua, sem selos; libera com ação livre num único ataque desarmado (liberação ocorre acertando ou não).",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 6; Iryou Ninjutsu 2; Nível 2: Espírito 10 (comprar novamente)",
  "custo": "2 pontos de poder por compra (LB p. 56), inclusive Nível 2",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 2,
  "custoChakra": null,
  "custoChakraTexto": "1/2 do Espírito por liberação",
  "duracao": "Contínua (chakra acumulado); instantânea na liberação",
  "alcance": "Toque",
  "alvo": "Um alvo do ataque desarmado (Oukashou no chão: área da cratera)",
  "limite": null,
  "modificadores": [
    {
      "alvo": "danoKyoudoKyouka",
      "valor": "1/2 Espírito + Iryou Ninjutsu (Nível 2: Espírito + Iryou Ninjutsu)",
      "condicao": "substitui dano padrão"
    },
    {
      "alvo": "dificuldadeAcrobaciaNaoCair",
      "valor": "9 + Espírito",
      "condicao": "alvo atingido / área do Oukashou"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": "",
  "nivel2": {
    "preRequisitos": []
  }
},
{
  "id": "replicaEnganadora",
  "nome": "Réplica Enganadora",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 82",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/jutsus-basicos/kawarimi-no-jutsu.png",
  "superficie": "reacao",
  "categoriaAcao": "movimento",
  "acao": "Reação ao falhar na defesa por até 2 pontos; consome a ação de movimento para se afastar",
  "descricao": "Ao ser alvo de ataque corpo-a-corpo ou projétil e falhar na reação de defesa por até 2 pontos, pagando 4 de chakra cria clone para receber o ataque e usa a ação de movimento para se afastar sem ataque oportuno nesse movimento; não paga custo de criação do clone, destruído após receber o ataque. Não pode usar após falhar em técnica defensiva. Com permissão do Mestre, Ninpou/Hibon Ninpou pode substituir Suiton/Doton como pré-requisito se o conceito permitir. Nível 2 (Prestidigitação 12, comprar de novo): até 2 vezes por cena e, após fugir, pode testar Furtividade para se esconder como parte do deslocamento (reduzido à metade pelas regras de Furtividade).",
  "efeito": "Ao ser alvo de ataque corpo-a-corpo ou projétil e falhar na reação de defesa por até 2 pontos, pagando 4 de chakra cria clone para receber o ataque e usa a ação de movimento para se afastar sem ataque oportuno nesse movimento; não paga custo de criação do clone, destruído após receber o ataque. Não pode usar após falhar em técnica defensiva. Com permissão do Mestre, Ninpou/Hibon Ninpou pode substituir Suiton/Doton como pré-requisito se o conceito permitir. Nível 2 (Prestidigitação 12, comprar de novo): até 2 vezes por cena e, após fugir, pode testar Furtividade para se esconder como parte do deslocamento (reduzido à metade pelas regras de Furtividade).",
  "resumo": "Ao ser alvo de ataque corpo-a-corpo ou projétil e falhar na reação de defesa por até 2 pontos, pagando 4 de chakra cria clone para receber o ataque e usa a ação de movimento para se afastar sem ataque oportuno nesse movi",
  "preRequisitos": [],
  "preRequisitosTexto": "Suiton ou Doton nível 4 ou Clone; Prestidigitação 10; Nível 2: Prestidigitação 12 (comprar novamente)",
  "custo": "2 pontos de poder por compra (LB p. 56), inclusive Nível 2",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 2,
  "custoChakra": 4,
  "custoChakraTexto": "4",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": "1 vez por cena (Nível 2: 2 vezes por cena); só contra corpo-a-corpo/projétil; não após falhar técnica defensiva",
  "modificadores": [],
  "contextoMesa": true,
  "nota": "Posição após a troca/fuga é da mesa.",
  "todo": "",
  "nivel2": {
    "preRequisitos": []
  }
},
{
  "id": "sensor",
  "nome": "Sensor",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 83",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/intuicao.png",
  "superficie": "acao",
  "categoriaAcao": "movimento",
  "acao": "Movimento (uso curto) ou padrão + concentração para manter",
  "descricao": "Rastreia criaturas com chakra em alcance de 10m + 2m por nível de Rastrear, com localização exata de cada uma, sem diferenciar assinaturas nem medir quantidade. Usar custa 5 de chakra e ação de movimento, durando até o início do próximo turno; por mais tempo, ação padrão para usar e concentração para manter. Sensor Limitado (opcional na compra, custo 3 de chakra): Detecção pelo Solo (tocar o solo com a mão; só criaturas em contato com o solo) ou Olfato (detecta cheiro, teste de Rastrear Dif 20, Dif 30 com vento/chuva/cheiros fortes; criaturas com olfato natural contínuo têm Dif −3 e teste como reação a cada novo odor).",
  "efeito": "Rastreia criaturas com chakra em alcance de 10m + 2m por nível de Rastrear, com localização exata de cada uma, sem diferenciar assinaturas nem medir quantidade. Usar custa 5 de chakra e ação de movimento, durando até o início do próximo turno; por mais tempo, ação padrão para usar e concentração para manter. Sensor Limitado (opcional na compra, custo 3 de chakra): Detecção pelo Solo (tocar o solo com a mão; só criaturas em contato com o solo) ou Olfato (detecta cheiro, teste de Rastrear Dif 20, Dif 30 com vento/chuva/cheiros fortes; criaturas com olfato natural contínuo têm Dif −3 e teste como reação a cada novo odor).",
  "resumo": "Rastreia criaturas com chakra em alcance de 10m + 2m por nível de Rastrear, com localização exata de cada uma, sem diferenciar assinaturas nem medir quantidade.",
  "preRequisitos": [],
  "preRequisitosTexto": "Rastrear 10",
  "custo": "2 pontos de poder (regra geral, LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "5 (Sensor Limitado: 3)",
  "duracao": "Até o início do próximo turno; maior com concentração",
  "alcance": "10m + 2m por nível de Rastrear",
  "alvo": "Criaturas com chakra no alcance (localização exata, sem identidade/quantidade)",
  "limite": null,
  "modificadores": [
    {
      "alvo": "alcanceSensor",
      "valor": "10m + 2m×Rastrear",
      "condicao": ""
    }
  ],
  "contextoMesa": true,
  "nota": "Identidade/quantidade de chakra não são mostradas (decisão vigente); detecção segue a decisão de sensor vigente.",
  "todo": ""
},
{
  "id": "fascinar",
  "nome": "Fascinar",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 80",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/adormecer-magen.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão",
  "descricao": "Com ação padrão e 3 de chakra, prende um único alvo a no máximo 5m numa ilusão mental à escolha; usuário não testa, alvo faz Inteligência Dif 6 + Inteligência do usuário ou fica fascinado pelo restante da cena. Notar Genjutsu: a partir do 2º turno, antes de agir, vítima repete o teste 1 vez como ação livre com −1 de dificuldade acumulativo por tentativa; sucesso liberta, e qualquer dano também quebra o fascínio. Um alvo não pode ser fascinado duas ou mais vezes na mesma cena por esta aptidão.",
  "efeito": "Com ação padrão e 3 de chakra, prende um único alvo a no máximo 5m numa ilusão mental à escolha; usuário não testa, alvo faz Inteligência Dif 6 + Inteligência do usuário ou fica fascinado pelo restante da cena. Notar Genjutsu: a partir do 2º turno, antes de agir, vítima repete o teste 1 vez como ação livre com −1 de dificuldade acumulativo por tentativa; sucesso liberta, e qualquer dano também quebra o fascínio. Um alvo não pode ser fascinado duas ou mais vezes na mesma cena por esta aptidão.",
  "resumo": "Com ação padrão e 3 de chakra, prende um único alvo a no máximo 5m numa ilusão mental à escolha; usuário não testa, alvo faz Inteligência Dif 6 + Inteligência do usuário ou fica fascinado pelo restante da cena.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 4",
  "custo": "2 pontos de poder (LB p. 56) ou 1 das 3 aptidões gratuitas (lista LB p. 59–60)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": 3,
  "custoChakraTexto": "3",
  "duracao": "Restante da cena (salvo Notar Genjutsu ou dano)",
  "alcance": "Até 5m",
  "alvo": "Um único alvo",
  "limite": "Mesmo alvo: no máximo 1 fascínio por cena por esta aptidão",
  "modificadores": [
    {
      "alvo": "dificuldadeInteligenciaFascinar",
      "valor": "6 + Inteligência do usuário",
      "condicao": "−1 acumulativo por repetição a partir do 2º turno"
    }
  ],
  "contextoMesa": true,
  "nota": "Conteúdo/atitude da ilusão é da mesa.",
  "todo": ""
},
{
  "id": "miragem",
  "nome": "Miragem",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 82",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/nuvem-ninpou.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão para criar; livre para cancelar",
  "descricao": "Cria ilusão em ponto do ambiente a até 5m, sem se deslocar desse ponto; imagem estática ou móvel sem sair da posição. Depois de criar, pode se afastar sem limite de alcance. Custa ação padrão e 1 de chakra por categoria de tamanho. Tamanho máximo pela Inteligência: pequeno inicialmente; médio com Inteligência 8; grande com 12; enorme com 16. Quem interage tocando percebe que é ilusão; perceber não a encerra, mas permite removê-la com Kai sem testes; visão de chakra identifica automaticamente. Duração contínua se imóvel, sustentada se móvel; cancelar é ação livre.",
  "efeito": "Cria ilusão em ponto do ambiente a até 5m, sem se deslocar desse ponto; imagem estática ou móvel sem sair da posição. Depois de criar, pode se afastar sem limite de alcance. Custa ação padrão e 1 de chakra por categoria de tamanho. Tamanho máximo pela Inteligência: pequeno inicialmente; médio com Inteligência 8; grande com 12; enorme com 16. Quem interage tocando percebe que é ilusão; perceber não a encerra, mas permite removê-la com Kai sem testes; visão de chakra identifica automaticamente. Duração contínua se imóvel, sustentada se móvel; cancelar é ação livre.",
  "resumo": "Cria ilusão em ponto do ambiente a até 5m, sem se deslocar desse ponto; imagem estática ou móvel sem sair da posição.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 2",
  "custo": "2 pontos de poder (LB p. 56) ou 1 das 3 aptidões gratuitas (lista LB p. 59–60)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "1 por categoria de tamanho",
  "duracao": "Contínua (imóvel) ou sustentada (móvel)",
  "alcance": "Ponto a até 5m do usuário na criação",
  "alvo": "Objeto/lugar (imagem em ponto fixo)",
  "limite": null,
  "modificadores": [],
  "contextoMesa": true,
  "nota": "O que se vê e consequências são da mesa.",
  "todo": ""
},
{
  "id": "trabalhoDuro",
  "nome": "Trabalho Duro",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "LB p. 83–84",
  "livro": "LB",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/diligente.png",
  "superficie": "controle",
  "categoriaAcao": null,
  "acao": "Escolha a cada turno (custo de ação não consta)",
  "descricao": "A cada turno escolhe uma bonificação até o início do próximo turno, válida para qualquer ataque/defesa e cumulativa com outras aptidões: +5m de deslocamento; +1 de precisão no ataque; +1 de precisão na defesa; +1 de dano base no ataque; ou +1 nas dificuldades de resistência das suas técnicas. Se adquirir poder/aptidão de Clã/Hijutsu, deve trocar Trabalho Duro por outra aptidão não restrita. Especial (Treinamento com Pesos): pode manter junto ao Hachimon Tonkou (LB p. 202), mas só escolhe entre as três primeiras bonificações e nunca recebe benefícios de ambos ao mesmo tempo.",
  "efeito": "A cada turno escolhe uma bonificação até o início do próximo turno, válida para qualquer ataque/defesa e cumulativa com outras aptidões: +5m de deslocamento; +1 de precisão no ataque; +1 de precisão na defesa; +1 de dano base no ataque; ou +1 nas dificuldades de resistência das suas técnicas. Se adquirir poder/aptidão de Clã/Hijutsu, deve trocar Trabalho Duro por outra aptidão não restrita. Especial (Treinamento com Pesos): pode manter junto ao Hachimon Tonkou (LB p. 202), mas só escolhe entre as três primeiras bonificações e nunca recebe benefícios de ambos ao mesmo tempo.",
  "resumo": "A cada turno escolhe uma bonificação até o início do próximo turno, válida para qualquer ataque/defesa e cumulativa com outras aptidões: +5m de deslocamento; +1 de precisão no ataque; +1 de precisão na defesa; +1 de dano",
  "preRequisitos": [],
  "preRequisitosTexto": "Não possuir Clã ou Hijutsu",
  "custo": "2 pontos de poder (LB p. 56) ou 1 das 3 aptidões gratuitas (lista LB p. 59–60)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "Até o início do próximo turno",
  "alcance": null,
  "alvo": null,
  "limite": "Uma bonificação por turno",
  "modificadores": [
    {
      "alvo": "deslocamento",
      "valor": 5,
      "condicao": "opção 1, em metros"
    },
    {
      "alvo": "precisaoAtaque",
      "valor": 1,
      "condicao": "opção 2"
    },
    {
      "alvo": "precisaoDefesa",
      "valor": 1,
      "condicao": "opção 3"
    },
    {
      "alvo": "danoBase",
      "valor": 1,
      "condicao": "opção 4"
    },
    {
      "alvo": "dificuldadeResistenciaTecnicas",
      "valor": 1,
      "condicao": "opção 5"
    }
  ],
  "contextoMesa": true,
  "nota": "Troca de bônus é escolha do jogador a cada turno.",
  "todo": ""
},
{
  "id": "dominioSimples",
  "nome": "Domínio Simples",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 35",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/canhao-ninpou.png",
  "superficie": "controle",
  "categoriaAcao": null,
  "acao": "Escolha 1 vez por cena (custo de ação não consta)",
  "descricao": "Uma vez por cena, escolhe 1 benefício para o poder Ninpou simples (não Hibbon Ninpou, elementos ou similares) até o fim da cena: Dano Adicional (+1 de dano em todo efeito Ninpou, como bônus de elemento); Dureza Adicional (+2 de dureza em toda criação Ninpou); Dificuldade de Resistência Aumentada (+1); ou Alcance Aumentado (efeitos com alcance passam a 15m + 3m por nível de Espírito). Incompatível com Domínio Mecânico.",
  "efeito": "Uma vez por cena, escolhe 1 benefício para o poder Ninpou simples (não Hibbon Ninpou, elementos ou similares) até o fim da cena: Dano Adicional (+1 de dano em todo efeito Ninpou, como bônus de elemento); Dureza Adicional (+2 de dureza em toda criação Ninpou); Dificuldade de Resistência Aumentada (+1); ou Alcance Aumentado (efeitos com alcance passam a 15m + 3m por nível de Espírito). Incompatível com Domínio Mecânico.",
  "resumo": "Uma vez por cena, escolhe 1 benefício para o poder Ninpou simples (não Hibbon Ninpou, elementos ou similares) até o fim da cena: Dano Adicional (+1 de dano em todo efeito Ninpou, como bônus de elemento); Dureza Adicional",
  "preRequisitos": [],
  "preRequisitosTexto": "Ninpou (Arte Ninja) 5",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "Até o fim da cena",
  "alcance": null,
  "alvo": null,
  "limite": "1 vez por cena; incompatível com Domínio Mecânico",
  "modificadores": [
    {
      "alvo": "danoNinpou",
      "valor": 1,
      "condicao": "opção Dano Adicional"
    },
    {
      "alvo": "durezaCriacaoNinpou",
      "valor": 2,
      "condicao": "opção Dureza Adicional"
    },
    {
      "alvo": "dificuldadeResistenciaNinpou",
      "valor": 1,
      "condicao": "opção Dificuldade Aumentada"
    },
    {
      "alvo": "alcanceNinpou",
      "valor": "15m + 3m×Espírito",
      "condicao": "opção Alcance Aumentado"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "dominioMecanico",
  "nome": "Domínio Mecânico",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 35–36",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/dispositivos-kugutsu/capsula-de-pergaminho.png",
  "superficie": "controle",
  "categoriaAcao": null,
  "acao": "Escolha de bônus ao usar mecanismo no Ninpou (ação não consta); armadilha em ação padrão; Ninjutsu no Wana em ação padrão",
  "descricao": "Ao usar mecanismo no poder Ninpou, escolhe 1 bônus para a técnica: Dano Adicional (+2, como bônus de elemento); Dureza Adicional (+2 na criação mecânica); Dificuldade de Resistência Aumentada (+1); ou Alcance Aumentado (técnica de combate à distância ganha +5m + 1m por nível de Mecanismo). Além disso, constrói armadilhas shinobi com ação padrão em vez de 10 minutos, usando projéteis/tarjas iguais ao nível de Mecanismo; em combate posiciona armadilhas até 5m, ativadas por alvos em raio de 5m, sem ativar por quem já estava na área na instalação; demais detalhes com o narrador. Ninjutsu no Wana passa a ação padrão em vez de turno completo. Incompatível com Domínio Simples.",
  "efeito": "Ao usar mecanismo no poder Ninpou, escolhe 1 bônus para a técnica: Dano Adicional (+2, como bônus de elemento); Dureza Adicional (+2 na criação mecânica); Dificuldade de Resistência Aumentada (+1); ou Alcance Aumentado (técnica de combate à distância ganha +5m + 1m por nível de Mecanismo). Além disso, constrói armadilhas shinobi com ação padrão em vez de 10 minutos, usando projéteis/tarjas iguais ao nível de Mecanismo; em combate posiciona armadilhas até 5m, ativadas por alvos em raio de 5m, sem ativar por quem já estava na área na instalação; demais detalhes com o narrador. Ninjutsu no Wana passa a ação padrão em vez de turno completo. Incompatível com Domínio Simples.",
  "resumo": "Ao usar mecanismo no poder Ninpou, escolhe 1 bônus para a técnica: Dano Adicional (+2, como bônus de elemento); Dureza Adicional (+2 na criação mecânica); Dificuldade de Resistência Aumentada (+1); ou Alcance Aumentado (",
  "preRequisitos": [],
  "preRequisitosTexto": "Mecanismo 10; Engenheiro",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": "Armadilha posicionada até 5m, ativação em raio de 5m",
  "alvo": null,
  "limite": "Incompatível com Domínio Simples",
  "modificadores": [
    {
      "alvo": "danoNinpouMecanico",
      "valor": 2,
      "condicao": "opção Dano Adicional"
    },
    {
      "alvo": "durezaCriacaoMecanica",
      "valor": 2,
      "condicao": "opção Dureza Adicional"
    },
    {
      "alvo": "dificuldadeResistenciaMecanica",
      "valor": 1,
      "condicao": "opção Dificuldade Aumentada"
    },
    {
      "alvo": "alcanceTecnicaDistancia",
      "valor": "+(5m + 1m×Mecanismo)",
      "condicao": "opção Alcance Aumentado"
    }
  ],
  "contextoMesa": true,
  "nota": "Detalhes/posição da armadilha em cena são da mesa/narrador.",
  "todo": ""
},
{
  "id": "ilusaoMusical",
  "nome": "Ilusão Musical",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 36–37",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-hijutsus-vol-2/mateki.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Usa música com instrumento para propagar ilusões: alcance vira emanação esférica centrada na personagem, raio 5m + 1m por nível de Arte; todos na área exceto a personagem fazem o teste de resistência da técnica, sem poder poupar pessoas dentro da área. Dificuldade calculada com Arte e −1 (ex.: Magen passa a 8 + nível do poder + 1/2 Arte), sem redução por múltiplos alvos. Exige as duas mãos no instrumento, sem selos, como técnica normal (não com uma mão; concentração se adjacente a inimigo). Surdos não são afetados. Encerrar a ilusão liberta todos; Kai em si mesmo liberta só aquela pessoa. Demais regras se mantêm, inclusive Ilusão Profunda. Nunca com Técnica Acelerada nem meta-aptidões. Aplica-se a Encantar, Fascinar, Miragem, Magen, Flauta Demoníaca e técnicas que digam ser aplicável; não afeta Hipnose Sharingan nem genjutsus de doujutsu.",
  "efeito": "Usa música com instrumento para propagar ilusões: alcance vira emanação esférica centrada na personagem, raio 5m + 1m por nível de Arte; todos na área exceto a personagem fazem o teste de resistência da técnica, sem poder poupar pessoas dentro da área. Dificuldade calculada com Arte e −1 (ex.: Magen passa a 8 + nível do poder + 1/2 Arte), sem redução por múltiplos alvos. Exige as duas mãos no instrumento, sem selos, como técnica normal (não com uma mão; concentração se adjacente a inimigo). Surdos não são afetados. Encerrar a ilusão liberta todos; Kai em si mesmo liberta só aquela pessoa. Demais regras se mantêm, inclusive Ilusão Profunda. Nunca com Técnica Acelerada nem meta-aptidões. Aplica-se a Encantar, Fascinar, Miragem, Magen, Flauta Demoníaca e técnicas que digam ser aplicável; não afeta Hipnose Sharingan nem genjutsus de doujutsu.",
  "resumo": "Usa música com instrumento para propagar ilusões: alcance vira emanação esférica centrada na personagem, raio 5m + 1m por nível de Arte; todos na área exceto a personagem fazem o teste de resistência da técnica, sem pode",
  "preRequisitos": [],
  "preRequisitosTexto": "Ilusão Profunda; Arte 11",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": "Emanação esférica de raio 5m + 1m por nível de Arte",
  "alvo": "Todos na área exceto o usuário",
  "limite": null,
  "modificadores": [
    {
      "alvo": "raioEmancaoIlusao",
      "valor": "5m + 1m×Arte",
      "condicao": ""
    },
    {
      "alvo": "dificuldadeIlusaoMusical",
      "valor": -1,
      "condicao": "parâmetro passa a ser Arte; ex. Magen 8 + nível do poder + 1/2 Arte"
    }
  ],
  "contextoMesa": true,
  "nota": "Área no mapa é da mesa.",
  "todo": ""
},
{
  "id": "hengePerfeito",
  "nome": "Henge Perfeito",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 36; Henge no Jutsu LB p. 124",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/jutsus-basicos/henge-no-jutsu.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "Parcial (em vez de movimento)",
  "descricao": "Henge no Jutsu com ação parcial em vez de movimento e duração contínua em vez de sustentada (base LB: movimento, sustentada, 1 de chakra, pessoal). Dificuldade para perceber (Prontidão ou Procurar) passa a 9 + nível de Disfarce; Perito: Disfarce e/ou Perícia Inata: Disfarce adicionam +1 à Dif (não +2 com ambas). Voz melhorada, cheiro mascarado; Henge só cancela se o usuário receber dano maior que 2× nível de Disfarce.",
  "efeito": "Henge no Jutsu com ação parcial em vez de movimento e duração contínua em vez de sustentada (base LB: movimento, sustentada, 1 de chakra, pessoal). Dificuldade para perceber (Prontidão ou Procurar) passa a 9 + nível de Disfarce; Perito: Disfarce e/ou Perícia Inata: Disfarce adicionam +1 à Dif (não +2 com ambas). Voz melhorada, cheiro mascarado; Henge só cancela se o usuário receber dano maior que 2× nível de Disfarce.",
  "resumo": "Henge no Jutsu com ação parcial em vez de movimento e duração contínua em vez de sustentada (base LB: movimento, sustentada, 1 de chakra, pessoal).",
  "preRequisitos": [],
  "preRequisitosTexto": "Disfarce 4",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "1 (Henge no Jutsu, LB p. 124)",
  "duracao": "Contínua (em vez de sustentada)",
  "alcance": "Pessoal",
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadePerceberHenge",
      "valor": "9 + Disfarce (+1 com Perito/Perícia Inata: Disfarce, sem acumular)",
      "condicao": "Prontidão ou Procurar"
    }
  ],
  "contextoMesa": true,
  "nota": "Disfarce/identidade assumida é da mesa.",
  "todo": ""
},
{
  "id": "kaiPerfeito",
  "nome": "Kai Perfeito",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 37; Kai LB p. 124",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/jutsus-basicos/kai.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "Parcial (em vez de padrão); inclusive fora do turno",
  "descricao": "Kai como ação parcial em vez de padrão (base LB: padrão, toque, instantânea, custo = custo do genjutsu cancelado; em si mesmo sem teste/custo após notar o genjutsu). Bônus de +2 no teste de Espírito para cancelar técnicas com Kai. Pode usar Kai nas suas técnicas em qualquer momento do combate, inclusive fora do turno.",
  "efeito": "Kai como ação parcial em vez de padrão (base LB: padrão, toque, instantânea, custo = custo do genjutsu cancelado; em si mesmo sem teste/custo após notar o genjutsu). Bônus de +2 no teste de Espírito para cancelar técnicas com Kai. Pode usar Kai nas suas técnicas em qualquer momento do combate, inclusive fora do turno.",
  "resumo": "Kai como ação parcial em vez de padrão (base LB: padrão, toque, instantânea, custo = custo do genjutsu cancelado; em si mesmo sem teste/custo após notar o genjutsu).",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 4",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "Igual ao custo do genjutsu cancelado (LB p. 124); em si mesmo sem custo nas condições do Kai",
  "duracao": "Instantânea",
  "alcance": "Toque (LB p. 124)",
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "testeEspiritoKai",
      "valor": 2,
      "condicao": "cancelar técnicas com Kai"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "kawarimiExplosivo",
  "nome": "Kawarimi Explosivo",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 37–38; Kawarimi LB p. 124–125",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/ferramentas-utilitarias/tarja-explosiva.png",
  "superficie": "reacao",
  "categoriaAcao": "parcial",
  "acao": "Parcial após Kawarimi/Réplica Enganadora defensivo",
  "descricao": "Após uso defensivo de Kawarimi no Jutsu ou Réplica Enganadora, com ação parcial deixa uma única Tarja Explosiva no objeto/clone substituído, que detona após a movimentação da técnica defensiva. Quem estiver na área da explosão faz Agilidade ou Prontidão como reação para evitar, Dif 9 + Prestidigitação do usuário. É necessário fornecer a tarja. Pode usar a tarja de Bakudan (Fuuinjutsu) ou Mina Explosiva (Kibaku Nendo): Dif pode virar 9 + 2× nível do poder, mas área e dano são cortados pela metade.",
  "efeito": "Após uso defensivo de Kawarimi no Jutsu ou Réplica Enganadora, com ação parcial deixa uma única Tarja Explosiva no objeto/clone substituído, que detona após a movimentação da técnica defensiva. Quem estiver na área da explosão faz Agilidade ou Prontidão como reação para evitar, Dif 9 + Prestidigitação do usuário. É necessário fornecer a tarja. Pode usar a tarja de Bakudan (Fuuinjutsu) ou Mina Explosiva (Kibaku Nendo): Dif pode virar 9 + 2× nível do poder, mas área e dano são cortados pela metade.",
  "resumo": "Após uso defensivo de Kawarimi no Jutsu ou Réplica Enganadora, com ação parcial deixa uma única Tarja Explosiva no objeto/clone substituído, que detona após a movimentação da técnica defensiva.",
  "preRequisitos": [],
  "preRequisitosTexto": "Réplica Enganadora",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": "Criaturas na área da explosão",
  "limite": "Uma única tarja por uso; exige fornecer a Tarja Explosiva",
  "modificadores": [
    {
      "alvo": "dificuldadeEvitarExplosao",
      "valor": "9 + Prestidigitação (ou 9 + 2× nível do poder com Bakudan/Mina, área e dano pela metade)",
      "condicao": "Agilidade ou Prontidão como reação"
    }
  ],
  "contextoMesa": true,
  "nota": "Dano/área da tarja são os do item/técnica fornecida. Posição do substituto/explosão é da mesa.",
  "todo": ""
},
{
  "id": "kawarimiPerfeito",
  "nome": "Kawarimi Perfeito",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 38; Kawarimi LB p. 124–125",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/jutsus-basicos/kawarimi-no-jutsu.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "Ação defensiva do Kawarimi (LB p. 124–125)",
  "descricao": "Permite usar Kawarimi no Jutsu contra técnicas em área (base LB: 1 vez por cena como ação defensiva, 1 de chakra, evita completamente o ataque sem testes, deslocamento máximo sem ataque oportuno; normalmente vedado contra área, desprevenido, fintado ou com restrição de movimento).",
  "efeito": "Permite usar Kawarimi no Jutsu contra técnicas em área (base LB: 1 vez por cena como ação defensiva, 1 de chakra, evita completamente o ataque sem testes, deslocamento máximo sem ataque oportuno; normalmente vedado contra área, desprevenido, fintado ou com restrição de movimento).",
  "resumo": "Permite usar Kawarimi no Jutsu contra técnicas em área (base LB: 1 vez por cena como ação defensiva, 1 de chakra, evita completamente o ataque sem testes, deslocamento máximo sem ataque oportuno; normalmente vedado contr",
  "preRequisitos": [],
  "preRequisitosTexto": "Agilidade 11 ou Prestidigitação 11",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "1 (Kawarimi, LB p. 124)",
  "duracao": "Instantânea",
  "alcance": "Pessoal",
  "alvo": null,
  "limite": "Limite do Kawarimi (1 vez por cena, LB p. 125)",
  "modificadores": [],
  "contextoMesa": true,
  "nota": "Posição após a substituição é da mesa.",
  "todo": ""
},
{
  "id": "mestreDaCriacao",
  "nome": "Mestre da Criação",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 38",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/criar-arma-ninpou.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Criações livres dos poderes Ninpou passam a possuir os parâmetros comuns do elemento usado, sem serem divididos pela metade.",
  "efeito": "Criações livres dos poderes Ninpou passam a possuir os parâmetros comuns do elemento usado, sem serem divididos pela metade.",
  "resumo": "Criações livres dos poderes Ninpou passam a possuir os parâmetros comuns do elemento usado, sem serem divididos pela metade.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência ou Espírito 7",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "parametrosCriacaoLivre",
      "valor": "parâmetros comuns do elemento (sem metade)",
      "condicao": "criação livre Ninpou"
    }
  ],
  "contextoMesa": true,
  "nota": "Forma criada é da mesa.",
  "todo": ""
},
{
  "id": "tecnicaControleChakra",
  "nome": "Técnica de Controle de Chakra",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 38–39; meta-aptidões LB p. 72",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/mestre-dos-selos.png",
  "superficie": "controle",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento (meta-aptidão)",
  "descricao": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Ao usar técnica, pode reduzir o custo de chakra em 3 (mínimo 1); em contrapartida a técnica perde 1 de dano base, 1 de dureza e 1 de dificuldade nos testes de resistência. Técnicas sem nenhum dos três parâmetros (dano, dureza ou teste de resistência) não podem receber o benefício.",
  "efeito": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Ao usar técnica, pode reduzir o custo de chakra em 3 (mínimo 1); em contrapartida a técnica perde 1 de dano base, 1 de dureza e 1 de dificuldade nos testes de resistência. Técnicas sem nenhum dos três parâmetros (dano, dureza ou teste de resistência) não podem receber o benefício.",
  "resumo": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 5, Espírito 5",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "Custo da técnica −3 (mínimo 1)",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "custoChakraTecnica",
      "valor": -3,
      "condicao": "mínimo 1"
    },
    {
      "alvo": "danoBaseTecnica",
      "valor": -1,
      "condicao": ""
    },
    {
      "alvo": "durezaTecnica",
      "valor": -1,
      "condicao": ""
    },
    {
      "alvo": "dificuldadeResistenciaTecnica",
      "valor": -1,
      "condicao": ""
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "tecnicaImpacto",
  "nome": "Técnica de Impacto",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 39; meta-aptidões LB p. 72",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/golpe-atemi.png",
  "superficie": "controle",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento (meta-aptidão)",
  "descricao": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Somente técnicas de duração instantânea e com custo de chakra recebem o benefício: alvos acertados fazem teste de Vigor Dif comum do poder −2 ou ficam Caídos.",
  "efeito": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p. 72). Somente técnicas de duração instantânea e com custo de chakra recebem o benefício: alvos acertados fazem teste de Vigor Dif comum do poder −2 ou ficam Caídos.",
  "resumo": "Meta-aptidão: usar custa ação de movimento; a técnica precisa custar ao menos 1 de chakra; não afeta técnicas/efeitos que modificam dano de ataque corporal (ex.: Kyoudo Kyouka, Juuken, Energizar) (LB p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 5",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": "Alvos acertados pela técnica instantânea",
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadeVigorImpacto",
      "valor": "Dif comum do poder −2",
      "condicao": "falha = Caído"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "tecnicaCuraArriscada",
  "nome": "Técnica de Cura Arriscada",
  "categoria": "Técnicas",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 39",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/cura-tecnica-base-iryou-ninjutsu.png",
  "superficie": "acao",
  "categoriaAcao": null,
  "acao": "Ação da técnica Shousen no Jutsu (não consta neste trecho)",
  "descricao": "Ao usar Shousen no Jutsu (Técnica da Mão Mística) do Iryou Ninjutsu — e apenas essa técnica — pode optar por cirurgia arriscada jogando 2 dados: 2 ou 3, alvo recebe dano igual à taxa de cura padrão do Iryou Ninjutsu; 4 a 8, curado por 1/2 da taxa; 9 a 11, curado por 2× a taxa; 12 a 14, curado por 3×; 15 e 16, curado por 4×. Nunca pode ser usada com Técnica Acelerada. A progressão dos dados é igual à dos graus de dano.",
  "efeito": "Ao usar Shousen no Jutsu (Técnica da Mão Mística) do Iryou Ninjutsu — e apenas essa técnica — pode optar por cirurgia arriscada jogando 2 dados: 2 ou 3, alvo recebe dano igual à taxa de cura padrão do Iryou Ninjutsu; 4 a 8, curado por 1/2 da taxa; 9 a 11, curado por 2× a taxa; 12 a 14, curado por 3×; 15 e 16, curado por 4×. Nunca pode ser usada com Técnica Acelerada. A progressão dos dados é igual à dos graus de dano.",
  "resumo": "Ao usar Shousen no Jutsu (Técnica da Mão Mística) do Iryou Ninjutsu — e apenas essa técnica — pode optar por cirurgia arriscada jogando 2 dados: 2 ou 3, alvo recebe dano igual à taxa de cura padrão do Iryou Ninjutsu; 4 a",
  "preRequisitos": [],
  "preRequisitosTexto": "Iryou Ninjutsu 7",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": "Alvo do Shousen no Jutsu",
  "limite": "Somente Shousen no Jutsu; nunca com Técnica Acelerada",
  "modificadores": [],
  "contextoMesa": true,
  "nota": "Cirurgia/cena é da mesa.",
  "todo": ""
},
{
  "id": "burroDeCarga",
  "nome": "Burro de Carga",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 40",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/dispositivos-kugutsu/armazem.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Limite de compartimentos levados sem penalidade passa a 4; com Força 8 passa a 5; com Força 12 passa a 6.",
  "efeito": "Limite de compartimentos levados sem penalidade passa a 4; com Força 8 passa a 5; com Força 12 passa a 6.",
  "resumo": "Limite de compartimentos levados sem penalidade passa a 4; com Força 8 passa a 5; com Força 12 passa a 6.",
  "preRequisitos": [],
  "preRequisitosTexto": "Força 4",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "compartimentosSemPenalidade",
      "valor": 4,
      "condicao": "Força 4+"
    },
    {
      "alvo": "compartimentosSemPenalidade",
      "valor": 5,
      "condicao": "Força 8+"
    },
    {
      "alvo": "compartimentosSemPenalidade",
      "valor": 6,
      "condicao": "Força 12+"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "envenenarArma",
  "nome": "Envenenar Arma",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 40",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/venenoso-fuuton.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão para preparar armas com veneno",
  "descricao": "Preparar armas com veneno passa a ser ação padrão (6 segundos fora de combate). Cada dose de veneno envenena até 3 armas ou até 30 projéteis (três vezes mais eficiente).",
  "efeito": "Preparar armas com veneno passa a ser ação padrão (6 segundos fora de combate). Cada dose de veneno envenena até 3 armas ou até 30 projéteis (três vezes mais eficiente).",
  "resumo": "Preparar armas com veneno passa a ser ação padrão (6 segundos fora de combate).",
  "preRequisitos": [],
  "preRequisitosTexto": "Venefício 9; Saque Rápido",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": "1 dose: até 3 armas ou até 30 projéteis",
  "modificadores": [
    {
      "alvo": "armasPorDoseVeneno",
      "valor": 3,
      "condicao": "ou 30 projéteis por dose"
    }
  ],
  "contextoMesa": true,
  "nota": "Veneno específico é item/mesa.",
  "todo": ""
},
{
  "id": "furtividadeAgil",
  "nome": "Furtividade Ágil",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 40",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/mobilidade.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Anula as penalidades no teste de Furtividade ao se deslocar normalmente e reduz a penalidade por se deslocar com corrida ou investida para −1.",
  "efeito": "Anula as penalidades no teste de Furtividade ao se deslocar normalmente e reduz a penalidade por se deslocar com corrida ou investida para −1.",
  "resumo": "Anula as penalidades no teste de Furtividade ao se deslocar normalmente e reduz a penalidade por se deslocar com corrida ou investida para −1.",
  "preRequisitos": [],
  "preRequisitosTexto": "Furtividade 9",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "penalidadeFurtividadeDeslocamentoNormal",
      "valor": 0,
      "condicao": "anulada"
    },
    {
      "alvo": "penalidadeFurtividadeCorridaInvestida",
      "valor": -1,
      "condicao": ""
    }
  ],
  "contextoMesa": true,
  "nota": "Posição/deslocamento no mapa é da mesa.",
  "todo": ""
},
{
  "id": "metabolismoRapido",
  "nome": "Metabolismo Rápido",
  "categoria": "Gerais",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 41",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/corpo-esguio.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": null,
  "descricao": "Recupera o dobro de Vitalidade e chakra após um descanso completo.",
  "efeito": "Recupera o dobro de Vitalidade e chakra após um descanso completo.",
  "resumo": "Recupera o dobro de Vitalidade e chakra após um descanso completo.",
  "preRequisitos": [],
  "preRequisitosTexto": "Vigor 1; Espírito 1",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": null,
  "alcance": null,
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "recuperacaoDescansoCompleto",
      "valor": "×2 Vitalidade e chakra",
      "condicao": ""
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "encantar",
  "nome": "Encantar",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 41–43",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/amedrontar-magen.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão (Encanto Profundo: completa)",
  "descricao": "Ninjutsu Rank D/B Genjutsu. Com ilusão, muda a atitude do alvo em relação ao usuário ou cria presença de admiração/hostilidade. Alvo testa Inteligência Dif 6 + Inteligência do usuário ou sua atitude se move 1 estágio (Hostil, Inamistoso, Indiferente, Amistoso, Prestativo — LB p. 54). Com Magen, a Dif pode ser 9 + nível do poder + 1/2 Inteligência (já inclui Ilusão Profunda) e o custo é o nível do poder. Duração contínua até o fim da cena; outras ações podem mudar a atitude de volta. Kai liberta o alvo; ao fim da cena ele testa Inteligência (mesma Dif) para perceber o encanto. Usar em combate reduz a Dif em −6. Falha crítica ou por 8+ permite mudar 2 estágios (opcional). Multidão/grupo sem personagens relevantes conta como alvo único. Nível 2 (Inteligência 12 e Ilusão Profunda, comprar de novo): falha comum muda até 2 estágios; falha crítica ou por 6+ permite escolher a nova atitude. Encanto Profundo (opcional): duração indefinida e alvo nunca percebe se o usuário não quiser; exige ação completa, −4 na Dif, muda 2 estágios numa falha ou escolhe a atitude com falha crítica/por 6 como Encantar Nível 2; custo fixo 15 de chakra; só é removido por Kai de personagem com Espírito igual ou maior que a Arte do usuário. Todas as versões recebem Ilusão Profunda.",
  "efeito": "Ninjutsu Rank D/B Genjutsu. Com ilusão, muda a atitude do alvo em relação ao usuário ou cria presença de admiração/hostilidade. Alvo testa Inteligência Dif 6 + Inteligência do usuário ou sua atitude se move 1 estágio (Hostil, Inamistoso, Indiferente, Amistoso, Prestativo — LB p. 54). Com Magen, a Dif pode ser 9 + nível do poder + 1/2 Inteligência (já inclui Ilusão Profunda) e o custo é o nível do poder. Duração contínua até o fim da cena; outras ações podem mudar a atitude de volta. Kai liberta o alvo; ao fim da cena ele testa Inteligência (mesma Dif) para perceber o encanto. Usar em combate reduz a Dif em −6. Falha crítica ou por 8+ permite mudar 2 estágios (opcional). Multidão/grupo sem personagens relevantes conta como alvo único. Nível 2 (Inteligência 12 e Ilusão Profunda, comprar de novo): falha comum muda até 2 estágios; falha crítica ou por 6+ permite escolher a nova atitude. Encanto Profundo (opcional): duração indefinida e alvo nunca percebe se o usuário não quiser; exige ação completa, −4 na Dif, muda 2 estágios numa falha ou escolhe a atitude com falha crítica/por 6 como Encantar Nível 2; custo fixo 15 de chakra; só é removido por Kai de personagem com Espírito igual ou maior que a Arte do usuário. Todas as versões recebem Ilusão Profunda.",
  "resumo": "Ninjutsu Rank D/B Genjutsu.",
  "preRequisitos": [],
  "preRequisitosTexto": "Inteligência 5; Nível 2: Inteligência 12 e Ilusão Profunda (comprar novamente)",
  "custo": "2 pontos de poder por compra pela regra geral (LB p. 56), inclusive Nível 2; opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 2,
  "custoChakra": null,
  "custoChakraTexto": "3 ou nível do poder (se usado com Magen); Encanto Profundo: 15 fixo",
  "duracao": "Contínua até o fim da cena (Encanto Profundo: indefinida)",
  "alcance": "Pessoal / alvo até 5m + 1m por nível de Inteligência",
  "alvo": "Um alvo (multidão sem relevantes = alvo único)",
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadeInteligenciaEncantar",
      "valor": "6 + Inteligência (Magen: 9 + nível do poder + 1/2 Inteligência)",
      "condicao": "−6 em combate; Encanto Profundo −4 adicional"
    }
  ],
  "contextoMesa": true,
  "nota": "Atitude/interpretação é da mesa; rolagem oculta e limites sociais são decisão do narrador (GAS recomenda não usar entre PJs).",
  "todo": "",
  "nivel2": {
    "preRequisitos": []
  }
},
{
  "id": "oirokeNoJutsu",
  "nome": "Oiroke no Jutsu",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 43",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/desequilibrar-magen.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão; sustentar mantém o usuário desprevenido",
  "descricao": "Ninjutsu Rank E. Transforma-se em homem ou mulher atraente, nu(a) com fumaça cobrindo partes eróticas, mantendo traços do sexo oposto. Escolhe gênero e um alvo; se o alvo sentir atração pelo gênero escolhido, testa Inteligência Dif 7 + 1/2 Nível de Campanha do alvo + 1/2 Disfarce do usuário ou fica Fascinado e Fintado até a resolução do próximo ataque que sofrer, sucesso no teste de resistência ou a técnica ser desfeita. A partir do 2º turno, antes de agir, novo teste como ação livre com −1 de dificuldade acumulativo. Enquanto sustenta, usuário fica desprevenido; ao ser alvo de ataque/ação ofensiva pode parar imediatamente e se defender normalmente sem desprevenido, liberando o alvo das condições.",
  "efeito": "Ninjutsu Rank E. Transforma-se em homem ou mulher atraente, nu(a) com fumaça cobrindo partes eróticas, mantendo traços do sexo oposto. Escolhe gênero e um alvo; se o alvo sentir atração pelo gênero escolhido, testa Inteligência Dif 7 + 1/2 Nível de Campanha do alvo + 1/2 Disfarce do usuário ou fica Fascinado e Fintado até a resolução do próximo ataque que sofrer, sucesso no teste de resistência ou a técnica ser desfeita. A partir do 2º turno, antes de agir, novo teste como ação livre com −1 de dificuldade acumulativo. Enquanto sustenta, usuário fica desprevenido; ao ser alvo de ataque/ação ofensiva pode parar imediatamente e se defender normalmente sem desprevenido, liberando o alvo das condições.",
  "resumo": "Ninjutsu Rank E.",
  "preRequisitos": [],
  "preRequisitosTexto": "Disfarce 4",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": 3,
  "custoChakraTexto": "3",
  "duracao": "Contínua/sustentada (texto traz ambas; ver nota)",
  "alcance": "Pessoal / 10m",
  "alvo": "Um alvo que sinta atração pelo gênero escolhido",
  "limite": null,
  "modificadores": [
    {
      "alvo": "dificuldadeInteligenciaOiroke",
      "valor": "7 + 1/2 NC do alvo + 1/2 Disfarce",
      "condicao": "−1 acumulativo por repetição a partir do 2º turno"
    }
  ],
  "contextoMesa": true,
  "nota": "Cabeçalho lista Duração Contínua (ver texto) e Sustentada; comportamento descrito é de sustentação com usuário desprevenido. Interpretação/atração é da mesa.",
  "todo": "Confirmar com a mesa se prevalece contínua ou sustentada — o cabeçalho do GAS p. 43 traz as duas."
},
{
  "id": "haremuNoJutsu",
  "nome": "Haremu no Jutsu",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 43–44",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/falsa-velocidade-magen.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão; sustentação sempre do usuário que iniciou",
  "descricao": "Ninjutsu Rank D, evolução do Oiroke com clones e Henge. Exige pagar os custos de criar pelo menos 4 clones além do custo padrão; usuário escolhe participar ou não, mas 4 indivíduos iniciam e quem sustenta é sempre o usuário que iniciou, mesmo sem participar. Alvo pego fica Fascinado e Desprevenido até a resolução do próximo ataque que sofrer, sucesso no teste de resistência ou a técnica ser desfeita. Escolhe transformar em homens, mulheres ou misto; Dif = 9 + 1/2 NC do alvo + 1/2 Disfarce. Pode atingir mais de um alvo com mesmo custo/ação: Dif diminui 1 + 1 por alvo (−3 p/ dois, −4 p/ três...), variando pelo NC de cada alvo. Clones podem ser atacados para desfazer; técnica ativa enquanto houver ao menos 2 usuários executando (clones e/ou o ninja). Clones só formam o harém e se desfazem com a técnica.",
  "efeito": "Ninjutsu Rank D, evolução do Oiroke com clones e Henge. Exige pagar os custos de criar pelo menos 4 clones além do custo padrão; usuário escolhe participar ou não, mas 4 indivíduos iniciam e quem sustenta é sempre o usuário que iniciou, mesmo sem participar. Alvo pego fica Fascinado e Desprevenido até a resolução do próximo ataque que sofrer, sucesso no teste de resistência ou a técnica ser desfeita. Escolhe transformar em homens, mulheres ou misto; Dif = 9 + 1/2 NC do alvo + 1/2 Disfarce. Pode atingir mais de um alvo com mesmo custo/ação: Dif diminui 1 + 1 por alvo (−3 p/ dois, −4 p/ três...), variando pelo NC de cada alvo. Clones podem ser atacados para desfazer; técnica ativa enquanto houver ao menos 2 usuários executando (clones e/ou o ninja). Clones só formam o harém e se desfazem com a técnica.",
  "resumo": "Ninjutsu Rank D, evolução do Oiroke com clones e Henge.",
  "preRequisitos": [],
  "preRequisitosTexto": "Disfarce 10; Clone Nível 2; Oiroke no Jutsu",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "3 + custo dos clones (mínimo 4 clones)",
  "duracao": "Contínua/sustentada (texto traz ambas; ver nota)",
  "alcance": "Pessoal / 10m",
  "alvo": "Um ou mais alvos (Dif −(1+nº de alvos))",
  "limite": "Mínimo 4 clones/indivíduos para iniciar; ativa com ao menos 2 executando",
  "modificadores": [
    {
      "alvo": "dificuldadeInteligenciaHaremu",
      "valor": "9 + 1/2 NC do alvo + 1/2 Disfarce",
      "condicao": "−(1+nº de alvos) com múltiplos alvos"
    }
  ],
  "contextoMesa": true,
  "nota": "Cabeçalho lista Duração Contínua (ver texto) e Sustentada, como no Oiroke. Tokens dos clones e interpretação são da mesa.",
  "todo": "Confirmar com a mesa se prevalece contínua ou sustentada — o cabeçalho do GAS p. 43 traz as duas."
},
{
  "id": "raigouSenjusatsu",
  "nome": "Raigou Senjusatsu",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 44–45",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/armas/ataque-desarmado.png",
  "superficie": "acao",
  "categoriaAcao": "completa",
  "acao": "Movimento para entrar na postura + padrão (concentração) para ativar",
  "descricao": "Ninjutsu Rank B (Raigou – Mil Braços Assassinos). Entra na postura característica com ação de movimento; ativa por concentração (ação padrão) pagando 1/2 Espírito de chakra. Postura quebra se mover, for movido ou perder concentração. Ao concentrar, avatar de Amida Buddha surge e pode dar socos em número igual à Concentração, cada um com 1 de dano base; vários socos no mesmo alvo somam o dano base num único ataque. Ataques com CC ou CD à escolha, sem penalidade de combate próximo, e não podem ser bloqueados. Alcance = Espírito + 1/2 Concentração em metros. Alvo testa Vigor Dif 7 + Concentração para não ser movido 1m por soco (direção à escolha do usuário); movido para cima (máx. 10m) ou para queda tem Acrobacia para Amortecer Queda (LB p. 275). Perito: Concentração ou Perícia Inata: Concentração dá +1 soco e Dif 8 + Concentração (sem acumular as duas). Não pode usar aptidões de técnica com Raigou Senjusatsu.",
  "efeito": "Ninjutsu Rank B (Raigou – Mil Braços Assassinos). Entra na postura característica com ação de movimento; ativa por concentração (ação padrão) pagando 1/2 Espírito de chakra. Postura quebra se mover, for movido ou perder concentração. Ao concentrar, avatar de Amida Buddha surge e pode dar socos em número igual à Concentração, cada um com 1 de dano base; vários socos no mesmo alvo somam o dano base num único ataque. Ataques com CC ou CD à escolha, sem penalidade de combate próximo, e não podem ser bloqueados. Alcance = Espírito + 1/2 Concentração em metros. Alvo testa Vigor Dif 7 + Concentração para não ser movido 1m por soco (direção à escolha do usuário); movido para cima (máx. 10m) ou para queda tem Acrobacia para Amortecer Queda (LB p. 275). Perito: Concentração ou Perícia Inata: Concentração dá +1 soco e Dif 8 + Concentração (sem acumular as duas). Não pode usar aptidões de técnica com Raigou Senjusatsu.",
  "resumo": "Ninjutsu Rank B (Raigou – Mil Braços Assassinos).",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 13; Concentração 10",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "1/2 do Espírito por ativação/concentração",
  "duracao": "Concentração",
  "alcance": "Espírito + 1/2 Concentração (metros)",
  "alvo": "Alvos dos socos no alcance",
  "limite": null,
  "modificadores": [
    {
      "alvo": "socosRaigou",
      "valor": "= Concentração (+1 com Perito/Perícia Inata: Concentração)",
      "condicao": "1 de dano base por soco"
    },
    {
      "alvo": "dificuldadeVigorRaigou",
      "valor": "7 + Concentração (8 + Concentração com Perito/Perícia Inata)",
      "condicao": "falha: movido 1m por soco"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "raitonKageBunshin",
  "nome": "Raiton: Kage Bunshin",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 45–46",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/arma-eletrica-raiton.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Padrão",
  "descricao": "Ninjutsu Rank B/Raiton. Clones das sombras com afinidade Raiton, funcionando como Kage Bunshins comuns, com diferenças: ao ser desfeito (inclusive eliminado por ataque), usuário pode escolher que se desfaça em raios eletrocutando todos em alcance corpo-a-corpo com o clone, dano igual ao nível de Raiton usado, sem grau de dano; ninguém é eletrocutado mais de uma vez na mesma ação. É possível evitar com Agilidade Dif comum do poder Raiton do usuário; atacante corpo-a-corpo também evita atacando e se movendo para longe (Ataque em Movimento) ou arremessando o clone (Arremessar + Derrubar Agressivo). Com Clone Verdadeiro, o clone só tem acesso a jutsus básicos e ao poder Raiton do usuário.",
  "efeito": "Ninjutsu Rank B/Raiton. Clones das sombras com afinidade Raiton, funcionando como Kage Bunshins comuns, com diferenças: ao ser desfeito (inclusive eliminado por ataque), usuário pode escolher que se desfaça em raios eletrocutando todos em alcance corpo-a-corpo com o clone, dano igual ao nível de Raiton usado, sem grau de dano; ninguém é eletrocutado mais de uma vez na mesma ação. É possível evitar com Agilidade Dif comum do poder Raiton do usuário; atacante corpo-a-corpo também evita atacando e se movendo para longe (Ataque em Movimento) ou arremessando o clone (Arremessar + Derrubar Agressivo). Com Clone Verdadeiro, o clone só tem acesso a jutsus básicos e ao poder Raiton do usuário.",
  "resumo": "Ninjutsu Rank B/Raiton.",
  "preRequisitos": [],
  "preRequisitosTexto": "Clone; Kage Bunshin (Clone das Sombras); Raiton 1",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "Nível do poder + 1 por clone",
  "duracao": "Contínua (ver texto)",
  "alcance": "Pessoal",
  "alvo": null,
  "limite": null,
  "modificadores": [
    {
      "alvo": "danoEletrocucaoClone",
      "valor": "= nível de Raiton usado, sem grau de dano",
      "condicao": "ao desfazer, em quem estiver corpo-a-corpo com o clone; 1 vez por ação por pessoa"
    }
  ],
  "contextoMesa": true,
  "nota": "Ator/token do clone é da mesa.",
  "todo": ""
},
{
  "id": "shurikenKageBunshin",
  "nome": "Shuriken Kage Bunshin",
  "categoria": "Shinobi",
  "restrita": false,
  "origem": {
    "tipo": "aptidao-comum",
    "id": "comum",
    "nome": "Aptidões não restritas"
  },
  "fonte": "GAS p. 46",
  "livro": "GAS",
  "pack": "aptidoes-combate",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/armas/shuriken.png",
  "superficie": "acao",
  "categoriaAcao": "parcial",
  "acao": "Parcial, após Lançar Projétil",
  "descricao": "Ninjutsu Rank C. Após a ação Lançar Projétil, selos multiplicam os projéteis: gasta 1 de chakra para +1 de dano bônus no projétil arremessado; com Destreza nível 8 pode gastar 3 de chakra para +2 de dano bônus. Incompatível com fios: não pode usar Puxar Projétil da arma Kousen nesta técnica.",
  "efeito": "Ninjutsu Rank C. Após a ação Lançar Projétil, selos multiplicam os projéteis: gasta 1 de chakra para +1 de dano bônus no projétil arremessado; com Destreza nível 8 pode gastar 3 de chakra para +2 de dano bônus. Incompatível com fios: não pode usar Puxar Projétil da arma Kousen nesta técnica.",
  "resumo": "Ninjutsu Rank C.",
  "preRequisitos": [],
  "preRequisitosTexto": "Clone; Prestidigitação 6",
  "custo": "2 pontos de poder pela regra geral (LB p. 56); opção gratuita não consta no GAS",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "1 ou 3 (ver texto)",
  "duracao": "Instantânea",
  "alcance": null,
  "alvo": "Projéteis de uma ação Lançar Projétil",
  "limite": null,
  "modificadores": [
    {
      "alvo": "danoBonusProjetil",
      "valor": 1,
      "condicao": "custo 1 de chakra"
    },
    {
      "alvo": "danoBonusProjetil",
      "valor": 2,
      "condicao": "custo 3 de chakra, requer Destreza 8"
    }
  ],
  "contextoMesa": false,
  "nota": "",
  "todo": ""
},
{
  "id": "aprendizagemRapida",
  "nome": "Aprendizagem Rápida",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "hijutsu",
    "id": "tensai",
    "nome": "Tensai"
  },
  "fonte": "LB p. 243 (Tensai: LB p. 241–244; lista de aptidões restritas do Tensai na p. 241)",
  "livro": "LB",
  "pack": "hijutsus-livro-basico",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-livro-basico/tensai.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "não consta (benefício de compra; sem ação de uso declarada)",
  "descricao": "Você tem facilidade em dominar diversas áreas de atuação. Pré-requisito: Versatilidade 5. Benefício: Você pode comprar o poder Versatilidade uma segunda vez, escolhendo dois novos poderes versáteis diferentes. Os benefícios gerais recebidos na Versatilidade (como da aptidão Maestria) são mantidos para os novos poderes versáteis. Você pode comprar esta aptidão mais de uma vez.",
  "efeito": "Você tem facilidade em dominar diversas áreas de atuação. Pré-requisito: Versatilidade 5. Benefício: Você pode comprar o poder Versatilidade uma segunda vez, escolhendo dois novos poderes versáteis diferentes. Os benefícios gerais recebidos na Versatilidade (como da aptidão Maestria) são mantidos para os novos poderes versáteis. Você pode comprar esta aptidão mais de uma vez.",
  "resumo": "Você tem facilidade em dominar diversas áreas de atuação.",
  "preRequisitos": [],
  "preRequisitosTexto": "Versatilidade 5; Aptidão restrita do hijutsu Tensai (LB p. 241, 243)",
  "custo": "2 pontos de poder (LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "não consta",
  "alcance": "não consta",
  "alvo": "não consta (o próprio personagem, na compra do poder)",
  "limite": "Pode ser comprada mais de uma vez; cada compra libera comprar Versatilidade mais uma vez com dois novos poderes versáteis diferentes. Teto de compras: não consta.",
  "modificadores": [
    {
      "empilhamento": "benefícios gerais da Versatilidade (ex.: Maestria) valem também para os novos poderes versáteis",
      "fonte": "LB p. 243",
      "predicado": {
        "escolha": "dois novos poderes versáteis diferentes"
      },
      "seletor": "compraAdicionalVersatilidade",
      "tipo": "concessao",
      "unidade": "compra adicional do poder Versatilidade por compra desta aptidão",
      "valor": 1
    }
  ],
  "contextoMesa": true,
  "nota": "A escolha dos dois novos poderes versáteis de cada compra é do jogador; o sistema guarda a escolha, não decide por ele. Quais poderes podem ser versáteis segue a lista do poder Versatilidade (LB p. 242).",
  "todo": "Teto de compras da aptidão (e, por consequência, de instâncias de Versatilidade): não consta. Se os dois novos poderes versáteis precisam ser diferentes também dos já escolhidos em compras anteriores, ou apenas diferentes entre si: o texto diz 'dois novos poderes versáteis diferentes' sem fechar o alcance da comparação — não consta. Representação na ficha de mais de uma instância do poder Versatilidade (identidade por instância, sem duplicar o item da aptidão): decisão de implementação do fechamento, sem regra nova."
},
{
  "id": "senjutsuNivel1",
  "nome": "Senjutsu — Nível 1",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "hijutsu",
    "id": "senjutsu",
    "nome": "Senjutsu"
  },
  "fonte": "GAS p. 16–18 (revisão * do Senjutsu do LB p. 239–241; vale o texto do Guia, GAS p. 7)",
  "livro": "GAS",
  "pack": "hijutsus-guia-avancado",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-livro-basico/senjutsu.png",
  "superficie": "controle",
  "categoriaAcao": "concentracao",
  "acao": "Concentração / Passiva (ver texto): ação padrão para iniciar a concentração; Modo Eremita ativa no início do próximo turno se a concentração não for perdida; bônus de Senjutsu são ação livre gastando 1 ponto de Chakra Senjutsu cada",
  "descricao": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 1. Aptidão Restrita. Senjutsu / Hijutsu. Pré-requisito: Vigor e Espírito 10; (Kuchiyose Restrito 7) ou (Mokuton 7 e Regeneração) (ver texto). Ação: Concentração / Passiva (ver texto). Alcance: Pessoal. Duração: Contínua. Custo de Chakra: Nenhum. Senjutsus são técnicas que permitem absorver e utilizar a energia da natureza misturando-a com o chakra do ninja. Quando o usuário consegue absorver apropriadamente a energia da natureza e armazená-la em seu corpo, ele entra num estado chamado Sennin Modo (Modo Eremita ou Modo Sábio), que lhe proporciona um grande aumento de poder. Pré-requisitos: o Senjutsu é de difícil acesso e poucos são os que conseguem aprendê-lo e dominá-lo. Mesmo aqueles que podem ser ensinados às vezes não são aptos fisicamente a suportar a energia da natureza. Para comprar este poder [sic: aptidão], você deve ter Vigor e Espírito 10 e cumprir um dos seguintes pré-requisitos: Modo Eremita – Kuchiyose: Kuchiyose 7 (apenas como Poder Restrito); Modo Eremita – Mokuton: Mokuton 7 + Regeneração. As Lesmas apenas devem ter acesso a essa 'Linha de Aptidões' se o jogador abdicar de possuir as técnicas do Byakugou no In. Senjutsu é uma linha de aptidões restritas complementares, que dependem de outros poderes restritos. Você pode (e deve) comprá-lo com os poderes restritos Kuchiyose e Mokuton, mesmo sem usar a regra opcional de 2 Hijutsus. Entrando no Modo Eremita: você precisa gastar uma ação padrão para iniciar a concentração do Modo Eremita. Caso seja atacado durante esse tempo e receba dano, ou seja forçado a se defender, a concentração é imediatamente perdida e precisa ser reiniciada. Caso consiga chegar até o início de seu próximo turno sem perder a concentração, o Modo Eremita é ativado. Você recebe pontos de Chakra Senjutsu igual a ½ do seu valor de Vigor ou Espírito (o que for maior). Esses pontos podem ser gastos para conseguir um ou mais benefícios durante a luta. Limite de Chakra Senjutsu: seu limite seguro de Pontos de Chakra Senjutsu é igual a ½ do seu valor de Vigor ou Espírito (o que for maior). Nunca é possível possuir mais que essa quantidade de Pontos de Chakra Senjutsu. Formas Alternativas de Entrar no Modo Eremita: Senpou: Ryousei no Jutsu (Arte Eremita: Técnica das Duas Vidas), utilizando essa técnica (ver GAS p. 20–21); Kage Bunshin (requer Clone Verdadeiro): utilizando Kage Bunshins para absorver a energia da natureza e dissipá-los para que a energia venha a seu corpo, carregando todos os pontos de Chakra Senjutsu e entrando instantaneamente no Modo Eremita (caso já não esteja) — você pode criar até 2 clones para isto, e precisa mantê-los em um lugar tranquilo e seguro para que a concentração seja possível; para estes clones, não se aplica a redução do dano do personagem pela regra Comandar Parceiro; Transplante Senninka: transplantar células de um portador da Kekkei Genkai Senninka (ver Livro de Hijutsus) para seu corpo para que ele possa absorver energia da natureza passivamente — para fazer essa cirurgia é necessário um laboratório ou hospital preparado e o cirurgião precisa possuir Iryou Ninjutsu 9, Medicina e Ocultismo 18, além de uma colônia de células de Senninka (3 Compartimentos); quem recebe essa cirurgia fica passivamente e permanentemente no Modo Eremita e recarrega Chakra Senjutsu igual a ¼ do Vigor no início de seu turno; Mokuton: uma vez a cada 3 turnos é possível utilizar uma ação padrão para ganhar Pontos de Chakra Senjutsu igual ao seu valor máximo de Chakra Senjutsu — com Mokuton 8 você pode recarregar com ação de movimento e com Mokuton 9, Ação Livre; usar essa ação recomeça a contagem de 3 turnos; Concentração Furtiva: caso não ocorra uma 'Rodada de Surpresa', você pode tentar se aproveitar dos momentos iniciais de um combate onde alguém está falando ou apenas todos estão se encarando antes da luta iniciar — faça uma jogada de Furtividade ou Disfarce contra a Prontidão de todos os adversários; caso obtenha sucesso, você consegue esconder sua concentração e entrar no Modo Eremita assim que iniciar seu 1º turno em combate; caso algo quebre sua concentração (pelos meios padrões dessa aptidão), você não obtém esse benefício. Aparência: caso possua apenas o 1º nível dessa aptidão, você ainda não consegue equilibrar adequadamente seu próprio chakra com a energia da natureza, resultando em uma aparência mais estranha durante o Modo Eremita (um Eremita dos Sapos, por exemplo, vê seu nariz crescer e ganhar verrugas; os dentes ficam afiados, cresce um cavanhaque, e adquire os olhos de sapo). Com o 3º nível dessa aptidão, sua aparência se torna perfeita: as íris mudam de cor e com as pupilas em formato semelhante à da origem de seu Senjutsu; ao redor dos olhos surge uma pigmentação também característica de sua origem sábia. Quem adquire o Senjutsu via Mokuton não possui modificações físicas relacionadas a animais: as íris ficam amarelas, mas a pupila possui formato normal; a pigmentação ao redor dos olhos pode ser vermelha ou verde, e se estende até próximo das orelhas; adicionalmente, possui uma marca circular na testa, de mesma cor, com um ponto ao centro. Limite de Duração: depois de ativado, Modo Eremita tem duração contínua enquanto você possuir pelo menos 1 ponto de Chakra Senjutsu. Manusear Chakra Natural é particularmente perigoso e por isso uma personagem não pode passar mais que 10 minutos no Modo Eremita por dia. Esse tempo é reiniciado após um descanso completo da personagem. Sensor de Chakra: você recebe gratuitamente a aptidão Sensor, com duração contínua e passiva enquanto estiver no Modo Eremita. O cálculo de alcance é modificado para 5m + 1m por nível de Espírito, no lugar de Rastrear. Este sensor é capaz de distinguir assinaturas de chakra. Bônus de Senjutsu: você pode gastar 1 ponto de Chakra Senjutsu para receber um dos bônus a seguir. Você não pode gastar mais de 1 ponto para receber o mesmo bônus mais de uma vez, mas pode gastar mais pontos para receber bônus diferentes ao mesmo tempo. Os benefícios duram até o início do turno seguinte. Usar qualquer um desses bônus é uma ação livre: Força +4 (não cumulativo com o bônus de dano de base abaixo); Dano Base +2 para um ataque (incluindo Energizar); Precisão de Ataque +1; Precisão de Defesa +1; Acelerado; Dificuldades de Técnicas +1; Dureza de Corpo +1. Transformação em Pedra: o Chakra Senjutsu é de difícil manipulação. Uma criatura que drene o chakra do personagem enquanto estiver no Modo Eremita – Kuchiyose é transformada imediatamente em pedra, morrendo, a menos que também possua a aptidão Senjutsu Nível 1 ou o hijutsu Senninka (ver Livro de Hijutsus). Técnicas Senjutsu: você ganha acesso a algumas técnicas especiais da aptidão Senjutsu, como Gyaku Kuchiyose (Invocação Reversa) e Senpou: Ryousei no Jutsu (Arte Eremita: Técnica das Duas Vidas) — técnicas restritas próprias, GAS p. 19–21, com pré-requisito Kuchiyose 7 e Senjutsu Nível 1.",
  "efeito": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 1. Aptidão Restrita. Senjutsu / Hijutsu. Pré-requisito: Vigor e Espírito 10; (Kuchiyose Restrito 7) ou (Mokuton 7 e Regeneração) (ver texto). Ação: Concentração / Passiva (ver texto). Alcance: Pessoal. Duração: Contínua. Custo de Chakra: Nenhum. Senjutsus são técnicas que permitem absorver e utilizar a energia da natureza misturando-a com o chakra do ninja. Quando o usuário consegue absorver apropriadamente a energia da natureza e armazená-la em seu corpo, ele entra num estado chamado Sennin Modo (Modo Eremita ou Modo Sábio), que lhe proporciona um grande aumento de poder. Pré-requisitos: o Senjutsu é de difícil acesso e poucos são os que conseguem aprendê-lo e dominá-lo. Mesmo aqueles que podem ser ensinados às vezes não são aptos fisicamente a suportar a energia da natureza. Para comprar este poder [sic: aptidão], você deve ter Vigor e Espírito 10 e cumprir um dos seguintes pré-requisitos: Modo Eremita – Kuchiyose: Kuchiyose 7 (apenas como Poder Restrito); Modo Eremita – Mokuton: Mokuton 7 + Regeneração. As Lesmas apenas devem ter acesso a essa 'Linha de Aptidões' se o jogador abdicar de possuir as técnicas do Byakugou no In. Senjutsu é uma linha de aptidões restritas complementares, que dependem de outros poderes restritos. Você pode (e deve) comprá-lo com os poderes restritos Kuchiyose e Mokuton, mesmo sem usar a regra opcional de 2 Hijutsus. Entrando no Modo Eremita: você precisa gastar uma ação padrão para iniciar a concentração do Modo Eremita. Caso seja atacado durante esse tempo e receba dano, ou seja forçado a se defender, a concentração é imediatamente perdida e precisa ser reiniciada. Caso consiga chegar até o início de seu próximo turno sem perder a concentração, o Modo Eremita é ativado. Você recebe pontos de Chakra Senjutsu igual a ½ do seu valor de Vigor ou Espírito (o que for maior). Esses pontos podem ser gastos para conseguir um ou mais benefícios durante a luta. Limite de Chakra Senjutsu: seu limite seguro de Pontos de Chakra Senjutsu é igual a ½ do seu valor de Vigor ou Espírito (o que for maior). Nunca é possível possuir mais que essa quantidade de Pontos de Chakra Senjutsu. Formas Alternativas de Entrar no Modo Eremita: Senpou: Ryousei no Jutsu (Arte Eremita: Técnica das Duas Vidas), utilizando essa técnica (ver GAS p. 20–21); Kage Bunshin (requer Clone Verdadeiro): utilizando Kage Bunshins para absorver a energia da natureza e dissipá-los para que a energia venha a seu corpo, carregando todos os pontos de Chakra Senjutsu e entrando instantaneamente no Modo Eremita (caso já não esteja) — você pode criar até 2 clones para isto, e precisa mantê-los em um lugar tranquilo e seguro para que a concentração seja possível; para estes clones, não se aplica a redução do dano do personagem pela regra Comandar Parceiro; Transplante Senninka: transplantar células de um portador da Kekkei Genkai Senninka (ver Livro de Hijutsus) para seu corpo para que ele possa absorver energia da natureza passivamente — para fazer essa cirurgia é necessário um laboratório ou hospital preparado e o cirurgião precisa possuir Iryou Ninjutsu 9, Medicina e Ocultismo 18, além de uma colônia de células de Senninka (3 Compartimentos); quem recebe essa cirurgia fica passivamente e permanentemente no Modo Eremita e recarrega Chakra Senjutsu igual a ¼ do Vigor no início de seu turno; Mokuton: uma vez a cada 3 turnos é possível utilizar uma ação padrão para ganhar Pontos de Chakra Senjutsu igual ao seu valor máximo de Chakra Senjutsu — com Mokuton 8 você pode recarregar com ação de movimento e com Mokuton 9, Ação Livre; usar essa ação recomeça a contagem de 3 turnos; Concentração Furtiva: caso não ocorra uma 'Rodada de Surpresa', você pode tentar se aproveitar dos momentos iniciais de um combate onde alguém está falando ou apenas todos estão se encarando antes da luta iniciar — faça uma jogada de Furtividade ou Disfarce contra a Prontidão de todos os adversários; caso obtenha sucesso, você consegue esconder sua concentração e entrar no Modo Eremita assim que iniciar seu 1º turno em combate; caso algo quebre sua concentração (pelos meios padrões dessa aptidão), você não obtém esse benefício. Aparência: caso possua apenas o 1º nível dessa aptidão, você ainda não consegue equilibrar adequadamente seu próprio chakra com a energia da natureza, resultando em uma aparência mais estranha durante o Modo Eremita (um Eremita dos Sapos, por exemplo, vê seu nariz crescer e ganhar verrugas; os dentes ficam afiados, cresce um cavanhaque, e adquire os olhos de sapo). Com o 3º nível dessa aptidão, sua aparência se torna perfeita: as íris mudam de cor e com as pupilas em formato semelhante à da origem de seu Senjutsu; ao redor dos olhos surge uma pigmentação também característica de sua origem sábia. Quem adquire o Senjutsu via Mokuton não possui modificações físicas relacionadas a animais: as íris ficam amarelas, mas a pupila possui formato normal; a pigmentação ao redor dos olhos pode ser vermelha ou verde, e se estende até próximo das orelhas; adicionalmente, possui uma marca circular na testa, de mesma cor, com um ponto ao centro. Limite de Duração: depois de ativado, Modo Eremita tem duração contínua enquanto você possuir pelo menos 1 ponto de Chakra Senjutsu. Manusear Chakra Natural é particularmente perigoso e por isso uma personagem não pode passar mais que 10 minutos no Modo Eremita por dia. Esse tempo é reiniciado após um descanso completo da personagem. Sensor de Chakra: você recebe gratuitamente a aptidão Sensor, com duração contínua e passiva enquanto estiver no Modo Eremita. O cálculo de alcance é modificado para 5m + 1m por nível de Espírito, no lugar de Rastrear. Este sensor é capaz de distinguir assinaturas de chakra. Bônus de Senjutsu: você pode gastar 1 ponto de Chakra Senjutsu para receber um dos bônus a seguir. Você não pode gastar mais de 1 ponto para receber o mesmo bônus mais de uma vez, mas pode gastar mais pontos para receber bônus diferentes ao mesmo tempo. Os benefícios duram até o início do turno seguinte. Usar qualquer um desses bônus é uma ação livre: Força +4 (não cumulativo com o bônus de dano de base abaixo); Dano Base +2 para um ataque (incluindo Energizar); Precisão de Ataque +1; Precisão de Defesa +1; Acelerado; Dificuldades de Técnicas +1; Dureza de Corpo +1. Transformação em Pedra: o Chakra Senjutsu é de difícil manipulação. Uma criatura que drene o chakra do personagem enquanto estiver no Modo Eremita – Kuchiyose é transformada imediatamente em pedra, morrendo, a menos que também possua a aptidão Senjutsu Nível 1 ou o hijutsu Senninka (ver Livro de Hijutsus). Técnicas Senjutsu: você ganha acesso a algumas técnicas especiais da aptidão Senjutsu, como Gyaku Kuchiyose (Invocação Reversa) e Senpou: Ryousei no Jutsu (Arte Eremita: Técnica das Duas Vidas) — técnicas restritas próprias, GAS p. 19–21, com pré-requisito Kuchiyose 7 e Senjutsu Nível 1.",
  "resumo": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 1.",
  "preRequisitos": [],
  "preRequisitosTexto": "Vigor 10; Espírito 10; Kuchiyose Restrito 7 (apenas como Poder Restrito) OU (Mokuton 7 e Regeneração); Lesmas só têm acesso se o jogador abdicar das técnicas do Byakugou no In (GAS p. 16)",
  "custo": "2 pontos de poder (LB p. 56 (aptidão adicional = 2 PP); GAS não declara custo próprio para a linha Senjutsu)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 3,
  "custoChakra": 0,
  "custoChakraTexto": "",
  "duracao": "Contínua (Modo Eremita enquanto possuir ≥ 1 ponto de Chakra Senjutsu; no máximo 10 minutos de Modo Eremita por dia, reiniciado após descanso completo)",
  "alcance": "Pessoal",
  "alvo": "O próprio personagem",
  "limite": "Chakra Senjutsu máximo = ½ do maior entre Vigor e Espírito; nunca mais que isso. Cada bônus custa 1 ponto, no máximo 1 ponto por bônus (bônus diferentes podem ser comprados ao mesmo tempo), durando até o início do turno seguinte. Máximo de 10 minutos no Modo Eremita por dia.",
  "modificadores": [
    {
      "fonte": "GAS p. 16",
      "formula": "½ × maior(Vigor, Espírito)",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "chakraSenjutsuMaximo",
      "tipo": "recurso"
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, até o início do turno seguinte",
      "empilhamento": "não cumulativo com o bônus Dano Base +2 desta lista",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "forca",
      "tipo": "modificador",
      "valor": 4
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, para um ataque (incluindo Energizar), até o início do turno seguinte",
      "empilhamento": "não cumulativo com o bônus Força +4 desta lista",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "danoBase",
      "tipo": "modificador",
      "valor": 2
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, até o início do turno seguinte",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "precisaoAtaque",
      "tipo": "modificador",
      "valor": 1
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, até o início do turno seguinte",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "precisaoDefesa",
      "tipo": "modificador",
      "valor": 1
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, até o início do turno seguinte",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "acelerado",
      "tipo": "condicao",
      "valor": true
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, até o início do turno seguinte",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "dificuldadeTecnicas",
      "tipo": "modificador",
      "valor": 1
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre, até o início do turno seguinte",
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "durezaCorpo",
      "tipo": "modificador",
      "valor": 1
    },
    {
      "fonte": "GAS p. 18",
      "formula": "alcance 5m + 1m por nível de Espírito (no lugar de Rastrear); distingue assinaturas de chakra",
      "predicado": {
        "duracao": "contínua e passiva enquanto no Modo Eremita",
        "modo": "modoEremita"
      },
      "seletor": "sensorDeChakra",
      "tipo": "concessao"
    }
  ],
  "contextoMesa": true,
  "nota": "Quebra de concentração (dano recebido ou ser forçado a se defender), formas alternativas de entrada (clones em lugar seguro, transplante Senninka/cirurgia, Concentração Furtiva contra a Prontidão dos adversários), aparência e transformação em pedra de quem drena o chakra são cena/mesa; o sistema guarda modo, recurso e bônus gastos. O item é a compra (PP/pré-requisito); o uso em combate é o Modo Eremita já existente — não duplicar (ver senjutsu-decisao.md).",
  "todo": "Arredondamento de ½ do maior entre Vigor e Espírito (e de ¼ do Vigor no transplante Senninka): não consta no GAS. Quais espécies de Kuchiyose Restrito dão acesso (o LB p. 239 citava Cobras ou Sapos, com Macacos opcionais do mestre e Lesmas vedadas; o GAS p. 16 só regula as Lesmas/Byakugou): lista fechada não consta no GAS — aviso ao mestre, sem bloqueio inventado. Regeneração exigida na via Mokuton: o GAS não diz de qual origem (a aptidão Regeneração consta no clã Uzumaki, LB p. 193, e é citada para o Senju); origem aceita: não consta. Gyaku Kuchiyose e Senpou: Ryousei no Jutsu (GAS p. 19–21) são técnicas restritas separadas com pré-requisito Senjutsu Nível 1 — não são esta aptidão nem entram neste item. Equivalência com o poder Senjutsu antigo do LB (níveis de poder 1–10) para migração de fichas existentes: não consta nos livros (ver senjutsu-decisao.md)."
},
{
  "id": "senjutsuNivel2",
  "nome": "Senjutsu — Nível 2",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "hijutsu",
    "id": "senjutsu",
    "nome": "Senjutsu"
  },
  "fonte": "GAS p. 18–19 (revisão *; nível 1 na p. 16–18)",
  "livro": "GAS",
  "pack": "hijutsus-guia-avancado",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-livro-basico/senjutsu.png",
  "superficie": "controle",
  "categoriaAcao": "concentracao",
  "acao": "Concentração / Passiva (ver texto), como no Nível 1; bônus de Chakra/Vitalidade são ação livre gastando 1 ponto de Chakra Senjutsu cada (lista de Bônus de Senjutsu)",
  "descricao": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 2. Seu domínio sobre a Arte Sábia chegou em um novo patamar, podendo adquirir energia e manter o Modo Eremita por mais tempo. Senjutsu / Hijutsu. Pré-requisito: Senjutsu Nível 1; (Kuchiyose Restrito 8) ou (Mokuton 8 e Regeneração) (ver texto). Ação: Concentração / Passiva (ver texto). Alcance: Pessoal. Duração: Contínua. Custo de Chakra: Nenhum. Quando alcançar Kuchiyose Restrito 8 ou Mokuton 8, poderá comprar novamente essa aptidão para evoluí-la. Você recebe os seguintes benefícios: Técnica Continuada: caso você já esteja no Modo Eremita antes de um combate se iniciar, você não perde o Modo Eremita caso o narrador considere que ocorra uma 'mudança de cena'. Bônus de Energia para Senjutsu: você adiciona esses 2 bônus extra na lista de 'Bônus de Senjutsu': Chakra +20 (1 vez por cena); Vitalidade +30 (1 vez por cena). Os bônus de Chakra e Vitalidade duram por 1 cena e usar qualquer um desses benefícios é uma ação livre. Sensor Senjutsu Aprimorado: o cálculo de alcance do 'Sensor de Chakra' da aptidão Senjutsu Nível 1 é modificado para 10m + 2m por nível de Espírito, no lugar de Rastrear (efetivamente dobrando o alcance). Os benefícios do Nível 1 (Modo Eremita, Chakra Senjutsu, bônus de 1 ponto, sensor, limites) continuam valendo por ser a evolução da mesma aptidão (aptidões evolutivas, LB p. 57), com o alcance do sensor substituído pelo valor deste nível.",
  "efeito": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 2. Seu domínio sobre a Arte Sábia chegou em um novo patamar, podendo adquirir energia e manter o Modo Eremita por mais tempo. Senjutsu / Hijutsu. Pré-requisito: Senjutsu Nível 1; (Kuchiyose Restrito 8) ou (Mokuton 8 e Regeneração) (ver texto). Ação: Concentração / Passiva (ver texto). Alcance: Pessoal. Duração: Contínua. Custo de Chakra: Nenhum. Quando alcançar Kuchiyose Restrito 8 ou Mokuton 8, poderá comprar novamente essa aptidão para evoluí-la. Você recebe os seguintes benefícios: Técnica Continuada: caso você já esteja no Modo Eremita antes de um combate se iniciar, você não perde o Modo Eremita caso o narrador considere que ocorra uma 'mudança de cena'. Bônus de Energia para Senjutsu: você adiciona esses 2 bônus extra na lista de 'Bônus de Senjutsu': Chakra +20 (1 vez por cena); Vitalidade +30 (1 vez por cena). Os bônus de Chakra e Vitalidade duram por 1 cena e usar qualquer um desses benefícios é uma ação livre. Sensor Senjutsu Aprimorado: o cálculo de alcance do 'Sensor de Chakra' da aptidão Senjutsu Nível 1 é modificado para 10m + 2m por nível de Espírito, no lugar de Rastrear (efetivamente dobrando o alcance). Os benefícios do Nível 1 (Modo Eremita, Chakra Senjutsu, bônus de 1 ponto, sensor, limites) continuam valendo por ser a evolução da mesma aptidão (aptidões evolutivas, LB p. 57), com o alcance do sensor substituído pelo valor deste nível.",
  "resumo": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 2.",
  "preRequisitos": [],
  "preRequisitosTexto": "Senjutsu Nível 1; Kuchiyose Restrito 8 OU (Mokuton 8 e Regeneração)",
  "custo": "2 pontos de poder (LB p. 56–57 (comprar novamente para evoluir = nova compra de aptidão, 2 PP))",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 2,
  "nivelMax": 3,
  "custoChakra": 0,
  "custoChakraTexto": "",
  "duracao": "Contínua (Modo Eremita como no Nível 1); bônus de Chakra +20 e Vitalidade +30 duram 1 cena",
  "alcance": "Pessoal",
  "alvo": "O próprio personagem",
  "limite": "Chakra +20 e Vitalidade +30: 1 vez por cena cada. Demais limites do Nível 1 (Chakra Senjutsu máximo, 1 ponto por bônus, 10 minutos/dia) continuam valendo.",
  "modificadores": [
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre",
      "fonte": "GAS p. 19",
      "limite": "1 vez por cena; dura 1 cena",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "chakra",
      "tipo": "modificador",
      "valor": 20
    },
    {
      "custo": "1 ponto de Chakra Senjutsu, ação livre",
      "fonte": "GAS p. 19",
      "limite": "1 vez por cena; dura 1 cena",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "vitalidade",
      "tipo": "modificador",
      "valor": 30
    },
    {
      "fonte": "GAS p. 19",
      "formula": "alcance 10m + 2m por nível de Espírito (no lugar de Rastrear); substitui o alcance do Nível 1",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "sensorDeChakra",
      "tipo": "concessao"
    },
    {
      "fonte": "GAS p. 18",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "tecnicaContinuada",
      "tipo": "passiva",
      "valor": "não perde o Modo Eremita por 'mudança de cena' considerada pelo narrador se já estiver no modo antes do combate"
    }
  ],
  "contextoMesa": true,
  "nota": "'Mudança de cena' é julgamento do narrador (Técnica Continuada). O item é a compra do nível; o uso segue o Modo Eremita único, sem segundo modo/botão (ver senjutsu-decisao.md).",
  "todo": "Se Chakra +20/Vitalidade +30 podem exceder o máximo normal durante a cena e o que acontece com o excedente ao fim da cena: não consta no GAS. Arredondamentos e demais TODOs do Nível 1 valem também aqui."
},
{
  "id": "senjutsuNivel3",
  "nome": "Senjutsu — Nível 3",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "hijutsu",
    "id": "senjutsu",
    "nome": "Senjutsu"
  },
  "fonte": "GAS p. 19 (revisão *; níveis 1–2 nas p. 16–19)",
  "livro": "GAS",
  "pack": "hijutsus-guia-avancado",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-livro-basico/senjutsu.png",
  "superficie": "controle",
  "categoriaAcao": "concentracao",
  "acao": "Concentração / Passiva (ver texto), como nos níveis anteriores; Surto de Chakra Natural: ação padrão que não pode ser acelerada; Sensor Senjutsu Maximizado: Ação Completa (6 segundos fora de combate) + 2 pontos de Chakra Senjutsu",
  "descricao": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 3. Você dominou a Arte Sábia, tendo controle perfeito de sua forma física, assim como maior alcance de seu sensor e capacidade de surtos de energia natural. Senjutsu / Hijutsu. Pré-requisito: Senjutsu Nível 2; (Kuchiyose Restrito 9) ou (Mokuton 9 e Regeneração) (ver texto). Ação: Concentração / Passiva (ver texto). Alcance: Pessoal. Duração: Contínua. Custo de Chakra: Nenhum. Quando alcançar Kuchiyose Restrito 9 ou Mokuton 9, poderá comprar novamente essa aptidão para evoluí-la. Você recebe os seguintes benefícios: Formas Alternativas de Entrar no Modo Eremita: você ganha a seguinte forma alternativa de entrar no Modo Eremita: Surto de Chakra Natural: você pode gastar uma ação padrão (que não pode ser acelerada) para ativar um 'Surto de Senjutsu', entrando imediatamente no Modo Sábio e recebendo Pontos de Chakra Senjutsu igual a ½ do seu valor de Vigor ou Espírito (o que for maior). Uma vez usado esse surto, apenas poderá realizar outro após realizar um descanso completo. Sensor Senjutsu Maximizado: gastando uma Ação Completa (6 segundos fora de combate) e 2 Pontos de Chakra Senjutsu, você pode estender o alcance do seu Sensor para 50m por Nível de Espírito até o final de seu próximo turno. É possível manter esse Sensor Maximizado por concentração; uma vez que a concentração é quebrada, o aprimoramento dura até o final de seu próximo turno normalmente. Com o 3º nível, a aparência no Modo Eremita se torna perfeita (GAS p. 17). Os benefícios dos Níveis 1 e 2 continuam valendo por ser a evolução da mesma aptidão (LB p. 57).",
  "efeito": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 3. Você dominou a Arte Sábia, tendo controle perfeito de sua forma física, assim como maior alcance de seu sensor e capacidade de surtos de energia natural. Senjutsu / Hijutsu. Pré-requisito: Senjutsu Nível 2; (Kuchiyose Restrito 9) ou (Mokuton 9 e Regeneração) (ver texto). Ação: Concentração / Passiva (ver texto). Alcance: Pessoal. Duração: Contínua. Custo de Chakra: Nenhum. Quando alcançar Kuchiyose Restrito 9 ou Mokuton 9, poderá comprar novamente essa aptidão para evoluí-la. Você recebe os seguintes benefícios: Formas Alternativas de Entrar no Modo Eremita: você ganha a seguinte forma alternativa de entrar no Modo Eremita: Surto de Chakra Natural: você pode gastar uma ação padrão (que não pode ser acelerada) para ativar um 'Surto de Senjutsu', entrando imediatamente no Modo Sábio e recebendo Pontos de Chakra Senjutsu igual a ½ do seu valor de Vigor ou Espírito (o que for maior). Uma vez usado esse surto, apenas poderá realizar outro após realizar um descanso completo. Sensor Senjutsu Maximizado: gastando uma Ação Completa (6 segundos fora de combate) e 2 Pontos de Chakra Senjutsu, você pode estender o alcance do seu Sensor para 50m por Nível de Espírito até o final de seu próximo turno. É possível manter esse Sensor Maximizado por concentração; uma vez que a concentração é quebrada, o aprimoramento dura até o final de seu próximo turno normalmente. Com o 3º nível, a aparência no Modo Eremita se torna perfeita (GAS p. 17). Os benefícios dos Níveis 1 e 2 continuam valendo por ser a evolução da mesma aptidão (LB p. 57).",
  "resumo": "SENJUTSU (TÉCNICA EREMITA) – NÍVEL 3.",
  "preRequisitos": [],
  "preRequisitosTexto": "Senjutsu Nível 2; Kuchiyose Restrito 9 OU (Mokuton 9 e Regeneração)",
  "custo": "2 pontos de poder (LB p. 56–57 (comprar novamente para evoluir = nova compra de aptidão, 2 PP))",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 3,
  "nivelMax": 3,
  "custoChakra": 0,
  "custoChakraTexto": "",
  "duracao": "Contínua (Modo Eremita como no Nível 1); Sensor Maximizado até o final do próximo turno, mantível por concentração",
  "alcance": "Pessoal (sensor maximizado: 50m por nível de Espírito)",
  "alvo": "O próprio personagem",
  "limite": "Surto de Chakra Natural: 1 uso, outro só após descanso completo; concede Chakra Senjutsu = ½ do maior entre Vigor e Espírito (respeitado o limite máximo do Nível 1). Demais limites dos níveis anteriores continuam valendo.",
  "modificadores": [
    {
      "custo": "ação padrão (não pode ser acelerada); sem custo de chakra declarado",
      "fonte": "GAS p. 19",
      "limite": "outro surto só após descanso completo",
      "seletor": "surtoDeChakraNatural",
      "tipo": "acao",
      "valor": "entra imediatamente no Modo Eremita e recebe Chakra Senjutsu = ½ × maior(Vigor, Espírito)"
    },
    {
      "custo": "Ação Completa (6 segundos fora de combate) + 2 pontos de Chakra Senjutsu",
      "fonte": "GAS p. 19",
      "formula": "alcance do Sensor = 50m por nível de Espírito até o final do próximo turno; mantível por concentração",
      "predicado": {
        "modo": "modoEremita"
      },
      "seletor": "sensorSenjutsuMaximizado",
      "tipo": "concessao"
    }
  ],
  "contextoMesa": true,
  "nota": "Aparência perfeita e quebra de concentração do Sensor Maximizado são cena/mesa. O item é a compra do nível; Surto e Sensor Maximizado são controles do Modo Eremita único, sem modo duplicado (ver senjutsu-decisao.md).",
  "todo": "Se o Surto pode ser usado já estando no Modo Eremita só para recarregar os pontos: o texto diz 'entrar imediatamente no Modo Sábio e recebendo pontos', sem fechar o caso de já estar no modo — não consta. Arredondamentos e demais TODOs do Nível 1 valem também aqui."
},
{
  "id": "elementoNaturalFuuton",
  "nome": "Elemento Natural: Fuuton",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "cla",
    "id": "shimura",
    "nome": "Clã Shimura"
  },
  "fonte": "H2 p. 8 (Clã Shimura: H2 p. 7–8)",
  "livro": "H2",
  "pack": "hijutsus-hijutsus-vol-2",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/afiar-fuuton.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "não consta (benefício passivo sobre efeitos de Fuuton)",
  "descricao": "Tal como os grandes ninjas de sua família, você se tornou especialmente hábil na utilização de Fuuton. Pré-requisito: Espírito 1; Fuuton 1. Benefícios: Todos os seus efeitos de Fuuton ignoram 2 níveis de dureza (com exceção daquelas provenientes do poder Jinchuuriki), caso o efeito ou técnica de fuuton já ignore níveis de dureza, ele passa a ignorar 2 pontos adicionais (exemplo: Afiar que já ignora 1 ponto de Dureza passa a ignorar 3 pontos de Dureza). Em contrapartida, você não é capaz de aprender ou utilizar nenhum outro poder elemental. Contexto do clã (H2 p. 8): Hijutsu (1ª Opção): Elemento Natural (Fuuton), Kuchiyose (Baku); Hijutsu (2ª Opção): Elemento Natural (Fuuton), Tensai (Genialidade; Livro Básico p. 241) — nessa opção você somente pode escolher Fuuinjutsu e Fuuton como poderes versáteis e não é possível escolher Hibon Ninpou (as demais regras de Tensai são mantidas); você ainda pode comprar o Kuchiyose Baku como poder comum. Selos Exclusivos: Shimura Juinjutsu (ambas as opções têm acesso).",
  "efeito": "Tal como os grandes ninjas de sua família, você se tornou especialmente hábil na utilização de Fuuton. Pré-requisito: Espírito 1; Fuuton 1. Benefícios: Todos os seus efeitos de Fuuton ignoram 2 níveis de dureza (com exceção daquelas provenientes do poder Jinchuuriki), caso o efeito ou técnica de fuuton já ignore níveis de dureza, ele passa a ignorar 2 pontos adicionais (exemplo: Afiar que já ignora 1 ponto de Dureza passa a ignorar 3 pontos de Dureza). Em contrapartida, você não é capaz de aprender ou utilizar nenhum outro poder elemental. Contexto do clã (H2 p. 8): Hijutsu (1ª Opção): Elemento Natural (Fuuton), Kuchiyose (Baku); Hijutsu (2ª Opção): Elemento Natural (Fuuton), Tensai (Genialidade; Livro Básico p. 241) — nessa opção você somente pode escolher Fuuinjutsu e Fuuton como poderes versáteis e não é possível escolher Hibon Ninpou (as demais regras de Tensai são mantidas); você ainda pode comprar o Kuchiyose Baku como poder comum. Selos Exclusivos: Shimura Juinjutsu (ambas as opções têm acesso).",
  "resumo": "Tal como os grandes ninjas de sua família, você se tornou especialmente hábil na utilização de Fuuton.",
  "preRequisitos": [],
  "preRequisitosTexto": "Espírito 1; Fuuton 1; Aptidão restrita do Clã Shimura, presente nas duas opções de hijutsu do clã (H2 p. 8)",
  "custo": "2 pontos de poder (LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "não consta",
  "alcance": "não consta (vale para os efeitos de Fuuton do personagem)",
  "alvo": "Não consta (efeitos/técnicas de Fuuton do próprio personagem)",
  "limite": "Não consta limite de usos. Contrapartida: não é capaz de aprender ou utilizar nenhum outro poder elemental.",
  "modificadores": [
    {
      "empilhamento": "soma +2 ao que o efeito/técnica já ignora (ex.: Afiar ignora 1 → passa a ignorar 3)",
      "fonte": "H2 p. 8",
      "predicado": {
        "excecao": "efeitos provenientes do poder Jinchuuriki",
        "poder": "fuuton"
      },
      "seletor": "ignoraDureza",
      "tipo": "modificador",
      "valor": 2
    },
    {
      "fonte": "H2 p. 8",
      "seletor": "outrosPoderesElementais",
      "tipo": "gate",
      "valor": "não pode aprender nem utilizar nenhum outro poder elemental"
    }
  ],
  "contextoMesa": true,
  "nota": "A opção de hijutsu do Shimura (1ª Kuchiyose Baku × 2ª Tensai) é escolha de criação/mesa; o bônus de ignorar dureza é fechado e entra no cálculo do efeito Fuuton, com a exceção Jinchuuriki como predicado. A vedação a outros elementais é aviso (gate), nunca bloqueio automático.",
  "todo": "O texto alterna '2 níveis de dureza' e '2 pontos adicionais': tratado como +2 pontos de dureza ignorada pelo exemplo do Afiar (1 → 3); se 'nível' significar outra coisa, não consta. Se o bônus vale para Fuuton obtido via Versatilidade (Tensai, 2ª opção do clã) ou via coração de Jiongu: não consta no H2. Se a vedação a 'outro poder elemental' alcança poderes de combinação (ex.: Mokuton) ou só os cinco elementais básicos: não consta."
},
{
  "id": "izanagi",
  "nome": "Izanagi",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "cla",
    "id": "uchiha",
    "nome": "Clã Uchiha"
  },
  "fonte": "H2 p. 11–13 (texto da aptidão: p. 12–13; Falsa Morte remetida: LB p. 187)",
  "livro": "H2",
  "pack": "hijutsus-hijutsus-vol-2",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/lutar-as-cegas.png",
  "superficie": "acao",
  "categoriaAcao": "movimento",
  "acao": "Ação de movimento por uso, idêntica à Falsa Morte (LB p. 187), ao ser alvo de ataque ou poder; custo de 10 de chakra pago somente no primeiro uso na cena",
  "descricao": "Clã Uchiha: Izanagi e Izanami são aptidões restritas adicionadas ao Clã Uchiha (Livro Básico, p. 180); ambas as aptidões são disponíveis apenas para PdM. São kinjutsus do clã Uchiha e consistem em uma aplicação de genjutsus que distorcem a realidade voltada ao portador; habilidades de altíssimo nível, próximas até mesmo do Mangekyou Sharingan, apesar de não precisar ter desperto o Mangekyou para usá-las (H2 p. 11). IZANAGI: Izanagi é um kinjutsu do clã Uchiha, considerado o mais alto nível de genjutsu, aplicado na própria realidade, garantindo ao usuário controle limitado sobre a mesma. Pré-requisito: Sandan Sharingan; Inteligência 14; somente para PdM. Benefícios: Izanagi pode ser usado de forma idêntica à Falsa Morte (ver em Hipnose Sharingan, Livro Básico, p. 187) com a mudança que você pode usá-lo um número de vezes igual à metade do seu nível de Espírito ou Inteligência (o que for maior) na mesma cena. A quantidade de usos da Falsa Morte original e do Izanagi não se misturam. O custo de chakra também é alterado para 10, pago somente no primeiro uso. Falsa Morte (LB p. 187): [ação de movimento / duração instantânea] Quando for alvo de algum ataque ou poder, você aplica um genjutsu sobre o inimigo, fazendo-o acreditar que o ataque foi bem-sucedido e que você morreu. O inimigo não tem direito a resistir a esse genjutsu e tem a execução de seu ataque interrompida temporariamente, dando chance para que você escape, movendo-se pelo seu deslocamento padrão. Nenhum teste é realizado (nem pelo atacante, nem pelo defensor). (Na Falsa Morte original: somente 1 vez por cena — limite substituído pelo do Izanagi.) Selamento: Ao final da técnica (seja pelo fim da quantidade de usos ou por encerramento da cena) o usuário perderá a visão de um dos olhos, ficando ofuscado -1 de forma permanente. Se for usuário de Mangekyou Sharingan, perderá o acesso à habilidade exclusiva do olho em questão (a escolha do jogador), assim como perderá o acesso ao Susanoo. Caso já não possua a visão de um dos olhos ao final da técnica, ficará cego e perderá o acesso a todas as técnicas do Sharingan. É possível também utilizar Izanagi através de olhos transplantados numa parte específica do corpo, nesse caso o personagem não sofre as condições prejudiciais ofuscado ou cego. Transplantar órgãos dessa forma requer um teste bem-sucedido de Medicina (Dif. 30). Forma de cura: Só é capaz de curar a condição ofuscado ou cego caso o usuário passe por transplante ocular (ver em Mangekyou Sharingan, Livro Básico, p. 184) ou com as células de Hashirama (recurso narrativo que requer aprovação do Mestre).",
  "efeito": "Clã Uchiha: Izanagi e Izanami são aptidões restritas adicionadas ao Clã Uchiha (Livro Básico, p. 180); ambas as aptidões são disponíveis apenas para PdM. São kinjutsus do clã Uchiha e consistem em uma aplicação de genjutsus que distorcem a realidade voltada ao portador; habilidades de altíssimo nível, próximas até mesmo do Mangekyou Sharingan, apesar de não precisar ter desperto o Mangekyou para usá-las (H2 p. 11). IZANAGI: Izanagi é um kinjutsu do clã Uchiha, considerado o mais alto nível de genjutsu, aplicado na própria realidade, garantindo ao usuário controle limitado sobre a mesma. Pré-requisito: Sandan Sharingan; Inteligência 14; somente para PdM. Benefícios: Izanagi pode ser usado de forma idêntica à Falsa Morte (ver em Hipnose Sharingan, Livro Básico, p. 187) com a mudança que você pode usá-lo um número de vezes igual à metade do seu nível de Espírito ou Inteligência (o que for maior) na mesma cena. A quantidade de usos da Falsa Morte original e do Izanagi não se misturam. O custo de chakra também é alterado para 10, pago somente no primeiro uso. Falsa Morte (LB p. 187): [ação de movimento / duração instantânea] Quando for alvo de algum ataque ou poder, você aplica um genjutsu sobre o inimigo, fazendo-o acreditar que o ataque foi bem-sucedido e que você morreu. O inimigo não tem direito a resistir a esse genjutsu e tem a execução de seu ataque interrompida temporariamente, dando chance para que você escape, movendo-se pelo seu deslocamento padrão. Nenhum teste é realizado (nem pelo atacante, nem pelo defensor). (Na Falsa Morte original: somente 1 vez por cena — limite substituído pelo do Izanagi.) Selamento: Ao final da técnica (seja pelo fim da quantidade de usos ou por encerramento da cena) o usuário perderá a visão de um dos olhos, ficando ofuscado -1 de forma permanente. Se for usuário de Mangekyou Sharingan, perderá o acesso à habilidade exclusiva do olho em questão (a escolha do jogador), assim como perderá o acesso ao Susanoo. Caso já não possua a visão de um dos olhos ao final da técnica, ficará cego e perderá o acesso a todas as técnicas do Sharingan. É possível também utilizar Izanagi através de olhos transplantados numa parte específica do corpo, nesse caso o personagem não sofre as condições prejudiciais ofuscado ou cego. Transplantar órgãos dessa forma requer um teste bem-sucedido de Medicina (Dif. 30). Forma de cura: Só é capaz de curar a condição ofuscado ou cego caso o usuário passe por transplante ocular (ver em Mangekyou Sharingan, Livro Básico, p. 184) ou com as células de Hashirama (recurso narrativo que requer aprovação do Mestre).",
  "resumo": "Clã Uchiha: Izanagi e Izanami são aptidões restritas adicionadas ao Clã Uchiha (Livro Básico, p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Sandan Sharingan; Inteligência 14; Somente para PdM; Aptidão restrita do Clã Uchiha (H2 p. 11)",
  "custo": "2 pontos de poder (LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": 10,
  "custoChakraTexto": "",
  "duracao": "Instantânea por uso (Falsa Morte, LB p. 187); o selamento (perda da visão) ocorre ao final da técnica — fim da quantidade de usos ou encerramento da cena",
  "alcance": "não consta",
  "alvo": "O inimigo atacante (genjutsu sobre o inimigo, como na Falsa Morte); efeito de realidade voltado ao próprio usuário",
  "limite": "Usos por cena = metade do maior entre Espírito e Inteligência; usos não se misturam com os da Falsa Morte original. Somente para PdM.",
  "modificadores": [
    {
      "empilhamento": "não se mistura com os usos da Falsa Morte original",
      "fonte": "H2 p. 12",
      "formula": "½ × maior(Espírito, Inteligência)",
      "seletor": "usosIzanagiPorCena",
      "tipo": "recurso"
    },
    {
      "fonte": "H2 p. 12",
      "limite": "pago somente no primeiro uso",
      "seletor": "custoChakraPrimeiroUso",
      "tipo": "custo",
      "valor": 10
    },
    {
      "duracao": "permanente",
      "fonte": "H2 p. 12",
      "predicado": {
        "excecao": "uso através de olhos transplantados numa parte específica do corpo (Medicina Dif. 30) não sofre ofuscado/cego",
        "gatilho": "ao final da técnica (fim dos usos ou encerramento da cena)"
      },
      "seletor": "ofuscado",
      "tipo": "condicao",
      "valor": -1
    },
    {
      "fonte": "H2 p. 12",
      "predicado": {
        "gatilho": "ao final da técnica"
      },
      "seletor": "mangekyouSharingan",
      "tipo": "gate",
      "valor": "perde o acesso à habilidade exclusiva do olho em questão (escolha do jogador) e ao Susanoo; se já não possuía a visão de um dos olhos, fica cego e perde todas as técnicas do Sharingan"
    }
  ],
  "contextoMesa": true,
  "nota": "Efeito narrativo de realidade/morte é da mesa; o sistema guarda usos restantes na cena, custo pago e a condição permanente ao encerrar. Só PdM: gate é aviso ao mestre, não bloqueio. Cura só por transplante ocular ou células de Hashirama com aprovação do Mestre.",
  "todo": "Arredondamento de metade do maior entre Espírito e Inteligência: não consta. Alcance do genjutsu sobre o inimigo: não consta (nem no H2 nem na Falsa Morte do LB p. 187). Divergência interna do H2 p. 11: o texto introdutório chama 'Izanami (Deus Criador) e Izanagi (Deusa da Morte)', mas a lista logo abaixo inverte — 'Izanagi (Deus Criador), Izanami (Deusa da Morte)'. Epíteto correto: não consta; o nome da aptidão segue o título da seção (H2 p. 12)."
},
{
  "id": "izanami",
  "nome": "Izanami",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "cla",
    "id": "uchiha",
    "nome": "Clã Uchiha"
  },
  "fonte": "H2 p. 11–13 (texto da aptidão: p. 13)",
  "livro": "H2",
  "pack": "hijutsus-hijutsus-vol-2",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/aptidoes-combate/ponto-cego.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Ação Padrão no primeiro turno (escolhe o alvo, paga 10 de chakra, alvo testa Inteligência) e novamente Ação Padrão no turno seguinte para fechar a gravação",
  "descricao": "Clã Uchiha: Izanagi e Izanami são aptidões restritas adicionadas ao Clã Uchiha (Livro Básico, p. 180); ambas as aptidões são disponíveis apenas para PdM; kinjutsus de altíssimo nível, próximos até mesmo do Mangekyou Sharingan, sem precisar ter desperto o Mangekyou para usá-las (H2 p. 11). IZANAMI: Izanami é um kinjutsu do clã Uchiha, considerado o mais alto nível de genjutsu, porém, ao contrário do Izanagi, que é aplicado na realidade em si, Izanami é um genjutsu, permitindo ao usuário enclausurar um alvo num local e período de tempo específico dentro de sua mente, que se repete continuamente até que a mesma consiga se libertar da prisão mental. Pré-requisito: Sandan Sharingan; Inteligência 14; somente para PdM. Benefícios: Para usar essa técnica, escolha um alvo, pague 10 pontos de chakra e gaste uma Ação Padrão. O alvo imediatamente faz um teste de Inteligência, Dif 11 + atributo Inteligência do usuário (já inclusa a Ilusão Profunda), se falhar, é iniciada a gravação da ilusão repetida. No turno seguinte, você deve gastar novamente uma Ação Padrão. Tudo o que aconteceu com o alvo entre os dois gastos das ações será repetido de forma contínua em sua mente de modo permanente. Enquanto preso no Izanami, a vítima fica paralisada, porém qualquer ataque que atente contra a vida dela cancelará o Izanami. A cada 24h, a vítima tem direito a um novo teste de Inteligência, com -1 nível de dificuldade. Se for bem-sucedida, será libertada da ilusão. Entretanto, sair do Izanami provoca uma mudança na tendência do personagem em um nível no eixo ético ou no eixo moral (ou mesmo em ambos, sujeito à aprovação do Mestre). Selamento: Ao final da técnica, depois de gastar a segunda Ação Padrão, o usuário perderá a visão de um dos olhos, ficando ofuscado -1 de forma permanente. Se for usuário de Mangekyou Sharingan, perderá o acesso à habilidade exclusiva do olho em questão (a escolha do jogador), assim como perderá o acesso ao Susanoo. Caso já não possua a visão de um dos olhos ao final da técnica, ficará cego e perderá o acesso a todas as técnicas do Sharingan. Forma de cura: Só é capaz de curar a condição ofuscado ou cego caso o usuário passe por transplante ocular (ver em Mangekyou Sharingan, Livro Básico, p. 184) ou com as células de Hashirama (recurso narrativo que requer aprovação do Mestre).",
  "efeito": "Clã Uchiha: Izanagi e Izanami são aptidões restritas adicionadas ao Clã Uchiha (Livro Básico, p. 180); ambas as aptidões são disponíveis apenas para PdM; kinjutsus de altíssimo nível, próximos até mesmo do Mangekyou Sharingan, sem precisar ter desperto o Mangekyou para usá-las (H2 p. 11). IZANAMI: Izanami é um kinjutsu do clã Uchiha, considerado o mais alto nível de genjutsu, porém, ao contrário do Izanagi, que é aplicado na realidade em si, Izanami é um genjutsu, permitindo ao usuário enclausurar um alvo num local e período de tempo específico dentro de sua mente, que se repete continuamente até que a mesma consiga se libertar da prisão mental. Pré-requisito: Sandan Sharingan; Inteligência 14; somente para PdM. Benefícios: Para usar essa técnica, escolha um alvo, pague 10 pontos de chakra e gaste uma Ação Padrão. O alvo imediatamente faz um teste de Inteligência, Dif 11 + atributo Inteligência do usuário (já inclusa a Ilusão Profunda), se falhar, é iniciada a gravação da ilusão repetida. No turno seguinte, você deve gastar novamente uma Ação Padrão. Tudo o que aconteceu com o alvo entre os dois gastos das ações será repetido de forma contínua em sua mente de modo permanente. Enquanto preso no Izanami, a vítima fica paralisada, porém qualquer ataque que atente contra a vida dela cancelará o Izanami. A cada 24h, a vítima tem direito a um novo teste de Inteligência, com -1 nível de dificuldade. Se for bem-sucedida, será libertada da ilusão. Entretanto, sair do Izanami provoca uma mudança na tendência do personagem em um nível no eixo ético ou no eixo moral (ou mesmo em ambos, sujeito à aprovação do Mestre). Selamento: Ao final da técnica, depois de gastar a segunda Ação Padrão, o usuário perderá a visão de um dos olhos, ficando ofuscado -1 de forma permanente. Se for usuário de Mangekyou Sharingan, perderá o acesso à habilidade exclusiva do olho em questão (a escolha do jogador), assim como perderá o acesso ao Susanoo. Caso já não possua a visão de um dos olhos ao final da técnica, ficará cego e perderá o acesso a todas as técnicas do Sharingan. Forma de cura: Só é capaz de curar a condição ofuscado ou cego caso o usuário passe por transplante ocular (ver em Mangekyou Sharingan, Livro Básico, p. 184) ou com as células de Hashirama (recurso narrativo que requer aprovação do Mestre).",
  "resumo": "Clã Uchiha: Izanagi e Izanami são aptidões restritas adicionadas ao Clã Uchiha (Livro Básico, p.",
  "preRequisitos": [],
  "preRequisitosTexto": "Sandan Sharingan; Inteligência 14; Somente para PdM; Aptidão restrita do Clã Uchiha (H2 p. 11)",
  "custo": "2 pontos de poder (LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": false,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": 10,
  "custoChakraTexto": "",
  "duracao": "Permanente na mente da vítima até se libertar (novo teste de Inteligência a cada 24h, com -1 de dificuldade a cada novo teste) ou até um ataque que atente contra a vida dela cancelar o Izanami",
  "alcance": "não consta",
  "alvo": "Uma criatura escolhida",
  "limite": "Não consta limite de usos por cena/dia. Somente para PdM. Ao gastar a segunda Ação Padrão, o usuário perde a visão de um olho (ofuscado -1 permanente).",
  "modificadores": [
    {
      "fonte": "H2 p. 13",
      "formula": "Dif 11 + Inteligência do usuário (já inclusa a Ilusão Profunda)",
      "predicado": {
        "gatilho": "imediatamente ao usar; novo teste a cada 24h com -1 de dificuldade"
      },
      "seletor": "testeInteligenciaAlvo",
      "tipo": "teste"
    },
    {
      "fonte": "H2 p. 13",
      "predicado": {
        "alvo": "vítima presa no Izanami",
        "cancelamento": "qualquer ataque que atente contra a vida da vítima cancela o Izanami"
      },
      "seletor": "paralisado",
      "tipo": "condicao",
      "valor": true
    },
    {
      "duracao": "permanente",
      "fonte": "H2 p. 13",
      "predicado": {
        "gatilho": "depois de gastar a segunda Ação Padrão"
      },
      "seletor": "ofuscado",
      "tipo": "condicao",
      "valor": -1
    },
    {
      "fonte": "H2 p. 13",
      "predicado": {
        "gatilho": "ao final da técnica"
      },
      "seletor": "mangekyouSharingan",
      "tipo": "gate",
      "valor": "perde o acesso à habilidade exclusiva do olho em questão (escolha do jogador) e ao Susanoo; se já não possuía a visão de um dos olhos, fica cego e perde todas as técnicas do Sharingan"
    }
  ],
  "contextoMesa": true,
  "nota": "Gravação/repetição do período, libertação, mudança de tendência (aprovação do Mestre) e o que conta como ataque contra a vida da vítima são da mesa; o sistema guarda alvo, Dif, estado da gravação (1ª/2ª ação) e a condição permanente do usuário. Só PdM: gate é aviso ao mestre, não bloqueio.",
  "todo": "Alcance para escolher o alvo: não consta. Se os 10 de chakra são pagos também na segunda Ação Padrão: o texto só manda pagar no primeiro uso — segundo pagamento não consta. Se a Dif 11 + Inteligência pressupõe a aptidão Ilusão Profunda ou já a embute para quem não a tem ('já inclusa a Ilusão Profunda'): não consta além da fórmula escrita. Piso da dificuldade nos testes a cada 24h (-1 por teste): não consta. Divergência de epítetos Izanagi/Izanami no H2 p. 11 (ver todo do Izanagi): epíteto correto não consta."
},
{
  "id": "regeneracaoDeVigor",
  "nome": "Regeneração de Vigor",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "cla",
    "id": "uzumaki",
    "nome": "Clã Uzumaki"
  },
  "fonte": "H2 p. 13–14 (Clã Uzumaki: Chakra da Cura; opção 2 de aptidões restritas do Uzumaki)",
  "livro": "H2",
  "pack": "hijutsus-hijutsus-vol-2",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/poderes-comuns/inyu-shoumetsu-destruicao-da-cura-yin-iryou-ninjutsu.png",
  "superficie": "acao",
  "categoriaAcao": "padrao",
  "acao": "Ação padrão do aliado adjacente para morder; manutenção por concentração do aliado, com recuperação no final de cada turno. Adversário pode forçar com ação de Agarrar contra o usuário.",
  "descricao": "Clã Uzumaki: Chakra da Cura — Aptidão Restrita para Uzumaki. Aptidões Restritas (Opção 2): Kagura Shingan (ver Livro Básico); Regeneração; Regeneração de Vigor; Kongou Fuusa (H2 p. 13). REGENERAÇÃO DE VIGOR: O Uzumaki nasceu com uma habilidade herdada de um parente que o permite curar e restaurar o chakra de quem o morde, mas esgotando suas reservas de chakra rapidamente, podendo o levar à morte. Pré-requisito: Vigor 1, Espírito 3. Benefício: Um aliado adjacente (a 1m) pode gastar sua ação padrão para morder sua pele. Você sofre 3 de dano fixo e deve gastar chakra igual a ½ do Espírito. Mantendo a mordida até o final do turno, o aliado recupera Vitalidade igual ao Espírito do Uzumaki mordido e Chakra igual à metade deste valor. O aliado pode manter a cura por concentração, recuperando novamente os valores de Vitalidade e Chakra no final de cada turno. Você não recebe dano fixo, mas ainda deve gastar chakra igual à metade do custo original (ou seja, ¼ do Espírito). Por ser uma habilidade natural de seu chakra a qual você não tem controle, um adversário que conheça esta habilidade pode tentar utilizá-la forçadamente, usando uma ação de Agarrar contra o usuário para o morder e manter a mordida durante a manobra. As demais regras dessa aptidão são mantidas. Por conta da natureza dessa habilidade, seu uso excessivo pode causar até mesmo sua morte. Mesmo que sem chakra (com chakra Zero) você ainda pode utilizar esta habilidade, mas que levará seu chakra a negativo, seguindo as regras de 'Chakra abaixo de Zero' (ver Livro Básico, p. 260). Esteticamente, cada mordida feita em seu corpo é marcada permanentemente nele, sem meios de serem tiradas. O mestre que determine se isso trará alguma relevância na aventura.",
  "efeito": "Clã Uzumaki: Chakra da Cura — Aptidão Restrita para Uzumaki. Aptidões Restritas (Opção 2): Kagura Shingan (ver Livro Básico); Regeneração; Regeneração de Vigor; Kongou Fuusa (H2 p. 13). REGENERAÇÃO DE VIGOR: O Uzumaki nasceu com uma habilidade herdada de um parente que o permite curar e restaurar o chakra de quem o morde, mas esgotando suas reservas de chakra rapidamente, podendo o levar à morte. Pré-requisito: Vigor 1, Espírito 3. Benefício: Um aliado adjacente (a 1m) pode gastar sua ação padrão para morder sua pele. Você sofre 3 de dano fixo e deve gastar chakra igual a ½ do Espírito. Mantendo a mordida até o final do turno, o aliado recupera Vitalidade igual ao Espírito do Uzumaki mordido e Chakra igual à metade deste valor. O aliado pode manter a cura por concentração, recuperando novamente os valores de Vitalidade e Chakra no final de cada turno. Você não recebe dano fixo, mas ainda deve gastar chakra igual à metade do custo original (ou seja, ¼ do Espírito). Por ser uma habilidade natural de seu chakra a qual você não tem controle, um adversário que conheça esta habilidade pode tentar utilizá-la forçadamente, usando uma ação de Agarrar contra o usuário para o morder e manter a mordida durante a manobra. As demais regras dessa aptidão são mantidas. Por conta da natureza dessa habilidade, seu uso excessivo pode causar até mesmo sua morte. Mesmo que sem chakra (com chakra Zero) você ainda pode utilizar esta habilidade, mas que levará seu chakra a negativo, seguindo as regras de 'Chakra abaixo de Zero' (ver Livro Básico, p. 260). Esteticamente, cada mordida feita em seu corpo é marcada permanentemente nele, sem meios de serem tiradas. O mestre que determine se isso trará alguma relevância na aventura.",
  "resumo": "Clã Uzumaki: Chakra da Cura — Aptidão Restrita para Uzumaki.",
  "preRequisitos": [],
  "preRequisitosTexto": "Vigor 1; Espírito 3; Aptidão restrita do Clã Uzumaki, opção 2 (H2 p. 13)",
  "custo": "2 pontos de poder (LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "½ do Espírito do Uzumaki na mordida inicial; ¼ do Espírito por turno de manutenção por concentração (pode levar o chakra a negativo, LB p. 260)",
  "duracao": "Até o final do turno da mordida; mantível por concentração, recuperando novamente no final de cada turno",
  "alcance": "Adjacente (1m)",
  "alvo": "Aliado adjacente que morde (recupera Vitalidade e Chakra); o Uzumaki sofre 3 de dano fixo na mordida inicial e paga o chakra",
  "limite": "Não consta limite de usos; o uso excessivo pode causar a morte do Uzumaki (chakra negativo segue o LB p. 260).",
  "modificadores": [
    {
      "fonte": "H2 p. 14",
      "formula": "Espírito do Uzumaki mordido, no final do turno (e no final de cada turno mantido por concentração)",
      "seletor": "vitalidadeAliado",
      "tipo": "cura"
    },
    {
      "fonte": "H2 p. 14",
      "formula": "½ do Espírito do Uzumaki mordido, no final do turno (e no final de cada turno mantido por concentração)",
      "seletor": "chakraAliado",
      "tipo": "cura"
    },
    {
      "fonte": "H2 p. 14",
      "predicado": {
        "gatilho": "mordida inicial; sem dano fixo na manutenção"
      },
      "seletor": "danoFixoUsuario",
      "tipo": "custo",
      "valor": 3
    },
    {
      "fonte": "H2 p. 14",
      "formula": "½ do Espírito na mordida inicial; ¼ do Espírito por turno mantido",
      "predicado": {
        "chakraNegativo": "permitido; segue 'Chakra abaixo de Zero' (LB p. 260)"
      },
      "seletor": "chakraUsuario",
      "tipo": "custo"
    }
  ],
  "contextoMesa": true,
  "nota": "Quem morde (aliado ou adversário via Agarrar), concentração mantida/quebrada e relevância das marcas permanentes são cena/mesa; o sistema calcula cura, dano fixo e custo de chakra do Uzumaki por turno, sem inventar limite de usos.",
  "todo": "Arredondamentos de ½ e ¼ do Espírito (custo e chakra recuperado): não consta. Teste/regras da concentração do aliado para manter a mordida (quebra por dano etc.): não consta nesta aptidão. Se os 3 de dano fixo passam por absorção/dureza: não consta. Se a recuperação pode exceder Vitalidade/Chakra máximos do aliado: não consta."
},
{
  "id": "corpoDeFios",
  "nome": "Corpo de Fios",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "hijutsu",
    "id": "jiongu",
    "nome": "Jiongu"
  },
  "fonte": "H2 p. 57–58 (Jiongu: H2 p. 53–58; aptidões restritas listadas na p. 53)",
  "livro": "H2",
  "pack": "hijutsus-hijutsus-vol-2",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/hijutsus-hijutsus-vol-2/jiongu.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "não consta (benefício passivo de acesso; as técnicas liberadas têm ação própria)",
  "descricao": "CORPO DE FIOS. Pré-requisito: Ocultismo 2. Seu corpo passou pelo processo de se tornar apto para o Jiongu, substituindo sua musculatura interna por fios, se tornando similar a um zumbi e visto como uma aberração para a maioria das pessoas. Benefício: você se torna capaz de comprar e evoluir o poder Jiongu e de utilizar a técnica Membros Esticáveis. Nível 2: Quando atingir Ocultismo 10, você pode comprar novamente essa aptidão para evoluí-la. Seu domínio sobre a nova anatomia avançou muito além o dos iniciantes na arte Jiongu, te permitindo utilizar de novas técnicas avançadas, como a 'Costura de Membros' e o 'Tentáculo de Fios'. Esta aptidão também reduz o tempo necessário para ocupar um 'Espaço de Coração' de uma cena e 1 hora para uma rodada completa (ver poder Jiongu, H2 p. 54–57). Contexto: o poder restrito Jiongu tem como pré-requisito 'Corpo de Fios (Aptidão); Ocultismo e Medicina 10', com pré-requisito alternativo Ocultismo 3 com permissão do Mestre se a história permitir (H2 p. 54).",
  "efeito": "CORPO DE FIOS. Pré-requisito: Ocultismo 2. Seu corpo passou pelo processo de se tornar apto para o Jiongu, substituindo sua musculatura interna por fios, se tornando similar a um zumbi e visto como uma aberração para a maioria das pessoas. Benefício: você se torna capaz de comprar e evoluir o poder Jiongu e de utilizar a técnica Membros Esticáveis. Nível 2: Quando atingir Ocultismo 10, você pode comprar novamente essa aptidão para evoluí-la. Seu domínio sobre a nova anatomia avançou muito além o dos iniciantes na arte Jiongu, te permitindo utilizar de novas técnicas avançadas, como a 'Costura de Membros' e o 'Tentáculo de Fios'. Esta aptidão também reduz o tempo necessário para ocupar um 'Espaço de Coração' de uma cena e 1 hora para uma rodada completa (ver poder Jiongu, H2 p. 54–57). Contexto: o poder restrito Jiongu tem como pré-requisito 'Corpo de Fios (Aptidão); Ocultismo e Medicina 10', com pré-requisito alternativo Ocultismo 3 com permissão do Mestre se a história permitir (H2 p. 54).",
  "resumo": "CORPO DE FIOS.",
  "preRequisitos": [],
  "preRequisitosTexto": "Ocultismo 2 (Nível 1); Ocultismo 10 para comprar novamente e evoluir ao Nível 2; Aptidão restrita do hijutsu Jiongu (H2 p. 53, 57)",
  "custo": "2 pontos de poder (LB p. 56–57)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 2,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "não consta",
  "alcance": "não consta (o próprio corpo)",
  "alvo": "O próprio personagem",
  "limite": "Nível máximo 2. Nível 2 reduz o tempo de ocupar um Espaço de Coração de uma cena e 1 hora para uma rodada completa.",
  "modificadores": [
    {
      "fonte": "H2 p. 57",
      "predicado": {
        "nivelAptidao": 1
      },
      "seletor": "poderJiongu",
      "tipo": "gate",
      "valor": "capaz de comprar e evoluir o poder Jiongu"
    },
    {
      "fonte": "H2 p. 57",
      "predicado": {
        "nivelAptidao": 1
      },
      "seletor": "tecnicaMembrosEsticaveis",
      "tipo": "concessao",
      "valor": "capaz de utilizar a técnica Membros Esticáveis (técnica restrita própria, H2 p. 58)"
    },
    {
      "fonte": "H2 p. 58",
      "predicado": {
        "nivelAptidao": 2
      },
      "seletor": "tecnicasAvancadasJiongu",
      "tipo": "concessao",
      "valor": "capaz de utilizar Costura de Membros e Tentáculo de Fios (técnicas restritas próprias)"
    },
    {
      "fonte": "H2 p. 58",
      "predicado": {
        "nivelAptidao": 2
      },
      "seletor": "tempoOcuparEspacoCoracao",
      "tipo": "modificador",
      "valor": "uma rodada completa (em vez de uma cena e 1 hora)"
    }
  ],
  "contextoMesa": true,
  "nota": "Aparência de aberração/zumbi e a obtenção/alojamento de corações são cena/mesa; o sistema guarda o nível da aptidão como gate do poder Jiongu e das técnicas, sem duplicar os efeitos do poder (corações já derivados do nível do poder Jiongu).",
  "todo": "Membros Esticáveis, Costura de Membros e Tentáculo de Fios são técnicas restritas separadas (H2 p. 58 em diante) — não transcritas neste item. Relação entre o pré-requisito alternativo do poder Jiongu (Ocultismo 3 com permissão do Mestre, H2 p. 54) e esta aptidão: se ele dispensa o Corpo de Fios, não consta — gate como aviso ao mestre.",
  "nivel2": {
    "preRequisitos": []
  }
},
{
  "id": "chakraExpandidoJiongu",
  "nome": "Chakra Expandido (Jiongu)",
  "categoria": "Restrita",
  "restrita": true,
  "origem": {
    "tipo": "hijutsu",
    "id": "jiongu",
    "nome": "Jiongu"
  },
  "fonte": "H2 p. 58 (Jiongu: H2 p. 53–58; não é o Chakra Expandido do clã Uzumaki, LB p. 193, que dá +50%)",
  "livro": "H2",
  "pack": "hijutsus-hijutsus-vol-2",
  "img": "modules/shinobi-no-sho-compendium/assets/icones/dispositivos-kugutsu/cabo-de-aco.png",
  "superficie": "passiva",
  "categoriaAcao": null,
  "acao": "não consta (benefício passivo sobre o chakra total)",
  "descricao": "CHAKRA EXPANDIDO JIONGU. Ao absorver corações de outros shinobis, o usuário de Jiongu é capaz de utilizar parte do chakra desses shinobis. Pré-requisito: Jiongu 1; Ocultismo 2. Benefício: Esta aptidão aumenta a quantidade total de chakra do personagem em 10% para cada coração além do primeiro (totalizando 40% de chakra extra, com 5 corações), desde que esse coração possua alguma natureza de chakra associada (ou seja, corações de animais, criaturas vivas e não shinobis não fornecem o bônus de chakra desta aptidão). Perder ou adicionar um coração não afeta o chakra atual, somente o chakra total máximo. Entretanto, nunca é possível ter mais chakra atual que chakra total, e se isso ocorrer, reduza o chakra atual para o valor de chakra total. Essa aptidão serve para cumprir pré-requisitos que exijam 'Chakra Expandido'. Contexto do poder Jiongu (H2 p. 54): ter mais de 1 espaço de coração também lhe permite comprar a aptidão 'Chakra Expandido Jiongu'; perder um coração acarreta também a perda da quantidade de chakra máximo fornecido por esta aptidão, sem perda do chakra atual caso ele seja menor que o novo Chakra Total (H2 p. 56).",
  "efeito": "CHAKRA EXPANDIDO JIONGU. Ao absorver corações de outros shinobis, o usuário de Jiongu é capaz de utilizar parte do chakra desses shinobis. Pré-requisito: Jiongu 1; Ocultismo 2. Benefício: Esta aptidão aumenta a quantidade total de chakra do personagem em 10% para cada coração além do primeiro (totalizando 40% de chakra extra, com 5 corações), desde que esse coração possua alguma natureza de chakra associada (ou seja, corações de animais, criaturas vivas e não shinobis não fornecem o bônus de chakra desta aptidão). Perder ou adicionar um coração não afeta o chakra atual, somente o chakra total máximo. Entretanto, nunca é possível ter mais chakra atual que chakra total, e se isso ocorrer, reduza o chakra atual para o valor de chakra total. Essa aptidão serve para cumprir pré-requisitos que exijam 'Chakra Expandido'. Contexto do poder Jiongu (H2 p. 54): ter mais de 1 espaço de coração também lhe permite comprar a aptidão 'Chakra Expandido Jiongu'; perder um coração acarreta também a perda da quantidade de chakra máximo fornecido por esta aptidão, sem perda do chakra atual caso ele seja menor que o novo Chakra Total (H2 p. 56).",
  "resumo": "CHAKRA EXPANDIDO JIONGU.",
  "preRequisitos": [],
  "preRequisitosTexto": "Jiongu 1; Ocultismo 2; Aptidão restrita do hijutsu Jiongu (H2 p. 53, 58); o texto do poder também diz que ter mais de 1 espaço de coração permite comprá-la (H2 p. 54)",
  "custo": "2 pontos de poder (LB p. 56)",
  "custoPP": 2,
  "gratuitaPossivel": true,
  "nivel": 1,
  "nivelMax": 1,
  "custoChakra": null,
  "custoChakraTexto": "",
  "duracao": "não consta (enquanto possuir os corações com natureza associada)",
  "alcance": "não consta (o próprio personagem)",
  "alvo": "O próprio personagem",
  "limite": "Máximo de +40% de chakra total (5 corações com natureza associada: 4 além do primeiro × 10%). Corações sem natureza associada não contam.",
  "modificadores": [
    {
      "empilhamento": "perder/adicionar coração muda só o máximo; chakra atual nunca acima do total (reduzir o atual se exceder)",
      "fonte": "H2 p. 58",
      "formula": "+10% por coração além do primeiro que possua natureza de chakra associada (máx. +40% com 5 corações)",
      "predicado": {
        "excecao": "corações de animais, criaturas vivas e não shinobis não fornecem o bônus"
      },
      "seletor": "chakraTotalPercentual",
      "tipo": "modificador"
    },
    {
      "fonte": "H2 p. 58",
      "seletor": "preRequisitoChakraExpandido",
      "tipo": "gate",
      "valor": "serve para cumprir pré-requisitos que exijam 'Chakra Expandido'"
    }
  ],
  "contextoMesa": true,
  "nota": "Quantos corações e quais naturezas o personagem possui é estado da ficha/cena (o jogador mantém anotado, H2 p. 54); o sistema deriva o percentual do chakra total a partir desse estado, sem duplicar a contagem de corações do poder Jiongu.",
  "todo": "Divergência interna do H2: pré-requisito escrito Jiongu 1; Ocultismo 2 (p. 58), mas o texto do poder diz que ter mais de 1 espaço de coração permite comprar a aptidão (p. 54) — 2 espaços só surgem no Jiongu 2 (espaços nos níveis 1, 2, 4, 6, 8). Qual vale como gate: não consta; validar como aviso citando as duas fontes, sem bloqueio. Base e arredondamento dos 10% por coração (sobre qual total, antes/depois de outros bônus percentuais como o Chakra Expandido do Uzumaki +50%, LB p. 193): não consta. Se o coração original do próprio personagem conta como 'primeiro' mesmo sem natureza associada: o texto só exclui corações sem natureza do bônus; o caso do original sem natureza não consta."
}
].map((a) => congelar({ ...a, origem: congelar(a.origem),
  modificadores: congelar(a.modificadores ?? []) })));
export const APTIDOES_NAO_RESTRITAS_AUSENTES = congelar(
  APTIDOES_COMPLETAS.filter((a) => !a.restrita));
export const APTIDOES_RESTRITAS_AUSENTES = congelar(
  APTIDOES_COMPLETAS.filter((a) => a.restrita));
export const APTIDOES_AUSENTES = APTIDOES_COMPLETAS;
export const aptidaoCompletaPorId = (id) =>
  APTIDOES_COMPLETAS.find((a) => a.id === id) ?? null;
