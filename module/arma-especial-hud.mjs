/**
 * arma-especial-hud.mjs — apresentação das Armas Especiais
 * H1 no HUD Equipamentos (Frente 3 R42, ganchos R41). O plano
 * (arma-especial-h1) e o executor (documents
 * usarTecnicaArmaEspecial) decidem regra, custo, limite e
 * estado; aqui a superfície só localiza o texto do plano
 * (pt idêntico ao plano, en traduzido — padrão
 * localizar-motivo) e formata estado/motivo em texto visível
 * (nunca só cor/title), sem copiar número do livro e sem
 * página/fonte na UI do jogador. Texto novo do plano sem
 * chave cai no original (o teste R42 enumera o plano atual).
 */
const CHAVE_TEXTO_PLANO = {
  "Longa": "ArmaEspecialTipoLonga",
  "Par de armas especiais Pesada": "ArmaEspecialTipoParPesada",
  "Par de armas especiais Mediana": "ArmaEspecialTipoParMediana",
  "Pesada": "ArmaEspecialTipoPesada",
  "Mediana": "ArmaEspecialTipoMediana",
  "Formato de espada leve/mediana da Tabela de Armas (escolhido na aquisição)":
    "ArmaEspecialTipoKusanagi",
  "Força ou Destreza 10": "ArmaEspecialPreForcaOuDestreza10",
  "Força ou Destreza 12; Espírito 9":
    "ArmaEspecialPreForcaOuDestreza12Espirito9",
  "Força 12; Ambidestria": "ArmaEspecialPreForca12Ambidestria",
  "Ambidestria; Raiton 5": "ArmaEspecialPreAmbidestriaRaiton5",
  "Força 12": "ArmaEspecialPreForca12",
  "Destreza 12; Ataque em Movimento":
    "ArmaEspecialPreDestreza12AtaqueMovimento",
  "Espírito 12; Chakra Expandido":
    "ArmaEspecialPreEspirito12ChakraExpandido",
  "Espírito 10": "ArmaEspecialPreEspirito10"
};

/** Tipo/pré-requisito do plano localizado; desconhecido fica. */
export function textoPlanoArmaEspecialHud(texto, loc) {
  const cru = typeof texto === "string" ? texto : "";
  const chave = CHAVE_TEXTO_PLANO[cru];
  return chave && typeof loc === "function"
    ? loc(`SHINOBI.Loc.${chave}`, cru) : cru;
}

/** Regras gerais p/ o quadrado: texto do plano sem a fonte
 * entre parênteses no fim (UI sem página; o card segue
 * citando). H1 (pp.82–83) divide uma chave; cada arma H2
 * (Lança/Foice/Espadas) tem a sua — a chave única H1
 * mostraria a regra errada p/ arma H2 (R44). Sem
 * plano/texto/loc: "". */
const CHAVE_REGRAS_GERAIS = {
  lancaRetratil: "ArmaEspecialRegrasGeraisLanca",
  foiceDeJashin: "ArmaEspecialRegrasGeraisFoice",
  espadasSuperVibrantes: "ArmaEspecialRegrasGeraisEspadas"
};
export function regrasGeraisArmaEspecialHud(plano, loc) {
  const cru = typeof plano?.regrasGerais === "string"
    ? plano.regrasGerais : "";
  if (!cru || typeof loc !== "function") return "";
  const semFonte = cru
    .replace(/\s*\((?:H1|H2|LB|GAS)[^)]*\)\.?$/, ".");
  const chave = CHAVE_REGRAS_GERAIS[plano?.armaId]
    ?? "ArmaEspecialRegrasGerais";
  return loc(`SHINOBI.Loc.${chave}`, semFonte);
}

/** Nota do Cheiro do Chakra localizada, ou "" sem a técnica.
 * Só informação junto da arma — o sensor segue no chip
 * existente da carta Sensores, sem duplicar toggle. */
export function cheiroNotaArmaEspecialHud(plano, loc) {
  const cheiro = (plano?.tecnicas ?? [])
    .find((t) => t?.id === "cheiroDoChakra");
  if (!cheiro || typeof loc !== "function") return "";
  // O parêntese interno do plano (arquivo/assistido) não vai
  // p/ a UI do jogador; o resto do texto fica idêntico.
  const nota = String(cheiro.nota ?? "")
    .replace(/\s*\([^)]*sensores\.mjs[^)]*\)/, "");
  return loc("SHINOBI.Loc.CheiroDoChakraNota",
    `${cheiro.nome}: ${nota}`);
}

const inteiroEstado = (v) => Number.isInteger(v) && v > 0 ? v : 0;

/** Estado do Transferir Chakra (Samehada, H1 p.91) p/ a
 * superfície: nota/limite do plano, armazenado/hoje do estado
 * gravado no item (flag do executor), bloqueada sem saldo com
 * motivo visível sem página. Limite dia/rodada quem recusa é
 * o executor (motivo localizado na notificação) — a UI não
 * copia o número p/ bloquear. Outra técnica: null. */
export function estadoTransferirChakraHud(tecnica, estado, loc) {
  if (tecnica?.id !== "transferirChakra"
    || typeof loc !== "function") return null;
  const e = estado && typeof estado === "object" ? estado : {};
  const armazenado = inteiroEstado(e.chakraArmazenado);
  const transferenciasHoje = inteiroEstado(e.transferenciasHoje);
  const bloqueada = armazenado <= 0;
  return {
    armazenado, transferenciasHoje, bloqueada,
    nota: loc("SHINOBI.Loc.TransferirChakraNota", tecnica.nota),
    estadoTexto: loc("SHINOBI.Loc.TransferirChakraEstado",
      "Chakra armazenado: {armazenado} · transferências hoje: {hoje}")
      .replace("{armazenado}", armazenado)
      .replace("{hoje}", transferenciasHoje),
    motivo: bloqueada
      ? loc("SHINOBI.Loc.TransferirChakraSemArmazenado",
        "Sem chakra armazenado para transferir.") : ""
  };
}

/** Escolha do diálogo → opts exatas do executor
 * (quantidade/destino). Quantidade vazia/inválida é omitida:
 * o executor usa o máximo da ação (nota do diálogo avisa).
 * Destino fora de chakra/Vitalidade cai em chakra, como lá. */
export function optsTransferirChakraHud(resultado) {
  if (!resultado || typeof resultado !== "object") return null;
  const quantidade = Number(resultado.quantidade);
  return {
    destino: resultado.destino === "vitalidade"
      ? "vitalidade" : "chakra",
    ...(Number.isFinite(quantidade) && quantidade >= 1
      ? { quantidade: Math.floor(quantidade) } : {})
  };
}

/** Nota de cada técnica de arma especial (H1 pp.82–92 e H2
 * Lança/Foice/Espadas) localizada p/ o aria-label do botão
 * (Frente 3 R43): pt idêntico ao plano, en traduzido — a
 * nota crua do plano vazava PT em en. Técnica nova sem chave
 * cai na nota original (o teste R43 enumera o plano inteiro
 * e acusa). Propriedades Gunbai/Kusanagi têm a mesma nota e
 * dividem a chave; Transferir/Cheiro do quadrado já tinham
 * chave própria, a do botão do Cheiro é esta. */
const CHAVE_NOTA_TECNICA = {
  gostoFomeDeChakra: "ArmaEspecialNotaGostoFomeDeChakra",
  rasparOChakra: "ArmaEspecialNotaRasparOChakra",
  rasparTecnica: "ArmaEspecialNotaRasparTecnica",
  morderOChakra: "ArmaEspecialNotaMorderOChakra",
  armazenarChakra: "ArmaEspecialNotaArmazenarChakra",
  transferirChakra: "TransferirChakraNota",
  cheiroDoChakra: "ArmaEspecialNotaCheiroDoChakra",
  fusaoDoCorpo: "ArmaEspecialNotaFusaoDoCorpo",
  decapitar: "ArmaEspecialNotaDecapitar",
  armaRustica: "ArmaEspecialNotaArmaRustica",
  fragilidade: "ArmaEspecialNotaFragilidade",
  absorcaoDeSangue: "ArmaEspecialNotaAbsorcaoDeSangue",
  dependenciaGemea: "ArmaEspecialNotaDependenciaGemea",
  espadaDeRaios: "ArmaEspecialNotaEspadaDeRaios",
  raioNatural: "ArmaEspecialNotaRaioNatural",
  pontaDeAgulha: "ArmaEspecialNotaPontaDeAgulha",
  lancarAgulha: "ArmaEspecialNotaLancarAgulha",
  fioInfinitoResistente: "ArmaEspecialNotaFioInfinitoResistente",
  fatiouPassou: "ArmaEspecialNotaFatiouPassou",
  costuraDeFios: "ArmaEspecialNotaCosturaDeFios",
  lutaComFios: "ArmaEspecialNotaLutaComFios",
  ondaDeChoque: "ArmaEspecialNotaOndaDeChoque",
  destruirDureza: "ArmaEspecialNotaDestruirDureza",
  destruirAbsorcao: "ArmaEspecialNotaDestruirAbsorcao",
  destruirDefesa: "ArmaEspecialNotaDestruirDefesa",
  espadaExplosiva: "ArmaEspecialNotaEspadaExplosiva",
  pergaminhoDaEspada: "ArmaEspecialNotaPergaminhoDaEspada",
  empunhaduraPesada: "ArmaEspecialNotaEmpunhaduraPesada",
  empunhaduraDupla: "ArmaEspecialNotaEmpunhaduraDupla",
  trocaDeEmpunhadura: "ArmaEspecialNotaTrocaDeEmpunhadura",
  reservaDeChakra: "ArmaEspecialNotaReservaDeChakra",
  armaGigante: "ArmaEspecialNotaArmaGigante",
  armaExtensa: "ArmaEspecialNotaArmaExtensa",
  espadasGemeas: "ArmaEspecialNotaEspadasGemeas",
  lequeMangual: "ArmaEspecialNotaLequeMangual",
  escudoDoLeque: "ArmaEspecialNotaEscudoDoLeque",
  rebatidaDoLeque: "ArmaEspecialNotaRebatidaDoLeque",
  propriedadesGunbai: "ArmaEspecialNotaPropriedades",
  laminaPerfeita: "ArmaEspecialNotaLaminaPerfeita",
  cortePerfeito: "ArmaEspecialNotaCortePerfeito",
  "ligacaoTelecinética": "ArmaEspecialNotaLigacaoTelecinetica",
  expansaoDeLamina: "ArmaEspecialNotaExpansaoDeLamina",
  replicacao: "ArmaEspecialNotaReplicacao",
  propriedadesKusanagi: "ArmaEspecialNotaPropriedades",
  sucaoDeSangue: "ArmaEspecialNotaSucaoDeSangue",
  conjuntoFoice: "ArmaEspecialNotaConjuntoFoice",
  armaManobravel: "ArmaEspecialNotaArmaManobravel",
  puxar: "ArmaEspecialNotaPuxar",
  conjuntoLanca: "ArmaEspecialNotaConjuntoLanca",
  danoPorEspada: "ArmaEspecialNotaDanoPorEspada",
  vibracaoRaiton: "ArmaEspecialNotaVibracaoRaiton"
};

/** Nota localizada da técnica; desconhecida fica a original.
 * A Sucção de Sangue (H2) ganha sufixo dinâmico do plano
 * quando falta Força — o número vem do plano, não daqui. */
export function notaTecnicaArmaEspecialHud(tecnica, loc) {
  const nota = typeof tecnica?.nota === "string" ? tecnica.nota : "";
  if (!nota || typeof loc !== "function") return nota;
  const chave = CHAVE_NOTA_TECNICA[tecnica?.id];
  if (!chave) return nota;
  if (tecnica.id === "sucaoDeSangue") {
    const sufixo = / — requer Força 8 \(atual (\d+)\)$/.exec(nota);
    const base = sufixo ? nota.slice(0, sufixo.index) : nota;
    const traduzida = loc(`SHINOBI.Loc.${chave}`, base);
    return sufixo
      ? traduzida + loc(
        "SHINOBI.Loc.ArmaEspecialNotaSucaoForcaFalta",
        " — requer Força 8 (atual {atual})")
        .replace("{atual}", sufixo[1])
      : traduzida;
  }
  return loc(`SHINOBI.Loc.${chave}`, nota);
}

/** Nome de cada técnica de arma especial localizado p/ o
 * botão/aria-label (Frente 3 R44): pt idêntico ao plano, en
 * traduzido — nome descritivo, sem cunhar mecânica; o
 * executor segue pelo id. Propriedades Gunbai/Kusanagi têm
 * o mesmo nome e dividem a chave. Técnica nova sem chave
 * cai no nome original (o teste R44 enumera o plano). */
const CHAVE_NOME_TECNICA = {
  gostoFomeDeChakra: "ArmaEspecialNomeGostoFomeDeChakra",
  rasparOChakra: "ArmaEspecialNomeRasparOChakra",
  rasparTecnica: "ArmaEspecialNomeRasparTecnica",
  morderOChakra: "ArmaEspecialNomeMorderOChakra",
  armazenarChakra: "ArmaEspecialNomeArmazenarChakra",
  transferirChakra: "ArmaEspecialNomeTransferirChakra",
  cheiroDoChakra: "ArmaEspecialNomeCheiroDoChakra",
  fusaoDoCorpo: "ArmaEspecialNomeFusaoDoCorpo",
  decapitar: "ArmaEspecialNomeDecapitar",
  armaRustica: "ArmaEspecialNomeArmaRustica",
  fragilidade: "ArmaEspecialNomeFragilidade",
  absorcaoDeSangue: "ArmaEspecialNomeAbsorcaoDeSangue",
  dependenciaGemea: "ArmaEspecialNomeDependenciaGemea",
  espadaDeRaios: "ArmaEspecialNomeEspadaDeRaios",
  raioNatural: "ArmaEspecialNomeRaioNatural",
  pontaDeAgulha: "ArmaEspecialNomePontaDeAgulha",
  lancarAgulha: "ArmaEspecialNomeLancarAgulha",
  fioInfinitoResistente: "ArmaEspecialNomeFioInfinitoResistente",
  fatiouPassou: "ArmaEspecialNomeFatiouPassou",
  costuraDeFios: "ArmaEspecialNomeCosturaDeFios",
  lutaComFios: "ArmaEspecialNomeLutaComFios",
  ondaDeChoque: "ArmaEspecialNomeOndaDeChoque",
  destruirDureza: "ArmaEspecialNomeDestruirDureza",
  destruirAbsorcao: "ArmaEspecialNomeDestruirAbsorcao",
  destruirDefesa: "ArmaEspecialNomeDestruirDefesa",
  espadaExplosiva: "ArmaEspecialNomeEspadaExplosiva",
  pergaminhoDaEspada: "ArmaEspecialNomePergaminhoDaEspada",
  empunhaduraPesada: "ArmaEspecialNomeEmpunhaduraPesada",
  empunhaduraDupla: "ArmaEspecialNomeEmpunhaduraDupla",
  trocaDeEmpunhadura: "ArmaEspecialNomeTrocaDeEmpunhadura",
  reservaDeChakra: "ArmaEspecialNomeReservaDeChakra",
  armaGigante: "ArmaEspecialNomeArmaGigante",
  armaExtensa: "ArmaEspecialNomeArmaExtensa",
  espadasGemeas: "ArmaEspecialNomeEspadasGemeas",
  lequeMangual: "ArmaEspecialNomeLequeMangual",
  escudoDoLeque: "ArmaEspecialNomeEscudoDoLeque",
  rebatidaDoLeque: "ArmaEspecialNomeRebatidaDoLeque",
  propriedadesGunbai: "ArmaEspecialNomePropriedades",
  laminaPerfeita: "ArmaEspecialNomeLaminaPerfeita",
  cortePerfeito: "ArmaEspecialNomeCortePerfeito",
  "ligacaoTelecinética": "ArmaEspecialNomeLigacaoTelecinetica",
  expansaoDeLamina: "ArmaEspecialNomeExpansaoDeLamina",
  replicacao: "ArmaEspecialNomeReplicacao",
  propriedadesKusanagi: "ArmaEspecialNomePropriedades",
  sucaoDeSangue: "ArmaEspecialNomeSucaoDeSangue",
  conjuntoFoice: "ArmaEspecialNomeConjuntoFoice",
  armaManobravel: "ArmaEspecialNomeArmaManobravel",
  puxar: "ArmaEspecialNomePuxar",
  conjuntoLanca: "ArmaEspecialNomeConjuntoLanca",
  danoPorEspada: "ArmaEspecialNomeDanoPorEspada",
  vibracaoRaiton: "ArmaEspecialNomeVibracaoRaiton"
};

/** Nome localizado da técnica; desconhecida fica o original. */
export function nomeTecnicaArmaEspecialHud(tecnica, loc) {
  const nome = typeof tecnica?.nome === "string"
    ? tecnica.nome : "";
  if (!nome || typeof loc !== "function") return nome;
  const chave = CHAVE_NOME_TECNICA[tecnica?.id];
  return chave ? loc(`SHINOBI.Loc.${chave}`, nome) : nome;
}
