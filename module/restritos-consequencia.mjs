// Restritos — consequência (frente 2026-12-26, sobre v3.77.361).
// Plano puro curado da descrição de cada efeito (livro/página na
// fonte): quem rola/aplica é documents.mjs no botão Aplicar efeito
// (claim/permissão/posse já existentes). completa=true só quando o
// gate é a resistência rolada aqui, buff do usuário consumido
// (buffLB/condição) ou consequência sem teste; acerto/defesa
// declarados pela mesa = completa=false (consequência no clique,
// contextoMesa segue true no descritor). Número que o livro não
// fecha não entra. Dúvidas Ricardo: R1 resolvida 2026-12-26 —
// Dif de área só reduz se a regra do efeito mencionar (Magen
// -(2+n) LB p.234, Infligir Medo -(1+n) H2 p.39-40); sem menção,
// Dif cheia por alvo. R2 resolvida 2026-12-26 — Kage Mane:
// impedido + vínculo com o usuário (concentração mantém,
// quebrar/soltar remove; espelhamento de ações é da mesa).
// R3 resolvida 2026-12-26 — Amaterasu: tick 4 fixo no início
// do turno da vítima, cumulativo, até selar/consumir (LB p.187).
// R4 resolvida 2026-12-26 — Tsukuyomi Torturador automático:
// -4 Int permanente (AE) em qualquer resultado, coma se zerar.
// R5 resolvida 2026-12-26 — Sangoshou/Manto de Lava custo =
// nível usado (LB p.86; fonte única na tabela de fórmula,
// débito no executor de uso). R6 custo pendente.
const nv = (ctx) => {
  const comprado = Math.min(10, Math.max(1,
    Math.trunc(Number(ctx?.comprado)) || 10));
  const usado = Math.trunc(Number(ctx?.nivelUsado)) || comprado;
  return Math.min(comprado, Math.max(1, usado));
};
const atr = (ctx, k) => Math.max(0, Math.trunc(Number(ctx?.[k])) || 0);
const difPadrao = (ctx, delta = 0) =>
  9 + nv(ctx) + Math.ceil(atr(ctx, "espirito") / 2) + delta;
const c = (id, turnos = null) => ({ id, turnos });
const R = (atributo, dif, rotulo) => ({ atributo, dif, rotulo });
const P = (extra) => ({ condicoes: [], completa: false, area: false,
  resistencia: null, danoFixo: 0, danoBase: 0, drenoChakra: 0,
  tick: null, ...extra });

/** Lote 0 — já completos manuais (registro): passivas aplicadas
 * H1/H2 31 + LB 10 (espelho de _PASSIVA_APLICADA em automacao.mjs;
 * teste confere contra PASSIVAS_H1H2/LB) e modos/fluxos LB. */
export const PASSIVA_APLICADA_IDS = new Set([
  "armaduraDeRaiosNivel1", "armaduraDeRaiosNivel2", "armaduraDeRaiosNivel3",
  "rinneganAptidao", "shurado", "jigokudo", "gakido", "chikushodo",
  "marcaDeFerro", "shikigamiNoMaiNivel1", "acuidadePerfeita",
  "instintoDeBatalha", "resistenciaInsaciavel", "possessaoDaSerpenteBranca",
  "imortalidade", "usarArmaArsenal", "tubosDeAr", "elementoNaturalTerra",
  "barreiraRegenerativa", "elementosIrrestritos", "predadorAquatico",
  "elementoNaturalSuiton", "suika", "armaduraOssea", "laminaDaLua",
  "sensibilidadeAuditiva", "selosEspeciais", "seisBracos", "arteDeCombate",
  "jashinistaExperiente", "artesaoDeOssos",
  "corpulencia", "resiliencia", "chakraExpandido", "elementoNaturalKaton",
  "hakkenNoJutsu", "kaguraShingan", "ryoushitsuKaguraShingan",
  "sharinganNv1", "mangekyouSharingan", "desarmeAgressivo"]);
export const RESTRITO_JA_COMPLETO = new Set([
  "hachimon:kaimon", "hachimon:kyuumon", "hachimon:seimon",
  "hachimon:shoumon", "hachimon:tomon", "hachimon:keimon",
  "hachimon:kyoumon", "hachimon:shimon",
  "akimichi:baikaNoJutsu", "akimichi:bunbunBaika",
  "akimichi:nikudanSensha", "akimichi:choudanBakugeki",
  "hyuuga:byakugan"]);

/** i+ii+iv — consequência em alvo(s) marcado(s) T. */
const CONSEQUENCIA = {
  // i resistência → condição (gate rolado aqui = completa)
  "jiton2:ouroReluzente": (x) => P({ completa: true, area: true,
    resistencia: R("agi", difPadrao(x), "Agilidade/Prontidão"),
    condicoes: nv(x) >= 10 ? [c("cego", 1), c("ofuscado", 2)]
      : [c("ofuscado", 3)],
    nota: "Ouro Reluzente: ofuscado 3 turnos (Nv10 cego no 1º turno); área do brilho é da cena, marcados T rolam Dif cheia — texto não manda reduzir (R1, Ricardo 2026-12-26) (H2 p.66-67).",
    fonte: "H2 p. 66-67" }),
  "hebinomichi:infligirMedo": (x) => P({ completa: true, area: true,
    resistencia: R("int", difPadrao(x, -2
      - (Math.max(1, Math.trunc(Number(x.quantidadeAlvos)) || 1) > 1
        ? 1 + Math.max(1, Math.trunc(Number(x.quantidadeAlvos)) || 1) : 0)),
      "Inteligência"),
    condicoes: [c("assustado", 2)],
    nota: "Infligir Medo: assustado 2 rodadas; redução multi-alvo é do próprio texto (-(1+n)), imune na cena após falhar — imunidade é da mesa (H2 p.39-40).",
    fonte: "H2 p. 39-40" }),
  "jingokuon:sonsDeGuizo": (x) => P({ completa: true,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    condicoes: nv(x) >= 9 ? [c("desprevenido", 1)]
      : nv(x) >= 6 ? [c("fintado", 1)] : [c("debilitado", 1)],
    nota: "Sons de Guizo: camuflagem parcial (Nv6 total) + defesa debilitada/fintado (Nv9 desprevenido) até remover no início do turno com Vigor Dif padrão-2; camuflagem é da cena (H2 p.51).",
    fonte: "H2 p. 51" }),
  "jingokuon:explosaoSonora": (x) => P({ completa: true,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    danoFixo: nv(x) >= 7 ? nv(x) : 2,
    condicoes: [c("tonto", 1), ...(nv(x) >= 7 ? [c("surdo", 1)] : [])],
    nota: "Explosão Sonora: dano fixo ignorando dureza de corpo/absorção + tonto 1 turno (Nv7 dano=custo=nível usado e surdo até fim do próximo turno) (H2 p.51-52).",
    fonte: "H2 p. 51-52" }),
  "jingokuon:badalarDoSino": (x) => P({ completa: true,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    condicoes: nv(x) >= 10 ? [c("indefeso", 2)]
      : nv(x) >= 8 ? [c("impedido", 1), c("atordoado", 1)]
      : [c("impedido", 1)],
    nota: "Badalar do Sino: impedido 1 turno (Nv8 +atordoado; Nv10 paralisado 2 turnos) (H2 p.52).",
    fonte: "H2 p. 52" }),
  "gobiFutton:ebulicao": (x) => P({ completa: true, area: true,
    resistencia: R("agi", 8 + 2 * nv(x) + (nv(x) >= 4 ? 1 : 0),
      "Agilidade/Prontidão"),
    danoBase: 2 * nv(x) + (nv(x) >= 4 ? 2 : 0),
    nota: "Ebulição: sem acerto, Agi/Prontidão Dif 8+2×nível usado (Nv4+ Dif+1/dano+2, Ebulição 2); impedido/sem deslocamento não testa — mesa marca só quem testa; Dif cheia por alvo — texto não manda reduzir (R1, Ricardo 2026-12-26) (GAS p.103-105).",
    fonte: "GAS p. 103-105" }),
  // ii/iv parcial: acerto/defesa declarados pela mesa, consequência aqui
  "nara:kageShibari": (x) => P({ area: true,
    condicoes: [c("indefeso", Math.min(6, 1 + nv(x)))],
    concentracaoUsuario: true,
    nota: "Kage Shibari: CD bem-sucedido declarado pela mesa → paralisado até 1+nível do poder turnos (máx.6), usuário imóvel/concentrado; escapar Força Dif 9+nível usado+½Int (LB p.168-169).",
    fonte: "LB p. 168-169" }),
  "nara:kageMane": (x) => P({ area: true,
    condicoes: [c("impedido", Math.min(6, 1 + nv(x)))],
    concentracaoUsuario: true, vinculoUsuario: true,
    nota: "Kage Mane: CD bem-sucedido declarado pela mesa → impedido vinculado ao usuário até 1+nível do poder turnos (máx.6), concentração dele mantém e quebrar/soltar remove; vítima imita deslocamento/gestos do usuário — espelhamento é da mesa; escapar Força Dif 9+nível usado+½Int (LB p.169-170).",
    fonte: "LB p. 169-170" }),
  "nara:kagezukami": (x) => P({ area: true,
    condicoes: [c("impedido", Math.min(6, 1 + nv(x)))],
    concentracaoUsuario: true,
    nota: "Kagezukami: vítima age mas não se desloca (impedido), usuário imóvel/concentrado; mover a vítima é da cena (LB p.173).",
    fonte: "LB p. 173" }),
  "nara:kageKubishibari": (x) => P({
    tick: { danoFixo: nv(x), turnos: Math.min(6, 1 + nv(x)) },
    concentracaoUsuario: true,
    nota: "Kage Kubishibari: dano fixo de sufocamento = nível usado no fim de cada turno do usuário (tick no início do turno da vítima); escapar Força ação padrão volta ao Mane/Shibari (LB p.171).",
    fonte: "LB p. 171" }),
  "senju:selarChakra": (x) => P({ area: true,
    drenoChakra: Math.ceil(nv(x) / 2),
    nota: "Selar Chakra: atingido pelo Raio (mesa declara) perde chakra = metade do nível usado (p/ cima, LB p.26); dano do Raio é do fluxo de ataque (LB p.176-177).",
    fonte: "LB p. 176-177" }),
  "hyuuga:jukenpoIchigekishin": () => P({ area: true,
    resistencia: R("agi", 13, "Acrobacia"),
    condicoes: [c("caido")],
    nota: "Ichigekishin: atingido (CD declarado) testa Acrobacia Dif 13 ou caído; agarrando não defende (LB p.160).",
    fonte: "LB p. 160" }),
  "hyuuga:hakkeshouKaiten": (x) => P({ area: true,
    resistencia: R("agi", 7 + 2 * nv(x), "Acrobacia/Vigor"),
    condicoes: [c("caido")],
    nota: "Kaiten ofensivo: atingido testa Acrobacia/Vigor Dif 7+2×nível do poder ou caído (LB p.160-161).",
    fonte: "LB p. 160-161" }),
  "hyuuga:hakkeKuushou": (x) => P({
    resistencia: R("agi", 9 + 2 * nv(x), "Acrobacia/Força"),
    condicoes: [c("caido")],
    nota: "Kuushou: atingido testa Acrobacia/Força Dif 9+2×nível de Juuken ou jogado 3m e caído (empurrão é da cena) (LB p.161).",
    fonte: "LB p. 161" }),
  "hyuuga:hakkeSanjuuniShou": (x) => hakke(x, 3),
  "hyuuga:hakkeRokujuuyonShou": (x) => hakke(x, 4),
  "hyuuga:hakkeHyakunijuuhachiShou": (x) => hakke(x,
    5 + Math.floor(Math.max(0, nv(x) - 8) / 3)),
  "mei:petrificacao": (x) => P({ area: nv(x) >= 9,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    condicoes: [c("impedido")],
    nota: "Petrificação: atingido testa Vigor Dif padrão-2 ou impedido; libertar Força/Escapar Dif comum ou destruir dureza comum (H2 p.111).",
    fonte: "H2 p. 111" }),
  "mei:ondaQueimante": (x) => P({
    danoBase: nv(x) >= 6 ? nv(x) + Math.ceil(atr(x, "espirito") / 2) : nv(x),
    tick: { danoFixo: nv(x), turnos: 3,
      resistencia: R("vig", difPadrao(x, -2), "Vigor") },
    nota: "Onda Queimante: defesa falhou (mesa declara) → dano base agora + mesmo dano fixo/turno por 3 turnos, Vigor Dif padrão-2 como reação evita o fixo; depois vira Carga de Lava (H2 p.110-111).",
    fonte: "H2 p. 110-111" }),
  "mei:cargaDeLava": (x) => P({
    condicoes: nv(x) >= 7 ? [c("lento")] : [],
    nota: "Carga de Lava: atingido ganha carga (1 compartimento preenchido/carga; Nv7 -2m/carga — lento como estado); quebrar Força/Escapar Dif comum ação parcial (H2 p.110).",
    fonte: "H2 p. 110" }),
  "mei:neblinaAcida": (x) => P({ area: true,
    resistencia: R("vig", difPadrao(x, -2), "Vigor"),
    tick: { danoFixo: nv(x) >= 10 ? Math.ceil(nv(x) / 2)
      : nv(x) >= 8 ? 3 : 2, turnos: 99,
      resistencia: R("vig", difPadrao(x, -2), "Vigor"),
      sucessosParaEncerrar: 3 },
    nota: "Neblina Ácida: atingido (defesa declarada) testa Vigor Dif comum-2 ou intoxicado — dano Vit/turno até 3 sucessos no fim do turno (tick aproxima no início); concentração/expansão da cena (H2 p.112-113).",
    fonte: "H2 p. 112-113" }),
  "shouton:prisaoCristalina": (x) => P({ area: nv(x) >= 9,
    condicoes: [c("impedido"), c("indefeso")],
    concentracaoUsuario: true,
    nota: "Prisão Cristalina = Prisão de Água Nv3: paralisado (respira/fala) enquanto concentrar, sem contato mantido (H2 p.125; LB p.112).",
    fonte: "H2 p. 125" }),
  "sanbiSuiton:sangoshou": (x) => P({
    condicoes: nv(x) >= 6 ? [c("impedido"), c("debilitado")]
      : [c("lento"), c("debilitado")],
    nota: "Sangoshou: toque acertou (mesa declara) → lento+debilitado resto da cena (Nv6 impedido; Nv10 indefeso se não livrar até fim do 2º turno — mesa); libertar Força Dif 9+2×nível do 2º turno (GAS p.101-102). Custo = nível usado (R5, Ricardo 2026-12-26).",
    fonte: "GAS p. 101-102" }),
  "rokubiSuiton:bolhaTinta": (x) => P({ area: nv(x) >= 5,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    condicoes: [c("cego", 1)],
    nota: "Bolha de Tinta: dano comum + cego 1 turno; 2ª vez na cena sucesso automático p/ evitar é da mesa (GAS p.106-107).",
    fonte: "GAS p. 106-107" }),
  "kamijutsu:julgamento": (x) => P({ area: nv(x) >= 9,
    condicoes: [c("indefeso"), c("sufocamento")],
    sufocamento: { dif: difPadrao(x),
      danoFixo: nv(x) + Math.ceil(atr(x, "espirito") / 2) },
    concentracaoUsuario: true,
    nota: "Julgamento: alvo capanga/indefeso/impedido (Nv9 qualquer) indefeso + sufocamento dano fixo comum; escapar Força Dif comum ação padrão (H1 p.59).",
    fonte: "H1 p. 59" }),
  "hozuki:afogar": (x) => P({
    condicoes: [c("sufocamento")],
    sufocamento: { dif: difPadrao(x),
      danoFixo: nv(x) + Math.ceil(atr(x, "espirito") / 2) },
    nota: "Afogar: alvo agarrado (mesa declara) sufoca, dano fixo comum; libertar causando dano à bolha (absorção 1, dureza comum) (H1 p.12-13).",
    fonte: "H1 p. 12-13" }),
  "rokubiSuiton:bolhaSufocante": (x) => P({
    condicoes: [c("sufocamento")],
    sufocamento: { dif: difPadrao(x),
      danoFixo: nv(x) + Math.ceil(atr(x, "espirito") / 2) },
    nota: "Bolha Sufocante: sufocamento dano fixo comum; libertar causando qualquer dano à bolha (dureza comum) (GAS p.106-107).",
    fonte: "GAS p. 106-107" }),
  "zetsu:chuvaDeEsporos": (x) => P({ area: true,
    tick: { drenoChakra: Math.ceil(nv(x) / 2), turnos: 10,
      condicaoApos: { turnos: nv(x) >= 10 ? 1 : 3, id: "impedido" },
      condicaoApos2: { turnos: nv(x) >= 10 ? 5 : 8, id: "indefeso" } },
    nota: "Chuva de Esporos: defesa falhou (mesa declara) → drena metade do nível usado/turno, impedido após 3 turnos (Nv10: 1), indefeso após 8 (Nv10: 5); recolher/clone Zetsu é da cena (H2 p.135).",
    fonte: "H2 p. 135" }),
  "uzumaki:kongouFuusa": (x) => P({
    condicoes: [c("indefeso", 5)],
    concentracaoUsuario: true,
    nota: "Kongou Fuusa Capturar: CD bem-sucedido (mesa declara) → paralisado máx.5 turnos concentração; Espírito Dif 9+Esp do usuário/turno ou sem chakra, Força mesma Dif p/ livrar (LB p.195).",
    fonte: "LB p. 195" }),
  "shimura:jigoJubakuNoIn": (x) => P({
    condicoes: [c("indefeso")],
    nota: "Jigo Jubaku: selo aplicado (disputado+toque declarados) e ativado → paralisado enquanto sustentado; libertar Espírito Dif 9+2×nível ação padrão (H2 p.10).",
    fonte: "H2 p. 10" }),
  "juuinka:juuinJutsu": () => P({
    condicoes: [c("inconsciente")],
    nota: "Juuin Jutsu: alvo indefeso/fora de combate (mesa declara) recebe selo e fica inconsciente; selo/desenvolvimento é da cena (H1 p.55).",
    fonte: "H1 p. 55" }),
  "jashin:pontosVitais": () => P({ sangrando: 1, sangrandoUsuario: 1,
    nota: "Pontos Vitais: usuário e vítima do ritual sofrem grau mín.2 e 1 nível de Sangrando (grau é do ataque em si; aqui Sangrando nos dois) (H2 p.47).",
    fonte: "H2 p. 47" }),
  "senninka:transferenciaCelular": () => P({ transferenciaVitalidade: true,
    nota: "Transferência Celular: fora de combate, transfere toda a Vitalidade restante do alvo p/ o usuário (mesmo negativa), matando-o; inverso doar é da mesa (H1 p.82).",
    fonte: "H1 p. 82" }),
  "jinton:adicaoDePeso": () => P({
    condicoes: [c("lento")],
    nota: "Aumentar Peso: toque+CC declarados → Sobrepeso resto da cena sustentado (-3m, -1 mobilidade/Força/Agilidade; lento como estado) (H2 p.73-74).",
    fonte: "H2 p. 73-74" }),
  "nintaijutsu:straight": (x) => P({
    resistencia: R("vig", difPadrao(x), "Vigor"), condicoes: [c("caido")],
    nota: "Straight: atingido testa Vigor (Dif padrão — texto não fecha outra) ou arremessado 10m+2m/Força e caído (empurrão cena) (H1 p.63).",
    fonte: "H1 p. 63" }),
  "nintaijutsu:guillotineDrop": (x) => P({
    resistencia: R("vig", difPadrao(x), "Vigor"),
    condicoes: [c("atordoado", 1), c("caido", 1)],
    nota: "Guillotine Drop: atingido testa Vigor ou atordoado+caído 1 turno (H1 p.64).",
    fonte: "H1 p. 64" }),
  "nintaijutsu:reverseChop": (x) => P({
    resistencia: R("vig", difPadrao(x), "Vigor"),
    condicoes: [c("atordoado", 1), c("caido", 1)],
    nota: "Reverse Chop: como Guillotine Drop, grau mín.3 no dano (fluxo de ataque) (H1 p.64).",
    fonte: "H1 p. 64" }),
  "akimichi:nikudanSensha": (x) => derrubarCC(x, "LB p. 152"),
  "inuzuka:tsuuga": (x) => derrubarCC(x, "LB p. 166"),
  "inuzuka:garouga": (x) => derrubarCC(x, "LB p. 167"),
  "inuzuka:ooigaGatenga": (x) => derrubarCC(x, "LB p. 167"),
  // ii dano base fechado (defesa declarada; grau rolado no executor)
  "bakuton:jiraiken": (x) => danoArea(x, "H2 p. 19-20"),
  "bakuton:jiraikenExplosaoAberta": (x) => danoArea(x, "H2 p. 21"),
  "bakuton:jiraikenExplosaoControlada": (x) => danoArea(x, "H2 p. 21"),
  "jinton:genkaiHakuriNoJutsu": (x) => P({ area: true,
    danoBase: nv(x) + atr(x, "espirito"),
    nota: "Genkai Hakuri: dano nível do poder+Espírito nos marcados que falharam na defesa (mesa declara) (H2 p.75-76).",
    fonte: "H2 p. 75-76" }),
  "mei:soproConcentrado": (x) => P({
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Sopro Concentrado: dano comum, ignora 1 dureza de corpo (Nv7 toda) — dureza é do fluxo; aqui dano base nos atingidos declarados (H2 p.112).",
    fonte: "H2 p. 112" }),
  "ranton:feixeDeLuz": (x) => P({ area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Feixe de Luz: dano comum em linha nos atingidos declarados; ignora 2 dureza de barreira/objeto (H2 p.116-117).",
    fonte: "H2 p. 116-117" }),
  "ranton:circoDeLaser": (x) => P({ area: true, danoBase: 2,
    nota: `Circo de Laser: ${nv(x)} laser(es) de 2 de dano base; aqui 2 por marcado atingido declarado, refazer/reflexão é da cena (H2 p.117-118).`,
    fonte: "H2 p. 117-118" }),
  "shakuton:kajousatsu": (x) => P({
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    concentracaoUsuario: true,
    nota: "Kajousatsu: esfera concentração máx.4 turnos; dano comum no marcado atingido declarado (Passo livre é da cena) (H2 p.122-123).",
    fonte: "H2 p. 122-123" }),
  "kibakuNendo:minaExplosiva": (x) => P({ area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Mina Explosiva: dano padrão do poder nos marcados na área que falharam (mesa declara); ativação/remota é da cena (H2 p.78-79).",
    fonte: "H2 p. 78-79" }),
  "rokubiSuiton:soproAcido": (x) => P({ area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Sopro Ácido = Sopro Destrutivo: dano comum em cone nos atingidos declarados (GAS p.106-107).",
    fonte: "GAS p. 106-107" }),
  "aburame:mushidama": (x) => P({ area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Mushidama = Sopro Destrutivo: dano comum nos atingidos declarados; dreno de chakra sem quantidade fechada no texto — mesa (LB p.150).",
    fonte: "LB p. 150" }),
  "senju:daijurin": (x) => P({ area: true,
    danoBase: 2 * nv(x),
    nota: "Daijurin = Raio: dano 2×nível usado nos atingidos declarados (LB p.178).",
    fonte: "LB p. 178" }),
  "uchiha:amaterasu": (x) => P({
    danoFixo: 2 * Math.min(10, atr(x, "katon")),
    tick: { danoFixo: 4, turnos: null, cumulativo: true },
    nota: "Amaterasu: chamas negras no marcado (LM declarado pela mesa) → dano fixo imediato 2×nível de Katon do usuário e tick 4 fixo no início do turno da vítima enquanto em contato, cumulativo por uso, ignorando durezas; chamas até serem seladas ou o alvo consumido — extinguir/selar remove o AE (R3, Ricardo 2026-12-26) (LB p.187).",
    fonte: "LB p. 187" }),
  "uchiha:tsukuyomi": (x) => P({ completa: true,
    resistencia: R("int", 11 + atr(x, "inteligencia"), "Inteligência"),
    condicoes: [c("exausto")], condicoesSucesso: [c("fatigado")],
    permanenteIntDelta: -4,
    nota: "Tsukuyomi Torturador: Inteligência Dif 11+Int do usuário — falha exausto até curar, sucesso fatigado (volta a exausto no fim da cena — mesa); em qualquer resultado -4 Inteligência permanente (AE, removível só por Iryou Ninjutsu 9/mestre), coma (inconsciente) se Int chegar a 0 (R4, Ricardo 2026-12-26) (LB p.191).",
    fonte: "LB p. 191" })
};
function hakke(x, porGolpe) {
  return P({ drenoChakra: 3 * porGolpe,
    resistencia: R("vig", 7 + 2 * nv(x), "Vigor"),
    condicoes: [c("atordoado", 1), c("fatigado")],
    nota: `Hakke: 3 golpes bem-sucedidos declarados pela mesa → vítima perde ${3 * porGolpe} de chakra (${porGolpe}/golpe) e testa Vigor Dif 7+2×nível de Juuken ou atordoado até fim do próximo turno + fatigado resto da cena (LB p.161-162).`,
    fonte: "LB p. 161-162" });
}
function derrubarCC(x, fonte) {
  return P({ resistencia: R("vig", 2 + atr(x, "cc"), "Vigor"),
    condicoes: [c("caido")],
    nota: `Atropelar/investida: atingido testa Vigor Dif 2+CC ou derrubado (${fonte}).`,
    fonte });
}
function danoArea(x, fonte) {
  return P({ area: true,
    danoBase: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 2,
    nota: `Explosão Bakuton: dano nível do poder+½Espírito+2 nos marcados que falharam na defesa (mesa declara; metade na área é do fluxo) (${fonte}).`,
    fonte });
}
export function planoConsequenciaRestrito(origemId, efeitoId, ctx = {}) {
  const fn = CONSEQUENCIA[`${origemId}:${efeitoId}`];
  if (!fn) return null;
  const plano = fn(ctx ?? {});
  return { origemId, efeitoId, nivelUsado: nv(ctx), ...plano };
}

/** iii buff/estado do usuário — forma buffLB (consumida) + condições. */
const B = (extra) => ({ ativa: true, duracaoTipo: "ver-texto",
  acaoManter: null, difQuebra: null, expiraFimTurno: false,
  danoEsp: false, ignoraDureza: 0, margemCriticoDelta: 0,
  durezaCorpo: 0, bloqueioProjetil: false, criaArma: false,
  combustaoDanoDelta: 0, peritoFurtividade: false, visaoMaxM: null,
  camuflagemAte1m: null, camuflagemAlem1m: null, durezaImaginaria: null,
  bonusDeslocamento: 0, maxAlvos: null, vooPrecisao: null,
  modoInflamavel: null, difConcentracao: null, danoComum: null,
  encerraAposCombustao: false, esquivaDelta: 0, condicoesUsuario: [],
  completa: false, ...extra });
const dur = (plano, tipo, n) => tipo === "concentracao"
  ? { ...plano, duracaoTipo: tipo, acaoManter: "padrao", difQuebra: 9 + 2 * n }
  : tipo === "sustentada"
    ? { ...plano, duracaoTipo: tipo, acaoManter: "parcial" }
    : { ...plano, duracaoTipo: tipo };
const BUFF = {
  "jiton2:armaduraDePoDeOuro": (x) => B({ completa: true,
    durezaCorpo: Math.min(4, 2 + Math.floor(Math.max(0, nv(x) - 3) / 2)),
    bonusDeslocamento: -10, esquivaDelta: -3,
    nota: "Armadura de Pó de Ouro: dureza de corpo 2 (+1/nível ímpar além do 3, máx.4), deslocamento -10m (mín.1m), -3 Esquiva, falha automática Agilidade/Acrobacia/Furtividade (cena); regenerar/dispensar movimento (H2 p.66).",
    fonte: "H2 p. 66" }),
  "jiton2:mantoDeAreiaDeFerro": (x) => dur(B({ completa: true,
    durezaCorpo: 1,
    nota: "Manto de Areia de Ferro: dureza de corpo 1 inquebrável, 1 chakra/turno sustentado, 3 compartimentos de areia (H2 p.67-68).",
    fonte: "H2 p. 67-68" }), "sustentada", nv(x)),
  "gobiFutton:aceleracaoVapor": (x) => dur(B({ completa: true,
    condicoesUsuario: ["acelerado"],
    nota: `Aceleração-Vapor sustentada: acelerado, sem penalidade de armadura pesada${nv(x) >= 8 ? "; Nv8 +3 Agilidade (testes/deslocamento — mesa soma)" : ""} (GAS p.103-105). Custo não muda (R6).`,
    fonte: "GAS p. 103-105" }), "sustentada", nv(x)),
  "hoshigakure:voo": (x) => dur(B({ completa: true,
    condicoesUsuario: ["alado"], bonusDeslocamento: 10,
    vooPrecisao: atr(x, "espirito"),
    nota: "Voo Kujaku sustentado: alado, +10m deslocamento, Voo = Espírito (Nv7 toque 2º alvo +4 — mesa) (H2 p.16).",
    fonte: "H2 p. 16" }), "sustentada", nv(x)),
  "rokubiSuiton:bolhaFlutuante": (x) => dur(B({ completa: true,
    condicoesUsuario: ["alado"], bonusDeslocamento: 10 + nv(x),
    vooPrecisao: atr(x, "espirito"),
    durezaImaginaria: 2 * (nv(x) + Math.ceil(atr(x, "espirito") / 2)),
    nota: "Bolha Flutuante concentração: até 2 pessoas, Voo = Espírito do usuário, deslocamento 10m+1m/nível, dobro da dureza padrão (GAS p.106-107).",
    fonte: "GAS p. 106-107" }), "concentracao", nv(x)),
  "yonbiYouton:mantoLava": (x) => dur(B({
    danoEsp: true,
    nota: "Manto de Lava sustentado: contato dano comum grau 1, ataque com lava custo nível usado, bloquear arma comum/mãos nuas falha automática; dano indireto Vigor Dif padrão-2 (Nv8 grau 2) — gatilhos da cena (GAS p.102-103). Custo de ativação = nível usado (R5, Ricardo 2026-12-26).",
    fonte: "GAS p. 102-103" }), "sustentada", nv(x)),
  "bakuton:enmaku": (x) => B({ completa: true,
    camuflagemAlem1m: nv(x) >= 5 ? "total" : "parcial",
    camuflagemAte1m: nv(x) >= 5 ? "parcial" : null,
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: `Enmaku = Névoa Nv${nv(x) >= 5 ? 5 : 2} sem desvantagem elemental, duração ${nv(x)} turno(s) (H2 p.20).`,
    fonte: "H2 p. 20" }),
  "shouton:esferaDeCristal": (x) => dur(B({ completa: true,
    condicoesUsuario: ["desprevenido"],
    nota: "Esfera de Cristal: observa à distância (50m/nível de Rastrear), desprevenido enquanto usa (H2 p.125).",
    fonte: "H2 p. 125" }), "concentracao", nv(x)),
  "jinton:reducaoDePeso": (x) => B({ completa: true,
    condicoesUsuario: ["alado"], vooPrecisao: atr(x, "espirito"),
    nota: "Redução de Peso: voa com Voo = Espírito (toque concede 5/alvo, máx. nível do poder); golpes físicos -2 dano base (cena) (H2 p.73).",
    fonte: "H2 p. 73" }),
  "kuroiKaminari:relampagoNegro": () => B({ completa: true,
    margemCriticoDelta: -2,
    nota: "Relâmpago Negro: +2 chakra no efeito Raiton amplia Domínio do Raio e crítico -2 (não acumula Lâmina Nv9, não afeta Energizar) (H2 p.104).",
    fonte: "H2 p. 104" }),
  "hozuki:bracoDeAgua": () => B({ completa: true, danoEsp: true,
    nota: "Braço de Água contínuo: Espírito no lugar da Força (testes/Dif/dano corporal e pré-requisitos) (H1 p.12).",
    fonte: "H1 p. 12" }),
  "aoiKaton:nekozume": (x) => B({
    margemCriticoDelta: -1,
    nota: `Nekozume: garra dano de arma ${nv(x) >= 6 ? 4 : nv(x) >= 5 ? 3 : 2} + ½Espírito, corte, Crítico Aprimorado grátis se pré-requisitos (GAS p.100-101).`,
    fonte: "GAS p. 100-101" }),
  "inuzuka:shikakyuNoJutsu": (x) => B({
    nota: `Shikakyu contínuo: garras/mordida letal dano base ½Força + dano de arma ${nv(x) >= 6 ? 4 : nv(x) >= 5 ? 3 : nv(x) >= 4 ? 2 : 1}, +1 precisão Intimidação, +2 iniciativa (mods do descritor) (LB p.165).`,
    fonte: "LB p. 165" }),
  "hyuuga:juukenNv1": () => B({
    nota: "Juuken postura contínua custo 0: golpes com as mãos letal, dano base ½Destreza+1 dano de arma, aceita aptidão de manobra (LB p.159).",
    fonte: "LB p. 159" }),
  "hyuuga:juuhoSoshiken": (x) => dur(B({
    nota: `Juuho Soushiken sustentado (½ nível/turno): Ataque Múltiplo 2-3 golpes, dano base = nível usado ${nv(x)} por golpe (LB p.162).`,
    fonte: "LB p. 162" }), "sustentada", nv(x)),
  "hebinomichi:bracosDeSerpente": () => B({
    nota: "Braços de Serpente: arma longa simples alcance 6m, 3 dano de arma, bloqueia armado/energizado, Destreza no lugar da Força no dano (H2 p.40).",
    fonte: "H2 p. 40" }),
  "jiton2:membrosDeFerro": (x) => B({
    nota: `Membros de Ferro: 1 compartimento+1 chakra/membro, Grande (Nv8 Enorme), dureza padrão, ataque dano de arma ${nv(x) >= 10 ? 6 : nv(x) >= 8 ? 4 : 3} energizado (H2 p.68-69).`,
    fonte: "H2 p. 68-69" }),
  "senninka:corrente": () => B({
    nota: "Corrente contínua: braço estica até 10m, Agarrar à distância sem penalidades comuns de precisão (H1 p.81).",
    fonte: "H1 p. 81" }),
  "jiongu:membrosEsticaveis": () => B({
    nota: "Membros Esticáveis: alcance Médio 10m+1m/Ocultismo, ações de braço/perna com CC (H2 p.58).",
    fonte: "H2 p. 58" }),
  "jiongu:tentaculoDeFios": () => B({
    nota: "Tentáculo de Fios sustentado: curvas/perseguir/agarrar/atacar à distância; impede Membros Esticáveis (H2 p.59-61).",
    fonte: "H2 p. 59-61" }),
  "aburame:mushiKame": (x) => B({ completa: true,
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Mushi Kame = Barreira Ninpou: dureza comum do poder ao redor do usuário (LB p.149).",
    fonte: "LB p. 149" }),
  "bakuton:bakushou": (x) => B({ completa: true, expiraFimTurno: true,
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Bakushou: barreira dureza nível do poder+½Espírito, Defender com Técnica usando CC c/ Bakuton (H2 p.20-21).",
    fonte: "H2 p. 20-21" }),
  "shouton:prisma": (x) => B({
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Prisma = Barreira (Regenerativa 2× no mesmo prisma); 1×/turno livre ataque Canhão da ponta, custo 7+ataques (H2 p.125).",
    fonte: "H2 p. 125" }),
  "shouton:labirinto": (x) => B({ completa: true,
    camuflagemAlem1m: "total", camuflagemAte1m: "total",
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2) + 3,
    nota: "Labirinto: domo dureza comum+3, camuflagem total dentro (clones inclusos); Byakugan Percepção Dif comum (H2 p.126).",
    fonte: "H2 p. 126" }),
  "senju:mokujoheki": (x) => B({ completa: true, expiraFimTurno: true,
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Mokujoheki = Barreira metade do tamanho comum; defensiva exige Ler Movimento, excedente no usuário (LB p.179).",
    fonte: "LB p. 179" }),
  "senju:shichuro": (x) => B({
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Shichuro: prisão de madeira com parâmetros da Barreira Ninpou (LB p.180).",
    fonte: "LB p. 180" }),
  "gorudogumo:olhoDeAranha": () => B({
    nota: "Olho de Aranha: parcial 1 chakra ativar/manter, Perito em Percepção visual (1 chakra/teste), Mira Apurada se pré-requisitos (H2 p.34).",
    fonte: "H2 p. 34" }),
  "hebinomichi:yamataNoJutsu": () => B({ durezaCorpo: 1,
    nota: "Yamata: Enorme, bônus Destreza = Força/Vigor por tamanho, +1 dureza de corpo passiva, só técnicas Hebi Ninpou sem selos/penalidade próximo (H2 p.41-42).",
    fonte: "H2 p. 41-42" }),
  "jashin:bastiaoInsano": () => B({
    nota: "Bastião Insano: inimigos -2 p/ acertar alvos que não sejam o usuário até fim do combate; sem bônus de defesa (H2 p.47).",
    fonte: "H2 p. 47" }),
  "senju:aikagi": () => B({ criaArma: true,
    nota: "Aikagi: chave de madeira moldada na fechadura (item criado) (LB p.178).",
    fonte: "LB p. 178" }),
  "gorudogumo:kumoSauseiTekunikku": () => B({ criaArma: true,
    nota: "Kumo Sausei: Kousen natural permanente custo 0 (item criado; usar exige Usar Arma, flechas sem redução de alcance) (H2 p.37-38).",
    fonte: "H2 p. 37-38" }),
  "rinnegan:gedoReceptor": (x) => B({ criaArma: true,
    nota: `Receptor de Chakra: haste perfuração simples leve dano de arma 2, crítico 15-16, dureza ${atr(x, "espirito")} (1/Espírito) (H1 p.73).`,
    fonte: "H1 p. 73" }),
  "bukiSenmon:arsenalCompleto": () => B({
    nota: "Arsenal Completo: armas não especiais infinitas de 1-2 compartimentos sem gastar compartimento ao gerar (H2 p.23).",
    fonte: "H2 p. 23" }),
  "kakuranTensai:akurobatto": () => B({
    nota: "Akurobatto: até 7 Espadas Super-Vibrantes, 3+ sem bônus de dano exceto Dano Extra, Ataque Giratório (H2 p.71).",
    fonte: "H2 p. 71" }),
  "uchiha:susanoo": (x) => dur(B({
    durezaImaginaria: nv(x) + Math.ceil(atr(x, "espirito") / 2),
    nota: "Susanoo sustentado custo visão 2+1/turno: evolução 4 turnos, levita dentro, forma completa intocável salvo destruir barreira/técnica — estágios/dano são da cena (LB p.192).",
    fonte: "LB p. 192" }), "sustentada", nv(x)),
  "inuzuka:sotorou": () => B({
    nota: "Sotorou contínuo 3 chakra/turno: fusão c/ companheiro, Enorme, ficha do usuário (LB p.166-167).",
    fonte: "LB p. 166-167" }),
  "inuzuka:santorou": () => B({
    nota: "Santorou contínuo 4 chakra/turno: fusão usuário+companheiro+clone, Imenso (LB p.167).",
    fonte: "LB p. 167" }),
  "aburame:senro": () => B({
    nota: "Senro contínuo: inseto fêmea no alvo (toque c/ defesa declarada), macho rastreia até 50m (LB p.150).",
    fonte: "LB p. 150" }),
  "senju:transmissor": () => B({
    nota: "Transmissor contínuo: sementes rastreadoras, Sensor só p/ quem carrega a semente (LB p.176).",
    fonte: "LB p. 176" }),
  "senju:soushinki": () => B({
    nota: "Soushinki contínuo: sementes rastreadoras, regras de Sensor (LB p.180).",
    fonte: "LB p. 180" }),
  "gorudogumo:kumoSoukei": () => B({
    nota: "Kumo Soukei: teia detecta aproximação/toque na área, mesmo dormindo (H2 p.37).",
    fonte: "H2 p. 37" }),
  "aburame:interferencia": (x) => dur(B({
    nota: `Interferência sustentada: Sensor na área testa Rastrear Dif comum ${difPadrao(x)} ou assinaturas indistinguíveis (LB p.148).`,
    fonte: "LB p. 148" }), "sustentada", nv(x))
};
export function planoBuffRestrito(origemId, efeitoId, ctx = {}) {
  const fn = BUFF[`${origemId}:${efeitoId}`];
  if (!fn) return null;
  return { efeitoId, origemId, nivelUsado: nv(ctx), ...fn(ctx ?? {}) };
}

/** Chaves que fecham completa nesta frente (descritor consequência). */
export const CONSEQUENCIA_RESTRITA_COMPLETA = new Set([
  ...Object.entries(CONSEQUENCIA)
    .filter(([, fn]) => fn({ nivelUsado: 5, comprado: 10, espirito: 10 })
      .completa).map(([k]) => k),
  ...Object.entries(BUFF)
    .filter(([, fn]) => fn({ nivelUsado: 5, comprado: 10, espirito: 10 })
      .completa).map(([k]) => k)]);
export const CONSEQUENCIA_RESTRITA_PARCIAL = new Set([
  ...Object.keys(CONSEQUENCIA), ...Object.keys(BUFF)]
  .filter((k) => !CONSEQUENCIA_RESTRITA_COMPLETA.has(k)));
